/**
 * Controller Dashboard Guru: kelola sesi kelas (t_sesi), bank soal (t_soal, t_opsi, t_kunci),
 * serta pantau progres siswa (t_siswa, t_progress).
 * TODO: Implementasikan query Raw SQL berparameter ($1, $2, dst.).
 */

// --- Kelola Sesi / Kelas (t_sesi) ---
export const getSessions = async (req, res) => {
  // TODO: Ambil semua sesi milik req.guru.id_guru
  return res.status(501).json({ message: 'Not Implemented: getSessions' });
};

export const createSession = async (req, res) => {
  // TODO: Buat sesi kelas baru dengan kode_kelas unik dan judul_sesi
  return res.status(501).json({ message: 'Not Implemented: createSession' });
};

export const updateSession = async (req, res) => {
  // TODO: Perbarui judul_sesi atau status is_active sesi milik guru
  return res.status(501).json({ message: 'Not Implemented: updateSession' });
};

export const deleteSession = async (req, res) => {
  // TODO: Hapus sesi milik guru
  return res.status(501).json({ message: 'Not Implemented: deleteSession' });
};

// --- Kelola Bank Soal per Sesi (t_soal, t_opsi A-J, t_kunci) ---
export const getSessionQuestionsAdmin = async (req, res) => {
  // TODO: Ambil seluruh soal, opsi (A-J), dan alternatif kunci jawaban dalam sesi tertentu
  return res.status(501).json({ message: 'Not Implemented: getSessionQuestionsAdmin' });
};

export const createQuestion = async (req, res) => {
  // TODO: Tambah soal baru (level 1-3, soal), opsi A-J, dan alternatif kunci jawaban ke sesi
  return res.status(501).json({ message: 'Not Implemented: createQuestion' });
};

export const updateQuestion = async (req, res) => {
  // TODO: Perbarui soal, opsi, dan alternatif kunci jawaban berdasarkan id_soal
  return res.status(501).json({ message: 'Not Implemented: updateQuestion' });
};

export const deleteQuestion = async (req, res) => {
  // TODO: Hapus soal berdasarkan id_soal
  return res.status(501).json({ message: 'Not Implemented: deleteQuestion' });
};

// --- Pantau Progres Siswa ---
export const getSessionProgress = async (req, res) => {
  // TODO: Ambil daftar siswa dan progres pengerjaan soal pada sesi tertentu
  return res.status(501).json({ message: 'Not Implemented: getSessionProgress' });
};
