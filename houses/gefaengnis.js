/* Haus 3: Burg Grauwacht – das alte Burggefängnis
   Level 1: Die Zelle (vier Wände zum Umdrehen)
   Level 2: Der Fluchttunnel (Abschnitte, durch die man vorwärts geht)
   Level 3: Die Wachstube (runder Turmraum, vier Wände)
   Level 4: Der Rabenturm (Archiv ganz oben – hier versteckt sich die Elster) */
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
    return '<svg class="scene enter" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid meet" aria-label="' + label + '"><defs>' + defsCommon(p) + (defs || '') + '</defs>' + body +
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
      '<g data-if="doorZ"><rect x="430" y="150" width="340" height="490" fill="#0e0c12"/><rect x="430" y="150" width="340" height="490" fill="url(#' + p + 'tglow)"/>' + torch(700, 330, p) + '<path d="M430 640 520 520h160l90 120" fill="#2a2228"/></g>' +
      hs('tuer', 'Schwere Zellentür',
        '<g' + (f.doorZ ? ' class="door-open"' : '') + '><rect x="430" y="150" width="340" height="490" rx="6" fill="url(#' + p + 'wood)" stroke="#1a0e06" stroke-width="5"/>' +
        '<g stroke="#2a1a0e" stroke-width="4" opacity=".7"><path d="M498 150v490M566 150v490M634 150v490M702 150v490"/></g>' +
        '<g fill="url(#' + p + 'iron)"><rect x="430" y="380" width="340" height="22"/><rect x="430" y="560" width="340" height="22"/></g>' +
        '<g fill="#22272e">' + [450, 520, 600, 680, 750].map(function (x) { return '<circle cx="' + x + '" cy="391" r="5"/><circle cx="' + x + '" cy="571" r="5"/>'; }).join('') + '</g></g>', ' data-if="!doorZ"') +
      hs('gitter', 'Gitterfenster in der Tür – hinausschauen',
        '<rect x="510" y="196" width="180" height="128" rx="10" fill="#1a1210"/><rect x="510" y="196" width="180" height="128" rx="10" fill="url(#' + p + 'tglow)"/>' +
        '<g data-if="!keyZ"><path d="M620 240v20" stroke="#5a3a1a" stroke-width="3"/><circle cx="620" cy="268" r="9" fill="none" stroke="url(#' + p + 'brass)" stroke-width="4"/><path d="M620 277v16M616 287h8" stroke="url(#' + p + 'brass)" stroke-width="4"/></g>' +
        '<g fill="url(#' + p + 'iron)">' + [540, 575, 610, 645].map(function (x) { return '<rect x="' + x + '" y="196" width="12" height="128" rx="5"/>'; }).join('') + '<rect x="510" y="252" width="180" height="10" rx="4"/></g>' +
        '<rect x="510" y="196" width="180" height="128" rx="10" fill="none" stroke="#2a2a30" stroke-width="10"/>', ' data-if="!doorZ"') +
      hs('schloss', 'Türschloss mit großem Schlüsselloch',
        '<rect x="700" y="430" width="50" height="86" rx="10" fill="url(#' + p + 'iron)" stroke="#1b2028" stroke-width="3"/><circle cx="725" cy="462" r="9" fill="#0e0c12"/><path d="M721 466h8l3 26h-14Z" fill="#0e0c12"/>', ' data-if="!doorZ"') +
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

  function actZ(id) {
    var f = F(), sel = A.sel;
    switch (id) {
      case 'wandZ': if (sel) return A.useFail(); A.say('Kalter, feuchter Stein. Mit den Pfeilen links und rechts drehst du dich in der Zelle um.'); return;
      case 'kette': if (sel) return A.useFail(); A.say('Rostige Ketten. Zum Glück hängt hier niemand mehr dran.'); return;
      case 'eimer': if (sel) return A.useFail(); A.say('Ein leerer Eimer. Besser nicht genauer hineinschauen.'); return;
      case 'tuer': if (sel === 'zschluessel') return actZ('schloss'); if (sel) return A.useFail(); A.say('Die Tür ist aus dicken Eichenbohlen. Oben ist ein Gitterfenster, rechts ein Schloss.'); return;
      case 'schloss':
        if (sel === 'zschluessel') { A.take('zschluessel'); A.sfx.open(); A.openDoor('doorZ'); return; }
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
  function hintZ(f, seen) {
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
      hs('balken', 'Querbalken mit eingeschnitzten Zeichen', '<rect x="220" y="96" width="846" height="58" rx="6" fill="url(#' + p + 'wood)" stroke="#2a1a0e" stroke-width="4"/><text x="643" y="138" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-weight="800" font-size="40" fill="#2a1a0e" letter-spacing="18">II · V · III</text>') +
      (dug >= 3 ? '<g pointer-events="none"><ellipse cx="640" cy="420" rx="90" ry="110" fill="#050304"/></g>' : '') +
      hs('geroell', 'Eingestürzter Geröllhaufen', '<g>' + rubble + '</g>', dug >= 3 ? ' data-if="never"' : '') +
      (dug >= 3 ? goSign('weiter-3', 'Weiter zum Wasserlauf', 640, 520) : '') +
      hs('griff', 'Eisengriff im Geröll', '<g transform="translate(560 650) rotate(-18)"><rect x="-50" y="-12" width="100" height="24" rx="10" fill="url(#' + p + 'iron)" stroke="#22272e" stroke-width="3"/><rect x="-14" y="-40" width="28" height="40" rx="6" fill="url(#' + p + 'iron)" stroke="#22272e" stroke-width="3"/></g>', ' data-if="' + (dug >= 3 ? '!griff' : 'never') + '"') +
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
      backSign('zurueck-2', 'Zurück zum Einsturz') + dark(p));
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
      case 'gang':
        if (sel) return A.useFail();
        var peek = P().peek || (P().peek = []);
        if (peek.indexOf(n) < 0) {
          peek.push(n); A.save();
          A.say(['Du hältst die Laterne in den linken Gang und lauschst: Es pfeift ein kalter Wind. Tippe nochmal, um hineinzugehen.', 'Du lauschst am mittleren Gang: Ganz deutlich hörst du Wasser rauschen! Tippe nochmal, um hineinzugehen.', 'Im rechten Gang hängen dicke Spinnweben. Es ist totenstill. Tippe nochmal, um hineinzugehen.'][n]);
          if (n === 1) A.sfx.water(); else A.tone(n ? 200 : 900, 0.6, 'sine', 0.02, 0, n ? 180 : 600);
          return;
        }
        if (n === 1) { A.goWall(2, 1, 'Du folgst dem Rauschen – doch nach ein paar Schritten versperrt Geröll den Weg.'); return; }
        A.sfx.err(); A.say(n === 0 ? 'Du gehst in den linken Gang … Sackgasse! Nur ein Luftschacht, viel zu eng. Du kehrst um.' : 'Du kämpfst dich durch die Spinnweben … Sackgasse! Zurück zur Gabelung.'); return;
      case 'inschrift': if (sel) return A.useFail(); A.addNote('rauschen'); A.say('„Wo Wasser rauscht, da geht es weiter.“ Vielleicht hilft es, an den Gängen zu lauschen.'); return;
      case 'balken': if (sel) return A.useFail(); A.addNote('roemisch'); A.say('In den Balken sind römische Zahlen geschnitzt: II · V · III.'); return;
      case 'geroell':
        if (sel === 'schaufel') {
          var d = (P().dig || 0) + 1; P().dig = d; A.save(); A.tone(160, 0.2, 'sawtooth', 0.04, 0, 90);
          A.renderRoom(null);
          A.say(d < 3 ? 'Du schaufelst Steine zur Seite. ' + (d === 1 ? 'Es ist noch viel übrig.' : 'Gleich geschafft!') : 'Der Weg ist frei! Zwischen den Steinen liegt ein Eisengriff.');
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
          key: 'torT', count: 3, n: 10, title: 'Zahlenschloss am Gittertor', intro: 'Ein Schloss mit drei Rädern. Daneben steht in alter Schrift: „Der Balken kennt die Zahl.“',
          render: digit, label: digit, solution: [2, 5, 3], okMsg: 'Klack! Das Gittertor schwingt auf.',
          idea: function () { return A.S.notes.indexOf('roemisch') >= 0 ? 'Die Zeichen am Balken sind römische Zahlen: II = 2, V = 5, III = 3.' : 'Sieh dir den Querbalken beim Einsturz genau an.'; },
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
      if (A.S.wall < 2) return seen('rauschen') ? ['gang2', 'Die Inschrift sagt: Folge dem Wasser.', 'Tippe den mittleren Gang (Sonne) an, lausche – und tippe ihn nochmal an, um hineinzugehen.'] : ['gang', 'Über den drei Gängen steht eine Inschrift.', 'Lies die Inschrift. Dann lausche an den Gängen: Im mittleren rauscht Wasser.'];
      return ['dig', 'Der Weg ist verschüttet.', 'Wähle die Schaufel und tippe mehrmals auf den Geröllhaufen.'];
    }
    if (!f.griffOn) return A.has('griff') ? ['griffOn', 'Der Griff passt auf ein Rad.', 'Geh weiter zum Wasserlauf, wähle den Griff und tippe auf das Schleusenrad.'] : ['griff', 'Im Geröll liegt etwas aus Eisen.', 'Tippe auf den Eisengriff beim Einsturz.'];
    if (!f.drained) return ['drain', 'Das Wasser muss weg.', 'Tippe auf das Schleusenrad und dreh es links herum (wie der grüne Pfeil), bis das Wasser abgelaufen ist.'];
    return seen('roemisch') ? ['tor2', 'Die Zahlen am Balken sind römisch geschrieben.', 'II = 2, V = 5, III = 3: Stelle das Gittertor auf 2 – 5 – 3.'] : ['tor', 'Das Schloss sagt: „Der Balken kennt die Zahl.“', 'Am Querbalken beim Einsturz steht II · V · III. Stelle das Gittertor auf 2 – 5 – 3.'];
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
      hs('torschloss', 'Schloss am Tor in Form einer Krone',
        '<g transform="translate(720 420)"><rect x="-44" y="-50" width="88" height="100" rx="12" fill="url(#' + p + 'brass)" stroke="#6b3d08" stroke-width="3"/>' +
        '<path d="M-26-24l12 14 14-22 14 22 12-14v30h-52Z" fill="#3a2408"/><path d="M-6 16h12l4 24h-20Z" fill="#14100e"/></g>', ' data-if="!doorG"') +
      // Falltür, durch die man kam
      hs('luke', 'Falltür im Boden', '<path d="M140 700l40-30h200l40 30Z" fill="#3a2a1a" stroke="#1a0e06" stroke-width="4"/><path d="M200 685h160" stroke="url(#' + p + 'iron)" stroke-width="6"/>') +
      torch(240, 330, p) + torch(960, 330, p) +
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
      '<g pointer-events="none" stroke-linecap="round"><path d="M160 660 200 140M1040 660 1000 140" stroke="#6a4426" stroke-width="12"/><path d="M200 140l-30 50 40-10ZM200 140l30 30-24 10M1000 140l30 50-40-10ZM1000 140l-30 30 24 10" fill="url(#' + p + 'iron)" stroke="#22272e" stroke-width="3"/></g>' +
      // Holzstapel
      '<g pointer-events="none">' + [0, 1, 2, 3, 4].map(function (k) { return '<g transform="translate(' + (960 + (k % 3) * 46) + ' ' + (640 - Math.floor(k / 3) * 40) + ')"><rect x="-20" y="-20" width="44" height="40" rx="20" fill="#7a5230" stroke="#3a2414" stroke-width="3"/><circle cx="2" cy="0" r="12" fill="#c9a06a" stroke="#7a5230" stroke-width="3"/></g>'; }).join('') + '</g>');
  }
  function wWappen() {
    var p = 'w2-', f = F();
    var slit = function (x) { return '<g pointer-events="none"><rect x="' + (x - 18) + '" y="180" width="36" height="180" rx="18" fill="#1a2a4a"/><circle cx="' + x + '" cy="230" r="3" fill="#fff" class="twinkle"/><path d="M' + (x - 26) + ' 172h52v196h-52Z" fill="none" stroke="#3a2e28" stroke-width="10"/></g>'; };
    return scene(p, 'Wachstube – Wappenwand', '',
      round(p, 127) + slit(200) + slit(1000) +
      hs('wappen', 'Vier Wappen an der Wand', [0, 1, 2, 3].map(function (k) { return banner(k, 270 + k * 170); }).join('')) +
      // Tisch mit Krug, Karten
      '<g filter="url(#' + p + 'sh)" pointer-events="none"><rect x="300" y="520" width="600" height="30" rx="6" fill="url(#' + p + 'wood)" stroke="#2a1a0e" stroke-width="4"/><path d="M340 550v110M860 550v110" stroke="#4a2e16" stroke-width="22"/></g>' +
      hs('krug', 'Wasserkrug auf dem Tisch', '<g data-if="!krug"><path d="M430 520c-30 0-34-70 0-80h60c34 10 30 80 0 80Z" fill="#8a9aa8" stroke="#2a3440" stroke-width="4"/><path d="M440 440v-16h40v16" fill="#8a9aa8" stroke="#2a3440" stroke-width="4"/><path d="M490 456c30 0 30 44 0 44" stroke="#2a3440" stroke-width="6" fill="none"/><ellipse cx="460" cy="430" rx="18" ry="5" fill="#5a9acb"/></g>') +
      hs('karten', 'Spielkarten auf dem Tisch', '<g transform="rotate(-8 700 505)"><rect x="660" y="490" width="44" height="30" rx="3" fill="#f4ecd8" stroke="#2a1a0e" stroke-width="2"/><rect x="700" y="494" width="44" height="30" rx="3" fill="#f4ecd8" stroke="#2a1a0e" stroke-width="2"/><path d="M682 498l4 8-4 8-4-8Z" fill="#c8402f"/><circle cx="722" cy="509" r="6" fill="#1a1a1a"/></g><path d="M780 514c10-6 30-6 40 0" stroke="#e8c870" stroke-width="8" stroke-linecap="round"/>'));
  }
  function wSchrank() {
    var p = 'w3-', f = F();
    var keys = '';
    KEYS.forEach(function (k, i) {
      var x = 470 + i * 66;
      keys += '<g' + (i === 1 ? ' data-if="!tkey"' : '') + '><path d="M' + x + ' 250v14" stroke="#2a2a30" stroke-width="4"/>' + keyArt(k, x, 290, 0.9, '#c9a54a') + '</g>';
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
      hs('schild', 'Rundschild an der Wand', '<circle cx="980" cy="330" r="90" fill="#7a2a2a" stroke="url(#' + p + 'iron)" stroke-width="14"/><circle cx="980" cy="330" r="22" fill="url(#' + p + 'iron)"/><path d="M980 250v160M900 330h160" stroke="#e8c870" stroke-width="8" opacity=".6"/>'));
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
      s += A.hsx('key-' + i, 'Schlüssel mit ' + KEY_NAME[k] + '-Griff', '<g' + (i === 1 ? ' data-if="!tkey"' : '') + '>' + keyArt(k, x, 360, 3, '#d9a33a') + '<rect x="' + (x - 80) + '' + '" y="220" width="160" height="380" fill="transparent"/></g>');
    });
    return s + '<text x="600" y="720" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-style="italic" font-size="36" fill="#e8c870" opacity=".8" pointer-events="none">Nimm nur den, der passt.</text>' + A.vClose();
  }
  function actW(id, n) {
    var f = F(), sel = A.sel;
    switch (id) {
      case 'wandW': if (sel) return A.useFail(); A.say('Ein runder Turmraum. Mit den Pfeilen drehst du dich einmal ringsum.'); return;
      case 'tor': if (sel === 'tschl') return actW('torschloss'); if (sel) return A.useFail(); A.say('Das große Burgtor. Dahinter liegt der Burghof – und die Freiheit!'); return;
      case 'torschloss':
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
        f.buch = true; A.addNote('parole'); A.sfx.look(); A.say('Im Wachbuch steht: „Parole für den Schlüsselschrank: die Wappentiere, nach ihren Sternen geordnet – vom kleinsten zum größten. Nimm jeweils den ersten Buchstaben.“'); return;
      case 'wappen': if (sel) return A.useFail(); A.addNote('wappen'); A.say('Vier Wappen: Rabe mit 3 Sternen, Taube mit 1 Stern, Marder mit 4 Sternen, Uhu mit 2 Sternen.'); return;
      case 'krug': if (sel) return A.useFail(); f.krug = true; A.update(); A.give('krug'); A.say('Ein schwerer Krug voller Wasser.'); return;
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
        A.sfx.err(); A.say('Ein Schlüssel mit ' + KEY_NAME[k] + '-Griff. ' + (A.S.notes.indexOf('krone') >= 0 ? 'Das Schloss am Tor hatte aber eine andere Form.' : 'Passt der zum Burgtor? Schau dir erst das Schloss am Tor genau an.')); return;
    }
  }
  function hintW(f, seen) {
    if (!f.schrank) {
      if (!seen('parole')) {
        if (!f.fireOut) return A.has('krug') ? ['fire2', 'Wasser gegen Feuer.', 'Dreh dich zum Kamin, wähle den Krug und tippe auf das Feuer.'] : ['fire', 'Auf dem Kaminsims liegt ein Buch – aber das Feuer ist zu heiß.', 'Nimm den Wasserkrug vom Tisch bei den Wappen und lösch damit das Feuer.'];
        return ['buch', 'Das Feuer ist aus.', 'Tippe das Wachbuch auf dem Kaminsims an.'];
      }
      return seen('wappen') ? ['turm', 'Sortiere die Tiere nach ihren Sternen.', 'Taube 1, Uhu 2, Rabe 3, Marder 4 → T U R M. Stelle den Glasschrank auf TURM.'] : ['wappen', 'Die Parole hängt mit den vier Wappen zusammen.', 'Sieh dir die Wappen an: Taube 1, Uhu 2, Rabe 3, Marder 4 Sterne. Die Parole ist TURM.'];
    }
    if (!f.tkey) return ['key', 'Welcher Schlüssel passt? Sieh dir das Schloss am Tor genau an.', 'Das Torschloss hat die Form einer Krone. Nimm im Schrank den Schlüssel mit dem Kronen-Griff.'];
    return ['tor', 'Du hast den Torschlüssel.', 'Wähle den Kronenschlüssel und tippe auf das Schloss am Burgtor.'];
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
      '<g data-if="doorR"><path d="M424 640V254q0-106 176-118q176 12 176 118v386Z" fill="#1a2a4a"/><circle cx="690" cy="260" r="26" fill="#fbf1d0"/><path d="M424 600h352v40H424Z" fill="#4a4450"/><path d="M424 600l60-40h232l60 40" fill="#5a5460"/></g>' +
      hs('ttuer', 'Schwere Eichentür',
        '<g' + (f.doorR ? ' class="door-open"' : '') + '><path d="M424 640V254q0-106 176-118q176 12 176 118v386Z" fill="url(#' + p + 'wood)" stroke="#1a0e06" stroke-width="5"/><path d="M424 640V254q0-106 176-118q176 12 176 118v386Z" fill="url(#tex-woodv)"/>' +
        '<g stroke="#2a1a0e" stroke-width="4" opacity=".55"><path d="M482 170v470M541 146v494M600 138v502M659 146v494M718 170v470"/></g>' +
        '<g fill="url(#' + p + 'iron)" stroke="#1b2028" stroke-width="2"><path d="M424 300h300l20 14-20 14H424Z"/><path d="M424 540h300l20 14-20 14H424Z"/></g>' +
        '<g fill="#22272e">' + [450, 520, 600, 680].map(function (x) { return '<circle cx="' + x + '" cy="314" r="6"/><circle cx="' + x + '" cy="554" r="6"/>'; }).join('') + '</g></g>', ' data-if="!doorR"') +
      hs('tschloss', 'Türschloss', '<g transform="translate(720 430)"><rect x="-34" y="-46" width="68" height="92" rx="8" fill="url(#' + p + 'iron)" stroke="#1b2028" stroke-width="3"/><rect x="-34" y="-46" width="68" height="92" rx="8" fill="url(#tex-brush)"/><circle cy="-6" r="9" fill="#0e0a08"/><path d="M-4-2h8l3 24h-14Z" fill="#0e0a08"/><path d="M-22-36l44 0" stroke="#fff" stroke-opacity=".25" stroke-width="3"/></g>', ' data-if="!doorR"') +
      hs('feder', 'Feder im Türspalt', '<g data-if="!feder" transform="translate(790 300) rotate(24)"><path d="M0 0c-8-26-4-60 8-82 12 26 10 60-8 82Z" fill="#141824" stroke="#3a5a8a" stroke-width="2"/><path d="M0 0c4-28 5-56 8-82" stroke="#5ab4c8" stroke-width="2"/><path d="M-3-50c6 3 9 7 12 12" stroke="#f4f4f0" stroke-width="5"/></g>') +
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
      '<path d="M40 60h320" stroke="#3a2414" stroke-width="2" opacity=".5"/><text x="200" y="52" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-style="italic" font-size="15" fill="#2a1a0e" opacity=".8">Für das Kästchen, damit ich es nicht vergesse:</text>' +
      SIEGEL.map(function (c, i) { return seal(80 + i * 80, 140, 0.95, c) + '<path d="M' + (112 + i * 80) + ' 140h16" stroke="#2a1a0e" stroke-width="3"' + (i === 3 ? ' opacity="0"' : '') + '/>'; }).join('') +
      '<text x="200" y="222" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-size="16" fill="#2a1a0e" opacity=".75">– der alte Archivar</text></svg>';
    return [{ label: 'Oben: in der Schublade liegt ein Zettel.', svg: top }, { label: 'Unten: vier Wachssiegel, mit Pfeilen verbunden.', svg: under }];
  }
  function actR(id, n) {
    var f = F(), sel = A.sel;
    switch (id) {
      case 'wandR': if (sel) return A.useFail(); A.say('Kalte Bruchsteine. Der Wind pfeift durch die Fugen.'); return;
      case 'ttuer': if (sel === 'rschl') return actR('tschloss'); if (sel) return A.useFail(); A.sfx.err(); A.say('Die Tür ist von außen verriegelt. Dahinter geht es auf den Wehrgang – dort ist die Elster entkommen!'); return;
      case 'tschloss':
        if (sel === 'rschl') { A.take('rschl'); A.openDoor('doorR'); return; }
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
          idea: function () { return f.siegel ? 'Unter der Schublade im Pult sind die Siegel in der richtigen Reihenfolge: Grün, Rot, Gelb, Blau.' : 'Der Archivar hatte die Reihenfolge immer im Pult. Zieh die Schublade heraus und dreh sie um.'; },
          done: function () { f.kiste = true; A.save(); A.renderRoom(null); A.say('Im Kästchen glänzt etwas.'); }
        });
        return;
    }
  }
  function hintR(f, seen) {
    if (!f.taler && !A.has('taler') && !f.rabe) {
      if (!f.kiste) {
        if (!f.siegel) return f.lade ? ['inspect', 'Sieh dir die offene Schublade genau an.', 'Tippe die offene Schublade an und dreh sie mit „Schublade umdrehen“ um.'] : ['lade', 'Im Schreibpult ist eine Schublade.', 'Dreh dich zum Schreibpult und zieh zweimal an der Schublade.'];
        return ['kiste', 'Die Siegel unter der Schublade öffnen etwas im Regal.', 'Stelle das Kästchen am Archivregal auf Grün – Rot – Gelb – Blau.'];
      }
      return ['taler', 'Im offenen Kästchen liegt etwas.', 'Nimm den Silbertaler aus dem Kästchen.'];
    }
    if (!f.rabe) return ['rabe', 'Kolk hält den Schlüssel im Schnabel – und mag Glänzendes.', 'Wähle den Taler und tippe auf Kolk am Fenster.'];
    if (!f.rkey && !A.has('rschl')) return ['rkey', 'Kolk hat etwas fallen lassen.', 'Heb den Schlüssel unter der Stange auf.'];
    return ['door', 'Jetzt hast du den Turmschlüssel.', 'Wähle den Schlüssel und tippe auf das Schloss der Turmtür.'];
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
    tschl: { name: 'Kronenschlüssel', desc: 'Ein goldener Schlüssel mit einer kleinen Krone als Griff.', icon: function () { return '<g transform="rotate(40 32 32)"><path d="M4 40V24l6 6 6-10 6 10 6-6v16Z" fill="url(#it-brass)" stroke="#6b3d08" stroke-width="2" stroke-linejoin="round"/><rect x="28" y="29" width="30" height="6" rx="3" fill="url(#it-brass)" stroke="#6b3d08" stroke-width="1.5"/><path d="M50 35v8h5v-8M42 35v5h5v-5" fill="url(#it-brass)" stroke="#6b3d08" stroke-width="1.5"/></g>'; } }
  };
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
    layout: [[0, 1], [0, -1, 2], [1, 0], [1, 1]], goal: 'roof',
    rooms: [
      {
        key: 'zelle', name: 'Die Zelle', icon: 'M5 3v18M10 3v18M15 3v18M20 3v18M3 9h18', act: actZ, hint: hintZ, turn: true,
        walls: [zelleTuer, zellePritsche, zelleFenster, zelleMauer], wallNames: ['Zellentür', 'Pritsche', 'Fenster', 'Mauer'],
        wallIntro: [null, 'Eine harte Holzpritsche mit einer Strohmatratze. Über ihr sind Striche in die Wand geritzt.', 'Ein winziges Fenster hoch oben. Darunter steht eine alte Truhe.', 'Eine nackte Mauer. Ein Stein sitzt etwas schief.'],
        intro: 'Die Zellentür ist zu. Vier kahle Wände – mit den Pfeilen links und rechts drehst du dich um.',
        views: { gitter: { name: 'Türgitter', from: 'gitter', svg: viewGitter, intro: 'Du drückst das Gesicht ans Gitter. Draußen im Gang hängt ein Schlüsselbund an einem Haken.' } }
      },
      {
        key: 'tunnel', name: 'Der Fluchttunnel', icon: 'M3 21V11a9 9 0 0 1 18 0v10M7 21v-9a5 5 0 0 1 10 0v9', act: actT, hint: hintT,
        walls: [tunnel0, tunnel1, tunnel2, tunnel3], wallNames: ['Einstieg', 'Weggabelung', 'Einsturz', 'Wasserlauf'],
        wallIntro: [null, null, null, 'Ein unterirdischer Wasserlauf. Oben auf der Treppe ist ein Gittertor – aber die Stufen stehen unter Wasser.'],
        intro: 'Unter einer losen Bodenplatte im Gang führt eine Leiter hinab. Ein alter Fluchttunnel! Durch einen Schacht fällt etwas Mondlicht.'
      },
      {
        key: 'wache', name: 'Die Wachstube', icon: 'M8 10a4 4 0 1 0 0 .1ZM12 10h9M18 10v4M21 10v3', act: actW, hint: hintW, turn: true,
        walls: [wTor, wKamin, wWappen, wSchrank], wallNames: ['Burgtor', 'Kamin', 'Wappenwand', 'Schlüsselschrank'],
        wallIntro: [null, 'Im Kamin prasselt ein Feuer. Auf dem Sims liegt ein Buch.', 'Vier Wappen mit Tieren und Sternen. Darunter ein Tisch.', 'Ein Glasschrank voller Schlüssel – mit einem Buchstabenschloss.'],
        intro: 'Du kletterst durch eine Falltür in einen runden Turmraum: die Wachstube! Das Burgtor ist verschlossen.',
        views: { brett: { name: 'Schlüsselbrett', from: 'schrank', svg: viewBrett, intro: 'Fünf Schlüssel hängen am Brett. Jeder hat einen anderen Griff.' } }
      },
      {
        key: 'rabenturm', name: 'Der Rabenturm', icon: 'M7 21V8l5-5 5 5v13ZM10 12h4M10 16h4', act: actR, hint: hintR, turn: true,
        walls: [rTuer, rPult, rFenster, rRegal], wallNames: ['Turmtür', 'Schreibpult', 'Fenster', 'Archivregal'],
        wallIntro: [null, 'Ein altes Schreibpult mit einer Schublade. Daneben brennt eine Kerze.', 'Ein großes Bogenfenster. Auf einer Stange sitzt ein Rabe – mit etwas im Schnabel!', 'Ein hohes Regal voller Schriftrollen. Davor steht ein Kästchen mit Farbrädern.'],
        intro: 'Ganz oben im Rabenturm: das Archiv der Burg. Kaum bist du drin, knallt hinter dir die Tür zu – und ein Riegel rastet ein.'
      }
    ],
    items: items,
    combos: {
      'faden+haken': function () { A.take('faden'); A.take('haken'); A.give('angel'); A.say('Du knotest den Faden an den Haken – fertig ist die Angel!'); },
      'laterne+streich': function () { A.take('streich'); A.swap('laterne', 'laterne2'); F().lamp = true; A.save(); A.sfx.ok(); A.renderRoom(null); A.say('Ratsch – die Laterne brennt! Jetzt kannst du in den Tunnel.'); }
    },
    notes: {
      striche: { t: 'Striche über der Pritsche', x: 'Sonne: 7 Striche · Mond: 4 Striche · Stern: 9 Striche' },
      zettelZ: { t: 'Zettel hinter dem Stein', x: '„Die Truhe will erst den Mond, dann die Sonne, dann die Sterne. – B.“' },
      rauschen: { t: 'Inschrift im Tunnel', x: '„Wo Wasser rauscht, da geht es weiter.“' },
      roemisch: { t: 'Querbalken im Tunnel', x: 'Eingeschnitzt: II · V · III' },
      parole: { t: 'Wachbuch', x: '„Parole für den Schlüsselschrank: die Wappentiere, nach ihren Sternen geordnet – vom kleinsten zum größten. Nimm jeweils den ersten Buchstaben.“' },
      wappen: { t: 'Wappenwand', x: 'Rabe: 3 Sterne · Taube: 1 Stern · Marder: 4 Sterne · Uhu: 2 Sterne' },
      krone: { t: 'Schloss am Burgtor', x: 'Das Schlossblech hat die Form einer Krone.' },
      federR: { t: 'Feder an der Turmtür', x: 'Eine Elsterfeder – schwarz, weiß und schillernd blau.' },
      archiv: { t: 'Archivbuch', x: '„Das Kästchen öffnet nur, wer die Siegel kennt. Ich trage sie immer bei mir – im Pult, wo sonst?“' },
      siegel: { t: 'Unter der Schublade', x: 'Vier Wachssiegel, mit Pfeilen verbunden: Grün → Rot → Gelb → Blau' }
    },
    doors: {
      doorZ: 'Der Schlüssel dreht sich knirschend. Die Zellentür schwingt auf!',
      doorT: 'Das Gittertor quietscht auf. Eine Treppe führt nach oben in einen Turm!',
      doorG: 'Das Burgtor öffnet sich knarrend. Gegenüber im Burghof ragt der Rabenturm auf – ganz oben flackert ein Licht!',
      doorR: 'Knarrend schwingt die Turmtür auf. Der Wind pfeift über den Wehrgang!'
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
        [{ bg: { r: 0 }, who: 'balduin', t: '„Geangelt! Sehr schlau. Im Gang ist unter einer Bodenplatte ein alter Fluchttunnel. Die Elster nimmt bestimmt die Treppe – du nimmst die Abkürzung!“' }],
        [{ bg: { r: 1, wall: 3, f: { lamp: true, drained: true } }, t: 'Das Gittertor quietscht. Die Treppe dahinter führt hinauf in einen runden Turm.' },
          { bg: { r: 1, wall: 3, f: { lamp: true, drained: true } }, who: 'balduin', t: '„Die Wachstube! Durch das Burgtor kommst du in den Hof – und von dort zum Rabenturm.“' }],
        [{ bg: { art: storyBg('nacht') }, t: 'Das Burgtor schwingt auf. Gegenüber im Hof ragt der Rabenturm auf. Ganz oben flackert eine Kerze.' },
          { bg: { art: storyBg('nacht') }, who: 'balduin', t: '„Da oben ist sie! Die Wendeltreppe hat 213 Stufen. Ich schwebe voraus!“' }],
        [{ bg: { art: storyBg('frei') }, t: 'Draußen auf dem Wehrgang wird es schon hell. Von der Elster keine Spur – nur ein Seil, das über die Mauer hinabhängt.' },
          { bg: { art: storyBg('frei') }, t: 'Auf den Steinen liegt etwas Kleines: ein Ticket. „Seilbahn Polarstern – Bergstation, Forschungslabor“.' },
          { bg: { art: storyBg('frei') }, who: 'balduin', t: '„Das Archiv hat sie durchwühlt und nichts gefunden. Was sie wohl als Nächstes sucht?“' },
          { bg: { art: storyBg('frei') }, who: 'klee', t: '„Polarstern? Da arbeitet Pixel! Ich hole dich mit dem Wagen ab. Wenn die Elster dort einbricht, braucht Pixel Hilfe!“' }]
      ]
    }
  });
});
