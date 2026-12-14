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

- TypeScript
- `<framework / library yang dipakai>`
- `<database yang dipakai>`
- `<library pembayaran, kalau ada>`

## Instalasi

```bash
git clone https://github.com/ahmadsabili0081/bioskop-ts.git
cd bioskop-ts
npm install
```

Salin file environment lalu isi sesuai kebutuhan:

```bash
cp .env.example .env
```

Jalankan aplikasi:

```bash
npm run dev
```

Buka `http://localhost:3000` di browser.

## Struktur Folder

```
bioskop-ts/
├── src/
│   ├── pages/        halaman (beranda, film, kursi, pembayaran)
│   ├── components/   komponen UI
│   └── ...
├── package.json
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
