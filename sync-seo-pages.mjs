#!/usr/bin/env node
/**
 * sync-seo-pages.mjs — Zero-dependency SEO prerenderer untuk LokerJabar.my.id
 *
 * Cara pakai:
 *   node scripts/sync-seo-pages.mjs
 *
 * Fungsi:
 * 1. Mengambil data lowongan berstatus "published" langsung dari Firebase Firestore
 *    (proyek: loker-jabar-online) melalui REST API publik (hanya baca).
 * 2. Membuat halaman detail permanen /lowongan/<slug>-<id>.html untuk setiap lowongan
 *    lengkap dengan JobPosting JSON-LD (hanya untuk yang aktif), status kedaluwarsa,
 *    transparansi domain sumber, dan tombol Laporkan Lowongan.
 * 3. Membuat halaman direktori /lowongan/index.html yang mudah dirayapi Googlebot.
 * 4. Menyuntikkan daftar kartu lowongan statis awal ke dalam index.html agar langsung
 *    terbaca Googlebot dan pengguna tanpa menunggu JavaScript selesai.
 * 5. Memperbarui sitemap.xml (hanya mencantumkan halaman yang benar-benar ada dan aktif).
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const LOWONGAN_DIR = path.join(ROOT, "lowongan");
const PROJECT_ID = "loker-jabar-online";
const SITE_ORIGIN = "https://lokerjabar.my.id";
const ADSENSE_CLIENT = "ca-pub-5085166699645045";
const WA_URL = "https://whatsapp.com/channel/0029VbEhLf8GU3BIgApP8D3d";
const TG_URL = "https://t.me/lokersukabumijabar";
const CONTACT_EMAIL = "lokerjabar1@gmail.com";
const ASSET_VER = "20261217c";
const OG_IMAGE = `${SITE_ORIGIN}/assets/images/og-cover.jpg`;

const ICON_CHECK = `<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm3.7-9.3a.75.75 0 0 0-1.06-1.06L9.1 11.18 7.36 9.44A.75.75 0 0 0 6.3 10.5l2.27 2.27a.75.75 0 0 0 1.06 0l4.07-4.07Z" clip-rule="evenodd"/></svg>`;
const ICON_BUILDING = `<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M3 2.75A.75.75 0 0 1 3.75 2h8.5a.75.75 0 0 1 .75.75V7h3.25a.75.75 0 0 1 .75.75v9.5a.75.75 0 0 1-.75.75H3.75a.75.75 0 0 1-.75-.75V2.75ZM6 5.25a.75.75 0 0 0 0 1.5h1a.75.75 0 0 0 0-1.5H6Zm3 0a.75.75 0 0 0 0 1.5h1a.75.75 0 0 0 0-1.5H9ZM6 8.5a.75.75 0 0 0 0 1.5h1a.75.75 0 0 0 0-1.5H6Zm3 0a.75.75 0 0 0 0 1.5h1a.75.75 0 0 0 0-1.5H9Zm-3 3.25a.75.75 0 0 0 0 1.5h1a.75.75 0 0 0 0-1.5H6Zm3 0a.75.75 0 0 0 0 1.5h1a.75.75 0 0 0 0-1.5H9ZM13.5 9.5a.75.75 0 0 0 0 1.5h1a.75.75 0 0 0 0-1.5h-1Zm0 3a.75.75 0 0 0 0 1.5h1a.75.75 0 0 0 0-1.5h-1Z" clip-rule="evenodd"/></svg>`;
const ICON_PIN = `<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M10 2a6 6 0 0 0-6 6c0 4.1 5.05 9.25 5.42 9.62a.82.82 0 0 0 1.16 0C10.95 17.25 16 12.1 16 8a6 6 0 0 0-6-6Zm0 8.2a2.2 2.2 0 1 1 0-4.4 2.2 2.2 0 0 1 0 4.4Z" clip-rule="evenodd"/></svg>`;
const ICON_CAL = `<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M6 2a.75.75 0 0 1 .75.75V4h6.5V2.75a.75.75 0 0 1 1.5 0V4h1A2.25 2.25 0 0 1 18 6.25v9.5A2.25 2.25 0 0 1 15.75 18H4.25A2.25 2.25 0 0 1 2 15.75v-9.5A2.25 2.25 0 0 1 4.25 4h1V2.75A.75.75 0 0 1 6 2ZM4 8.5v7.25c0 .14.11.25.25.25h11.5a.25.25 0 0 0 .25-.25V8.5H4Z" clip-rule="evenodd"/></svg>`;
const ICON_EYE = `<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M10 4.5C5.9 4.5 2.58 7.2 1.4 10c1.18 2.8 4.5 5.5 8.6 5.5s7.42-2.7 8.6-5.5c-1.18-2.8-4.5-5.5-8.6-5.5Zm0 8.5a3 3 0 1 1 0-6 3 3 0 0 1 0 6Zm0-4.7a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4Z"/></svg>`;
const ICON_ARROW = `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="4" y1="10" x2="15.5" y2="10"/><polyline points="11 5.5 15.5 10 11 14.5"/></svg>`;
const ICON_WA = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2a9.9 9.9 0 0 0-8.49 15.02L2 22l5.12-1.5A9.92 9.92 0 1 0 12.04 2Zm0 18.14a8.2 8.2 0 0 1-4.18-1.14l-.3-.18-3.04.89.9-2.96-.2-.31a8.22 8.22 0 1 1 6.82 3.7Zm4.51-6.15c-.25-.12-1.46-.72-1.69-.8-.22-.08-.39-.12-.55.12-.16.25-.64.8-.78.97-.14.16-.29.18-.54.06a6.72 6.72 0 0 1-1.98-1.22 7.4 7.4 0 0 1-1.37-1.7c-.14-.25-.01-.38.11-.5.11-.11.25-.29.37-.43.12-.14.16-.25.25-.41.08-.16.04-.31-.02-.43-.06-.12-.55-1.34-.76-1.83-.2-.48-.4-.41-.55-.42h-.47c-.16 0-.43.06-.66.31-.22.25-.86.84-.86 2.05s.88 2.38 1 2.55c.12.16 1.73 2.65 4.2 3.71.59.25 1.05.4 1.4.52.59.19 1.12.16 1.54.1.47-.07 1.46-.6 1.66-1.17.2-.57.2-1.07.14-1.17-.06-.1-.22-.16-.47-.29Z"/></svg>`;
const ICON_TG = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.42 4.13a1.2 1.2 0 0 0-1.24-.17L2.88 10.95a1.15 1.15 0 0 0 .06 2.15l4.2 1.43 1.6 4.92a1 1 0 0 0 1.65.41l2.44-2.32 4.55 3.36a1.22 1.22 0 0 0 1.92-.72l2.63-14.6a1.2 1.2 0 0 0-.51-1.45Zm-3.68 3.63-7.72 6.95-.42 3.07-1.12-3.45 9.26-6.57Z"/></svg>`;

const SHORTENER_HOSTS = new Set([
  "bit.ly", "tinyurl.com", "s.id", "t.co", "goo.gl", "cutt.ly",
  "rebrand.ly", "shorturl.at", "rb.gy", "ow.ly", "share.google", "linktr.ee"
]);
const THIRD_PARTY_HOSTS = [
  "indeed.com", "glints.com", "jobstreet.co.id", "kitalulus.com",
  "pintarnya.com", "kalibrr.com", "linkedin.com", "karir.com",
  "dealls.com", "careers-page.com", "docs.google.com", "forms.gle",
  "blogo.id", "loker.id", "instagram.com", "facebook.com"
];

function escapeHtml(v) {
  return String(v ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}
function escapeXml(v) { return escapeHtml(v); }
function plainText(v) { return String(v ?? "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim(); }
function safeUrl(v, mailAllowed = true) {
  try {
    const raw = String(v ?? "").trim();
    if (!raw) return "";
    const u = new URL(raw);
    if (u.protocol === "https:" || u.protocol === "http:") return u.href;
    if (mailAllowed && u.protocol === "mailto:") return u.href;
  } catch (_) {}
  return "";
}
function isSpecificUrl(v) {
  const clean = safeUrl(v, false);
  if (!clean) return false;
  try {
    const u = new URL(clean);
    return (u.pathname && u.pathname !== "/") || u.search.length > 0 || u.hash.length > 0;
  } catch (_) { return false; }
}
function todayJakarta() {
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit"
    }).format(new Date());
  } catch (_) {
    return new Date().toISOString().slice(0, 10);
  }
}
function isExpired(job) {
  if (!job || job.status === "closed") return true;
  if (!job.deadline) return false;
  const dl = String(job.deadline).trim().slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(dl) && dl < todayJakarta();
}
function toIsoDate(v) {
  if (!v) return "";
  const raw = String(v).trim();
  const d = new Date(/^\d{4}-\d{2}-\d{2}$/.test(raw) ? raw + "T00:00:00+07:00" : raw);
  return Number.isNaN(d.getTime()) ? "" : d.toISOString().slice(0, 10);
}
function dateLabel(iso) {
  if (!iso) return "Tidak tercantum";
  const clean = String(iso).trim().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(clean)) return String(iso);
  try {
    return new Date(clean + "T00:00:00+07:00").toLocaleDateString("id-ID", {
      day: "numeric", month: "short", year: "numeric"
    });
  } catch (_) { return clean; }
}
function slugify(v) {
  return String(v || "lowongan-kerja")
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")
    .slice(0, 72) || "lowongan-kerja";
}
function jobFileName(job) {
  const safeId = String(job.id || "").toLowerCase().replace(/[^a-z0-9-]/g, "");
  return `${slugify(job.title)}-${safeId}.html`;
}
function companyLogoSvg(name = "") {
  const clean = String(name || "Perusahaan")
    .replace(/\b(PT|CV|UD|TBK|PERSERO|YAYASAN|KOPERASI|RS|RSUD)\b/gi, " ")
    .replace(/[^\p{L}\p{N} ]/gu, " ").trim();
  const words = clean.split(/\s+/).filter(Boolean);
  const initials = (words.length > 1
    ? words.slice(0, 2).map((w) => Array.from(w)[0]).join("")
    : Array.from(words[0] || "LJ").slice(0, 2).join("")
  ).toUpperCase().replace(/[^A-Z0-9]/g, "") || "LJ";
  let hash = 0;
  for (const ch of clean || "LJ") hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  const colors = ["#0864d9", "#092653", "#0f766e", "#1d4ed8", "#15803d", "#334155", "#0369a1"];
  const bg = colors[hash % colors.length];
  const svg = `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><rect width="120" height="120" rx="22" fill="${bg}"/><text x="60" y="74" text-anchor="middle" font-family="system-ui,Arial,sans-serif" font-size="44" font-weight="800" fill="#fff">${initials}</text></svg>`;
  return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
}
function classifySource(job) {
  const raw = safeUrl(job?.source, false);
  if (!raw) {
    return {
      tier: "unverified", badgeClass: "badge-unverified", badgeText: "Sumber belum dicantumkan", host: "", isSpecific: false, url: "",
      summary: "Tautan sumber asli belum dicantumkan. Periksa kanal resmi perusahaan secara mandiri sebelum melamar."
    };
  }
  const u = new URL(raw);
  const host = u.hostname.toLowerCase().replace(/^www\./, "");
  const specific = isSpecificUrl(raw);
  const isAuthWall = /\/(auth|login|signin)\b/i.test(u.pathname);
  const isShortener = SHORTENER_HOSTS.has(host);
  const isThirdParty = THIRD_PARTY_HOSTS.some((d) => host === d || host.endsWith("." + d));
  if (!specific || isAuthWall) {
    return {
      tier: "unverified", badgeClass: "badge-unverified", badgeText: "Perlu konfirmasi", host, isSpecific: false, url: raw,
      summary: isAuthWall
        ? `Tautan mengarah ke halaman login (${host}), bukan pengumuman publik langsung. Konfirmasikan melalui kanal resmi perusahaan.`
        : `Tautan hanya mengarah ke halaman utama (${host}), bukan halaman lowongan spesifik. Periksa ulang ketersediaan posisi pada kanal resmi perusahaan.`
    };
  }
  if (isShortener) {
    return {
      tier: "unverified", badgeClass: "badge-unverified", badgeText: "Tautan singkat", host, isSpecific: true, url: raw,
      summary: `Sumber menggunakan pemendek tautan (${host}). Periksa alamat tujuan setelah dibuka dan pastikan benar-benar berasal dari perusahaan terkait.`
    };
  }
  if (isThirdParty) {
    return {
      tier: "thirdparty", badgeClass: "badge-thirdparty", badgeText: `Sumber: ${host}`, host, isSpecific: true, url: raw,
      summary: `Informasi merujuk pada platform/formulir pihak ketiga (${host}). Pastikan mencocokkan nama perusahaan dan hindari segala permintaan biaya.`
    };
  }
  if (job?.verified === "verified") {
    return {
      tier: "verified", badgeClass: "badge-verified", badgeText: "Sumber diperiksa", host, isSpecific: true, url: raw,
      summary: `Tautan merujuk ke halaman spesifik pada domain ${host} yang ditinjau saat publikasi. Status ini bukan jaminan ketersediaan posisi atau hasil seleksi.`
    };
  }
  return {
    tier: "unverified", badgeClass: "badge-unverified", badgeText: "Belum diverifikasi", host, isSpecific: true, url: raw,
    summary: `Informasi merujuk ke ${host} dan belum diberi tanda pemeriksaan redaksi. Lakukan verifikasi langsung ke perusahaan sebelum mengirim dokumen.`
  };
}

function decodeFsValue(v) {
  if (!v || typeof v !== "object") return undefined;
  if ("stringValue" in v) return v.stringValue;
  if ("integerValue" in v) return Number(v.integerValue);
  if ("doubleValue" in v) return Number(v.doubleValue);
  if ("booleanValue" in v) return v.booleanValue;
  if ("timestampValue" in v) return v.timestampValue;
  if ("nullValue" in v) return null;
  if ("arrayValue" in v) return (v.arrayValue.values || []).map(decodeFsValue);
  if ("mapValue" in v) {
    const out = {};
    for (const [k, val] of Object.entries(v.mapValue.fields || {})) out[k] = decodeFsValue(val);
    return out;
  }
  return undefined;
}

async function fetchPublishedJobs() {
  const endpoint = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents:runQuery`;
  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      structuredQuery: {
        from: [{ collectionId: "jobs" }],
        where: {
          fieldFilter: {
            field: { fieldPath: "status" },
            op: "EQUAL",
            value: { stringValue: "published" }
          }
        },
        limit: 500
      }
    })
  });
  if (!res.ok) throw new Error(`Firestore HTTP ${res.status}`);
  const rows = await res.json();
  const jobs = [];
  for (const row of rows) {
    if (!row.document) continue;
    const id = row.document.name.split("/").pop();
    const fields = {};
    for (const [k, v] of Object.entries(row.document.fields || {})) fields[k] = decodeFsValue(v);
    jobs.push({ id, ...fields });
  }
  return jobs;
}

function renderShell({ title, description, canonicalPath, robots, includeAdSense, jsonLd, bodyHtml, extraScripts = "" }) {
  const canonical = canonicalPath ? `${SITE_ORIGIN}${canonicalPath}` : "";
  const ads = includeAdSense
    ? `  <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}" crossorigin="anonymous"></script>\n`
    : "";
  const lds = jsonLd.map((o) => `  <script type="application/ld+json">${JSON.stringify(o).replace(/</g, "\\u003c")}</script>`).join("\n");
  return `<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <meta name="author" content="Redaksi LokerJabar">
  <meta name="robots" content="${escapeHtml(robots)}">
${canonical ? `  <link rel="canonical" href="${escapeHtml(canonical)}">\n` : ""}  <meta property="og:type" content="article">
  <meta property="og:site_name" content="LokerJabar.my.id">
  <meta property="og:locale" content="id_ID">
  <meta property="og:title" content="${escapeHtml(title)}">
  <meta property="og:description" content="${escapeHtml(description)}">
${canonical ? `  <meta property="og:url" content="${escapeHtml(canonical)}">\n` : ""}  <meta property="og:image" content="${OG_IMAGE}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="629">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(title)}">
  <meta name="twitter:description" content="${escapeHtml(description)}">
  <meta name="twitter:image" content="${OG_IMAGE}">
  <link rel="icon" href="/favicon.ico" sizes="any">
  <link rel="icon" type="image/png" sizes="48x48" href="/favicon-48.png">
  <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png">
  <link rel="icon" type="image/png" sizes="192x192" href="/favicon-192.png">
  <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">
  <link rel="manifest" href="/site.webmanifest">
  <meta name="theme-color" content="#0a2558">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap">
  <link rel="stylesheet" href="/assets/css/site.css?v=${ASSET_VER}">
${ads}${lds ? lds + "\n" : ""}</head>
<body class="has-bottom-nav">
  <a class="skip-link" href="#main-content">Lewati ke konten utama</a>
  <header class="site-header">
    <div class="container header-inner">
      <a class="brand" href="/">
        <picture>
          <source srcset="/assets/images/logo.webp" type="image/webp">
          <img class="brand-logo" src="/assets/images/logo.png" alt="Logo LokerJabar" width="48" height="48">
        </picture>
        <span class="brand-text">
          <span class="brand-name">LokerJabar</span>
          <span class="brand-tag">Info Lowongan Kerja Jawa Barat</span>
        </span>
      </a>
      <nav class="desktop-nav" aria-label="Navigasi utama">
        <a href="/">Beranda</a>
        <a href="/lowongan/" aria-current="page">Lowongan</a>
        <a href="/artikel.html">Panduan Kerja</a>
        <a href="/tentang-kami.html">Tentang Kami</a>
        <a href="/kontak.html">Kontak</a>
      </nav>
      <div class="header-actions">
        <a class="btn-channel-wa" href="${WA_URL}" target="_blank" rel="noopener noreferrer">${ICON_WA}<span>Saluran WA</span></a>
        <a class="btn-channel-tg" href="${TG_URL}" target="_blank" rel="noopener noreferrer">${ICON_TG}<span>Grup Telegram</span></a>
        <button type="button" class="menu-toggle" id="menuToggle" aria-label="Buka menu navigasi" aria-expanded="false" aria-controls="mobileDrawer">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true">
            <line x1="3" y1="6.5" x2="21" y2="6.5"></line><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="17.5" x2="21" y2="17.5"></line>
          </svg>
        </button>
      </div>
    </div>
  </header>
  <div class="mobile-drawer" id="mobileDrawer" role="dialog" aria-modal="true" aria-label="Menu navigasi">
    <div class="drawer-panel">
      <div class="drawer-head">
        <strong style="color:var(--navy);font-size:17px;">Menu LokerJabar</strong>
        <button type="button" class="icon-close" id="drawerClose" aria-label="Tutup menu">&times;</button>
      </div>
      <nav class="drawer-nav">
        <a href="/">Beranda</a>
        <a href="/lowongan/" aria-current="page">Daftar Lowongan</a>
        <a href="/artikel.html">Panduan &amp; Tips Kerja</a>
        <a href="/tentang-kami.html">Tentang Kami</a>
        <a href="/pedoman-editorial.html">Pedoman Editorial</a>
        <a href="/kontak.html">Kontak &amp; Koreksi</a>
        <hr class="drawer-divider">
        <a href="/kebijakan-privasi.html">Kebijakan Privasi</a>
        <a href="/disclaimer.html">Disclaimer</a>
        <a href="/syarat-ketentuan.html">Syarat &amp; Ketentuan</a>
      </nav>
      <div class="drawer-channels">
        <a class="wa" href="${WA_URL}" target="_blank" rel="noopener noreferrer">${ICON_WA}<span>Saluran WhatsApp</span></a>
        <a class="tg" href="${TG_URL}" target="_blank" rel="noopener noreferrer">${ICON_TG}<span>Grup Telegram</span></a>
      </div>
    </div>
  </div>
${bodyHtml}
  <footer class="site-footer">
    <div class="container">
      <div class="footer-grid">
        <div>
          <p class="footer-brand">LokerJabar.my.id</p>
          <p class="footer-desc">Portal informasi lowongan kerja independen dan panduan karier gratis untuk wilayah Sukabumi dan Jawa Barat.</p>
        </div>
        <div class="footer-col">
          <h3>Navigasi</h3>
          <ul>
            <li><a href="/">Beranda</a></li>
            <li><a href="/lowongan/">Daftar Lowongan</a></li>
            <li><a href="/artikel.html">Panduan Kerja</a></li>
            <li><a href="/ciri-loker-palsu-penipuan.html">Tips Anti Penipuan</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <h3>Tentang &amp; Kebijakan</h3>
          <ul>
            <li><a href="/tentang-kami.html">Tentang Kami</a></li>
            <li><a href="/pedoman-editorial.html">Pedoman Editorial</a></li>
            <li><a href="/kontak.html">Kontak</a></li>
            <li><a href="/kebijakan-privasi.html">Kebijakan Privasi</a></li>
            <li><a href="/disclaimer.html">Disclaimer</a></li>
            <li><a href="/syarat-ketentuan.html">Syarat &amp; Ketentuan</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <h3>Kanal Resmi</h3>
          <ul>
            <li><a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a></li>
            <li><a href="${WA_URL}" target="_blank" rel="noopener noreferrer">Saluran WhatsApp</a></li>
            <li><a href="${TG_URL}" target="_blank" rel="noopener noreferrer">Grup Telegram</a></li>
            <li style="color:#9fb3cc;">Sukabumi, Jawa Barat</li>
          </ul>
        </div>
      </div>
      <div class="footer-bottom">
        <span>&copy; <span data-year>2026</span> LokerJabar.my.id. Seluruh hak cipta dilindungi.</span>
        <span>Selalu verifikasi informasi lowongan melalui kanal resmi perusahaan terkait.</span>
      </div>
    </div>
  </footer>
  <div class="mobile-bottom-dock">
    <div class="mobile-channel-dock" aria-label="Kanal pembaruan lowongan">
      <div class="mobile-channel-inner">
        <a class="channel-pill wa" href="${WA_URL}" target="_blank" rel="noopener noreferrer">${ICON_WA}<span>Saluran WhatsApp</span></a>
        <a class="channel-pill tg" href="${TG_URL}" target="_blank" rel="noopener noreferrer">${ICON_TG}<span>Grup Telegram</span></a>
      </div>
    </div>
    <nav class="mobile-bottom-nav" aria-label="Navigasi bawah">
      <a href="/">
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M11.3 3.26a1.1 1.1 0 0 1 1.4 0l7.6 6.34a1 1 0 0 1 .36.77V19a2 2 0 0 1-2 2h-4.2a1 1 0 0 1-1-1v-4.6a.9.9 0 0 0-.9-.9h-1.12a.9.9 0 0 0-.9.9V20a1 1 0 0 1-1 1H5.34a2 2 0 0 1-2-2v-8.63a1 1 0 0 1 .36-.77l7.6-6.34Z"/></svg>
        <span>Beranda</span>
      </a>
      <a href="/lowongan/" aria-current="page">
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M9.5 4A2.5 2.5 0 0 0 7 6.5V8H4.8A2.3 2.3 0 0 0 2.5 10.3v7.9a2.3 2.3 0 0 0 2.3 2.3h14.4a2.3 2.3 0 0 0 2.3-2.3v-7.9A2.3 2.3 0 0 0 19.2 8H17V6.5A2.5 2.5 0 0 0 14.5 4h-5Zm0 2h5a.5.5 0 0 1 .5.5V8H9V6.5a.5.5 0 0 1 .5-.5Zm1.75 6.5h1.5a.75.75 0 0 1 0 1.5h-1.5a.75.75 0 0 1 0-1.5Z"/></svg>
        <span>Lowongan</span>
      </a>
      <a href="/artikel.html">
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4.2 4.5A2.2 2.2 0 0 0 2 6.7v10.6a2.2 2.2 0 0 0 2.2 2.2h4.9c1.03 0 1.98.35 2.55.9.2.19.5.19.7 0 .57-.55 1.52-.9 2.55-.9h4.9a2.2 2.2 0 0 0 2.2-2.2V6.7a2.2 2.2 0 0 0-2.2-2.2h-4.7c-1.26 0-2.37.55-3.1 1.43a4.06 4.06 0 0 0-3.1-1.43H4.2Zm6.9 3.9v9.15a5.5 5.5 0 0 0-2-.35H4.2V6.7h4.7c1.1 0 2.02.74 2.2 1.7Zm1.8 9.15V8.4c.18-.96 1.1-1.7 2.2-1.7h4.7v10.5h-4.9c-.7 0-1.39.12-2 .35Z"/></svg>
        <span>Panduan</span>
      </a>
      <a href="/tentang-kami.html">
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.5a9.5 9.5 0 1 0 0 19 9.5 9.5 0 0 0 0-19Zm0 4.6a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5Zm1.4 9.9h-2.8a.9.9 0 0 1 0-1.8h.5v-2.7h-.4a.9.9 0 0 1 0-1.8h1.3a.9.9 0 0 1 .9.9v3.6h.5a.9.9 0 0 1 0 1.8Z"/></svg>
        <span>Tentang</span>
      </a>
      <a href="/kontak.html">
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4.5 5.5A2.5 2.5 0 0 0 2 8v8a2.5 2.5 0 0 0 2.5 2.5h15A2.5 2.5 0 0 0 22 16V8a2.5 2.5 0 0 0-2.5-2.5h-15Zm.2 2.2a.8.8 0 0 1 1.07-.12L12 12.16l6.23-4.58a.8.8 0 1 1 .95 1.29l-6.7 4.92a.8.8 0 0 1-.96 0l-6.7-4.92a.8.8 0 0 1-.12-1.17Z"/></svg>
        <span>Kontak</span>
      </a>
    </nav>
  </div>
  <script src="/assets/js/nav.js?v=${ASSET_VER}" defer></script>
${extraScripts ? extraScripts + "\n" : ""}</body>
</html>
`;
}

const JOB_LOGO_DIR = path.join(ROOT, "assets", "images", "jobs");
function resolveStaticLogo(job) {
  const fallback = companyLogoSvg(job.company);
  const raw = typeof job?.logo === "string" ? job.logo.trim() : "";
  if (!raw) return fallback;
  if (safeUrl(raw, false)) return raw;
  const m = raw.match(/^data:image\/(png|jpeg|jpg|webp);base64,([A-Za-z0-9+/=\s]+)$/i);
  if (m) {
    try {
      const ext = m[1].toLowerCase() === "jpeg" ? "jpg" : m[1].toLowerCase();
      const safeId = String(job.id || "job").toLowerCase().replace(/[^a-z0-9-]/g, "");
      fs.mkdirSync(JOB_LOGO_DIR, { recursive: true });
      const file = `${safeId}.${ext}`;
      fs.writeFileSync(path.join(JOB_LOGO_DIR, file), Buffer.from(m[2].replace(/\s+/g, ""), "base64"));
      return `/assets/images/jobs/${file}`;
    } catch (_) {
      return fallback;
    }
  }
  return fallback;
}

function renderSourceBadges(job, src, exp) {
  if (exp) {
    return `<span class="badge badge-expired">Kedaluwarsa</span>` +
      (job.category ? `<span class="badge badge-cat">${escapeHtml(job.category)}</span>` : "");
  }
  if (src.tier === "verified") {
    return (src.host ? `<span class="badge badge-thirdparty">Sumber: ${escapeHtml(src.host)}</span>` : "") +
      `<span class="badge badge-verified">${ICON_CHECK}<span>${escapeHtml(src.badgeText)}</span></span>`;
  }
  return `<span class="badge ${src.badgeClass}">${escapeHtml(src.badgeText)}</span>` +
    (job.category ? `<span class="badge badge-cat">${escapeHtml(job.category)}</span>` : "");
}

function renderCardHtml(job, idx = 99) {
  const exp = isExpired(job);
  const src = classifySource(job);
  const href = `/lowongan/${jobFileName(job)}`;
  const fallback = companyLogoSvg(job.company);
  const logo = resolveStaticLogo(job);
  const views = Math.max(Number(job.viewCount || 0), Number(job.views || 0), 0);
  const jobType = job.type && job.type !== "Informasi tidak tersedia" ? job.type : "";
  return `          <article class="job-card${exp ? " is-expired" : ""}">
            <div class="job-card-main">
              <img class="job-logo" src="${escapeHtml(logo)}" data-fallback="${escapeHtml(fallback)}" alt="Logo ${escapeHtml(job.company || "Perusahaan")}" width="82" height="82" loading="${idx < 2 ? "eager" : "lazy"}" decoding="async" referrerpolicy="no-referrer">
              <div class="job-card-body">
                <div class="job-card-top">
                  ${renderSourceBadges(job, src, exp)}
                </div>
                <h3 class="job-card-title"><a href="${escapeHtml(href)}">${escapeHtml(job.title || "Lowongan Kerja")}</a></h3>
                <div class="job-company-name">${ICON_BUILDING}<span>${escapeHtml(job.company || "Perusahaan")}</span></div>
              </div>
            </div>
            <div class="job-meta">
              <span>${ICON_PIN}${escapeHtml(job.location || "Jawa Barat")}</span>
              <span>${ICON_CAL}Tayang ${escapeHtml(dateLabel(job.createdAt?.slice(0, 10)))}</span>
              ${job.deadline ? `<span>${ICON_CAL}Batas ${escapeHtml(dateLabel(job.deadline))}</span>` : ""}
              <span>${ICON_EYE}${views.toLocaleString("id-ID")} dilihat</span>
            </div>
            <div class="job-card-foot">
              ${jobType ? `<span class="job-type-label">${escapeHtml(jobType)}</span>` : ""}
              <a class="btn-detail" href="${escapeHtml(href)}"><span>Lihat Detail</span>${ICON_ARROW}</a>
            </div>
          </article>`;
}

function buildJobPage(job, otherActiveJobs) {
  const fn = jobFileName(job);
  const canonicalPath = `/lowongan/${fn}`;
  const fullUrl = `${SITE_ORIGIN}${canonicalPath}`;
  const exp = isExpired(job);
  const src = classifySource(job);
  const rawApply = safeUrl(job.applyLink, true);
  const applyHref = rawApply
    ? (rawApply.startsWith("mailto:") || isSpecificUrl(rawApply) ? rawApply : "")
    : (src.isSpecific ? src.url : "");
  const fallback = companyLogoSvg(job.company);
  const logo = resolveStaticLogo(job);
  const positions = (job.positions || []).filter(Boolean);
  const descriptions = (job.description || []).filter(Boolean);
  const qualifications = (job.qualifications || []).filter(Boolean);
  const views = Math.max(Number(job.viewCount || 0), Number(job.views || 0), 0);

  const rawTitle = `${plainText(job.title)} - ${plainText(job.company)}`;
  const seoTitle = rawTitle.length > 52 ? `${plainText(job.title).slice(0, 48)} | LokerJabar` : `${rawTitle} | LokerJabar`;
  const seoDesc = plainText(
    job.summary || `${job.company} membuka lowongan ${job.title} di ${job.location}. Lihat kualifikasi, batas lamaran, transparansi sumber, dan cara melamar.`
  ).slice(0, 158);

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Beranda", item: `${SITE_ORIGIN}/` },
        { "@type": "ListItem", position: 2, name: "Lowongan Kerja", item: `${SITE_ORIGIN}/lowongan/` },
        { "@type": "ListItem", position: 3, name: plainText(job.title), item: fullUrl }
      ]
    }
  ];

  const datePosted = toIsoDate(job.createdAt);
  const fullDesc = plainText([
    job.summary, job.profile,
    positions.length ? `Posisi: ${positions.join(", ")}` : "",
    descriptions.join(". "),
    qualifications.join(". "),
    job.howToApply
  ].filter(Boolean).join(". ")).slice(0, 5000);

  if (!exp && datePosted && fullDesc.length >= 40) {
    const posting = {
      "@context": "https://schema.org",
      "@type": "JobPosting",
      title: plainText(job.title),
      description: fullDesc,
      datePosted,
      directApply: false,
      hiringOrganization: { "@type": "Organization", name: plainText(job.company) },
      jobLocation: {
        "@type": "Place",
        address: {
          "@type": "PostalAddress",
          addressLocality: plainText(job.location || "Jawa Barat"),
          addressRegion: "Jawa Barat",
          addressCountry: "ID",
          ...(plainText(job.streetAddress || job.address) ? { streetAddress: plainText(job.streetAddress || job.address) } : {}),
          ...(String(job.postalCode || "").trim() ? { postalCode: String(job.postalCode).trim() } : {})
        }
      },
      identifier: { "@type": "PropertyValue", name: plainText(job.company), value: String(job.id) },
      url: fullUrl
    };
    // Hanya masukkan tanggal penutupan jika memang diberikan oleh pengelola lowongan.
    const vt = toIsoDate(job.deadline);
    if (vt) posting.validThrough = `${vt}T23:59:59+07:00`;

    // Konversi nominal gaji yang benar-benar diisi admin; jangan membuat nilai gaji sendiri.
    const salaryText = plainText(job.salary || "");
    const salaryNumbers = salaryText.match(/\d[\d.,]*/g) || [];
    const toSalaryNumber = (value) => {
      const digits = String(value).replace(/[^0-9]/g, "");
      return digits ? Number(digits) : 0;
    };
    const salaryValues = salaryNumbers.map(toSalaryNumber).filter((value) => Number.isFinite(value) && value > 0);
    if (salaryValues.length) {
      const salaryValue = salaryValues.length > 1
        ? { minValue: Math.min(...salaryValues), maxValue: Math.max(...salaryValues), unitText: /\b(bulan|bulanan|month)\b|\/bulan/i.test(salaryText) ? "MONTH" : /\b(hari|harian|day)\b|\/hari/i.test(salaryText) ? "DAY" : "" }
        : { value: salaryValues[0], unitText: /\b(bulan|bulanan|month)\b|\/bulan/i.test(salaryText) ? "MONTH" : /\b(hari|harian|day)\b|\/hari/i.test(salaryText) ? "DAY" : "" };
      if (!salaryValue.unitText) delete salaryValue.unitText;
      posting.baseSalary = { "@type": "MonetaryAmount", currency: "IDR", value: { "@type": "QuantitativeValue", ...salaryValue } };
    }
    const typeMap = {
      "full time": "FULL_TIME", "part time": "PART_TIME", "kontrak": "CONTRACTOR",
      "internship": "INTERN", "freelance": "CONTRACTOR"
    };
    const emp = typeMap[String(job.type || "").trim().toLowerCase()];
    if (emp) posting.employmentType = emp;
    jsonLd.push(posting);
  }

  const related = otherActiveJobs.filter((x) => x.id !== job.id).slice(0, 5);
  const seedPayload = {
    id: job.id,
    title: job.title,
    company: job.company,
    location: job.location,
    status: job.status,
    deadline: job.deadline || "",
    viewCount: views
  };

  const bodyHtml = `  <main id="main-content">
    <div class="container">
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <a href="/">Beranda</a> <span>/</span>
        <a href="/lowongan/">Lowongan Kerja</a> <span>/</span>
        <span>${escapeHtml(plainText(job.company || "Detail"))}</span>
      </nav>
      <div id="liveExpiredBanner" class="alert alert-danger${exp ? "" : " hide"}" role="alert">
        <strong>Status: Lowongan Kedaluwarsa / Ditutup.</strong> Batas waktu lamaran telah terlewati atau statusnya sudah tidak aktif. Jangan mengirim dokumen lamaran sebelum memastikan langsung ke perusahaan terkait.
      </div>
      <div class="detail-layout">
        <article class="detail-card">
          <div class="detail-banner">
            <img class="detail-logo" src="${escapeHtml(logo)}" data-fallback="${escapeHtml(fallback)}" alt="Logo ${escapeHtml(job.company || "Perusahaan")}" width="76" height="76" referrerpolicy="no-referrer">
            <div class="detail-banner-info">
              <div style="display:flex;flex-wrap:wrap;gap:6px;">
                ${renderSourceBadges(job, src, exp)}
                ${src.tier === "verified" && !exp && job.category ? `<span class="badge badge-cat">${escapeHtml(job.category)}</span>` : ""}
              </div>
              <h1>${escapeHtml(job.title || "Lowongan Kerja")}</h1>
              <p class="detail-banner-company">${escapeHtml(job.company || "Perusahaan")}</p>
            </div>
          </div>
          <div class="detail-body">
            <div class="detail-facts">
              <div class="fact-item"><span class="fact-label">Lokasi</span><span class="fact-value">${escapeHtml(job.location || "Jawa Barat")}</span></div>
              <div class="fact-item"><span class="fact-label">Jenis Kerja</span><span class="fact-value">${escapeHtml(job.type || "Informasi tidak tersedia")}</span></div>
              <div class="fact-item"><span class="fact-label">Tanggal Tayang</span><span class="fact-value">${escapeHtml(dateLabel(job.createdAt?.slice(0, 10)))}</span></div>
              <div class="fact-item"><span class="fact-label">Batas Lamaran</span><span class="fact-value">${escapeHtml(job.deadline ? dateLabel(job.deadline) : "Tidak tercantum pada sumber")}</span></div>
              <div class="fact-item"><span class="fact-label">Gaji</span><span class="fact-value">${escapeHtml(job.salary || "Tidak dicantumkan")}</span></div>
              <div class="fact-item"><span class="fact-label">Dilihat</span><span class="fact-value" id="detailViewCount">${views.toLocaleString("id-ID")} kali</span></div>
            </div>

            <p>${escapeHtml(job.summary || `${job.company} membuka kesempatan kerja untuk posisi ${positions.slice(0, 3).join(", ") || job.title} dengan penempatan di ${job.location || "Jawa Barat"}.`)}</p>

            ${positions.length ? `<h2>Posisi yang Dibutuhkan</h2><ul>${positions.map((p) => `<li>${escapeHtml(p)}</li>`).join("")}</ul>` : ""}
            ${descriptions.length ? `<h2>Deskripsi Pekerjaan</h2><ul>${descriptions.map((d) => `<li>${escapeHtml(d)}</li>`).join("")}</ul>` : ""}

            <h2>Kualifikasi</h2>
            <ul>${qualifications.length
              ? qualifications.map((q) => `<li>${escapeHtml(q)}</li>`).join("")
              : "<li>Kualifikasi rinci belum dicantumkan; periksa langsung pengumuman sumber resmi di bawah ini.</li>"}</ul>

            ${job.profile ? `<h2>Tentang Perusahaan</h2><p>${escapeHtml(job.profile)}</p>` : ""}

            <h2>Cara Melamar</h2>
            <p>${escapeHtml(job.howToApply || "Ikuti petunjuk pendaftaran pada tautan sumber atau kanal rekrutmen resmi perusahaan di bawah ini.")}</p>

            <div class="source-box">
              <h3>Transparansi Sumber Informasi</h3>
              <p>${escapeHtml(src.summary)}</p>
              ${src.host ? `<p><strong>Domain sumber:</strong> ${escapeHtml(src.host)}</p>` : ""}
              <p style="font-size:12.5px;color:var(--muted);">Pelajari arti label status sumber di <a href="/pedoman-editorial.html">Pedoman Editorial</a>.</p>
              <div class="apply-actions">
                ${!exp && applyHref ? `<a class="btn btn-primary" id="primaryApplyBtn" href="${escapeHtml(applyHref)}" target="_blank" rel="noopener noreferrer">Buka Halaman Lamaran / Sumber</a>` : ""}
                ${src.url && src.url !== applyHref ? `<a class="btn btn-outline" href="${escapeHtml(src.url)}" target="_blank" rel="noopener noreferrer">Lihat Tautan Sumber Asli</a>` : ""}
                <button type="button" class="btn btn-danger btn-sm" id="reportJobBtn">Laporkan Lowongan</button>
              </div>
            </div>

            <div class="alert alert-warn">
              <strong>Peringatan Keamanan:</strong> LokerJabar adalah portal informasi independen dan tidak pernah memungut biaya apa pun. Waspadai pihak yang meminta transfer uang untuk administrasi, seragam, atau jaminan diterima kerja.
            </div>

            <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:20px;">
              <button class="btn btn-share btn-sm" id="waShareBtn" type="button" aria-label="Bagikan lowongan"><svg class="share-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="3" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="6" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="18" cy="19" r="3" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M8.7 10.6 15.3 6.4M8.7 13.4l6.6 4.2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>Bagikan</button>
              <button type="button" class="btn btn-outline btn-sm" id="copyLinkBtn">Salin Tautan</button>
              <button type="button" class="btn btn-ghost btn-sm" id="makePosterBtn">Buat Poster</button>
              <button type="button" class="btn btn-outline btn-sm hide" id="downloadPosterBtn">Unduh Poster</button>
            </div>
            <div class="poster-preview hide" id="posterPreview">
              <img id="posterImg" alt="Pratinjau poster lowongan kerja">
            </div>
          </div>
        </article>

        <aside class="sidebar-stack">
          ${related.length ? `<div class="sidebar-card">
            <h2>Lowongan Aktif Lainnya</h2>
            <ul class="sidebar-list">
              ${related.map((r) => `<li><a href="/lowongan/${escapeHtml(jobFileName(r))}">${escapeHtml(r.title)}<small>${escapeHtml(r.company)} &middot; ${escapeHtml(r.location)}</small></a></li>`).join("\n              ")}
            </ul>
            <div style="margin-top:12px;"><a class="btn btn-outline btn-block btn-sm" href="/">Lihat Semua Lowongan &rarr;</a></div>
          </div>` : ""}
          <div class="sidebar-card">
            <h2>Panduan Sebelum Melamar</h2>
            <ul class="sidebar-list">
              <li><a href="/ciri-loker-palsu-penipuan.html">7 Ciri Lowongan Kerja Palsu</a></li>
              <li><a href="/cara-cek-perusahaan-resmi.html">Cara Cek Keaslian Perusahaan</a></li>
              <li><a href="/panduan-cv-ats-pabrik.html">Cara Membuat CV ATS Friendly</a></li>
              <li><a href="/cara-kirim-lamaran-via-email.html">Etika Kirim Lamaran via Email</a></li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  </main>`;

  return {
    fileName: fn,
    expired: exp,
    lastmod: toIsoDate(job.updatedAt || job.createdAt) || todayJakarta(),
    html: renderShell({
      title: seoTitle,
      description: seoDesc,
      canonicalPath,
      robots: exp ? "noindex,follow" : "index,follow,max-image-preview:large",
      includeAdSense: !exp,
      jsonLd,
      bodyHtml,
      extraScripts: `  <script>window.__LOKERJABAR_JOB__ = ${JSON.stringify(seedPayload).replace(/</g, "\\u003c")};</script>
  <script type="module" src="/assets/js/job-detail.js?v=${ASSET_VER}"></script>`
    })
  };
}

async function main() {
  let jobs;
  const fallbackArg = process.argv.find((a) => a.startsWith("--snapshot="));
  try {
    jobs = await fetchPublishedJobs();
    console.log(`Fetched ${jobs.length} published jobs from Firestore.`);
  } catch (err) {
    if (fallbackArg) {
      const snapPath = fallbackArg.slice("--snapshot=".length);
      const docs = JSON.parse(fs.readFileSync(snapPath, "utf8"));
      jobs = docs.map((d) => {
        const id = d.name.split("/").pop();
        const fields = {};
        for (const [k, v] of Object.entries(d.fields || {})) fields[k] = decodeFsValue(v);
        return { id, ...fields };
      });
      console.log(`Loaded ${jobs.length} jobs from local snapshot.`);
    } else {
      throw err;
    }
  }

  jobs.sort((a, b) => String(b.updatedAt || b.createdAt || "").localeCompare(String(a.updatedAt || a.createdAt || "")));
  const activeJobs = jobs.filter((j) => !isExpired(j));
  const expiredJobs = jobs.filter((j) => isExpired(j));

  // Clear old generated job files
  fs.mkdirSync(LOWONGAN_DIR, { recursive: true });
  for (const existing of fs.readdirSync(LOWONGAN_DIR)) {
    if (existing.endsWith(".html")) fs.unlinkSync(path.join(LOWONGAN_DIR, existing));
  }

  const generated = [];
  for (const job of jobs) {
    const page = buildJobPage(job, activeJobs);
    fs.writeFileSync(path.join(LOWONGAN_DIR, page.fileName), page.html, "utf8");
    generated.push(page);
  }

  // Generate /lowongan/index.html directory
  const archiveHtml = renderShell({
    title: "Daftar Lowongan Kerja Jawa Barat | LokerJabar",
    description: "Arsip lengkap halaman lowongan kerja aktif di Sukabumi dan Jawa Barat lengkap dengan status sumber informasi dan batas lamaran.",
    canonicalPath: "/lowongan/",
    robots: "index,follow",
    includeAdSense: activeJobs.length > 0,
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: "Daftar Lowongan Kerja Jawa Barat",
        url: `${SITE_ORIGIN}/lowongan/`,
        inLanguage: "id-ID"
      }
    ],
    bodyHtml: `  <main id="main-content">
    <div class="container">
      <nav class="breadcrumb" aria-label="Breadcrumb"><a href="/">Beranda</a> <span>/</span> <span>Lowongan Kerja</span></nav>
      <div class="card" style="margin-bottom:20px;">
        <h1 style="font-size:clamp(24px,3.6vw,32px);margin-bottom:8px;">Daftar Lowongan Kerja Jawa Barat</h1>
        <p style="margin:0 0 12px;">Halaman ini memuat tautan permanen ke setiap lowongan kerja yang tersedia. Untuk pencarian dan filter wilayah secara langsung, gunakan <a href="/">halaman Beranda</a>.</p>
        <p style="font-size:13.5px;color:var(--muted);margin:0;">Diperbarui: ${escapeHtml(dateLabel(todayJakarta()))} &middot; ${activeJobs.length} lowongan aktif${expiredJobs.length ? ` &middot; ${expiredJobs.length} arsip kedaluwarsa` : ""}.</p>
      </div>
      <div class="job-grid">
        ${activeJobs.length ? activeJobs.map((j, i) => renderCardHtml(j, i)).join("\n") : `<div class="empty-state">Belum ada lowongan aktif pada pembaruan terakhir.</div>`}
      </div>
      ${expiredJobs.length ? `<section class="section" style="margin-top:34px;">
        <h2 class="section-title" style="margin-bottom:14px;">Arsip Lowongan Kedaluwarsa</h2>
        <div class="job-grid">${expiredJobs.map((j) => renderCardHtml(j, 99)).join("\n")}</div>
      </section>` : ""}
    </div>
  </main>`
  });
  fs.writeFileSync(path.join(LOWONGAN_DIR, "index.html"), archiveHtml, "utf8");

  // Inject static initial job list into index.html
  const indexPath = path.join(ROOT, "index.html");
  if (fs.existsSync(indexPath)) {
    let idx = fs.readFileSync(indexPath, "utf8");
    const initialJobs = activeJobs.slice(0, 20);
    const cardsMarkup = initialJobs.length
      ? initialJobs.map((j, i) => renderCardHtml(j, i)).join("\n")
      : `          <div class="empty-state">Belum ada lowongan aktif saat ini.</div>`;
    idx = idx.replace(
      /<!-- STATIC_JOBS_START -->[\s\S]*?<!-- STATIC_JOBS_END -->/,
      `<!-- STATIC_JOBS_START -->\n${cardsMarkup}\n          <!-- STATIC_JOBS_END -->`
    );
    const ids = jobs.map((j) => String(j.id));
    idx = idx.replace(
      /<!-- STATIC_IDS_START -->[\s\S]*?<!-- STATIC_IDS_END -->/,
      `<!-- STATIC_IDS_START --><script>window.__LOKERJABAR_STATIC_IDS__ = ${JSON.stringify(ids)};</script><!-- STATIC_IDS_END -->`
    );
    idx = idx.replace(
      /<span class="jobs-count" id="countLabel">[^<]*<\/span>/,
      `<span class="jobs-count" id="countLabel">${activeJobs.length} lowongan aktif</span>`
    );
    idx = idx.replace(
      /<span id="countActiveTab">[^<]*<\/span>/,
      `<span id="countActiveTab">${activeJobs.length}</span>`
    );
    idx = idx.replace(
      /<span id="countExpiredTab">[^<]*<\/span>/,
      `<span id="countExpiredTab">${expiredJobs.length}</span>`
    );
    if (expiredJobs.length > 0) {
      idx = idx.replace(`class="status-tabs hide" id="statusTabs"`, `class="status-tabs" id="statusTabs"`);
      idx = idx.replace(`class="tab-btn hide" id="tabExpired"`, `class="tab-btn" id="tabExpired"`);
    }
    fs.writeFileSync(indexPath, idx, "utf8");
  }

  // Generate sitemap.xml listing only existing, indexable pages
  const today = todayJakarta();
  const rootHtml = fs.readdirSync(ROOT)
    .filter((f) => f.endsWith(".html") && !["index.html", "admin.html", "404.html"].includes(f))
    .sort();

  const urls = [
    { loc: `${SITE_ORIGIN}/`, lastmod: today },
    { loc: `${SITE_ORIGIN}/lowongan/`, lastmod: today },
    ...rootHtml.map((f) => ({ loc: `${SITE_ORIGIN}/${f}`, lastmod: today })),
    ...generated.filter((p) => !p.expired).map((p) => ({
      loc: `${SITE_ORIGIN}/lowongan/${p.fileName}`,
      lastmod: p.lastmod
    }))
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${
    urls.map((u) => `  <url>\n    <loc>${escapeXml(u.loc)}</loc>\n    <lastmod>${escapeXml(u.lastmod)}</lastmod>\n  </url>`).join("\n")
  }\n</urlset>\n`;
  fs.writeFileSync(path.join(ROOT, "sitemap.xml"), xml, "utf8");

  console.log(`Generated ${generated.length} job pages (${activeJobs.length} active, ${expiredJobs.length} expired) and ${urls.length} sitemap URLs.`);
}

main().catch((err) => {
  console.error("sync-seo-pages failed:", err);
  process.exit(1);
});
