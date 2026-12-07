/* Das Erfinderhaus – Escape Room
   Drei Räume (Arbeitszimmer, Gewächshaus-Labor, Sternwarte), Point-and-Click,
   Inventar mit Kombinieren, Nahansichten mit Rätseln, Notizbuch, gestufte Tipps,
   Zeitmessung, Sterne-Wertung und Speicherstand im Browser. Kein Build-Schritt. */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var COLLECTION = 'https://bzjrdt2rzb-maker.github.io/Nr5-spielesammlung/';
  var KEY_SAVE = 'erfinderhaus-save-v1', KEY_BEST = 'erfinderhaus-best-v1', KEY_OPTS = 'erfinderhaus-opts-v1';
  var store = {
    get: function (k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* privater Modus */ } },
    del: function (k) { try { localStorage.removeItem(k); } catch (e) { /* egal */ } }
  };
  var opts = Object.assign({ sound: true, calm: false }, store.get(KEY_OPTS) || {});

  /* ================= Ton (WebAudio, synthetisch) ================= */
  var ac = null;
  function actx() {
    if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ac = null; } }
    if (ac && ac.state === 'suspended') ac.resume();
    return ac;
  }
  function tone(f, d, type, v, when, slide) {
    if (!opts.sound) return;
    var c = actx(); if (!c) return;
    var t = c.currentTime + (when || 0);
    var o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v || 0.12, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(c.destination);
    o.start(t); o.stop(t + d + 0.05);
  }
  var sfx = {
    click: function () { tone(520, 0.06, 'triangle', 0.07); },
    look: function () { tone(330, 0.12, 'sine', 0.06, 0, 440); },
    pick: function () { [660, 880, 1320].forEach(function (f, i) { tone(f, 0.2, 'triangle', 0.1, i * 0.07); }); },
    ok: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, 0.3, 'sine', 0.13, i * 0.09); }); },
    err: function () { tone(190, 0.22, 'square', 0.05, 0, 110); },
    open: function () { tone(120, 0.6, 'sawtooth', 0.04, 0, 60); tone(260, 0.35, 'triangle', 0.07, 0.15, 520); },
    bell: function (f) { tone(f, 1.2, 'sine', 0.2); tone(f * 2.76, 0.5, 'sine', 0.035); tone(f * 5.4, 0.25, 'sine', 0.015); },
    win: function () { [523, 659, 784, 1047, 1319, 1568].forEach(function (f, i) { tone(f, 0.45, 'triangle', 0.11, i * 0.12); }); },
    sw: function () { tone(1100, 0.03, 'square', 0.05); tone(700, 0.04, 'square', 0.04, 0.04); },
    water: function () { for (var i = 0; i < 7; i++) tone(500 + Math.random() * 600, 0.09, 'sine', 0.05, i * 0.06, 260); },
    beep: function () { tone(1250, 0.07, 'square', 0.04); }
  };

  /* ================= Hilfsfunktionen für Grafik ================= */
  function rng(seed) {
    return function () {
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function gearD(cx, cy, ro, ri, n) {
    var d = '', step = Math.PI * 2 / n, w = step * 0.18;
    function P(r, a) { return (cx + r * Math.cos(a)).toFixed(1) + ' ' + (cy + r * Math.sin(a)).toFixed(1); }
    for (var i = 0; i < n; i++) {
      var a = i * step;
      d += (i ? 'L' : 'M') + P(ri, a) + 'L' + P(ro, a + w) + 'L' + P(ro, a + step / 2 - w) + 'L' + P(ri, a + step / 2);
    }
    return d + 'Z';
  }
  function filters(p) {
    return '<filter id="' + p + 'sh" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="10" stdDeviation="9" flood-color="#000" flood-opacity=".5"/></filter>' +
      '<filter id="' + p + 'soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="12"/></filter>' +
      '<filter id="' + p + 'glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>';
  }
  /* Symbole für Drehscheiben, Kolben und Himmel (Raster -10..10) */
  var SYM = {
    kreis: '<circle r="7"/>',
    dreieck: '<path d="M0-8 8 6.5H-8Z"/>',
    quadrat: '<rect x="-6.5" y="-6.5" width="13" height="13" rx="1.5"/>',
    mond: '<path d="M2.5-8.2A8.5 8.5 0 1 0 8.4 4 6.6 6.6 0 0 1 2.5-8.2Z"/>',
    stern: '<path d="m0-8.8 2.6 5.4 5.9.8-4.3 4.1 1 5.9L0 4.6l-5.2 2.8 1-5.9-4.3-4.1 5.9-.8Z"/>',
    sonne: '<circle r="4.2"/><path d="M0-9.5v2.6M0 6.9v2.6M-9.5 0h2.6M6.9 0h2.6M-6.7-6.7l1.8 1.8M4.9 4.9l1.8 1.8M-6.7 6.7l1.8-1.8M4.9-4.9l1.8-1.8"/>',
    komet: '<circle cx="4" cy="-4" r="3.6"/><path d="M1.2-1.2-8.5 8.5M.6-4.8-6 1.8M4.8.6-1.8 7.2"/>',
    planet: '<circle r="5"/><path d="M-9.6 3.4C-11.4 6.3 3 3.3 9.6-3.4 11.4-6.3-3-3.3-9.6 3.4Z"/>',
    welle: '<path d="M-9 0c3-5 6-5 9 0s6 5 9 0"/>'
  };
  var SYM_NAME = { kreis: 'Kreis', dreieck: 'Dreieck', quadrat: 'Quadrat', mond: 'Mond', stern: 'Stern', sonne: 'Sonne', komet: 'Komet', planet: 'Planet', welle: 'Welle' };
  function sym(name, x, y, s, color, sw, fill) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')" fill="' + (fill || 'none') + '" stroke="' + color + '" stroke-width="' + (sw || 2) + '" stroke-linecap="round" stroke-linejoin="round">' + SYM[name] + '</g>';
  }
  function symSvg(name, color) { return '<svg viewBox="-12 -12 24 24" aria-hidden="true">' + sym(name, 0, 0, 1, color || 'currentColor', 2.2) + '</svg>'; }

  /* ================= Gegenstände ================= */
  var ITEMS = {
    batterie: { name: 'Batterie', desc: 'Eine kleine Batterie aus der Wanduhr. Sie ist noch voll.' },
    uvlampe: { name: 'UV-Lampe', desc: 'Eine Taschenlampe mit violettem Glas. Das Batteriefach ist leer.' },
    uvlampe2: { name: 'UV-Lampe (geladen)', desc: 'Sie leuchtet violett. Damit wird unsichtbare Schrift sichtbar – aber nur im Dunkeln.' },
    kanne: { name: 'Gießkanne', desc: 'Eine alte Gießkanne aus Blech. Leer.' },
    kanne2: { name: 'Gießkanne (voll)', desc: 'Randvoll mit frischem Wasser.' },
    zahnrad: { name: 'Zahnrad', desc: 'Ein schweres Zahnrad aus Messing. Es sieht aus, als gehöre es in eine Maschine.' },
    linse: { name: 'Linse', desc: 'Eine geschliffene Glaslinse in einem Messingring. Passt in ein Fernrohr.' }
  };
  var ITEM_DEFS = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' +
    '<linearGradient id="it-bat" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1d2430"/><stop offset=".4" stop-color="#4b5566"/><stop offset="1" stop-color="#151a22"/></linearGradient>' +
    '<linearGradient id="it-cop" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a4a12"/><stop offset=".4" stop-color="#f6b25a"/><stop offset="1" stop-color="#7a3d0a"/></linearGradient>' +
    '<linearGradient id="it-metal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d8dee8"/><stop offset=".45" stop-color="#7d8796"/><stop offset="1" stop-color="#3b4350"/></linearGradient>' +
    '<linearGradient id="it-tin" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2e7d6b"/><stop offset=".45" stop-color="#6fd3b5"/><stop offset="1" stop-color="#1f5a4c"/></linearGradient>' +
    '<linearGradient id="it-brass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0c0"/><stop offset=".4" stop-color="#e9b949"/><stop offset="1" stop-color="#8a560f"/></linearGradient>' +
    '<radialGradient id="it-glass" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff" stop-opacity=".95"/><stop offset=".35" stop-color="#bfe9ff" stop-opacity=".6"/><stop offset="1" stop-color="#4a8fc0" stop-opacity=".55"/></radialGradient>' +
    '<linearGradient id="it-beam" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d9a3ff" stop-opacity=".9"/><stop offset="1" stop-color="#d9a3ff" stop-opacity="0"/></linearGradient>' +
    '</defs></svg>';
  function itemIcon(id) {
    var s = '<svg viewBox="0 0 64 64" aria-hidden="true">';
    if (id === 'batterie') {
      s += '<rect x="27" y="5" width="10" height="7" rx="2" fill="#cfd6dd" stroke="#11151b" stroke-width="2"/>' +
        '<rect x="20" y="10" width="24" height="46" rx="6" fill="url(#it-bat)" stroke="#11151b" stroke-width="2"/>' +
        '<path d="M21 26V16a5 5 0 0 1 5-5h12a5 5 0 0 1 5 5v10Z" fill="url(#it-cop)"/>' +
        '<path d="M32 33v12M26 39h12" stroke="#ffe3a1" stroke-width="3" stroke-linecap="round"/>' +
        '<rect x="24" y="14" width="3.5" height="38" rx="1.75" fill="#fff" opacity=".28"/>';
    } else if (id === 'uvlampe' || id === 'uvlampe2') {
      var on = id === 'uvlampe2';
      if (on) s += '<path d="M40 22 64 6v38L42 40Z" fill="url(#it-beam)" transform="rotate(-30 40 31)" opacity=".8"/>';
      s += '<g transform="rotate(-30 32 32)">' +
        '<rect x="8" y="26" width="30" height="12" rx="4" fill="url(#it-metal)" stroke="#1b2028" stroke-width="2"/>' +
        '<path d="M12 28v8M16 28v8M20 28v8" stroke="#2b313b" stroke-width="1.6" opacity=".7"/>' +
        '<rect x="24" y="24" width="7" height="4" rx="1.5" fill="#c84b5a" stroke="#1b2028" stroke-width="1.5"/>' +
        '<path d="M38 24 52 18v28l-14-6Z" fill="url(#it-metal)" stroke="#1b2028" stroke-width="2" stroke-linejoin="round"/>' +
        '<ellipse cx="52" cy="32" rx="3.6" ry="14" fill="' + (on ? '#f0d4ff' : '#5b3290') + '" stroke="#1b2028" stroke-width="2"/>' +
        (on ? '<ellipse cx="52" cy="32" rx="6" ry="16" fill="#c77dff" opacity=".45"/>' : '') +
        '<rect x="10" y="28" width="26" height="2.5" rx="1.2" fill="#fff" opacity=".5"/></g>';
    } else if (id === 'kanne' || id === 'kanne2') {
      s += '<path d="M19 28C18 12 38 12 37 28" fill="none" stroke="#1f5a4c" stroke-width="4" stroke-linecap="round"/>' +
        '<path d="M40 36 55 20l3 3-14 17Z" fill="url(#it-tin)" stroke="#123a31" stroke-width="2" stroke-linejoin="round"/>' +
        '<ellipse cx="57" cy="21" rx="4" ry="5" transform="rotate(45 57 21)" fill="#4cae94" stroke="#123a31" stroke-width="2"/>' +
        '<path d="M12 28h32l-3 28H15Z" fill="url(#it-tin)" stroke="#123a31" stroke-width="2" stroke-linejoin="round"/>' +
        '<path d="M13 34h30" stroke="#123a31" stroke-width="2" opacity=".5"/>' +
        '<rect x="17" y="30" width="3" height="22" rx="1.5" fill="#fff" opacity=".35"/>';
      if (id === 'kanne2') s += '<ellipse cx="28" cy="29" rx="15" ry="3" fill="#7fd6ff"/><g fill="#7fd6ff" stroke="#1d6f96" stroke-width="1"><path d="M59 28c0 2-1.5 3.5-3 3.5S53 30 53 28s3-5 3-5 3 3 3 5Z"/><path d="M62 38c0 1.6-1.2 2.8-2.4 2.8s-2.4-1.2-2.4-2.8 2.4-4 2.4-4 2.4 2.4 2.4 4Z"/></g>';
    } else if (id === 'zahnrad') {
      s += '<path d="' + gearD(32, 32, 27, 20, 12) + '" fill="url(#it-brass)" stroke="#6b3d08" stroke-width="2" stroke-linejoin="round"/>' +
        '<circle cx="32" cy="32" r="13" fill="none" stroke="#8a560f" stroke-width="2" opacity=".7"/>' +
        '<circle cx="32" cy="32" r="6.5" fill="#2a1a08" stroke="#6b3d08" stroke-width="2"/>' +
        '<path d="M18 22a17 17 0 0 1 10-7" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".6"/>';
    } else if (id === 'linse') {
      s += '<circle cx="32" cy="32" r="24" fill="url(#it-brass)" stroke="#6b3d08" stroke-width="2"/>' +
        '<circle cx="32" cy="32" r="18" fill="url(#it-glass)" stroke="#6b3d08" stroke-width="2"/>' +
        '<path d="M21 26a12 12 0 0 1 9-8" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>' +
        '<circle cx="40" cy="41" r="2.5" fill="#fff" opacity=".7"/>';
    }
    return s + '</svg>';
  }

  /* ================= Notizen ================= */
  var NOTES = {
    zettel: { t: 'Zettel hinter dem Gemälde', x: '„Nur die bunten Bücher sagen die Wahrheit. Lies sie so: Rot, dann Blau, dann Grün.“' },
    buecher: { t: 'Bücherregal', x: 'Drei bunte Buchrücken, von links: Grün 9 · Rot 7 · Blau 3' },
    uv: { t: 'Leuchtschrift (UV-Licht)', x: 'An der Wand über dem Schreibtisch leuchtet: 2 8 1 5' },
    tafel: { t: 'Tafel im Labor', x: 'Kreide-Reihenfolge: blauer Kolben → grüner Kolben → gelber Kolben' },
    kolben: { t: 'Kolben im Regal', x: 'Blau trägt einen Mond · Grün ein Dreieck · Gelb einen Kreis' },
    noten: { t: 'Notenblatt', x: 'Melodie (Punkte auf den Klangstäben): 3 · 5 · 1 · 4 · 2 · 3' },
    himmel: { t: 'Blick durchs Fernrohr', x: 'Eine Sternenbahn: Komet → Planet → Mond → Stern' }
  };

  /* ================= Spielstand ================= */
  var S = null;
  function fresh() { return { v: 1, room: 0, inv: [], f: {}, p: {}, notes: [], t: 0, h: 0, roomStart: 0, hk: '', hl: 0, done: false }; }
  function save() { if (S) store.set(KEY_SAVE, S); }
  var sel = null;            // ausgewählter Gegenstand
  var playing = false;
  var paused = false;

  /* ================= Räume: Grafik ================= */
  function hs(id, label, inner, extra) {
    return '<g class="hs" data-hs="' + id + '" tabindex="0" role="button" aria-label="' + label + '"' + (extra || '') + '>' + inner + '</g>';
  }

  /* ---------- Raum 1: Arbeitszimmer ---------- */
  function shelfBooks() {
    var r = rng(11), cols = ['#5b3a29', '#3f4a3a', '#6b5537', '#4a3a5c', '#7a5a3a', '#33414f', '#5e2f2f', '#544238', '#2f3d33'];
    var special = { 0: ['#e0433f', 5], 1: ['#3b78e7', 2], 2: ['#33b864', 7] };
    var out = '';
    [236, 344, 452, 560].forEach(function (bottom, ri) {
      var x = 86, i = 0;
      while (x < 300) {
        var sp = special[ri] && special[ri][1] === i;
        var w = sp ? 22 : 12 + Math.floor(r() * 12);
        if (x + w > 305) break;
        var h = sp ? 94 : 60 + Math.floor(r() * 30);
        var c = sp ? special[ri][0] : cols[Math.floor(r() * cols.length)];
        if (!sp && ri === 3 && i === 4) { // liegender Bücherstapel
          out += '<rect x="' + x + '" y="' + (bottom - 14) + '" width="54" height="14" rx="2" fill="#4a3a5c"/><rect x="' + (x + 3) + '" y="' + (bottom - 27) + '" width="48" height="13" rx="2" fill="#6b5537"/><rect x="' + (x + 6) + '" y="' + (bottom - 39) + '" width="42" height="12" rx="2" fill="#33414f"/>';
          x += 58; i++; continue;
        }
        var y = bottom - h;
        if (sp) out += '<rect x="' + (x + 3) + '" y="' + (y + 4) + '" width="' + w + '" height="' + h + '" fill="#000" opacity=".45"/>';
        out += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="2" fill="' + c + '"/>' +
          '<rect x="' + (x + w * 0.72) + '" y="' + y + '" width="' + (w * 0.28) + '" height="' + h + '" fill="#000" opacity=".25"/>' +
          '<rect x="' + (x + 1.5) + '" y="' + y + '" width="2" height="' + h + '" fill="#fff" opacity="' + (sp ? 0.35 : 0.12) + '"/>' +
          '<path d="M' + x + ' ' + (y + 10) + 'h' + w + 'M' + x + ' ' + (bottom - 10) + 'h' + w + '" stroke="#e9c46a" stroke-width="' + (sp ? 2.5 : 1.5) + '" opacity="' + (sp ? 0.9 : 0.4) + '"/>';
        if (sp) out += '<circle cx="' + (x + w / 2) + '" cy="' + (y + h / 2) + '" r="5" fill="#fff4d6" opacity=".85"/>';
        x += w + 1; i++;
      }
    });
    return out;
  }
  function painting(p) {
    return '<rect x="470" y="120" width="240" height="200" rx="4" fill="url(#' + p + 'gold)"/>' +
      '<rect x="480" y="130" width="220" height="180" fill="none" stroke="#7a4a0e" stroke-width="2"/>' +
      '<rect x="488" y="138" width="204" height="164" fill="url(#' + p + 'sky)"/>' +
      '<circle cx="530" cy="172" r="13" fill="#fff4d6"/><circle cx="535" cy="168" r="11" fill="#2a3768" opacity=".25"/>' +
      '<path d="M488 248c40-6 80 4 120-2s60-8 84 0v54H488Z" fill="#244a6b"/>' +
      '<path d="M488 262c50-4 90 6 130 0s50-6 74 0" stroke="#9fd3ff" stroke-width="2" fill="none" opacity=".4"/>' +
      '<path d="M624 182l-18 84h54l-18-84Z" fill="#f4efe6"/><path d="M621 196h24l3 14h-30ZM614 224h38l3 14h-44Z" fill="#c8323c"/>' +
      '<rect x="618" y="168" width="30" height="16" rx="2" fill="#ffd166"/><path d="M612 168h42l-21-14Z" fill="#3a2a2a"/>' +
      '<path d="M648 176 692 156v40Z" fill="#ffe8a8" opacity=".55"/>' +
      '<path d="M590 268c10-12 40-14 76-4l26 6v32H586Z" fill="#3b3330"/>';
  }
  function room1() {
    var p = 'r1-';
    return '<svg class="scene enter" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid meet" aria-label="Arbeitszimmer">' +
      '<defs>' +
      '<linearGradient id="r1-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#12251f"/><stop offset="1" stop-color="#21443a"/></linearGradient>' +
      '<pattern id="r1-pat" width="64" height="64" patternUnits="userSpaceOnUse"><path d="M32 8 46 32 32 56 18 32Z" fill="none" stroke="#d9b45a" stroke-opacity=".11" stroke-width="2"/><circle cx="0" cy="0" r="3" fill="#d9b45a" fill-opacity=".14"/><circle cx="64" cy="0" r="3" fill="#d9b45a" fill-opacity=".14"/><circle cx="0" cy="64" r="3" fill="#d9b45a" fill-opacity=".14"/><circle cx="64" cy="64" r="3" fill="#d9b45a" fill-opacity=".14"/></pattern>' +
      '<linearGradient id="r1-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5c3519"/><stop offset="1" stop-color="#3a2010"/></linearGradient>' +
      '<linearGradient id="r1-woodV" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#40240f"/><stop offset=".5" stop-color="#6e4122"/><stop offset="1" stop-color="#3a200d"/></linearGradient>' +
      '<linearGradient id="r1-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2e1b0e"/><stop offset="1" stop-color="#6a4325"/></linearGradient>' +
      '<linearGradient id="r1-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe3a1"/><stop offset=".45" stop-color="#c8891f"/><stop offset=".55" stop-color="#e9b949"/><stop offset="1" stop-color="#7a4a0e"/></linearGradient>' +
      '<radialGradient id="r1-warm" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffcf7a" stop-opacity=".42"/><stop offset="1" stop-color="#ffcf7a" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="r1-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c2a5a"/><stop offset=".7" stop-color="#b86a6a"/><stop offset="1" stop-color="#f0a060"/></linearGradient>' +
      '<linearGradient id="r1-beyond" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bff5e4"/><stop offset="1" stop-color="#2f7d6b"/></linearGradient>' +
      '<linearGradient id="r1-shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3fbf7a"/><stop offset="1" stop-color="#145a36"/></linearGradient>' +
      '<radialGradient id="r1-globe" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#9fd8ff"/><stop offset="1" stop-color="#1f5a8a"/></radialGradient>' +
      '<radialGradient id="r1-vig" cx=".5" cy=".45" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".6"/></radialGradient>' +
      '<radialGradient id="r1-uv" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#c77dff" stop-opacity=".45"/><stop offset="1" stop-color="#c77dff" stop-opacity="0"/></radialGradient>' +
      filters(p) + '</defs>' +
      // Wand
      '<g class="hs bg" data-hs="wand"><rect width="1200" height="560" fill="url(#r1-wall)"/><rect width="1200" height="560" fill="url(#r1-pat)"/></g>' +
      '<ellipse cx="470" cy="370" rx="300" ry="220" fill="url(#r1-warm)" pointer-events="none"/>' +
      '<rect width="1200" height="24" fill="#24150b"/><rect y="24" width="1200" height="5" fill="#c9a24a" opacity=".55"/><rect y="29" width="1200" height="8" fill="#000" opacity=".25"/>' +
      // Vertäfelung + Boden
      '<rect y="470" width="1200" height="90" fill="url(#r1-wood)"/>' +
      (function () { var s = ''; for (var x = 14; x < 1200; x += 118) s += '<rect x="' + x + '" y="484" width="104" height="62" rx="4" fill="none" stroke="#24130a" stroke-width="3"/><path d="M' + (x + 3) + ' 545h100" stroke="#8a5a32" stroke-width="1.5" opacity=".5"/>'; return s; })() +
      '<rect y="464" width="1200" height="10" fill="#6b3f1f"/><rect y="464" width="1200" height="2" fill="#c08850" opacity=".6"/>' +
      '<rect y="560" width="1200" height="240" fill="url(#r1-floor)"/>' +
      '<g stroke="#1e1108" stroke-width="2" opacity=".55"><path d="M0 588h1200M0 622h1200M0 664h1200M0 714h1200M0 772h1200"/>' +
      '<path d="M140 560v28M520 560v28M880 560v28M300 588v34M700 588v34M1060 588v34M90 622v42M480 622v42M860 622v42M240 664v50M640 664v50M1020 664v50M120 714v58M520 714v58M920 714v58"/></g>' +
      '<rect y="552" width="1200" height="14" fill="#24130a"/><rect y="552" width="1200" height="2" fill="#8a5a32" opacity=".7"/>' +
      // Teppich
      '<g><ellipse cx="610" cy="700" rx="400" ry="84" fill="#000" opacity=".3"/><ellipse cx="600" cy="690" rx="392" ry="80" fill="#6d1a26"/>' +
      '<ellipse cx="600" cy="690" rx="350" ry="64" fill="none" stroke="#d9a441" stroke-width="4" opacity=".8"/><ellipse cx="600" cy="690" rx="300" ry="50" fill="#8e2a35"/>' +
      '<ellipse cx="600" cy="690" rx="200" ry="30" fill="none" stroke="#d9a441" stroke-width="3" stroke-dasharray="14 10" opacity=".7"/><path d="M560 690l40-14 40 14-40 14Z" fill="#d9a441" opacity=".8"/></g>' +
      // Bücherregal
      hs('regal', 'Bücherregal',
        '<g filter="url(#r1-sh)"><rect x="50" y="96" width="290" height="22" rx="4" fill="#7a4a26"/><rect x="60" y="110" width="270" height="490" rx="4" fill="url(#r1-woodV)"/>' +
        '<rect x="78" y="128" width="234" height="454" fill="#1a0f08"/></g>' +
        '<rect x="78" y="128" width="234" height="20" fill="#000" opacity=".35"/>' + shelfBooks() +
        [236, 344, 452, 560].map(function (y) { return '<rect x="72" y="' + y + '" width="246" height="14" fill="#6b3f1f"/><rect x="72" y="' + y + '" width="246" height="2.5" fill="#c08850" opacity=".7"/>'; }).join('') +
        '<rect x="50" y="96" width="290" height="3" rx="1.5" fill="#d9a46a" opacity=".6"/>') +
      // Pflanze
      hs('pflanze', 'Zimmerpflanze',
        '<ellipse cx="376" cy="602" rx="40" ry="8" fill="#000" opacity=".35"/>' +
        '<g fill="#2f8a4a" stroke="#174d28" stroke-width="2"><path d="M376 540c-30-40-56-44-66-40 10 20 34 38 66 40Z"/><path d="M376 540c24-50 52-58 64-54-6 24-30 46-64 54Z"/><path d="M376 540c-6-50 6-80 16-86 8 26 2 60-16 86Z" fill="#3fa65c"/><path d="M376 540c-40-14-60-4-66 4 22 10 46 8 66-4Z" fill="#3fa65c"/></g>' +
        '<path d="M348 540h56l-8 60h-40Z" fill="#c4643a" stroke="#6e3016" stroke-width="2"/><rect x="344" y="534" width="64" height="12" rx="3" fill="#d97a4a" stroke="#6e3016" stroke-width="2"/>') +
      // Nagel
      '<circle cx="590" cy="112" r="4" fill="#b08a4a"/>' +
      // Gemälde (hängt) bzw. Nische
      '<g data-if="painting"><rect x="540" y="168" width="100" height="96" rx="4" fill="#0b0604" stroke="#3a2414" stroke-width="5"/><path d="M546 196h88M546 226h88M574 174v22M612 196v30M574 226v32" stroke="#2a1a10" stroke-width="2"/><rect x="540" y="168" width="100" height="10" fill="#000" opacity=".5"/></g>' +
      '<g data-if="!painting">' + hs('bild', 'Gemälde mit Leuchtturm', '<g transform="rotate(-2.5 590 220)" filter="url(#r1-sh)">' + painting(p) + '</g><path d="M590 112 500 124M590 112l90 4" stroke="#6b5537" stroke-width="1.5"/>') + '</g>' +
      // Wanduhr
      hs('uhr', 'Wanduhr',
        '<g filter="url(#r1-sh)"><path d="M790 160a50 50 0 0 1 100 0v150a10 10 0 0 1-10 10h-80a10 10 0 0 1-10-10Z" fill="url(#r1-woodV)" stroke="#2a160a" stroke-width="3"/></g>' +
        '<circle cx="840" cy="166" r="41" fill="url(#r1-gold)"/><circle cx="840" cy="166" r="35" fill="#f5ead0"/>' +
        (function () { var s = ''; for (var i = 0; i < 12; i++) { var a = i * Math.PI / 6; s += '<path d="M' + (840 + 29 * Math.sin(a)).toFixed(1) + ' ' + (166 - 29 * Math.cos(a)).toFixed(1) + 'L' + (840 + 33 * Math.sin(a)).toFixed(1) + ' ' + (166 - 33 * Math.cos(a)).toFixed(1) + '" stroke="#3b2a1a" stroke-width="' + (i % 3 ? 1.5 : 3) + '"/>'; } return s; })() +
        '<path d="M840 166l14 9" stroke="#1a120a" stroke-width="4" stroke-linecap="round"/><path d="M840 166l26-2" stroke="#1a120a" stroke-width="2.5" stroke-linecap="round"/><circle cx="840" cy="166" r="3.5" fill="#b9761f"/>' +
        '<rect x="814" y="216" width="52" height="92" rx="8" fill="#140b05" stroke="#b9761f" stroke-width="2"/><path d="M840 222v58" stroke="#c8891f" stroke-width="2.5"/><circle cx="840" cy="286" r="12" fill="url(#r1-gold)"/>' +
        '<g data-if="!battery"><rect x="884" y="190" width="8" height="18" rx="2" fill="#2a160a" stroke="#c8891f" stroke-width="1.5"/></g>') +
      // Lichtschalter
      hs('schalter', 'Lichtschalter',
        '<rect x="914" y="366" width="28" height="42" rx="5" fill="#efe3c6" stroke="#6b5537" stroke-width="2"/><circle cx="928" cy="372" r="1.6" fill="#8a7a5a"/><circle cx="928" cy="402" r="1.6" fill="#8a7a5a"/>' +
        '<g data-if="!lightOff"><rect x="922" y="377" width="12" height="11" rx="2" fill="#fff" stroke="#8a7a5a" stroke-width="1.5"/></g>' +
        '<g data-if="lightOff"><rect x="922" y="388" width="12" height="11" rx="2" fill="#d9cfb6" stroke="#8a7a5a" stroke-width="1.5"/></g>') +
      // Tür
      '<rect x="950" y="156" width="182" height="408" rx="4" fill="#2c180b"/><rect x="950" y="156" width="182" height="4" fill="#a8763e" opacity=".6"/>' +
      '<g data-if="door1"><rect x="965" y="171" width="152" height="393" fill="url(#r1-beyond)"/><path d="M1000 300c20-30 70-30 90 0M990 420c30-20 80-20 110 10" stroke="#fff" stroke-width="3" opacity=".25" fill="none"/></g>' +
      hs('tuer', 'Tür',
        '<g data-if="!door1"><rect x="965" y="171" width="152" height="393" fill="url(#r1-woodV)"/>' +
        '<rect x="982" y="190" width="118" height="150" rx="4" fill="none" stroke="#24130a" stroke-width="4"/><rect x="982" y="362" width="118" height="180" rx="4" fill="none" stroke="#24130a" stroke-width="4"/>' +
        '<path d="M985 193h112M985 365h112" stroke="#a06a3a" stroke-width="2" opacity=".6"/>' +
        '<circle cx="1094" cy="368" r="11" fill="url(#r1-gold)" stroke="#5a3408" stroke-width="2"/><path d="M1094 388v12" stroke="#1a0e06" stroke-width="5" stroke-linecap="round"/></g>' +
        '<g data-if="door1"><path d="M965 171 1004 186v364l-39 14Z" fill="#4a2a14" class="door-open"/></g>') +
      // Tastenfeld
      hs('keypad', 'Tastenfeld neben der Tür',
        '<rect x="1140" y="300" width="46" height="74" rx="7" fill="#3b4350" stroke="#151a22" stroke-width="2"/><rect x="1146" y="306" width="34" height="12" rx="2" fill="#07140e"/>' +
        (function () { var s = ''; for (var r = 0; r < 3; r++) for (var c = 0; c < 3; c++) s += '<rect x="' + (1148 + c * 11) + '" y="' + (324 + r * 13) + '" width="8" height="9" rx="2" fill="#c9d1dc"/>'; return s; })() +
        '<circle cx="1176" cy="312" r="3" fill="#ff4d5e" data-if="!door1"/><circle cx="1176" cy="312" r="3" fill="#4dff9a" data-if="door1"/>') +
      // Schreibtisch
      '<ellipse cx="590" cy="606" rx="210" ry="14" fill="#000" opacity=".4"/>' +
      '<g filter="url(#r1-sh)"><rect x="398" y="430" width="384" height="22" rx="4" fill="#7a4a26"/><rect x="398" y="430" width="384" height="3" fill="#d9a46a" opacity=".7"/>' +
      '<rect x="410" y="452" width="112" height="150" fill="url(#r1-woodV)"/><rect x="420" y="462" width="92" height="60" rx="3" fill="none" stroke="#24130a" stroke-width="3"/><rect x="420" y="532" width="92" height="60" rx="3" fill="none" stroke="#24130a" stroke-width="3"/>' +
      '<circle cx="466" cy="492" r="5" fill="url(#r1-gold)"/><circle cx="466" cy="562" r="5" fill="url(#r1-gold)"/>' +
      '<rect x="522" y="452" width="138" height="46" fill="#4a2a14"/><rect x="744" y="452" width="26" height="150" fill="url(#r1-woodV)"/><rect x="660" y="452" width="96" height="18" fill="#4a2a14"/></g>' +
      // Lampe, Globus, Papiere
      '<ellipse cx="470" cy="420" rx="110" ry="30" fill="url(#r1-warm)" pointer-events="none"/>' +
      '<ellipse cx="470" cy="428" rx="30" ry="6" fill="#2a1a0a"/><rect x="466" y="372" width="8" height="56" fill="url(#r1-gold)"/><path d="M430 376a40 22 0 0 1 80 0Z" fill="url(#r1-shade)" stroke="#0f3a22" stroke-width="2"/><path d="M436 376h68" stroke="#ffe8a8" stroke-width="4" class="flicker"/>' +
      '<g transform="rotate(-6 560 424)"><rect x="530" y="414" width="64" height="14" fill="#f3ead2"/><rect x="534" y="410" width="60" height="14" fill="#fbf3df"/><path d="M540 416h44M540 420h30" stroke="#6b5537" stroke-width="1"/></g>' +
      '<rect x="612" y="414" width="18" height="16" rx="3" fill="#1d2430"/><path d="M624 414 650 380" stroke="#efe6d2" stroke-width="3" stroke-linecap="round"/><path d="M646 384c6-8 12-10 14-8" stroke="#efe6d2" stroke-width="5" stroke-linecap="round"/>' +
      '<path d="M710 430h28l-6-8h-16Z" fill="url(#r1-gold)"/><path d="M724 422v-10" stroke="#b9761f" stroke-width="3"/><circle cx="724" cy="386" r="26" fill="url(#r1-globe)"/><path d="M710 370c8 6 6 14 14 16s10 10 4 18M732 364c-4 6 2 10 8 10" stroke="#3fa65c" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M696 386a28 28 0 0 0 56 0" stroke="#c8891f" stroke-width="2.5" fill="none"/>' +
      // Schublade
      hs('schublade', 'Schublade mit Zahlenschloss',
        '<g data-if="!drawer"><rect x="530" y="458" width="122" height="34" rx="3" fill="url(#r1-woodV)" stroke="#24130a" stroke-width="2"/><rect x="570" y="466" width="42" height="18" rx="3" fill="url(#r1-gold)" stroke="#5a3408" stroke-width="1.5"/>' +
        '<path d="M581 470v10M591 470v10M601 470v10" stroke="#3b2a1a" stroke-width="2"/></g>' +
        '<g data-if="drawer"><rect x="528" y="456" width="126" height="14" fill="#0d0704"/><rect x="520" y="468" width="142" height="40" rx="3" fill="url(#r1-woodV)" stroke="#24130a" stroke-width="2"/><rect x="574" y="480" width="34" height="14" rx="3" fill="url(#r1-gold)"/></g>') +
      // angelehntes Gemälde (nach dem Abnehmen)
      '<g data-if="painting" transform="translate(810 448) rotate(-7) scale(.55) translate(-470 -120)">' + painting(p) + '</g>' +
      // Vignette + Dunkelheit
      '<rect width="1200" height="800" fill="url(#r1-vig)" pointer-events="none"/>' +
      '<g data-if="lightOff" pointer-events="none"><rect width="1200" height="800" fill="#05040b" opacity=".86"/>' +
      '<circle cx="1176" cy="312" r="3" fill="#ff4d5e" filter="url(#r1-glow)" data-if="!door1"/><circle cx="1176" cy="312" r="3" fill="#4dff9a" filter="url(#r1-glow)" data-if="door1"/><rect x="914" y="366" width="28" height="42" rx="5" fill="none" stroke="#a9ffd9" stroke-width="2" opacity=".55"/></g>' +
      '<g data-if="lightOff&uvRevealed" pointer-events="none"><ellipse cx="590" cy="380" rx="200" ry="80" fill="url(#r1-uv)"/>' +
      '<text x="590" y="404" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-weight="800" font-size="74" letter-spacing="28" fill="#e2b8ff" filter="url(#r1-glow)">2815</text></g>' +
      '</svg>';
  }

  /* ---------- Raum 2: Gewächshaus-Labor ---------- */
  function room2() {
    var p = 'r2-';
    return '<svg class="scene enter" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid meet" aria-label="Gewächshaus-Labor">' +
      '<defs>' +
      '<linearGradient id="r2-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14302f"/><stop offset="1" stop-color="#1f4643"/></linearGradient>' +
      '<pattern id="r2-tile" width="50" height="50" patternUnits="userSpaceOnUse"><rect width="50" height="50" fill="none" stroke="#0b1f1e" stroke-width="3"/><path d="M3 3h44" stroke="#8fe3d0" stroke-opacity=".08" stroke-width="2"/></pattern>' +
      '<pattern id="r2-floor" width="80" height="80" patternUnits="userSpaceOnUse"><rect width="80" height="80" fill="#2a2730"/><rect width="40" height="40" fill="#3a3542"/><rect x="40" y="40" width="40" height="40" fill="#3a3542"/></pattern>' +
      '<linearGradient id="r2-floorShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>' +
      '<linearGradient id="r2-night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d1838"/><stop offset="1" stop-color="#2c5a6a"/></linearGradient>' +
      '<linearGradient id="r2-brass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe3a1"/><stop offset=".5" stop-color="#c8891f"/><stop offset="1" stop-color="#6b3d08"/></linearGradient>' +
      '<linearGradient id="r2-copper" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7a3d16"/><stop offset=".45" stop-color="#e0915a"/><stop offset="1" stop-color="#6a3010"/></linearGradient>' +
      '<linearGradient id="r2-teal" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2c6f67"/><stop offset=".5" stop-color="#4fa59a"/><stop offset="1" stop-color="#245a53"/></linearGradient>' +
      '<linearGradient id="r2-steel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4b5566"/><stop offset=".5" stop-color="#8a95a6"/><stop offset="1" stop-color="#3b4350"/></linearGradient>' +
      '<linearGradient id="r2-pot" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9a4a22"/><stop offset=".45" stop-color="#e08a52"/><stop offset="1" stop-color="#8a3c18"/></linearGradient>' +
      '<radialGradient id="r2-bud" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#ffb3d9"/><stop offset="1" stop-color="#9b2f78"/></radialGradient>' +
      '<radialGradient id="r2-petal" cx=".5" cy=".9" r="1"><stop offset="0" stop-color="#fff0f8"/><stop offset=".5" stop-color="#ff8fc8"/><stop offset="1" stop-color="#c2378a"/></radialGradient>' +
      '<radialGradient id="r2-lamp" cx=".5" cy="0" r="1"><stop offset="0" stop-color="#d9fff2" stop-opacity=".35"/><stop offset="1" stop-color="#d9fff2" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="r2-vig" cx=".5" cy=".45" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".6"/></radialGradient>' +
      ['#3b9dff', '#3ed37a', '#ffd23e'].map(function (c, i) { return '<linearGradient id="r2-liq' + i + '" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="' + c + '" stop-opacity=".75"/><stop offset=".5" stop-color="#fff" stop-opacity=".6"/><stop offset="1" stop-color="' + c + '" stop-opacity=".9"/></linearGradient>'; }).join('') +
      filters(p) + '</defs>' +
      '<g class="hs bg" data-hs="wand2"><rect width="1200" height="580" fill="url(#r2-wall)"/><rect width="1200" height="580" fill="url(#r2-tile)"/></g>' +
      '<rect y="572" width="1200" height="228" fill="url(#r2-floor)"/><rect y="572" width="1200" height="228" fill="url(#r2-floorShade)"/><rect y="566" width="1200" height="12" fill="#0e2322"/>' +
      // Rohre an der Decke
      '<rect y="40" width="1200" height="16" fill="url(#r2-copper)"/><g fill="#5a2a0c"><rect x="200" y="36" width="12" height="24" rx="3"/><rect x="600" y="36" width="12" height="24" rx="3"/><rect x="1000" y="36" width="12" height="24" rx="3"/></g>' +
      // Fenster
      '<g filter="url(#r2-sh)"><path d="M620 380V180a140 140 0 0 1 280 0v200Z" fill="url(#r2-night)" stroke="url(#r2-brass)" stroke-width="12"/></g>' +
      '<g pointer-events="none"><circle cx="820" cy="140" r="22" fill="#f6f0d8"/><circle cx="828" cy="134" r="20" fill="#0d1838" opacity=".2"/>' +
      '<circle cx="680" cy="130" r="2" fill="#fff" class="twinkle"/><circle cx="740" cy="100" r="1.6" fill="#fff" class="twinkle d1"/><circle cx="860" cy="210" r="1.8" fill="#fff" class="twinkle d2"/><circle cx="700" cy="200" r="1.4" fill="#fff" class="twinkle d1"/>' +
      '<path d="M626 380c20-60 40-80 60-60s30-70 60-40 40-50 70-10 50-20 78 10v100Z" fill="#0f2a24" opacity=".9"/></g>' +
      '<path d="M760 48v332M626 250h268" stroke="url(#r2-brass)" stroke-width="8"/>' +
      // Hängelampe
      '<path d="M450 0v70" stroke="#222" stroke-width="3"/><path d="M420 92a30 24 0 0 1 60 0Z" fill="url(#r2-teal)" stroke="#0e2322" stroke-width="2"/><ellipse cx="450" cy="92" rx="30" ry="5" fill="#eafff6" class="flicker"/>' +
      '<path d="M420 94 300 560h300L480 94Z" fill="url(#r2-lamp)" pointer-events="none"/>' +
      // Tafel
      hs('tafel', 'Tafel',
        '<g filter="url(#r2-sh)"><rect x="282" y="86" width="296" height="196" rx="6" fill="#6b3f1f"/><rect x="294" y="98" width="272" height="172" fill="#1f2b28"/></g>' +
        '<g fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="3" opacity=".9">' +
        '<path d="M330 150v28l-16 34h44l-16-34v-28" stroke="#8cc6ff"/><path d="M318 204h36" stroke="#8cc6ff"/>' +
        '<path d="M384 182h30m-8-8 8 8-8 8" stroke="#e8e8e0"/>' +
        '<path d="M440 150v28l-16 34h44l-16-34v-28" stroke="#9ff0b8"/><path d="M428 204h36" stroke="#9ff0b8"/>' +
        '<path d="M494 182h30m-8-8 8 8-8 8" stroke="#e8e8e0"/>' +
        '<path d="M536 150v28l-14 34h30l-14-34v-28" stroke="#ffe48a" transform="translate(4 0)"/></g>' +
        '<path d="M310 240c40 4 80-4 120 2s80-2 110 4" stroke="#e8e8e0" stroke-width="2" fill="none" opacity=".35"/>' +
        '<rect x="300" y="272" width="260" height="8" rx="3" fill="#4a2a14"/><rect x="330" y="268" width="24" height="6" rx="2" fill="#f0f0e8"/>') +
      // Schrank
      hs('schrank', 'Metallschrank mit Lichterfeld',
        '<ellipse cx="150" cy="604" rx="110" ry="12" fill="#000" opacity=".4"/>' +
        '<g filter="url(#r2-sh)"><rect x="50" y="140" width="200" height="460" rx="8" fill="url(#r2-teal)" stroke="#0e2322" stroke-width="3"/></g>' +
        '<g data-if="!cab"><path d="M150 146v448" stroke="#0e2322" stroke-width="3"/>' +
        '<rect x="70" y="250" width="66" height="66" rx="8" fill="#1b2d2e" stroke="#9ad1c9" stroke-width="2"/>' +
        [0, 1, 2, 3, 4, 5, 6, 7, 8].map(function (i) { var on = [0, 4, 8].indexOf(i) < 0; return '<circle cx="' + (84 + (i % 3) * 19) + '" cy="' + (264 + Math.floor(i / 3) * 19) + '" r="6" fill="' + (on ? '#ffd75e' : '#22393a') + '"' + (on ? ' class="glow-pulse"' : '') + '/>'; }).join('') +
        '<rect x="160" y="330" width="10" height="44" rx="4" fill="url(#r2-brass)"/><rect x="130" y="330" width="10" height="44" rx="4" fill="url(#r2-brass)"/>' +
        '<path d="M64 160v420M236 160v420" stroke="#fff" stroke-width="2" opacity=".15"/>' +
        '<g fill="#0e2322" opacity=".6"><rect x="70" y="440" width="60" height="5" rx="2"/><rect x="70" y="452" width="60" height="5" rx="2"/><rect x="170" y="440" width="60" height="5" rx="2"/><rect x="170" y="452" width="60" height="5" rx="2"/></g></g>' +
        '<g data-if="cab"><rect x="62" y="152" width="176" height="436" fill="#0d1a1a"/>' +
        '<path d="M66 300h168M66 430h168" stroke="#4fa59a" stroke-width="6"/>' +
        '<g><rect x="80" y="252" width="28" height="44" rx="4" fill="#bfe9ff" opacity=".7"/><rect x="116" y="262" width="22" height="34" rx="4" fill="#ffb3d9" opacity=".7"/><rect x="190" y="244" width="30" height="52" rx="4" fill="#9ff0b8" opacity=".7"/></g>' +
        '<g><rect x="84" y="388" width="40" height="38" rx="3" fill="#6b5537"/><rect x="176" y="378" width="46" height="48" rx="3" fill="#7a5a3a"/></g>' +
        '<path d="M50 146 20 170v400l30 24Z" fill="#2c6f67" stroke="#0e2322" stroke-width="3"/><path d="M250 146l30 24v400l-30 24Z" fill="#245a53" stroke="#0e2322" stroke-width="3"/></g>') +
      // Spüle mit Hahn
      hs('hahn', 'Spüle mit Wasserhahn',
        '<ellipse cx="370" cy="604" rx="96" ry="10" fill="#000" opacity=".4"/>' +
        '<rect x="282" y="430" width="176" height="172" rx="4" fill="url(#r2-steel)" stroke="#1b2028" stroke-width="2"/><rect x="296" y="470" width="148" height="120" rx="4" fill="none" stroke="#2b313b" stroke-width="3"/>' +
        '<rect x="274" y="416" width="192" height="20" rx="5" fill="#cfd6dd" stroke="#1b2028" stroke-width="2"/><path d="M296 418h148" stroke="#1b2028" stroke-width="8" opacity=".35"/>' +
        '<path d="M394 418v-50a22 22 0 0 0-44 0v8" fill="none" stroke="url(#r2-brass)" stroke-width="10" stroke-linecap="round"/><circle cx="410" cy="404" r="8" fill="#c84b5a" stroke="#5a1a22" stroke-width="2"/>' +
        '<path d="M350 384v10" stroke="#9fe3ff" stroke-width="3" stroke-linecap="round" class="glow-pulse"/><circle cx="350" cy="402" r="3" fill="#9fe3ff" class="bubble"/>') +
      // Knospe / Blüte
      hs('knospe', 'Riesige Pflanze mit Knospe',
        '<ellipse cx="540" cy="604" rx="78" ry="10" fill="#000" opacity=".4"/>' +
        '<path d="M540 520c-6-60 10-110-4-160" fill="none" stroke="#2f8a4a" stroke-width="9" stroke-linecap="round"/>' +
        '<g fill="#3fa65c" stroke="#174d28" stroke-width="2"><path d="M540 480c-40-20-70-10-80 6 30 12 56 8 80-6Z"/><path d="M542 440c34-30 66-26 76-12-26 18-50 20-76 12Z"/></g>' +
        '<g data-if="!bloom"><path d="M536 370c-30-20-30-70 0-100 30 30 30 80 0 100Z" fill="url(#r2-bud)" stroke="#5a1446" stroke-width="2.5"/><path d="M536 368c-10-30-10-60 0-90M536 368c-18-20-22-50-14-80M536 368c18-20 22-50 14-80" stroke="#5a1446" stroke-width="1.6" fill="none" opacity=".6"/>' +
        '<path d="M522 372c6-10 22-10 28 0" fill="#2f8a4a"/></g>' +
        '<g data-if="bloom" class="bloom-in">' +
        [0, 60, 120, 180, 240, 300].map(function (a) { return '<path d="M536 330c-26-30-26-74 0-96 26 22 26 66 0 96Z" transform="rotate(' + a + ' 536 330)" fill="url(#r2-petal)" stroke="#9b2f78" stroke-width="2"/>'; }).join('') +
        '<circle cx="536" cy="330" r="26" fill="#ffd75e" stroke="#b9761f" stroke-width="2"/><g fill="#b9761f"><circle cx="528" cy="324" r="2.5"/><circle cx="544" cy="326" r="2.5"/><circle cx="536" cy="338" r="2.5"/><circle cx="530" cy="336" r="2"/></g></g>' +
        '<path d="M488 520h104l-12 82h-80Z" fill="url(#r2-pot)" stroke="#5a2410" stroke-width="2"/><rect x="480" y="510" width="120" height="18" rx="5" fill="#e08a52" stroke="#5a2410" stroke-width="2"/>' +
        '<path d="M490 512h100" stroke="#3b2414" stroke-width="5" data-if="!bloom"/><path d="M490 512h100" stroke="#2a1a10" stroke-width="5" data-if="bloom"/>') +
      // Kolben-Regal
      '<rect x="640" y="404" width="260" height="14" rx="3" fill="#6b3f1f"/><rect x="640" y="404" width="260" height="2" fill="#d9a46a"/><path d="M664 418v20l20-20M876 418v20l-20-20" stroke="#3b2a1a" stroke-width="5" fill="none"/>' +
      hs('kolben', 'Glaskolben im Regal',
        [['mond', 690, 0], ['dreieck', 770, 1], ['kreis', 850, 2]].map(function (k) {
          var x = k[1], i = k[2];
          return '<g><path d="M' + (x - 10) + ' 316v28l-26 54a6 6 0 0 0 5 8h62a6 6 0 0 0 5-8l-26-54v-28Z" fill="url(#r2-liq' + i + ')" stroke="#d9fff2" stroke-width="2.5" stroke-opacity=".7"/>' +
            '<rect x="' + (x - 13) + '" y="308" width="26" height="10" rx="3" fill="#7a5a3a"/>' +
            '<path d="M' + (x - 30) + ' 372h60" stroke="#fff" stroke-width="1.5" opacity=".3"/>' +
            '<circle cx="' + (x - 6) + '" cy="392" r="3" fill="#fff" opacity=".7" class="bubble d' + i + '"/><circle cx="' + (x + 8) + '" cy="396" r="2" fill="#fff" opacity=".7" class="bubble d' + ((i + 1) % 3) + '"/>' +
            sym(k[0], x, 382, 1, '#ffffff', 2.4) +
            '<path d="M' + (x - 6) + ' 322v20" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".5"/></g>';
        }).join('')) +
      // Maschine
      hs('maschine', 'Maschine mit Drehscheiben',
        '<ellipse cx="980" cy="606" rx="80" ry="10" fill="#000" opacity=".4"/>' +
        '<path d="M960 250V120h60v40" stroke="url(#r2-copper)" stroke-width="14" fill="none"/>' +
        '<g filter="url(#r2-sh)"><rect x="912" y="250" width="136" height="350" rx="12" fill="url(#r2-copper)" stroke="#3a1a06" stroke-width="3"/></g>' +
        '<g fill="#3a1a06">' + [262, 588].map(function (y) { return [924, 1036].map(function (x) { return '<circle cx="' + x + '" cy="' + y + '" r="4"/>'; }).join(''); }).join('') + '</g>' +
        '<circle cx="980" cy="330" r="46" fill="#1a0e06" stroke="url(#r2-brass)" stroke-width="6"/>' +
        '<g data-if="!gear"><circle cx="980" cy="330" r="8" fill="url(#r2-brass)"/><circle cx="980" cy="330" r="30" fill="none" stroke="#3a2414" stroke-width="2" stroke-dasharray="6 6"/></g>' +
        '<g data-if="gear&!door2"><path d="' + gearD(980, 330, 38, 29, 14) + '" fill="url(#r2-brass)" stroke="#6b3d08" stroke-width="2"/><circle cx="980" cy="330" r="9" fill="#2a1a08"/></g>' +
        '<g data-if="door2"><g class="spin"><path d="' + gearD(980, 330, 38, 29, 14) + '" fill="url(#r2-brass)" stroke="#6b3d08" stroke-width="2"/><circle cx="980" cy="330" r="9" fill="#2a1a08"/></g></g>' +
        '<rect x="926" y="408" width="108" height="56" rx="8" fill="#1a0e06" stroke="url(#r2-brass)" stroke-width="3"/>' +
        [948, 980, 1012].map(function (x, i) { return '<circle cx="' + x + '" cy="436" r="13" fill="#f3e3bd" stroke="#6b3d08" stroke-width="2"/>' + (function () { var v = (S && S.p.dials) ? S.p.dials[i] : 0; return '<g class="dial" data-dial="' + i + '">' + sym(DIAL_SYMS[v], x, 436, 0.8, '#3b2a1a', 2.5) + '</g>'; })(); }).join('') +
        '<circle cx="958" cy="510" r="22" fill="#f3e3bd" stroke="url(#r2-brass)" stroke-width="5"/><path d="M958 510l12-10" stroke="#c8323c" stroke-width="3" stroke-linecap="round"/><circle cx="958" cy="510" r="3" fill="#3b2a1a"/>' +
        '<circle cx="1014" cy="510" r="7" fill="#ff4d5e" data-if="!door2" class="glow-pulse"/><circle cx="1014" cy="510" r="7" fill="#4dff9a" data-if="door2"/>') +
      // Tür
      '<rect x="1056" y="150" width="134" height="420" rx="6" fill="#0e2322"/>' +
      '<g data-if="door2"><rect x="1066" y="160" width="114" height="410" fill="#f6e8c6"/><path d="M1066 160h114v410H1066Z" fill="url(#r2-night)" opacity=".6"/><circle cx="1123" cy="250" r="30" fill="#fff8de" opacity=".6"/></g>' +
      hs('tuer2', 'Stahltür',
        '<g data-if="!door2"><rect x="1066" y="160" width="114" height="410" fill="url(#r2-steel)"/>' +
        '<circle cx="1123" cy="250" r="34" fill="#0d1838" stroke="url(#r2-brass)" stroke-width="7"/><path d="M1104 236a24 24 0 0 1 18-12" stroke="#fff" stroke-width="3" opacity=".4" stroke-linecap="round"/>' +
        '<g fill="#2b313b">' + [178, 330, 552].map(function (y) { return '<circle cx="1076" cy="' + y + '" r="3.5"/><circle cx="1170" cy="' + y + '" r="3.5"/>'; }).join('') + '</g>' +
        '<rect x="1076" y="360" width="22" height="60" rx="6" fill="url(#r2-brass)"/></g>' +
        '<g data-if="door2"><path d="M1066 160 1100 176v378l-34 16Z" fill="#4b5566" class="door-open"/></g>') +
      '<rect width="1200" height="800" fill="url(#r2-vig)" pointer-events="none"/>' +
      '</svg>';
  }
  var DIAL_SYMS = ['kreis', 'dreieck', 'quadrat', 'mond', 'stern'];
  var HATCH_SYMS = ['sonne', 'mond', 'stern', 'komet', 'planet'];

  /* ---------- Raum 3: Sternwarte ---------- */
  var BARS = [
    { c: '#ef4b4b', n: 'Rot', f: 523.25 }, { c: '#ffb52e', n: 'Gelb', f: 587.33 }, { c: '#3ecf6e', n: 'Grün', f: 659.25 },
    { c: '#3b8cff', n: 'Blau', f: 783.99 }, { c: '#b46bff', n: 'Lila', f: 880.0 }
  ];
  var MELODY = [3, 5, 1, 4, 2, 3];
  function room3() {
    var p = 'r3-';
    var r = rng(5), stars = '';
    for (var i = 0; i < 46; i++) { var x = 510 + r() * 180, y = 10 + r() * 300; stars += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + (0.8 + r() * 1.8).toFixed(1) + '" fill="#fff"' + (i % 4 === 0 ? ' class="twinkle d' + (i % 3) + '"' : '') + '/>'; }
    return '<svg class="scene enter" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid meet" aria-label="Sternwarte">' +
      '<defs>' +
      '<linearGradient id="r3-dome" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a0d24"/><stop offset="1" stop-color="#232857"/></linearGradient>' +
      '<linearGradient id="r3-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#050716"/><stop offset=".7" stop-color="#1b1f5a"/><stop offset="1" stop-color="#5a3a8a"/></linearGradient>' +
      '<linearGradient id="r3-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a2414"/><stop offset="1" stop-color="#6e4526"/></linearGradient>' +
      '<linearGradient id="r3-brass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe9b0"/><stop offset=".5" stop-color="#d09a2e"/><stop offset="1" stop-color="#6b3d08"/></linearGradient>' +
      '<linearGradient id="r3-tube" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2d3566"/><stop offset=".35" stop-color="#6c78c4"/><stop offset="1" stop-color="#1a1f44"/></linearGradient>' +
      '<linearGradient id="r3-wood" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4a2a14"/><stop offset=".5" stop-color="#7a4a26"/><stop offset="1" stop-color="#3a200d"/></linearGradient>' +
      '<linearGradient id="r3-steel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9aa6bb"/><stop offset=".5" stop-color="#4b5566"/><stop offset="1" stop-color="#252b36"/></linearGradient>' +
      '<radialGradient id="r3-sun" cx=".5" cy=".9" r=".9"><stop offset="0" stop-color="#fff1b8"/><stop offset=".4" stop-color="#ffb06a"/><stop offset="1" stop-color="#5a3a8a"/></radialGradient>' +
      '<radialGradient id="r3-glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffe3a1" stop-opacity=".7"/><stop offset="1" stop-color="#ffe3a1" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="r3-vig" cx=".5" cy=".45" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".6"/></radialGradient>' +
      filters(p) + '</defs>' +
      '<g class="hs bg" data-hs="wand3"><rect width="1200" height="600" fill="url(#r3-dome)"/></g>' +
      '<g fill="none" stroke="#3a4280" stroke-width="6" opacity=".7" pointer-events="none"><path d="M0 600C80 300 300 60 520 0M1200 600C1120 300 900 60 680 0M200 600C250 330 380 120 520 30M1000 600C950 330 820 120 680 30"/></g>' +
      '<g fill="#c9a24a" opacity=".5" pointer-events="none">' + (function () { var s = ''; for (var k = 0; k < 12; k++) s += '<circle cx="' + (60 + k * 98) + '" cy="590" r="3"/>'; return s; })() + '</g>' +
      // Kuppelspalt
      '<rect x="508" y="0" width="184" height="320" fill="url(#r3-sky)"/>' + stars +
      '<path d="M508 0v320M692 0v320" stroke="url(#r3-brass)" stroke-width="10"/>' +
      // Planeten-Mobile
      '<g pointer-events="none"><path d="M200 0v70M140 70h120" stroke="#c9a24a" stroke-width="3"/>' +
      '<g class="bob"><path d="M140 70v60" stroke="#c9a24a" stroke-width="2"/><circle cx="140" cy="146" r="16" fill="#e98a5c"/><ellipse cx="140" cy="146" rx="28" ry="6" fill="none" stroke="#ffe3a1" stroke-width="2.5"/></g>' +
      '<g class="bob" style="animation-delay:-1.4s"><path d="M260 70v90" stroke="#c9a24a" stroke-width="2"/><circle cx="260" cy="172" r="12" fill="#6fb0ff"/><path d="M252 166a10 10 0 0 1 8-4" stroke="#fff" stroke-width="2" opacity=".6"/></g>' +
      '<g class="bob" style="animation-delay:-2.2s"><path d="M200 70v40" stroke="#c9a24a" stroke-width="2"/><circle cx="200" cy="120" r="9" fill="#ffd75e"/></g></g>' +
      // Boden
      '<rect y="596" width="1200" height="204" fill="url(#r3-floor)"/><g stroke="#24130a" stroke-width="2" opacity=".55"><path d="M0 640h1200M0 692h1200M0 752h1200"/></g>' +
      '<ellipse cx="600" cy="700" rx="420" ry="70" fill="none" stroke="#d9a441" stroke-width="4" opacity=".5"/><path d="M600 640v120M380 700h440" stroke="#d9a441" stroke-width="2" opacity=".4"/>' +
      '<rect y="590" width="1200" height="10" fill="#1a1d3a"/>' +
      // Glockenspiel
      hs('glocken', 'Glockenspiel',
        '<ellipse cx="190" cy="636" rx="120" ry="10" fill="#000" opacity=".4"/>' +
        '<path d="M100 520 80 630M280 520l20 110M110 560h160" stroke="#3a200d" stroke-width="8" stroke-linecap="round"/>' +
        '<g filter="url(#r3-sh)"><path d="M80 470h220l-20 60H100Z" fill="url(#r3-wood)" stroke="#24130a" stroke-width="3"/></g>' +
        BARS.map(function (b, i) { var x = 98 + i * 38, h = 70 - i * 8; return '<rect x="' + x + '" y="' + (440 + i * 4) + '" width="30" height="' + h + '" rx="6" fill="' + b.c + '" stroke="#000" stroke-opacity=".35" stroke-width="2"/><rect x="' + (x + 4) + '" y="' + (444 + i * 4) + '" width="5" height="' + (h - 10) + '" rx="2.5" fill="#fff" opacity=".4"/>' + (function () { var d = ''; for (var k = 0; k <= i; k++) d += '<circle cx="' + (x + 19) + '" cy="' + (452 + i * 4 + k * 9) + '" r="2.6" fill="#fff"/>'; return d; })(); }).join('') +
        '<path d="M300 500l40-60" stroke="#e8d8b8" stroke-width="5" stroke-linecap="round"/><circle cx="342" cy="436" r="9" fill="#c8323c"/>') +
      // Notenpult
      hs('pult', 'Notenpult',
        '<path d="M410 400v226M380 630h60" stroke="#2b313b" stroke-width="6" stroke-linecap="round"/>' +
        '<g transform="rotate(-8 410 380)" filter="url(#r3-sh)"><rect x="360" y="330" width="104" height="80" rx="4" fill="#2b313b"/><rect x="368" y="336" width="88" height="66" fill="#fbf3df"/>' +
        '<path d="M374 352h76M374 360h76M374 368h76M374 376h76M374 384h76" stroke="#9a8a6a" stroke-width="1"/>' +
        MELODY.map(function (n, i) { return '<circle cx="' + (382 + i * 12) + '" cy="' + (388 - n * 7) + '" r="4" fill="' + BARS[n - 1].c + '" stroke="#3b2a1a" stroke-width="1"/>'; }).join('') + '</g>') +
      // Teleskop
      hs('teleskop', 'Fernrohr',
        '<ellipse cx="600" cy="640" rx="110" ry="14" fill="#000" opacity=".45"/>' +
        '<path d="M600 470 520 634M600 470l80 164M600 470v170" stroke="#2b2f4a" stroke-width="10" stroke-linecap="round"/><path d="M560 560h80" stroke="#2b2f4a" stroke-width="6"/>' +
        '<circle cx="600" cy="468" r="18" fill="url(#r3-brass)" stroke="#5a3408" stroke-width="2"/>' +
        '<g transform="rotate(-38 600 450)" filter="url(#r3-sh)">' +
        '<rect x="470" y="420" width="300" height="56" rx="12" fill="url(#r3-tube)" stroke="#11142c" stroke-width="3"/>' +
        '<rect x="752" y="410" width="40" height="76" rx="8" fill="url(#r3-brass)" stroke="#5a3408" stroke-width="2"/>' +
        '<rect x="540" y="416" width="16" height="64" rx="4" fill="url(#r3-brass)"/><rect x="660" y="416" width="16" height="64" rx="4" fill="url(#r3-brass)"/>' +
        '<rect x="430" y="434" width="44" height="28" rx="6" fill="url(#r3-brass)" stroke="#5a3408" stroke-width="2"/><rect x="414" y="438" width="18" height="20" rx="4" fill="#1a1d3a"/>' +
        '<rect x="480" y="426" width="270" height="7" rx="3.5" fill="#fff" opacity=".22"/>' +
        '<ellipse cx="792" cy="448" rx="7" ry="32" fill="#0a0d24" data-if="!lens"/>' +
        '<g data-if="lens"><ellipse cx="792" cy="448" rx="7" ry="32" fill="#9fd8ff"/><ellipse cx="796" cy="448" rx="16" ry="40" fill="url(#r3-glow)" class="glow-pulse"/></g></g>') +
      // Truhe
      hs('truhe', 'Truhe',
        '<ellipse cx="880" cy="608" rx="96" ry="10" fill="#000" opacity=".45"/>' +
        '<g data-if="chest"><path d="M802 500 812 420h136l10 80Z" fill="#4a2a14" stroke="#24130a" stroke-width="3"/><path d="M812 420h136" stroke="url(#r3-brass)" stroke-width="6"/><ellipse cx="880" cy="500" rx="70" ry="22" fill="url(#r3-glow)" class="glow-pulse"/></g>' +
        '<g filter="url(#r3-sh)"><rect x="800" y="500" width="160" height="104" rx="6" fill="url(#r3-wood)" stroke="#24130a" stroke-width="3"/></g>' +
        '<path d="M800 520h160M800 584h160" stroke="url(#r3-steel)" stroke-width="7"/><path d="M832 500v104M928 500v104" stroke="url(#r3-steel)" stroke-width="7"/>' +
        '<g data-if="!chest"><path d="M800 500c0-34 160-34 160 0Z" fill="url(#r3-wood)" stroke="#24130a" stroke-width="3"/><path d="M832 474v26M928 474v26" stroke="url(#r3-steel)" stroke-width="7"/>' +
        '<g transform="translate(880 488)"><circle r="13" fill="url(#r3-brass)" stroke="#5a3408" stroke-width="2"/><path d="M-3 6V-6l8-2v11" fill="none" stroke="#3b2a1a" stroke-width="2.4" stroke-linecap="round"/><circle cx="-5" cy="6" r="3" fill="#3b2a1a"/><circle cx="3" cy="3" r="3" fill="#3b2a1a"/></g></g>') +
      // Luke
      '<circle cx="1078" cy="340" r="112" fill="#0a0c1e"/>' +
      '<g data-if="door3"><circle cx="1078" cy="340" r="98" fill="url(#r3-sun)"/><path d="M980 380c40-20 70-10 98-24s70-8 98 8v40H980Z" fill="#2a1f4a" opacity=".7"/></g>' +
      hs('luke', 'Runde Luke mit Symbol-Ringen',
        '<g data-if="!door3"><circle cx="1078" cy="340" r="100" fill="url(#r3-steel)" stroke="#0a0c1e" stroke-width="4" filter="url(#r3-sh)"/>' +
        '<circle cx="1078" cy="340" r="80" fill="none" stroke="#1a1f30" stroke-width="3"/><circle cx="1078" cy="340" r="30" fill="url(#r3-brass)" stroke="#5a3408" stroke-width="3"/><path d="M1058 340h40M1078 320v40" stroke="#5a3408" stroke-width="5" stroke-linecap="round"/>' +
        [0, 1, 2, 3].map(function (i) { var a = -Math.PI / 2 + i * Math.PI / 2, x = 1078 + 56 * Math.cos(a), y = 340 + 56 * Math.sin(a), v = (S && S.p.hatch) ? S.p.hatch[i] : 0; return '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="17" fill="#f3e3bd" stroke="url(#r3-brass)" stroke-width="4"/><g class="hatchsym" data-h="' + i + '">' + sym(HATCH_SYMS[v], x.toFixed(1), y.toFixed(1), 1, '#3b2a1a', 2.2) + '</g>'; }).join('') +
        (function () { var s = ''; for (var k = 0; k < 16; k++) { var a = k * Math.PI / 8; s += '<circle cx="' + (1078 + 92 * Math.cos(a)).toFixed(1) + '" cy="' + (340 + 92 * Math.sin(a)).toFixed(1) + '" r="3.2" fill="#252b36"/>'; } return s; })() + '</g>' +
        '<g data-if="door3"><ellipse cx="992" cy="340" rx="24" ry="100" fill="url(#r3-steel)" stroke="#0a0c1e" stroke-width="4"/></g>') +
      '<rect width="1200" height="800" fill="url(#r3-vig)" pointer-events="none"/>' +
      '</svg>';
  }

  /* Titelbild */
  function titleArt() {
    var r = rng(3), st = '';
    for (var i = 0; i < 90; i++) st += '<circle cx="' + (r() * 1600).toFixed(0) + '" cy="' + (r() * 560).toFixed(0) + '" r="' + (0.6 + r() * 1.6).toFixed(1) + '" fill="#fff" opacity="' + (0.4 + r() * 0.6).toFixed(2) + '"' + (i % 5 === 0 ? ' class="twinkle d' + (i % 3) + '"' : '') + '/>';
    return '<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice"><defs>' +
      '<linearGradient id="ta-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#090716"/><stop offset=".65" stop-color="#2a1c4a"/><stop offset="1" stop-color="#5a3060"/></linearGradient>' +
      '<radialGradient id="ta-moon" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff6d6" stop-opacity=".55"/><stop offset="1" stop-color="#fff6d6" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="ta-win" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe3a1"/><stop offset="1" stop-color="#f08a24"/></linearGradient></defs>' +
      '<rect width="1600" height="900" fill="url(#ta-sky)"/>' + st +
      '<circle cx="1240" cy="190" r="200" fill="url(#ta-moon)"/><circle cx="1240" cy="190" r="70" fill="#fbf1d0"/><circle cx="1218" cy="172" r="12" fill="#e6d7a8"/><circle cx="1262" cy="214" r="8" fill="#e6d7a8"/>' +
      '<path d="M0 760c200-60 420-70 620-40s420 30 600-10 300-30 380 0v190H0Z" fill="#160f26"/>' +
      '<g fill="#0e0a1a"><path d="M560 760V430l-30 6 140-150 150 140-28-4v338Z"/><path d="M760 760V380h150v380Z"/><path d="M740 390l95-90 95 90Z"/><rect x="620" y="330" width="22" height="60"/>' +
      '<path d="M910 760V520h160v240Z"/><path d="M1000 520a60 60 0 0 1 60-60h10v60Z"/><path d="M960 470a70 70 0 0 1 140 0Z"/><rect x="1024" y="400" width="10" height="70"/></g>' +
      '<g fill="url(#ta-win)" class="flicker"><rect x="600" y="470" width="34" height="48" rx="4"/><rect x="680" y="470" width="34" height="48" rx="4"/><rect x="800" y="430" width="30" height="44" rx="4"/><circle cx="835" cy="350" r="16"/><rect x="960" y="560" width="40" height="40" rx="4"/></g>' +
      '<g fill="url(#ta-win)" opacity=".85"><rect x="640" y="600" width="40" height="60" rx="4"/><rect x="980" y="640" width="30" height="40" rx="4"/></g>' +
      '<path d="M1030 470l60-50" stroke="#0e0a1a" stroke-width="16" stroke-linecap="round"/>' +
      '<g transform="translate(300 640)" opacity=".2"><path class="spin" d="' + gearD(0, 0, 90, 70, 16) + '" fill="#c9a24a"/></g>' +
      '<g transform="translate(1380 720)" opacity=".16"><path class="spin" style="animation-direction:reverse" d="' + gearD(0, 0, 130, 104, 20) + '" fill="#c9a24a"/></g>' +
      '</svg>';
  }

  /* ================= Nahansichten (SVG) ================= */
  function closeBooks() {
    var r = rng(21), cols = ['#5b3a29', '#3f4a3a', '#6b5537', '#4a3a5c', '#7a5a3a', '#33414f', '#5e2f2f'];
    var out = '<svg class="closeup" viewBox="0 0 600 280"><defs><linearGradient id="cb-w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a0f08"/><stop offset="1" stop-color="#2e1a0c"/></linearGradient></defs><rect width="600" height="280" fill="url(#cb-w)"/>';
    var specials = { 3: ['#33b864', 9], 8: ['#e0433f', 7], 12: ['#3b78e7', 3] };
    var x = 20;
    for (var i = 0; i < 16; i++) {
      var sp = specials[i], w = sp ? 40 : 26 + Math.floor(r() * 10), h = sp ? 210 : 150 + Math.floor(r() * 50), c = sp ? sp[0] : cols[Math.floor(r() * cols.length)];
      var y = 250 - h;
      out += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="3" fill="' + c + '"/><rect x="' + (x + w * 0.72) + '" y="' + y + '" width="' + (w * 0.28) + '" height="' + h + '" fill="#000" opacity=".25"/><rect x="' + (x + 2) + '" y="' + y + '" width="3" height="' + h + '" fill="#fff" opacity=".15"/>' +
        '<path d="M' + x + ' ' + (y + 16) + 'h' + w + 'M' + x + ' ' + (y + 22) + 'h' + w + 'M' + x + ' ' + (230) + 'h' + w + '" stroke="#e9c46a" stroke-width="2" opacity="' + (sp ? 0.9 : 0.35) + '"/>';
      if (sp) out += '<circle cx="' + (x + w / 2) + '" cy="' + (y + h / 2) + '" r="15" fill="#fff4d6" stroke="#6b3d08" stroke-width="2"/><text x="' + (x + w / 2) + '" y="' + (y + h / 2 + 8) + '" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-weight="800" font-size="22" fill="#3b2a1a">' + sp[1] + '</text>';
      else out += '<rect x="' + (x + w / 2 - 6) + '" y="' + (y + h / 2 - 16) + '" width="12" height="32" rx="2" fill="#000" opacity=".2"/>';
      x += w + 3;
    }
    return out + '<rect y="250" width="600" height="30" fill="#6b3f1f"/><rect y="250" width="600" height="3" fill="#c08850"/></svg>';
  }
  function closeTafel() {
    var f = function (x, c, s) { return '<path d="M' + (x - 14) + ' 70v50l-36 76a8 8 0 0 0 7 11h86a8 8 0 0 0 7-11l-36-76v-50" fill="none" stroke="' + c + '" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M' + (x - 34) + ' 160h68" stroke="' + c + '" stroke-width="4" opacity=".6"/>' + (s || ''); };
    return '<svg class="closeup" viewBox="0 0 600 280"><rect width="600" height="280" fill="#6b3f1f"/><rect x="14" y="14" width="572" height="252" fill="#1f2b28"/>' +
      '<g opacity=".08" fill="#fff"><circle cx="120" cy="60" r="40"/><circle cx="460" cy="220" r="60"/></g>' +
      f(110, '#8cc6ff') + '<path d="M190 150h50m-14-14 14 14-14 14" stroke="#eee" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
      f(300, '#9ff0b8') + '<path d="M380 150h50m-14-14 14 14-14 14" stroke="#eee" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
      f(490, '#ffe48a') +
      '<text x="110" y="248" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-size="26" fill="#8cc6ff">1</text><text x="300" y="248" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-size="26" fill="#9ff0b8">2</text><text x="490" y="248" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-size="26" fill="#ffe48a">3</text></svg>';
  }
  function closeKolben() {
    var items = [['#3b9dff', 'mond', 'Blau'], ['#3ed37a', 'dreieck', 'Grün'], ['#ffd23e', 'kreis', 'Gelb']];
    return '<svg class="closeup" viewBox="0 0 600 280"><defs><linearGradient id="ck-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14302f"/><stop offset="1" stop-color="#0d1f1e"/></linearGradient></defs><rect width="600" height="280" fill="url(#ck-bg)"/>' +
      items.map(function (it, i) {
        var x = 110 + i * 190;
        return '<path d="M' + (x - 18) + ' 40v50l-56 120a10 10 0 0 0 9 14h130a10 10 0 0 0 9-14l-56-120v-50Z" fill="' + it[0] + '" fill-opacity=".75" stroke="#d9fff2" stroke-width="3" stroke-opacity=".7"/><rect x="' + (x - 22) + '" y="28" width="44" height="16" rx="4" fill="#7a5a3a"/>' +
          '<path d="M' + (x - 10) + ' 52v32" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".5"/>' + sym(it[1], x, 180, 2.6, '#ffffff', 2.2) + '<text x="' + x + '" y="266" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="800" font-size="18" fill="#d9fff2">' + it[2] + '</text>';
      }).join('') + '</svg>';
  }
  function closeNoten() {
    var s = '<svg class="closeup" viewBox="0 0 600 260"><rect width="600" height="260" rx="6" fill="#fbf3df"/><rect width="600" height="260" rx="6" fill="none" stroke="#c9a87a" stroke-width="6"/>' +
      '<text x="300" y="44" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-weight="800" font-size="24" fill="#3b2a1a">Lied der Sterne</text>';
    for (var l = 0; l < 5; l++) s += '<path d="M40 ' + (90 + l * 24) + 'h520" stroke="#9a8a6a" stroke-width="2"/>';
    MELODY.forEach(function (n, i) {
      var x = 90 + i * 82, y = 210 - n * 24;
      s += '<ellipse cx="' + x + '" cy="' + y + '" rx="17" ry="13" transform="rotate(-20 ' + x + ' ' + y + ')" fill="' + BARS[n - 1].c + '" stroke="#3b2a1a" stroke-width="2.5"/><path d="M' + (x + 15) + ' ' + y + 'v-62" stroke="#3b2a1a" stroke-width="3"/>';
      for (var k = 0; k < n; k++) s += '<circle cx="' + (x - 20 + k * 10) + '" cy="236" r="3.6" fill="#3b2a1a"/>';
    });
    return s + '</svg>';
  }
  function closeHimmel() {
    var r = rng(9), s = '<svg class="closeup" viewBox="0 0 600 340"><defs><radialGradient id="ch-sky" cx=".5" cy=".5" r=".6"><stop offset="0" stop-color="#1b1f5a"/><stop offset="1" stop-color="#050716"/></radialGradient><clipPath id="ch-c"><circle cx="300" cy="170" r="160"/></clipPath></defs><rect width="600" height="340" fill="#000"/><g clip-path="url(#ch-c)"><rect width="600" height="340" fill="url(#ch-sky)"/>';
    for (var i = 0; i < 120; i++) s += '<circle cx="' + (r() * 600).toFixed(0) + '" cy="' + (r() * 340).toFixed(0) + '" r="' + (0.5 + r() * 1.4).toFixed(1) + '" fill="#fff" opacity="' + (0.3 + r() * 0.6).toFixed(2) + '"/>';
    var pts = [[200, 110, 'komet'], [330, 80, 'planet'], [410, 190, 'mond'], [270, 250, 'stern']];
    s += '<path d="M' + pts.map(function (p) { return p[0] + ' ' + p[1]; }).join('L') + '" fill="none" stroke="#ffe3a1" stroke-width="2" stroke-dasharray="6 8" opacity=".7"/>';
    pts.forEach(function (p, i) { s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="26" fill="#ffe3a1" opacity=".12"/>' + sym(p[2], p[0], p[1], 1.9, '#ffe3a1', 1.6) + '<text x="' + (p[0] + 24) + '" y="' + (p[1] - 18) + '" font-family="Fraunces, Georgia, serif" font-weight="800" font-size="18" fill="#c9bfd9">' + ['I', 'II', 'III', 'IV'][i] + '</text>'; });
    return s + '</g><circle cx="300" cy="170" r="160" fill="none" stroke="#3b4350" stroke-width="10"/><path d="M300 10v20M300 310v20M140 170h20M440 170h20" stroke="#9aa6bb" stroke-width="2"/></svg>';
  }

  /* ================= Raum-Definitionen ================= */
  var ROOMS = [
    {
      name: 'Arbeitszimmer', svg: room1,
      intro: 'Die Tür ist hinter dir ins Schloss gefallen. Das Arbeitszimmer des Professors riecht nach Papier und Tinte. Irgendwo hier muss der Weg nach draußen versteckt sein.',
      next: 'Weiter ins Labor'
    },
    {
      name: 'Gewächshaus-Labor', svg: room2,
      intro: 'Ein Labor voller Pflanzen, Kolben und Rohre. Eine schwere Stahltür führt weiter – daneben brummt eine Maschine.',
      next: 'Weiter in die Sternwarte'
    },
    {
      name: 'Sternwarte', svg: room3,
      intro: 'Eine Sternwarte unter einer Kuppel. Durch den Spalt funkeln Sterne. Die runde Luke an der Wand ist der letzte Ausgang.',
      next: null
    }
  ];

  /* ================= DOM ================= */
  var el = {
    hud: $('#hud'), stage: $('#stage'), bottom: $('#bottom'), narrator: $('#narrator'), inv: $('#inv'),
    title: $('#titleScreen'), roomNo: $('#roomNo'), roomName: $('#roomName'), timer: $('#timer'),
    wrap: $('#modalWrap'), modal: $('#modal'), mTitle: $('#modalTitle'), mBody: $('#modalBody'), mClose: $('#modalClose'),
    toast: $('#toast'), fade: $('#fade'), notesBadge: $('#notesBadge')
  };
  document.body.insertAdjacentHTML('afterbegin', ITEM_DEFS);
  $('#titleArt').innerHTML = titleArt();

  /* ---------- Ausgabe ---------- */
  function say(t) {
    el.narrator.textContent = t;
    el.narrator.classList.remove('flash'); void el.narrator.offsetWidth; el.narrator.classList.add('flash');
  }
  var toastTimer = 0;
  function toast(html) {
    el.toast.hidden = true; void el.toast.offsetWidth;
    el.toast.innerHTML = html; el.toast.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { el.toast.hidden = true; }, 2500);
  }

  /* ---------- Inventar ---------- */
  var MAX_SLOTS = 5;
  var lastNew = null;
  function renderInv() {
    var h = '';
    for (var i = 0; i < MAX_SLOTS; i++) {
      var id = S.inv[i];
      if (id) h += '<button type="button" class="slot' + (sel === id ? ' sel' : '') + (lastNew === id ? ' new' : '') + '" data-item="' + id + '" aria-pressed="' + (sel === id) + '" aria-label="' + ITEMS[id].name + (sel === id ? ' (ausgewählt)' : '') + '" title="' + ITEMS[id].name + '">' + itemIcon(id) + '</button>';
      else h += '<button type="button" class="slot" disabled aria-label="Leerer Platz"></button>';
    }
    el.inv.innerHTML = h;
    lastNew = null;
    document.body.classList.toggle('using', !!sel);
  }
  function has(id) { return S.inv.indexOf(id) >= 0; }
  function give(id, silent) {
    if (!has(id)) S.inv.push(id);
    lastNew = id; renderInv(); save();
    if (!silent) { sfx.pick(); toast(itemIcon(id) + '<span>Gefunden: ' + ITEMS[id].name + '</span>'); }
  }
  function take(id) { S.inv = S.inv.filter(function (x) { return x !== id; }); if (sel === id) sel = null; renderInv(); save(); }
  function swap(a, b) { var i = S.inv.indexOf(a); if (i >= 0) S.inv[i] = b; if (sel === a) sel = null; lastNew = b; renderInv(); save(); }
  function selectItem(id) {
    if (sel === id) { sel = null; renderInv(); say('Nichts ausgewählt.'); sfx.click(); return; }
    if (sel && sel !== id) { combine(sel, id); return; }
    sel = id; renderInv(); sfx.click();
    say(ITEMS[id].name + ': ' + ITEMS[id].desc + ' – Tippe jetzt auf eine Stelle im Raum oder einen anderen Gegenstand.');
  }
  function combine(a, b) {
    var pair = [a, b].sort().join('+');
    if (pair === 'batterie+uvlampe') {
      take('batterie'); swap('uvlampe', 'uvlampe2'); sel = null; renderInv();
      sfx.ok(); toast(itemIcon('uvlampe2') + '<span>UV-Lampe geladen!</span>');
      say('Klick – die Batterie passt. Die Lampe leuchtet in einem geheimnisvollen Violett.');
      S.f.uvOn = true; save(); return;
    }
    sfx.err(); sel = null; renderInv();
    say('Das lässt sich nicht miteinander kombinieren.');
  }

  /* ---------- Notizen ---------- */
  function addNote(k) {
    if (S.notes.indexOf(k) >= 0) return;
    S.notes.push(k); save();
    el.notesBadge.hidden = false; el.notesBadge.textContent = String(S.notes.length);
    el.notesBadge.style.animation = 'none'; void el.notesBadge.offsetWidth; el.notesBadge.style.animation = '';
  }
  function openNotes() {
    sfx.click();
    var list = S.notes.length ? S.notes.map(function (k) { return '<li><b>' + NOTES[k].t + '</b>' + NOTES[k].x + '</li>'; }).join('') : '<li class="empty">Noch keine Hinweise. Untersuche den Raum – wichtige Entdeckungen landen automatisch hier.</li>';
    openModal('Notizbuch', '<ul class="notes-list">' + list + '</ul>');
  }

  /* ---------- Zustand anzeigen ---------- */
  function cond(expr) {
    return expr.split('&').every(function (t) { return t.charAt(0) === '!' ? !S.f[t.slice(1)] : !!S.f[t]; });
  }
  function update() {
    $$('#stage [data-if]').forEach(function (n) { n.style.display = cond(n.getAttribute('data-if')) ? '' : 'none'; });
  }
  function renderRoom(animate) {
    var R = ROOMS[S.room];
    el.stage.innerHTML = R.svg() + '<p class="rotate-tip"><svg class="i"><use href="#i-phone"/></svg>Tipp: Handy quer halten für eine größere Ansicht</p>';
    if (!animate) { var sc = $('.scene', el.stage); if (sc) sc.classList.remove('enter'); }
    el.roomNo.textContent = 'Raum ' + (S.room + 1) + ' / ' + ROOMS.length;
    el.roomName.textContent = R.name;
    update();
  }

  /* ================= Modal ================= */
  var mOpts = {}, lastFocus = null;
  function openModal(title, html, o) {
    mOpts = o || {};
    lastFocus = document.activeElement;
    el.mTitle.textContent = title;
    el.mBody.innerHTML = html;
    el.modal.className = 'modal';
    el.mClose.hidden = !!mOpts.noClose;
    el.wrap.hidden = false;
    if (mOpts.pause) paused = true;
    if (mOpts.onOpen) mOpts.onOpen(el.mBody);
    setTimeout(function () {
      var f = el.mBody.querySelector('[data-focus]') || el.mBody.querySelector('button:not([disabled]), [tabindex="0"]') || el.mClose;
      if (f) f.focus();
    }, 40);
  }
  function closeModal(force) {
    if (el.wrap.hidden) return;
    if (mOpts.noClose && !force) return;
    var cb = mOpts.onClose;
    if (mOpts.pause) paused = false;
    mOpts = {};
    el.wrap.hidden = true; el.mBody.innerHTML = '';
    if (lastFocus && lastFocus.focus && document.contains(lastFocus)) lastFocus.focus();
    if (cb) cb();
  }
  el.mClose.addEventListener('click', function () { sfx.click(); closeModal(); });
  el.wrap.addEventListener('click', function (e) { if (e.target === el.wrap) closeModal(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (!el.wrap.hidden) { closeModal(); e.preventDefault(); }
      else if (sel) { sel = null; renderInv(); say('Nichts ausgewählt.'); }
    }
    if (e.key === 'Tab' && !el.wrap.hidden) { // Fokus im Dialog halten
      var f = $$('button:not([disabled]):not([hidden]), [tabindex="0"], a[href]', el.modal).filter(function (n) { return n.offsetParent !== null; });
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { f[f.length - 1].focus(); e.preventDefault(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { f[0].focus(); e.preventDefault(); }
    }
  });
  function status(t, cls) { var s = $('.pz-status', el.mBody); if (s) { s.textContent = t; s.className = 'pz-status ' + (cls || ''); } }
  function solved(msg, then) {
    el.modal.classList.add('solved'); status(msg, 'ok'); sfx.ok();
    $$('button, .light, .bar', el.mBody).forEach(function (b) { b.disabled = true; });
    mOpts.noClose = true; el.mClose.hidden = true;
    setTimeout(function () { closeModal(true); if (then) then(); }, 1000);
  }
  function wrong(msg) {
    sfx.err(); status(msg || 'Das war es nicht.', 'bad');
    el.modal.classList.remove('shake'); void el.modal.offsetWidth; el.modal.classList.add('shake');
  }

  /* ---------- Rätsel: Räder (Zahlen oder Symbole) ---------- */
  function wheels(o) {
    // o: {key, count, n, render(v), label(v), solution[], title, intro, done()}
    var pos = S.p[o.key] || (S.p[o.key] = new Array(o.count).fill(0));
    var html = '<div class="pz">' + (o.intro ? '<p>' + o.intro + '</p>' : '') + '<div class="pz-row">';
    for (var i = 0; i < o.count; i++) {
      html += '<div class="wheel"><button class="pz-btn" type="button" data-w="' + i + '" data-d="1" aria-label="Rad ' + (i + 1) + ' weiterdrehen"' + (i === 0 ? ' data-focus' : '') + '><svg class="i"><use href="#i-up"/></svg></button>' +
        '<div class="wheel-face' + (o.symbols ? ' sym' : '') + '" id="wf' + i + '" role="img" aria-label="Rad ' + (i + 1) + ': ' + o.label(pos[i]) + '">' + o.render(pos[i]) + '</div>' +
        '<button class="pz-btn" type="button" data-w="' + i + '" data-d="-1" aria-label="Rad ' + (i + 1) + ' zurückdrehen"><svg class="i"><use href="#i-down"/></svg></button></div>';
    }
    html += '</div><div class="pz-status" aria-live="polite"></div></div>';
    openModal(o.title, html, {
      onOpen: function (b) {
        b.addEventListener('click', function (e) {
          var btn = e.target.closest('[data-w]'); if (!btn || btn.disabled) return;
          var i = +btn.getAttribute('data-w'), d = +btn.getAttribute('data-d');
          pos[i] = (pos[i] + d + o.n) % o.n; save();
          var f = $('#wf' + i, b); f.innerHTML = o.render(pos[i]); f.setAttribute('aria-label', 'Rad ' + (i + 1) + ': ' + o.label(pos[i]));
          f.classList.remove('tick'); void f.offsetWidth; f.classList.add('tick');
          tone(900 + i * 80, 0.03, 'square', 0.04);
          if (o.onTurn) o.onTurn();
          if (pos.every(function (v, k) { return v === o.solution[k]; })) solved(o.okMsg || 'Klick! Geöffnet.', o.done);
          else status('');
        });
      }
    });
  }

  /* ---------- Rätsel: Tastenfeld ---------- */
  function keypad() {
    var entry = '';
    var html = '<div class="pz"><p>Ein Tastenfeld mit vier Stellen. Die Tür bleibt zu, bis der richtige Code eingegeben ist.</p>' +
      '<div class="kp-display" aria-live="polite"><span></span><span></span><span></span><span></span></div>' +
      '<div class="keypad">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, 'C', 0, 'OK'].map(function (k, i) { return '<button class="pz-btn" type="button" data-k="' + k + '"' + (i === 0 ? ' data-focus' : '') + ' aria-label="' + (k === 'C' ? 'Löschen' : k === 'OK' ? 'Bestätigen' : k) + '">' + k + '</button>'; }).join('') + '</div>' +
      '<div class="pz-status" aria-live="polite"></div></div>';
    function show(b) { $$('.kp-display span', b).forEach(function (s, i) { s.textContent = entry[i] || ''; }); }
    function check(b) {
      if (entry === '2815') { solved('Piep! Das Schloss klickt.', function () { openDoor('door1'); }); }
      else { wrong('Falscher Code.'); entry = ''; setTimeout(function () { show(b); }, 300); }
    }
    openModal('Tastenfeld', html, {
      onOpen: function (b) {
        b.addEventListener('click', function (e) {
          var k = e.target.closest('[data-k]'); if (!k || k.disabled) return;
          var v = k.getAttribute('data-k');
          sfx.beep();
          if (v === 'C') { entry = ''; status(''); }
          else if (v === 'OK') { if (entry.length) check(b); }
          else if (entry.length < 4) { entry += v; status(''); if (entry.length === 4) { show(b); setTimeout(function () { check(b); }, 220); return; } }
          show(b);
        });
        b.addEventListener('keydown', function (e) { if (/^[0-9]$/.test(e.key)) { var k = $('[data-k="' + e.key + '"]', b); if (k) k.click(); } });
      }
    });
  }

  /* ---------- Rätsel: Lichterfeld ---------- */
  function lights() {
    var L = S.p.lights || (S.p.lights = [0, 1, 1, 1, 0, 1, 1, 1, 0]);
    var html = '<div class="pz"><p>Neun Lämpchen auf der Schranktür. Tippst du eines an, wechseln es und seine direkten Nachbarn zwischen an und aus. Bring alle zum Leuchten.</p>' +
      '<div class="lights">' + L.map(function (v, i) { return '<button type="button" class="light' + (v ? ' on' : '') + '" data-l="' + i + '" aria-pressed="' + !!v + '" aria-label="Lämpchen ' + (i + 1) + (v ? ', an' : ', aus') + '"' + (i === 0 ? ' data-focus' : '') + '><svg viewBox="0 0 24 24" class="i"><circle cx="12" cy="12" r="5"/></svg></button>'; }).join('') + '</div>' +
      '<button class="btn small" type="button" data-reset><svg class="i"><use href="#i-restart"/></svg><span>Zurücksetzen</span></button>' +
      '<div class="pz-status" aria-live="polite"></div></div>';
    function paint(b) { $$('.light', b).forEach(function (n, i) { n.classList.toggle('on', !!L[i]); n.setAttribute('aria-pressed', String(!!L[i])); n.setAttribute('aria-label', 'Lämpchen ' + (i + 1) + (L[i] ? ', an' : ', aus')); }); }
    openModal('Lichterfeld', html, {
      onOpen: function (b) {
        b.addEventListener('click', function (e) {
          if (e.target.closest('[data-reset]')) { S.p.lights = L = [0, 1, 1, 1, 0, 1, 1, 1, 0]; paint(b); sfx.click(); status(''); save(); return; }
          var n = e.target.closest('[data-l]'); if (!n || n.disabled) return;
          var i = +n.getAttribute('data-l'), r = Math.floor(i / 3), c = i % 3;
          [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { var rr = r + d[0], cc = c + d[1]; if (rr >= 0 && rr < 3 && cc >= 0 && cc < 3) L[rr * 3 + cc] ^= 1; });
          paint(b); save(); tone(440 + L.reduce(function (a, v) { return a + v; }, 0) * 60, 0.08, 'triangle', 0.08);
          if (L.every(function (v) { return v; })) solved('Alle Lämpchen leuchten – der Schrank springt auf!', function () {
            S.f.cab = true; update(); sfx.open(); give('kanne'); say('Im Schrank stehen Gläser mit Samen – und eine alte Gießkanne. Du nimmst sie mit.');
          });
        });
      }
    });
  }

  /* ---------- Rätsel: Glockenspiel ---------- */
  function glockenspiel() {
    var seq = [];
    var html = '<div class="pz"><p>Fünf Klangstäbe – jeder mit einer anderen Anzahl Punkte. Spiel eine Melodie.</p>' +
      '<div class="glock">' + BARS.map(function (b, i) { return '<button type="button" class="bar" data-b="' + (i + 1) + '" style="height:' + (190 - i * 22) + 'px;background:linear-gradient(90deg,' + b.c + ',#fff8 45%,' + b.c + ' 55%)" aria-label="Klangstab ' + b.n + ', ' + (i + 1) + ' Punkt' + (i ? 'e' : '') + '"' + (i === 0 ? ' data-focus' : '') + '><span class="dots">' + new Array(i + 2).join('<i></i>') + '</span></button>'; }).join('') + '</div>' +
      '<div class="seq" aria-hidden="true"></div><div class="pz-status" aria-live="polite"></div></div>';
    openModal('Glockenspiel', html, {
      onOpen: function (b) {
        var seqEl = $('.seq', b);
        b.addEventListener('click', function (e) {
          var n = e.target.closest('[data-b]'); if (!n || n.disabled) return;
          var v = +n.getAttribute('data-b');
          sfx.bell(BARS[v - 1].f);
          n.classList.remove('hit'); void n.offsetWidth; n.classList.add('hit'); setTimeout(function () { n.classList.remove('hit'); }, 160);
          seq.push(v); if (seq.length > MELODY.length) seq.shift();
          seqEl.innerHTML = seq.map(function (x) { return '<b style="background:' + BARS[x - 1].c + '"></b>'; }).join('');
          if (seq.join() === MELODY.join() && !S.f.chest) {
            setTimeout(function () {
              solved('Die Melodie klingt nach … in der Truhe klickt etwas!', function () {
                S.f.chest = true; update(); sfx.open(); give('linse'); say('Der Deckel der Truhe springt auf. Darin liegt, in Samt gebettet, eine Glaslinse.');
              });
            }, 350);
          }
        });
      }
    });
  }

  /* ---------- Tür öffnen / Raum geschafft ---------- */
  function openDoor(flag) {
    S.f[flag] = true; save(); update(); sfx.open();
    say(S.room < 2 ? 'Die Tür schwingt auf!' : 'Die Luke dreht sich und öffnet sich. Frische Morgenluft strömt herein!');
    setTimeout(function () { roomDone(); }, 1200);
  }
  function fmt(ms) { var s = Math.floor(ms / 1000); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }
  function starSvg(on) { return '<svg viewBox="0 0 24 24" class="' + (on ? 'on' : '') + '"><path d="m12 2.5 2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.3l-5.8 3.1 1.1-6.5L2.6 9.3l6.5-.9Z" fill="' + (on ? 'url(#st-g)' : '#3a2f4d') + '" stroke="' + (on ? '#8a560f' : '#5a4a70') + '" stroke-width="1.2" stroke-linejoin="round"/>' + (on ? '<path d="M9 8.6 12 4.5" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".7"/>' : '') + '</svg>'; }
  function starsFor(ms, hints) { var m = ms / 60000; if (m <= 15 && hints <= 1) return 3; if (m <= 30 && hints <= 4) return 2; return 1; }
  function roomDone() {
    playing = false;
    sel = null; renderInv();
    var R = ROOMS[S.room], rt = S.t - S.roomStart;
    if (S.room < ROOMS.length - 1) {
      sfx.ok();
      openModal('Raum geschafft!', '<div class="result"><p>Du hast das <strong>' + R.name + '</strong> hinter dir gelassen.</p>' +
        '<div class="stats"><div class="stat"><small>Zeit für diesen Raum</small><strong>' + fmt(rt) + '</strong></div><div class="stat"><small>Gesamtzeit</small><strong>' + fmt(S.t) + '</strong></div></div>' +
        '<div class="acts"><button class="btn primary" type="button" data-next data-focus><svg class="i"><use href="#i-play"/></svg><span>' + R.next + '</span></button></div></div>', {
        noClose: true,
        onOpen: function (b) { $('[data-next]', b).addEventListener('click', function () { closeModal(true); nextRoom(); }); }
      });
    } else { win(); }
  }
  function nextRoom() {
    el.fade.classList.add('on');
    setTimeout(function () {
      S.room++; S.roomStart = S.t; S.inv = []; sel = null; S.hk = ''; S.hl = 0; save();
      renderRoom(true); renderInv(); say(ROOMS[S.room].intro);
      el.fade.classList.remove('on'); playing = true;
    }, 650);
  }
  function win() {
    S.done = true; save();
    sfx.win();
    var stars = starsFor(S.t, S.h);
    var best = store.get(KEY_BEST);
    var isBest = !best || S.t < best.t;
    if (isBest) store.set(KEY_BEST, { t: S.t, h: S.h, s: stars });
    store.del(KEY_SAVE);
    openModal('Du bist entkommen!', '<div class="result"><svg width="0" height="0" style="position:absolute"><defs><linearGradient id="st-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0b0"/><stop offset=".5" stop-color="#f0b94a"/><stop offset="1" stop-color="#c47a12"/></linearGradient></defs></svg>' +
      '<p>Die Luke öffnet sich auf ein Dach im Morgenrot. Dort sitzt Professor Klee mit einer Tasse Tee: „Na endlich! Ich wollte nur testen, ob jemand mein Haus knacken kann.“</p>' +
      '<div class="stars" role="img" aria-label="' + stars + ' von 3 Sternen">' + [1, 2, 3].map(function (i) { return starSvg(i <= stars); }).join('') + '</div>' +
      '<div class="stats"><div class="stat"><small>Gesamtzeit</small><strong>' + fmt(S.t) + '</strong></div><div class="stat"><small>Tipps benutzt</small><strong>' + S.h + '</strong></div>' +
      '<div class="stat"><small>Bestzeit</small><strong>' + fmt(isBest ? S.t : best.t) + '</strong></div></div>' +
      (isBest ? '<p style="color:var(--brass-1)">Neue Bestzeit!</p>' : '') +
      '<p><small>3 Sterne: unter 15 Minuten und höchstens 1 Tipp. 2 Sterne: unter 30 Minuten und höchstens 4 Tipps.</small></p>' +
      '<div class="acts"><button class="btn primary" type="button" data-again data-focus><svg class="i"><use href="#i-restart"/></svg><span>Nochmal spielen</span></button>' +
      '<a class="btn" href="' + COLLECTION + '"><svg class="i"><use href="#i-grid"/></svg><span>Zur Spielesammlung</span></a></div></div>', {
      noClose: true,
      onOpen: function (b) { $('[data-again]', b).addEventListener('click', function () { closeModal(true); startNew(); }); }
    });
  }

  /* ================= Interaktionen pro Raum ================= */
  function useFail() { sfx.err(); say('Das hilft hier nicht weiter.'); sel = null; renderInv(); }

  function act1(id) {
    var f = S.f;
    switch (id) {
      case 'wand':
        if (sel === 'uvlampe2') {
          if (!f.lightOff) { say('Du leuchtest auf die Wand, aber bei dem hellen Licht siehst du nichts. Es müsste dunkler sein.'); sfx.err(); sel = null; renderInv(); return; }
          f.uvRevealed = true; save(); update(); addNote('uv'); sfx.ok(); sel = null; renderInv();
          say('Im violetten Licht leuchtet über dem Schreibtisch eine unsichtbare Schrift auf: 2 8 1 5!'); return;
        }
        if (sel === 'uvlampe') { say('Die Lampe bleibt dunkel. Im Batteriefach fehlt etwas.'); sfx.err(); sel = null; renderInv(); return; }
        if (sel) return useFail();
        say(f.lightOff ? 'Es ist stockdunkel. Nur ein kleines Lämpchen am Tastenfeld glimmt.' : 'Dunkelgrüne Tapete mit goldenem Muster. Sehr vornehm – und sehr still.');
        return;
      case 'regal':
        if (sel) return useFail();
        f.shelf = true; addNote('buecher'); sfx.look();
        openModal('Bücherregal', '<p>Lauter alte Bücher über Mechanik und Sterne. Drei Buchrücken sind auffällig bunt – und tragen Zahlen.</p>' + closeBooks());
        say('Drei bunte Bücher mit Zahlen: Grün 9, Rot 7, Blau 3. Steht im Notizbuch.');
        return;
      case 'pflanze':
        if (sel) return useFail();
        say('Eine Zimmerpflanze. In der Erde steckt nichts außer einem Zettel mit „Bitte gießen!“ – leider ohne Code.'); sfx.look(); return;
      case 'bild':
        if (sel) return useFail();
        f.painting = true; save(); update(); addNote('zettel'); sfx.open();
        openModal('Hinter dem Gemälde', '<p>Du nimmst das schiefe Gemälde ab und stellst es auf den Boden. Dahinter ist eine kleine Nische mit einem Zettel:</p><div class="note-paper">' + NOTES.zettel.x + '<br><br><em style="font-size:.9rem">– Q. K.</em></div>');
        say('Hinter dem Gemälde lag ein Zettel. Er steht jetzt im Notizbuch.');
        return;
      case 'uhr':
        if (sel) return useFail();
        if (!f.battery) { f.battery = true; save(); update(); give('batterie'); say('Die Uhr ist um 4:15 stehengeblieben. Im Fach an der Seite steckt noch eine Batterie – die nimmst du mit.'); }
        else say('Die Uhr steht still. Ohne Batterie wird sie auch nicht mehr laufen.');
        return;
      case 'schalter':
        if (sel) return useFail();
        f.lightOff = !f.lightOff; save(); update(); sfx.sw();
        say(f.lightOff ? (f.uvRevealed ? 'Licht aus. Die violette Schrift leuchtet wieder: 2 8 1 5.' : 'Licht aus. Es ist fast völlig dunkel im Zimmer.') : 'Licht an.');
        return;
      case 'schublade':
        if (sel) return useFail();
        if (f.drawer) { say('Die Schublade ist offen und leer.'); return; }
        sfx.look();
        wheels({
          key: 'drawer', count: 3, n: 10, title: 'Zahlenschloss der Schublade',
          intro: 'Ein Messingschloss mit drei Zahlenrädern.',
          render: function (v) { return String(v); }, label: function (v) { return String(v); },
          solution: [7, 3, 9], okMsg: 'Klick! Die Schublade gleitet auf.',
          done: function () { f.drawer = true; save(); update(); give('uvlampe'); say('In der Schublade liegt eine Taschenlampe mit violettem Glas – eine UV-Lampe. Leider ohne Batterie.'); }
        });
        return;
      case 'tuer':
        if (sel) return useFail();
        say('Die Tür ist fest verschlossen. Daneben hängt ein Tastenfeld.'); sfx.look(); return;
      case 'keypad':
        if (sel) return useFail();
        keypad(); return;
    }
  }

  function act2(id) {
    var f = S.f;
    switch (id) {
      case 'wand2':
        if (sel) return useFail();
        say('Weiße Kacheln, ein bisschen grünlich vom Moos. Irgendwo tropft es.'); return;
      case 'tafel':
        if (sel) return useFail();
        addNote('tafel'); sfx.look();
        openModal('Tafel', '<p>Mit Kreide gezeichnet: drei Kolben in einer Reihenfolge.</p>' + closeTafel());
        say('Auf der Tafel: blau → grün → gelb. Notiert.'); return;
      case 'kolben':
        if (sel) return useFail();
        addNote('kolben'); sfx.look();
        openModal('Glaskolben', '<p>In jeden Kolben ist ein Symbol eingeätzt.</p>' + closeKolben());
        say('Blau = Mond, Grün = Dreieck, Gelb = Kreis. Notiert.'); return;
      case 'schrank':
        if (sel) return useFail();
        if (f.cab) { say('Der Schrank ist offen. Sonst nur Gläser mit Samen.'); return; }
        sfx.look(); lights(); return;
      case 'hahn':
        if (sel === 'kanne') { swap('kanne', 'kanne2'); sfx.water(); say('Du füllst die Gießkanne bis zum Rand mit Wasser.'); return; }
        if (sel === 'kanne2') { say('Die Kanne ist schon voll.'); sel = null; renderInv(); return; }
        if (sel) return useFail();
        say('Ein alter Messinghahn. Er tropft leise vor sich hin.'); return;
      case 'knospe':
        if (sel === 'kanne2') {
          take('kanne2'); f.bloom = true; save(); update(); sfx.water();
          setTimeout(function () { sfx.ok(); give('zahnrad'); }, 700);
          say('Du gießt die Pflanze. Die Knospe zittert … und öffnet sich zu einer riesigen Blüte! In ihrer Mitte lag ein Zahnrad.');
          return;
        }
        if (sel === 'kanne') { say('Die Gießkanne ist leer.'); sfx.err(); sel = null; renderInv(); return; }
        if (sel) return useFail();
        say(f.bloom ? 'Eine prachtvolle Blüte. Sie duftet nach Zimt.' : 'Eine riesige, fest geschlossene Knospe. Die Erde im Topf ist staubtrocken.'); return;
      case 'maschine':
        if (!f.gear) {
          if (sel === 'zahnrad') { take('zahnrad'); f.gear = true; save(); update(); sfx.ok(); say('Das Zahnrad passt genau. Die Maschine summt – jetzt fehlen nur noch die richtigen Symbole auf den Drehscheiben.'); return; }
          if (sel) return useFail();
          say('Eine Maschine mit drei Drehscheiben. In der Mitte fehlt ein großes Zahnrad.'); sfx.look(); return;
        }
        if (sel) return useFail();
        if (f.door2) { say('Die Maschine schnurrt zufrieden.'); return; }
        sfx.look();
        wheels({
          key: 'dials', count: 3, n: DIAL_SYMS.length, symbols: true, title: 'Drehscheiben der Maschine',
          intro: 'Drei Drehscheiben mit Symbolen. Das Zahnrad wartet darauf, loszulaufen.',
          render: function (v) { return symSvg(DIAL_SYMS[v], '#2b1806'); }, label: function (v) { return SYM_NAME[DIAL_SYMS[v]]; },
          solution: [3, 1, 0], okMsg: 'Das Zahnrad beginnt sich zu drehen!',
          onTurn: function () { syncDials(); },
          done: function () { openDoor('door2'); }
        });
        return;
      case 'tuer2':
        if (sel) return useFail();
        say('Eine schwere Stahltür ohne Griff. Rohre führen von der Maschine daneben hinein.'); sfx.look(); return;
    }
  }
  function syncDials() {
    $$('#stage .dial').forEach(function (g) {
      var i = +g.getAttribute('data-dial'), x = [948, 980, 1012][i];
      g.innerHTML = sym(DIAL_SYMS[S.p.dials[i]], x, 436, 0.8, '#3b2a1a', 2.5);
    });
  }
  function syncHatch() {
    $$('#stage .hatchsym').forEach(function (g) {
      var i = +g.getAttribute('data-h'), a = -Math.PI / 2 + i * Math.PI / 2;
      g.innerHTML = sym(HATCH_SYMS[S.p.hatch[i]], (1078 + 56 * Math.cos(a)).toFixed(1), (340 + 56 * Math.sin(a)).toFixed(1), 1, '#3b2a1a', 2.2);
    });
  }

  function act3(id) {
    var f = S.f;
    switch (id) {
      case 'wand3':
        if (sel) return useFail();
        say('Die Kuppel ist mit goldenen Nieten beschlagen. Oben öffnet sich ein Spalt zum Nachthimmel.'); return;
      case 'pult':
        if (sel) return useFail();
        addNote('noten'); sfx.look();
        openModal('Notenblatt', '<p>Ein Notenblatt mit bunten Noten. Unter jeder Note stehen Punkte.</p>' + closeNoten());
        say('Ein Lied aus sechs Tönen. Die Punkte darunter: 3, 5, 1, 4, 2, 3. Notiert.'); return;
      case 'glocken':
        if (sel) return useFail();
        if (f.chest) { say('Das Glockenspiel klingt wunderschön – aber die Truhe ist ja schon offen.'); }
        glockenspiel(); return;
      case 'truhe':
        if (sel) return useFail();
        say(f.chest ? 'Die Truhe ist offen und leer, innen mit blauem Samt ausgeschlagen.' : 'Eine schwere Truhe ohne Schlüsselloch. Auf dem Deckel ist nur eine Musiknote eingraviert.'); sfx.look(); return;
      case 'teleskop':
        if (!f.lens) {
          if (sel === 'linse') { take('linse'); f.lens = true; save(); update(); sfx.ok(); say('Die Linse rastet vorne im Fernrohr ein. Jetzt kannst du hindurchsehen.'); return; }
          if (sel) return useFail();
          say('Ein großes Fernrohr. Du schaust hindurch, aber alles ist schwarz – vorne fehlt die Linse.'); sfx.look(); return;
        }
        if (sel) return useFail();
        f.sky = true; save(); addNote('himmel'); sfx.look();
        openModal('Blick durchs Fernrohr', '<p>Am Himmel ist eine Bahn aus vier Himmelskörpern zu sehen – nummeriert wie von Hand.</p>' + closeHimmel());
        say('Durchs Fernrohr: Komet, Planet, Mond, Stern. Notiert.'); return;
      case 'luke':
        if (sel) return useFail();
        sfx.look();
        wheels({
          key: 'hatch', count: 4, n: HATCH_SYMS.length, symbols: true, title: 'Ringe der Luke',
          intro: 'Vier Ringe mit Himmelssymbolen. Oben fängt es an, dann geht es im Uhrzeigersinn weiter.',
          render: function (v) { return symSvg(HATCH_SYMS[v], '#2b1806'); }, label: function (v) { return SYM_NAME[HATCH_SYMS[v]]; },
          solution: [3, 4, 1, 2], okMsg: 'Die Ringe rasten ein. Die Luke entriegelt sich!',
          onTurn: function () { syncHatch(); },
          done: function () { openDoor('door3'); }
        });
        return;
    }
  }
  var ACTS = [act1, act2, act3];

  /* ================= Tipps ================= */
  function hintFor() {
    var f = S.f;
    if (S.room === 0) {
      if (!f.painting) return ['bild', 'Bilder hängen selten ohne Grund schief …', 'Tippe auf das Gemälde mit dem Leuchtturm.'];
      if (!f.drawer) return ['drawer', 'Der Zettel nennt drei Farben. Im Bücherregal stehen drei bunte Bücher mit Zahlen.', 'Die Schublade öffnest du mit 7 – 3 – 9 (Rot, Blau, Grün).'];
      if (!has('uvlampe2') && !f.uvOn) {
        if (!f.battery) return ['bat', 'Die UV-Lampe braucht Strom. Was im Zimmer läuft normalerweise mit Batterie?', 'Tippe die Wanduhr an. Die Batterie steckt noch darin.'];
        return ['comb', 'Gegenstände lassen sich miteinander kombinieren.', 'Wähle unten die UV-Lampe aus und tippe danach auf die Batterie.'];
      }
      if (!f.uvRevealed) {
        if (!f.lightOff) return ['dark', 'UV-Licht sieht man nur, wenn es dunkel ist.', 'Neben der Tür ist ein Lichtschalter. Mach das Licht aus.'];
        return ['uv', 'Leuchte mit der UV-Lampe auf die Wand.', 'Wähle die geladene UV-Lampe und tippe auf die Wand über dem Schreibtisch.'];
      }
      return ['door', 'Die leuchtenden Ziffern sind ein Code.', 'Tippe 2815 in das Tastenfeld rechts neben der Tür.'];
    }
    if (S.room === 1) {
      if (!f.cab) return ['cab', 'Der Schrank hat ein Feld mit neun Lämpchen. Alle sollen leuchten.', 'Tippe die drei dunklen Lämpchen an: oben links, Mitte, unten rechts.'];
      if (!f.bloom) {
        if (has('kanne')) return ['fill', 'Die Gießkanne ist leer.', 'Benutze die Gießkanne mit dem Wasserhahn an der Spüle.'];
        return ['bloom', 'Die große Knospe hat Durst.', 'Wähle die volle Gießkanne und tippe auf die Pflanze.'];
      }
      if (!f.gear) return ['gear', 'Der Maschine neben der Tür fehlt etwas Rundes.', 'Wähle das Zahnrad und tippe auf die Maschine.'];
      return ['dials', 'Die Tafel zeigt eine Reihenfolge von Kolben – und die Kolben tragen Symbole.', 'Stelle die Drehscheiben auf Mond – Dreieck – Kreis.'];
    }
    if (!f.chest) return ['chest', 'Auf der Truhe ist eine Musiknote. Vielleicht öffnet Musik sie.', 'Spiele auf dem Glockenspiel die Punkte vom Notenblatt: 3 – 5 – 1 – 4 – 2 – 3.'];
    if (!f.lens) return ['lens', 'Das Fernrohr ist blind.', 'Wähle die Linse und tippe auf das Fernrohr.'];
    if (!f.sky) return ['sky', 'Schau durch das Fernrohr in den Himmel.', 'Tippe auf das Fernrohr.'];
    return ['hatch', 'Die runde Luke hat vier Symbol-Ringe, wie die Bahn am Himmel.', 'Stelle die Ringe (oben beginnend, im Uhrzeigersinn) auf Komet – Planet – Mond – Stern.'];
  }
  function showHint() {
    if (!playing) return;
    var h = hintFor(), level;
    if (S.hk === h[0]) level = Math.min(S.hl + 1, 2); else level = 1;
    var newShown = !(S.hk === h[0] && S.hl >= level);
    if (newShown) S.h++;
    S.hk = h[0]; S.hl = level; save();
    sfx.look();
    openModal('Tipp', '<div class="note-paper" style="transform:none">' + h[level] + '</div>' +
      (level === 1 ? '<p style="margin-top:16px">Brauchst du es genauer? Tippe noch einmal auf <strong>Tipp</strong>.</p>' : '') +
      '<p style="margin-top:12px"><small>Tipps bisher: ' + S.h + '</small></p>');
  }

  /* ================= Eingaben in der Szene ================= */
  function activate(node) {
    if (!playing || !el.wrap.hidden) return;
    var id = node.getAttribute('data-hs');
    ACTS[S.room](id);
    save();
  }
  el.stage.addEventListener('click', function (e) {
    var n = e.target.closest('[data-hs]'); if (n) activate(n);
  });
  el.stage.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    var n = e.target.closest('[data-hs]'); if (n) { e.preventDefault(); activate(n); }
  });
  el.inv.addEventListener('click', function (e) {
    var b = e.target.closest('[data-item]'); if (!b || !playing) return;
    selectItem(b.getAttribute('data-item'));
  });

  /* HUD-Knöpfe */
  $('#btnHint').addEventListener('click', showHint);
  $('#btnNotes').addEventListener('click', openNotes);
  $('#btnReveal').addEventListener('click', function () {
    var sc = $('.scene', el.stage); if (!sc) return;
    sfx.look(); sc.classList.add('reveal'); setTimeout(function () { sc.classList.remove('reveal'); }, 1400);
  });
  $('#btnMenu').addEventListener('click', openMenu);

  function toggleHtml(key, label, icon) {
    return '<button type="button" class="toggle" role="switch" data-opt="' + key + '" aria-checked="' + !!opts[key] + '"><span class="lbl"><svg class="i"><use href="#' + icon + '"/></svg>' + label + '</span><span class="sw"></span></button>';
  }
  function applyOpts() { document.body.classList.toggle('calm', !!opts.calm); store.set(KEY_OPTS, opts); }
  function openMenu() {
    sfx.click();
    openModal('Pause', '<div class="menu-list">' +
      '<button class="btn primary" type="button" data-resume data-focus><svg class="i"><use href="#i-play"/></svg><span>Weiterspielen</span></button>' +
      toggleHtml('sound', 'Ton', 'i-sound') + toggleHtml('calm', 'Bewegung reduzieren', 'i-motion') +
      '<button class="btn" type="button" data-restart><svg class="i"><use href="#i-restart"/></svg><span>Spiel neu starten</span></button>' +
      '<a class="btn" href="' + COLLECTION + '"><svg class="i"><use href="#i-grid"/></svg><span>Zur Spielesammlung</span></a>' +
      '<p style="margin:4px 0 0;text-align:center"><small>Dein Fortschritt wird automatisch gespeichert. Die Zeit läuft in der Pause nicht weiter.</small></p></div>', {
      pause: true,
      onOpen: function (b) {
        b.addEventListener('click', function (e) {
          var t = e.target.closest('[data-opt]');
          if (t) { var k = t.getAttribute('data-opt'); opts[k] = !opts[k]; t.setAttribute('aria-checked', String(opts[k])); applyOpts(); sfx.click(); return; }
          if (e.target.closest('[data-resume]')) closeModal();
          if (e.target.closest('[data-restart]')) confirmRestart();
        });
      }
    });
  }
  function confirmRestart() {
    closeModal(true);
    openModal('Neu starten?', '<p>Dein aktueller Fortschritt geht dabei verloren.</p><div class="acts" style="display:flex;gap:12px;flex-wrap:wrap"><button class="btn primary" type="button" data-yes><svg class="i"><use href="#i-restart"/></svg><span>Ja, neu starten</span></button><button class="btn" type="button" data-no data-focus><span>Abbrechen</span></button></div>', {
      pause: true,
      onOpen: function (b) {
        $('[data-yes]', b).addEventListener('click', function () { closeModal(true); startNew(); });
        $('[data-no]', b).addEventListener('click', function () { closeModal(true); });
      }
    });
  }

  /* ================= Ablauf ================= */
  function enterGame() {
    el.title.hidden = true; el.hud.hidden = false; el.bottom.hidden = false;
    renderRoom(true); renderInv();
    el.notesBadge.hidden = !S.notes.length; el.notesBadge.textContent = String(S.notes.length);
    say(ROOMS[S.room].intro);
    playing = true;
  }
  function startNew() {
    S = fresh(); sel = null; save();
    el.fade.classList.add('on');
    setTimeout(function () { enterGame(); el.fade.classList.remove('on'); }, 500);
    actx();
  }
  $('#btnNew').addEventListener('click', function () {
    var saved = store.get(KEY_SAVE);
    if (saved && !saved.done && (saved.room > 0 || saved.inv.length || Object.keys(saved.f).length)) {
      openModal('Neues Spiel?', '<p>Es gibt einen gespeicherten Spielstand. Ein neues Spiel überschreibt ihn.</p><div style="display:flex;gap:12px;flex-wrap:wrap"><button class="btn primary" type="button" data-yes><span>Neues Spiel starten</span></button><button class="btn" type="button" data-no data-focus><span>Abbrechen</span></button></div>', {
        onOpen: function (b) {
          $('[data-yes]', b).addEventListener('click', function () { closeModal(true); startNew(); });
          $('[data-no]', b).addEventListener('click', function () { closeModal(true); });
        }
      });
    } else startNew();
  });
  $('#btnContinue').addEventListener('click', function () {
    S = store.get(KEY_SAVE); sel = null;
    if (!S) { startNew(); return; }
    S.p = S.p || {}; S.notes = S.notes || [];
    actx(); enterGame();
  });
  (function initTitle() {
    var saved = store.get(KEY_SAVE);
    if (saved && saved.v === 1 && !saved.done) {
      $('#btnContinue').hidden = false;
      $('#continueLbl').textContent = 'Weiterspielen (Raum ' + (saved.room + 1) + ', ' + fmt(saved.t) + ')';
      $('#btnNew').classList.remove('primary');
      $('#btnContinue').setAttribute('data-focus', '');
    } else { $('#btnNew').classList.add('primary'); }
    var best = store.get(KEY_BEST);
    if (best) { $('#bestLine').hidden = false; $('#bestLine').textContent = 'Deine Bestzeit: ' + fmt(best.t) + ' mit ' + best.h + (best.h === 1 ? ' Tipp' : ' Tipps'); }
    applyOpts();
  })();

  /* Zeit */
  var lastTick = performance.now(), saveAcc = 0;
  setInterval(function () {
    var now = performance.now(), dt = now - lastTick; lastTick = now;
    if (!S || !playing || paused || document.hidden) return;
    S.t += Math.min(dt, 1000);
    el.timer.textContent = fmt(S.t);
    saveAcc += dt; if (saveAcc > 3000) { saveAcc = 0; save(); }
  }, 250);
  document.addEventListener('visibilitychange', function () { if (document.hidden) save(); });
  window.addEventListener('pagehide', save);
})();
