/* Asladdiin92.github.io — lightweight vanilla JS (zero dependencies) */
(function () {
  "use strict";

  var config = window.HUB_CONFIG || {};
  var CACHE_TTL_MS = 15 * 60 * 1000;

  var ICONS = {
    github: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.55v-2.16c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11 11 0 0 1 5.79 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z"/></svg>',
    linkedin: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4.98 3.5a2.48 2.48 0 1 1 0 4.96 2.48 2.48 0 0 1 0-4.96ZM3 9.75h3.96V21H3V9.75Zm6.6 0h3.8v1.54h.05c.53-.99 1.82-2.04 3.74-2.04 4 0 4.74 2.63 4.74 6.06V21h-3.96v-5.04c0-1.2-.02-2.75-1.67-2.75-1.68 0-1.93 1.31-1.93 2.66V21H9.6V9.75Z"/></svg>',
    x: '<svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117l11.966 15.644Z"/></svg>',
    tiktok: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 1 1-2.05-2.76V9.4a6.34 6.34 0 1 0 5.5 6.28V8.81a8.26 8.26 0 0 0 4.79 1.52V6.91c-.34 0-.68-.08-1.02-.22Z"/></svg>',
    facebook: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5Z"/></svg>',
    mail: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
    youtube: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M23.5 6.2a3 3 0 0 0-2.12-2.14C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.38.56A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.12 2.14c1.88.56 9.38.56 9.38.56s7.5 0 9.38-.56a3 3 0 0 0 2.12-2.14A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8ZM9.75 15.5v-7l6.25 3.5-6.25 3.5Z"/></svg>',
    telegram: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.9 4.6 18.7 19.6c-.24 1.07-.87 1.33-1.76.83l-4.86-3.58-2.34 2.26c-.26.26-.48.48-.98.48l.35-4.96 9.02-8.15c.39-.35-.09-.54-.6-.19L6.38 13.3l-4.8-1.5c-1.04-.33-1.06-1.04.22-1.54L20.57 3.03c.87-.32 1.63.2 1.33 1.57Z"/></svg>',
    phone: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.9.34 1.78.64 2.63a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.45-1.21a2 2 0 0 1 2.11-.45c.85.3 1.73.52 2.63.64A2 2 0 0 1 22 16.92Z"/></svg>',
    book: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z"/></svg>',
    shield: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/></svg>',
    download: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/></svg>',
    arrow: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7"/><path d="M8 7h9v9"/></svg>'
  };

  var $ = function (id) { return document.getElementById(id); };
  var safeHref = function (u) { return typeof u === "string" && /^(https?:\/\/|mailto:|tel:)/i.test(u.trim()); };
  var el = function (tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  };
  var formatBytes = function (b) {
    if (!Number.isFinite(b) || b <= 0) return "";
    return b >= 1048576 ? (b / 1048576).toFixed(1) + " MB" : Math.round(b / 1024) + " KB";
  };

  function readCache(key) {
    try {
      var parsed = JSON.parse(sessionStorage.getItem(key) || "null");
      if (!parsed || Date.now() - parsed.ts > CACHE_TTL_MS) { sessionStorage.removeItem(key); return null; }
      return parsed.data;
    } catch (_) { return null; }
  }
  function writeCache(key, data) {
    try { sessionStorage.setItem(key, JSON.stringify({ ts: Date.now(), data: data })); } catch (_) {}
  }

  function setupAvatar() {
    var img = $("avatar-img"), fb = $("avatar-fallback");
    if (!img || !fb) return;
    var show = function () { img.hidden = true; fb.hidden = false; };
    img.addEventListener("error", show, { once: true });
    if (img.complete && img.naturalWidth === 0) show();
  }

  function setupPortfolioRedirectQuery() {
    if (new URLSearchParams(window.location.search).get("go") !== "portfolio") return;
    var banner = $("redirect-banner"), cd = $("redirect-countdown"), bar = $("redirect-progress"), cancel = $("redirect-cancel");
    if (!banner) return;
    banner.hidden = false;

    var target = config.portfolioUrl || "https://www.asladin.me/";
    var duration = 1500, start = Date.now(), stopped = false;
    var id = window.setInterval(function () {
      if (stopped) return;
      var elapsed = Date.now() - start;
      var rem = Math.max(0, duration - elapsed);
      if (cd) cd.textContent = (rem / 1000).toFixed(1) + "s";
      if (bar) bar.style.width = Math.min(100, (elapsed / duration) * 100) + "%";
      if (rem === 0) { window.clearInterval(id); window.location.replace(target); }
    }, 60);

    if (cancel) cancel.addEventListener("click", function () {
      stopped = true;
      window.clearInterval(id);
      banner.hidden = true;
      try { window.history.replaceState(null, "", window.location.pathname + window.location.hash); } catch (_) {}
    });
  }

  async function fetchLatestApk(cacheKey, apiUrl) {
    var cached = readCache(cacheKey);
    if (cached !== null) return cached;
    var ctrl = new AbortController();
    var tid = window.setTimeout(function () { ctrl.abort(); }, 6500);
    try {
      var res = await fetch(apiUrl, { headers: { Accept: "application/vnd.github+json" }, signal: ctrl.signal });
      window.clearTimeout(tid);
      if (!res.ok) {
        var fail = { ok: false, status: res.status };
        writeCache(cacheKey, fail);
        return fail;
      }
      var data = await res.json();
      var apk = (Array.isArray(data.assets) ? data.assets : []).find(function (a) {
        return typeof a.name === "string" && a.name.toLowerCase().endsWith(".apk");
      });
      var out = {
        ok: true,
        tag: typeof data.tag_name === "string" ? data.tag_name : "",
        apkSize: apk && Number.isFinite(apk.size) ? apk.size : 0,
        apkUrl: apk && safeHref(apk.browser_download_url) ? apk.browser_download_url : ""
      };
      writeCache(cacheKey, out);
      return out;
    } catch (_) {
      window.clearTimeout(tid);
      return { ok: false, status: 0 };
    }
  }

  async function hydrateApks() {
    var apks = config.apks || {};
    if (apks.suuqakoo) {
      var s = await fetchLatestApk("apk_suuqakoo_v1", apks.suuqakoo.apiUrl);
      var sBadge = $("suuqakoo-version"), sSize = $("suuqakoo-size"), sBtn = $("suuqakoo-apk-btn"), sLabel = $("suuqakoo-apk-label");
      if (s && s.ok && s.apkUrl) {
        if (sBadge && s.tag) sBadge.textContent = s.tag;
        if (sSize && s.apkSize) sSize.textContent = "APK · " + formatBytes(s.apkSize);
        if (sBtn) sBtn.href = s.apkUrl;
        if (sLabel) sLabel.textContent = s.tag ? "Direct APK (" + s.tag + ")" : "Direct APK";
      } else {
        if (sBadge) sBadge.textContent = "Latest";
        if (sSize) sSize.textContent = "Open GitHub Releases";
        if (sBtn) sBtn.href = apks.suuqakoo.fallbackReleasesUrl;
        if (sLabel) sLabel.textContent = "GitHub Releases";
      }
    }

    if (apks.portfolio) {
      var p = await fetchLatestApk("apk_portfolio_v1", apks.portfolio.apiUrl);
      var pBadge = $("portfolio-apk-badge"), pSize = $("portfolio-apk-size"), pBtn = $("portfolio-apk-btn"), pLabel = $("portfolio-apk-label");
      if (p && p.ok && p.apkUrl) {
        if (pBadge) { pBadge.textContent = p.tag || "APK Ready"; pBadge.className = "badge badge--emerald"; }
        if (pSize && p.apkSize) pSize.textContent = "APK · " + formatBytes(p.apkSize);
        if (pBtn) { pBtn.href = p.apkUrl; pBtn.className = "btn btn--emerald btn--sm btn--grow"; }
        if (pLabel) pLabel.textContent = p.tag ? "Download APK (" + p.tag + ")" : "Download APK";
      } else {
        if (pBadge) { pBadge.textContent = "Coming Soon"; pBadge.className = "badge badge--muted"; }
        if (pSize) pSize.textContent = "Check Releases for updates";
        if (pBtn) { pBtn.href = apks.portfolio.fallbackReleasesUrl; pBtn.className = "btn btn--disabled btn--sm btn--grow"; }
        if (pLabel) pLabel.textContent = "Coming Soon · Releases";
      }
    }
  }

  function renderProjects() {
    var box = $("projects-list");
    if (!box || !Array.isArray(config.projects) || !config.projects.length) return;
    var frag = document.createDocumentFragment();
    config.projects.forEach(function (item) {
      if (!safeHref(item.url)) return;
      var a = el("a", "link-tile");
      a.href = item.url; a.target = "_blank"; a.rel = "noopener noreferrer";
      var main = el("div", "link-tile__main");
      var icon = el("span", item.accent === "emerald" ? "tile-icon tile-icon--emerald" : "tile-icon");
      icon.innerHTML = ICONS[item.icon] || ICONS.github;
      var copy = el("div", "link-tile__copy");
      copy.appendChild(el("p", "link-tile__title", item.title));
      copy.appendChild(el("p", "link-tile__desc", item.description));
      if (item.stack) copy.appendChild(el("span", "link-tile__tag", item.stack));
      main.append(icon, copy);
      var arrow = el("span", "link-tile__arrow");
      arrow.innerHTML = ICONS.arrow;
      a.append(main, arrow);
      frag.appendChild(a);
    });
    box.textContent = "";
    box.appendChild(frag);
  }

  function renderSocials() {
    var box = $("socials-grid");
    if (!box || !Array.isArray(config.socials) || !config.socials.length) return;
    var frag = document.createDocumentFragment();
    config.socials.forEach(function (item) {
      if (!safeHref(item.url)) return;
      var a = el("a", "social-tile");
      a.href = item.url;
      if (!item.internal) { a.target = "_blank"; a.rel = "noopener noreferrer"; }
      var icon = el("span", "tile-icon");
      icon.innerHTML = ICONS[item.icon] || ICONS.arrow;
      var text = el("span", "social-tile__text");
      text.append(el("span", "social-tile__label", item.label), el("span", "social-tile__handle", item.handle));
      var arrow = el("span", "link-tile__arrow");
      arrow.innerHTML = ICONS.arrow;
      a.append(icon, text, arrow);
      frag.appendChild(a);
    });
    box.textContent = "";
    box.appendChild(frag);
  }

  function setupCopyButton() {
    var btn = $("copy-hub-btn"), label = $("copy-hub-label");
    if (!btn || !label) return;
    var url = config.hubUrl || "https://asladdiin92.github.io/", timer = null;
    var done = function () {
      btn.setAttribute("data-copied", "true");
      label.textContent = "Copied";
      if (timer) window.clearTimeout(timer);
      timer = window.setTimeout(function () {
        btn.setAttribute("data-copied", "false");
        label.textContent = "Copy Hub Link";
      }, 2000);
    };
    var fallback = function () {
      var ta = el("textarea"); ta.value = url; ta.setAttribute("readonly", "");
      ta.style.cssText = "position:fixed;opacity:0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); done(); } catch (_) {}
      document.body.removeChild(ta);
    };
    btn.addEventListener("click", function () {
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(url).then(done).catch(fallback);
      } else fallback();
    });
  }

  setupAvatar();
  setupPortfolioRedirectQuery();
  renderProjects();
  renderSocials();
  setupCopyButton();
  hydrateApks();
})();
