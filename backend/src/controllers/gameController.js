import pool, { query } from '../config/db.js';

/**
 * GET /api/game/preview/:kodeKelas
 * Pratinjau cepat status sesi kelas untuk animasi gembok halaman masuk siswa.
 */
export const previewSessionByCode = async (req, res, next) => {
  try {
    const cleanCode = String(req.params.kodeKelas || '').trim().toUpperCase();
    if (cleanCode.length < 2) {
      return res.json({ found: false, kode_kelas: cleanCode });
    }

    const result = await query(
      `SELECT kode_kelas, judul_sesi, is_active
       FROM t_sesi
       WHERE UPPER(kode_kelas) = UPPER($1)`,
      [cleanCode]
    );

    if (result.rowCount === 0) {
      return res.json({ found: false, kode_kelas: cleanCode });
    }

    const sesi = result.rows[0];
    return res.json({
      found: true,
      is_active: sesi.is_active,
      kode_kelas: sesi.kode_kelas,
      judul_sesi: sesi.judul_sesi,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/game/join
 * Siswa bergabung ke sesi kelas tanpa password menggunakan kode_kelas dan nama_siswa.
 */
export const joinSession = async (req, res, next) => {
  try {
    const cleanName = String(req.body?.nama_siswa || '').trim();
    const cleanCode = String(req.body?.kode_kelas || '').trim().toUpperCase();

    if (!cleanName) {
      return res.status(400).json({ message: 'Yuk isi namamu terlebih dahulu ya!' });
    }
    if (!cleanCode) {
      return res.status(400).json({ message: 'Masukkan kode kelas dari gurumu ya!' });
    }

    const sesiResult = await query(
      `SELECT id_sesi, id_guru, kode_kelas, judul_sesi, is_active, created_at
       FROM t_sesi
       WHERE UPPER(kode_kelas) = UPPER($1)`,
      [cleanCode]
    );

    if (sesiResult.rowCount === 0) {
      return res.status(404).json({
        message: `Kode kelas "${cleanCode}" tidak ditemukan. Coba cek lagi kode di papan tulis ya!`,
      });
    }

    const sesi = sesiResult.rows[0];

    if (!sesi.is_active) {
      return res.status(403).json({
        message: `Sesi "${sesi.judul_sesi}" (${cleanCode}) sedang ditutup oleh guru. Tunggu guru membuka sesi ya!`,
      });
    }

    const soalCountResult = await query(
      'SELECT COUNT(*)::int AS total FROM t_soal WHERE id_sesi = $1',
      [sesi.id_sesi]
    );

    if (soalCountResult.rows[0].total === 0) {
      return res.status(400).json({
        message: `Sesi "${sesi.judul_sesi}" belum memiliki soal. Minta guru menambahkan soal dulu ya!`,
      });
    }

    // Jika siswa bernama sama sudah terdaftar di sesi ini, lanjutkan progresnya
    const existingStudent = await query(
      `SELECT id_siswa, id_sesi, nama_siswa, total_skor, joined_at
       FROM t_siswa
       WHERE id_sesi = $1 AND LOWER(nama_siswa) = LOWER($2)
       ORDER BY id_siswa ASC
       LIMIT 1`,
      [sesi.id_sesi, cleanName]
    );

    let siswa;
    let isReturning = false;

    if (existingStudent.rowCount > 0) {
      siswa = existingStudent.rows[0];
      isReturning = true;
    } else {
      const inserted = await query(
        `INSERT INTO t_siswa (id_sesi, nama_siswa, total_skor)
         VALUES ($1, $2, 0)
         RETURNING id_siswa, id_sesi, nama_siswa, total_skor, joined_at`,
        [sesi.id_sesi, cleanName]
      );
      siswa = inserted.rows[0];
    }

    const sessionPayload = {
      id_siswa: siswa.id_siswa,
      id_sesi: sesi.id_sesi,
      nama_siswa: siswa.nama_siswa,
      kode_kelas: sesi.kode_kelas,
      judul_sesi: sesi.judul_sesi,
      total_skor: siswa.total_skor,
      hasSeenTutorial: isReturning,
    };

    return res.json({
      siswa,
      sesi,
      session: sessionPayload,
      isReturning,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/game/sessions/:kodeKelas/questions?id_siswa=...
 * Mengambil seluruh soal sesi, opsi A-J, dan progres siswa tanpa mengekspos t_kunci.
 */
export const getSessionQuestions = async (req, res, next) => {
  try {
    const cleanCode = String(req.params.kodeKelas || '').trim().toUpperCase();
    const idSiswa = Number(req.query.id_siswa);

    if (!cleanCode || !Number.isInteger(idSiswa) || idSiswa <= 0) {
      return res.status(400).json({ message: 'Kode kelas dan ID siswa harus valid.' });
    }

    const sesiResult = await query(
      `SELECT id_sesi, id_guru, kode_kelas, judul_sesi, is_active, created_at
       FROM t_sesi
       WHERE UPPER(kode_kelas) = UPPER($1)`,
      [cleanCode]
    );

    if (sesiResult.rowCount === 0) {
      return res.status(404).json({ message: 'Kode kelas tidak ditemukan.' });
    }

    const sesi = sesiResult.rows[0];

    const siswaResult = await query(
      `SELECT id_siswa, id_sesi, nama_siswa, total_skor, joined_at
       FROM t_siswa
       WHERE id_siswa = $1 AND id_sesi = $2`,
      [idSiswa, sesi.id_sesi]
    );

    if (siswaResult.rowCount === 0) {
      return res.status(404).json({ message: 'Sesi siswa tidak ditemukan di kelas ini.' });
    }

    const siswa = siswaResult.rows[0];

    const soalResult = await query(
      `SELECT id_soal, id_sesi, level, soal
       FROM t_soal
       WHERE id_sesi = $1
       ORDER BY id_soal ASC`,
      [sesi.id_sesi]
    );

    const opsiResult = await query(
      `SELECT o.id_opsi, o.id_soal, o.label, o.opsi
       FROM t_opsi o
       INNER JOIN t_soal s ON s.id_soal = o.id_soal
       WHERE s.id_sesi = $1
       ORDER BY o.id_soal ASC, o.label ASC`,
      [sesi.id_sesi]
    );

    const progressResult = await query(
      `SELECT id_progress, id_siswa, id_soal, jawaban_terakhir, is_benar, jumlah_percobaan, waktu_selesai
       FROM t_progress
       WHERE id_siswa = $1`,
      [siswa.id_siswa]
    );

    const opsiBySoal = new Map();
    for (const row of opsiResult.rows) {
      if (!opsiBySoal.has(row.id_soal)) {
        opsiBySoal.set(row.id_soal, []);
      }
      opsiBySoal.get(row.id_soal).push(row);
    }

    const progressBySoal = new Map();
    for (const row of progressResult.rows) {
      progressBySoal.set(row.id_soal, row);
    }

    const soalList = soalResult.rows.map((soal) => ({
      ...soal,
      opsi: opsiBySoal.get(soal.id_soal) || [],
      progress: progressBySoal.get(soal.id_soal) || null,
    }));

    return res.json({ sesi, siswa, soalList });
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/game/check-answer
 * Memvalidasi susunan 3 kartu terhadap t_kunci, memperbarui t_progress & t_siswa.total_skor.
 */
export const checkAnswer = async (req, res, next) => {
  const idSiswa = Number(req.body?.id_siswa);
  const idSoal = Number(req.body?.id_soal);
  const cleanJawaban = String(req.body?.jawaban || '').trim().toUpperCase();

  if (!Number.isInteger(idSiswa) || !Number.isInteger(idSoal) || cleanJawaban.length !== 3) {
    return res.status(400).json({
      message: 'Data siswa, soal, dan susunan 3 kartu jawaban harus valid.',
    });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const validationResult = await client.query(
      `SELECT st.id_siswa, st.total_skor, so.id_soal
       FROM t_siswa st
       INNER JOIN t_soal so ON so.id_sesi = st.id_sesi
       WHERE st.id_siswa = $1 AND so.id_soal = $2`,
      [idSiswa, idSoal]
    );

    if (validationResult.rowCount === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ message: 'Data siswa atau soal tidak valid untuk sesi ini.' });
    }

    const kunciResult = await client.query(
      `SELECT jawaban
       FROM t_kunci
       WHERE id_soal = $1`,
      [idSoal]
    );

    const isBenar = kunciResult.rows.some(
      (row) => row.jawaban.trim().toUpperCase() === cleanJawaban
    );

    const existingProgress = await client.query(
      `SELECT id_progress, is_benar, jumlah_percobaan
       FROM t_progress
       WHERE id_siswa = $1 AND id_soal = $2
       FOR UPDATE`,
      [idSiswa, idSoal]
    );

    const alreadySolved = Boolean(
      existingProgress.rowCount > 0 && existingProgress.rows[0].is_benar
    );

    let progress;
    if (existingProgress.rowCount === 0) {
      const inserted = await client.query(
        `INSERT INTO t_progress (id_siswa, id_soal, jawaban_terakhir, is_benar, jumlah_percobaan, waktu_selesai)
         VALUES ($1, $2, $3, $4, 1, CASE WHEN $4 THEN CURRENT_TIMESTAMP ELSE NULL END)
         RETURNING id_progress, id_siswa, id_soal, jawaban_terakhir, is_benar, jumlah_percobaan, waktu_selesai`,
        [idSiswa, idSoal, cleanJawaban, isBenar]
      );
      progress = inserted.rows[0];
    } else {
      const updated = await client.query(
        `UPDATE t_progress
         SET jawaban_terakhir = $3,
             jumlah_percobaan = jumlah_percobaan + 1,
             is_benar = is_benar OR $4,
             waktu_selesai = CASE
               WHEN is_benar = FALSE AND $4 = TRUE THEN CURRENT_TIMESTAMP
               ELSE waktu_selesai
             END
         WHERE id_siswa = $1 AND id_soal = $2
         RETURNING id_progress, id_siswa, id_soal, jawaban_terakhir, is_benar, jumlah_percobaan, waktu_selesai`,
        [idSiswa, idSoal, cleanJawaban, isBenar]
      );
      progress = updated.rows[0];
    }

    let poinDidapat = 0;
    let totalSkor = validationResult.rows[0].total_skor;

    if (isBenar && !alreadySolved) {
      poinDidapat = 100;
      const scoreUpdate = await client.query(
        `UPDATE t_siswa
         SET total_skor = total_skor + $2
         WHERE id_siswa = $1
         RETURNING total_skor`,
        [idSiswa, poinDidapat]
      );
      totalSkor = scoreUpdate.rows[0].total_skor;
    }

    await client.query('COMMIT');

    return res.json({
      is_benar: isBenar,
      already_solved: alreadySolved,
      poin_didapat: poinDidapat,
      total_skor: totalSkor,
      progress,
    });
  } catch (error) {
    await client.query('ROLLBACK');
    return next(error);
  } finally {
    client.release();
  }
};

/**
 * GET /api/game/leaderboard/:kodeKelas
 * Mengambil peringkat siswa per sesi berdasarkan total_skor DESC dan waktu_selesai ASC (tie-breaker).
 */
export const getLeaderboard = async (req, res, next) => {
  try {
    const cleanCode = String(req.params.kodeKelas || '').trim().toUpperCase();

    const sesiResult = await query(
      `SELECT id_sesi, id_guru, kode_kelas, judul_sesi, is_active, created_at
       FROM t_sesi
       WHERE UPPER(kode_kelas) = UPPER($1)`,
      [cleanCode]
    );

    if (sesiResult.rowCount === 0) {
      return res.status(404).json({ message: 'Kelas tidak ditemukan.' });
    }

    const sesi = sesiResult.rows[0];

    const totalSoalResult = await query(
      'SELECT COUNT(*)::int AS total_soal FROM t_soal WHERE id_sesi = $1',
      [sesi.id_sesi]
    );
    const totalSoal = totalSoalResult.rows[0].total_soal;

    const rowsResult = await query(
      `SELECT
         st.id_siswa,
         st.id_sesi,
         st.nama_siswa,
         st.total_skor,
         st.joined_at,
         COALESCE(COUNT(pr.id_progress) FILTER (WHERE pr.is_benar = TRUE), 0)::int AS jumlah_benar,
         COALESCE(SUM(pr.jumlah_percobaan), 0)::int AS total_percobaan,
         MAX(pr.waktu_selesai) FILTER (WHERE pr.is_benar = TRUE) AS waktu_selesai_terakhir
       FROM t_siswa st
       LEFT JOIN t_progress pr ON pr.id_siswa = st.id_siswa
       WHERE st.id_sesi = $1
       GROUP BY st.id_siswa
       ORDER BY
         st.total_skor DESC,
         COALESCE(MAX(pr.waktu_selesai) FILTER (WHERE pr.is_benar = TRUE), st.joined_at) ASC,
         st.id_siswa ASC`,
      [sesi.id_sesi]
    );

    const leaderboard = rowsResult.rows.map((row, idx) => ({
      ...row,
      total_soal: totalSoal,
      rank: idx + 1,
    }));

    return res.json({ sesi, leaderboard });
  } catch (error) {
    return next(error);
  }
};
