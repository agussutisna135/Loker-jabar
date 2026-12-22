# Perbaikan SEO JobPosting

Perubahan ini memperluas generator halaman lowongan dan panel admin tanpa mengubah desain utama situs.

- `streetAddress` dan `postalCode` ditambahkan ke schema hanya jika diisi berdasarkan alamat kerja yang benar.
- `baseSalary` ditambahkan hanya jika kolom Gaji berisi angka nominal yang jelas. Teks "Negosiasi", "Kompetitif", atau "Tidak dicantumkan" tidak dibuat menjadi angka.
- `validThrough` tetap menggunakan tanggal batas lamaran yang benar dari kolom admin. Tidak ada tanggal tutup yang dibuat-buat.
- Lowongan kedaluwarsa tetap tidak diberi schema JobPosting dan tetap mengikuti aturan `noindex` yang sudah ada.

## Setelah deploy
1. Edit setiap lowongan aktif di panel admin. Isi alamat jalan, kode pos, gaji numerik, dan tanggal batas hanya jika datanya tersedia dari pengumuman lowongan.
2. Jalankan GitHub Actions **Sinkronisasi SEO** (atau jalankan `node scripts/sync-seo-pages.mjs` dengan Node.js 18+).
3. Periksa URL lowongan melalui Google Rich Results Test, lalu klik validasi perbaikan di Search Console.

Google menyebut empat properti tersebut sebagai saran non-kritis. Jika sumber lowongan tidak menyebut suatu data, lebih aman mengosongkannya daripada menebak.
