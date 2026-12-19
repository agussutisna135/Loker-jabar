
function showShareFallback(data) {
  let layer = document.getElementById("shareFallback");
  if (!layer) {
    layer = document.createElement("div");
    layer.id = "shareFallback"; layer.className = "share-fallback"; layer.hidden = true;
    layer.innerHTML = `<div class="share-fallback-panel" role="dialog" aria-modal="true" aria-label="Bagikan lowongan"><h3>Bagikan lowongan</h3><div class="share-fallback-links"></div><button type="button" class="share-fallback-close">Tutup</button></div>`;
    document.body.appendChild(layer);
    layer.querySelector(".share-fallback-close").addEventListener("click", () => layer.hidden = true);
    layer.addEventListener("click", e => { if (e.target === layer) layer.hidden = true; });
  }
  const text = `${data.title || "Lowongan Kerja"}\n\n${data.text || ""}`;
  const encoded = encodeURIComponent(text);
  const url = encodeURIComponent(data.url || location.href);
  layer.querySelector(".share-fallback-links").innerHTML = `
    <a target="_blank" rel="noopener" href="https://wa.me/?text=${encoded}">WhatsApp</a>
    <a target="_blank" rel="noopener" href="https://t.me/share/url?url=${url}&text=${encoded}">Telegram</a>
    <a target="_blank" rel="noopener" href="https://www.facebook.com/sharer/sharer.php?u=${url}">Facebook</a>
    <a target="_blank" rel="noopener" href="https://twitter.com/intent/tweet?url=${url}&text=${encodeURIComponent(data.title || "Lowongan Kerja")}">X</a>
    <button type="button" class="share-copy">Salin tautan</button>`;
  layer.querySelector(".share-copy").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(data.url || location.href); layer.hidden = true; }
    catch (_) { window.prompt("Salin tautan ini:", data.url || location.href); }
  });
  layer.hidden = false;
}
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
  getFirestore, doc, getDoc, updateDoc, increment
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { firebaseConfig, JOBS_COLLECTION, WA_CHANNEL_URL, TG_CHANNEL_URL } from "./firebase-config.js";
import {
  attachLogoFallbacks, companyLogoSrc, companyLogoSvg, showToast, isExpired, getViewCount, plainText, slugify, makeJobPoster
} from "./job-utils.js?v=20261218a";
import { openReportModal } from "./report-modal.js";

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const VIEWED_KEY = "lokerjabar_viewed_jobs_v1";
const VIEW_COOLDOWN_MS = 24 * 60 * 60 * 1000;

const seed = window.__LOKERJABAR_JOB__ || null;

attachLogoFallbacks(document);

function syncDetailCompanyLogo(job) {
  const img = document.querySelector(".detail-logo");
  if (!img || !job) return;
  const fallback = companyLogoSvg(job.company || "Perusahaan");
  img.dataset.fallback = fallback;
  img.onerror = () => {
    if (img.src !== fallback) img.src = fallback;
  };
  img.src = companyLogoSrc(job);
  img.alt = `Logo ${job.company || "Perusahaan"}`;
}

syncDetailCompanyLogo(seed);

async function syncJob() {
  if (!seed || !seed.id) return;
  const id = String(seed.id);

  try {
    const snap = await getDoc(doc(db, JOBS_COLLECTION, id));
    if (snap.exists()) {
      const live = { id: snap.id, ...snap.data() };
      Object.assign(seed, live);
      syncDetailCompanyLogo(live);
      const vcEl = document.getElementById("detailViewCount");
      if (vcEl) vcEl.textContent = `${getViewCount(live).toLocaleString("id-ID")} kali`;

      if (live.status !== "published" || isExpired(live)) {
        const banner = document.getElementById("liveExpiredBanner");
        if (banner) banner.classList.remove("hide");
        const applyBtn = document.getElementById("primaryApplyBtn");
        if (applyBtn) applyBtn.classList.add("hide");
        return;
      }

      // Increment view count at most once per 24 hours per browser
      let viewed = {};
      try { viewed = JSON.parse(localStorage.getItem(VIEWED_KEY) || "{}"); } catch (_) {}
      const now = Date.now();
      if (now - Number(viewed[id] || 0) >= VIEW_COOLDOWN_MS) {
        viewed[id] = now;
        try { localStorage.setItem(VIEWED_KEY, JSON.stringify(viewed)); } catch (_) {}
        try {
          await updateDoc(doc(db, JOBS_COLLECTION, id), {
            viewCount: increment(1),
            views: increment(1)
          });
          if (vcEl) vcEl.textContent = `${(getViewCount(live) + 1).toLocaleString("id-ID")} kali`;
        } catch (_) {
          delete viewed[id];
          try { localStorage.setItem(VIEWED_KEY, JSON.stringify(viewed)); } catch (_) {}
        }
      }
    }
  } catch (err) {
    console.warn("Sinkronisasi Firestore dilewati:", err?.code || err?.message);
  }
}

document.getElementById("reportJobBtn")?.addEventListener("click", () => {
  if (seed) openReportModal(db, seed, location.href);
});

document.getElementById("copyLinkBtn")?.addEventListener("click", async () => {
  const url = document.querySelector('link[rel="canonical"]')?.getAttribute("href") || location.href;
  try {
    await navigator.clipboard.writeText(url);
    showToast("Tautan lowongan berhasil disalin.");
  } catch (_) {
    showToast("Salin tautan dari bilah alamat browser Anda.");
  }
});

let posterCanvas = null;
document.getElementById("makePosterBtn")?.addEventListener("click", () => {
  if (!seed) return;
  try {
    posterCanvas = makeJobPoster(seed);
    const img = document.getElementById("posterImg");
    if (img) img.src = posterCanvas.toDataURL("image/png");
    document.getElementById("posterPreview")?.classList.remove("hide");
    document.getElementById("downloadPosterBtn")?.classList.remove("hide");
    showToast("Poster berhasil dibuat. Tekan Unduh Poster untuk menyimpan.");
  } catch (err) {
    posterCanvas = null;
    showToast("Poster gagal dibuat. Muat ulang halaman lalu coba lagi.");
    console.error("Gagal membuat poster:", err);
  }
});
document.getElementById("downloadPosterBtn")?.addEventListener("click", async () => {
  if (!seed) return;
  if (!posterCanvas) {
    try { posterCanvas = makeJobPoster(seed); }
    catch (err) {
      showToast("Poster belum berhasil dibuat. Tekan Buat Poster lalu coba lagi.");
      console.error("Gagal menyiapkan poster:", err);
      return;
    }
  }

  const filename = `poster-${slugify(seed.company || seed.title || "lokerjabar")}.png`;
  const downloadBlob = (blob) => {
    if (!blob || !blob.size) throw new Error("File poster kosong.");
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.style.display = "none";
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 60000);
  };

  try {
    if (typeof posterCanvas.toBlob === "function") {
      const blob = await new Promise((resolve) => posterCanvas.toBlob(resolve, "image/png"));
      if (!blob) throw new Error("Browser tidak dapat membuat file PNG.");
      downloadBlob(blob);
    } else {
      const dataUrl = posterCanvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = filename;
      a.style.display = "none";
      document.body.appendChild(a);
      a.click();
      a.remove();
    }
    showToast("Unduhan poster dimulai. Periksa folder Download di HP Anda.");
  } catch (err) {
    console.error("Gagal mengunduh poster:", err);
    try {
      const dataUrl = posterCanvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = filename;
      a.target = "_blank";
      document.body.appendChild(a);
      a.click();
      a.remove();
      showToast("Jika file tidak tersimpan otomatis, buka gambar lalu pilih Simpan.");
    } catch (_) {
      showToast("Unduh poster gagal. Coba gunakan browser Chrome terbaru.");
    }
  }
});

const waBtn = document.getElementById("waShareBtn");
if (waBtn && seed) {
  const url = document.querySelector('link[rel="canonical"]')?.getAttribute("href") || location.href;
  const shareCompany = plainText(seed.company || "Perusahaan");
  const shareLocation = plainText(seed.location || "Jawa Barat");
  const sharePositions = Array.isArray(seed.positions) && seed.positions.length
    ? seed.positions
    : [plainText(seed.title || "Lowongan Kerja")];
  const shareIntro = plainText(seed.summary || `${shareCompany} saat ini membuka kesempatan kerja untuk posisi ${sharePositions.join(", ")} dengan area penempatan di wilayah ${shareLocation}, Jawa Barat.`);
  const shareYear = new Date().getFullYear();
  const text = `Lowongan Kerja ${shareCompany} ${shareLocation} Terbaru ${shareYear}

${shareIntro}

Dibutuhkan Untuk Posisi :

${sharePositions.map((position, index) => `${index + 1}. ${plainText(position)}`).join("\\n")}

Info selengkapnya Klik tautan dibawah ini.

${url}

━━━━━━━━━━━━━━━━━━

Gabung ke Channel WhatsApp :

📌 Channel WhatsApp LokerJabar :
${WA_CHANNEL_URL}

Grup diskusi Telegram :
${TG_CHANNEL_URL}`;
  waBtn.addEventListener("click", async () => {
    const data = { title: `Lowongan Kerja ${shareCompany}`, text, url };
    if (navigator.share) {
      try { await navigator.share(data); } catch (error) { if (error?.name !== "AbortError") showShareFallback(data); }
    } else { showShareFallback(data); }
  });
}

syncJob();
