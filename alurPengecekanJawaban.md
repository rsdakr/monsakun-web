```mermaid
sequenceDiagram
    autonumber
    actor S as Siswa
    participant MB as MonsakunBoard.jsx
    participant PP as PlayPage.jsx
    participant API as services/api.js
    participant R as routes/gameRoutes.js
    participant GC as gameController.js
    participant DB as PostgreSQL

    S->>MB: Isi 3 slot, klik Cek Jawaban atau Enter
    MB->>PP: onSubmitAnswer("ABE")
    PP->>API: handleCheckAnswer lalu checkJawaban()
    API->>R: POST /api/game/check-answer
    R->>GC: checkAnswer()

    alt ID bukan angka bulat atau jawaban bukan 3 karakter
        GC-->>API: 400 data tidak valid
        API-->>PP: lempar error
        PP-->>S: Toast error
    else Format valid
        GC->>DB: BEGIN
        GC->>DB: Cek siswa dan soal ada di sesi yang sama
        alt Tidak cocok
            GC->>DB: ROLLBACK
            GC-->>API: 404
            API-->>PP: lempar error
            PP-->>S: Toast error
        else Cocok
            GC->>DB: SELECT jawaban FROM t_kunci
            Note over GC: is_benar = jawaban sama persis<br/>dengan salah satu kunci
            GC->>DB: SELECT t_progress FOR UPDATE
            alt Percobaan pertama
                GC->>DB: INSERT t_progress
            else Sudah pernah mencoba
                GC->>DB: UPDATE jumlah_percobaan + 1
            end
            opt Benar dan belum pernah benar
                GC->>DB: UPDATE t_siswa total_skor + 100
            end
            GC->>DB: COMMIT
            GC-->>API: is_benar, already_solved, poin, total_skor, progress
            API->>API: update skor di localStorage
            API-->>PP: data hasil
            alt Benar
                PP-->>S: Confetti, suara, modal Kunci Terbuka
            else Salah
                PP-->>MB: externalFeedback "wrong"
                MB-->>S: Papan goyang, maskot memberi respons
            end
        end
    end
```