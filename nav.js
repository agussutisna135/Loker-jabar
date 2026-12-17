(function () {
  "use strict";
  const toggle = document.getElementById("menuToggle");
  const drawer = document.getElementById("mobileDrawer");
  const closeBtn = document.getElementById("drawerClose");

  function setDrawer(open) {
    if (!drawer || !toggle) return;
    drawer.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
    document.body.style.overflow = open ? "hidden" : "";
    if (open && closeBtn) closeBtn.focus();
  }

  if (toggle && drawer) {
    toggle.addEventListener("click", () => setDrawer(true));
    if (closeBtn) closeBtn.addEventListener("click", () => setDrawer(false));
    drawer.addEventListener("click", (e) => {
      if (e.target === drawer) setDrawer(false);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && drawer.classList.contains("open")) {
        setDrawer(false);
        toggle.focus();
      }
    });
    drawer.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => setDrawer(false));
    });
  }

  // Highlight active navigation link across desktop, drawer, and mobile bottom nav
  const rawPath = location.pathname.replace(/\/index\.html$/, "/");
  const params = new URLSearchParams(location.search);
  const isDynamicJob = rawPath === "/" && (params.has("job") || params.has("lowongan") || location.hash.startsWith("#/lowongan/"));
  const NON_ARTICLE_PAGES = new Set([
    "/", "/tentang-kami.html", "/pedoman-editorial.html", "/kontak.html",
    "/kebijakan-privasi.html", "/disclaimer.html", "/syarat-ketentuan.html",
    "/404.html", "/admin.html"
  ]);
  const isArticleDetail = /^\/[^/]+\.html$/.test(rawPath) && !NON_ARTICLE_PAGES.has(rawPath);

  function matchesNav(href) {
    if (href === "/") return rawPath === "/" && !isDynamicJob;
    if (href === "/#jobsSection") return rawPath === "/" && (location.hash === "#jobsSection" || isDynamicJob);
    if (href === "/artikel.html") return rawPath === "/artikel.html" || isArticleDetail;
    if (href === "/tentang-kami.html") return rawPath === "/tentang-kami.html" || rawPath === "/pedoman-editorial.html";
    return href === rawPath;
  }

  document.querySelectorAll(".desktop-nav a, .drawer-nav a, .mobile-bottom-nav a").forEach((a) => {
    const href = (a.getAttribute("href") || "").replace(/\/index\.html$/, "/");
    if (matchesNav(href)) {
      a.setAttribute("aria-current", "page");
    } else {
      a.removeAttribute("aria-current");
    }
  });

  // Update copyright year if placeholder exists
  document.querySelectorAll("[data-year]").forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });
})();
