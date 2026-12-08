import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { query } from '../config/db.js';

/**
 * Buat JWT untuk akun guru yang terautentikasi.
 */
function signGuruToken(guru) {
  return jwt.sign(
    {
      id_guru: guru.id_guru,
      nama_guru: guru.nama_guru,
      email: guru.email,
    },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
}

/**
 * POST /api/auth/register
 * Mendaftarkan akun guru baru ke tabel t_guru.
 */
export const registerGuru = async (req, res, next) => {
  try {
    const cleanName = String(req.body?.nama_guru || '').trim();
    const normalizedEmail = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    if (!cleanName || !normalizedEmail || password.length < 4) {
      return res.status(400).json({
        message: 'Lengkapi nama guru, email valid, dan kata sandi minimal 4 karakter.',
      });
    }

    const existing = await query(
      'SELECT id_guru FROM t_guru WHERE LOWER(email) = LOWER($1)',
      [normalizedEmail]
    );

    if (existing.rowCount > 0) {
      return res.status(409).json({
        message: 'Email tersebut sudah terdaftar. Silakan langsung masuk.',
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const result = await query(
      `INSERT INTO t_guru (nama_guru, email, password)
       VALUES ($1, $2, $3)
       RETURNING id_guru, nama_guru, email, created_at`,
      [cleanName, normalizedEmail, passwordHash]
    );

    const guru = result.rows[0];
    const token = signGuruToken(guru);

    return res.status(201).json({ guru, token });
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/auth/login
 * Autentikasi guru menggunakan email dan kata sandi terhadap t_guru.
 */
export const loginGuru = async (req, res, next) => {
  try {
    const normalizedEmail = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    if (!normalizedEmail || !password) {
      return res.status(400).json({
        message: 'Email dan kata sandi wajib diisi.',
      });
    }

    const result = await query(
      `SELECT id_guru, nama_guru, email, password
       FROM t_guru
       WHERE LOWER(email) = LOWER($1)`,
      [normalizedEmail]
    );

    if (result.rowCount === 0) {
      return res.status(401).json({
        message: 'Email atau kata sandi tidak cocok. Coba periksa kembali ya.',
      });
    }

    const row = result.rows[0];
    const isMatch = await bcrypt.compare(password, row.password);

    if (!isMatch) {
      return res.status(401).json({
        message: 'Email atau kata sandi tidak cocok. Coba periksa kembali ya.',
      });
    }

    const guru = {
      id_guru: row.id_guru,
      nama_guru: row.nama_guru,
      email: row.email,
    };
    const token = signGuruToken(guru);

    return res.json({ guru, token });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/auth/me
 * Mengambil profil guru aktif berdasarkan JWT.
 */
export const getCurrentGuru = async (req, res, next) => {
  try {
    const result = await query(
      `SELECT id_guru, nama_guru, email, created_at
       FROM t_guru
       WHERE id_guru = $1`,
      [req.guru.id_guru]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: 'Akun guru tidak ditemukan.' });
    }

    return res.json({ guru: result.rows[0] });
  } catch (error) {
    return next(error);
  }
};
