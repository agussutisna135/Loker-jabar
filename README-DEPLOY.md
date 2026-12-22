# Panduan Deploy & Pemulihan LokerJabar.my.id

Paket `lokerjabar-ready-to-deploy.zip` ini berisi **seluruh file statis siap tayang** **LokerJabar.my.id** (HTML, CSS, JavaScript vanilla + Firebase SDK ESM via CDN, gambar, halaman `/lowongan/`, `CNAME`, `ads.txt`, `robots.txt`, `sitemap.xml`, dan `.nojekyll`) untuk **GitHub Pages** (`https://github.com/agussutisna135/Loker-jabar`).

> **PENTING — Agar tidak blank page lagi:**
> 1. **JANGAN** mengunggah ZIP proyek utama AI Studio (yang berisi `src/`, `App.tsx`, `main.tsx`, `package.json`, `server.ts`, `public/`, dan `index.html` berukuran ~857 byte).
> 2. **JANGAN** memakai tombol **"choose your files"** di GitHub Web saat mengunggah folder, karena tombol itu menghapus struktur folder (`assets/`, `lowongan/`, `scripts/`) dan menaruh semua file datar di root.

## 1. Struktur Wajib di Root Repositori `Loker-jabar` (branch `main`)

Setelah diekstrak, isi root repositori harus persis seperti ini (bukan di dalam subfolder `site/` tambahan):

- `index.html` (ukuran ~102 KB, **bukan** ~857 byte)
- `CNAME` (berisi `lokerjabar.my.id`)
- `.nojekyll` (file kosong agar GitHub Pages melewati Jekyll)
- `ads.txt`, `robots.txt`, `sitemap.xml`, `site.webmanifest`, `firestore.rules`
- `admin.html`, `404.html`, `artikel.html`, `tentang-kami.html`, `kontak.html`, `pedoman-editorial.html`, `kebijakan-privasi.html`, `disclaimer.html`, `syarat-ketentuan.html`, dan 15 file artikel `.html`
- `favicon.ico`, `favicon-32.png`, `favicon-48.png`, `favicon-192.png`, `favicon-512.png`, `apple-touch-icon.png`, `poster-template.png`
- Folder `assets/` (`css/`, `js/`, `images/`, `images/jobs/`)
- Folder `lowongan/` (`index.html` + halaman detail tiap lowongan)
- Folder `scripts/` (`sync-seo-pages.mjs`)
- Folder `.github/workflows/` (`sync-seo.yml` — opsional untuk sinkronisasi SEO harian otomatis)

## 2. Cara Deploy (Pilih Salah Satu)

### Cara A — Paling Aman & Bersih (Git CLI di PC/Laptop, Termux HP, atau GitHub Codespaces)

Cara ini otomatis mempertahankan seluruh folder (termasuk `.nojekyll` dan `.github/`) serta menghapus file sisa upload datar yang lama:

```bash
git clone https://github.com/agussutisna135/Loker-jabar.git
cd Loker-jabar
# Simpan cadangan commit lama jika perlu:
git branch backup-sebelum-pulih
# Bersihkan semua file lama di root (kecuali folder .git):
git rm -rf .
# Ekstrak ZIP final langsung ke folder repo ini:
unzip -o /path/ke/lokerjabar-ready-to-deploy.zip -d .
# Pastikan CNAME dan struktur folder benar:
cat CNAME && ls -la
# Commit dan push:
git add -A
git commit -m "fix: pulihkan struktur statis LokerJabar untuk GitHub Pages"
git push origin main
```

### Cara B — GitHub Desktop (PC/Laptop)

1. Clone repositori `agussutisna135/Loker-jabar` lalu buka foldernya (*Show in Explorer / Finder*).
2. Hapus semua file di dalam folder tersebut **kecuali folder `.git`** (jika tersembunyi, biarkan saja).
3. Ekstrak seluruh isi `lokerjabar-ready-to-deploy.zip` langsung ke dalam folder repositori tersebut.
4. Kembali ke GitHub Desktop, isi ringkasan commit, klik **Commit to main**, lalu **Push origin**.

### Cara C — Browser PC/Laptop (Drag & Drop ke GitHub Web)

1. Hapus file sisa yang salah tempat dari root repo (file `*_xxxxxxxx.*`, `App.tsx`, `main.tsx`, `index.css`, `package.json`, `metadata.json`, `*.mjs`, `*.zip`, `site.css`, `admin.js`, `firebase-config.js`, `home.js`, `job-detail.js`, `job-utils.js`, `nav.js`, `report-modal.js`, `asisten-gudang-job-mwtfcr29.html`).
2. Ekstrak `lokerjabar-ready-to-deploy.zip` ke sebuah folder sementara di komputer.
3. Buka repo GitHub → **Add file** → **Upload files**.
4. **Seret (drag & drop)** seluruh isi folder sementara tersebut (termasuk folder `assets`, `lowongan`, `scripts`) langsung ke kotak unggah GitHub. **Jangan** klik *"choose your files"*.
5. Klik **Commit changes**. *(Catatan: GitHub Web tidak bisa mengunggah file bertitik seperti `.nojekyll` atau `.github/` lewat drag-and-drop; website tetap berjalan normal tanpa kedua file tersebut, namun Cara A/B lebih disarankan.)*

## 3. Verifikasi Pasca-Deploy (Tunggu 1–3 Menit)

Pastikan di **Settings → Pages**, Source tetap **Deploy from a branch** → branch **`main`** → folder **`/ (root)`**, dan Custom domain **`lokerjabar.my.id`** (Enforce HTTPS aktif).

Lalu buka ulang URL berikut (gunakan mode penyamaran / hapus cache browser jika masih tertahan cache lama):
- `https://lokerjabar.my.id/` (tampil penuh, bukan halaman putih)
- `https://lokerjabar.my.id/assets/css/site.css?v=20261217c`
- `https://lokerjabar.my.id/lowongan/`
- `https://lokerjabar.my.id/artikel.html`
- `https://lokerjabar.my.id/admin.html` (pastikan login admin Firebase berjalan)
- `https://lokerjabar.my.id/ads.txt`
- `https://lokerjabar.my.id/robots.txt`
- `https://lokerjabar.my.id/sitemap.xml`

## 4. Deploy Firestore Security Rules & Sinkronisasi SEO

1. **Firestore Rules:** Buka Firebase Console → proyek `loker-jabar-online` → **Firestore Database → Rules** → salin isi `firestore.rules` → **Publish**. (UID admin `Bl7rzmlh7WVyVisubzAvnbcIESf1` dan koleksi `jobs` tetap dipertahankan; ditambah koleksi `reports` untuk laporan lowongan.)
2. **Sinkronisasi SEO Otomatis:** Jika folder `.github/workflows/sync-seo.yml` ikut terunggah, aktifkan di tab **Actions** (otomatis setiap hari pukul 06.00 WIB, atau klik **Run workflow** kapan saja). Secara manual dapat menjalankan `node scripts/sync-seo-pages.mjs` (Node.js 18+).
3. **Google Search Console:** Kirim ulang `https://lokerjabar.my.id/sitemap.xml` setelah domain kembali normal.
