# alurDatabase

```mermaid
erDiagram
    t_guru ||--o{ t_sesi : membuat
    t_sesi ||--o{ t_siswa : diikuti
    t_sesi ||--o{ t_soal : berisi
    t_soal ||--o{ t_opsi : punya
    t_soal ||--o{ t_kunci : punya
    t_siswa ||--o{ t_progress : mencatat
    t_soal ||--o{ t_progress : dicatat
    t_guru {
        int id_guru PK
        string nama_guru
        string email UK
        string password
    }
    t_sesi {
        int id_sesi PK
        int id_guru FK
        string kode_kelas UK
        string judul_sesi
        boolean is_active
    }
    t_siswa {
        int id_siswa PK
        int id_sesi FK
        string nama_siswa
        int total_skor
    }
    t_soal {
        int id_soal PK
        int id_sesi FK
        int level
        string soal
    }
    t_opsi {
        int id_opsi PK
        int id_soal FK
        string label
        string opsi
    }
    t_kunci {
        int id_kunci PK
        int id_soal FK
        string jawaban
    }
    t_progress {
        int id_progress PK
        int id_siswa FK
        int id_soal FK
        string jawaban_terakhir
        boolean is_benar
        int jumlah_percobaan
        datetime waktu_selesai
    }
```
