import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
  getFirestore, collection, doc, getDocs, setDoc, deleteDoc, updateDoc, onSnapshot
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import {
  getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {
  firebaseConfig, JOBS_COLLECTION, REPORTS_COLLECTION, ADMIN_EMAILS, FIRESTORE_ADMIN_UID
} from "./firebase-config.js";
import {
  LOCATIONS, CATEGORIES, JOB_TYPES, escapeHtml, safeUrl, isSpecificSourceUrl,
  classifySource, isExpired, dateLabel, showToast, getViewCount
} from "./job-utils.js";

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);
const $ = (id) => document.getElementById(id);

let jobs = [];
let reports = [];
let editingId = null;
let stopJobs = null;
let stopReports = null;

function isAllowedAdmin(user) {
  if (!user) return false;
  if (user.uid === FIRESTORE_ADMIN_UID) return true;
  const email = String(user.email || "").trim().toLowerCase();
  return Boolean(email && ADMIN_EMAILS.some((e) => e.toLowerCase() === email));
}

function initSelects() {
  $("fLocation").innerHTML = LOCATIONS.filter((x) => x !== "Semua Wilayah")
    .map((x) => `<option value="${escapeHtml(x)}">${escapeHtml(x)}</option>`).join("");
  $("fCategory").innerHTML = CATEGORIES.filter((x) => x !== "Semua Kategori")
    .map((x) => `<option value="${escapeHtml(x)}">${escapeHtml(x)}</option>`).join("");
  $("fType").innerHTML = JOB_TYPES
    .map((x) => `<option value="${escapeHtml(x)}">${escapeHtml(x)}</option>`).join("");
}

function setMsg(id, html) {
  const el = $(id);
  if (el) el.innerHTML = html;
}

function stopListeners() {
  if (stopJobs) { stopJobs(); stopJobs = null; }
  if (stopReports) { stopReports(); stopReports = null; }
}

function normalizeCompany(val) {
  return String(val || "").toLowerCase()
    .replace(/\b(pt|cv|ud|tbk|persero|yayasan|koperasi)\b/g, " ")
    .replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

function findSavedLogo(company, excludeId) {
  const key = normalizeCompany(company);
  if (!key) return "";
  const hit = jobs.find((j) =>
    String(j.id) !== String(excludeId || "") && normalizeCompany(j.company) === key && j.logo
  );
  return hit ? hit.logo : "";
}

async function compressLogo(file) {
  const dataUrl = await new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(r.result);
    r.onerror = rej;
    r.readAsDataURL(file);
  });
  const img = await new Promise((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = rej;
    i.src = dataUrl;
  });
  const size = 200;
  const c = document.createElement("canvas");
  c.width = size; c.height = size;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, size, size);
  const scale = Math.min(size / img.width, size / img.height);
  const w = img.width * scale, h = img.height * scale;
  ctx.drawImage(img, (size - w) / 2, (size - h) / 2, w, h);
  return c.toDataURL("image/jpeg", 0.78);
}

function clearLogoPreview() {
  $("logoUploadPreview").classList.add("hide");
  $("logoPreviewImage").removeAttribute("src");
  $("fLogoUpload").value = "";
}

function resetForm() {
  editingId = null;
  $("jobForm").reset();
  $("jobId").value = "";
  $("formHeading").textContent = "Tambah Lowongan Baru";
  clearLogoPreview();
}

function readLines(id) {
  return $(id).value.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
}

function renderJobsList() {
  const wrap = $("adminJobs");
  const filter = $("adminStatusFilter").value;
  const sorted = [...jobs].sort((a, b) =>
    String(b.updatedAt || b.createdAt || "").localeCompare(String(a.updatedAt || a.createdAt || ""))
  );
  const list = filter === "all" ? sorted
    : filter === "expired" ? sorted.filter((j) => isExpired(j))
    : sorted.filter((j) => j.status === filter);

  $("jobStats").textContent = `Total: ${jobs.length} | Published: ${jobs.filter((j) => j.status === "published" && !isExpired(j)).length} | Kedaluwarsa/Closed: ${jobs.filter((j) => isExpired(j) || j.status === "closed").length} | Draft: ${jobs.filter((j) => j.status === "draft").length}`;

  if (!list.length) {
    wrap.innerHTML = `<div class="empty-state">Tidak ada data lowongan pada filter ini.</div>`;
    return;
  }

  wrap.innerHTML = list.map((j) => {
    const src = classifySource(j);
    const exp = isExpired(j);
    return `<div class="admin-item">
      <div class="admin-item-head">
        <div>
          <strong>${escapeHtml(j.title)}</strong>
          <div style="font-size:13px;color:var(--muted);">
            ${escapeHtml(j.company)} &middot; ${escapeHtml(j.location)} &middot; Batas: ${escapeHtml(j.deadline ? dateLabel(j.deadline) : "—")} &middot; ${getViewCount(j)} dilihat
          </div>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:flex-start;">
          <span class="badge ${exp ? "badge-expired" : j.status === "published" ? "badge-verified" : "badge-cat"}">${exp && j.status === "published" ? "expired" : escapeHtml(j.status)}</span>
          <span class="badge ${src.badgeClass}">${escapeHtml(src.badgeText)}</span>
        </div>
      </div>
      <div class="admin-actions">
        <button type="button" class="btn btn-outline btn-sm" data-edit="${escapeHtml(j.id)}">Edit</button>
        <button type="button" class="btn btn-ghost btn-sm" data-copy="${escapeHtml(j.id)}">Duplikat Draft</button>
        <button type="button" class="btn btn-ghost btn-sm" data-toggle="${escapeHtml(j.id)}">${j.status === "published" ? "Tutup" : "Publish"}</button>
        <button type="button" class="btn btn-danger btn-sm" data-del="${escapeHtml(j.id)}">Hapus</button>
      </div>
    </div>`;
  }).join("");

  wrap.querySelectorAll("[data-edit]").forEach((b) => b.addEventListener("click", () => editJob(b.dataset.edit)));
  wrap.querySelectorAll("[data-copy]").forEach((b) => b.addEventListener("click", () => duplicateJob(b.dataset.copy)));
  wrap.querySelectorAll("[data-toggle]").forEach((b) => b.addEventListener("click", () => toggleStatus(b.dataset.toggle)));
  wrap.querySelectorAll("[data-del]").forEach((b) => b.addEventListener("click", () => deleteJob(b.dataset.del)));
}

function renderReportsList() {
  const wrap = $("adminReports");
  const openCount = reports.filter((r) => r.status === "open").length;
  $("reportBadgeCount").textContent = String(openCount);

  if (!reports.length) {
    wrap.innerHTML = `<div class="empty-state">Belum ada laporan dari pengunjung.</div>`;
    return;
  }

  const sorted = [...reports].sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")));
  wrap.innerHTML = sorted.map((r) => `
    <div class="admin-item">
      <div class="admin-item-head">
        <div>
          <strong>${escapeHtml(r.reason || "Laporan")}</strong>
          <div style="font-size:13px;color:var(--muted);">
            ${escapeHtml(r.jobTitle || "-")} &middot; ${escapeHtml(r.company || "-")} &middot; ${escapeHtml(dateLabel(r.createdAt?.slice(0, 10)))}
          </div>
        </div>
        <span class="badge ${r.status === "open" ? "badge-unverified" : "badge-verified"}">${escapeHtml(r.status || "open")}</span>
      </div>
      <p style="margin:8px 0;font-size:14px;">${escapeHtml(r.details || "")}</p>
      <div class="admin-actions">
        ${r.jobId ? `<button type="button" class="btn btn-outline btn-sm" data-open-job="${escapeHtml(r.jobId)}">Edit Lowongan</button>` : ""}
        ${r.status === "open" ? `<button type="button" class="btn btn-green btn-sm" data-resolve="${escapeHtml(r.id)}">Tandai Selesai</button>` : ""}
        <button type="button" class="btn btn-danger btn-sm" data-del-rep="${escapeHtml(r.id)}">Hapus</button>
      </div>
    </div>
  `).join("");

  wrap.querySelectorAll("[data-open-job]").forEach((b) => b.addEventListener("click", () => {
    switchAdminTab("jobs");
    editJob(b.dataset.openJob);
  }));
  wrap.querySelectorAll("[data-resolve]").forEach((b) => b.addEventListener("click", async () => {
    try {
      await updateDoc(doc(db, REPORTS_COLLECTION, b.dataset.resolve), { status: "resolved" });
      showToast("Laporan ditandai selesai.");
    } catch (err) {
      showToast("Gagal memperbarui laporan: " + (err.code || err.message));
    }
  }));
  wrap.querySelectorAll("[data-del-rep]").forEach((b) => b.addEventListener("click", async () => {
    try {
      await deleteDoc(doc(db, REPORTS_COLLECTION, b.dataset.delRep));
      showToast("Laporan dihapus.");
    } catch (err) {
      showToast("Gagal menghapus laporan: " + (err.code || err.message));
    }
  }));
}

function editJob(id) {
  const j = jobs.find((x) => x.id === id);
  if (!j) { showToast("Lowongan tidak ditemukan."); return; }
  editingId = id;
  $("formHeading").textContent = "Edit Lowongan";
  $("jobId").value = id;
  $("fTitle").value = j.title || "";
  $("fCompany").value = j.company || "";
  $("fLocation").value = j.location || "Sukabumi";
  $("fCategory").value = j.category || "Lainnya";
  $("fType").value = j.type || "Full Time";
  $("fLogo").value = j.logo && /^https?:\/\//i.test(j.logo) ? j.logo : "";
  clearLogoPreview();
  if (j.logo && j.logo.startsWith("data:image/")) {
    $("logoPreviewImage").src = j.logo;
    $("logoUploadPreview").classList.remove("hide");
  }
  $("fSalary").value = j.salary || "";
  $("fDeadline").value = j.deadline || "";
  $("fStreetAddress").value = j.streetAddress || j.addressStreet || "";
  $("fPostalCode").value = j.postalCode || "";
  $("fSummary").value = j.summary || "";
  $("fProfile").value = j.profile || "";
  $("fPositions").value = (j.positions || []).join("\n");
  $("fQualifications").value = (j.qualifications || []).join("\n");
  $("fDescription").value = (j.description || []).join("\n");
  $("fHowToApply").value = j.howToApply || "";
  $("fSource").value = j.source || "";
  $("fApplyLink").value = j.applyLink && j.applyLink !== j.source ? j.applyLink : "";
  $("fStatus").value = j.status || "draft";
  $("fVerified").value = j.verified || "unverified";
  $("formHeading").scrollIntoView({ behavior: "smooth" });
}

async function saveSingleJob(record) {
  await setDoc(doc(db, JOBS_COLLECTION, String(record.id)), record, { merge: false });
}

async function duplicateJob(id) {
  const j = jobs.find((x) => x.id === id);
  if (!j) return;
  const copy = {
    ...j,
    id: "job-" + Date.now().toString(36),
    title: `${j.title} (Salinan)`,
    status: "draft",
    verified: "unverified",
    viewCount: 0,
    views: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  try {
    await saveSingleJob(copy);
    showToast("Salinan draft berhasil dibuat.");
  } catch (err) {
    showToast("Gagal menduplikat: " + (err.code || err.message));
  }
}

async function toggleStatus(id) {
  const j = jobs.find((x) => x.id === id);
  if (!j) return;
  const next = j.status === "published" ? "closed" : "published";
  try {
    await updateDoc(doc(db, JOBS_COLLECTION, id), {
      status: next,
      updatedAt: new Date().toISOString()
    });
    showToast(`Status diubah menjadi ${next}.`);
  } catch (err) {
    showToast("Gagal mengubah status: " + (err.code || err.message));
  }
}

let pendingDeleteId = null;
async function deleteJob(id) {
  if (pendingDeleteId !== id) {
    pendingDeleteId = id;
    showToast("Klik Hapus sekali lagi untuk mengonfirmasi penghapusan.");
    setTimeout(() => { if (pendingDeleteId === id) pendingDeleteId = null; }, 4000);
    return;
  }
  pendingDeleteId = null;
  try {
    await deleteDoc(doc(db, JOBS_COLLECTION, id));
    showToast("Lowongan berhasil dihapus.");
  } catch (err) {
    showToast("Gagal menghapus: " + (err.code || err.message));
  }
}

function switchAdminTab(tab) {
  const isJobs = tab === "jobs";
  $("adminJobsPane").classList.toggle("hide", !isJobs);
  $("adminReportsPane").classList.toggle("hide", isJobs);
  $("tabAdminJobs").classList.toggle("active", isJobs);
  $("tabAdminReports").classList.toggle("active", !isJobs);
}

function startListeners(user) {
  stopListeners();
  const uidWarning = $("uidWarning");
  if (uidWarning) uidWarning.classList.toggle("hide", user.uid === FIRESTORE_ADMIN_UID);

  setMsg("backupStatus", "Menghubungkan ke Firestore...");
  stopJobs = onSnapshot(collection(db, JOBS_COLLECTION), (snap) => {
    jobs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    renderJobsList();
    setMsg("backupStatus", `Terhubung ke Firebase Firestore (${jobs.length} lowongan).`);
  }, (err) => {
    setMsg("backupStatus", `<div class="alert alert-danger">Gagal membaca koleksi jobs: ${escapeHtml(err.code || err.message)}. Pastikan Firestore Rules cocok dengan UID akun ini (${escapeHtml(user.uid)}).</div>`);
  });

  stopReports = onSnapshot(collection(db, REPORTS_COLLECTION), (snap) => {
    reports = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    renderReportsList();
  }, (err) => {
    $("adminReports").innerHTML = `<div class="alert alert-warn">Koleksi laporan belum dapat dibaca (${escapeHtml(err.code || err.message)}). Deploy file <code>firestore.rules</code> terbaru agar fitur laporan aktif.</div>`;
  });
}

$("loginForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const email = $("adminEmail").value.trim().toLowerCase();
  const pass = $("adminPass").value;
  setMsg("loginStatus", "Memeriksa akun Firebase...");
  try {
    const cred = await signInWithEmailAndPassword(auth, email, pass);
    if (!isAllowedAdmin(cred.user)) {
      await signOut(auth);
      setMsg("loginStatus", `<div class="alert alert-danger">Akun ini tidak terdaftar sebagai admin LokerJabar.</div>`);
      return;
    }
    $("adminPass").value = "";
    setMsg("loginStatus", "");
  } catch (err) {
    setMsg("loginStatus", `<div class="alert alert-danger">Login gagal: ${escapeHtml(err.code || err.message)}</div>`);
  }
});

$("logoutBtn").addEventListener("click", async () => {
  stopListeners();
  await signOut(auth);
  resetForm();
  showToast("Berhasil keluar.");
});

$("fLogoUpload").addEventListener("change", () => {
  const file = $("fLogoUpload").files?.[0];
  if (!file) { clearLogoPreview(); return; }
  if (!/^image\/(png|jpeg|webp)$/.test(file.type) || file.size > 3 * 1024 * 1024) {
    showToast("Pilih gambar PNG, JPG, atau WebP maksimal 3 MB.");
    clearLogoPreview();
    return;
  }
  const r = new FileReader();
  r.onload = () => {
    $("logoPreviewImage").src = r.result;
    $("logoUploadPreview").classList.remove("hide");
  };
  r.readAsDataURL(file);
});
$("clearLogoUpload").addEventListener("click", clearLogoPreview);
$("cancelEdit").addEventListener("click", resetForm);
$("adminStatusFilter").addEventListener("change", renderJobsList);
$("tabAdminJobs").addEventListener("click", () => switchAdminTab("jobs"));
$("tabAdminReports").addEventListener("click", () => switchAdminTab("reports"));

$("jobForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  setMsg("adminMsg", "");
  const title = $("fTitle").value.trim();
  const company = $("fCompany").value.trim();
  const positions = readLines("fPositions");
  const source = safeUrl($("fSource").value.trim(), false);
  const applyRaw = $("fApplyLink").value.trim();
  const applyLink = applyRaw ? safeUrl(applyRaw, true) : "";

  if (!title || !company || !positions.length) {
    setMsg("adminMsg", `<div class="alert alert-warn">Judul, nama perusahaan, dan minimal satu posisi wajib diisi.</div>`);
    return;
  }
  if (!source) {
    setMsg("adminMsg", `<div class="alert alert-warn">URL sumber informasi harus berupa alamat http/https yang valid.</div>`);
    return;
  }
  if (!isSpecificSourceUrl(source)) {
    setMsg("adminMsg", `<div class="alert alert-warn">Gunakan tautan langsung ke halaman pengumuman lowongan spesifik, bukan halaman utama situs.</div>`);
    return;
  }
  if (applyRaw && !applyLink) {
    setMsg("adminMsg", `<div class="alert alert-warn">URL lamaran langsung harus berupa http/https atau mailto: yang valid.</div>`);
    return;
  }

  const id = editingId || ("job-" + Date.now().toString(36));
  const old = jobs.find((j) => j.id === id);

  let uploadedLogo = "";
  const file = $("fLogoUpload").files?.[0];
  if (file) {
    try { uploadedLogo = await compressLogo(file); }
    catch (_) {
      setMsg("adminMsg", `<div class="alert alert-danger">Logo gagal diproses. Coba file lain.</div>`);
      return;
    }
  }
  const logoUrl = safeUrl($("fLogo").value.trim(), false);
  const selectedLogo = uploadedLogo || logoUrl || old?.logo || findSavedLogo(company, id) || "";
  if (selectedLogo.startsWith("data:image/") && selectedLogo.length > 180000) {
    setMsg("adminMsg", `<div class="alert alert-warn">Ukuran logo terlalu besar setelah dikompres.</div>`);
    return;
  }

  const currentViews = Math.max(0, Math.floor(getViewCount(old)));
  const record = {
    id,
    title,
    company,
    location: $("fLocation").value,
    category: $("fCategory").value,
    type: $("fType").value,
    logo: selectedLogo,
    salary: $("fSalary").value.trim(),
    deadline: $("fDeadline").value,
    streetAddress: $("fStreetAddress").value.trim(),
    postalCode: $("fPostalCode").value.trim(),
    summary: $("fSummary").value.trim(),
    profile: $("fProfile").value.trim(),
    positions,
    qualifications: readLines("fQualifications"),
    description: readLines("fDescription"),
    howToApply: $("fHowToApply").value.trim(),
    applyLink: applyLink || source,
    source,
    status: $("fStatus").value,
    verified: $("fVerified").value,
    viewCount: currentViews,
    views: currentViews,
    createdAt: old?.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  try {
    await saveSingleJob(record);
    resetForm();
    setMsg("adminMsg", `<div class="alert alert-success">Lowongan berhasil disimpan ke Firebase Firestore.</div>`);
    showToast("Lowongan tersimpan.");
  } catch (err) {
    setMsg("adminMsg", `<div class="alert alert-danger">Gagal menyimpan: ${escapeHtml(err.code || err.message)}</div>`);
  }
});

$("exportBtn").addEventListener("click", async () => {
  const snap = await getDocs(collection(db, JOBS_COLLECTION));
  const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  const blob = new Blob([JSON.stringify({
    backupVersion: 2,
    site: "LokerJabar.my.id",
    exportedAt: new Date().toISOString(),
    jobs: data
  }, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `backup-lokerjabar-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

$("importBtn").addEventListener("click", () => $("backupFile").click());
$("backupFile").addEventListener("change", async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    const parsed = JSON.parse(await file.text());
    const imported = Array.isArray(parsed) ? parsed : parsed.jobs;
    if (!Array.isArray(imported)) throw new Error("Format JSON tidak valid");
    let ok = 0;
    for (const item of imported) {
      if (!item || !item.id || !item.title || !item.company) continue;
      const vc = Math.max(0, Math.floor(Number(item.viewCount || item.views || 0)));
      await saveSingleJob({
        ...item,
        location: item.location || "Jawa Barat",
        status: ["draft", "published", "closed"].includes(item.status) ? item.status : "draft",
        source: String(item.source || ""),
        viewCount: vc,
        views: vc
      });
      ok += 1;
    }
    showToast(`Backup selesai dipulihkan (${ok} lowongan).`);
  } catch (err) {
    showToast("Gagal memulihkan backup: " + err.message);
  } finally {
    e.target.value = "";
  }
});

initSelects();

onAuthStateChanged(auth, (user) => {
  if (user && isAllowedAdmin(user)) {
    $("loginView").classList.add("hide");
    $("dashboardView").classList.remove("hide");
    $("adminUserEmail").textContent = user.email || user.uid;
    startListeners(user);
  } else {
    stopListeners();
    $("dashboardView").classList.add("hide");
    $("loginView").classList.remove("hide");
  }
});
