/* Asladdiin92.github.io — Root hub logic (zero dependencies) */
(function () {
  "use strict";

  var cfg = window.HUB_CONFIG || {};
  var ICONS = {
    github: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.55v-2.16c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11 11 0 0 1 5.79 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z"/></svg>',
    linkedin: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4.98 3.5a2.48 2.48 0 1 1 0 4.96 2.48 2.48 0 0 1 0-4.96ZM3 9.75h3.96V21H3V9.75Zm6.6 0h3.8v1.54h.05c.53-.99 1.82-2.04 3.74-2.04 4 0 4.74 2.63 4.74 6.06V21h-3.96v-5.04c0-1.2-.02-2.75-1.67-2.75-1.68 0-1.93 1.31-1.93 2.66V21H9.6V9.75Z"/></svg>',
    x: '<svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117l11.966 15.644Z"/></svg>',
    tiktok: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 1 1-2.05-2.76V9.4a6.34 6.34 0 1 0 5.5 6.28V8.81a8.26 8.26 0 0 0 4.79 1.52V6.91c-.34 0-.68-.08-1.02-.22Z"/></svg>',
    facebook: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5Z"/></svg>',
    mail: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
    book: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z"/></svg>',
    shield: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/></svg>',
    download: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/></svg>',
    arrow: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7"/><path d="M8 7h9v9"/></svg>'
  };

  var $ = function (id) { return document.getElementById(id); };
  var safeHref = function (u) { return typeof u === "string" && /^(https?:\/\/|mailto:|tel:)/i.test(u.trim()); };
  var fmtBytes = function (b) { return !Number.isFinite(b) || b <= 0 ? "" : b >= 1048576 ? (b / 1048576).toFixed(1) + " MB" : Math.round(b / 1024) + " KB"; };
  var el = function (t, c, txt) { var n = document.createElement(t); if (c) n.className = c; if (txt != null) n.textContent = txt; return n; };

  /* Optional cookieless analytics hook (inactive when unconfigured) */
  function track(eventName, meta) {
    try {
      if (window.umami && typeof window.umami.track === "function") window.umami.track(eventName, meta || {});
      if (window.goatcounter && typeof window.goatcounter.count === "function") window.goatcounter.count({ path: "/" + eventName, event: true });
    } catch (_) {}
  }

  function initOptionalAnalytics() {
    var a = cfg.analytics || {};
    if (a.umami && a.umami.websiteId && a.umami.scriptUrl) {
      var s = el("script"); s.defer = true; s.src = a.umami.scriptUrl;
      s.setAttribute("data-website-id", a.umami.websiteId);
      document.head.appendChild(s);
    } else if (a.goatcounter && a.goatcounter.endpoint) {
      var g = el("script"); g.async = true; g.src = "https://gc.zgo.at/count.js";
      g.setAttribute("data-goatcounter", a.goatcounter.endpoint);
      document.head.appendChild(g);
    }
    document.addEventListener("click", function (ev) {
      var target = ev.target && ev.target.closest ? ev.target.closest("[data-track]") : null;
      if (target) track(target.getAttribute("data-track"));
    });
  }

  /* Avatar fallback */
  function setupAvatar() {
    var img = $("avatar-img"), fb = $("avatar-fallback");
    if (!img || !fb) return;
    var show = function () { img.hidden = true; fb.hidden = false; };
    img.addEventListener("error", show, { once: true });
    if (img.complete && img.naturalWidth === 0) show();
  }

  /* ?go=portfolio redirect banner */
  function setupPortfolioRedirectQuery() {
    if (new URLSearchParams(window.location.search).get("go") !== "portfolio") return;
    var banner = $("redirect-banner"), cd = $("redirect-countdown"), bar = $("redirect-progress"), cancel = $("redirect-cancel");
    if (!banner) return;
    banner.hidden = false;
    var target = cfg.portfolioUrl || "https://www.asladin.me/", dur = 1500, start = Date.now(), stop = false;
    var tid = setInterval(function () {
      if (stop) return;
      var elapsed = Date.now() - start, rem = Math.max(0, dur - elapsed);
      if (cd) cd.textContent = (rem / 1000).toFixed(1) + "s";
      if (bar) bar.style.width = Math.min(100, (elapsed / dur) * 100) + "%";
      if (rem === 0) { clearInterval(tid); window.location.replace(target); }
    }, 60);
    if (cancel) cancel.addEventListener("click", function () {
      stop = true; clearInterval(tid); banner.hidden = true;
      try { history.replaceState(null, "", location.pathname + location.hash); } catch (_) {}
    });
  }

  /* Smart UTM / ?src= welcome banner */
  function setupUtmBanner() {
    var p = new URLSearchParams(window.location.search);
    var src = (p.get("src") || p.get("utm_source") || "").toLowerCase().trim();
    var msgs = {
      tiktok: "Welcome from TikTok — grab the latest Suuqa-Koo APK or jump straight to the code below.",
      youtube: "Welcome from YouTube — check out live demos, APKs, and source repositories below.",
      facebook: "Welcome from Facebook — download Suuqa-Koo APK or open www.asladin.me below.",
      linkedin: "Welcome from LinkedIn — explore live engineering stats (/stats/) and featured repositories below."
    };
    if (!msgs[src]) return;
    var banner = $("utm-banner"), txt = $("utm-text"), close = $("utm-close");
    if (!banner || !txt) return;
    txt.textContent = msgs[src];
    banner.hidden = false;
    if (close) close.addEventListener("click", function () { banner.hidden = true; });
  }

  /* EN / OM language toggle backed by /data/profile.json */
  var i18nDict = null;
  var curLang = "en";
  try { var savedLang = localStorage.getItem("hub_lang"); if (savedLang === "om" || savedLang === "en") curLang = savedLang; } catch (_) {}

  function applyLang(lang) {
    curLang = lang === "om" ? "om" : "en";
    try { localStorage.setItem("hub_lang", curLang); } catch (_) {}
    var bEn = $("lang-en"), bOm = $("lang-om");
    if (bEn) bEn.setAttribute("aria-pressed", String(curLang === "en"));
    if (bOm) bOm.setAttribute("aria-pressed", String(curLang === "om"));
    document.documentElement.lang = curLang === "om" ? "om" : "en";
    if (!i18nDict || !i18nDict[curLang]) return;
    var dict = i18nDict[curLang];
    document.querySelectorAll("[data-i18n]").forEach(function (node) {
      var key = node.getAttribute("data-i18n");
      if (dict[key]) node.textContent = dict[key];
    });
  }

  /* Load local static JSON telemetry (zero API rate-limit errors) */
  function loadJsonData() {
    fetch("./data/profile.json").then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      if (d && d.i18n) { i18nDict = d.i18n; applyLang(curLang); }
    }).catch(function () {});

    fetch("./data/analytics.json").then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      if (!d || !d.github) return;
      var topLang = d.github.languages && d.github.languages[0] ? d.github.languages[0].name : "";
      if ($("pulse-repos")) $("pulse-repos").textContent = d.github.publicRepos + (topLang ? " · " + topLang : "");
      if ($("pulse-last-repo") && d.github.activity && d.github.activity.lastShippedRepo) {
        $("pulse-last-repo").textContent = d.github.activity.lastShippedRepo;
        $("pulse-last-repo").title = d.github.activity.lastShippedRepo;
      }
      var up = (d.uptime || []).find(function (u) { return u.id === "portfolio"; });
      var upBox = $("pulse-uptime");
      if (up && upBox) {
        upBox.textContent = "";
        var dot = el("span", "status-dot" + (up.status === "online" ? "" : up.status === "sleeping" ? " status-dot--warn" : " status-dot--err"));
        dot.setAttribute("aria-hidden", "true");
        upBox.append(dot, el("span", "", up.status === "online" ? "Online" : "Backup Active"));
      }
    }).catch(function () {});

    fetch("./data/releases.json").then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      if (!d || !d.apps) return;
      var s = d.apps.suuqakoo;
      if (s) {
        if ($("pulse-downloads")) $("pulse-downloads").textContent = String(s.totalDownloads || 0);
        if ($("suuqakoo-version") && s.latestTag) $("suuqakoo-version").textContent = s.latestTag;
        if ($("suuqakoo-size") && s.latestAsset) {
          $("suuqakoo-size").textContent = "APK · " + fmtBytes(s.latestAsset.sizeBytes) + " · " + s.totalDownloads + " total downloads";
        }
        if ($("suuqakoo-apk-btn") && s.latestAsset && safeHref(s.latestAsset.downloadUrl)) {
          $("suuqakoo-apk-btn").href = s.latestAsset.downloadUrl;
          if ($("suuqakoo-apk-label")) $("suuqakoo-apk-label").textContent = "Direct APK (" + (s.latestTag || "latest") + ")";
        }
      }
      var p = d.apps.portfolio;
      if (p && p.available && p.latestAsset && safeHref(p.latestAsset.downloadUrl)) {
        if ($("portfolio-apk-badge")) { $("portfolio-apk-badge").textContent = p.latestTag || "APK"; $("portfolio-apk-badge").className = "badge badge--emerald"; }
        if ($("portfolio-apk-size")) $("portfolio-apk-size").textContent = "APK · " + fmtBytes(p.latestAsset.sizeBytes);
        if ($("portfolio-apk-btn")) { $("portfolio-apk-btn").href = p.latestAsset.downloadUrl; $("portfolio-apk-btn").className = "btn btn--emerald btn--sm btn--grow"; }
        if ($("portfolio-apk-label")) $("portfolio-apk-label").textContent = "Download APK (" + p.latestTag + ")";
      } else {
        if ($("portfolio-apk-badge")) { $("portfolio-apk-badge").textContent = "Coming Soon"; $("portfolio-apk-badge").className = "badge badge--muted"; }
        if ($("portfolio-apk-size")) $("portfolio-apk-size").textContent = "Check Releases for updates";
      }
    }).catch(function () {});
  }

  /* Render projects & socials from links.js */
  function renderLists() {
    var pBox = $("projects-list");
    if (pBox && Array.isArray(cfg.projects)) {
      var pf = document.createDocumentFragment();
      cfg.projects.forEach(function (item) {
        if (!safeHref(item.url)) return;
        var a = el("a", "link-tile"); a.href = item.url; a.target = "_blank"; a.rel = "noopener noreferrer";
        a.setAttribute("data-track", "project-" + item.title.toLowerCase().replace(/\W+/g, "-"));
        var main = el("div", "link-tile__main");
        var icon = el("span", item.accent === "emerald" ? "tile-icon tile-icon--emerald" : "tile-icon");
        icon.innerHTML = ICONS[item.icon] || ICONS.github;
        var copy = el("div", "link-tile__copy");
        copy.append(el("p", "link-tile__title", item.title), el("p", "link-tile__desc", item.description));
        if (item.stack) copy.appendChild(el("span", "link-tile__tag", item.stack));
        main.append(icon, copy);
        var arrow = el("span", "link-tile__arrow"); arrow.innerHTML = ICONS.arrow;
        a.append(main, arrow); pf.appendChild(a);
      });
      pBox.textContent = ""; pBox.appendChild(pf);
    }

    var sBox = $("socials-grid");
    if (sBox && Array.isArray(cfg.socials)) {
      var sf = document.createDocumentFragment();
      cfg.socials.forEach(function (item) {
        if (!safeHref(item.url)) return;
        var a = el("a", "social-tile"); a.href = item.url;
        a.setAttribute("data-track", "social-" + item.label.toLowerCase().replace(/\W+/g, "-"));
        if (!item.internal) { a.target = "_blank"; a.rel = "noopener noreferrer"; }
        var icon = el("span", "tile-icon"); icon.innerHTML = ICONS[item.icon] || ICONS.arrow;
        var txt = el("span", "social-tile__text");
        txt.append(el("span", "social-tile__label", item.label), el("span", "social-tile__handle", item.handle));
        var arrow = el("span", "link-tile__arrow"); arrow.innerHTML = ICONS.arrow;
        a.append(icon, txt, arrow); sf.appendChild(a);
      });
      sBox.textContent = ""; sBox.appendChild(sf);
    }
  }

  /* Copy hub link */
  function setupCopyButton() {
    var btn = $("copy-hub-btn"), lbl = $("copy-hub-label");
    if (!btn || !lbl) return;
    var url = cfg.hubUrl || "https://asladdiin92.github.io/", timer = null;
    var done = function () {
      var copiedTxt = i18nDict && i18nDict[curLang] ? i18nDict[curLang].copied : "Copied";
      var defaultTxt = i18nDict && i18nDict[curLang] ? i18nDict[curLang].copyHubLink : "Copy Hub Link";
      btn.setAttribute("data-copied", "true"); lbl.textContent = copiedTxt; track("copy-hub-link");
      clearTimeout(timer);
      timer = setTimeout(function () { btn.setAttribute("data-copied", "false"); lbl.textContent = defaultTxt; }, 2000);
    };
    var fallback = function () {
      var ta = el("textarea"); ta.value = url; ta.setAttribute("readonly", "");
      ta.style.cssText = "position:fixed;opacity:0"; document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); done(); } catch (_) {}
      document.body.removeChild(ta);
    };
    btn.addEventListener("click", function () {
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(url).then(done).catch(fallback);
      else fallback();
    });
  }

  /* Offline QR modal */
  function setupQrModal() {
    var modal = $("qr-modal"), box = $("qr-svg-box"), urlLbl = $("qr-url-label");
    var tHub = $("qr-tab-hub"), tSuuqa = $("qr-tab-suuqa"), close = $("qr-close");
    if (!modal || !box) return;
    var hubUrl = cfg.hubUrl || "https://asladdiin92.github.io/";
    var suuqaUrl = cfg.suuqakooPortalUrl || "https://suuqakoo.asladin.me/";

    function showTarget(which) {
      var url = which === "suuqa" ? suuqaUrl : hubUrl;
      if (tHub) { tHub.classList.toggle("chip-btn--active", which !== "suuqa"); tHub.setAttribute("aria-selected", String(which !== "suuqa")); }
      if (tSuuqa) { tSuuqa.classList.toggle("chip-btn--active", which === "suuqa"); tSuuqa.setAttribute("aria-selected", String(which === "suuqa")); }
      if (urlLbl) urlLbl.textContent = url;
      if (typeof window.createQrSvg === "function") box.innerHTML = window.createQrSvg(url, 196);
    }

    function openModal() { modal.hidden = false; showTarget("hub"); track("open-qr-modal"); }
    function closeModal() { modal.hidden = true; }
    [$("qr-open-btn"), $("qr-open-btn-2")].forEach(function (b) { if (b) b.addEventListener("click", openModal); });
    if (close) close.addEventListener("click", closeModal);
    modal.addEventListener("click", function (ev) { if (ev.target === modal) closeModal(); });
    document.addEventListener("keydown", function (ev) { if (ev.key === "Escape" && !modal.hidden) closeModal(); });
    if (tHub) tHub.addEventListener("click", function () { showTarget("hub"); });
    if (tSuuqa) tSuuqa.addEventListener("click", function () { showTarget("suuqa"); });
  }

  /* Language buttons + Service Worker */
  if ($("lang-en")) $("lang-en").addEventListener("click", function () { applyLang("en"); });
  if ($("lang-om")) $("lang-om").addEventListener("click", function () { applyLang("om"); });

  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
    window.addEventListener("load", function () { navigator.serviceWorker.register("./sw.js").catch(function () {}); });
  }

  initOptionalAnalytics();
  setupAvatar();
  setupUtmBanner();
  setupPortfolioRedirectQuery();
  renderLists();
  setupCopyButton();
  setupQrModal();
  loadJsonData();
})();
