/* /gypsum/ — Offline-first multi-room gypsum ceiling estimator & ETB quote engine */
(function () {
  "use strict";

  var FALLBACK_PRESETS = {
    currency: "ETB",
    board: { lengthM: 1.2, widthM: 0.6, areaM2: 0.72 },
    waste: { defaultPercent: 10, minPercent: 5, maxPercent: 15 },
    gypsumBagKg: 25,
    cornicePieceLengthM: 2.0,
    ceilingTypes: {
      flat: { label: "Flat Ceiling", labelOm: "Saqafa Diriiraa", areaMultiplier: 1.0, gypsumKgPerM2: 2.2, fiberKgPerM2: 0.18, waterLitersPerKgGypsum: 0.68, corniceMultiplier: 1.0, laborMultiplier: 1.0 },
      parabolic: { label: "Parabolic Drop Ceiling", labelOm: "Saqafa Parabolikii (Drop)", areaMultiplier: 1.28, gypsumKgPerM2: 3.1, fiberKgPerM2: 0.25, waterLitersPerKgGypsum: 0.7, corniceMultiplier: 1.35, laborMultiplier: 1.45 },
      cornice: { label: "Perimeter Cornice", labelOm: "Koornisii Naannoo", areaMultiplier: 0.22, gypsumKgPerM2: 2.6, fiberKgPerM2: 0.22, waterLitersPerKgGypsum: 0.68, corniceMultiplier: 1.05, laborMultiplier: 0.75 }
    },
    lightingDefaults: { spotsPerCircuit: 4, wireMetersPerSpot: 3.5, dimmerSwitchPerCircuit: 1 },
    editableUnitPricesETB: { boardPerPiece: 450, gypsumPerKg: 42, fiberPerKg: 260, cornicePer2mPiece: 220, spotLightUnit: 550, wirePerMeter: 55, dimmerSwitchUnit: 650, laborPerM2: 380 }
  };

  var PRICE_FIELDS = [
    ["boardPerPiece", "Board (1.2×0.6m)"],
    ["gypsumPerKg", "Gypsum / kg"],
    ["fiberPerKg", "Hemp Fiber / kg"],
    ["cornicePer2mPiece", "Cornice (2m pc)"],
    ["spotLightUnit", "Spot Light (ea)"],
    ["wirePerMeter", "3-Wire / meter"],
    ["dimmerSwitchUnit", "Dimmer Switch"],
    ["laborPerM2", "Labor / m²"]
  ];

  var STORE_PRICES = "gypsum_prices_v1";
  var STORE_JOBS = "gypsum_jobs_v1";

  var presets = FALLBACK_PRESETS;
  var prices = Object.assign({}, FALLBACK_PRESETS.editableUnitPricesETB);
  var wastePct = 10;
  var quoteLang = "en";
  var nextId = 3;
  var rooms = [
    { id: 1, name: "Living Room (Salon)", length: 5.5, width: 4.2, type: "parabolic", spots: 8 },
    { id: 2, name: "Master Bedroom", length: 4.0, width: 3.6, type: "flat", spots: 4 }
  ];

  var $ = function (id) { return document.getElementById(id); };
  var el = function (t, c, txt) { var n = document.createElement(t); if (c) n.className = c; if (txt != null) n.textContent = txt; return n; };
  var fmtNum = function (n) { return Math.round(n).toLocaleString("en-US"); };
  var num = function (v, min) { var x = parseFloat(v); return isFinite(x) && x >= min ? x : min; };

  function toast(msg) {
    var t = $("gypsum-toast");
    if (!t) return;
    t.textContent = msg; t.hidden = false;
    clearTimeout(toast._tid);
    toast._tid = setTimeout(function () { t.hidden = true; }, 2200);
  }

  function loadPrices() {
    try {
      var saved = JSON.parse(localStorage.getItem(STORE_PRICES) || "null");
      if (saved && typeof saved === "object") prices = Object.assign({}, presets.editableUnitPricesETB, saved);
      else prices = Object.assign({}, presets.editableUnitPricesETB);
    } catch (_) { prices = Object.assign({}, presets.editableUnitPricesETB); }
  }
  function savePrices() { try { localStorage.setItem(STORE_PRICES, JSON.stringify(prices)); } catch (_) {} }
  function readJobs() { try { var arr = JSON.parse(localStorage.getItem(STORE_JOBS) || "[]"); return Array.isArray(arr) ? arr : []; } catch (_) { return []; } }
  function writeJobs(jobs) { try { localStorage.setItem(STORE_JOBS, JSON.stringify(jobs)); } catch (_) {} }

  function calcRoom(room) {
    var len = num(room.length, 0), wid = num(room.width, 0), spots = Math.max(0, Math.floor(num(room.spots, 0)));
    var spec = presets.ceilingTypes[room.type] || presets.ceilingTypes.flat;
    var factor = 1 + wastePct / 100;
    var baseArea = len * wid;
    var effectiveArea = baseArea * spec.areaMultiplier;
    var perimeter = 2 * (len + wid);

    var boards = effectiveArea > 0 ? Math.ceil((effectiveArea / presets.board.areaM2) * factor) : 0;
    var gypsumKg = effectiveArea * spec.gypsumKgPerM2 * factor;
    var fiberKg = effectiveArea * spec.fiberKgPerM2 * factor;
    var waterL = gypsumKg * spec.waterLitersPerKgGypsum;
    var cornicePcs = perimeter > 0 ? Math.ceil(((perimeter * spec.corniceMultiplier) / presets.cornicePieceLengthM) * factor) : 0;

    var circuits = spots > 0 ? Math.ceil(spots / presets.lightingDefaults.spotsPerCircuit) : 0;
    var wireM = Math.ceil(spots * presets.lightingDefaults.wireMetersPerSpot * factor);
    var dimmers = circuits * presets.lightingDefaults.dimmerSwitchPerCircuit;

    var materialsCost = boards * prices.boardPerPiece + gypsumKg * prices.gypsumPerKg + fiberKg * prices.fiberPerKg + cornicePcs * prices.cornicePer2mPiece;
    var lightingCost = spots * prices.spotLightUnit + wireM * prices.wirePerMeter + dimmers * prices.dimmerSwitchUnit;
    var laborCost = baseArea * spec.laborMultiplier * prices.laborPerM2;

    return {
      room: room, spec: spec, baseArea: baseArea, effectiveArea: effectiveArea, perimeter: perimeter,
      boards: boards, gypsumKg: gypsumKg, fiberKg: fiberKg, waterL: waterL, cornicePcs: cornicePcs,
      spots: spots, circuits: circuits, wireM: wireM, dimmers: dimmers,
      materialsCost: materialsCost, lightingCost: lightingCost, laborCost: laborCost,
      totalCost: materialsCost + lightingCost + laborCost
    };
  }

  function calcAll() {
    var rows = rooms.map(calcRoom);
    var tot = rows.reduce(function (a, r) {
      a.area += r.baseArea; a.effArea += r.effectiveArea; a.perimeter += r.perimeter;
      a.boards += r.boards; a.gypsumKg += r.gypsumKg; a.fiberKg += r.fiberKg; a.waterL += r.waterL;
      a.cornicePcs += r.cornicePcs; a.spots += r.spots; a.circuits += r.circuits; a.wireM += r.wireM; a.dimmers += r.dimmers;
      a.materialsCost += r.materialsCost; a.lightingCost += r.lightingCost; a.laborCost += r.laborCost; a.grandTotal += r.totalCost;
      return a;
    }, { area: 0, effArea: 0, perimeter: 0, boards: 0, gypsumKg: 0, fiberKg: 0, waterL: 0, cornicePcs: 0, spots: 0, circuits: 0, wireM: 0, dimmers: 0, materialsCost: 0, lightingCost: 0, laborCost: 0, grandTotal: 0 });
    return { rows: rows, tot: tot };
  }

  function renderRooms() {
    var box = $("rooms-container");
    if (!box) return;
    box.textContent = "";
    rooms.forEach(function (room) {
      var res = calcRoom(room);
      var card = el("div", "room-card");
      var head = el("div", "room-card__head");
      var nameIn = el("input", "input-ctl"); nameIn.type = "text"; nameIn.value = room.name; nameIn.setAttribute("aria-label", "Room name");
      nameIn.addEventListener("input", function () { room.name = nameIn.value; renderSummaryOnly(); });

      var acts = el("div", "room-card__actions no-print");
      var dup = el("button", "btn btn--ghost btn--sm", "Duplicate"); dup.type = "button";
      dup.addEventListener("click", function () { rooms.push(Object.assign({}, room, { id: nextId++, name: room.name + " (Copy)" })); renderAll(); });
      var del = el("button", "btn btn--ghost btn--sm", "Remove"); del.type = "button";
      del.disabled = rooms.length <= 1;
      del.addEventListener("click", function () { if (rooms.length > 1) { rooms = rooms.filter(function (x) { return x.id !== room.id; }); renderAll(); } });
      acts.append(dup, del);
      head.append(nameIn, acts);

      var grid = el("div", "room-card__grid");
      function numField(lbl, val, step, key) {
        var f = el("div", "form-field"), l = el("label", "", lbl), i = el("input", "input-ctl");
        i.type = "number"; i.min = "0"; i.step = step; i.value = String(val);
        i.addEventListener("input", function () { room[key] = num(i.value, 0); updateRoomMeta(meta, calcRoom(room)); renderSummaryOnly(); });
        f.append(l, i); return f;
      }
      var typeField = el("div", "form-field"), tl = el("label", "", "Ceiling Type"), sel = el("select", "select-ctl");
      Object.keys(presets.ceilingTypes).forEach(function (k) {
        var opt = el("option", "", presets.ceilingTypes[k].label); opt.value = k; if (room.type === k) opt.selected = true; sel.appendChild(opt);
      });
      sel.addEventListener("change", function () { room.type = sel.value; updateRoomMeta(meta, calcRoom(room)); renderSummaryOnly(); });
      typeField.append(tl, sel);

      grid.append(numField("Length (m)", room.length, "0.1", "length"), numField("Width (m)", room.width, "0.1", "width"), typeField, numField("LED Spots", room.spots, "1", "spots"));

      var meta = el("div", "room-card__meta");
      updateRoomMeta(meta, res);
      card.append(head, grid, meta);
      box.appendChild(card);
    });
  }

  function updateRoomMeta(meta, res) {
    meta.textContent = "";
    meta.append(
      el("span", "", "Area: " + res.baseArea.toFixed(1) + " m²"),
      el("span", "", "Perim: " + res.perimeter.toFixed(1) + " m"),
      el("span", "", "Boards: " + res.boards),
      el("span", "", "Est: " + fmtNum(res.totalCost) + " ETB")
    );
  }

  function renderPrices() {
    var box = $("prices-grid");
    if (!box) return;
    box.textContent = "";
    PRICE_FIELDS.forEach(function (pair) {
      var k = pair[0], label = pair[1];
      var f = el("div", "form-field"), l = el("label", "", label), i = el("input", "input-ctl");
      i.type = "number"; i.min = "0"; i.step = "1"; i.value = String(prices[k] || 0);
      i.addEventListener("input", function () { prices[k] = num(i.value, 0); savePrices(); renderSummaryOnly(); });
      f.append(l, i); box.appendChild(f);
    });
  }

  function renderDonut(tot) {
    var box = $("cost-donut"), legend = $("cost-legend");
    if (!box || !legend) return;
    var sum = tot.grandTotal || 1;
    var segs = [
      { name: "Materials", val: tot.materialsCost, color: "#10b981" },
      { name: "3-Wire Lighting", val: tot.lightingCost, color: "#6366f1" },
      { name: "Labor", val: tot.laborCost, color: "#f59e0b" }
    ];
    var r = 42, circ = 2 * Math.PI * r, offset = 0;
    var svgParts = ['<svg width="116" height="116" viewBox="0 0 116 116" role="img" aria-label="Cost breakdown chart">'];
    svgParts.push('<circle cx="58" cy="58" r="' + r + '" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="15"/>');
    segs.forEach(function (s) {
      var len = (s.val / sum) * circ;
      if (len > 0) {
        svgParts.push('<circle cx="58" cy="58" r="' + r + '" fill="none" stroke="' + s.color + '" stroke-width="15" stroke-dasharray="' + len.toFixed(2) + " " + circ.toFixed(2) + '" stroke-dashoffset="' + (-offset).toFixed(2) + '" transform="rotate(-90 58 58)"/>');
        offset += len;
      }
    });
    svgParts.push('<text x="58" y="61" text-anchor="middle" fill="#f1f5f9" font-size="11" font-weight="700" font-family="monospace">' + (tot.grandTotal > 0 ? "100%" : "0%") + "</text></svg>");
    box.innerHTML = svgParts.join("");

    legend.textContent = "";
    segs.forEach(function (s) {
      var pct = tot.grandTotal > 0 ? Math.round((s.val / tot.grandTotal) * 100) : 0;
      var row = el("div", "bd-row"), left = el("span", "bd-row__left"), dot = el("span", "bd-dot");
      dot.style.backgroundColor = s.color;
      left.append(dot, el("span", "", s.name + " (" + pct + "%)"));
      row.append(left, el("span", "bd-row__val", fmtNum(s.val) + " ETB"));
      legend.appendChild(row);
    });
  }

  function renderSummaryOnly() {
    var calc = calcAll(), tot = calc.tot;
    $("total-area-meta").textContent = tot.area.toFixed(1) + " m² (+" + wastePct + "% waste)";
    $("grand-total-etb").textContent = fmtNum(tot.grandTotal) + " ETB";

    var bags = Math.ceil(tot.gypsumKg / (presets.gypsumBagKg || 25));
    var box = $("material-summary");
    box.textContent = "";
    [
      ["Plasterboards", String(tot.boards) + " pcs", "1.2m × 0.6m"],
      ["Gypsum Powder", tot.gypsumKg.toFixed(0) + " kg", bags + " bags (25kg)"],
      ["Hemp Fiber", tot.fiberKg.toFixed(1) + " kg", "Reinforcement"],
      ["Mixing Water", Math.ceil(tot.waterL) + " L", "Estimated"],
      ["Cornice (2m)", tot.cornicePcs + " pcs", tot.perimeter.toFixed(1) + "m perimeter"],
      ["3-Wire Lighting", tot.spots + " spots", tot.wireM + "m · " + tot.dimmers + " dim"]
    ].forEach(function (it) {
      var b = el("div", "stat-box");
      b.append(el("span", "stat-box__label", it[0]), el("span", "stat-box__val", it[1]), el("span", "stat-box__sub", it[2]));
      box.appendChild(b);
    });

    renderDonut(tot);

    var tbody = $("room-cost-tbody");
    tbody.textContent = "";
    calc.rows.forEach(function (r) {
      var tr = el("tr");
      tr.append(el("td", "", r.room.name || "Room"), el("td", "num", r.baseArea.toFixed(1) + " m²"), el("td", "num", String(r.boards)), el("td", "num", fmtNum(r.totalCost)));
      tbody.appendChild(tr);
    });
  }

  function renderAll() { renderRooms(); renderPrices(); renderSummaryOnly(); renderJobs(); }

  function renderJobs() {
    var list = $("saved-jobs-list"), jobs = readJobs();
    if (!list) return;
    list.textContent = "";
    if (!jobs.length) { list.appendChild(el("p", "page-sub", "No saved offline jobs yet. Click Save Current Job.")); return; }
    jobs.forEach(function (j) {
      var row = el("div", "job-row");
      var info = el("div");
      info.append(el("div", "job-row__title", j.name), el("div", "job-row__meta", j.rooms.length + " rooms · " + fmtNum(j.total || 0) + " ETB · " + (j.savedAt || "")));
      var acts = el("div", "room-card__actions");
      var load = el("button", "btn btn--ghost btn--sm", "Load"); load.type = "button";
      load.addEventListener("click", function () {
        $("job-name-input").value = j.name;
        wastePct = j.wastePct || 10; $("waste-slider").value = String(wastePct); $("waste-val").textContent = wastePct + "%";
        rooms = j.rooms.map(function (r, idx) { return Object.assign({}, r, { id: idx + 1 }); });
        nextId = rooms.length + 1;
        if (j.prices) { prices = Object.assign({}, presets.editableUnitPricesETB, j.prices); savePrices(); }
        renderAll(); toast("Loaded: " + j.name);
      });
      var del = el("button", "btn btn--ghost btn--sm", "Delete"); del.type = "button";
      del.addEventListener("click", function () {
        writeJobs(readJobs().filter(function (x) { return x.id !== j.id; }));
        renderJobs(); toast("Deleted saved job");
      });
      acts.append(load, del); row.append(info, acts); list.appendChild(row);
    });
  }

  function buildQuoteText() {
    var c = calcAll(), t = c.tot, job = ($("job-name-input").value || "Gypsum Estimate").trim();
    var bags = Math.ceil(t.gypsumKg / (presets.gypsumBagKg || 25));
    if (quoteLang === "om") {
      return [
        "HERREGA JIPSAMII FI SAQAFA — " + job,
        "Bal'ina waliigalaa: " + t.area.toFixed(1) + " m² (Bala'ina qisaasamaa +" + wastePct + "%)",
        "• Boordii (1.2×0.6m): " + t.boards + " pcs",
        "• Daakuu Jipsamii: " + t.gypsumKg.toFixed(0) + " kg (" + bags + " kiishii 25kg)",
        "• Fibarii (Hemp): " + t.fiberKg.toFixed(1) + " kg",
        "• Bishaan: " + Math.ceil(t.waterL) + " L",
        "• Koornisii (2m): " + t.cornicePcs + " pcs",
        "• Ibsaa 3-Wire: " + t.spots + " spots (" + t.wireM + "m, " + t.dimmers + " dimmer)",
        "Meeshaalee: " + fmtNum(t.materialsCost) + " ETB | Ibsaa: " + fmtNum(t.lightingCost) + " ETB | Hojii: " + fmtNum(t.laborCost) + " ETB",
        "WALIIGALA (Tilmaama): " + fmtNum(t.grandTotal) + " ETB"
      ].join("\n");
    }
    return [
      "GYPSUM CEILING ESTIMATE — " + job,
      "Total Area: " + t.area.toFixed(1) + " m² (+" + wastePct + "% waste)",
      "• Plasterboards (1.2×0.6m): " + t.boards + " pcs",
      "• Gypsum Powder: " + t.gypsumKg.toFixed(0) + " kg (" + bags + " × 25kg bags)",
      "• Hemp Fiber: " + t.fiberKg.toFixed(1) + " kg",
      "• Water: " + Math.ceil(t.waterL) + " L",
      "• Cornice (2m): " + t.cornicePcs + " pcs",
      "• 3-Wire Lighting: " + t.spots + " spots (" + t.wireM + "m wire, " + t.dimmers + " dimmers)",
      "Materials: " + fmtNum(t.materialsCost) + " ETB | Lighting: " + fmtNum(t.lightingCost) + " ETB | Labor: " + fmtNum(t.laborCost) + " ETB",
      "ESTIMATED TOTAL: " + fmtNum(t.grandTotal) + " ETB"
    ].join("\n");
  }

  $("add-room-btn").addEventListener("click", function () {
    rooms.push({ id: nextId++, name: "Room " + (rooms.length + 1), length: 4.0, width: 3.5, type: "flat", spots: 4 });
    renderAll();
  });
  $("waste-slider").addEventListener("input", function (ev) {
    wastePct = parseInt(ev.target.value, 10) || 10;
    $("waste-val").textContent = wastePct + "%";
    renderRooms(); renderSummaryOnly();
  });
  $("reset-prices-btn").addEventListener("click", function () {
    prices = Object.assign({}, presets.editableUnitPricesETB); savePrices(); renderAll(); toast("Unit prices reset to defaults");
  });
  $("quote-lang-en").addEventListener("click", function () { quoteLang = "en"; $("quote-lang-en").setAttribute("aria-pressed", "true"); $("quote-lang-om").setAttribute("aria-pressed", "false"); });
  $("quote-lang-om").addEventListener("click", function () { quoteLang = "om"; $("quote-lang-om").setAttribute("aria-pressed", "true"); $("quote-lang-en").setAttribute("aria-pressed", "false"); });

  $("copy-quote-btn").addEventListener("click", function () {
    var text = buildQuoteText();
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(function () { toast("WhatsApp quote copied (" + quoteLang.toUpperCase() + ")"); });
    else {
      var ta = el("textarea"); ta.value = text; ta.style.cssText = "position:fixed;opacity:0";
      document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); toast("WhatsApp quote copied (" + quoteLang.toUpperCase() + ")"); } catch (_) {}
      document.body.removeChild(ta);
    }
  });
  $("print-quote-btn").addEventListener("click", function () { window.print(); });

  $("save-job-btn").addEventListener("click", function () {
    var name = ($("job-name-input").value || "").trim() || "Client Estimate";
    var calc = calcAll();
    var jobs = readJobs();
    jobs.unshift({
      id: Date.now(), name: name, wastePct: wastePct, total: calc.tot.grandTotal,
      savedAt: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      rooms: rooms.map(function (r) { return { name: r.name, length: r.length, width: r.width, type: r.type, spots: r.spots }; }),
      prices: Object.assign({}, prices)
    });
    writeJobs(jobs.slice(0, 25)); renderJobs(); toast("Saved offline: " + name);
  });

  $("export-json-btn").addEventListener("click", function () {
    var payload = JSON.stringify({ exportedAt: new Date().toISOString(), jobName: $("job-name-input").value, wastePct: wastePct, prices: prices, rooms: rooms, savedJobs: readJobs() }, null, 2);
    var blob = new Blob([payload], { type: "application/json" });
    var url = URL.createObjectURL(blob), a = el("a");
    a.href = url; a.download = "gypsum-estimates-backup.json"; a.click(); URL.revokeObjectURL(url);
    toast("Backup JSON exported");
  });

  $("import-json-input").addEventListener("change", function (ev) {
    var file = ev.target.files && ev.target.files[0]; if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var data = JSON.parse(String(reader.result));
        if (Array.isArray(data.rooms) && data.rooms.length) {
          rooms = data.rooms.map(function (r, idx) { return Object.assign({}, r, { id: idx + 1 }); });
          nextId = rooms.length + 1;
        }
        if (data.jobName) $("job-name-input").value = String(data.jobName);
        if (isFinite(data.wastePct)) { wastePct = Math.min(15, Math.max(5, data.wastePct)); $("waste-slider").value = String(wastePct); $("waste-val").textContent = wastePct + "%"; }
        if (data.prices && typeof data.prices === "object") { prices = Object.assign({}, presets.editableUnitPricesETB, data.prices); savePrices(); }
        if (Array.isArray(data.savedJobs)) writeJobs(data.savedJobs.slice(0, 25));
        renderAll(); toast("Imported backup JSON");
      } catch (_) { toast("Invalid JSON backup file"); }
    };
    reader.readAsText(file);
    ev.target.value = "";
  });

  // Load presets JSON with offline fallback
  fetch("../data/gypsum-presets.json")
    .then(function (r) { return r.ok ? r.json() : FALLBACK_PRESETS; })
    .then(function (d) { if (d && d.ceilingTypes) presets = d; wastePct = presets.waste ? presets.waste.defaultPercent : 10; $("waste-slider").value = String(wastePct); $("waste-val").textContent = wastePct + "%"; loadPrices(); renderAll(); })
    .catch(function () { loadPrices(); renderAll(); });

  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
    window.addEventListener("load", function () { navigator.serviceWorker.register("../sw.js").catch(function () {}); });
  }
})();
