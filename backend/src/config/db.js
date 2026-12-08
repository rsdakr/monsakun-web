import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

const connectionString =
  process.env.DATABASE_URL ||
  process.env.NETLIFY_DB_URL ||
  process.env.NETLIFY_DATABASE_URL ||
  '';

const isServerless = Boolean(process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME);
const isProduction = process.env.NODE_ENV === 'production';
const requiresSsl =
  isProduction || isServerless || connectionString.includes('sslmode=require');

/**
 * Konfigurasi connection pool PostgreSQL (Lokal / Neon / Netlify DB).
 * Semua query wajib menggunakan parameterized queries ($1, $2, dst.).
 */
const pool = new Pool({
  connectionString,
  ssl: requiresSsl ? { rejectUnauthorized: false } : false,
  max: isServerless ? 5 : 10,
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
