# Panduan Deploy LokerJabar.my.id

Paket ini berisi seluruh source code statis **LokerJabar.my.id** yang telah diperbaiki dan siap diunggah ke **GitHub Pages** (maupun hosting statis seperti Netlify, Cloudflare Pages, atau cPanel).

## 1. Unggah ke Hosting / GitHub Pages
1. Ekstrak seluruh isi file ZIP `lokerjabar-ready-to-deploy.zip` ke root repositori `Loker-jabar` (timpa file lama).
2. Pastikan file `CNAME`, `ads.txt`, `robots.txt`, `sitemap.xml`, `index.html`, folder `assets/`, dan folder `lowongan/` berada di root repositori (bukan di dalam subfolder tambahan).
3. Pastikan file `CNAME` tetap berisi `lokerjabar.my.id`.

## 2. Deploy Firestore Security Rules Terbaru
1. Buka **Firebase Console** -> proyek **`loker-jabar-online`** -> **Firestore Database** -> tab **Rules**.
2. Salin isi file `firestore.rules` dari paket ini lalu klik **Publish**.
3. Rules baru tetap mempertahankan UID admin utama (`Bl7rzmlh7WVyVisubzAvnbcIESf1`), akses baca publik hanya untuk `status == "published"`, dan penambahan `viewCount`/`views` tepat `+1`, serta menambahkan koleksi `reports` agar pengunjung dapat mengirim laporan lowongan mencurigakan secara aman.
4. *Catatan:* Jika Anda juga ingin login menggunakan email admin kedua (`agussutisna135@gmail.com` atau `lokerjabar1@gmail.com` bila UID-nya berbeda), tambahkan UID akun tersebut ke fungsi `isAdmin()` di `firestore.rules`.

## 3. Memperbarui Halaman Statis Lowongan & Sitemap
Setiap kali ada lowongan baru atau perubahan status di panel admin (`/admin.html`), pengunjung langsung melihatnya secara real-time di beranda dari Firestore. Agar halaman permanen `/lowongan/*.html` dan `sitemap.xml` juga ikut diperbarui untuk Googlebot:
- **Otomatis (GitHub Actions):** Aktifkan workflow `.github/workflows/sync-seo.yml` di tab **Actions** repositori GitHub Anda (berjalan otomatis setiap hari pukul 06.00 WIB, atau klik **Run workflow** kapan saja).
- **Manual (di komputer):** Jalankan `node scripts/sync-seo-pages.mjs` (membutuhkan Node.js 18+), lalu commit/upload perubahan `index.html`, `sitemap.xml`, dan folder `lowongan/`.

## 4. Pemeriksaan Pasca-Deploy
- Pastikan URL berikut dapat dibuka (status HTTP 200):
  - `https://lokerjabar.my.id/`
  - `https://lokerjabar.my.id/ads.txt`
  - `https://lokerjabar.my.id/robots.txt`
  - `https://lokerjabar.my.id/sitemap.xml`
  - `https://lokerjabar.my.id/admin.html` (pastikan login admin berjalan normal)
  - `https://lokerjabar.my.id/lowongan/`
- Kirim ulang `https://lokerjabar.my.id/sitemap.xml` di **Google Search Console**.
- Uji beberapa URL `/lowongan/...` menggunakan **Google Rich Results Test** untuk memverifikasi schema `JobPosting`.
- Bersihkan/perbarui beberapa tautan lowongan lama di Firestore yang masih mengarah ke halaman beranda umum (`gemilangplafonpvc.com/`, `great-apparel.co.id/`, `ptdika.com/`, `glints.com/`), halaman login (`secure.indeed.com/auth`), atau pemendek tautan (`tinyurl.com`, `share.google`) agar mengarah langsung ke pengumuman resmi.
