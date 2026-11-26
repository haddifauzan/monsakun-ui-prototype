# MONSAKUN — Prototype Referensi UI/UX (React + Vite.js)

Prototype interaktif front-end MONSAKUN yang disusun berdasarkan dokumen spesifikasi `design.md`, `PRD.md`, `user-flow.md`, serta referensi visual KidoTV & stiker kawaii flat 2D.

## Cara Menjalankan di Lokal

Pastikan Node.js (v18+) sudah terpasang di komputermu.

1. Ekstrak folder `monsakun-ui-prototype`.
2. Buka terminal di dalam folder tersebut, lalu jalankan:
   ```bash
   npm install
   npm run dev
   ```
3. Buka URL lokal yang muncul di terminal (biasanya `http://localhost:5173`).

## Yang Bisa Dicoba di Prototype Ini

- **Landing Page (`/`)**: Pilih jalur **Saya Siswa** atau **Saya Guru**.
- **Antarmuka Siswa (Tanpa Sidebar, Kanvas Ungu `#A51BB4`)**:
  - **Gabung Kelas**: Gunakan kode demo `KLS4A2` lalu masukkan nama panggilan.
  - **Dashboard Siswa**: Strip *Lanjut Main*, panel putih 2×2 menu tile (*Main, Level, Progresku, Papan Skor*), chip ringkasan poin, dan modal Profil + Keluar Kelas.
  - **Pilih Level**: Progression berurutan (Level 1 Selesai, Level 2 Terbuka, Level 3 Terkunci dengan animasi wiggle + toast).
  - **Gameplay MONSAKUN**: Drag-and-drop & Tap-to-place kartu kalimat ke slot dinamis (3 dan 4 slot), validasi multi-urutan benar, umpan balik salah lembut + kemunculan tombol **💡 Petunjuk** setelah salah pertama, serta modal perayaan jawaban benar & unlock level.
  - **Progresku & Papan Skor**: Progress bar per level, riwayat main, dan podium top-3 flat.
- **Antarmuka Guru (Sidebar, Kanvas `#F7F5FC`, Font Inter + Fredoka)**:
  - **Dashboard Guru & Manajemen Kelas**: Buat kelas baru (otomatis buat kode 6 karakter), salin kode, dan **Mode Proyektor** layar penuh.
  - **Detail Kelas (5 Tab)**: Ringkasan, Siswa, Level (reorder urutan + toggle Draft/Published), Matriks Progres, dan Papan Skor tabel.
  - **Soal Bawaan**: Filter kategori, Preview soal dengan komponen `PlayBoard` yang sama + panel Kunci Jawaban khusus guru, dan tambahkan ke level.
  - **Editor Soal Mandiri**: Layout 2 kolom dengan **Live Preview** interaktif di sisi kanan.
