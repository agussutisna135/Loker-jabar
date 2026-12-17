import { collection, addDoc } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { REPORTS_COLLECTION } from "./firebase-config.js";
import { escapeHtml, plainText, buildReportMailto, showToast } from "./job-utils.js";

const REASONS = [
  "Diduga penipuan / meminta biaya",
  "Lowongan sudah ditutup / kedaluwarsa",
  "Tautan sumber rusak atau tidak sesuai",
  "Informasi perusahaan / lokasi keliru",
  "Salah ketik / informasi perlu diperbarui",
  "Lainnya"
];

let activeDb = null;
let activeJob = null;
let activePageUrl = "";

function ensureModal() {
  let backdrop = document.getElementById("reportModal");
  if (backdrop) return backdrop;

  backdrop = document.createElement("div");
  backdrop.id = "reportModal";
  backdrop.className = "modal-backdrop";
  backdrop.setAttribute("role", "dialog");
  backdrop.setAttribute("aria-modal", "true");
  backdrop.setAttribute("aria-labelledby", "reportModalTitle");
  backdrop.innerHTML = `
    <div class="modal-dialog">
      <div class="modal-head">
        <h2 id="reportModalTitle">Laporkan Informasi Lowongan</h2>
        <button type="button" class="icon-close" id="reportCloseBtn" aria-label="Tutup">&times;</button>
      </div>
      <p id="reportJobLabel" style="margin:0 0 12px;font-size:14px;color:var(--muted);"></p>
      <form id="reportForm">
        <div class="field" style="margin-bottom:12px;">
          <label for="reportReason">Alasan laporan *</label>
          <select id="reportReason" required>
            ${REASONS.map((r) => `<option value="${escapeHtml(r)}">${escapeHtml(r)}</option>`).join("")}
          </select>
        </div>
        <div class="field" style="margin-bottom:12px;">
          <label for="reportDetails">Keterangan singkat (minimal 10 karakter) *</label>
          <textarea id="reportDetails" rows="4" minlength="10" maxlength="1400" required
            placeholder="Jelaskan masalah yang ditemukan, misalnya tautan error, jadwal sudah tutup, atau indikasi permintaan biaya..."></textarea>
          <small>Jangan sertakan data sensitif seperti PIN, OTP, kata sandi, atau nomor rekening.</small>
        </div>
        <div id="reportStatus"></div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-end;margin-top:14px;">
          <button type="button" class="btn btn-ghost" id="reportCancelBtn">Batal</button>
          <button type="submit" class="btn btn-danger" id="reportSubmitBtn">Kirim Laporan</button>
        </div>
      </form>
    </div>
  `;
  document.body.appendChild(backdrop);

  const close = () => {
    backdrop.classList.remove("open");
    document.body.style.overflow = "";
  };
  backdrop.querySelector("#reportCloseBtn").addEventListener("click", close);
  backdrop.querySelector("#reportCancelBtn").addEventListener("click", close);
  backdrop.addEventListener("click", (e) => { if (e.target === backdrop) close(); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && backdrop.classList.contains("open")) close();
  });

  backdrop.querySelector("#reportForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!activeJob) return;
    const reason = backdrop.querySelector("#reportReason").value.trim();
    const details = backdrop.querySelector("#reportDetails").value.trim();
    const statusEl = backdrop.querySelector("#reportStatus");
    const submitBtn = backdrop.querySelector("#reportSubmitBtn");

    if (details.length < 10) {
      statusEl.innerHTML = `<div class="alert alert-warn">Mohon isi keterangan minimal 10 karakter agar laporan dapat ditinjau.</div>`;
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "Mengirim...";
    statusEl.innerHTML = "";

    const mailtoHref = buildReportMailto(activeJob, reason, details, activePageUrl);

    try {
      if (!activeDb) throw new Error("Firestore belum aktif");
      await addDoc(collection(activeDb, REPORTS_COLLECTION), {
        jobId: String(activeJob.id || "").slice(0, 120),
        jobTitle: plainText(activeJob.title || "").slice(0, 220),
        company: plainText(activeJob.company || "").slice(0, 180),
        reason: reason.slice(0, 100),
        details: details.slice(0, 1500),
        pageUrl: String(activePageUrl || location.href).slice(0, 500),
        status: "open",
        createdAt: new Date().toISOString()
      });
      statusEl.innerHTML = `<div class="alert alert-success">Terima kasih. Laporan Anda telah dicatat untuk ditinjau oleh redaksi LokerJabar.</div>`;
      backdrop.querySelector("#reportDetails").value = "";
      showToast("Laporan berhasil dikirim. Terima kasih.");
      setTimeout(close, 1600);
    } catch (_) {
      statusEl.innerHTML = `<div class="alert alert-warn">
        Pengiriman langsung belum tersedia saat ini. Silakan kirim laporan yang sudah terisi melalui email redaksi:
        <div style="margin-top:8px;"><a class="btn btn-outline btn-sm" href="${escapeHtml(mailtoHref)}">Kirim via Email Redaksi</a></div>
      </div>`;
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Kirim Laporan";
    }
  });

  return backdrop;
}

export function openReportModal(db, job, pageUrl = location.href) {
  activeDb = db;
  activeJob = job;
  activePageUrl = pageUrl;
  const backdrop = ensureModal();
  backdrop.querySelector("#reportJobLabel").textContent =
    `${plainText(job?.title || "Lowongan")} — ${plainText(job?.company || "")}`;
  backdrop.querySelector("#reportStatus").innerHTML = "";
  backdrop.querySelector("#reportDetails").value = "";
  backdrop.classList.add("open");
  document.body.style.overflow = "hidden";
  backdrop.querySelector("#reportReason").focus();
}
