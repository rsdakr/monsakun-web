```mermaid
flowchart TD
    A["FE/pages/AuthPage.jsx<br/>tab guru"] --> B{"Daftar atau login?"}
    B -->|Daftar| C["POST /api/auth/register<br/>registerGuru"]
    B -->|Login| D["POST /api/auth/login<br/>loginGuru"]
    C --> E["BE/controllers/authController.js<br/>bcrypt + buat JWT 7 hari"]
    D --> E
    E -->|Gagal| A
    E -->|Berhasil| F["Token disimpan di localStorage<br/>FE/services/api.js"]
    F --> G["FE/pages/guru/GuruDashboardPage.jsx<br/>bingkai: FE/components/guru/GuruLayout.jsx"]

    G --> M["BE/middlewares/authMiddleware.js<br/>verifyGuruToken untuk semua /api/admin"]
    M --> N["BE/controllers/adminController.js"]

    G --> H["Kelola kelas:<br/>buat, buka/tutup, duplikat, hapus"]
    H -->|"/api/admin/sessions"| M

    G --> I["Bank soal<br/>FE/pages/guru/GuruSoalPage.jsx"]
    I --> J["Tambah, edit, hapus soal<br/>level, kartu opsi, kunci jawaban"]
    J -->|"/api/admin/.../questions"| M
    I --> K["Preview soal<br/>cek kunci di browser saja"]

    G --> L["Monitoring<br/>FE/pages/guru/GuruMonitorPage.jsx"]
    L -->|"GET progress, tiap 10 detik"| M
    L --> O["Export CSV<br/>buildMonitoringCsv di api.js"]

    N --> DB[("t_sesi, t_soal, t_opsi,<br/>t_kunci, t_siswa, t_progress")]
```