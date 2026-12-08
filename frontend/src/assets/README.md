# Aset Modular Lock In! (Siap Tempel Hasil Ekspor Canva)

Struktur folder ini dirancang agar Anda dapat langsung mengganti aset bawaan dengan hasil ekspor PNG/SVG dari Canva tanpa mengubah logika interaksi:

1. **Logo Utama (`LOCK IN!`)**
   - Taruh file logo PNG/SVG hasil ekspor Canva ke `src/assets/` (misalnya `src/assets/logo-canva.png`).
   - Buka `src/assets/index.js`, import file tersebut, lalu isi `ASSETS.customLogoUrl`.

2. **Badan Maskot Kepingan Puzzle (Tanpa Bola Mata)**
   - Ekspor badan puzzle dari Canva **tanpa bola mata**, lalu taruh di `src/assets/mascots/`.
   - Ganti URL import pada `ASSETS.mascotBodies` (`indigo`, `gold`, `teal`, `coral`) di `src/assets/index.js`.
   - Jika posisi mata sedikit bergeser, sesuaikan koordinat `eyeAnchors` (skala `0–140`) di `src/assets/index.js`. Komponen mata interaktif (`eye-tracking` mouse/touch & kedipan acak) akan otomatis merender di atas badan maskot baru Anda!

3. **Font Lokal Kustom (`M PLUS` & `Inter`)**
   - Saat ini font `M PLUS Rounded 1c` dan `Inter` sudah dibundel **lokal** melalui `@fontsource` (100% offline-ready).
   - Jika Anda ingin memakai file `.ttf` / `.woff2` lokal milik sendiri, letakkan di `src/assets/fonts/` lalu aktifkan blok `@font-face` pada `src/styles/fonts.css`.
