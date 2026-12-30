/* /stats/ — Pure vanilla JS analytics dashboard backed by /data/*.json */
(function () {
  "use strict";

  var $ = function (id) { return document.getElementById(id); };
  var el = function (t, c, txt) { var n = document.createElement(t); if (c) n.className = c; if (txt != null) n.textContent = txt; return n; };
  var fmtDate = function (iso) {
    if (!iso) return "—";
    var d = new Date(iso);
    if (isNaN(d.getTime())) return "—";
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  };
  var fmtShort = function (iso) {
    if (!iso) return "—";
    var d = new Date(iso);
    if (isNaN(d.getTime())) return "—";
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };
  var fmtBytes = function (b) { return !b ? "—" : b >= 1048576 ? (b / 1048576).toFixed(1) + " MB" : Math.round(b / 1024) + " KB"; };

  var jsonCache = {};
  var repoCatalog = [];

  function renderUptime(items) {
    var box = $("uptime-grid");
    if (!box) return;
    box.textContent = "";
    (items || []).forEach(function (u) {
      var card = el("div", "uptime-card");
      var info = el("div", "uptime-card__info");
      info.append(el("p", "uptime-card__name", u.label), el("p", "uptime-card__url", u.url));
      var right = el("div", "uptime-card__right");
      var badgeCls = u.status === "online" ? "badge badge--emerald" : u.status === "sleeping" ? "badge badge--amber" : "badge badge--rose";
      var label = u.status === "online" ? "Online" : u.status === "sleeping" ? "Sleeping" : (u.note === "suspended" ? "Suspended" : "Unreachable");
      right.appendChild(el("span", badgeCls, label));
      var detail = (u.httpStatus ? "HTTP " + u.httpStatus + " · " : "") + (u.latencyMs != null ? u.latencyMs + "ms" : "—");
      right.appendChild(el("span", "uptime-latency", detail));
      card.append(info, right);
      box.appendChild(card);
    });
  }

  function renderApkTelemetry(rel) {
    if (!rel) return;
    var s = rel.apps && rel.apps.suuqakoo;
    if (!s) return;
    if ($("kpi-downloads")) $("kpi-downloads").textContent = String(s.totalDownloads || 0);
    if ($("kpi-downloads-sub")) $("kpi-downloads-sub").textContent = (s.releaseCount || 0) + " public releases";
    if ($("apk-latest-meta")) $("apk-latest-meta").textContent = (s.latestTag || "—") + (s.latestAsset ? " · " + fmtBytes(s.latestAsset.sizeBytes) : "");
    if ($("stats-apk-cta") && s.latestAsset && s.latestAsset.downloadUrl) {
      $("stats-apk-cta").href = s.latestAsset.downloadUrl;
      $("stats-apk-cta").textContent = "Download " + (s.latestTag || "APK");
    }

    var history = (s.history || []).slice().reverse(); // oldest -> newest left-to-right
    var wrap = $("apk-chart-wrap");
    if (wrap && history.length) {
      var W = 680, H = 220, padL = 36, padR = 16, padT = 22, padB = 38;
      var maxDl = Math.max.apply(null, history.map(function (h) { return h.downloads || 0; }).concat([1]));
      var innerW = W - padL - padR, innerH = H - padT - padB;
      var step = innerW / history.length, barW = Math.min(44, Math.max(16, step * 0.62));

      var parts = ['<svg class="chart-svg" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Suuqa-Koo downloads per release">'];
      for (var g = 0; g <= 4; g++) {
        var gy = padT + innerH - (innerH * g) / 4;
        var val = Math.round((maxDl * g) / 4);
        parts.push('<line x1="' + padL + '" y1="' + gy + '" x2="' + (W - padR) + '" y2="' + gy + '" stroke="rgba(255,255,255,0.07)" stroke-width="1"/>');
        parts.push('<text x="' + (padL - 8) + '" y="' + (gy + 4) + '" text-anchor="end" fill="#98a3b8" font-size="10" font-family="monospace">' + val + "</text>");
      }
      history.forEach(function (h, i) {
        var bh = Math.max(2, ((h.downloads || 0) / maxDl) * innerH);
        var x = padL + i * step + (step - barW) / 2;
        var y = padT + innerH - bh;
        var isLatest = i === history.length - 1;
        var fill = isLatest ? "#10b981" : "#6366f1";
        parts.push('<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + barW.toFixed(1) + '" height="' + bh.toFixed(1) + '" rx="5" fill="' + fill + '" fill-opacity="0.9"><title>' + h.tag + ": " + h.downloads + " downloads</title></rect>");
        parts.push('<text x="' + (x + barW / 2).toFixed(1) + '" y="' + (y - 5).toFixed(1) + '" text-anchor="middle" fill="#cbd5e1" font-size="10" font-family="monospace">' + h.downloads + "</text>");
        parts.push('<text x="' + (x + barW / 2).toFixed(1) + '" y="' + (H - 14) + '" text-anchor="middle" fill="#98a3b8" font-size="10" font-family="monospace">' + h.tag.replace(/^v/, "") + "</text>");
      });
      parts.push("</svg>");
      wrap.innerHTML = parts.join("");
    }

    var tbody = $("apk-history-body");
    if (tbody) {
      tbody.textContent = "";
      (s.history || []).forEach(function (h) {
        var tr = el("tr");
        var tdVer = el("td");
        var a = el("a", "", h.tag); a.href = h.downloadUrl || h.releaseUrl || s.releasesPageUrl; a.target = "_blank"; a.rel = "noopener noreferrer";
        tdVer.appendChild(a);
        tr.append(
          tdVer,
          el("td", "", fmtDate(h.publishedAt)),
          el("td", "num", fmtBytes(h.sizeBytes)),
          el("td", "num", String(h.downloads || 0)),
          el("td", "", h.notes || "—")
        );
        tbody.appendChild(tr);
      });
    }
  }

  function renderLanguages(langs) {
    var bar = $("lang-bar"), legend = $("lang-legend");
    if (!bar || !legend) return;
    bar.textContent = ""; legend.textContent = "";
    (langs || []).forEach(function (l) {
      var seg = el("div", "lang-seg");
      seg.style.width = l.percent + "%";
      seg.style.backgroundColor = l.color || "#94a3b8";
      seg.title = l.name + ": " + l.percent + "%";
      bar.appendChild(seg);

      var item = el("span", "lang-item");
      var sw = el("span", "lang-swatch"); sw.style.backgroundColor = l.color || "#94a3b8";
      item.append(sw, el("span", "", l.name), el("span", "lang-pct", l.percent + "%"));
      legend.appendChild(item);
    });
  }

  function renderRepos() {
    var tbody = $("repo-table-body");
    var q = ($("repo-search") ? $("repo-search").value : "").toLowerCase().trim();
    var lang = $("repo-lang-filter") ? $("repo-lang-filter").value : "all";
    if (!tbody) return;
    tbody.textContent = "";

    var filtered = repoCatalog.filter(function (r) {
      var matchLang = lang === "all" || (r.language || "Other") === lang;
      var hay = (r.name + " " + (r.description || "") + " " + (r.language || "")).toLowerCase();
      return matchLang && (!q || hay.indexOf(q) !== -1);
    });

    if (!filtered.length) {
      var tr = el("tr"), td = el("td", "", "No repositories match your filter.");
      td.colSpan = 4; tr.appendChild(td); tbody.appendChild(tr); return;
    }

    filtered.forEach(function (r) {
      var tr = el("tr");
      var tdName = el("td");
      var a = el("a", "", r.name); a.href = r.htmlUrl; a.target = "_blank"; a.rel = "noopener noreferrer";
      tdName.appendChild(a);
      if (r.description) tdName.appendChild(el("div", "", r.description)).style.cssText = "color:#98a3b8;font-size:0.78rem;margin-top:2px";
      tr.append(tdName, el("td", "", r.language || "Other"), el("td", "num", String(r.stars || 0)), el("td", "", fmtDate(r.pushedAt)));
      tbody.appendChild(tr);
    });
  }

  function renderActivity(weeks) {
    var grid = $("activity-grid");
    if (!grid) return;
    grid.textContent = "";
    var maxEv = Math.max.apply(null, (weeks || []).map(function (w) { return w.events || 0; }).concat([1]));
    (weeks || []).forEach(function (w) {
      var ratio = (w.events || 0) / maxEv;
      var lvl = w.events === 0 ? 0 : ratio < 0.25 ? 1 : ratio < 0.5 ? 2 : ratio < 0.8 ? 3 : 4;
      var cell = el("div", "week-cell");
      cell.setAttribute("data-level", String(lvl));
      cell.title = "Week of " + w.weekStart + ": " + w.events + " events (" + w.pushes + " pushes)";
      cell.append(el("span", "week-cell__count", String(w.events || 0)), el("span", "week-cell__date", fmtShort(w.weekStart)));
      grid.appendChild(cell);
    });
  }

  function showJsonTab(fileName) {
    var pre = $("json-pre"), raw = $("json-raw-link");
    document.querySelectorAll("[data-json]").forEach(function (btn) {
      var active = btn.getAttribute("data-json") === fileName;
      btn.classList.toggle("chip-btn--active", active);
      btn.setAttribute("aria-selected", String(active));
    });
    if (raw) raw.href = "../data/" + fileName;
    if (jsonCache[fileName]) {
      pre.textContent = JSON.stringify(jsonCache[fileName], null, 2);
      return;
    }
    pre.textContent = "Loading " + fileName + "…";
    fetch("../data/" + fileName)
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (data) { jsonCache[fileName] = data; pre.textContent = JSON.stringify(data, null, 2); })
      .catch(function () { pre.textContent = "Failed to load /data/" + fileName + " (check network or cache)."; });
  }

  function setupInspector() {
    document.querySelectorAll("[data-json]").forEach(function (btn) {
      btn.addEventListener("click", function () { showJsonTab(btn.getAttribute("data-json")); });
    });
    var copyBtn = $("json-copy-btn");
    if (copyBtn) copyBtn.addEventListener("click", function () {
      var text = $("json-pre").textContent || "";
      var done = function () {
        copyBtn.setAttribute("data-copied", "true"); copyBtn.textContent = "Copied";
        setTimeout(function () { copyBtn.setAttribute("data-copied", "false"); copyBtn.textContent = "Copy JSON"; }, 1800);
      };
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done).catch(function () {});
      else {
        var ta = el("textarea"); ta.value = text; ta.style.cssText = "position:fixed;opacity:0";
        document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); done(); } catch (_) {}
        document.body.removeChild(ta);
      }
    });
  }

  Promise.all([
    fetch("../data/analytics.json").then(function (r) { return r.json(); }),
    fetch("../data/releases.json").then(function (r) { return r.json(); })
  ]).then(function (results) {
    var analytics = results[0], releases = results[1];
    jsonCache["analytics.json"] = analytics;
    jsonCache["releases.json"] = releases;

    if (analytics && analytics.github) {
      var gh = analytics.github;
      $("kpi-repos").textContent = String(gh.publicRepos || 0);
      $("kpi-repos-sub").textContent = (gh.nonForkRepos || 0) + " original (non-fork)";
      $("kpi-stars").textContent = String(gh.totalStars || 0);
      $("kpi-followers-sub").textContent = (gh.followers || 0) + " GitHub followers";
      $("kpi-synced").textContent = fmtShort(analytics.generatedAt);
      $("last-synced-pill").textContent = "Synced " + fmtShort(analytics.generatedAt);
      $("kpi-last-repo").textContent = gh.activity && gh.activity.lastShippedRepo ? gh.activity.lastShippedRepo : "—";
      renderLanguages(gh.languages);
      repoCatalog = gh.repoCatalog || gh.topRepos || [];

      var langSet = {};
      repoCatalog.forEach(function (r) { langSet[r.language || "Other"] = true; });
      var sel = $("repo-lang-filter");
      Object.keys(langSet).sort().forEach(function (lg) {
        var opt = el("option", "", lg); opt.value = lg; sel.appendChild(opt);
      });
      renderRepos();
      renderActivity(gh.activity ? gh.activity.weeks : []);
    }
    if (analytics && analytics.uptime) renderUptime(analytics.uptime);
    renderApkTelemetry(releases);
    showJsonTab("analytics.json");
  }).catch(function () {
    $("last-synced-pill").textContent = "Offline / unavailable";
  });

  if ($("repo-search")) $("repo-search").addEventListener("input", renderRepos);
  if ($("repo-lang-filter")) $("repo-lang-filter").addEventListener("change", renderRepos);
  setupInspector();

  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
    window.addEventListener("load", function () { navigator.serviceWorker.register("../sw.js").catch(function () {}); });
  }
})();
