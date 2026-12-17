import fs from "node:fs";
import path from "node:path";
import {
  renderPage, escapeHtml, SITE_ORIGIN, UPDATED_ISO, UPDATED_LABEL,
  LOGO_URL, OG_IMAGE, WA_URL, TG_URL, articleBreadcrumb, pageBreadcrumb
} from "./layout.mjs";
import { articlesPart1 } from "./articles-part1.mjs";
import { articlesPart2 } from "./articles-part2.mjs";
import { articlesPart3 } from "./articles-part3.mjs";

export const ALL_ARTICLES = [...articlesPart1, ...articlesPart2, ...articlesPart3];

const SITE_DIR = path.resolve("site");
const bySlug = new Map(ALL_ARTICLES.map((a) => [a.slug, a]));

function write(rel, content) {
  fs.writeFileSync(path.join(SITE_DIR, rel), content, "utf8");
}

// Generate each of the 15 article HTML files
for (const art of ALL_ARTICLES) {
  const canonicalPath = `/${art.slug}`;
  const relatedItems = (art.related || [])
    .map((s) => bySlug.get(s))
    .filter(Boolean);

  const tocHtml = art.toc?.length
    ? `<nav class="toc-box" aria-label="Daftar isi artikel">
        <strong>Daftar Isi</strong>
        <ol>${art.toc.map(([id, label]) => `<li><a href="#${escapeHtml(id)}">${escapeHtml(label)}</a></li>`).join("")}</ol>
      </nav>`
    : "";

  const articleJsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: art.h1,
      description: art.description,
      image: OG_IMAGE,
      author: {
        "@type": "Organization",
        name: "Redaksi LokerJabar",
        url: `${SITE_ORIGIN}/tentang-kami.html`
      },
      publisher: {
        "@type": "Organization",
        name: "LokerJabar",
        url: `${SITE_ORIGIN}/`,
        logo: { "@type": "ImageObject", url: LOGO_URL }
      },
      datePublished: art.datePublished,
      dateModified: UPDATED_ISO,
      mainEntityOfPage: { "@type": "WebPage", "@id": `${SITE_ORIGIN}${canonicalPath}` },
      inLanguage: "id-ID",
      articleSection: art.category
    },
    articleBreadcrumb(art.h1, canonicalPath)
  ];

  const html = renderPage({
    title: art.title,
    description: art.description,
    canonicalPath,
    ogType: "article",
    includeAdSense: true,
    activeBottom: "/artikel.html",
    jsonLd: articleJsonLd,
    bodyHtml: `  <main id="main-content">
    <div class="container">
      <div class="prose-shell">
        <article class="prose-card">
          <nav class="breadcrumb" aria-label="Breadcrumb">
            <a href="/">Beranda</a> <span>/</span>
            <a href="/artikel.html">Panduan Kerja</a> <span>/</span>
            <span>${escapeHtml(art.category)}</span>
          </nav>
          <span class="badge badge-thirdparty" style="margin-bottom:10px;">${escapeHtml(art.category)}</span>
          <h1>${escapeHtml(art.h1)}</h1>
          <p class="article-byline">
            <span>Oleh <strong>Redaksi LokerJabar</strong></span>
            <span>&middot;</span>
            <span>Diperbarui <time datetime="${UPDATED_ISO}">${UPDATED_LABEL}</time></span>
            <span>&middot;</span>
            <span>Estimasi baca ${escapeHtml(art.readTime)}</span>
          </p>
          ${tocHtml}
          ${art.body.trim()}
          <section style="border-top:1px solid var(--line);margin-top:30px;padding-top:18px;" aria-labelledby="relatedHeading">
            <h2 id="relatedHeading" style="border:0;padding:0;margin:0 0 10px;font-size:18px;">Bacaan Terkait</h2>
            <ul>
              ${relatedItems.map((r) => `<li><a href="/${escapeHtml(r.slug)}">${escapeHtml(r.h1)}</a></li>`).join("\n              ")}
            </ul>
            <p style="font-size:13.5px;color:var(--muted);margin-top:16px;">Menemukan informasi yang perlu diperbarui? Sampaikan masukan Anda melalui <a href="/kontak.html">halaman Kontak</a>. Lihat juga <a href="/pedoman-editorial.html">Pedoman Editorial</a> kami.</p>
          </section>
        </article>

        <aside class="sidebar-stack">
          <div class="sidebar-card">
            <h2>Cari Lowongan Aktif</h2>
            <p style="font-size:13.5px;color:var(--muted);margin:0 0 12px;">Telusuri informasi lowongan kerja terbaru di Sukabumi dan Jawa Barat secara gratis.</p>
            <a class="btn btn-primary btn-block btn-sm" href="/">Buka Daftar Lowongan</a>
          </div>
          <div class="sidebar-card">
            <h2>Panduan Lainnya</h2>
            <ul class="sidebar-list">
              ${relatedItems.map((r) => `<li><a href="/${escapeHtml(r.slug)}">${escapeHtml(r.h1)}<small>${escapeHtml(r.category)} &middot; ${escapeHtml(r.readTime)}</small></a></li>`).join("\n              ")}
            </ul>
            <div style="margin-top:12px;"><a class="btn btn-outline btn-block btn-sm" href="/artikel.html">Semua 15 Panduan &rarr;</a></div>
          </div>
          <div class="sidebar-card">
            <h2>Kanal Informasi</h2>
            <p style="font-size:13.5px;color:var(--muted);margin:0 0 10px;">Dapatkan pembaruan info lowongan tanpa dipungut biaya.</p>
            <div style="display:flex;flex-direction:column;gap:8px;">
              <a class="btn btn-green btn-block btn-sm" href="${WA_URL}" target="_blank" rel="noopener noreferrer">Saluran WhatsApp</a>
              <a class="btn btn-telegram btn-block btn-sm" href="${TG_URL}" target="_blank" rel="noopener noreferrer">Grup Telegram</a>
            </div>
          </div>
        </aside>
      </div>
    </div>
  </main>`
  });

  write(art.slug, html);
}

// Generate artikel.html (index of all 15 guides with category filters)
const categories = ["Semua", ...Array.from(new Set(ALL_ARTICLES.map((a) => a.category)))];
const artikelJsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Panduan & Tips Melamar Kerja di Jawa Barat",
    description: "Kumpulan 15 artikel panduan praktis membuat CV ATS, psikotes pabrik, wawancara HRD, dokumen wajib, dan pencegahan penipuan lowongan kerja.",
    url: `${SITE_ORIGIN}/artikel.html`,
    inLanguage: "id-ID",
    mainEntity: {
      "@type": "ItemList",
      itemListElement: ALL_ARTICLES.map((a, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        url: `${SITE_ORIGIN}/${a.slug}`,
        name: a.h1
      }))
    }
  },
  pageBreadcrumb("Panduan Kerja", "/artikel.html")
];

const artikelHtml = renderPage({
  title: "Panduan & Tips Melamar Kerja | LokerJabar.my.id",
  description: "Kumpulan 15 panduan praktis membuat CV ATS, tips psikotes pabrik, wawancara HRD, Kartu Kuning AK1, dan cara menghindari penipuan lowongan kerja.",
  canonicalPath: "/artikel.html",
  includeAdSense: true,
  jsonLd: artikelJsonLd,
  bodyHtml: `  <main id="main-content">
    <div class="container">
      <nav class="breadcrumb" aria-label="Breadcrumb"><a href="/">Beranda</a> <span>/</span> <span>Panduan Kerja</span></nav>
      <div class="card" style="margin-bottom:22px;">
        <h1 style="font-size:clamp(24px,3.6vw,34px);margin-bottom:8px;">Panduan &amp; Tips Melamar Kerja di Jawa Barat</h1>
        <p style="max-width:72ch;margin:0 0 16px;">Pelajari 15 panduan praktis yang disusun untuk pencari kerja, lulusan baru SMA/SMK, dan pelamar sektor industri di Jawa Barat—mulai dari penyusunan CV, persiapan dokumen, psikotes, wawancara, hingga cara mengecek keaslian perusahaan.</p>
        <div class="chip-row" id="articleCatFilter" role="tablist" aria-label="Filter kategori panduan">
          ${categories.map((c, i) => `<button type="button" class="chip-btn${i === 0 ? " active" : ""}" data-cat="${escapeHtml(c)}" role="tab" aria-selected="${i === 0}">${escapeHtml(c)}</button>`).join("\n          ")}
        </div>
      </div>

      <div class="article-grid" id="articlesGrid">
        ${ALL_ARTICLES.map((a) => `<a class="article-card" href="/${escapeHtml(a.slug)}" data-cat="${escapeHtml(a.category)}">
          <span class="article-card-cat">${escapeHtml(a.category)}</span>
          <h2 style="font-size:17px;line-height:1.35;margin:0;color:var(--navy);">${escapeHtml(a.h1)}</h2>
          <p>${escapeHtml(a.summary)}</p>
          <span class="article-card-meta"><span>${escapeHtml(a.readTime)} baca</span><span>Baca panduan &rarr;</span></span>
        </a>`).join("\n        ")}
      </div>
    </div>
  </main>`,
  extraScripts: `  <script>
    (function () {
      var buttons = document.querySelectorAll("#articleCatFilter .chip-btn");
      var cards = document.querySelectorAll("#articlesGrid .article-card");
      buttons.forEach(function (btn) {
        btn.addEventListener("click", function () {
          var cat = btn.dataset.cat;
          buttons.forEach(function (b) {
            var active = b === btn;
            b.classList.toggle("active", active);
            b.setAttribute("aria-selected", String(active));
          });
          cards.forEach(function (card) {
            card.classList.toggle("hide", cat !== "Semua" && card.dataset.cat !== cat);
          });
        });
      });
    })();
  </script>`
});
write("artikel.html", artikelHtml);

console.log(`Generated ${ALL_ARTICLES.length} articles + artikel.html.`);
