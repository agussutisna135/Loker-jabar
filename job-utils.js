import { SITE_ORIGIN, CONTACT_EMAIL } from "./firebase-config.js";

export const LOCATIONS = [
  "Semua Wilayah",
  "Sukabumi",
  "Kota Sukabumi",
  "Kabupaten Sukabumi",
  "Bogor",
  "Bandung",
  "Bekasi",
  "Karawang",
  "Cianjur",
  "Purwakarta",
  "Subang",
  "Depok",
  "Cimahi",
  "Tasikmalaya",
  "Garut",
  "Cirebon",
  "Jawa Barat"
];

export const CATEGORIES = [
  "Semua Kategori",
  "Pabrik / Manufaktur",
  "Administrasi / Kantor",
  "Retail / Toko",
  "Gudang / Logistik",
  "Kesehatan",
  "Pendidikan",
  "Hotel / Restoran",
  "Teknologi",
  "BUMN",
  "Fresh Graduate",
  "Sales",
  "Lainnya"
];

export const JOB_TYPES = [
  "Full Time",
  "Part Time",
  "Kontrak",
  "Internship",
  "Freelance",
  "Informasi tidak tersedia"
];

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

export function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[c]));
}

export function plainText(value) {
  return String(value ?? "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

export function safeUrl(value, mailAllowed = true) {
  try {
    const raw = String(value ?? "").trim();
    if (!raw) return "";
    const u = new URL(raw);
    if (u.protocol === "https:" || u.protocol === "http:") return u.href;
    if (mailAllowed && u.protocol === "mailto:") return u.href;
  } catch (_) {}
  return "";
}

export function isSpecificSourceUrl(value) {
  const clean = safeUrl(value, false);
  if (!clean) return false;
  try {
    const u = new URL(clean);
    return (u.pathname && u.pathname !== "/") || u.search.length > 0 || u.hash.length > 0;
  } catch (_) {
    return false;
  }
}

export function getHostLabel(url) {
  try {
    return new URL(url).hostname.replace(/^www\./i, "");
  } catch (_) {
    return "";
  }
}

/**
 * Klasifikasi transparansi sumber secara jujur.
 * Tidak pernah memberi label "Terverifikasi resmi" untuk tautan singkat,
 * halaman login, halaman beranda umum, atau portal pihak ketiga.
 */
export function classifySource(job) {
  const raw = safeUrl(job?.source, false);
  if (!raw) {
    return {
      tier: "unverified",
      badgeClass: "badge-unverified",
      badgeText: "Sumber belum dicantumkan",
      host: "",
      summary: "Tautan sumber asli belum dicantumkan. Periksa kanal resmi perusahaan secara mandiri sebelum melamar.",
      isSpecific: false,
      url: ""
    };
  }

  let parsed;
  try { parsed = new URL(raw); } catch (_) {
    return {
      tier: "unverified", badgeClass: "badge-unverified", badgeText: "Sumber tidak valid",
      host: "", summary: "Format tautan sumber tidak valid.", isSpecific: false, url: ""
    };
  }

  const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
  const specific = isSpecificSourceUrl(raw);
  const isAuthWall = /\/(auth|login|signin)\b/i.test(parsed.pathname);
  const isShortener = SHORTENER_HOSTS.has(host);
  const isThirdParty = THIRD_PARTY_HOSTS.some((d) => host === d || host.endsWith("." + d));
  const isVerifiedFlag = job?.verified === "verified";

  if (!specific || isAuthWall) {
    return {
      tier: "unverified",
      badgeClass: "badge-unverified",
      badgeText: "Perlu konfirmasi",
      host,
      summary: isAuthWall
        ? `Tautan mengarah ke halaman login (${host}), bukan pengumuman publik langsung. Konfirmasikan lowongan melalui kanal resmi perusahaan.`
        : `Tautan hanya mengarah ke halaman utama (${host}), bukan halaman lowongan spesifik. Periksa ulang ketersediaan posisi pada kanal resmi perusahaan.`,
      isSpecific: false,
      url: raw
    };
  }

  if (isShortener) {
    return {
      tier: "unverified",
      badgeClass: "badge-unverified",
      badgeText: "Tautan singkat",
      host,
      summary: `Sumber menggunakan pemendek tautan (${host}). Periksa alamat tujuan setelah dibuka dan pastikan benar-benar berasal dari perusahaan terkait.`,
      isSpecific: true,
      url: raw
    };
  }

  if (isThirdParty) {
    return {
      tier: "thirdparty",
      badgeClass: "badge-thirdparty",
      badgeText: `Sumber: ${host}`,
      host,
      summary: `Informasi merujuk pada platform/formulir pihak ketiga (${host}). Pastikan mencocokkan nama perusahaan dan hindari segala permintaan biaya.`,
      isSpecific: true,
      url: raw
    };
  }

  if (isVerifiedFlag) {
    return {
      tier: "verified",
      badgeClass: "badge-verified",
      badgeText: "Sumber diperiksa",
      host,
      summary: `Tautan merujuk ke halaman spesifik pada domain ${host} yang ditinjau saat publikasi. Status ini bukan jaminan ketersediaan posisi atau hasil seleksi.`,
      isSpecific: true,
      url: raw
    };
  }

  return {
    tier: "unverified",
    badgeClass: "badge-unverified",
    badgeText: "Belum diverifikasi",
    host,
    summary: `Informasi merujuk ke ${host} dan belum diberi tanda pemeriksaan redaksi. Lakukan verifikasi langsung ke perusahaan sebelum mengirim dokumen.`,
    isSpecific: true,
    url: raw
  };
}

export function todayJakartaIso() {
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Jakarta",
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    }).format(new Date());
  } catch (_) {
    return new Date().toISOString().slice(0, 10);
  }
}

export function isExpired(job) {
  if (!job) return false;
  if (job.status === "closed") return true;
  if (!job.deadline) return false;
  const dl = String(job.deadline).trim().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dl)) return false;
  return dl < todayJakartaIso();
}

export function toIsoDate(value) {
  if (!value) return "";
  const raw = String(value).trim();
  const date = new Date(/^\d{4}-\d{2}-\d{2}$/.test(raw) ? raw + "T00:00:00+07:00" : raw);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString().slice(0, 10);
}

export function dateLabel(iso) {
  if (!iso) return "Tidak tercantum";
  const clean = String(iso).trim().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(clean)) return String(iso);
  try {
    return new Date(clean + "T00:00:00+07:00").toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  } catch (_) {
    return clean;
  }
}

export function slugify(value) {
  return String(value || "lowongan-kerja")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72) || "lowongan-kerja";
}

export function staticJobPath(job) {
  const safeId = String(job.id || "").toLowerCase().replace(/[^a-z0-9-]/g, "");
  return `/${slugify(job.title)}-${safeId}.html`;
}

export function dynamicJobPath(job) {
  const params = new URLSearchParams();
  params.set("lowongan", slugify(job.title));
  params.set("job", String(job.id));
  return `/?${params.toString()}`;
}

export function canonicalJobUrl(job, useStatic = false) {
  return useStatic ? `${SITE_ORIGIN}${staticJobPath(job)}` : `${SITE_ORIGIN}${dynamicJobPath(job)}`;
}

export function companyLogoSvg(companyName = "") {
  const clean = String(companyName || "Perusahaan")
    .replace(/\b(PT|CV|UD|TBK|PERSERO|YAYASAN|KOPERASI|RS|RSUD)\b/gi, " ")
    .replace(/[^\p{L}\p{N} ]/gu, " ")
    .trim();
  const words = clean.split(/\s+/).filter(Boolean);
  const initials = (
    words.length > 1
      ? words.slice(0, 2).map((w) => Array.from(w)[0]).join("")
      : Array.from(words[0] || "LJ").slice(0, 2).join("")
  ).toUpperCase().replace(/[^A-Z0-9]/g, "") || "LJ";

  let hash = 0;
  for (const ch of clean || "LJ") hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  const colors = ["#0864d9", "#092653", "#0f766e", "#1d4ed8", "#15803d", "#334155", "#0369a1"];
  const bg = colors[hash % colors.length];
  const svg = `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><rect width="120" height="120" rx="22" fill="${bg}"/><circle cx="60" cy="60" r="44" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="2"/><text x="60" y="74" text-anchor="middle" font-family="system-ui,Arial,sans-serif" font-size="44" font-weight="800" fill="#fff">${initials}</text></svg>`;
  return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
}

export function companyLogoSrc(job) {
  const supplied = typeof job?.logo === "string" ? job.logo.trim() : "";
  if (supplied) {
    if (/^data:image\/(png|jpeg|jpg|webp|svg\+xml);/i.test(supplied) && supplied.length < 220000) {
      return supplied;
    }
    const url = safeUrl(supplied, false);
    if (url) return url;
  }
  return companyLogoSvg(job?.company || "Perusahaan");
}

export function attachLogoFallbacks(root = document) {
  root.querySelectorAll("img[data-fallback], img[data-original]").forEach((img) => {
    if (img.dataset.logoLoadBound === "1") return;
    img.dataset.logoLoadBound = "1";

    const original = img.dataset.original || img.getAttribute("src") || "";
    if (!original) return;

    // Tidak menampilkan placeholder maupun ikon gambar rusak.
    // Area logo tetap disediakan oleh width/height, lalu logo asli
    // dimunculkan hanya setelah browser selesai memuatnya.
    img.style.visibility = "hidden";
    img.addEventListener("load", () => {
      img.style.visibility = "visible";
    }, { once: true });
    img.addEventListener("error", () => {
      img.style.visibility = "hidden";
    }, { once: true });

    if (img.getAttribute("src") !== original) img.src = original;
    if (img.complete && img.naturalWidth > 0) {
      img.style.visibility = "visible";
    }
  });
}

let toastTimer = null;
export function showToast(message) {
  let el = document.getElementById("ljToast");
  if (!el) {
    el = document.createElement("div");
    el.id = "ljToast";
    el.className = "toast";
    el.setAttribute("role", "status");
    el.setAttribute("aria-live", "polite");
    document.body.appendChild(el);
  }
  el.textContent = String(message || "");
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 3200);
}

export function getViewCount(job) {
  const vc = Number(job?.viewCount || 0);
  const v = Number(job?.views || 0);
  return Math.max(Number.isFinite(vc) ? vc : 0, Number.isFinite(v) ? v : 0, 0);
}

export function buildReportMailto(job, reason, details, pageUrl) {
  const subject = `[Laporan Lowongan] ${plainText(job?.title || "Lowongan")} - ${plainText(job?.company || "")}`;
  const body = [
    "Halo Redaksi LokerJabar,",
    "",
    "Saya ingin melaporkan informasi lowongan berikut:",
    `- ID Lowongan: ${job?.id || "-"}`,
    `- Judul: ${plainText(job?.title || "-")}`,
    `- Perusahaan: ${plainText(job?.company || "-")}`,
    `- URL Halaman: ${pageUrl}`,
    `- Alasan: ${reason}`,
    "",
    "Keterangan tambahan:",
    details,
    "",
    "Terima kasih."
  ].join("\n");
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

// Poster generator (1600x900 PNG) for WhatsApp/social sharing
export function makeJobPoster(job) {
  const W = 1600, H = 900;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  const navy = "#092653", green = "#15803d", blue = "#0864d9", mint = "#cbd5e1", muted = "#475569";

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = mint;
  ctx.lineWidth = 3;
  ctx.globalAlpha = 0.65;
  [[1240, -20, 1580, 120], [1450, 0, 1530, 250], [0, 670, 220, 820], [0, 790, 360, 900]].forEach(([x1, y1, x2, y2]) => {
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  });
  ctx.globalAlpha = 1;

  // Ribbon
  ctx.fillStyle = green;
  ctx.beginPath();
  ctx.moveTo(48, 0); ctx.lineTo(288, 0); ctx.lineTo(288, 176);
  ctx.quadraticCurveTo(288, 196, 270, 207); ctx.lineTo(168, 270);
  ctx.lineTo(66, 207); ctx.quadraticCurveTo(48, 196, 48, 176); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#fff"; ctx.textAlign = "center";
  ctx.font = "32px Arial"; ctx.fillText("INFO", 168, 88);
  ctx.font = "bold 40px Arial"; ctx.fillText("LOKER", 168, 138);

  // Wordmark
  ctx.fillStyle = navy; ctx.textAlign = "center";
  ctx.font = "bold 56px Arial"; ctx.fillText("LOKERJABAR.MY.ID", 800, 140);
  ctx.fillStyle = blue; ctx.font = "bold 74px Arial"; ctx.fillText("INFO LOWONGAN KERJA", 800, 330);

  const company = plainText(job.company || "PERUSAHAAN").toUpperCase();
  fitCenteredText(ctx, company, 800, 425, 1320, 48, navy);

  ctx.strokeStyle = navy; ctx.lineWidth = 4;
  roundRectPath(ctx, 160, 470, 1280, 98, 18); ctx.stroke();
  fitCenteredText(ctx, plainText(job.title || "LOWONGAN KERJA"), 800, 533, 1200, 38, navy);

  ctx.fillStyle = navy; ctx.font = "bold 34px Arial";
  ctx.fillText(plainText(job.location || "JAWA BARAT").toUpperCase(), 800, 640);

  ctx.fillStyle = navy;
  roundRectPath(ctx, 360, 686, 880, 102, 16); ctx.fill();
  ctx.fillStyle = "#fff"; ctx.font = "bold 46px Arial";
  ctx.fillText("LokerJabar.my.id", 800, 752);

  ctx.fillStyle = muted; ctx.font = "27px Arial";
  ctx.fillText("Cek detail, sumber resmi, dan cara melamar secara gratis", 800, 848);
  return canvas;
}

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

function fitCenteredText(ctx, text, cx, y, maxWidth, startSize, color) {
  let size = startSize;
  ctx.fillStyle = color; ctx.textAlign = "center";
  ctx.font = `bold ${size}px Arial`;
  while (ctx.measureText(text).width > maxWidth && size > 22) {
    size -= 2;
    ctx.font = `bold ${size}px Arial`;
  }
  ctx.fillText(text, cx, y);
}
