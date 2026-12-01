/**
 * Controller autentikasi Guru (t_guru).
 * TODO: Implementasikan query Raw SQL berparameter ($1, $2, dst.).
 */

export const registerGuru = async (req, res) => {
  // TODO: Validasi input (nama_guru, email, password), hash password dengan bcryptjs, simpan ke t_guru
  return res.status(501).json({ message: 'Not Implemented: registerGuru' });
};

export const loginGuru = async (req, res) => {
  // TODO: Cari guru berdasarkan email di t_guru, verifikasi password, dan generate JWT
  return res.status(501).json({ message: 'Not Implemented: loginGuru' });
};

export const getCurrentGuru = async (req, res) => {
  // TODO: Ambil profil guru aktif berdasarkan req.guru.id_guru
  return res.status(501).json({ message: 'Not Implemented: getCurrentGuru' });
};
