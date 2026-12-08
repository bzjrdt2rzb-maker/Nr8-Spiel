/* Haus 5: Die alte Schule – nachts eingeschlossen
   Level 1: Das Klassenzimmer (vier Wände: Tafel, Fenster, Pulte, Lehrerpult)
   Level 2: Die Turnhalle (drei Wände: Basketballkorb, Anzeigetafel, Geräteraum)
   Level 3: Der Lüftungsschacht (Abschnitte: Gitter, Kreuzung, Ventilator, Uhrturm) */
(window.ESCAPE_HOUSES = window.ESCAPE_HOUSES || []).push(function (A) {
  'use strict';
  var hs = A.hs, hsx = A.hsx;
  function F() { return A.S.f; }
  function P() { return A.S.p; }
  var FONT = 'font-family="Nunito, sans-serif" font-weight="900"';
  var CHALK = 'font-family="\'Comic Sans MS\', \'Chalkboard SE\', Nunito, sans-serif" font-weight="700"';

  /* ---------- Grafik-Bausteine ---------- */
  function defsSchool(p) {
    return '<linearGradient id="' + p + 'wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9dcbc"/><stop offset="1" stop-color="#c9b68c"/></linearGradient>' +
      '<linearGradient id="' + p + 'wain" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6d8f6a"/><stop offset="1" stop-color="#4a6a4a"/></linearGradient>' +
      '<linearGradient id="' + p + 'wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b07a44"/><stop offset="1" stop-color="#7a4e26"/></linearGradient>' +
      '<linearGradient id="' + p + 'woodL" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d8a868"/><stop offset="1" stop-color="#a0703c"/></linearGradient>' +
      '<linearGradient id="' + p + 'board" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2f5a44"/><stop offset="1" stop-color="#1e3e2e"/></linearGradient>' +
      '<linearGradient id="' + p + 'metal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e4e8ec"/><stop offset=".5" stop-color="#9aa4b0"/><stop offset="1" stop-color="#5a6470"/></linearGradient>' +
      '<linearGradient id="' + p + 'night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c1638"/><stop offset="1" stop-color="#2a3a6a"/></linearGradient>' +
      '<radialGradient id="' + p + 'moon" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fffbe8" stop-opacity=".9"/><stop offset="1" stop-color="#fffbe8" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="' + p + 'lampG" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".55"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></radialGradient>' +
      A.vig(p) + A.filters(p);
  }
  function scene(p, label, defs, body, night) {
    return '<svg class="scene enter" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid meet" aria-label="' + label + '"><defs>' + defsSchool(p) + (defs || '') + '</defs>' + body +
      (night === false ? '' : '<rect width="1200" height="800" fill="#1a2a6a" opacity=".22" pointer-events="none" style="mix-blend-mode:multiply"/>') +
      '<rect width="1200" height="800" fill="url(#' + p + 'vig)" pointer-events="none"/></svg>';
  }
  function planks(p, y0, col) {
    var s = '<path d="M0 ' + y0 + 'H1200V800H0Z" fill="url(#' + p + 'wood)"/>', r = A.rng(y0);
    for (var y = y0 + 22, k = 0; y < 800; y += 26 + k * 4, k++) {
      s += '<path d="M0 ' + y + 'H1200" stroke="#4a2c12" stroke-opacity=".45" stroke-width="2"/>';
      for (var x = r() * 200; x < 1200; x += 220 + r() * 140) s += '<path d="M' + x.toFixed(0) + ' ' + (y - 24 - k * 4) + 'v' + (24 + k * 4) + '" stroke="#4a2c12" stroke-opacity=".35" stroke-width="2"/>';
    }
    return s + '<path d="M0 ' + y0 + 'H1200" stroke="' + (col || '#3a2412') + '" stroke-width="6"/>';
  }
  function classRoom(p, id) {
    var s = '<g class="hs bg" data-hs="' + id + '"><rect width="1200" height="640" fill="url(#' + p + 'wall)"/>' +
      '<rect y="430" width="1200" height="190" fill="url(#' + p + 'wain)"/><rect y="424" width="1200" height="12" fill="#8a6a42"/><path d="M0 436h1200" stroke="#fff" stroke-opacity=".25" stroke-width="2"/>';
    for (var x = 60; x < 1200; x += 150) s += '<rect x="' + x + '" y="460" width="110" height="130" rx="4" fill="none" stroke="#3a5a3a" stroke-width="3" opacity=".6"/>';
    s += '</g><g pointer-events="none"><rect y="0" width="1200" height="40" fill="#d8c8a0"/><path d="M0 40h1200" stroke="#a89060" stroke-width="4"/>' +
      '<rect y="612" width="1200" height="14" fill="#6a4a2a"/>' + planks(p, 626) + '</g>';
    return s;
  }
  function lupo(x, y, s, awake) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
      '<ellipse cx="0" cy="18" rx="34" ry="8" fill="#000" opacity=".25"/>' +
      '<path d="M-34 14c-6-30 12-50 34-50s40 20 34 50Z" fill="#e8b878" stroke="#8a5a26" stroke-width="3"/>' +
      '<path d="M-20 14c0-16 8-24 20-24s20 8 20 24Z" fill="#fbecd2"/>' +
      '<circle cx="-22" cy="-30" r="10" fill="#e8b878" stroke="#8a5a26" stroke-width="3"/><circle cx="22" cy="-30" r="10" fill="#e8b878" stroke="#8a5a26" stroke-width="3"/><circle cx="-22" cy="-30" r="5" fill="#f4a0a0"/><circle cx="22" cy="-30" r="5" fill="#f4a0a0"/>' +
      (awake ? '<circle cx="-11" cy="-14" r="5" fill="#1a1010"/><circle cx="11" cy="-14" r="5" fill="#1a1010"/><circle cx="-9" cy="-16" r="1.8" fill="#fff"/><circle cx="13" cy="-16" r="1.8" fill="#fff"/>' : '<path d="M-16-14h10M6-14h10" stroke="#1a1010" stroke-width="3" stroke-linecap="round"/>') +
      '<circle cx="0" cy="-6" r="4" fill="#d86a6a"/><path d="M-4-2q4 4 8 0" stroke="#5a3010" stroke-width="2" fill="none"/>' +
      '<path d="M-6-4l-18-4M-6-2l-18 2M6-4l18-4M6-2l18 2" stroke="#8a5a26" stroke-width="1.5"/></g>';
  }
  function backSign(id, label) {
    return hs(id, label, '<g transform="translate(600 744)"><rect x="-120" y="-30" width="240" height="56" rx="28" fill="#141a26" opacity=".8" stroke="#ffe3a1" stroke-width="3"/><path d="M-90 -14 -104 0l14 14M-104 0h40" stroke="#ffe3a1" stroke-width="5" fill="none" stroke-linecap="round"/><text x="14" y="9" text-anchor="middle" ' + FONT + ' font-size="24" fill="#ffe3a1">zurück</text></g>');
  }
  function goSign(id, label, x, y) {
    return hs(id, label, '<g transform="translate(' + x + ' ' + y + ')"><circle r="40" fill="#141a26" opacity=".75" stroke="#ffe3a1" stroke-width="3"/><path d="M-14 12 0-2 14 12M-14-6 0-20 14-6" stroke="#ffe3a1" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>');
  }
  var SHAPE = {
    tri: function (x, y, r, c) { return '<path d="M' + x + ' ' + (y - r) + 'L' + (x + r * 0.95) + ' ' + (y + r * 0.7) + 'H' + (x - r * 0.95) + 'Z" fill="none" stroke="' + c + '" stroke-width="5" stroke-linejoin="round"/>'; },
    circ: function (x, y, r, c) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r * 0.85 + '" fill="none" stroke="' + c + '" stroke-width="5"/>'; },
    sq: function (x, y, r, c) { return '<rect x="' + (x - r * 0.8) + '" y="' + (y - r * 0.8) + '" width="' + r * 1.6 + '" height="' + r * 1.6 + '" fill="none" stroke="' + c + '" stroke-width="5" stroke-linejoin="round"/>'; }
  };
  function shapeIcon(k) { return '<svg viewBox="0 0 60 60" width="40" height="40" aria-hidden="true">' + SHAPE[k](30, 32, 22, 'currentColor') + '</svg>'; }

  /* ================= Level 1: Das Klassenzimmer ================= */
  function kTafel() {
    var p = 'k0-', f = F();
    var t = function (x, y, a, b, c) { return '<g transform="translate(' + x + ' ' + y + ')">' + a + '<text x="' + b + '" y="12" ' + CHALK + ' font-size="44" fill="#f4f4ea" opacity=".92">' + c + '</text></g>'; };
    return scene(p, 'Klassenzimmer – Tafel', '',
      classRoom(p, 'wandK') +
      // Uhr
      hs('uhr', 'Wanduhr', '<circle cx="600" cy="96" r="44" fill="#fff" stroke="#3a2a1a" stroke-width="6"/>' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(function (i) { var a = i * Math.PI / 6; return '<path d="M' + (600 + Math.sin(a) * 34).toFixed(1) + ' ' + (96 - Math.cos(a) * 34).toFixed(1) + 'L' + (600 + Math.sin(a) * 40).toFixed(1) + ' ' + (96 - Math.cos(a) * 40).toFixed(1) + '" stroke="#3a2a1a" stroke-width="3"/>'; }).join('') +
        '<path d="M600 96l-22 8M600 96l10-30" stroke="#1a1a1a" stroke-width="5" stroke-linecap="round"/><circle cx="600" cy="96" r="4" fill="#c8402f"/>') +
      // Tafel
      '<g filter="url(#' + p + 'sh)" pointer-events="none"><rect x="170" y="160" width="860" height="380" rx="8" fill="#6a4a2a"/></g>' +
      hs('tafel', 'Tafel mit Rechenaufgaben',
        '<rect x="186" y="176" width="828" height="348" rx="4" fill="url(#' + p + 'board)"/>' +
        '<g opacity=".18" stroke="#fff" stroke-width="16" stroke-linecap="round"><path d="M230 470c80-20 160 10 240-10M700 220c60 10 120-10 200 6"/></g>' +
        '<text x="230" y="230" ' + CHALK + ' font-size="30" fill="#f4f4ea" opacity=".8">Knobel-Aufgabe:</text>' +
        t(250, 290, SHAPE.tri(20, 0, 22, '#f4f4ea') + '<text x="50" y="12" ' + CHALK + ' font-size="44" fill="#f4f4ea">+</text>' + SHAPE.tri(100, 0, 22, '#f4f4ea'), 136, '= 8') +
        t(250, 370, SHAPE.circ(20, 0, 22, '#f4f4ea') + '<text x="50" y="12" ' + CHALK + ' font-size="44" fill="#f4f4ea">+</text>' + SHAPE.tri(100, 0, 22, '#f4f4ea'), 136, '= 7') +
        t(640, 330, SHAPE.sq(20, 0, 22, '#ffe36a') + '<text x="52" y="12" ' + CHALK + ' font-size="44" fill="#ffe36a">=</text>' + SHAPE.circ(110, 0, 22, '#ffe36a') + '<text x="140" y="12" ' + CHALK + ' font-size="44" fill="#ffe36a">+</text>' + SHAPE.circ(196, 0, 22, '#ffe36a'), 300, '') +
        '<text x="640" y="430" ' + CHALK + ' font-size="26" fill="#9adfff">Die Lösung öffnet die Schublade!</text>') +
      // Landkarte (verdeckt die rechte Aufgabe)
      hs('karte', 'Aufgerollte Landkarte', f.karte ?
        '<rect x="600" y="160" width="400" height="26" rx="12" fill="#c8a060" stroke="#6a4a2a" stroke-width="3"/><path d="M800 186v14" stroke="#3a2a1a" stroke-width="3"/><circle cx="800" cy="204" r="6" fill="#c8402f"/>' :
        '<rect x="600" y="160" width="400" height="26" rx="12" fill="#c8a060" stroke="#6a4a2a" stroke-width="3"/>' +
        '<rect x="612" y="184" width="376" height="300" fill="#bfe0f4" stroke="#8a7a5a" stroke-width="3"/>' +
        '<path d="M640 230c40-20 80 10 120-6s40 40 80 30 60-30 120 0v80c-40 20-80-10-120 10s-60 50-100 40-60-30-100-20Z" fill="#9ccf7a" stroke="#5a8a3a" stroke-width="3"/><path d="M700 380c30-10 60 20 90 10s50 30 30 50-80 10-100-10Z" fill="#e8c878" stroke="#a88a3a" stroke-width="3"/>' +
        '<path d="M660 450h80M880 250l20 20-20 20" stroke="#3a6a9a" stroke-width="3" fill="none"/>' +
        '<rect x="596" y="480" width="408" height="22" rx="10" fill="#c8a060" stroke="#6a4a2a" stroke-width="3"/><path d="M800 502v28" stroke="#3a2a1a" stroke-width="3"/><circle cx="800" cy="534" r="7" fill="#c8402f"/>') +
      // Kreideablage
      '<g pointer-events="none"><rect x="186" y="540" width="828" height="16" rx="3" fill="#8a6a42"/><rect x="300" y="530" width="40" height="10" rx="3" fill="#fff"/><rect x="360" y="532" width="26" height="8" rx="3" fill="#f4c8d8"/><rect x="820" y="524" width="70" height="18" rx="4" fill="#5a3a22"/><rect x="822" y="530" width="66" height="10" fill="#d8d0c0"/></g>');
  }
  function kFenster() {
    var p = 'k1-', f = F();
    var win = function (x) {
      return '<rect x="' + x + '" y="90" width="260" height="320" rx="6" fill="url(#' + p + 'night)"/>' +
        '<g fill="#fff">' + [[30, 40], [120, 80], [200, 30], [60, 150], [220, 130], [150, 200]].map(function (q) { return '<circle cx="' + (x + q[0]) + '" cy="' + (90 + q[1]) + '" r="2" opacity=".8"/>'; }).join('') + '</g>' +
        '<path d="M' + x + ' 360c40-30 80-10 120-20s80-30 140-10v80H' + x + 'Z" fill="#14203a"/>' +
        '<rect x="' + x + '" y="90" width="260" height="320" rx="6" fill="none" stroke="#f4efe2" stroke-width="14"/><path d="M' + (x + 130) + ' 90v320M' + x + ' 230h260" stroke="#f4efe2" stroke-width="10"/>';
    };
    return scene(p, 'Klassenzimmer – Fenster', '',
      classRoom(p, 'wandK') + win(150) + win(790) +
      '<circle cx="980" cy="160" r="70" fill="url(#' + p + 'moon)" pointer-events="none"/><circle cx="980" cy="160" r="26" fill="#fffbe8" pointer-events="none"/>' +
      '<path d="M150 410 40 800h420l40-390ZM790 410l-40 390h420l-120-390Z" fill="#cfe0ff" opacity=".08" pointer-events="none"/>' +
      // Fensterbänke
      '<g pointer-events="none"><rect x="130" y="410" width="300" height="20" rx="4" fill="#f4efe2"/><rect x="770" y="410" width="300" height="20" rx="4" fill="#f4efe2"/></g>' +
      hs('pflanze', 'Kresse auf der Fensterbank', '<path d="M180 410l6-40h70l6 40Z" fill="#c8603a" stroke="#6a2a14" stroke-width="3"/><g stroke="#3ecf6e" stroke-width="4" stroke-linecap="round">' + [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { return '<path d="M' + (194 + i * 7) + ' 372l' + (i % 2 ? 4 : -4) + ' -24"/>'; }).join('') + '</g><text x="222" y="400" text-anchor="middle" ' + FONT + ' font-size="12" fill="#fff">KLASSE 4B</text>') +
      hs('lineal', 'Holzlineal auf der Fensterbank', '<g data-if="!lineal"><rect x="300" y="398" width="160" height="14" rx="2" fill="#f2d088" stroke="#a87a2a" stroke-width="2" transform="rotate(-4 380 405)"/><g stroke="#6a4a12" stroke-width="1.5" transform="rotate(-4 380 405)">' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15].map(function (i) { return '<path d="M' + (306 + i * 9.5) + ' 398v' + (i % 5 ? 5 : 9) + '"/>'; }).join('') + '</g></g>') +
      // Heizung
      hs('heizung', 'Heizung unter dem Fenster',
        '<rect x="780" y="460" width="300" height="150" rx="10" fill="url(#' + p + 'metal)" stroke="#4a5460" stroke-width="3"/>' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (i) { return '<rect x="' + (792 + i * 28.5) + '" y="472" width="18" height="126" rx="9" fill="#cfd6dc" stroke="#7a8490" stroke-width="2"/>'; }).join('') +
        '<path d="M780 612h300" stroke="#2a2a2a" stroke-width="4"/>' +
        '<g data-if="!schluessel"><g transform="translate(1010 600) rotate(-20)"><circle r="9" fill="none" stroke="#f0c04a" stroke-width="4"/><path d="M9 0h20M22 0v6M28 0v5" stroke="#f0c04a" stroke-width="4"/></g><circle cx="1012" cy="598" r="16" fill="#ffe36a" opacity=".35" class="glow-pulse"/></g>') +
      // Hamsterkäfig mit Lupo
      '<g pointer-events="none"><rect x="490" y="470" width="220" height="12" rx="3" fill="#8a5a2a"/><path d="M500 482v130M700 482v130" stroke="#6a4020" stroke-width="10"/></g>' +
      hs('lupo', 'Lupo, der Klassenhamster',
        '<rect x="500" y="350" width="200" height="120" rx="10" fill="#f4e0a8" opacity=".35"/><rect x="500" y="448" width="200" height="22" fill="#e8d0a0"/><path d="M640 468c0-36 44-36 44 0" fill="#c8a060" stroke="#8a6a32" stroke-width="3"/>' + lupo(575, 440, 1.35, true) +
        '<g stroke="#c8ccd4" stroke-width="3">' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (i) { return '<path d="M' + (500 + i * 20) + ' 330v140"/>'; }).join('') + '</g><path d="M500 330c0-30 200-30 200 0M500 470h200" stroke="#9aa4b2" stroke-width="5" fill="none"/>' +
        '<rect x="560" y="480" width="80" height="22" rx="4" fill="#fff"/><text x="600" y="497" text-anchor="middle" ' + FONT + ' font-size="15" fill="#c8402f">LUPO</text>'));
  }
  function kPulte() {
    var p = 'k2-', f = F();
    var desk = function (x, y, s, k) {
      return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><path d="M-110 0h220l20 40h-260Z" fill="url(#' + p + 'woodL)" stroke="#6a4020" stroke-width="3"/><rect x="-130" y="40" width="260" height="14" fill="#8a5a2a"/>' +
        '<path d="M-110 54v120M110 54v120" stroke="url(#' + p + 'metal)" stroke-width="10"/><rect x="-118" y="54" width="236" height="60" fill="#6a4020" opacity=".6"/>' +
        '<path d="M-60 -20v20M60-20v20" stroke="url(#' + p + 'metal)" stroke-width="8"/><rect x="-90" y="-56" width="180" height="40" rx="8" fill="#a0703c" stroke="#6a4020" stroke-width="3"/>' +
        ['<rect x="-60" y="6" width="60" height="26" rx="3" fill="#3b8cff" transform="rotate(-8)"/><path d="M10 14h50" stroke="#c8402f" stroke-width="5" stroke-linecap="round"/>',
          '<rect x="-30" y="8" width="70" height="24" rx="3" fill="#fff" stroke="#9aa4b2" stroke-width="2" transform="rotate(6)"/><path d="M-20 18h40M-20 24h30" stroke="#3a6a9a" stroke-width="2"/>',
          '<circle cx="-40" cy="18" r="12" fill="#c8402f"/><path d="M-44 8l4-6" stroke="#3a8a3a" stroke-width="3"/><rect x="0" y="10" width="50" height="16" rx="8" fill="#a86aff"/>'][k] + '</g>';
    };
    return scene(p, 'Klassenzimmer – Schulbänke', '',
      classRoom(p, 'wandK') +
      // Plakat ABC
      hs('abc', 'Plakat mit Formen', '<rect x="420" y="90" width="360" height="200" rx="8" fill="#fbf6e8" stroke="#a89060" stroke-width="4"/><text x="600" y="128" text-anchor="middle" ' + FONT + ' font-size="24" fill="#3a2a1a">FORMEN</text>' +
        SHAPE.tri(490, 200, 34, '#e84a4a') + SHAPE.circ(600, 200, 34, '#3b8cff') + SHAPE.sq(710, 200, 34, '#3ecf6e') +
        '<text x="490" y="268" text-anchor="middle" ' + FONT + ' font-size="15" fill="#3a2a1a">Dreieck</text><text x="600" y="268" text-anchor="middle" ' + FONT + ' font-size="15" fill="#3a2a1a">Kreis</text><text x="710" y="268" text-anchor="middle" ' + FONT + ' font-size="15" fill="#3a2a1a">Quadrat</text>') +
      // Zeigestock in der Ecke
      hs('zeigestock', 'Zeigestock in der Ecke', '<g data-if="!zeigestock"><path d="M1090 140 1050 620" stroke="#8a5a2a" stroke-width="10" stroke-linecap="round"/><path d="M1090 140l-3 36" stroke="#2a1a0a" stroke-width="10" stroke-linecap="round"/></g>') +
      // Schulranzen
      hs('ranzen', 'Schulranzen', '<rect x="80" y="520" width="120" height="110" rx="20" fill="#c8402f" stroke="#6a1a12" stroke-width="4"/><path d="M80 560h120" stroke="#6a1a12" stroke-width="4"/><rect x="120" y="574" width="40" height="22" rx="4" fill="#ffe36a"/><path d="M100 520c0-30 80-30 80 0" stroke="#6a1a12" stroke-width="8" fill="none"/>') +
      hs('bank-0', 'Schulbank links', desk(320, 500, 0.85, 0)) +
      hs('bank-1', 'Schulbank Mitte', desk(600, 520, 0.95, 1)) +
      hs('bank-2', 'Schulbank rechts', desk(880, 500, 0.85, 2)));
  }
  function kLehrer() {
    var p = 'k3-', f = F();
    return scene(p, 'Klassenzimmer – Lehrerpult und Tür', '',
      classRoom(p, 'wandK') +
      // Tür
      '<rect x="760" y="110" width="290" height="516" fill="#3a2a1a" pointer-events="none"/>' +
      '<g data-if="doorS1" pointer-events="none"><rect x="772" y="122" width="266" height="504" fill="#1a1a2a"/><path d="M772 626 840 420h130l68 206Z" fill="#2a2a3a"/><rect x="860" y="160" width="90" height="60" fill="#ffe9a8" opacity=".25"/></g>' +
      hs('tuer', 'Klassenzimmertür', '<g' + (f.doorS1 ? ' class="door-open"' : '') + ' style="transform-origin:772px 370px"><rect x="772" y="122" width="266" height="504" fill="url(#' + p + 'woodL)" stroke="#6a4020" stroke-width="4"/>' +
        '<rect x="812" y="160" width="186" height="150" rx="4" fill="url(#' + p + 'night)" stroke="#6a4020" stroke-width="8"/><rect x="812" y="160" width="186" height="150" fill="#fff" opacity=".08"/>' +
        '<rect x="812" y="350" width="186" height="230" rx="4" fill="none" stroke="#8a5a2a" stroke-width="4"/>' +
        '<rect x="990" y="380" width="30" height="10" rx="5" fill="url(#' + p + 'metal)"/><rect x="996" y="396" width="16" height="30" rx="4" fill="#3a3a44"/><circle cx="1004" cy="404" r="4" fill="#111"/>' +
        '<rect x="860" y="330" width="90" height="18" rx="4" fill="#fbf6e8"/><text x="905" y="344" text-anchor="middle" ' + FONT + ' font-size="13" fill="#3a2a1a">4B</text></g>') +
      // Lehrerpult
      '<g filter="url(#' + p + 'sh)" pointer-events="none"><rect x="120" y="420" width="540" height="28" rx="4" fill="url(#' + p + 'woodL)" stroke="#6a4020" stroke-width="3"/><rect x="140" y="448" width="500" height="170" fill="#8a5a2a" stroke="#6a4020" stroke-width="3"/></g>' +
      hs('pult', 'Schublade des Lehrerpults mit Zahlenschloss',
        '<rect x="420" y="470" width="200" height="70" rx="6" fill="#a0703c" stroke="#6a4020" stroke-width="3"/><rect x="490" y="496" width="60" height="10" rx="5" fill="url(#' + p + 'metal)"/>' +
        (f.lade ? '<rect x="410" y="540" width="220" height="40" fill="#6a4020"/><g data-if="!magnet"><path d="M470 570v-16a16 16 0 0 1 32 0v16" stroke="#d63a2f" stroke-width="12" fill="none"/><path d="M470 570v-6M502 570v-6" stroke="#cfd6dc" stroke-width="12"/></g>' :
          '<g transform="translate(470 520)"><rect x="-6" y="-8" width="112" height="36" rx="6" fill="#2a2f38"/>' + ['tri', 'circ', 'sq'].map(function (k, i) { return '<rect x="' + (i * 36) + '" y="-4" width="30" height="28" rx="4" fill="#0a0e14"/>' + SHAPE[k](i * 36 + 15, 10, 9, '#ffe36a').replace(/stroke-width="5"/, 'stroke-width="2.5"'); }).join('') + '</g>')) +
      hs('buch', 'Klassenbuch', '<rect x="180" y="390" width="120" height="30" rx="3" fill="#2a4a8a" stroke="#1a2a5a" stroke-width="3"/><rect x="186" y="386" width="110" height="8" fill="#fbf6e8"/><text x="240" y="412" text-anchor="middle" ' + FONT + ' font-size="13" fill="#fff">KLASSENBUCH</text>') +
      hs('globus', 'Globus', '<path d="M380 420h60M410 420v-20" stroke="#6a4020" stroke-width="8"/><circle cx="410" cy="350" r="46" fill="#3b8cff" stroke="#1a3a6a" stroke-width="3"/><path d="M380 330c14-10 30 0 34 14s-10 20-20 30M420 312c16 4 26 20 20 34" fill="#3ecf6e" stroke="#1a6a3a" stroke-width="3"/><path d="M360 350a50 50 0 0 0 100 0" stroke="#c8a060" stroke-width="5" fill="none"/>') +
      hs('apfel', 'Apfel auf dem Pult', '<circle cx="580" cy="404" r="18" fill="#d63a2f"/><path d="M580 386l4-10" stroke="#5a3a1a" stroke-width="3"/><path d="M584 380c8-6 16-2 18 2-6 4-14 4-18-2Z" fill="#3ecf6e"/><circle cx="574" cy="398" r="5" fill="#fff" opacity=".4"/>'));
  }
  function actK(id, n) {
    var f = F(), sel = A.sel;
    switch (id) {
      case 'wandK': if (sel) return A.useFail(); A.say('Das Klassenzimmer der 4B, ganz still in der Nacht. Mit den Pfeilen drehst du dich um.'); return;
      case 'uhr': if (sel) return A.useFail(); A.say('Zwanzig vor zehn. Viel zu spät für die Schule!'); return;
      case 'tafel':
        if (sel) return A.useFail();
        A.addNote('tafel1');
        if (f.karte) { A.addNote('tafel2'); A.say('Dreieck + Dreieck = 8. Kreis + Dreieck = 7. Und rechts: Quadrat = Kreis + Kreis. „Die Lösung öffnet die Schublade!“'); }
        else A.say('Dreieck + Dreieck = 8 und Kreis + Dreieck = 7. Rechts hängt eine Landkarte vor der Tafel – darunter steht bestimmt noch etwas.');
        return;
      case 'karte':
        if (f.karte) { if (sel) return A.useFail(); A.say('Die Landkarte ist hochgerollt.'); return; }
        if (sel === 'zeigestock') { A.take('zeigestock'); f.karte = true; A.addNote('tafel2'); A.sfx.open(); A.renderRoom(null); A.say('Du hakst den Zeigestock in die Schlaufe – ratsch, die Karte rollt sich hoch! Darunter steht: Quadrat = Kreis + Kreis.'); return; }
        if (sel) return A.useFail();
        A.say('Eine Landkarte hängt vor der Tafel. Die Schlaufe zum Hochrollen hängt zu hoch – du kommst nicht dran.'); return;
      case 'pflanze': if (sel) return A.useFail(); A.say('Kresse der Klasse 4B. Sie wächst schief zum Fenster hin.'); return;
      case 'lineal': if (sel) return A.useFail(); f.lineal = true; A.update(); A.give('lineal'); A.say('Ein langes Holzlineal. 50 Zentimeter!'); return;
      case 'heizung':
        if (f.schluessel) { if (sel) return A.useFail(); A.say('Hinter der Heizung ist nur noch Staub.'); return; }
        if (sel === 'magnetstab') { A.take('magnetstab'); f.schluessel = true; A.update(); A.give('schluessel'); A.sfx.ok(); A.say('Du schiebst das Lineal hinter die Heizung … klack! Der Schlüssel klebt am Magneten. Geschafft!'); return; }
        if (sel === 'magnet') { A.sfx.err(); A.unsel(); A.say('Der Magnet passt nicht in den schmalen Spalt. Du müsstest ihn an etwas Langem befestigen.'); return; }
        if (sel === 'lineal') { A.sfx.err(); A.unsel(); A.say('Du kommst mit dem Lineal an den Schlüssel, aber er rutscht immer wieder weg.'); return; }
        if (sel) return A.useFail();
        A.say('Hinter der Heizung blitzt etwas – ein Schlüssel! Der Spalt ist viel zu schmal für deine Finger.'); return;
      case 'lupo':
        if (sel) return A.useFail();
        A.tone(1400, 0.06, 'sine', 0.04); A.tone(1700, 0.06, 'sine', 0.04, 0.08);
        A.say(!f.lade ? '„Psst! Die Aufgabe an der Tafel öffnet die Schublade am Lehrerpult. Fiep!“' : !f.schluessel ? '„Der Hausmeister hat seinen Schlüssel hinter die Heizung fallen lassen. Ich hab alles gesehen! Fiep!“' : '„Na los, schließ die Tür auf! Ich komme mit!“');
        return;
      case 'abc': if (sel) return A.useFail(); A.say('Dreieck, Kreis, Quadrat – die gleichen Formen wie an der Tafel und am Schloss.'); return;
      case 'zeigestock': if (sel) return A.useFail(); f.zeigestock = true; A.update(); A.give('zeigestock'); A.say('Ein langer Zeigestock mit Haken an der Spitze.'); return;
      case 'ranzen': if (sel) return A.useFail(); A.say('Dein Schulranzen! Und da ist auch dein Hausaufgabenheft – deswegen bist du ja zurückgekommen.'); return;
      case 'bank':
        if (sel) return A.useFail();
        A.say(['Ein Federmäppchen. Darin nur Buntstifte und ein Radiergummi in Form eines Hamsters.', 'Ein Heft mit Rechenaufgaben: „Wenn Dreieck + Dreieck = 8 ist, ist ein Dreieck 4.“ Gut zu wissen!', 'Ein Apfel und ein lila Etui. Hier sitzt jemand mit Hunger.'][n]);
        if (n === 1) A.addNote('heft');
        return;
      case 'buch': if (sel) return A.useFail(); A.say('Im Klassenbuch steht für heute: „Mathe: Knobeln mit Formen. Hausaufgabe: Schublade-Rätsel lösen!“'); return;
      case 'globus': if (sel) return A.useFail(); A.tone(500, 0.4, 'triangle', 0.03, 0, 800); A.say('Du drehst den Globus. Er surrt leise.'); return;
      case 'apfel': if (sel) return A.useFail(); A.say('Ein Apfel für die Lehrerin. Lass ihn lieber liegen.'); return;
      case 'pult':
        if (sel) return A.useFail();
        if (f.lade) { if (!f.magnet) { f.magnet = true; A.update(); A.give('magnet'); A.say('Ein starker Hufeisenmagnet aus der Physikstunde.'); return; } A.say('Die Schublade ist leer.'); return; }
        A.wheels({
          key: 'pultLock', count: 3, n: 10, title: 'Zahlenschloss am Lehrerpult', intro: 'Drei Räder mit Ziffern. Über jedem Rad ist eine Form eingeritzt.',
          heads: ['tri', 'circ', 'sq'].map(function (k) { return '<div class="wheel-head" aria-hidden="true">' + shapeIcon(k) + '</div>'; }),
          render: function (v) { return v; }, label: function (v) { return v; }, solution: [4, 3, 6], okMsg: 'Klick! Die Schublade springt auf.',
          idea: function () { return A.S.notes.indexOf('tafel2') >= 0 ? 'Dreieck + Dreieck = 8, also ist ein Dreieck 4. Kreis + 4 = 7, also ist der Kreis 3. Und das Quadrat ist Kreis + Kreis.' : 'Die Formen stehen auch an der Tafel. Eine Aufgabe ist noch von der Landkarte verdeckt – mit etwas Langem kannst du sie hochrollen.'; },
          done: function () { f.lade = true; A.save(); A.renderRoom(null); A.say('In der Schublade liegt ein Magnet.'); }
        });
        return;
      case 'tuer':
        if (sel === 'schluessel') { A.take('schluessel'); A.openDoor('doorS1'); return; }
        if (sel) return A.useFail();
        A.say(f.doorS1 ? 'Die Tür ist offen.' : 'Abgeschlossen! Der Hausmeister hat zugesperrt, ohne dich zu bemerken.'); return;
    }
  }
  function hintK(f, seen) {
    if (!f.lade) {
      if (!f.karte) return f.zeigestock ? ['karte2', 'Mit dem Zeigestock erreichst du die Schlaufe der Landkarte.', 'Wähle den Zeigestock und tippe auf die Landkarte an der Tafel.'] : ['karte', 'Ein Teil der Tafel ist von einer Landkarte verdeckt. Die Schlaufe hängt zu hoch.', 'In der Ecke bei den Schulbänken lehnt ein Zeigestock. Damit rollst du die Karte hoch.'];
      return ['lade', 'Die Formen an der Tafel stehen für Zahlen.', 'Dreieck = 4, Kreis = 3, Quadrat = 3 + 3 = 6. Stelle das Schloss am Lehrerpult auf 4-3-6.'];
    }
    if (!f.magnet) return ['magnet', 'Die Schublade ist offen.', 'Nimm den Magneten aus der Schublade.'];
    if (!f.schluessel) {
      if (!A.has('magnetstab')) return f.lineal ? ['stab', 'Der Magnet allein passt nicht hinter die Heizung.', 'Kombiniere den Magneten mit dem Lineal: Wähle eins aus und tippe dann auf das andere im Inventar.'] : ['lineal', 'Hinter der Heizung liegt ein Schlüssel. Du brauchst etwas Langes.', 'Auf der Fensterbank liegt ein Lineal. Kombiniere es mit dem Magneten.'];
      return ['heizung', 'Mit dem Magnetstab kommst du hinter die Heizung.', 'Wähle den Magnetstab und tippe auf die Heizung.'];
    }
    return ['door', 'Du hast den Schlüssel.', 'Wähle den Schlüssel und tippe auf die Tür neben dem Lehrerpult.'];
  }

  /* ================= Level 2: Die Turnhalle ================= */
  var BALLC = { r: ['#e84a4a', '#8a1a1a', 'roter'], b: ['#3b8cff', '#1a3a8a', 'blauer'], y: ['#ffe03a', '#a88a10', 'gelber'] };
  function ball(id, x, y, r, c) {
    var C = BALLC[c];
    return hs(id, 'Ein ' + C[2] + ' Ball', '<ellipse cx="' + x + '" cy="' + (y + r * 0.95) + '" rx="' + r * 0.9 + '" ry="' + r * 0.22 + '" fill="#000" opacity=".3"/><circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + C[0] + '" stroke="' + C[1] + '" stroke-width="3"/>' +
      '<path d="M' + (x - r) + ' ' + y + 'q' + r + ' ' + (-r * 0.5) + ' ' + 2 * r + ' 0" stroke="' + C[1] + '" stroke-width="2.5" fill="none" opacity=".6"/><circle cx="' + (x - r * 0.35) + '" cy="' + (y - r * 0.4) + '" r="' + r * 0.25 + '" fill="#fff" opacity=".45"/>');
  }
  function gym(p, id) {
    var s = '<g class="hs bg" data-hs="' + id + '"><rect width="1200" height="620" fill="#b8cfc0"/><rect width="1200" height="300" fill="#cfe0d4"/>';
    for (var x = 40; x < 1200; x += 190) s += '<rect x="' + x + '" y="30" width="150" height="110" rx="4" fill="url(#' + p + 'night)" stroke="#f4efe2" stroke-width="8"/><path d="M' + (x + 75) + ' 30v110" stroke="#f4efe2" stroke-width="6"/>';
    s += '<rect y="300" width="1200" height="12" fill="#8aa898"/>';
    for (var i = 0; i < 12; i++) s += '<path d="M' + (i * 100 + 50) + ' 312v308" stroke="#9ab8a8" stroke-width="3"/>';
    s += '</g><g pointer-events="none">' + planks(p, 620, '#5a3a1a').replace('url(#' + p + 'wood)', '#c8945a') +
      '<path d="M0 700C300 680 900 680 1200 700" stroke="#fff" stroke-width="5" fill="none" opacity=".8"/><path d="M0 760h1200" stroke="#e84a4a" stroke-width="5" opacity=".8"/><ellipse cx="600" cy="720" rx="140" ry="30" fill="none" stroke="#3b8cff" stroke-width="5" opacity=".7"/></g>';
    return s;
  }
  function tKorb() {
    var p = 't0-', f = F();
    return scene(p, 'Turnhalle – Basketballkorb und Ausgang', '',
      gym(p, 'wandT') +
      // Korb
      hs('korb', 'Basketballkorb – am Ring hängt ein Schlüssel',
        '<rect x="200" y="140" width="260" height="170" rx="6" fill="#fff" stroke="#9aa4b0" stroke-width="5"/><rect x="290" y="200" width="80" height="60" fill="none" stroke="#e84a4a" stroke-width="5"/><path d="M330 310v40" stroke="#5a6470" stroke-width="10"/>' +
        '<ellipse cx="330" cy="290" rx="56" ry="12" fill="none" stroke="#e86a1a" stroke-width="7"/><g stroke="#f4f4f4" stroke-width="2.5" opacity=".9">' + [0, 1, 2, 3, 4, 5, 6].map(function (i) { return '<path d="M' + (278 + i * 17) + ' 294l' + (8 - i * 2.6) + ' 60"/>'; }).join('') + '<path d="M290 320h80M296 340h68"/></g>' +
        (f.keyDown ? '' : '<g class="sway" style="transform-origin:384px 290px"><path d="M384 292v22" stroke="#9aa4b2" stroke-width="3"/><g transform="translate(384 324) rotate(80)"><circle r="9" fill="none" stroke="#f0c04a" stroke-width="4"/><path d="M9 0h22M24 0v6M30 0v5" stroke="#f0c04a" stroke-width="4"/></g><circle cx="386" cy="330" r="20" fill="#ffe36a" opacity=".3" class="glow-pulse"/></g>')) +
      (f.keyDown && !f.hschl ? hs('hschl', 'Schlüssel auf dem Boden', '<circle cx="380" cy="700" r="36" fill="#ffe36a" opacity=".22" class="glow-pulse"/><ellipse cx="382" cy="708" rx="30" ry="6" fill="#000" opacity=".3"/><g transform="translate(360 700) rotate(-10)" stroke-linecap="round"><circle r="12" fill="none" stroke="#7a5a10" stroke-width="9"/><path d="M12 0h28M32 0v8M40 0v7" stroke="#7a5a10" stroke-width="9"/><circle r="12" fill="none" stroke="#ffd84a" stroke-width="5"/><path d="M12 0h28M32 0v8M40 0v7" stroke="#ffd84a" stroke-width="5"/></g>') : '') +
      // Ausgang
      '<rect x="700" y="230" width="360" height="396" fill="#3a3a44" pointer-events="none"/>' +
      '<g data-if="doorS2" pointer-events="none"><rect x="712" y="242" width="336" height="384" fill="#1a1a2a"/><path d="M712 626l60-120h216l60 120Z" fill="#2a2a3a"/></g>' +
      hs('ausgang', 'Ausgangstür der Turnhalle', '<g' + (f.doorS2 ? ' style="opacity:0"' : '') + '><rect x="712" y="242" width="168" height="384" fill="#7a9ab0" stroke="#3a4a5a" stroke-width="4"/><rect x="880" y="242" width="168" height="384" fill="#7a9ab0" stroke="#3a4a5a" stroke-width="4"/>' +
        '<rect x="730" y="270" width="132" height="100" fill="url(#' + p + 'night)" stroke="#3a4a5a" stroke-width="5"/><rect x="898" y="270" width="132" height="100" fill="url(#' + p + 'night)" stroke="#3a4a5a" stroke-width="5"/>' +
        '<rect x="726" y="440" width="308" height="18" rx="9" fill="url(#' + p + 'metal)"/><rect x="866" y="470" width="28" height="40" rx="4" fill="#2a2f38"/><circle cx="880" cy="484" r="5" fill="#111"/></g>' +
        '<rect x="800" y="196" width="160" height="30" rx="4" fill="#3ecf6e"/><text x="880" y="218" text-anchor="middle" ' + FONT + ' font-size="18" fill="#fff">AUSGANG</text>') +
      ball('ball-0', 560, 690, 34, 'r') + ball('ball-1', 150, 700, 30, 'b') + ball('ball-2', 1110, 720, 32, 'b'));
  }
  function tTafel() {
    var p = 't1-', f = F();
    var seg = function (x, y, c) { return '<circle cx="' + x + '" cy="' + y + '" r="16" fill="' + BALLC[c][0] + '"/><text x="' + (x + 34) + '" y="' + (y + 14) + '" ' + FONT + ' font-size="40" fill="#ff8a3a" font-family="ui-monospace, monospace">?</text>'; };
    return scene(p, 'Turnhalle – Anzeigetafel und Sprossenwand', '',
      gym(p, 'wandT') +
      hs('anzeige', 'Anzeigetafel',
        '<rect x="320" y="150" width="560" height="210" rx="12" fill="#14161c" stroke="#3a3f4a" stroke-width="8"/><text x="420" y="196" text-anchor="middle" ' + FONT + ' font-size="24" fill="#fff">HEIM</text><text x="780" y="196" text-anchor="middle" ' + FONT + ' font-size="24" fill="#fff">GAST</text>' +
        '<text x="420" y="250" text-anchor="middle" font-family="ui-monospace, monospace" font-weight="900" font-size="48" fill="#ff8a3a">00</text><text x="780" y="250" text-anchor="middle" font-family="ui-monospace, monospace" font-weight="900" font-size="48" fill="#ff8a3a">00</text>' +
        '<text x="600" y="240" text-anchor="middle" ' + FONT + ' font-size="28" fill="#ff8a3a">:</text>' +
        '<text x="600" y="296" text-anchor="middle" ' + FONT + ' font-size="16" fill="#9aa4b2">GERÄTERAUM-CODE: BÄLLE ZÄHLEN!</text>' + seg(490, 326, 'r') + seg(580, 326, 'b') + seg(670, 326, 'y')) +
      // Sprossenwand
      hs('sprossen', 'Sprossenwand', '<g>' + [0, 1, 2].map(function (k) { var x = 860 + k * 110; return '<path d="M' + x + ' 300v320M' + (x + 90) + ' 300v320" stroke="#a0703c" stroke-width="12"/>' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (i) { return '<path d="M' + x + ' ' + (320 + i * 30) + 'h90" stroke="#d8a868" stroke-width="8"/>'; }).join(''); }).join('') + '</g>') +
      ball('ball-3', 1020, 412, 26, 'y') +
      // Bank
      '<g pointer-events="none"><rect x="100" y="570" width="440" height="20" rx="4" fill="#d8a868" stroke="#8a5a2a" stroke-width="3"/><path d="M130 590v36M510 590v36" stroke="#8a5a2a" stroke-width="10"/></g>' +
      hs('pfeife', 'Trillerpfeife auf der Bank', '<path d="M300 548h40a14 14 0 0 1 0 28h-30Z" fill="#c8ccd4" stroke="#5a6470" stroke-width="3"/><circle cx="342" cy="562" r="7" fill="#5a6470"/><path d="M300 556c-30-10-60 0-70 14" stroke="#e84a4a" stroke-width="3" fill="none"/>') +
      ball('ball-4', 180, 540, 28, 'r') + ball('ball-5', 440, 700, 32, 'b') + ball('ball-6', 690, 690, 30, 'b'));
  }
  function tGeraet() {
    var p = 't2-', f = F(), open = f.geraet;
    return scene(p, 'Turnhalle – Geräteraum und Kletterseil', '',
      gym(p, 'wandT') +
      // Kletterseil
      hs('seil', 'Kletterseil', '<path d="M200 0v560" stroke="#c8a060" stroke-width="16"/><path d="M200 0v560" stroke="#8a6a32" stroke-width="16" stroke-dasharray="6 10"/><circle cx="200" cy="568" r="16" fill="#8a6a32"/>') +
      // Geräteraum-Tor
      '<rect x="430" y="200" width="480" height="426" fill="#2a2420" pointer-events="none"/>' +
      hs('geraet', 'Geräteraum mit Vorhängeschloss', open ?
        '<rect x="444" y="214" width="452" height="412" fill="#3a2e24"/><rect x="460" y="300" width="420" height="10" fill="#6a4a2a"/><rect x="460" y="430" width="420" height="10" fill="#6a4a2a"/>' +
        '<g fill="#6a8aa8" stroke="#3a4a5a" stroke-width="3"><rect x="480" y="530" width="180" height="90" rx="10"/><rect x="490" y="500" width="170" height="40" rx="10" fill="#7a9ab8"/></g>' +
        '<path d="M700 620l20-140h120l20 140Z" fill="url(#' + p + 'metal)" stroke="#3a4450" stroke-width="3"/><path d="M712 540h136" stroke="#3a4450" stroke-width="3"/>' +
        '<g data-if="!basket"><circle cx="760" cy="480" r="30" fill="#e86a1a" stroke="#7a2a08" stroke-width="3"/><path d="M730 480h60M760 450v60M740 458c14 10 14 34 0 44M780 458c-14 10-14 34 0 44" stroke="#3a1a08" stroke-width="2.5" fill="none"/><circle cx="752" cy="470" r="6" fill="#fff" opacity=".4"/></g>' +
        '<g stroke="#c8a060" stroke-width="6"><path d="M500 300l20-60M540 300l10-70M580 300l-6-60"/></g><path d="M640 430c20-60 60-60 80 0" stroke="#e84a4a" stroke-width="10" fill="none"/>' :
        '<rect x="444" y="214" width="452" height="412" fill="#8aa8b8" stroke="#4a5a6a" stroke-width="4"/>' + [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { return '<path d="M444 ' + (250 + i * 50) + 'h452" stroke="#6a8898" stroke-width="4"/>'; }).join('') +
        '<rect x="560" y="174" width="220" height="34" rx="4" fill="#fbf6e8"/><text x="670" y="198" text-anchor="middle" ' + FONT + ' font-size="20" fill="#3a2a1a">GERÄTERAUM</text>' +
        '<rect x="640" y="400" width="60" height="16" rx="4" fill="url(#' + p + 'metal)"/><g transform="translate(670 440)"><path d="M-16-10v-14a16 16 0 0 1 32 0v14" stroke="#9aa4b2" stroke-width="7" fill="none"/><rect x="-26" y="-12" width="52" height="46" rx="8" fill="#c8a030" stroke="#7a5a10" stroke-width="3"/>' +
        [0, 1, 2].map(function (i) { return '<rect x="' + (-20 + i * 14) + '" y="8" width="11" height="18" rx="2" fill="#2a2010"/>'; }).join('') + '</g>') +
      // Weichboden
      '<g pointer-events="none"><rect x="940" y="540" width="240" height="90" rx="14" fill="#3b6ab0" stroke="#1a3a6a" stroke-width="4"/><path d="M960 560h200" stroke="#5a8ad0" stroke-width="4"/></g>' +
      ball('ball-7', 1000, 500, 30, 'y') + ball('ball-8', 1100, 500, 30, 'y') + ball('ball-9', 330, 700, 34, 'b'));
  }
  function actT(id, n) {
    var f = F(), sel = A.sel;
    switch (id) {
      case 'wandT': if (sel) return A.useFail(); A.say('Die große Turnhalle. Es riecht nach Bohnerwachs. Mit den Pfeilen drehst du dich um.'); return;
      case 'ball':
        if (sel) return A.useFail();
        var col = { 0: 'rot', 1: 'blau', 2: 'blau', 3: 'gelb', 4: 'rot', 5: 'blau', 6: 'blau', 7: 'gelb', 8: 'gelb', 9: 'blau' }[n];
        A.tone(220, 0.12, 'sine', 0.06); A.say('Ein ' + col + 'er Ball. Boing!'); return;
      case 'anzeige': if (sel) return A.useFail(); A.addNote('baelle'); A.say('Auf der Anzeigetafel steht: „Geräteraum-Code: Bälle zählen!“ Darunter ein roter, ein blauer und ein gelber Punkt – jeweils mit einem Fragezeichen.'); return;
      case 'sprossen': if (sel) return A.useFail(); A.say('Eine Sprossenwand. Oben bist du schon mal geklettert!'); return;
      case 'pfeife': if (sel) return A.useFail(); A.tone(2600, 0.35, 'square', 0.03, 0, 2400); A.say('Triiiiiiiill! Huch, das war laut. Hoffentlich hat das niemand gehört.'); return;
      case 'seil': if (sel) return A.useFail(); A.say('Ein Kletterseil bis unter die Decke. Für den Schlüssel am Korb steht es leider an der falschen Wand.'); return;
      case 'geraet':
        if (sel) return A.useFail();
        if (f.geraet) { if (!f.basket) { f.basket = true; A.update(); A.give('basket'); A.say('Ein Basketball! Gut aufgepumpt.'); return; } A.say('Matten, Kästen und Seile. Sonst nichts Brauchbares.'); return; }
        A.wheels({
          key: 'geraetLock', count: 3, n: 10, title: 'Vorhängeschloss am Geräteraum', intro: 'Drei Zahlenräder. Neben jedem Rad ist ein Farbpunkt.',
          heads: ['r', 'b', 'y'].map(function (c) { return '<div class="wheel-head" aria-hidden="true"><svg viewBox="0 0 40 40" width="34" height="34"><circle cx="20" cy="20" r="14" fill="' + BALLC[c][0] + '" stroke="' + BALLC[c][1] + '" stroke-width="3"/></svg></div>'; }),
          render: function (v) { return v; }, label: function (v) { return v; }, solution: [2, 5, 3], okMsg: 'Klack! Das Schloss springt auf.',
          idea: function () { return 'Zähle alle roten, blauen und gelben Bälle in der Halle – an allen drei Wänden! Die orangefarbenen Basketbälle zählen nicht.'; },
          done: function () { f.geraet = true; A.save(); A.renderRoom(null); A.say('Das Tor rollt hoch. Im Geräteraum liegt ein Basketball.'); }
        });
        return;
      case 'korb':
        if (f.keyDown) { if (sel) return A.useFail(); A.say('Der Korb hängt hoch oben. Der Schlüssel ist jetzt unten.'); return; }
        if (sel === 'basket') {
          A.take('basket'); f.keyDown = true; A.tone(300, 0.12, 'sine', 0.06); A.tone(900, 0.2, 'triangle', 0.05, 0.4); A.renderRoom(null);
          A.say('Du zielst … und wirfst! Der Ball trifft den Ring – der Schlüssel fällt klirrend auf den Boden.'); return;
        }
        if (sel) return A.useFail();
        A.say('Am Basketballkorb baumelt ein Schlüssel! Viel zu hoch zum Springen. Vielleicht kannst du ihn herunterwerfen?'); return;
      case 'hschl': if (sel) return A.useFail(); f.hschl = true; A.update(); A.renderRoom(null); A.give('hschl'); A.say('Der Schlüssel für die Turnhalle!'); return;
      case 'ausgang':
        if (sel === 'hschl') { A.take('hschl'); A.openDoor('doorS2'); return; }
        if (sel) return A.useFail();
        A.say('Die Ausgangstür ist abgeschlossen.'); return;
    }
  }
  function hintT(f, seen) {
    if (!f.geraet) return seen('baelle') ? ['zaehlen', 'Die Anzeigetafel fragt nach der Zahl der Bälle in jeder Farbe.', 'Rot: 2, Blau: 5, Gelb: 3. Stelle das Schloss am Geräteraum auf 2-5-3.'] : ['tafel', 'Am Geräteraum hängt ein Schloss mit Farbpunkten. Schau auf die Anzeigetafel.', 'Die Anzeigetafel sagt: Bälle zählen! Zähle die roten, blauen und gelben Bälle an allen Wänden.'];
    if (!f.basket) return ['basket', 'Der Geräteraum ist offen.', 'Nimm den Basketball aus dem Geräteraum.'];
    if (!f.keyDown) return ['korb', 'Am Basketballkorb hängt ein Schlüssel.', 'Wähle den Basketball und tippe auf den Korb – wirf ihn!'];
    if (!f.hschl) return ['hschl', 'Der Schlüssel ist heruntergefallen.', 'Heb den Schlüssel unter dem Korb auf.'];
    return ['door', 'Du hast den Schlüssel der Turnhalle.', 'Wähle den Schlüssel und tippe auf die Ausgangstür.'];
  }

  /* ================= Level 3: Der Lüftungsschacht ================= */
  // Schacht in Zentralperspektive: Blech mit Nieten
  function duct(p, id, vx, vy, opt) {
    opt = opt || {};
    var w = opt.w || 150, h = opt.h || 110;
    var s = '<g class="hs bg" data-hs="' + id + '"><rect width="1200" height="800" fill="#2a3038"/>' +
      '<path d="M0 0H1200L' + (vx + w) + ' ' + (vy - h) + 'H' + (vx - w) + 'Z" fill="url(#' + p + 'top)"/>' +
      '<path d="M0 800H1200L' + (vx + w) + ' ' + (vy + h) + 'H' + (vx - w) + 'Z" fill="url(#' + p + 'bot)"/>' +
      '<path d="M0 0V800L' + (vx - w) + ' ' + (vy + h) + 'V' + (vy - h) + 'Z" fill="url(#' + p + 'side)"/>' +
      '<path d="M1200 0V800L' + (vx + w) + ' ' + (vy + h) + 'V' + (vy - h) + 'Z" fill="url(#' + p + 'side2)"/>';
    // Fugen
    [0.12, 0.3, 0.52, 0.75].forEach(function (t) {
      var x0 = t * (vx - w), y0 = t * (vy - h), x1 = 1200 - t * (1200 - vx - w), y1 = 800 - t * (800 - vy - h);
      s += '<path d="M' + x0 + ' ' + y0 + 'H' + x1 + 'V' + y1 + 'H' + x0 + 'Z" fill="none" stroke="#1a1e24" stroke-width="' + (6 - t * 5) + '" opacity=".7"/>';
      s += '<path d="M' + (x0 + 3) + ' ' + (y0 + 3) + 'H' + (x1 - 3) + '" stroke="#fff" stroke-opacity=".12" stroke-width="2"/>';
    });
    s += '<rect x="' + (vx - w) + '" y="' + (vy - h) + '" width="' + 2 * w + '" height="' + 2 * h + '" fill="' + (opt.endCol || '#0a0c10') + '"/></g>';
    return s;
  }
  function ductDefs(p) {
    return '<linearGradient id="' + p + 'top" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a96a4"/><stop offset="1" stop-color="#3a424c"/></linearGradient>' +
      '<linearGradient id="' + p + 'bot" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#a8b2bc"/><stop offset="1" stop-color="#3a424c"/></linearGradient>' +
      '<linearGradient id="' + p + 'side" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7a8694"/><stop offset="1" stop-color="#2a3038"/></linearGradient>' +
      '<linearGradient id="' + p + 'side2" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#6a7684"/><stop offset="1" stop-color="#2a3038"/></linearGradient>' +
      '<radialGradient id="' + p + 'lamp" cx=".5" cy=".55" r=".72"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset=".5" stop-color="#000" stop-opacity=".15"/><stop offset="1" stop-color="#000" stop-opacity=".85"/></radialGradient>';
  }
  function dark(p) { return '<rect width="1200" height="800" fill="url(#' + p + 'lamp)" pointer-events="none"/>'; }
  function sGitter() {
    var p = 'v0-', f = F(), open = f.gitter;
    return scene(p, 'Flur – Lüftungsgitter', '',
      // Flur
      '<g class="hs bg" data-hs="flur"><rect width="1200" height="640" fill="url(#' + p + 'wall)"/><rect y="380" width="1200" height="240" fill="url(#' + p + 'wain)"/><rect y="374" width="1200" height="12" fill="#8a6a42"/></g>' +
      '<g pointer-events="none"><rect y="612" width="1200" height="14" fill="#6a4a2a"/>' + planks(p, 626) + '</g>' +
      // Garderobe
      hs('haken', 'Garderobenhaken', '<rect x="80" y="200" width="420" height="20" rx="4" fill="#8a5a2a"/>' + [0, 1, 2, 3, 4].map(function (i) { return '<path d="M' + (120 + i * 84) + ' 220v24c0 10 14 10 14 0" stroke="#5a6470" stroke-width="5" fill="none"/>'; }).join('') +
        '<path d="M204 240c-30 6-40 30-44 70l-10 120h60l2-110 4 110h60l-10-120c-4-40-24-64-62-70Z" fill="#3b8cff" stroke="#1a3a8a" stroke-width="3"/><path d="M372 244c-20 4-30 20-34 50l-6 70h48l-4-70" fill="#ffc43d" stroke="#a87a10" stroke-width="3"/>') +
      // Haupttür
      hs('haupttuer', 'Haupteingang', '<rect x="560" y="140" width="260" height="486" fill="#5a3a22" stroke="#3a2412" stroke-width="5"/><rect x="580" y="170" width="220" height="200" fill="url(#' + p + 'night)" stroke="#3a2412" stroke-width="6"/><path d="M690 170v200M580 270h220" stroke="#3a2412" stroke-width="5"/>' +
        '<rect x="770" y="420" width="30" height="60" rx="5" fill="url(#' + p + 'metal)"/><g transform="translate(690 520)"><rect x="-60" y="-24" width="120" height="48" rx="6" fill="#c8402f"/><text x="0" y="8" text-anchor="middle" ' + FONT + ' font-size="18" fill="#fff">ALARM</text></g>') +
      // Lüftungsgitter
      '<rect x="880" y="430" width="260" height="170" rx="6" fill="#0a0c10" pointer-events="none"/>' +
      hs('gitter', 'Lüftungsgitter', open ?
        '<g transform="rotate(-8 880 650)"><rect x="840" y="610" width="260" height="40" rx="4" fill="url(#' + p + 'metal)" stroke="#4a5460" stroke-width="3"/></g><path d="M900 590c40-40 180-40 220 0" stroke="#3a424c" stroke-width="4" fill="none"/>' :
        '<rect x="880" y="430" width="260" height="170" rx="6" fill="url(#' + p + 'metal)" stroke="#4a5460" stroke-width="4"/>' + [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { return '<rect x="900" y="' + (446 + i * 18) + '" width="220" height="9" rx="4" fill="#2a3038"/>'; }).join('') +
        [[892, 442], [1128, 442], [892, 588], [1128, 588]].map(function (q) { return '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="7" fill="#cfd6dc" stroke="#4a5460" stroke-width="2"/><path d="M' + (q[0] - 4) + ' ' + q[1] + 'h8" stroke="#4a5460" stroke-width="2"/>'; }).join('')) +
      // Münze
      hs('muenze', 'Münze auf dem Boden', '<g data-if="!muenze"><ellipse cx="420" cy="700" rx="18" ry="8" fill="#e8c048" stroke="#8a6a10" stroke-width="3"/><ellipse cx="420" cy="698" rx="10" ry="4" fill="#fff" opacity=".4"/><circle cx="420" cy="698" r="26" fill="#ffe36a" opacity=".2" class="glow-pulse"/></g>') +
      (open ? goSign('weiter-1', 'In den Lüftungsschacht kriechen', 1010, 515) : ''), true);
  }
  function sKreuz() {
    var p = 'v1-';
    var opening = function (id, label, x, y, w, h) { return hs(id, label, '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="#050608" stroke="#4a5460" stroke-width="6"/><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="none" stroke="#fff" stroke-opacity=".08" stroke-width="2"/>'); };
    return scene(p, 'Schacht – Kreuzung', ductDefs(p),
      duct(p, 'wandV', 600, 390, { w: 120, h: 90 }) +
      opening('gang-0', 'Linker Schacht', 80, 250, 150, 280) +
      opening('gang-2', 'Rechter Schacht', 970, 250, 150, 280) +
      hs('gang-1', 'Schacht geradeaus', '<rect x="480" y="300" width="240" height="180" fill="#050608" stroke="#4a5460" stroke-width="4"/>') +
      // flatternder Papierstreifen am rechten Gang
      '<g pointer-events="none"><g class="sway" style="transform-origin:960px 260px"><path d="M960 260c20 10 40 0 60 12s30 6 44 14" stroke="#fbf6e8" stroke-width="10" fill="none" stroke-linecap="round"/></g></g>' +
      hs('kritzel', 'Kritzelei an der Schachtwand', '<g transform="rotate(-6 600 640)"><text x="600" y="640" text-anchor="middle" ' + CHALK + ' font-size="30" fill="#f4f4ea" opacity=".85">Immer dem Luftzug nach!</text><text x="600" y="676" text-anchor="middle" ' + CHALK + ' font-size="22" fill="#f4f4ea" opacity=".7">– L.</text></g>' + lupo(760, 690, 0.4, true).replace('<ellipse', '<ellipse opacity="0"')) +
      backSign('zurueck-0', 'Zurück zum Flur') + dark(p));
  }
  var LAMPS = 4;
  function lampsOf(lv) { var l = [0, 0, 0, 0]; lv.forEach(function (v, i) { if (v) { l[i] ^= 1; l[(i + 1) % LAMPS] ^= 1; } }); return l; }
  function sFan() {
    var p = 'v2-', f = F(), off = f.fanOff;
    var blades = [0, 72, 144, 216, 288].map(function (a) { return '<path d="M600 390c-20-60 10-170 60-190 30 40 10 140-60 190Z" fill="url(#' + p + 'blade)" stroke="#2a3038" stroke-width="3" transform="rotate(' + a + ' 600 390)"/>'; }).join('');
    return scene(p, 'Schacht – Ventilator', ductDefs(p) + '<linearGradient id="v2-blade" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#cfd6dc"/><stop offset="1" stop-color="#6a7480"/></linearGradient>',
      duct(p, 'wandV', 600, 390, { w: 160, h: 130 }) +
      hs('fan', 'Großer Ventilator', '<circle cx="600" cy="390" r="230" fill="#14181e" stroke="#4a5460" stroke-width="14"/>' +
        '<g' + (off ? '' : ' class="fan-run"') + ' style="transform-origin:600px 390px">' + blades + '</g><circle cx="600" cy="390" r="40" fill="url(#' + p + 'blade)" stroke="#2a3038" stroke-width="4"/>' +
        '<g stroke="#4a5460" stroke-width="4" opacity=".8">' + [0, 1, 2, 3, 4, 5, 6, 7].map(function (k) { return '<path d="M' + (380 + k * 62) + ' 170v440"/>'; }).join('') + '</g>') +
      hs('kasten', 'Schaltkasten', '<rect x="900" y="470" width="190" height="200" rx="10" fill="#c8a030" stroke="#6a5010" stroke-width="4"/><path d="M995 490l-20 40h30l-20 40" stroke="#1a1a1a" stroke-width="8" fill="none" stroke-linejoin="round"/>' +
        lampsOf(P().lv || [0, 0, 0, 0]).map(function (v, i) { return '<circle cx="' + (930 + i * 44) + '" cy="620" r="13" fill="' + (v ? '#5ee6a8' : '#5a1a1a') + '" stroke="#1a1a1a" stroke-width="3"/>'; }).join('')) +
      hs('zettel', 'Zettel des Hausmeisters', '<g transform="rotate(4 210 560)"><rect x="110" y="480" width="200" height="150" fill="#fbf6e8" stroke="#a89060" stroke-width="3"/><g ' + FONT + ' font-size="15" fill="#3a2a1a"><text x="124" y="508">Luke im Uhrturm:</text><text x="124" y="534">Uhr auf Schulschluss</text><text x="124" y="556">stellen!</text><text x="124" y="590">Schulschluss =</text><text x="124" y="612">Viertel nach eins</text></g></g>') +
      (off ? goSign('weiter-3', 'Durch den Ventilator kriechen', 600, 390) : '') +
      backSign('zurueck-1', 'Zurück zur Kreuzung') + dark(p));
  }
  function sTurm() {
    var p = 'v3-', f = F(), cl = P().tclock || [8, 0];
    var face = '<circle cx="600" cy="340" r="250" fill="#f4ead0" opacity=".9" stroke="#6a4a20" stroke-width="14"/>';
    for (var i = 0; i < 12; i++) { var a = i * Math.PI / 6; face += '<text x="' + (600 + Math.sin(a) * 205).toFixed(0) + '" y="' + (352 - Math.cos(a) * 205).toFixed(0) + '" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="34" fill="#3a2a1a">' + ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'][i] + '</text>'; }
    return scene(p, 'Uhrturm – hinter dem Zifferblatt', '<radialGradient id="v3-light" cx=".5" cy=".45" r=".5"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".55"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></radialGradient>',
      '<g class="hs bg" data-hs="turm"><rect width="1200" height="800" fill="#2a1e16"/>' +
      [0, 1, 2, 3, 4, 5, 6].map(function (k) { return '<path d="M' + (k * 200) + ' 0v800" stroke="#3a2a1e" stroke-width="60"/>'; }).join('') + '</g>' +
      '<circle cx="600" cy="340" r="320" fill="url(#v3-light)" pointer-events="none"/>' +
      // Zifferblatt von hinten (gespiegelt)
      hs('blatt', 'Zifferblatt aus Milchglas', face + '<g transform="rotate(' + ((cl[0] + 1) * 30 + cl[1] * 7.5) + ' 600 340)"><path d="M600 340V200" stroke="#1a1a1a" stroke-width="14" stroke-linecap="round"/></g><g transform="rotate(' + (cl[1] * 90) + ' 600 340)"><path d="M600 340V140" stroke="#1a1a1a" stroke-width="8" stroke-linecap="round"/></g><circle cx="600" cy="340" r="14" fill="#c8a030"/>') +
      // Zahnräder
      '<g pointer-events="none"><g class="spin-slow"><path d="' + A.gearD(150, 640, 90, 72, 14) + '" fill="#8a6a2a" stroke="#4a3410" stroke-width="4"/><circle cx="150" cy="640" r="20" fill="#4a3410"/></g><g class="spin-slow" style="animation-direction:reverse"><path d="' + A.gearD(290, 560, 60, 46, 10) + '" fill="#a8842a" stroke="#4a3410" stroke-width="4"/><circle cx="290" cy="560" r="14" fill="#4a3410"/></g></g>' +
      // Stellwerk
      hs('stell', 'Stellwerk der Turmuhr', '<rect x="900" y="560" width="220" height="160" rx="12" fill="#6a4a2a" stroke="#3a2412" stroke-width="5"/><circle cx="960" cy="640" r="34" fill="#c8a030" stroke="#6a5010" stroke-width="4"/><circle cx="1060" cy="640" r="34" fill="#c8a030" stroke="#6a5010" stroke-width="4"/><path d="M960 610v30M1060 610v30" stroke="#3a2412" stroke-width="6" stroke-linecap="round"/>' +
        '<text x="960" y="700" text-anchor="middle" ' + FONT + ' font-size="16" fill="#f4ead0">STUNDE</text><text x="1060" y="700" text-anchor="middle" ' + FONT + ' font-size="16" fill="#f4ead0">MINUTE</text>') +
      // Luke
      '<rect x="40" y="80" width="200" height="140" fill="#0a1430" pointer-events="none"/><g data-if="doorS3" pointer-events="none"><rect x="40" y="80" width="200" height="140" fill="#3a5a9a"/><circle cx="180" cy="120" r="16" fill="#fffbe8"/></g>' +
      hs('luke', 'Dachluke', '<g' + (f.doorS3 ? ' style="opacity:0"' : '') + '><rect x="40" y="80" width="200" height="140" fill="#5a3a22" stroke="#3a2412" stroke-width="5"/><path d="M40 150h200M140 80v140" stroke="#3a2412" stroke-width="4"/><rect x="190" y="140" width="40" height="20" rx="4" fill="url(#' + p + 'metal)"/></g>') +
      backSign('zurueck-2', 'Zurück zum Ventilator'), false);
  }
  function switches() {
    var lv = P().lv || (P().lv = [0, 0, 0, 0]);
    var html = '<div class="pz"><p>Vier Hebel und vier Lämpchen. Jeder Hebel schaltet zwei Lämpchen um. Der Ventilator stoppt, wenn alle vier Lämpchen grün leuchten.</p>' +
      '<div class="lamps" aria-live="polite"></div>' +
      '<div class="bits">' + lv.map(function (v, i) { return '<button type="button" class="bit" data-l="' + i + '" aria-pressed="false" aria-label="Hebel ' + (i + 1) + '"' + (i === 0 ? ' data-focus' : '') + '><i></i><b>' + (i + 1) + '</b></button>'; }).join('') + '</div>' +
      A.pzHelpHtml(true) + '<div class="pz-status" aria-live="polite"></div></div>';
    A.openModal('Schaltkasten', html, {
      onOpen: function (b) {
        var paint = function () {
          var l = lampsOf(lv);
          A.$('.lamps', b).innerHTML = l.map(function (v, i) { return '<span class="lamp' + (v ? ' on' : '') + '" role="img" aria-label="Lämpchen ' + (i + 1) + (v ? ' an' : ' aus') + '"></span>'; }).join('');
          A.$$('[data-l]', b).forEach(function (n, i) { n.classList.toggle('on', !!lv[i]); n.setAttribute('aria-pressed', !!lv[i]); });
          A.renderRoom(null);
          return l;
        };
        paint();
        A.pzReset(b, function () { for (var i = 0; i < 4; i++) lv[i] = 0; paint(); });
        A.pzHelp(b, 'lamps', 'Probier aus, welche Lämpchen ein Hebel umschaltet. Hebel 1 schaltet Lämpchen 1 und 2, Hebel 2 die Lämpchen 2 und 3 … Zwei Hebel reichen!', function () {
          var a = [1, 0, 1, 0], c = [0, 1, 0, 1], da = 0, dc = 0;
          for (var i = 0; i < 4; i++) { da += lv[i] !== a[i]; dc += lv[i] !== c[i]; }
          var t = da <= dc ? a : c;
          for (var j = 0; j < 4; j++) if (lv[j] !== t[j]) return { node: A.$('[data-l="' + j + '"]', b), text: t[j] ? 'Diesen Hebel umlegen.' : 'Diesen Hebel zurücklegen.' };
          return null;
        });
        b.addEventListener('click', function (e) {
          var t = e.target.closest('[data-l]'); if (!t) return;
          var i = +t.getAttribute('data-l'); lv[i] = lv[i] ? 0 : 1; A.save(); A.sfx.sw();
          var l = paint();
          if (l.every(function (v) { return v; })) A.solved('Alle Lämpchen grün – der Ventilator wird langsamer und bleibt stehen!', function () { F().fanOff = true; A.save(); A.renderRoom(null); A.say('Der Ventilator steht still. Zwischen den Gitterstäben kannst du jetzt durchkriechen.'); });
        });
      }
    });
  }
  var MIN = ['00', '15', '30', '45'];
  function actV(id, n) {
    var f = F(), sel = A.sel;
    switch (id) {
      case 'flur': if (sel) return A.useFail(); A.say('Der dunkle Schulflur. Nur das Notlicht brennt.'); return;
      case 'wandV': if (sel) return A.useFail(); A.say('Kaltes Blech. Jeder Schritt macht „Bong“.'); return;
      case 'turm': if (sel) return A.useFail(); A.say('Alte Holzbalken. Hier oben riecht es nach Staub und Öl.'); return;
      case 'haken': if (sel) return A.useFail(); A.say('Vergessene Jacken. Eine davon gehört bestimmt Paul.'); return;
      case 'haupttuer': if (sel) return A.useFail(); A.sfx.err(); A.say('Der Haupteingang hat eine Alarmanlage. Wenn du die öffnest, geht die Sirene los! Es muss einen anderen Weg geben.'); return;
      case 'muenze': if (sel) return A.useFail(); f.muenze = true; A.update(); A.give('muenze'); A.say('Eine Münze! Ein Euro, ganz flach.'); return;
      case 'gitter':
        if (f.gitter) { if (sel) return A.useFail(); A.say('Der Schacht ist offen. Gerade groß genug zum Kriechen.'); return; }
        if (sel === 'muenze') { A.take('muenze'); f.gitter = true; A.sfx.open(); A.renderRoom(null); A.say('Die Münze passt genau in die Schraubenschlitze! Dreh, dreh, dreh … das Gitter ist ab.'); return; }
        if (sel) return A.useFail();
        A.say('Ein Lüftungsgitter, mit vier Schlitzschrauben festgeschraubt. Einen Schraubenzieher hast du nicht – aber vielleicht etwas Flaches?'); return;
      case 'weiter': A.goWall(n, 1, n === 1 ? 'Du kriechst in den Schacht. Nach ein paar Metern teilt er sich in drei Richtungen. Ein Luftzug streicht dir übers Gesicht.' : 'Du kriechst zwischen den stillen Flügeln hindurch. Dahinter wird es heller – der Uhrturm!'); return;
      case 'zurueck': A.goWall(n, -1); return;
      case 'kritzel': if (sel) return A.useFail(); A.addNote('luftzug'); A.say('Jemand hat mit Kreide an die Wand geschrieben: „Immer dem Luftzug nach! – L.“ L wie … Lupo?'); return;
      case 'gang':
        if (sel) return A.useFail();
        if (n === 2) { A.goWall(2, 1, 'Du folgst dem Luftzug nach rechts. Vor dir dreht sich ein riesiger Ventilator!'); return; }
        A.sfx.err(); A.say(n === 0 ? 'Du kriechst nach links … Sackgasse! Nur ein verstaubter Filter. Zurück.' : 'Geradeaus geht es steil nach unten. Viel zu gefährlich! Hier ist auch kein Luftzug.'); return;
      case 'fan': if (sel) return A.useFail(); A.say(f.fanOff ? 'Der Ventilator steht still.' : 'Die Flügel drehen sich schnell. Da kommst du niemals durch! Rechts ist ein Schaltkasten.'); return;
      case 'kasten': if (sel) return A.useFail(); if (f.fanOff) { A.say('Alle Lämpchen sind grün.'); return; } switches(); return;
      case 'zettel': if (sel) return A.useFail(); A.addNote('schluss'); A.say('„Luke im Uhrturm: Uhr auf Schulschluss stellen! Schulschluss = Viertel nach eins.“'); return;
      case 'blatt': if (sel) return A.useFail(); var c = P().tclock || [8, 0]; A.say('Das große Zifferblatt aus Milchglas. Von draußen scheint der Mond hindurch. Die Uhr zeigt ' + (c[0] + 1) + ':' + MIN[c[1]] + ' Uhr.'); return;
      case 'luke': if (sel) return A.useFail(); A.say(f.doorS3 ? 'Die Luke ist offen.' : 'Eine Dachluke. Fest verriegelt. Das Schloss ist mit dem Uhrwerk verbunden.'); return;
      case 'stell':
        if (sel) return A.useFail();
        if (f.doorS3) { A.say('Die Uhr steht auf Schulschluss.'); return; }
        var tc = P().tclock || (P().tclock = [8, 0]);
        A.wheels({
          key: 'tclock', count: 2, ns: [12, 4], title: 'Stellwerk der Turmuhr', intro: 'Mit den Rädern stellst du Stunde und Minute.', start: [8, 0],
          faces: [function (v) { return String(v + 1); }, function (v) { return MIN[v]; }],
          heads: ['<div class="wheel-head">Stunde</div>', '<div class="wheel-head">Minute</div>'],
          solution: [0, 1], okMsg: 'Dong! Dong! Die Turmuhr schlägt – und mit einem Klacken springt der Riegel der Luke auf!',
          onTurn: function () { A.renderRoom(null); },
          idea: function () { return A.S.notes.indexOf('schluss') >= 0 ? 'Der Zettel beim Ventilator sagt: Schulschluss ist um Viertel nach eins – also 1:15.' : 'Irgendwo im Schacht hängt ein Zettel des Hausmeisters, auf welche Uhrzeit die Uhr muss.'; },
          done: function () { A.openDoor('doorS3'); }
        });
        return;
    }
  }
  function hintV(f, seen) {
    if (!f.gitter) return f.muenze ? ['gitter', 'Die Schrauben am Gitter haben Schlitze.', 'Wähle die Münze und tippe auf das Lüftungsgitter.'] : ['muenze', 'Das Lüftungsgitter ist festgeschraubt. Du brauchst etwas Flaches.', 'Auf dem Boden liegt eine Münze. Nimm sie und benutze sie am Gitter.'];
    if (A.S.wall === 0) return ['in', 'Das Gitter ist offen.', 'Tippe auf den Pfeil im offenen Schacht und kriech hinein.'];
    if (!f.fanOff) {
      if (A.S.wall === 1) return ['luft', 'An der Wand steht: „Immer dem Luftzug nach!“', 'Der Papierstreifen flattert zum rechten Schacht. Tippe auf den rechten Gang.'];
      return ['fan', 'Der Ventilator muss stehen bleiben. Rechts ist ein Schaltkasten.', 'Öffne den Schaltkasten und lege Hebel 1 und 3 um – dann leuchten alle Lämpchen.'];
    }
    if (A.S.wall === 2) return ['turm', 'Der Ventilator steht still.', 'Tippe auf den Pfeil in der Mitte, um durchzukriechen.'];
    return ['uhr', 'Die Uhr muss auf Schulschluss stehen.', 'Tippe aufs Stellwerk und stelle 1:15 ein (Stunde 1, Minute 15).'];
  }

  /* ================= Gegenstände ================= */
  var items = {
    lineal: { name: 'Lineal', desc: 'Ein langes Holzlineal.', icon: function () { return '<rect x="4" y="26" width="56" height="12" rx="2" fill="#f2d088" stroke="#a87a2a" stroke-width="2" transform="rotate(-20 32 32)"/><g stroke="#6a4a12" stroke-width="1.5" transform="rotate(-20 32 32)"><path d="M10 26v4M16 26v6M22 26v4M28 26v6M34 26v4M40 26v6M46 26v4M52 26v6"/></g>'; } },
    magnet: { name: 'Magnet', desc: 'Ein starker Hufeisenmagnet.', icon: function () { return '<path d="M18 50V28a14 14 0 0 1 28 0v22" stroke="#d63a2f" stroke-width="12" fill="none"/><path d="M18 50v-8M46 50v-8" stroke="#cfd6dc" stroke-width="12"/>'; } },
    magnetstab: { name: 'Magnetstab', desc: 'Lineal mit Magnet an der Spitze. Damit angelt man Schlüssel!', icon: function () { return '<rect x="2" y="28" width="44" height="10" rx="2" fill="#f2d088" stroke="#a87a2a" stroke-width="2" transform="rotate(-30 32 32)"/><g transform="translate(46 16) rotate(-30)"><path d="M-7 10V2a7 7 0 0 1 14 0v8" stroke="#d63a2f" stroke-width="6" fill="none"/><path d="M-7 10v-3M7 10v-3" stroke="#cfd6dc" stroke-width="6"/></g>'; } },
    zeigestock: { name: 'Zeigestock', desc: 'Ein langer Stock mit Haken.', icon: function () { return '<path d="M8 56 56 8" stroke="#8a5a2a" stroke-width="6" stroke-linecap="round"/><path d="M50 14l6-6" stroke="#2a1a0a" stroke-width="6" stroke-linecap="round"/>'; } },
    schluessel: { name: 'Klassenschlüssel', desc: 'Der Schlüssel des Hausmeisters für die 4B.', icon: function () { return '<circle cx="20" cy="32" r="10" fill="none" stroke="#f0c04a" stroke-width="5"/><path d="M30 32h26M48 32v8M54 32v6" stroke="#f0c04a" stroke-width="5"/>'; } },
    basket: { name: 'Basketball', desc: 'Gut aufgepumpt. Zum Werfen!', icon: function () { return '<circle cx="32" cy="32" r="24" fill="#e86a1a" stroke="#7a2a08" stroke-width="3"/><path d="M8 32h48M32 8v48M14 16c10 8 10 24 0 32M50 16c-10 8-10 24 0 32" stroke="#3a1a08" stroke-width="2.5" fill="none"/>'; } },
    hschl: { name: 'Hallenschlüssel', desc: 'Der Schlüssel für die Turnhallentür.', icon: function () { return '<circle cx="20" cy="32" r="10" fill="none" stroke="#9aa4b2" stroke-width="5"/><path d="M30 32h26M48 32v8M54 32v6" stroke="#9aa4b2" stroke-width="5"/><circle cx="20" cy="32" r="4" fill="#3ecf6e"/>'; } },
    muenze: { name: 'Münze', desc: 'Ein Euro – flach wie ein Schraubenzieher.', icon: function () { return '<circle cx="32" cy="32" r="20" fill="#e8c048" stroke="#8a6a10" stroke-width="3"/><circle cx="32" cy="32" r="13" fill="none" stroke="#8a6a10" stroke-width="2"/><text x="32" y="39" text-anchor="middle" font-size="18" font-weight="900" fill="#8a6a10">1</text>'; } }
  };

  /* ================= Figur: Lupo, der Klassenhamster ================= */
  function charLupo(p) {
    return '<svg viewBox="0 0 400 520" aria-hidden="true"><defs><radialGradient id="' + p + 'fur" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#f6cf94"/><stop offset="1" stop-color="#c8904a"/></radialGradient></defs>' +
      '<ellipse cx="200" cy="500" rx="150" ry="20" fill="#000" opacity=".3"/>' +
      '<path d="M60 480c-30-160 40-300 140-300s170 140 140 300Z" fill="url(#' + p + 'fur)" stroke="#8a5a26" stroke-width="6"/>' +
      '<path d="M110 480c0-100 40-160 90-160s90 60 90 160Z" fill="#fbecd2"/>' +
      '<circle cx="110" cy="200" r="44" fill="url(#' + p + 'fur)" stroke="#8a5a26" stroke-width="6"/><circle cx="290" cy="200" r="44" fill="url(#' + p + 'fur)" stroke="#8a5a26" stroke-width="6"/><circle cx="110" cy="200" r="24" fill="#f4a0a0"/><circle cx="290" cy="200" r="24" fill="#f4a0a0"/>' +
      '<path d="M90 300c0-70 50-110 110-110s110 40 110 110" fill="url(#' + p + 'fur)"/>' +
      '<ellipse cx="160" cy="290" rx="20" ry="24" fill="#1a1010"/><ellipse cx="240" cy="290" rx="20" ry="24" fill="#1a1010"/><circle cx="168" cy="280" r="7" fill="#fff"/><circle cx="248" cy="280" r="7" fill="#fff"/>' +
      '<ellipse cx="120" cy="336" rx="26" ry="14" fill="#f4a0a0" opacity=".6"/><ellipse cx="280" cy="336" rx="26" ry="14" fill="#f4a0a0" opacity=".6"/>' +
      '<path d="M190 326h20l-10 12Z" fill="#d86a6a"/><path d="M200 338v10M184 352q16 12 32 0" stroke="#5a3010" stroke-width="5" fill="none" stroke-linecap="round"/><rect x="192" y="352" width="16" height="16" rx="3" fill="#fff" stroke="#5a3010" stroke-width="2"/>' +
      '<path d="M170 336l-80-12M170 342l-80 10M230 336l80-12M230 342l80 10" stroke="#8a5a26" stroke-width="3"/>' +
      '<g fill="url(#' + p + 'fur)" stroke="#8a5a26" stroke-width="5"><ellipse cx="140" cy="420" rx="26" ry="20"/><ellipse cx="260" cy="420" rx="26" ry="20"/></g>' +
      '<rect x="230" y="380" width="50" height="34" rx="4" fill="#fbf6e8" stroke="#3a2a1a" stroke-width="3" transform="rotate(-10 255 397)"/><path d="M238 390h32M238 400h26" stroke="#3a6a9a" stroke-width="3" transform="rotate(-10 255 397)"/></svg>';
  }

  /* ================= Weltkarte und Geschichte ================= */
  function schoolArt(x, y, s, lit, dim) {
    var w = dim ? '#3a3046' : '#d8a878', d = dim ? '#2a2236' : '#a86a44', r = dim ? '#2a2236' : '#7a3a2a', win = lit ? '#ffe9a8' : '#1a2438';
    var g = '<rect x="' + (x - 150 * s) + '" y="' + (y - 120 * s) + '" width="' + 300 * s + '" height="' + 120 * s + '" fill="' + w + '"/>';
    g += '<path d="M' + (x - 162 * s) + ' ' + (y - 118 * s) + 'L' + (x - 120 * s) + ' ' + (y - 160 * s) + 'H' + (x + 120 * s) + 'L' + (x + 162 * s) + ' ' + (y - 118 * s) + 'Z" fill="' + r + '"/>';
    g += '<rect x="' + (x - 34 * s) + '" y="' + (y - 230 * s) + '" width="' + 68 * s + '" height="' + 110 * s + '" fill="' + d + '"/><path d="M' + (x - 44 * s) + ' ' + (y - 228 * s) + 'L' + x + ' ' + (y - 282 * s) + 'L' + (x + 44 * s) + ' ' + (y - 228 * s) + 'Z" fill="' + r + '"/>';
    g += '<circle cx="' + x + '" cy="' + (y - 192 * s) + '" r="' + 22 * s + '" fill="' + (dim ? '#4a4058' : '#f4ead0') + '" stroke="' + r + '" stroke-width="' + 3 * s + '"/><path d="M' + x + ' ' + (y - 192 * s) + 'v' + (-14 * s) + 'M' + x + ' ' + (y - 192 * s) + 'l' + 10 * s + ' ' + 4 * s + '" stroke="#3a2a1a" stroke-width="' + 3 * s + '"/>';
    for (var i = 0; i < 6; i++) { var wx = x - 130 * s + i * 46 * s; if (i === 2 || i === 3) continue; g += '<rect x="' + wx + '" y="' + (y - 100 * s) + '" width="' + 26 * s + '" height="' + 34 * s + '" fill="' + win + '"/><rect x="' + wx + '" y="' + (y - 52 * s) + '" width="' + 26 * s + '" height="' + 34 * s + '" fill="' + win + '"/>'; }
    g += '<path d="M' + (x - 26 * s) + ' ' + y + 'v' + (-60 * s) + 'a' + 26 * s + ' ' + 26 * s + ' 0 0 1 ' + 52 * s + ' 0v' + 60 * s + 'Z" fill="' + (lit ? '#ffe9a8' : '#3a2418') + '"/>';
    return g;
  }
  function storyBg(kind) {
    var r = A.rng(41), st = '', day = kind === 'frei';
    for (var i = 0; i < 70; i++) st += '<circle cx="' + (r() * 1200).toFixed(0) + '" cy="' + (r() * 400).toFixed(0) + '" r="' + (0.6 + r() * 1.4).toFixed(1) + '" fill="#fff" opacity="' + (0.3 + r() * 0.6).toFixed(2) + '"/>';
    return '<svg viewBox="0 0 1200 700" preserveAspectRatio="xMaxYMid slice" aria-hidden="true"><defs><linearGradient id="bgs-sky" x1="0" y1="0" x2="0" y2="1">' +
      (day ? '<stop offset="0" stop-color="#4a7ac8"/><stop offset=".7" stop-color="#f4b890"/><stop offset="1" stop-color="#ffe6b8"/>' : '<stop offset="0" stop-color="#060a24"/><stop offset=".7" stop-color="#1a2654"/><stop offset="1" stop-color="#2a3468"/>') +
      '</linearGradient></defs><rect width="1200" height="700" fill="url(#bgs-sky)"/>' + (day ? '<circle cx="220" cy="520" r="80" fill="#ffe9a8" opacity=".8"/>' : st + '<circle cx="1000" cy="130" r="48" fill="#fffbe8"/><circle cx="1000" cy="130" r="110" fill="#fffbe8" opacity=".08"/>') +
      '<path d="M0 560C200 520 400 540 600 530s400-20 600 10V700H0Z" fill="' + (day ? '#6aa84a' : '#14203a') + '"/>' +
      schoolArt(640, 580, 1.5, !day, false) + '<path d="M0 620C400 600 800 610 1200 600V700H0Z" fill="' + (day ? '#5a9a3a' : '#0e1830') + '"/></svg>';
  }

  A.addHouse({
    key: 'schule', name: 'Die alte Schule', short: 'Schule', doneTitle: 'Schule aus!',
    icon: 'M3 21V10l9-6 9 6v11M3 21h18M9 21v-5a3 3 0 0 1 6 0v5M12 9.5v.01',
    art: schoolArt, artH: 290,
    theme: { sky: ['#060a24', '#2a3468'], wall: ['#d8a878', '#a86a44'], trim: '#5a2a1a', roofC: '#7a3a2a', ground: '#14203a', earth: ['#4a3424', '#2a1c12'], tree: '#14203a', roof: 'clock' },
    layout: [[0, 1], [0, 0, 2], [1, 1]],
    rooms: [
      {
        key: 'klasse', name: 'Das Klassenzimmer', icon: 'M3 5h18v11H3zM8 20l4-4 4 4M6 8h6M6 11h9', act: actK, hint: hintK, turn: true,
        walls: [kTafel, kFenster, kPulte, kLehrer], wallNames: ['Tafel', 'Fenster', 'Schulbänke', 'Lehrerpult'],
        wallIntro: [null, 'Zwei hohe Fenster, draußen scheint der Mond. Auf dem Tisch steht der Käfig von Lupo, dem Klassenhamster.', 'Die Schulbänke der 4B. In der Ecke lehnt etwas Langes.', 'Das Lehrerpult mit einer abgeschlossenen Schublade – und die Tür. Zu!'],
        intro: 'Du bist zurück ins Klassenzimmer geschlichen, um dein Hausaufgabenheft zu holen. Da – klick! – hat der Hausmeister abgeschlossen.'
      },
      {
        key: 'turnhalle', name: 'Die Turnhalle', icon: 'M6 4v16M18 4v16M6 8h12M6 16h12M3 20h18', act: actT, hint: hintT, turn: true,
        walls: [tKorb, tTafel, tGeraet], wallNames: ['Basketballkorb', 'Anzeigetafel', 'Geräteraum'],
        wallIntro: [null, 'Die Anzeigetafel leuchtet noch. Daneben eine Sprossenwand.', 'Der Geräteraum ist mit einem Vorhängeschloss verriegelt. Daneben hängt ein Kletterseil.'],
        intro: 'Der Gang führt in die Turnhalle. Überall liegen noch Bälle von der letzten Sportstunde herum.'
      },
      {
        key: 'schacht', name: 'Der Lüftungsschacht', icon: 'M4 4h16v16H4zM8 8h8v8H8zM4 4l4 4M20 4l-4 4M4 20l4-4M20 20l-4-4', act: actV, hint: hintV,
        walls: [sGitter, sKreuz, sFan, sTurm], wallNames: ['Flur', 'Kreuzung', 'Ventilator', 'Uhrturm'],
        intro: 'Der Flur hinter der Turnhalle. Der Haupteingang hat eine Alarmanlage – aber unten an der Wand ist ein Lüftungsgitter.'
      }
    ],
    items: items,
    combos: { 'lineal+magnet': function () { A.take('lineal'); A.take('magnet'); A.give('magnetstab'); A.say('Du klemmst den Magneten an die Spitze des Lineals. Fertig ist der Magnetstab!'); } },
    notes: {
      tafel1: { t: 'Tafel (links)', x: 'Dreieck + Dreieck = 8 · Kreis + Dreieck = 7' },
      tafel2: { t: 'Tafel (unter der Landkarte)', x: 'Quadrat = Kreis + Kreis' },
      heft: { t: 'Heft auf der Schulbank', x: 'Wenn Dreieck + Dreieck = 8 ist, ist ein Dreieck 4.' },
      baelle: { t: 'Anzeigetafel', x: 'Geräteraum-Code: Bälle zählen! Rot · Blau · Gelb' },
      luftzug: { t: 'Kritzelei im Schacht', x: '„Immer dem Luftzug nach!“ – L.' },
      schluss: { t: 'Zettel des Hausmeisters', x: 'Luke im Uhrturm: Uhr auf Schulschluss stellen. Schulschluss = Viertel nach eins.' }
    },
    doors: {
      doorS1: 'Der Schlüssel dreht sich – die Klassentür ist offen!',
      doorS2: 'Die Turnhallentür schwingt auf.',
      doorS3: 'Die Luke ist offen. Frische Nachtluft weht herein!'
    },
    chars: { lupo: { name: 'Lupo', art: charLupo } },
    stories: {
      intro: [
        { bg: { art: storyBg('nacht') }, t: 'Mist! Dein Hausaufgabenheft liegt noch in der Schule – und morgen ist Abgabe. Also schleichst du am Abend noch einmal zurück.' },
        { bg: { r: 0 }, t: 'Du findest das Heft in deinem Ranzen. Doch da hörst du es: klick, klack. Der Hausmeister hat abgeschlossen und ist nach Hause gegangen!' },
        { bg: { r: 0, wall: 1 }, who: 'lupo', t: '„Fiep! Keine Panik. Ich bin Lupo, der Klassenhamster. Nachts, wenn alle weg sind, kann ich sprechen.“' },
        { bg: { r: 0, wall: 1 }, who: 'lupo', t: '„Ich kenne jeden Winkel dieser Schule. Komm, ich zeig dir den Weg nach draußen – aber nur, wenn du die Rätsel löst!“' }
      ],
      levels: [
        [{ bg: { r: 0, wall: 3 }, who: 'lupo', t: '„Spitze! Ich hüpf in deine Jackentasche. Weiter geht’s zur Turnhalle!“' }],
        [{ bg: { r: 1 }, who: 'lupo', t: '„Was für ein Wurf! Aber Vorsicht: Der Haupteingang hat eine Alarmanlage. Wir nehmen den Lüftungsschacht – den kenne ich gut.“' }],
        [{ bg: { art: storyBg('frei') }, t: 'Durch die Luke kletterst du aufs Dach und von dort über die Feuerleiter hinunter. Die Turmuhr schlägt hinter dir.' },
          { bg: { art: storyBg('frei') }, who: 'lupo', t: '„Fiep! Geschafft! Und dein Hausaufgabenheft hast du auch. Bis morgen in der Schule – aber verrat niemandem, dass ich sprechen kann!“' }]
      ]
    }
  });
});
