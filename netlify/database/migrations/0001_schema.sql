-- Skema Database PostgreSQL untuk MONSAKUN Web App
-- Disesuaikan untuk PostgreSQL Cloud (Neon / Netlify DB) dengan Raw SQL (node-postgres)

-- 1. Tabel Guru (Admin/Pembuat Soal)
CREATE TABLE IF NOT EXISTS t_guru (
    id_guru SERIAL PRIMARY KEY,
    nama_guru VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2. Tabel Sesi / Kelas
CREATE TABLE IF NOT EXISTS t_sesi (
    id_sesi SERIAL PRIMARY KEY,
    id_guru INT NOT NULL REFERENCES t_guru(id_guru) ON DELETE CASCADE,
    kode_kelas VARCHAR(10) NOT NULL UNIQUE,
    judul_sesi VARCHAR(100) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3. Tabel Siswa (Peserta Passwordless per Sesi Kelas)
CREATE TABLE IF NOT EXISTS t_siswa (
    id_siswa SERIAL PRIMARY KEY,
    id_sesi INT NOT NULL REFERENCES t_sesi(id_sesi) ON DELETE CASCADE,
    nama_siswa VARCHAR(100) NOT NULL,
    total_skor INT NOT NULL DEFAULT 0 CHECK (total_skor >= 0),
    joined_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4. Tabel Soal (Level 1-3 melekat statis pada masing-masing soal)
CREATE TABLE IF NOT EXISTS t_soal (
    id_soal SERIAL PRIMARY KEY,
    id_sesi INT NOT NULL REFERENCES t_sesi(id_sesi) ON DELETE CASCADE,
    level INT NOT NULL CHECK (level IN (1, 2, 3)),
    soal TEXT NOT NULL
);

-- 5. Tabel Opsi Kartu Kalimat (Maksimal 10 Opsi: A - J)
CREATE TABLE IF NOT EXISTS t_opsi (
    id_opsi SERIAL PRIMARY KEY,
    id_soal INT NOT NULL REFERENCES t_soal(id_soal) ON DELETE CASCADE,
    label CHAR(1) NOT NULL CHECK (label IN ('A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J')),
    opsi TEXT NOT NULL,
    UNIQUE (id_soal, label)
);

-- 6. Tabel Alternatif Kunci Jawaban (contoh: 'ABE', 'BAE')
CREATE TABLE IF NOT EXISTS t_kunci (
    id_kunci SERIAL PRIMARY KEY,
    id_soal INT NOT NULL REFERENCES t_soal(id_soal) ON DELETE CASCADE,
    jawaban VARCHAR(10) NOT NULL,
    UNIQUE (id_soal, jawaban)
);

-- 7. Tabel Progress Siswa per Soal
CREATE TABLE IF NOT EXISTS t_progress (
    id_progress SERIAL PRIMARY KEY,
    id_siswa INT NOT NULL REFERENCES t_siswa(id_siswa) ON DELETE CASCADE,
    id_soal INT NOT NULL REFERENCES t_soal(id_soal) ON DELETE CASCADE,
    jawaban_terakhir VARCHAR(10),
    is_benar BOOLEAN NOT NULL DEFAULT FALSE,
    jumlah_percobaan INT NOT NULL DEFAULT 0 CHECK (jumlah_percobaan >= 0),
    waktu_selesai TIMESTAMPTZ,
    UNIQUE (id_siswa, id_soal)
);

-- Index untuk mempercepat query sesi, soal, progres, dan leaderboard
CREATE INDEX IF NOT EXISTS idx_t_sesi_guru ON t_sesi(id_guru);
CREATE INDEX IF NOT EXISTS idx_t_siswa_sesi_skor ON t_siswa(id_sesi, total_skor DESC);
CREATE INDEX IF NOT EXISTS idx_t_soal_sesi ON t_soal(id_sesi, id_soal);
CREATE INDEX IF NOT EXISTS idx_t_opsi_soal ON t_opsi(id_soal);
CREATE INDEX IF NOT EXISTS idx_t_kunci_soal ON t_kunci(id_soal);
CREATE INDEX IF NOT EXISTS idx_t_progress_siswa ON t_progress(id_siswa);
