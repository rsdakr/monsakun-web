import pool, { query } from '../config/db.js';

const VALID_LABELS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];

/**
 * Pastikan sesi (t_sesi) ada dan dimiliki oleh guru yang sedang login.
 */
async function findOwnedSession(idSesi, idGuru, client = pool) {
  const result = await client.query(
    `SELECT id_sesi, id_guru, kode_kelas, judul_sesi, is_active, created_at
     FROM t_sesi
     WHERE id_sesi = $1 AND id_guru = $2`,
    [idSesi, idGuru]
  );
  return result.rows[0] || null;
}

/**
 * Validasi dan normalisasi payload soal (tanpa nomor_urut; level 1-3, 3-10 opsi A-J, >=1 kunci 3 kartu).
 */
function normalizeSoalPayload(body) {
  const level = Number(body?.level);
  const soal = String(body?.soal || '').trim();
  const rawOpsi = Array.isArray(body?.opsi) ? body.opsi : [];
  const rawKunci = Array.isArray(body?.kunci) ? body.kunci : [];

  if (![1, 2, 3].includes(level)) {
    throw Object.assign(new Error('Level harus 1, 2, atau 3.'), { status: 400 });
  }
  if (!soal) {
    throw Object.assign(new Error('Teks instruksi soal wajib diisi.'), { status: 400 });
  }
  if (rawOpsi.length < 3 || rawOpsi.length > 10) {
    throw Object.assign(
      new Error('Jumlah kartu opsi harus antara 3 sampai 10 kartu (A–J).'),
      { status: 400 }
    );
  }

  const normalizedOpsi = rawOpsi.map((item, idx) => {
    const label = String(item?.label || VALID_LABELS[idx] || '').trim().toUpperCase();
    const text = String(item?.opsi || '').trim();
    if (!VALID_LABELS.includes(label)) {
      throw Object.assign(new Error(`Label kartu "${label}" tidak valid (harus A–J).`), {
        status: 400,
      });
    }
    if (!text) {
      throw Object.assign(new Error(`Kalimat pada kartu ${label} tidak boleh kosong.`), {
        status: 400,
      });
    }
    return { label, opsi: text };
  });

  const validLabelSet = new Set(normalizedOpsi.map((o) => o.label));
  if (validLabelSet.size !== normalizedOpsi.length) {
    throw Object.assign(new Error('Label kartu opsi dalam 1 soal tidak boleh duplikat.'), {
      status: 400,
    });
  }

  if (rawKunci.length < 1) {
    throw Object.assign(
      new Error('Minimal harus ada 1 kunci jawaban (kombinasi 3 kartu).'),
      { status: 400 }
    );
  }

  const seenKeys = new Set();
  const normalizedKunci = [];

  for (const item of rawKunci) {
    const code = String(typeof item === 'string' ? item : item?.jawaban || '')
      .trim()
      .toUpperCase();
    if (code.length !== 3) {
      throw Object.assign(
        new Error('Setiap kunci jawaban harus terdiri dari tepat 3 huruf kartu.'),
        { status: 400 }
      );
    }
    const chars = code.split('');
    if (new Set(chars).size !== 3) {
      throw Object.assign(
        new Error(`Kunci "${code}" tidak valid: 3 huruf dalam 1 kunci tidak boleh duplikat.`),
        { status: 400 }
      );
    }
    for (const ch of chars) {
      if (!validLabelSet.has(ch)) {
        throw Object.assign(
          new Error(`Huruf "${ch}" pada kunci "${code}" tidak ada dalam daftar kartu opsi.`),
          { status: 400 }
        );
      }
    }
    if (seenKeys.has(code)) {
      throw Object.assign(new Error(`Kunci jawaban "${code}" terduplikasi.`), { status: 400 });
    }
    seenKeys.add(code);
    normalizedKunci.push(code);
  }

  return { level, soal, opsi: normalizedOpsi, kunci: normalizedKunci };
}

async function insertOpsiAndKunci(client, idSoal, opsiList, kunciList) {
  for (const item of opsiList) {
    await client.query(
      `INSERT INTO t_opsi (id_soal, label, opsi)
       VALUES ($1, $2, $3)`,
      [idSoal, item.label, item.opsi]
    );
  }

  for (const jawaban of kunciList) {
    await client.query(
      `INSERT INTO t_kunci (id_soal, jawaban)
       VALUES ($1, $2)`,
      [idSoal, jawaban]
    );
  }
}

async function generateUniqueClassCode(client) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  for (let attempt = 0; attempt < 30; attempt++) {
    let code = 'LK';
    for (let i = 0; i < 4; i++) {
      code += chars[Math.floor(Math.random() * chars.length)];
    }
    const existing = await client.query(
      'SELECT 1 FROM t_sesi WHERE UPPER(kode_kelas) = UPPER($1)',
      [code]
    );
    if (existing.rowCount === 0) return code;
  }
  return `LK${Date.now().toString().slice(-4)}`;
}

// --- Kelola Sesi / Kelas (t_sesi) ---

export const getSessions = async (req, res, next) => {
  try {
    const result = await query(
      `SELECT
         s.id_sesi,
         s.id_guru,
         s.kode_kelas,
         s.judul_sesi,
         s.is_active,
         s.created_at,
         COALESCE(so.jumlah_soal, 0)::int AS jumlah_soal,
         COALESCE(so.level_1_count, 0)::int AS level_1_count,
         COALESCE(so.level_2_count, 0)::int AS level_2_count,
         COALESCE(so.level_3_count, 0)::int AS level_3_count,
         COALESCE(st.jumlah_siswa, 0)::int AS jumlah_siswa
       FROM t_sesi s
       LEFT JOIN (
         SELECT
           id_sesi,
           COUNT(*) AS jumlah_soal,
           COUNT(*) FILTER (WHERE level = 1) AS level_1_count,
           COUNT(*) FILTER (WHERE level = 2) AS level_2_count,
           COUNT(*) FILTER (WHERE level = 3) AS level_3_count
         FROM t_soal
         GROUP BY id_sesi
       ) so ON so.id_sesi = s.id_sesi
       LEFT JOIN (
         SELECT id_sesi, COUNT(*) AS jumlah_siswa
         FROM t_siswa
         GROUP BY id_sesi
       ) st ON st.id_sesi = s.id_sesi
       WHERE s.id_guru = $1
       ORDER BY s.created_at ASC, s.id_sesi ASC`,
      [req.guru.id_guru]
    );

    const kelasList = result.rows.map((row) => ({
      id_sesi: row.id_sesi,
      id_guru: row.id_guru,
      kode_kelas: row.kode_kelas,
      judul_sesi: row.judul_sesi,
      is_active: row.is_active,
      created_at: row.created_at,
      jumlah_soal: row.jumlah_soal,
      jumlah_siswa: row.jumlah_siswa,
      level_counts: {
        1: row.level_1_count,
        2: row.level_2_count,
        3: row.level_3_count,
      },
    }));

    const stats = {
      total_kelas: kelasList.length,
      sesi_aktif: kelasList.filter((k) => k.is_active).length,
      total_siswa: kelasList.reduce((sum, k) => sum + k.jumlah_siswa, 0),
      total_soal: kelasList.reduce((sum, k) => sum + k.jumlah_soal, 0),
    };

    return res.json({ kelasList, stats });
  } catch (error) {
    return next(error);
  }
};

export const createSession = async (req, res, next) => {
  try {
    const cleanTitle = String(req.body?.judul_sesi || '').trim();
    const cleanCode = String(req.body?.kode_kelas || '')
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '');
    const isActive = req.body?.is_active !== undefined ? Boolean(req.body.is_active) : true;

    if (!cleanTitle) {
      return res.status(400).json({ message: 'Judul sesi wajib diisi.' });
    }
    if (!cleanCode || cleanCode.length > 10) {
      return res.status(400).json({
        message: 'Kode kelas wajib diisi (maksimal 10 karakter huruf/angka).',
      });
    }

    const existing = await query(
      'SELECT id_sesi FROM t_sesi WHERE UPPER(kode_kelas) = UPPER($1)',
      [cleanCode]
    );
    if (existing.rowCount > 0) {
      return res.status(409).json({
        message: `Kode kelas "${cleanCode}" sudah dipakai sesi lain.`,
      });
    }

    const inserted = await query(
      `INSERT INTO t_sesi (id_guru, kode_kelas, judul_sesi, is_active)
       VALUES ($1, $2, $3, $4)
       RETURNING id_sesi, id_guru, kode_kelas, judul_sesi, is_active, created_at`,
      [req.guru.id_guru, cleanCode, cleanTitle, isActive]
    );

    return res.status(201).json(inserted.rows[0]);
  } catch (error) {
    return next(error);
  }
};

export const updateSession = async (req, res, next) => {
  try {
    const idSesi = Number(req.params.id);
    if (!Number.isInteger(idSesi)) {
      return res.status(400).json({ message: 'ID sesi tidak valid.' });
    }

    const current = await findOwnedSession(idSesi, req.guru.id_guru);
    if (!current) {
      return res.status(404).json({ message: 'Sesi tidak ditemukan.' });
    }

    let nextJudul = current.judul_sesi;
    let nextKode = current.kode_kelas;
    let nextActive = current.is_active;

    if (req.body?.judul_sesi !== undefined) {
      const clean = String(req.body.judul_sesi).trim();
      if (!clean) {
        return res.status(400).json({ message: 'Judul sesi tidak boleh kosong.' });
      }
      nextJudul = clean;
    }

    if (req.body?.kode_kelas !== undefined) {
      const cleanCode = String(req.body.kode_kelas)
        .trim()
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, '');
      if (!cleanCode || cleanCode.length > 10) {
        return res.status(400).json({
          message: 'Kode kelas maksimal 10 karakter huruf/angka.',
        });
      }
      const dup = await query(
        'SELECT id_sesi FROM t_sesi WHERE UPPER(kode_kelas) = UPPER($1) AND id_sesi <> $2',
        [cleanCode, idSesi]
      );
      if (dup.rowCount > 0) {
        return res.status(409).json({ message: `Kode kelas "${cleanCode}" sudah dipakai.` });
      }
      nextKode = cleanCode;
    }

    if (req.body?.is_active !== undefined) {
      nextActive = Boolean(req.body.is_active);
    }

    const updated = await query(
      `UPDATE t_sesi
       SET judul_sesi = $1, kode_kelas = $2, is_active = $3
       WHERE id_sesi = $4 AND id_guru = $5
       RETURNING id_sesi, id_guru, kode_kelas, judul_sesi, is_active, created_at`,
      [nextJudul, nextKode, nextActive, idSesi, req.guru.id_guru]
    );

    return res.json(updated.rows[0]);
  } catch (error) {
    return next(error);
  }
};

export const deleteSession = async (req, res, next) => {
  try {
    const idSesi = Number(req.params.id);
    if (!Number.isInteger(idSesi)) {
      return res.status(400).json({ message: 'ID sesi tidak valid.' });
    }

    const result = await query(
      'DELETE FROM t_sesi WHERE id_sesi = $1 AND id_guru = $2 RETURNING id_sesi',
      [idSesi, req.guru.id_guru]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: 'Sesi tidak ditemukan.' });
    }

    return res.json({ deleted: true });
  } catch (error) {
    return next(error);
  }
};

export const duplicateSession = async (req, res, next) => {
  const idSesi = Number(req.params.id);
  if (!Number.isInteger(idSesi)) {
    return res.status(400).json({ message: 'ID sesi tidak valid.' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const source = await findOwnedSession(idSesi, req.guru.id_guru, client);
    if (!source) {
      await client.query('ROLLBACK');
      return res.status(404).json({ message: 'Sesi sumber tidak ditemukan.' });
    }

    const newCode = await generateUniqueClassCode(client);
    const newTitle = `${source.judul_sesi} (Salinan)`.slice(0, 100);

    const clonedResult = await client.query(
      `INSERT INTO t_sesi (id_guru, kode_kelas, judul_sesi, is_active)
       VALUES ($1, $2, $3, TRUE)
       RETURNING id_sesi, id_guru, kode_kelas, judul_sesi, is_active, created_at`,
      [req.guru.id_guru, newCode, newTitle]
    );
    const clonedSession = clonedResult.rows[0];

    const sourceSoal = await client.query(
      `SELECT id_soal, level, soal
       FROM t_soal
       WHERE id_sesi = $1
       ORDER BY id_soal ASC`,
      [source.id_sesi]
    );

    for (const s of sourceSoal.rows) {
      const newSoalRes = await client.query(
        `INSERT INTO t_soal (id_sesi, level, soal)
         VALUES ($1, $2, $3)
         RETURNING id_soal`,
        [clonedSession.id_sesi, s.level, s.soal]
      );
      const newSoalId = newSoalRes.rows[0].id_soal;

      const ops = await client.query(
        'SELECT label, opsi FROM t_opsi WHERE id_soal = $1 ORDER BY label ASC',
        [s.id_soal]
      );
      const keys = await client.query(
        'SELECT jawaban FROM t_kunci WHERE id_soal = $1 ORDER BY id_kunci ASC',
        [s.id_soal]
      );

      await insertOpsiAndKunci(
        client,
        newSoalId,
        ops.rows,
        keys.rows.map((k) => k.jawaban)
      );
    }

    await client.query('COMMIT');
    return res.status(201).json(clonedSession);
  } catch (error) {
    await client.query('ROLLBACK');
    return next(error);
  } finally {
    client.release();
  }
};

// --- Kelola Bank Soal per Sesi (t_soal, t_opsi A-J, t_kunci) ---

export const getSessionQuestionsAdmin = async (req, res, next) => {
  try {
    const idSesi = Number(req.params.sessionId);
    if (!Number.isInteger(idSesi)) {
      return res.status(400).json({ message: 'ID sesi tidak valid.' });
    }

    const sesi = await findOwnedSession(idSesi, req.guru.id_guru);
    if (!sesi) {
      return res.status(404).json({ message: 'Sesi tidak ditemukan.' });
    }

    const soalRes = await query(
      `SELECT id_soal, id_sesi, level, soal
       FROM t_soal
       WHERE id_sesi = $1
       ORDER BY id_soal ASC`,
      [idSesi]
    );

    const opsiRes = await query(
      `SELECT o.id_opsi, o.id_soal, o.label, o.opsi
       FROM t_opsi o
       INNER JOIN t_soal s ON s.id_soal = o.id_soal
       WHERE s.id_sesi = $1
       ORDER BY o.id_soal ASC, o.label ASC`,
      [idSesi]
    );

    const kunciRes = await query(
      `SELECT k.id_kunci, k.id_soal, k.jawaban
       FROM t_kunci k
       INNER JOIN t_soal s ON s.id_soal = k.id_soal
       WHERE s.id_sesi = $1
       ORDER BY k.id_soal ASC, k.id_kunci ASC`,
      [idSesi]
    );

    const opsiMap = new Map();
    for (const row of opsiRes.rows) {
      if (!opsiMap.has(row.id_soal)) opsiMap.set(row.id_soal, []);
      opsiMap.get(row.id_soal).push(row);
    }

    const kunciMap = new Map();
    for (const row of kunciRes.rows) {
      if (!kunciMap.has(row.id_soal)) kunciMap.set(row.id_soal, []);
      kunciMap.get(row.id_soal).push(row);
    }

    const soalList = soalRes.rows.map((s) => ({
      ...s,
      opsi: opsiMap.get(s.id_soal) || [],
      kunci: kunciMap.get(s.id_soal) || [],
    }));

    return res.json({ sesi, soalList });
  } catch (error) {
    return next(error);
  }
};

export const createQuestion = async (req, res, next) => {
  const idSesi = Number(req.params.sessionId);
  if (!Number.isInteger(idSesi)) {
    return res.status(400).json({ message: 'ID sesi tidak valid.' });
  }

  let normalized;
  try {
    normalized = normalizeSoalPayload(req.body);
  } catch (validationErr) {
    return res.status(validationErr.status || 400).json({ message: validationErr.message });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const sesi = await findOwnedSession(idSesi, req.guru.id_guru, client);
    if (!sesi) {
      await client.query('ROLLBACK');
      return res.status(404).json({ message: 'Sesi tidak ditemukan.' });
    }

    const soalRes = await client.query(
      `INSERT INTO t_soal (id_sesi, level, soal)
       VALUES ($1, $2, $3)
       RETURNING id_soal, id_sesi, level, soal`,
      [idSesi, normalized.level, normalized.soal]
    );
    const newSoal = soalRes.rows[0];

    await insertOpsiAndKunci(client, newSoal.id_soal, normalized.opsi, normalized.kunci);

    await client.query('COMMIT');
    return res.status(201).json(newSoal);
  } catch (error) {
    await client.query('ROLLBACK');
    return next(error);
  } finally {
    client.release();
  }
};

export const updateQuestion = async (req, res, next) => {
  const idSoal = Number(req.params.id);
  if (!Number.isInteger(idSoal)) {
    return res.status(400).json({ message: 'ID soal tidak valid.' });
  }

  let normalized;
  try {
    normalized = normalizeSoalPayload(req.body);
  } catch (validationErr) {
    return res.status(validationErr.status || 400).json({ message: validationErr.message });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const ownerCheck = await client.query(
      `SELECT so.id_soal
       FROM t_soal so
       INNER JOIN t_sesi se ON se.id_sesi = so.id_sesi
       WHERE so.id_soal = $1 AND se.id_guru = $2`,
      [idSoal, req.guru.id_guru]
    );

    if (ownerCheck.rowCount === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ message: 'Soal tidak ditemukan.' });
    }

    const updatedRes = await client.query(
      `UPDATE t_soal
       SET level = $1, soal = $2
       WHERE id_soal = $3
       RETURNING id_soal, id_sesi, level, soal`,
      [normalized.level, normalized.soal, idSoal]
    );

    await client.query('DELETE FROM t_opsi WHERE id_soal = $1', [idSoal]);
    await client.query('DELETE FROM t_kunci WHERE id_soal = $1', [idSoal]);

    await insertOpsiAndKunci(client, idSoal, normalized.opsi, normalized.kunci);

    await client.query('COMMIT');
    return res.json(updatedRes.rows[0]);
  } catch (error) {
    await client.query('ROLLBACK');
    return next(error);
  } finally {
    client.release();
  }
};

export const deleteQuestion = async (req, res, next) => {
  try {
    const idSoal = Number(req.params.id);
    if (!Number.isInteger(idSoal)) {
      return res.status(400).json({ message: 'ID soal tidak valid.' });
    }

    const result = await query(
      `DELETE FROM t_soal so
       USING t_sesi se
       WHERE so.id_sesi = se.id_sesi
         AND so.id_soal = $1
         AND se.id_guru = $2
       RETURNING so.id_soal`,
      [idSoal, req.guru.id_guru]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: 'Soal tidak ditemukan.' });
    }

    return res.json({ deleted: true });
  } catch (error) {
    return next(error);
  }
};

// --- Pantau Progres Siswa & Analitik Sesi ---

export const getSessionProgress = async (req, res, next) => {
  try {
    const idSesi = Number(req.params.sessionId);
    if (!Number.isInteger(idSesi)) {
      return res.status(400).json({ message: 'ID sesi tidak valid.' });
    }

    const sesi = await findOwnedSession(idSesi, req.guru.id_guru);
    if (!sesi) {
      return res.status(404).json({ message: 'Sesi tidak ditemukan.' });
    }

    const soalRes = await query(
      `SELECT id_soal, level, soal
       FROM t_soal
       WHERE id_sesi = $1
       ORDER BY id_soal ASC`,
      [idSesi]
    );

    const siswaRes = await query(
      `SELECT id_siswa, id_sesi, nama_siswa, total_skor, joined_at
       FROM t_siswa
       WHERE id_sesi = $1
       ORDER BY id_siswa ASC`,
      [idSesi]
    );

    const progressRes = await query(
      `SELECT
         pr.id_progress,
         pr.id_siswa,
         pr.id_soal,
         pr.jawaban_terakhir,
         pr.is_benar,
         pr.jumlah_percobaan,
         pr.waktu_selesai,
         so.level,
         so.soal AS soal_text
       FROM t_progress pr
       INNER JOIN t_siswa st ON st.id_siswa = pr.id_siswa
       INNER JOIN t_soal so ON so.id_soal = pr.id_soal
       WHERE st.id_sesi = $1 AND so.id_sesi = $1
       ORDER BY so.id_soal ASC`,
      [idSesi]
    );

    const soalList = soalRes.rows;
    const levelTotals = {
      1: soalList.filter((s) => s.level === 1).length,
      2: soalList.filter((s) => s.level === 2).length,
      3: soalList.filter((s) => s.level === 3).length,
    };

    const progressBySiswa = new Map();
    const attemptsBySoal = new Map();

    for (const pr of progressRes.rows) {
      if (!progressBySiswa.has(pr.id_siswa)) progressBySiswa.set(pr.id_siswa, []);
      progressBySiswa.get(pr.id_siswa).push(pr);

      if (!attemptsBySoal.has(pr.id_soal)) attemptsBySoal.set(pr.id_soal, []);
      attemptsBySoal.get(pr.id_soal).push(pr);
    }

    const studentsWithProgress = siswaRes.rows.map((siswa) => {
      const progresses = progressBySiswa.get(siswa.id_siswa) || [];
      const solvedByLevel = {
        1: progresses.filter((p) => p.level === 1 && p.is_benar).length,
        2: progresses.filter((p) => p.level === 2 && p.is_benar).length,
        3: progresses.filter((p) => p.level === 3 && p.is_benar).length,
      };
      const totalPercobaan = progresses.reduce((sum, p) => sum + p.jumlah_percobaan, 0);
      const latestFinishMs = progresses.reduce((latest, p) => {
        if (!p.is_benar || !p.waktu_selesai) return latest;
        const ms = new Date(p.waktu_selesai).getTime();
        return ms > latest ? ms : latest;
      }, 0);

      return {
        ...siswa,
        solved_by_level: solvedByLevel,
        total_benar: solvedByLevel[1] + solvedByLevel[2] + solvedByLevel[3],
        total_percobaan: totalPercobaan,
        progresses,
        waktu_selesai_terakhir: latestFinishMs ? new Date(latestFinishMs).toISOString() : null,
        _tieBreakMs: latestFinishMs || new Date(siswa.joined_at).getTime(),
      };
    });

    studentsWithProgress.sort((a, b) => {
      if (b.total_skor !== a.total_skor) return b.total_skor - a.total_skor;
      return a._tieBreakMs - b._tieBreakMs;
    });

    const rankedStudents = studentsWithProgress.map((s, idx) => {
      const { _tieBreakMs, ...rest } = s;
      return { ...rest, rank: idx + 1 };
    });

    const rataRataSkor =
      rankedStudents.length > 0
        ? Math.round(
            rankedStudents.reduce((sum, s) => sum + s.total_skor, 0) / rankedStudents.length
          )
        : 0;

    const levelCompletionPct = [1, 2, 3].reduce((acc, lvl) => {
      if (rankedStudents.length === 0 || levelTotals[lvl] === 0) {
        acc[lvl] = 0;
      } else {
        const passed = rankedStudents.filter(
          (s) => s.solved_by_level[lvl] >= levelTotals[lvl]
        ).length;
        acc[lvl] = Math.round((passed / rankedStudents.length) * 100);
      }
      return acc;
    }, {});

    let hardestQuestion = null;
    soalList.forEach((soal, idx) => {
      const attempts = attemptsBySoal.get(soal.id_soal) || [];
      if (attempts.length === 0) return;
      const avgTries =
        attempts.reduce((sum, a) => sum + a.jumlah_percobaan, 0) / attempts.length;
      if (!hardestQuestion || avgTries > hardestQuestion.avg_percobaan) {
        hardestQuestion = {
          id_soal: soal.id_soal,
          urutan_tampil: idx + 1,
          level: soal.level,
          soal: soal.soal,
          avg_percobaan: Number(avgTries.toFixed(1)),
          jumlah_siswa_mencoba: attempts.length,
        };
      }
    });

    return res.json({
      sesi,
      levelTotals,
      totalSoal: soalList.length,
      analytics: {
        jumlah_peserta: rankedStudents.length,
        rata_rata_skor: rataRataSkor,
        level_completion_pct: levelCompletionPct,
        hardest_question: hardestQuestion,
      },
      students: rankedStudents,
    });
  } catch (error) {
    return next(error);
  }
};
