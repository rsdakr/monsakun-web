# MONSAKUN Web App

Aplikasi web pembelajaran matematika berbasis penyusunan kartu kalimat cerita (*MONSAKUN*) untuk siswa SD kelas 4, 5, dan 6, dilengkapi mode Admin (Guru) dan papan peringkat (*ranking*).

## Tech Stack
- **Frontend:** React (Vite), Tailwind CSS, React Router DOM, Axios
- **Backend:** Node.js, Express.js, `cors`, `dotenv`, `bcryptjs`, `jsonwebtoken`
- **Database:** PostgreSQL (Netlify DB / Neon) menggunakan Raw SQL (`pg` / `node-postgres`, parameterized queries)

## Aturan Kolaborasi Lintas OS (Windows & Linux)
Repositori ini menggunakan `.gitattributes` dengan aturan `* text=auto eol=lf` agar seluruh file menggunakan line ending **LF**.

Jika Anda menggunakan **Windows**, pastikan konfigurasi Git lokal tidak memaksa konversi ke CRLF:
```bash
git config core.autocrlf input
```

## Prasyarat
- Node.js (v18+ disarankan)
- npm
- PostgreSQL database (lokal atau cloud seperti Neon / Netlify DB)

## Setup Lokal

### 1. Setup Database
1. Buat database PostgreSQL baru (atau gunakan connection string dari Neon / Netlify DB).
2. Jalankan skrip DDL untuk membuat tabel:
   ```bash
   psql "$DATABASE_URL" -f database/schema.sql
   ```
3. (Opsional) Isi data dummy awal:
   ```bash
   psql "$DATABASE_URL" -f database/seed.sql
   ```

### 2. Setup Backend
**Linux / macOS:**
```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

**Windows (PowerShell):**
```powershell
cd backend
Copy-Item .env.example .env
npm install
npm run dev
```

Sesuaikan variabel di `backend/.env`:
- `PORT`: Port server Express (default `5000`)
- `DATABASE_URL`: Connection string PostgreSQL
- `JWT_SECRET`: Secret key untuk signing JWT admin

### 3. Setup Frontend
**Linux / macOS:**
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

**Windows (PowerShell):**
```powershell
cd frontend
Copy-Item .env.example .env
npm install
npm run dev
```

Sesuaikan variabel di `frontend/.env`:
- `VITE_API_BASE_URL`: URL dasar API backend (contoh: `http://localhost:5000/api`)

## Struktur Direktori
```text
├── .gitattributes
├── .gitignore
├── README.md
├── database/
│   ├── schema.sql
│   └── seed.sql
├── backend/
└── frontend/
```
