import fs from "node:fs";
import path from "node:path";
import {
  renderPage, renderFavicons, renderFonts, ASSET_VER, SITE_ORIGIN, CONTACT_EMAIL, WA_URL, TG_URL,
  UPDATED_ISO, UPDATED_LABEL, LOGO_URL, pageBreadcrumb
} from "./layout.mjs";

const SITE_DIR = path.resolve("site");

function write(rel, content) {
  const full = path.join(SITE_DIR, rel);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content, "utf8");
}

// 1. index.html (with static job placeholders populated by sync-seo-pages.mjs)
const homeJsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "LokerJabar.my.id",
    alternateName: "Info Loker Jabar",
    url: `${SITE_ORIGIN}/`,
    inLanguage: "id-ID",
    description: "Portal informasi lowongan kerja independen dan panduan karier gratis untuk wilayah Sukabumi dan Jawa Barat."
  },
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "LokerJabar",
    url: `${SITE_ORIGIN}/`,
    logo: LOGO_URL,
    email: CONTACT_EMAIL,
    areaServed: { "@type": "AdministrativeArea", name: "Jawa Barat, Indonesia" },
    description: "Portal informasi lowongan kerja independen untuk Sukabumi dan wilayah Jawa Barat.",
    sameAs: [WA_URL, TG_URL]
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "Apakah melamar melalui LokerJabar dikenakan biaya?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Tidak. Seluruh informasi lowongan dan panduan kerja di LokerJabar.my.id dapat diakses gratis tanpa login dan tanpa pungutan biaya. Jangan membayar pihak mana pun yang mengatasnamakan LokerJabar untuk menjamin penerimaan kerja."
        }
      },
      {
        "@type": "Question",
        name: "Bagaimana memastikan lowongan masih tersedia?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Periksa tanggal tayang, batas lamaran, dan status sumber pada halaman detail lowongan, lalu konfirmasikan langsung melalui kanal resmi perusahaan karena jadwal rekrutmen dapat ditutup sewaktu-waktu."
        }
      },
      {
        "@type": "Question",
        name: "Apakah LokerJabar menjamin pelamar diterima bekerja?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Tidak. LokerJabar adalah portal informasi independen, bukan perusahaan perekrut maupun agen penyalur tenaga kerja. Seluruh proses dan keputusan seleksi menjadi wewenang perusahaan terkait."
        }
      },
      {
        "@type": "Question",
        name: "Bagaimana cara melaporkan lowongan yang mencurigakan atau keliru?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Buka halaman detail lowongan lalu klik tombol Laporkan Lowongan, atau kirimkan tautan halaman beserta bukti pendukung melalui email lokerjabar1@gmail.com di halaman Kontak."
        }
      }
    ]
  }
];

const indexHtml = renderPage({
  title: "LokerJabar | Info Lowongan Kerja Jawa Barat Terbaru",
  description: "Temukan informasi lowongan kerja terbaru di Sukabumi dan Jawa Barat lengkap dengan lokasi, kualifikasi, sumber informasi, dan panduan karier gratis.",
  canonicalPath: "/",
  includeAdSense: true,
  isHome: true,
  jsonLd: homeJsonLd,
  extraHead: `  <link rel="preload" as="image" href="/assets/images/hero-gedung-sate.webp" type="image/webp">`,
  bodyHtml: `  <section class="hero" id="heroSection">
    <div class="container">
      <div class="hero-inner">
        <h1>Temukan Lowongan Kerja di Jawa Barat</h1>
        <p class="hero-lead">Informasi rekrutmen terbaru, jelas sumbernya, dan selalu diperbarui.</p>
        <form class="search-box" id="searchForm" role="search" aria-label="Cari lowongan kerja">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7"></circle>
            <line x1="20.5" y1="20.5" x2="16.2" y2="16.2"></line>
          </svg>
          <input id="searchInput" type="search" autocomplete="off" placeholder="Cari posisi, nama perusahaan..." aria-label="Cari posisi, nama perusahaan, atau wilayah">
          <button type="button" class="search-clear hide" id="clearSearch" aria-label="Hapus kata kunci">&times;</button>
          <button type="submit" class="search-submit">Cari</button>
        </form>
        <div class="filter-grid" aria-label="Filter lowongan">
          <div class="filter-pill">
            <svg class="filter-pill-icon" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M10 2a6 6 0 0 0-6 6c0 4.1 5.05 9.25 5.42 9.62a.82.82 0 0 0 1.16 0C10.95 17.25 16 12.1 16 8a6 6 0 0 0-6-6Zm0 8.2a2.2 2.2 0 1 1 0-4.4 2.2 2.2 0 0 1 0 4.4Z" clip-rule="evenodd"/></svg>
            <span class="filter-pill-label">Semua Wilayah</span>
            <svg class="filter-pill-caret" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="4 6 8 10 12 6"/></svg>
            <select id="locationFilter" aria-label="Pilih wilayah"><option value="Semua Wilayah">Semua Wilayah</option></select>
          </div>
          <div class="filter-pill">
            <svg class="filter-pill-icon" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><rect x="3" y="3" width="6" height="6" rx="1.6"/><rect x="11" y="3" width="6" height="6" rx="1.6"/><rect x="3" y="11" width="6" height="6" rx="1.6"/><rect x="11" y="11" width="6" height="6" rx="1.6"/></svg>
            <span class="filter-pill-label">Semua Kategori</span>
            <svg class="filter-pill-caret" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="4 6 8 10 12 6"/></svg>
            <select id="categoryFilter" aria-label="Pilih kategori"><option value="Semua Kategori">Semua Kategori</option></select>
          </div>
          <div class="filter-pill">
            <svg class="filter-pill-icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="6.5" y1="4" x2="6.5" y2="16"/><polyline points="4 6.5 6.5 4 9 6.5"/><line x1="13.5" y1="16" x2="13.5" y2="4"/><polyline points="11 13.5 13.5 16 16 13.5"/></svg>
            <span class="filter-pill-label">Terbaru</span>
            <svg class="filter-pill-caret" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="4 6 8 10 12 6"/></svg>
            <select id="sortFilter" aria-label="Urutkan lowongan">
              <option value="newest">Terbaru</option>
              <option value="oldest">Terlama</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  </section>

  <main id="main-content">
    <div class="container">
      <section class="section" id="jobsSection" aria-labelledby="latestJobsTitle">
        <div class="jobs-toolbar">
          <div class="jobs-toolbar-left">
            <h2 class="jobs-heading" id="latestJobsTitle">Lowongan Terbaru</h2>
            <span class="jobs-count" id="countLabel">Memuat...</span>
          </div>
          <a class="jobs-archive-link" href="/lowongan/">Lihat Semua &rarr;</a>
        </div>
        <div class="status-tabs hide" id="statusTabs" role="tablist" aria-label="Filter status lowongan">
          <button type="button" class="tab-btn active" id="tabActive" role="tab" aria-selected="true">Lowongan Aktif (<span id="countActiveTab">0</span>)</button>
          <button type="button" class="tab-btn hide" id="tabExpired" role="tab" aria-selected="false">Arsip Kedaluwarsa (<span id="countExpiredTab">0</span>)</button>
        </div>
        <div id="firestoreNotice" class="alert alert-info hide" role="status"></div>
        <div class="job-grid" id="jobList" aria-live="polite" aria-busy="true">
          <!-- STATIC_JOBS_START -->
          <div class="empty-state">Memuat informasi lowongan kerja...</div>
          <!-- STATIC_JOBS_END -->
        </div>
      </section>

      <section class="section hide" id="detailSection" aria-live="polite"></section>

      <div id="homeEditorial">
        <section class="section card" aria-labelledby="careerGuideTitle">
          <div class="section-head" style="margin-bottom:14px;">
            <div>
              <h2 class="section-title" id="careerGuideTitle">Panduan &amp; Tips Karier Pilihan</h2>
              <p class="section-sub" style="margin-top:4px;">Baca panduan praktis sebelum mengirim lamaran agar lebih siap dan terhindar dari penipuan.</p>
            </div>
            <a class="btn btn-outline btn-sm" href="/artikel.html">Lihat Semua 15 Panduan &rarr;</a>
          </div>
          <div class="article-grid cols-4">
            <a class="article-card" href="/panduan-cv-ats-pabrik.html">
              <span class="article-card-cat">Persiapan Lamaran</span>
              <h3>Cara Membuat CV ATS Friendly untuk Melamar Kerja Pabrik</h3>
              <p>Susunan CV standar, pemilihan kata kunci posisi, dan format berkas agar mudah dibaca HRD.</p>
              <span class="article-card-meta"><span>Baca panduan</span><span>&rarr;</span></span>
            </a>
            <a class="article-card" href="/tips-lolos-psikotes-operator-produksi.html">
              <span class="article-card-cat">Seleksi &amp; Tes</span>
              <h3>Tips Psikotes Kerja Operator Produksi dan Manufaktur</h3>
              <p>Mengenal tes Kraepelin/Pauli, deret angka, tes gambar, dan cara mengatur tempo pengerjaan.</p>
              <span class="article-card-meta"><span>Baca panduan</span><span>&rarr;</span></span>
            </a>
            <a class="article-card" href="/cara-kirim-lamaran-via-email.html">
              <span class="article-card-cat">Cara Melamar</span>
              <h3>Etika dan Cara Mengirim Lamaran Kerja via Email</h3>
              <p>Contoh subjek, badan email singkat, penamaan file PDF, dan kesalahan yang sering terjadi.</p>
              <span class="article-card-meta"><span>Baca panduan</span><span>&rarr;</span></span>
            </a>
            <a class="article-card" href="/ciri-loker-palsu-penipuan.html">
              <span class="article-card-cat">Keamanan Kerja</span>
              <h3>7 Ciri Lowongan Kerja Palsu yang Wajib Diwaspadai</h3>
              <p>Kenali modus penipuan berkedok biaya administrasi, travel, dan undangan wawancara palsu.</p>
              <span class="article-card-meta"><span>Baca panduan</span><span>&rarr;</span></span>
            </a>
          </div>
        </section>

        <section class="section card" aria-labelledby="howToVerifyTitle">
          <h2 class="section-title" id="howToVerifyTitle" style="margin-bottom:14px;">Cara Aman Menggunakan LokerJabar</h2>
          <p>LokerJabar.my.id adalah portal informasi independen yang menghimpun pengumuman lowongan kerja untuk wilayah Sukabumi dan Jawa Barat. Seluruh pengunjung dapat membaca detail lowongan secara gratis tanpa login. Sebelum mengirim dokumen pribadi, terapkan empat langkah pemeriksaan berikut:</p>
          <div class="step-grid">
            <div class="step-item">
              <span class="step-num">01. Langkah</span>
              <h3>Cocokkan Kualifikasi</h3>
              <p>Periksa nama perusahaan, lokasi penempatan (termasuk kecamatan), jenis kerja, pendidikan, dan batas lamaran sebelum melamar.</p>
            </div>
            <div class="step-item">
              <span class="step-num">02. Langkah</span>
              <h3>Periksa Label Sumber</h3>
              <p>Setiap lowongan menampilkan domain sumber secara transparan. Buka pengumuman asli dan baca <a href="/pedoman-editorial.html">Pedoman Editorial</a> kami.</p>
            </div>
            <div class="step-item">
              <span class="step-num">03. Langkah</span>
              <h3>Tolak Pungutan Biaya</h3>
              <p>Jangan mentransfer uang untuk biaya administrasi, tes, seragam, atau tiket, dan jangan membagikan kode OTP, PIN, maupun kata sandi.</p>
            </div>
            <div class="step-item">
              <span class="step-num">04. Langkah</span>
              <h3>Laporkan Jika Keliru</h3>
              <p>Menemukan tautan rusak, lowongan tutup, atau indikasi penipuan? Gunakan tombol <em>Laporkan Lowongan</em> atau halaman <a href="/kontak.html">Kontak</a>.</p>
            </div>
          </div>
          <p style="margin-top:16px;font-size:14.5px;color:var(--muted);">Pencari kerja yang berfokus di area industri juga dapat membaca <a href="/tips-mencari-kerja-di-sukabumi.html">panduan mencari kerja di Sukabumi</a> serta <a href="/tips-bekerja-di-kawasan-industri-jabar.html">persiapan bekerja di kawasan industri Jawa Barat</a>.</p>
        </section>

        <section class="section card" id="faq" aria-labelledby="faqTitle">
          <h2 class="section-title" id="faqTitle" style="margin-bottom:14px;">Pertanyaan yang Sering Diajukan</h2>
          <div class="faq-list">
            <details class="faq-item" open>
              <summary>Apakah melamar melalui LokerJabar dikenakan biaya?</summary>
              <p>Tidak. Seluruh informasi lowongan dan panduan kerja di LokerJabar.my.id dapat diakses gratis tanpa login dan tanpa pungutan biaya. Jangan membayar pihak mana pun yang mengatasnamakan LokerJabar untuk menjamin penerimaan kerja.</p>
            </details>
            <details class="faq-item">
              <summary>Bagaimana memastikan lowongan masih tersedia?</summary>
              <p>Periksa tanggal tayang, batas lamaran, dan status sumber pada halaman detail lowongan, lalu konfirmasikan langsung melalui kanal resmi perusahaan karena jadwal rekrutmen dapat ditutup sewaktu-waktu.</p>
            </details>
            <details class="faq-item">
              <summary>Apakah LokerJabar menjamin pelamar diterima bekerja?</summary>
              <p>Tidak. LokerJabar adalah portal informasi independen, bukan perusahaan perekrut maupun agen penyalur tenaga kerja. Seluruh proses dan keputusan seleksi menjadi wewenang perusahaan terkait.</p>
            </details>
            <details class="faq-item">
              <summary>Bagaimana cara melaporkan lowongan yang mencurigakan atau keliru?</summary>
              <p>Buka halaman detail lowongan lalu klik tombol <strong>Laporkan Lowongan</strong>, atau kirimkan tautan halaman beserta bukti pendukung melalui email <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a> di halaman <a href="/kontak.html">Kontak</a>.</p>
            </details>
          </div>
        </section>
      </div>
    </div>
  </main>`,
  extraScripts: `  <!-- STATIC_IDS_START --><script>window.__LOKERJABAR_STATIC_IDS__ = [];</script><!-- STATIC_IDS_END -->
  <script type="module" src="/assets/js/home.js?v=${ASSET_VER}"></script>`
});
write("index.html", indexHtml);

// 2. admin.html — standalone, noindex/nofollow, ZERO AdSense
const adminHtml = `<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="robots" content="noindex,nofollow">
  <title>Panel Admin | LokerJabar</title>
${renderFavicons()}
${renderFonts()}
  <link rel="stylesheet" href="/assets/css/site.css?v=${ASSET_VER}">
</head>
<body>
  <header class="site-header">
    <div class="container header-inner">
      <a class="brand" href="/">
        <img class="brand-logo" src="/assets/images/logo.png" alt="Logo LokerJabar" width="44" height="44">
        <span class="brand-text">
          <span class="brand-name">Admin LokerJabar</span>
          <span class="brand-tag">Pengelolaan Lowongan &amp; Laporan</span>
        </span>
      </a>
      <a class="btn btn-outline btn-sm" href="/">&larr; Kembali ke Situs</a>
    </div>
  </header>

  <main id="main-content">
    <div class="container">
      <section id="loginView" class="card" style="max-width:440px;margin:28px auto;">
        <h1 style="font-size:22px;margin-bottom:8px;">Login Admin</h1>
        <p style="font-size:14px;color:var(--muted);margin-bottom:16px;">Masuk menggunakan akun admin yang terdaftar di Firebase Authentication. Akses tulis dibatasi secara independen oleh Firestore Security Rules.</p>
        <form id="loginForm">
          <div class="field" style="margin-bottom:12px;">
            <label for="adminEmail">Email admin</label>
            <input id="adminEmail" type="email" autocomplete="username" required placeholder="nama@email.com">
          </div>
          <div class="field" style="margin-bottom:14px;">
            <label for="adminPass">Kata sandi</label>
            <input id="adminPass" type="password" autocomplete="current-password" required placeholder="Kata sandi Firebase">
          </div>
          <button type="submit" class="btn btn-primary btn-block">Masuk Panel Admin</button>
          <div id="loginStatus" style="margin-top:12px;font-size:14px;" role="status" aria-live="polite"></div>
        </form>
      </section>

      <section id="dashboardView" class="hide">
        <div class="section-head">
          <div>
            <h1 style="font-size:24px;margin:0;">Dashboard Pengelola</h1>
            <p class="section-sub">Masuk sebagai <strong id="adminUserEmail">-</strong></p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="btn btn-outline btn-sm" id="exportBtn">Export JSON</button>
            <button type="button" class="btn btn-ghost btn-sm" id="importBtn">Import Backup</button>
            <input type="file" id="backupFile" accept="application/json,.json" class="hide">
            <button type="button" class="btn btn-danger btn-sm" id="logoutBtn">Keluar</button>
          </div>
        </div>

        <div id="uidWarning" class="alert alert-warn hide">
          <strong>Perhatian UID:</strong> Akun ini terdaftar di daftar email admin, tetapi UID-nya berbeda dari UID utama pada <code>firestore.rules</code>. Jika penyimpanan ditolak, tambahkan UID akun ini ke <code>firestore.rules</code> dan deploy ulang.
        </div>

        <div class="status-tabs">
          <button type="button" class="tab-btn active" id="tabAdminJobs">Kelola Lowongan</button>
          <button type="button" class="tab-btn" id="tabAdminReports">Laporan Pengunjung (<span id="reportBadgeCount">0</span>)</button>
        </div>

        <div id="adminJobsPane">
          <div class="card" style="margin-bottom:20px;">
            <h2 id="formHeading" style="font-size:19px;margin-bottom:14px;">Tambah Lowongan Baru</h2>
            <div id="adminMsg" role="status" aria-live="polite"></div>
            <form id="jobForm">
              <input type="hidden" id="jobId">
              <div class="form-grid">
                <div class="field full">
                  <label for="fTitle">Judul lowongan *</label>
                  <input id="fTitle" required maxlength="180" placeholder="Contoh: Operator Produksi - Cikarang">
                </div>
                <div class="field">
                  <label for="fCompany">Nama perusahaan *</label>
                  <input id="fCompany" required maxlength="120" placeholder="Contoh: PT Contoh Manufaktur">
                </div>
                <div class="field">
                  <label for="fLocation">Wilayah penempatan *</label>
                  <select id="fLocation" required></select>
                </div>
                <div class="field">
                  <label for="fCategory">Kategori *</label>
                  <select id="fCategory" required></select>
                </div>
                <div class="field">
                  <label for="fType">Jenis pekerjaan</label>
                  <select id="fType"></select>
                </div>
                <div class="field">
                  <label for="fSalary">Gaji (opsional)</label>
                  <input id="fSalary" maxlength="100" placeholder="Kosongkan jika sumber tidak mencantumkan">
                </div>
                <div class="field">
                  <label for="fDeadline">Tanggal batas lamaran (opsional)</label>
                  <input id="fDeadline" type="date">
                </div>
                <div class="field full">
                  <label for="fLogoUpload">Logo perusahaan (opsional)</label>
                  <input id="fLogoUpload" type="file" accept="image/png,image/jpeg,image/webp">
                  <small>Jika dikosongkan, sistem menggunakan logo tersimpan untuk perusahaan yang sama atau membuat logo inisial otomatis.</small>
                  <div id="logoUploadPreview" class="hide" style="display:flex;align-items:center;gap:10px;margin-top:8px;">
                    <img id="logoPreviewImage" alt="Preview logo" style="width:56px;height:56px;object-fit:contain;border:1px solid var(--line);border-radius:8px;padding:4px;background:#fff;">
                    <button type="button" class="btn btn-ghost btn-sm" id="clearLogoUpload">Hapus pilihan</button>
                  </div>
                  <input id="fLogo" type="url" placeholder="Atau tempel URL logo https://..." style="margin-top:8px;">
                </div>
                <div class="field full">
                  <label for="fSummary">Ringkasan singkat</label>
                  <textarea id="fSummary" rows="2"></textarea>
                </div>
                <div class="field full">
                  <label for="fProfile">Profil singkat perusahaan (opsional)</label>
                  <textarea id="fProfile" rows="2"></textarea>
                </div>
                <div class="field full">
                  <label for="fPositions">Posisi (satu per baris) *</label>
                  <textarea id="fPositions" rows="3" required placeholder="Operator Produksi&#10;Quality Control"></textarea>
                </div>
                <div class="field full">
                  <label for="fQualifications">Kualifikasi (satu per baris)</label>
                  <textarea id="fQualifications" rows="4"></textarea>
                </div>
                <div class="field full">
                  <label for="fDescription">Deskripsi pekerjaan (satu per baris)</label>
                  <textarea id="fDescription" rows="3"></textarea>
                </div>
                <div class="field full">
                  <label for="fHowToApply">Cara melamar</label>
                  <textarea id="fHowToApply" rows="2"></textarea>
                </div>
                <div class="field full">
                  <label for="fSource">URL sumber pengumuman spesifik *</label>
                  <input id="fSource" type="url" required placeholder="https://perusahaan.co.id/karir/posisi-tertentu">
                  <small>Gunakan tautan langsung ke halaman lowongan spesifik. Hindari halaman beranda atau pemendek tautan bila tautan resmi tersedia.</small>
                </div>
                <div class="field full">
                  <label for="fApplyLink">URL lamaran langsung (opsional, jika berbeda dari sumber)</label>
                  <input id="fApplyLink" placeholder="https://... atau mailto:hrd@perusahaan.co.id">
                </div>
                <div class="field">
                  <label for="fStatus">Status publikasi</label>
                  <select id="fStatus">
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>
                <div class="field">
                  <label for="fVerified">Status pemeriksaan sumber</label>
                  <select id="fVerified">
                    <option value="unverified">Belum diperiksa</option>
                    <option value="verified">Sumber sudah diperiksa</option>
                  </select>
                  <small>Pilih "Sumber sudah diperiksa" hanya jika tautan langsung telah ditinjau kebenarannya.</small>
                </div>
              </div>
              <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:16px;">
                <button type="submit" class="btn btn-primary">Simpan Lowongan</button>
                <button type="button" class="btn btn-ghost" id="cancelEdit">Batal / Reset</button>
              </div>
            </form>
          </div>

          <div class="card">
            <div class="section-head">
              <div>
                <h2 style="font-size:19px;margin:0;">Daftar Lowongan Firestore</h2>
                <p id="jobStats" class="section-sub"></p>
              </div>
              <select id="adminStatusFilter" class="filter-select" style="width:auto;min-width:170px;" aria-label="Filter status admin">
                <option value="all">Semua Status</option>
                <option value="published">Published</option>
                <option value="expired">Kedaluwarsa</option>
                <option value="draft">Draft</option>
                <option value="closed">Closed</option>
              </select>
            </div>
            <div id="backupStatus" style="font-size:13.5px;color:var(--muted);margin-bottom:14px;"></div>
            <div id="adminJobs"></div>
          </div>
        </div>

        <div id="adminReportsPane" class="hide card">
          <h2 style="font-size:19px;margin-bottom:12px;">Laporan Lowongan dari Pengunjung</h2>
          <p style="font-size:14px;color:var(--muted);margin-bottom:14px;">Tinjau laporan tautan rusak, lowongan tutup, atau indikasi penipuan. Hanya admin yang dapat melihat daftar ini.</p>
          <div id="adminReports"></div>
        </div>
      </section>
    </div>
  </main>

  <script type="module" src="/assets/js/admin.js?v=${ASSET_VER}"></script>
</body>
</html>
`;
write("admin.html", adminHtml);

// 3. 404.html — unified, noindex/follow, NO AdSense
write("404.html", renderPage({
  title: "Halaman Tidak Ditemukan (404) | LokerJabar",
  description: "Halaman yang Anda cari tidak tersedia di LokerJabar. Kembali ke beranda untuk mencari lowongan kerja atau panduan karier Jawa Barat.",
  canonicalPath: "",
  robots: "noindex,follow",
  includeAdSense: false,
  bodyHtml: `  <main id="main-content">
    <div class="container">
      <div class="prose-card narrow" style="text-align:center;">
        <p style="font-size:14px;font-weight:800;color:var(--blue);margin:0 0 6px;">KODE 404</p>
        <h1>Halaman tidak ditemukan</h1>
        <p style="margin:0 auto 20px;">Alamat yang Anda buka mungkin salah ketik, sudah dipindahkan, atau lowongan terkait telah dihapus. Anda dapat melanjutkan melalui tautan berikut:</p>
        <div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:center;">
          <a class="btn btn-primary" href="/">Kembali ke Beranda</a>
          <a class="btn btn-outline" href="/lowongan/">Lihat Daftar Lowongan</a>
          <a class="btn btn-outline" href="/artikel.html">Baca Panduan Kerja</a>
          <a class="btn btn-ghost" href="/kontak.html">Hubungi Redaksi</a>
        </div>
      </div>
    </div>
  </main>`
}));

// 4. tentang-kami.html
write("tentang-kami.html", renderPage({
  title: "Tentang Kami | LokerJabar.my.id",
  description: "Profil LokerJabar.my.id, portal informasi lowongan kerja independen dan panduan karier gratis untuk Sukabumi serta wilayah Jawa Barat.",
  canonicalPath: "/tentang-kami.html",
  includeAdSense: true,
  jsonLd: [pageBreadcrumb("Tentang Kami", "/tentang-kami.html")],
  bodyHtml: `  <main id="main-content">
    <div class="container">
      <article class="prose-card narrow">
        <nav class="breadcrumb" aria-label="Breadcrumb"><a href="/">Beranda</a> <span>/</span> <span>Tentang Kami</span></nav>
        <h1>Tentang LokerJabar</h1>
        <p class="article-byline"><span>Pengelola: <strong>Redaksi LokerJabar</strong></span><span>&middot;</span><span>Wilayah operasional: Sukabumi, Jawa Barat</span><span>&middot;</span><span>Diperbarui ${UPDATED_LABEL}</span></p>

        <p><strong>LokerJabar (LokerJabar.my.id)</strong> adalah portal informasi lowongan kerja independen yang dikelola dari Sukabumi, Jawa Barat. Situs ini hadir untuk membantu pencari kerja menemukan ringkasan pengumuman rekrutmen beserta tautan sumbernya, sekaligus menyediakan panduan praktis melamar kerja yang mudah dipahami.</p>

        <h2>Tujuan Website</h2>
        <ul>
          <li>Menyediakan akses informasi lowongan kerja yang rapi, gratis, dan dapat dibaca tanpa harus membuat akun atau login.</li>
          <li>Menampilkan keterlacakan sumber informasi secara jujur sehingga pengunjung tahu ke mana tautan pendaftaran mengarah.</li>
          <li>Membekali pencari kerja—terutama lulusan baru SMA/SMK dan pencari kerja di sektor industri—dengan panduan CV, psikotes, wawancara, dokumen wajib, dan edukasi pencegahan penipuan rekrutmen.</li>
        </ul>

        <h2>Wilayah Informasi yang Dilayani</h2>
        <p>Cakupan utama LokerJabar adalah <strong>Kota dan Kabupaten Sukabumi</strong> serta berbagai kabupaten/kota di <strong>Provinsi Jawa Barat</strong>, antara lain Bogor, Cianjur, Bandung, Cimahi, Bekasi, Karawang, Purwakarta, Subang, Depok, Tasikmalaya, Garut, dan Cirebon.</p>

        <h2>Sumber Informasi &amp; Cara Pemeriksaan</h2>
        <p>Informasi lowongan yang dimuat di LokerJabar dapat bersumber dari halaman karier resmi perusahaan, pengumuman instansi terkait (seperti Disnaker atau BKK sekolah), portal rekrutmen pihak ketiga, maupun kiriman informasi yang diajukan oleh pihak perusahaan ke email redaksi.</p>
        <p>Sebelum ditayangkan, pengelola meninjau kelengkapan informasi dasar (nama perusahaan, posisi, lokasi, kualifikasi, batas lamaran bila tersedia, dan tautan sumber). Penjelasan rinci mengenai label status sumber dapat dibaca di halaman <a href="/pedoman-editorial.html">Pedoman Editorial</a>.</p>

        <h2>Independensi &amp; Transparansi</h2>
        <p>LokerJabar dikelola secara independen—<strong>bukan</strong> bagian dari perusahaan yang membuka lowongan, <strong>bukan</strong> instansi pemerintah, dan <strong>bukan</strong> agen/lembaga penyalur tenaga kerja (yayasan/outsourcing). Kami tidak menjual jaminan kelulusan seleksi dan tidak memungut biaya apa pun dari pencari kerja.</p>
        <p>Untuk menjaga keberlangsungan biaya operasional domain dan pengelolaan situs, LokerJabar dapat menayangkan iklan melalui Google AdSense. Penayangan iklan tidak memengaruhi isi redaksi maupun kelayakan suatu lowongan. Detail pengelolaan data dan cookie dijelaskan pada <a href="/kebijakan-privasi.html">Kebijakan Privasi</a>.</p>

        <div class="alert alert-info">
          <strong>Catatan transparansi identitas:</strong> LokerJabar dikelola secara daring oleh pengelola independen yang berdomisili di Sukabumi, Jawa Barat, dan tidak membuka kantor penerimaan berkas lamaran fisik. Seluruh korespondensi resmi dilakukan melalui halaman <a href="/kontak.html">Kontak</a> atau email <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>.
        </div>

        <h2>Koreksi &amp; Pelaporan</h2>
        <p>Jika Anda menemukan kesalahan penulisan, tautan tidak aktif, lowongan yang sudah ditutup, atau indikasi penipuan, silakan gunakan tombol <strong>Laporkan Lowongan</strong> pada halaman detail terkait atau hubungi kami melalui <a href="/kontak.html">halaman Kontak</a>.</p>
      </article>
    </div>
  </main>`
}));

// 5. pedoman-editorial.html (replaces non-crawlable JS hash #editorial)
write("pedoman-editorial.html", renderPage({
  title: "Pedoman Editorial & Verifikasi Sumber | LokerJabar",
  description: "Standar redaksi LokerJabar dalam mengumpulkan, memeriksa, memberi label sumber informasi lowongan kerja, dan menangani koreksi.",
  canonicalPath: "/pedoman-editorial.html",
  includeAdSense: true,
  activeBottom: "/tentang-kami.html",
  jsonLd: [pageBreadcrumb("Pedoman Editorial", "/pedoman-editorial.html")],
  bodyHtml: `  <main id="main-content">
    <div class="container">
      <article class="prose-card narrow">
        <nav class="breadcrumb" aria-label="Breadcrumb"><a href="/">Beranda</a> <span>/</span> <span>Pedoman Editorial</span></nav>
        <h1>Pedoman Editorial &amp; Transparansi Sumber</h1>
        <p class="article-byline"><span>Redaksi LokerJabar</span><span>&middot;</span><span>Diperbarui ${UPDATED_LABEL}</span></p>

        <p>Halaman ini menjelaskan standar yang diterapkan LokerJabar.my.id saat menyusun informasi lowongan kerja dan artikel panduan karier. Tujuannya agar pengunjung memahami batas pemeriksaan yang kami lakukan dan tetap mengambil keputusan secara bijak.</p>

        <h2>1. Kelengkapan Informasi Lowongan</h2>
        <p>Setiap publikasi lowongan diupayakan memuat:</p>
        <ul>
          <li>Nama perusahaan dan posisi pekerjaan secara jelas.</li>
          <li>Lokasi penempatan sesuai keterangan sumber.</li>
          <li>Kualifikasi, ringkasan tugas, dan jenis pekerjaan bila tercantum pada sumber.</li>
          <li>Tanggal tayang di LokerJabar serta batas waktu lamaran jika diketahui.</li>
          <li>Cara melamar dan tautan sumber informasi yang dapat ditelusuri.</li>
        </ul>
        <p>Jika sumber tidak mencantumkan besaran gaji, batas lamaran, atau detail tertentu, LokerJabar tidak akan mengarang angka maupun perkiraan. Bagian tersebut akan ditandai secara terbuka sebagai <em>tidak dicantumkan</em>.</p>

        <h2>2. Arti Label Status Sumber</h2>
        <p>LokerJabar menampilkan label status sumber secara otomatis berdasarkan alamat domain tautan dan catatan pemeriksaan redaksi:</p>
        <div class="table-wrap">
          <table>
            <thead>
              <tr><th>Label</th><th>Artinya</th></tr>
            </thead>
            <tbody>
              <tr>
                <td><span class="badge badge-verified">Sumber diperiksa</span></td>
                <td>Tautan mengarah ke halaman lowongan spesifik pada domain yang ditinjau saat publikasi (bukan halaman beranda umum, pemendek tautan, atau halaman login). Bukan jaminan posisi masih buka atau pelamar diterima.</td>
              </tr>
              <tr>
                <td><span class="badge badge-thirdparty">Sumber: [domain]</span></td>
                <td>Informasi merujuk pada platform rekrutmen atau formulir pihak ketiga (misalnya portal kerja atau Google Forms). Pengunjung disarankan mencocokkan identitas perusahaan sebelum mengirim data.</td>
              </tr>
              <tr>
                <td><span class="badge badge-unverified">Perlu konfirmasi / Tautan singkat / Belum diverifikasi</span></td>
                <td>Tautan hanya menuju halaman utama, menggunakan pemendek tautan, memerlukan login, atau belum ditandai pemeriksaan redaksi. Wajib diverifikasi langsung ke kanal resmi perusahaan.</td>
              </tr>
              <tr>
                <td><span class="badge badge-expired">Kedaluwarsa / Sudah Berakhir</span></td>
                <td>Tanggal batas lamaran telah terlewati atau status lowongan ditutup. Lowongan tidak lagi ditampilkan pada tab aktif.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>3. Penanganan Lowongan Kedaluwarsa</h2>
        <p>Lowongan yang tanggal batasnya telah lewat otomatis dipisahkan dari daftar lowongan aktif. Jika pengunjung mengakses tautannya secara langsung (misalnya dari pesan lama), halaman akan menampilkan peringatan jelas bahwa lowongan sudah berakhir agar tidak terjadi salah kirim lamaran.</p>

        <h2>4. Standar Penulisan Artikel Panduan</h2>
        <p>Artikel di bagian <a href="/artikel.html">Panduan Kerja</a> ditulis ulang dalam bahasa Indonesia yang jelas dengan fokus pada kebutuhan praktis pencari kerja. Apabila membahas layanan atau ketentuan pemerintah (seperti Kartu Kuning AK1, SKCK, pengecekan badan hukum, atau ketentuan ketenagakerjaan), kami mencantumkan rujukan lembaga resminya dan mengingatkan pembaca untuk mengecek aturan terbaru di instansi setempat.</p>

        <h2>5. Kebijakan Koreksi &amp; Penghapusan</h2>
        <p>Jika Anda perwakilan perusahaan yang ingin memperbarui atau mencabut informasi lowongan, atau pengunjung yang menemukan kekeliruan, kirimkan URL halaman LokerJabar, bagian yang perlu diperbaiki, serta bukti pendukung melalui tombol <strong>Laporkan Lowongan</strong> atau email <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>. Laporan akan ditinjau sesuai kelengkapan informasi yang diterima.</p>
      </article>
    </div>
  </main>`
}));

// 6. kontak.html — NO AdSense (utility/contact page)
write("kontak.html", renderPage({
  title: "Kontak Redaksi | LokerJabar.my.id",
  description: "Hubungi redaksi LokerJabar melalui email lokerjabar1@gmail.com untuk koreksi informasi lowongan, laporan penipuan, atau pengajuan publikasi.",
  canonicalPath: "/kontak.html",
  includeAdSense: false,
  jsonLd: [pageBreadcrumb("Kontak", "/kontak.html")],
  bodyHtml: `  <main id="main-content">
    <div class="container">
      <article class="prose-card narrow">
        <nav class="breadcrumb" aria-label="Breadcrumb"><a href="/">Beranda</a> <span>/</span> <span>Kontak</span></nav>
        <h1>Hubungi Redaksi LokerJabar</h1>
        <p class="article-byline"><span>Diperbarui ${UPDATED_LABEL}</span></p>

        <p>Hubungi kami apabila Anda perwakilan perusahaan (HRD) yang ingin mengajukan publikasi lowongan kerja, atau pengunjung yang ingin melaporkan kesalahan data, tautan rusak, maupun dugaan penipuan rekrutmen.</p>

        <div class="alert alert-info">
          <p style="margin:0 0 6px;"><strong>Email Redaksi:</strong> <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a></p>
          <p style="margin:0 0 6px;"><strong>Wilayah Operasional:</strong> Sukabumi, Jawa Barat, Indonesia</p>
          <p style="margin:0;"><strong>Layanan Lamaran:</strong> Tidak menerima pengiriman berkas lamaran kerja (kirim lamaran langsung ke perusahaan terkait).</p>
        </div>

        <h2>Kapan Menghubungi Kami?</h2>
        <ul>
          <li><strong>Laporan koreksi / penipuan:</strong> Sertakan tautan halaman LokerJabar, bagian yang keliru, alasan laporan, dan bukti atau tautan sumber resmi bila ada. Untuk laporan cepat pada lowongan tertentu, Anda juga dapat mengklik tombol <em>Laporkan Lowongan</em> langsung di halaman detail lowongan.</li>
          <li><strong>Pengajuan publikasi lowongan (HRD):</strong> Sertakan nama perusahaan, posisi, lokasi penempatan (kota/kabupaten dan kecamatan), kualifikasi, batas lamaran, cara melamar, serta tautan pengumuman resmi atau email domain perusahaan yang dapat diverifikasi.</li>
          <li><strong>Pertanyaan privasi atau hak cipta:</strong> Jelaskan permintaan dan tautan halaman terkait agar dapat kami tindak lanjuti.</li>
        </ul>

        <h2>Bantu Susun Email Laporan / Pesan</h2>
        <p>Formulir ini membantu menyiapkan draf pesan di aplikasi email Anda (data tidak disimpan di server LokerJabar).</p>
        <form id="contactDraftForm" class="card" style="background:var(--surface-alt);margin:14px 0 22px;">
          <div class="form-grid">
            <div class="field">
              <label for="cTopic">Keperluan *</label>
              <select id="cTopic" required>
                <option value="Laporan Kesalahan / Penipuan Lowongan">Laporan Kesalahan / Penipuan Lowongan</option>
                <option value="Permintaan Pembaruan / Tutup Lowongan">Permintaan Pembaruan / Tutup Lowongan</option>
                <option value="Pengajuan Publikasi Lowongan (HRD)">Pengajuan Publikasi Lowongan (HRD)</option>
                <option value="Pertanyaan Privasi / Kebijakan">Pertanyaan Privasi / Kebijakan</option>
                <option value="Lainnya">Lainnya</option>
              </select>
            </div>
            <div class="field">
              <label for="cUrl">Tautan halaman terkait (opsional)</label>
              <input id="cUrl" type="url" placeholder="https://lokerjabar.my.id/...">
            </div>
            <div class="field full">
              <label for="cMessage">Isi pesan *</label>
              <textarea id="cMessage" rows="4" required placeholder="Tuliskan detail laporan atau informasi lowongan..."></textarea>
            </div>
          </div>
          <button type="submit" class="btn btn-primary" style="margin-top:12px;">Buka di Aplikasi Email</button>
        </form>

        <h2>Kanal Informasi Resmi</h2>
        <p>Kanal berikut digunakan untuk membagikan pembaruan lowongan dan bukan pengganti kontak resmi perusahaan perekrut:</p>
        <ul>
          <li><a href="${WA_URL}" target="_blank" rel="noopener noreferrer">Saluran WhatsApp LokerJabar</a></li>
          <li><a href="${TG_URL}" target="_blank" rel="noopener noreferrer">Grup Telegram Loker Sukabumi Jabar</a></li>
        </ul>

        <div class="alert alert-warn">
          <strong>Perhatian Keamanan:</strong> Jangan pernah mengirimkan foto KTP/KK untuk melamar ke email LokerJabar, dan jangan mengirim PIN, kata sandi, kode OTP, atau data perbankan melalui email maupun pesan pribadi.
        </div>
      </article>
    </div>
  </main>`,
  extraScripts: `  <script>
    document.getElementById("contactDraftForm").addEventListener("submit", function (e) {
      e.preventDefault();
      var topic = document.getElementById("cTopic").value;
      var url = document.getElementById("cUrl").value.trim();
      var msg = document.getElementById("cMessage").value.trim();
      var body = "Halo Redaksi LokerJabar,\\n\\nKeperluan: " + topic +
        (url ? "\\nTautan terkait: " + url : "") +
        "\\n\\nPesan:\\n" + msg + "\\n\\nTerima kasih.";
      location.href = "mailto:${CONTACT_EMAIL}?subject=" + encodeURIComponent("[" + topic + "] LokerJabar") +
        "&body=" + encodeURIComponent(body);
    });
  </script>`
}));

// 7. kebijakan-privasi.html — NO AdSense (legal page)
write("kebijakan-privasi.html", renderPage({
  title: "Kebijakan Privasi | LokerJabar.my.id",
  description: "Kebijakan privasi LokerJabar.my.id mengenai data teknis pengunjung, cookie, Google AdSense, Firebase, laporan lowongan, dan hak pengguna.",
  canonicalPath: "/kebijakan-privasi.html",
  includeAdSense: false,
  jsonLd: [pageBreadcrumb("Kebijakan Privasi", "/kebijakan-privasi.html")],
  bodyHtml: `  <main id="main-content">
    <div class="container">
      <article class="prose-card narrow">
        <nav class="breadcrumb" aria-label="Breadcrumb"><a href="/">Beranda</a> <span>/</span> <span>Kebijakan Privasi</span></nav>
        <h1>Kebijakan Privasi</h1>
        <p class="article-byline"><span>Berlaku untuk: LokerJabar.my.id</span><span>&middot;</span><span>Diperbarui ${UPDATED_LABEL}</span></p>

        <p>LokerJabar.my.id menghargai privasi setiap pengunjung. Dokumen ini menjelaskan jenis informasi yang dapat diproses saat Anda mengakses situs kami, tujuan penggunaannya, peran layanan pihak ketiga (termasuk Google AdSense dan Google Firebase), serta pilihan yang Anda miliki.</p>

        <h2>1. Informasi yang Diproses</h2>
        <ul>
          <li><strong>Data teknis akses:</strong> Penyedia hosting (seperti GitHub Pages) atau server jaringan dapat mencatat data teknis standar seperti alamat IP, jenis browser, sistem operasi, waktu kunjungan, halaman yang diakses, dan halaman perujuk untuk keperluan keamanan serta keandalan layanan.</li>
          <li><strong>Pencarian dan filter:</strong> Kata kunci pencarian, pilihan wilayah, kategori, dan urutan lowongan diproses langsung di browser Anda untuk menyaring daftar lowongan.</li>
          <li><strong>Penyimpanan lokal browser (localStorage):</strong> Situs menyimpan penanda waktu kunjungan terakhir pada ID lowongan yang dibuka guna membatasi penghitungan jumlah kunjungan (maksimal satu kali per 24 jam per browser). Pengunjung umum tidak perlu membuat akun atau masuk untuk membaca lowongan maupun artikel.</li>
          <li><strong>Laporan lowongan:</strong> Apabila Anda mengirim laporan melalui tombol <em>Laporkan Lowongan</em>, data yang dikirim terbatas pada ID lowongan, judul, nama perusahaan, alasan laporan, keterangan yang Anda tulis, dan URL halaman terkait. Anda tidak diminta mengisi nama, nomor telepon, atau alamat email.</li>
          <li><strong>Autentikasi admin:</strong> Pengelola situs menggunakan Firebase Authentication untuk masuk ke panel admin khusus.</li>
        </ul>

        <h2>2. Cookie dan Google AdSense</h2>
        <p>LokerJabar menggunakan <strong>Google AdSense</strong> untuk menayangkan iklan pada halaman konten publik tertentu (iklan tidak dipasang pada halaman admin, halaman error 404, kontak, maupun halaman kebijakan ini). Google beserta vendor iklan pihak ketiga dapat menggunakan cookie, pengenal perangkat, atau teknologi penyimpanan serupa untuk menayangkan iklan berdasarkan kunjungan Anda ke situs ini maupun situs lain di internet, membatasi frekuensi tampilan, dan mengukur kinerja iklan.</p>
        <ul>
          <li>Penggunaan cookie iklan memungkinkan Google dan mitranya menayangkan iklan yang relevan kepada pengguna.</li>
          <li>Anda dapat mempelajari cara Google menggunakan informasi dari situs mitra di <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">policies.google.com/technologies/partner-sites</a>.</li>
          <li>Anda dapat mengelola atau menonaktifkan personalisasi iklan melalui <a href="https://adssettings.google.com/" target="_blank" rel="noopener noreferrer">Pengaturan Iklan Google (adssettings.google.com)</a>.</li>
          <li>Anda juga dapat menonaktifkan cookie dari sebagian vendor pihak ketiga melalui <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener noreferrer">aboutads.info/choices</a> atau melalui pengaturan privasi browser Anda.</li>
        </ul>
        <p>Untuk pengunjung di wilayah hukum yang mewajibkan persetujuan cookie (seperti EEA, Inggris, dan Swiss), mekanisme persetujuan mengikuti pengaturan pesan privasi yang disediakan melalui layanan Google AdSense sesuai ketentuan yang berlaku.</p>

        <h2>3. Google Firebase dan Tautan Pihak Ketiga</h2>
        <p>Kami menggunakan <strong>Google Firebase</strong> (Cloud Firestore dan Firebase Authentication) untuk menyimpan daftar lowongan kerja, menampung laporan koreksi dari pengunjung, serta mengelola akses admin. Saat Anda mengeklik tautan menuju situs perusahaan, portal lowongan pihak ketiga, formulir pendaftaran, WhatsApp, atau Telegram, Anda berpindah ke layanan luar yang memiliki kebijakan privasi sendiri. LokerJabar tidak mengendalikan praktik pengelolaan data pada situs tujuan tersebut.</p>

        <h2>4. Tujuan Penggunaan Informasi</h2>
        <p>Informasi diproses semata-mata untuk mengoperasikan dan mengamankan situs, menampilkan informasi lowongan serta panduan karier, mencegah manipulasi penghitung kunjungan, menindaklanjuti laporan koreksi atau dugaan penipuan, serta mematuhi kewajiban hukum yang berlaku. LokerJabar <strong>tidak</strong> mengumpulkan CV, ijazah, KTP, atau berkas lamaran kerja melalui situs ini.</p>

        <h2>5. Keamanan dan Penyimpanan Data</h2>
        <p>Akses baca terhadap daftar laporan pengunjung serta akses tulis pada koleksi lowongan dibatasi pada akun admin melalui Firebase Authentication dan Firestore Security Rules. Meskipun pengelola menerapkan langkah pengamanan yang wajar, tidak ada sistem transmisi atau penyimpanan elektronik yang dapat dijamin sepenuhnya bebas dari risiko.</p>

        <h2>6. Hak dan Pilihan Pengunjung</h2>
        <p>Sesuai prinsip perlindungan data pribadi yang berlaku di Indonesia, Anda dapat mengatur atau menghapus cookie dan <em>localStorage</em> melalui pengaturan browser kapan saja, mengelola preferensi iklan Google, serta menghubungi kami untuk meminta koreksi atau penghapusan pesan/laporan yang pernah Anda kirimkan.</p>

        <h2>7. Perubahan Kebijakan</h2>
        <p>Kebijakan Privasi ini dapat diperbarui sewaktu-waktu jika ada perubahan fitur, layanan pihak ketiga, atau ketentuan peraturan. Tanggal pembaruan terakhir akan selalu dicantumkan di bagian atas halaman ini.</p>

        <h2>8. Kontak Privasi</h2>
        <p>Pertanyaan mengenai Kebijakan Privasi dapat dikirimkan ke <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a> atau melalui halaman <a href="/kontak.html">Kontak</a>.</p>
      </article>
    </div>
  </main>`
}));

// 8. disclaimer.html — NO AdSense
write("disclaimer.html", renderPage({
  title: "Disclaimer (Penafian) | LokerJabar.my.id",
  description: "Penafian tanggung jawab dan batasan penggunaan informasi lowongan kerja serta artikel di LokerJabar.my.id.",
  canonicalPath: "/disclaimer.html",
  includeAdSense: false,
  jsonLd: [pageBreadcrumb("Disclaimer", "/disclaimer.html")],
  bodyHtml: `  <main id="main-content">
    <div class="container">
      <article class="prose-card narrow">
        <nav class="breadcrumb" aria-label="Breadcrumb"><a href="/">Beranda</a> <span>/</span> <span>Disclaimer</span></nav>
        <h1>Penafian (Disclaimer)</h1>
        <p class="article-byline"><span>LokerJabar.my.id</span><span>&middot;</span><span>Diperbarui ${UPDATED_LABEL}</span></p>

        <p>Seluruh informasi lowongan kerja dan artikel panduan karier di <strong>LokerJabar.my.id</strong> diterbitkan dengan itikad baik untuk tujuan informasi umum bagi pencari kerja di Sukabumi dan Jawa Barat.</p>

        <h2>1. Bukan Pihak Perekrut</h2>
        <p>LokerJabar adalah portal informasi independen, bukan bagian dari perusahaan yang membuka lowongan, bukan instansi pemerintah, dan bukan agen penyalur tenaga kerja. Kami tidak melakukan seleksi, tidak menerima berkas lamaran, dan tidak menjamin penerimaan kerja dalam bentuk apa pun.</p>

        <h2>2. Bebas Biaya</h2>
        <p>Akses informasi di LokerJabar sepenuhnya gratis. Kami tidak pernah memungut biaya administrasi, biaya formulir, biaya seragam, biaya transportasi tes, atau jaminan kelulusan. Apabila ada pihak yang mengatasnamakan LokerJabar dan meminta pembayaran, abaikan permintaan tersebut dan laporkan melalui halaman <a href="/kontak.html">Kontak</a>.</p>

        <h2>3. Perubahan dan Keakuratan Informasi</h2>
        <p>Perusahaan atau penyelenggara rekrutmen dapat mengubah kualifikasi, jadwal seleksi, lokasi penempatan, maupun menutup lowongan sewaktu-waktu tanpa pemberitahuan kepada LokerJabar. Meskipun kami berupaya memeriksa keterlacakan sumber dan memperbarui status lowongan, kami tidak dapat menjamin seluruh informasi selalu terkini setiap saat. Pengunjung wajib memeriksa ulang pengumuman asli sebelum melamar atau menghadiri undangan tes.</p>

        <h2>4. Tautan ke Situs Pihak Ketiga</h2>
        <p>Halaman lowongan dan artikel dapat memuat tautan ke situs perusahaan, portal kerja, formulir daring, email, atau kanal eksternal. Keberadaan tautan tersebut tidak otomatis berarti afiliasi, kerja sama, atau dukungan resmi. Periksa selalu alamat domain tujuan sebelum mengisi data pribadi.</p>

        <h2>5. Artikel Panduan &amp; Referensi</h2>
        <p>Artikel panduan (seperti tips CV, psikotes, MCU, kartu kuning AK1, dan kawasan industri) disusun sebagai informasi edukasi umum dan bukan pengganti nasihat hukum, medis, atau kebijakan resmi perusahaan maupun instansi pemerintah. Peraturan ketenagakerjaan dan prosedur administrasi daerah dapat berubah mengikuti ketentuan terbaru.</p>

        <h2>6. Pelaporan</h2>
        <p>Jika menemukan informasi yang keliru, tidak relevan, atau diduga menyesatkan, sampaikan melalui tombol <em>Laporkan Lowongan</em> atau halaman <a href="/kontak.html">Kontak</a> agar dapat kami tinjau.</p>
      </article>
    </div>
  </main>`
}));

// 9. syarat-ketentuan.html — unified, NO AdSense, NOW in sitemap & footer!
write("syarat-ketentuan.html", renderPage({
  title: "Syarat & Ketentuan | LokerJabar.my.id",
  description: "Syarat dan ketentuan penggunaan portal informasi lowongan kerja dan panduan karier LokerJabar.my.id.",
  canonicalPath: "/syarat-ketentuan.html",
  includeAdSense: false,
  jsonLd: [pageBreadcrumb("Syarat & Ketentuan", "/syarat-ketentuan.html")],
  bodyHtml: `  <main id="main-content">
    <div class="container">
      <article class="prose-card narrow">
        <nav class="breadcrumb" aria-label="Breadcrumb"><a href="/">Beranda</a> <span>/</span> <span>Syarat &amp; Ketentuan</span></nav>
        <h1>Syarat &amp; Ketentuan Penggunaan</h1>
        <p class="article-byline"><span>LokerJabar.my.id</span><span>&middot;</span><span>Diperbarui ${UPDATED_LABEL}</span></p>

        <p>Dengan mengakses dan menggunakan <strong>LokerJabar.my.id</strong>, Anda dianggap telah membaca, memahami, dan menyetujui syarat dan ketentuan berikut. Jika tidak setuju dengan sebagian atau seluruh ketentuan ini, harap hentikan penggunaan situs.</p>

        <h2>1. Ruang Lingkup Layanan</h2>
        <p>LokerJabar menyediakan daftar informasi lowongan kerja dan artikel panduan karier sebagai referensi umum. Layanan ini gratis bagi pengunjung. Seluruh keputusan untuk melamar dan seluruh proses seleksi berlangsung langsung antara pelamar dan perusahaan atau penyelenggara rekrutmen.</p>

        <h2>2. Penggunaan yang Bertanggung Jawab</h2>
        <p>Pengguna dilarang:</p>
        <ul>
          <li>Menggunakan nama, logo, atau identitas LokerJabar untuk meminta uang, menjanjikan pekerjaan, atau melakukan penipuan.</li>
          <li>Mengirim laporan palsu, spam, atau konten yang melanggar hukum melalui fitur pelaporan lowongan.</li>
          <li>Melakukan upaya peretasan, pengambilan data massal yang membebani layanan, atau mengakses area admin tanpa izin.</li>
        </ul>

        <h2>3. Kewajiban Verifikasi Mandiri</h2>
        <p>Pengguna bertanggung jawab penuh untuk memeriksa kebenaran nama perusahaan, alamat lokasi kerja, kualifikasi, jadwal seleksi, dan tautan sumber resmi sebelum mengirim dokumen pribadi maupun menghadiri panggilan wawancara.</p>

        <h2>4. Hak Kekayaan Intelektual</h2>
        <p>Nama dan logo perusahaan yang tercantum pada halaman lowongan merupakan milik masing-masing pemegang haknya dan ditampilkan semata-mata untuk kepentingan identifikasi informasi. Artikel panduan yang disusun oleh Redaksi LokerJabar dapat dibagikan tautannya dengan menyebutkan sumber, namun tidak diperkenankan disalin ulang secara utuh tanpa izin.</p>

        <h2>5. Pembaruan &amp; Penghentian Layanan</h2>
        <p>Pengelola berhak memperbarui, memperbaiki, atau menghapus informasi lowongan, artikel, maupun bagian tertentu dari situs tanpa pemberitahuan sebelumnya apabila diperlukan untuk menjaga keakuratan, keamanan, atau kepatuhan terhadap hukum yang berlaku.</p>

        <h2>6. Tautan ke Kebijakan Terkait</h2>
        <p>Penggunaan situs ini juga tunduk pada <a href="/kebijakan-privasi.html">Kebijakan Privasi</a>, <a href="/disclaimer.html">Disclaimer</a>, dan <a href="/pedoman-editorial.html">Pedoman Editorial</a> kami.</p>

        <h2>7. Perubahan Ketentuan</h2>
        <p>Ketentuan ini dapat diperbarui sewaktu-waktu. Versi terbaru yang tampil di halaman ini mulai berlaku sejak tanggal pembaruan yang tercantum.</p>
      </article>
    </div>
  </main>`
}));

console.log("Core pages generated successfully.");
