/* Minimal offline ISO/IEC 18004 QR Code SVG generator (Byte mode, ECC Level L, v1-v4).
   Supports URLs up to 78 UTF-8 bytes with zero external requests. */
(function (global) {
  "use strict";

  var EXP = new Uint8Array(512);
  var LOG = new Uint8Array(256);
  for (var i = 0, x = 1; i < 255; i++) {
    EXP[i] = x;
    EXP[i + 255] = x;
    LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  function gfMul(a, b) { return a && b ? EXP[LOG[a] + LOG[b]] : 0; }
  function polyMul(p, q) {
    var r = new Uint8Array(p.length + q.length - 1);
    for (var i = 0; i < p.length; i++)
      for (var j = 0; j < q.length; j++) r[i + j] ^= gfMul(p[i], q[j]);
    return r;
  }
  function rsGen(deg) {
    var g = new Uint8Array([1]);
    for (var i = 0; i < deg; i++) g = polyMul(g, new Uint8Array([1, EXP[i]]));
    return g;
  }
  function rsEncode(data, ecLen) {
    var gen = rsGen(ecLen);
    var res = new Uint8Array(data.length + ecLen);
    res.set(data);
    for (var i = 0; i < data.length; i++) {
      var coef = res[i];
      if (!coef) continue;
      for (var j = 0; j < gen.length; j++) res[i + j] ^= gfMul(gen[j], coef);
    }
    return res.slice(data.length);
  }

  // Version table for ECC Level L (single block): [version, size, totalDataBytes, ecBytes, alignPos]
  var VERSIONS = [
    null,
    [1, 21, 19, 7, []],
    [2, 25, 34, 10, [6, 18]],
    [3, 29, 55, 15, [6, 22]],
    [4, 33, 80, 20, [6, 26]]
  ];

  function encodeUtf8(str) {
    if (typeof TextEncoder !== "undefined") return new TextEncoder().encode(str);
    var out = [];
    for (var i = 0; i < str.length; i++) out.push(str.charCodeAt(i) & 0xff);
    return new Uint8Array(out);
  }

  function makeDataCodewords(bytes, totalDataBytes) {
    var bits = [];
    function push(val, len) {
      for (var i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
    }
    push(4, 4); // Byte mode indicator
    push(bytes.length, 8);
    for (var i = 0; i < bytes.length; i++) push(bytes[i], 8);
    var maxBits = totalDataBytes * 8;
    for (var t = 0; t < 4 && bits.length < maxBits; t++) bits.push(0);
    while (bits.length % 8 !== 0) bits.push(0);
    var cw = new Uint8Array(totalDataBytes);
    for (var b = 0; b < bits.length; b += 8) {
      var v = 0;
      for (var k = 0; k < 8; k++) v = (v << 1) | bits[b + k];
      cw[b >> 3] = v;
    }
    var pad = [0xec, 0x11];
    for (var p = bits.length >> 3, pi = 0; p < totalDataBytes; p++, pi++) cw[p] = pad[pi & 1];
    return cw;
  }

  function formatBits(mask) {
    // ECC L = 01 (binary) -> (01 << 3) | mask
    var data = (1 << 3) | mask;
    var rem = data << 10;
    for (var i = 14; i >= 10; i--) {
      if ((rem >> i) & 1) rem ^= 0x537 << (i - 10);
    }
    return ((data << 10) | rem) ^ 0x5412;
  }

  function buildMatrix(spec, codewords, mask) {
    var size = spec[1];
    var align = spec[4];
    var m = Array.from({ length: size }, function () { return new Int8Array(size).fill(-1); });
    var reserved = Array.from({ length: size }, function () { return new Uint8Array(size); });

    function set(r, c, val, res) {
      if (r < 0 || c < 0 || r >= size || c >= size) return;
      m[r][c] = val ? 1 : 0;
      if (res) reserved[r][c] = 1;
    }

    function finder(r0, c0) {
      for (var r = -1; r <= 7; r++) {
        for (var c = -1; c <= 7; c++) {
          var on = r >= 0 && r <= 6 && c >= 0 && c <= 6 &&
            (r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4));
          set(r0 + r, c0 + c, on, true);
        }
      }
    }
    finder(0, 0);
    finder(0, size - 7);
    finder(size - 7, 0);

    // Alignment patterns
    if (align.length) {
      for (var ai = 0; ai < align.length; ai++) {
        for (var aj = 0; aj < align.length; aj++) {
          var ar = align[ai], ac = align[aj];
          if (reserved[ar][ac]) continue;
          for (var dr = -2; dr <= 2; dr++)
            for (var dc = -2; dc <= 2; dc++)
              set(ar + dr, ac + dc, Math.max(Math.abs(dr), Math.abs(dc)) !== 1, true);
        }
      }
    }

    // Timing patterns
    for (var i = 8; i < size - 8; i++) {
      set(6, i, i % 2 === 0, true);
      set(i, 6, i % 2 === 0, true);
    }

    // Dark module & reserve format info areas
    set(size - 8, 8, 1, true);
    for (var fi = 0; fi < 9; fi++) {
      if (fi !== 6) {
        reserved[8][fi] = 1;
        reserved[fi][8] = 1;
      }
    }
    for (var fj = 0; fj < 8; fj++) {
      reserved[8][size - 1 - fj] = 1;
      reserved[size - 1 - fj][8] = 1;
    }

    // Data placement (zigzag)
    var bits = [];
    for (var bi = 0; bi < codewords.length; bi++)
      for (var bk = 7; bk >= 0; bk--) bits.push((codewords[bi] >> bk) & 1);
    var ptr = 0, dir = -1;
    for (var col = size - 1; col > 0; col -= 2) {
      if (col === 6) col--;
      for (var step = 0; step < size; step++) {
        var row = dir === -1 ? size - 1 - step : step;
        for (var dx = 0; dx < 2; dx++) {
          var cc = col - dx;
          if (reserved[row][cc]) continue;
          var bit = ptr < bits.length ? bits[ptr++] : 0;
          var flip =
            (mask === 0 && (row + cc) % 2 === 0) ||
            (mask === 1 && row % 2 === 0) ||
            (mask === 2 && cc % 3 === 0) ||
            (mask === 3 && (row + cc) % 3 === 0);
          set(row, cc, flip ? bit ^ 1 : bit, false);
        }
      }
      dir = -dir;
    }

    // Write format info
    var fb = formatBits(mask);
    var coordsA = [[8,0],[8,1],[8,2],[8,3],[8,4],[8,5],[8,7],[8,8],[7,8],[5,8],[4,8],[3,8],[2,8],[1,8],[0,8]];
    var coordsB = [[size-1,8],[size-2,8],[size-3,8],[size-4,8],[size-5,8],[size-6,8],[size-7,8],[8,size-8],[8,size-7],[8,size-6],[8,size-5],[8,size-4],[8,size-3],[8,size-2],[8,size-1]];
    for (var k = 0; k < 15; k++) {
      var bitVal = (fb >> k) & 1;
      set(coordsA[k][0], coordsA[k][1], bitVal, true);
      set(coordsB[k][0], coordsB[k][1], bitVal, true);
    }
    return m;
  }

  function penalty(m) {
    var n = m.length, score = 0;
    for (var r = 0; r < n; r++) {
      var run = 1;
      for (var c = 1; c < n; c++) {
        if (m[r][c] === m[r][c - 1]) { run++; if (run === 5) score += 3; else if (run > 5) score++; }
        else run = 1;
      }
    }
    for (var cc = 0; cc < n; cc++) {
      var crun = 1;
      for (var rr = 1; rr < n; rr++) {
        if (m[rr][cc] === m[rr - 1][cc]) { crun++; if (crun === 5) score += 3; else if (crun > 5) score++; }
        else crun = 1;
      }
    }
    return score;
  }

  global.createQrSvg = function (text, pixelSize) {
    var bytes = encodeUtf8(String(text || ""));
    var spec = null;
    for (var v = 1; v < VERSIONS.length; v++) {
      if (bytes.length + 2 <= VERSIONS[v][2]) { spec = VERSIONS[v]; break; }
    }
    if (!spec) throw new Error("QR payload too long");

    var dataCw = makeDataCodewords(bytes, spec[2]);
    var ecCw = rsEncode(dataCw, spec[3]);
    var full = new Uint8Array(dataCw.length + ecCw.length);
    full.set(dataCw);
    full.set(ecCw, dataCw.length);

    var best = null, bestScore = Infinity;
    for (var mask = 0; mask < 4; mask++) {
      var mat = buildMatrix(spec, full, mask);
      var sc = penalty(mat);
      if (sc < bestScore) { bestScore = sc; best = mat; }
    }

    var n = spec[1], quiet = 3, view = n + quiet * 2, px = pixelSize || 200;
    var parts = [];
    for (var r = 0; r < n; r++)
      for (var c = 0; c < n; c++)
        if (best[r][c] === 1) parts.push("M" + (c + quiet) + "," + (r + quiet) + "h1v1h-1z");

    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + view + " " + view +
      '" width="' + px + '" height="' + px + '" role="img" aria-label="QR code for ' +
      String(text).replace(/"/g, "&quot;") + '" shape-rendering="crispEdges">' +
      '<rect width="100%" height="100%" fill="#ffffff" rx="2"/>' +
      '<path fill="#0f1117" d="' + parts.join("") + '"/></svg>';
  };
})(window);
