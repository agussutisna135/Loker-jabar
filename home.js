
function showShareFallback(data) {
  // Prefer Android's native ACTION_SEND chooser inside the installed WebView app.
  if (window.LokerJabarNative?.shareText) {
    try {
      window.LokerJabarNative.shareText(data.title || "Lowongan Kerja", data.text || "");
      return;
    } catch (error) { console.warn("Native share tidak tersedia:", error); }
  }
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
  const rawUrl = data.url || location.href;
  // Teks sudah memuat tautan lowongan; hapus dari teks untuk kanal yang menambahkan URL terpisah.
  const textWithoutJobUrl = (data.text || "").split(rawUrl).join("").trim();
  const encoded = encodeURIComponent(text);
  const encodedTextWithoutJobUrl = encodeURIComponent(textWithoutJobUrl);
  const url = encodeURIComponent(rawUrl);
  const title = encodeURIComponent(data.title || "Lowongan Kerja");
  layer.querySelector(".share-fallback-links").innerHTML = `
    <a target="_blank" rel="noopener" href="https://wa.me/?text=${encoded}">WhatsApp</a>
    <a target="_blank" rel="noopener" href="https://t.me/share/url?url=${url}&text=${encodedTextWithoutJobUrl}">Telegram</a>
    <a target="_blank" rel="noopener" href="https://www.facebook.com/sharer/sharer.php?u=${url}">Facebook</a>
    <a target="_blank" rel="noopener" href="https://twitter.com/intent/tweet?url=${url}&text=${title}">X</a>
    <a target="_blank" rel="noopener" href="https://www.linkedin.com/sharing/share-offsite/?url=${url}">LinkedIn</a>
    <a href="mailto:?subject=${title}&body=${encodedTextWithoutJobUrl}%0A%0A${url}">Email</a>
    <a target="_blank" rel="noopener" href="https://www.reddit.com/submit?url=${url}&title=${title}">Reddit</a>
    <a target="_blank" rel="noopener" href="https://pinterest.com/pin/create/button/?url=${url}&description=${title}">Pinterest</a>
    <button type="button" class="share-copy">Salin tautan</button>`;
  layer.querySelector(".share-copy").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(rawUrl); layer.hidden = true; }
    catch (_) { window.prompt("Salin tautan ini:", rawUrl); }
  });
  layer.hidden = false;
}
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
  getFirestore, collection, doc, getDocs, onSnapshot, updateDoc, increment, query, where
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import {
  firebaseConfig, JOBS_COLLECTION, SITE_ORIGIN, WA_CHANNEL_URL, TG_CHANNEL_URL
} from "./firebase-config.js";
import {
  LOCATIONS, CATEGORIES, escapeHtml, plainText, safeUrl, isSpecificSourceUrl,
  classifySource, isExpired, dateLabel, toIsoDate, slugify, staticJobPath, dynamicJobPath,
  companyLogoSrc, companyLogoSvg, attachLogoFallbacks, showToast, getViewCount, makeJobPoster
} from "./job-utils.js?v=20261218a";
import { openReportModal } from "./report-modal.js";

// Redirect legacy ?admin=1 links directly to standalone ad-free admin.html
if (new URLSearchParams(location.search).get("admin") === "1") {
  location.replace("/admin.html");
}

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const jobsCol = collection(db, JOBS_COLLECTION);

const $ = (id) => document.getElementById(id);
const VIEWED_KEY = "lokerjabar_viewed_jobs_v1";
const VIEW_COOLDOWN_MS = 24 * 60 * 60 * 1000;
const STATIC_SLUGS = new Set(Array.isArray(window.__LOKERJABAR_STATIC_IDS__) ? window.__LOKERJABAR_STATIC_IDS__ : []);

const HOME_TITLE = "LokerJabar | Info Lowongan Kerja Jawa Barat Terbaru";
const HOME_DESC = "Temukan informasi lowongan kerja terbaru di Sukabumi dan Jawa Barat lengkap dengan lokasi, kualifikasi, sumber informasi, dan panduan karier gratis.";

const ICON_CHECK = `<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm3.7-9.3a.75.75 0 0 0-1.06-1.06L9.1 11.18 7.36 9.44A.75.75 0 0 0 6.3 10.5l2.27 2.27a.75.75 0 0 0 1.06 0l4.07-4.07Z" clip-rule="evenodd"/></svg>`;
const ICON_BUILDING = `<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M3 2.75A.75.75 0 0 1 3.75 2h8.5a.75.75 0 0 1 .75.75V7h3.25a.75.75 0 0 1 .75.75v9.5a.75.75 0 0 1-.75.75H3.75a.75.75 0 0 1-.75-.75V2.75ZM6 5.25a.75.75 0 0 0 0 1.5h1a.75.75 0 0 0 0-1.5H6Zm3 0a.75.75 0 0 0 0 1.5h1a.75.75 0 0 0 0-1.5H9ZM6 8.5a.75.75 0 0 0 0 1.5h1a.75.75 0 0 0 0-1.5H6Zm3 0a.75.75 0 0 0 0 1.5h1a.75.75 0 0 0 0-1.5H9Zm-3 3.25a.75.75 0 0 0 0 1.5h1a.75.75 0 0 0 0-1.5H6Zm3 0a.75.75 0 0 0 0 1.5h1a.75.75 0 0 0 0-1.5H9ZM13.5 9.5a.75.75 0 0 0 0 1.5h1a.75.75 0 0 0 0-1.5h-1Zm0 3a.75.75 0 0 0 0 1.5h1a.75.75 0 0 0 0-1.5h-1Z" clip-rule="evenodd"/></svg>`;
const ICON_PIN = `<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M10 2a6 6 0 0 0-6 6c0 4.1 5.05 9.25 5.42 9.62a.82.82 0 0 0 1.16 0C10.95 17.25 16 12.1 16 8a6 6 0 0 0-6-6Zm0 8.2a2.2 2.2 0 1 1 0-4.4 2.2 2.2 0 0 1 0 4.4Z" clip-rule="evenodd"/></svg>`;
const ICON_CAL = `<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M6 2a.75.75 0 0 1 .75.75V4h6.5V2.75a.75.75 0 0 1 1.5 0V4h1A2.25 2.25 0 0 1 18 6.25v9.5A2.25 2.25 0 0 1 15.75 18H4.25A2.25 2.25 0 0 1 2 15.75v-9.5A2.25 2.25 0 0 1 4.25 4h1V2.75A.75.75 0 0 1 6 2ZM4 8.5v7.25c0 .14.11.25.25.25h11.5a.25.25 0 0 0 .25-.25V8.5H4Z" clip-rule="evenodd"/></svg>`;
const ICON_EYE = `<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M10 4.5C5.9 4.5 2.58 7.2 1.4 10c1.18 2.8 4.5 5.5 8.6 5.5s7.42-2.7 8.6-5.5c-1.18-2.8-4.5-5.5-8.6-5.5Zm0 8.5a3 3 0 1 1 0-6 3 3 0 0 1 0 6Zm0-4.7a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4Z"/></svg>`;
const ICON_ARROW = `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="4" y1="10" x2="15.5" y2="10"/><polyline points="11 5.5 15.5 10 11 14.5"/></svg>`;

function syncFilterPill(selectEl, defaultVal) {
  if (!selectEl) return;
  const pill = selectEl.closest(".filter-pill");
  if (!pill) return;
  const label = pill.querySelector(".filter-pill-label");
  const opt = selectEl.options[selectEl.selectedIndex];
  if (label && opt) label.textContent = opt.textContent;
  pill.classList.toggle("is-filtered", selectEl.value !== defaultVal);
}

function renderSourceBadges(job, src, expired) {
  if (expired) {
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

function setBottomNavActive(targetHref) {
  document.querySelectorAll(".mobile-bottom-nav a, .desktop-nav a").forEach((a) => {
    const href = (a.getAttribute("href") || "").replace(/\/index\.html$/, "/");
    if (href === targetHref) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
}

let jobs = [];
let loadedFromFirestore = false;
let selectedLocation = "Semua Wilayah";
let selectedCategory = "Semua Kategori";
let selectedSort = "newest";
let searchTerm = "";
let viewTab = "active"; // "active" | "expired"
const JOBS_PER_PAGE = 12;
let currentJobPage = 1;
let pendingJobRef = readRequestedJob();

// Populate filter dropdowns
function initFilters() {
  const loc = $("locationFilter");
  const cat = $("categoryFilter");
  if (loc) {
    loc.innerHTML = LOCATIONS.map((x) => `<option value="${escapeHtml(x)}">${escapeHtml(x)}</option>`).join("");
    loc.value = selectedLocation;
    syncFilterPill(loc, "Semua Wilayah");
    loc.addEventListener("change", () => {
      selectedLocation = loc.value;
      currentJobPage = 1;
      syncFilterPill(loc, "Semua Wilayah");
      renderJobs();
    });
  }
  if (cat) {
    cat.innerHTML = CATEGORIES.map((x) => `<option value="${escapeHtml(x)}">${escapeHtml(x)}</option>`).join("");
    cat.value = selectedCategory;
    syncFilterPill(cat, "Semua Kategori");
    cat.addEventListener("change", () => {
      selectedCategory = cat.value;
      currentJobPage = 1;
      syncFilterPill(cat, "Semua Kategori");
      renderJobs();
    });
  }
  const sort = $("sortFilter");
  if (sort) {
    syncFilterPill(sort, "newest");
    sort.addEventListener("change", () => {
      selectedSort = sort.value;
      currentJobPage = 1;
      syncFilterPill(sort, "newest");
      renderJobs();
    });
  }
  const input = $("searchInput");
  const clearBtn = $("clearSearch");
  const searchForm = $("searchForm");
  if (input) {
    input.addEventListener("input", () => {
      searchTerm = input.value.trim();
      currentJobPage = 1;
      if (clearBtn) clearBtn.classList.toggle("hide", !searchTerm);
      renderJobs();
    });
  }
  if (searchForm) {
    searchForm.addEventListener("submit", (e) => {
      e.preventDefault();
      searchTerm = (input?.value || "").trim();
      currentJobPage = 1;
      renderJobs();
      $("jobsSection")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }
  if (clearBtn && input) {
    clearBtn.classList.add("hide");
    clearBtn.addEventListener("click", () => {
      input.value = "";
      searchTerm = "";
      currentJobPage = 1;
      clearBtn.classList.add("hide");
      renderJobs();
      input.focus();
    });
  }

  $("tabActive")?.addEventListener("click", () => setTab("active"));
  $("tabExpired")?.addEventListener("click", () => setTab("expired"));
}

function setTab(tab) {
  viewTab = tab;
  currentJobPage = 1;
  $("tabActive")?.classList.toggle("active", tab === "active");
  $("tabActive")?.setAttribute("aria-selected", String(tab === "active"));
  $("tabExpired")?.classList.toggle("active", tab === "expired");
  $("tabExpired")?.setAttribute("aria-selected", String(tab === "expired"));
  renderJobs();
}

function bestJobHref(job) {
  if (STATIC_SLUGS.has(String(job.id))) return staticJobPath(job);
  return dynamicJobPath(job);
}

function renderJobPagination(totalItems) {
  const list = $("jobList");
  if (!list) return;
  let nav = $("jobPagination");
  if (!nav) {
    nav = document.createElement("nav");
    nav.id = "jobPagination";
    nav.className = "job-pagination";
    nav.setAttribute("aria-label", "Navigasi halaman lowongan");
    list.insertAdjacentElement("afterend", nav);
  }
  const totalPages = Math.ceil(totalItems / JOBS_PER_PAGE);
  if (totalPages <= 1) {
    nav.innerHTML = "";
    nav.classList.add("hide");
    return;
  }
  nav.classList.remove("hide");
  const start = (currentJobPage - 1) * JOBS_PER_PAGE + 1;
  const end = Math.min(currentJobPage * JOBS_PER_PAGE, totalItems);
  const pages = new Set([1, totalPages, currentJobPage - 1, currentJobPage, currentJobPage + 1]);
  const visible = [...pages].filter((n) => n >= 1 && n <= totalPages).sort((a, b) => a - b);
  let pageButtons = "";
  let previous = 0;
  visible.forEach((page) => {
    if (previous && page - previous > 1) pageButtons += '<span class="pagination-ellipsis" aria-hidden="true">…</span>';
    pageButtons += `<button type="button" class="pagination-page${page === currentJobPage ? " is-current" : ""}" data-page="${page}"${page === currentJobPage ? ' aria-current="page"' : ""} aria-label="Halaman ${page}">${page}</button>`;
    previous = page;
  });
  nav.innerHTML = `<span class="pagination-info">Menampilkan ${start}–${end} dari ${totalItems} lowongan</span><div class="pagination-controls"><button type="button" class="pagination-arrow" data-page="${currentJobPage - 1}"${currentJobPage === 1 ? " disabled" : ""} aria-label="Halaman sebelumnya">‹</button>${pageButtons}<button type="button" class="pagination-arrow" data-page="${currentJobPage + 1}"${currentJobPage === totalPages ? " disabled" : ""} aria-label="Halaman berikutnya">›</button></div>`;
  nav.querySelectorAll("button[data-page]").forEach((button) => {
    button.addEventListener("click", () => {
      const nextPage = Number(button.dataset.page);
      if (!Number.isInteger(nextPage) || nextPage < 1 || nextPage > totalPages || nextPage === currentJobPage) return;
      currentJobPage = nextPage;
      renderJobs();
      $("jobsSection")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
}

function renderJobs() {
  const list = $("jobList");
  if (!list || !loadedFromFirestore) return;

  const published = jobs.filter((j) => j.status === "published");
  const activeAll = published.filter((j) => !isExpired(j));
  const expiredAll = published.filter((j) => isExpired(j));

  if ($("countActiveTab")) $("countActiveTab").textContent = String(activeAll.length);
  if ($("countExpiredTab")) $("countExpiredTab").textContent = String(expiredAll.length);
  const expiredTabWrap = $("tabExpired");
  const showExpired = expiredAll.length > 0 || viewTab === "expired";
  if (expiredTabWrap) expiredTabWrap.classList.toggle("hide", !showExpired);
  $("statusTabs")?.classList.toggle("hide", !showExpired);

  const pool = viewTab === "expired" ? expiredAll : activeAll;
  const q = searchTerm.toLowerCase();

  const filtered = pool.filter((j) => {
    const locOk = selectedLocation === "Semua Wilayah"
      || j.location === selectedLocation
      || (selectedLocation.includes("Sukabumi") && String(j.location || "").includes("Sukabumi"))
      || j.location === "Jawa Barat";
    const catOk = selectedCategory === "Semua Kategori" || j.category === selectedCategory;
    if (!locOk || !catOk) return false;
    if (!q) return true;
    const hay = [
      j.title, j.company, j.location, j.category, j.summary, j.profile,
      ...(j.positions || []), ...(j.qualifications || []), ...(j.description || [])
    ].join(" ").toLowerCase();
    return hay.includes(q);
  });

  filtered.sort((a, b) => {
    if (selectedSort === "oldest") return String(a.createdAt || "").localeCompare(String(b.createdAt || ""));
    return String(b.updatedAt || b.createdAt || "").localeCompare(String(a.updatedAt || a.createdAt || ""));
  });

  if ($("countLabel")) {
    $("countLabel").textContent = viewTab === "expired"
      ? `${filtered.length} arsip kedaluwarsa`
      : `${filtered.length} lowongan aktif`;
  }

  list.setAttribute("aria-busy", "false");

  if (!filtered.length) {
    renderJobPagination(0);
    list.innerHTML = `<div class="empty-state">
      <strong>${viewTab === "expired" ? "Tidak ada arsip lowongan kedaluwarsa." : "Belum ada lowongan aktif yang cocok."}</strong>
      <p style="margin:6px 0 0;font-size:14px;">Coba ubah kata kunci pencarian, wilayah, atau kategori pekerjaan.</p>
    </div>`;
    return;
  }

  const totalPages = Math.ceil(filtered.length / JOBS_PER_PAGE);
  currentJobPage = Math.min(Math.max(1, currentJobPage), totalPages);
  const pageJobs = filtered.slice((currentJobPage - 1) * JOBS_PER_PAGE, currentJobPage * JOBS_PER_PAGE);
  renderJobPagination(filtered.length);

  const frag = document.createDocumentFragment();
  pageJobs.forEach((job, idx) => {
    const expired = isExpired(job);
    const src = classifySource(job);
    const href = bestJobHref(job);
    const logo = companyLogoSrc(job);
    const fallback = companyLogoSvg(job.company);
    const jobType = job.type && job.type !== "Informasi tidak tersedia" ? job.type : "";
    const article = document.createElement("article");
    article.className = "job-card" + (expired ? " is-expired" : "");
    article.innerHTML = `
      <div class="job-card-main">
        <img class="job-logo" src="${escapeHtml(logo)}" data-original="${escapeHtml(logo)}" data-fallback="${escapeHtml(fallback)}" style="visibility:hidden"
          alt="Logo ${escapeHtml(job.company || "Perusahaan")}" width="82" height="82" loading="${idx < 2 ? "eager" : "lazy"}" decoding="async" referrerpolicy="no-referrer">
        <div class="job-card-body">
          <div class="job-card-top">
            ${renderSourceBadges(job, src, expired)}
          </div>
          <h3 class="job-card-title"><a href="${escapeHtml(href)}">${escapeHtml(job.title || "Lowongan Kerja")}</a></h3>
          <div class="job-company-name">${ICON_BUILDING}<span>${escapeHtml(job.company || "Perusahaan")}</span></div>
        </div>
      </div>
      <div class="job-meta">
        <span>${ICON_PIN}${escapeHtml(job.location || "Jawa Barat")}</span>
        <span>${ICON_CAL}Tayang ${escapeHtml(dateLabel(job.createdAt?.slice(0, 10)))}</span>
        ${job.deadline ? `<span>${ICON_CAL}Batas ${escapeHtml(dateLabel(job.deadline))}</span>` : ""}
        <span>${ICON_EYE}${getViewCount(job).toLocaleString("id-ID")} dilihat</span>
      </div>
      <div class="job-card-foot">
        ${jobType ? `<span class="job-type-label">${escapeHtml(jobType)}</span>` : ""}
        <a class="btn-detail" href="${escapeHtml(href)}"><span>Lihat Detail</span>${ICON_ARROW}</a>
      </div>
    `;
    if (!STATIC_SLUGS.has(String(job.id))) {
      article.querySelectorAll("a").forEach((a) => {
        a.addEventListener("click", (e) => {
          e.preventDefault();
          openDetail(job.id, true);
        });
      });
    }
    frag.appendChild(article);
  });
  list.innerHTML = "";
  list.appendChild(frag);
  attachLogoFallbacks(list);
}

// Track 1 view per 24 hours per browser
function getLastViewed(id) {
  try { return Number(JSON.parse(localStorage.getItem(VIEWED_KEY) || "{}")[id] || 0); }
  catch (_) { return 0; }
}
function setLastViewed(id, ts) {
  try {
    const map = JSON.parse(localStorage.getItem(VIEWED_KEY) || "{}");
    map[id] = ts;
    localStorage.setItem(VIEWED_KEY, JSON.stringify(map));
  } catch (_) {}
}
async function trackJobView(job) {
  const id = String(job.id);
  const now = Date.now();
  if (now - getLastViewed(id) < VIEW_COOLDOWN_MS) return;
  setLastViewed(id, now);
  try {
    await updateDoc(doc(db, JOBS_COLLECTION, id), {
      viewCount: increment(1),
      views: increment(1)
    });
  } catch (_) {
    try {
      const map = JSON.parse(localStorage.getItem(VIEWED_KEY) || "{}");
      delete map[id];
      localStorage.setItem(VIEWED_KEY, JSON.stringify(map));
    } catch (_) {}
  }
}

function readRequestedJob() {
  const params = new URLSearchParams(location.search);
  const id = params.get("job");
  if (id) return id.trim();
  const slug = params.get("lowongan");
  if (slug) return slug.trim();
  const match = location.hash.match(/^#\/lowongan\/[^~]+~(.+)$/);
  if (match) {
    try { return decodeURIComponent(match[1]); } catch (_) { return match[1]; }
  }
  return null;
}

function setMeta(selector, value) {
  const el = document.querySelector(selector);
  if (el) el.setAttribute("content", String(value || ""));
}
function setRobots(content) {
  setMeta('meta[name="robots"]', content);
}
function setCanonical(url) {
  const el = document.querySelector('link[rel="canonical"]');
  if (el) el.setAttribute("href", url);
}

function setJobPostingSchema(job, url, expired) {
  document.getElementById("jobPostingJsonLd")?.remove();
  if (expired) return;
  const datePosted = toIsoDate(job.createdAt);
  if (!job.title || !job.company || !job.location || !datePosted) return;
  const parts = [
    job.summary, job.profile,
    ...(job.positions || []), ...(job.description || []), ...(job.qualifications || []),
    job.howToApply
  ].filter(Boolean);
  const description = plainText(parts.join(". ")).slice(0, 5000);
  if (description.length < 30) return;

  const schema = {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: plainText(job.title),
    description,
    datePosted,
    directApply: false,
    hiringOrganization: { "@type": "Organization", name: plainText(job.company) },
    jobLocation: {
      "@type": "Place",
      address: {
        "@type": "PostalAddress",
        addressLocality: plainText(job.location),
        addressRegion: "Jawa Barat",
        addressCountry: "ID"
      }
    },
    url
  };
  const validThrough = toIsoDate(job.deadline);
  if (validThrough) schema.validThrough = `${validThrough}T23:59:59+07:00`;
  const typeMap = {
    "full time": "FULL_TIME",
    "part time": "PART_TIME",
    "kontrak": "CONTRACTOR",
    "internship": "INTERN",
    "freelance": "CONTRACTOR"
  };
  const emp = typeMap[String(job.type || "").trim().toLowerCase()];
  if (emp) schema.employmentType = emp;

  const s = document.createElement("script");
  s.id = "jobPostingJsonLd";
  s.type = "application/ld+json";
  s.textContent = JSON.stringify(schema);
  document.head.appendChild(s);
}

function openDetail(idOrSlug, pushHistory = false) {
  const job = jobs.find((j) =>
    j.status === "published" && (String(j.id) === String(idOrSlug) || slugify(j.title) === String(idOrSlug))
  );
  const detailEl = $("detailSection");
  if (!detailEl) return;

  if (!job) {
    $("heroSection")?.classList.add("hide");
    $("jobsSection")?.classList.add("hide");
    $("homeEditorial")?.classList.add("hide");
    detailEl.classList.remove("hide");
    setRobots("noindex,follow");
    document.title = "Lowongan Tidak Ditemukan | LokerJabar";
    detailEl.innerHTML = `<div class="card" style="max-width:680px;margin:0 auto;text-align:center;">
      <h1>Lowongan tidak tersedia</h1>
      <p>Informasi lowongan yang Anda cari mungkin sudah ditutup, dihapus, atau alamat tautannya keliru.</p>
      <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:16px;">
        <a class="btn btn-primary" href="/" id="notFoundHomeBtn">Lihat Lowongan Aktif</a>
        <a class="btn btn-outline" href="/artikel.html">Baca Panduan Kerja</a>
      </div>
    </div>`;
    $("notFoundHomeBtn")?.addEventListener("click", (e) => { e.preventDefault(); showHome(); });
    return;
  }

  // If a permanent static SEO page exists for this job and user landed via legacy query URL,
  // update canonical cleanly and offer seamless view (redirecting on initial load avoids duplicates)
  const expired = isExpired(job);
  const src = classifySource(job);
  const rawApply = safeUrl(job.applyLink, true);
  const applyHref = rawApply
    ? (rawApply.startsWith("mailto:") || isSpecificSourceUrl(rawApply) ? rawApply : "")
    : (src.isSpecific ? src.url : "");
  const pageUrl = `${SITE_ORIGIN}${bestJobHref(job)}`;

  if (!expired) trackJobView(job);

  $("heroSection")?.classList.add("hide");
  $("jobsSection")?.classList.add("hide");
  $("homeEditorial")?.classList.add("hide");
  detailEl.classList.remove("hide");

  const logo = companyLogoSrc(job);
  const fallback = companyLogoSvg(job.company);
  const positions = (job.positions || []).filter(Boolean);
  const qualifications = (job.qualifications || []).filter(Boolean);
  const descriptions = (job.description || []).filter(Boolean);

  detailEl.innerHTML = `
    <nav class="breadcrumb" aria-label="Breadcrumb">
      <a href="/" id="backToHome">Beranda</a> <span>/</span>
      <a href="/#jobsSection">Lowongan Kerja</a> <span>/</span>
      <span>${escapeHtml(plainText(job.company || "Detail"))}</span>
    </nav>
    ${expired ? `<div class="alert alert-danger" role="alert">
      <strong>Status: Lowongan Kedaluwarsa / Ditutup.</strong> Batas waktu lamaran telah terlewati atau statusnya tidak lagi aktif. Jangan mengirim dokumen lamaran sebelum memastikan langsung ke perusahaan terkait.
    </div>` : ""}
    <div class="detail-layout">
      <article class="detail-card">
        <div class="detail-banner">
          <img class="detail-logo" src="${escapeHtml(logo)}" data-original="${escapeHtml(logo)}" data-fallback="${escapeHtml(fallback)}" style="visibility:hidden"
            alt="Logo ${escapeHtml(job.company || "Perusahaan")}" width="76" height="76" referrerpolicy="no-referrer">
          <div class="detail-banner-info">
            <div style="display:flex;flex-wrap:wrap;gap:6px;">
              ${renderSourceBadges(job, src, expired)}
              ${src.tier === "verified" && !expired && job.category ? `<span class="badge badge-cat">${escapeHtml(job.category)}</span>` : ""}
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
            <div class="fact-item"><span class="fact-label">Dilihat</span><span class="fact-value" id="detailViewCount">${getViewCount(job).toLocaleString("id-ID")} kali</span></div>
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
            <div class="apply-actions">
              ${!expired && applyHref ? `<a class="btn btn-primary" href="${escapeHtml(applyHref)}" target="_blank" rel="noopener noreferrer">Buka Halaman Lamaran / Sumber</a>` : ""}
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
        <div class="sidebar-card">
          <h2>Kanal Pembaruan</h2>
          <p style="font-size:13.5px;color:var(--muted);margin:0 0 12px;">Ikuti pembaruan info lowongan Jawa Barat. Kanal ini bukan pengganti kontak resmi perusahaan.</p>
          <div style="display:flex;flex-direction:column;gap:8px;">
            <a class="btn btn-green btn-block btn-sm" href="${WA_CHANNEL_URL}" target="_blank" rel="noopener noreferrer">Saluran WhatsApp</a>
            <a class="btn btn-telegram btn-block btn-sm" href="${TG_CHANNEL_URL}" target="_blank" rel="noopener noreferrer">Grup Telegram</a>
          </div>
        </div>
        <div class="sidebar-card">
          <h2>Panduan Penting</h2>
          <ul class="sidebar-list">
            <li><a href="/ciri-loker-palsu-penipuan.html">7 Ciri Lowongan Kerja Palsu yang Wajib Diwaspadai</a></li>
            <li><a href="/cara-cek-perusahaan-resmi.html">Cara Memverifikasi Keaslian Perusahaan</a></li>
            <li><a href="/cara-kirim-lamaran-via-email.html">Etika dan Cara Kirim Lamaran via Email</a></li>
            <li><a href="/panduan-cv-ats-pabrik.html">Cara Membuat CV ATS Friendly</a></li>
          </ul>
        </div>
      </aside>
    </div>
  `;

  attachLogoFallbacks(detailEl);

  $("backToHome")?.addEventListener("click", (e) => { e.preventDefault(); showHome(); });
  $("reportJobBtn")?.addEventListener("click", () => openReportModal(db, job, pageUrl));

  const shareCompany = plainText(job.company || "Perusahaan");
  const shareLocation = plainText(job.location || "Jawa Barat");
  const sharePositions = positions.length ? positions : [plainText(job.title || "Lowongan Kerja")];
  const shareIntro = plainText(job.summary || `${shareCompany} saat ini membuka kesempatan kerja untuk posisi ${sharePositions.join(", ")} dengan area penempatan di wilayah ${shareLocation}, Jawa Barat.`);
  const shareYear = new Date().getFullYear();
  const waText = `Lowongan Kerja ${shareCompany} ${shareLocation} Terbaru ${shareYear}

${shareIntro}

Dibutuhkan Untuk Posisi :

${sharePositions.map((position, index) => `${index + 1}. ${plainText(position)}`).join("\\n")}

Info selengkapnya Klik tautan dibawah ini.

${pageUrl}

━━━━━━━━━━━━━━━━━━

Gabung ke Channel WhatsApp :

📌 Channel WhatsApp LokerJabar :
${WA_CHANNEL_URL}

Grup diskusi Telegram :
${TG_CHANNEL_URL}`;
  const waBtn = $("waShareBtn");
  if (waBtn) {
    waBtn.addEventListener("click", async () => {
      const shareData = { title: `Lowongan Kerja ${shareCompany}`, text: waText };
      if (navigator.share) {
        try { await navigator.share(shareData); } catch (error) { if (error?.name !== "AbortError") showShareFallback(shareData); }
      } else { showShareFallback(shareData); }
    });
  }

  $("copyLinkBtn")?.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(pageUrl);
      showToast("Tautan lowongan berhasil disalin.");
    } catch (_) {
      showToast("Salin tautan dari bilah alamat browser Anda.");
    }
  });

  let posterCanvas = null;
  $("makePosterBtn")?.addEventListener("click", () => {
    posterCanvas = makeJobPoster(job);
    $("posterImg").src = posterCanvas.toDataURL("image/png");
    $("posterPreview").classList.remove("hide");
    $("downloadPosterBtn").classList.remove("hide");
  });
  $("downloadPosterBtn")?.addEventListener("click", async () => {
    if (!posterCanvas) return;
    const filename = `poster-${slugify(job.company || job.title || "lokerjabar")}.png`;
    try {
      const dataUrl = posterCanvas.toDataURL("image/png");
      if (window.LokerJabarNative?.savePoster && window.LokerJabarNative.savePoster(dataUrl, filename)) {
        showToast("Poster disimpan ke folder Download/LokerJabar.");
        return;
      }
      const blob = await new Promise(resolve => posterCanvas.toBlob(resolve, "image/png"));
      if (!blob) throw new Error("PNG tidak dapat dibuat");
      const objectUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = objectUrl; a.download = filename; a.style.display = "none";
      document.body.appendChild(a); a.click(); a.remove();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60000);
      showToast("Unduhan poster dimulai. Periksa folder Download.");
    } catch (error) {
      console.error("Gagal mengunduh poster:", error);
      try { window.open(posterCanvas.toDataURL("image/png"), "_blank", "noopener"); }
      catch (_) { showToast("Poster gagal diunduh. Coba buka melalui Chrome."); }
    }
  });

  if (pushHistory) {
    history.pushState({ jobId: job.id }, "", dynamicJobPath(job));
  }
  const title = `${plainText(job.title)} - ${plainText(job.company)} | LokerJabar`;
  const desc = plainText(job.summary || `${job.company} membuka lowongan ${job.title} di ${job.location}. Lihat posisi, kualifikasi, sumber informasi, dan cara melamar di LokerJabar.`).slice(0, 160);
  document.title = title;
  setMeta('meta[name="description"]', desc);
  setMeta('meta[property="og:title"]', title);
  setMeta('meta[property="og:description"]', desc);
  setMeta('meta[property="og:url"]', pageUrl);
  setCanonical(pageUrl);
  setRobots(expired ? "noindex,follow" : "index,follow,max-image-preview:large");
  setJobPostingSchema(job, pageUrl, expired);
  setBottomNavActive("/#jobsSection");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function showHome(pushHistory = true) {
  document.documentElement.classList.remove("direct-job-route");
  if (pushHistory && (location.search || location.hash)) {
    history.pushState({}, "", "/");
  }
  $("heroSection")?.classList.remove("hide");
  $("jobsSection")?.classList.remove("hide");
  $("homeEditorial")?.classList.remove("hide");
  $("detailSection")?.classList.add("hide");
  document.title = HOME_TITLE;
  setMeta('meta[name="description"]', HOME_DESC);
  setMeta('meta[property="og:title"]', HOME_TITLE);
  setMeta('meta[property="og:description"]', HOME_DESC);
  setMeta('meta[property="og:url"]', `${SITE_ORIGIN}/`);
  setCanonical(`${SITE_ORIGIN}/`);
  setRobots("index,follow,max-image-preview:large");
  document.getElementById("jobPostingJsonLd")?.remove();
  renderJobs();
  setBottomNavActive("/");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

window.addEventListener("popstate", () => {
  const ref = readRequestedJob();
  if (ref && loadedFromFirestore) openDetail(ref, false);
  else showHome(false);
});
window.addEventListener("hashchange", () => {
  const ref = readRequestedJob();
  if (ref && loadedFromFirestore) openDetail(ref, false);
});

// Subtle 5x tap on brand opens standalone /admin.html (no visible hint in title attribute)
const brandEl = document.getElementById("brandHome");
if (brandEl) {
  let taps = 0;
  let timer = null;
  brandEl.addEventListener("click", (e) => {
    taps += 1;
    clearTimeout(timer);
    timer = setTimeout(() => { taps = 0; }, 1400);
    if (taps >= 5) {
      e.preventDefault();
      taps = 0;
      location.href = "/admin.html";
    }
  });
}

async function connectFirestore() {
  const q = query(jobsCol, where("status", "==", "published"));
  const statusEl = $("firestoreNotice");
  try {
    const snap = await getDocs(q);
    jobs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    loadedFromFirestore = true;
    if (statusEl) statusEl.classList.add("hide");
    renderJobs();
    if (pendingJobRef) {
      const ref = pendingJobRef;
      pendingJobRef = null;
      // Redirect legacy ?job=... URLs to permanent static SEO page when available
      const match = jobs.find((j) => String(j.id) === String(ref) || slugify(j.title) === String(ref));
      if (match && STATIC_SLUGS.has(String(match.id)) && location.search.includes("job=")) {
        location.replace(staticJobPath(match));
        return;
      }
      openDetail(ref, false);
    }

    onSnapshot(q, (liveSnap) => {
      jobs = liveSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
      loadedFromFirestore = true;
      renderJobs();
    }, (err) => {
      console.warn("Firestore live update error:", err?.code || err?.message);
    });
  } catch (err) {
    console.warn("Firestore read failed:", err?.code || err?.message);
    if (statusEl) {
      statusEl.textContent = "Menampilkan daftar tersimpan. Muat ulang halaman jika pembaruan terbaru belum tampil.";
      statusEl.classList.remove("hide");
    }
  }
}

initFilters();
attachLogoFallbacks(document);
connectFirestore();
