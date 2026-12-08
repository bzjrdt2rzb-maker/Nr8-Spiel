/* Haus 3: Burg Grauwacht – das alte Burggefängnis. Jedes Level besteht aus mehreren Räumen (areas).
   Level 1: Zellentrakt (Zelle, Kerkergang, Nachbarzelle, Wärterkammer, Vorratskammer)
   Level 2: Fluchttunnel (Einstieg, Gabelung, Fledermaushöhle, Schmugglerlager, Einsturz, Wasserlauf)
   Level 3: Wachstube (Wachstube, Burgküche, Schlafsaal, Waffenkammer, Windenkammer)
   Level 4: Burghof (Hof, Brunnen, Stall, Schmiede, Kapelle)
   Level 5: Rabenturm (Wendeltreppe, Archiv, Schreibstube, Taubenschlag, Wehrgang) */
(window.ESCAPE_HOUSES = window.ESCAPE_HOUSES || []).push(function (A) {
  'use strict';
  var hs = A.hs, hsx = A.hsx, $ = A.$;
  function F() { return A.S.f; }
  function P() { return A.S.p; }

  /* ---------- Grafik-Bausteine ---------- */
  function cl(v) { return Math.max(0, Math.min(255, Math.round(v))); }
  // Unregelmäßige Steinquader, auf ein Rechteck zugeschnitten
  function stones(id, x, y, w, h, seed, base, vr, mortar) {
    var r = A.rng(seed), s = '<clipPath id="' + id + '"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"/></clipPath>' +
      '<g clip-path="url(#' + id + ')"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + mortar + '"/>';
    var row = 0;
    for (var yy = y; yy < y + h; row++) {
      var rh = 42 + r() * 20, xx = x - (row % 2 ? 50 : 0) - r() * 30;
      while (xx < x + w) {
        var bw = 78 + r() * 74, k = (r() - 0.5) * vr;
        s += '<rect x="' + (xx + 2).toFixed(0) + '" y="' + (yy + 2).toFixed(0) + '" width="' + (bw - 4).toFixed(0) + '" height="' + (rh - 4).toFixed(0) + '" rx="8" fill="rgb(' + cl(base[0] + k) + ',' + cl(base[1] + k) + ',' + cl(base[2] + k * 1.1) + ')"/>' +
          '<path d="M' + (xx + 8).toFixed(0) + ' ' + (yy + 5).toFixed(0) + 'h' + (bw - 18).toFixed(0) + '" stroke="#fff" stroke-opacity=".09" stroke-width="3" stroke-linecap="round"/>';
        if (r() < 0.12) s += '<path d="M' + (xx + bw * 0.3).toFixed(0) + ' ' + (yy + rh * 0.3).toFixed(0) + 'l12 9-6 10 10 8" stroke="#000" stroke-opacity=".35" stroke-width="2" fill="none"/>';
        xx += bw;
      }
      yy += rh;
    }
    return s + '</g>';
  }
  function floor(p, y0, cx) {
    var s = '<path d="M0 ' + y0 + 'H1200V800H0Z" fill="url(#' + p + 'floor)"/>', d = 16, yy = y0;
    while (yy < 800) { yy += d; d *= 1.5; s += '<path d="M0 ' + yy.toFixed(0) + 'H1200" stroke="#000" stroke-opacity=".35" stroke-width="3"/>'; }
    for (var i = -7; i <= 7; i++) s += '<path d="M' + (cx + i * 95) + ' ' + y0 + 'L' + (cx + i * 300) + ' 800" stroke="#000" stroke-opacity=".3" stroke-width="3"/>';
    return s + '<path d="M0 ' + y0 + 'H1200" stroke="#000" stroke-opacity=".45" stroke-width="8"/>';
  }
  function torch(x, y, p) {
    return '<g pointer-events="none"><circle cx="' + x + '" cy="' + (y - 50) + '" r="190" fill="url(#' + p + 'tglow)" class="flicker"/>' +
      '<path d="M' + (x - 26) + ' ' + (y + 30) + 'h52M' + x + ' ' + (y + 30) + 'v26" stroke="#2a2a30" stroke-width="8" stroke-linecap="round"/>' +
      '<path d="M' + (x - 9) + ' ' + (y + 34) + 'l-5-60h28l-5 60Z" fill="#6a4426" stroke="#2a1a0e" stroke-width="3"/>' +
      '<path d="M' + (x - 16) + ' ' + (y - 26) + 'h32" stroke="#3a3a44" stroke-width="7" stroke-linecap="round"/>' +
      '<g class="flicker"><path d="M' + x + ' ' + (y - 28) + 'c-26-18-12-48 0-80 4 22 30 38 0 80Z" fill="#ff8a2a"/><path d="M' + x + ' ' + (y - 30) + 'c-12-10-6-28 0-46 4 14 14 24 0 46Z" fill="#ffe08a"/></g></g>';
  }
  function defsCommon(p) {
    return '<linearGradient id="' + p + 'floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2630"/><stop offset="1" stop-color="#4a4450"/></linearGradient>' +
      '<radialGradient id="' + p + 'tglow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffb35a" stop-opacity=".55"/><stop offset=".5" stop-color="#ff8a2a" stop-opacity=".15"/><stop offset="1" stop-color="#ff8a2a" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="' + p + 'wood" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5a3a1e"/><stop offset=".5" stop-color="#7a5230"/><stop offset="1" stop-color="#4a2e16"/></linearGradient>' +
      '<linearGradient id="' + p + 'iron" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8a929e"/><stop offset=".5" stop-color="#4a525e"/><stop offset="1" stop-color="#22272e"/></linearGradient>' +
      '<linearGradient id="' + p + 'moon" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe0ff" stop-opacity=".35"/><stop offset="1" stop-color="#cfe0ff" stop-opacity="0"/></linearGradient>' +
      '<linearGradient id="' + p + 'shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset=".4" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></linearGradient>' +
      '<linearGradient id="' + p + 'brass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe9b0"/><stop offset=".45" stop-color="#d09a2e"/><stop offset="1" stop-color="#6b3d08"/></linearGradient>' +
      A.vig(p) + A.filters(p);
  }
  function scene(p, label, defs, body) {
    return '<svg class="scene enter" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid meet" aria-label="' + label + '"><defs>' + defsCommon(p) + (defs || '') + '<clipPath id="' + p + 'clip"><rect width="1200" height="800"/></clipPath></defs><g clip-path="url(#' + p + 'clip)">' + body + '</g>' +
      '<rect width="1200" height="800" fill="url(#' + p + 'vig)" pointer-events="none"/></svg>';
  }
  function straw(seed, x, y, w) {
    var r = A.rng(seed), s = '<g stroke="#c9a54a" stroke-width="3" stroke-linecap="round" opacity=".8" pointer-events="none">';
    for (var i = 0; i < 40; i++) { var xx = x + r() * w, yy = y + r() * 24; s += '<path d="M' + xx.toFixed(0) + ' ' + yy.toFixed(0) + 'l' + ((r() - 0.5) * 40).toFixed(0) + ' ' + (-4 - r() * 8).toFixed(0) + '"/>'; }
    return s + '</g>';
  }
  function chain(x, y, n) {
    var s = '<g fill="none" stroke="#5a5e68" stroke-width="5">';
    for (var i = 0; i < n; i++) s += i % 2 ? '<ellipse cx="' + x + '" cy="' + (y + i * 18) + '" rx="3" ry="11"/>' : '<ellipse cx="' + x + '" cy="' + (y + i * 18) + '" rx="8" ry="11"/>';
    return s + '</g>';
  }
  function tally(x, y, n) { // Strichliste, Fünferbündel
    var s = '<g stroke="#d8d2c4" stroke-width="4" stroke-linecap="round" opacity=".85">';
    for (var i = 0; i < n; i++) {
      var g = Math.floor(i / 5), k = i % 5, gx = x + g * 66;
      if (k < 4) s += '<path d="M' + (gx + k * 12) + ' ' + y + 'l2 44"/>';
      else s += '<path d="M' + (gx - 6) + ' ' + (y + 34) + 'l54 -26"/>';
    }
    return s + '</g>';
  }
  var digit = function (v) { return String(v); };

  /* ---------- Räume mit Tiefe: Rückwand, Seitenwände, Boden und Decke in Perspektive ---------- */
  var CB = { x0: 300, x1: 900, y0: 170, y1: 520, vx: 600, vy: 345 };
  function rgbK(base, k) { return 'rgb(' + cl(base[0] + k) + ',' + cl(base[1] + k) + ',' + cl(base[2] + k * 1.1) + ')'; }
  function sideX(side, s) { var X = side < 0 ? 0 : 1200, B = side < 0 ? CB.x0 : CB.x1; return X + (B - X) * (1 - Math.pow(0.68, s)); }
  function sideY(side, x, t) { // t: 0 = Decke, 1 = Boden
    var X = side < 0 ? 0 : 1200, B = side < 0 ? CB.x0 : CB.x1, u = (x - X) / (B - X), top = CB.y0 * u, bot = 800 + (CB.y1 - 800) * u;
    return top + (bot - top) * t;
  }
  function sidePoly(side, s0, s1, t0, t1) {
    var a = sideX(side, s0), b = sideX(side, s1);
    return 'M' + a.toFixed(1) + ' ' + sideY(side, a, t0).toFixed(1) + 'L' + b.toFixed(1) + ' ' + sideY(side, b, t0).toFixed(1) + 'L' + b.toFixed(1) + ' ' + sideY(side, b, t1).toFixed(1) + 'L' + a.toFixed(1) + ' ' + sideY(side, a, t1).toFixed(1) + 'Z';
  }
  function sideWall(p, side, o) {
    var r = A.rng(o.seed + (side < 0 ? 1 : 2)), X = side < 0 ? 0 : 1200, B = side < 0 ? CB.x0 : CB.x1;
    var s = '<path d="M' + X + ' 0L' + B + ' ' + CB.y0 + 'V' + CB.y1 + 'L' + X + ' 800Z" fill="' + (o.kind === 'stone' ? o.mort : rgbK(o.base, 0)) + '"/>';
    if (o.kind === 'stone') {
      var rows = o.rows || 11;
      for (var j = 0; j < rows; j++) {
        var off = (j % 2) * 0.5 + r() * 0.25;
        for (var k = -1; k < 11; k++) {
          var s0 = Math.max(0, k + off), s1 = k + 1 + off; if (s1 <= 0) continue;
          var e = (s1 - s0) * 0.05;
          s += '<path d="' + sidePoly(side, s0 + e, s1 - e, j / rows + 0.008, (j + 1) / rows - 0.008) + '" fill="' + rgbK(o.base, (r() - 0.5) * (o.vr || 24)) + '"/>';
        }
      }
      s += '<path d="M' + X + ' 0L' + B + ' ' + CB.y0 + 'V' + CB.y1 + 'L' + X + ' 800Z" fill="url(#tex-stone)" opacity=".8"/>';
    } else if (o.kind === 'rock') {
      for (var a2 = 0; a2 < 9; a2++) s += '<path d="' + sidePoly(side, a2 * 0.7, a2 * 0.7 + 0.5 + r() * 0.6, r() * 0.8, Math.min(1, 0.25 + r() * 0.9)) + '" fill="' + rgbK(o.base, (r() - 0.5) * 34) + '" opacity=".7"/>';
      s += '<path d="M' + X + ' 0L' + B + ' ' + CB.y0 + 'V' + CB.y1 + 'L' + X + ' 800Z" fill="url(#tex-stone)"/>';
      for (var c2 = 0; c2 < 6; c2++) { var cx2 = sideX(side, r() * 3); s += '<path d="M' + cx2.toFixed(0) + ' ' + sideY(side, cx2, r()).toFixed(0) + 'l' + (side * (10 + r() * 30)).toFixed(0) + ' ' + (20 + r() * 40).toFixed(0) + 'l' + (-side * 14).toFixed(0) + ' ' + (20 + r() * 30).toFixed(0) + '" stroke="#000" stroke-opacity=".45" stroke-width="3" fill="none"/>'; }
    } else if (o.kind === 'wood') {
      for (var q = 0; q < 22; q++) { var xx = sideX(side, q * 0.45); s += '<path d="M' + xx.toFixed(1) + ' ' + sideY(side, xx, 0).toFixed(1) + 'L' + xx.toFixed(1) + ' ' + sideY(side, xx, 1).toFixed(1) + '" stroke="#000" stroke-opacity=".35" stroke-width="' + (3 - q * 0.1).toFixed(1) + '"/>'; }
      s += '<path d="M' + X + ' 0L' + B + ' ' + CB.y0 + 'V' + CB.y1 + 'L' + X + ' 800Z" fill="url(#tex-woodv)"/>';
    } else {
      s += '<path d="M' + X + ' 0L' + B + ' ' + CB.y0 + 'V' + CB.y1 + 'L' + X + ' 800Z" fill="url(#tex-plaster)"/>' +
        '<path d="' + sidePoly(side, 0, 9, 0.82, 1) + '" fill="#000" opacity=".18"/>';
    }
    return s + '<path d="M' + X + ' 0L' + B + ' ' + CB.y0 + 'V' + CB.y1 + 'L' + X + ' 800Z" fill="url(#' + p + 'sd' + (side < 0 ? 'L' : 'R') + ')"/>';
  }
  function floorPersp(p, o) {
    var r = A.rng(o.seed + 7), ys = [CB.y1], d = 14, y = CB.y1, s = '<path d="M' + CB.x0 + ' ' + CB.y1 + 'H' + CB.x1 + 'L1200 800H0Z" fill="' + (o.floor === 'wood' ? '#2a1a0e' : '#1a1618') + '"/>';
    while (y < 800) { y += d; d *= 1.42; ys.push(Math.min(y, 900)); }
    var xAt = function (xb, yy) { return CB.vx + (xb - CB.vx) * (yy - CB.vy) / (CB.y1 - CB.vy); };
    var fb = o.floorBase || [92, 86, 90];
    if (o.floor === 'wood') {
      for (var xb = CB.x0 - 1400; xb < CB.x1 + 1400; xb += 44) {
        var c = rgbK([104, 70, 42], (r() - 0.5) * 26);
        s += '<path d="M' + xAt(xb + 2, CB.y1).toFixed(1) + ' ' + CB.y1 + 'L' + xAt(xb + 42, CB.y1).toFixed(1) + ' ' + CB.y1 + 'L' + xAt(xb + 42, 900).toFixed(1) + ' 900L' + xAt(xb + 2, 900).toFixed(1) + ' 900Z" fill="' + c + '"/>';
      }
      s += '<path d="M0 ' + CB.y1 + 'H1200V800H0Z" fill="url(#tex-wood)" opacity=".9" clip-path="url(#' + p + 'flc)"/>';
    } else {
      for (var j = 0; j < ys.length - 1; j++) {
        var off = (j % 2) * 55 + r() * 20;
        for (var xb2 = CB.x0 - 1500 + off; xb2 < CB.x1 + 1500; xb2 += 110) {
          var y0 = ys[j] + (ys[j + 1] - ys[j]) * 0.06, y1 = ys[j + 1] - (ys[j + 1] - ys[j]) * 0.06;
          s += '<path d="M' + xAt(xb2 + 4, y0).toFixed(1) + ' ' + y0.toFixed(1) + 'L' + xAt(xb2 + 106, y0).toFixed(1) + ' ' + y0.toFixed(1) + 'L' + xAt(xb2 + 106, y1).toFixed(1) + ' ' + y1.toFixed(1) + 'L' + xAt(xb2 + 4, y1).toFixed(1) + ' ' + y1.toFixed(1) + 'Z" fill="' + rgbK(fb, (r() - 0.5) * 26) + '"/>';
        }
      }
      s += '<path d="M' + CB.x0 + ' ' + CB.y1 + 'H' + CB.x1 + 'L1200 800H0Z" fill="url(#tex-stone)" opacity=".7"/>';
    }
    return '<clipPath id="' + p + 'flc"><path d="M' + CB.x0 + ' ' + CB.y1 + 'H' + CB.x1 + 'L1200 800H0Z"/></clipPath><g clip-path="url(#' + p + 'flc)">' + s + '</g>' +
      '<path d="M' + CB.x0 + ' ' + CB.y1 + 'H' + CB.x1 + 'L1200 800H0Z" fill="url(#' + p + 'fsh)"/>';
  }
  function ceilPersp(p, o) {
    var s = '<path d="M0 0H1200L' + CB.x1 + ' ' + CB.y0 + 'H' + CB.x0 + 'Z" fill="' + (o.ceil === 'vault' ? '#1c181c' : '#1e140c') + '"/>';
    if (o.ceil === 'vault') {
      for (var i = 0; i < 6; i++) { var t = 1 - Math.pow(0.62, i + 1), yy = CB.y0 * t, xl = CB.x0 * t, xr = 1200 - (1200 - CB.x1) * t; s += '<path d="M' + xl.toFixed(0) + ' ' + yy.toFixed(0) + 'Q600 ' + (yy - 70 * (1 - t) - 8).toFixed(0) + ' ' + xr.toFixed(0) + ' ' + yy.toFixed(0) + '" stroke="#000" stroke-opacity=".45" stroke-width="' + (8 - i).toFixed(0) + '" fill="none"/>'; }
      s += '<path d="M0 0H1200L' + CB.x1 + ' ' + CB.y0 + 'H' + CB.x0 + 'Z" fill="url(#tex-stone)" opacity=".8"/>';
    } else {
      for (var xb = CB.x0 - 600; xb <= CB.x1 + 600; xb += 50) { var xt = CB.vx + (xb - CB.vx) * (0 - CB.vy) / (CB.y0 - CB.vy); s += '<path d="M' + xb + ' ' + CB.y0 + 'L' + xt.toFixed(0) + ' 0" stroke="#0a0604" stroke-width="2.5" opacity=".7"/>'; }
      s += '<path d="M0 0H1200L' + CB.x1 + ' ' + CB.y0 + 'H' + CB.x0 + 'Z" fill="url(#tex-wood)"/>';
      for (var k = 0; k < 4; k++) {
        var t0 = 1 - Math.pow(0.6, k + 0.6), t1 = t0 + (1 - t0) * 0.16, a = CB.y0 * t0, b = CB.y0 * t1;
        s += '<path d="M' + (CB.x0 * t0).toFixed(0) + ' ' + a.toFixed(0) + 'H' + (1200 - (1200 - CB.x1) * t0).toFixed(0) + 'L' + (1200 - (1200 - CB.x1) * t1).toFixed(0) + ' ' + b.toFixed(0) + 'H' + (CB.x0 * t1).toFixed(0) + 'Z" fill="#3a2414" stroke="#0e0804" stroke-width="2"/>' +
          '<path d="M' + (CB.x0 * t1).toFixed(0) + ' ' + b.toFixed(0) + 'H' + (1200 - (1200 - CB.x1) * t1).toFixed(0) + '" stroke="#000" stroke-opacity=".5" stroke-width="' + (8 - k * 2) + '"/>';
      }
    }
    return s + '<path d="M0 0H1200L' + CB.x1 + ' ' + CB.y0 + 'H' + CB.x0 + 'Z" fill="url(#' + p + 'csh)"/>';
  }
  /* o: { seed, base, mort, kind: stone|plaster|wood, floor: stone|wood, ceil: beam|vault, bg: Hotspot-Id der Wände, light: [x, y, r, Farbe], dark } */
  function chamber(p, o) {
    var w = CB.x1 - CB.x0, h = CB.y1 - CB.y0, back;
    if (o.kind === 'rock') { var rr = A.rng(o.seed + 5); back = '<rect x="' + CB.x0 + '" y="' + CB.y0 + '" width="' + w + '" height="' + h + '" fill="' + rgbK(o.base, 4) + '"/>'; for (var i2 = 0; i2 < 14; i2++) { var bx = CB.x0 + rr() * w, by = CB.y0 + rr() * h, br = 30 + rr() * 80; back += '<path d="M' + (bx - br).toFixed(0) + ' ' + by.toFixed(0) + 'l' + (br * 0.6).toFixed(0) + ' -' + (br * 0.5).toFixed(0) + 'l' + (br * 0.9).toFixed(0) + ' ' + (br * 0.1).toFixed(0) + 'l' + (br * 0.5).toFixed(0) + ' ' + (br * 0.6).toFixed(0) + 'l-' + (br * 0.8).toFixed(0) + ' ' + (br * 0.3).toFixed(0) + 'Z" fill="' + rgbK(o.base, (rr() - 0.5) * 36) + '" opacity=".8"/>'; } back = '<clipPath id="' + p + 'bkc"><rect x="' + CB.x0 + '" y="' + CB.y0 + '" width="' + w + '" height="' + h + '"/></clipPath><g clip-path="url(#' + p + 'bkc)">' + back + '</g><rect x="' + CB.x0 + '" y="' + CB.y0 + '" width="' + w + '" height="' + h + '" fill="url(#tex-stone)"/>'; }
    else if (o.kind === 'stone') back = '<g transform="translate(' + CB.x0 + ' ' + CB.y0 + ') scale(.6)">' + stones(p + 'bk', 0, 0, w / 0.6, h / 0.6, o.seed, o.base, o.vr || 24, o.mort) + '</g><rect x="' + CB.x0 + '" y="' + CB.y0 + '" width="' + w + '" height="' + h + '" fill="url(#tex-stone)" opacity=".8"/>';
    else if (o.kind === 'wood') back = '<rect x="' + CB.x0 + '" y="' + CB.y0 + '" width="' + w + '" height="' + h + '" fill="' + rgbK(o.base, 6) + '"/><rect x="' + CB.x0 + '" y="' + CB.y0 + '" width="' + w + '" height="' + h + '" fill="url(#tex-woodv)"/>' + (function () { var t = ''; for (var x = CB.x0 + 40; x < CB.x1; x += 40) t += '<path d="M' + x + ' ' + CB.y0 + 'V' + CB.y1 + '" stroke="#000" stroke-opacity=".3" stroke-width="2"/>'; return t; })();
    else back = '<rect x="' + CB.x0 + '" y="' + CB.y0 + '" width="' + w + '" height="' + h + '" fill="' + rgbK(o.base, 8) + '"/><rect x="' + CB.x0 + '" y="' + CB.y0 + '" width="' + w + '" height="' + h + '" fill="url(#tex-plaster)"/><rect x="' + CB.x0 + '" y="' + (CB.y1 - 60) + '" width="' + w + '" height="60" fill="#000" opacity=".15"/>';
    var L = o.light || [600, 300, 520, '#ffb35a'];
    var defs = '<defs><linearGradient id="' + p + 'sdL" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".62"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient>' +
      '<linearGradient id="' + p + 'sdR" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".62"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient>' +
      '<linearGradient id="' + p + 'fsh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset=".5" stop-color="#000" stop-opacity=".15"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></linearGradient>' +
      '<linearGradient id="' + p + 'csh" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset="1" stop-color="#000" stop-opacity=".75"/></linearGradient>' +
      '<radialGradient id="' + p + 'lit" cx="' + (L[0] / 1200).toFixed(3) + '" cy="' + (L[1] / 800).toFixed(3) + '" r="' + (L[2] / 1200).toFixed(3) + '" gradientTransform="translate(' + (L[0] / 1200).toFixed(3) + ' ' + (L[1] / 800).toFixed(3) + ') scale(1 1.5) translate(-' + (L[0] / 1200).toFixed(3) + ' -' + (L[1] / 800).toFixed(3) + ')"><stop offset="0" stop-color="' + L[3] + '" stop-opacity=".28"/><stop offset=".6" stop-color="' + L[3] + '" stop-opacity=".06"/><stop offset="1" stop-color="' + L[3] + '" stop-opacity="0"/></radialGradient></defs>';
    return defs + '<g class="hs bg" data-hs="' + o.bg + '">' + ceilPersp(p, o) + sideWall(p, -1, o) + sideWall(p, 1, o) + back +
      '<rect x="' + CB.x0 + '" y="' + CB.y0 + '" width="' + w + '" height="' + h + '" fill="#000" opacity="' + (o.backDark || 0.12) + '"/>' + floorPersp(p, o) + '</g>' +
      '<g pointer-events="none" stroke="#000" stroke-opacity=".5" fill="none"><path d="M0 0L' + CB.x0 + ' ' + CB.y0 + 'V' + CB.y1 + 'L0 800M1200 0L' + CB.x1 + ' ' + CB.y0 + 'V' + CB.y1 + 'L1200 800" stroke-width="5"/><path d="M' + CB.x0 + ' ' + CB.y1 + 'H' + CB.x1 + '" stroke-width="6"/></g>';
  }
  function chamberLight(p, dark) { return '<rect width="1200" height="800" fill="url(#' + p + 'lit)" pointer-events="none" style="mix-blend-mode:screen"/>' + (dark ? '<rect width="1200" height="800" fill="#05040a" opacity="' + dark + '" pointer-events="none"/>' : ''); }
  // Durchgang in der Seitenwand (s0/s1: Tiefe, top: Höhe von oben 0…1)
  function sideDoorD(side, s0, s1, top) { return sidePoly(side, s0, s1, top, 1); }
  // Schild für den Wechsel in einen anderen Raum (n = Wandnummer im Level)
  function exitSign(n, label, x, y, dir) {
    var w = Math.max(150, label.length * 13 + 66), arrow = {
      l: 'M-6-12-18 0-6 12M-18 0h22', r: 'M6-12 18 0 6 12M18 0h-22', u: 'M-12 6 0-6 12 6M0-6v20', d: 'M-12-6 0 6 12-6M0 6v-20', f: 'M-12 4 0-8 12 4M-12 14 0 2 12 14'
    }[dir || 'f'];
    return hs('go-' + n, 'Gehe: ' + label, '<g transform="translate(' + x + ' ' + y + ')" class="exit-sign"><rect x="' + (-w / 2) + '" y="-26" width="' + w + '" height="52" rx="26" fill="#120c10" opacity=".78" stroke="#ffe3a1" stroke-width="3"/>' +
      '<g transform="translate(' + (-w / 2 + 30) + ' 0)"><path d="' + arrow + '" stroke="#ffe3a1" stroke-width="4.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>' +
      '<text x="' + (-w / 2 + 54) + '" y="8" font-family="Nunito, sans-serif" font-weight="900" font-size="22" fill="#ffe3a1">' + label + '</text></g>');
  }
  // Pergamentseite für Bücher (lines: [Text, Größe, kursiv?, Farbe])
  function bookPage(head, lines, extra) {
    var s = '<svg viewBox="0 0 520 340" aria-hidden="true"><rect x="6" y="6" width="508" height="328" rx="10" fill="#5a3a1e"/><path d="M16 18h236v306H16ZM268 18h236v306H268Z" fill="#efe4c8"/><path d="M16 18h236v306H16ZM268 18h236v306H268Z" fill="url(#tex-plaster)" opacity=".6"/>' +
      '<path d="M260 14v316" stroke="#7a5a30" stroke-width="4"/><path d="M240 18v306M280 18v306" stroke="#000" stroke-opacity=".07" stroke-width="22"/>' +
      (head ? '<text x="134" y="56" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-weight="800" font-size="20" fill="#3a2414">' + head + '</text><path d="M60 68h148" stroke="#8a6a3a" stroke-width="2"/>' : '');
    var y = head ? 98 : 56, col = 0;
    (lines || []).forEach(function (L) {
      if (L === '|') { col = 1; y = 56; return; }
      var x = col ? 386 : 134, sz = L[1] || 17;
      s += '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-family="Fraunces, Georgia, serif"' + (L[2] ? ' font-style="italic"' : '') + ' font-size="' + sz + '" fill="' + (L[3] || '#2a2440') + '">' + L[0] + '</text>';
      y += sz * 1.55;
    });
    return s + (extra || '') + '</svg>';
  }
  function bookArt(x, y, s, col, rot) {
    return '<g transform="translate(' + x + ' ' + y + ') rotate(' + (rot || 0) + ') scale(' + s + ')"><path d="M-46-8 0-16 46-8 46 6 0-2-46 6Z" fill="#efe4c8" stroke="#7a5a30" stroke-width="2"/><path d="M-50 4 0-4 50 4 50 12 0 4-50 12Z" fill="' + col + '" stroke="#1e120a" stroke-width="2"/><path d="M0-16V4" stroke="#7a5a30" stroke-width="2"/><g stroke="#8a7a5a" stroke-width="1.5"><path d="M-38-6l30-5M-36 0l28-5M8-11l30 5M8-5l28 5"/></g></g>';
  }
  function doorPanel(x, y, w, h, p) { // Holztür mit Beschlägen (Vorderansicht)
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="6" fill="url(#' + p + 'wood)" stroke="#1a0e06" stroke-width="5"/><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="6" fill="url(#tex-woodv)"/>' +
      '<g stroke="#2a1a0e" stroke-width="3" opacity=".6">' + [1, 2, 3].map(function (k) { return '<path d="M' + (x + w * k / 4) + ' ' + y + 'v' + h + '"/>'; }).join('') + '</g>' +
      '<g fill="url(#' + p + 'iron)"><rect x="' + x + '" y="' + (y + h * 0.18) + '" width="' + w * 0.8 + '" height="14" rx="3"/><rect x="' + x + '" y="' + (y + h * 0.74) + '" width="' + w * 0.8 + '" height="14" rx="3"/></g>';
  }
  function arch(x, y, w, h) { return 'M' + (x - w / 2) + ' ' + (y + h) + 'V' + (y + w / 2) + 'A' + w / 2 + ' ' + w / 2 + ' 0 0 1 ' + (x + w / 2) + ' ' + (y + w / 2) + 'V' + (y + h) + 'Z'; }
  function barrel(x, y, s) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><path d="M-50-70c-16 40-16 100 0 140h100c16-40 16-100 0-140Z" fill="#6a4426" stroke="#2a1a0e" stroke-width="4"/><path d="M-50-70c-16 40-16 100 0 140h100c16-40 16-100 0-140Z" fill="url(#tex-woodv)"/>' +
      '<path d="M-60-36h120M-60 36h120" stroke="#3a3e48" stroke-width="9"/><ellipse cy="-70" rx="50" ry="12" fill="#5a3a1e" stroke="#2a1a0e" stroke-width="4"/></g>';
  }
  function crate(x, y, s, k) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><rect x="-55" y="-55" width="110" height="110" fill="' + (k ? '#8a6238' : '#7a5530') + '" stroke="#2a1a0e" stroke-width="4"/><rect x="-55" y="-55" width="110" height="110" fill="url(#tex-wood)"/>' +
      '<path d="M-55-55 55 55M-55-55h110v110h-110Z" stroke="#4a2e16" stroke-width="8" fill="none"/></g>';
  }
  function sack(x, y, s) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><path d="M-46 50c-14-40-10-80 6-100l-8-16h96l-8 16c16 20 20 60 6 100Z" fill="#b89a6a" stroke="#5a4426" stroke-width="4"/><path d="M-46 50c-14-40-10-80 6-100l-8-16h96l-8 16c16 20 20 60 6 100Z" fill="url(#tex-fabric)"/><path d="M-36-50h72" stroke="#5a4426" stroke-width="6"/></g>';
  }

  /* ================= Level 1: Die Zelle ================= */
  var ZWALL = [100, 102, 116], ZMORT = '#2a2a34';
  function zelleTuer() {
    var p = 'z0-', f = F();
    return scene(p, 'Zelle – Blick zur Tür', '',
      '<g class="hs bg" data-hs="wandZ">' + stones(p + 'c', 0, 0, 1200, 620, 11, ZWALL, 26, ZMORT) + '</g>' +
      '<rect width="1200" height="620" fill="url(#' + p + 'shade)" pointer-events="none"/>' +
      floor(p, 620, 600) + straw(3, 80, 640, 1040) +
      // Ketten an der Wand
      hs('kette', 'Ketten an der Wand', '<circle cx="190" cy="250" r="14" fill="none" stroke="#3a3e48" stroke-width="7"/>' + chain(190, 272, 9) + '<path d="M168 440a22 14 0 1 0 44 0a22 14 0 1 0-44 0" fill="none" stroke="#5a5e68" stroke-width="8"/>' +
        '<circle cx="1010" cy="250" r="14" fill="none" stroke="#3a3e48" stroke-width="7"/>' + chain(1010, 272, 7)) +
      // Türrahmen
      '<path d="M410 640V170q0-34 34-34h312q34 0 34 34v470" fill="#1a1a22" stroke="#4a4a56" stroke-width="18"/>' +
      '<g data-if="zoffen"><rect x="430" y="150" width="340" height="490" fill="#0e0c12"/><rect x="430" y="150" width="340" height="490" fill="url(#' + p + 'tglow)"/>' + torch(700, 330, p) + '<path d="M430 640 520 520h160l90 120" fill="#2a2228"/>' + exitSign(4, 'Kerkergang', 600, 470, 'f') + '</g>' +
      hs('tuer', 'Schwere Zellentür',
        '<g' + (f.zoffen ? ' class="door-open"' : '') + '><rect x="430" y="150" width="340" height="490" rx="6" fill="url(#' + p + 'wood)" stroke="#1a0e06" stroke-width="5"/>' +
        '<g stroke="#2a1a0e" stroke-width="4" opacity=".7"><path d="M498 150v490M566 150v490M634 150v490M702 150v490"/></g>' +
        '<g fill="url(#' + p + 'iron)"><rect x="430" y="380" width="340" height="22"/><rect x="430" y="560" width="340" height="22"/></g>' +
        '<g fill="#22272e">' + [450, 520, 600, 680, 750].map(function (x) { return '<circle cx="' + x + '" cy="391" r="5"/><circle cx="' + x + '" cy="571" r="5"/>'; }).join('') + '</g></g>', ' data-if="!zoffen"') +
      hs('gitter', 'Gitterfenster in der Tür – hinausschauen',
        '<rect x="510" y="196" width="180" height="128" rx="10" fill="#1a1210"/><rect x="510" y="196" width="180" height="128" rx="10" fill="url(#' + p + 'tglow)"/>' +
        '<g data-if="!keyZ"><path d="M620 240v20" stroke="#5a3a1a" stroke-width="3"/><circle cx="620" cy="268" r="9" fill="none" stroke="url(#' + p + 'brass)" stroke-width="4"/><path d="M620 277v16M616 287h8" stroke="url(#' + p + 'brass)" stroke-width="4"/></g>' +
        '<g fill="url(#' + p + 'iron)">' + [540, 575, 610, 645].map(function (x) { return '<rect x="' + x + '" y="196" width="12" height="128" rx="5"/>'; }).join('') + '<rect x="510" y="252" width="180" height="10" rx="4"/></g>' +
        '<rect x="510" y="196" width="180" height="128" rx="10" fill="none" stroke="#2a2a30" stroke-width="10"/>', ' data-if="!zoffen"') +
      hs('schloss', 'Türschloss mit großem Schlüsselloch',
        '<rect x="700" y="430" width="50" height="86" rx="10" fill="url(#' + p + 'iron)" stroke="#1b2028" stroke-width="3"/><circle cx="725" cy="462" r="9" fill="#0e0c12"/><path d="M721 466h8l3 26h-14Z" fill="#0e0c12"/>', ' data-if="!zoffen"') +
      // Eimer
      hs('eimer', 'Holzeimer', '<path d="M920 590l14 80h92l14-80Z" fill="url(#' + p + 'wood)" stroke="#1a0e06" stroke-width="4"/><path d="M924 612h112M930 650h100" stroke="url(#' + p + 'iron)" stroke-width="7"/><ellipse cx="980" cy="590" rx="60" ry="12" fill="#2a1a10" stroke="#1a0e06" stroke-width="4"/><path d="M926 590c0-60 108-60 108 0" stroke="#3a3e48" stroke-width="5" fill="none"/>'));
  }
  function zellePritsche() {
    var p = 'z1-', f = F();
    return scene(p, 'Zelle – Pritsche', '<linearGradient id="z1-blanket" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6a6a78"/><stop offset="1" stop-color="#3e3e4a"/></linearGradient>',
      '<g class="hs bg" data-hs="wandZ">' + stones(p + 'c', 0, 0, 1200, 620, 23, ZWALL, 26, ZMORT) + '</g>' +
      '<rect width="1200" height="620" fill="url(#' + p + 'shade)" pointer-events="none"/>' + floor(p, 620, 600) + straw(8, 60, 650, 400) +
      // Strichliste
      hs('striche', 'In die Wand geritzte Striche',
        '<rect x="300" y="120" width="620" height="230" fill="transparent"/>' +
        A.sym('sonne', 330, 170, 2.2, '#d8d2c4', 2.2) + tally(370, 148, 7) +
        A.sym('mond', 650, 170, 2.2, '#d8d2c4', 2.2) + tally(690, 148, 4) +
        A.sym('stern', 330, 290, 2.2, '#d8d2c4', 2.2) + tally(370, 268, 9)) +
      // Regalbrett mit Becher
      '<g pointer-events="none"><rect x="960" y="300" width="170" height="14" rx="3" fill="url(#' + p + 'wood)"/><path d="M975 314l20 30M1115 314l-20 30" stroke="#3a2414" stroke-width="6"/>' +
      '<path d="M1000 300v-40h36v40" fill="url(#' + p + 'iron)" stroke="#1b2028" stroke-width="3"/><path d="M1036 268c14 0 14 22 0 22" stroke="#4a525e" stroke-width="5" fill="none"/></g>' +
      // Pritsche
      '<g filter="url(#' + p + 'sh)" pointer-events="none"><rect x="160" y="470" width="880" height="40" rx="6" fill="url(#' + p + 'wood)" stroke="#1a0e06" stroke-width="4"/>' +
      '<path d="M190 510v120M1010 510v120" stroke="#3a2414" stroke-width="22" stroke-linecap="round"/><path d="M180 520h-20v-140M1020 520h20v-140" stroke="url(#' + p + 'iron)" stroke-width="8" fill="none"/></g>' +
      hs('matratze', 'Strohmatratze',
        '<path d="M176 476c0-40 20-56 60-56h740c40 0 50 20 50 56Z" fill="#b89a5a" stroke="#6a5226" stroke-width="4"/>' +
        '<g stroke="#8a6e36" stroke-width="3" opacity=".7">' + [300, 420, 540, 660, 780, 900].map(function (x) { return '<path d="M' + x + ' 424v50"/>'; }).join('') + '</g>' +
        '<path d="M200 440c40-30 120-34 160-6 0 22-120 30-160 6Z" fill="#d8c79a" stroke="#8a6e36" stroke-width="3"/>' +
        '<g data-if="!loeffel"><path d="M372 470l70-14" stroke="#9aa4b2" stroke-width="6" stroke-linecap="round"/><ellipse cx="452" cy="455" rx="14" ry="8" fill="#9aa4b2" transform="rotate(-12 452 455)"/></g>') +
      hs('decke', 'Wolldecke',
        '<path d="M620 432c40-14 340-14 380 0l20 50c-60 22-360 22-420 0Z" fill="url(#z1-blanket)" stroke="#22222c" stroke-width="4"/>' +
        '<path d="M640 446c60 8 300 8 360 0M630 466c70 10 320 10 380 0" stroke="#b03a3a" stroke-width="6" fill="none"/>' +
        '<path data-if="!faden" d="M1004 474c14 10 10 30 26 40" stroke="#d8d2c4" stroke-width="3" fill="none" stroke-linecap="round"/>') +
      // Ratte unter der Pritsche
      hs('ratte', 'Kleine Ratte unter der Pritsche', '<g class="bob" style="animation-duration:2s"><ellipse cx="700" cy="610" rx="34" ry="18" fill="#5a5a66"/><circle cx="672" cy="600" r="14" fill="#5a5a66"/><circle cx="664" cy="588" r="7" fill="#8a7a86"/><circle cx="666" cy="600" r="3" fill="#111"/><path d="M732 612c30 6 40 18 60 10" stroke="#8a7a86" stroke-width="4" fill="none" stroke-linecap="round"/></g>'));
  }
  function zelleFenster() {
    var p = 'z2-', f = F();
    var sky = '';
    var r = A.rng(4); for (var i = 0; i < 14; i++) sky += '<circle cx="' + (520 + r() * 160).toFixed(0) + '" cy="' + (90 + r() * 110).toFixed(0) + '" r="' + (1 + r() * 1.5).toFixed(1) + '" fill="#fff" class="twinkle d' + (i % 3) + '"/>';
    return scene(p, 'Zelle – Fensterwand', '<linearGradient id="z2-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a1030"/><stop offset="1" stop-color="#2a3a6a"/></linearGradient>',
      '<g class="hs bg" data-hs="wandZ">' + stones(p + 'c', 0, 0, 1200, 620, 37, ZWALL, 26, ZMORT) + '</g>' +
      '<rect width="1200" height="620" fill="url(#' + p + 'shade)" pointer-events="none"/>' + floor(p, 620, 600) +
      // Mondlicht
      '<path d="M520 220h160L980 800H300Z" fill="url(#' + p + 'moon)" pointer-events="none"/>' +
      hs('fenster', 'Kleines vergittertes Fenster',
        '<rect x="500" y="70" width="200" height="160" rx="12" fill="#1a1a24"/><rect x="510" y="80" width="180" height="140" rx="8" fill="url(#z2-sky)"/>' + sky +
        '<circle cx="640" cy="120" r="24" fill="#fbf1d0"/><circle cx="650" cy="114" r="22" fill="url(#z2-sky)" opacity=".0"/>' +
        '<g fill="url(#' + p + 'iron)">' + [545, 585, 625, 665].map(function (x) { return '<rect x="' + x + '" y="80" width="10" height="140" rx="4"/>'; }).join('') + '</g>' +
        '<rect x="490" y="226" width="220" height="16" rx="4" fill="#6a6a78"/>') +
      hs('taube', 'Taube auf dem Fenstersims',
        '<g class="bob" style="animation-duration:2.6s"><ellipse cx="560" cy="210" rx="28" ry="18" fill="#9aa0b0"/><circle cx="584" cy="196" r="12" fill="#a8aebe"/><path d="M594 196l10 3-10 3Z" fill="#e0a04a"/><circle cx="588" cy="193" r="2.5" fill="#111"/><path d="M534 206l-22 10 22 4Z" fill="#7a8090"/><path d="M548 200c10-8 22-6 30 0" stroke="#6a7a9a" stroke-width="3" fill="none"/></g>') +
      // Spinnweben
      '<g stroke="#d8d8e8" stroke-width="1.5" fill="none" opacity=".35" pointer-events="none"><path d="M0 0l140 120M0 60l120 60M60 0l80 120"/><path d="M30 30q30 0 40 30M60 60q40-6 56 30M14 70q30-10 50 10"/><path d="M1200 0l-130 110M1200 70l-110 40M1140 0l-70 110"/><path d="M1170 30q-30 4-36 30M1130 60q-40 0-50 30"/></g>' +
      // Truhe
      '<g filter="url(#' + p + 'sh)" pointer-events="none"><rect x="420" y="480" width="360" height="170" rx="12" fill="url(#' + p + 'wood)" stroke="#1a0e06" stroke-width="5"/>' +
      '<path d="M420 530h360" stroke="#1a0e06" stroke-width="5"/><g fill="url(#' + p + 'iron)"><rect x="440" y="480" width="22" height="170"/><rect x="738" y="480" width="22" height="170"/></g></g>' +
      '<g data-if="truhe"><path d="M420 480l30-90h300l30 90Z" fill="#4a2e16" stroke="#1a0e06" stroke-width="5"/><rect x="440" y="484" width="320" height="40" fill="#1a0e08"/></g>' +
      hs('truhe', 'Truhe mit Zahlenschloss',
        '<g data-if="!truhe"><path d="M420 480c0-50 360-50 360 0Z" fill="#5a3a1e" stroke="#1a0e06" stroke-width="5"/><rect x="556" y="500" width="88" height="54" rx="8" fill="url(#' + p + 'brass)" stroke="#6b3d08" stroke-width="3"/>' +
        [0, 1, 2].map(function (i) { return '<rect x="' + (566 + i * 24) + '" y="512" width="20" height="30" rx="3" fill="#2a1a0e"/>'; }).join('') + '</g>' +
        '<g data-if="truhe&!haken"><path d="M560 500c-20-30 10-46 30-30v40" stroke="#9aa4b2" stroke-width="7" fill="none" stroke-linecap="round"/></g>' +
        '<rect x="420" y="430" width="360" height="220" fill="transparent"/>'));
  }
  function zelleMauer() {
    var p = 'z3-', f = F();
    return scene(p, 'Zelle – Mauer', '',
      '<g class="hs bg" data-hs="wandZ">' + stones(p + 'c', 0, 0, 1200, 620, 51, ZWALL, 26, ZMORT) + '</g>' +
      '<rect width="1200" height="620" fill="url(#' + p + 'shade)" pointer-events="none"/>' + floor(p, 620, 600) + straw(15, 640, 660, 500) +
      // Kreidezeichnung einer Burg
      hs('zeichnung', 'Kritzelei an der Wand',
        '<g stroke="#d8d2c4" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".8"><path d="M140 300V200h24v20h22v-20h24v20h22v-20h24v100Z"/><path d="M180 300v-36a16 16 0 0 1 32 0v36"/><path d="M256 200v-50l40 18-40 14"/></g>' +
        '<path d="M120 330c40-10 80 4 140 0" stroke="#d8d2c4" stroke-width="3" opacity=".7" fill="none"/>') +
      // loser Stein
      '<g data-if="stein"><rect x="560" y="330" width="130" height="70" rx="8" fill="#0e0c12"/><path d="M590 370c12-8 34-8 46 0" stroke="#3a3a44" stroke-width="3" fill="none"/></g>' +
      hs('stein', 'Lockerer Stein in der Mauer',
        '<g data-if="!stein"><rect x="556" y="326" width="138" height="78" rx="10" fill="#7a7c8a" stroke="#d8d2c4" stroke-width="2" stroke-dasharray="4 6"/><path d="M570 336h110" stroke="#fff" stroke-opacity=".15" stroke-width="3"/>' +
        '<g fill="#b8b4a8" opacity=".8"><circle cx="560" cy="350" r="3"/><circle cx="690" cy="380" r="3"/><circle cx="600" cy="404" r="2.5"/><circle cx="650" cy="324" r="2.5"/></g></g>' +
        '<g data-if="stein"><g transform="rotate(-8 625 366)"><rect x="596" y="352" width="56" height="24" rx="4" fill="#efe4c8"/><path d="M604 360h40M604 368h30" stroke="#8a7a5a" stroke-width="2"/></g></g>') +
      // Krug und Schale (Deko)
      '<g filter="url(#' + p + 'sh)" pointer-events="none"><path d="M880 560c-30 0-34 80 0 90h60c34-10 30-90 0-90Z" fill="#a8603a" stroke="#4a2414" stroke-width="4"/><path d="M890 560v-20h40v20" fill="#a8603a" stroke="#4a2414" stroke-width="4"/><path d="M940 576c30 0 30 50 0 50" stroke="#4a2414" stroke-width="6" fill="none"/></g>' +
      // Rattenloch
      hs('loch', 'Rattenloch', '<path d="M240 620v-34a34 34 0 0 1 68 0v34Z" fill="#0e0c12"/><circle cx="262" cy="600" r="4" fill="#ffd27a" class="twinkle"/><circle cx="284" cy="600" r="4" fill="#ffd27a" class="twinkle"/>'));
  }
  function viewGitter() {
    var p = 'zg-', f = F();
    var defs = '<radialGradient id="zg-tg" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffb35a" stop-opacity=".6"/><stop offset="1" stop-color="#ff8a2a" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="zg-iron" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2a2f38"/><stop offset=".5" stop-color="#8a929e"/><stop offset="1" stop-color="#22272e"/></linearGradient>' +
      '<linearGradient id="zg-brass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe9b0"/><stop offset=".45" stop-color="#d09a2e"/><stop offset="1" stop-color="#6b3d08"/></linearGradient>';
    return A.vOpen('Blick durchs Türgitter', defs) +
      '<g class="hs bg" data-hs="gang">' + stones('zgc', 0, 0, 1200, 800, 71, [120, 104, 96], 24, '#3a2a24') + '</g>' +
      '<path d="M0 560H1200V800H0Z" fill="#3a3036"/><path d="M0 560H1200" stroke="#1a1416" stroke-width="8"/>' +
      '<circle cx="860" cy="260" r="320" fill="url(#zg-tg)" class="flicker" pointer-events="none"/>' +
      '<g pointer-events="none" transform="translate(860 300) scale(1.4) translate(-860 -300)">' + torch(860, 300, p).replace(/url\(#zg-tglow\)/g, 'url(#zg-tg)') + '</g>' +
      // Holzbalken mit Haken und Schlüsselbund
      '<rect x="380" y="140" width="520" height="36" rx="6" fill="#5a3a1e" stroke="#2a1a0e" stroke-width="4" pointer-events="none"/>' +
      '<path d="M560 176v34c0 16 22 16 22 0" stroke="#2a2a30" stroke-width="7" fill="none" pointer-events="none"/>' +
      hsx('bund', 'Schlüsselbund am Haken im Gang',
        '<g data-if="!keyZ"><circle cx="572" cy="236" r="26" fill="none" stroke="url(#zg-brass)" stroke-width="7"/>' +
        '<g stroke="url(#zg-brass)" stroke-width="7" stroke-linecap="round"><path d="M560 258l-16 60M560 300l-10 4M554 312l-10 4"/><path d="M584 258l14 70M598 316l10 0M594 300l10 0"/></g>' +
        '<circle cx="572" cy="236" r="60" fill="transparent"/></g>') +
      // Hocker des Wärters
      '<g pointer-events="none"><rect x="200" y="470" width="150" height="20" rx="4" fill="#6a4426"/><path d="M214 490l-10 80M336 490l10 80M275 490v80" stroke="#4a2e16" stroke-width="12"/></g>' +
      // Gitterstäbe im Vordergrund
      '<g pointer-events="none"><rect x="0" y="0" width="1200" height="60" fill="#1a0e06"/><rect x="0" y="740" width="1200" height="60" fill="#1a0e06"/>' +
      [150, 400, 650, 900].map(function (x) { return '<rect x="' + (x + 40) + '" y="0" width="44" height="800" rx="18" fill="url(#zg-iron)"/>'; }).join('') +
      '<rect x="0" y="380" width="1200" height="34" rx="12" fill="url(#zg-iron)"/><rect width="1200" height="800" fill="none" stroke="#1a0e06" stroke-width="80"/></g>' +
      '<g data-if="angelOut" pointer-events="none"><path d="M520 800C520 600 560 400 572 300" stroke="#d8d2c4" stroke-width="3" fill="none"/></g>' +
      A.vClose();
  }

  function actZcell(id) {
    var f = F(), sel = A.sel;
    switch (id) {
      case 'wandZ': if (sel) return A.useFail(); A.say('Kalter, feuchter Stein. Mit den Pfeilen links und rechts drehst du dich in der Zelle um.'); return;
      case 'kette': if (sel) return A.useFail(); A.say('Rostige Ketten. Zum Glück hängt hier niemand mehr dran.'); return;
      case 'eimer': if (sel) return A.useFail(); A.say('Ein leerer Eimer. Besser nicht genauer hineinschauen.'); return;
      case 'tuer': if (f.zoffen) return goZ(4); if (sel === 'zschluessel') return actZ('schloss'); if (sel) return A.useFail(); A.say('Die Tür ist aus dicken Eichenbohlen. Oben ist ein Gitterfenster, rechts ein Schloss.'); return;
      case 'schloss':
        if (sel === 'zschluessel') { f.zoffen = true; A.unsel(); A.sfx.open(); A.renderRoom(null); A.say('Der Schlüssel dreht sich knirschend – die Zellentür schwingt auf! Behalte den Schlüssel lieber.'); return; }
        if (sel) return A.useFail();
        A.say(f.keyZ ? 'Der große Schlüssel vom Bund müsste hier passen.' : 'Ein großes Schlüsselloch. Durchs Gitterfenster siehst du draußen einen Schlüsselbund hängen – unerreichbar.'); return;
      case 'gitter':
        if (sel && sel !== 'angel') return A.useFail();
        A.goView('gitter', f.keyZ ? 'Der Haken ist leer.' : sel === 'angel' ? 'Mit der Angel in der Hand: Tippe auf den Schlüsselbund!' : null); return;
      case 'gang': if (sel) return A.useFail(); A.say('Ein Gang mit einer Fackel. Niemand zu sehen.'); return;
      case 'bund':
        if (f.keyZ) return;
        if (sel === 'angel') {
          A.take('angel'); f.angelOut = true; A.update(); A.tone(700, 0.3, 'triangle', 0.05, 0, 1200);
          setTimeout(function () { f.keyZ = true; f.angelOut = false; A.update(); A.give('zschluessel'); A.say('Du wirfst die Angel durchs Gitter – der Haken greift den Ring. Ganz langsam ziehst du den Bund herein. Geschafft!'); }, 700);
          return;
        }
        if (sel) return A.useFail();
        A.say('Viel zu weit weg für deinen Arm. Mit einem Haken an einer Schnur könntest du ihn angeln …'); return;
      case 'striche': if (sel) return A.useFail(); A.addNote('striche'); A.sfx.look(); A.say('Ein früherer Gefangener hat Striche gezählt – neben jeder Gruppe ein Zeichen: Sonne, Mond und Stern.'); return;
      case 'matratze':
        if (sel) return A.useFail();
        if (!f.loeffel) { f.loeffel = true; A.update(); A.give('loeffel'); A.say('Unter dem Stroh steckt ein alter Blechlöffel.'); return; }
        A.say('Die Matratze piekst. Sonst ist da nichts mehr.'); return;
      case 'decke':
        if (sel) return A.useFail();
        if (!f.faden) { f.faden = true; A.update(); A.give('faden'); A.say('An der Ecke hängt ein loser Faden. Du ziehst – und hast eine lange, feste Schnur.'); return; }
        A.say('Eine kratzige Wolldecke.'); return;
      case 'ratte': if (sel) return A.useFail(); A.tone(1800, 0.05, 'square', 0.03); A.tone(2100, 0.05, 'square', 0.03, 0.08); A.say('Fiep! Die Ratte schaut dich neugierig an und knabbert weiter.'); return;
      case 'fenster': if (sel) return A.useFail(); A.say('Das Fenster ist winzig und vergittert. Der Mond scheint herein.'); return;
      case 'taube': if (sel) return A.useFail(); A.tone(400, 0.25, 'sine', 0.05, 0, 330); A.say('Gurr! Die Taube plustert sich auf. Hinaus fliegen kann nur sie.'); return;
      case 'truhe':
        if (!f.truhe) {
          if (sel) return A.useFail();
          A.wheels({
            key: 'truheZ', count: 3, n: 10, title: 'Zahlenschloss der Truhe', intro: 'Drei Zahlenräder aus Messing. Daneben ist ein Mond, eine Sonne und ein Stern eingraviert – in genau dieser Reihenfolge.',
            render: digit, label: digit, solution: [4, 7, 9], okMsg: 'Klack! Der Deckel springt auf.',
            heads: [A.symSvg('mond'), A.symSvg('sonne'), A.symSvg('stern')].map(function (s) { return '<span class="wheel-head">' + s + '</span>'; }),
            idea: function () { return A.S.notes.indexOf('striche') >= 0 ? 'Über der Pritsche stehen Strichlisten mit Sonne, Mond und Stern. Zähl die Striche bei jedem Zeichen – und stelle sie in der Reihenfolge Mond, Sonne, Stern ein.' : 'Neben den Rädern sind Mond, Sonne und Stern eingraviert. Irgendwo in der Zelle hat jemand bei genau diesen Zeichen etwas gezählt.'; },
            done: function () { f.truhe = true; A.save(); A.renderRoom(null); A.say('In der Truhe liegt ein gebogener Eisenhaken.'); }
          });
          return;
        }
        if (!f.haken) { f.haken = true; A.update(); A.give('haken'); A.say('Ein Eisenhaken – spitz und gebogen wie ein Angelhaken.'); return; }
        if (sel) return A.useFail();
        A.say('Die Truhe ist leer.'); return;
      case 'zeichnung': if (sel) return A.useFail(); A.say('Jemand hat die Burg gezeichnet. Unter dem Turm ist ein Strich – wie ein Gang unter der Erde?'); return;
      case 'loch': if (sel) return A.useFail(); A.say('Zwei Augen blinzeln aus dem Loch. Hier wohnt wohl die Ratte.'); return;
      case 'stein':
        if (f.stein) { A.addNote('zettelZ'); A.say('Auf dem Zettel steht: „Die Truhe will erst den Mond, dann die Sonne, dann die Sterne. – B.“'); return; }
        if (sel === 'loeffel') { f.stein = true; A.take('loeffel'); A.update(); A.sfx.open(); A.addNote('zettelZ'); A.say('Du kratzt den Mörtel weg und ziehst den Stein heraus. Dahinter steckt ein gerollter Zettel: „Die Truhe will erst den Mond, dann die Sonne, dann die Sterne. – B.“'); return; }
        if (sel) return A.useFail();
        A.say('Der Stein wackelt. Der Mörtel bröckelt – mit etwas Hartem könntest du ihn herauskratzen.'); return;
    }
  }
  function hintZcell(f, seen) {
    if (!f.keyZ) {
      if (!A.has('angel')) {
        if (!f.loeffel || !f.faden) return ['bett', 'Auf der Pritsche liegt mehr, als man denkt. Mit den Pfeilen links und rechts drehst du dich um.', 'Dreh dich zur Pritsche. Tippe die Matratze und die Decke an.'];
        if (!f.truhe) {
          if (!f.stein) return ['stein', 'In einer Mauer sitzt ein lockerer Stein. Du brauchst etwas Hartes zum Kratzen.', 'Dreh dich zur Mauer, wähle den Löffel und tippe auf den lockeren Stein.'];
          return seen('striche') ? ['truhe2', 'Der Zettel nennt die Reihenfolge, die Striche über der Pritsche die Zahlen.', 'Mond = 4, Sonne = 7, Stern = 9: Stelle die Truhe auf 4 – 7 – 9.'] : ['striche', 'Über der Pritsche hat jemand Striche in die Wand geritzt – neben Sonne, Mond und Stern.', 'Zähl die Striche: Mond 4, Sonne 7, Stern 9. Die Truhe öffnest du mit 4 – 7 – 9.'];
        }
        if (!f.haken) return ['haken', 'Die Truhe ist offen.', 'Tippe in die offene Truhe und nimm den Haken.'];
        return ['angel', 'Faden und Haken – daraus lässt sich etwas basteln.', 'Wähle unten den Faden und tippe dann auf den Haken.'];
      }
      return ['fish', 'Der Schlüssel hängt draußen im Gang.', 'Tippe auf das Gitterfenster der Tür, wähle die Angel und tippe auf den Schlüsselbund.'];
    }
    return ['doorZ', 'Jetzt hast du den Zellenschlüssel.', 'Wähle den Zellenschlüssel und tippe auf das Schloss der Tür.'];
  }

  /* ---------- Level 1: weitere Räume im Zellentrakt ---------- */
  var ZO = { base: ZWALL, mort: ZMORT, kind: 'stone', ceil: 'vault', floor: 'stone', bg: 'wandZ' };
  function zo(seed, extra) { var o = {}; for (var k in ZO) o[k] = ZO[k]; o.seed = seed; for (var j in extra || {}) o[j] = extra[j]; return o; }
  function gangNord() {
    var p = 'z4-', st = '';
    for (var i = 0; i < 8; i++) { var y = 520 - i * 30, w = 236 - i * 14; st += '<rect x="' + (600 - w / 2) + '" y="' + (y - 30) + '" width="' + w + '" height="30" fill="rgb(' + (64 - i * 6) + ',' + (60 - i * 6) + ',' + (66 - i * 6) + ')"/><path d="M' + (600 - w / 2) + ' ' + (y - 30) + 'h' + w + '" stroke="#9a96a0" stroke-opacity="' + (0.35 - i * 0.04).toFixed(2) + '" stroke-width="3"/>'; }
    var bars = ''; for (var x = 494; x <= 706; x += 26) bars += '<rect x="' + (x - 5) + '" y="236" width="10" height="284" rx="4" fill="url(#' + p + 'iron)"/>';
    return scene(p, 'Kerkergang – Blick zur Treppe', '',
      chamber(p, zo(301, { light: [600, 300, 640, '#ffb060'] })) +
      '<path d="' + arch(600, 230, 240, 290) + '" fill="#0c0a0e" stroke="#3a3a46" stroke-width="14"/>' + '<g pointer-events="none">' + st + '<rect x="480" y="230" width="240" height="120" fill="#000" opacity=".5"/></g>' +
      hs('gtor', 'Gittertor vor der Treppe nach oben', '<g>' + bars + '<rect x="484" y="300" width="232" height="10" fill="url(#' + p + 'iron)"/><rect x="484" y="450" width="232" height="10" fill="url(#' + p + 'iron)"/>' +
        '<g transform="translate(600 400)"><path d="M-14-16v-12a14 14 0 0 1 28 0v12" stroke="#3a3e48" stroke-width="6" fill="none"/><rect x="-22" y="-18" width="44" height="40" rx="6" fill="url(#' + p + 'brass)" stroke="#6b3d08" stroke-width="3"/><circle cy="0" r="5" fill="#2a1a0e"/></g></g>') +
      torch(395, 300, p) + torch(805, 300, p) +
      hs('hakenG', 'Leerer Haken an der Wand', '<path d="M760 396h40" stroke="#2a2a30" stroke-width="8" stroke-linecap="round"/><path d="M780 400v16c0 10 14 10 14 0" stroke="#3a3e48" stroke-width="5" fill="none"/>') +
      // Hocker mit Becher
      '<g pointer-events="none" filter="url(#' + p + 'sh)"><path d="M820 640h120l-10 16H830Z" fill="#6a4426" stroke="#2a1a0e" stroke-width="3"/><path d="M836 656l-12 80M924 656l12 80M880 656v80" stroke="#4a2e16" stroke-width="10"/></g>' +
      hs('becher', 'Becher auf dem Hocker', '<path d="M862 640l-4-36h30l-4 36Z" fill="#8a8a96" stroke="#2a2a34" stroke-width="3"/><path d="M888 612c12 0 12 18 0 18" stroke="#2a2a34" stroke-width="4" fill="none"/>') +
      // links: Tür zur Wärterkammer (offen, warmes Licht)
      '<path d="' + sideDoorD(-1, 0.9, 2.2, 0.36) + '" fill="#3a2414"/><path d="' + sideDoorD(-1, 1.05, 2.05, 0.4) + '" fill="#ffb35a" opacity=".55"/><path d="' + sideDoorD(-1, 0.9, 1.3, 0.36) + '" fill="url(#' + p + 'wood)" stroke="#1a0e06" stroke-width="3"/>' +
      exitSign(7, 'Wärterkammer', 175, 560, 'l') +
      // rechts: offene Zellentür
      '<path d="' + sideDoorD(1, 0.9, 2.2, 0.36) + '" fill="#0e0c12" stroke="#4a4a56" stroke-width="8"/>' +
      exitSign(0, 'Zelle', 1040, 560, 'r') +
      chamberLight(p));
  }
  function gangSued() {
    var p = 'z5-', f = F();
    var boltCol = { rot: '#b8352c', schwarz: '#1a1a20', weiss: '#ece6d6', gruen: '#3f8a4a', gelb: '#e0b23a' };
    var bolts = ''; ['gelb', 'rot', 'weiss', 'gruen', 'schwarz'].forEach(function (c, i) {
      var xx = sideX(-1, 1.35), y = sideY(-1, xx, 0.46 + i * 0.1);
      bolts += '<rect x="' + (xx - 28) + '" y="' + (y - 5) + '" width="46" height="10" rx="4" fill="url(#' + p + 'iron)"/><circle cx="' + (xx + 18) + '" cy="' + y + '" r="8" fill="' + boltCol[c] + '" stroke="#000" stroke-width="2"/>';
    });
    var bars = ''; for (var s = 1.0; s <= 2.1; s += 0.22) { var bx = sideX(1, s); bars += '<path d="M' + bx.toFixed(0) + ' ' + sideY(1, bx, 0.36).toFixed(0) + 'L' + bx.toFixed(0) + ' ' + sideY(1, bx, 1).toFixed(0) + '" stroke="#5a626e" stroke-width="' + (9 - s * 2).toFixed(1) + '"/>'; }
    return scene(p, 'Kerkergang – Südende', '',
      chamber(p, zo(313, { light: [600, 280, 520, '#ff9a4a'] })) +
      // Rückwand: Nische mit Wasserlache und Ring
      '<path d="' + arch(600, 250, 180, 270) + '" fill="#000" opacity=".35"/>' + torch(600, 300, p) +
      '<g pointer-events="none"><circle cx="460" cy="430" r="16" fill="none" stroke="#3a3e48" stroke-width="7"/>' + chain(460, 450, 3) + '</g>' +
      // Bodenplatte
      hs('platte', 'Große Bodenplatte', '<g' + (f.doorZ ? ' class="door-open"' : '') + '><path d="M500 600h200l34 90H466Z" fill="#6a6670" stroke="#22222a" stroke-width="5"/><path d="M500 600h200l34 90H466Z" fill="url(#tex-stone)"/>' +
        '<path d="M560 620l20 30-10 26M650 612l-14 40" stroke="#111" stroke-width="2.5" fill="none" opacity=".6"/><path d="M590 640l20 20M610 640l-20 20" stroke="#d8d2c4" stroke-width="3" opacity=".35"/>' +
        '<path d="M470 692h258" stroke="#000" stroke-width="5" opacity=".5"/></g>') +
      // links: Tür zur Vorratskammer mit fünf Riegeln
      '<path d="' + sideDoorD(-1, 0.9, 2.2, 0.36) + '" fill="#140c08" stroke="#3a3a46" stroke-width="8"/>' +
      '<g data-if="!vorrat">' + hs('riegel', 'Vorratskammer: Tür mit fünf bunten Riegeln', '<path d="' + sideDoorD(-1, 0.9, 2.2, 0.36) + '" fill="url(#' + p + 'wood)"/><path d="' + sideDoorD(-1, 0.9, 2.2, 0.36) + '" fill="url(#tex-woodv)"/>' + bolts) + '</g>' +
      '<g data-if="vorrat"><path d="' + sideDoorD(-1, 0.9, 1.25, 0.36) + '" fill="url(#' + p + 'wood)" stroke="#1a0e06" stroke-width="3"/>' + exitSign(9, 'Vorratskammer', 180, 560, 'l') + '</g>' +
      // rechts: Nachbarzelle
      '<path d="' + sideDoorD(1, 0.9, 2.2, 0.36) + '" fill="#0e0c12" stroke="#4a4a56" stroke-width="8"/>' +
      '<g data-if="!nachbar">' + hs('ntuer', 'Gittertür der Nachbarzelle', '<path d="' + sideDoorD(1, 0.9, 2.2, 0.36) + '" fill="#1a1820" opacity=".6"/>' + bars +
        '<rect x="' + (sideX(1, 1.5) - 16) + '" y="' + (sideY(1, sideX(1, 1.5), 0.64)).toFixed(0) + '" width="30" height="44" rx="6" fill="url(#' + p + 'iron)" stroke="#1b2028" stroke-width="2"/>') + '</g>' +
      '<g data-if="nachbar">' + exitSign(6, 'Nachbarzelle', 1030, 560, 'r') + '</g>' +
      chamberLight(p));
  }
  function nachbarZelle() {
    var p = 'z6-', f = F(), up = P().mat;
    return scene(p, 'Nachbarzelle', '<linearGradient id="z6-moon" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe0ff" stop-opacity=".3"/><stop offset="1" stop-color="#cfe0ff" stop-opacity="0"/></linearGradient>',
      chamber(p, zo(331, { light: [640, 220, 500, '#9fb8ff'], backDark: 0.2 })) +
      '<rect x="580" y="200" width="110" height="80" rx="8" fill="#0a1030" stroke="#3a3a46" stroke-width="10"/><g fill="url(#' + p + 'iron)">' + [605, 635, 665].map(function (x) { return '<rect x="' + x + '" y="200" width="7" height="80"/>'; }).join('') + '</g>' +
      '<path d="M580 280h110L860 800H360Z" fill="url(#z6-moon)" pointer-events="none"/>' +
      // Kritzelei an der linken Wand
      hs('kritzel', 'Kritzelei an der Wand', '<g stroke="#d8d2c4" stroke-width="3" fill="none" opacity=".75" stroke-linecap="round"><path d="M70 330l150 40M70 420l150 20"/><path d="M110 360v40M160 372v40" /><path d="M196 380l16 20M212 380l-16 20" stroke="#e86a5a"/></g>') +
      // Pritsche
      '<g filter="url(#' + p + 'sh)" pointer-events="none"><path d="M380 560h440l30 30H350Z" fill="url(#' + p + 'wood)" stroke="#1a0e06" stroke-width="4"/><path d="M370 590v90M830 590v90" stroke="#3a2414" stroke-width="18"/></g>' +
      '<g data-if="!tagebuch">' + hs('tagebuch', 'Kleines Buch unter der Matratze', bookArt(600, 572, 1.1, '#5a2a1a', -4), up ? '' : ' data-if="never"') + '</g>' +
      hs('matratze2', 'Strohmatratze', up ? '<g transform="rotate(-14 380 560)"><path d="M380 560c0-30 20-44 50-44h330c30 0 40 16 40 44Z" fill="#a8905a" stroke="#6a5226" stroke-width="4"/></g><path d="M370 470c-20 30-14 70 10 90" stroke="#6a5226" stroke-width="6" fill="none"/>'
        : '<path d="M372 566c0-34 20-48 56-48h344c36 0 48 18 48 48Z" fill="#b89a5a" stroke="#6a5226" stroke-width="4"/><g stroke="#8a6e36" stroke-width="3" opacity=".7">' + [480, 580, 680, 760].map(function (x) { return '<path d="M' + x + ' 522v40"/>'; }).join('') + '</g>') +
      straw(41, 360, 690, 480) +
      hs('kerze1', 'Kerzenstummel', '<rect x="900" y="640" width="14" height="22" rx="3" fill="#efe4c8"/><ellipse cx="907" cy="664" rx="16" ry="5" fill="#5a4a3a"/>') +
      exitSign(5, 'Kerkergang', 600, 750, 'd') + chamberLight(p, 0.15));
  }
  function waerterTisch() {
    var p = 'z7-', f = F();
    return scene(p, 'Wärterkammer – Tisch', '',
      chamber(p, { seed: 341, base: [168, 150, 120], kind: 'plaster', floor: 'wood', ceil: 'beam', bg: 'wandZ', light: [600, 380, 520, '#ffc070'] }) +
      // Dienstplan an der Wand
      hs('dienst', 'Dienstplan an der Wand', '<g transform="rotate(2 460 270)"><rect x="400" y="220" width="120" height="150" fill="#efe4c8" stroke="#8a7a5a" stroke-width="2"/><circle cx="460" cy="228" r="5" fill="#b8352c"/>' + [250, 270, 290, 310, 330, 350].map(function (y) { return '<path d="M412 ' + y + 'h' + (60 + (y % 40)) + '" stroke="#5a4a3a" stroke-width="3"/>'; }).join('') + '</g>') +
      // Schlüsselbrett, leer
      '<g pointer-events="none"><rect x="640" y="250" width="160" height="40" rx="4" fill="url(#' + p + 'wood)" stroke="#2a1a0e" stroke-width="3"/>' + [665, 700, 735, 770].map(function (x) { return '<path d="M' + x + ' 270v16" stroke="#2a2a30" stroke-width="5"/>'; }).join('') + '</g>' +
      // Tisch
      '<g filter="url(#' + p + 'sh)" pointer-events="none"><path d="M360 560h480l40 40H320Z" fill="#7a5230" stroke="#2a1a0e" stroke-width="4"/><path d="M360 560h480l40 40H320Z" fill="url(#tex-wood)"/><rect x="320" y="600" width="560" height="18" fill="#4a2e16"/><path d="M350 618v120M850 618v120" stroke="#3a2414" stroke-width="22"/></g>' +
      hs('lampe', 'Öllampe auf dem Tisch', '<g data-if="!lampe"><path d="M560 572c-30 0-34-22 0-28h40c34 6 30 28 0 28Z" fill="url(#' + p + 'brass)" stroke="#6b3d08" stroke-width="3"/><path d="M600 552c20-4 30 4 34 12" stroke="#6b3d08" stroke-width="5" fill="none"/><path d="M568 544c0-30 32-30 32 0" fill="#e8f0f8" opacity=".35" stroke="#8a96a6" stroke-width="2"/><path d="M584 536v10" stroke="#2a1a0e" stroke-width="3"/></g>') +
      hs('brot', 'Brotlaib', '<path d="M420 578c0-24 70-30 90-6 4 10-6 16-20 16h-50c-14 0-20-4-20-10Z" fill="#c8883a" stroke="#6a3a10" stroke-width="3"/><path d="M440 566l10-8M462 562l10-8M484 562l10-6" stroke="#8a4a14" stroke-width="3"/>') +
      hs('wuerfel', 'Würfelbecher', '<path d="M700 584l-6-46h44l-6 46Z" fill="#5a2a1a" stroke="#2a0e06" stroke-width="3"/><rect x="744" y="566" width="18" height="18" rx="3" fill="#efe4c8" stroke="#5a4a3a" stroke-width="2" transform="rotate(12 753 575)"/><circle cx="753" cy="575" r="2.5" fill="#2a1a0e"/>') +
      // Tür zum Gang (rechts)
      '<path d="' + sideDoorD(1, 0.9, 2.2, 0.36) + '" fill="#1a1410"/><path d="' + sideDoorD(1, 0.9, 1.3, 0.36) + '" fill="url(#' + p + 'wood)" stroke="#1a0e06" stroke-width="3"/>' +
      exitSign(4, 'Kerkergang', 1030, 560, 'r') +
      chamberLight(p));
  }
  function waerterBett() {
    var p = 'z8-', f = F(), open = f.nlade;
    return scene(p, 'Wärterkammer – Bett', '',
      chamber(p, { seed: 353, base: [168, 150, 120], kind: 'plaster', floor: 'wood', ceil: 'beam', bg: 'wandZ', light: [380, 360, 520, '#ffc070'] }) +
      // Fenster
      '<rect x="680" y="220" width="120" height="110" rx="6" fill="#0a1030" stroke="#4a3a2a" stroke-width="10"/><path d="M740 220v110M680 275h120" stroke="#4a3a2a" stroke-width="6"/><circle cx="770" cy="248" r="12" fill="#fbf1d0" opacity=".8"/>' +
      // Bett
      '<g filter="url(#' + p + 'sh)" pointer-events="none"><path d="M560 500h300v140H560Z" fill="#6a4426" stroke="#2a1a0e" stroke-width="4"/><path d="M540 600h360l40 60H500Z" fill="#7a5230" stroke="#2a1a0e" stroke-width="4"/>' +
      '<path d="M520 610c20-30 360-30 400 0l20 50H500Z" fill="#6a7a9a" stroke="#2a3040" stroke-width="3"/><path d="M520 610c20-30 360-30 400 0l20 50H500Z" fill="url(#tex-fabric)"/><ellipse cx="600" cy="596" rx="60" ry="18" fill="#efe4c8" stroke="#8a7a5a" stroke-width="2"/></g>' +
      hs('mantelW', 'Mantel des Wärters am Haken', '<path d="M940 300h30" stroke="#2a2a30" stroke-width="8" stroke-linecap="round"/><path d="M950 300c-30 30-40 160-26 280h80c10-120 0-250-54-280Z" fill="#3a4a3a" stroke="#1a241a" stroke-width="3"/><path d="M950 300c-30 30-40 160-26 280h80c10-120 0-250-54-280Z" fill="url(#tex-fabric)"/>') +
      // Nachttisch mit Schublade
      '<g filter="url(#' + p + 'sh)" pointer-events="none"><rect x="320" y="540" width="150" height="140" fill="#5a3a1e" stroke="#2a1a0e" stroke-width="4"/><rect x="320" y="540" width="150" height="140" fill="url(#tex-wood)"/><path d="M310 540h170" stroke="#2a1a0e" stroke-width="8"/></g>' +
      '<g pointer-events="none"><rect x="370" y="496" width="14" height="36" rx="3" fill="#efe4c8"/><ellipse cx="377" cy="534" rx="18" ry="6" fill="#6a5a3a"/></g>' +
      hs('nlade', 'Schublade im Nachttisch', (open ? '<rect x="334" y="560" width="122" height="44" fill="#140a04"/><path d="M334 560h122l14 26H320Z" fill="#4a2e16"/><g transform="translate(372 576)" data-if="!feuerstein"><path d="M-14 6l8-14 16 2 6 12-12 6Z" fill="#6a6a74" stroke="#2a2a30" stroke-width="2"/><rect x="14" y="-2" width="26" height="10" rx="3" fill="url(#' + p + 'iron)"/></g>' : '') +
        '<g transform="translate(0 ' + (open ? 26 : 0) + ')"><rect x="334" y="560" width="122" height="44" rx="3" fill="#6a4426" stroke="#2a1a0e" stroke-width="3"/><rect x="334" y="560" width="122" height="44" rx="3" fill="url(#tex-wood)"/><circle cx="395" cy="582" r="7" fill="url(#' + p + 'brass)"/></g>') +
      hs('nachttopf', 'Krug unter dem Bett', '<path d="M800 700c-20 0-22-40 0-44h40c22 4 20 44 0 44Z" fill="#a8603a" stroke="#4a2414" stroke-width="3"/>') +
      exitSign(4, 'Kerkergang', 600, 750, 'd') + chamberLight(p));
  }
  function vorratKammer() {
    var p = 'z9-', f = F(), k = P().sack || 0, lit = A.has('oellampe2');
    var sk = [[760, 590, 0], [850, 600, 1], [805, 520, 2]].map(function (s, i) {
      var moved = i < k, dx = moved ? (i === 0 ? -120 : 160) : 0, dy = moved ? 60 : 0;
      return '<g transform="translate(' + dx + ' ' + dy + ')' + (moved ? ' rotate(' + (i ? 12 : -10) + ' ' + s[0] + ' ' + s[1] + ')' : '') + '">' + sack(s[0], s[1], 0.9) + '</g>';
    }).join('');
    return scene(p, 'Vorratskammer', '<radialGradient id="z9-lamp" cx=".5" cy=".75" r=".65"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset=".5" stop-color="#000" stop-opacity=".35"/><stop offset="1" stop-color="#000" stop-opacity=".88"/></radialGradient>',
      chamber(p, zo(367, { light: [600, 620, 560, '#ffc070'], backDark: 0.25 })) +
      // Regal mit Vorräten an der Rückwand
      '<g pointer-events="none"><rect x="340" y="240" width="520" height="14" fill="#5a3a1e"/><rect x="340" y="360" width="520" height="14" fill="#5a3a1e"/>' +
      [370, 430, 500, 560, 640, 700, 780].map(function (x, i) { return '<path d="M' + x + ' 240c-14 0-16-40 0-44h22c16 4 14 44 0 44Z" fill="' + ['#a8603a', '#6a7a5a', '#c8a050', '#8a5a3a'][i % 4] + '" stroke="#2a1a0e" stroke-width="2"/>'; }).join('') +
      '<ellipse cx="420" cy="348" rx="46" ry="14" fill="#e8c050" stroke="#8a6a10" stroke-width="3"/><path d="M374 348v-10h92v10" fill="#e8c050"/>' + '</g>' +
      hs('schinken', 'Würste an der Decke', '<path d="M500 120v60M560 110v70M620 120v56" stroke="#5a4a3a" stroke-width="3"/><path d="M490 180c-6 30 4 60 14 60s14-30 6-60Z" fill="#8a3a2a" stroke="#3a120a" stroke-width="2"/><path d="M552 180c-6 36 4 70 14 70s14-36 6-70Z" fill="#9a4a2a" stroke="#3a120a" stroke-width="2"/><path d="M612 176c-6 30 4 54 14 54s14-24 6-54Z" fill="#8a3a2a" stroke="#3a120a" stroke-width="2"/>') +
      hs('faesser', 'Weinfässer', barrel(300, 640, 1.05) + barrel(460, 660, 0.95)) +
      '<g data-if="!brech"><g transform="translate(830 700) rotate(-8)"><path d="M-110 0h200c14 0 20-6 20-16" stroke="#4a4e58" stroke-width="14" stroke-linecap="round" fill="none"/><path d="M-110 0c-10 0-16 6-18 14" stroke="#4a4e58" stroke-width="14" stroke-linecap="round" fill="none"/></g></g>' +
      hs('saecke', 'Kornsäcke', '<g>' + sk + '</g>') +
      hs('brech', 'Brechstange am Boden', '<g transform="translate(830 700) rotate(-8)"><path d="M-110 0h200c14 0 20-6 20-16" stroke="#1b2028" stroke-width="18" stroke-linecap="round" fill="none"/><path d="M-110 0h200c14 0 20-6 20-16" stroke="url(#' + p + 'iron)" stroke-width="11" stroke-linecap="round" fill="none"/><path d="M-110 0c-10 0-16 6-18 14" stroke="url(#' + p + 'iron)" stroke-width="11" stroke-linecap="round" fill="none"/></g>', ' data-if="' + (k >= 3 ? '!brech' : 'never') + '"') +
      hs('ratteV', 'Ratte zwischen den Fässern', '<g class="bob" style="animation-duration:1.8s"><ellipse cx="380" cy="740" rx="26" ry="13" fill="#5a5a66"/><circle cx="356" cy="734" r="10" fill="#5a5a66"/><circle cx="351" cy="731" r="2.5" fill="#111"/><path d="M404 744c24 4 30 14 46 8" stroke="#8a7a86" stroke-width="3" fill="none"/></g>') +
      exitSign(5, 'Kerkergang', 600, 750, 'd') +
      (lit ? '<rect width="1200" height="800" fill="url(#z9-lamp)" pointer-events="none"/>' : '<rect width="1200" height="800" fill="#000" opacity=".9" pointer-events="none"/>'));
  }
  function boltSvg(c) { return '<svg viewBox="0 0 120 60" width="96" height="48" aria-hidden="true"><rect x="6" y="22" width="92" height="16" rx="6" fill="#7d8796" stroke="#1b2028" stroke-width="3"/><rect x="74" y="14" width="10" height="32" rx="3" fill="#4a525e"/><circle cx="100" cy="30" r="17" fill="' + c + '" stroke="#000" stroke-width="3"/><ellipse cx="94" cy="23" rx="6" ry="3" fill="#fff" opacity=".4"/></svg>'; }
  function riegelPuzzle() {
    var COL = [['gelb', 'Gelb', '#e0b23a'], ['rot', 'Rot', '#b8352c'], ['weiss', 'Weiß', '#ece6d6'], ['gruen', 'Grün', '#3f8a4a'], ['schwarz', 'Schwarz', '#22222a']];
    var SOL = ['rot', 'schwarz', 'weiss'], got = [];
    var html = '<div class="pz"><p>Fünf Riegel mit bunten Knäufen. Schiebst du sie in der falschen Reihenfolge zurück, schnappen alle wieder zu.</p><div class="pz-row" style="flex-direction:column;align-items:stretch;gap:8px">' +
      COL.map(function (c, i) { return '<button class="pz-btn wide" type="button" data-b="' + i + '"' + (i ? '' : ' data-focus') + ' aria-label="Riegel mit ' + c[1] + 'em Knauf">' + boltSvg(c[2]) + '<span>' + c[1] + '</span></button>'; }).join('') +
      '</div>' + A.pzHelpHtml(true) + '<div class="pz-status" aria-live="polite"></div></div>';
    A.openModal('Riegel der Vorratskammer', html, {
      onOpen: function (b) {
        var reset = function () { got = []; A.$$('[data-b]', b).forEach(function (n) { n.classList.remove('on'); n.disabled = false; }); };
        A.pzReset(b, reset);
        A.pzHelp(b, 'riegel', A.S.notes.indexOf('riegel') >= 0 ? 'Im Tagebuch steht: „Erst das Blut, dann die Nacht, zuletzt der Schnee.“ Blut ist rot, die Nacht schwarz, Schnee weiß.' : 'Der Wärter murmelt dabei einen Spruch. Vielleicht hat jemand ihn belauscht und aufgeschrieben – in einer Zelle?', function () {
          var nx = SOL[got.length]; if (!nx) return null; var i = COL.map(function (c) { return c[0]; }).indexOf(nx);
          return { node: A.$('[data-b="' + i + '"]', b), text: 'Als Nächstes: der ' + COL[i][1].toLowerCase() + 'e Riegel.' };
        });
        b.addEventListener('click', function (e) {
          var t = e.target.closest('[data-b]'); if (!t || t.disabled) return;
          var c = COL[+t.getAttribute('data-b')][0];
          if (c === SOL[got.length]) {
            got.push(c); t.classList.add('on'); t.disabled = true; A.tone(260 + got.length * 80, 0.12, 'square', 0.04);
            if (got.length === SOL.length) A.solved('Klack, klack, klack – die Tür der Vorratskammer ist offen!', function () { F().vorrat = true; A.save(); A.renderRoom(null); A.say('Die Tür der Vorratskammer schwingt auf. Drinnen ist es stockdunkel.'); });
            else A.status('Der Riegel gleitet zurück.');
          } else { A.tone(120, 0.3, 'sawtooth', 0.05, 0, 70); reset(); A.status('Rrratsch! Alle Riegel schnappen wieder zu.', 'bad'); }
        });
      }
    });
  }
  function tagebuch() {
    A.book({
      title: 'Tagebuch eines Gefangenen', intro: 'Ein kleines, fleckiges Buch. Die Schrift ist krakelig.',
      pages: [
        { svg: bookPage('Tag 3', [['Der Wärter holt jeden', 16, 1], ['Abend Wein aus der', 16, 1], ['Vorratskammer.', 16, 1], ['Dabei murmelt er vor', 16, 1], ['sich hin, wie ein Gebet.', 16, 1], '|', ['Ich habe gelauscht:', 16, 1], ['„Erst das Blut,', 19, 1, '#5a1410'], ['dann die Nacht,', 19, 1, '#14141a'], ['zuletzt der Schnee.“', 19, 1, '#4a4a5a'], ['Was meint er nur?', 16, 1]]) },
        { svg: bookPage('Tag 9', [['Am Ende des Gangs liegt', 16, 1], ['eine große Platte. Wenn', 16, 1], ['der Wärter darüber geht,', 16, 1], ['klingt es hohl.', 16, 1], '|', ['Mit einem Eisen könnte', 16, 1], ['ich sie anheben. Die Wachen', 16, 1], ['lassen ihr Werkzeug immer', 16, 1], ['bei den Vorräten liegen.', 16, 1]]) },
        { svg: bookPage('Tag 12', [['Heute Nacht!', 22, 1, '#5a1410'], ['Ich schreibe alles auf,', 16, 1], ['damit der Nächste', 16, 1], ['es leichter hat.', 16, 1], '|', ['(Der Rest der Seite', 15, 1, '#7a6a5a'], ['ist herausgerissen.)', 15, 1, '#7a6a5a']], '<path d="M268 220l30 12 20-10 26 14 30-8 24 12 40-6 40 10 26-8V324H268Z" fill="#5a3a1e"/>') }
      ],
      onPage: function (k) { if (k === 0) A.addNote('riegel'); if (k === 1) A.addNote('platte'); }
    });
  }
  function goZ(n) {
    var f = F();
    if (n === 9 && !A.has('oellampe2')) { A.sfx.err(); A.say('Du schaust in die Vorratskammer: stockdunkel! Ohne Licht stolperst du über jedes Fass.'); return; }
    A.goWall(n, 1, n === 4 && !P().gang ? (P().gang = 1, 'Der Kerkergang. Links liegt die Wärterkammer, hinten führt eine Treppe nach oben – hinter einem Gittertor.') : null);
  }
  function actZ(id, n) {
    var f = F(), sel = A.sel;
    switch (id) {
      case 'go': if (sel) A.unsel(); goZ(n); return;
      case 'gtor': if (sel) return A.useFail(); A.sfx.err(); A.say('Ein dickes Vorhängeschloss. Von oben hörst du Stimmen – die Nachtführung. Da kommst du nicht unbemerkt hinauf.'); return;
      case 'hakenG': if (sel) return A.useFail(); A.say('Hier hing der Schlüsselbund, den du geangelt hast.'); return;
      case 'becher': if (sel) return A.useFail(); A.say('Ein Becher mit kaltem Kräutertee. Der Wärter ist wohl nur kurz weg.'); return;
      case 'platte':
        if (sel === 'brech') { A.take('brech'); A.tone(120, 0.5, 'sawtooth', 0.05, 0, 80); A.openDoor('doorZ'); return; }
        if (sel) return A.useFail();
        A.tone(180, 0.1, 'sine', 0.05); A.tone(180, 0.1, 'sine', 0.05, 0.15);
        A.say(A.S.notes.indexOf('platte') >= 0 ? 'Tock, tock – es klingt hohl! Mit einem Eisen könntest du die Platte anheben.' : 'Eine große Steinplatte. Als du darauf trittst, klingt es merkwürdig hohl.'); return;
      case 'riegel': if (sel) return A.useFail(); riegelPuzzle(); return;
      case 'ntuer':
        if (sel === 'zschluessel') { A.take('zschluessel'); f.nachbar = true; A.sfx.open(); A.renderRoom(null); A.say('Der Zellenschlüssel passt auch hier! Die Gittertür der Nachbarzelle quietscht auf.'); return; }
        if (sel) return A.useFail();
        A.say('Die Nachbarzelle ist leer und abgeschlossen. Das Schloss sieht genauso aus wie an deiner Zelle.'); return;
      case 'kritzel': if (sel) return A.useFail(); A.say('Eine Skizze vom Gang: hinten ein Quadrat mit einem roten Kreuz. Darunter Wellenlinien – wie ein Tunnel.'); return;
      case 'matratze2':
        if (sel) return A.useFail();
        if (!P().mat) { P().mat = 1; A.save(); A.tone(200, 0.2, 'sine', 0.03); A.renderRoom(null); A.say('Du hebst die Matratze an – darunter liegt ein kleines Buch!'); return; }
        A.say('Nur Stroh und Staub.'); return;
      case 'tagebuch': if (sel) return A.useFail(); A.sfx.look(); tagebuch(); return;
      case 'kerze1': if (sel) return A.useFail(); A.say('Ein abgebrannter Kerzenstummel. Hier hat jemand nachts geschrieben.'); return;
      case 'dienst': if (sel) return A.useFail(); A.say('Dienstplan: „Gernot – Nachtwache. Nicht vergessen: Wein holen!“'); return;
      case 'lampe': if (sel) return A.useFail(); f.lampe = true; A.update(); A.give('oellampe'); A.say('Eine Öllampe. Es ist noch Öl drin, aber der Docht ist kalt.'); return;
      case 'brot': if (sel) return A.useFail(); A.say('Altes Brot – hart wie ein Ziegelstein.'); return;
      case 'wuerfel': if (sel) return A.useFail(); var w = 1 + Math.floor(Math.random() * 6); A.tone(900, 0.04, 'square', 0.03); A.tone(700, 0.04, 'square', 0.03, 0.08); A.say('Du würfelst: eine ' + w + '. ' + (w === 6 ? 'Glück gehabt!' : 'Na ja.')); return;
      case 'mantelW': if (sel) return A.useFail(); A.say('Ein dicker Wollmantel. In der Tasche: ein paar Krümel. Mehr nicht.'); return;
      case 'nachttopf': if (sel) return A.useFail(); A.say('Ein Tonkrug. Leer, zum Glück.'); return;
      case 'nlade':
        if (sel) return A.useFail();
        if (!f.nlade) {
          if (!P().nruck) { P().nruck = 1; A.save(); A.tone(140, 0.12, 'sawtooth', 0.04); A.say('Die Schublade klemmt. Noch einmal ziehen!'); return; }
          f.nlade = true; A.save(); A.tone(200, 0.18, 'sawtooth', 0.04, 0, 120); A.renderRoom(null); A.say('Ruck! In der Schublade liegen ein Feuerstein und ein Stück Stahl.'); return;
        }
        if (!f.feuerstein) { f.feuerstein = true; A.update(); A.give('feuerstein'); A.say('Feuerstein und Stahl – damit macht man Funken.'); return; }
        A.say('Die Schublade ist leer.'); return;
      case 'schinken': if (sel) return A.useFail(); A.say('Würste und Schinken. Es riecht köstlich – aber jetzt ist keine Zeit zum Naschen.'); return;
      case 'faesser': if (sel) return A.useFail(); A.tone(110, 0.25, 'sine', 0.05); A.say('Bonk. Die Fässer sind voll Wein. Viel zu schwer.'); return;
      case 'ratteV': if (sel) return A.useFail(); A.tone(1800, 0.05, 'square', 0.03); A.say('Fiep! Auch hier wohnt eine Ratte. Die hat es gut.'); return;
      case 'saecke':
        if (sel) return A.useFail();
        var k = P().sack || 0;
        if (k < 3) { P().sack = k + 1; A.save(); A.tone(150, 0.2, 'sawtooth', 0.04, 0, 100); A.renderRoom(null); A.say(k === 0 ? 'Uff! Du ziehst den ersten Sack zur Seite.' : k === 1 ? 'Noch ein Sack … dahinter liegt etwas aus Eisen!' : 'Der letzte Sack ist weg. Am Boden liegt eine Brechstange!'); return; }
        A.say('Die Säcke liegen jetzt kreuz und quer.'); return;
      case 'brech': if (sel) return A.useFail(); f.brech = true; A.update(); A.give('brech'); A.say('Eine schwere Brechstange – das Eisen aus dem Tagebuch!'); return;
    }
    actZcell(id, n);
  }
  function hintZ(f, seen) {
    if (!f.zoffen) return hintZcell(f, seen);
    if (!f.nachbar) return ['nachbar', 'Im Gang gibt es eine zweite Zellentür. Dein Schlüssel sieht so aus, als würde er überall passen.', 'Geh in den Kerkergang, dreh dich nach Süden, wähle den Zellenschlüssel und tippe auf die Gittertür der Nachbarzelle.'];
    if (!seen('riegel')) return P().mat ? ['buch', 'Unter der Matratze liegt ein Buch.', 'Tippe auf das Buch in der Nachbarzelle und blättere es durch.'] : ['mat', 'Gefangene verstecken Dinge gern dort, wo sie schlafen.', 'Heb in der Nachbarzelle die Matratze an.'];
    if (!f.vorrat) return ['riegel', 'Der Spruch aus dem Tagebuch verrät die Reihenfolge der Riegel.', 'Blut = Rot, Nacht = Schwarz, Schnee = Weiß. Schieb die Riegel an der Vorratskammer in dieser Reihenfolge zurück.'];
    if (!A.has('oellampe2') && !f.brech) {
      if (!f.lampe) return ['lampe', 'In der Vorratskammer ist es stockdunkel. Wo gibt es eine Lampe?', 'In der Wärterkammer steht eine Öllampe auf dem Tisch. Nimm sie mit.'];
      if (!f.feuerstein) return ['stein', 'Die Lampe braucht einen Funken.', 'Dreh dich in der Wärterkammer zum Bett und zieh zweimal an der Schublade im Nachttisch.'];
      return ['licht', 'Kombiniere zwei Dinge aus deinem Beutel.', 'Wähle den Feuerstein und tippe dann auf die Öllampe.'];
    }
    if (!f.brech) return ['sack', 'Hinter den Säcken in der Vorratskammer liegt etwas.', 'Tippe so oft auf die Kornsäcke, bis sie zur Seite gerückt sind, und nimm die Brechstange.'];
    return ['platte', 'Das Tagebuch erzählt von einer hohlen Platte.', 'Geh in den Gang nach Süden, wähle die Brechstange und tippe auf die große Bodenplatte.'];
  }

  /* ================= Level 2: Der Fluchttunnel ================= */
  // Gewölbe in Zentralperspektive: Fluchtpunkt (cx, vy)
  function vault(p, cx, vy, seed) {
    var arch = function (w, top, bot) { return 'M' + (cx - w) + ' ' + bot + 'V' + (top + w * 0.5) + 'A' + w + ' ' + (w * 0.55) + ' 0 0 1 ' + (cx + w) + ' ' + (top + w * 0.5) + 'V' + bot + 'Z'; };
    var s = stones(p + 'vs', 0, 0, 1200, 800, seed, [96, 82, 76], 22, '#2a1e1c');
    // Bogensteine um die Öffnung
    var vs = '';
    for (var j = 0; j <= 14; j++) {
      var a = Math.PI * j / 14, ca = Math.cos(a), sa = Math.sin(a);
      vs += '<path d="M' + (cx - ca * 488).toFixed(0) + ' ' + (70 + 244 - sa * 268).toFixed(0) + 'L' + (cx - ca * 548).toFixed(0) + ' ' + (70 + 244 - sa * 300).toFixed(0) + '" stroke="#2a1e1c" stroke-width="5"/>';
    }
    s += '<path d="' + arch(518, 40, 800) + '" fill="none" stroke="#6a5a52" stroke-width="60"/>' + vs;
    for (var k = 0; k <= 7; k++) {
      var t = k / 7, w = 488 * (1 - t) + 64 * t, top = 70 * (1 - t) + (vy - 60) * t, bot = 800 * (1 - t) + (vy + 60) * t, c = 70 - k * 8;
      s += '<path d="' + arch(w, top, bot) + '" fill="rgb(' + c + ',' + Math.round(c * 0.82) + ',' + Math.round(c * 0.76) + ')" stroke="#140e0e" stroke-width="' + (5 - k * 0.5).toFixed(1) + '"/>';
    }
    s += '<ellipse cx="' + cx + '" cy="' + (vy + 6) + '" rx="54" ry="64" fill="#050304"/>';
    s += '<path d="M' + (cx - 488) + ' 800L' + (cx - 64) + ' ' + (vy + 60) + 'H' + (cx + 64) + 'L' + (cx + 488) + ' 800Z" fill="url(#' + p + 'floor)"/>';
    s += '<g stroke="#000" stroke-opacity=".3" stroke-width="3"><path d="M' + (cx - 250) + ' 800L' + (cx - 32) + ' ' + (vy + 60) + 'M' + (cx + 250) + ' 800L' + (cx + 32) + ' ' + (vy + 60) + 'M' + cx + ' 800V' + (vy + 60) + '"/></g>';
    return s;
  }
  function dark(p) { return '<rect width="1200" height="800" fill="url(#' + p + 'lamp)" pointer-events="none"/>'; }
  function lampDefs(p) { return '<radialGradient id="' + p + 'lamp" cx=".5" cy=".62" r=".7"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset=".45" stop-color="#000" stop-opacity=".2"/><stop offset="1" stop-color="#000" stop-opacity=".9"/></radialGradient>'; }
  function backSign(id, label) {
    return hs(id, label, '<g transform="translate(600 744)"><rect x="-120" y="-30" width="240" height="56" rx="28" fill="#1a1214" opacity=".75" stroke="#ffe3a1" stroke-width="3"/><path d="M-90 -14 -104 0l14 14M-104 0h40" stroke="#ffe3a1" stroke-width="5" fill="none" stroke-linecap="round"/><text x="14" y="9" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="900" font-size="24" fill="#ffe3a1">zurück</text></g>');
  }
  function goSign(id, label, x, y) {
    return hs(id, label, '<g transform="translate(' + x + ' ' + y + ')"><circle r="40" fill="#1a1214" opacity=".7" stroke="#ffe3a1" stroke-width="3"/><path d="M-14-12 0 2 14-12M-14 6 0 20 14 6" stroke="#ffe3a1" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round" transform="rotate(180)"/></g>');
  }
  function tunnel0() {
    var p = 't0-', f = F();
    return scene(p, 'Tunnel – Einstieg', lampDefs(p) + '<linearGradient id="t0-shaft" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe0ff" stop-opacity=".45"/><stop offset="1" stop-color="#cfe0ff" stop-opacity="0"/></linearGradient>',
      '<g class="hs bg" data-hs="wandT">' + vault(p, 640, 400, 3) + '</g>' +
      // Lichtschacht und Leiter
      '<path d="M90 0h170l60 800H40Z" fill="url(#t0-shaft)" pointer-events="none"/>' +
      hs('leiter', 'Leiter nach oben', '<g stroke="#6a4426" stroke-width="14" stroke-linecap="round"><path d="M110 0v720M230 0v720"/></g><g stroke="#8a5a32" stroke-width="10">' + [60, 160, 260, 360, 460, 560, 660].map(function (y) { return '<path d="M116 ' + y + 'h108"/>'; }).join('') + '</g>') +
      // Sims mit Streichhölzern
      '<rect x="860" y="430" width="190" height="20" rx="4" fill="#5a4a46" pointer-events="none"/>' +
      hs('streich', 'Streichholzschachtel auf dem Sims', '<g data-if="!streich"><rect x="900" y="404" width="62" height="28" rx="4" fill="#c8402f" stroke="#5a1a12" stroke-width="3"/><rect x="906" y="410" width="50" height="16" rx="3" fill="#f4e4b0"/><path d="M914 418h34" stroke="#c8402f" stroke-width="3"/></g>') +
      // Laterne am Nagel
      hs('laterne', 'Alte Laterne an einem Nagel', '<g data-if="!laterne"><path d="M1000 260v30" stroke="#2a2a30" stroke-width="5"/><circle cx="1000" cy="258" r="5" fill="#3a3a44"/><path d="M976 300h48l-6 70h-36Z" fill="#2a2a30" stroke="#111" stroke-width="3"/><rect x="984" y="306" width="32" height="56" rx="4" fill="#f4e4b0" opacity=".35"/><path d="M980 290h40l-6 10h-28Z" fill="#3a3a44"/><path d="M986 290c0-24 28-24 28 0" stroke="#3a3a44" stroke-width="4" fill="none"/></g>') +
      // Schaufel
      hs('schaufel', 'Rostige Schaufel', '<g data-if="!schaufel"><path d="M360 470 470 690" stroke="#6a4426" stroke-width="14" stroke-linecap="round"/><path d="M340 440h40" stroke="#6a4426" stroke-width="12" stroke-linecap="round" transform="rotate(64 360 440)"/><path d="M450 660l50 30-30 70-50-20Z" fill="url(#' + p + 'iron)" stroke="#22272e" stroke-width="4"/><circle cx="470" cy="710" r="5" fill="#b5532a" opacity=".7"/></g>') +
      goSign('weiter-1', 'Tiefer in den Tunnel gehen', 640, 520) +
      (f.lamp ? '' : '<g pointer-events="none"><ellipse cx="640" cy="390" rx="90" ry="100" fill="#000" opacity=".6"/></g>'));
  }
  function tunnel1() {
    var p = 't1-', f = F();
    var gate = function (k, x, symn) {
      var y = 300, w = 120;
      return hs('gang-' + k, 'Gang ' + (k === 0 ? 'links' : k === 1 ? 'in der Mitte' : 'rechts') + ' – Zeichen: ' + A.SYM_NAME[symn],
        '<path d="M' + (x - w) + ' 680V' + (y + 60) + 'A' + w + ' ' + (w * 0.9) + ' 0 0 1 ' + (x + w) + ' ' + (y + 60) + 'V680Z" fill="#6a5a58" stroke="#2a1e1c" stroke-width="10"/>' +
        '<path d="M' + (x - w + 26) + ' 680V' + (y + 74) + 'A' + (w - 26) + ' ' + ((w - 26) * 0.9) + ' 0 0 1 ' + (x + w - 26) + ' ' + (y + 74) + 'V680Z" fill="#050304"/>' +
        A.sym(symn, x, y - 20, 2.4, '#e8dcc0', 2.4) +
        (k === 2 ? '<g stroke="#d8d8e8" stroke-width="1.5" opacity=".5" fill="none"><path d="M' + (x - 80) + ' ' + (y + 90) + 'l160 160M' + (x + 80) + ' ' + (y + 90) + 'l-160 160M' + x + ' ' + (y + 70) + 'v200"/><circle cx="' + x + '" cy="' + (y + 170) + '" r="40"/><circle cx="' + x + '" cy="' + (y + 170) + '" r="70"/></g>' : '') +
        (k === 1 ? '<g stroke="#5a86b0" stroke-width="3" fill="none" opacity=".7" class="ripple-x"><path d="M' + (x - 60) + ' 660q15-6 30 0t30 0t30 0t30 0"/></g>' : ''));
    };
    return scene(p, 'Tunnel – Weggabelung', lampDefs(p),
      '<g class="hs bg" data-hs="wandT">' + stones(p + 'c', 0, 0, 1200, 680, 77, [96, 82, 76], 24, '#2a1e1c') + '</g>' +
      '<rect width="1200" height="680" fill="url(#' + p + 'shade)" pointer-events="none"/>' + floor(p, 680, 600) +
      gate(0, 220, 'welle') + gate(1, 600, 'sonne') + gate(2, 980, 'mond') +
      hs('inschrift', 'Eingeritzte Schrift über den Gängen', '<rect x="380" y="40" width="440" height="110" rx="12" fill="#3a2e2c" opacity=".8" stroke="#1a1214" stroke-width="4"/><text x="600" y="88" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-style="italic" font-size="28" fill="#e8dcc0">Wo Wasser rauscht,</text><text x="600" y="126" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-style="italic" font-size="28" fill="#e8dcc0">da geht es weiter.</text>') +
      backSign('zurueck-0', 'Zurück zum Einstieg') + dark(p));
  }
  function tunnel2() {
    var p = 't2-', f = F(), dug = P().dig || 0;
    var rubble = '', r = A.rng(31), tops = [330, 450, 560], topY = tops[Math.min(dug, 2)];
    if (dug < 3) {
      rubble += '<path d="M330 800C360 ' + (topY + 60) + ' 460 ' + topY + ' 640 ' + topY + 'S920 ' + (topY + 60) + ' 950 800Z" fill="#5a4a42"/>';
      for (var i = 0; i < 60; i++) {
        var yy = topY + 10 + r() * (720 - topY), half = (yy - topY) / (800 - topY), xx = 640 + (r() - 0.5) * (200 + half * 560), rr = 16 + r() * 34, k = r() * 46;
        rubble += '<ellipse cx="' + xx.toFixed(0) + '" cy="' + yy.toFixed(0) + '" rx="' + rr.toFixed(0) + '" ry="' + (rr * 0.66).toFixed(0) + '" fill="rgb(' + cl(96 + k) + ',' + cl(84 + k) + ',' + cl(76 + k) + ')" stroke="#2a1e1c" stroke-width="3"/>' +
          '<path d="M' + (xx - rr * 0.5).toFixed(0) + ' ' + (yy - rr * 0.3).toFixed(0) + 'q' + (rr * 0.4).toFixed(0) + ' -' + (rr * 0.25).toFixed(0) + ' ' + (rr * 0.8).toFixed(0) + ' 0" stroke="#fff" stroke-opacity=".12" stroke-width="3" fill="none"/>';
      }
    }
    return scene(p, 'Tunnel – Einsturz', lampDefs(p),
      '<g class="hs bg" data-hs="wandT">' + vault(p, 640, 360, 9) + '</g>' +
      // Stützbalken mit römischen Zahlen
      '<g filter="url(#' + p + 'sh)" pointer-events="none"><rect x="250" y="120" width="56" height="680" fill="url(#' + p + 'wood)" stroke="#2a1a0e" stroke-width="4"/><rect x="980" y="120" width="56" height="680" fill="url(#' + p + 'wood)" stroke="#2a1a0e" stroke-width="4"/></g>' +
      hs('balken', 'Querbalken mit eingeschnitzten Zeichen', '<rect x="220" y="96" width="846" height="58" rx="6" fill="url(#' + p + 'wood)" stroke="#2a1a0e" stroke-width="4"/><text x="643" y="138" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-weight="800" font-size="40" fill="#2a1a0e" opacity="0"> </text><path d="M300 112l8 6M420 130l6-4M520 108l4 8M760 128l8-4M900 114l6 6" stroke="#2a1a0e" stroke-width="3"/>') +
      (dug >= 3 ? '<g pointer-events="none"><ellipse cx="640" cy="420" rx="90" ry="110" fill="#050304"/></g>' : '') +
      hs('geroell', 'Eingestürzter Geröllhaufen', '<g>' + rubble + '</g>', dug >= 3 ? ' data-if="never"' : '') +
      (dug >= 3 ? goSign('weiter-5', 'Weiter zum Wasserlauf', 640, 520) : '') +
      hs('griffAlt', 'Eisengriff im Geröll', '<g transform="translate(560 650) rotate(-18)"><rect x="-50" y="-12" width="100" height="24" rx="10" fill="url(#' + p + 'iron)" stroke="#22272e" stroke-width="3"/><rect x="-14" y="-40" width="28" height="40" rx="6" fill="url(#' + p + 'iron)" stroke="#22272e" stroke-width="3"/></g>', ' data-if="never"') +
      backSign('zurueck-1', 'Zurück zur Weggabelung') + dark(p));
  }
  function tunnel3() {
    var p = 't3-', f = F(), lvl = f.drained ? 1 : 0;
    return scene(p, 'Tunnel – Wasserlauf', lampDefs(p) + '<linearGradient id="t3-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a5a7a" stop-opacity=".9"/><stop offset="1" stop-color="#081a28"/></linearGradient>',
      '<g class="hs bg" data-hs="wandT">' + stones(p + 'c', 0, 0, 1200, 800, 91, [92, 90, 98], 22, '#22222a') + '</g>' +
      '<rect width="1200" height="800" fill="url(#' + p + 'shade)" pointer-events="none"/>' +
      // Treppe nach oben zum Gitter
      '<g pointer-events="none">' + [0, 1, 2, 3, 4, 5].map(function (k) { return '<rect x="' + (640 + k * 50) + '" y="' + (640 - k * 60) + '" width="' + (420 - k * 50) + '" height="60" fill="#5a5660" stroke="#22222a" stroke-width="4"/>'; }).join('') + '</g>' +
      // Gittertor oben rechts
      '<rect x="880" y="120" width="240" height="200" fill="#0a0a12" pointer-events="none"/><circle cx="1000" cy="180" r="60" fill="#cfe0ff" opacity=".15" pointer-events="none"/>' +
      hs('tor', 'Gittertor mit Zahlenschloss',
        '<g' + (f.doorT ? ' class="door-open"' : '') + '><rect x="880" y="120" width="240" height="200" fill="none" stroke="#3a3e48" stroke-width="12"/>' + [910, 950, 990, 1030, 1070].map(function (x) { return '<rect x="' + x + '" y="120" width="12" height="200" rx="4" fill="url(#' + p + 'iron)"/>'; }).join('') +
        '<rect x="880" y="210" width="240" height="12" fill="url(#' + p + 'iron)"/><rect x="958" y="232" width="64" height="50" rx="8" fill="url(#' + p + 'brass)" stroke="#6b3d08" stroke-width="3"/>' + [0, 1, 2].map(function (i) { return '<rect x="' + (966 + i * 18) + '" y="244" width="14" height="26" rx="3" fill="#2a1a0e"/>'; }).join('') + '</g>') +
      // Wasserkanal
      '<g pointer-events="none"><rect x="0" y="' + (lvl ? 700 : 560) + '" width="1200" height="' + (lvl ? 100 : 240) + '" fill="url(#t3-water)" class="water-lvl"/>' +
      '<g stroke="#8ac0e0" stroke-width="3" fill="none" opacity=".5" class="ripple-x"><path d="M60 ' + (lvl ? 730 : 600) + 'q20-8 40 0t40 0M420 ' + (lvl ? 760 : 660) + 'q20-8 40 0t40 0M200 ' + (lvl ? 780 : 720) + 'q20-8 40 0t40 0"/></g></g>' +
      // Schleusenrad
      '<rect x="120" y="230" width="60" height="400" fill="url(#' + p + 'iron)" stroke="#22272e" stroke-width="4" pointer-events="none"/>' +
      hs('schleuse', 'Schleusenrad',
        '<circle cx="300" cy="330" r="86" fill="none" stroke="url(#' + p + 'iron)" stroke-width="16"/><g stroke="url(#' + p + 'iron)" stroke-width="10"><path d="M300 244v172M214 330h172M240 270l120 120M360 270 240 390"/></g><circle cx="300" cy="330" r="22" fill="#3a3e48"/>' +
        '<path d="M180 330h98" stroke="#3a3e48" stroke-width="14"/>' +
        '<g data-if="griffOn"><path d="M300 330l60-60" stroke="#3a3e48" stroke-width="12" stroke-linecap="round"/><rect x="350" y="248" width="20" height="38" rx="8" fill="#6a4426" transform="rotate(45 360 267)"/></g>' +
        '<path d="M300 228a102 102 0 0 0-96 66" stroke="#5ee6a8" stroke-width="5" fill="none" marker-end=""/><path d="M196 284l8 16 12-14" stroke="#5ee6a8" stroke-width="5" fill="none"/>' +
        '<text x="226" y="230" font-family="Nunito, sans-serif" font-weight="900" font-size="22" fill="#5ee6a8">AB</text>') +
      backSign('zurueck-4', 'Zurück zum Einsturz') + dark(p));
  }

  /* ---------- Level 2: Fledermaushöhle und Schmugglerlager ---------- */
  function rockBlobs(seed, n, x, y, w, h, base) {
    var r = A.rng(seed), s = '';
    for (var i = 0; i < n; i++) {
      var cx = x + r() * w, cy = y + r() * h, rr = 30 + r() * 90, k = (r() - 0.5) * 30;
      s += '<path d="M' + (cx - rr).toFixed(0) + ' ' + cy.toFixed(0) + 'q' + (rr * 0.2).toFixed(0) + ' -' + (rr * 0.9).toFixed(0) + ' ' + rr.toFixed(0) + ' -' + (rr * 0.8).toFixed(0) + 't' + rr.toFixed(0) + ' ' + (rr * 0.7).toFixed(0) + 'q-' + (rr * 0.3).toFixed(0) + ' ' + (rr * 0.8).toFixed(0) + ' -' + rr.toFixed(0) + ' ' + (rr * 0.7).toFixed(0) + 't-' + rr.toFixed(0) + ' -' + (rr * 0.6).toFixed(0) + 'Z" fill="' + rgbK(base, k) + '" stroke="#140e0e" stroke-width="3" opacity=".95"/>';
    }
    return s;
  }
  function bat(x, y, s, d) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><g class="sway" style="animation-duration:' + (2.4 + d) + 's;transform-origin:0 -20px"><path d="M0-22v8" stroke="#2a2228" stroke-width="3"/><path d="M-14-14c-4 14 0 34 14 40 14-6 18-26 14-40-6 6-22 6-28 0Z" fill="#1a141c" stroke="#0a060a" stroke-width="2"/><path d="M-10 8l-6 6M10 8l6 6" stroke="#1a141c" stroke-width="4"/><circle cx="-5" cy="12" r="2" fill="#ffd27a"/><circle cx="5" cy="12" r="2" fill="#ffd27a"/></g></g>';
  }
  function tunnelBat() {
    var p = 't2b-', f = F(), dug = f.griffFrei, r = A.rng(9), stal = '';
    for (var i = 0; i < 16; i++) { var x = 60 + i * 72 + r() * 30, h = 40 + r() * 120; stal += '<path d="M' + (x - 18) + ' 0L' + x.toFixed(0) + ' ' + h.toFixed(0) + 'L' + (x + 18) + ' 0Z" fill="' + rgbK([86, 74, 70], (r() - 0.5) * 30) + '" stroke="#140e0e" stroke-width="2"/>'; }
    var bats = P().bats ? '' : [[340, 150, 1.1, 0], [420, 120, 0.9, 0.5], [520, 170, 1, 0.2], [640, 130, 0.85, 0.8], [760, 160, 1.05, 0.3], [860, 120, 0.95, 0.6]].map(function (b) { return bat(b[0], b[1], b[2], b[3]); }).join('');
    var jag = function (side) { var r2 = A.rng(side > 0 ? 71 : 73), d = side > 0 ? 'M1200 0' : 'M0 0', x0 = side > 0 ? 1200 : 0; for (var y = 0; y <= 800; y += 50) d += 'L' + (x0 - side * (60 + r2() * 110)).toFixed(0) + ' ' + y; return '<path d="' + d + 'L' + x0 + ' 800Z" fill="#120c0c"/><path d="' + d + 'L' + x0 + ' 800Z" fill="url(#tex-stone)" opacity=".5"/>'; };
    return scene(p, 'Tunnel – Fledermaushöhle', lampDefs(p) + '<linearGradient id="t2b-w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a5a6a"/><stop offset="1" stop-color="#0a1418"/></linearGradient>',
      chamber(p, { seed: 391, base: [84, 72, 66], mort: '#1a1212', kind: 'rock', ceil: 'vault', floor: 'stone', floorBase: [74, 64, 58], bg: 'wandT', light: [600, 520, 640, '#ffb060'], backDark: 0.3, vr: 30 }) +
      '<g pointer-events="none">' + jag(-1) + jag(1) + stal + '<path d="M0 0H1200V60C1000 110 800 70 600 100S200 70 0 110Z" fill="#120c0c"/></g>' +
      hs('fleder', 'Fledermäuse an der Decke', '<g>' + bats + '<rect x="300" y="90" width="620" height="120" fill="transparent"/></g>') +
      // Pfütze mit Lehm
      '<g pointer-events="none"><ellipse cx="640" cy="640" rx="260" ry="54" fill="#5a4630"/><ellipse cx="640" cy="636" rx="220" ry="40" fill="url(#t2b-w)" opacity=".75"/><g stroke="#8ab0c0" stroke-width="2" fill="none" opacity=".5" class="ripple-x"><path d="M560 630q20-6 40 0t40 0M680 648q20-6 40 0"/></g></g>' +
      hs('griffL', 'Etwas Eisernes im Lehm', dug ? '<g data-if="!griff"><g transform="translate(760 650) rotate(-14)"><rect x="-50" y="-12" width="100" height="24" rx="10" fill="url(#' + p + 'iron)" stroke="#22272e" stroke-width="3"/><rect x="-14" y="-40" width="28" height="40" rx="6" fill="url(#' + p + 'iron)" stroke="#22272e" stroke-width="3"/></g></g>'
        : '<path d="M720 660c20-24 70-26 90 0Z" fill="#6a5238"/><g transform="translate(766 640) rotate(-30)"><rect x="-10" y="-34" width="22" height="36" rx="5" fill="url(#' + p + 'iron)" stroke="#22272e" stroke-width="3"/></g>') +
      hs('tropf', 'Tropfstein', '<path d="M1010 560c-10-80 10-160 30-210 20 60 30 140 20 210Z" fill="#7a6a62" stroke="#2a1e1c" stroke-width="3"/><circle cx="1040" cy="330" r="6" fill="#8ac0e0" class="bubble"/>') +
      exitSign(1, 'Weggabelung', 600, 750, 'd') + dark(p));
  }
  function tunnelLager() {
    var p = 't2c-', f = F(), pl = P().plane;
    var crates = crate(370, 600, 0.95, 0) + crate(480, 610, 0.95, 1) + crate(425, 510, 0.9, 1);
    var hidden = crate(880, 640, 0.8, 0) + crate(980, 650, 0.8, 1);
    return scene(p, 'Tunnel – Schmugglerlager', lampDefs(p),
      chamber(p, { seed: 401, base: [96, 82, 76], mort: '#2a1e1c', kind: 'stone', ceil: 'vault', floor: 'stone', bg: 'wandT', light: [600, 420, 600, '#ffb060'], backDark: 0.25 }) +
      // Fässer an der Rückwand
      barrel(620, 470, 0.8) + barrel(730, 480, 0.8) +
      // Säcke links
      sack(190, 650, 1) + sack(280, 680, 0.95) + sack(150, 560, 0.8) +
      crates +
      // Plane rechts
      hs('plane2', 'Plane über einem Stapel', pl ? hidden + '<path d="M1020 740c40-40 60-90 60-140-40 20-80 20-100 0 10 60-10 110-40 140Z" fill="#5a6a4a" stroke="#2a3220" stroke-width="3"/><path d="M1020 740c40-40 60-90 60-140-40 20-80 20-100 0 10 60-10 110-40 140Z" fill="url(#tex-fabric)"/>'
        : '<path d="M800 700c0-80 40-140 120-140s130 60 130 140Z" fill="#5a6a4a" stroke="#2a3220" stroke-width="4"/><path d="M800 700c0-80 40-140 120-140s130 60 130 140Z" fill="url(#tex-fabric)"/><path d="M850 640c40-20 100-20 160 0" stroke="#2a3220" stroke-width="3" fill="none" opacity=".6"/>') +
      // Logbuch auf der oberen Kiste
      hs('logbuch2', 'Logbuch der Schmuggler', bookArt(430, 452, 1, '#2a3a5a', 6)) +
      hs('waage', 'Alte Balkenwaage', '<path d="M600 640v-80M540 560h120" stroke="#6b3d08" stroke-width="6"/><path d="M540 560l-20 40h40ZM660 560l-20 40h40Z" fill="url(#' + p + 'brass)" stroke="#6b3d08" stroke-width="2"/><rect x="580" y="636" width="40" height="10" fill="#6b3d08"/>') +
      exitSign(1, 'Weggabelung', 600, 750, 'd') + dark(p));
  }
  function logbuch2() {
    A.book({
      title: 'Logbuch der Schmuggler', intro: 'Ein feuchtes Heft mit Wachstuch-Umschlag.',
      pages: [
        { svg: bookPage('Lager unter der Burg', [['Hier lagert, was der', 16, 1], ['Zoll nicht sehen soll.', 16, 1], ['Wein, Tuch und Salz.', 16, 1], '|', ['Wer die Ware abholt,', 16, 1], ['nimmt den Weg am', 16, 1], ['Wasser entlang.', 16, 1]]) },
        { svg: bookPage('Das Wassertor', [['Das Schloss hat', 16, 1], ['drei Räder.', 16, 1], ['Damit keiner die Zahl', 16, 1], ['vergisst: Sie steht', 16, 1], ['im Lager selbst!', 16, 1], '|', ['Erst die Fässer,', 18, 1, '#5a1410'], ['dann die Kisten,', 18, 1, '#5a1410'], ['dann die Säcke.', 18, 1, '#5a1410'], ['Zählt nach – alles!', 16, 1]]) }
      ],
      onPage: function (k) { if (k === 1) A.addNote('lager'); }
    });
  }
  function actT(id, n) {
    var f = F(), sel = A.sel;
    switch (id) {
      case 'wandT': if (sel) return A.useFail(); A.say('Feuchte Tunnelwände. Irgendwo tropft Wasser.'); return;
      case 'leiter': if (sel) return A.useFail(); A.say('Die Leiter führt zurück zum Kerker. Nein – nach vorn!'); return;
      case 'streich': if (sel) return A.useFail(); f.streich = true; A.update(); A.give('streich'); A.say('Eine Schachtel Streichhölzer. Ein paar sind noch drin.'); return;
      case 'laterne': if (sel) return A.useFail(); f.laterne = true; A.update(); A.give('laterne'); A.say('Eine alte Öllaterne. Es ist sogar noch Öl drin – aber sie brennt nicht.'); return;
      case 'schaufel': if (sel) return A.useFail(); f.schaufel = true; A.update(); A.give('schaufel'); A.say('Eine rostige Schaufel. Sie ist schwer, aber stabil.'); return;
      case 'weiter':
        if (n === 1 && !f.lamp) { A.sfx.err(); A.say('Da vorn ist es stockdunkel. Ohne Licht gehst du da nicht hinein.'); return; }
        A.goWall(n, 1, n === 1 ? 'Die Laterne flackert. Vor dir teilt sich der Tunnel in drei Gänge.' : null); return;
      case 'zurueck': A.goWall(n, -1); return;
      case 'go': if (sel) A.unsel(); A.goWall(n, -1); return;
      case 'gang':
        if (sel) return A.useFail();
        var peek = P().peek || (P().peek = []);
        if (peek.indexOf(n) < 0) {
          peek.push(n); A.save();
          A.say(['Du lauschst am linken Gang: ein leises Fiepen und Flattern. Tippe nochmal, um hineinzugehen.', 'Du lauschst am mittleren Gang: Ganz deutlich hörst du Wasser rauschen! Tippe nochmal, um hineinzugehen.', 'Im rechten Gang hängen dicke Spinnweben. Dahinter riecht es nach Salz und altem Wein. Tippe nochmal, um hineinzugehen.'][n]);
          if (n === 1) A.sfx.water(); else A.tone(n ? 200 : 900, 0.6, 'sine', 0.02, 0, n ? 180 : 600);
          return;
        }
        if (n === 1) { A.goWall(4, 1, (P().dig || 0) >= 3 ? null : 'Du folgst dem Rauschen – doch nach ein paar Schritten versperrt Geröll den Weg.'); return; }
        A.goWall(n === 0 ? 2 : 3, 1, P()['v' + n] ? null : (P()['v' + n] = 1, n === 0 ? 'Eine Tropfsteinhöhle! An der Decke hängen Fledermäuse. Unten in einer Lehmpfütze glänzt etwas.' : 'Ein altes Gewölbe voller Fässer, Kisten und Säcke – ein Schmugglerlager!')); return;
      case 'inschrift': if (sel) return A.useFail(); A.addNote('rauschen'); A.say('„Wo Wasser rauscht, da geht es weiter.“ Vielleicht hilft es, an den Gängen zu lauschen.'); return;
      case 'balken': if (sel) return A.useFail(); A.say('Ein morscher Stützbalken. Die Kerben darin stammen nur von Holzwürmern.'); return;
      case 'fleder':
        if (sel) return A.useFail();
        A.tone(2400, 0.05, 'square', 0.02); A.tone(2700, 0.05, 'square', 0.02, 0.07); A.tone(2500, 0.05, 'square', 0.02, 0.14);
        if (!P().bats) { P().bats = 1; A.save(); A.renderRoom(null); A.say('Flatter, flatter! Die Fledermäuse schwirren durch die Höhle und verschwinden im Gang.'); return; }
        A.say('Die Fledermäuse sind ausgeflogen.'); return;
      case 'griffL':
        if (f.griffFrei) { if (sel) return A.useFail(); f.griff = true; A.update(); A.give('griff'); A.say('Ein schwerer Eisengriff mit einem Vierkant-Loch. Er passt bestimmt auf ein Rad.'); return; }
        if (sel === 'schaufel') { f.griffFrei = true; A.unsel(); A.tone(160, 0.25, 'sawtooth', 0.04, 0, 90); A.renderRoom(null); A.say('Du gräbst den Lehm weg. Zum Vorschein kommt ein Eisengriff!'); return; }
        if (sel) return A.useFail();
        A.say('Etwas Eisernes steckt tief im Lehm. Mit bloßen Händen bekommst du es nicht heraus.'); return;
      case 'tropf': if (sel) return A.useFail(); A.sfx.water(); A.say('Plitsch. Ein Tropfstein – über hunderte Jahre gewachsen.'); return;
      case 'plane2':
        if (sel) return A.useFail();
        P().plane = !P().plane; A.save(); A.tone(300, 0.15, 'sine', 0.03, 0, 200); A.renderRoom(null);
        A.say(P().plane ? 'Du ziehst die Plane weg. Darunter stehen noch zwei Kisten!' : 'Du legst die Plane wieder darüber.'); return;
      case 'logbuch2': if (sel) return A.useFail(); A.sfx.look(); logbuch2(); return;
      case 'waage': if (sel) return A.useFail(); A.tone(800, 0.08, 'triangle', 0.04); A.say('Die Waagschalen schaukeln. Schmuggler wiegen ihre Ware genau ab.'); return;
      case 'geroell':
        if (sel === 'schaufel') {
          var d = (P().dig || 0) + 1; P().dig = d; A.save(); A.tone(160, 0.2, 'sawtooth', 0.04, 0, 90);
          A.renderRoom(null);
          A.say(d < 3 ? 'Du schaufelst Steine zur Seite. ' + (d === 1 ? 'Es ist noch viel übrig.' : 'Gleich geschafft!') : 'Der Weg ist frei! Dahinter rauscht Wasser.');
          return;
        }
        if (sel) return A.useFail();
        A.say('Ein Haufen Steine und Erde. Mit bloßen Händen schaffst du das nicht.'); return;
      case 'griff': f.griff = true; A.update(); A.give('griff'); A.say('Ein schwerer Eisengriff mit einem Vierkant-Loch. Er passt bestimmt auf ein Rad.'); return;
      case 'schleuse':
        if (sel === 'griff') { A.take('griff'); f.griffOn = true; A.update(); A.sfx.open(); A.say('Der Griff sitzt fest auf dem Schleusenrad. Jetzt kannst du es drehen.'); return; }
        if (sel) return A.useFail();
        if (!f.griffOn) { A.say('Ein Schleusenrad – ohne Griff lässt es sich nicht drehen.'); return; }
        if (f.drained) { A.say('Das Wasser ist abgelaufen.'); return; }
        schleuse(); return;
      case 'tor':
        if (sel) return A.useFail();
        if (!f.drained) { A.say('Das Gittertor liegt oben auf der Treppe – aber die Stufen stehen unter Wasser. Da kommst du nicht hin.'); return; }
        A.wheels({
          key: 'torT', count: 3, n: 10, title: 'Zahlenschloss am Gittertor', intro: 'Ein Schloss mit drei Rädern. Jemand hat ein Fass, eine Kiste und einen Sack daneben geritzt.',
          render: digit, label: digit, solution: [2, 5, 3], okMsg: 'Klack! Das Gittertor schwingt auf.',
          idea: function () { return A.S.notes.indexOf('lager') >= 0 ? 'Zähl im Schmugglerlager: Fässer, dann Kisten (auch unter der Plane!), dann Säcke.' : 'Die Schmuggler haben ein Logbuch in ihrem Lager. Dort steht, wie man die Zahl findet.'; },
          done: function () { A.openDoor('doorT'); }
        });
        return;
    }
  }
  function schleuse() {
    var lvl = 0, turns = 0;
    var html = '<div class="pz"><p>Das Rad lässt sich in beide Richtungen drehen. Ein grüner Pfeil ist eingraviert: „AB“. Die Anzeige zeigt den Wasserstand.</p>' +
      '<div class="sl-wrap"><div class="sl-meter" aria-hidden="true"><i style="height:80%"></i><b>Wasser</b></div>' +
      '<div class="sl-btns"><button class="pz-btn wide" type="button" data-r="-1" data-focus><svg class="i"><use href="#i-restart"/></svg><span>Links herum</span></button><button class="pz-btn wide" type="button" data-r="1"><svg class="i" style="transform:scaleX(-1)"><use href="#i-restart"/></svg><span>Rechts herum</span></button></div></div>' +
      A.pzHelpHtml(false) + '<div class="pz-status" aria-live="polite"></div></div>';
    var level = 80;
    A.openModal('Schleusenrad', html, {
      onOpen: function (b) {
        A.pzHelp(b, 'schleuse', 'Der grüne Pfeil am Rad zeigt, in welche Richtung das Wasser abläuft. Er zeigt gegen den Uhrzeigersinn – also links herum.', function () { return { node: A.$('[data-r="-1"]', b), text: 'Dreh links herum, bis das Wasser abgelaufen ist.' }; });
        b.addEventListener('click', function (e) {
          var t = e.target.closest('[data-r]'); if (!t || t.disabled) return;
          var d = +t.getAttribute('data-r');
          level = Math.max(0, Math.min(100, level + (d < 0 ? -20 : 10)));
          A.$('.sl-meter i', b).style.height = level + '%';
          A.tone(d < 0 ? 300 : 220, 0.15, 'sawtooth', 0.03, 0, d < 0 ? 200 : 300);
          if (level <= 0) { A.solved('Gurgel, gurgel – das Wasser läuft ab!', function () { F().drained = true; A.save(); A.renderRoom(null); A.sfx.water(); A.say('Das Wasser ist abgelaufen. Die Treppe zum Gittertor ist frei!'); }); return; }
          A.status(d < 0 ? 'Das Rad knarrt – der Wasserstand sinkt.' : 'Oh nein, das Wasser steigt sogar!', d < 0 ? '' : 'bad');
        });
      }
    });
  }
  function hintT(f, seen) {
    if (!f.lamp) {
      if (!A.has('laterne') && !f.laterne) return ['lat', 'Ohne Licht kommst du nicht weit. Sieh dich am Einstieg um.', 'Nimm die Laterne am Nagel und die Streichhölzer auf dem Sims.'];
      if (!A.has('streich') && !f.streich) return ['str', 'Die Laterne braucht eine Flamme.', 'Auf dem Steinsims rechts liegen Streichhölzer.'];
      return ['light', 'Kombiniere zwei Dinge aus deinem Beutel.', 'Wähle die Streichhölzer und tippe dann auf die Laterne.'];
    }
    if (!f.schaufel && !A.has('schaufel')) return ['sch', 'Am Einstieg lehnt Werkzeug an der Wand.', 'Nimm die rostige Schaufel am Einstieg mit.'];
    if ((P().dig || 0) < 3) {
      if (A.S.wall !== 4) return seen('rauschen') ? ['gang2', 'Die Inschrift sagt: Folge dem Wasser.', 'Tippe den mittleren Gang (Sonne) an, lausche – und tippe ihn nochmal an, um hineinzugehen.'] : ['gang', 'Über den drei Gängen steht eine Inschrift.', 'Lies die Inschrift. Dann lausche an den Gängen: Im mittleren rauscht Wasser.'];
      return ['dig', 'Der Weg ist verschüttet.', 'Wähle die Schaufel und tippe mehrmals auf den Geröllhaufen.'];
    }
    if (!f.griffOn) return A.has('griff') ? ['griffOn', 'Der Griff passt auf ein Rad.', 'Geh weiter zum Wasserlauf, wähle den Griff und tippe auf das Schleusenrad.'] : f.griffFrei ? ['griff2', 'Der Griff liegt frei.', 'Nimm den Eisengriff in der Fledermaushöhle.'] : ['griff', 'Das Schleusenrad hat keinen Griff. In der Fledermaushöhle steckt etwas Eisernes im Lehm.', 'Geh an der Gabelung nach links, wähle die Schaufel und tippe auf das Eisen in der Pfütze.'];
    if (!f.drained) return ['drain', 'Das Wasser muss weg.', 'Tippe auf das Schleusenrad und dreh es links herum (wie der grüne Pfeil), bis das Wasser abgelaufen ist.'];
    if (!seen('lager')) return ['log', 'Die Schmuggler kannten die Zahl fürs Wassertor. Sieh dich in ihrem Lager um.', 'Geh an der Gabelung in den rechten Gang und lies das Logbuch auf den Kisten.'];
    return P().plane ? ['tor2', 'Zähl Fässer, Kisten und Säcke im Lager.', '2 Fässer, 5 Kisten (zwei unter der Plane), 3 Säcke: Stelle das Gittertor auf 2 – 5 – 3.'] : ['plane', 'Hast du wirklich alle Kisten gezählt?', 'Zieh im Schmugglerlager die Plane weg. Es sind 2 Fässer, 5 Kisten und 3 Säcke: 2 – 5 – 3.'];
  }

  /* ================= Level 3: Die Wachstube (runder Turmraum) ================= */
  var WWALL = [118, 110, 104];
  function round(p, seed) { // gekrümmte Rückwand eines runden Raums
    return '<g class="hs bg" data-hs="wandW">' + stones(p + 'c', 0, 0, 1200, 660, seed, WWALL, 24, '#2e2622') + '</g>' +
      '<path d="M0 0H1200V120Q600 40 0 120Z" fill="#14100e" pointer-events="none"/>' +
      '<path d="M0 120Q600 40 1200 120" stroke="#3a2e28" stroke-width="14" fill="none" pointer-events="none"/>' +
      '<path d="M0 0h90v660H0ZM1110 0h90v660h-90Z" fill="#000" opacity=".4" pointer-events="none"/>' +
      '<path d="M0 640Q600 700 1200 640V800H0Z" fill="url(#' + p + 'floor)" pointer-events="none"/>' +
      '<path d="M0 640Q600 700 1200 640" stroke="#000" stroke-opacity=".5" stroke-width="10" fill="none" pointer-events="none"/>' +
      '<g stroke="#000" stroke-opacity=".25" stroke-width="3" pointer-events="none"><path d="M0 700Q600 750 1200 700M0 770Q600 810 1200 770"/></g>' +
      '<rect width="1200" height="660" fill="url(#' + p + 'shade)" pointer-events="none"/>';
  }
  function banner(k, x) {
    var B = WAPPEN[k], s = '<g transform="translate(' + x + ' 150)"><path d="M-6-14h132" stroke="#3a2e28" stroke-width="8" stroke-linecap="round"/><path d="M0-10h120v190l-60 40-60-40Z" fill="' + B.c + '" stroke="#1a1214" stroke-width="4"/>' +
      '<path d="M10 0h100v172l-50 34-50-34Z" fill="none" stroke="#e8c870" stroke-width="3" opacity=".8"/>';
    for (var i = 0; i < B.n; i++) s += '<g transform="translate(' + (60 + (i - (B.n - 1) / 2) * 24) + ' 22) scale(.9)"><path d="m0-9 2.6 5.4 5.9.8-4.3 4.1 1 5.9L0 4.6l-5.2 2.8 1-5.9-4.3-4.1 5.9-.8Z" fill="#ffe08a"/></g>';
    return s + '<g transform="translate(60 112)" fill="#f4ecd8">' + B.art + '</g></g>';
  }
  var WAPPEN = [ // Rabe 3, Taube 1, Marder 4, Uhu 2  →  T U R M
    { name: 'Rabe', n: 3, c: '#2a3a7a', art: '<path d="M-34 14c10-20 30-30 50-26l14-12 8 6-10 8c6 6 6 16 0 22l14 14-18-6-16 10-6-12c-14 4-26 2-36-4Z"/><circle cx="20" cy="-14" r="3" fill="#2a3a7a"/>' },
    { name: 'Taube', n: 1, c: '#7a2a2a', art: '<path d="M-36 8c6-16 26-24 44-18 4-12 16-16 24-10l10 2-10 4c6 14-2 30-20 34l-30 10 6-12c-14 2-24-2-24-10Z"/><path d="M-10 0c-10-26 10-40 30-34" stroke="#f4ecd8" stroke-width="6" fill="none"/>' },
    { name: 'Marder', n: 4, c: '#2a6a3a', art: '<path d="M-40 20c10-14 30-20 50-16 10-14 26-16 32-6l6-8 4 10c4 10-4 18-14 18-6 8-20 12-34 10l-30 8c-10 2-16-6-14-16Z"/><path d="M-40 20c-10-4-14-16-6-24" stroke="#f4ecd8" stroke-width="8" fill="none" stroke-linecap="round"/>' },
    { name: 'Uhu', n: 2, c: '#6a4a1a', art: '<ellipse cx="0" cy="6" rx="26" ry="32"/><path d="M-22-18l-6-18 16 10M22-18l6-18-16 10"/><circle cx="-10" cy="-6" r="8" fill="#6a4a1a"/><circle cx="10" cy="-6" r="8" fill="#6a4a1a"/><path d="M-4 4l4 8 4-8Z" fill="#6a4a1a"/>' }
  ];
  function wTor() {
    var p = 'w0-', f = F();
    return scene(p, 'Wachstube – Burgtor', '',
      round(p, 101) +
      '<path d="M380 660V230q0-80 220-110q220 30 220 110v430Z" fill="#14100e" stroke="#3a2e28" stroke-width="20"/>' +
      '<g data-if="doorG"><path d="M398 660V236q0-70 202-98q202 28 202 98v424Z" fill="#1a2a4a"/><circle cx="700" cy="250" r="30" fill="#fbf1d0"/><path d="M398 560c100-40 300-50 404-10V660H398Z" fill="#2a3a2a"/></g>' +
      hs('tor', 'Großes Burgtor',
        '<g' + (f.doorG ? ' class="door-open"' : '') + '><path d="M398 660V236q0-70 202-98q202 28 202 98v424Z" fill="url(#' + p + 'wood)" stroke="#1a0e06" stroke-width="5"/>' +
        '<g stroke="#2a1a0e" stroke-width="4" opacity=".6"><path d="M466 160v500M534 145v515M600 138v522M666 145v515M734 160v500"/></g>' +
        '<g fill="url(#' + p + 'iron)"><rect x="398" y="300" width="404" height="24"/><rect x="398" y="520" width="404" height="24"/></g>' +
        '<g fill="#22272e">' + [420, 500, 600, 700, 780].map(function (x) { return '<circle cx="' + x + '" cy="312" r="6"/><circle cx="' + x + '" cy="532" r="6"/>'; }).join('') + '</g></g>', ' data-if="!doorG"') +
      '<g data-if="!doorG">' + (f.balken ? '<g pointer-events="none"><path d="M430 120v80M770 120v80" stroke="#5a5e68" stroke-width="6" stroke-dasharray="10 5"/><rect x="400" y="196" width="400" height="44" rx="8" fill="#6a4426" stroke="#2a1a0e" stroke-width="4"/><rect x="400" y="196" width="400" height="44" rx="8" fill="url(#tex-wood)"/></g>'
        : hs('balkenT', 'Schwerer Torbalken quer vor dem Tor', '<path d="M376 400h56v70h-56ZM768 400h56v70h-56Z" fill="url(#' + p + 'iron)" stroke="#1b2028" stroke-width="3"/><rect x="360" y="412" width="480" height="48" rx="8" fill="#6a4426" stroke="#2a1a0e" stroke-width="4"/><rect x="360" y="412" width="480" height="48" rx="8" fill="url(#tex-wood)"/><path d="M430 400v-280M770 400v-280" stroke="#5a5e68" stroke-width="6" stroke-dasharray="10 5"/>')) + '</g>' +
      hs('torschloss', 'Schloss am Tor in Form einer Krone',
        '<g transform="translate(720 420)"><rect x="-44" y="-50" width="88" height="100" rx="12" fill="url(#' + p + 'brass)" stroke="#6b3d08" stroke-width="3"/>' +
        '<path d="M-26-24l12 14 14-22 14 22 12-14v30h-52Z" fill="#3a2408"/><path d="M-6 16h12l4 24h-20Z" fill="#14100e"/></g>', ' data-if="!doorG"') +
      // Falltür, durch die man kam
      hs('luke', 'Falltür im Boden', '<path d="M140 700l40-30h200l40 30Z" fill="#3a2a1a" stroke="#1a0e06" stroke-width="4"/><path d="M200 685h160" stroke="url(#' + p + 'iron)" stroke-width="6"/>') +
      torch(300, 330, p) + torch(960, 330, p) +
      '<path d="M100 660V380a70 70 0 0 1 140 0v280Z" fill="#0e0a08" stroke="#3a2e28" stroke-width="12"/><g pointer-events="none">' + [0, 1, 2, 3, 4].map(function (i) { return '<path d="M' + (112 + i * 10) + ' ' + (640 - i * 44) + 'h' + (116 - i * 20) + '" stroke="#5a4a46" stroke-width="10"/>'; }).join('') + '</g>' +
      exitSign(9, 'Windenkammer', 170, 560, 'u') +
      // Ritterrüstung
      hs('ruestung', 'Alte Ritterrüstung',
        '<g transform="translate(1040 400)" filter="url(#' + p + 'sh)"><ellipse cx="0" cy="-130" rx="36" ry="42" fill="url(#' + p + 'iron)" stroke="#22272e" stroke-width="3"/><path d="M-24-130h48" stroke="#111" stroke-width="6"/><path d="M-40-90h80l10 120h-100Z" fill="url(#' + p + 'iron)" stroke="#22272e" stroke-width="3"/>' +
        '<path d="M-36 30l-6 210M36 30l6 210M-40-80l-30 110M40-80l30 110" stroke="#5a626e" stroke-width="18" stroke-linecap="round"/><path d="M0-172l0-30 14 10" stroke="#c8402f" stroke-width="8" fill="none" stroke-linecap="round"/></g>'));
  }
  function wKamin() {
    var p = 'w1-', f = F();
    var fire = f.fireOut ? '<g><path d="M480 600c40-20 200-20 240 0" stroke="#2a2a2a" stroke-width="20" stroke-linecap="round"/><g fill="#6a6a6a" opacity=".5"><circle cx="560" cy="560" r="14" class="bubble"/><circle cx="610" cy="550" r="10" class="bubble d1"/><circle cx="650" cy="560" r="12" class="bubble d2"/></g></g>'
      : '<circle cx="600" cy="560" r="200" fill="url(#' + p + 'tglow)" class="flicker"/><g class="flicker"><path d="M500 610c-20-60 20-90 40-140 10 50 50 60 30 140Z" fill="#ff8a2a"/><path d="M570 610c-20-80 30-110 40-170 20 60 60 90 30 170Z" fill="#ff6a1a"/><path d="M640 610c-10-50 30-70 40-110 14 40 40 60 20 110Z" fill="#ff8a2a"/><path d="M560 610c-10-40 14-60 30-90 10 30 30 50 10 90Z" fill="#ffe08a"/></g><path d="M480 612h240" stroke="#3a2414" stroke-width="22" stroke-linecap="round"/>';
    return scene(p, 'Wachstube – Kamin', '',
      round(p, 113) +
      '<path d="M300 660V300h600v360Z" fill="#5a4a46" stroke="#2a1e1c" stroke-width="10" pointer-events="none"/>' +
      '<path d="M260 300h680v-40H260Z" fill="#6a5a56" stroke="#2a1e1c" stroke-width="8" pointer-events="none"/>' +
      '<path d="M380 120h440v140H380Z" fill="#5a4a46" stroke="#2a1e1c" stroke-width="8" pointer-events="none"/>' +
      hs('feuer', 'Feuer im Kamin', '<path d="M400 660V390q0-50 50-50h300q50 0 50 50v270Z" fill="#14100e"/>' + fire) +
      hs('buch', 'Wachbuch auf dem Kaminsims', '<g transform="rotate(-4 600 250)"><rect x="540" y="226" width="120" height="30" rx="4" fill="#5a1a1a" stroke="#2a0e0e" stroke-width="3"/><rect x="546" y="222" width="108" height="10" fill="#e8dcc0"/><path d="M560 240h50" stroke="#c9a54a" stroke-width="3"/></g>') +
      '<g pointer-events="none"><circle cx="320" cy="244" r="10" fill="#ffe08a" class="flicker"/><rect x="312" y="250" width="16" height="10" fill="#e8dcc0"/><circle cx="880" cy="244" r="10" fill="#ffe08a" class="flicker"/><rect x="872" y="250" width="16" height="10" fill="#e8dcc0"/></g>' +
      // Hellebarden
      '<g pointer-events="none" stroke-linecap="round"><path d="M1040 660 1000 140" stroke="#6a4426" stroke-width="12"/><path d="M1000 140l30 50-40-10ZM1000 140l-30 30 24 10" fill="url(#' + p + 'iron)" stroke="#22272e" stroke-width="3"/></g>' +
      '<path d="M100 660V380a70 70 0 0 1 140 0v280Z" fill="#1a1210" stroke="#3a2e28" stroke-width="12"/><path d="M112 660V384a58 58 0 0 1 116 0v276Z" fill="#ff9a4a" opacity=".25"/>' + exitSign(4, 'Küche', 170, 560, 'l') +
      // Holzstapel
      '<g pointer-events="none">' + [0, 1, 2, 3, 4].map(function (k) { return '<g transform="translate(' + (960 + (k % 3) * 46) + ' ' + (640 - Math.floor(k / 3) * 40) + ')"><rect x="-20" y="-20" width="44" height="40" rx="20" fill="#7a5230" stroke="#3a2414" stroke-width="3"/><circle cx="2" cy="0" r="12" fill="#c9a06a" stroke="#7a5230" stroke-width="3"/></g>'; }).join('') + '</g>');
  }
  function wWappen() {
    var p = 'w2-', f = F();
    var slit = function (x) { return '<g pointer-events="none"><rect x="' + (x - 18) + '" y="180" width="36" height="180" rx="18" fill="#1a2a4a"/><circle cx="' + x + '" cy="230" r="3" fill="#fff" class="twinkle"/><path d="M' + (x - 26) + ' 172h52v196h-52Z" fill="none" stroke="#3a2e28" stroke-width="10"/></g>'; };
    return scene(p, 'Wachstube – Wappenwand', '',
      round(p, 127) + slit(1000) +
      '<path d="M100 660V380a70 70 0 0 1 140 0v280Z" fill="#100c0a" stroke="#3a2e28" stroke-width="12"/>' + exitSign(6, 'Schlafsaal', 170, 560, 'l') +
      hs('wappen', 'Vier Wappen an der Wand', [0, 1, 2, 3].map(function (k) { return banner(k, 270 + k * 170); }).join('')) +
      // Tisch mit Krug, Karten
      '<g filter="url(#' + p + 'sh)" pointer-events="none"><rect x="300" y="520" width="600" height="30" rx="6" fill="url(#' + p + 'wood)" stroke="#2a1a0e" stroke-width="4"/><path d="M340 550v110M860 550v110" stroke="#4a2e16" stroke-width="22"/></g>' +
      hs('teller', 'Teller mit Brotkrusten', '<ellipse cx="460" cy="514" rx="56" ry="12" fill="#d8d2c4" stroke="#8a8474" stroke-width="3"/><path d="M430 508c10-8 30-8 40 0M470 506c8-4 20-4 26 2" stroke="#a86a2a" stroke-width="6" stroke-linecap="round"/>') +
      hs('karten', 'Spielkarten auf dem Tisch', '<g transform="rotate(-8 700 505)"><rect x="660" y="490" width="44" height="30" rx="3" fill="#f4ecd8" stroke="#2a1a0e" stroke-width="2"/><rect x="700" y="494" width="44" height="30" rx="3" fill="#f4ecd8" stroke="#2a1a0e" stroke-width="2"/><path d="M682 498l4 8-4 8-4-8Z" fill="#c8402f"/><circle cx="722" cy="509" r="6" fill="#1a1a1a"/></g><path d="M780 514c10-6 30-6 40 0" stroke="#e8c870" stroke-width="8" stroke-linecap="round"/>'));
  }
  function wSchrank() {
    var p = 'w3-', f = F();
    var keys = '';
    KEYS.forEach(function (k, i) {
      var x = 470 + i * 66;
      keys += '<g' + (i === 1 ? ' data-if="!tkey"' : i === 0 ? ' data-if="!rkey0"' : '') + '><path d="M' + x + ' 250v14" stroke="#2a2a30" stroke-width="4"/>' + keyArt(k, x, 290, 0.9, '#c9a54a') + '</g>';
    });
    return scene(p, 'Wachstube – Schlüsselschrank', '',
      round(p, 139) +
      hs('schrank', 'Glasschrank mit Schlüsseln',
        '<g filter="url(#' + p + 'sh)"><rect x="420" y="180" width="360" height="380" rx="10" fill="url(#' + p + 'wood)" stroke="#2a1a0e" stroke-width="5"/><rect x="440" y="200" width="320" height="300" fill="#2a1e14"/></g>' + keys +
        '<g data-if="!schrank"><rect x="440" y="200" width="320" height="300" fill="#bfe9ff" opacity=".18"/><path d="M460 220l80 260M560 220l60 180" stroke="#fff" stroke-width="6" opacity=".25"/>' +
        '<rect x="560" y="510" width="80" height="40" rx="6" fill="url(#' + p + 'brass)" stroke="#6b3d08" stroke-width="3"/>' + [0, 1, 2, 3].map(function (i) { return '<rect x="' + (566 + i * 18) + '" y="518" width="14" height="24" rx="2" fill="#2a1a0e"/>'; }).join('') + '</g>' +
        '<g data-if="schrank"><path d="M440 200l-60 20v300l60-20" fill="#bfe9ff" opacity=".15" stroke="#5a3a1e" stroke-width="5"/></g>') +
      // Waffenständer & Fass
      '<g pointer-events="none"><path d="M170 660c-8-60-8-120 0-180h140c8 60 8 120 0 180Z" fill="#6a4426" stroke="#2a1a0e" stroke-width="4"/><path d="M164 520h152M164 620h152" stroke="url(#' + p + 'iron)" stroke-width="10"/></g>' +
      '<path d="M900 660V360a80 80 0 0 1 160 0v300Z" fill="#0e0a08" stroke="#3a2e28" stroke-width="12"/>' +
      '<g data-if="!wtuer">' + hs('wtuer', 'Eisentür zur Waffenkammer', '<path d="M912 660V362a68 68 0 0 1 136 0v298Z" fill="url(#' + p + 'iron)" stroke="#1b2028" stroke-width="4"/><g fill="#22272e">' + [400, 470, 540, 610].map(function (y) { return '<circle cx="925" cy="' + y + '" r="5"/><circle cx="1035" cy="' + y + '" r="5"/>'; }).join('') + '</g>' +
        '<g transform="translate(1010 500)"><circle r="20" fill="none" stroke="url(#' + p + 'brass)" stroke-width="8"/><circle r="5" fill="#0e0a08"/></g>') + '</g>' +
      '<g data-if="wtuer">' + exitSign(8, 'Waffenkammer', 980, 560, 'r') + '</g>');
  }
  var KEYS = ['kreis', 'krone', 'klee', 'herz', 'stern'];
  var KEY_NAME = { kreis: 'Ring', krone: 'Krone', klee: 'Kleeblatt', herz: 'Herz', stern: 'Stern' };
  function keyBow(k) {
    if (k === 'kreis') return '<circle r="13" fill="none" stroke-width="7"/>';
    if (k === 'krone') return '<path d="M-16 8V-10l8 8 8-14 8 14 8-8V8Z" stroke-width="4" stroke-linejoin="round"/>';
    if (k === 'klee') return '<circle cx="-7" cy="-4" r="7"/><circle cx="7" cy="-4" r="7"/><circle cx="0" cy="-12" r="7"/>';
    if (k === 'herz') return '<path d="M0 12-13-2a8 8 0 0 1 13-10 8 8 0 0 1 13 10Z"/>';
    return '<path d="m0-15 4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1Z"/>';
  }
  function keyArt(k, x, y, s, col) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')" fill="' + col + '" stroke="' + col + '"><g transform="translate(0 -26)">' + keyBow(k) + '</g><rect x="-4" y="-12" width="8" height="70" rx="3"/><path d="M4 40h10v8H4ZM4 50h14v8H4Z"/></g>';
  }
  function viewBrett() {
    var f = F(), defs = '<linearGradient id="wb-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6a4426"/><stop offset="1" stop-color="#3a2414"/></linearGradient>';
    var s = A.vOpen('Schlüsselbrett', defs) + '<g class="hs bg" data-hs="brettBg"><rect width="1200" height="800" fill="url(#wb-wood)"/>' + (function () { var t = ''; for (var y = 0; y < 800; y += 60) t += '<path d="M0 ' + y + 'h1200" stroke="#2a1a0e" stroke-width="3" opacity=".5"/>'; return t; })() + '</g>';
    KEYS.forEach(function (k, i) {
      var x = 200 + i * 200;
      s += '<g pointer-events="none"><circle cx="' + x + '" cy="200" r="12" fill="#2a2a30"/><path d="M' + x + ' 200v40" stroke="#2a2a30" stroke-width="6"/></g>';
      s += A.hsx('key-' + i, 'Schlüssel mit ' + KEY_NAME[k] + '-Griff', '<g' + (i === 1 ? ' data-if="!tkey"' : i === 0 ? ' data-if="!rkey0"' : '') + '>' + keyArt(k, x, 360, 3, '#d9a33a') + '<rect x="' + (x - 80) + '' + '" y="220" width="160" height="380" fill="transparent"/></g>');
    });
    return s + '<text x="600" y="720" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-style="italic" font-size="36" fill="#e8c870" opacity=".8" pointer-events="none">Nimm nur, was passt.</text>' + A.vClose();
  }

  /* ---------- Level 3: Küche, Schlafsaal, Waffenkammer, Windenkammer ---------- */
  var WO = { base: WWALL, mort: '#2e2622', kind: 'stone', ceil: 'beam', floor: 'stone', bg: 'wandW' };
  function wo(seed, extra) { var o = {}; for (var k in WO) o[k] = WO[k]; o.seed = seed; for (var j in extra || {}) o[j] = extra[j]; return o; }
  function kuecheHerd() {
    var p = 'w4-', bub = '';
    for (var i = 0; i < 5; i++) bub += '<circle cx="' + (560 + i * 20) + '" cy="' + (392 - (i % 2) * 6) + '" r="' + (5 + (i % 3) * 2) + '" fill="#c8a060" class="bubble d' + (i % 3) + '"/>';
    return scene(p, 'Burgküche – Herd', '',
      chamber(p, wo(421, { light: [600, 470, 560, '#ff9a4a'] })) +
      // großer Herd mit Rauchfang
      '<g pointer-events="none"><path d="M380 520V340h440v180Z" fill="#4a3c38" stroke="#1e1614" stroke-width="6"/><path d="M360 340h480l-60-170H420Z" fill="#5a4a46" stroke="#1e1614" stroke-width="6"/><path d="M360 340h480l-60-170H420Z" fill="url(#tex-stone)"/>' +
      '<path d="M420 520v-120q0-30 30-30h300q30 0 30 30v120Z" fill="#140e0c"/><circle cx="600" cy="500" r="150" fill="url(#' + p + 'tglow)" class="flicker"/>' +
      '<g class="flicker"><path d="M500 516c0-30 30-40 40-60 6 30 30 30 20 60Z" fill="#ff6a1a"/><path d="M620 516c0-30 30-40 40-60 6 30 30 30 20 60Z" fill="#ff8a2a"/><path d="M560 516c0-20 14-30 20-44 6 20 20 26 12 44Z" fill="#ffe08a"/></g>' +
      '<path d="M600 300v60" stroke="#2a2a30" stroke-width="5"/></g>' +
      hs('kessel', 'Kessel mit Suppe', '<path d="M530 400c0 60 140 60 140 0Z" fill="#2a2a30" stroke="#0e0e12" stroke-width="4"/><ellipse cx="600" cy="400" rx="70" ry="14" fill="#8a6a30"/>' + bub + '<path d="M530 396c0-40 140-40 140 0" stroke="#3a3a44" stroke-width="5" fill="none"/>') +
      // Pfannen an der Wand
      hs('pfannen', 'Pfannen und Kellen', '<g transform="translate(250 300)"><path d="M0-80v40" stroke="#5a3a1e" stroke-width="6"/><circle cy="0" r="40" fill="#3a3e48" stroke="#1b2028" stroke-width="4"/><circle cy="0" r="30" fill="#2a2e38"/></g><g transform="translate(950 300)"><path d="M0-80v60" stroke="#5a3a1e" stroke-width="6"/><ellipse cx="0" cy="10" rx="24" ry="30" fill="url(#' + p + 'brass)" stroke="#6b3d08" stroke-width="3"/></g>') +
      // Tisch mit Gemüse
      '<g filter="url(#' + p + 'sh)" pointer-events="none"><path d="M190 640h260l30 30H160Z" fill="#7a5230" stroke="#2a1a0e" stroke-width="4"/><path d="M180 670v100M460 670v100" stroke="#3a2414" stroke-width="18"/></g>' +
      hs('gemuese', 'Rüben und Zwiebeln', '<circle cx="250" cy="626" r="18" fill="#c87a3a" stroke="#6a3a10" stroke-width="3"/><circle cx="290" cy="630" r="15" fill="#e8d8a0" stroke="#8a7a40" stroke-width="3"/><path d="M330 640c0-30 40-30 40 0Z" fill="#8a2a5a" stroke="#4a0e2a" stroke-width="3"/><path d="M350 612l-6-16M354 612l8-14" stroke="#4a8a3a" stroke-width="4"/>') +
      hs('katze', 'Katze auf der Ofenbank', '<g transform="translate(900 620)"><path d="M-60 20c0-40 40-50 80-40 20 4 30 24 20 40Z" fill="#c8883a" stroke="#5a3010" stroke-width="3"/><circle cx="34" cy="-6" r="20" fill="#c8883a" stroke="#5a3010" stroke-width="3"/><path d="M20-22l4-16 10 12M40-22l8-14 4 16" fill="#c8883a" stroke="#5a3010" stroke-width="3"/><path d="M26-6h8M40-6h8" stroke="#2a1a0e" stroke-width="3"/><path d="M-60 20c-20 0-30-10-24-24" stroke="#c8883a" stroke-width="10" fill="none" stroke-linecap="round"/></g>' +
        '<g class="bubble" opacity=".7"><text x="960" y="560" font-family="Nunito, sans-serif" font-weight="900" font-size="22" fill="#ffe3a1">z</text></g>') +
      '<path d="' + sideDoorD(1, 0.9, 2.2, 0.36) + '" fill="#1a1410"/>' + exitSign(1, 'Wachstube', 1030, 560, 'r') +
      chamberLight(p));
  }
  function kuechePumpe() {
    var p = 'w5-', f = F(), k = P().pump || 0, ang = [0, -24, 18, -24][k % 4];
    return scene(p, 'Burgküche – Pumpe', '<linearGradient id="w5-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8ac8f0"/><stop offset="1" stop-color="#3a7ab0"/></linearGradient>',
      chamber(p, wo(433, { light: [600, 380, 520, '#ffc070'] })) +
      // Regal mit Geschirr
      '<g pointer-events="none"><rect x="340" y="250" width="200" height="12" fill="#5a3a1e"/><rect x="660" y="250" width="200" height="12" fill="#5a3a1e"/>' +
      [360, 400, 440, 480].map(function (x) { return '<ellipse cx="' + x + '" cy="242" rx="16" ry="8" fill="#d8d2c4" stroke="#8a8474" stroke-width="2"/>'; }).join('') + '</g>' +
      hs('krugL', 'Leerer Tonkrug im Regal', '<g data-if="!krugL"><path d="M720 250c-26 0-30-56 0-64h44c30 8 26 64 0 64Z" fill="#a8603a" stroke="#4a2414" stroke-width="3"/><path d="M728 186v-12h30v12" fill="#a8603a" stroke="#4a2414" stroke-width="3"/><path d="M764 200c22 0 22 34 0 34" stroke="#4a2414" stroke-width="5" fill="none"/></g>') +
      // Steinbecken
      '<g filter="url(#' + p + 'sh)" pointer-events="none"><path d="M420 560h360l-20 90H440Z" fill="#6a6670" stroke="#22222a" stroke-width="5"/><path d="M420 560h360l-20 90H440Z" fill="url(#tex-stone)"/><path d="M440 570h320l-10 20H450Z" fill="#1a1a22"/></g>' +
      // Pumpe
      '<g pointer-events="none"><rect x="560" y="330" width="60" height="240" rx="10" fill="url(#' + p + 'iron)" stroke="#1b2028" stroke-width="4"/><path d="M560 400h-50v20h40" fill="url(#' + p + 'iron)" stroke="#1b2028" stroke-width="3"/></g>' +
      '<g data-if="krugUnter"><path d="M494 590c-22 0-26-46 0-52h36c24 6 22 52 0 52Z" fill="#a8603a" stroke="#4a2414" stroke-width="3"/>' + (f.krugVoll ? '<ellipse cx="512" cy="542" rx="16" ry="4" fill="#5a9acb"/>' : '') + '</g>' +
      (k % 2 ? '<path d="M520 420v120" stroke="url(#w5-water)" stroke-width="8" stroke-linecap="round" pointer-events="none"/>' : '') +
      hs('pumpe', 'Schwengelpumpe', '<g transform="rotate(' + ang + ' 590 340)"><path d="M590 340l150-40" stroke="#3a3e48" stroke-width="14" stroke-linecap="round"/><rect x="730" y="280" width="40" height="22" rx="8" fill="#6a4426" transform="rotate(-15 750 290)"/></g><circle cx="590" cy="340" r="14" fill="#2a2e38"/><rect x="540" y="320" width="230" height="260" fill="transparent"/>') +
      '<path d="' + sideDoorD(-1, 0.9, 2.2, 0.36) + '" fill="#1a1410"/>' + exitSign(4, 'Zum Herd', 175, 560, 'l') +
      chamberLight(p));
  }
  function bunk(x, s, flip) {
    return '<g transform="translate(' + x + ' 0) scale(' + (flip ? -s : s) + ' ' + s + ')"><path d="M0 300v420M220 330v370" stroke="#4a2e16" stroke-width="18"/><path d="M0 420l220 20v30L0 450ZM0 640l220 16v30L0 670Z" fill="#6a4426" stroke="#2a1a0e" stroke-width="3"/>' +
      '<path d="M4 410l212 20c0-20-10-30-30-30L20 384c-10 0-16 10-16 26Z" fill="#6a7a9a" stroke="#2a3040" stroke-width="3"/><path d="M4 630l212 16c0-20-10-30-30-30L20 604c-10 0-16 10-16 26Z" fill="#7a6a5a" stroke="#3a2a1a" stroke-width="3"/></g>';
  }
  function schlafBetten() {
    var p = 'w6-', f = F();
    return scene(p, 'Schlafsaal – Betten', '',
      chamber(p, wo(445, { kind: 'plaster', base: [150, 136, 118], floor: 'wood', light: [600, 300, 520, '#a8c0ff'] })) +
      '<rect x="560" y="210" width="80" height="120" rx="40" fill="#0a1030" stroke="#4a3a2a" stroke-width="10"/><circle cx="610" cy="250" r="10" fill="#fbf1d0" opacity=".8"/>' +
      '<g pointer-events="none" filter="url(#' + p + 'sh)">' + bunk(40, 1, false) + bunk(1160, 1, true) + '</g>' +
      // schlafender Wächter im unteren rechten Bett
      hs('waechter', 'Schlafender Wächter', '<g transform="translate(990 610)"><ellipse cx="0" cy="0" rx="120" ry="30" fill="#8a6a5a"/><circle cx="96" cy="-20" r="28" fill="#e8b89a" stroke="#8a5a40" stroke-width="3"/><path d="M80-34c10-14 40-14 44 4" fill="#5a3a1e"/><path d="M84-18h10M104-18h10" stroke="#2a1a0e" stroke-width="3"/><ellipse cx="102" cy="-6" rx="6" ry="4" fill="#8a3a2a"/></g>' +
        '<g class="bubble"><text x="1060" y="540" font-family="Nunito, sans-serif" font-weight="900" font-size="30" fill="#ffe3a1">Z</text></g><g class="bubble d1"><text x="1090" y="510" font-family="Nunito, sans-serif" font-weight="900" font-size="22" fill="#ffe3a1">z</text></g>') +
      hs('kissen', 'Kopfkissen im oberen Bett', '<path d="M110 388c0-16 60-18 80-4 4 12-10 20-30 20h-30c-14 0-20-6-20-16Z" fill="#efe4c8" stroke="#8a7a5a" stroke-width="3"/>' + (f.zettelK ? '' : '<rect x="150" y="372" width="34" height="20" fill="#f4ecd8" stroke="#8a7a5a" stroke-width="2" transform="rotate(-12 167 382)"/>')) +
      hs('stiefel', 'Stiefel vor dem Bett', '<path d="M760 720v-60h30v40h30v20Z" fill="#3a2414" stroke="#1a0e06" stroke-width="3"/><path d="M830 728v-60h30v40h30v20Z" fill="#3a2414" stroke="#1a0e06" stroke-width="3"/>') +
      exitSign(2, 'Wachstube', 600, 750, 'd') + chamberLight(p, 0.12));
  }
  function schlafSpind() {
    var p = 'w7-', f = F();
    var spind = function (x, i) {
      var open = i === 0 || (i === 1 && f.spind);
      return '<g filter="url(#' + p + 'sh)"><rect x="' + x + '" y="230" width="140" height="300" fill="#3a2414" stroke="#1a0e06" stroke-width="4"/><rect x="' + (x + 10) + '" y="240" width="120" height="280" fill="#140a04"/>' +
        (i === 0 ? '<path d="M' + (x + 30) + ' 300c0-30 80-30 80 0v20h-80Z" fill="url(#' + p + 'iron)"/><rect x="' + (x + 24) + '" y="430" width="90" height="80" fill="#5a4a3a"/>' : '') +
        (i === 1 ? '<g data-if="!oel"><path d="M' + (x + 50) + ' 500c-14 0-16-40 0-44h30c16 4 14 44 0 44Z" fill="url(#' + p + 'brass)" stroke="#6b3d08" stroke-width="3"/><path d="M' + (x + 80) + ' 470l30-30" stroke="#6b3d08" stroke-width="6" stroke-linecap="round"/></g><path d="M' + (x + 20) + ' 300h100" stroke="#5a5a66" stroke-width="5"/><path d="M' + (x + 40) + ' 300v120M' + (x + 90) + ' 300v100" stroke="#6a4a3a" stroke-width="14"/>' : '') +
        (open ? '<path d="M' + (x + 140) + ' 230l50 20v260l-50 20Z" fill="#5a3a1e" stroke="#1a0e06" stroke-width="3"/>' : '<rect x="' + x + '" y="230" width="140" height="300" fill="url(#' + p + 'wood)" stroke="#1a0e06" stroke-width="4"/><rect x="' + x + '" y="230" width="140" height="300" fill="url(#tex-woodv)"/><path d="M' + (x + 20) + ' 260h100M' + (x + 20) + ' 270h100" stroke="#1a0e06" stroke-width="3" opacity=".6"/><circle cx="' + (x + 120) + '" cy="390" r="7" fill="url(#' + p + 'brass)"/>') + '</g>';
    };
    return scene(p, 'Schlafsaal – Spinde', '',
      chamber(p, wo(457, { kind: 'plaster', base: [150, 136, 118], floor: 'wood', light: [600, 320, 520, '#ffc070'] })) +
      '<g pointer-events="none">' + spind(340, 0) + '</g>' + hs('spind', 'Spind in der Mitte', spind(530, 1)) + '<g pointer-events="none">' + spind(720, 2) + '</g>' +
      '<text x="600" y="224" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-style="italic" font-size="18" fill="#2a1a0e" pointer-events="none">Hauptmann Ruprecht</text>' +
      hs('helm', 'Helm im linken Spind', '<rect x="360" y="270" width="100" height="70" fill="transparent"/>') +
      hs('waschschuessel', 'Waschschüssel', '<path d="M140 640h160l-20 30H160Z" fill="#8a9aa8" stroke="#2a3440" stroke-width="3"/><path d="M190 640v-30h60v30" fill="none" stroke="#2a3440" stroke-width="3"/>') +
      exitSign(2, 'Wachstube', 600, 750, 'd') + chamberLight(p));
  }
  function waffenKammer() {
    var p = 'w8-', f = F();
    var spears = ''; for (var i = 0; i < 6; i++) { var x = 360 + i * 34; spears += '<path d="M' + x + ' 510V230" stroke="#6a4426" stroke-width="7"/><path d="M' + x + ' 230l-9 24h18Z" fill="url(#' + p + 'iron)" stroke="#22272e" stroke-width="2"/>'; }
    return scene(p, 'Waffenkammer', '',
      chamber(p, wo(469, { light: [600, 300, 560, '#ffb060'] })) + torch(820, 260, p) +
      hs('speere', 'Speere im Ständer', spears + '<rect x="340" y="490" width="200" height="20" fill="#5a3a1e"/>') +
      hs('schilde', 'Schilde an der Wand', '<g><circle cx="660" cy="300" r="46" fill="#2a3a7a" stroke="url(#' + p + 'iron)" stroke-width="8"/><path d="M640 280l40 40M680 280l-40 40" stroke="#e8c870" stroke-width="6"/><path d="M720 260h90v60l-45 40-45-40Z" fill="#7a2a2a" stroke="url(#' + p + 'iron)" stroke-width="6"/></g>') +
      // Werkzeugbrett mit Kurbel
      '<rect x="600" y="380" width="260" height="120" fill="#5a3a1e" stroke="#2a1a0e" stroke-width="4" pointer-events="none"/><rect x="600" y="380" width="260" height="120" fill="url(#tex-wood)" pointer-events="none"/>' +
      '<g pointer-events="none"><path d="M630 400l40 80M700 400v80" stroke="#6a6a74" stroke-width="8"/><circle cx="700" cy="400" r="10" fill="none" stroke="#6a6a74" stroke-width="5"/></g>' +
      hs('kurbelW', 'Große Eisenkurbel am Werkzeugbrett', '<g data-if="!kurbel"><path d="M760 400h60v60" stroke="#1b2028" stroke-width="16" fill="none" stroke-linecap="round"/><path d="M760 400h60v60" stroke="url(#' + p + 'iron)" stroke-width="10" fill="none" stroke-linecap="round"/><rect x="744" y="390" width="22" height="22" fill="#2a2e38"/><rect x="808" y="456" width="24" height="40" rx="8" fill="#6a4426"/></g>') +
      hs('ruestung2', 'Rüstung auf einem Ständer', '<g transform="translate(200 560)" filter="url(#' + p + 'sh)"><ellipse cx="0" cy="-160" rx="30" ry="36" fill="url(#' + p + 'iron)" stroke="#22272e" stroke-width="3"/><path d="M-36-120h72l10 110h-92Z" fill="url(#' + p + 'iron)" stroke="#22272e" stroke-width="3"/><path d="M-30-10l-6 180M30-10l6 180" stroke="#5a626e" stroke-width="16" stroke-linecap="round"/></g>') +
      hs('pfeile', 'Köcher mit Pfeilen', '<path d="M960 720l40-160h40l-20 160Z" fill="#6a4426" stroke="#2a1a0e" stroke-width="3"/><g stroke="#c8b88a" stroke-width="3">' + [990, 1004, 1018].map(function (x) { return '<path d="M' + x + ' 560l10-60"/>'; }).join('') + '</g>') +
      exitSign(3, 'Wachstube', 600, 750, 'd') + chamberLight(p));
  }
  function windenKammer() {
    var p = 'w9-', f = F(), w = P().win || 0;
    return scene(p, 'Windenkammer über dem Tor', '',
      chamber(p, wo(481, { floor: 'wood', light: [600, 300, 520, '#ffc070'] })) +
      '<rect x="560" y="240" width="80" height="130" rx="10" fill="#0a1030" stroke="#3a2e28" stroke-width="10"/>' +
      // Loch im Boden mit Ketten
      '<path d="M470 600h260l40 60H430Z" fill="#0a0808" stroke="#2a1a0e" stroke-width="5"/>' +
      // Winde
      '<g pointer-events="none" filter="url(#' + p + 'sh)"><path d="M380 600V420M820 600V420" stroke="#4a2e16" stroke-width="30"/><rect x="360" y="400" width="480" height="30" fill="#5a3a1e" stroke="#2a1a0e" stroke-width="4"/></g>' +
      hs('winde', 'Seilwinde für den Torbalken', '<g><rect x="420" y="440" width="360" height="90" rx="40" fill="#7a5230" stroke="#2a1a0e" stroke-width="5"/><rect x="420" y="440" width="360" height="90" rx="40" fill="url(#tex-woodv)"/>' +
        '<g stroke="#3a3e48" stroke-width="8">' + [0, 1, 2, 3, 4, 5].map(function (i) { return '<path d="M' + (450 + i * 56) + ' 444v82"/>'; }).join('') + '</g>' + '<path d="M600 530v' + (90 - w * 20) + '" stroke="#5a5e68" stroke-width="10" stroke-dasharray="10 6"/>' +
        '<rect x="796" y="470" width="30" height="30" fill="#2a2e38" stroke="#1b2028" stroke-width="3"/>' +
        '<g data-if="kurbelOn"><g transform="rotate(' + (w * 90) + ' 811 485)"><path d="M811 485h60v60" stroke="#1b2028" stroke-width="16" fill="none" stroke-linecap="round"/><path d="M811 485h60v60" stroke="url(#' + p + 'iron)" stroke-width="10" fill="none" stroke-linecap="round"/><rect x="859" y="540" width="24" height="40" rx="8" fill="#6a4426"/></g></g>' +
        '<g data-if="geoelt"><ellipse cx="811" cy="510" rx="14" ry="5" fill="#e8c050" opacity=".7"/></g></g>') +
      hs('gucklock', 'Guckloch im Boden', '<rect x="300" y="680" width="60" height="30" rx="6" fill="#0a0808" stroke="#2a1a0e" stroke-width="3"/>') +
      exitSign(0, 'Wachstube', 600, 750, 'd') + chamberLight(p));
  }
  function wachbuch() {
    A.book({
      title: 'Wachbuch', intro: 'Ein dickes Buch mit rotem Einband. Die Ecken sind angesengt.',
      pages: [
        { svg: bookPage('Dienstplan', [['Tor: Gernot', 16, 1], ['Kerker: Fritz', 16, 1], ['Turm: niemand', 16, 1], ['(der Rabe wacht)', 15, 1, '#7a6a5a'], '|', ['Torbalken nur mit', 16, 1], ['der Winde oben', 16, 1], ['bewegen! Kurbel liegt', 16, 1], ['in der Waffenkammer.', 16, 1]]) },
        { svg: bookPage('Parole', [['Für den Schlüssel-', 16, 1], ['schrank gilt: die', 16, 1], ['Wappentiere, nach ihren', 16, 1], ['Sternen geordnet –', 16, 1], '|', ['vom kleinsten zum', 16, 1], ['größten. Nimm jeweils', 16, 1], ['den ersten Buchstaben.', 16, 1], ['Nicht weitersagen!', 16, 1, '#5a1410']]) }
      ],
      onPage: function (k) { if (k === 1) { F().buch = true; A.addNote('parole'); } }
    });
  }
  function windePuzzle() {
    var f = F();
    if (!f.geoelt) { A.tone(1800, 0.5, 'sawtooth', 0.04, 0, 2400); A.tone(1500, 0.5, 'sawtooth', 0.04, 0.3, 2100); A.say('QUIIIETSCH! Unten grunzt jemand im Schlaf. Schnell aufhören – erst muss Öl an die Achse!'); return; }
    var w = (P().win || 0) + 1; P().win = w; A.save(); A.tone(200 + w * 40, 0.3, 'sawtooth', 0.03, 0, 140 + w * 40);
    if (w >= 3) { f.balken = true; A.save(); A.renderRoom(null); A.sfx.open(); A.say('Die Kette spannt sich. Unten hebt sich mit einem dumpfen Rumpeln der Torbalken!'); return; }
    A.renderRoom(null); A.say(w === 1 ? 'Die Winde dreht sich leise. Die Kette strafft sich …' : 'Noch eine Umdrehung!');
  }
  function actW(id, n) {
    var f = F(), sel = A.sel;
    switch (id) {
      case 'wandW': if (sel) return A.useFail(); A.say('Ein runder Turmraum. Mit den Pfeilen drehst du dich einmal ringsum.'); return;
      case 'tor': if (sel === 'tschl') return actW('torschloss'); if (sel) return A.useFail(); A.say('Das große Burgtor. Dahinter liegt der Burghof – und die Freiheit!'); return;
      case 'torschloss':
        if (sel === 'tschl' && !f.balken) { A.sfx.err(); A.say('Der Schlüssel dreht sich – aber das Tor bewegt sich keinen Zentimeter. Der schwere Torbalken liegt noch quer davor!'); return; }
        if (sel === 'tschl') { A.take('tschl'); A.openDoor('doorG'); return; }
        if (sel) return A.useFail();
        A.addNote('krone'); A.say('Das Schlossblech hat die Form einer Krone. Der passende Schlüssel hat bestimmt auch eine Krone.'); return;
      case 'luke': if (sel) return A.useFail(); A.say('Durch diese Falltür bist du aus dem Tunnel gekrochen.'); return;
      case 'ruestung': if (sel) return A.useFail(); A.tone(900, 0.08, 'square', 0.04); A.tone(700, 0.08, 'square', 0.04, 0.1); A.say('Klapper! Die Rüstung ist leer. Puh.'); return;
      case 'feuer':
        if (sel === 'krug') { A.take('krug'); f.fireOut = true; A.sfx.water(); A.renderRoom(null); A.say('Zisch! Das Feuer ist aus. Jetzt kommst du an den Kaminsims.'); return; }
        if (sel) return A.useFail();
        A.say(f.fireOut ? 'Nur noch Asche und etwas Rauch.' : 'Das Feuer lodert hoch. Viel zu heiß, um nah heranzugehen.'); return;
      case 'buch':
        if (sel) return A.useFail();
        if (!f.fireOut) { A.sfx.err(); A.say('Das Buch liegt direkt über den Flammen. Au, heiß! Erst muss das Feuer aus.'); return; }
        A.sfx.look(); wachbuch(); return;
      case 'go': if (sel) A.unsel(); A.goWall(n, 1); return;
      case 'balkenT': if (sel) return A.useFail(); A.say('Ein Balken, so dick wie ein Baumstamm. Ketten führen nach oben – dort muss eine Winde sein.'); return;
      case 'wtuer':
        if (sel === 'ringschl') { A.take('ringschl'); f.wtuer = true; A.sfx.open(); A.renderRoom(null); A.say('Klack! Die Eisentür zur Waffenkammer ist offen.'); return; }
        if (sel) return A.useFail();
        A.addNote('ring'); A.say('Eine Eisentür. Das Schlüsselloch sitzt in einem Messingring.'); return;
      case 'kessel': if (sel) return A.useFail(); A.say('Rübensuppe. Sie blubbert gemütlich vor sich hin.'); return;
      case 'pfannen': if (sel) return A.useFail(); A.tone(1200, 0.3, 'sine', 0.03); A.say('Pling! Die Pfannen schaukeln an ihren Haken.'); return;
      case 'gemuese': if (sel) return A.useFail(); A.say('Rüben, Zwiebeln und eine Rote Bete.'); return;
      case 'katze': if (sel) return A.useFail(); A.tone(500, 0.4, 'sine', 0.04, 0, 380); A.say('Die Katze schnurrt und öffnet ein Auge. Dann schläft sie weiter.'); return;
      case 'krugL': if (sel) return A.useFail(); f.krugL = true; A.update(); A.give('krugL'); A.say('Ein leerer Tonkrug.'); return;
      case 'pumpe':
        if (sel === 'krugL') { A.take('krugL'); f.krugUnter = true; A.update(); A.say('Du stellst den Krug unter den Wasserhahn.'); return; }
        if (sel) return A.useFail();
        var pk = (P().pump || 0) + 1; P().pump = pk; A.save(); A.tone(220, 0.15, 'sawtooth', 0.03, 0, 160); A.renderRoom(null);
        if (!f.krugUnter) { A.sfx.water(); A.say('Schwapp! Wasser plätschert ins leere Becken. Stell doch etwas darunter.'); return; }
        if (f.krugVoll) { f.krugUnter = false; f.krugVoll = false; A.update(); A.give('krug'); A.say('Du nimmst den vollen Krug. Schwer!'); return; }
        if (pk >= 3) { f.krugVoll = true; A.sfx.water(); A.renderRoom(null); A.say('Der Krug ist voll! Tippe nochmal, um ihn zu nehmen.'); return; }
        A.say('Quietsch, quietsch – noch ein paar Mal pumpen.'); return;
      case 'waechter': if (sel) return A.useFail(); A.say('„Chrrr … pfff … chrrr …“ Der Wächter schläft tief und fest. Psst!'); return;
      case 'kissen':
        if (sel) return A.useFail();
        if (!f.zettelK) { f.zettelK = true; A.save(); A.renderRoom(null); }
        A.addNote('oelen'); A.say('Unter dem Kissen steckt ein Zettel: „Die Torwinde quietscht wie eine Sau. Erst ölen – sonst wacht die ganze Burg auf!“'); return;
      case 'stiefel': if (sel) return A.useFail(); A.say('Stinkestiefel. Puh!'); return;
      case 'spind':
        if (sel) return A.useFail();
        if (!f.spind) {
          if (!P().sruck) { P().sruck = 1; A.save(); A.tone(140, 0.12, 'sawtooth', 0.04); A.say('Die Spindtür klemmt. Noch einmal kräftig ziehen!'); return; }
          f.spind = true; A.save(); A.tone(200, 0.2, 'sawtooth', 0.04, 0, 120); A.renderRoom(null); A.say('Ruck! Im Spind hängen alte Hosen – und unten steht ein Ölkännchen.'); return;
        }
        if (!f.oel) { f.oel = true; A.update(); A.give('oel'); A.say('Ein Ölkännchen. Damit quietscht nichts mehr.'); return; }
        A.say('Nur noch alte Hosen.'); return;
      case 'helm': if (sel) return A.useFail(); A.say('Ein verbeulter Helm und eine Decke.'); return;
      case 'waschschuessel': if (sel) return A.useFail(); A.say('Das Wasser in der Schüssel ist eiskalt.'); return;
      case 'speere': if (sel) return A.useFail(); A.say('Lange Speere. Lieber nicht anfassen.'); return;
      case 'schilde': if (sel) return A.useFail(); A.tone(600, 0.2, 'square', 0.03); A.say('Bong! Die Schilde tragen die Farben der Burg.'); return;
      case 'kurbelW': if (sel) return A.useFail(); f.kurbel = true; A.update(); A.give('kurbel'); A.say('Eine schwere Eisenkurbel mit Vierkant-Ende.'); return;
      case 'ruestung2': if (sel) return A.useFail(); A.tone(900, 0.08, 'square', 0.04); A.say('Klonk. Auch diese Rüstung ist leer.'); return;
      case 'pfeile': if (sel) return A.useFail(); A.say('Ein Köcher voller Pfeile mit grauen Gänsefedern.'); return;
      case 'gucklock': if (sel) return A.useFail(); A.say('Durch das Loch siehst du direkt auf den Torbalken hinunter.'); return;
      case 'winde':
        if (sel === 'oel') { A.take('oel'); f.geoelt = true; A.update(); A.tone(300, 0.3, 'sine', 0.03); A.say('Gluck, gluck. Die Achse der Winde glänzt jetzt vor Öl.'); return; }
        if (sel === 'kurbel') { A.take('kurbel'); f.kurbelOn = true; A.update(); A.sfx.open(); A.say('Die Kurbel passt genau auf den Vierkant der Winde.'); return; }
        if (sel) return A.useFail();
        if (f.balken) { A.say('Der Torbalken ist oben.'); return; }
        if (!f.kurbelOn) { A.say('Eine große Winde. Am Vierkant fehlt eine Kurbel.'); return; }
        windePuzzle(); return;
      case 'wappen': if (sel) return A.useFail(); A.addNote('wappen'); A.say('Vier Wappen: Rabe mit 3 Sternen, Taube mit 1 Stern, Marder mit 4 Sternen, Uhu mit 2 Sternen.'); return;
      case 'teller': if (sel) return A.useFail(); A.say('Brotkrusten. Die Wachen hatten wohl Hunger.'); return;
      case 'karten': if (sel) return A.useFail(); A.say('Die Wachen haben Karten gespielt. Wer gewonnen hat, verrät keiner.'); return;
      case 'schild': if (sel) return A.useFail(); A.say('Ein verbeulter Rundschild.'); return;
      case 'schrank':
        if (sel) return A.useFail();
        if (f.schrank) { A.goView('brett'); return; }
        var LET = ['A', 'E', 'M', 'R', 'S', 'T', 'U', 'L'];
        A.wheels({
          key: 'parole', count: 4, n: LET.length, title: 'Buchstabenschloss am Glasschrank', intro: 'Vier Räder mit Buchstaben. Darüber: „Nur wer die Parole kennt.“',
          render: function (v) { return LET[v]; }, label: function (v) { return LET[v]; },
          solution: [LET.indexOf('T'), LET.indexOf('U'), LET.indexOf('R'), LET.indexOf('M')], okMsg: 'Klick! Die Glastür schwingt auf.',
          idea: function () { return A.S.notes.indexOf('parole') >= 0 ? 'Ordne die Wappentiere nach ihren Sternen: Taube (1), Uhu (2), Rabe (3), Marder (4). Die Anfangsbuchstaben ergeben die Parole.' : 'Die Parole steht im Wachbuch auf dem Kaminsims – aber da ist es gerade sehr heiß.'; },
          done: function () { f.schrank = true; A.save(); A.renderRoom(null); A.say('Der Schrank ist offen. Am Brett hängen fünf Schlüssel mit verschiedenen Griffen.'); }
        });
        return;
      case 'brettBg': if (sel) return A.useFail(); A.say('Fünf Schlüssel. Welcher passt wohl ins Burgtor?'); return;
      case 'key':
        if (sel) return A.useFail();
        var k = KEYS[n];
        if (k === 'krone') { f.tkey = true; A.update(); A.give('tschl'); A.say('Der Schlüssel mit der Krone – wie das Schloss am Burgtor!'); return; }
        if (k === 'kreis' && A.S.notes.indexOf('ring') >= 0) { f.rkey0 = true; A.update(); A.give('ringschl'); A.say('Der Schlüssel mit dem Ring-Griff – wie das Schloss an der Waffenkammer!'); return; }
        A.sfx.err(); A.say('Ein Schlüssel mit ' + KEY_NAME[k] + '-Griff. ' + (A.S.notes.indexOf('krone') >= 0 ? 'Die Schlösser hier sehen anders aus.' : 'Wofür ist der wohl? Schau dir erst die Schlösser in der Wachstube genau an.')); return;
    }
  }
  function hintW(f, seen) {
    if (!f.schrank) {
      if (!seen('parole')) {
        if (!f.fireOut) {
          if (A.has('krug')) return ['fire2', 'Wasser gegen Feuer.', 'Dreh dich zum Kamin, wähle den Krug und tippe auf das Feuer.'];
          if (!f.krugL) return ['krugL', 'Auf dem Kaminsims liegt ein Buch – aber das Feuer ist zu heiß. Du brauchst Wasser.', 'Geh durch die Tür neben dem Kamin in die Küche. Im Regal bei der Pumpe steht ein leerer Krug.'];
          if (!f.krugUnter) return ['pumpe', 'Die Pumpe gibt Wasser.', 'Wähle in der Küche den leeren Krug und tippe auf die Pumpe.'];
          return ['pump2', 'Pumpen!', 'Tippe mehrmals auf den Pumpenschwengel, bis der Krug voll ist, und nimm ihn.'];
        }
        return ['buch', 'Das Feuer ist aus.', 'Tippe das Wachbuch auf dem Kaminsims an und blättere um.'];
      }
      return seen('wappen') ? ['turm', 'Sortiere die Tiere nach ihren Sternen.', 'Taube 1, Uhu 2, Rabe 3, Marder 4 → T U R M. Stelle den Glasschrank auf TURM.'] : ['wappen', 'Die Parole hängt mit den vier Wappen zusammen.', 'Sieh dir die Wappen an: Taube 1, Uhu 2, Rabe 3, Marder 4 Sterne. Die Parole ist TURM.'];
    }
    if (!f.balken) {
      if (!f.kurbel && !f.kurbelOn) {
        if (!f.wtuer) {
          if (!f.rkey0) return seen('ring') ? ['ringk', 'Das Schloss der Waffenkammer sitzt in einem Ring.', 'Nimm am Schlüsselbrett im Glasschrank den Schlüssel mit dem Ring-Griff.'] : ['ring', 'Im Wachbuch steht: Die Kurbel liegt in der Waffenkammer.', 'Sieh dir die Eisentür neben dem Schlüsselschrank genau an – dann weißt du, welcher Schlüssel passt.'];
          return ['wtuer', 'Du hast den Ring-Schlüssel.', 'Wähle ihn und tippe auf die Eisentür zur Waffenkammer.'];
        }
        return ['kurbel', 'In der Waffenkammer hängt Werkzeug.', 'Nimm die Eisenkurbel vom Werkzeugbrett in der Waffenkammer.'];
      }
      if (!f.geoelt) return f.oel || A.has('oel') ? ['oel2', 'Erst ölen, dann kurbeln.', 'Geh zur Windenkammer (Treppe neben dem Burgtor), wähle das Öl und tippe auf die Winde.'] : (seen('oelen') ? ['oel', 'Wo bewahren Wachen ihre Sachen auf?', 'Im Schlafsaal klemmt der mittlere Spind. Zieh zweimal daran und nimm das Ölkännchen.'] : ['kissen', 'Die Winde ist alt. Im Schlafsaal weiß jemand mehr darüber.', 'Sieh unter dem Kopfkissen im oberen Bett im Schlafsaal nach.']);
      if (!f.kurbelOn) return ['kurbelOn', 'Die Winde braucht eine Kurbel.', 'Wähle die Kurbel und tippe in der Windenkammer auf die Winde.'];
      return ['winde', 'Jetzt kurbeln!', 'Tippe in der Windenkammer dreimal auf die Winde, bis der Torbalken oben ist.'];
    }
    if (!f.tkey) return ['key', 'Welcher Schlüssel passt? Sieh dir das Schloss am Tor genau an.', 'Das Torschloss hat die Form einer Krone. Nimm im Schrank den Schlüssel mit dem Kronen-Griff.'];
    return ['tor', 'Du hast den Torschlüssel und der Balken ist oben.', 'Wähle den Kronenschlüssel und tippe auf das Schloss am Burgtor.'];
  }

  /* ================= Level 4: Der Rabenturm (Archiv ganz oben, vier Wände) ================= */
  var RWALL = [92, 90, 100];
  var SIEGEL = [ // Reihenfolge der Wachssiegel unter der Schublade
    { k: 'gruen', n: 'Grün', c: '#3f8a4a', d: '#1f4a24' },
    { k: 'rot', n: 'Rot', c: '#b8352c', d: '#5a1410' },
    { k: 'gelb', n: 'Gelb', c: '#e0b23a', d: '#7a5a10' },
    { k: 'blau', n: 'Blau', c: '#3a62b0', d: '#16285a' }
  ];
  var SCOL = [SIEGEL[1], SIEGEL[0], SIEGEL[3], SIEGEL[2], { k: 'weiss', n: 'Weiß', c: '#e8e2d2', d: '#8a8474' }]; // Farben auf den Rädern
  function seal(x, y, s, c) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><path d="M0-30c12 2 18-6 26 4s4 16 6 24-6 14-4 24-10 10-20 8-14 6-24 0-14-4-20-12 0-16-4-24 4-14 14-18 14-8 26-6Z" fill="' + c.c + '" stroke="' + c.d + '" stroke-width="3"/>' +
      '<circle r="17" fill="none" stroke="' + c.d + '" stroke-width="3" opacity=".7"/><path d="M-8 6c4-12 12-16 18-12-4 0-6 4-4 8-6-2-10 0-14 4Z" fill="' + c.d + '" opacity=".75"/><ellipse cx="-8" cy="-12" rx="7" ry="4" fill="#fff" opacity=".35"/></g>';
  }
  function tower(p, seed) { // Turmzimmer: Bruchstein, Deckenbalken, Dielenboden
    return '<g class="hs bg" data-hs="wandR">' + stones(p + 'c', 0, 0, 1200, 640, seed, RWALL, 22, '#262228') + '<rect width="1200" height="640" fill="url(#tex-stone)" opacity=".9"/></g>' +
      '<g pointer-events="none"><rect width="1200" height="70" fill="#1e140c"/><rect width="1200" height="70" fill="url(#tex-wood)"/>' +
      [80, 400, 760, 1080].map(function (x) { return '<path d="M' + x + ' 70l-16 40h70l-16-40Z" fill="#2a1a0e"/>'; }).join('') + '<path d="M0 70h1200" stroke="#0e0804" stroke-width="8"/></g>' +
      '<g pointer-events="none"><path d="M0 640H1200V800H0Z" fill="#4a3020"/>' +
      [0, 1, 2, 3, 4, 5].map(function (k) { var y = 640 + k * k * 6 + k * 14; return '<path d="M0 ' + y + 'H1200" stroke="#1e120a" stroke-width="' + (2 + k) + '"/>'; }).join('') +
      '<path d="M0 640H1200V800H0Z" fill="url(#tex-wood)"/><path d="M0 640H1200" stroke="#000" stroke-opacity=".5" stroke-width="10"/></g>' +
      '<rect width="1200" height="640" fill="url(#' + p + 'shade)" pointer-events="none"/>' +
      '<defs><radialGradient id="cglow"><stop offset="0" stop-color="#ffc06a" stop-opacity=".45"/><stop offset=".4" stop-color="#ff9a3a" stop-opacity=".12"/><stop offset="1" stop-color="#ff9a3a" stop-opacity="0"/></radialGradient></defs>';
  }
  function candle(x, y, lit) {
    return '<g pointer-events="none">' + (lit ? '<circle cx="' + x + '" cy="' + (y - 34) + '" r="150" fill="url(#cglow)" class="flicker"/>' : '') +
      '<rect x="' + (x - 9) + '" y="' + (y - 30) + '" width="18" height="34" rx="3" fill="#efe4c8" stroke="#b8a880" stroke-width="2"/><path d="M' + (x - 9) + ' ' + (y - 26) + 'q4 10 0 16" stroke="#d8ccaa" stroke-width="3" fill="none"/>' +
      '<ellipse cx="' + x + '" cy="' + (y + 6) + '" rx="22" ry="6" fill="#6a5a3a" stroke="#3a2a14" stroke-width="2"/>' +
      (lit ? '<g class="flicker"><path d="M' + x + ' ' + (y - 32) + 'c-8-8-5-18 0-26 5 8 8 18 0 26Z" fill="#ff9a3a"/><path d="M' + x + ' ' + (y - 33) + 'c-3-4-2-9 0-13 2 4 3 9 0 13Z" fill="#fff2b0"/></g>' : '') + '</g>';
  }
  function rTuer() {
    var p = 'r0-', f = F();
    return scene(p, 'Rabenturm – Turmtür', '',
      tower(p, 211) +
      '<path d="M410 640V250q0-120 190-130q190 10 190 130v390Z" fill="#100a08" stroke="#2e2420" stroke-width="22"/>' +
      '<g data-if="tuerW"><path d="M424 640V254q0-106 176-118q176 12 176 118v386Z" fill="#1a2a4a"/><circle cx="690" cy="260" r="26" fill="#fbf1d0"/><path d="M424 600h352v40H424Z" fill="#4a4450"/><path d="M424 600l60-40h232l60 40" fill="#5a5460"/></g>' +
      hs('ttuer', 'Schwere Eichentür',
        '<g' + (f.tuerW ? ' class="door-open"' : '') + '><path d="M424 640V254q0-106 176-118q176 12 176 118v386Z" fill="url(#' + p + 'wood)" stroke="#1a0e06" stroke-width="5"/><path d="M424 640V254q0-106 176-118q176 12 176 118v386Z" fill="url(#tex-woodv)"/>' +
        '<g stroke="#2a1a0e" stroke-width="4" opacity=".55"><path d="M482 170v470M541 146v494M600 138v502M659 146v494M718 170v470"/></g>' +
        '<g fill="url(#' + p + 'iron)" stroke="#1b2028" stroke-width="2"><path d="M424 300h300l20 14-20 14H424Z"/><path d="M424 540h300l20 14-20 14H424Z"/></g>' +
        '<g fill="#22272e">' + [450, 520, 600, 680].map(function (x) { return '<circle cx="' + x + '" cy="314" r="6"/><circle cx="' + x + '" cy="554" r="6"/>'; }).join('') + '</g></g>', ' data-if="!tuerW"') +
      hs('tschloss', 'Türschloss', '<g transform="translate(720 430)"><rect x="-34" y="-46" width="68" height="92" rx="8" fill="url(#' + p + 'iron)" stroke="#1b2028" stroke-width="3"/><rect x="-34" y="-46" width="68" height="92" rx="8" fill="url(#tex-brush)"/><circle cy="-6" r="9" fill="#0e0a08"/><path d="M-4-2h8l3 24h-14Z" fill="#0e0a08"/><path d="M-22-36l44 0" stroke="#fff" stroke-opacity=".25" stroke-width="3"/></g>', ' data-if="!tuerW"') +
      hs('feder', 'Feder im Türspalt', '<g data-if="!feder" transform="translate(790 300) rotate(24)"><path d="M0 0c-8-26-4-60 8-82 12 26 10 60-8 82Z" fill="#141824" stroke="#3a5a8a" stroke-width="2"/><path d="M0 0c4-28 5-56 8-82" stroke="#5ab4c8" stroke-width="2"/><path d="M-3-50c6 3 9 7 12 12" stroke="#f4f4f0" stroke-width="5"/></g>') +
      '<g data-if="tuerW">' + exitSign(9, 'Wehrgang', 600, 470, 'f') + '</g>' + exitSign(0, 'Wendeltreppe', 190, 740, 'd') +
      candle(250, 420, true) + '<path d="M210 424h80l-10 18h-60Z" fill="url(#' + p + 'iron)" pointer-events="none"/>' +
      hs('mantel', 'Haken mit altem Umhang', '<path d="M980 220h40" stroke="#2a2a30" stroke-width="10" stroke-linecap="round"/><path d="M990 222c-40 40-60 200-40 380h120c14-180 0-340-60-380Z" fill="#4a2a3a" stroke="#1e0e14" stroke-width="4"/><path d="M990 222c-40 40-60 200-40 380h120c14-180 0-340-60-380Z" fill="url(#tex-fabric)"/><path d="M970 320c10 100 6 200 0 270" stroke="#1e0e14" stroke-width="3" opacity=".5" fill="none"/>'));
  }
  function rPult() {
    var p = 'r1-', f = F(), open = f.lade;
    var dy = open ? 70 : 0;
    return scene(p, 'Rabenturm – Schreibpult', '',
      tower(p, 223) +
      // Landkarte an der Wand
      hs('karte', 'Alte Landkarte', '<g transform="rotate(-2 600 230)"><rect x="380" y="130" width="440" height="230" fill="#e8d8b0" stroke="#7a5a30" stroke-width="4"/><rect x="380" y="130" width="440" height="230" fill="url(#tex-plaster)"/>' +
        '<path d="M400 300c60-40 100 10 160-30s120 0 180-50 60 20 60 20" stroke="#5a8ab0" stroke-width="5" fill="none"/><path d="M440 200l30-40 30 40ZM700 180l30-44 30 44ZM740 220l22-30 22 30Z" fill="#8a7a5a"/>' +
        '<g transform="translate(500 250)"><rect x="-10" y="-20" width="20" height="20" fill="#5a4a4a"/><path d="M-12-20h24l-12-12Z" fill="#7a3a3a"/></g><circle cx="730" cy="160" r="6" fill="#c8402f"/><path d="M500 240c80-30 160-60 226-76" stroke="#3a2a1a" stroke-width="2" stroke-dasharray="6 6" fill="none"/></g>') +
      // Pult
      '<g filter="url(#' + p + 'sh)" pointer-events="none"><path d="M300 470h600l-20-40H320Z" fill="#6a4426" stroke="#2a1a0e" stroke-width="4"/><path d="M300 470h600l-20-40H320Z" fill="url(#tex-wood)"/>' +
        '<rect x="310" y="470" width="580" height="130" fill="#5a3a1e" stroke="#2a1a0e" stroke-width="4"/><rect x="310" y="470" width="580" height="130" fill="url(#tex-wood)"/>' +
        '<path d="M330 600v100M870 600v100" stroke="#3a2414" stroke-width="26"/></g>' +
      // Schublade (zieht sich heraus)
      hs('lade', 'Schublade im Pult', (open ? '<rect x="440" y="500" width="320" height="80" fill="#140a04"/><path d="M440 500h320l14 ' + dy + 'H426Z" fill="#4a2e16" stroke="#2a1a0e" stroke-width="3"/><path d="M456 508h288l8 ' + (dy - 12) + 'H448Z" fill="#1e120a"/>' +
        '<g transform="rotate(-4 560 540)"><path d="M500 520h110l6 40H496Z" fill="#efe4c8"/><path d="M512 534h80M510 546h70" stroke="#8a7a5a" stroke-width="2"/></g><path d="M640 556l70-34" stroke="#e8e2d2" stroke-width="5" stroke-linecap="round"/>' : '') + '<g transform="translate(0 ' + dy + ')">' +
        '<rect x="440" y="500" width="320" height="80" rx="4" fill="#6a4426" stroke="#2a1a0e" stroke-width="4"/><rect x="440" y="500" width="320" height="80" rx="4" fill="url(#tex-wood)"/>' +
        '<g transform="translate(600 540)"><rect x="-30" y="-8" width="60" height="16" rx="8" fill="url(#' + p + 'brass)" stroke="#6b3d08" stroke-width="2"/></g></g>') +
      // Auf dem Pult
      hs('tinte', 'Tintenfass mit Feder', '<path d="M380 440c-6 0-8-24 0-30h40c8 6 6 30 0 30Z" fill="#1a2030" stroke="#000" stroke-width="2"/><path d="M402 410c10-30 30-60 44-70-4 20-24 50-38 72" fill="#e8e2d2" stroke="#8a8474" stroke-width="2"/>') +
      hs('buchR', 'Aufgeschlagenes Archivbuch', '<path d="M520 436l80-10 80 10-4-30-76-8-76 8Z" fill="#efe4c8" stroke="#7a5a30" stroke-width="3"/><path d="M600 426v-28" stroke="#7a5a30" stroke-width="2"/><g stroke="#8a7a5a" stroke-width="2"><path d="M532 416h50M534 408h44M612 408h50M614 416h44"/></g>') +
      candle(800, 432, true));
  }
  function rFenster() {
    var p = 'r2-', f = F(), r = A.rng(5), st = '';
    for (var i = 0; i < 26; i++) st += '<circle cx="' + (440 + r() * 320).toFixed(0) + '" cy="' + (140 + r() * 200).toFixed(0) + '" r="' + (0.8 + r() * 1.6).toFixed(1) + '" fill="#fff" opacity="' + (0.4 + r() * 0.5).toFixed(2) + '"/>';
    return scene(p, 'Rabenturm – Fenster mit Rabe', '',
      tower(p, 239) +
      '<path d="M430 520V250q0-110 170-120q170 10 170 120v270Z" fill="#141a34" stroke="#2e2420" stroke-width="24"/>' +
      '<g pointer-events="none"><path d="M442 512V252q0-100 158-110q158 10 158 110v260Z" fill="#1a2448"/>' + st + '<circle cx="680" cy="220" r="30" fill="#fbf1d0"/>' +
        '<path d="M442 470c80-60 160-90 230-110s70 20 86 30v122H442Z" fill="#0e1428"/><path d="M640 366l12-14 12 14v20h-24Z" fill="#0e1428"/><circle cx="652" cy="372" r="4" fill="#ffd27a" class="twinkle"/>' +
        '<path d="M520 470L652 372" stroke="#3a4468" stroke-width="2" stroke-dasharray="4 6"/></g>' +
      '<path d="M600 130v390M442 330h316" stroke="#2e2420" stroke-width="10" pointer-events="none"/>' +
      '<path d="M410 520h380v30H410Z" fill="#5a5460" stroke="#2a2428" stroke-width="4" pointer-events="none"/><path d="M410 520h380v30H410Z" fill="url(#tex-stone)" pointer-events="none"/>' +
      // Mondlicht auf dem Boden
      '<path d="M442 552L330 800h560L758 552Z" fill="url(#' + p + 'moon)" pointer-events="none"/>' +
      // Fernrohr
      hs('fernrohr', 'Fernrohr auf Dreibein', '<path d="M300 700l60-180 60 180M360 520v180" stroke="#4a2e16" stroke-width="10" stroke-linecap="round" fill="none"/><g transform="rotate(-24 360 510)"><rect x="280" y="494" width="180" height="32" rx="10" fill="url(#' + p + 'brass)" stroke="#6b3d08" stroke-width="3"/><rect x="260" y="500" width="30" height="20" rx="6" fill="#6b3d08"/><ellipse cx="460" cy="510" rx="8" ry="18" fill="#2a3458" stroke="#6b3d08" stroke-width="3"/></g>') +
      // Rabe Kolk auf der Stange
      '<path d="M820 460h220" stroke="#4a2e16" stroke-width="14" stroke-linecap="round" pointer-events="none"/><path d="M1020 460v200M840 460v200" stroke="#3a2414" stroke-width="10" pointer-events="none"/>' +
      hs('rabe', 'Kolk, der Rabe', '<g transform="translate(930 450)"><path d="M-60-30c-20-40 10-90 60-90 40 0 60 30 60 60 0 30-20 60-50 70l-40 4c-20 0-24-20-30-44Z" fill="#141620"/>' +
        '<path d="M-58-24c-30 10-60 30-80 30 20-14 40-40 70-54Z" fill="#141620"/><path d="M-30-60c20-14 50-10 64 16" stroke="#3a4468" stroke-width="5" fill="none" opacity=".7"/>' +
        '<path d="M50-96l46 10-46 10Z" fill="#2a2a30"/><circle cx="36" cy="-92" r="7" fill="#e8c870"/><circle cx="38" cy="-94" r="3" fill="#000"/><path d="M-10 10v20M20 10v20" stroke="#2a2a30" stroke-width="6"/>' +
        (f.rabe ? '<g transform="translate(98 -88) rotate(12)"><circle r="12" fill="#d8dee6" stroke="#5a6472" stroke-width="2"/><circle r="6" fill="none" stroke="#5a6472" stroke-width="2"/></g>' :
          '<g transform="translate(92 -84) rotate(70)"><circle r="10" fill="none" stroke="#9aa4b2" stroke-width="5"/><rect x="8" y="-3" width="40" height="6" fill="#9aa4b2"/><path d="M40 3v9h5V3M32 3v6h5V3" fill="#9aa4b2"/></g>') + '</g>') +
      // heruntergefallener Schlüssel
      hs('rkey', 'Schlüssel am Boden', '<g data-if="rabe" ><g data-if="!rkey"><g transform="translate(940 720) rotate(-12)"><circle r="14" fill="none" stroke="#1b2028" stroke-width="10"/><circle r="14" fill="none" stroke="#c8d0da" stroke-width="5"/><rect x="12" y="-4" width="50" height="8" fill="#c8d0da" stroke="#1b2028" stroke-width="2"/><path d="M52 4v11h6V4M42 4v8h6V4" fill="#c8d0da" stroke="#1b2028" stroke-width="2"/></g></g></g>'));
  }
  function rRegal() {
    var p = 'r3-', f = F(), r = A.rng(17), sc = '';
    [190, 300, 410].forEach(function (y) {
      for (var x = 220; x < 980; x += 30 + r() * 20) {
        var h = 40 + r() * 34;
        sc += r() < 0.5 ? '<g transform="translate(' + x.toFixed(0) + ' ' + (y - 10) + ')"><ellipse cx="0" cy="0" rx="14" ry="14" fill="#e8d8b0" stroke="#8a7a5a" stroke-width="2"/><circle r="5" fill="none" stroke="#8a7a5a" stroke-width="2"/></g>'
          : '<rect x="' + x.toFixed(0) + '" y="' + (y - h).toFixed(0) + '" width="22" height="' + h.toFixed(0) + '" fill="' + ['#5b3a29', '#3f4a3a', '#6b2f2f', '#4a3a5c'][Math.floor(r() * 4)] + '" stroke="#1e120a" stroke-width="2"/>';
      }
    });
    return scene(p, 'Rabenturm – Archivregal', '',
      tower(p, 251) +
      '<g pointer-events="none" filter="url(#' + p + 'sh)"><rect x="200" y="100" width="800" height="440" fill="#3a2414" stroke="#1e120a" stroke-width="6"/><rect x="200" y="100" width="800" height="440" fill="url(#tex-woodv)"/>' +
        [190, 300, 410, 520].map(function (y) { return '<rect x="200" y="' + y + '" width="800" height="16" fill="#5a3a1e"/>'; }).join('') + sc + '</g>' +
      hs('rollen', 'Durchwühlte Schriftrollen', '<g transform="translate(300 690)"><ellipse rx="70" ry="18" fill="#e8d8b0" stroke="#8a7a5a" stroke-width="3" transform="rotate(-10)"/><ellipse cx="90" cy="20" rx="60" ry="14" fill="#e8d8b0" stroke="#8a7a5a" stroke-width="3" transform="rotate(14 90 20)"/><path d="M-40 30c40-10 120 10 200 0" stroke="#e8d8b0" stroke-width="10" stroke-linecap="round"/></g>') +
      // Kästchen mit Farbrädern
      hs('kiste', 'Eisenbeschlagenes Kästchen', '<g transform="translate(600 640)" filter="url(#' + p + 'sh)">' +
        (f.kiste ? '<path d="M-130-50l-10-80h280l-10 80Z" fill="#4a2e16" stroke="#1e120a" stroke-width="4"/>' : '') +
        '<rect x="-130" y="-50" width="260" height="110" rx="8" fill="#5a3a1e" stroke="#1e120a" stroke-width="4"/><rect x="-130" y="-50" width="260" height="110" rx="8" fill="url(#tex-wood)"/>' +
        '<path d="M-130-30h260M-130 40h260" stroke="url(#' + p + 'iron)" stroke-width="10"/>' +
        (f.kiste ? '<g data-if="!taler"><ellipse cx="0" cy="-48" rx="90" ry="10" fill="#1e120a"/><circle cx="0" cy="-56" r="20" fill="#d8dee6" stroke="#5a6472" stroke-width="3"/><circle cx="-6" cy="-62" r="5" fill="#fff" opacity=".6"/></g>' :
          '<rect x="-92" y="-14" width="184" height="46" rx="6" fill="#2a2a30"/>' + [0, 1, 2, 3].map(function (i) { var c = SCOL[(P().kiste || [0, 0, 0, 0])[i]]; return '<circle cx="' + (-69 + i * 46) + '" cy="9" r="15" fill="' + c.c + '" stroke="' + c.d + '" stroke-width="3"/>'; }).join('')) + '</g>'));
  }
  function wheelSeal(v) { return '<svg viewBox="-40 -40 80 80" width="64" height="64" aria-hidden="true">' + seal(0, 0, 1.05, SCOL[v]) + '</svg>'; }
  function drawerSides() {
    var top = '<svg viewBox="0 0 400 260" aria-hidden="true"><rect x="10" y="10" width="380" height="240" rx="8" fill="#5a3a1e" stroke="#2a1a0e" stroke-width="6"/><rect x="10" y="10" width="380" height="240" rx="8" fill="url(#tex-wood)"/><rect x="26" y="26" width="348" height="208" fill="#2a1a0e"/>' +
      '<g transform="rotate(-6 170 120)"><rect x="70" y="60" width="200" height="120" fill="#efe4c8" stroke="#8a7a5a" stroke-width="2"/><text x="170" y="104" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-style="italic" font-size="20" fill="#2a2440">Zu langsam!</text><text x="170" y="134" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-style="italic" font-size="16" fill="#2a2440">Der Schlüssel gehört jetzt Kolk.</text><text x="240" y="164" font-family="Fraunces, Georgia, serif" font-size="18" fill="#2a2440">– E.</text></g>' +
      '<path d="M300 200l60-60" stroke="#e8e2d2" stroke-width="6" stroke-linecap="round"/><circle cx="330" cy="70" r="12" fill="#c8402f" stroke="#5a1410" stroke-width="2"/></svg>';
    var under = '<svg viewBox="0 0 400 260" aria-hidden="true"><rect x="10" y="10" width="380" height="240" rx="8" fill="#6a4a2e" stroke="#2a1a0e" stroke-width="6"/><rect x="10" y="10" width="380" height="240" rx="8" fill="url(#tex-wood)"/>' +
      '<text x="200" y="70" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-style="italic" font-size="17" fill="#2a1a0e" opacity=".85">Die Reihenfolge der Siegel?</text>' +
      '<text x="200" y="104" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-style="italic" font-size="17" fill="#2a1a0e" opacity=".85">Steht in der Chronik, wie immer.</text>' +
      '<text x="200" y="138" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-style="italic" font-size="15" fill="#2a1a0e" opacity=".75">(Die Chronik liegt angekettet in der Schreibstube.</text>' +
      '<text x="200" y="160" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-style="italic" font-size="15" fill="#2a1a0e" opacity=".75">Den kleinen Schlüssel haben mir die Tauben geklaut!)</text>' +
      '<text x="200" y="222" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-size="16" fill="#2a1a0e" opacity=".75">– der alte Archivar</text></svg>';
    return [{ label: 'Oben: in der Schublade liegt ein Zettel.', svg: top }, { label: 'Unten: eine Notiz des alten Archivars.', svg: under }];
  }
  function actR(id, n) {
    var f = F(), sel = A.sel;
    if (actR5(id, n)) return;
    switch (id) {
      case 'wandR': if (sel) return A.useFail(); A.say('Kalte Bruchsteine. Der Wind pfeift durch die Fugen.'); return;
      case 'ttuer': if (f.tuerW) return A.goWall(9, 1); if (sel === 'rschl') return actR('tschloss'); if (sel) return A.useFail(); A.sfx.err(); A.say('Die Tür ist von außen verriegelt. Dahinter geht es auf den Wehrgang – dort ist die Elster entkommen!'); return;
      case 'tschloss':
        if (sel === 'rschl') { A.take('rschl'); f.tuerW = true; A.sfx.open(); A.renderRoom(null); A.say('Knarrend schwingt die Turmtür auf. Kalter Morgenwind weht herein – dahinter liegt der Wehrgang!'); return; }
        if (sel) return A.useFail();
        A.say('Ein großes Eisenschloss. Der Schlüssel dazu muss irgendwo im Turm sein.'); return;
      case 'feder':
        if (sel) return A.useFail();
        f.feder = true; A.update(); A.addNote('federR'); A.sfx.look(); A.say('Eine schwarz-weiße Elsterfeder, schillernd blau. Die Elster war gerade noch hier!'); return;
      case 'mantel': if (sel) return A.useFail(); A.tone(300, 0.1, 'sine', 0.03); A.say('Ein muffiger Umhang. In den Taschen: nur Staub und ein Knopf.'); return;
      case 'karte': if (sel) return A.useFail(); A.say('Eine alte Karte der Gegend. Ein roter Punkt auf dem Berg ist mit „Polarstern“ beschriftet.'); return;
      case 'tinte': if (sel) return A.useFail(); A.say('Die Tinte ist noch feucht. Hier hat eben noch jemand geschrieben.'); return;
      case 'buchR': if (sel) return A.useFail(); A.addNote('archiv'); A.say('Im Archivbuch steht: „Das Kästchen öffnet nur, wer die Siegel kennt. Ich trage sie immer bei mir – im Pult, wo sonst?“'); return;
      case 'lade':
        if (sel) return A.useFail();
        if (!f.lade) {
          if (!P().ruck) { P().ruck = 1; A.save(); A.tone(140, 0.12, 'sawtooth', 0.04); A.say('Die Schublade klemmt. Noch einmal kräftig ziehen!'); return; }
          f.lade = true; A.save(); A.tone(200, 0.18, 'sawtooth', 0.04, 0, 120); A.renderRoom(null); A.say('Ruck! Die Schublade ist offen. Tippe sie nochmal an, um sie dir genau anzusehen.'); return;
        }
        A.inspect({
          title: 'Schublade', intro: 'Du ziehst die Schublade ganz heraus. Dreh sie um – vielleicht ist unten etwas?', sides: drawerSides(), flipLabel: 'Schublade umdrehen',
          onSide: function (k) { if (k === 1) { f.siegel = true; A.addNote('siegel'); A.save(); } }
        });
        return;
      case 'fernrohr': if (sel) return A.useFail(); A.sfx.look(); A.say('Durchs Fernrohr siehst du auf dem Berg gegenüber ein Licht: die Seilbahnstation am Forschungslabor Polarstern.'); return;
      case 'rabe':
        if (sel === 'taler') { A.take('taler'); f.rabe = true; A.save(); A.tone(700, 0.1, 'square', 0.05); A.tone(520, 0.12, 'square', 0.05, 0.12); A.renderRoom(null); A.say('Kolk lässt den Schlüssel fallen und schnappt sich den glänzenden Taler. „Krah!“ Klirr – der Schlüssel liegt am Boden.'); return; }
        if (sel) { A.sfx.err(); A.say('Kolk legt den Kopf schief. Das glänzt ihm nicht genug.'); return; }
        A.tone(520, 0.12, 'square', 0.05); A.tone(420, 0.14, 'square', 0.05, 0.14);
        A.say(f.rabe ? 'Kolk spielt mit seinem Taler und ist sehr zufrieden.' : '„Krah!“ Kolk, der Turmrabe, hält einen Schlüssel im Schnabel. Raben lieben alles, was glänzt – vielleicht tauscht er?'); return;
      case 'rkey': if (sel) return A.useFail(); f.rkey = true; A.update(); A.give('rschl'); A.say('Der Turmschlüssel! Jetzt schnell zur Tür.'); return;
      case 'rollen': if (sel) return A.useFail(); A.say('Jemand hat hier alles durchwühlt. Die Elster hat etwas gesucht.'); return;
      case 'kiste':
        if (sel) return A.useFail();
        if (f.kiste) {
          if (!f.taler) { f.taler = true; A.update(); A.give('taler'); A.say('Ein glänzender Silbertaler!'); return; }
          A.say('Das Kästchen ist leer.'); return;
        }
        A.wheels({
          key: 'kiste', count: 4, n: SCOL.length, title: 'Kästchen mit Farbrädern', intro: 'Vier Räder mit farbigen Wachssiegeln. Welche Reihenfolge öffnet das Kästchen?',
          render: wheelSeal, label: function (v) { return SCOL[v].n; },
          solution: SIEGEL.map(function (c) { return SCOL.indexOf(c); }), okMsg: 'Klack! Der Deckel springt auf.',
          idea: function () { return A.S.notes.indexOf('chronik') >= 0 ? 'Die Chronik nennt die Häuser in der Reihenfolge ihrer Ankunft: Wald (Grün), Feuer (Rot), Ähre (Gelb), Meer (Blau).' : 'Die Reihenfolge steht in der Chronik in der Schreibstube.'; },
          done: function () { f.kiste = true; A.save(); A.renderRoom(null); A.say('Im Kästchen glänzt etwas.'); }
        });
        return;
    }
  }
  function hintR(f, seen) {
    if (f.rabe && (f.rkey || A.has('rschl') || f.tuerW)) {
      if (!f.tuerW) return ['door', 'Jetzt hast du den Turmschlüssel.', 'Wähle den Schlüssel und tippe im Archiv auf das Schloss der Turmtür.'];
      if (!f.ticket) return ['ticket', 'Auf dem Wehrgang liegt etwas.', 'Geh durch die Turmtür auf den Wehrgang und heb das Kärtchen auf.'];
      return ['seil', 'Die Elster ist am Seil hinunter.', 'Tippe auf das Seil über der Mauer.'];
    }
    if (!f.taler && !A.has('taler') && !f.rabe) {
      if (!f.kiste) {
        if (!seen('chronik')) {
          if (!f.siegel) return f.lade ? ['inspect', 'Sieh dir die offene Schublade genau an.', 'Tippe die offene Schublade im Archiv an und dreh sie mit „Schublade umdrehen“ um.'] : ['lade', 'Im Schreibpult des Archivs ist eine Schublade.', 'Dreh dich im Archiv zum Schreibpult und zieh zweimal an der Schublade.'];
          if (!f.kette) {
            if (!A.has('pschl') && !f.pschl) {
              if (!f.gefuettert) return A.has('koerner') ? ['futter', 'Tauben lieben Körner.', 'Geh hoch in den Taubenschlag, wähle die Körner und tippe auf den Boden.'] : ['koerner', 'Die Tauben haben den Schlüssel. Womit lockt man Tauben?', 'Nimm in der Schreibstube den Körnersack neben dem Regal.'];
              return ['nest', 'Das Nest ist frei.', 'Tippe im Taubenschlag auf das Nest und nimm den kleinen Schlüssel.'];
            }
            return ['kette', 'Der kleine Schlüssel passt zur Kette.', 'Wähle ihn und tippe in der Schreibstube auf die Chronik.'];
          }
          return ['chronik', 'Lies die Chronik.', 'Tippe auf die Chronik und blättere bis zu den vier Häusern.'];
        }
        return ['kiste', 'Wald, Feuer, Ähre, Meer – das sind Farben.', 'Stelle das Kästchen am Archivregal auf Grün – Rot – Gelb – Blau.'];
      }
      return ['taler', 'Im offenen Kästchen liegt etwas.', 'Nimm den Silbertaler aus dem Kästchen.'];
    }
    if (!f.rabe) return ['rabe', 'Kolk hält den Schlüssel im Schnabel – und mag Glänzendes.', 'Wähle den Taler und tippe auf Kolk am Fenster.'];
    if (!f.rkey && !A.has('rschl')) return ['rkey', 'Kolk hat etwas fallen lassen.', 'Heb den Schlüssel unter der Stange auf.'];
    return ['door', 'Jetzt hast du den Turmschlüssel.', 'Wähle den Schlüssel und tippe auf das Schloss der Turmtür.'];
  }


  /* ---------- Level 5: Wendeltreppe, Schreibstube, Taubenschlag, Wehrgang ---------- */
  var RO = { base: RWALL, mort: '#262228', kind: 'stone', ceil: 'beam', floor: 'wood', bg: 'wandR' };
  function ro(seed, extra) { var o = {}; for (var k in RO) o[k] = RO[k]; o.seed = seed; for (var j in extra || {}) o[j] = extra[j]; return o; }
  function wendel() {
    var p = 'r4-', st = '';
    for (var i = 9; i >= 0; i--) {
      var y = 790 - i * 66, xo = 230 + i * 26 + Math.sin(i * 0.5) * 20, c = 118 - i * 8;
      st += '<path d="M' + xo.toFixed(0) + ' ' + (y - 28) + 'L880 ' + y + 'V' + (y + 58) + 'L' + xo.toFixed(0) + ' ' + (y + 26) + 'Z" fill="rgb(' + (c - 40) + ',' + (c - 44) + ',' + (c - 36) + ')" stroke="#141016" stroke-width="3"/>' +
        '<path d="M' + xo.toFixed(0) + ' ' + (y - 28) + 'L880 ' + y + 'L880 ' + (y - 10) + 'L' + (xo + 30).toFixed(0) + ' ' + (y - 46) + 'Z" fill="rgb(' + c + ',' + (c - 4) + ',' + (c + 6) + ')" stroke="#141016" stroke-width="3"/>' +
        '<path d="M' + xo.toFixed(0) + ' ' + (y - 28) + 'L880 ' + y + '" stroke="#fff" stroke-opacity=".12" stroke-width="3"/>';
    }
    st += '<rect width="1200" height="380" fill="url(#r4-up)"/>';
    return scene(p, 'Rabenturm – Wendeltreppe', '<linearGradient id="r4-up" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#05040a" stop-opacity=".9"/><stop offset="1" stop-color="#05040a" stop-opacity="0"/></linearGradient><linearGradient id="r4-c" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".7"/><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".75"/></linearGradient>',
      '<g class="hs bg" data-hs="wandR">' + stones(p + 'c', 0, 0, 1200, 800, 611, RWALL, 22, '#262228') + '<rect width="1200" height="800" fill="url(#tex-stone)" opacity=".9"/><rect width="1200" height="800" fill="url(#r4-c)"/></g>' +
      '<g pointer-events="none">' + st + '<path d="M940 0v800" stroke="#4a4450" stroke-width="80"/><path d="M940 0v800" stroke="url(#tex-stone)" stroke-width="80"/><path d="M900 0v800" stroke="#000" stroke-opacity=".4" stroke-width="6"/></g>' +
      hs('schiessS', 'Schießscharte', '<rect x="1060" y="220" width="30" height="160" rx="15" fill="#1a2448"/><circle cx="1075" cy="260" r="3" fill="#fff" class="twinkle"/><path d="M1052 212h46v176h-46Z" fill="none" stroke="#3a3440" stroke-width="10"/>') +
      torch(780, 300, p) +
      hs('stufe', 'Lockere Stufe', '<path d="M300 760h520v20H300Z" fill="#000" opacity=".01"/><path d="M340 742l20-6 20 6" stroke="#d8d2c4" stroke-width="2" fill="none" opacity=".5"/>') +
      // Tür zur Schreibstube links
      '<path d="M60 560V360a70 70 0 0 1 140 0v200Z" fill="#1a1210" stroke="#3a3440" stroke-width="12"/><path d="M72 560V362a58 58 0 0 1 116 0v198Z" fill="#ffb35a" opacity=".2"/>' + exitSign(5, 'Schreibstube', 140, 480, 'l') +
      exitSign(1, 'Hinauf ins Archiv', 600, 130, 'u'));
  }
  function schreibPult() {
    var p = 'r5-', f = F();
    return scene(p, 'Schreibstube – Lesepult', '',
      chamber(p, ro(621, { light: [600, 330, 520, '#ffc070'] })) +
      '<rect x="560" y="210" width="80" height="120" rx="40" fill="#141a34" stroke="#2e2420" stroke-width="10"/>' +
      // Lesepult mit angeketteter Chronik
      '<g pointer-events="none" filter="url(#' + p + 'sh)"><path d="M520 720l40-200h80l40 200" fill="#4a2e16" stroke="#2a1a0e" stroke-width="4"/><path d="M460 520l280-30-20 60-260 20Z" fill="#6a4426" stroke="#2a1a0e" stroke-width="4"/></g>' +
      hs('chronik', 'Dicke Chronik der Burg', '<g transform="rotate(-6 600 500)"><rect x="500" y="470" width="200" height="56" rx="6" fill="#5a1a1a" stroke="#2a0e0e" stroke-width="4"/><rect x="506" y="462" width="188" height="14" fill="#efe4c8"/><path d="M520 488h160" stroke="#c9a54a" stroke-width="4"/></g>' +
        '<g data-if="!kette">' + chain(700, 500, 6).replace('<g fill', '<g transform="rotate(-70 700 500)" fill') + '<rect x="690" y="560" width="34" height="40" rx="6" fill="url(#' + p + 'brass)" stroke="#6b3d08" stroke-width="3"/><circle cx="707" cy="578" r="4" fill="#2a1a0e"/></g>') +
      candle(420, 600, true) + candle(800, 600, true) +
      hs('globus', 'Globus', '<g transform="translate(940 600)"><path d="M-30 90h60M0 90V50" stroke="#4a2e16" stroke-width="10"/><circle r="50" fill="#3a6a8a" stroke="#1a2a3a" stroke-width="4"/><path d="M-30-20c20 10 20 30 40 20s10-30 30-20M-40 20c20-6 30 10 50 0" stroke="#7a9a5a" stroke-width="8" fill="none"/><path d="M0-56a56 56 0 0 1 0 112" stroke="url(#' + p + 'brass)" stroke-width="5" fill="none"/></g>') +
      '<path d="' + sideDoorD(-1, 0.9, 2.2, 0.36) + '" fill="#1a1210"/>' + exitSign(0, 'Wendeltreppe', 175, 560, 'l') +
      chamberLight(p));
  }
  function schreibRegal() {
    var p = 'r6-', f = F(), r = A.rng(29), sc = '';
    [290, 390, 490].forEach(function (y) { for (var x = 340; x < 860; x += 26 + r() * 16) { var h = 40 + r() * 34; sc += '<rect x="' + x.toFixed(0) + '" y="' + (y - h).toFixed(0) + '" width="20" height="' + h.toFixed(0) + '" fill="' + ['#5b3a29', '#3f4a3a', '#6b2f2f', '#4a3a5c'][Math.floor(r() * 4)] + '" stroke="#1e120a" stroke-width="2"/>'; } });
    return scene(p, 'Schreibstube – Regal', '',
      chamber(p, ro(633, { light: [600, 320, 520, '#ffc070'] })) +
      '<g pointer-events="none"><rect x="320" y="190" width="560" height="320" fill="#3a2414" stroke="#1e120a" stroke-width="6"/>' + [290, 390, 490].map(function (y) { return '<rect x="320" y="' + y + '" width="560" height="12" fill="#5a3a1e"/>'; }).join('') + sc + '</g>' +
      hs('sackK', 'Kleiner Sack mit Körnern', '<g data-if="!koerner">' + sack(260, 660, 0.7) + '<g fill="#e8c870">' + [240, 252, 266, 280].map(function (x) { return '<circle cx="' + x + '" cy="626" r="4"/>'; }).join('') + '</g></g>') +
      hs('leiterT', 'Leiter zum Taubenschlag', '<g stroke="#6a4426" stroke-width="14" stroke-linecap="round"><path d="M960 800L1030 140M1080 800l40-660"/></g><g stroke="#8a5a32" stroke-width="9">' + [220, 320, 420, 520, 620, 720].map(function (y) { var t = (y - 140) / 660; return '<path d="M' + (1030 - t * 70 + 6).toFixed(0) + ' ' + y + 'L' + (1120 - t * 40 - 6).toFixed(0) + ' ' + y + '"/>'; }).join('') + '</g>') +
      exitSign(0, 'Wendeltreppe', 600, 750, 'd') +
      exitSign(7, 'Taubenschlag', 1020, 100, 'u') +
      chamberLight(p));
  }
  function taubenNest() {
    var p = 'r7-', f = F(), fed = f.gefuettert;
    var dove = function (x, y, s, c) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><g class="bob" style="animation-duration:' + (2 + (x % 7) / 5) + 's"><ellipse cx="0" cy="0" rx="28" ry="18" fill="' + (c || '#9aa0b0') + '"/><circle cx="24" cy="-14" r="12" fill="#a8aebe"/><path d="M34-14l10 3-10 3Z" fill="#e0a04a"/><circle cx="28" cy="-17" r="2.5" fill="#111"/><path d="M-26-4l-20 10 20 4Z" fill="#7a8090"/></g></g>'; };
    var boxes = ''; for (var i = 0; i < 4; i++) boxes += '<rect x="' + (340 + i * 135) + '" y="250" width="120" height="100" fill="#2a1a0e" stroke="#5a3a1e" stroke-width="8"/><path d="M' + (350 + i * 135) + ' 340c20-14 80-14 100 0" stroke="#c9a54a" stroke-width="6" fill="none"/>';
    return scene(p, 'Taubenschlag – Nester', '',
      chamber(p, ro(641, { kind: 'wood', base: [90, 66, 44], light: [600, 300, 560, '#ffd8a0'] })) +
      '<g pointer-events="none">' + boxes + '</g>' +
      hs('nest', 'Nest mit glänzendem Ding', '<g>' + (fed ? '' : dove(670, 316, 1.1, '#b8bcc8')) + (f.pschl ? '' : '<g transform="translate(' + (fed ? 670 : 640) + ' 336) rotate(-20)"><circle r="8" fill="none" stroke="url(#' + p + 'brass)" stroke-width="4"/><rect x="6" y="-2" width="26" height="5" fill="url(#' + p + 'brass)"/></g>') + '<rect x="610" y="250" width="120" height="100" fill="transparent"/></g>') +
      '<g pointer-events="none">' + dove(400, 316, 0.9) + dove(940, 316, 0.95, '#c8ccd8') + '</g>' +
      hs('boden', 'Holzboden mit Federn', '<path d="M360 640h480l60 80H300Z" fill="#000" opacity=".01"/><g fill="#d8dce6" opacity=".7"><path d="M420 680l20-6-4 8Z"/><path d="M700 660l24-4-6 10Z"/><path d="M560 700l18-8-2 10Z"/></g>' +
        (fed ? '<g fill="#e8c870">' + [520, 540, 560, 580, 600, 620].map(function (x, i) { return '<circle cx="' + x + '" cy="' + (680 + (i % 2) * 8) + '" r="4"/>'; }).join('') + '</g>' + dove(520, 660, 0.9, '#b8bcc8') + dove(620, 670, 0.85) + dove(720, 660, 0.9, '#a8aebe') : '')) +
      exitSign(6, 'Hinunter', 600, 760, 'd') + chamberLight(p));
  }
  function taubenAusblick() {
    var p = 'r8-', f = F(), r = A.rng(31), st = '';
    for (var i = 0; i < 40; i++) st += '<circle cx="' + (360 + r() * 480).toFixed(0) + '" cy="' + (200 + r() * 200).toFixed(0) + '" r="' + (0.6 + r() * 1.4).toFixed(1) + '" fill="#fff" opacity=".7"/>';
    return scene(p, 'Taubenschlag – Ausflugsluke', '',
      chamber(p, ro(651, { kind: 'wood', base: [90, 66, 44], light: [600, 340, 560, '#9fb8ff'] })) +
      '<path d="M360 520V200h480v320Z" fill="#141a34" stroke="#3a2414" stroke-width="14"/>' + '<g pointer-events="none">' + st + '<path d="M360 470c80-40 200-60 300-40s120 30 180 20v70H360Z" fill="#0e1428"/><circle cx="780" cy="400" r="4" fill="#ffd27a" class="twinkle"/></g>' +
      hs('aussicht', 'Blick in die Nacht', '<rect x="360" y="200" width="480" height="260" fill="transparent"/>') +
      '<rect x="340" y="510" width="520" height="24" fill="#5a3a1e" stroke="#2a1a0e" stroke-width="3" pointer-events="none"/>' +
      hs('postTaube', 'Taube mit Kapsel am Bein', '<g transform="translate(470 490)"><g class="bob" style="animation-duration:2.3s"><ellipse cx="0" cy="0" rx="30" ry="19" fill="#c8ccd8"/><circle cx="26" cy="-15" r="13" fill="#d8dce6"/><path d="M37-15l11 3-11 3Z" fill="#e0a04a"/><circle cx="30" cy="-18" r="2.5" fill="#111"/><path d="M-28-4l-22 10 22 4Z" fill="#9aa0b0"/>' + (f.kapsel ? '' : '<rect x="-4" y="16" width="8" height="16" rx="3" fill="#c8402f" stroke="#5a1410" stroke-width="2"/>') + '</g></g>') +
      exitSign(6, 'Hinunter', 600, 750, 'd') + chamberLight(p, 0.1));
  }
  function wehrgang() {
    var p = 'r9-', f = F();
    return scene(p, 'Wehrgang im Morgengrauen', '<linearGradient id="r9-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a2a6a"/><stop offset=".55" stop-color="#e2708a"/><stop offset="1" stop-color="#ffd27a"/></linearGradient>',
      '<g class="hs bg" data-hs="wandR"><rect width="1200" height="800" fill="url(#r9-sky)"/><circle cx="900" cy="420" r="70" fill="#ffe8a0" opacity=".85"/>' +
      '<path d="M0 470C200 420 420 400 640 420S1000 460 1200 440V560H0Z" fill="#4a3a5a"/><path d="M0 520C300 480 700 500 1200 480V600H0Z" fill="#2a1e3a"/>' +
      '<g transform="translate(980 330)"><path d="M0 120V30l30-30 30 30v90Z" fill="#3a2a4a"/><path d="M-200 120L60 0" stroke="#2a1e3a" stroke-width="2"/><rect x="-120" y="40" width="20" height="14" fill="#2a1e3a"/></g>' +
      crenel(-20, 580, 1240, 220, 661, [104, 96, 112]) + '</g>' +
      hs('seil', 'Seil über der Mauer', '<path d="M640 540c10 40-10 60 0 260" stroke="#c9a54a" stroke-width="10" fill="none"/><path d="M600 560h80" stroke="#3a3e48" stroke-width="12" stroke-linecap="round"/><path d="M640 540c-20 0-30 20-20 30" stroke="#c9a54a" stroke-width="10" fill="none"/>') +
      hs('ticket', 'Kleines Kärtchen auf den Steinen', '<g data-if="!ticket" transform="translate(330 610) rotate(-14)"><rect x="-40" y="-22" width="80" height="44" rx="4" fill="#f4ecd8" stroke="#8a7a5a" stroke-width="2"/><path d="M-28-8h56M-28 4h40" stroke="#3a62b0" stroke-width="3"/><circle cx="26" cy="10" r="5" fill="#c8402f"/></g>') +
      hs('federW', 'Feder im Wind', '<g class="sway" style="transform-origin:880px 640px"><path d="M880 640c-6-20-3-46 6-62 9 20 8 46-6 62Z" fill="#141824" stroke="#3a5a8a" stroke-width="2"/><path d="M878 610c5 2 7 5 9 9" stroke="#f4f4f0" stroke-width="4"/></g>') +
      exitSign(1, 'Zurück ins Archiv', 160, 740, 'd'));
  }
  function chronik() {
    A.book({
      title: 'Chronik von Burg Grauwacht', intro: 'Die Seiten sind vergilbt. Der Archivar hat in schöner Schrift geschrieben.',
      pages: [
        { svg: bookPage('Die Gründung', [['Vor sechshundert Jahren', 16, 1], ['bauten vier Häuser', 16, 1], ['gemeinsam diese Burg.', 16, 1], '|', ['Jedes Haus gab', 16, 1], ['einen Turm und', 16, 1], ['eine Farbe.', 16, 1]]) },
        { svg: bookPage('Die vier Häuser', [['Zuerst kam das', 16, 1], ['Haus des Waldes,', 18, 1, '#1f4a24'], ['dann das', 16, 1], ['Haus des Feuers.', 18, 1, '#5a1410'], '|', ['Später folgte das', 16, 1], ['Haus der Ähre,', 18, 1, '#7a5a10'], ['zuletzt das', 16, 1], ['Haus des Meeres.', 18, 1, '#16285a']]) },
        { svg: bookPage('Das Kästchen', [['Ihre Siegel bewahre', 16, 1], ['ich im Kästchen', 16, 1], ['beim Archivregal auf.', 16, 1], '|', ['Wer es öffnen will,', 16, 1], ['ehre die Häuser', 16, 1], ['in der Reihenfolge', 16, 1], ['ihrer Ankunft.', 16, 1]]) }
      ],
      onPage: function (k) { if (k === 1) A.addNote('chronik'); }
    });
  }
  function actR5(id, n) {
    var f = F(), sel = A.sel;
    switch (id) {
      case 'go': if (sel) A.unsel(); A.goWall(n, 1); return true;
      case 'schiessS': if (sel) return A.useFail(); A.say('Durch die schmale Scharte siehst du weit unten den Burghof.'); return true;
      case 'stufe': if (sel) return A.useFail(); A.tone(160, 0.1, 'sine', 0.04); A.say('Diese Stufe wackelt. Balduin flüstert: „Die war schon vor 600 Jahren locker.“'); return true;
      case 'chronik':
        if (sel === 'pschl') { A.take('pschl'); f.kette = true; A.sfx.open(); A.renderRoom(null); A.say('Das kleine Schloss springt auf, die Kette rasselt herunter. Jetzt kannst du die Chronik lesen.'); return true; }
        if (sel) return A.useFail();
        if (!f.kette) { A.say('Die Chronik ist mit einer Kette am Pult festgemacht. Das kleine Vorhängeschloss braucht einen winzigen Schlüssel.'); return true; }
        A.sfx.look(); chronik(); return true;
      case 'globus': if (sel) return A.useFail(); A.tone(600, 0.3, 'triangle', 0.03, 0, 900); A.say('Der Globus dreht sich surrend.'); return true;
      case 'sackK': if (sel) return A.useFail(); f.koerner = true; A.update(); A.give('koerner'); A.say('Ein Säckchen Körner – Taubenfutter.'); return true;
      case 'leiterT': if (sel) return A.useFail(); A.goWall(7, 1); return true;
      case 'nest':
        if (sel) return A.useFail();
        if (!f.gefuettert) { A.tone(400, 0.25, 'sine', 0.05, 0, 330); A.say('Eine dicke Taube sitzt auf etwas Glänzendem und plustert sich auf. Sie rührt sich nicht vom Fleck.'); return true; }
        if (!f.pschl) { f.pschl = true; A.update(); A.give('pschl'); A.say('Ein winziger Messingschlüssel! Die Tauben haben ihn wohl für Schmuck gehalten.'); return true; }
        A.say('Ein leeres Nest.'); return true;
      case 'boden':
        if (sel === 'koerner') { A.take('koerner'); f.gefuettert = true; A.save(); A.tone(400, 0.2, 'sine', 0.05, 0, 330); A.tone(440, 0.2, 'sine', 0.05, 0.2, 360); A.renderRoom(null); A.say('Du streust die Körner aus. Gurr, gurr! Alle Tauben flattern herunter – auch die aus dem Nest.'); return true; }
        if (sel) return A.useFail();
        A.say('Federn und Staub.'); return true;
      case 'aussicht': if (sel) return A.useFail(); A.sfx.look(); A.say('In der Ferne leuchtet auf einem Berg ein Licht – die Seilbahnstation am Forschungslabor Polarstern.'); return true;
      case 'postTaube':
        if (sel) return A.useFail();
        if (!f.kapsel) { f.kapsel = true; A.save(); A.renderRoom(null); }
        A.addNote('kapsel'); A.sfx.look(); A.say('In der Kapsel steckt ein Zettel in Elsterschrift: „Sternkarte gefunden. Weiter zum Polarstern. Erste Gondel, 7:45 Uhr. – E.“'); return true;
      case 'seil':
        if (sel) return A.useFail();
        if (!f.ticket) { A.say('An diesem Seil ist die Elster hinuntergeklettert. Aber halt – auf den Steinen liegt noch etwas!'); return true; }
        A.openDoor('doorR'); return true;
      case 'ticket': if (sel) return A.useFail(); f.ticket = true; A.update(); A.addNote('ticket'); A.say('Ein Ticket: „Seilbahn Polarstern – Bergstation, Forschungslabor“. Das hat die Elster verloren!'); return true;
      case 'federW': if (sel) return A.useFail(); A.say('Noch eine Elsterfeder. Sie war gerade eben hier!'); return true;
    }
    return false;
  }

  /* ================= Level 4: Der Burghof ================= */
  var HWALL = [104, 102, 112];
  function nightSky(p, seed, moonX) {
    var r = A.rng(seed), st = '';
    for (var i = 0; i < 60; i++) st += '<circle cx="' + (r() * 1200).toFixed(0) + '" cy="' + (r() * 300).toFixed(0) + '" r="' + (0.6 + r() * 1.4).toFixed(1) + '" fill="#fff" opacity="' + (0.3 + r() * 0.6).toFixed(2) + '"' + (i % 7 ? '' : ' class="twinkle d' + (i % 3) + '"') + '/>';
    return '<linearGradient id="' + p + 'sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070818"/><stop offset=".7" stop-color="#1e2048"/><stop offset="1" stop-color="#3a3060"/></linearGradient>' +
      '<rect width="1200" height="520" fill="url(#' + p + 'sky)"/>' + st + (moonX ? '<circle cx="' + moonX + '" cy="110" r="42" fill="#fbf1d0"/><circle cx="' + moonX + '" cy="110" r="90" fill="#fbf1d0" opacity=".08"/>' : '');
  }
  function crenel(x, y, w, h, seed, base) { // Mauer mit Zinnen
    var s = stones('cr' + seed, x, y, w, h, seed, base, 22, '#26222c'), z = '';
    for (var xx = x; xx < x + w; xx += 70) z += '<rect x="' + xx + '" y="' + (y - 36) + '" width="40" height="40" fill="' + rgbK(base, -6) + '" stroke="#26222c" stroke-width="3"/>';
    return z + s + '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="#000" opacity=".25"/>';
  }
  function cobbles(p, seed, y0) {
    var r = A.rng(seed), s = '<rect x="0" y="' + y0 + '" width="1200" height="' + (800 - y0) + '" fill="#2a262e"/>', y = y0 + 4, h = 8;
    while (y < 820) {
      var w = h * 2.2;
      for (var x = -w + r() * w; x < 1220; x += w + 2) s += '<ellipse cx="' + x.toFixed(0) + '" cy="' + y.toFixed(0) + '" rx="' + (w / 2).toFixed(1) + '" ry="' + (h / 2).toFixed(1) + '" fill="' + rgbK([88, 84, 92], (r() - 0.5) * 30) + '"/>';
      y += h + 1; h *= 1.12;
    }
    return s + '<rect x="0" y="' + y0 + '" width="1200" height="' + (800 - y0) + '" fill="url(#' + p + 'gsh)"/>';
  }
  function hof(p, seed, moonX, body, defs) {
    return scene(p, 'Burghof', '<linearGradient id="' + p + 'gsh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".6"/><stop offset="1" stop-color="#000" stop-opacity=".1"/></linearGradient>' + (defs || ''),
      '<g class="hs bg" data-hs="wandH"><svg width="1200" height="800" overflow="visible">' + nightSky(p, seed, moonX) + '</svg>' + crenel(-20, 300, 1240, 200, seed + 1, HWALL) + cobbles(p, seed + 2, 490) + '</g>' + body +
      '<rect width="1200" height="800" fill="#0a0c24" opacity=".18" pointer-events="none"/>');
  }
  function house(x, y, w, h, roof, wallC) {
    return '<path d="M' + x + ' ' + (y + h) + 'V' + y + 'h' + w + 'v' + h + 'Z" fill="' + wallC + '" stroke="#1a1418" stroke-width="5"/><path d="M' + x + ' ' + (y + h) + 'V' + y + 'h' + w + 'v' + h + 'Z" fill="url(#tex-stone)"/>' +
      '<path d="M' + (x - 30) + ' ' + y + 'L' + (x + w / 2) + ' ' + (y - roof) + 'L' + (x + w + 30) + ' ' + y + 'Z" fill="#3a2a2a" stroke="#1a1012" stroke-width="5"/><path d="M' + (x - 30) + ' ' + y + 'L' + (x + w / 2) + ' ' + (y - roof) + 'L' + (x + w + 30) + ' ' + y + 'Z" fill="url(#tex-wood)" opacity=".5"/>';
  }
  function hTor() {
    var p = 'h0-';
    return hof(p, 501, 980,
      '<g pointer-events="none"><rect x="380" y="120" width="440" height="400" fill="#5a5664" stroke="#26222c" stroke-width="6"/>' + stones('h0t', 380, 120, 440, 400, 503, HWALL, 22, '#26222c') + '<rect x="380" y="120" width="440" height="400" fill="#000" opacity=".2"/>' +
      [0, 1, 2, 3, 4, 5].map(function (i) { return '<rect x="' + (380 + i * 76) + '" y="84" width="44" height="40" fill="#5a5664" stroke="#26222c" stroke-width="3"/>'; }).join('') + '</g>' +
      hs('torH', 'Das offene Burgtor zur Wachstube', '<path d="M480 520V300q0-70 120-90q120 20 120 90v220Z" fill="#1a1210"/><path d="M490 520V306q0-62 110-82q110 20 110 82v214Z" fill="#ff9a4a" opacity=".2"/><path d="M480 300q0-70 120-90q120 20 120 90" stroke="#3a3440" stroke-width="16" fill="none"/>') +
      torch(440, 300, p) + torch(760, 300, p) +
      hs('heuwagen', 'Heuwagen', '<g filter="url(#' + p + 'sh)"><path d="M60 600h300l-20-60H80Z" fill="#c9a54a" stroke="#6a5226" stroke-width="3"/><rect x="60" y="600" width="300" height="40" fill="#6a4426" stroke="#2a1a0e" stroke-width="3"/><circle cx="110" cy="660" r="34" fill="none" stroke="#3a2414" stroke-width="10"/><circle cx="310" cy="660" r="34" fill="none" stroke="#3a2414" stroke-width="10"/></g>') +
      hs('fahne', 'Fahne auf dem Torturm', '<path d="M600 84V20" stroke="#2a2a30" stroke-width="5"/><path d="M602 22c30 4 50-6 80 2v40c-30-8-50 2-80-2Z" fill="#7a2a2a" class="sway" style="transform-origin:602px 40px"/>') + '');
  }
  function hBrunnen() {
    var p = 'h1-';
    return hof(p, 511, 220,
      // Bergfried im Hintergrund
      '<g pointer-events="none"><rect x="760" y="60" width="200" height="440" fill="#4a4656" stroke="#26222c" stroke-width="6"/>' + stones('h1b', 760, 60, 200, 440, 513, [92, 90, 100], 20, '#26222c') + '<rect x="760" y="60" width="200" height="440" fill="#000" opacity=".3"/><rect x="840" y="200" width="30" height="60" rx="15" fill="#ffd27a" opacity=".8"/></g>' +
      // Brunnen in der Mitte
      hs('brunnenH', 'Der Burgbrunnen', '<g filter="url(#' + p + 'sh)"><ellipse cx="520" cy="560" rx="150" ry="36" fill="#3a3640"/><path d="M370 560v-70h300v70" fill="#6a6670" stroke="#26222c" stroke-width="5"/><path d="M370 560v-70h300v70" fill="url(#tex-stone)"/><ellipse cx="520" cy="490" rx="150" ry="34" fill="#5a5664" stroke="#26222c" stroke-width="5"/><ellipse cx="520" cy="490" rx="120" ry="24" fill="#0a0a10"/>' +
        '<path d="M400 490V340M640 490V340" stroke="#4a2e16" stroke-width="16"/><path d="M370 350l150-70 150 70Z" fill="#3a2a2a" stroke="#1a1012" stroke-width="5"/><rect x="420" y="380" width="200" height="30" rx="14" fill="#6a4426"/></g>') +
      exitSign(4, 'Zum Brunnen', 520, 660, 'f') +
      hs('regentonne', 'Regentonne', barrel(1020, 620, 0.9)) +
      hs('karren', 'Schubkarren', '<g transform="translate(180 640)"><path d="M-80-40h140l-20 50H-60Z" fill="#6a4426" stroke="#2a1a0e" stroke-width="3"/><circle cx="80" cy="16" r="22" fill="none" stroke="#3a2414" stroke-width="8"/><path d="M-80-40l-40-20M-60 10l-10 30" stroke="#3a2414" stroke-width="8"/></g>'));
  }
  function hHaeuser() {
    var p = 'h2-', f = F();
    return hof(p, 521, 0,
      // Stall links
      '<g pointer-events="none">' + house(80, 300, 440, 260, 120, '#5a4a40') + '</g>' +
      '<path d="M220 560V400h160v160Z" fill="#140c08"/><path d="M220 560V400h80v160Z" fill="url(#' + p + 'wood)" stroke="#1a0e06" stroke-width="4" transform="skewY(-4) translate(0 20)"/>' +
      hs('pferdKopf', 'Pferdekopf in der Stalltür', '<g transform="translate(340 450)"><path d="M0 0c20-30 60-30 70 0l10 60c-10 14-30 14-40 4L0 20Z" fill="#7a4a2a" stroke="#3a1e0e" stroke-width="3"/><circle cx="40" cy="10" r="5" fill="#111"/><path d="M10-20l10-20 10 18" fill="#7a4a2a" stroke="#3a1e0e" stroke-width="3"/><path d="M0 0c-10 20-6 40 6 56" stroke="#2a1a0e" stroke-width="8" fill="none"/></g>') +
      exitSign(5, 'Stall', 300, 620, 'l') +
      // Schmiede rechts
      '<g pointer-events="none">' + house(680, 320, 440, 240, 100, '#4a4450') + '<path d="M1040 220h50v110h-50Z" fill="#3a3440" stroke="#1a1418" stroke-width="4"/><g class="bubble" opacity=".4"><circle cx="1066" cy="200" r="16" fill="#8a8a96"/></g></g>' +
      '<rect x="740" y="380" width="90" height="80" fill="#ff8a2a" opacity=".55" class="flicker"/><rect x="740" y="380" width="90" height="80" fill="none" stroke="#2a1a0e" stroke-width="8"/>' +
      '<path d="M880 560V400h150v160Z" fill="#1a0e08"/><path d="M880 560V400h150v160Z" fill="#ff8a2a" opacity=".2"/>' +
      hs('amboss', 'Hufeisen an der Schmiedewand', '<path d="M760 520c0-30 40-30 40 0" stroke="#5a5e68" stroke-width="8" fill="none"/>') +
      exitSign(7, 'Schmiede', 955, 620, 'r'));
  }
  function hTurm() {
    var p = 'h3-', f = F();
    return hof(p, 531, 1080,
      // Kapelle links
      '<g pointer-events="none">' + house(80, 300, 380, 260, 150, '#6a6470') + '<circle cx="270" cy="340" r="40" fill="#2a1a3a" stroke="#3a3440" stroke-width="8"/><path d="M270 300v80M230 340h80" stroke="#3a3440" stroke-width="5"/><path d="M270 150v-50M252 118h36" stroke="#8a8478" stroke-width="7"/></g>' +
      '<path d="M210 560V450a60 60 0 0 1 120 0v110Z" fill="#140c08" stroke="#3a3440" stroke-width="8"/>' +
      '<g data-if="!kapelle">' + hs('ktuer', 'Kapellentür', '<path d="M214 560V450a56 56 0 0 1 112 0v110Z" fill="url(#' + p + 'wood)"/><path d="M214 560V450a56 56 0 0 1 112 0v110Z" fill="url(#tex-woodv)"/><path d="M270 400v160" stroke="#1a0e06" stroke-width="3"/><rect x="290" y="490" width="20" height="30" rx="4" fill="url(#' + p + 'brass)"/>') + '</g>' +
      '<g data-if="kapelle">' + exitSign(9, 'Kapelle', 270, 620, 'l') + '</g>' +
      // Rabenturm rechts
      '<g pointer-events="none"><rect x="700" y="0" width="300" height="560" fill="#4a4656" stroke="#26222c" stroke-width="6"/>' + stones('h3r', 700, 0, 300, 560, 533, [92, 90, 100], 20, '#26222c') + '<rect x="700" y="0" width="300" height="560" fill="#000" opacity=".25"/><rect x="830" y="80" width="40" height="80" rx="20" fill="#ffd27a" class="flicker"/></g>' +
      hs('turmtuer', 'Tür zum Rabenturm', '<path d="M780 560V420a70 70 0 0 1 140 0v140Z" fill="url(#' + p + 'wood)" stroke="#1a0e06" stroke-width="6"/><path d="M780 560V420a70 70 0 0 1 140 0v140Z" fill="url(#tex-woodv)"/><g fill="url(#' + p + 'iron)"><rect x="780" y="440" width="120" height="12"/><rect x="780" y="520" width="120" height="12"/></g>' +
        '<g transform="translate(890 490)"><rect x="-16" y="-22" width="32" height="44" rx="6" fill="url(#' + p + 'iron)" stroke="#1b2028" stroke-width="2"/><circle cy="-4" r="5" fill="#0e0a08"/></g>') +
      hs('rabeH', 'Rabe auf den Zinnen', '<g transform="translate(560 262)"><path d="M-30-10c-10-20 6-44 30-44 20 0 30 14 30 30 0 16-10 30-26 34l-20 2c-10 0-12-10-14-22Z" fill="#141620"/><path d="M26-46l22 5-22 5Z" fill="#2a2a30"/><circle cx="18" cy="-44" r="3" fill="#e8c870"/></g>'));
  }
  function brunnenNah() {
    var p = 'h4-', f = F(), k = P().eimer || 0, ey = 640 - k * 100;
    return scene(p, 'Brunnen ganz nah', '<radialGradient id="h4-deep" cx=".5" cy=".4" r=".6"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#1a1820"/></radialGradient>',
      '<g class="hs bg" data-hs="wandH"><svg width="1200" height="800" overflow="visible">' + nightSky(p, 541, 1000) + '</svg>' + cobbles(p, 543, 600) + '</g>' +
      '<defs><linearGradient id="h4-gsh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".5"/><stop offset="1" stop-color="#000" stop-opacity=".1"/></linearGradient></defs>' +
      // Pfosten und Dach
      '<g pointer-events="none" filter="url(#' + p + 'sh)"><path d="M250 640V160M950 640V160" stroke="#4a2e16" stroke-width="40"/><path d="M190 170l410-140 410 140Z" fill="#3a2a2a" stroke="#1a1012" stroke-width="6"/><path d="M190 170l410-140 410 140Z" fill="url(#tex-wood)" opacity=".6"/></g>' +
      // Schacht
      '<ellipse cx="600" cy="600" rx="380" ry="80" fill="url(#h4-deep)"/>' +
      '<path d="M600 300V' + (ey - 70) + '" stroke="#c9a54a" stroke-width="6" pointer-events="none"/>' +
      hs('eimerH', 'Eimer am Seil', '<g transform="translate(600 ' + ey + ')"><path d="M-50-60l10 70h80l10-70Z" fill="#6a4426" stroke="#2a1a0e" stroke-width="4"/><path d="M-54-50h108M-50-10h100" stroke="#3a3e48" stroke-width="6"/><path d="M-50-60c0-40 100-40 100 0" stroke="#3a3e48" stroke-width="5" fill="none"/>' +
        (k >= 4 ? '<g data-if="!kschl"><g transform="translate(26 -96) rotate(30)"><circle r="10" fill="none" stroke="url(#' + p + 'brass)" stroke-width="5"/><rect x="8" y="-3" width="34" height="6" fill="url(#' + p + 'brass)"/><path d="M34 3v8h5V3M26 3v6h5V3" fill="url(#' + p + 'brass)"/></g></g>' : '') + '</g>') +
      // Brunnenrand vorne
      '<g pointer-events="none"><path d="M220 600v160h760V600" fill="#6a6670" stroke="#26222c" stroke-width="6"/>' + stones('h4s', 220, 600, 760, 160, 547, [104, 100, 110], 20, '#26222c') + '<path d="M220 600c0 50 760 50 760 0" fill="none" stroke="#26222c" stroke-width="8"/></g>' +
      // Seilwalze mit Vierkant
      hs('walze', 'Seilwalze', '<rect x="270" y="270" width="660" height="60" rx="28" fill="#7a5230" stroke="#2a1a0e" stroke-width="5"/><rect x="270" y="270" width="660" height="60" rx="28" fill="url(#tex-woodv)"/><g stroke="#c9a54a" stroke-width="4" opacity=".8">' + [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { return '<path d="M' + (520 + i * 20) + ' 272v56"/>'; }).join('') + '</g>' +
        '<rect x="930" y="285" width="34" height="30" fill="#2a2e38" stroke="#1b2028" stroke-width="3"/>' +
        '<g data-if="bkOn"><g transform="rotate(' + (k * 90) + ' 947 300)"><path d="M947 300h70v70" stroke="#1b2028" stroke-width="16" fill="none" stroke-linecap="round"/><path d="M947 300h70v70" stroke="url(#' + p + 'iron)" stroke-width="10" fill="none" stroke-linecap="round"/><rect x="1005" y="364" width="24" height="44" rx="8" fill="#6a4426"/></g></g>') +
      exitSign(1, 'Burghof', 600, 760, 'd'));
  }
  function stallInnen() {
    var p = 'h5-', f = F(), heu = P().heu || 0;
    return scene(p, 'Stall', '',
      chamber(p, { seed: 551, base: [90, 66, 44], kind: 'wood', floor: 'wood', ceil: 'beam', bg: 'wandH', light: [600, 300, 560, '#ffc070'] }) +
      '<rect x="340" y="230" width="90" height="70" fill="#0a1030" stroke="#3a2414" stroke-width="8"/>' +
      // Heuhaufen hinten rechts
      hs('heu', 'Großer Heuhaufen', '<g transform="translate(' + (heu * 60) + ' 0)"><path d="M560 560c0-120 80-200 180-200s180 80 180 200Z" fill="#c9a54a" stroke="#6a5226" stroke-width="4"/>' + straw(55, 600, 420, 280) + straw(57, 580, 500, 320) + '</g>' +
        (heu >= 2 ? '<g data-if="!bkurbel"><g transform="translate(700 540) rotate(-20)"><path d="M0 0h60v50" stroke="#1b2028" stroke-width="14" fill="none" stroke-linecap="round"/><path d="M0 0h60v50" stroke="url(#' + p + 'iron)" stroke-width="8" fill="none" stroke-linecap="round"/><rect x="-10" y="-10" width="20" height="20" fill="#2a2e38"/></g></g>' : '')) +
      // Futtertrog links
      hs('trog', 'Futtertrog', '<path d="M160 600h220l-20 60H180Z" fill="#6a4426" stroke="#2a1a0e" stroke-width="4"/><path d="M160 600h220l-20 60H180Z" fill="url(#tex-wood)"/>' + (f.pferd ? '<circle cx="250" cy="606" r="8" fill="#e87a2a"/>' : '')) +
      // Pferd
      hs('pferd', 'Pferd Hannibal', '<g transform="translate(' + (f.pferd ? 330 : 700) + ' 470)" filter="url(#' + p + 'sh)"><path d="M-120 40c0-60 40-80 100-80h120c30 0 50 20 50 60v20c0 20-10 30-30 30H-90c-20 0-30-10-30-30Z" fill="#7a4a2a" stroke="#3a1e0e" stroke-width="4"/>' +
        '<path d="M120-30c20-40 30-80 70-90l20 10c10 30-10 60-30 80Z" fill="#7a4a2a" stroke="#3a1e0e" stroke-width="4"/><path d="M190-120l20-20 6 24" fill="#7a4a2a" stroke="#3a1e0e" stroke-width="3"/><circle cx="196" cy="-96" r="5" fill="#111"/><path d="M150-60c10-30 30-60 50-70" stroke="#2a1a0e" stroke-width="10" fill="none"/>' +
        '<path d="M-90 70v110M-50 70v110M70 70v110M110 70v110" stroke="#5a3418" stroke-width="20" stroke-linecap="round"/><path d="M-120 40c-30 10-40 50-30 80" stroke="#2a1a0e" stroke-width="12" fill="none" stroke-linecap="round"/></g>') +
      '<path d="' + sideDoorD(-1, 0.9, 2.2, 0.36) + '" fill="#0a1030"/>' + exitSign(2, 'Burghof', 175, 560, 'l') +
      chamberLight(p));
  }
  function stallKammer() {
    var p = 'h6-', f = F();
    return scene(p, 'Stall – Sattelkammer', '',
      chamber(p, { seed: 561, base: [90, 66, 44], kind: 'wood', floor: 'wood', ceil: 'beam', bg: 'wandH', light: [600, 300, 520, '#ffc070'] }) +
      hs('sattel', 'Sattel auf einem Bock', '<g filter="url(#' + p + 'sh)"><path d="M380 600l40-80h120l40 80" stroke="#3a2414" stroke-width="14" fill="none"/><path d="M390 520c20-50 160-50 180 0l-20 30H410Z" fill="#6a2a1a" stroke="#2a0e06" stroke-width="4"/></g>') +
      hs('hufeisen', 'Hufeisen an der Wand', [420, 500, 580, 660, 740].map(function (x) { return '<path d="M' + x + ' 300c-22 0-26-50 0-50s22 50 0 50" stroke="url(#' + p + 'iron)" stroke-width="8" fill="none" transform="rotate(180 ' + x + ' 275)"/>'; }).join('')) +
      hs('kiste2', 'Futterkiste', '<g filter="url(#' + p + 'sh)"><rect x="660" y="560" width="220" height="110" fill="#6a4426" stroke="#2a1a0e" stroke-width="4"/><rect x="660" y="560" width="220" height="110" fill="url(#tex-wood)"/>' +
        (f.kiste2 ? '<path d="M660 560l20-70h180l20 70Z" fill="#4a2e16" stroke="#2a1a0e" stroke-width="4"/><rect x="672" y="562" width="196" height="14" fill="#1e120a"/><g data-if="!moehre">' + [700, 740, 780, 820].map(function (x) { return '<path d="M' + x + ' 572l20-34" stroke="#e87a2a" stroke-width="10" stroke-linecap="round"/><path d="M' + (x + 20) + ' 538l4-12M' + (x + 20) + ' 538l12-6" stroke="#4a8a3a" stroke-width="4"/>'; }).join('') + '</g>'
          : '<path d="M650 560h240v-20H650Z" fill="#5a3a1e" stroke="#2a1a0e" stroke-width="4"/>') + '</g>') +
      hs('laterneS', 'Stalllaterne', '<path d="M260 240v30" stroke="#2a2a30" stroke-width="5"/><path d="M236 280h48l-6 70h-36Z" fill="#2a2a30"/><rect x="244" y="288" width="32" height="54" rx="4" fill="#ffd27a" class="flicker"/>') +
      exitSign(2, 'Burghof', 600, 750, 'd') + chamberLight(p));
  }
  function schmiede() {
    var p = 'h7-', f = F(), glow = P().balg ? 1 : 0.6;
    return scene(p, 'Schmiede – Esse', '',
      chamber(p, { seed: 571, base: [80, 72, 72], mort: '#1e1a1a', kind: 'stone', floor: 'stone', ceil: 'beam', bg: 'wandH', light: [600, 420, 640, '#ff7a2a'] }) +
      // Esse
      '<g pointer-events="none"><path d="M420 520V380h360v140Z" fill="#3a3436" stroke="#1a1416" stroke-width="6"/><path d="M400 380h400l-80-200H480Z" fill="#4a4446" stroke="#1a1416" stroke-width="6"/><path d="M400 380h400l-80-200H480Z" fill="url(#tex-stone)"/>' +
      '<ellipse cx="600" cy="384" rx="140" ry="20" fill="#ff6a1a" opacity="' + glow + '" class="flicker"/><circle cx="600" cy="380" r="200" fill="url(#' + p + 'tglow)" opacity="' + glow + '" class="flicker"/></g>' +
      // Amboss
      hs('amboss2', 'Amboss mit Hammer', '<g filter="url(#' + p + 'sh)"><path d="M300 600h160l-20-40H260c-30 0-40-20-40-20 0 30 30 60 80 60Z" fill="#3a3e48" stroke="#1b2028" stroke-width="4"/><path d="M340 600h80l20 90H320Z" fill="#2a2e38" stroke="#1b2028" stroke-width="4"/><path d="M380 556l60-40" stroke="#6a4426" stroke-width="10" stroke-linecap="round"/><rect x="430" y="500" width="40" height="22" rx="4" fill="#4a4e58" transform="rotate(-34 450 511)"/></g>') +
      // Farbtruhe
      hs('truheS', 'Eisenbeschlagene Truhe mit Farbrädern', '<g transform="translate(820 640)" filter="url(#' + p + 'sh)">' + (f.truheS ? '<path d="M-130-50l-10-80h280l-10 80Z" fill="#4a2e16" stroke="#1e120a" stroke-width="4"/>' : '') +
        '<rect x="-130" y="-50" width="260" height="110" rx="8" fill="#5a3a1e" stroke="#1e120a" stroke-width="4"/><rect x="-130" y="-50" width="260" height="110" rx="8" fill="url(#tex-wood)"/><path d="M-130-30h260M-130 40h260" stroke="url(#' + p + 'iron)" stroke-width="10"/>' +
        (f.truheS ? '<g data-if="!tschl2"><ellipse cx="0" cy="-48" rx="90" ry="10" fill="#1e120a"/><g transform="translate(-30 -60)"><circle r="12" fill="none" stroke="#9aa4b2" stroke-width="6"/><rect x="10" y="-3" width="50" height="7" fill="#9aa4b2"/><path d="M50 4v10h6V4M40 4v7h6V4" fill="#9aa4b2"/></g></g>'
          : '<rect x="-92" y="-14" width="184" height="46" rx="6" fill="#2a2a30"/>' + [0, 1, 2, 3].map(function (i) { var c = SCOL[(P().truheS || [0, 0, 0, 0])[i]]; return '<circle cx="' + (-69 + i * 46) + '" cy="9" r="15" fill="' + c.c + '" stroke="' + c.d + '" stroke-width="3"/>'; }).join('')) + '</g>') +
      '<path d="' + sideDoorD(-1, 0.9, 2.2, 0.36) + '" fill="#0a1030"/>' + exitSign(2, 'Burghof', 175, 560, 'l') +
      chamberLight(p));
  }
  function schmiedeWand() {
    var p = 'h8-', f = F(), b = P().balg ? 1 : 0;
    return scene(p, 'Schmiede – Werkzeugwand', '<linearGradient id="h8-w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a5a6a"/><stop offset="1" stop-color="#0a1418"/></linearGradient>',
      chamber(p, { seed: 581, base: [80, 72, 72], mort: '#1e1a1a', kind: 'stone', floor: 'stone', ceil: 'beam', bg: 'wandH', light: [300, 420, 600, '#ff7a2a'] }) +
      hs('zangen', 'Zangen und Hämmer', '<rect x="420" y="230" width="360" height="150" fill="#4a2e16" stroke="#2a1a0e" stroke-width="4"/><rect x="420" y="230" width="360" height="150" fill="url(#tex-wood)"/>' +
        [460, 520, 580, 640, 700].map(function (x, i) { return i % 2 ? '<path d="M' + x + ' 250v100M' + (x - 14) + ' 250h28" stroke="#5a5e68" stroke-width="8"/>' : '<path d="M' + (x - 10) + ' 250l10 100 10-100" stroke="#5a5e68" stroke-width="6" fill="none"/>'; }).join('')) +
      hs('zettelS', 'Zettel am Werkzeugbrett', '<g transform="rotate(4 750 300)"><rect x="720" y="260" width="70" height="80" fill="#efe4c8" stroke="#8a7a5a" stroke-width="2"/><path d="M730 280h50M730 294h40M730 308h46" stroke="#5a4a3a" stroke-width="2.5"/><circle cx="755" cy="264" r="4" fill="#3a3e48"/></g>') +
      hs('balg', 'Großer Blasebalg', '<g transform="translate(260 600)" filter="url(#' + p + 'sh)"><path d="M-120 0l' + (b ? 200 : 220) + '-' + (b ? 30 : 60) + 'v' + (b ? 60 : 120) + 'Z" fill="#6a3a2a" stroke="#2a1008" stroke-width="4"/><path d="M-120 0l' + (b ? 200 : 220) + '-' + (b ? 30 : 60) + 'v' + (b ? 60 : 120) + 'Z" fill="url(#tex-fabric)"/><path d="M100-' + (b ? 30 : 60) + 'v' + (b ? 60 : 120) + '" stroke="#4a2e16" stroke-width="16"/><path d="M-120 0h-60" stroke="#3a3e48" stroke-width="12"/></g>') +
      hs('wtrog', 'Wassertrog zum Abkühlen', '<path d="M700 600h300l-30 90H730Z" fill="#5a5664" stroke="#26222c" stroke-width="4"/><path d="M712 608h276l-6 16H718Z" fill="url(#h8-w)"/>') +
      exitSign(2, 'Burghof', 600, 750, 'd') + chamberLight(p));
  }
  function kapelleAltar() {
    var p = 'h9-', f = F();
    var bench = function (y, s) { return '<g transform="translate(600 ' + y + ') scale(' + s + ')"><rect x="-460" y="-20" width="360" height="24" fill="#5a3a1e" stroke="#2a1a0e" stroke-width="3"/><rect x="100" y="-20" width="360" height="24" fill="#5a3a1e" stroke="#2a1a0e" stroke-width="3"/><path d="M-440 4v50M-120 4v50M120 4v50M440 4v50" stroke="#3a2414" stroke-width="14"/></g>'; };
    return scene(p, 'Kapelle – Altar', '',
      chamber(p, { seed: 591, base: [150, 140, 150], kind: 'plaster', floor: 'stone', floorBase: [120, 110, 110], ceil: 'vault', bg: 'wandH', light: [600, 400, 520, '#ffd27a'] }) +
      '<path d="' + arch(600, 190, 220, 330) + '" fill="#2a2440" opacity=".6"/>' +
      '<g pointer-events="none"><rect x="470" y="440" width="260" height="90" fill="#d8d0c0" stroke="#5a5048" stroke-width="4"/><rect x="460" y="430" width="280" height="16" fill="#8a2a2a"/>' + candle(500, 430, true) + candle(700, 430, true) + '</g>' +
      hs('gebetbuch', 'Gebetbuch auf dem Lesepult', '<path d="M560 620l40-120 40 120Z" fill="#5a3a1e" stroke="#2a1a0e" stroke-width="4"/>' + bookArt(600, 500, 1.1, '#2a3a6a', 0)) +
      '<g pointer-events="none">' + bench(640, 0.8) + bench(720, 1) + '</g>' +
      hs('glocke', 'Glockenseil', '<path d="M900 170v380" stroke="#c9a54a" stroke-width="6"/><path d="M890 550h20l-4 40h-12Z" fill="#c9a54a"/>') +
      exitSign(3, 'Burghof', 600, 772, 'd') + chamberLight(p));
  }
  var GLAS = [SIEGEL[3], SIEGEL[2], SIEGEL[0], SIEGEL[1]]; // links→rechts: blau, gelb, grün, rot
  function kapelleFenster() {
    var p = 'h10-';
    var pane = function (i) { var c = GLAS[i], x = 420 + i * 92; return '<path d="M' + x + ' 470V300q0-30 38-46q38 16 38 46v170Z" fill="' + c.c + '" opacity=".85" stroke="#1a1418" stroke-width="6"/><path d="M' + (x + 10) + ' 320l30 60" stroke="#fff" stroke-opacity=".25" stroke-width="5"/>'; };
    return scene(p, 'Kapelle – Buntglasfenster', '<linearGradient id="h10-beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>',
      chamber(p, { seed: 601, base: [150, 140, 150], kind: 'plaster', floor: 'stone', floorBase: [120, 110, 110], ceil: 'vault', bg: 'wandH', light: [600, 360, 560, '#bfa8ff'] }) +
      hs('fensterK', 'Großes Buntglasfenster', '<path d="M400 480V260q0-80 200-100q200 20 200 100v220Z" fill="#1a1418"/>' + [0, 1, 2, 3].map(pane).join('') +
        '<g transform="translate(450 214)">' + A.sym('mond', 0, 0, 1.6, '#e8e2d2', 2.4) + '</g><g transform="translate(750 214)">' + A.sym('sonne', 0, 0, 1.6, '#ffd27a', 2.4) + '</g>') +
      '<path d="M400 480h400L960 800H240Z" fill="url(#h10-beam)" pointer-events="none"/>' +
      '<g pointer-events="none" opacity=".35">' + [0, 1, 2, 3].map(function (i) { return '<path d="M' + (420 + i * 92) + ' 480h76L' + (340 + i * 150) + ' 780H' + (250 + i * 150) + 'Z" fill="' + GLAS[i].c + '"/>'; }).join('') + '</g>' +
      hs('kerzenK', 'Opferkerzen', '<rect x="200" y="560" width="120" height="14" fill="#3a3e48"/>' + candle(220, 560, true) + candle(260, 560, false) + candle(300, 560, true)) +
      exitSign(3, 'Burghof', 600, 750, 'd') + chamberLight(p));
  }
  function gebetbuch() {
    A.book({
      title: 'Gebetbuch der Burgkapelle', intro: 'Ein schweres Buch mit Goldschnitt.',
      pages: [
        { svg: bookPage('Abendgebet', [['Der Tag geht schlafen,', 16, 1], ['die Sonne zieht', 16, 1], ['hinüber zum Mond.', 16, 1], '|', ['So wandert das Licht', 16, 1], ['durch unser Fenster', 16, 1], ['Tag für Tag.', 16, 1]]) },
        { svg: bookPage('Für den Schmied', [['Die Truhe mit dem', 16, 1], ['Ersatzschlüssel öffnet,', 16, 1], ['wer die Farben unseres', 16, 1], ['Fensters kennt –', 16, 1], '|', ['gelesen, wie das', 16, 1], ['Licht wandert:', 16, 1], ['von der Sonne', 19, 1, '#7a4a08'], ['bis zum Mond.', 19, 1, '#2a2a5a']]) }
      ],
      onPage: function (k) { if (k === 1) A.addNote('fenster'); }
    });
  }
  function actH(id, n) {
    var f = F(), sel = A.sel;
    switch (id) {
      case 'wandH': if (sel) return A.useFail(); A.say(A.S.wall < 4 ? 'Der Burghof. Mit den Pfeilen schaust du dich ringsum.' : 'Alte Mauern, die viel erlebt haben.'); return;
      case 'go': if (sel) A.unsel(); A.goWall(n, 1); return;
      case 'torH': if (sel) return A.useFail(); A.say('Durch dieses Tor bist du gekommen. Zurück willst du nicht!'); return;
      case 'heuwagen': if (sel) return A.useFail(); A.say('Ein Wagen mit Heu. Für das Pferd im Stall.'); return;
      case 'fahne': if (sel) return A.useFail(); A.say('Die Burgfahne flattert im Nachtwind.'); return;
      case 'brunnenH': if (sel) return A.useFail(); A.goWall(4, 1); return;
      case 'regentonne': if (sel) return A.useFail(); A.sfx.water(); A.say('Die Tonne ist voll Regenwasser.'); return;
      case 'karren': if (sel) return A.useFail(); A.say('Ein Schubkarren mit krummem Rad.'); return;
      case 'pferdKopf': if (sel) return A.useFail(); A.tone(300, 0.4, 'sawtooth', 0.03, 0, 200); A.say('„Brrrr!“ Ein Pferd schaut neugierig aus dem Stall.'); return;
      case 'amboss': if (sel) return A.useFail(); A.say('Ein Hufeisen über der Schmiedetür – das soll Glück bringen.'); return;
      case 'ktuer':
        if (sel === 'kschl') { A.take('kschl'); f.kapelle = true; A.sfx.open(); A.renderRoom(null); A.say('Der kleine Messingschlüssel passt! Die Kapellentür schwingt auf.'); return; }
        if (sel) return A.useFail();
        A.say('Die Kapelle ist abgeschlossen. Das Schloss ist klein und aus Messing.'); return;
      case 'turmtuer':
        if (sel === 'tschl2') { A.take('tschl2'); A.openDoor('doorH'); return; }
        if (sel) return A.useFail();
        A.sfx.err(); A.say('Die Tür zum Rabenturm ist verschlossen. Der Schmied hat bestimmt einen Ersatzschlüssel.'); return;
      case 'rabeH': if (sel) return A.useFail(); A.tone(520, 0.12, 'square', 0.05); A.tone(420, 0.14, 'square', 0.05, 0.14); A.say('„Krah!“ Der Rabe fliegt hinauf zum Turmfenster.'); return;
      case 'walze':
        if (sel === 'bkurbel') { A.take('bkurbel'); f.bkOn = true; A.update(); A.sfx.open(); A.say('Die Kurbel passt auf den Vierkant der Seilwalze.'); return; }
        if (sel) return A.useFail();
        if (!f.bkOn) { A.say('Die Walze hat keine Kurbel. Der Eimer hängt tief unten im Brunnen.'); return; }
        var k = P().eimer || 0;
        if (k >= 4) { A.say('Der Eimer ist oben.'); return; }
        P().eimer = k + 1; A.save(); A.tone(180 + k * 30, 0.3, 'sawtooth', 0.03, 0, 140 + k * 30); A.renderRoom(null);
        A.say(k + 1 >= 4 ? 'Der Eimer ist oben! Am Henkel hängt ein kleiner Messingschlüssel.' : ['Knarz … das Seil wickelt sich auf.', 'Der Eimer steigt.', 'Gleich ist er oben!'][k]); return;
      case 'eimerH':
        if (sel) return A.useFail();
        if ((P().eimer || 0) >= 4 && !f.kschl) { f.kschl = true; A.update(); A.give('kschl'); A.say('Ein kleiner Messingschlüssel mit einem Kreuz – für die Kapelle!'); return; }
        A.say((P().eimer || 0) >= 4 ? 'Ein leerer Eimer.' : 'Der Eimer hängt tief unten im dunklen Schacht.'); return;
      case 'heu':
        if (sel) return A.useFail();
        if (!f.pferd) { A.tone(300, 0.4, 'sawtooth', 0.03, 0, 200); A.say('Das Pferd steht genau vor dem Heu und schnaubt. Es lässt dich nicht vorbei.'); return; }
        var h = P().heu || 0;
        if (h < 2) { P().heu = h + 1; A.save(); A.tone(300, 0.2, 'sine', 0.03, 0, 200); A.renderRoom(null); A.say(h === 0 ? 'Du schiebst das Heu zur Seite. Da glänzt etwas!' : 'Unter dem Heu liegt eine Kurbel!'); return; }
        if (!f.bkurbel) { f.bkurbel = true; A.update(); A.give('bkurbel'); A.say('Eine Kurbel mit Vierkant-Loch – die gehört zum Brunnen!'); return; }
        A.say('Nur noch Heu.'); return;
      case 'pferd':
        if (sel === 'moehre') { A.take('moehre'); f.pferd = true; A.save(); A.tone(400, 0.3, 'sine', 0.04, 0, 600); A.renderRoom(null); A.say('Hannibal knabbert die Möhren und trottet zum Futtertrog. Der Weg zum Heu ist frei!'); return; }
        if (sel) return A.useFail();
        A.tone(300, 0.4, 'sawtooth', 0.03, 0, 200); A.say(f.pferd ? 'Hannibal frisst zufrieden.' : '„Pffff!“ Hannibal, das Pferd, steht vor dem Heuhaufen. Er schaut dich hungrig an.'); return;
      case 'trog': if (sel) return A.useFail(); A.say(f.pferd ? 'Hannibal frisst seine Möhren.' : 'Der Futtertrog ist leer. Kein Wunder, dass das Pferd hungrig ist.'); return;
      case 'sattel': if (sel) return A.useFail(); A.say('Ein schöner Ledersattel.'); return;
      case 'hufeisen': if (sel) return A.useFail(); A.tone(1000, 0.2, 'triangle', 0.03); A.say('Fünf Hufeisen, schön aufgereiht.'); return;
      case 'laterneS': if (sel) return A.useFail(); A.say('Die Stalllaterne hängt fest am Haken.'); return;
      case 'kiste2':
        if (sel) return A.useFail();
        if (!f.kiste2) { f.kiste2 = true; A.save(); A.tone(200, 0.2, 'sawtooth', 0.03, 0, 140); A.renderRoom(null); A.say('Du klappst den Deckel auf: Futter – und frische Möhren!'); return; }
        if (!f.moehre) { f.moehre = true; A.update(); A.give('moehre'); A.say('Ein Bund Möhren. Lecker – für Pferde.'); return; }
        A.say('Nur noch Hafer.'); return;
      case 'amboss2': if (sel) return A.useFail(); A.tone(1400, 0.4, 'triangle', 0.05); A.tone(2800, 0.3, 'sine', 0.02); A.say('Pling! Der Amboss klingt hell wie eine Glocke.'); return;
      case 'zangen': if (sel) return A.useFail(); A.say('Zangen, Hämmer und Feilen – alles hat seinen Platz.'); return;
      case 'zettelS': if (sel) return A.useFail(); A.addNote('schmied'); A.say('„Ersatzschlüssel zum Rabenturm in der Farbtruhe. Den Code kennt der Kaplan – er steht in seinem Gebetbuch.“'); return;
      case 'balg': if (sel) return A.useFail(); P().balg = !P().balg; A.save(); A.tone(120, 0.5, 'sawtooth', 0.03, 0, 80); A.renderRoom(null); A.say(P().balg ? 'Fffuuuh! Die Glut in der Esse leuchtet hell auf.' : 'Der Blasebalg füllt sich wieder mit Luft.'); return;
      case 'wtrog': if (sel) return A.useFail(); A.sfx.water(); A.say('Zischhh – hier kühlt der Schmied glühendes Eisen ab.'); return;
      case 'truheS':
        if (sel) return A.useFail();
        if (f.truheS) {
          if (!f.tschl2) { f.tschl2 = true; A.update(); A.give('tschl2'); A.say('Der Ersatzschlüssel zum Rabenturm!'); return; }
          A.say('Die Truhe ist leer.'); return;
        }
        A.wheels({
          key: 'truheS', count: 4, n: SCOL.length, title: 'Truhe mit Farbrädern', intro: 'Vier Räder mit bunten Glassteinen. Darüber ist eine kleine Sonne eingraviert.',
          render: wheelSeal, label: function (v) { return SCOL[v].n; },
          solution: [GLAS[3], GLAS[2], GLAS[1], GLAS[0]].map(function (c) { return SCOL.indexOf(c); }), okMsg: 'Klack! Der Deckel springt auf.',
          idea: function () { return A.S.notes.indexOf('fenster') >= 0 ? 'Das Buntglasfenster in der Kapelle hat vier Farben. Lies sie von der Sonne (rechts) bis zum Mond (links): Rot, Grün, Gelb, Blau.' : 'Der Code steht im Gebetbuch in der Kapelle.'; },
          done: function () { f.truheS = true; A.save(); A.renderRoom(null); A.say('In der Truhe liegt ein großer Eisenschlüssel.'); }
        });
        return;
      case 'gebetbuch': if (sel) return A.useFail(); A.sfx.look(); gebetbuch(); return;
      case 'glocke': if (sel) return A.useFail(); A.say('Lieber nicht läuten – sonst wacht die ganze Burg auf!'); return;
      case 'fensterK': if (sel) return A.useFail(); A.addNote('glas'); A.say('Vier bunte Scheiben, von links nach rechts: Blau, Gelb, Grün, Rot. Oben links ein Mond, oben rechts eine Sonne.'); return;
      case 'kerzenK': if (sel) return A.useFail(); A.say('Opferkerzen. Zwei brennen noch.'); return;
    }
  }
  function hintH(f, seen) {
    if (!f.kapelle) {
      if (!A.has('kschl')) {
        if (!f.bkOn && !A.has('bkurbel')) {
          if (!f.pferd) return A.has('moehre') ? ['moehre', 'Pferde lieben Möhren.', 'Wähle die Möhren und tippe im Stall auf das Pferd.'] : (f.kiste2 ? ['m2', 'In der Futterkiste liegen Möhren.', 'Nimm die Möhren aus der Futterkiste in der Sattelkammer.'] : ['stall', 'Die Kapelle ist zu. Der Schlüssel ist irgendwo im Hof. Das Pferd im Stall steht vor etwas.', 'Geh in den Stall, dreh dich zur Sattelkammer und öffne die Futterkiste.']);
          return ['heu', 'Das Pferd ist weg vom Heu.', 'Tippe mehrmals auf den Heuhaufen im Stall und nimm die Kurbel.'];
        }
        if (!f.bkOn) return ['bk', 'Die Kurbel gehört zum Brunnen.', 'Geh zum Brunnen, wähle die Kurbel und tippe auf die Seilwalze.'];
        if ((P().eimer || 0) < 4) return ['eimer', 'Hol den Eimer hoch.', 'Tippe so oft auf die Seilwalze, bis der Eimer oben ist.'];
        return ['kschl', 'Am Eimer hängt etwas.', 'Tippe auf den Eimer und nimm den Messingschlüssel.'];
      }
      return ['kap', 'Der Messingschlüssel hat ein Kreuz.', 'Dreh dich im Hof zur Kapelle, wähle den Schlüssel und tippe auf die Kapellentür.'];
    }
    if (!f.truheS) {
      if (!seen('fenster')) return ['buch', 'In der Kapelle liegt ein Gebetbuch.', 'Blättere das Gebetbuch auf dem Lesepult durch.'];
      if (!seen('glas')) return ['glas', 'Sieh dir das große Fenster in der Kapelle an.', 'Dreh dich in der Kapelle zum Buntglasfenster und tippe es an.'];
      return ['truhe', 'Von der Sonne bis zum Mond: Die Sonne ist rechts.', 'Lies das Fenster von rechts nach links: Rot, Grün, Gelb, Blau. Stelle so die Farbtruhe in der Schmiede ein.'];
    }
    if (!f.tschl2 && !A.has('tschl2')) return ['tschl', 'Die Truhe ist offen.', 'Nimm den Ersatzschlüssel aus der Truhe.'];
    return ['turm', 'Jetzt zum Rabenturm!', 'Dreh dich im Hof zum Rabenturm, wähle den Schlüssel und tippe auf die Turmtür.'];
  }

  /* ================= Gegenstände ================= */
  var items = {
    loeffel: { name: 'Löffel', desc: 'Ein verbogener Blechlöffel. Zum Essen zu schade – zum Kratzen gerade richtig.', icon: function () { return '<g transform="rotate(-40 32 32)"><rect x="29" y="22" width="6" height="38" rx="3" fill="url(#it-metal)" stroke="#2a313b" stroke-width="1.5"/><ellipse cx="32" cy="14" rx="10" ry="13" fill="url(#it-metal)" stroke="#2a313b" stroke-width="2"/><ellipse cx="29" cy="11" rx="3" ry="6" fill="#fff" opacity=".6"/></g>'; } },
    faden: { name: 'Faden', desc: 'Eine lange, feste Schnur aus der Wolldecke.', icon: function () { return '<path d="M10 40c10-20 30 10 40-10s-20-20-30-6 10 30 30 26" fill="none" stroke="#e8dcc0" stroke-width="5" stroke-linecap="round"/><path d="M10 40c10-20 30 10 40-10" fill="none" stroke="#b03a3a" stroke-width="2" stroke-dasharray="3 6"/>'; } },
    haken: { name: 'Eisenhaken', desc: 'Spitz und gebogen. Damit könnte man etwas angeln.', icon: function () { return '<path d="M36 6v34c0 14-20 14-20 0v-6" fill="none" stroke="#1b2028" stroke-width="9" stroke-linecap="round"/><path d="M36 6v34c0 14-20 14-20 0v-6" fill="none" stroke="url(#it-metal)" stroke-width="5" stroke-linecap="round"/><path d="M16 34l-6 6" stroke="#9aa4b2" stroke-width="5" stroke-linecap="round"/>'; } },
    angel: { name: 'Angel', desc: 'Faden mit Haken – damit angelst du Dinge, an die du sonst nicht herankommst.', icon: function () { return '<path d="M8 8c30 4 40 20 40 34" fill="none" stroke="#e8dcc0" stroke-width="3"/><path d="M48 38v8c0 8-12 8-12 0v-3" fill="none" stroke="url(#it-metal)" stroke-width="5" stroke-linecap="round"/><circle cx="8" cy="8" r="5" fill="#b03a3a"/>'; } },
    zschluessel: { name: 'Zellenschlüssel', desc: 'Ein großer, schwerer Eisenschlüssel.', icon: function () { return '<g transform="rotate(40 32 32)"><circle cx="14" cy="32" r="10" fill="none" stroke="#3b4350" stroke-width="7"/><rect x="22" y="29" width="34" height="6" rx="3" fill="#7d8796"/><path d="M50 35v9h5v-9M42 35v6h5v-6" fill="#7d8796"/></g>'; } },
    laterne: { name: 'Laterne', desc: 'Eine Öllaterne. Sie brennt nicht.', icon: function () { return lantern(false); } },
    laterne2: { name: 'Laterne (brennt)', desc: 'Hell und warm. Jetzt traust du dich in den dunklen Tunnel.', icon: function () { return lantern(true); } },
    streich: { name: 'Streichhölzer', desc: 'Eine Schachtel mit ein paar Streichhölzern.', icon: function () { return '<rect x="10" y="22" width="44" height="26" rx="4" fill="#c8402f" stroke="#5a1a12" stroke-width="2"/><rect x="14" y="26" width="36" height="12" rx="2" fill="#f4e4b0"/><path d="M40 10l10 14" stroke="#e8c870" stroke-width="4" stroke-linecap="round"/><circle cx="39" cy="9" r="4" fill="#c8402f"/>'; } },
    schaufel: { name: 'Schaufel', desc: 'Rostig, aber stabil. Zum Graben.', icon: function () { return '<path d="M12 8l26 30" stroke="#8a5a32" stroke-width="6" stroke-linecap="round"/><path d="M8 12l8-8" stroke="#8a5a32" stroke-width="6" stroke-linecap="round"/><path d="M34 34l20 4 4 18-18-2Z" fill="url(#it-metal)" stroke="#2a313b" stroke-width="2"/>'; } },
    griff: { name: 'Eisengriff', desc: 'Ein Griff mit Vierkant-Loch – für ein Rad.', icon: function () { return '<rect x="12" y="34" width="40" height="12" rx="5" fill="url(#it-metal)" stroke="#2a313b" stroke-width="2"/><rect x="26" y="12" width="12" height="24" rx="4" fill="url(#it-metal)" stroke="#2a313b" stroke-width="2"/><rect x="28" y="38" width="8" height="5" fill="#1b2028"/>'; } },
    krug: { name: 'Wasserkrug', desc: 'Voller Wasser. Schwer!', icon: function () { return '<path d="M18 56c-10 0-12-34 0-38h24c12 4 10 38 0 38Z" fill="#8a9aa8" stroke="#2a3440" stroke-width="2"/><path d="M22 18v-8h20v8" fill="#8a9aa8" stroke="#2a3440" stroke-width="2"/><path d="M44 26c12 0 12 18 0 18" stroke="#2a3440" stroke-width="4" fill="none"/><ellipse cx="32" cy="12" rx="9" ry="3" fill="#5a9acb"/>'; } },
    taler: { name: 'Silbertaler', desc: 'Eine alte, blank polierte Silbermünze. Sie glänzt im Kerzenlicht.', icon: function () { return '<circle cx="32" cy="32" r="22" fill="url(#it-metal)" stroke="#2a313b" stroke-width="2"/><circle cx="32" cy="32" r="15" fill="none" stroke="#5a6472" stroke-width="2"/><path d="M26 30l6-8 6 8-6 10Z" fill="#5a6472"/><ellipse cx="24" cy="22" rx="6" ry="3" fill="#fff" opacity=".7"/>'; } },
    rschl: { name: 'Turmschlüssel', desc: 'Ein großer Eisenschlüssel – Kolk hat ihn fallen lassen.', icon: function () { return '<g transform="rotate(40 32 32)"><circle cx="14" cy="32" r="10" fill="none" stroke="#3b4350" stroke-width="7"/><rect x="22" y="29" width="34" height="6" rx="3" fill="#9aa4b2"/><path d="M50 35v9h5v-9M42 35v6h5v-6" fill="#9aa4b2"/></g>'; } },
    oellampe: { name: 'Öllampe', desc: 'Eine Öllampe aus Messing. Der Docht ist kalt.', icon: function () { return oilLamp(false); } },
    oellampe2: { name: 'Öllampe (brennt)', desc: 'Warmes Licht – jetzt traust du dich auch in dunkle Kammern.', icon: function () { return oilLamp(true); } },
    feuerstein: { name: 'Feuerstein', desc: 'Feuerstein und Stahl. Schlägt man sie aneinander, sprühen Funken.', icon: function () { return '<path d="M10 40l12-22 22 4 8 18-18 10Z" fill="#6a6a74" stroke="#2a2a30" stroke-width="2"/><path d="M18 34l8-12" stroke="#fff" stroke-opacity=".3" stroke-width="3"/><rect x="34" y="42" width="24" height="10" rx="3" fill="url(#it-metal)" stroke="#2a313b" stroke-width="1.5"/><g fill="#ffd27a"><circle cx="48" cy="34" r="2"/><circle cx="54" cy="30" r="1.5"/></g>'; } },
    brech: { name: 'Brechstange', desc: 'Schweres Eisen mit gebogenem Ende. Damit hebelt man Platten hoch.', icon: function () { return '<path d="M10 54 50 14c4-4 10-2 8 4" stroke="#1b2028" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M10 54 50 14c4-4 10-2 8 4" stroke="url(#it-metal)" stroke-width="5" fill="none" stroke-linecap="round"/>'; } },
    krugL: { name: 'Leerer Krug', desc: 'Ein Tonkrug. Leer.', icon: function () { return '<path d="M18 56c-10 0-12-34 0-38h24c12 4 10 38 0 38Z" fill="#a8603a" stroke="#4a2414" stroke-width="2"/><path d="M22 18v-8h20v8" fill="#a8603a" stroke="#4a2414" stroke-width="2"/><path d="M44 26c12 0 12 18 0 18" stroke="#4a2414" stroke-width="4" fill="none"/>'; } },
    ringschl: { name: 'Ring-Schlüssel', desc: 'Ein Schlüssel mit einem Ring als Griff.', icon: function () { return '<g transform="rotate(40 32 32)"><circle cx="14" cy="32" r="10" fill="none" stroke="#3b4350" stroke-width="7"/><rect x="22" y="29" width="34" height="6" rx="3" fill="url(#it-brass)"/><path d="M50 35v9h5v-9M42 35v6h5v-6" fill="url(#it-brass)"/></g>'; } },
    oel: { name: 'Ölkännchen', desc: 'Damit quietscht nichts mehr.', icon: function () { return '<path d="M16 56c-8 0-10-28 0-30h22c10 2 8 30 0 30Z" fill="url(#it-brass)" stroke="#6b3d08" stroke-width="2"/><path d="M38 34l18-18" stroke="#6b3d08" stroke-width="5" stroke-linecap="round"/><path d="M20 26c0-10 14-10 14 0" stroke="#6b3d08" stroke-width="3" fill="none"/><circle cx="58" cy="14" r="3" fill="#e8c050"/>'; } },
    kurbel: { name: 'Eisenkurbel', desc: 'Eine schwere Kurbel mit Vierkant – für eine Winde.', icon: function () { return '<path d="M14 18h30v28" stroke="#1b2028" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M14 18h30v28" stroke="url(#it-metal)" stroke-width="6" fill="none" stroke-linecap="round"/><rect x="6" y="10" width="16" height="16" fill="#2a2e38"/><rect x="38" y="42" width="12" height="18" rx="4" fill="#8a5a32"/>'; } },
    moehre: { name: 'Möhren', desc: 'Frische Möhren aus der Futterkiste.', icon: function () { return '<path d="M14 54 40 22" stroke="#e87a2a" stroke-width="10" stroke-linecap="round"/><path d="M24 58 48 28" stroke="#f08a3a" stroke-width="9" stroke-linecap="round"/><path d="M40 22l4-14M40 22l12-6M48 28l10-8" stroke="#4a8a3a" stroke-width="4" stroke-linecap="round"/>'; } },
    bkurbel: { name: 'Brunnenkurbel', desc: 'Eine Kurbel mit Vierkant-Loch. Sie lag im Heu.', icon: function () { return '<path d="M14 18h30v28" stroke="#1b2028" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M14 18h30v28" stroke="url(#it-metal)" stroke-width="6" fill="none" stroke-linecap="round"/><rect x="6" y="10" width="16" height="16" fill="#2a2e38"/><rect x="38" y="42" width="12" height="18" rx="4" fill="#c9a54a"/>'; } },
    kschl: { name: 'Kapellenschlüssel', desc: 'Ein kleiner Messingschlüssel mit einem Kreuz.', icon: function () { return '<g transform="rotate(40 32 32)"><circle cx="14" cy="32" r="10" fill="none" stroke="#3b4350" stroke-width="7"/><rect x="22" y="29" width="34" height="6" rx="3" fill="url(#it-brass)"/><path d="M50 35v9h5v-9M42 35v6h5v-6" fill="url(#it-brass)"/></g>' + '<path d="M14 26v12M8 32h12" stroke="#6b3d08" stroke-width="3"/>'; } },
    tschl2: { name: 'Turm-Ersatzschlüssel', desc: 'Der Ersatzschlüssel des Schmieds für den Rabenturm.', icon: function () { return '<g transform="rotate(40 32 32)"><circle cx="14" cy="32" r="10" fill="none" stroke="#3b4350" stroke-width="7"/><rect x="22" y="29" width="34" height="6" rx="3" fill="#9aa4b2"/><path d="M50 35v9h5v-9M42 35v6h5v-6" fill="#9aa4b2"/></g>'; } },
    koerner: { name: 'Körner', desc: 'Ein Säckchen Taubenfutter.', icon: function () { return '<path d="M14 54c-6-18-2-30 8-36l-4-8h28l-4 8c10 6 14 18 8 36Z" fill="#b89a6a" stroke="#5a4426" stroke-width="2"/><g fill="#e8c870"><circle cx="26" cy="12" r="3"/><circle cx="34" cy="8" r="3"/><circle cx="40" cy="12" r="3"/></g>'; } },
    pschl: { name: 'Winziger Schlüssel', desc: 'Ein kleiner Messingschlüssel aus dem Taubennest.', icon: function () { return '<g transform="translate(8 8) scale(.75)">' + '<g transform="rotate(40 32 32)"><circle cx="14" cy="32" r="10" fill="none" stroke="#3b4350" stroke-width="7"/><rect x="22" y="29" width="34" height="6" rx="3" fill="url(#it-brass)"/><path d="M50 35v9h5v-9M42 35v6h5v-6" fill="url(#it-brass)"/></g>' + '</g>'; } },
    tschl: { name: 'Kronenschlüssel', desc: 'Ein goldener Schlüssel mit einer kleinen Krone als Griff.', icon: function () { return '<g transform="rotate(40 32 32)"><path d="M4 40V24l6 6 6-10 6 10 6-6v16Z" fill="url(#it-brass)" stroke="#6b3d08" stroke-width="2" stroke-linejoin="round"/><rect x="28" y="29" width="30" height="6" rx="3" fill="url(#it-brass)" stroke="#6b3d08" stroke-width="1.5"/><path d="M50 35v8h5v-8M42 35v5h5v-5" fill="url(#it-brass)" stroke="#6b3d08" stroke-width="1.5"/></g>'; } }
  };
  function oilLamp(on) {
    return (on ? '<circle cx="32" cy="30" r="24" fill="#ffd27a" opacity=".35"/>' : '') + '<path d="M14 50c-8 0-8-12 0-14h30c10 2 10 14 0 14Z" fill="url(#it-brass)" stroke="#6b3d08" stroke-width="2"/><path d="M44 42c8-2 12 2 12 8" stroke="#6b3d08" stroke-width="4" fill="none"/><path d="M20 36c0-20 22-20 22 0" fill="#e8f0f8" opacity=".35" stroke="#8a96a6" stroke-width="1.5"/>' +
      (on ? '<path d="M31 32c-6-5-3-12 0-16 3 4 6 11 0 16Z" fill="#ff9a3a"/>' : '<path d="M31 32v-6" stroke="#2a1a0e" stroke-width="2"/>');
  }
  function lantern(on) {
    return (on ? '<circle cx="32" cy="38" r="26" fill="#ffd27a" opacity=".35"/>' : '') + '<path d="M22 14c0-12 20-12 20 0" fill="none" stroke="#2a2a30" stroke-width="4"/><path d="M18 18h28l-4 6H22Z" fill="#3a3a44"/>' +
      '<path d="M20 24h24l-3 32H23Z" fill="#2a2a30" stroke="#111" stroke-width="2"/><rect x="25" y="28" width="14" height="24" rx="3" fill="' + (on ? '#ffe08a' : '#f4e4b0') + '" opacity="' + (on ? 1 : 0.4) + '"/>' +
      (on ? '<path d="M32 48c-6-4-3-10 0-14 3 4 6 10 0 14Z" fill="#ff8a2a"/>' : '');
  }

  /* ================= Figur: Balduin, der Burggeist ================= */
  function charBalduin(p) {
    return '<svg viewBox="0 0 400 520" aria-hidden="true"><defs>' + A.charDefs(p) +
      '<radialGradient id="' + p + 'ghost" cx=".45" cy=".35" r=".7"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#dfe8ff"/><stop offset="1" stop-color="#a8b8e8"/></radialGradient>' +
      '<radialGradient id="' + p + 'aura" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#bfd4ff" stop-opacity=".5"/><stop offset="1" stop-color="#bfd4ff" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="' + p + 'helm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e8eef8"/><stop offset=".5" stop-color="#8a96aa"/><stop offset="1" stop-color="#4a5468"/></linearGradient></defs>' +
      '<ellipse cx="200" cy="300" rx="200" ry="230" fill="url(#' + p + 'aura)"/>' +
      '<path d="M80 520c0-80 10-150 20-210 10-80 50-150 100-150s90 70 100 150c10 60 20 130 20 210-20-20-40-30-60-10-20-30-40-30-60 0-20-30-40-30-60 0-20-20-40-10-60 10Z" fill="url(#' + p + 'ghost)" opacity=".95"/>' +
      // Arme
      '<path d="M110 340c-40 10-70 40-80 80 20 6 40-6 50-26" fill="url(#' + p + 'ghost)" stroke="#a8b8e8" stroke-width="3"/><path d="M290 340c40-10 60-50 66-90-20-6-34 10-42 30" fill="url(#' + p + 'ghost)" stroke="#a8b8e8" stroke-width="3"/>' +
      // Kette mit Kugel (verspielt)
      '<g fill="none" stroke="#8a96aa" stroke-width="5"><ellipse cx="96" cy="440" rx="8" ry="5"/><ellipse cx="86" cy="454" rx="5" ry="8"/><ellipse cx="80" cy="470" rx="8" ry="5"/></g><circle cx="76" cy="494" r="18" fill="#5a6478"/><circle cx="70" cy="488" r="5" fill="#fff" opacity=".4"/>' +
      // Gesicht
      eyeG(160, 250) + eyeG(240, 250) +
      '<path d="M170 300c16 18 44 18 60 0" stroke="#4a5a8a" stroke-width="6" stroke-linecap="round" fill="none"/>' +
      '<ellipse cx="146" cy="282" rx="16" ry="9" fill="#ffb0c8" opacity=".55"/><ellipse cx="254" cy="282" rx="16" ry="9" fill="#ffb0c8" opacity=".55"/>' +
      // Ritterhelm, schief
      '<g transform="rotate(-10 200 150)"><path d="M120 170c0-70 36-100 80-100s80 30 80 100Z" fill="url(#' + p + 'helm)" stroke="#3a4458" stroke-width="4"/><path d="M118 168h164v18H118Z" fill="#6a7488" stroke="#3a4458" stroke-width="3"/>' +
      '<path d="M200 70c-10-40 30-60 60-50-20 10-30 30-30 50" fill="#c8402f"/><path d="M196 74c0-30 30-46 50-44" stroke="#e8604a" stroke-width="6" fill="none"/></g>' +
      '</svg>';
  }
  function eyeG(x, y) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="14" ry="18" fill="#2a3458"/><circle cx="' + (x + 4) + '" cy="' + (y - 6) + '" r="5" fill="#fff"/><circle cx="' + (x - 4) + '" cy="' + (y + 6) + '" r="2" fill="#fff" opacity=".7"/>'; }

  /* ================= Geschichten-Hintergrund und Weltkarten-Bild ================= */
  function burgArt(x, y, s, lit, dim) {
    var c = dim ? '#3a3448' : '#8a8a9a', d = dim ? '#2a2438' : '#5a5a6c', w = function (wx, wy) { return '<rect x="' + (x + wx * s) + '" y="' + (y - wy * s) + '" width="' + 14 * s + '" height="' + 26 * s + '" rx="' + 7 * s + '" fill="' + (lit ? '#ffd27a' : '#1a1228') + '"/>'; };
    var zin = function (x0, w0, yy) { var t = ''; for (var i = 0; i < 5; i++) t += '<rect x="' + (x + (x0 + i * w0 / 5) * s) + '" y="' + (y - yy * s - 16 * s) + '" width="' + (w0 / 10) * s + '" height="' + 18 * s + '" fill="' + c + '"/>'; return t; };
    return '<g>' + '<rect x="' + (x - 140 * s) + '" y="' + (y - 150 * s) + '" width="' + 280 * s + '" height="' + 150 * s + '" fill="' + c + '"/>' + zin(-140, 280, 150) +
      '<rect x="' + (x - 160 * s) + '" y="' + (y - 230 * s) + '" width="' + 70 * s + '" height="' + 230 * s + '" fill="' + d + '"/>' + zin(-160, 70, 230) +
      '<rect x="' + (x + 90 * s) + '" y="' + (y - 260 * s) + '" width="' + 70 * s + '" height="' + 260 * s + '" fill="' + d + '"/>' +
      '<path d="M' + (x + 82 * s) + ' ' + (y - 260 * s) + 'l' + 43 * s + ' ' + (-60 * s) + 'l' + 43 * s + ' ' + 60 * s + 'Z" fill="' + (dim ? '#3a2a4a' : '#5a3a6a') + '"/>' +
      '<path d="M' + (x + 125 * s) + ' ' + (y - 320 * s) + 'v' + (-24 * s) + 'l' + 22 * s + ' ' + 8 * s + 'l' + (-22 * s) + ' ' + 8 * s + '" fill="#c8402f" stroke="' + d + '" stroke-width="' + 3 * s + '"/>' +
      '<path d="M' + (x - 34 * s) + ' ' + y + 'v' + (-60 * s) + 'a' + 34 * s + ' ' + 34 * s + ' 0 0 1 ' + 68 * s + ' 0v' + 60 * s + 'Z" fill="' + (lit ? '#ffd27a' : '#14101e') + '"/>' +
      w(-132, 190) + w(-118, 120) + w(110, 210) + w(-80, 110) + w(60, 110) + '</g>';
  }
  function storyBg(kind) {
    var r = A.rng(77), st = '';
    for (var i = 0; i < 70; i++) st += '<circle cx="' + (r() * 1200).toFixed(0) + '" cy="' + (r() * 360).toFixed(0) + '" r="' + (0.6 + r() * 1.5).toFixed(1) + '" fill="#fff" opacity="' + (0.3 + r() * 0.6).toFixed(2) + '"/>';
    var dawn = kind === 'frei';
    return '<svg viewBox="0 0 1200 700" preserveAspectRatio="xMaxYMid slice" aria-hidden="true"><defs><linearGradient id="bgb-sky" x1="0" y1="0" x2="0" y2="1">' +
      (dawn ? '<stop offset="0" stop-color="#3a2a6a"/><stop offset=".55" stop-color="#e2708a"/><stop offset="1" stop-color="#ffd27a"/>' : '<stop offset="0" stop-color="#080716"/><stop offset=".7" stop-color="#22204a"/><stop offset="1" stop-color="#3a2a58"/>') +
      '</linearGradient></defs><rect width="1200" height="700" fill="url(#bgb-sky)"/>' + (dawn ? '' : st) +
      '<circle cx="980" cy="140" r="56" fill="#fbf1d0" opacity="' + (dawn ? 0.4 : 1) + '"/>' +
      '<path d="M0 560C200 470 380 430 600 450S1000 520 1200 480V700H0Z" fill="' + (dawn ? '#3a2a4a' : '#16122a') + '"/>' +
      '<g transform="translate(0 0)">' + burgArt(620, 470, 1.15, !dawn, false) + '</g>' +
      '<path d="M0 640C300 600 700 620 1200 590V700H0Z" fill="' + (dawn ? '#2a1e3a' : '#0e0a1c') + '"/></svg>';
  }

  /* ================= Anmelden ================= */
  A.addHouse({
    key: 'burg', name: 'Burg Grauwacht', short: 'Burg', doneTitle: 'Du bist frei!',
    icon: 'M4 21V9h3v2h3V9h4v2h3V9h3v12ZM10 21v-5a2 2 0 0 1 4 0v5',
    art: burgArt, artH: 330,
    theme: { sky: ['#0b0a1c', '#2a2448'], wall: ['#8a8a9a', '#5a5a6c'], trim: '#3a3a4a', roofC: '#4a3a5a', ground: '#1c1830', earth: ['#2a2018', '#140e0a'], tree: '#100c1c', roof: 'tower' },
    layout: [[0, 1], [0, -1, 2], [1, 0], [0, 0], [1, 1]], goal: 'roof',
    oldMap: { 4: [0, 1, 2, 4] }, // früher 4 Level: der Rabenturm war Level 4, jetzt ist der Burghof dazwischen
    rooms: [
      {
        key: 'zelle', name: 'Die Zelle', icon: 'M5 3v18M10 3v18M15 3v18M20 3v18M3 9h18', act: actZ, hint: hintZ, turn: true,
        walls: [zelleTuer, zellePritsche, zelleFenster, zelleMauer, gangNord, gangSued, nachbarZelle, waerterTisch, waerterBett, vorratKammer],
        wallNames: ['Zellentür', 'Pritsche', 'Fenster', 'Mauer', 'Nordende', 'Südende', 'Nachbarzelle', 'Tisch', 'Bett', 'Vorratskammer'],
        areas: [{ name: 'Die Zelle', walls: [0, 1, 2, 3] }, { name: 'Kerkergang', walls: [4, 5] }, { name: 'Nachbarzelle', walls: [6] }, { name: 'Wärterkammer', walls: [7, 8] }, { name: 'Vorratskammer', walls: [9] }],
        wallIntro: [null, 'Eine harte Holzpritsche mit einer Strohmatratze. Über ihr sind Striche in die Wand geritzt.', 'Ein winziges Fenster hoch oben. Darunter steht eine alte Truhe.', 'Eine nackte Mauer. Ein Stein sitzt etwas schief.',
          null, 'Das Südende des Gangs: links eine Tür mit fünf bunten Riegeln, rechts die Nachbarzelle. Am Boden liegt eine große Platte.', 'Eine leere Zelle wie deine. Die Matratze liegt schief.', 'Die Kammer des Wärters. Er ist gerade nicht da.', 'Das Bett des Wärters, ein Nachttisch und ein Mantel am Haken.', 'Im Lampenlicht siehst du Fässer, Säcke und Würste an der Decke.'],
        intro: 'Die Zellentür ist zu. Vier kahle Wände – mit den Pfeilen links und rechts drehst du dich um.',
        views: { gitter: { name: 'Türgitter', from: 'gitter', svg: viewGitter, intro: 'Du drückst das Gesicht ans Gitter. Draußen im Gang hängt ein Schlüsselbund an einem Haken.' } }
      },
      {
        key: 'tunnel', name: 'Der Fluchttunnel', icon: 'M3 21V11a9 9 0 0 1 18 0v10M7 21v-9a5 5 0 0 1 10 0v9', act: actT, hint: hintT,
        turn: true, walls: [tunnel0, tunnel1, tunnelBat, tunnelLager, tunnel2, tunnel3], wallNames: ['Einstieg', 'Weggabelung', 'Fledermaushöhle', 'Schmugglerlager', 'Einsturz', 'Wasserlauf'],
        areas: [{ name: 'Einstieg', walls: [0] }, { name: 'Weggabelung', walls: [1] }, { name: 'Fledermaushöhle', walls: [2] }, { name: 'Schmugglerlager', walls: [3] }, { name: 'Einsturz', walls: [4] }, { name: 'Wasserlauf', walls: [5] }],
        wallIntro: [null, null, null, null, null, 'Ein unterirdischer Wasserlauf. Oben auf der Treppe ist ein Gittertor – aber die Stufen stehen unter Wasser.'],
        intro: 'Unter einer losen Bodenplatte im Gang führt eine Leiter hinab. Ein alter Fluchttunnel! Durch einen Schacht fällt etwas Mondlicht.'
      },
      {
        key: 'wache', name: 'Die Wachstube', icon: 'M8 10a4 4 0 1 0 0 .1ZM12 10h9M18 10v4M21 10v3', act: actW, hint: hintW, turn: true,
        walls: [wTor, wKamin, wWappen, wSchrank, kuecheHerd, kuechePumpe, schlafBetten, schlafSpind, waffenKammer, windenKammer],
        wallNames: ['Burgtor', 'Kamin', 'Wappenwand', 'Schlüsselschrank', 'Herd', 'Pumpe', 'Betten', 'Spinde', 'Waffenkammer', 'Windenkammer'],
        areas: [{ name: 'Wachstube', walls: [0, 1, 2, 3] }, { name: 'Burgküche', walls: [4, 5] }, { name: 'Schlafsaal', walls: [6, 7] }, { name: 'Waffenkammer', walls: [8] }, { name: 'Windenkammer', walls: [9] }],
        wallIntro: [null, 'Im Kamin prasselt ein Feuer. Auf dem Sims liegt ein Buch.', 'Vier Wappen mit Tieren und Sternen. Darunter ein Tisch.', 'Ein Glasschrank voller Schlüssel – mit einem Buchstabenschloss.',
          'Die Burgküche. Über der Glut blubbert ein Kessel, auf der Ofenbank schläft eine Katze.', 'Eine Schwengelpumpe über einem Steinbecken. Im Regal steht Geschirr.', 'Etagenbetten. In einem schnarcht ein Wächter.', 'Drei Spinde der Wachen.', 'Speere, Schilde und ein Werkzeugbrett.', 'Eine Kammer direkt über dem Tor. Hier steht eine große Seilwinde.'],
        intro: 'Du kletterst durch eine Falltür in einen runden Turmraum: die Wachstube! Das Burgtor ist verschlossen, und ein dicker Balken liegt quer davor.',
        views: { brett: { name: 'Schlüsselbrett', from: 'schrank', svg: viewBrett, intro: 'Fünf Schlüssel hängen am Brett. Jeder hat einen anderen Griff.' } }
      },
      {
        key: 'burghof', name: 'Der Burghof', icon: 'M3 21h18M5 21V10l4-3 4 3v11M13 21v-7h6v7M8 14h2', act: actH, hint: hintH, turn: true,
        walls: [hTor, hBrunnen, hHaeuser, hTurm, brunnenNah, stallInnen, stallKammer, schmiede, schmiedeWand, kapelleAltar, kapelleFenster],
        wallNames: ['Burgtor', 'Brunnen', 'Stall und Schmiede', 'Kapelle und Rabenturm', 'Brunnen', 'Pferd', 'Sattelkammer', 'Esse', 'Werkzeugwand', 'Altar', 'Buntglasfenster'],
        areas: [{ name: 'Burghof', walls: [0, 1, 2, 3] }, { name: 'Brunnen', walls: [4] }, { name: 'Stall', walls: [5, 6] }, { name: 'Schmiede', walls: [7, 8] }, { name: 'Kapelle', walls: [9, 10] }],
        wallIntro: [null, 'In der Mitte des Hofs steht der Burgbrunnen.', 'Links der Stall, rechts die Schmiede – dort glüht noch die Esse.', 'Links die kleine Kapelle, rechts der Rabenturm. Ganz oben brennt Licht.', 'Ein tiefer Brunnen. An der Seilwalze fehlt die Kurbel.',
          'Im Stall steht Hannibal, das Pferd, vor einem großen Heuhaufen.', 'Sättel, Hufeisen und eine Futterkiste.', 'Die Esse glüht. Daneben steht eine Truhe mit Farbrädern.', 'Zangen, Hämmer und ein riesiger Blasebalg.', 'Kerzen brennen auf dem Altar. Auf dem Lesepult liegt ein Buch.', 'Ein großes Fenster aus buntem Glas. Das Mondlicht malt Farben auf den Boden.'],
        intro: 'Der Burghof liegt still im Mondlicht. Gegenüber ragt der Rabenturm auf – aber seine Tür ist verschlossen. Mit den Pfeilen schaust du dich um.'
      },
      {
        key: 'rabenturm', name: 'Der Rabenturm', icon: 'M7 21V8l5-5 5 5v13ZM10 12h4M10 16h4', act: actR, hint: hintR, turn: true,
        walls: [wendel, rTuer, rPult, rFenster, rRegal, schreibPult, schreibRegal, taubenNest, taubenAusblick, wehrgang],
        wallNames: ['Wendeltreppe', 'Turmtür', 'Schreibpult', 'Fenster', 'Archivregal', 'Lesepult', 'Regal', 'Nester', 'Ausflugsluke', 'Wehrgang'],
        areas: [{ name: 'Wendeltreppe', walls: [0] }, { name: 'Archiv', walls: [1, 2, 3, 4] }, { name: 'Schreibstube', walls: [5, 6] }, { name: 'Taubenschlag', walls: [7, 8] }, { name: 'Wehrgang', walls: [9] }],
        wallIntro: [null, 'Das Archiv ganz oben. Die Tür zum Wehrgang ist von außen verriegelt.', 'Ein altes Schreibpult mit einer Schublade. Daneben brennt eine Kerze.', 'Ein großes Bogenfenster. Auf einer Stange sitzt ein Rabe – mit etwas im Schnabel!', 'Ein hohes Regal voller Schriftrollen. Davor steht ein Kästchen mit Farbrädern.',
          'Die Schreibstube. Auf dem Lesepult liegt eine dicke Chronik – mit einer Kette gesichert.', 'Ein Regal voller Bücher. Eine Leiter führt nach oben.', 'Der Taubenschlag. Überall gurrt es.', 'Eine offene Luke. Draußen ist die Nacht klar.', 'Der Wehrgang. Im Osten wird es hell.'],
        intro: 'Die Wendeltreppe im Rabenturm. Oben liegt das Archiv, links geht es in die Schreibstube. Irgendwo hier oben ist die Elster.'
      }
    ],
    items: items,
    combos: {
      'faden+haken': function () { A.take('faden'); A.take('haken'); A.give('angel'); A.say('Du knotest den Faden an den Haken – fertig ist die Angel!'); },
      'feuerstein+oellampe': function () { A.take('feuerstein'); A.swap('oellampe', 'oellampe2'); A.sfx.ok(); A.renderRoom(null); A.say('Klack, klack – ein Funke springt über, und die Öllampe brennt!'); },
      'laterne+streich': function () { A.take('streich'); A.swap('laterne', 'laterne2'); F().lamp = true; A.save(); A.sfx.ok(); A.renderRoom(null); A.say('Ratsch – die Laterne brennt! Jetzt kannst du in den Tunnel.'); }
    },
    notes: {
      riegel: { t: 'Tagebuch, Tag 3', x: '„Erst das Blut, dann die Nacht, zuletzt der Schnee.“' },
      platte: { t: 'Tagebuch, Tag 9', x: 'Am Ende des Gangs liegt eine Platte, unter der es hohl klingt. Ein Eisen würde helfen.' },
      lager: { t: 'Logbuch der Schmuggler', x: 'Die Zahl fürs Wassertor: erst die Fässer, dann die Kisten, dann die Säcke. Zählt nach – alles!' },
      ring: { t: 'Tür zur Waffenkammer', x: 'Das Schlüsselloch sitzt in einem Messingring.' },
      oelen: { t: 'Zettel unter dem Kissen', x: '„Die Torwinde quietscht wie eine Sau. Erst ölen – sonst wacht die ganze Burg auf!“' },
      schmied: { t: 'Zettel in der Schmiede', x: '„Ersatzschlüssel zum Rabenturm in der Farbtruhe. Den Code kennt der Kaplan.“' },
      fenster: { t: 'Gebetbuch', x: 'Die Truhe öffnet, wer die Farben des Kapellenfensters kennt – gelesen, wie das Licht wandert: von der Sonne bis zum Mond.' },
      glas: { t: 'Kapellenfenster', x: 'Von links nach rechts: Blau, Gelb, Grün, Rot. Oben links ein Mond, oben rechts eine Sonne.' },
      chronik: { t: 'Chronik der Burg', x: 'Die vier Häuser in der Reihenfolge ihrer Ankunft: Wald, Feuer, Ähre, Meer.' },
      kapsel: { t: 'Kapsel der Brieftaube', x: '„Sternkarte gefunden. Weiter zum Polarstern. Erste Gondel, 7:45 Uhr. – E.“' },
      ticket: { t: 'Ticket vom Wehrgang', x: 'Seilbahn Polarstern – Bergstation, Forschungslabor' },
      striche: { t: 'Striche über der Pritsche', x: 'Sonne: 7 Striche · Mond: 4 Striche · Stern: 9 Striche' },
      zettelZ: { t: 'Zettel hinter dem Stein', x: '„Die Truhe will erst den Mond, dann die Sonne, dann die Sterne. – B.“' },
      rauschen: { t: 'Inschrift im Tunnel', x: '„Wo Wasser rauscht, da geht es weiter.“' },
      parole: { t: 'Wachbuch', x: '„Parole für den Schlüsselschrank: die Wappentiere, nach ihren Sternen geordnet – vom kleinsten zum größten. Nimm jeweils den ersten Buchstaben.“' },
      wappen: { t: 'Wappenwand', x: 'Rabe: 3 Sterne · Taube: 1 Stern · Marder: 4 Sterne · Uhu: 2 Sterne' },
      krone: { t: 'Schloss am Burgtor', x: 'Das Schlossblech hat die Form einer Krone.' },
      federR: { t: 'Feder an der Turmtür', x: 'Eine Elsterfeder – schwarz, weiß und schillernd blau.' },
      archiv: { t: 'Archivbuch', x: '„Das Kästchen öffnet nur, wer die Siegel kennt. Ich trage sie immer bei mir – im Pult, wo sonst?“' },
      siegel: { t: 'Unter der Schublade', x: '„Die Reihenfolge der Siegel? Steht in der Chronik. Den kleinen Schlüssel haben mir die Tauben geklaut!“' }
    },
    doors: {
      doorZ: 'Du stemmst die Brechstange unter die Platte – sie hebt sich! Darunter führt eine Leiter in die Tiefe.',
      doorT: 'Das Gittertor quietscht auf. Eine Treppe führt nach oben in einen Turm!',
      doorG: 'Das Burgtor öffnet sich knarrend. Vor dir liegt der nächtliche Burghof.',
      doorH: 'Der Ersatzschlüssel passt! Die Tür zum Rabenturm schwingt auf. Ganz oben flackert ein Licht.',
      doorR: 'Du schaust über die Mauer: Das Seil reicht bis hinunter in den Wald. Die Elster ist fort – aber du weißt jetzt, wohin.'
    },
    chars: { balduin: { name: 'Balduin, der Burggeist', art: charBalduin } },
    stories: {
      intro: [
        { bg: { art: storyBg('nacht') }, t: 'Burg Grauwacht, kurz vor Mitternacht. Du bist der Feder auf dem Zettel gefolgt – und mitten in eine Nachtführung geraten.' },
        { bg: { art: storyBg('nacht') }, t: 'Im Kerker huscht eine Gestalt im Federmantel an dir vorbei. Die Elster! Du rennst hinterher, in eine Zelle hinein …' },
        { bg: { r: 0 }, who: 'elster', t: '„Hihi! Ein Spürnäschen von Klee? Viel Spaß im Kerker. Der Kompass und ich sind dann mal weg!“ – RUMMS. Die Zellentür fällt zu.' },
        { bg: { r: 0 }, who: 'balduin', t: '„Huhu! Keine Angst! Ich bin Balduin, der Burggeist. Seit sechshundert Jahren spuke ich hier.“' },
        { bg: { r: 0 }, who: 'balduin', t: '„Die Dame mit den Federn? Die will hinauf in den Rabenturm, ins alte Archiv. Aber Geisterregel Nummer eins: Ich gebe nur Tipps. Rauskommen musst du selbst!“' }
      ],
      levels: [
        [{ bg: { r: 0, wall: 5, f: { zoffen: true, nachbar: true, vorrat: true } }, t: 'Unter der Platte führt eine rostige Leiter in die Tiefe. Kühle Luft weht herauf.' },
          { bg: { r: 0, wall: 5, f: { zoffen: true, nachbar: true, vorrat: true } }, who: 'balduin', t: '„Der alte Fluchttunnel! Den hat der Gefangene aus dem Tagebuch gegraben. Die Elster nimmt bestimmt die Treppe – du nimmst die Abkürzung!“' }],
        [{ bg: { r: 1, wall: 5, f: { lamp: true, drained: true } }, t: 'Das Gittertor quietscht. Die Treppe dahinter führt hinauf in einen runden Turm.' },
          { bg: { r: 1, wall: 5, f: { lamp: true, drained: true } }, who: 'balduin', t: '„Die Schmuggler von damals waren schlau – aber du warst schlauer! Oben ist die Wachstube. Durch das Burgtor kommst du in den Hof.“' }],
        [{ bg: { art: storyBg('nacht') }, t: 'Der Torbalken ist oben, das Burgtor schwingt auf. Vor dir liegt der stille Burghof. Gegenüber ragt der Rabenturm auf.' },
          { bg: { art: storyBg('nacht') }, who: 'balduin', t: '„Die Turmtür ist bestimmt verriegelt. Aber der Schmied hatte immer einen Ersatzschlüssel – und der Kaplan kannte all seine Geheimnisse.“' }],
        [{ bg: { r: 3, wall: 3, f: { kapelle: true } }, t: 'Die Turmtür knarrt. Dahinter windet sich eine Treppe in die Höhe. Ganz oben flackert eine Kerze.' },
          { bg: { r: 3, wall: 3, f: { kapelle: true } }, who: 'balduin', t: '„Da oben ist sie! Die Wendeltreppe hat 213 Stufen. Ich schwebe voraus!“' }],
        [{ bg: { art: storyBg('frei') }, t: 'Draußen auf dem Wehrgang wird es schon hell. Von der Elster keine Spur – nur ein Seil, das über die Mauer hinabhängt.' },
          { bg: { art: storyBg('frei') }, t: 'Auf den Steinen liegt etwas Kleines: ein Ticket. „Seilbahn Polarstern – Bergstation, Forschungslabor“.' },
          { bg: { art: storyBg('frei') }, who: 'balduin', t: '„Das Archiv hat sie durchwühlt und nichts gefunden. Was sie wohl als Nächstes sucht?“' },
          { bg: { art: storyBg('frei') }, who: 'klee', t: '„Polarstern? Da arbeitet Pixel! Ich hole dich mit dem Wagen ab. Wenn die Elster dort einbricht, braucht Pixel Hilfe!“' }]
      ]
    }
  });
});
