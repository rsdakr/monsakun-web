import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

const isProduction = process.env.NODE_ENV === 'production';
const requiresSsl =
  isProduction || (process.env.DATABASE_URL || '').includes('sslmode=require');

/**
 * Konfigurasi connection pool PostgreSQL (Neon / Netlify DB).
 * Semua query wajib menggunakan parameterized queries ($1, $2, dst.).
 */
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: requiresSsl ? { rejectUnauthorized: false } : false,
});

pool.on('error', (err) => {
  console.error('Unexpected PostgreSQL pool error:', err);
});

/**
 * Helper eksekusi Raw SQL dengan parameterized query.
 * @param {string} text - Query SQL dengan placeholder $1, $2, dst.
 * @param {Array} [params] - Array nilai parameter.
 * @returns {Promise<import('pg').QueryResult>}
 */
export const query = (text, params = []) => pool.query(text, params);

export default pool;
