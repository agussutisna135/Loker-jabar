export const SITE_ORIGIN = "https://lokerjabar.my.id";
export const SITE_NAME = "LokerJabar";
export const ADSENSE_CLIENT = "ca-pub-5085166699645045";
export const CONTACT_EMAIL = "lokerjabar1@gmail.com";
export const WA_URL = "https://whatsapp.com/channel/0029VbEhLf8GU3BIgApP8D3d";
export const TG_URL = "https://t.me/lokersukabumijabar";
export const UPDATED_ISO = "2026-12-17";
export const UPDATED_LABEL = "17 Desember 2026";
export const ASSET_VER = "20261217c";
export const OG_IMAGE = `${SITE_ORIGIN}/assets/images/og-cover.jpg`;
export const LOGO_URL = `${SITE_ORIGIN}/favicon-512.png`;

export const WA_ICON = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2a9.9 9.9 0 0 0-8.49 15.02L2 22l5.12-1.5A9.92 9.92 0 1 0 12.04 2Zm0 18.14a8.2 8.2 0 0 1-4.18-1.14l-.3-.18-3.04.89.9-2.96-.2-.31a8.22 8.22 0 1 1 6.82 3.7Zm4.51-6.15c-.25-.12-1.46-.72-1.69-.8-.22-.08-.39-.12-.55.12-.16.25-.64.8-.78.97-.14.16-.29.18-.54.06a6.72 6.72 0 0 1-1.98-1.22 7.4 7.4 0 0 1-1.37-1.7c-.14-.25-.01-.38.11-.5.11-.11.25-.29.37-.43.12-.14.16-.25.25-.41.08-.16.04-.31-.02-.43-.06-.12-.55-1.34-.76-1.83-.2-.48-.4-.41-.55-.42h-.47c-.16 0-.43.06-.66.31-.22.25-.86.84-.86 2.05s.88 2.38 1 2.55c.12.16 1.73 2.65 4.2 3.71.59.25 1.05.4 1.4.52.59.19 1.12.16 1.54.1.47-.07 1.46-.6 1.66-1.17.2-.57.2-1.07.14-1.17-.06-.1-.22-.16-.47-.29Z"/></svg>`;
export const TG_ICON = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.42 4.13a1.2 1.2 0 0 0-1.24-.17L2.88 10.95a1.15 1.15 0 0 0 .06 2.15l4.2 1.43 1.6 4.92a1 1 0 0 0 1.65.41l2.44-2.32 4.55 3.36a1.22 1.22 0 0 0 1.92-.72l2.63-14.6a1.2 1.2 0 0 0-.51-1.45Zm-3.68 3.63-7.72 6.95-.42 3.07-1.12-3.45 9.26-6.57Z"/></svg>`;

export function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}

export function renderFonts() {
  return `  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap">`;
}

export function renderFavicons() {
  return `  <link rel="icon" href="/favicon.ico" sizes="any">
  <link rel="icon" type="image/png" sizes="48x48" href="/favicon-48.png">
  <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png">
  <link rel="icon" type="image/png" sizes="192x192" href="/favicon-192.png">
  <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">
  <link rel="manifest" href="/site.webmanifest">
  <meta name="theme-color" content="#0a2558">`;
}

export function renderHeader({ isHome = false } = {}) {
  const brandId = isHome ? ' id="brandHome"' : "";
  return `  <a class="skip-link" href="#main-content">Lewati ke konten utama</a>
  <header class="site-header">
    <div class="container header-inner">
      <a class="brand"${brandId} href="/">
        <picture>
          <source srcset="/assets/images/logo.webp" type="image/webp">
          <img class="brand-logo" src="/assets/images/logo.png" alt="Logo LokerJabar" width="48" height="48" decoding="async">
        </picture>
        <span class="brand-text">
          <span class="brand-name">LokerJabar</span>
          <span class="brand-tag">Info Lowongan Kerja Jawa Barat</span>
        </span>
      </a>
      <nav class="desktop-nav" aria-label="Navigasi utama">
        <a href="/">Beranda</a>
        <a href="/lowongan/">Lowongan</a>
        <a href="/artikel.html">Panduan Kerja</a>
        <a href="/tentang-kami.html">Tentang Kami</a>
        <a href="/kontak.html">Kontak</a>
      </nav>
      <div class="header-actions">
        <a class="btn-channel-wa" href="${WA_URL}" target="_blank" rel="noopener noreferrer">${WA_ICON}<span>Saluran WA</span></a>
        <a class="btn-channel-tg" href="${TG_URL}" target="_blank" rel="noopener noreferrer">${TG_ICON}<span>Grup Telegram</span></a>
        <button type="button" class="menu-toggle" id="menuToggle" aria-label="Buka menu navigasi" aria-expanded="false" aria-controls="mobileDrawer">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true">
            <line x1="3" y1="6.5" x2="21" y2="6.5"></line>
            <line x1="3" y1="12" x2="21" y2="12"></line>
            <line x1="3" y1="17.5" x2="21" y2="17.5"></line>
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
      <nav class="drawer-nav" aria-label="Navigasi mobile">
        <a href="/">Beranda</a>
        <a href="/lowongan/">Daftar Lowongan</a>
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
        <a class="wa" href="${WA_URL}" target="_blank" rel="noopener noreferrer">${WA_ICON}<span>Saluran WhatsApp</span></a>
        <a class="tg" href="${TG_URL}" target="_blank" rel="noopener noreferrer">${TG_ICON}<span>Grup Telegram</span></a>
      </div>
    </div>
  </div>`;
}

export function renderBottomNav(activePath = "") {
  const cur = (href) => (activePath === href ? ' aria-current="page"' : "");
  return `  <div class="mobile-bottom-dock">
    <div class="mobile-channel-dock" aria-label="Kanal pembaruan lowongan">
      <div class="mobile-channel-inner">
        <a class="channel-pill wa" href="${WA_URL}" target="_blank" rel="noopener noreferrer">${WA_ICON}<span>Saluran WhatsApp</span></a>
        <a class="channel-pill tg" href="${TG_URL}" target="_blank" rel="noopener noreferrer">${TG_ICON}<span>Grup Telegram</span></a>
      </div>
    </div>
    <nav class="mobile-bottom-nav" aria-label="Navigasi bawah">
      <a href="/"${cur("/")}>
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M11.3 3.26a1.1 1.1 0 0 1 1.4 0l7.6 6.34a1 1 0 0 1 .36.77V19a2 2 0 0 1-2 2h-4.2a1 1 0 0 1-1-1v-4.6a.9.9 0 0 0-.9-.9h-1.12a.9.9 0 0 0-.9.9V20a1 1 0 0 1-1 1H5.34a2 2 0 0 1-2-2v-8.63a1 1 0 0 1 .36-.77l7.6-6.34Z"/></svg>
        <span>Beranda</span>
      </a>
      <a href="/lowongan/"${cur("/lowongan/")}>
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M9.5 4A2.5 2.5 0 0 0 7 6.5V8H4.8A2.3 2.3 0 0 0 2.5 10.3v7.9a2.3 2.3 0 0 0 2.3 2.3h14.4a2.3 2.3 0 0 0 2.3-2.3v-7.9A2.3 2.3 0 0 0 19.2 8H17V6.5A2.5 2.5 0 0 0 14.5 4h-5Zm0 2h5a.5.5 0 0 1 .5.5V8H9V6.5a.5.5 0 0 1 .5-.5Zm1.75 6.5h1.5a.75.75 0 0 1 0 1.5h-1.5a.75.75 0 0 1 0-1.5Z"/></svg>
        <span>Lowongan</span>
      </a>
      <a href="/artikel.html"${cur("/artikel.html")}>
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4.2 4.5A2.2 2.2 0 0 0 2 6.7v10.6a2.2 2.2 0 0 0 2.2 2.2h4.9c1.03 0 1.98.35 2.55.9.2.19.5.19.7 0 .57-.55 1.52-.9 2.55-.9h4.9a2.2 2.2 0 0 0 2.2-2.2V6.7a2.2 2.2 0 0 0-2.2-2.2h-4.7c-1.26 0-2.37.55-3.1 1.43a4.06 4.06 0 0 0-3.1-1.43H4.2Zm6.9 3.9v9.15a5.5 5.5 0 0 0-2-.35H4.2V6.7h4.7c1.1 0 2.02.74 2.2 1.7Zm1.8 9.15V8.4c.18-.96 1.1-1.7 2.2-1.7h4.7v10.5h-4.9c-.7 0-1.39.12-2 .35Z"/></svg>
        <span>Panduan</span>
      </a>
      <a href="/tentang-kami.html"${cur("/tentang-kami.html")}>
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.5a9.5 9.5 0 1 0 0 19 9.5 9.5 0 0 0 0-19Zm0 4.6a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5Zm1.4 9.9h-2.8a.9.9 0 0 1 0-1.8h.5v-2.7h-.4a.9.9 0 0 1 0-1.8h1.3a.9.9 0 0 1 .9.9v3.6h.5a.9.9 0 0 1 0 1.8Z"/></svg>
        <span>Tentang</span>
      </a>
      <a href="/kontak.html"${cur("/kontak.html")}>
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4.5 5.5A2.5 2.5 0 0 0 2 8v8a2.5 2.5 0 0 0 2.5 2.5h15A2.5 2.5 0 0 0 22 16V8a2.5 2.5 0 0 0-2.5-2.5h-15Zm.2 2.2a.8.8 0 0 1 1.07-.12L12 12.16l6.23-4.58a.8.8 0 1 1 .95 1.29l-6.7 4.92a.8.8 0 0 1-.96 0l-6.7-4.92a.8.8 0 0 1-.12-1.17Z"/></svg>
        <span>Kontak</span>
      </a>
    </nav>
  </div>`;
}

export function renderFooter({ activeBottom = "" } = {}) {
  return `  <footer class="site-footer">
    <div class="container">
      <div class="footer-grid">
        <div>
          <p class="footer-brand">LokerJabar.my.id</p>
          <p class="footer-desc">Portal informasi lowongan kerja independen dan panduan karier gratis untuk wilayah Sukabumi dan Jawa Barat. LokerJabar bukan perusahaan perekrut dan tidak memungut biaya apa pun dari pencari kerja.</p>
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
${renderBottomNav(activeBottom)}
  <script src="/assets/js/nav.js?v=${ASSET_VER}" defer></script>`;
}

export function renderPage({
  title,
  description,
  canonicalPath,
  robots = "index,follow,max-image-preview:large",
  ogType = "website",
  ogImage = OG_IMAGE,
  includeAdSense = false,
  jsonLd = [],
  extraHead = "",
  bodyHtml = "",
  extraScripts = "",
  isHome = false,
  activeBottom = ""
}) {
  const canonicalUrl = canonicalPath ? `${SITE_ORIGIN}${canonicalPath}` : "";
  const adsTag = includeAdSense
    ? `  <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}" crossorigin="anonymous"></script>\n`
    : "";
  const ldTags = jsonLd
    .map((obj) => `  <script type="application/ld+json">${JSON.stringify(obj).replace(/</g, "\\u003c")}</script>`)
    .join("\n");

  const resolvedActive = activeBottom || (isHome ? "/" : canonicalPath || "");

  return `<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <meta name="author" content="Redaksi LokerJabar">
  <meta name="robots" content="${escapeHtml(robots)}">
${canonicalUrl ? `  <link rel="canonical" href="${escapeHtml(canonicalUrl)}">\n` : ""}  <meta property="og:type" content="${escapeHtml(ogType)}">
  <meta property="og:site_name" content="LokerJabar.my.id">
  <meta property="og:locale" content="id_ID">
  <meta property="og:title" content="${escapeHtml(title)}">
  <meta property="og:description" content="${escapeHtml(description)}">
${canonicalUrl ? `  <meta property="og:url" content="${escapeHtml(canonicalUrl)}">\n` : ""}  <meta property="og:image" content="${escapeHtml(ogImage)}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="629">
  <meta property="og:image:alt" content="LokerJabar - Info Lowongan Kerja Jawa Barat">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(title)}">
  <meta name="twitter:description" content="${escapeHtml(description)}">
  <meta name="twitter:image" content="${escapeHtml(ogImage)}">
${renderFavicons()}
${renderFonts()}
  <link rel="stylesheet" href="/assets/css/site.css?v=${ASSET_VER}">
${adsTag}${ldTags ? ldTags + "\n" : ""}${extraHead ? extraHead + "\n" : ""}</head>
<body class="has-bottom-nav">
${renderHeader({ isHome })}
${bodyHtml}
${renderFooter({ activeBottom: resolvedActive })}
${extraScripts ? extraScripts + "\n" : ""}</body>
</html>
`;
}

export function articleBreadcrumb(title, path) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Beranda", item: `${SITE_ORIGIN}/` },
      { "@type": "ListItem", position: 2, name: "Panduan Kerja", item: `${SITE_ORIGIN}/artikel.html` },
      { "@type": "ListItem", position: 3, name: title, item: `${SITE_ORIGIN}${path}` }
    ]
  };
}

export function pageBreadcrumb(title, path) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Beranda", item: `${SITE_ORIGIN}/` },
      { "@type": "ListItem", position: 2, name: title, item: `${SITE_ORIGIN}${path}` }
    ]
  };
}
