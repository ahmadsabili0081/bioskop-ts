# 🎬 Bioskop TS

Aplikasi pemesanan tiket bioskop berbasis web. Pengguna bisa melihat daftar film, memilih kursi, lalu menyelesaikan pembayaran. Admin bisa mengelola data film lewat fitur CRUD.

## Fitur

### 🏠 Halaman Depan
- Menampilkan daftar film yang sedang tayang
- Informasi singkat tiap film (poster, judul, genre, durasi)
- Akses cepat ke detail film dan pemesanan tiket

### 🛠️ CRUD
- **Create**: tambah data film baru
- **Read**: lihat daftar dan detail film
- **Update**: ubah data film yang sudah ada
- **Delete**: hapus data film

### 💺 Pilih Kursi
- Tampilan denah kursi interaktif
- Status kursi jelas: tersedia, dipilih, dan sudah terisi
- Kursi yang sudah dipesan tidak bisa dipilih lagi
- Total harga dihitung otomatis sesuai jumlah kursi

### 💳 Pembayaran
- Ringkasan pesanan sebelum membayar (film, jadwal, kursi, total)
- Pilihan metode pembayaran
- Status pesanan setelah pembayaran berhasil

## Alur Penggunaan

1. Buka halaman depan dan pilih film
2. Pilih jadwal tayang
3. Pilih kursi di denah
4. Cek ringkasan pesanan
5. Lakukan pembayaran
6. Tiket berhasil dipesan

## Teknologi

- [Laravel](https://laravel.com) sebagai backend
- [Inertia.js](https://inertiajs.com) sebagai penghubung backend dan frontend
- [React](https://react.dev) dengan TypeScript untuk antarmuka
- [Vite](https://vitejs.dev) sebagai bundler
- [Tailwind CSS](https://tailwindcss.com) untuk styling
- MySQL sebagai database

## Persyaratan

- PHP 8.2 atau lebih baru
- Composer
- Node.js 18 atau lebih baru
- MySQL

## Instalasi

```bash
git clone https://github.com/ahmadsabili0081/bioskop-ts.git
cd bioskop-ts
composer install
npm install
```

Salin file environment, lalu atur koneksi database di `.env`:

```bash
cp .env.example .env
php artisan key:generate
```

Jalankan migrasi dan seeder:

```bash
php artisan migrate --seed
```

Jalankan aplikasi di dua terminal:

```bash
php artisan serve
```

```bash
npm run dev
```

Buka `http://127.0.0.1:8000` di browser.

## Struktur Folder

```
bioskop-ts/
├── app/
│   ├── Http/Controllers/   controller (film, kursi, pembayaran)
│   └── Models/             model Eloquent
├── database/
│   ├── migrations/
│   └── seeders/
├── resources/
│   └── js/
│       ├── Pages/          halaman Inertia (beranda, film, kursi, pembayaran)
│       ├── Components/     komponen UI
│       └── types/          definisi tipe TypeScript
├── routes/
│   └── web.php
└── README.md
```

## Screenshot


## Kontribusi

Branch `main` dilindungi, jadi semua perubahan masuk lewat pull request.

1. Fork atau buat branch baru
2. Commit perubahan
3. Buka pull request ke `main`

## Author

**Ahmad Sabili**
GitHub: [@ahmadsabili0081](https://github.com/ahmadsabili0081)
