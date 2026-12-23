# Catatan Perbaikan Teknis AdSense — LokerJabar

Paket ini dibuat dari ZIP yang dikirim pemilik situs pada 23 Desember 2026.

## Perubahan yang dilakukan
- Menghapus salinan file duplikat berakhiran hash 8 karakter yang tidak dirujuk file situs, termasuk salinan halaman utama lama yang berukuran sekitar 2,38 MB.
- Menghapus arsip ZIP cadangan yang berada di dalam folder publikasi.
- Memperbaiki 19 URL canonical halaman lowongan: file lowongan berada di direktori root, sehingga canonical diarahkan ke URL root yang sesuai dengan lokasi file sebenarnya.
- Memperbaiki URL halaman lowongan di `sitemap.xml` agar sama dengan lokasi file yang benar.
- Menghapus URL `/lowongan/` dari sitemap karena halaman tersebut hanya melakukan redirect ke `/#jobsSection` dan sudah memakai `noindex`.
- Mempertahankan halaman utama, halaman artikel, halaman kebijakan, file admin, konfigurasi Firebase, APK, aset, `robots.txt`, dan `ads.txt`.

## Hasil pemeriksaan teknis
- `ads.txt` berisi entri Google AdSense untuk ID penayang yang diberikan pemilik.
- `robots.txt` mengizinkan Googlebot dan Mediapartners-Google merayapi situs serta menunjuk ke `sitemap.xml`.
- Halaman lowongan kini menggunakan canonical yang cocok dengan URL file sebenarnya.
- Sitemap telah disesuaikan dengan file yang ada di paket.

## Masih perlu diperiksa sebelum mengajukan ulang
- Pastikan ZIP ini yang dipublikasikan ke GitHub Pages dan domain live sudah memperlihatkan versi baru.
- Periksa satu per satu apakah setiap lowongan masih aktif, tenggatnya benar, dan tautan sumber benar-benar menuju kanal rekrutmen yang dapat dipercaya.
- Periksa Search Console untuk URL lama `/lowongan/*.html` dan lakukan inspeksi URL setelah situs diperbarui.
- Pastikan halaman penting dapat dibuka dari ponsel dan tidak ada tautan rusak.
- Alasan spesifik penolakan AdSense belum terlihat pada email yang diberikan, sehingga paket ini tidak dapat menjamin persetujuan.

Google tetap melakukan penilaian akhir terhadap kualitas konten, pengalaman pengguna, dan kepatuhan kebijakan.
