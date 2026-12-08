/* Haus 4: Forschungsstation Polarstern – ein geheimes Labor in den Bergen
   Level 1: Die Schleuse (vier Wände: Spinde, Dekontaminationsdusche, zwei Türen)
   Level 2: Das Genlabor (vier Wände: Mikroskop, Kühlschrank, Zentrifuge, Analysegerät)
   Level 3: Der Kontrollraum (drei Wände: Energiekern, Schaltwand, Notausgang) */
(window.ESCAPE_HOUSES = window.ESCAPE_HOUSES || []).push(function (A) {
  'use strict';
  var hs = A.hs, hsx = A.hsx, $ = A.$, $$ = A.$$;
  function F() { return A.S.f; }
  function P() { return A.S.p; }

  /* ---------- Grafik-Bausteine: helles Hightech-Labor ---------- */
  function defsLab(p) {
    return '<linearGradient id="' + p + 'wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfd8e0"/><stop offset="1" stop-color="#9aa8b6"/></linearGradient>' +
      '<linearGradient id="' + p + 'panel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eef3f7"/><stop offset="1" stop-color="#b8c4d0"/></linearGradient>' +
      '<linearGradient id="' + p + 'floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a6674"/><stop offset="1" stop-color="#2a323c"/></linearGradient>' +
      '<linearGradient id="' + p + 'steel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e4eaf0"/><stop offset=".5" stop-color="#8a96a4"/><stop offset="1" stop-color="#4a5664"/></linearGradient>' +
      '<linearGradient id="' + p + 'glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d8f4ff" stop-opacity=".55"/><stop offset="1" stop-color="#5ab4d8" stop-opacity=".22"/></linearGradient>' +
      '<linearGradient id="' + p + 'screen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a2a3a"/><stop offset="1" stop-color="#04141e"/></linearGradient>' +
      '<radialGradient id="' + p + 'cyan" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#5ef0ff" stop-opacity=".55"/><stop offset="1" stop-color="#5ef0ff" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="' + p + 'red" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ff4a4a" stop-opacity=".5"/><stop offset="1" stop-color="#ff4a4a" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="' + p + 'shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a1420" stop-opacity=".35"/><stop offset=".35" stop-color="#0a1420" stop-opacity="0"/><stop offset="1" stop-color="#0a1420" stop-opacity=".25"/></linearGradient>' +
      A.vig(p) + A.filters(p);
  }
  function scene(p, label, defs, body) {
    return '<svg class="scene enter" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid meet" aria-label="' + label + '"><defs>' + defsLab(p) + (defs || '') + '</defs>' + body +
      '<rect width="1200" height="800" fill="url(#' + p + 'vig)" pointer-events="none"/></svg>';
  }
  // Wand aus Paneelen, Deckenlichter, Boden mit Spiegelung
  function labRoom(p, id, opt) {
    opt = opt || {};
    var s = '<g class="hs bg" data-hs="' + id + '"><rect width="1200" height="640" fill="url(#' + p + 'wall)"/>';
    for (var x = 0; x < 1200; x += 150) s += '<rect x="' + (x + 4) + '" y="70" width="142" height="560" rx="6" fill="url(#' + p + 'panel)" opacity=".55"/><path d="M' + (x + 10) + ' 76h130" stroke="#fff" stroke-opacity=".6" stroke-width="2"/>';
    s += '</g><rect width="1200" height="70" fill="#7a8896" pointer-events="none"/>';
    for (var k = 0; k < 4; k++) s += '<g pointer-events="none"><rect x="' + (110 + k * 280) + '" y="22" width="140" height="22" rx="6" fill="' + (opt.dim ? '#5a2a2a' : '#f4fbff') + '"/><ellipse cx="' + (180 + k * 280) + '" cy="60" rx="120" ry="30" fill="url(#' + p + (opt.dim ? 'red' : 'cyan') + ')" opacity=".6"/></g>';
    s += '<g pointer-events="none"><path d="M0 640H1200V800H0Z" fill="url(#' + p + 'floor)"/>' +
      '<path d="M0 640H1200" stroke="#2a323c" stroke-width="6"/><rect x="0" y="616" width="1200" height="24" fill="#5a6674"/><path d="M0 616h1200" stroke="#eef3f7" stroke-opacity=".5" stroke-width="2"/>';
    for (var i = -6; i <= 6; i++) s += '<path d="M' + (600 + i * 100) + ' 640L' + (600 + i * 260) + ' 800" stroke="#000" stroke-opacity=".2" stroke-width="2"/>';
    s += '<path d="M0 690h1200M0 752h1200" stroke="#000" stroke-opacity=".2" stroke-width="2"/></g>';
    s += '<rect width="1200" height="640" fill="url(#' + p + 'shade)" pointer-events="none"/>';
    if (opt.dim) s += '<rect width="1200" height="800" fill="#3a0608" opacity=".42" pointer-events="none" style="mix-blend-mode:multiply"/><rect width="1200" height="800" fill="#ff2a2a" opacity=".07" pointer-events="none" class="glow-pulse"/>';
    return s;
  }
  function stripes(x, y, w, h, id) {
    return '<clipPath id="' + id + '"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"/></clipPath><g clip-path="url(#' + id + ')"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="#f2c230"/>' +
      (function () { var t = ''; for (var k = -h; k < w; k += 36) t += '<path d="M' + (x + k) + ' ' + (y + h) + 'l' + h + ' ' + (-h) + 'h18l' + (-h) + ' ' + h + 'Z" fill="#1a1a1a"/>'; return t; })() + '</g>';
  }
  function screenText(x, y, lines, col, size) {
    return lines.map(function (l, i) { return '<text x="' + x + '" y="' + (y + i * (size + 8)) + '" font-family="ui-monospace, Menlo, monospace" font-weight="700" font-size="' + size + '" fill="' + (col || '#5ef0ff') + '">' + l + '</text>'; }).join('');
  }
  function tube(x, y, h, lvl, col, w) {
    w = w || 34;
    return '<rect x="' + (x - w / 2) + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + w / 2 + '" fill="#e8f6ff" fill-opacity=".35" stroke="#5a6674" stroke-width="3"/>' +
      (lvl > 0 ? '<rect x="' + (x - w / 2 + 4) + '" y="' + (y + h - h * lvl / 10) + '" width="' + (w - 8) + '" height="' + Math.max(0, h * lvl / 10 - 4) + '" rx="' + (w / 2 - 4) + '" fill="' + col + '"/>' : '') +
      '<rect x="' + (x - w / 2 + 7) + '" y="' + (y + 8) + '" width="5" height="' + (h - 24) + '" rx="2.5" fill="#fff" opacity=".6"/>';
  }

  /* ================= Level 1: Die Schleuse ================= */
  var TUBES = [['Rot', '#e84a4a', 3], ['Grün', '#3ecf6e', 7], ['Blau', '#3b8cff', 1], ['Gelb', '#ffc43d', 5]];
  var SIMON = [2, 0, 3, 1, 2];
  var SIMON_COL = ['#e84a4a', '#3ecf6e', '#3b8cff', '#ffc43d'], SIMON_NAME = ['Rot', 'Grün', 'Blau', 'Gelb'];
  function sInnen() {
    var p = 's0-', f = F(), ok = f.decon;
    return scene(p, 'Schleuse – Innentür', '',
      labRoom(p, 'wandS') +
      '<rect x="360" y="120" width="480" height="520" fill="#2a323c" pointer-events="none"/>' + stripes(340, 100, 520, 24, p + 'st1') +
      '<g data-if="doorL1" pointer-events="none"><rect x="380" y="140" width="440" height="500" fill="#0e1a26"/><rect x="380" y="140" width="440" height="500" fill="url(#' + p + 'cyan)"/><path d="M380 640 520 470h160l140 170" fill="#3a4654"/></g>' +
      hs('innentuer', 'Schiebetür ins Labor',
        '<g class="slide-l"' + (f.doorL1 ? ' style="transform:translateX(-200px)"' : '') + '><rect x="380" y="140" width="220" height="500" fill="url(#' + p + 'steel)" stroke="#3a4654" stroke-width="4"/><rect x="410" y="200" width="160" height="120" rx="10" fill="url(#' + p + 'glass)" stroke="#5a6674" stroke-width="4"/></g>' +
        '<g class="slide-r"' + (f.doorL1 ? ' style="transform:translateX(200px)"' : '') + '><rect x="600" y="140" width="220" height="500" fill="url(#' + p + 'steel)" stroke="#3a4654" stroke-width="4"/><rect x="630" y="200" width="160" height="120" rx="10" fill="url(#' + p + 'glass)" stroke="#5a6674" stroke-width="4"/></g>' +
        '<text x="600" y="430" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="900" font-size="34" fill="#3a4654" opacity=".6"' + (f.doorL1 ? ' style="display:none"' : '') + '>LABOR</text>') +
      // Anzeige
      hs('anzeige', 'Anzeige über der Tür', '<rect x="460" y="20" width="280" height="62" rx="10" fill="url(#' + p + 'screen)" stroke="#3a4654" stroke-width="4"/>' + screenText(600, 58, [ok ? 'DEKON: OK' : 'DEKON: AUSSTEHEND'], ok ? '#5ee6a8' : '#ff6a6a', 22).replace('x="600"', 'x="600" text-anchor="middle"')) +
      // Kartenleser
      hs('leser', 'Kartenleser', '<rect x="880" y="320" width="84" height="130" rx="12" fill="url(#' + p + 'steel)" stroke="#3a4654" stroke-width="3"/><rect x="896" y="340" width="52" height="40" rx="6" fill="url(#' + p + 'screen)"/><rect x="900" y="404" width="44" height="8" rx="4" fill="#1a222c"/>' +
        '<circle cx="922" cy="360" r="9" fill="' + (f.doorL1 ? '#5ee6a8' : '#ff4a4a') + '" class="glow-pulse"/>') +
      // Schilder
      '<g pointer-events="none"><g transform="translate(150 240)"><path d="M0 0 60 104H-60Z" fill="#f2c230" stroke="#1a1a1a" stroke-width="5" stroke-linejoin="round"/><text x="0" y="86" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="900" font-size="56" fill="#1a1a1a">!</text></g>' +
      '<rect x="90" y="380" width="120" height="44" rx="6" fill="#fff"/><text x="150" y="410" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="900" font-size="18" fill="#c8402f">NUR MIT</text><rect x="90" y="428" width="120" height="44" rx="6" fill="#fff"/><text x="150" y="458" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="900" font-size="18" fill="#c8402f">AUSWEIS</text></g>');
  }
  function sSpinde() {
    var p = 's1-', f = F();
    var locker = function (k, x) {
      var open = k === 1 ? f.spind : false;
      return '<g filter="url(#' + p + 'sh)"><rect x="' + x + '" y="150" width="170" height="470" rx="8" fill="' + ['#4a7aa8', '#3a9a8a', '#8a6aa8'][k] + '" stroke="#1a2a3a" stroke-width="4"/></g>' +
        '<g stroke="#1a2a3a" stroke-width="3" opacity=".6">' + [0, 1, 2, 3, 4].map(function (i) { return '<path d="M' + (x + 40) + ' ' + (190 + i * 14) + 'h90"/>'; }).join('') + '</g>' +
        '<rect x="' + (x + 60) + '' + '" y="96" width="50" height="40" rx="6" fill="#fff"/><text x="' + (x + 85) + '" y="125" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="900" font-size="26" fill="#1a2a3a">' + (k + 1) + '</text>' +
        (open ? '<g><rect x="' + (x + 6) + '" y="156" width="158" height="458" fill="#1a2430"/><path d="M' + (x + 6) + ' 156l-70 30v400l70 28" fill="' + ['#4a7aa8', '#3a9a8a', '#8a6aa8'][k] + '" stroke="#1a2a3a" stroke-width="4"/></g>' : '');
    };
    return scene(p, 'Schleuse – Spinde', '',
      labRoom(p, 'wandS') +
      hs('spind-0', 'Spind 1', locker(0, 200) + '<rect x="350" y="380" width="10" height="50" rx="4" fill="#d8e0e8"/>') +
      hs('spind2', 'Spind 2 mit Tastenschloss', locker(1, 400) +
        '<g data-if="!spind"><rect x="532" y="350" width="30" height="60" rx="6" fill="#1a222c"/><g fill="#5ef0ff">' + [0, 1, 2, 3, 4, 5].map(function (i) { return '<rect x="' + (536 + (i % 2) * 12) + '" y="' + (356 + Math.floor(i / 2) * 16) + '" width="8" height="10" rx="2"/>'; }).join('') + '</g></g>' +
        '<g data-if="spind&!anzug"><path d="M440 190h90v40l-10 260h-70l-10-260Z" fill="#f4f4f0" stroke="#9a9a90" stroke-width="3"/><circle cx="485" cy="210" r="26" fill="#d8f4ff" opacity=".7" stroke="#9a9a90" stroke-width="3"/><path d="M460 250h50" stroke="#f2c230" stroke-width="10"/></g>') +
      hs('spind-2', 'Spind 3', locker(2, 600) + '<rect x="750" y="380" width="10" height="50" rx="4" fill="#d8e0e8"/>') +
      // Bank und Jacke
      '<g pointer-events="none"><rect x="820" y="520" width="320" height="22" rx="6" fill="#c8a06a" stroke="#6a4a26" stroke-width="3"/><path d="M850 542v76M1110 542v76" stroke="url(#' + p + 'steel)" stroke-width="10"/><path d="M880 220h220" stroke="url(#' + p + 'steel)" stroke-width="8" stroke-linecap="round"/>' + [920, 1000, 1080].map(function (x) { return '<path d="M' + x + ' 220v20c0 10-14 10-14 0" stroke="#5a6674" stroke-width="5" fill="none"/>'; }).join('') + '</g>' +
      hs('jacke', 'Rote Jacke am Haken', '<path d="M990 236c-40 6-60 30-66 70l-20 180h70l6-160 6 160h70l-20-180c-6-40-26-64-46-70Z" fill="#c8402f" stroke="#6a1a12" stroke-width="4"/><path d="M996 240v240" stroke="#6a1a12" stroke-width="3"/><rect x="940" y="380" width="40" height="34" rx="6" fill="#a8301f" stroke="#6a1a12" stroke-width="3"/>' +
        '<g data-if="!ausweis"><rect x="946" y="364" width="30" height="22" rx="3" fill="#fff" stroke="#3a4654" stroke-width="2"/><rect x="950" y="368" width="10" height="12" fill="#5ab4d8"/></g>') +
      hs('bankLade', 'Schublade unter der Bank', (f.bankLade ? '<rect x="900" y="548" width="160" height="34" fill="#2a1a0e"/><path d="M900 548h160l12 46H888Z" fill="#a8804a" stroke="#6a4a26" stroke-width="3"/><path d="M910 556h140l6 26H904Z" fill="#3a2414"/><g transform="rotate(-5 980 568)"><rect x="940" y="556" width="70" height="22" fill="#ffe36a" stroke="#c8a830" stroke-width="2"/></g>' : '') +
        '<g transform="translate(0 ' + (f.bankLade ? 46 : 0) + ')"><rect x="900" y="548" width="160" height="40" rx="4" fill="#c8a06a" stroke="#6a4a26" stroke-width="3"/><rect x="900" y="548" width="160" height="40" rx="4" fill="url(#tex-wood)"/><rect x="960" y="562" width="40" height="10" rx="5" fill="url(#' + p + 'steel)"/></g>') +
      hs('helm', 'Fahrradhelm auf der Bank', '<path d="M880 518c0-40 30-60 60-60s60 20 60 60Z" fill="#3ecf6e" stroke="#1a6a3a" stroke-width="4"/><path d="M900 488h80M910 470h60" stroke="#1a6a3a" stroke-width="4"/>'));
  }
  function sDusche() {
    var p = 's2-', f = F(), on = P().shower;
    var drops = '';
    if (on) for (var i = 0; i < 40; i++) drops += '<path d="M' + (450 + (i * 37) % 300) + ' ' + (200 + (i * 53) % 360) + 'v26" stroke="#9adfff" stroke-width="3" stroke-linecap="round" class="rain-drop" style="animation-delay:' + (-(i % 7) * 0.12) + 's"/>';
    return scene(p, 'Schleuse – Dekontaminationsdusche', '',
      labRoom(p, 'wandS') +
      hs('dusche', 'Dekontaminationsdusche',
        '<rect x="400" y="110" width="400" height="530" rx="14" fill="#2a3a4a" stroke="#5a6674" stroke-width="6"/>' +
        '<g fill="url(#' + p + 'steel)">' + [470, 560, 650, 740].map(function (x) { return '<rect x="' + (x - 22) + '" y="130" width="44" height="22" rx="8"/><circle cx="' + x + '" cy="160" r="12"/>'; }).join('') + '</g>' +
        '<g data-if="suit"><g transform="translate(600 420)"><ellipse cx="0" cy="-160" rx="46" ry="50" fill="#d8f4ff" opacity=".85" stroke="#9a9a90" stroke-width="4"/><path d="M-60-110h120l14 260H-74Z" fill="#f4f4f0" stroke="#9a9a90" stroke-width="4"/><path d="M-60-100-110 60M60-100 110 60" stroke="#f4f4f0" stroke-width="34" stroke-linecap="round"/><path d="M-50-60h100" stroke="#f2c230" stroke-width="14"/></g></g>' +
        drops +
        '<rect x="400" y="110" width="400" height="530" rx="14" fill="url(#' + p + 'glass)" stroke="#5a6674" stroke-width="6"/><path d="M430 140l90 470M540 140l40 220" stroke="#fff" stroke-opacity=".35" stroke-width="10"/>' +
        '<rect x="590" y="110" width="20" height="530" fill="#5a6674" opacity=".6"/>') +
      hs('steuerung', 'Steuerpult der Dusche',
        '<rect x="860" y="260" width="200" height="280" rx="16" fill="url(#' + p + 'steel)" stroke="#3a4654" stroke-width="4"/><rect x="880" y="280" width="160" height="70" rx="8" fill="url(#' + p + 'screen)"/>' +
        screenText(960, 322, [f.decon ? 'FERTIG' : 'BEREIT'], f.decon ? '#5ee6a8' : '#5ef0ff', 22).replace('x="960"', 'x="960" text-anchor="middle"') +
        SIMON_COL.map(function (c, i) { return '<circle cx="' + (920 + (i % 2) * 80) + '" cy="' + (400 + Math.floor(i / 2) * 70) + '" r="26" fill="' + c + '" stroke="#1a222c" stroke-width="4"/><circle cx="' + (912 + (i % 2) * 80) + '" cy="' + (392 + Math.floor(i / 2) * 70) + '" r="8" fill="#fff" opacity=".4"/>'; }).join('')) +
      // Ablauf / Bodengitter
      '<g pointer-events="none"><rect x="440" y="600" width="320" height="30" rx="6" fill="#3a4654"/>' + [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { return '<rect x="' + (456 + i * 38) + '" y="606" width="24" height="18" rx="3" fill="#1a222c"/>'; }).join('') + '</g>' +
      // Handtücher
      hs('regal', 'Regal mit Handtüchern', '<rect x="120" y="300" width="200" height="16" rx="4" fill="url(#' + p + 'steel)"/><rect x="120" y="420" width="200" height="16" rx="4" fill="url(#' + p + 'steel)"/>' +
        '<g><rect x="134" y="250" width="80" height="50" rx="8" fill="#f4f4f0" stroke="#c8c8c0" stroke-width="3"/><rect x="224" y="262" width="80" height="38" rx="8" fill="#9adfff" stroke="#5ab4d8" stroke-width="3"/><rect x="140" y="374" width="160" height="46" rx="8" fill="#f4f4f0" stroke="#c8c8c0" stroke-width="3"/></g>'));
  }
  function sAussen() {
    var p = 's3-', f = F();
    var r = A.rng(5), stars = '';
    for (var i = 0; i < 30; i++) stars += '<circle cx="' + (420 + r() * 360).toFixed(0) + '" cy="' + (150 + r() * 120).toFixed(0) + '" r="' + (0.8 + r() * 1.4).toFixed(1) + '" fill="#fff" opacity=".8"/>';
    return scene(p, 'Schleuse – Außentür', '<linearGradient id="s3-night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#06102a"/><stop offset="1" stop-color="#1a3a5a"/></linearGradient>' +
      '<linearGradient id="s3-aur" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5ee6a8" stop-opacity="0"/><stop offset=".5" stop-color="#5ee6a8" stop-opacity=".7"/><stop offset="1" stop-color="#a86aff" stop-opacity="0"/></linearGradient>',
      labRoom(p, 'wandS') +
      hs('aussentuer', 'Außentür mit Fenster',
        '<rect x="380" y="120" width="440" height="520" rx="10" fill="url(#' + p + 'steel)" stroke="#3a4654" stroke-width="5"/>' +
        '<rect x="420" y="150" width="360" height="200" rx="16" fill="url(#s3-night)"/>' + stars +
        '<path d="M420 230c80-40 200 20 360-40v40c-140 50-260-10-360 30Z" fill="url(#s3-aur)" class="glow-pulse"/>' +
        '<path d="M420 350l70-90 50 50 80-110 90 100 70-60v110Z" fill="#e8f0f8"/><path d="M420 350l70-90 50 50 80-110 90 100 70-60" stroke="#9ab0c8" stroke-width="3" fill="none"/>' +
        '<rect x="420" y="150" width="360" height="200" rx="16" fill="url(#' + p + 'glass)" stroke="#3a4654" stroke-width="6"/>' +
        '<rect x="720" y="420" width="70" height="18" rx="9" fill="#3a4654"/><text x="600" y="520" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="900" font-size="26" fill="#3a4654" opacity=".6">AUSSEN</text>') +
      // Ablage mit Reagenzglasständer
      '<g pointer-events="none" filter="url(#' + p + 'sh)"><rect x="70" y="420" width="280" height="18" rx="4" fill="url(#' + p + 'steel)" stroke="#3a4654" stroke-width="3"/><path d="M100 438l30 40M320 438l-30 40" stroke="#5a6674" stroke-width="8"/>' +
        '<rect x="96" y="300" width="228" height="16" rx="4" fill="#eef3f7" stroke="#5a6674" stroke-width="3"/><rect x="96" y="396" width="228" height="24" rx="4" fill="#eef3f7" stroke="#5a6674" stroke-width="3"/><path d="M104 316v80M316 316v80" stroke="#5a6674" stroke-width="5"/></g>' +
      TUBES.map(function (t, i) { return hs('tubeR-' + i, t[0] + 'es Röhrchen im Ständer', tube(134 + i * 50, 220, 196, t[2], t[1], 30) + '<g stroke="#3a4654" stroke-width="1.5">' + [1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (k) { return '<path d="M' + (126 + i * 50) + ' ' + (416 - k * 19.6) + 'h' + (k === 5 ? 14 : 7) + '"/>'; }).join('') + '</g>'); }).join('') +
      // Feuerlöscher
      hs('loescher', 'Feuerlöscher', '<rect x="960" y="380" width="70" height="200" rx="30" fill="#d63a2f" stroke="#6a1a12" stroke-width="4"/><rect x="980" y="350" width="30" height="34" rx="6" fill="#2a2f38"/><path d="M1010 360c30 0 40 30 40 70" stroke="#2a2f38" stroke-width="8" fill="none" stroke-linecap="round"/><rect x="972" y="430" width="46" height="60" rx="6" fill="#fff" opacity=".85"/>') +
      // Fußmatte
      '<g pointer-events="none"><path d="M420 650h360l40 40H380Z" fill="#3a4654"/><text x="600" y="680" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="900" font-size="20" fill="#8a96a4">WILLKOMMEN</text></g>');
  }
  function simon() {
    var pos = 0, busy = false, shown = false;
    var html = '<div class="pz"><p>Das Dusch-Programm startet nur mit der richtigen Farbfolge. Drück „Vorspielen“ und merk dir, welche Knöpfe aufleuchten – dann tippe sie nach.</p>' +
      '<div class="simon" role="group" aria-label="Farbknöpfe">' + SIMON_COL.map(function (c, i) { return '<button type="button" class="simon-b" data-c="' + i + '" style="--c:' + c + '" aria-label="' + SIMON_NAME[i] + '"></button>'; }).join('') + '</div>' +
      '<div class="simon-row"><button class="btn small" type="button" data-play data-focus><svg class="i"><use href="#i-play"/></svg><span>Vorspielen</span></button><span class="simon-prog" aria-live="polite"></span></div>' +
      A.pzHelpHtml(false) + '<div class="pz-status" aria-live="polite"></div></div>';
    A.openModal('Steuerpult der Dusche', html, {
      onOpen: function (b) {
        var prog = function () { A.$('.simon-prog', b).textContent = pos + ' von ' + SIMON.length; };
        var flash = function (i, cb) { var n = A.$('[data-c="' + i + '"]', b); n.classList.add('on'); A.tone(330 + i * 110, 0.3, 'sine', 0.09); setTimeout(function () { n.classList.remove('on'); if (cb) cb(); }, 420); };
        var play = function () {
          if (busy) return; busy = true; pos = 0; prog(); A.status('Gut aufpassen …');
          var k = 0; (function step() { if (k >= SIMON.length) { busy = false; shown = true; A.status('Jetzt du!'); return; } flash(SIMON[k++], function () { setTimeout(step, 160); }); })();
        };
        prog();
        A.pzHelp(b, 'simon', 'Drück „Vorspielen“. Die Knöpfe leuchten nacheinander auf – du musst sie in genau dieser Reihenfolge antippen. Es sind fünf Farben.', function () {
          return { node: A.$('[data-c="' + SIMON[pos] + '"]', b), text: 'Als Nächstes: ' + SIMON_NAME[SIMON[pos]] + '.' };
        });
        b.addEventListener('click', function (e) {
          if (e.target.closest('[data-play]')) { play(); return; }
          var t = e.target.closest('[data-c]'); if (!t || busy) return;
          var c = +t.getAttribute('data-c'); flash(c);
          if (c === SIMON[pos]) { pos++; prog(); if (pos >= SIMON.length) A.solved('Richtig! Das Programm startet.', function () { decon(); }); else A.status(''); }
          else { pos = 0; prog(); A.wrong(shown ? 'Falsche Farbe – noch einmal von vorn.' : 'Drück zuerst „Vorspielen“.'); }
        });
      }
    });
  }
  function decon() {
    P().shower = true; A.save(); A.renderRoom(null); A.sfx.water(); A.say('Sprüh! Ein feiner Nebel hüllt dich ein …');
    setTimeout(function () { P().shower = false; F().decon = true; A.save(); A.renderRoom(null); A.sfx.ok(); A.say('Dekontamination abgeschlossen. Die Anzeige über der Innentür springt auf OK.'); }, 2200);
  }
  function actS(id, n) {
    var f = F(), sel = A.sel;
    switch (id) {
      case 'wandS': if (sel) return A.useFail(); A.say('Glatte, weiße Wände. Mit den Pfeilen drehst du dich in der Schleuse um.'); return;
      case 'anzeige': if (sel) return A.useFail(); A.say(f.decon ? 'DEKON: OK – du darfst ins Labor.' : 'DEKON: AUSSTEHEND. Ohne Dekontamination bleibt die Labortür zu.'); return;
      case 'innentuer': if (sel === 'ausweis') return actS('leser'); if (sel) return A.useFail(); A.say('Eine schwere Schiebetür. Daneben ist ein Kartenleser.'); return;
      case 'leser':
        if (sel === 'ausweis') {
          if (!f.decon) { A.sfx.err(); A.unsel(); A.say('Piiiep! Der Leser blinkt rot: „Erst Dekontamination!“'); return; }
          A.take('ausweis'); A.openDoor('doorL1'); return;
        }
        if (sel) return A.useFail();
        A.say('Ein Kartenleser. Hier brauchst du einen Ausweis.'); return;
      case 'spind': if (sel) return A.useFail(); A.say(n === 0 ? 'Spind 1: Darin nur ein Paar alte Turnschuhe.' : 'Spind 3: Laborkittel – leider viel zu groß.'); return;
      case 'spind2':
        if (sel) return A.useFail();
        if (f.spind) { if (!f.anzug) { f.anzug = true; A.update(); A.give('anzug'); A.say('Ein Schutzanzug mit Helm. Genau das Richtige für die Dusche!'); return; } A.say('Der Spind ist leer.'); return; }
        A.codepad({
          key: 'spind', title: 'Tastenschloss an Spind 2', intro: 'Ein Tastenschloss mit vier Stellen.', code: '3715', okMsg: 'Piep! Die Spindtür springt auf.',
          idea: function () { return A.S.notes.indexOf('roehrchen') >= 0 ? 'Der Merkzettel zeigt die Farben Rot, Grün, Blau, Gelb. Im Röhrchenständer an der Außentür siehst du, wie hoch die Flüssigkeit in jedem Röhrchen steht.' : 'Wer sich seinen Spind-Code merken muss, schreibt ihn irgendwo auf. Schau mal bei der Bank nach.'; },
          done: function () { f.spind = true; A.save(); A.renderRoom(null); A.say('Im Spind hängt ein Schutzanzug.'); }
        });
        return;
      case 'bankLade':
        if (sel) return A.useFail();
        if (!f.bankLade) { f.bankLade = true; A.save(); A.tone(220, 0.15, 'sawtooth', 0.03, 0, 160); A.renderRoom(null); A.say('Du ziehst die Schublade unter der Bank auf. Darin liegt ein gelber Merkzettel.'); return; }
        A.inspect({
          title: 'Merkzettel', intro: 'Ein gelber Zettel aus der Schublade. Auf beiden Seiten steht etwas.', flipLabel: 'Zettel umdrehen',
          sides: [{ label: 'Vorderseite', svg: '<svg viewBox="0 0 400 280" aria-hidden="true"><rect x="30" y="20" width="340" height="240" fill="#ffe36a" stroke="#c8a830" stroke-width="3"/><g font-family="Fraunces, Georgia, serif" font-style="italic" fill="#3a2a08"><text x="60" y="80" font-size="24">Spind 2 – mein Code:</text><text x="60" y="130" font-size="20">so hoch wie die Röhrchen</text><text x="60" y="160" font-size="20">im Ständer an der Außentür.</text><text x="60" y="220" font-size="18">Reihenfolge: siehe Rückseite!</text></g></svg>' },
            { label: 'Rückseite: vier Farbpunkte.', svg: '<svg viewBox="0 0 400 280" aria-hidden="true"><rect x="30" y="20" width="340" height="240" fill="#ffe36a" stroke="#c8a830" stroke-width="3"/>' + ['#e84a4a', '#3ecf6e', '#3b8cff', '#ffc43d'].map(function (c, i) { return '<circle cx="' + (95 + i * 70) + '" cy="140" r="24" fill="' + c + '" stroke="#3a2a08" stroke-width="3"/>' + (i < 3 ? '<path d="M' + (123 + i * 70) + ' 140h14" stroke="#3a2a08" stroke-width="4"/>' : ''); }).join('') + '</svg>' }],
          onSide: function (k) { if (k === 1) A.addNote('farbcode'); }
        });
        return;
      case 'jacke':
        if (sel) return A.useFail();
        if (!f.ausweis) { f.ausweis = true; A.update(); A.give('ausweis'); A.say('In der Jackentasche steckt ein Ausweis: „Besucher – Forschungsstation Polarstern“.'); return; }
        A.say('Eine dicke rote Jacke.'); return;
      case 'helm': if (sel) return A.useFail(); A.say('Ein Fahrradhelm. Wer fährt denn hier oben Fahrrad?'); return;
      case 'tubeR': if (sel) return A.useFail(); A.addNote('roehrchen'); A.sfx.look(); A.say(TUBES[n][0] + 'es Röhrchen: Die Flüssigkeit steht genau bei ' + TUBES[n][2] + '.' + (n === 3 ? '' : '')); return;
      case 'dusche':
        if (sel === 'anzug') { A.take('anzug'); f.suit = true; A.update(); A.sfx.ok(); A.say('Du schlüpfst in den Schutzanzug und stellst dich in die Dusche. Jetzt das Programm starten!'); return; }
        if (sel) return A.useFail();
        A.say(f.suit ? 'Du stehst im Anzug bereit. Starte das Programm am Steuerpult.' : 'Eine Dekontaminationsdusche. In normaler Kleidung? Lieber nicht – dafür gibt es Schutzanzüge.'); return;
      case 'steuerung':
        if (sel) return A.useFail();
        if (f.decon) { A.say('Das Programm ist fertig.'); return; }
        if (!f.suit) { A.sfx.err(); A.say('Das Display blinkt: „Bitte zuerst Schutzanzug anlegen.“'); return; }
        simon(); return;
      case 'regal': if (sel) return A.useFail(); A.say('Frische Handtücher. Flauschig!'); return;
      case 'aussentuer': if (sel) return A.useFail(); A.say('Draußen tobt der Schnee über die Berge. Am Himmel tanzt ein grünes Nordlicht. Da willst du jetzt nicht hin.'); return;
      case 'loescher': if (sel) return A.useFail(); A.say('Ein Feuerlöscher. Hoffentlich brauchst du den nicht.'); return;
    }
  }
  function hintS(f, seen) {
    if (!f.suit) {
      if (!f.spind) {
        if (!seen('farbcode')) return f.bankLade ? ['merk2', 'In der Schublade liegt ein Merkzettel.', 'Tippe die offene Schublade an und dreh den Zettel um.'] : ['merk', 'Spind 2 hat ein Tastenschloss. Vielleicht hat sich jemand den Code notiert.', 'Unter der Bank bei den Spinden ist eine Schublade. Zieh sie auf.'];
        return seen('roehrchen') ? ['spind2', 'Der Zettel gibt die Farbreihenfolge, die Röhrchen die Zahlen.', 'Rot 3, Grün 7, Blau 1, Gelb 5: Tippe 3715 in das Schloss von Spind 2.'] : ['spind', 'Die Röhrchen stehen im Ständer an der Außentür.', 'Tippe die Röhrchen an: Rot 3, Grün 7, Blau 1, Gelb 5. Der Code ist 3715.'];
      }
      if (!f.anzug) return ['anzug', 'Spind 2 ist offen.', 'Tippe in den offenen Spind und nimm den Schutzanzug.'];
      return ['suit', 'Für die Dusche brauchst du Schutzkleidung.', 'Wähle den Schutzanzug und tippe auf die Dusche.'];
    }
    if (!f.decon) return ['simon', 'Am Steuerpult der Dusche wird eine Farbfolge abgefragt.', 'Tippe aufs Steuerpult, drück „Vorspielen“ und tippe die Farben nach: Blau, Rot, Gelb, Grün, Blau.'];
    if (!f.ausweis && !A.has('ausweis')) return ['ausweis', 'Für die Labortür brauchst du einen Ausweis. Vielleicht hat jemand seinen vergessen.', 'Schau in die Tasche der roten Jacke bei den Spinden.'];
    return ['door', 'Dekontamination erledigt.', 'Wähle den Ausweis und tippe auf den Kartenleser neben der Innentür.'];
  }

  /* ================= Level 2: Das Genlabor ================= */
  var DNA_SHOW = 'ATTGC', DNA_SOL = 'TAACG', BASES = ['A', 'C', 'G', 'T'];
  var BASE_COL = { A: '#e84a4a', T: '#ffc43d', C: '#3b8cff', G: '#3ecf6e' };
  function helix(x, y, h, n) {
    var s = '';
    for (var i = 0; i <= n; i++) {
      var t = i / n, yy = y + t * h, ph = t * Math.PI * 3, a = Math.sin(ph) * 40, b = -a;
      s += '<path d="M' + (x + a).toFixed(1) + ' ' + yy.toFixed(1) + 'L' + (x + b).toFixed(1) + ' ' + yy.toFixed(1) + '" stroke="' + ['#e84a4a', '#3b8cff', '#3ecf6e', '#ffc43d'][i % 4] + '" stroke-width="5" opacity="' + (0.5 + Math.abs(Math.cos(ph)) * 0.5).toFixed(2) + '"/>';
    }
    var l = '', r = '';
    for (var j = 0; j <= 40; j++) { var t2 = j / 40, y2 = y + t2 * h, ph2 = t2 * Math.PI * 3; l += (j ? 'L' : 'M') + (x + Math.sin(ph2) * 40).toFixed(1) + ' ' + y2.toFixed(1); r += (j ? 'L' : 'M') + (x - Math.sin(ph2) * 40).toFixed(1) + ' ' + y2.toFixed(1); }
    return s + '<path d="' + l + '" stroke="#5ef0ff" stroke-width="6" fill="none"/><path d="' + r + '" stroke="#a86aff" stroke-width="6" fill="none"/>';
  }
  function gMikro() {
    var p = 'g0-', f = F();
    return scene(p, 'Genlabor – Mikroskop', '',
      labRoom(p, 'wandG') +
      // Plakat Basenpaare
      hs('poster', 'Plakat: Basenpaare', '<rect x="80" y="110" width="250" height="320" rx="10" fill="#fbfdff" stroke="#9aa8b6" stroke-width="4"/><text x="205" y="150" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="900" font-size="22" fill="#3a4654">BASENPAARE</text>' +
        helix(150, 175, 230, 16) +
        '<g font-family="Nunito, sans-serif" font-weight="900" font-size="30"><text x="214" y="230" fill="' + BASE_COL.A + '">A</text><text x="246" y="230" fill="#3a4654">–</text><text x="270" y="230" fill="' + BASE_COL.T + '">T</text>' +
        '<text x="214" y="300" fill="' + BASE_COL.C + '">C</text><text x="246" y="300" fill="#3a4654">–</text><text x="270" y="300" fill="' + BASE_COL.G + '">G</text></g>' +
        '<text x="250" y="370" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="800" font-size="15" fill="#3a4654">Jede Base hat</text><text x="250" y="390" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="800" font-size="15" fill="#3a4654">genau einen Partner.</text>') +
      // Werkbank
      '<g filter="url(#' + p + 'sh)" pointer-events="none"><rect x="360" y="470" width="760" height="30" rx="6" fill="#eef3f7" stroke="#9aa8b6" stroke-width="3"/><rect x="380" y="500" width="720" height="130" fill="#b8c4d0" stroke="#7a8896" stroke-width="3"/>' + [0, 1, 2].map(function (i) { return '<rect x="' + (400 + i * 240) + '" y="520" width="200" height="90" rx="6" fill="#c8d2dc" stroke="#7a8896" stroke-width="3"/><rect x="' + (480 + i * 240) + '" y="560" width="40" height="8" rx="4" fill="#5a6674"/>'; }).join('') + '</g>' +
      hs('mikroskop', 'Mikroskop',
        '<g filter="url(#' + p + 'sh)"><path d="M560 470h160l-20-30H580Z" fill="#3a4654"/><path d="M640 440V280" stroke="#3a4654" stroke-width="30" stroke-linecap="round"/><path d="M600 300l70-120" stroke="url(#' + p + 'steel)" stroke-width="44" stroke-linecap="round"/><rect x="650" y="150" width="44" height="40" rx="8" fill="#2a323c" transform="rotate(30 672 170)"/>' +
        '<rect x="560" y="380" width="120" height="16" rx="4" fill="#5a6674"/><path d="M600 340v40" stroke="#5a6674" stroke-width="16"/><circle cx="660" cy="360" r="18" fill="#9aa4b2" stroke="#3a4654" stroke-width="4"/><rect x="580" y="370" width="70" height="8" fill="#bfe9ff"/></g>') +
      // Monitor
      hs('monitor', 'Bildschirm', '<rect x="820" y="250" width="240" height="160" rx="10" fill="#2a323c"/><rect x="834" y="264" width="212" height="132" rx="6" fill="url(#' + p + 'screen)"/>' + screenText(848, 296, ['PROBE 7', 'STATUS:', f.probeOk ? 'GETRENNT' : 'GEFROREN'], '#5ef0ff', 20) + '<path d="M940 410v40M900 460h80" stroke="#2a323c" stroke-width="12"/>') +
      // Pipetten
      '<g pointer-events="none">' + [0, 1, 2].map(function (i) { return '<path d="M' + (420 + i * 30) + ' 470v-110" stroke="#9aa4b2" stroke-width="10" stroke-linecap="round"/><rect x="' + (412 + i * 30) + '' + '" y="330" width="16" height="30" rx="6" fill="' + ['#e84a4a', '#3b8cff', '#3ecf6e'][i] + '"/>'; }).join('') + '</g>');
  }
  function gKuehl() {
    var p = 'g1-', f = F();
    return scene(p, 'Genlabor – Probenkühlschrank', '',
      labRoom(p, 'wandG') +
      hs('kuehl', 'Probenkühlschrank mit Buchstabenschloss',
        '<g filter="url(#' + p + 'sh)"><rect x="380" y="110" width="440" height="520" rx="16" fill="url(#' + p + 'steel)" stroke="#3a4654" stroke-width="5"/></g>' +
        '<rect x="410" y="140" width="380" height="400" rx="10" fill="' + (f.kuehl ? '#0e2a3a' : 'url(#' + p + 'glass)') + '" stroke="#3a4654" stroke-width="4"/>' +
        '<g opacity=".9">' + [0, 1, 2].map(function (r) { return '<rect x="420" y="' + (230 + r * 110) + '" width="360" height="8" fill="#9aa8b6"/>' + [0, 1, 2, 3, 4, 5].map(function (c) { return (r === 1 && c === 2 && f.probe) ? '' : tube(460 + c * 56, 170 + r * 110, 58, 6, ['#e84a4a', '#3b8cff', '#3ecf6e', '#a86aff', '#ffc43d', '#5ef0ff'][(c + r * 2) % 6], 22); }).join(''); }).join('') + '</g>' +
        '<g data-if="!kuehl"><g fill="#fff" opacity=".7">' + [[430, 160], [520, 200], [700, 170], [760, 300], [450, 480], [640, 500]].map(function (q) { return '<path d="M' + q[0] + ' ' + q[1] + 'l6 14 14 6-14 6-6 14-6-14-14-6 14-6Z"/>'; }).join('') + '</g>' +
        '<rect x="500" y="556" width="200" height="56" rx="10" fill="#2a323c"/>' + [0, 1, 2, 3, 4].map(function (i) { return '<rect x="' + (510 + i * 38) + '" y="566" width="30" height="36" rx="5" fill="#0a1a26" stroke="#5ef0ff" stroke-width="2"/>'; }).join('') + '</g>' +
        '<g data-if="kuehl&!probe"><circle cx="572" cy="375" r="40" fill="url(#' + p + 'cyan)" class="glow-pulse"/></g>') +
      hs('frost', 'Warnschild', '<rect x="880" y="160" width="200" height="120" rx="10" fill="#3b8cff"/><g stroke="#fff" stroke-width="6" stroke-linecap="round"><path d="M980 180v80M945 200l70 40M945 240l70-40"/></g><text x="980" y="300" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="900" font-size="18" fill="#3a4654">-80 °C</text>') +
      hs('pflanze', 'Topfpflanze', '<path d="M920 640l14-90h92l14 90Z" fill="#c8603a" stroke="#6a2a14" stroke-width="4"/><g fill="#3ecf6e" stroke="#1a6a3a" stroke-width="3"><path d="M980 550c-40-60-80-70-110-60 30 10 70 40 110 60Z"/><path d="M980 550c20-80 60-110 100-110-30 30-60 70-100 110Z"/><path d="M980 550c0-60 0-100 10-150 20 50 10 100-10 150Z"/></g>'));
  }
  function gZentri() {
    var p = 'g2-', f = F();
    return scene(p, 'Genlabor – Zentrifuge', '',
      labRoom(p, 'wandG') +
      '<g filter="url(#' + p + 'sh)" pointer-events="none"><rect x="200" y="470" width="800" height="30" rx="6" fill="#eef3f7" stroke="#9aa8b6" stroke-width="3"/><rect x="220" y="500" width="760" height="130" fill="#b8c4d0" stroke="#7a8896" stroke-width="3"/></g>' +
      hs('zentrifuge', 'Zentrifuge',
        '<g filter="url(#' + p + 'sh)"><path d="M420 470c0-140 60-200 180-200s180 60 180 200Z" fill="url(#' + p + 'steel)" stroke="#3a4654" stroke-width="5"/><ellipse cx="600" cy="300" rx="150" ry="40" fill="#2a323c"/>' +
        '<g class="' + (P().spinning ? 'zf-run' : '') + '"><ellipse cx="600" cy="300" rx="120" ry="30" fill="#5a6674"/>' + [0, 1, 2, 3, 4, 5].map(function (k) { var a = k * Math.PI / 3; return '<ellipse cx="' + (600 + Math.cos(a) * 90).toFixed(0) + '" cy="' + (300 + Math.sin(a) * 22).toFixed(0) + '" rx="12" ry="6" fill="#1a222c"/>'; }).join('') + '</g>' +
        '<rect x="520" y="390" width="160" height="40" rx="8" fill="url(#' + p + 'screen)"/>' + screenText(600, 418, [f.spun ? 'FERTIG' : '0000 U/min'], f.spun ? '#5ee6a8' : '#5ef0ff', 18).replace('x="600"', 'x="600" text-anchor="middle"') + '</g>') +
      hs('staender', 'Ständer mit Röhrchen',
        '<rect x="800" y="420" width="160" height="50" rx="6" fill="#3b8cff" stroke="#1a3a6a" stroke-width="3"/>' +
        '<g data-if="!wasser">' + tube(840, 340, 110, 7, '#9adfff', 24) + tube(880, 340, 110, 7, '#9adfff', 24) + '</g>' + tube(920, 340, 110, 0, '#9adfff', 24)) +
      hs('waage', 'Schild an der Zentrifuge', '<rect x="250" y="250" width="140" height="150" rx="10" fill="#fff" stroke="#9aa8b6" stroke-width="3"/><text x="320" y="282" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="900" font-size="15" fill="#c8402f">ACHTUNG!</text>' +
        '<g transform="translate(320 340)"><circle r="40" fill="none" stroke="#3a4654" stroke-width="3"/>' + [0, 2, 4].map(function (k) { var a = k * Math.PI / 3 - Math.PI / 2; return '<circle cx="' + (Math.cos(a) * 28).toFixed(1) + '" cy="' + (Math.sin(a) * 28).toFixed(1) + '" r="8" fill="#3b8cff"/>'; }).join('') + '</g><text x="320" y="396" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="800" font-size="12" fill="#3a4654">immer ausbalancieren</text>'));
  }
  function gAnalyse() {
    var p = 'g3-', f = F();
    return scene(p, 'Genlabor – Analysegerät und Tür', '',
      labRoom(p, 'wandG') +
      '<rect x="700" y="120" width="320" height="520" fill="#2a323c" pointer-events="none"/>' + stripes(690, 100, 340, 22, p + 'st') +
      '<g data-if="doorL2" pointer-events="none"><rect x="716" y="136" width="288" height="504" fill="#200a0a"/><rect x="716" y="136" width="288" height="504" fill="url(#' + p + 'red)"/></g>' +
      hs('tuerG', 'Tür zum Kontrollraum', '<g' + (f.doorL2 ? ' style="transform:translateY(-480px)"' : '') + ' class="slide-up"><rect x="716" y="136" width="288" height="504" fill="url(#' + p + 'steel)" stroke="#3a4654" stroke-width="4"/>' +
        '<g stroke="#3a4654" stroke-width="3" opacity=".5"><path d="M716 260h288M716 390h288M716 520h288"/></g><text x="860" y="350" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="900" font-size="26" fill="#3a4654" opacity=".6">KONTROLLRAUM</text></g>') +
      hs('analyse', 'Analysegerät',
        '<g filter="url(#' + p + 'sh)"><rect x="140" y="260" width="440" height="370" rx="20" fill="url(#' + p + 'panel)" stroke="#5a6674" stroke-width="5"/></g>' +
        '<rect x="180" y="290" width="360" height="170" rx="10" fill="url(#' + p + 'screen)"/>' +
        (f.doorL2 ? screenText(200, 330, ['ANALYSE OK', 'PROBE 7: GESUND', 'TÜR: OFFEN'], '#5ee6a8', 22) : screenText(200, 330, ['PROBE EINLEGEN', 'Nur getrennte', 'Proben!'], '#5ef0ff', 22)) +
        '<rect x="300" y="490" width="120" height="70" rx="10" fill="#2a323c"/><ellipse cx="360" cy="500" rx="40" ry="10" fill="#0a1a26"/>' +
        (f.probeIn ? tube(360, 440, 70, 6, '#ff5ab4', 22) : '') +
        '<circle cx="480" cy="520" r="18" fill="' + (f.doorL2 ? '#5ee6a8' : '#ff4a4a') + '" class="glow-pulse"/>'));
  }
  function viewMikro() {
    var fo = P().focus == null ? 0 : P().focus, blur = Math.abs(fo - 3) * 4;
    var defs = '<filter id="vm-blur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="' + blur + '"/></filter>' +
      '<radialGradient id="vm-lens" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#f4fbff"/><stop offset=".8" stop-color="#cfe8f4"/><stop offset="1" stop-color="#5a8aa8"/></radialGradient>';
    var letters = DNA_SHOW.split('').map(function (c, i) { return '<g transform="translate(' + (420 + i * 90) + ' 400)"><circle r="34" fill="' + BASE_COL[c] + '" opacity=".35"/><text y="20" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="900" font-size="60" fill="#1a2a3a">' + c + '</text></g>'; }).join('');
    return A.vOpen('Blick durchs Mikroskop', defs) +
      '<g class="hs bg" data-hs="okular"><rect width="1200" height="800" fill="#05080c"/><circle cx="600" cy="400" r="330" fill="url(#vm-lens)"/>' +
      '<g filter="url(#vm-blur)"><path d="M330 400c60-40 120 40 180 0s120 40 180 0 120 40 180 0" stroke="#5ab4d8" stroke-width="10" fill="none" opacity=".5"/>' + letters + '</g>' +
      '<circle cx="600" cy="400" r="330" fill="none" stroke="#000" stroke-width="40" opacity=".5"/></g>' +
      A.hsx('fokus-0', 'Schärfe: Rad zurückdrehen', '<g transform="translate(110 400)"><circle r="70" fill="#2a323c" stroke="#5a6674" stroke-width="6"/><path d="M-30 0h60" stroke="#5ef0ff" stroke-width="12" stroke-linecap="round"/></g>') +
      A.hsx('fokus-1', 'Schärfe: Rad vordrehen', '<g transform="translate(1090 400)"><circle r="70" fill="#2a323c" stroke="#5a6674" stroke-width="6"/><path d="M-30 0h60M0-30v60" stroke="#5ef0ff" stroke-width="12" stroke-linecap="round"/></g>') +
      '<g pointer-events="none"><rect x="430" y="740" width="340" height="16" rx="8" fill="#2a323c"/><circle cx="' + (440 + fo * 53) + '" cy="748" r="14" fill="#5ef0ff"/><text x="600" y="724" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="900" font-size="22" fill="#9aa8b6">SCHÄRFE</text></g>' +
      A.vClose();
  }
  function zentri() {
    var slots = [-1, -1, -1, -1, -1, -1], tubes = ['probe', 'wasser', 'wasser'], next = 0;
    var html = '<div class="pz"><p>Sechs Halterungen. Du hast drei Röhrchen: deine Probe und zwei mit Wasser. Tippe die Halterungen an, um die Röhrchen einzusetzen. Dann starte die Zentrifuge.</p>' +
      '<div class="zf" role="group" aria-label="Halterungen der Zentrifuge">' + slots.map(function (x, k) { var a = k * 60 - 90; return '<button type="button" class="zf-s" data-z="' + k + '" style="--a:' + a + 'deg" aria-label="Halterung ' + (k + 1) + '"' + (k === 0 ? ' data-focus' : '') + '></button>'; }).join('') + '<span class="zf-hub"></span></div>' +
      '<div class="simon-row"><button class="btn small primary" type="button" data-go><svg class="i"><use href="#i-play"/></svg><span>Starten</span></button></div>' +
      A.pzHelpHtml(true) + '<div class="pz-status" aria-live="polite"></div></div>';
    A.openModal('Zentrifuge', html, {
      onOpen: function (b) {
        var paint = function () {
          A.$$('[data-z]', b).forEach(function (n, k) { var t = slots[k]; n.className = 'zf-s' + (t >= 0 ? ' ' + tubes[t] : ''); n.setAttribute('aria-label', 'Halterung ' + (k + 1) + (t >= 0 ? ': ' + (tubes[t] === 'probe' ? 'Probe' : 'Wasser') : ': leer')); });
          next = [0, 1, 2].filter(function (t) { return slots.indexOf(t) < 0; })[0]; if (next === undefined) next = -1;
        };
        paint();
        A.pzReset(b, function () { slots = [-1, -1, -1, -1, -1, -1]; paint(); });
        A.pzHelp(b, 'zentri', 'Eine Zentrifuge dreht sehr schnell. Wenn die Röhrchen nicht gleichmäßig verteilt sind, wackelt sie. Drei Röhrchen müssen ein gleichseitiges Dreieck bilden – wie auf dem Schild.', function () {
          var good = [0, 2, 4];
          for (var i = 0; i < 6; i++) if (slots[i] >= 0 && good.indexOf(i) < 0) return { node: A.$('[data-z="' + i + '"]', b), text: 'Dieses Röhrchen sitzt falsch – tippe es an, um es herauszunehmen.' };
          for (var j = 0; j < 3; j++) if (slots[good[j]] < 0) return { node: A.$('[data-z="' + good[j] + '"]', b), text: 'Setz hier ein Röhrchen ein.' };
          return { node: A.$('[data-go]', b), text: 'Jetzt starten!' };
        });
        b.addEventListener('click', function (e) {
          var z = e.target.closest('[data-z]');
          if (z) {
            var k = +z.getAttribute('data-z');
            if (slots[k] >= 0) slots[k] = -1; else if (next >= 0) slots[k] = next; else { A.status('Alle drei Röhrchen sind schon drin.'); return; }
            A.tone(800, 0.05, 'triangle', 0.05); paint(); A.status(''); return;
          }
          if (e.target.closest('[data-go]')) {
            var used = slots.filter(function (t) { return t >= 0; }).length;
            if (used < 3) { A.wrong('Setz zuerst alle drei Röhrchen ein.'); return; }
            var sx = 0, sy = 0; slots.forEach(function (t, k) { if (t >= 0) { sx += Math.cos(k * Math.PI / 3); sy += Math.sin(k * Math.PI / 3); } });
            if (Math.abs(sx) < 0.01 && Math.abs(sy) < 0.01) A.solved('Wuuuuummm – die Zentrifuge läuft ganz ruhig!', function () { spinDone(); });
            else { A.tone(90, 0.5, 'sawtooth', 0.06); A.wrong('Rumpel-rumpel! Die Zentrifuge wackelt und schaltet sich ab. Die Röhrchen sind nicht gleichmäßig verteilt.'); }
          }
        });
      }
    });
  }
  function spinDone() {
    P().spinning = true; A.save(); A.renderRoom(null); A.tone(200, 1.6, 'sawtooth', 0.03, 0, 900);
    setTimeout(function () { P().spinning = false; var f = F(); f.spun = true; f.probeOk = true; A.take('probe'); A.take('wasser'); A.give('probe2'); A.save(); A.renderRoom(null); A.say('Fertig! Deine Probe hat sich in schöne bunte Schichten getrennt.'); }, 1800);
  }
  function actG(id, n) {
    var f = F(), sel = A.sel;
    switch (id) {
      case 'wandG': if (sel) return A.useFail(); A.say('Das Genlabor. Mit den Pfeilen drehst du dich um.'); return;
      case 'poster': if (sel) return A.useFail(); A.addNote('basen'); A.say('A gehört immer zu T, und C gehört immer zu G. Jede Base hat genau einen Partner.'); return;
      case 'mikroskop': if (sel) return A.useFail(); A.goView('mikro'); return;
      case 'okular': if (sel) return A.useFail(); A.say((P().focus || 0) === 3 ? 'Gestochen scharf: A T T G C.' : 'Alles verschwommen. Dreh an den Rädern links und rechts.'); return;
      case 'fokus':
        if (sel) return A.useFail();
        var fo = A.clamp((P().focus || 0) + (n ? 1 : -1), 0, 6); P().focus = fo; A.save(); A.tone(600 + fo * 80, 0.05, 'triangle', 0.04); A.renderRoom(null);
        if (fo === 3) { A.addNote('strang'); A.sfx.ok(); A.say('Scharf! Auf dem Objektträger steht ein DNA-Strang: A T T G C.'); }
        else A.say(fo < 3 ? 'Noch zu unscharf – dreh weiter vor.' : 'Zu weit – jetzt wird es wieder unscharf.');
        return;
      case 'monitor': if (sel) return A.useFail(); A.say(f.probeOk ? 'Probe 7 ist getrennt. Jetzt ab ins Analysegerät!' : 'Probe 7 ist noch gefroren im Kühlschrank.'); return;
      case 'kuehl':
        if (sel) return A.useFail();
        if (f.kuehl) { if (!f.probe) { f.probe = true; A.renderRoom(null); A.give('probe'); A.say('Probe 7! Das Röhrchen ist eiskalt.'); return; } A.say('Viele andere Proben. Die brauchst du nicht.'); return; }
        A.wheels({
          key: 'dnaLock', count: 5, n: 4, title: 'DNA-Schloss am Kühlschrank', intro: 'Fünf Räder mit den Buchstaben A, C, G und T. Daneben: „Gib den Gegenstrang ein.“',
          render: function (v) { return '<span style="color:' + BASE_COL[BASES[v]] + '">' + BASES[v] + '</span>'; }, label: function (v) { return BASES[v]; },
          solution: DNA_SOL.split('').map(function (c) { return BASES.indexOf(c); }), okMsg: 'Zisch – die Kühlschranktür entriegelt sich!',
          idea: function () { var s = A.S.notes; return s.indexOf('strang') >= 0 ? 'Der Strang unter dem Mikroskop heißt A T T G C. Der Gegenstrang besteht aus den Partnern: A wird zu T, T zu A, G zu C, C zu G.' : 'Unter dem Mikroskop liegt ein DNA-Strang. Stell es scharf! Das Plakat neben dem Mikroskop zeigt dann, welche Buchstaben zusammengehören.'; },
          done: function () { f.kuehl = true; A.save(); A.renderRoom(null); A.say('Die Tür ist offen. In der Mitte leuchtet eine Probe mit einer 7.'); }
        });
        return;
      case 'frost': if (sel) return A.useFail(); A.say('Minus 80 Grad! Kälter als am Nordpol.'); return;
      case 'pflanze': if (sel) return A.useFail(); A.say('Eine Pflanze im Labor? Sie sieht ein bisschen zu grün aus …'); return;
      case 'staender':
        if (sel) return A.useFail();
        if (!f.wasser) { f.wasser = true; A.update(); A.give('wasser'); A.say('Zwei Röhrchen mit Wasser. Die nimmst du mit.'); return; }
        A.say('Ein leeres Röhrchen bleibt im Ständer.'); return;
      case 'waage': if (sel) return A.useFail(); A.addNote('balance'); A.say('„Achtung! Zentrifuge immer ausbalancieren.“ Darunter: drei Röhrchen im gleichen Abstand, wie ein Dreieck.'); return;
      case 'zentrifuge':
        if (f.spun) { if (sel) return A.useFail(); A.say('Die Zentrifuge hat ihre Arbeit getan.'); return; }
        if (sel === 'probe' || sel === 'wasser' || !sel) {
          if (!A.has('probe') || !A.has('wasser')) { A.unsel(); A.say(!A.has('probe') ? 'Was willst du schleudern? Deine Probe ist noch im Kühlschrank.' : 'Nur ein Röhrchen? Damit wackelt die Zentrifuge. Du brauchst Gegengewichte – vielleicht im Ständer?'); return; }
          A.unsel(); zentri(); return;
        }
        return A.useFail();
      case 'tuerG': if (sel) return A.useFail(); A.say(f.doorL2 ? 'Die Tür ist offen.' : 'Die Tür zum Kontrollraum. Das Analysegerät daneben steuert sie.'); return;
      case 'analyse':
        if (sel === 'probe2') { A.take('probe2'); f.probeIn = true; A.renderRoom(null); A.tone(500, 0.8, 'sine', 0.04, 0, 900); A.say('Das Gerät summt und analysiert …'); setTimeout(function () { A.renderRoom(null); A.openDoor('doorL2'); }, 1400); return; }
        if (sel === 'probe') { A.sfx.err(); A.unsel(); A.say('Das Display: „Nur getrennte Proben!“ – die Probe muss erst in die Zentrifuge.'); return; }
        if (sel) return A.useFail();
        A.say('Das Analysegerät. Auf dem Display steht: „Probe einlegen. Nur getrennte Proben!“'); return;
    }
  }
  function hintG(f, seen) {
    if (!f.kuehl) {
      if (!seen('strang')) return ['mikro', 'Unter dem Mikroskop liegt etwas.', 'Tippe auf das Mikroskop und dreh an den Rädern, bis das Bild scharf ist (Mitte der Skala).'];
      return seen('basen') ? ['dna2', 'Das Plakat zeigt die Partner: A–T und C–G.', 'Der Gegenstrang zu A T T G C ist T A A C G. Stelle das Kühlschrankschloss so ein.'] : ['dna', 'Am Plakat neben dem Mikroskop steht, welche Buchstaben Partner sind.', 'A↔T, C↔G. Aus A T T G C wird T A A C G – das ist der Code für den Kühlschrank.'];
    }
    if (!f.probe) return ['probe', 'Der Kühlschrank ist offen.', 'Tippe in den Kühlschrank und nimm Probe 7.'];
    if (!f.spun) {
      if (!f.wasser) return ['wasser', 'Eine Zentrifuge braucht Gegengewichte.', 'Nimm die Wasserröhrchen aus dem Ständer neben der Zentrifuge.'];
      return ['zentri', 'Die Probe muss in die Zentrifuge – gut ausbalanciert.', 'Tippe auf die Zentrifuge. Setz die drei Röhrchen in jede zweite Halterung (wie ein Dreieck) und starte.'];
    }
    return ['analyse', 'Die getrennte Probe kommt ins Analysegerät.', 'Wähle die getrennte Probe und tippe auf das Analysegerät neben der Tür.'];
  }

  /* ================= Level 3: Der Kontrollraum ================= */
  var SYMS = {
    blitz: '<path d="M13 2 4 14h7l-2 8 9-12h-7Z"/>',
    atom: '<circle cx="12" cy="12" r="2"/><ellipse cx="12" cy="12" rx="10" ry="4"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(-60 12 12)"/>',
    rad: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/><circle cx="12" cy="12" r="6.5"/>',
    tropfen: '<path d="M12 3c4 5 7 8.5 7 12a7 7 0 0 1-14 0c0-3.5 3-7 7-12Z"/>',
    flocke: '<path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 4l3 2 3-2M9 20l3-2 3 2"/>'
  };
  var SYM_KEYS = ['blitz', 'atom', 'rad', 'tropfen', 'flocke'], SYM_LBL = { blitz: 'Blitz', atom: 'Atom', rad: 'Zahnrad', tropfen: 'Tropfen', flocke: 'Schneeflocke' };
  function symI(k, col, size) { return '<svg viewBox="0 0 24 24" width="' + (size || 40) + '" height="' + (size || 40) + '" fill="none" stroke="' + (col || 'currentColor') + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + SYMS[k] + '</svg>'; }
  function symG(k, x, y, s, col) { return '<g transform="translate(' + (x - 12 * s) + ' ' + (y - 12 * s) + ') scale(' + s + ')" fill="none" stroke="' + col + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + SYMS[k] + '</g>'; }
  function kKern() {
    var p = 'k0-', f = F(), on = f.power;
    return scene(p, 'Kontrollraum – Energiekern', '<radialGradient id="k0-core" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffffff"/><stop offset=".3" stop-color="#5ef0ff"/><stop offset="1" stop-color="#0a4a6a" stop-opacity="0"/></radialGradient>',
      labRoom(p, 'wandK', { dim: !on }) +
      hs('kern', 'Energiekern hinter dickem Glas',
        '<rect x="340" y="110" width="520" height="420" rx="30" fill="#0a141e" stroke="#3a4654" stroke-width="10"/>' +
        '<g pointer-events="none"><path d="M600 130v380" stroke="#2a323c" stroke-width="40"/>' + [0, 1, 2].map(function (i) { return '<ellipse cx="600" cy="' + (220 + i * 100) + '" rx="120" ry="20" fill="none" stroke="' + (on ? '#5ef0ff' : '#2a3a4a') + '" stroke-width="8"' + (on ? ' class="glow-pulse"' : '') + '/>'; }).join('') +
        (on ? '<circle cx="600" cy="320" r="150" fill="url(#k0-core)" class="glow-pulse"/><circle cx="600" cy="320" r="40" fill="#fff"/>' : '<circle cx="600" cy="320" r="40" fill="#1a2a3a" stroke="#3a4654" stroke-width="6"/>') + '</g>' +
        '<rect x="340" y="110" width="520" height="420" rx="30" fill="url(#' + p + 'glass)" opacity=".5"/>') +
      hs('slot', 'Einschub für eine Energiezelle',
        '<rect x="520" y="550" width="160" height="70" rx="12" fill="url(#' + p + 'steel)" stroke="#3a4654" stroke-width="4"/><rect x="560" y="566" width="80" height="38" rx="6" fill="#0a141e"/>' +
        (on ? '<rect x="566" y="570" width="68" height="30" rx="5" fill="#5ef0ff" class="glow-pulse"/>' : '') + '<circle cx="660" cy="585" r="7" fill="' + (on ? '#5ee6a8' : '#ff4a4a') + '"/>') +
      // Rollwagen mit Klemmbrett (der Aufkleber klebt auf der Rückseite)
      '<g pointer-events="none" filter="url(#' + p + 'sh)"><rect x="880" y="430" width="200" height="16" rx="4" fill="url(#' + p + 'steel)" stroke="#3a4654" stroke-width="3"/><rect x="880" y="560" width="200" height="14" rx="4" fill="url(#' + p + 'steel)"/><path d="M892 446v170M1068 446v170" stroke="#5a6674" stroke-width="8"/><circle cx="894" cy="624" r="10" fill="#2a323c"/><circle cx="1066" cy="624" r="10" fill="#2a323c"/></g>' +
      hs('klemm', 'Klemmbrett auf dem Rollwagen', '<g transform="rotate(-8 980 410)"><rect x="920" y="370" width="120" height="66" rx="6" fill="#a8804a" stroke="#5a3a1e" stroke-width="3"/><rect x="930" y="378" width="100" height="52" fill="#fbfdff"/><rect x="960" y="364" width="40" height="14" rx="4" fill="url(#' + p + 'steel)"/><path d="M940 392h70M940 404h60M940 416h66" stroke="#9aa8b6" stroke-width="3"/></g>') +
      '<g pointer-events="none">' + [110, 1110].map(function (x) { return '<rect x="' + (x - 40) + '' + '" y="400" width="80" height="220" rx="10" fill="url(#' + p + 'steel)" stroke="#3a4654" stroke-width="3"/><path d="M' + x + ' 400V140" stroke="#5a6674" stroke-width="26"/>'; }).join('') + '</g>');
  }
  var BITS = [16, 8, 4, 2, 1], TARGET = 13;
  function kSchalt() {
    var p = 'k1-', f = F(), on = f.power;
    var sw = (P().bits || [0, 0, 0, 0, 0]);
    return scene(p, 'Kontrollraum – Schaltwand', '',
      labRoom(p, 'wandK', { dim: !on }) +
      hs('schalt', 'Schaltwand mit fünf Hebeln',
        '<rect x="300" y="140" width="600" height="440" rx="20" fill="url(#' + p + 'panel)" stroke="#5a6674" stroke-width="6"/><rect x="360" y="170" width="480" height="100" rx="12" fill="url(#' + p + 'screen)"/>' +
        screenText(600, 236, [on ? (f.cool ? 'KÜHLUNG: AN' : 'KÜHLUNG: AUS') : '— KEIN STROM —'], on ? (f.cool ? '#5ee6a8' : '#ff6a6a') : '#5a6674', 34).replace('x="600"', 'x="600" text-anchor="middle"') +
        BITS.map(function (v, i) { var x = 380 + i * 110, up = sw[i]; return '<g><rect x="' + (x - 26) + '" y="310" width="52" height="170" rx="26" fill="#2a323c"/><circle cx="' + x + '" cy="' + (up ? 340 : 450) + '" r="24" fill="' + (up ? '#5ee6a8' : '#9aa4b2') + '" stroke="#1a222c" stroke-width="4"/><text x="' + x + '" y="520" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="900" font-size="28" fill="#3a4654">' + v + '</text></g>'; }).join('')) +
      // Ablage mit Kaffeebecher, darunter ein Zettel
      '<g pointer-events="none" filter="url(#' + p + 'sh)"><rect x="940" y="430" width="200" height="16" rx="4" fill="url(#' + p + 'steel)" stroke="#3a4654" stroke-width="3"/><path d="M960 446l20 30M1120 446l-20 30" stroke="#5a6674" stroke-width="7"/></g>' +
      hs('plan', 'Zettel auf der Ablage', '<g transform="rotate(-6 1030 420)"><rect x="980" y="400" width="110" height="30" fill="#fbfdff" stroke="#9aa8b6" stroke-width="2"/><path d="M990 412h60M990 422h80" stroke="#3a4654" stroke-width="2"/></g>') +
      hs('tasse', 'Kaffeebecher', '<g transform="translate(' + (f.tasse ? -70 : 0) + ' 0)"><path d="M1006 430c-4-36-2-60 0-70h50c2 10 4 34 0 70Z" fill="#e84a4a" stroke="#6a1a12" stroke-width="3"/><path d="M1056 376c20 0 20 30 0 30" stroke="#6a1a12" stroke-width="6" fill="none"/><ellipse cx="1031" cy="362" rx="25" ry="5" fill="#3a2414"/><text x="1031" y="408" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="900" font-size="12" fill="#fff">PIXEL</text>' +
        (f.power && !f.tasse ? '<path d="M1022 350c-6-12 6-16 0-28M1040 350c-6-12 6-16 0-28" stroke="#fff" stroke-opacity=".5" stroke-width="3" fill="none"/>' : '') + '</g>') +
      hs('kabel', 'Kabelkanal', '<path d="M80 150v470M120 150v470M160 150v470" stroke="#3a4654" stroke-width="14"/><path d="M80 150v470" stroke="#e84a4a" stroke-width="6"/><path d="M120 150v470" stroke="#3b8cff" stroke-width="6"/><path d="M160 150v470" stroke="#ffc43d" stroke-width="6"/>'));
  }
  function kAusgang() {
    var p = 'k2-', f = F(), on = f.power;
    return scene(p, 'Kontrollraum – Notausgang', '',
      labRoom(p, 'wandK', { dim: !on }) +
      // Notausgang
      '<rect x="640" y="120" width="300" height="520" fill="#1a222c" pointer-events="none"/>' + stripes(630, 100, 320, 22, p + 'st') +
      '<g data-if="doorL3" pointer-events="none"><rect x="656" y="136" width="268" height="504" fill="#0a1a30"/><path d="M700 640V200M880 640V200" stroke="#8a96a4" stroke-width="10"/>' + [0, 1, 2, 3, 4, 5, 6].map(function (i) { return '<path d="M700 ' + (240 + i * 60) + 'H880" stroke="#8a96a4" stroke-width="8"/>'; }).join('') + '<circle cx="790" cy="150" r="30" fill="#fbf1d0" opacity=".8"/></g>' +
      hs('notaus', 'Notausgang', '<g class="slide-up"' + (f.doorL3 ? ' style="transform:translateY(-480px)"' : '') + '><rect x="656" y="136" width="268" height="504" fill="url(#' + p + 'steel)" stroke="#3a4654" stroke-width="4"/>' +
        '<rect x="700" y="200" width="180" height="70" rx="8" fill="#3ecf6e" stroke="#1a6a3a" stroke-width="3"/><rect x="812" y="212" width="40" height="46" rx="3" fill="none" stroke="#fff" stroke-width="5"/><path d="M724 235h62M766 217l20 18-20 18" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<rect x="690" y="400" width="200" height="22" rx="11" fill="#d63a2f"/></g>') +
      '<circle cx="980" cy="380" r="14" fill="' + (f.cool ? '#5ee6a8' : '#ff4a4a') + '" class="glow-pulse" pointer-events="none"/>' +
      // Werkzeugschrank
      hs('werkzeug', 'Werkzeugschrank mit Symbolschloss',
        '<g filter="url(#' + p + 'sh)"><rect x="140" y="220" width="260" height="400" rx="10" fill="#d63a2f" stroke="#6a1a12" stroke-width="5"/></g><path d="M270 220v400" stroke="#6a1a12" stroke-width="4"/>' +
        '<g data-if="!schrankK"><rect x="230" y="380" width="80" height="44" rx="8" fill="#2a2f38"/>' + [0, 1, 2].map(function (i) { return '<rect x="' + (238 + i * 24) + '" y="388" width="18" height="28" rx="3" fill="#0a141e" stroke="#5ef0ff" stroke-width="2"/>'; }).join('') + '</g>' +
        '<g data-if="schrankK"><rect x="146" y="226" width="248" height="388" fill="#2a1a14"/><rect x="150" y="300" width="240" height="10" fill="#6a4a3a"/><rect x="150" y="440" width="240" height="10" fill="#6a4a3a"/>' +
        '<g data-if="!zelle"><rect x="230" y="370" width="80" height="70" rx="10" fill="#2a323c" stroke="#5ef0ff" stroke-width="3"/><rect x="246" y="384" width="48" height="42" rx="6" fill="#5ef0ff" class="glow-pulse"/><rect x="258" y="360" width="24" height="12" rx="3" fill="#8a96a4"/></g>' +
        '<path d="M170 290l40-50M300 290l50-40M200 600h60" stroke="#9aa4b2" stroke-width="10" stroke-linecap="round"/></g>') +
      // Roboter Pixel
      hs('pixel', 'Roboter Pixel', robot(500, 470, 1, on)));
  }
  function robot(x, y, s, on) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><ellipse cx="0" cy="150" rx="70" ry="14" fill="#000" opacity=".3"/>' +
      '<rect x="-50" y="40" width="100" height="100" rx="20" fill="#eef3f7" stroke="#5a6674" stroke-width="4"/><circle cx="0" cy="90" r="18" fill="' + (on ? '#5ef0ff' : '#3a4654') + '"' + (on ? ' class="glow-pulse"' : '') + '/>' +
      '<rect x="-60" y="-50" width="120" height="86" rx="26" fill="#eef3f7" stroke="#5a6674" stroke-width="4"/><rect x="-46" y="-36" width="92" height="56" rx="16" fill="#0a141e"/>' +
      (on ? '<g fill="#5ef0ff"><ellipse cx="-20" cy="-8" rx="9" ry="12"/><ellipse cx="20" cy="-8" rx="9" ry="12"/></g><path d="M-12 10q12 8 24 0" stroke="#5ef0ff" stroke-width="4" fill="none" stroke-linecap="round"/>' : '<path d="M-28-8h16M12-8h16" stroke="#3a4654" stroke-width="5" stroke-linecap="round"/>') +
      '<path d="M0-50v-26" stroke="#5a6674" stroke-width="5"/><circle cx="0" cy="-80" r="9" fill="' + (on ? '#ff5ab4' : '#5a6674') + '"/>' +
      '<path d="M-50 70l-30 40M50 70l30 40" stroke="#9aa4b2" stroke-width="14" stroke-linecap="round"/><rect x="-46" y="136" width="36" height="16" rx="6" fill="#5a6674"/><rect x="10" y="136" width="36" height="16" rx="6" fill="#5a6674"/></g>';
  }
  function bits() {
    var sw = (P().bits || (P().bits = [0, 0, 0, 0, 0]));
    var sum = function () { return sw.reduce(function (a, v, i) { return a + (v ? BITS[i] : 0); }, 0); };
    var html = '<div class="pz"><p>Fünf Hebel. Jeder Hebel, der oben steht, zählt seine Zahl. Die Notkühlung braucht genau den richtigen Wert.</p>' +
      '<div class="bits" role="group" aria-label="Hebel">' + BITS.map(function (v, i) { return '<button type="button" class="bit' + (sw[i] ? ' on' : '') + '" data-b="' + i + '" aria-pressed="' + !!sw[i] + '" aria-label="Hebel ' + v + '"' + (i === 0 ? ' data-focus' : '') + '><i></i><b>' + v + '</b></button>'; }).join('') + '</div>' +
      '<div class="bit-sum" aria-live="polite">Summe: <b>' + sum() + '</b></div>' +
      '<div class="simon-row"><button class="btn small primary" type="button" data-ok><svg class="i"><use href="#i-play"/></svg><span>Kühlung starten</span></button></div>' +
      A.pzHelpHtml(true) + '<div class="pz-status" aria-live="polite"></div></div>';
    A.openModal('Schaltwand', html, {
      onOpen: function (b) {
        var paint = function () { A.$$('[data-b]', b).forEach(function (n, i) { n.classList.toggle('on', !!sw[i]); n.setAttribute('aria-pressed', !!sw[i]); }); A.$('.bit-sum b', b).textContent = sum(); A.renderRoom(null); };
        A.pzReset(b, function () { for (var i = 0; i < 5; i++) sw[i] = 0; paint(); });
        A.pzHelp(b, 'bits', 'Auf dem Zettel unter dem Kaffeebecher steht, wie viele Einheiten die Kühlung braucht: 13. Such dir Hebel aus, deren Zahlen zusammen genau 13 ergeben.', function () {
          var sol = [0, 1, 1, 0, 1];
          for (var i = 0; i < 5; i++) if (!!sw[i] !== !!sol[i]) return { node: A.$('[data-b="' + i + '"]', b), text: sol[i] ? 'Diesen Hebel nach oben.' : 'Diesen Hebel nach unten.' };
          return { node: A.$('[data-ok]', b), text: '8 + 4 + 1 = 13. Jetzt starten!' };
        });
        b.addEventListener('click', function (e) {
          var t = e.target.closest('[data-b]');
          if (t) { var i = +t.getAttribute('data-b'); sw[i] = sw[i] ? 0 : 1; A.save(); A.sfx.sw(); paint(); A.status(''); return; }
          if (e.target.closest('[data-ok]')) {
            if (sum() === TARGET) A.solved('Summmm – die Notkühlung läuft!', function () { F().cool = true; A.save(); A.renderRoom(null); A.say('Die Kühlung läuft. Am Notausgang springt das Licht auf Grün!'); });
            else A.wrong('Summe ' + sum() + ' – das ist nicht der richtige Wert.');
          }
        });
      }
    });
  }
  function actK(id) {
    var f = F(), sel = A.sel;
    switch (id) {
      case 'wandK': if (sel) return A.useFail(); A.say(f.power ? 'Alles summt und leuchtet.' : 'Nur rotes Notlicht. Der Strom ist ausgefallen.'); return;
      case 'kern': if (sel === 'zelle') return actK('slot'); if (sel) return A.useFail(); A.say(f.power ? 'Der Energiekern leuchtet hell und gleichmäßig.' : 'Der Energiekern ist dunkel. Unten ist ein leerer Einschub.'); return;
      case 'slot':
        if (sel === 'zelle') { A.take('zelle'); f.power = true; A.sfx.ok(); A.tone(80, 1.4, 'sawtooth', 0.04, 0, 400); A.renderRoom(null); A.say('Klack – wuuummm! Der Energiekern erwacht. Überall gehen die Lichter an.'); return; }
        if (sel) return A.useFail();
        A.say(f.power ? 'Die Energiezelle sitzt fest.' : 'Ein leerer Einschub für eine Energiezelle.'); return;
      case 'klemm':
        if (sel) return A.useFail();
        A.inspect({
          title: 'Klemmbrett', intro: 'Ein Wartungsprotokoll. Auf der Rückseite klebt etwas.', flipLabel: 'Klemmbrett umdrehen',
          sides: [{ label: 'Vorderseite: Wartungsprotokoll.', svg: '<svg viewBox="0 0 400 280" aria-hidden="true"><rect x="60" y="10" width="280" height="260" rx="10" fill="#a8804a" stroke="#5a3a1e" stroke-width="4"/><rect x="60" y="10" width="280" height="260" rx="10" fill="url(#tex-wood)"/><rect x="80" y="34" width="240" height="220" fill="#fbfdff"/><rect x="160" y="16" width="80" height="26" rx="6" fill="#9aa4b2"/>' +
            '<g font-family="Nunito, sans-serif" font-weight="800" font-size="16" fill="#1a2a3a"><text x="96" y="74">WARTUNG Energiekern</text>' + ['Kühlung prüfen', 'Kabel prüfen', 'Ersatzzelle im', 'Werkzeugschrank'].map(function (t, i) { return '<text x="120" y="' + (110 + i * 30) + '" font-weight="700">' + t + '</text>' + (i < 3 ? '<path d="M98 ' + (104 + i * 30) + 'l6 6 10-12" stroke="#3ecf6e" stroke-width="3" fill="none"/>' : ''); }).join('') + '</g></svg>' },
            { label: 'Rückseite: ein gelber Aufkleber.', svg: '<svg viewBox="0 0 400 280" aria-hidden="true"><rect x="60" y="10" width="280" height="260" rx="10" fill="#8a6a3a" stroke="#5a3a1e" stroke-width="4"/><rect x="60" y="10" width="280" height="260" rx="10" fill="url(#tex-wood)"/><g transform="rotate(4 200 140)"><rect x="98" y="70" width="204" height="140" rx="8" fill="#ffe36a" stroke="#c8a830" stroke-width="3"/><text x="200" y="98" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="900" font-size="15" fill="#3a2a08">WERKZEUGSCHRANK</text>' +
            symG('blitz', 140, 148, 1.8, '#3a2a08') + symG('atom', 200, 148, 1.8, '#3a2a08') + symG('rad', 260, 148, 1.8, '#3a2a08') + '<path d="M164 148h10M224 148h10" stroke="#3a2a08" stroke-width="3"/><text x="200" y="196" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="800" font-size="13" fill="#3a2a08">Reihenfolge nicht vergessen!</text></g></svg>' }],
          onSide: function (k) { if (k === 1) A.addNote('symbole'); }
        });
        return;
      case 'schalt':
        if (sel) return A.useFail();
        if (!f.power) { A.sfx.err(); A.say('Die Schaltwand ist tot. Ohne Strom passiert hier gar nichts.'); return; }
        if (f.cool) { A.say('Die Kühlung läuft.'); return; }
        bits(); return;
      case 'tasse': if (sel) return A.useFail(); f.tasse = !f.tasse; A.save(); A.tone(500, 0.06, 'sine', 0.04); A.renderRoom(null); A.say(f.tasse ? 'Du schiebst den Becher zur Seite. Darunter liegt ein Zettel mit einem Kaffeering.' : 'Der Becher steht wieder auf dem Zettel.'); return;
      case 'plan': if (sel) return A.useFail(); if (!f.tasse) { A.say('Ein Zettel – aber der Kaffeebecher steht genau darauf.'); return; } A.addNote('kuehlung'); A.say('„Notkühlung: genau 13 Einheiten! Jeder Hebel oben zählt seine Zahl.“'); return;
      case 'kabel': if (sel) return A.useFail(); A.say('Rote, blaue und gelbe Kabel. Alles ordentlich verlegt.'); return;
      case 'notaus':
        if (sel) return A.useFail();
        if (!f.cool) { A.sfx.err(); A.say(f.power ? 'Das Licht am Notausgang ist rot: „Erst Notkühlung starten.“' : 'Der Notausgang hat keinen Strom.'); return; }
        A.openDoor('doorL3'); return;
      case 'werkzeug':
        if (sel) return A.useFail();
        if (f.schrankK) { if (!f.zelle) { f.zelle = true; A.update(); A.give('zelle'); A.say('Eine Energiezelle! Sie summt leise.'); return; } A.say('Nur noch Schraubenschlüssel.'); return; }
        A.wheels({
          key: 'symK', count: 3, n: SYM_KEYS.length, symbols: true, title: 'Symbolschloss am Werkzeugschrank', intro: 'Drei Räder mit Symbolen.',
          render: function (v) { return symI(SYM_KEYS[v]); }, label: function (v) { return SYM_LBL[SYM_KEYS[v]]; },
          solution: [0, 1, 2], start: [3, 4, 3], okMsg: 'Klick! Der Schrank geht auf.',
          idea: function () { return A.S.notes.indexOf('symbole') >= 0 ? 'Der gelbe Aufkleber auf der Rückseite des Klemmbretts nennt die Reihenfolge: Blitz – Atom – Zahnrad.' : 'Wer den Schrank wartet, hat sich die Symbole bestimmt notiert – vielleicht auf dem Klemmbrett am Energiekern?'; },
          done: function () { f.schrankK = true; A.save(); A.renderRoom(null); A.say('Im Schrank leuchtet etwas Blaues.'); }
        });
        return;
      case 'pixel':
        if (sel) return A.useFail();
        if (!f.power) { A.say('Ein kleiner Roboter. Auf seinem Bauch steht „PIXEL“. Er ist ausgeschaltet – kein Strom.'); return; }
        A.tone(1200, 0.08, 'square', 0.04); A.tone(1600, 0.08, 'square', 0.04, 0.1);
        A.say(f.cool ? '„Piep! Kühlung läuft. Notausgang offen. Gute Reise!“' : '„Piep! Danke für den Strom! Tipp von Pixel: 13 ist 8 plus 4 plus 1. Piep-piep!“'); return;
    }
  }
  function hintK(f, seen) {
    if (!f.power) {
      if (!f.schrankK) return seen('symbole') ? ['sym2', 'Der Aufkleber nennt die Symbole.', 'Stelle den Werkzeugschrank auf Blitz – Atom – Zahnrad.'] : ['sym', 'Der Werkzeugschrank hat ein Symbolschloss. Am Energiekern steht ein Rollwagen mit Klemmbrett.', 'Dreh das Klemmbrett um: Auf der Rückseite steht Blitz – Atom – Zahnrad.'];
      if (!f.zelle) return ['zelle', 'Im Werkzeugschrank leuchtet etwas.', 'Nimm die Energiezelle aus dem Werkzeugschrank.'];
      return ['power', 'Der Energiekern hat einen leeren Einschub.', 'Wähle die Energiezelle und tippe auf den Einschub unter dem Energiekern.'];
    }
    if (!f.cool) return ['cool', 'Die Notkühlung muss laufen. Neben der Schaltwand steht ein Kaffeebecher auf einem Zettel.', 'Tippe die Schaltwand an und stelle die Hebel 8, 4 und 1 nach oben (8 + 4 + 1 = 13). Dann „Kühlung starten“.'];
    return ['out', 'Das Licht am Notausgang ist grün.', 'Tippe auf den Notausgang.'];
  }

  /* ================= Level 4: Die Seilbahnstation (Bergstation, vier Wände) ================= */
  function station(p, on) { // Halle aus Holz und Stahl, große Fenster mit Bergblick
    var r = A.rng(9), sn = '';
    for (var i = 0; i < 40; i++) sn += '<circle cx="' + (r() * 1200).toFixed(0) + '" cy="' + (90 + r() * 200).toFixed(0) + '" r="' + (1 + r() * 2).toFixed(1) + '" fill="#fff" opacity=".7"/>';
    return '<g class="hs bg" data-hs="wandB"><rect width="1200" height="640" fill="#3a2a1e"/>' +
      '<rect y="80" width="1200" height="230" fill="url(#' + p + 'sky)"/>' +
      '<path d="M0 310 140 170l90 80 150-140 170 150 120-90 160 120 140-110 230 130Z" fill="#e8f0f8"/><path d="M380 110l40 40-30-6-40 30ZM140 170l30 40-30-10-30 20Z" fill="#fff"/>' + sn +
      [0, 200, 400, 600, 800, 1000, 1200].map(function (x) { return '<rect x="' + (x - 12) + '" y="80" width="24" height="240" fill="#2a323c"/>'; }).join('') +
      '<rect y="300" width="1200" height="340" fill="#6a4a2e"/><rect y="300" width="1200" height="340" fill="url(#tex-woodv)"/>' +
      [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(function (k) { return '<path d="M' + k * 100 + ' 300v340" stroke="#2a1a0e" stroke-width="3" opacity=".5"/>'; }).join('') +
      '<rect y="296" width="1200" height="14" fill="#2a323c"/></g>' +
      '<g pointer-events="none"><rect width="1200" height="80" fill="#2a323c"/><rect width="1200" height="80" fill="url(#tex-brush)"/><path d="M0 80h1200" stroke="#14181e" stroke-width="8"/>' +
      [150, 450, 750, 1050].map(function (x) { return '<rect x="' + (x - 40) + '" y="60" width="80" height="14" rx="4" fill="' + (on ? '#fff6d8' : '#3a4654') + '"/>' + (on ? '<ellipse cx="' + x + '" cy="110" rx="140" ry="50" fill="url(#' + p + 'warm)"/>' : ''); }).join('') +
      '<path d="M0 640H1200V800H0Z" fill="#6a7078"/><path d="M0 640H1200V800H0Z" fill="url(#tex-stone)"/><rect y="640" width="1200" height="16" fill="#f2c230"/><path d="M0 656h1200" stroke="#14181e" stroke-width="4"/></g>' +
      '<rect width="1200" height="640" fill="url(#' + p + 'shade)" pointer-events="none"/>' +
      (on ? '' : '<rect width="1200" height="800" fill="#0a1830" opacity=".45" pointer-events="none"/>');
  }
  function stDefs(p) {
    return '<linearGradient id="' + p + 'sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a1a3a"/><stop offset="1" stop-color="#4a6a9a"/></linearGradient>' +
      '<radialGradient id="' + p + 'warm"><stop offset="0" stop-color="#ffe6a8" stop-opacity=".35"/><stop offset="1" stop-color="#ffe6a8" stop-opacity="0"/></radialGradient>';
  }
  function bGondel() {
    var p = 'b0-', f = F(), on = f.strom, ice = 3 - Math.min(3, P().eis || 0);
    return scene(p, 'Seilbahn – Gondel', stDefs(p),
      station(p, on) +
      '<g pointer-events="none"><path d="M0 150H1200" stroke="#14181e" stroke-width="8"/><path d="M600 150v90" stroke="#4a5664" stroke-width="16"/><rect x="570" y="140" width="60" height="30" rx="6" fill="#4a5664"/></g>' +
      hs('gondel', 'Gondel mit vereister Tür',
        '<g filter="url(#' + p + 'sh)"><path d="M360 250h480q30 0 30 30v300q0 40-40 40H370q-40 0-40-40V280q0-30 30-30Z" fill="#c8402f" stroke="#5a1410" stroke-width="5"/><path d="M360 250h480q30 0 30 30v300q0 40-40 40H370q-40 0-40-40V280q0-30 30-30Z" fill="url(#tex-brush)"/></g>' +
        '<rect x="370" y="280" width="170" height="140" rx="12" fill="#1a2a4a" stroke="#5a1410" stroke-width="4"/><rect x="660" y="280" width="170" height="140" rx="12" fill="#1a2a4a" stroke="#5a1410" stroke-width="4"/>' +
        '<path d="M380 290l60 120M680 290l50 100" stroke="#fff" stroke-opacity=".2" stroke-width="10"/>' +
        '<rect x="550" y="270" width="100" height="330" rx="8" fill="#a8301f" stroke="#5a1410" stroke-width="4"/><rect x="560" y="290" width="80" height="120" rx="8" fill="#1a2a4a"/><rect x="626" y="440" width="10" height="40" rx="4" fill="#d8dee6"/>' +
        '<text x="600" y="560" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="900" font-size="22" fill="#fff" opacity=".8">7</text>' +
        (ice > 0 ? '<g opacity="' + (0.35 + ice * 0.2) + '"><path d="M546 268h108v336H546Z" fill="#dff4ff"/><path d="M556 300l30 60M600 330l20 80M570 480l40-30M620 520l20 40" stroke="#fff" stroke-width="5"/>' +
          [0, 1, 2, 3, 4, 5].map(function (k) { return '<path d="M' + (552 + k * 18) + ' 604v' + (14 + (k % 3) * 10) + 'l4-' + (14 + (k % 3) * 10) + '" fill="#dff4ff"/>'; }).join('') + '</g>' : '')) +
      hs('bank', 'Foto auf der Wartebank', '<rect x="890" y="560" width="250" height="20" rx="6" fill="#8a5a32" stroke="#3a2414" stroke-width="3"/><rect x="890" y="560" width="250" height="20" rx="6" fill="url(#tex-wood)"/><path d="M910 580v60M1120 580v60" stroke="#2a323c" stroke-width="10"/><path d="M1000 556c-10-30 40-30 40 0" fill="#3b8cff" stroke="#1a3a7a" stroke-width="3"/><g transform="rotate(-8 1060 552)"><rect x="1040" y="540" width="44" height="32" fill="#f4ecd8" stroke="#b8a880" stroke-width="2"/><rect x="1044" y="544" width="36" height="20" fill="#8a7a6a"/></g>') +
      hs('schild', 'Schild über dem Bahnsteig', '<rect x="80" y="180" width="220" height="70" rx="8" fill="#1a3a6a" stroke="#0a1a3a" stroke-width="4"/><text x="190" y="224" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="900" font-size="24" fill="#fff">TALFAHRT</text><path d="M120 215l-14 10 14 10" stroke="#fff" stroke-width="4" fill="none"/>'));
  }
  function bPult() {
    var p = 'b1-', f = F(), on = f.strom;
    var disp = !on ? ['KEIN STROM'] : !f.schl ? ['BETRIEBSSCHLÜSSEL', 'EINSTECKEN'] : (P().eis || 0) < 3 ? ['WARNUNG:', 'TÜR GONDEL 7 VEREIST'] : ['BEREIT', 'HEBEL ZIEHEN'];
    return scene(p, 'Seilbahn – Steuerpult', stDefs(p),
      station(p, on) +
      '<g filter="url(#' + p + 'sh)" pointer-events="none"><path d="M260 420h680l40 90H220Z" fill="#4a5664" stroke="#1a222c" stroke-width="5"/><path d="M260 420h680l40 90H220Z" fill="url(#tex-brush)"/><rect x="220" y="510" width="760" height="130" fill="#3a4654" stroke="#1a222c" stroke-width="5"/></g>' +
      hs('display', 'Anzeige am Pult', '<rect x="330" y="300" width="340" height="110" rx="10" fill="url(#' + p + 'screen)" stroke="#1a222c" stroke-width="5"/>' + screenText(500, 346, disp, on ? (disp[0] === 'BEREIT' ? '#5ee6a8' : '#ffc43d') : '#3a4654', 22).replace(/x="500"/g, 'x="500" text-anchor="middle"')) +
      hs('schalter', 'Schlüsselschalter', '<g transform="translate(330 470)"><circle r="30" fill="url(#' + p + 'steel)" stroke="#1a222c" stroke-width="4"/><circle r="16" fill="#2a323c"/>' +
        (f.schl ? '<g transform="rotate(40)"><rect x="-6" y="-50" width="12" height="40" rx="4" fill="#ffc43d" stroke="#6b3d08" stroke-width="2"/><circle cy="-54" r="12" fill="#ffc43d" stroke="#6b3d08" stroke-width="2"/></g>' : '<rect x="-3" y="-10" width="6" height="20" rx="2" fill="#0a0e14"/>') + '</g>') +
      '<g pointer-events="none">' + ['#5ee6a8', '#ffc43d', '#e84a4a'].map(function (c, i) { return '<circle cx="' + (440 + i * 50) + '" cy="470" r="14" fill="' + (on ? c : '#2a323c') + '" stroke="#1a222c" stroke-width="3"/>'; }).join('') + '</g>' +
      hs('hebel', 'Fahrhebel', '<rect x="760" y="440" width="90" height="40" rx="10" fill="#2a323c"/><g transform="rotate(' + (f.doorL4 ? 30 : -30) + ' 805 460)"><path d="M805 460v-140" stroke="#9aa4b2" stroke-width="16" stroke-linecap="round"/><circle cx="805" cy="314" r="24" fill="#e84a4a" stroke="#6a1a12" stroke-width="4"/></g>') +
      // Werkzeugkiste unter dem Pult mit zwei Schnappverschlüssen
      hs('kiste', 'Werkzeugkiste unter dem Pult', '<g transform="translate(600 690)"><rect x="-150" y="-60" width="300" height="100" rx="10" fill="#d63a2f" stroke="#6a1a12" stroke-width="4"/><rect x="-150" y="-60" width="300" height="100" rx="10" fill="url(#tex-brush)"/>' +
        (f.kiste ? '<path d="M-150-60l20-50h260l20 50Z" fill="#a8301f" stroke="#6a1a12" stroke-width="4"/><rect x="-140" y="-56" width="280" height="20" fill="#1a1010"/><g data-if="!fuse"><rect x="-30" y="-84" width="60" height="30" rx="8" fill="#e8e2d2" stroke="#5a5448" stroke-width="3"/><rect x="-36" y="-76" width="10" height="14" fill="#c8a030"/><rect x="26" y="-76" width="10" height="14" fill="#c8a030"/></g>' : '<path d="M-60-74h120" stroke="#2a323c" stroke-width="12" stroke-linecap="round"/>') + '</g>') +
      [0, 1].map(function (k) { var open = (P().latch || [0, 0])[k]; return hs('latch-' + k, 'Schnappverschluss ' + (k + 1), '<g transform="translate(' + (500 + k * 200) + ' 640)"><rect x="-16" y="-14" width="32" height="40" rx="6" fill="url(#' + p + 'steel)" stroke="#1a222c" stroke-width="3" transform="rotate(' + (open ? -60 : 0) + ' 0 -14)"/></g>'); }).join('') +
      '');
  }
  function bKasse() {
    var p = 'b2-', f = F(), on = f.strom;
    return scene(p, 'Seilbahn – Kasse', stDefs(p),
      station(p, on) +
      '<g filter="url(#' + p + 'sh)" pointer-events="none"><rect x="280" y="140" width="640" height="500" fill="#8a5a32" stroke="#3a2414" stroke-width="6"/><rect x="280" y="140" width="640" height="500" fill="url(#tex-woodv)"/>' +
        '<path d="M260 140h680l-30-50H290Z" fill="#c8402f" stroke="#5a1410" stroke-width="4"/><text x="600" y="128" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="900" font-size="28" fill="#fff">KASSE</text>' +
        '<rect x="340" y="190" width="520" height="210" rx="8" fill="#1a2a3a"/><rect x="340" y="190" width="520" height="210" rx="8" fill="url(#' + p + 'glass)"/><path d="M600 190v210" stroke="#3a2414" stroke-width="6"/>' +
        '<rect x="320" y="400" width="560" height="26" fill="#c8a06a" stroke="#6a4a26" stroke-width="3"/></g>' +
      hs('fahrplan', 'Fahrplan auf dem Tresen', '<g transform="rotate(-6 440 404)"><rect x="380" y="380" width="120" height="40" fill="#fbfdff" stroke="#9aa8b6" stroke-width="2"/><path d="M392 392h96M392 402h70M392 412h84" stroke="#3a4654" stroke-width="3"/></g>') +
      hs('klingel', 'Tischklingel', '<ellipse cx="760" cy="398" rx="30" ry="8" fill="#5a6674"/><path d="M736 396a24 24 0 0 1 48 0Z" fill="url(#' + p + 'steel)"/><circle cx="760" cy="368" r="5" fill="#8a96a4"/>') +
      // Kassenlade mit Zahlenschloss
      hs('lade', 'Kassenschublade', '<g transform="translate(0 ' + (f.lade ? 40 : 0) + ')">' + (f.lade ? '<rect x="420" y="440" width="360" height="40" fill="#1e120a"/><g data-if="!bk"><g transform="translate(600 456)"><circle r="12" fill="#ffc43d" stroke="#6b3d08" stroke-width="3"/><rect x="10" y="-4" width="40" height="8" fill="#ffc43d" stroke="#6b3d08" stroke-width="2"/></g></g>' : '') +
        '<rect x="420" y="450" width="360" height="70" rx="6" fill="#7a5230" stroke="#3a2414" stroke-width="4"/><rect x="420" y="450" width="360" height="70" rx="6" fill="url(#tex-wood)"/>' +
        '<text x="470" y="492" font-family="Nunito, sans-serif" font-weight="800" font-size="15" fill="#2a1a0e" opacity=".85">Code = erste Bergfahrt</text>' +
        (f.lade ? '' : '<rect x="690" y="466" width="76" height="38" rx="6" fill="#2a2f38"/>' + [0, 1, 2].map(function (i) { return '<rect x="' + (696 + i * 22) + '" y="472" width="18" height="26" rx="3" fill="#e8e2d2"/><text x="' + (705 + i * 22) + '" y="491" text-anchor="middle" font-family="ui-monospace, monospace" font-weight="700" font-size="16" fill="#1a1a1a">' + (P().kasse || [0, 0, 0])[i] + '</text>'; }).join('')) + '</g>') +
      hs('fund', 'Kiste mit Fundsachen', '<g transform="translate(1050 600)"><rect x="-90" y="-60" width="180" height="100" rx="6" fill="#c8a06a" stroke="#6a4a26" stroke-width="3"/><path d="M-80-60c20-30 60-30 70 0M10-60c10-20 50-24 60 0" fill="#3b8cff" stroke="#1a3a7a" stroke-width="3"/><path d="M-40-64l30-20 10 16" stroke="#e84a4a" stroke-width="10" stroke-linecap="round" fill="none"/><text y="10" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="900" font-size="16" fill="#3a2414">FUNDSACHEN</text></g>'));
  }
  function bMaschine() {
    var p = 'b3-', f = F(), on = f.strom;
    return scene(p, 'Seilbahn – Maschinenraum', stDefs(p),
      station(p, on) +
      hs('scheibe', 'Große Seilscheibe', '<g transform="translate(560 380)" filter="url(#' + p + 'sh)"><circle r="220" fill="none" stroke="#2a323c" stroke-width="40"/><circle r="220" fill="none" stroke="url(#' + p + 'steel)" stroke-width="26"/>' +
        '<g' + (f.doorL4 ? ' class="spin-slow"' : '') + '>' + [0, 1, 2, 3, 4, 5].map(function (k) { return '<path d="M0 0L' + (Math.cos(k * Math.PI / 3) * 210).toFixed(0) + ' ' + (Math.sin(k * Math.PI / 3) * 210).toFixed(0) + '" stroke="#5a6674" stroke-width="18"/>'; }).join('') + '</g>' +
        '<circle r="50" fill="url(#' + p + 'steel)" stroke="#1a222c" stroke-width="5"/><circle r="16" fill="#1a222c"/><path d="M-260-220H260" stroke="#14181e" stroke-width="8"/></g>') +
      // Sicherungskasten
      hs('kasten', 'Sicherungskasten', '<g transform="translate(980 330)"><rect x="-110" y="-150" width="220" height="300" rx="10" fill="#8a96a4" stroke="#3a4654" stroke-width="5"/><rect x="-110" y="-150" width="220" height="300" rx="10" fill="url(#tex-brush)"/>' +
        (f.kasten ? '<rect x="-96" y="-136" width="192" height="272" rx="6" fill="#2a323c"/>' + [0, 1, 2].map(function (i) { var full = i !== 1 || f.strom; return '<rect x="' + (-70 + i * 50) + '" y="-80" width="40" height="110" rx="6" fill="#1a222c" stroke="#5a6674" stroke-width="3"/>' + (full ? '<rect x="' + (-64 + i * 50) + '" y="-70" width="28" height="90" rx="5" fill="#e8e2d2"/><rect x="' + (-60 + i * 50) + '" y="-78" width="20" height="10" fill="#c8a030"/><circle cx="' + (-50 + i * 50) + '" cy="60" r="8" fill="' + (f.strom ? '#5ee6a8' : '#5a2a2a') + '"/>' : '<circle cx="' + (-50 + i * 50) + '" cy="60" r="8" fill="#ff4a4a" class="glow-pulse"/>'); }).join('') +
          '<path d="M-110-150l-60 20v300l60-10" fill="#6a7684" stroke="#3a4654" stroke-width="4"/>' :
          '<path d="M-10-30l-14 30h18l-10 30 30-40h-18l12-20Z" fill="#f2c230" stroke="#1a1a1a" stroke-width="3"/><rect x="80" y="-10" width="14" height="40" rx="4" fill="#3a4654"/>') + '</g>') +
      hs('kratzer', 'Eiskratzer am Haken', '<g data-if="!kratzer"><path d="M180 260v20" stroke="#2a2a30" stroke-width="5"/><g transform="translate(180 290)"><rect x="-6" y="0" width="12" height="90" rx="5" fill="#3b8cff" stroke="#1a3a7a" stroke-width="2"/><path d="M-30 90h60l-6 26h-48Z" fill="#9ad8ff" stroke="#1a3a7a" stroke-width="3"/></g></g><path d="M150 260h60" stroke="#2a2a30" stroke-width="8" stroke-linecap="round"/>') +
      '<g pointer-events="none"><rect x="90" y="520" width="200" height="120" rx="8" fill="#4a5664"/><rect x="90" y="520" width="200" height="120" rx="8" fill="url(#tex-brush)"/><circle cx="140" cy="580" r="26" fill="#2a323c"/><circle cx="240" cy="580" r="26" fill="#2a323c"/></g>');
  }
  function photoSvg(back) {
    if (back) return '<svg viewBox="0 0 400 280" aria-hidden="true"><rect x="10" y="10" width="380" height="260" rx="6" fill="#efe6d0" stroke="#b8a880" stroke-width="3"/><g font-family="Fraunces, Georgia, serif" font-style="italic" fill="#3a3040"><text x="200" y="90" text-anchor="middle" font-size="26">Klasse 4b – Alte Schule</text><text x="200" y="130" text-anchor="middle" font-size="20">am Uhrturm</text><text x="200" y="190" text-anchor="middle" font-size="18">„H. + K. – Erfinder für immer!“</text></g></svg>';
    var kid = function (x, hair, shirt, h) { return '<g transform="translate(' + x + ' ' + h + ')"><rect x="-24" y="30" width="48" height="70" rx="14" fill="' + shirt + '"/><circle r="26" cy="6" fill="#f0c8a8"/><path d="M-26 0c0-30 52-30 52 0-10-12-40-12-52 0Z" fill="' + hair + '"/><circle cx="-8" cy="6" r="3" fill="#2a1a10"/><circle cx="8" cy="6" r="3" fill="#2a1a10"/><path d="M-8 18q8 6 16 0" stroke="#8a3a2a" stroke-width="3" fill="none"/></g>'; };
    return '<svg viewBox="0 0 400 280" aria-hidden="true"><rect x="10" y="10" width="380" height="260" rx="6" fill="#f4ecd8" stroke="#b8a880" stroke-width="3"/><rect x="26" y="26" width="348" height="200" fill="#b8a888"/><rect x="26" y="26" width="348" height="200" fill="url(#tex-grain)"/>' +
      '<rect x="40" y="40" width="320" height="70" fill="#4a5a4a"/>' + kid(80, '#6a4a2a', '#7a8aa8', 130) + kid(150, '#2a2a30', '#a85a5a', 120) + kid(220, '#c89a5a', '#5a8a6a', 124) + kid(290, '#4a3a2a', '#a8946a', 132) + kid(340, '#8a5a3a', '#6a6aa8', 128) +
      '<circle cx="150" cy="100" r="34" fill="none" stroke="#c8402f" stroke-width="3"/><circle cx="220" cy="100" r="34" fill="none" stroke="#c8402f" stroke-width="3"/><text x="200" y="252" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-size="16" fill="#5a5040">Dreh das Foto um</text></svg>';
  }
  function actB(id, n) {
    var f = F(), sel = A.sel;
    switch (id) {
      case 'wandB': if (sel) return A.useFail(); A.say('Die Bergstation der Seilbahn. Draußen schneit es leise.'); return;
      case 'schild': if (sel) return A.useFail(); A.say('„Talfahrt“ – mit der Gondel geht es hinunter ins Tal.'); return;
      case 'bank':
        if (sel) return A.useFail();
        A.inspect({ title: 'Ein altes Foto', intro: 'Auf der Wartebank liegt ein Foto. Hat die Elster es verloren?', flipLabel: 'Foto umdrehen', sides: [{ label: 'Ein Klassenfoto. Zwei Kinder sind rot eingekreist.', svg: photoSvg(false) }, { label: 'Auf der Rückseite steht etwas.', svg: photoSvg(true) }], onSide: function (k) { if (k) A.addNote('foto'); } });
        return;
      case 'gondel':
        if (sel === 'kratzer') {
          var e = (P().eis || 0) + 1; P().eis = e; A.save(); A.tone(1800 - e * 200, 0.12, 'sawtooth', 0.03); A.renderRoom(null);
          A.say(e >= 3 ? 'Krrratz! Das Eis ist ab – die Gondeltür lässt sich jetzt bewegen.' : 'Krrratz! Ein Stück Eis bricht ab. Weiter kratzen!'); if (e >= 3) A.take('kratzer'); return;
        }
        if (sel) return A.useFail();
        if ((P().eis || 0) < 3) { A.sfx.err(); A.say('Die Tür von Gondel 7 ist dick zugefroren. Mit den Händen geht da nichts.'); return; }
        A.say(f.doorL4 ? 'Los geht’s!' : 'Die Tür geht auf. Jetzt muss die Gondel nur noch losfahren – am Steuerpult.'); return;
      case 'display': if (sel) return A.useFail(); A.say(f.strom ? 'Die Anzeige zeigt, was noch fehlt.' : 'Die Anzeige ist dunkel. Kein Strom.'); return;
      case 'schalter':
        if (sel === 'bschl') { if (!f.strom) { A.sfx.err(); A.say('Der Schlüssel passt – aber ohne Strom tut sich nichts.'); return; } A.take('bschl'); f.schl = true; A.tone(600, 0.1, 'square', 0.04); A.renderRoom(null); A.say('Klick – der Schlüsselschalter steht auf BETRIEB.'); return; }
        if (sel) return A.useFail();
        A.say(f.schl ? 'Der Schlüssel steckt.' : 'Ein Schlüsselschalter: „Betrieb“. Hier gehört ein Betriebsschlüssel hinein.'); return;
      case 'hebel':
        if (sel) return A.useFail();
        if (!f.strom || !f.schl || (P().eis || 0) < 3) { A.sfx.err(); A.tone(200, 0.3, 'square', 0.03); A.say('Der Hebel lässt sich nicht bewegen. Schau auf die Anzeige, was noch fehlt.'); return; }
        A.openDoor('doorL4'); return;
      case 'latch':
        if (sel) return A.useFail();
        var L = P().latch || (P().latch = [0, 0]); L[n] = 1; A.save(); A.tone(900, 0.05, 'square', 0.05); A.renderRoom(null);
        A.say(L[0] && L[1] ? 'Beide Verschlüsse sind offen. Jetzt geht der Deckel auf.' : 'Schnapp! Ein Verschluss ist offen.'); return;
      case 'kiste':
        if (sel) return A.useFail();
        var L2 = P().latch || [0, 0];
        if (!f.kiste) { if (!(L2[0] && L2[1])) { A.sfx.err(); A.say('Die Kiste hat zwei Schnappverschlüsse. Beide müssen auf.'); return; } f.kiste = true; A.save(); A.tone(300, 0.2, 'sine', 0.04); A.renderRoom(null); A.say('Der Deckel klappt auf. Obenauf liegt eine Ersatzsicherung!'); return; }
        if (!f.fuse) { f.fuse = true; A.update(); A.give('sicherung'); A.say('Eine dicke Ersatzsicherung.'); return; }
        A.say('Nur noch Schraubenzieher und Klebeband.'); return;
      case 'fahrplan':
        if (sel) return A.useFail();
        A.inspect({
          title: 'Fahrplan', intro: 'Ein zerknitterter Fahrplan. Auf der Rückseite hat jemand etwas notiert.', flipLabel: 'Umdrehen',
          sides: [{ label: 'Vorderseite: die Fahrzeiten.', svg: '<svg viewBox="0 0 400 280" aria-hidden="true"><rect x="10" y="10" width="380" height="260" rx="6" fill="#fbfdff" stroke="#9aa8b6" stroke-width="3"/><rect x="10" y="10" width="380" height="50" rx="6" fill="#1a3a6a"/><text x="200" y="44" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="900" font-size="22" fill="#fff">SEILBAHN POLARSTERN</text>' +
            '<g font-family="Nunito, sans-serif" font-weight="800" font-size="18" fill="#1a2a3a"><text x="40" y="100">Bergfahrt</text><text x="230" y="100">Talfahrt</text>' + [['7:45', '8:15'], ['9:30', '10:00'], ['12:15', '12:45'], ['15:00', '15:30'], ['17:45', '18:15']].map(function (t, i) { return '<text x="40" y="' + (132 + i * 26) + '" font-weight="700">' + t[0] + '</text><text x="230" y="' + (132 + i * 26) + '" font-weight="700">' + t[1] + '</text>'; }).join('') + '</g></svg>' },
            { label: 'Rückseite: Kritzeleien.', svg: '<svg viewBox="0 0 400 280" aria-hidden="true"><rect x="10" y="10" width="380" height="260" rx="6" fill="#f4f6f8" stroke="#9aa8b6" stroke-width="3"/><g font-family="Fraunces, Georgia, serif" font-style="italic" fill="#2a2440"><text x="40" y="80" font-size="20">Bin schon unten im Tal.</text><text x="40" y="120" font-size="20">Danke für den Strom!</text><text x="280" y="190" font-size="26">– E.</text></g><g transform="translate(330 70) rotate(30)"><path d="M0 0c-6-20-3-46 6-62 9 20 8 46-6 62Z" fill="#141824"/></g></svg>' }],
          onSide: function (k) { A.addNote(k ? 'elsterB' : 'fahrplan'); }
        });
        return;
      case 'klingel': if (sel) return A.useFail(); A.tone(2400, 0.4, 'sine', 0.06); A.tone(2400, 0.3, 'sine', 0.03, 0.05); A.say('Ding! Niemand kommt. Die Kasse ist um diese Zeit nicht besetzt.'); return;
      case 'lade':
        if (sel) return A.useFail();
        if (f.lade) { if (!f.schl && !A.has('bschl')) { A.give('bschl'); A.say('Ein Betriebsschlüssel mit gelbem Anhänger!'); f.bk = true; A.save(); A.renderRoom(null); return; } A.say('Nur Wechselgeld.'); return; }
        A.wheels({
          key: 'kasse', count: 3, n: 10, title: 'Zahlenschloss der Kassenschublade', intro: 'Drei Ziffern. In das Holz ist eingebrannt: „Code = erste Bergfahrt“.',
          render: function (v) { return String(v); }, label: function (v) { return String(v); },
          solution: [7, 4, 5], okMsg: 'Klick! Die Schublade springt auf.',
          idea: function () { return A.S.notes.indexOf('fahrplan') >= 0 ? 'Auf dem Fahrplan steht die erste Bergfahrt: 7:45. Also 7 – 4 – 5.' : 'Auf dem Tresen liegt ein Fahrplan. Wann fährt die erste Gondel hinauf?'; },
          done: function () { f.lade = true; A.save(); A.renderRoom(null); A.say('In der Schublade glänzt ein Schlüssel.'); }
        });
        return;
      case 'fund': if (sel) return A.useFail(); A.say('Handschuhe, ein Schal, eine einzelne Skisocke. Wie immer.'); return;
      case 'scheibe': if (sel) return A.useFail(); A.say(f.strom ? 'Die große Seilscheibe wartet nur auf das Startsignal.' : 'Die riesige Seilscheibe steht still. Ohne Strom dreht sich hier nichts.'); return;
      case 'kasten':
        if (sel === 'sicherung' && f.kasten) { A.take('sicherung'); f.strom = true; A.sfx.ok(); A.tone(80, 1.2, 'sawtooth', 0.04, 0, 300); A.renderRoom(null); A.say('Klack – summmm! Der Strom ist zurück, überall gehen die Lampen an.'); return; }
        if (sel) return A.useFail();
        if (!f.kasten) { f.kasten = true; A.save(); A.tone(400, 0.15, 'square', 0.03); A.renderRoom(null); A.say('Der Kasten ist offen. Die mittlere Sicherung fehlt!'); return; }
        A.say(f.strom ? 'Alle drei Sicherungen sitzen. Grünes Licht.' : 'Die mittlere Sicherung fehlt. Jemand hat sie herausgezogen!'); return;
      case 'kratzer': if (sel) return A.useFail(); f.kratzer = true; A.update(); A.give('kratzer'); A.say('Ein Eiskratzer. Damit bekommst du vereiste Sachen frei.'); return;
    }
  }
  function hintB(f, seen) {
    if (!f.strom) {
      if (!f.kasten) return ['kasten', 'Hier ist alles dunkel. Irgendwo muss es einen Sicherungskasten geben.', 'Dreh dich zum Maschinenraum und öffne den Sicherungskasten.'];
      if (!f.fuse && !A.has('sicherung')) return f.kiste ? ['fuse', 'In der Kiste liegt etwas.', 'Nimm die Ersatzsicherung aus der Werkzeugkiste.'] : ['kiste', 'Eine Sicherung fehlt. Unter dem Steuerpult steht eine Werkzeugkiste.', 'Öffne beide Schnappverschlüsse an der Werkzeugkiste und dann den Deckel.'];
      return ['strom', 'Die Sicherung gehört in den Kasten.', 'Wähle die Sicherung und tippe auf den Sicherungskasten im Maschinenraum.'];
    }
    if (!f.schl) {
      if (!f.lade) return seen('fahrplan') ? ['lade2', 'Die erste Bergfahrt steht auf dem Fahrplan.', 'Stelle die Kassenschublade auf 7 – 4 – 5.'] : ['lade', 'Die Kassenschublade hat ein Zahlenschloss: „erste Bergfahrt“.', 'Sieh dir den Fahrplan auf dem Tresen an: erste Bergfahrt 7:45 → Code 745.'];
      if (!A.has('bschl')) return ['bk', 'Die Schublade ist offen.', 'Nimm den Betriebsschlüssel aus der Kassenschublade.'];
      return ['schl', 'Der Schlüssel gehört ins Steuerpult.', 'Wähle den Betriebsschlüssel und tippe auf den Schlüsselschalter am Pult.'];
    }
    if ((P().eis || 0) < 3) return f.kratzer || A.has('kratzer') ? ['eis2', 'Die Gondeltür ist vereist.', 'Wähle den Eiskratzer und tippe dreimal auf die Gondel.'] : ['eis', 'Die Anzeige warnt: Tür vereist. Im Maschinenraum hängt Werkzeug.', 'Nimm den Eiskratzer im Maschinenraum und kratze damit die Gondeltür frei.'];
    return ['go', 'Alles bereit!', 'Zieh am roten Fahrhebel am Steuerpult.'];
  }

  /* ================= Gegenstände ================= */
  var items = {
    sicherung: { name: 'Ersatzsicherung', desc: 'Eine dicke Schmelzsicherung aus Keramik.', icon: function () { return '<rect x="16" y="20" width="32" height="26" rx="6" fill="#e8e2d2" stroke="#5a5448" stroke-width="2"/><rect x="8" y="26" width="10" height="14" fill="#c8a030" stroke="#6b3d08" stroke-width="1.5"/><rect x="46" y="26" width="10" height="14" fill="#c8a030" stroke="#6b3d08" stroke-width="1.5"/>'; } },
    bschl: { name: 'Betriebsschlüssel', desc: 'Ein Schlüssel mit gelbem Anhänger: „Seilbahn – Betrieb“.', icon: function () { return '<g transform="rotate(40 32 32)"><circle cx="16" cy="32" r="9" fill="none" stroke="#c8a030" stroke-width="6"/><rect x="24" y="29" width="30" height="6" rx="3" fill="#c8a030"/><path d="M48 35v8h5v-8M40 35v5h5v-5" fill="#c8a030"/></g><rect x="4" y="44" width="18" height="12" rx="3" fill="#ffe36a" stroke="#c8a830"/>'; } },
    kratzer: { name: 'Eiskratzer', desc: 'Damit kratzt man Eis von Scheiben und Türen.', icon: function () { return '<rect x="28" y="6" width="8" height="34" rx="4" fill="#3b8cff" stroke="#1a3a7a" stroke-width="2"/><path d="M14 40h36l-4 16H18Z" fill="#9ad8ff" stroke="#1a3a7a" stroke-width="2"/>'; } },
    anzug: { name: 'Schutzanzug', desc: 'Ein weißer Anzug mit Helm. Für die Dekontamination.', icon: function () { return '<circle cx="32" cy="16" r="11" fill="#d8f4ff" stroke="#9a9a90" stroke-width="2"/><path d="M18 26h28l4 32H14Z" fill="#f4f4f0" stroke="#9a9a90" stroke-width="2"/><path d="M20 36h24" stroke="#f2c230" stroke-width="5"/>'; } },
    ausweis: { name: 'Ausweis', desc: 'Besucherausweis der Forschungsstation Polarstern.', icon: function () { return '<rect x="8" y="16" width="48" height="34" rx="5" fill="#fff" stroke="#3a4654" stroke-width="2"/><rect x="12" y="22" width="16" height="20" rx="2" fill="#5ab4d8"/><circle cx="20" cy="29" r="4" fill="#f4e0c8"/><path d="M32 26h18M32 33h14M32 40h18" stroke="#3a4654" stroke-width="3"/><rect x="8" y="16" width="48" height="6" fill="#3b8cff"/>'; } },
    probe: { name: 'Probe 7', desc: 'Ein eiskaltes Röhrchen. Noch nicht getrennt.', icon: function () { return '<rect x="24" y="6" width="16" height="52" rx="8" fill="#e8f6ff" stroke="#5a6674" stroke-width="2"/><rect x="27" y="26" width="10" height="28" rx="5" fill="#c8a0d8"/><path d="M20 12l6 4M44 12l-6 4M18 30l6 0" stroke="#fff" stroke-width="3" stroke-linecap="round"/><text x="32" y="22" text-anchor="middle" font-size="10" font-weight="900" fill="#3a4654">7</text>'; } },
    probe2: { name: 'Probe 7 (getrennt)', desc: 'Schön in bunte Schichten getrennt. Bereit für die Analyse!', icon: function () { return '<rect x="24" y="6" width="16" height="52" rx="8" fill="#e8f6ff" stroke="#5a6674" stroke-width="2"/><rect x="27" y="20" width="10" height="11" fill="#ffc43d"/><rect x="27" y="31" width="10" height="11" fill="#ff5ab4"/><rect x="27" y="42" width="10" height="12" rx="5" fill="#a86aff"/>'; } },
    wasser: { name: 'Wasserröhrchen', desc: 'Zwei Röhrchen mit Wasser – als Gegengewicht.', icon: function () { return '<rect x="14" y="8" width="14" height="48" rx="7" fill="#e8f6ff" stroke="#5a6674" stroke-width="2"/><rect x="17" y="24" width="8" height="28" rx="4" fill="#9adfff"/><rect x="36" y="8" width="14" height="48" rx="7" fill="#e8f6ff" stroke="#5a6674" stroke-width="2"/><rect x="39" y="24" width="8" height="28" rx="4" fill="#9adfff"/>'; } },
    zelle: { name: 'Energiezelle', desc: 'Eine summende, blau leuchtende Batterie.', icon: function () { return '<rect x="14" y="16" width="36" height="40" rx="6" fill="#2a323c" stroke="#5ef0ff" stroke-width="2"/><rect x="20" y="22" width="24" height="28" rx="4" fill="#5ef0ff"/><rect x="26" y="8" width="12" height="8" rx="2" fill="#8a96a4"/><path d="M34 26l-6 9h6l-2 9 7-11h-6Z" fill="#fff"/>'; } }
  };

  /* ================= Figur: Pixel, der Laborroboter ================= */
  function charPixel(p) {
    return '<svg viewBox="0 0 400 520" aria-hidden="true"><defs>' +
      '<linearGradient id="' + p + 'body" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#b8c4d0"/></linearGradient>' +
      '<radialGradient id="' + p + 'glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#5ef0ff" stop-opacity=".6"/><stop offset="1" stop-color="#5ef0ff" stop-opacity="0"/></radialGradient></defs>' +
      '<ellipse cx="200" cy="300" rx="190" ry="220" fill="url(#' + p + 'glow)"/>' +
      '<rect x="110" y="330" width="180" height="200" rx="40" fill="url(#' + p + 'body)" stroke="#5a6674" stroke-width="6"/><circle cx="200" cy="420" r="34" fill="#0a141e"/><circle cx="200" cy="420" r="22" fill="#5ef0ff"/>' +
      '<path d="M110 380c-40 10-60 40-70 80M290 380c40-20 60-60 66-100" stroke="#9aa4b2" stroke-width="26" stroke-linecap="round" fill="none"/><circle cx="356" cy="270" r="22" fill="#9aa4b2"/>' +
      '<rect x="80" y="130" width="240" height="190" rx="60" fill="url(#' + p + 'body)" stroke="#5a6674" stroke-width="6"/><rect x="108" y="160" width="184" height="128" rx="40" fill="#0a141e"/>' +
      '<g fill="#5ef0ff"><ellipse cx="160" cy="214" rx="20" ry="26"/><ellipse cx="240" cy="214" rx="20" ry="26"/></g><g fill="#fff"><circle cx="166" cy="204" r="6"/><circle cx="246" cy="204" r="6"/></g>' +
      '<path d="M176 258q24 16 48 0" stroke="#5ef0ff" stroke-width="7" fill="none" stroke-linecap="round"/>' +
      '<ellipse cx="132" cy="250" rx="14" ry="8" fill="#ff5ab4" opacity=".5"/><ellipse cx="268" cy="250" rx="14" ry="8" fill="#ff5ab4" opacity=".5"/>' +
      '<path d="M200 130V80" stroke="#5a6674" stroke-width="8"/><circle cx="200" cy="70" r="16" fill="#ff5ab4"/><circle cx="194" cy="64" r="5" fill="#fff" opacity=".6"/>' +
      '<rect x="64" y="196" width="22" height="60" rx="10" fill="#9aa4b2"/><rect x="314" y="196" width="22" height="60" rx="10" fill="#9aa4b2"/></svg>';
  }

  /* ================= Weltkarte und Geschichte ================= */
  function labArt(x, y, s, lit, dim) {
    var c = dim ? '#3a3a52' : '#c8d2dc', d = dim ? '#2a2a40' : '#8a96a4', win = lit ? '#5ef0ff' : '#1a2438';
    var g = '<path d="M' + (x - 200 * s) + ' ' + y + 'l' + 80 * s + ' ' + (-150 * s) + 'l' + 50 * s + ' ' + 60 * s + 'l' + 70 * s + ' ' + (-130 * s) + 'l' + 90 * s + ' ' + 120 * s + 'l' + 60 * s + ' ' + (-60 * s) + 'l' + 50 * s + ' ' + 160 * s + 'Z" fill="' + (dim ? '#2a2440' : '#e8f0f8') + '" opacity=".9"/>';
    g += '<rect x="' + (x - 130 * s) + '" y="' + (y - 120 * s) + '" width="' + 260 * s + '" height="' + 120 * s + '" rx="' + 10 * s + '" fill="' + c + '"/>';
    g += '<path d="M' + (x - 60 * s) + ' ' + (y - 120 * s) + 'a' + 60 * s + ' ' + 60 * s + ' 0 0 1 ' + 120 * s + ' 0Z" fill="' + d + '"/><path d="M' + x + ' ' + (y - 180 * s) + 'v' + (-60 * s) + '" stroke="' + d + '" stroke-width="' + 6 * s + '"/><circle cx="' + x + '" cy="' + (y - 244 * s) + '" r="' + 8 * s + '" fill="#ff4a4a"/>';
    for (var i = 0; i < 5; i++) g += '<rect x="' + (x - 112 * s + i * 48 * s) + '" y="' + (y - 90 * s) + '" width="' + 30 * s + '" height="' + 26 * s + '" rx="' + 4 * s + '" fill="' + win + '"/>';
    g += '<rect x="' + (x - 20 * s) + '" y="' + (y - 50 * s) + '" width="' + 40 * s + '" height="' + 50 * s + '" fill="' + (lit ? '#5ef0ff' : '#2a323c') + '"/>';
    return g;
  }
  function storyBg(kind) {
    var r = A.rng(31), st = '';
    for (var i = 0; i < 80; i++) st += '<circle cx="' + (r() * 1200).toFixed(0) + '" cy="' + (r() * 380).toFixed(0) + '" r="' + (0.6 + r() * 1.5).toFixed(1) + '" fill="#fff" opacity="' + (0.3 + r() * 0.6).toFixed(2) + '"/>';
    var dawn = kind === 'frei';
    return '<svg viewBox="0 0 1200 700" preserveAspectRatio="xMaxYMid slice" aria-hidden="true"><defs><linearGradient id="bgl-sky" x1="0" y1="0" x2="0" y2="1">' +
      (dawn ? '<stop offset="0" stop-color="#2a4a8a"/><stop offset=".6" stop-color="#e2a0c0"/><stop offset="1" stop-color="#ffe6c8"/>' : '<stop offset="0" stop-color="#040a1e"/><stop offset=".7" stop-color="#14284a"/><stop offset="1" stop-color="#2a4a6a"/>') +
      '</linearGradient><linearGradient id="bgl-aur" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5ee6a8" stop-opacity="0"/><stop offset=".5" stop-color="#5ee6a8" stop-opacity=".6"/><stop offset="1" stop-color="#a86aff" stop-opacity="0"/></linearGradient></defs>' +
      '<rect width="1200" height="700" fill="url(#bgl-sky)"/>' + (dawn ? '' : st + '<path d="M0 200C300 100 600 260 1200 120v60C700 320 300 160 0 260Z" fill="url(#bgl-aur)" class="glow-pulse"/>') +
      '<path d="M0 560 200 300l120 140 180-260 200 240 140-120 180 160 180-120V700H0Z" fill="#e8f0f8" opacity="' + (dawn ? 1 : 0.85) + '"/><path d="M200 300l40 60-40-10-40 30ZM500 180l60 90-60-20-50 40Z" fill="#fff"/>' +
      labArt(640, 560, 1.4, !dawn, false) + '<path d="M0 600C400 570 800 590 1200 570V700H0Z" fill="#d8e4f0"/></svg>';
  }

  A.addHouse({
    key: 'labor', name: 'Das Forschungslabor', short: 'Labor', doneTitle: 'Station verlassen!',
    icon: 'M9.5 3h5M10.5 3v6.2L5.6 17.6A2.2 2.2 0 0 0 7.5 21h9a2.2 2.2 0 0 0 1.9-3.4l-4.9-8.4V3M7.5 15h9',
    art: labArt, artH: 260,
    theme: { sky: ['#040a1e', '#1a3a5a'], wall: ['#c8d2dc', '#8a96a4'], trim: '#4a5664', roofC: '#5a6674', ground: '#d8e4f0', earth: ['#5a6674', '#2a323c'], tree: '#14284a', roof: 'flat' },
    layout: [[0, 0], [1, 0], [0, 1, 2], [0, 2, 2]], goal: 'top',
    rooms: [
      {
        key: 'schleuse', name: 'Die Schleuse', icon: 'M4 21V5h16v16M9 21V9h6v12M4 5l3-2h10l3 2', act: actS, hint: hintS, turn: true,
        walls: [sInnen, sSpinde, sDusche, sAussen], wallNames: ['Innentür', 'Spinde', 'Dusche', 'Außentür'],
        wallIntro: [null, 'Drei Spinde und eine Holzbank mit Schublade. Daneben hängt eine Jacke.', 'Eine Dekontaminationsdusche mit Glaswand und einem Steuerpult.', 'Die Außentür. Draußen Schnee und Nordlicht. Auf einer Ablage steht ein Ständer mit Röhrchen.'],
        intro: 'Die Schleuse der Forschungsstation. Die Tür ins Labor öffnet sich nur nach der Dekontamination – und mit Ausweis.'
      },
      {
        key: 'genlabor', name: 'Das Genlabor', icon: 'M7 3c0 6 10 6 10 12s-10 6-10 6M17 3c0 6-10 6-10 12M8 7h8M8 17h8', act: actG, hint: hintG, turn: true,
        walls: [gMikro, gKuehl, gZentri, gAnalyse], wallNames: ['Mikroskop', 'Kühlschrank', 'Zentrifuge', 'Analyse'],
        wallIntro: [null, 'Ein Probenkühlschrank – minus 80 Grad. Er hat ein Schloss mit Buchstaben.', 'Eine Zentrifuge und ein Ständer mit Röhrchen.', 'Das Analysegerät und die Tür zum Kontrollraum.'],
        intro: 'Das Genlabor! Überall summen Geräte. Die Tür zum Kontrollraum wird vom Analysegerät gesteuert.',
        views: { mikro: { name: 'Mikroskop', from: 'mikroskop', svg: viewMikro, intro: 'Alles verschwommen. Dreh an den Rädern, bis das Bild scharf ist.' } }
      },
      {
        key: 'kontroll', name: 'Der Kontrollraum', icon: 'M13 2 4 14h7l-2 8 9-12h-7Z', act: actK, hint: hintK, turn: true,
        walls: [kKern, kSchalt, kAusgang], wallNames: ['Energiekern', 'Schaltwand', 'Notausgang'],
        wallIntro: [null, 'Eine Schaltwand mit fünf Hebeln. Daneben steht ein Kaffeebecher.', 'Der Notausgang, ein roter Werkzeugschrank – und ein kleiner Roboter.'],
        intro: 'Der Kontrollraum liegt im roten Notlicht. Der Strom ist ausgefallen – der Energiekern ist dunkel.'
      },
      {
        key: 'seilbahn', name: 'Die Seilbahnstation', icon: 'M2 5l20-2M12 4v5M6 9h12a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2ZM4 14h16', act: actB, hint: hintB, turn: true,
        walls: [bGondel, bPult, bKasse, bMaschine], wallNames: ['Gondel', 'Steuerpult', 'Kasse', 'Maschinenraum'],
        wallIntro: [null, 'Das Steuerpult der Seilbahn. Darunter steht eine rote Werkzeugkiste.', 'Das Kassenhäuschen. Auf dem Tresen liegt ein Fahrplan.', 'Die große Seilscheibe – und ein Sicherungskasten.'],
        intro: 'Die Bergstation der Seilbahn. Gondel 7 wartet – aber alles ist dunkel. Jemand hat den Strom abgedreht!'
      }
    ],
    items: items,
    notes: {
      farbcode: { t: 'Merkzettel aus der Bank', x: 'Spind 2: so hoch wie die Röhrchen. Reihenfolge: Rot · Grün · Blau · Gelb' },
      roehrchen: { t: 'Röhrchenständer an der Außentür', x: 'Rot 3 · Grün 7 · Blau 1 · Gelb 5' },
      fahrplan: { t: 'Fahrplan der Seilbahn', x: 'Erste Bergfahrt: 7:45' },
      foto: { t: 'Foto auf der Wartebank', x: '„Klasse 4b – Alte Schule am Uhrturm. H. + K. – Erfinder für immer!“' },
      elsterB: { t: 'Rückseite des Fahrplans', x: '„Bin schon unten im Tal. Danke für den Strom! – E.“' },
      basen: { t: 'Plakat Basenpaare', x: 'A gehört zu T, C gehört zu G.' },
      strang: { t: 'Unter dem Mikroskop', x: 'DNA-Strang: A T T G C' },
      balance: { t: 'Schild an der Zentrifuge', x: 'Immer ausbalancieren: Röhrchen im gleichen Abstand, wie ein Dreieck.' },
      symbole: { t: 'Aufkleber hinter dem Klemmbrett', x: 'Werkzeugschrank: Blitz – Atom – Zahnrad' },
      kuehlung: { t: 'Zettel unter dem Kaffeebecher', x: 'Notkühlung: genau 13 Einheiten. Jeder Hebel oben zählt seine Zahl (16 · 8 · 4 · 2 · 1).' }
    },
    doors: {
      doorL1: 'Grünes Licht! Die Schiebetür gleitet zur Seite.',
      doorL2: 'Analyse abgeschlossen – die Tür zum Kontrollraum fährt hoch!',
      doorL3: 'Der Notausgang fährt hoch. Ein verschneiter Steg führt hinüber zur Seilbahnstation!',
      doorL4: 'Ruckel, ruckel – Gondel 7 setzt sich in Bewegung und schwebt ins Tal!'
    },
    chars: { pixel: { name: 'Pixel', art: charPixel } },
    stories: {
      intro: [
        { bg: { art: storyBg('nacht') }, who: 'klee', t: '„Da oben ist die Forschungsstation Polarstern. Die letzte Gondel fährt gleich – ich bleibe unten beim Wagen. Pass auf dich auf!“' },
        { bg: { art: storyBg('nacht') }, t: 'Oben an der Station ist es still. Zu still. Eine schwarz-weiße Feder liegt im Schnee vor der Tür …' },
        { bg: { art: storyBg('nacht') }, t: 'Kaum bist du in der Schleuse, heult ein Alarm. Das Licht flackert rot – die Station verriegelt sich!' },
        { bg: { r: 0 }, who: 'pixel', voice: true, t: '„Piep! Hier spricht Pixel. Eine Frau im Federmantel hat die Energiezelle aus unserem Kern geholt! Ohne Strom hat sich alles verriegelt – und ich hänge im Kontrollraum fest.“' },
        { bg: { r: 0 }, who: 'pixel', voice: true, t: '„Komm zu mir. In der Station gibt es eine Ersatzzelle – wir finden sie zusammen. Piep-piep!“' }
      ],
      levels: [
        [{ bg: { r: 0 }, who: 'pixel', voice: true, t: '„Sauber! Dekontaminiert und eingecheckt. Im Genlabor wartet die nächste Sicherung.“' }],
        [{ bg: { r: 1 }, who: 'pixel', voice: true, t: '„Probe 7 ist heil – unsere Pflanze, die im Eis wächst! Die Elster hat sie nicht angerührt. Sie wollte nur eins: Strom.“' },
          { bg: { r: 1 }, who: 'pixel', voice: true, t: '„Wozu braucht eine Diebin eine Energiezelle? Rätselhaft. Schnell in den Kontrollraum!“' }],
        [{ bg: { r: 2, wall: 2, f: { power: true, cool: true, doorL3: true } }, who: 'pixel', t: '„Piep! Station gerettet! Und schau – frische Fußspuren im Schnee, hinüber zur Seilbahnstation. Die Elster will ins Tal!“' }],
        [{ bg: { art: storyBg('frei') }, t: 'Die Gondel schwebt durch den Morgen ins Tal. Unten wartet Klee. Du zeigst ihm das Foto von der Wartebank.' },
          { bg: { art: storyBg('frei') }, who: 'klee', t: '„Das … das bin ja ich! Und neben mir: Henni. Henni Elster. Wir haben zusammen getüftelt, jeden Tag. Dann ist sie weggezogen …“' },
          { bg: { art: storyBg('frei') }, who: 'klee', t: '„Die Alte Schule am Uhrturm. Dahin will sie. Komm – heute Nacht klären wir das!“' }]
      ]
    }
  });
});
