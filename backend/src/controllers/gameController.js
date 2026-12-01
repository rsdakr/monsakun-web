/**
 * Controller mode pengerjaan soal Siswa & Leaderboard (t_sesi, t_siswa, t_soal, t_opsi, t_kunci, t_progress).
 * TODO: Implementasikan query Raw SQL berparameter ($1, $2, dst.).
 */

export const joinSession = async (req, res) => {
  // TODO: Cek kode_kelas & is_active di t_sesi, lalu daftarkan/ambil siswa di t_siswa
  return res.status(501).json({ message: 'Not Implemented: joinSession' });
};

export const getSessionQuestions = async (req, res) => {
  // TODO: Ambil daftar soal (t_soal), opsi A-J (t_opsi), dan status progres siswa (t_progress) tanpa mengekspos t_kunci
  return res.status(501).json({ message: 'Not Implemented: getSessionQuestions' });
};

export const checkAnswer = async (req, res) => {
  // TODO: Validasi kombinasi 3 kartu terhadap t_kunci, catat di t_progress, dan perbarui t_siswa.total_skor
  return res.status(501).json({ message: 'Not Implemented: checkAnswer' });
};

export const getLeaderboard = async (req, res) => {
  // TODO: Ambil peringkat siswa per kode_kelas berdasarkan t_siswa.total_skor & waktu_selesai (tie-breaker)
  return res.status(501).json({ message: 'Not Implemented: getLeaderboard' });
};
