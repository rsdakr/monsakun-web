-- Data Dummy Awal MONSAKUN Web App (7 Tabel)
-- Jalankan setelah database/schema.sql

-- 1. Akun Guru Dummy
-- Catatan: Ganti hash password berikut dengan hash bcryptjs asli sebelum digunakan login.
-- Contoh generate hash via Node: node -e "console.log(require('bcryptjs').hashSync('guru123', 10))"
INSERT INTO t_guru (id_guru, nama_guru, email, password)
VALUES (1, 'Ibu Sari', 'guru@monsakun.id', '$2a$10$replaceWithValidBcryptHashBeforeProductionUse000000000000')
ON CONFLICT (email) DO NOTHING;

-- 2. Sesi / Kelas Dummy
INSERT INTO t_sesi (id_sesi, id_guru, kode_kelas, judul_sesi, is_active)
VALUES (1, 1, 'SD4A', 'Latihan Cerita Kelas 4A', TRUE)
ON CONFLICT (kode_kelas) DO NOTHING;

-- 3. Contoh Soal Dummy (level melekat statis pada tiap soal)
INSERT INTO t_soal (id_soal, id_sesi, level, soal) VALUES
    (1, 1, 1, 'Susunlah cerita matematika yang sesuai dengan ekspresi: 2 + 3 = 5'),
    (2, 1, 2, 'Susunlah cerita matematika yang sesuai dengan ekspresi: 12 - 4 = 8'),
    (3, 1, 3, 'Susunlah cerita matematika yang sesuai dengan ekspresi: 3 x 4 = 12')
ON CONFLICT (id_soal) DO NOTHING;

-- 4. Contoh Opsi Kalimat untuk Soal #1 (mendukung A-J, contoh 6 opsi A-F)
INSERT INTO t_opsi (id_soal, label, opsi) VALUES
    (1, 'A', 'Ayah memiliki 2 buah buku di meja.'),
    (1, 'B', 'Ibu membelikan 3 buah buku lagi untuk Ayah.'),
    (1, 'C', 'Ayah memberikan 3 buah buku kepada paman.'),
    (1, 'D', 'Di rak terdapat 10 buah pensil.'),
    (1, 'E', 'Sekarang jumlah buku Ayah ada 5 buah.'),
    (1, 'F', 'Sekarang sisa buku Ayah ada 1 buah.')
ON CONFLICT (id_soal, label) DO NOTHING;

-- 5. Contoh Alternatif Kunci Jawaban untuk Soal #1
INSERT INTO t_kunci (id_soal, jawaban) VALUES
    (1, 'ABE'),
    (1, 'BAE')
ON CONFLICT (id_soal, jawaban) DO NOTHING;

-- 6. Contoh Siswa & Progress Dummy
INSERT INTO t_siswa (id_siswa, id_sesi, nama_siswa, total_skor) VALUES
    (1, 1, 'Ani', 100),
    (2, 1, 'Bima', 80)
ON CONFLICT (id_siswa) DO NOTHING;

INSERT INTO t_progress (id_siswa, id_soal, jawaban_terakhir, is_benar, jumlah_percobaan, waktu_selesai) VALUES
    (1, 1, 'ABE', TRUE, 1, CURRENT_TIMESTAMP),
    (2, 1, 'BAE', TRUE, 2, CURRENT_TIMESTAMP)
ON CONFLICT (id_siswa, id_soal) DO NOTHING;

-- Sinkronisasi sequence setelah explicit ID insert
SELECT setval(pg_get_serial_sequence('t_guru', 'id_guru'), COALESCE(MAX(id_guru), 1)) FROM t_guru;
SELECT setval(pg_get_serial_sequence('t_sesi', 'id_sesi'), COALESCE(MAX(id_sesi), 1)) FROM t_sesi;
SELECT setval(pg_get_serial_sequence('t_soal', 'id_soal'), COALESCE(MAX(id_soal), 1)) FROM t_soal;
SELECT setval(pg_get_serial_sequence('t_siswa', 'id_siswa'), COALESCE(MAX(id_siswa), 1)) FROM t_siswa;
