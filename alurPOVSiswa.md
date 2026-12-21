```mermaid
flowchart TD
    A["Buka web<br/>FE/pages/LandingPage.jsx"] --> S{"Ada sesi siswa<br/>di localStorage?"}
    S -->|"Ya, pilih lanjut"| P
    S -->|"Tidak, klik Start"| B["Isi nama dan kode kelas<br/>FE/pages/AuthPage.jsx"]
    B -->|"saat mengetik kode, min. 3 huruf"| C["GET /api/game/preview/:kode<br/>previewSessionByCode"]
    C -.->|"animasi gembok"| B
    B -->|"Masuk"| D["POST /api/game/join<br/>joinSession di BE/controllers/gameController.js"]
    D --> E{"Nama dan kode terisi,<br/>kelas ada, aktif,<br/>dan punya soal?"}
    E -->|Tidak| B
    E -->|Ya| F{"Nama sudah ada<br/>di kelas ini?"}
    F -->|Ya| G["Lanjutkan progres lama"]
    F -->|Tidak| H["Insert t_siswa, skor 0"]
    G --> I["Simpan sesi di localStorage<br/>FE/services/api.js"]
    H --> I
    I --> P["FE/pages/PlayPage.jsx"]
    P --> Q["GET /api/game/sessions/:kode/questions<br/>getSessionQuestions<br/>kunci jawaban tidak dikirim"]
    Q --> R["Susun 3 kartu<br/>FE/components/game/MonsakunBoard.jsx"]
    R -->|"Cek Jawaban"| T["Proses cek jawaban<br/>lihat diagram 3"]
    T --> U{"Benar?"}
    U -->|Tidak| R
    U -->|Ya| V{"Soal di nomor terakhir?"}
    V -->|"Tidak, soal berikutnya"| R
    V -->|Ya| W["FE/pages/FinishLeaderboardPage.jsx"]
    W --> X["GET /api/game/leaderboard/:kode<br/>getLeaderboard"]
    P -.->|"ikon piala"| Y["FE/components/game/LeaderboardView.jsx"]
    Y -.-> X    
```