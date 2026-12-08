/* Escape Room – mehrere Häuser (Erfinderhaus, Leuchtturm und weitere aus houses/*.js)
   Point-and-Click,
   Inventar mit Kombinieren, Nahansichten mit Rätseln, Notizbuch, gestufte Tipps,
   Zeitmessung, Sterne-Wertung und Speicherstand im Browser. Kein Build-Schritt. */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var COLLECTION = 'https://bzjrdt2rzb-maker.github.io/Nr5-spielesammlung/';
  var KEY_SAVE = 'erfinderhaus-save-v1', KEY_LEVELS = 'erfinderhaus-levels-v1', KEY_OPTS = 'erfinderhaus-opts-v1';
  var store = {
    get: function (k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* privater Modus */ } },
    del: function (k) { try { localStorage.removeItem(k); } catch (e) { /* egal */ } }
  };
  var XSTORY = {}, XCHARS = {}, ITEM_ICON = {}, COMBOS = {}; // Erweiterungen aus den Haus-Dateien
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
    linse: { name: 'Linse', desc: 'Eine geschliffene Glaslinse in einem Messingring. Passt in ein Fernrohr.' },
    eisblock: { name: 'Eisblock', desc: 'Ein eiskalter Block. Darin ist ein Schlüssel eingefroren!' },
    schluessel: { name: 'Türschlüssel', desc: 'Ein großer Schlüssel aus Messing, noch etwas nass.' },
    spiegel: { name: 'Spiegel', desc: 'Ein kleiner, drehbarer Spiegel auf einem Fuß.' },
    aufzieh: { name: 'Aufziehschlüssel', desc: 'Ein Schlüssel mit Flügelgriff – zum Aufziehen großer Uhren.' },
    lupe: { name: 'Lupe', desc: 'Eine Lupe mit Messingrand. Damit lassen sich winzige Zahlen lesen.' }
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
    } else if (id === 'eisblock') {
      s += '<path d="M32 8 56 20 32 32 8 20Z" fill="#e9f8ff" stroke="#5aa6cc" stroke-width="2" stroke-linejoin="round"/>' +
        '<path d="M8 20 32 32v24L8 44Z" fill="#9fd8f5" stroke="#5aa6cc" stroke-width="2" stroke-linejoin="round"/>' +
        '<path d="M56 20 32 32v24l24-12Z" fill="#7cc4ea" stroke="#5aa6cc" stroke-width="2" stroke-linejoin="round"/>' +
        '<g opacity=".8" transform="rotate(-20 32 40)"><circle cx="22" cy="40" r="5" fill="none" stroke="#c8891f" stroke-width="3"/><path d="M27 40h16M39 40v5M43 40v4" stroke="#c8891f" stroke-width="3"/></g>' +
        '<path d="M14 23l5 2.5M38 16l6 3" stroke="#fff" stroke-width="3" stroke-linecap="round"/>';
    } else if (id === 'schluessel') {
      s += '<g transform="rotate(40 32 32)"><circle cx="14" cy="32" r="10" fill="none" stroke="#6b3d08" stroke-width="9"/><circle cx="14" cy="32" r="10" fill="none" stroke="url(#it-brass)" stroke-width="6"/>' +
        '<rect x="22" y="29" width="36" height="6" rx="3" fill="url(#it-brass)" stroke="#6b3d08" stroke-width="1.5"/><path d="M50 35v9h5v-9M42 35v6h5v-6" fill="url(#it-brass)" stroke="#6b3d08" stroke-width="1.5"/>' +
        '<path d="M8 26a8 8 0 0 1 8-3" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".7"/></g>';
    } else if (id === 'spiegel') {
      s += '<ellipse cx="32" cy="56" rx="16" ry="5" fill="#3b4350"/><path d="M32 40v15" stroke="#c8891f" stroke-width="5" stroke-linecap="round"/>' +
        '<circle cx="32" cy="24" r="18" fill="url(#it-brass)" stroke="#6b3d08" stroke-width="2"/><circle cx="32" cy="24" r="13" fill="url(#it-glass)"/><path d="M24 20a9 9 0 0 1 7-6" stroke="#fff" stroke-width="3" stroke-linecap="round"/>';
    } else if (id === 'lupe') {
      s += '<path d="M38 38 56 56" stroke="#3a200d" stroke-width="11" stroke-linecap="round"/><path d="M38 38 56 56" stroke="#8a5a32" stroke-width="7" stroke-linecap="round"/>' +
        '<circle cx="26" cy="26" r="18" fill="url(#it-glass)" stroke="#6b3d08" stroke-width="7"/><circle cx="26" cy="26" r="18" fill="none" stroke="url(#it-brass)" stroke-width="4.5"/>' +
        '<path d="M16 21a11 11 0 0 1 8-7" stroke="#fff" stroke-width="3" stroke-linecap="round"/>';
    } else if (id === 'aufzieh') {
      s += '<path d="M32 30v26" stroke="url(#it-brass)" stroke-width="7" stroke-linecap="round"/><rect x="27" y="50" width="10" height="10" rx="2" fill="#6b3d08"/>' +
        '<path d="M32 30C20 34 8 26 10 14s16-8 22 8C38 6 52 6 54 14s-10 20-22 16Z" fill="url(#it-brass)" stroke="#6b3d08" stroke-width="2" stroke-linejoin="round"/>' +
        '<circle cx="20" cy="18" r="3.5" fill="#6b3d08"/><circle cx="44" cy="18" r="3.5" fill="#6b3d08"/><path d="M14 14a6 6 0 0 1 6-4" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".7"/>';
    }
    s += itemIcon2(id);
    if (ITEM_ICON[id]) s += ITEM_ICON[id]();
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
    himmel: { t: 'Blick durchs Fernrohr', x: 'Eine Sternenbahn: Komet → Planet → Mond → Stern' },
    gewuerz: { t: 'Gewürzregal', x: 'Gläser mit Nummern auf dem Deckel: 1 = K · 2 = A · 3 = L · 4 = T' },
    rezept: { t: 'Kochbuch', x: 'Herdknöpfe von links nach rechts: 3 · aus · 2 · 1' },
    kabel: { t: 'Kabelplan', x: 'Rot → Dreieck · Gelb → Stern · Grün → Quadrat · Blau → Kreis' },
    kuckuck: { t: 'Kuckucksuhr', x: 'Ruft 3-mal. Der große Zeiger steht auf der 9.' },
    tinte: { t: 'Skizze auf dem Schreibtisch', x: '„Geheimtinte! Nur im Dunkeln mit UV-Licht zu sehen.“ Daneben eine Lampe mit Strahlen.' }
  };

  /* ================= Spielstand ================= */
  var S = null;
  function fresh() { return { v: 3, room: 0, view: null, wall: 0, inv: [], f: {}, p: {}, notes: [], t: 0, h: 0, roomStart: 0, hk: '', hl: 0, done: false }; }
  var KEY_UNLOCK = 'erfinderhaus-unlock-v1';
  function save() { if (S && !S.done) store.set(KEY_SAVE, S); }
  function migrate(x) {
    if (!x) return x;
    if (x.v === 1) { if (x.room === 2) x.room = 5; x.v = 2; }
    x.p = x.p || {}; x.notes = x.notes || []; x.f = x.f || {};
    if (x.v === 2) { // Nahansichten: frühere Fortschritte übernehmen
      if (x.f.melted) x.f.keyTaken = true;
      if (x.f.drawer || x.notes.indexOf('buecher') >= 0) x.f.lupe = true;
      if (x.f.power) x.p.plugs = WIRE_SOL.slice();
      x.v = 3;
    }
    x.view = null; delete x.practice; delete x.startRoom;
    if (x.roomStart) { x.t = Math.max(0, x.t - x.roomStart); x.roomStart = 0; } // Zeit gilt jetzt pro Level
    return x;
  }
  function unlocked() { return Math.max(0, Math.min(ROOMS.length - 1, +(store.get(KEY_UNLOCK) || 0))); }
  function unlock(i) { if (i > unlocked()) store.set(KEY_UNLOCK, Math.min(ROOMS.length - 1, i)); }
  function levelStats() { return store.get(KEY_LEVELS) || {}; }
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
      // Lampe, Globus, Papiere (Schreibtisch – Nahansicht)
      hs('tisch', 'Schreibtisch – von oben ansehen', '<rect x="400" y="360" width="380" height="72" fill="#000" opacity="0"/>' +
      '<ellipse cx="470" cy="420" rx="110" ry="30" fill="url(#r1-warm)" pointer-events="none" data-if="!deskOff"/>' +
      '<ellipse cx="470" cy="428" rx="30" ry="6" fill="#2a1a0a"/><rect x="466" y="372" width="8" height="56" fill="url(#r1-gold)"/><path d="M430 376a40 22 0 0 1 80 0Z" fill="url(#r1-shade)" stroke="#0f3a22" stroke-width="2"/><path d="M436 376h68" stroke="#ffe8a8" stroke-width="4" class="flicker"/>' +
      '<g transform="rotate(-6 560 424)"><rect x="530" y="414" width="64" height="14" fill="#f3ead2"/><rect x="534" y="410" width="60" height="14" fill="#fbf3df"/><path d="M540 416h44M540 420h30" stroke="#6b5537" stroke-width="1"/></g>' +
      '<rect x="612" y="414" width="18" height="16" rx="3" fill="#1d2430"/><path d="M624 414 650 380" stroke="#efe6d2" stroke-width="3" stroke-linecap="round"/><path d="M646 384c6-8 12-10 14-8" stroke="#efe6d2" stroke-width="5" stroke-linecap="round"/>' +
      '<path d="M710 430h28l-6-8h-16Z" fill="url(#r1-gold)"/><path d="M724 422v-10" stroke="#b9761f" stroke-width="3"/><circle cx="724" cy="386" r="26" fill="url(#r1-globe)"/><path d="M710 370c8 6 6 14 14 16s10 10 4 18M732 364c-4 6 2 10 8 10" stroke="#3fa65c" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M696 386a28 28 0 0 0 56 0" stroke="#c8891f" stroke-width="2.5" fill="none"/>') +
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

  /* ================= Neue Räume: Küche, Werkstatt, Uhrenkammer ================= */
  function vig(p) { return '<radialGradient id="' + p + 'vig" cx=".5" cy=".45" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".6"/></radialGradient>'; }

  /* ---------- Raum: Küche ---------- */
  var LETTERS = ['A', 'E', 'I', 'K', 'L', 'M', 'O', 'S', 'T', 'Z'];
  var KNOB_LBL = ['aus', '1', '2', '3'];
  var STOVE_SOL = [3, 0, 2, 1];
  var JARS = [['P', '#c0392b', 0], ['K', '#e1b12c', 1], ['Z', '#6ab04c', 0], ['A', '#8e5b3a', 2], ['M', '#f5f6fa', 0], ['L', '#e67e22', 3], ['O', '#2d3436', 0], ['T', '#a29bfe', 4]];
  function knobSvg(v, cx, cy, r) {
    var a = v * Math.PI / 3;
    return '<circle cx="' + cx + '" cy="' + (cy + 2) + '" r="' + r + '" fill="#000" opacity=".3"/><circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="url(#rk-knob)" stroke="#1b2028" stroke-width="2"/>' +
      '<path d="M' + cx + ' ' + cy + 'L' + (cx + (r - 3) * Math.sin(a)).toFixed(1) + ' ' + (cy - (r - 3) * Math.cos(a)).toFixed(1) + '" stroke="#c8323c" stroke-width="3.5" stroke-linecap="round"/>';
  }
  function jar(x, bottom, j) {
    var y = bottom - 46;
    return '<rect x="' + (x - 16) + '" y="' + (y + 16) + '" width="32" height="30" rx="5" fill="' + j[1] + '" opacity=".9"/>' +
      '<rect x="' + (x - 16) + '" y="' + y + '" width="32" height="46" rx="6" fill="#d9fff2" fill-opacity=".18" stroke="#e8fff8" stroke-opacity=".6" stroke-width="2"/>' +
      '<rect x="' + (x - 18) + '" y="' + (y - 8) + '" width="36" height="10" rx="3" fill="#7a5a3a"/>' +
      (j[2] ? '<circle cx="' + x + '" cy="' + (y - 3) + '" r="6" fill="#fff4d6"/><text x="' + x + '" y="' + (y + 1) + '" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="900" font-size="9" fill="#3b2a1a">' + j[2] + '</text>' : '') +
      '<rect x="' + (x - 11) + '" y="' + (y + 18) + '" width="22" height="18" rx="3" fill="#fbf3df"/><text x="' + x + '" y="' + (y + 32) + '" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-weight="800" font-size="14" fill="#3b2a1a">' + j[0] + '</text>' +
      '<rect x="' + (x - 13) + '" y="' + (y + 3) + '" width="4" height="38" rx="2" fill="#fff" opacity=".35"/>';
  }
  function roomK() {
    var p = 'rk-', pos = S.p.stove || [0, 0, 0, 0], fl = S.p.fridge || [0, 0, 0, 0];
    return '<svg class="scene enter" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid meet" aria-label="Küche">' +
      '<defs>' +
      '<linearGradient id="rk-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3e1d15"/><stop offset="1" stop-color="#7a3f2c"/></linearGradient>' +
      '<pattern id="rk-tile" width="60" height="30" patternUnits="userSpaceOnUse"><rect width="60" height="30" fill="#b9c9c2"/><rect x="1" y="1" width="58" height="13" rx="2" fill="#eef5f1"/><rect x="-29" y="16" width="58" height="13" rx="2" fill="#e3ede8"/><rect x="31" y="16" width="58" height="13" rx="2" fill="#e3ede8"/></pattern>' +
      '<pattern id="rk-floor" width="80" height="80" patternUnits="userSpaceOnUse"><rect width="80" height="80" fill="#d9d0bb"/><rect width="40" height="40" fill="#2a2a2e"/><rect x="40" y="40" width="40" height="40" fill="#2a2a2e"/></pattern>' +
      '<linearGradient id="rk-shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".65"/><stop offset="1" stop-color="#000" stop-opacity=".15"/></linearGradient>' +
      '<linearGradient id="rk-mint" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4a9a88"/><stop offset=".35" stop-color="#b5ecdd"/><stop offset="1" stop-color="#3f8a79"/></linearGradient>' +
      '<linearGradient id="rk-chrome" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a95a6"/><stop offset=".5" stop-color="#f4f7fb"/><stop offset="1" stop-color="#6b7587"/></linearGradient>' +
      '<linearGradient id="rk-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a5a32"/><stop offset="1" stop-color="#5c3519"/></linearGradient>' +
      '<linearGradient id="rk-cab" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#284f60"/><stop offset=".5" stop-color="#3f7a90"/><stop offset="1" stop-color="#22465a"/></linearGradient>' +
      '<linearGradient id="rk-stove" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3efe6"/><stop offset="1" stop-color="#b9b19f"/></linearGradient>' +
      '<radialGradient id="rk-knob" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#9aa3b0"/></radialGradient>' +
      '<radialGradient id="rk-fire" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffd27a" stop-opacity=".95"/><stop offset=".5" stop-color="#ff6a2a" stop-opacity=".6"/><stop offset="1" stop-color="#ff3a1a" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="rk-pot" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5a6270"/><stop offset=".4" stop-color="#d9e0ea"/><stop offset="1" stop-color="#3b4350"/></linearGradient>' +
      '<linearGradient id="rk-beyond" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fb4d9"/><stop offset="1" stop-color="#2b3240"/></linearGradient>' +
      '<radialGradient id="rk-cold" cx=".5" cy=".4" r=".7"><stop offset="0" stop-color="#f4fbff"/><stop offset="1" stop-color="#a9cde2"/></radialGradient>' +
      '<radialGradient id="rk-warm" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffcf7a" stop-opacity=".35"/><stop offset="1" stop-color="#ffcf7a" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="rk-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe3a1"/><stop offset=".5" stop-color="#c8891f"/><stop offset="1" stop-color="#6b3d08"/></linearGradient>' +
      vig(p) + filters(p) + '</defs>' +
      '<g class="hs bg" data-hs="wandK"><rect width="1200" height="560" fill="url(#rk-wall)"/>' +
      (function () { var s = ''; for (var x = 0; x < 1200; x += 48) s += '<rect x="' + x + '" width="20" height="560" fill="#ffd9a0" opacity=".05"/>'; return s; })() + '</g>' +
      '<rect x="262" y="286" width="576" height="166" fill="url(#rk-tile)"/><rect x="262" y="286" width="576" height="6" fill="#000" opacity=".25"/>' +
      '<rect y="560" width="1200" height="240" fill="url(#rk-floor)"/><rect y="560" width="1200" height="240" fill="url(#rk-shade)"/><rect y="552" width="1200" height="12" fill="#2a160c"/>' +
      // Lampe
      '<path d="M600 0v60" stroke="#222" stroke-width="3"/><path d="M566 84a34 26 0 0 1 68 0Z" fill="#c8323c" stroke="#5a1a22" stroke-width="2"/><ellipse cx="600" cy="84" rx="34" ry="6" fill="#fff2c8" class="flicker"/>' +
      '<ellipse cx="600" cy="330" rx="330" ry="260" fill="url(#rk-warm)" pointer-events="none"/>' +
      // Pfannenleiste
      '<g pointer-events="none"><path d="M560 150h220" stroke="url(#rk-chrome)" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M610 150v24M690 150v20M752 150v30" stroke="#6b7587" stroke-width="3"/>' +
      '<path d="M610 174v40" stroke="#222" stroke-width="7" stroke-linecap="round"/><circle cx="610" cy="244" r="32" fill="#2b2b2e" stroke="#111" stroke-width="3"/><circle cx="610" cy="244" r="22" fill="#3a3a40"/>' +
      '<path d="M690 170v34" stroke="#8a4a20" stroke-width="6" stroke-linecap="round"/><circle cx="690" cy="228" r="24" fill="url(#rk-gold)" stroke="#6b3d08" stroke-width="2"/>' +
      '<path d="M752 180v50" stroke="#c9d1dc" stroke-width="5" stroke-linecap="round"/><ellipse cx="752" cy="240" rx="13" ry="10" fill="#c9d1dc" stroke="#6b7587" stroke-width="2"/></g>' +
      // Wanduhr klein
      '<g pointer-events="none"><circle cx="890" cy="200" r="30" fill="#fbf3df" stroke="#c8323c" stroke-width="6"/><path d="M890 200v-18M890 200l12 6" stroke="#2b1806" stroke-width="3" stroke-linecap="round"/></g>' +
      // Gewürzregal
      hs('gewuerz', 'Gewürzregal',
        '<rect x="296" y="250" width="228" height="12" rx="3" fill="url(#rk-wood)" filter="url(#rk-sh)"/><rect x="296" y="320" width="228" height="12" rx="3" fill="url(#rk-wood)"/>' +
        '<path d="M310 262v14l14-14M510 262v14l-14-14M310 332v14l14-14M510 332v14l-14-14" stroke="#3a200d" stroke-width="4" fill="none"/>' +
        JARS.map(function (j, i) { return jar(330 + (i % 4) * 54, i < 4 ? 250 : 320, j); }).join('')) +
      // Kühlschrank
      hs('kuehl', 'Kühlschrank mit Buchstabenschloss',
        '<ellipse cx="155" cy="604" rx="110" ry="12" fill="#000" opacity=".4"/>' +
        '<g filter="url(#rk-sh)"><rect x="60" y="130" width="190" height="470" rx="30" fill="url(#rk-mint)" stroke="#1f4a40" stroke-width="3"/></g>' +
        '<g data-if="fridge"><rect x="72" y="142" width="166" height="446" rx="22" fill="url(#rk-cold)"/><path d="M84 270h142M84 370h142M84 470h142" stroke="#9fc4d8" stroke-width="5"/>' +
        '<rect x="96" y="320" width="16" height="46" rx="5" fill="#3ed37a" opacity=".85"/><rect x="118" y="330" width="16" height="36" rx="5" fill="#ffb52e" opacity=".85"/><circle cx="190" cy="350" r="16" fill="#ef4b4b"/><rect x="100" y="420" width="60" height="44" rx="6" fill="#fff4d6" stroke="#d9c79a" stroke-width="2"/><rect x="170" y="430" width="40" height="34" rx="4" fill="#9fd8ff" opacity=".7"/>' +
        '<rect x="100" y="222" width="80" height="44" rx="4" fill="#bfe9ff" opacity=".5" stroke="#fff" stroke-width="2"/>' +
        '<path d="M60 146 14 176v394l46 26Z" fill="url(#rk-mint)" stroke="#1f4a40" stroke-width="3"/></g>' +
        '<g data-if="!fridge"><path d="M64 262h182" stroke="#1f4a40" stroke-width="3"/><rect x="74" y="150" width="9" height="430" rx="4.5" fill="#fff" opacity=".35"/>' +
        '<rect x="216" y="170" width="12" height="70" rx="6" fill="url(#rk-chrome)" stroke="#3b4350" stroke-width="1.5"/><rect x="216" y="290" width="12" height="150" rx="6" fill="url(#rk-chrome)" stroke="#3b4350" stroke-width="1.5"/>' +
        '<rect x="120" y="296" width="84" height="34" rx="7" fill="#2b313b" stroke="#11151b" stroke-width="2"/>' +
        '<g class="fridge-letters">' + fl.map(function (v, i) { return '<rect x="' + (126 + i * 19) + '" y="302" width="16" height="22" rx="3" fill="#11151b"/><text x="' + (134 + i * 19) + '" y="319" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-weight="800" font-size="15" fill="#ffe3a1">' + LETTERS[v] + '</text>'; }).join('') + '</g>' +
        '<circle cx="100" cy="190" r="9" fill="#ef4b4b"/><rect x="120" y="180" width="16" height="16" rx="3" fill="#ffc43d" transform="rotate(12 128 188)"/>' +
        '<g transform="rotate(-6 170 200)"><rect x="150" y="176" width="44" height="54" fill="#fbf3df"/><path d="M156 190h30M156 198h24M156 206h28" stroke="#9a8a6a" stroke-width="2"/><circle cx="172" cy="176" r="5" fill="#3b8cff"/></g>' +
        '<text x="96" y="380" font-family="Fraunces, Georgia, serif" font-weight="800" font-size="22" fill="#c8323c" transform="rotate(-8 96 380)">Q</text><text x="120" y="400" font-family="Fraunces, Georgia, serif" font-weight="800" font-size="22" fill="#3b8cff">X</text>' +
        '<rect x="76" y="596" width="20" height="8" fill="#1f4a40"/><rect x="214" y="596" width="20" height="8" fill="#1f4a40"/></g>') +
      // Theke
      '<ellipse cx="560" cy="606" rx="300" ry="12" fill="#000" opacity=".4"/>' +
      '<rect x="262" y="456" width="258" height="146" fill="url(#rk-cab)"/><rect x="760" y="456" width="78" height="146" fill="url(#rk-cab)"/>' +
      '<rect x="274" y="470" width="114" height="120" rx="4" fill="none" stroke="#163646" stroke-width="3"/><rect x="396" y="470" width="114" height="120" rx="4" fill="none" stroke="#163646" stroke-width="3"/><rect x="770" y="470" width="58" height="120" rx="4" fill="none" stroke="#163646" stroke-width="3"/>' +
      '<rect x="374" y="510" width="6" height="30" rx="3" fill="url(#rk-gold)"/><rect x="404" y="510" width="6" height="30" rx="3" fill="url(#rk-gold)"/><rect x="778" y="510" width="6" height="30" rx="3" fill="url(#rk-gold)"/>' +
      '<rect x="254" y="440" width="592" height="18" rx="4" fill="#e8e1d1"/><rect x="254" y="440" width="592" height="3" fill="#fff" opacity=".7"/><rect x="254" y="456" width="592" height="4" fill="#000" opacity=".3"/>' +
      // Kräuter
      '<g pointer-events="none"><path d="M790 440h40l-5-28h-30Z" fill="#c4643a" stroke="#6e3016" stroke-width="2"/><g fill="#3fa65c" stroke="#174d28" stroke-width="1.5"><ellipse cx="800" cy="400" rx="9" ry="14" transform="rotate(-25 800 400)"/><ellipse cx="820" cy="398" rx="9" ry="14" transform="rotate(25 820 398)"/><ellipse cx="810" cy="388" rx="8" ry="13"/></g></g>' +
      // Kochbuch
      hs('buch', 'Kochbuch',
        '<path d="M296 446 304 400 370 408v38Z" fill="#8a2a2a"/><path d="M444 446l-8-46-66 8v38Z" fill="#7a2020"/>' +
        '<path d="M302 444 310 404l60 8v32Z" fill="#fbf3df"/><path d="M438 444l-8-40-60 8v32Z" fill="#f3e8cc"/>' +
        '<path d="M316 418l44 5M316 426l44 5M314 434l30 3M380 423l44-5M380 431l44-5" stroke="#9a8a6a" stroke-width="1.5"/>' +
        '<circle cx="400" cy="436" r="5" fill="none" stroke="#c8323c" stroke-width="2"/><circle cx="414" cy="434" r="5" fill="none" stroke="#c8323c" stroke-width="2"/>' +
        '<path d="M370 412v48" stroke="#c8323c" stroke-width="3"/>') +
      // Herd
      hs('herd', 'Herd mit Topf',
        '<rect x="520" y="456" width="240" height="146" fill="url(#rk-stove)" stroke="#8a8272" stroke-width="2"/><rect x="520" y="456" width="240" height="44" fill="#2b2b2e"/>' +
        [0, 1, 2, 3].map(function (i) { return '<g class="knob" data-k="' + i + '">' + knobSvg(pos[i], 556 + i * 56, 478, 13) + '</g>'; }).join('') +
        '<rect x="534" y="508" width="212" height="86" rx="8" fill="#e6dfcf" stroke="#8a8272" stroke-width="2"/><rect x="560" y="514" width="160" height="6" rx="3" fill="url(#rk-chrome)"/>' +
        '<rect x="560" y="528" width="160" height="54" rx="6" fill="#1a1410"/><rect x="560" y="528" width="160" height="54" rx="6" fill="#ff8a3a" opacity=".55" class="flicker" data-if="stove"/>' +
        '<path d="M566 534l40 0" stroke="#fff" stroke-width="3" opacity=".25" stroke-linecap="round"/>' +
        '<ellipse cx="600" cy="442" rx="46" ry="5" fill="#2b2b2e"/><ellipse cx="710" cy="442" rx="40" ry="5" fill="#2b2b2e"/>' +
        '<g data-if="stove"><ellipse cx="600" cy="436" rx="74" ry="24" fill="url(#rk-fire)" class="flicker"/></g>' +
        '<rect x="556" y="384" width="88" height="56" rx="6" fill="url(#rk-pot)" stroke="#2b313b" stroke-width="2"/><rect x="548" y="378" width="104" height="10" rx="5" fill="url(#rk-pot)" stroke="#2b313b" stroke-width="2"/>' +
        '<path d="M548 396h-12M652 396h12" stroke="#2b313b" stroke-width="6" stroke-linecap="round"/><rect x="566" y="390" width="6" height="42" rx="3" fill="#fff" opacity=".4"/>' +
        '<g data-if="iceInPot&!melted"><path d="M582 380l18-10 18 10-18 10Z" fill="#e9f8ff" stroke="#6fb6d9" stroke-width="2"/></g>' +
        '<g data-if="stove" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".5"><path class="bubble" d="M584 370c-8-12 8-18 0-30"/><path class="bubble d1" d="M604 368c-8-12 8-18 0-30"/><path class="bubble d2" d="M624 370c-8-12 8-18 0-30"/></g>' +
        '<path d="M690 440c-6-30 0-46 20-46s26 16 20 46Z" fill="#2f7d6b" stroke="#123a31" stroke-width="2"/><path d="M728 410l20-12" stroke="#2f7d6b" stroke-width="6" stroke-linecap="round"/><path d="M700 400a14 10 0 0 1 20 0" stroke="#123a31" stroke-width="4" fill="none"/>') +
      // Tür
      '<rect x="950" y="156" width="182" height="408" rx="4" fill="#2a160c"/>' +
      '<g data-if="doorK"><rect x="965" y="171" width="152" height="393" fill="url(#rk-beyond)"/><path d="M990 470h100M1000 500h80" stroke="#fff" stroke-width="3" opacity=".2"/></g>' +
      hs('tuerK', 'Tür mit großem Schlüsselloch',
        '<g data-if="!doorK"><rect x="965" y="171" width="152" height="393" fill="url(#rk-cab)"/>' +
        '<rect x="982" y="188" width="118" height="140" rx="4" fill="#0f1c26" stroke="#163646" stroke-width="4"/><path d="M1041 190v136M984 258h114" stroke="#284f60" stroke-width="5"/><path d="M992 200l30 0" stroke="#fff" stroke-width="3" opacity=".25"/>' +
        '<rect x="982" y="350" width="118" height="190" rx="4" fill="none" stroke="#163646" stroke-width="4"/>' +
        '<rect x="1080" y="350" width="26" height="60" rx="6" fill="url(#rk-gold)" stroke="#5a3408" stroke-width="2"/><circle cx="1093" cy="370" r="5" fill="#1a0e06"/><path d="M1093 372v18" stroke="#1a0e06" stroke-width="5" stroke-linecap="round"/></g>' +
        '<g data-if="doorK"><path d="M965 171 1004 186v364l-39 14Z" fill="#22465a" class="door-open"/></g>') +
      '<rect width="1200" height="800" fill="url(#rk-vig)" pointer-events="none"/>' +
      '</svg>';
  }
  function closeGewuerz() {
    var s = '<svg class="closeup" viewBox="0 0 600 300"><rect width="600" height="300" fill="#5a2e20"/>';
    JARS.forEach(function (j, i) {
      var x = 75 + (i % 4) * 150, b = i < 4 ? 130 : 270, y = b - 92;
      s += '<rect x="' + (x - 34) + '" y="' + (y + 30) + '" width="68" height="62" rx="10" fill="' + j[1] + '" opacity=".9"/><rect x="' + (x - 34) + '" y="' + y + '" width="68" height="92" rx="12" fill="#d9fff2" fill-opacity=".15" stroke="#e8fff8" stroke-opacity=".6" stroke-width="3"/>' +
        '<rect x="' + (x - 38) + '" y="' + (y - 16) + '" width="76" height="20" rx="6" fill="#7a5a3a"/>' +
        (j[2] ? '<circle cx="' + x + '" cy="' + (y - 6) + '" r="12" fill="#fff4d6" stroke="#6b3d08" stroke-width="2"/><text x="' + x + '" y="' + (y + 0) + '" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="900" font-size="15" fill="#3b2a1a">' + j[2] + '</text>' : '') +
        '<rect x="' + (x - 22) + '" y="' + (y + 36) + '" width="44" height="38" rx="5" fill="#fbf3df"/><text x="' + x + '" y="' + (y + 65) + '" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-weight="800" font-size="28" fill="#3b2a1a">' + j[0] + '</text>';
    });
    return s + '<rect y="130" width="600" height="14" fill="#8a5a32"/><rect y="270" width="600" height="14" fill="#8a5a32"/></svg>';
  }
  function closeRezept() {
    var s = '<svg class="closeup" viewBox="0 0 600 300"><rect width="600" height="300" rx="6" fill="#fbf3df"/><rect width="600" height="300" rx="6" fill="none" stroke="#c9a87a" stroke-width="6"/>' +
      '<text x="300" y="46" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-weight="800" font-size="26" fill="#3b2a1a">Eis schmelzen, Professor-Art</text>' +
      '<text x="300" y="76" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-size="17" fill="#6b5537">Herd nur so einschalten – sonst greift die Sicherung!</text>';
    STOVE_SOL.forEach(function (v, i) {
      var cx = 120 + i * 120, cy = 170, a = v * Math.PI / 3;
      s += '<circle cx="' + cx + '" cy="' + cy + '" r="38" fill="#fff" stroke="#3b2a1a" stroke-width="3"/>';
      for (var k = 0; k < 4; k++) { var b = k * Math.PI / 3; s += '<circle cx="' + (cx + 48 * Math.sin(b)).toFixed(1) + '" cy="' + (cy - 48 * Math.cos(b)).toFixed(1) + '" r="3" fill="#9a8a6a"/>'; }
      s += '<path d="M' + cx + ' ' + cy + 'L' + (cx + 32 * Math.sin(a)).toFixed(1) + ' ' + (cy - 32 * Math.cos(a)).toFixed(1) + '" stroke="#c8323c" stroke-width="6" stroke-linecap="round"/><circle cx="' + cx + '" cy="' + cy + '" r="5" fill="#3b2a1a"/>' +
        '<text x="' + cx + '" y="' + (cy + 80) + '" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-weight="800" font-size="22" fill="#3b2a1a">' + KNOB_LBL[v] + '</text>';
    });
    return s + '</svg>';
  }

  /* ---------- Raum: Werkstatt ---------- */
  var WIRES = [{ n: 'Rot', c: '#ef4b4b' }, { n: 'Gelb', c: '#ffc43d' }, { n: 'Grün', c: '#3ecf6e' }, { n: 'Blau', c: '#3b8cff' }];
  var SOCKETS = ['stern', 'kreis', 'dreieck', 'quadrat'];
  var WIRE_PLAN = [['Rot', 'dreieck'], ['Gelb', 'stern'], ['Grün', 'quadrat'], ['Blau', 'kreis']];
  var WIRE_SOL = [1, 3, 0, 2];
  var MIRRORS = [{ r: 1, c: 2 }, { r: 3, c: 2 }, { r: 3, c: 4 }, { r: 0, c: 1 }, { r: 2, c: 3 }];
  var MIRROR_START = [0, 0, 1, 1, 0];
  var LASER_MISSING = 2;
  function traceLaser(st, placed) {
    var r = 1, c = 0, dr = 0, dc = 1, pts = [[-0.6, 1]], g = 0;
    while (g++ < 40 && r >= 0 && r < 4 && c >= 0 && c < 5) {
      pts.push([c, r]);
      for (var i = 0; i < MIRRORS.length; i++) {
        if (MIRRORS[i].r === r && MIRRORS[i].c === c && (i !== LASER_MISSING || placed)) {
          var t = dr;
          if (st[i] === 0) { dr = -dc; dc = -t; } else { dr = dc; dc = t; }
        }
      }
      r += dr; c += dc;
    }
    pts.push([c - dc * 0.35, r - dr * 0.35]);
    return { pts: pts, hit: r === -1 && c === 4 };
  }
  function roomW() {
    var p = 'rw-';
    return '<svg class="scene enter" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid meet" aria-label="Werkstatt">' +
      '<defs>' +
      '<linearGradient id="rw-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#181d28"/><stop offset="1" stop-color="#2f394c"/></linearGradient>' +
      '<pattern id="rw-brick" width="80" height="40" patternUnits="userSpaceOnUse"><path d="M0 0h80M0 20h80M0 0v20M40 20v20" stroke="#10141c" stroke-width="3"/><path d="M2 2h36" stroke="#7f8fb0" stroke-opacity=".08" stroke-width="2"/></pattern>' +
      '<pattern id="rw-plate" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#2a2e36"/><path d="M6 8l8 4M26 28l8 4M26 8l-8 4M14 28l-8 4" stroke="#4b5260" stroke-width="3" stroke-linecap="round"/></pattern>' +
      '<linearGradient id="rw-shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".6"/><stop offset="1" stop-color="#000" stop-opacity=".1"/></linearGradient>' +
      '<linearGradient id="rw-steel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4b5566"/><stop offset=".5" stop-color="#97a2b4"/><stop offset="1" stop-color="#3b4350"/></linearGradient>' +
      '<linearGradient id="rw-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a5a32"/><stop offset="1" stop-color="#4a2a14"/></linearGradient>' +
      '<linearGradient id="rw-beyond" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd9a0"/><stop offset="1" stop-color="#7a4a26"/></linearGradient>' +
      '<radialGradient id="rw-tube" cx=".5" cy="0" r="1"><stop offset="0" stop-color="#e6f2ff" stop-opacity=".4"/><stop offset="1" stop-color="#e6f2ff" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="rw-red" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ff3a3a" stop-opacity=".55"/><stop offset="1" stop-color="#ff3a3a" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="rw-mirror" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#bfe0ff"/><stop offset="1" stop-color="#5a7aa0"/></radialGradient>' +
      '<pattern id="rw-haz" width="40" height="40" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="20" height="40" fill="#ffc43d"/><rect x="20" width="20" height="40" fill="#1a1d24"/></pattern>' +
      vig(p) + filters(p) + '</defs>' +
      '<g class="hs bg" data-hs="wandW"><rect width="1200" height="570" fill="url(#rw-wall)"/><rect width="1200" height="570" fill="url(#rw-brick)"/></g>' +
      '<rect y="570" width="1200" height="230" fill="url(#rw-plate)"/><rect y="570" width="1200" height="230" fill="url(#rw-shade)"/><rect y="562" width="1200" height="12" fill="#10141c"/>' +
      '<g pointer-events="none"><rect y="34" width="1200" height="12" fill="url(#rw-steel)"/><rect y="54" width="1200" height="8" fill="#5a2a0c"/></g>' +
      // Röhrenlampe
      '<g pointer-events="none"><path d="M520 46v30M680 46v30" stroke="#222" stroke-width="3"/><rect x="500" y="76" width="200" height="16" rx="8" fill="#3b4350"/><rect x="508" y="88" width="184" height="8" rx="4" fill="#5a6270"/>' +
      '<g data-if="power"><rect x="508" y="88" width="184" height="8" rx="4" fill="#f2fbff" class="flicker"/><path d="M508 96 330 570h540L692 96Z" fill="url(#rw-tube)"/></g></g>' +
      // Werkzeugwand
      '<g pointer-events="none" filter="url(#rw-sh)"><rect x="500" y="130" width="250" height="190" rx="6" fill="#7a5a3a"/></g>' +
      '<g pointer-events="none"><rect x="500" y="130" width="250" height="190" rx="6" fill="url(#rw-brick)" opacity=".15"/>' +
      (function () { var s = ''; for (var y = 146; y < 312; y += 20) for (var x = 516; x < 740; x += 20) s += '<circle cx="' + x + '" cy="' + y + '" r="2" fill="#3a2414"/>'; return s; })() +
      '<path d="M540 160v110" stroke="#9aa6bb" stroke-width="10" stroke-linecap="round"/><circle cx="540" cy="156" r="14" fill="none" stroke="#9aa6bb" stroke-width="8"/>' +
      '<path d="M600 160v90" stroke="#8a5a32" stroke-width="10" stroke-linecap="round"/><rect x="580" y="150" width="40" height="22" rx="4" fill="#5a6270"/>' +
      '<path d="M650 150l20 0 0 120-20 10Z" fill="#c9d1dc" stroke="#5a6270" stroke-width="2"/><rect x="646" y="146" width="28" height="30" rx="6" fill="#c8323c"/>' +
      '<path d="M710 230v60" stroke="#ffc43d" stroke-width="12" stroke-linecap="round"/><path d="M710 160v60" stroke="#c9d1dc" stroke-width="4"/></g>' +
      // Kabelplan
      hs('poster', 'Plakat: Kabelplan',
        '<g transform="rotate(-2 375 220)" filter="url(#rw-sh)"><rect x="290" y="110" width="170" height="220" fill="#fbf3df"/>' +
        '<text x="375" y="140" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-weight="800" font-size="18" fill="#3b2a1a">KABELPLAN</text>' +
        WIRE_PLAN.map(function (w, i) { var c = WIRES.filter(function (x) { return x.n === w[0]; })[0].c, y = 172 + i * 40; return '<path d="M306 ' + y + 'h56" stroke="' + c + '" stroke-width="8" stroke-linecap="round"/><path d="M372 ' + y + 'h20m-6-6 6 6-6 6" stroke="#3b2a1a" stroke-width="2.5" fill="none" stroke-linecap="round"/>' + sym(w[1], 424, y, 1.1, '#3b2a1a', 2.4); }).join('') +
        '<circle cx="300" cy="118" r="5" fill="#c8323c"/><circle cx="450" cy="118" r="5" fill="#c8323c"/></g>') +
      // Sicherungskasten
      hs('kasten', 'Sicherungskasten',
        '<g filter="url(#rw-sh)"><rect x="70" y="170" width="170" height="250" rx="8" fill="url(#rw-steel)" stroke="#1a1d24" stroke-width="3"/></g>' +
        '<rect x="84" y="184" width="142" height="222" rx="5" fill="none" stroke="#2b313b" stroke-width="2"/>' +
        '<path d="M155 196l22 38h-44Z" fill="#ffc43d" stroke="#1a1d24" stroke-width="2.5" stroke-linejoin="round"/><path d="M158 206l-8 14h8l-4 10" stroke="#1a1d24" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<g fill="#1a1d24">' + SOCKETS.map(function (s, i) { return '<circle cx="' + (102 + i * 36) + '" cy="380" r="10"/>'; }).join('') + '</g>' +
        SOCKETS.map(function (s, i) { return sym(s, 102 + i * 36, 352, 0.75, '#e8ecf2', 2.4); }).join('') +
        '<g data-if="!power" fill="none" stroke-width="7" stroke-linecap="round">' +
        WIRES.map(function (w, i) { return '<path d="M' + (98 + i * 38) + ' 420c' + (i % 2 ? 10 : -10) + ' 40 ' + (i % 2 ? -20 : 20) + ' 60 ' + (i % 2 ? 6 : -6) + ' 100" stroke="' + w.c + '"/>'; }).join('') + '</g>' +
        '<g data-if="!power"><circle cx="160" cy="430" r="40" fill="url(#rw-red)" class="glow-pulse"/></g>' +
        '<g data-if="power" fill="none" stroke-width="6" stroke-linecap="round">' + WIRE_SOL.map(function (v, i) { return '<path d="M' + (102 + i * 36) + ' 380v-22" stroke="' + WIRES[v].c + '"/>'; }).join('') + '</g>' +
        '<circle cx="222" cy="190" r="5" fill="#ff4d5e" data-if="!power"/><circle cx="222" cy="190" r="5" fill="#4dff9a" data-if="power"/>') +
      // Lasertisch
      hs('laser', 'Lasertisch mit Spiegeln',
        '<ellipse cx="600" cy="608" rx="230" ry="12" fill="#000" opacity=".45"/>' +
        '<path d="M410 446v156M790 446v156M430 446l-14 156M770 446l14 156" stroke="#2b313b" stroke-width="10" stroke-linecap="round"/>' +
        '<rect x="390" y="440" width="420" height="20" rx="4" fill="url(#rw-steel)" stroke="#1a1d24" stroke-width="2"/>' +
        '<path d="M392 440 430 396h340l38 44Z" fill="#1b2230" stroke="#6b7587" stroke-width="2"/>' +
        (function () { var s = '<g stroke="#38445c" stroke-width="1.5">'; for (var k = 1; k < 4; k++) { var y = 396 + k * 11; s += '<path d="M' + (430 - k * 9.5) + ' ' + y + 'H' + (770 + k * 9.5) + '"/>'; } for (var c = 1; c < 5; c++) { s += '<path d="M' + (430 + c * 68) + ' 396L' + (392 + c * 83.2) + ' 440"/>'; } return s + '</g>'; })() +
        MIRRORS.map(function (m, i) {
          var y = 401 + m.r * 11, x = 430 + m.c * 68 + 34 - (m.r + 0.5) * 9.5 + (m.r + 0.5) * 3.5;
          if (i === LASER_MISSING) return '<g data-if="!mirrorPlaced"><ellipse cx="' + x + '" cy="' + y + '" rx="9" ry="3.5" fill="none" stroke="#9aa6bb" stroke-width="2"/></g><g data-if="mirrorPlaced"><rect x="' + (x - 3) + '" y="' + (y - 18) + '" width="6" height="20" rx="2" fill="url(#rw-mirror)" stroke="#2b313b"/></g>';
          return '<rect x="' + (x - 3) + '" y="' + (y - 18) + '" width="6" height="20" rx="2" fill="url(#rw-mirror)" stroke="#2b313b"/>';
        }).join('') +
        '<rect x="362" y="398" width="46" height="30" rx="5" fill="#3b4350" stroke="#1a1d24" stroke-width="2"/><circle cx="408" cy="413" r="5" fill="#5a1a22"/><circle cx="408" cy="413" r="5" fill="#ff4d5e" data-if="power" filter="url(#rw-glow)"/>' +
        '<rect x="778" y="372" width="26" height="24" rx="4" fill="#3b4350" stroke="#1a1d24" stroke-width="2"/><circle cx="791" cy="384" r="5" fill="#2b313b"/><circle cx="791" cy="384" r="5" fill="#4dff9a" data-if="doorW" filter="url(#rw-glow)"/>' +
        '<g data-if="doorW"><path d="M408 413H563L555 434H690L700 401" stroke="#ff4d5e" stroke-width="3" fill="none" filter="url(#rw-glow)"/></g>') +
      // Spind
      hs('spind', 'Spind mit Elektroschloss',
        '<ellipse cx="900" cy="606" rx="70" ry="10" fill="#000" opacity=".45"/>' +
        '<g filter="url(#rw-sh)"><rect x="846" y="190" width="112" height="412" rx="6" fill="url(#rw-steel)" stroke="#1a1d24" stroke-width="3"/></g>' +
        '<g data-if="!power"><path d="M866 220h72M866 232h72M866 244h72M866 256h72" stroke="#2b313b" stroke-width="4" stroke-linecap="round"/><rect x="926" y="380" width="18" height="40" rx="4" fill="#2b313b"/><circle cx="935" cy="300" r="6" fill="#ff4d5e" class="glow-pulse"/></g>' +
        '<g data-if="power"><rect x="854" y="198" width="96" height="396" fill="#11151b"/><path d="M858 300h88" stroke="#3b4350" stroke-width="5"/>' +
        '<g data-if="!mirrorTaken"><path d="M902 380v26M886 410h32" stroke="#c8891f" stroke-width="5" stroke-linecap="round"/><circle cx="902" cy="360" r="22" fill="url(#rw-mirror)" stroke="#c8891f" stroke-width="5"/></g>' +
        '<path d="M846 194 806 214v376l40 16Z" fill="url(#rw-steel)" stroke="#1a1d24" stroke-width="3"/><circle cx="828" cy="300" r="4" fill="#4dff9a"/></g>') +
      // Tür
      '<rect x="984" y="150" width="190" height="420" rx="6" fill="#10141c"/>' +
      '<g data-if="doorW"><rect x="996" y="162" width="166" height="408" fill="url(#rw-beyond)"/><circle cx="1079" cy="280" r="40" fill="#fff4d6" opacity=".35"/></g>' +
      hs('tuerW', 'Panzertür mit Sensor',
        '<g data-if="!doorW"><rect x="996" y="162" width="166" height="408" fill="url(#rw-steel)"/><rect x="996" y="500" width="166" height="40" fill="url(#rw-haz)"/>' +
        '<circle cx="1079" cy="220" r="22" fill="#1a1d24" stroke="#9aa6bb" stroke-width="4"/><circle cx="1079" cy="220" r="8" fill="#ff4d5e" class="glow-pulse"/>' +
        '<path d="M1010 300h138M1010 420h138" stroke="#2b313b" stroke-width="4"/><g fill="#2b313b">' + [180, 260, 360, 470].map(function (y) { return '<circle cx="1008" cy="' + y + '" r="4"/><circle cx="1150" cy="' + y + '" r="4"/>'; }).join('') + '</g></g>' +
        '<g data-if="doorW"><path d="M996 162 1034 180v372l-38 18Z" fill="#4b5566" class="door-open"/></g>') +
      '<g data-if="!power" pointer-events="none"><rect width="1200" height="800" fill="#03050c" opacity=".55"/></g>' +
      '<rect width="1200" height="800" fill="url(#rw-vig)" pointer-events="none"/>' +
      '</svg>';
  }
  /* ---------- Raum: Uhrenkammer ---------- */
  var SLIDE_START = (function () {
    var pos = [0, 1, 2, 3, 4, 5, 6, 7, 8], r = rng(42), last = -1, e = 8;
    for (var k = 0; k < 60; k++) {
      var er = Math.floor(e / 3), ec = e % 3, opt = [];
      [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (d) { var nr = er + d[0], nc = ec + d[1]; if (nr >= 0 && nr < 3 && nc >= 0 && nc < 3 && nr * 3 + nc !== last) opt.push(nr * 3 + nc); });
      var n = opt[Math.floor(r() * opt.length)];
      pos[e] = pos[n]; pos[n] = 8; last = e; e = n;
    }
    return pos;
  })();
  function owlArt() {
    return '<rect width="300" height="300" fill="#24485a"/><circle cx="240" cy="56" r="30" fill="#fff4d6"/>' +
      '<g fill="#fff" opacity=".7"><circle cx="40" cy="40" r="2.5"/><circle cx="90" cy="24" r="2"/><circle cx="170" cy="40" r="2"/><circle cx="276" cy="130" r="2"/><circle cx="26" cy="150" r="2"/></g>' +
      '<path d="M0 252C60 238 120 242 300 228V300H0Z" fill="#5c3519"/><path d="M0 254C80 240 200 242 300 232" stroke="#3a200d" stroke-width="10" fill="none"/>' +
      '<g fill="#3fa65c"><ellipse cx="40" cy="236" rx="18" ry="8" transform="rotate(-20 40 236)"/><ellipse cx="268" cy="222" rx="18" ry="8" transform="rotate(20 268 222)"/></g>' +
      '<path d="M98 92 108 38 138 80ZM202 92 192 38 162 80Z" fill="#6b4423"/>' +
      '<ellipse cx="150" cy="160" rx="85" ry="95" fill="#8a5a32"/><ellipse cx="150" cy="194" rx="55" ry="58" fill="#e8c99a"/>' +
      '<path d="M120 172q6 6 12 0M140 192q6 6 12 0M160 172q6 6 12 0M130 216q6 6 12 0M155 216q6 6 12 0" stroke="#a0784a" stroke-width="3" fill="none"/>' +
      '<path d="M72 160c-10 40 8 80 28 90M228 160c10 40-8 80-28 90" stroke="#6b4423" stroke-width="16" fill="none" stroke-linecap="round"/>' +
      '<circle cx="115" cy="120" r="31" fill="#fff8e6"/><circle cx="185" cy="120" r="31" fill="#fff8e6"/><circle cx="115" cy="120" r="19" fill="#f0a030"/><circle cx="185" cy="120" r="19" fill="#f0a030"/>' +
      '<circle cx="115" cy="120" r="9" fill="#1a1208"/><circle cx="185" cy="120" r="9" fill="#1a1208"/><circle cx="110" cy="114" r="3.5" fill="#fff"/><circle cx="180" cy="114" r="3.5" fill="#fff"/>' +
      '<path d="M140 146h20l-10 20Z" fill="#f0a030"/><path d="M122 246l-8 14M132 248v14M168 248v14M178 246l8 14" stroke="#f0a030" stroke-width="5" stroke-linecap="round"/>';
  }
  function tileSvg(t, num) {
    return '<svg viewBox="' + (t % 3) * 100 + ' ' + Math.floor(t / 3) * 100 + ' 100 100" aria-hidden="true">' + owlArt() + (num ? '<text x="' + ((t % 3) * 100 + 88) + '" y="' + (Math.floor(t / 3) * 100 + 94) + '" text-anchor="end" font-family="Nunito, sans-serif" font-weight="900" font-size="14" fill="#fff" stroke="#000" stroke-width="3" paint-order="stroke">' + (t + 1) + '</text>' : '') + '</svg>';
  }
  function clockHands(h, m, cx, cy, R) {
    var hh = (h % 12 + m / 60) / 12 * Math.PI * 2, mm = m / 60 * Math.PI * 2;
    return '<path d="M' + cx + ' ' + cy + 'L' + (cx + R * 0.5 * Math.sin(hh)).toFixed(1) + ' ' + (cy - R * 0.5 * Math.cos(hh)).toFixed(1) + '" stroke="#1a120a" stroke-width="' + (R * 0.07).toFixed(1) + '" stroke-linecap="round"/>' +
      '<path d="M' + cx + ' ' + cy + 'L' + (cx + R * 0.78 * Math.sin(mm)).toFixed(1) + ' ' + (cy - R * 0.78 * Math.cos(mm)).toFixed(1) + '" stroke="#1a120a" stroke-width="' + (R * 0.04).toFixed(1) + '" stroke-linecap="round"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + (R * 0.07).toFixed(1) + '" fill="#b9761f" stroke="#5a3408" stroke-width="2"/>';
  }
  function clockFace(cx, cy, R, roman) {
    var s = '', RN = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
    for (var i = 0; i < 60; i++) { var a = i * Math.PI / 30, l = i % 5 ? R * 0.05 : R * 0.1; s += '<path d="M' + (cx + (R - 4) * Math.sin(a)).toFixed(1) + ' ' + (cy - (R - 4) * Math.cos(a)).toFixed(1) + 'L' + (cx + (R - 4 - l) * Math.sin(a)).toFixed(1) + ' ' + (cy - (R - 4 - l) * Math.cos(a)).toFixed(1) + '" stroke="#3b2a1a" stroke-width="' + (i % 5 ? 1.2 : 2.6) + '"/>'; }
    if (roman) for (var k = 0; k < 12; k++) { var b = k * Math.PI / 6; s += '<text x="' + (cx + R * 0.74 * Math.sin(b)).toFixed(1) + '" y="' + (cy - R * 0.74 * Math.cos(b) + R * 0.06).toFixed(1) + '" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-weight="800" font-size="' + (R * 0.15).toFixed(0) + '" fill="#3b2a1a">' + RN[k] + '</text>'; }
    return s;
  }
  function roomU() {
    var p = 'ru-', cl = S.p.clock || [11, 0], sl = S.p.slide || SLIDE_START;
    return '<svg class="scene enter" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid meet" aria-label="Uhrenkammer">' +
      '<defs>' +
      '<linearGradient id="ru-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#22130a"/><stop offset="1" stop-color="#4a2c17"/></linearGradient>' +
      '<pattern id="ru-board" width="70" height="560" patternUnits="userSpaceOnUse"><path d="M0 0v560" stroke="#1a0e06" stroke-width="3"/><path d="M3 0v560" stroke="#a06a3a" stroke-opacity=".15" stroke-width="2"/></pattern>' +
      '<linearGradient id="ru-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2e1b0e"/><stop offset="1" stop-color="#6a4325"/></linearGradient>' +
      '<linearGradient id="ru-brass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe9b0"/><stop offset=".45" stop-color="#d09a2e"/><stop offset="1" stop-color="#6b3d08"/></linearGradient>' +
      '<radialGradient id="ru-face" cx=".45" cy=".4" r=".7"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#e6d3a8"/></radialGradient>' +
      '<linearGradient id="ru-wood" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4a2a14"/><stop offset=".5" stop-color="#7a4a26"/><stop offset="1" stop-color="#3a200d"/></linearGradient>' +
      '<radialGradient id="ru-beyond" cx=".5" cy=".5" r=".6"><stop offset="0" stop-color="#5a3a8a"/><stop offset="1" stop-color="#0a0d24"/></radialGradient>' +
      '<radialGradient id="ru-warm" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffcf7a" stop-opacity=".3"/><stop offset="1" stop-color="#ffcf7a" stop-opacity="0"/></radialGradient>' +
      vig(p) + filters(p) + '</defs>' +
      '<g class="hs bg" data-hs="wandU"><rect width="1200" height="566" fill="url(#ru-wall)"/><rect width="1200" height="566" fill="url(#ru-board)"/></g>' +
      '<ellipse cx="600" cy="300" rx="520" ry="300" fill="url(#ru-warm)" pointer-events="none"/>' +
      '<rect y="566" width="1200" height="234" fill="url(#ru-floor)"/><g stroke="#1e1108" stroke-width="2" opacity=".55"><path d="M0 600h1200M0 646h1200M0 704h1200M0 770h1200"/></g><rect y="558" width="1200" height="12" fill="#1a0e06"/>' +
      // kleine Deko-Uhren
      '<g pointer-events="none">' + [[330, 90, 26], [640, 110, 34], [700, 420, 22], [1130, 110, 24], [300, 470, 20]].map(function (c, i) {
        return '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + (c[2] + 5) + '" fill="url(#ru-brass)"/><circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + c[2] + '" fill="url(#ru-face)"/>' + clockFace(c[0], c[1], c[2], false) + clockHands([10, 2, 7, 5, 12][i], [10, 40, 25, 55, 0][i], c[0], c[1], c[2]);
      }).join('') + '</g>' +
      // Zahnräder hinter der großen Uhr
      '<g pointer-events="none" opacity=".8"><g transform="translate(1080 520)"><g class="spin"><path d="' + gearD(0, 0, 70, 56, 16) + '" fill="#6b3d08"/></g></g><g transform="translate(740 160)"><g class="spin" style="animation-direction:reverse"><path d="' + gearD(0, 0, 54, 42, 12) + '" fill="#5a3408"/></g></g></g>' +
      // Kuckucksuhr
      hs('kuckuck', 'Kuckucksuhr',
        '<path d="M160 330v70M220 330v86" stroke="#c8891f" stroke-width="2" stroke-dasharray="3 3"/><ellipse cx="160" cy="414" rx="9" ry="18" fill="#5c3519"/><ellipse cx="220" cy="430" rx="9" ry="18" fill="#5c3519"/>' +
        '<g class="sway"><path d="M190 330v100" stroke="#c8891f" stroke-width="3"/><path d="M190 420c-14 10-14 30 0 40 14-10 14-30 0-40Z" fill="url(#ru-brass)" stroke="#6b3d08" stroke-width="2"/></g>' +
        '<g filter="url(#ru-sh)"><rect x="120" y="160" width="140" height="172" rx="6" fill="url(#ru-wood)" stroke="#24130a" stroke-width="3"/><path d="M96 172 190 100l94 72Z" fill="#3a200d" stroke="#24130a" stroke-width="3" stroke-linejoin="round"/></g>' +
        '<path d="M120 170 190 116l70 54" stroke="#7a4a26" stroke-width="6" fill="none"/><g fill="#3fa65c"><ellipse cx="140" cy="146" rx="12" ry="5" transform="rotate(-35 140 146)"/><ellipse cx="240" cy="146" rx="12" ry="5" transform="rotate(35 240 146)"/></g>' +
        '<g class="cuckoo-bird" style="opacity:0"><path d="M190 168h-34" stroke="#7a4a26" stroke-width="3"/><ellipse cx="168" cy="160" rx="14" ry="10" fill="#4a90e2"/><circle cx="160" cy="154" r="7" fill="#4a90e2"/><path d="M153 154l-8 2 8 2Z" fill="#ffc43d"/><circle cx="159" cy="152" r="1.6" fill="#000"/></g>' +
        '<rect x="176" y="150" width="28" height="30" rx="3" fill="#1a0e06"/><path d="M176 150h28v30h-28Z" fill="#7a4a26" stroke="#24130a" stroke-width="2" class="cuckoo-door"/>' +
        '<circle cx="190" cy="252" r="50" fill="url(#ru-brass)"/><circle cx="190" cy="252" r="44" fill="url(#ru-face)"/>' + clockFace(190, 252, 44, false) + clockHands(3, 45, 190, 252, 44) +
        '<g fill="#7a4a26"><circle cx="130" cy="320" r="5"/><circle cx="250" cy="320" r="5"/></g>') +
      // Mosaik / Schiebepuzzle
      hs('mosaik', 'Holzbild mit verschiebbaren Teilen',
        '<g filter="url(#ru-sh)"><rect x="358" y="128" width="224" height="224" rx="8" fill="url(#ru-brass)"/></g><rect x="368" y="138" width="204" height="204" fill="#1a0e06"/>' +
        '<g class="slide-mini">' + slideMini(sl) + '</g>' +
        '<g data-if="mosaic"><rect x="420" y="352" width="100" height="26" rx="3" fill="#1a0e06" stroke="url(#ru-brass)" stroke-width="3"/><rect x="416" y="372" width="108" height="16" rx="3" fill="url(#ru-wood)"/></g>') +
      // Werkbank
      '<g pointer-events="none"><ellipse cx="530" cy="606" rx="190" ry="10" fill="#000" opacity=".4"/><rect x="350" y="480" width="360" height="20" rx="4" fill="url(#ru-wood)"/><path d="M370 500v100M690 500v100" stroke="#3a200d" stroke-width="12"/>' +
      '<g transform="translate(420 468)"><path d="' + gearD(0, 0, 14, 10, 10) + '" fill="url(#ru-brass)"/></g><g transform="translate(452 472)"><path d="' + gearD(0, 0, 9, 6, 8) + '" fill="url(#ru-brass)"/></g>' +
      '<path d="M600 480v-60l40-30" stroke="#3b4350" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="650" cy="384" r="22" fill="#bfe9ff" fill-opacity=".5" stroke="#3b4350" stroke-width="5"/><ellipse cx="520" cy="474" rx="30" ry="6" fill="#c9d1dc"/></g>' +
      // Große Uhr
      '<circle cx="900" cy="330" r="172" fill="#0a0c1e"/>' +
      '<g data-if="doorU"><circle cx="900" cy="330" r="160" fill="url(#ru-beyond)"/>' + (function () { var r = rng(77), s = ''; for (var i = 0; i < 30; i++) { var a = r() * Math.PI * 2, d = r() * 140; s += '<circle cx="' + (900 + d * Math.cos(a)).toFixed(0) + '" cy="' + (330 + d * Math.sin(a)).toFixed(0) + '" r="' + (0.8 + r() * 1.6).toFixed(1) + '" fill="#fff"/>'; } return s; })() +
      '<path d="M840 470l20-40h80l20 40Z" fill="#3a200d"/><path d="M860 430l10-30h60l10 30" fill="#4a2c17"/></g>' +
      hs('uhrgross', 'Große Wanduhr',
        '<g data-if="!doorU"><circle cx="900" cy="330" r="168" fill="url(#ru-brass)" filter="url(#ru-sh)"/><circle cx="900" cy="330" r="150" fill="url(#ru-face)" stroke="#6b3d08" stroke-width="3"/>' + clockFace(900, 330, 146, true) +
        '<circle cx="900" cy="410" r="9" fill="#1a0e06" stroke="#6b3d08" stroke-width="3"/><circle cx="900" cy="410" r="3" fill="#6b3d08"/>' +
        '<g class="big-hands">' + clockHands(cl[0] + 1, cl[1] * 5, 900, 330, 146) + '</g></g>' +
        '<g data-if="doorU"><ellipse cx="736" cy="330" rx="30" ry="168" fill="url(#ru-brass)"/><ellipse cx="740" cy="330" rx="20" ry="150" fill="url(#ru-face)"/></g>') +
      '<rect width="1200" height="800" fill="url(#ru-vig)" pointer-events="none"/>' +
      '</svg>';
  }
  function slideMini(sl) {
    var s = '', solved = S && S.f && S.f.mosaic;
    for (var k = 0; k < 9; k++) {
      var t = solved ? k : sl[k], x = 370 + (k % 3) * 68, y = 140 + Math.floor(k / 3) * 68;
      if (t === 8 && !solved) continue;
      s += '<svg x="' + x + '" y="' + y + '" width="66" height="66" viewBox="' + (t % 3) * 100 + ' ' + Math.floor(t / 3) * 100 + ' 100 100">' + owlArt() + '</svg>';
    }
    return s;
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
  function closeBooks(tiny) {
    var r = rng(21), cols = ['#5b3a29', '#3f4a3a', '#6b5537', '#4a3a5c', '#7a5a3a', '#33414f', '#5e2f2f'];
    var out = '<svg class="closeup" viewBox="0 0 600 280"><defs><linearGradient id="cb-w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a0f08"/><stop offset="1" stop-color="#2e1a0c"/></linearGradient></defs><rect width="600" height="280" fill="url(#cb-w)"/>';
    var specials = { 3: ['#33b864', 9], 8: ['#e0433f', 7], 12: ['#3b78e7', 3] };
    var x = 20;
    for (var i = 0; i < 16; i++) {
      var sp = specials[i], w = sp ? 40 : 26 + Math.floor(r() * 10), h = sp ? 210 : 150 + Math.floor(r() * 50), c = sp ? sp[0] : cols[Math.floor(r() * cols.length)];
      var y = 250 - h;
      out += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="3" fill="' + c + '"/><rect x="' + (x + w * 0.72) + '" y="' + y + '" width="' + (w * 0.28) + '" height="' + h + '" fill="#000" opacity=".25"/><rect x="' + (x + 2) + '" y="' + y + '" width="3" height="' + h + '" fill="#fff" opacity=".15"/>' +
        '<path d="M' + x + ' ' + (y + 16) + 'h' + w + 'M' + x + ' ' + (y + 22) + 'h' + w + 'M' + x + ' ' + (230) + 'h' + w + '" stroke="#e9c46a" stroke-width="2" opacity="' + (sp ? 0.9 : 0.35) + '"/>';
      if (sp && tiny) out += '<circle cx="' + (x + w / 2) + '" cy="' + (y + h / 2) + '" r="5" fill="#fff4d6" stroke="#6b3d08" stroke-width="1"/><text x="' + (x + w / 2) + '" y="' + (y + h / 2 + 1.5) + '" text-anchor="middle" font-size="4" fill="#3b2a1a">' + sp[1] + '</text>';
      else if (sp) out += '<circle cx="' + (x + w / 2) + '" cy="' + (y + h / 2) + '" r="15" fill="#fff4d6" stroke="#6b3d08" stroke-width="2"/><text x="' + (x + w / 2) + '" y="' + (y + h / 2 + 8) + '" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-weight="800" font-size="22" fill="#3b2a1a">' + sp[1] + '</text>';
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
  /* ================= Nahansichten zum Anfassen (Perspektivwechsel) ================= */
  function vOpen(label, defs) {
    return '<svg class="scene view" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid meet" aria-label="' + label + '"><defs>' + (defs || '') + filters('v-') + vig('v-') +
      '<clipPath id="v-clip"><rect width="1200" height="800" rx="22"/></clipPath></defs><g clip-path="url(#v-clip)">';
  }
  function vClose() { return '<rect width="1200" height="800" fill="url(#v-vig)" pointer-events="none"/></g></svg>'; }
  function hsx(id, label, inner, cls, extra) {
    return '<g class="hs' + (cls ? ' ' + cls : '') + '" data-hs="' + id + '" tabindex="0" role="button" aria-label="' + label + '"' + (extra || '') + '>' + inner + '</g>';
  }
  function rotTo(node, deg) {
    if (!node) return;
    var cur = +(node.getAttribute('data-a') || 0), d = ((deg - cur) % 360 + 540) % 360 - 180, nv = cur + d;
    node.setAttribute('data-a', nv); node.style.transform = 'rotate(' + nv + 'deg)';
  }
  function rotAttr(deg) { return ' data-a="' + deg + '" style="transform:rotate(' + deg + 'deg)"'; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function woodGrain(seed, w, h, col) {
    var r = rng(seed), s = '<g stroke="' + col + '" fill="none" opacity=".35" pointer-events="none">';
    for (var i = 0; i < 26; i++) { var y = r() * h, a = 6 + r() * 14; s += '<path d="M0 ' + y.toFixed(0) + 'C' + (w * 0.3).toFixed(0) + ' ' + (y - a).toFixed(0) + ' ' + (w * 0.6).toFixed(0) + ' ' + (y + a).toFixed(0) + ' ' + w + ' ' + (y - a / 2).toFixed(0) + '" stroke-width="' + (1 + r() * 2.5).toFixed(1) + '"/>'; }
    return s + '</g>';
  }

  /* ---------- Raum 1: Schreibtisch von oben ---------- */
  var PAPERS = [
    { x: 500, y: 480, w: 250, h: 310, r: -7, aside: [-340, 150], label: 'Brief' },
    { x: 750, y: 490, w: 240, h: 300, r: 6, aside: [330, 140], label: 'Rechenblatt' },
    { x: 620, y: 310, w: 330, h: 210, r: -2, aside: [0, -200], label: 'Bauplan' }
  ];
  function paperOff(i) { var p = S.p.papers || (S.p.papers = [[0, 0], [0, 0], [0, 0]]); return p[i]; }
  function covered(i) { var o = paperOff(i); return Math.hypot(o[0], o[1]) < 150; }
  function paperArt(i) {
    var P = PAPERS[i], x = P.x - P.w / 2, y = P.y - P.h / 2, s = '';
    if (i === 2) {
      s += '<rect x="' + x + '" y="' + y + '" width="' + P.w + '" height="' + P.h + '" rx="3" fill="#1f4f8f"/><rect x="' + (x + 8) + '" y="' + (y + 8) + '" width="' + (P.w - 16) + '" height="' + (P.h - 16) + '" fill="none" stroke="#cfe4ff" stroke-width="2" opacity=".7"/>' +
        '<g stroke="#cfe4ff" fill="none" stroke-width="2.5" opacity=".85"><circle cx="' + (x + 100) + '" cy="' + (y + 110) + '" r="52"/><path d="' + gearD(x + 100, y + 110, 40, 32, 12) + '"/><rect x="' + (x + 170) + '" y="' + (y + 60) + '" width="120" height="90" rx="6"/><path d="M' + (x + 152) + ' ' + (y + 110) + 'h18M' + (x + 190) + ' ' + (y + 80) + 'h80M' + (x + 190) + ' ' + (y + 100) + 'h60M' + (x + 190) + ' ' + (y + 120) + 'h70"/></g>' +
        '<text x="' + (x + 24) + '" y="' + (y + 194) + '" font-family="Fraunces, Georgia, serif" font-weight="800" font-size="16" fill="#cfe4ff">Zeitmaschine, Entwurf 7</text>';
    } else if (i === 0) {
      s += '<rect x="' + x + '" y="' + y + '" width="' + P.w + '" height="' + P.h + '" rx="3" fill="#fbf3df"/>';
      for (var k = 0; k < 11; k++) s += '<path d="M' + (x + 24) + ' ' + (y + 50 + k * 22) + 'c40 -4 80 4 ' + (120 + (k * 37) % 70) + ' 0" stroke="#4a3a6a" stroke-width="2" fill="none" opacity=".75"/>';
      s += '<text x="' + (x + 24) + '" y="' + (y + 34) + '" font-family="Fraunces, Georgia, serif" font-style="italic" font-size="17" fill="#3b2a5a">Liebe Ida,</text>';
    } else {
      s += '<rect x="' + x + '" y="' + y + '" width="' + P.w + '" height="' + P.h + '" rx="3" fill="#f4f6ee"/>';
      for (var g = 12; g < P.w; g += 16) s += '<path d="M' + (x + g) + ' ' + y + 'v' + P.h + '" stroke="#9fc3c9" stroke-width="1" opacity=".6"/>';
      for (var h = 12; h < P.h; h += 16) s += '<path d="M' + x + ' ' + (y + h) + 'h' + P.w + '" stroke="#9fc3c9" stroke-width="1" opacity=".6"/>';
      s += '<g font-family="Fraunces, Georgia, serif" font-size="18" fill="#2a3a4a"><text x="' + (x + 22) + '" y="' + (y + 50) + '">E = m · c²  ?</text><text x="' + (x + 22) + '" y="' + (y + 90) + '">17 × 4 = 68</text><text x="' + (x + 22) + '" y="' + (y + 130) + '">√2 ≈ 1,414</text></g>' +
        '<path d="M' + (x + 30) + ' ' + (y + 240) + 'q40 -80 80 -20t80 -40" stroke="#c8323c" stroke-width="3" fill="none"/>';
    }
    return '<g transform="rotate(' + P.r + ' ' + P.x + ' ' + P.y + ')" filter="url(#v-sh)">' + s + '</g>';
  }
  function viewDesk() {
    var f = S.f;
    var defs = '<linearGradient id="vd-wood" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6e4122"/><stop offset=".5" stop-color="#5a3319"/><stop offset="1" stop-color="#3e220f"/></linearGradient>' +
      '<linearGradient id="vd-felt" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1f5a3e"/><stop offset="1" stop-color="#123826"/></linearGradient>' +
      '<radialGradient id="vd-light" cx=".2" cy=".22" r=".75"><stop offset="0" stop-color="#ffd98a" stop-opacity=".5"/><stop offset=".6" stop-color="#ffcf7a" stop-opacity=".1"/><stop offset="1" stop-color="#ffcf7a" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="vd-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe3a1"/><stop offset=".5" stop-color="#c8891f"/><stop offset="1" stop-color="#6b3d08"/></linearGradient>' +
      '<radialGradient id="vd-globe" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#9fd8ff"/><stop offset="1" stop-color="#1f5a8a"/></radialGradient>' +
      '<radialGradient id="vd-glass" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff" stop-opacity=".9"/><stop offset=".4" stop-color="#cdeeff" stop-opacity=".45"/><stop offset="1" stop-color="#5a9ac0" stop-opacity=".5"/></radialGradient>' +
      '<radialGradient id="vd-shade" cx=".45" cy=".4" r=".6"><stop offset="0" stop-color="#5fe09a"/><stop offset="1" stop-color="#145a36"/></radialGradient>';
    var s = vOpen('Schreibtisch von oben', defs) +
      hsx('deskTop', 'Schreibtischplatte', '<rect width="1200" height="800" fill="url(#vd-wood)"/>' + woodGrain(31, 1200, 800, '#2a160a'), 'bg') +
      '<rect x="290" y="200" width="620" height="510" rx="18" fill="url(#vd-felt)" stroke="#0c2418" stroke-width="4" pointer-events="none"/><rect x="304" y="214" width="592" height="482" rx="12" fill="none" stroke="#d9b45a" stroke-width="2" stroke-dasharray="2 8" opacity=".6" pointer-events="none"/>' +
      // Tischlampe (von oben: runder Schirm)
      hsx('tischlampe', 'Schreibtischlampe',
        '<circle cx="176" cy="186" r="96" fill="#000" opacity=".3" filter="url(#v-soft)"/><circle cx="170" cy="180" r="86" fill="url(#vd-shade)" stroke="#0f3a22" stroke-width="4"/>' +
        '<circle cx="170" cy="180" r="62" fill="none" stroke="#0f3a22" stroke-width="2" opacity=".5"/><circle cx="170" cy="180" r="20" fill="url(#vd-gold)" stroke="#6b3d08" stroke-width="3"/>' +
        '<g data-if="!deskOff"><circle cx="170" cy="180" r="12" fill="#fff6d6" class="flicker"/></g><path d="M118 132a70 70 0 0 1 60-28" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".35"/>' +
        '<path d="M250 230q40 40 20 90" stroke="#1a120a" stroke-width="5" fill="none"/><rect x="258" y="314" width="26" height="14" rx="4" fill="#c9a24a"/>') +
      // Tasse
      hsx('tasse', 'Teetasse',
        '<ellipse cx="160" cy="444" rx="74" ry="70" fill="#000" opacity=".28" filter="url(#v-soft)"/><circle cx="150" cy="434" r="66" fill="#efe9dd" stroke="#b9ad96" stroke-width="3"/><circle cx="150" cy="434" r="48" fill="#f7f2ea" stroke="#d8cfbf" stroke-width="2"/>' +
        '<circle cx="150" cy="434" r="40" fill="#7a3f1c"/><circle cx="150" cy="434" r="40" fill="url(#vd-glass)" opacity=".25"/><path d="M216 430h26a12 12 0 0 1 0 24h-26" fill="none" stroke="#efe9dd" stroke-width="10"/><path d="M128 418a22 22 0 0 1 16-8" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".5"/>') +
      // Globus (von oben)
      hsx('globus', 'Globus',
        '<circle cx="1036" cy="178" r="104" fill="#000" opacity=".3" filter="url(#v-soft)"/><circle cx="1030" cy="170" r="98" fill="none" stroke="url(#vd-gold)" stroke-width="10"/>' +
        '<g class="globe-spin" style="transform-origin:1030px 170px"><circle cx="1030" cy="170" r="84" fill="url(#vd-globe)"/>' +
        '<path d="M980 130c20 10 16 30 36 34s24 26 10 44M1040 100c-10 14 6 24 20 22s30 20 14 40M990 210c16-6 30 4 34 20" stroke="#3fa65c" stroke-width="16" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>' +
        '<circle cx="1030" cy="170" r="84" fill="none" stroke="#0c2a44" stroke-width="3"/><path d="M984 116a62 62 0 0 1 40-24" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".45"/><circle cx="1030" cy="74" r="7" fill="url(#vd-gold)"/>') +
      // Tintenfass mit Feder
      hsx('tinte', 'Tintenfass mit Feder',
        '<circle cx="1066" cy="438" r="56" fill="#000" opacity=".3" filter="url(#v-soft)"/><rect x="1010" y="378" width="108" height="108" rx="20" fill="#1d2430" stroke="#0b0e14" stroke-width="3"/><circle cx="1064" cy="432" r="26" fill="#0b0e24" stroke="url(#vd-gold)" stroke-width="6"/>' +
        '<path d="M1062 430 1150 300" stroke="#efe6d2" stroke-width="4" stroke-linecap="round"/><path d="M1150 300c10-30 30-50 46-52-6 24-24 44-46 52Z" fill="#f4efe6" stroke="#b9ad96" stroke-width="2"/><path d="M1024 392h70" stroke="#fff" stroke-width="4" opacity=".2"/>') +
      // Lupe und Skizze (unter den Papieren)
      '<g data-if="!lupe">' + hsx('lupe', 'Lupe',
        '<ellipse cx="506" cy="488" rx="78" ry="70" fill="#000" opacity=".3" filter="url(#v-soft)"/><path d="M540 520 610 600" stroke="#5a3319" stroke-width="22" stroke-linecap="round"/><path d="M540 520 610 600" stroke="#8a5a32" stroke-width="12" stroke-linecap="round"/>' +
        '<circle cx="500" cy="476" r="62" fill="url(#vd-glass)" stroke="url(#vd-gold)" stroke-width="12"/><path d="M466 448a40 40 0 0 1 28-16" stroke="#fff" stroke-width="7" stroke-linecap="round"/>') + '</g>' +
      hsx('skizze', 'Skizze mit Notiz',
        '<g transform="rotate(8 760 520)" filter="url(#v-sh)"><rect x="680" y="456" width="170" height="130" rx="3" fill="#f1e3c2"/>' +
        '<path d="M700 560h60l-30-60Z" fill="none" stroke="#3b2a1a" stroke-width="2.5"/><circle cx="790" cy="510" r="18" fill="none" stroke="#7a3fc0" stroke-width="3"/><path d="M790 492v-12M808 510h12M790 528v12M772 510h-12" stroke="#7a3fc0" stroke-width="3"/>' +
        '<text x="700" y="478" font-family="Fraunces, Georgia, serif" font-style="italic" font-weight="800" font-size="15" fill="#7a3fc0">Geheimtinte!</text></g>') +
      // Papiere
      '<g class="papers">' + [0, 1, 2].map(function (i) {
        var o = paperOff(i);
        return hsx('papier-' + i, PAPERS[i].label + ' – zur Seite schieben', paperArt(i), 'paper', ' data-drag="paper" style="transform:translate(' + o[0] + 'px,' + o[1] + 'px)"');
      }).join('') + '</g>' +
      '<rect width="1200" height="800" fill="url(#vd-light)" pointer-events="none" data-if="!deskOff"/>' +
      '<g data-if="deskOff" pointer-events="none"><rect width="1200" height="800" fill="#05040b" opacity=".45"/></g>' +
      '<g data-if="lightOff&deskOff" pointer-events="none"><rect width="1200" height="800" fill="#05040b" opacity=".4"/></g>';
    return s + vClose();
  }

  /* ---------- Raum 2: Spüle von oben ---------- */
  var sinkT = [0, 0];
  function sinkTick() {
    var f = S.f, on = f.waterK || f.waterW;
    clearTimeout(sinkT[0]); clearTimeout(sinkT[1]);
    if (on && f.kanneIn && !f.kanneFull) sinkT[0] = setTimeout(function () { f.kanneFull = true; save(); update(); sfx.ok(); say('Die Gießkanne ist randvoll! Tippe sie an, um sie zu nehmen.'); }, 1700);
    if (on && f.plug && !f.basinFull) sinkT[1] = setTimeout(function () { f.basinFull = true; save(); update(); say('Das Becken ist voll Wasser.' + (f.duckIn ? ' Die Ente schwimmt!' : '')); }, 2600);
  }
  function viewSink() {
    var defs = '<pattern id="vs-tile" width="80" height="80" patternUnits="userSpaceOnUse"><rect width="80" height="80" fill="#cfe0da"/><rect x="2" y="2" width="76" height="76" rx="4" fill="#e7f1ed"/><path d="M8 8h40" stroke="#fff" stroke-width="3" opacity=".7"/></pattern>' +
      '<linearGradient id="vs-steel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e6ebf2"/><stop offset=".5" stop-color="#a7b2c2"/><stop offset="1" stop-color="#6b7587"/></linearGradient>' +
      '<radialGradient id="vs-basin" cx=".5" cy=".45" r=".7"><stop offset="0" stop-color="#c3ccd8"/><stop offset=".8" stop-color="#7d8796"/><stop offset="1" stop-color="#4b5566"/></radialGradient>' +
      '<linearGradient id="vs-brass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe3a1"/><stop offset=".5" stop-color="#c8891f"/><stop offset="1" stop-color="#6b3d08"/></linearGradient>' +
      '<radialGradient id="vs-water" cx=".5" cy=".4" r=".7"><stop offset="0" stop-color="#bff0ff" stop-opacity=".75"/><stop offset="1" stop-color="#3aa0d8" stop-opacity=".55"/></radialGradient>' +
      '<linearGradient id="vs-tin" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6fd3b5"/><stop offset=".5" stop-color="#2e7d6b"/><stop offset="1" stop-color="#1f5a4c"/></linearGradient>' +
      '<clipPath id="vs-bclip"><rect x="332" y="262" width="536" height="346" rx="48"/></clipPath><clipPath id="vs-kclip"><circle cx="600" cy="372" r="72"/></clipPath>';
    var handle = function (id, label, x, col, flag) {
      return hsx(id, label,
        '<circle cx="' + (x + 4) + '" cy="178" r="56" fill="#000" opacity=".25" filter="url(#v-soft)"/><circle cx="' + x + '" cy="170" r="44" fill="url(#vs-brass)" stroke="#6b3d08" stroke-width="3"/>' +
        '<g transform="translate(' + x + ' 170)"><g class="tap-rot"' + rotAttr(S.f[flag] ? 90 : 0) + '><path d="M-50 0h100M0 -50v100" stroke="#6b3d08" stroke-width="20" stroke-linecap="round"/><path d="M-50 0h100M0 -50v100" stroke="url(#vs-brass)" stroke-width="13" stroke-linecap="round"/></g>' +
        '<circle r="18" fill="' + col + '" stroke="#fff" stroke-width="3"/></g>');
    };
    var s = vOpen('Spüle von oben', defs) +
      hsx('spuelTop', 'Arbeitsplatte', '<rect width="1200" height="800" fill="url(#vs-tile)"/><rect y="0" width="1200" height="110" fill="#0e2322" opacity=".3"/>', 'bg') +
      '<rect x="250" y="190" width="700" height="500" rx="70" fill="url(#vs-steel)" stroke="#4b5566" stroke-width="4" filter="url(#v-sh)" pointer-events="none"/>' +
      // Becken
      hsx('becken', 'Spülbecken',
        '<rect x="320" y="250" width="560" height="370" rx="56" fill="#4b5566"/><rect x="332" y="262" width="536" height="346" rx="48" fill="url(#vs-basin)"/>' +
        '<path d="M360 300c80-30 300-30 480 0" stroke="#fff" stroke-width="5" opacity=".35" fill="none"/>' +
        '<circle cx="600" cy="530" r="30" fill="#3b4350" stroke="#c9d1dc" stroke-width="5"/><path d="M584 530h32M600 514v32M589 519l22 22M611 519l-22 22" stroke="#1b2028" stroke-width="3"/>' +
        '<g data-if="basinFull" clip-path="url(#vs-bclip)"><rect x="332" y="262" width="536" height="346" fill="url(#vs-water)" class="water-in"/><path d="M360 330c60-14 120 14 180 0s120-14 180 0 100 14 140 0M360 420c60-14 120 14 180 0s120-14 180 0 100 14 140 0" stroke="#fff" stroke-width="3" fill="none" opacity=".45" class="sway"/></g>' +
        '<g data-if="!plug&!basinFull"><g data-if="waterK"><path class="swirl" d="M600 530m-22 0a22 22 0 1 1 44 0" stroke="#bff0ff" stroke-width="4" fill="none" opacity=".8"/></g><g data-if="waterW"><path class="swirl" d="M600 530m-22 0a22 22 0 1 1 44 0" stroke="#bff0ff" stroke-width="4" fill="none" opacity=".8"/></g></g>') +
      // Stöpsel
      hsx('stopfen', 'Stöpsel an der Kette',
        '<path d="M600 530C660 560 690 590 720 600" stroke="#c9d1dc" stroke-width="4" stroke-dasharray="5 4" fill="none" data-if="!plug"/>' +
        '<g data-if="!plug"><circle cx="724" cy="600" r="30" fill="#1d2430" stroke="#0b0e14" stroke-width="3"/><circle cx="724" cy="600" r="10" fill="#c9d1dc"/><path d="M712 588a16 16 0 0 1 12-6" stroke="#fff" stroke-width="3" opacity=".4"/></g>' +
        '<g data-if="plug"><circle cx="600" cy="530" r="36" fill="#1d2430" stroke="#0b0e14" stroke-width="3"/><circle cx="600" cy="530" r="10" fill="#c9d1dc"/><path d="M600 530C640 560 660 590 680 610" stroke="#c9d1dc" stroke-width="4" stroke-dasharray="5 4" fill="none"/></g>') +
      // Gießkanne im Becken
      '<g data-if="kanneIn">' + hsx('kanneB', 'Gießkanne im Becken',
        '<ellipse cx="606" cy="384" rx="92" ry="86" fill="#000" opacity=".3" filter="url(#v-soft)"/><path d="M660 330 790 250" stroke="#1f5a4c" stroke-width="26" stroke-linecap="round"/><path d="M660 330 790 250" stroke="url(#vs-tin)" stroke-width="18" stroke-linecap="round"/><circle cx="796" cy="246" r="20" fill="#4cae94" stroke="#123a31" stroke-width="3"/>' +
        '<circle cx="600" cy="372" r="86" fill="url(#vs-tin)" stroke="#123a31" stroke-width="4"/><circle cx="600" cy="372" r="72" fill="#0f2a24"/>' +
        '<g clip-path="url(#vs-kclip)"><g data-if="!kanneFull"><g data-if="waterK"><circle cx="600" cy="372" r="72" fill="#7fd6ff" class="fill-up"/></g><g data-if="!waterK"><g data-if="waterW"><circle cx="600" cy="372" r="72" fill="#7fd6ff" class="fill-up"/></g></g></g>' +
        '<g data-if="kanneFull"><circle cx="600" cy="372" r="72" fill="#7fd6ff"/><circle cx="600" cy="372" r="50" fill="none" stroke="#fff" stroke-width="3" opacity=".5"/></g></g>' +
        '<path d="M548 318a70 70 0 0 1 40-24" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".4"/>') + '</g>' +
      // Ente
      '<g data-if="!duckIn">' + hsx('ente', 'Quietscheente', duck(1030, 590)) + '</g>' +
      '<g data-if="duckIn&!basinFull">' + hsx('ente', 'Quietscheente im Becken', duck(450, 450)) + '</g>' +
      '<g data-if="duckIn&basinFull">' + hsx('ente', 'Schwimmende Quietscheente', '<g class="bob">' + duck(450, 420) + '</g>') + '</g>' +
      // Seife
      hsx('seife', 'Seife',
        '<ellipse cx="170" cy="600" rx="96" ry="58" fill="#000" opacity=".2" filter="url(#v-soft)"/><ellipse cx="166" cy="594" rx="90" ry="54" fill="#cfd6dd" stroke="#8a95a6" stroke-width="3"/>' +
        '<rect x="110" y="562" width="112" height="64" rx="30" fill="#f6c6e0" stroke="#c97aa5" stroke-width="3"/><path d="M130 578h50" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/>' +
        '<g fill="#fff" opacity=".7"><circle cx="236" cy="560" r="8"/><circle cx="250" cy="580" r="5"/><circle cx="96" cy="556" r="6"/></g>') +
      // Wasserhahn
      '<rect x="420" y="130" width="360" height="80" rx="40" fill="url(#vs-steel)" stroke="#4b5566" stroke-width="3" pointer-events="none"/>' +
      handle('hahnKalt', 'Kaltwasserhahn', 440, '#3b8cff', 'waterK') + handle('hahnWarm', 'Warmwasserhahn', 760, '#ef4b4b', 'waterW') +
      '<g pointer-events="none"><path d="M600 170v124" stroke="#6b3d08" stroke-width="44" stroke-linecap="round"/><path d="M600 170v124" stroke="url(#vs-brass)" stroke-width="34" stroke-linecap="round"/><circle cx="600" cy="170" r="30" fill="url(#vs-brass)" stroke="#6b3d08" stroke-width="3"/>' +
      '<circle cx="600" cy="298" r="14" fill="#3b2a1a"/><path d="M590 190v70" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".4"/></g>' +
      // Wasserstrahl
      '<g pointer-events="none"><g data-if="waterK">' + stream() + '</g><g data-if="!waterK"><g data-if="waterW">' + stream() + '</g></g></g>';
    return s + vClose();
  }
  function stream() {
    return '<circle cx="600" cy="300" r="13" fill="#d9f6ff"/><g class="ripple"><ellipse cx="600" cy="340" rx="30" ry="22" fill="none" stroke="#e6faff" stroke-width="4"/></g><g class="ripple d1"><ellipse cx="600" cy="340" rx="30" ry="22" fill="none" stroke="#e6faff" stroke-width="3"/></g>' +
      '<g fill="#e6faff"><circle cx="570" cy="326" r="4" class="bubble"/><circle cx="634" cy="332" r="3" class="bubble d1"/><circle cx="604" cy="360" r="3.5" class="bubble d2"/></g>';
  }
  function duck(x, y) {
    return '<ellipse cx="' + (x + 6) + '" cy="' + (y + 10) + '" rx="58" ry="44" fill="#000" opacity=".25" filter="url(#v-soft)"/><ellipse cx="' + x + '" cy="' + y + '" rx="56" ry="40" fill="#ffd23e" stroke="#c48a00" stroke-width="3"/>' +
      '<path d="M' + (x + 40) + ' ' + (y - 10) + 'q26 -4 22 16" fill="#ffd23e" stroke="#c48a00" stroke-width="3"/><circle cx="' + (x - 30) + '" cy="' + (y - 4) + '" r="28" fill="#ffdc5a" stroke="#c48a00" stroke-width="3"/>' +
      '<path d="M' + (x - 56) + ' ' + (y - 8) + 'l-22 6 22 8Z" fill="#ff8a2a" stroke="#b9561f" stroke-width="2"/><circle cx="' + (x - 34) + '" cy="' + (y - 16) + '" r="4.5" fill="#1a120a"/><circle cx="' + (x - 34) + '" cy="' + (y + 8) + '" r="4.5" fill="#1a120a"/>' +
      '<path d="M' + (x - 10) + ' ' + (y - 26) + 'a30 22 0 0 1 30 -6" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".5" fill="none"/>';
  }

  /* ---------- Küche: Herd von oben ---------- */
  var BURNERS = [[420, 220], [780, 220], [420, 450], [780, 450]];
  function flameRing(cx, cy, lvl, rr) {
    if (!lvl) return '';
    var s = '<circle cx="' + cx + '" cy="' + cy + '" r="' + (rr + 26) + '" fill="url(#vk-fire)" class="flicker"/>', n = 16, r0 = rr - 6;
    for (var i = 0; i < n; i++) {
      var a = i / n * Math.PI * 2, len = 10 + lvl * 9, x1 = cx + r0 * Math.cos(a), y1 = cy + r0 * Math.sin(a), x2 = cx + (r0 + len) * Math.cos(a), y2 = cy + (r0 + len) * Math.sin(a);
      s += '<path d="M' + x1.toFixed(1) + ' ' + y1.toFixed(1) + 'L' + x2.toFixed(1) + ' ' + y2.toFixed(1) + '" stroke="#6ab8ff" stroke-width="' + (7 + lvl) + '" stroke-linecap="round" class="flame f' + (i % 3) + '"/>';
    }
    return s;
  }
  function viewStove() {
    var pos = S.p.stove || (S.p.stove = [0, 0, 0, 0]);
    var defs = '<linearGradient id="vk-wood" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8a5a32"/><stop offset="1" stop-color="#4a2a14"/></linearGradient>' +
      '<linearGradient id="vk-enamel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbf7ee"/><stop offset="1" stop-color="#cfc6b2"/></linearGradient>' +
      '<radialGradient id="vk-grate" cx=".5" cy=".5" r=".5"><stop offset=".6" stop-color="#3b3b40"/><stop offset="1" stop-color="#1a1a1e"/></radialGradient>' +
      '<radialGradient id="vk-fire" cx=".5" cy=".5" r=".5"><stop offset=".55" stop-color="#ff8a3a" stop-opacity=".0"/><stop offset=".75" stop-color="#ff8a3a" stop-opacity=".45"/><stop offset="1" stop-color="#ff3a1a" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="vk-pot" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eef2f7"/><stop offset=".5" stop-color="#8f99a8"/><stop offset="1" stop-color="#3b4350"/></linearGradient>' +
      '<radialGradient id="vk-knob" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#9aa3b0"/></radialGradient>' +
      '<radialGradient id="vk-btn" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ff9a8a"/><stop offset="1" stop-color="#9b1c22"/></radialGradient>' +
      '<linearGradient id="vk-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe3a1"/><stop offset=".5" stop-color="#c8891f"/><stop offset="1" stop-color="#6b3d08"/></linearGradient>';
    var s = vOpen('Herd von oben', defs) +
      hsx('herdplatte', 'Herd', '<rect width="1200" height="800" fill="url(#vk-wood)"/>' + woodGrain(17, 1200, 800, '#2a160a') +
        '<rect x="240" y="70" width="720" height="700" rx="30" fill="url(#vk-enamel)" stroke="#8a8272" stroke-width="4" filter="url(#v-sh)"/><rect x="240" y="604" width="720" height="166" rx="0" fill="#2b2b2e"/><rect x="240" y="604" width="720" height="4" fill="#5a5a60"/>', 'bg') +
      BURNERS.map(function (b, i) {
        var lvl = STOVE_SOL[i];
        return '<g pointer-events="none"><circle cx="' + b[0] + '" cy="' + b[1] + '" r="100" fill="url(#vk-grate)"/><circle cx="' + b[0] + '" cy="' + b[1] + '" r="44" fill="#141416" stroke="#555" stroke-width="3"/>' +
          '<path d="M' + (b[0] - 100) + ' ' + b[1] + 'h200M' + b[0] + ' ' + (b[1] - 100) + 'v200" stroke="#0d0d10" stroke-width="10" stroke-linecap="round"/>' +
          '<g data-if="stove">' + flameRing(b[0], b[1], lvl, 44) + '</g></g>';
      }).join('') +
      // Topf auf Platte 1
      hsx('topf', 'Topf',
        '<circle cx="430" cy="232" r="128" fill="#000" opacity=".35" filter="url(#v-soft)"/><path d="M290 220h-40M550 220h40" stroke="#1d2430" stroke-width="22" stroke-linecap="round"/>' +
        '<circle cx="420" cy="220" r="126" fill="url(#vk-pot)" stroke="#2b313b" stroke-width="4"/><circle cx="420" cy="220" r="108" fill="#5a6270"/><circle cx="420" cy="220" r="108" fill="none" stroke="#1d2430" stroke-width="3"/>' +
        '<g data-if="iceInPot&!melted"><path d="M372 196 420 168 468 196 420 224Z" fill="#e9f8ff" stroke="#6fb6d9" stroke-width="3"/><path d="M372 196v40l48 28v-40ZM468 196v40l-48 28v-40Z" fill="#9fd8f5" stroke="#6fb6d9" stroke-width="3"/><g opacity=".7"><circle cx="408" cy="232" r="9" fill="none" stroke="#c8891f" stroke-width="4"/><path d="M417 232h30" stroke="#c8891f" stroke-width="4"/></g><g data-if="stove"><circle cx="420" cy="220" r="100" fill="#7fd6ff" opacity=".35" class="glow-pulse"/></g></g>' +
        '<g data-if="melted"><circle cx="420" cy="220" r="104" fill="#7fd6ff" opacity=".55"/><g data-if="stove" fill="#e6faff"><circle cx="380" cy="190" r="7" class="bubble"/><circle cx="452" cy="244" r="6" class="bubble d1"/><circle cx="430" cy="180" r="5" class="bubble d2"/><circle cx="396" cy="258" r="6" class="bubble d1"/></g>' +
        '<g data-if="!keyTaken" transform="rotate(-20 420 220)"><circle cx="384" cy="220" r="20" fill="none" stroke="#6b3d08" stroke-width="12"/><circle cx="384" cy="220" r="20" fill="none" stroke="url(#vk-gold)" stroke-width="8"/><rect x="402" y="214" width="76" height="12" rx="6" fill="url(#vk-gold)" stroke="#6b3d08" stroke-width="2"/><path d="M462 226v16h10v-16M446 226v12h10v-12" fill="url(#vk-gold)" stroke="#6b3d08" stroke-width="2"/></g></g>' +
        '<path d="M330 140a120 120 0 0 1 60-36" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".5"/>' +
        '<g data-if="stove&melted" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".35"><path class="steam" d="M380 150c-14-20 14-30 0-50"/><path class="steam d1" d="M430 140c-14-20 14-30 0-50"/><path class="steam d2" d="M470 160c-14-20 14-30 0-50"/></g>') +
      // Kessel auf Platte 4
      hsx('kessel', 'Wasserkessel',
        '<circle cx="788" cy="460" r="96" fill="#000" opacity=".3" filter="url(#v-soft)"/><circle cx="780" cy="450" r="92" fill="#c8323c" stroke="#5a1a22" stroke-width="4"/><circle cx="780" cy="450" r="60" fill="#e0484f"/><circle cx="780" cy="450" r="22" fill="#1d2430"/>' +
        '<path d="M700 450h-40" stroke="#5a1a22" stroke-width="20" stroke-linecap="round"/><path d="M780 360v180" stroke="#1d2430" stroke-width="14" stroke-linecap="round" opacity=".7"/><path d="M730 392a70 70 0 0 1 40-26" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".45"/>') +
      // Salzstreuer
      hsx('salz', 'Salzstreuer', '<circle cx="1084" cy="306" r="44" fill="#000" opacity=".25" filter="url(#v-soft)"/><circle cx="1080" cy="300" r="40" fill="#eef2f7" stroke="#8a95a6" stroke-width="3"/><circle cx="1080" cy="300" r="28" fill="url(#vk-pot)"/>' +
        '<g fill="#1d2430"><circle cx="1072" cy="292" r="3.5"/><circle cx="1088" cy="292" r="3.5"/><circle cx="1080" cy="306" r="3.5"/></g>') +
      // Knöpfe
      [0, 1, 2, 3].map(function (i) {
        var kx = 340 + i * 140, ky = 690, marks = '';
        for (var k = 0; k < 4; k++) {
          var a = k * Math.PI / 3, tx = kx + 62 * Math.sin(a), ty = ky - 62 * Math.cos(a);
          marks += '<text x="' + tx.toFixed(1) + '" y="' + (ty + 5).toFixed(1) + '" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="900" font-size="14" fill="#e8ecf2">' + KNOB_LBL[k] + '</text>';
        }
        return hsx('knopf-' + i, 'Herdknopf ' + (i + 1) + ', steht auf ' + KNOB_LBL[pos[i]],
          '<g pointer-events="none">' + marks + '<g fill="#e8ecf2" opacity=".85">' + [0, 1, 2, 3].map(function (j) { return '<rect x="' + (kx - 52 + (j % 2) * 14) + '" y="' + (ky - 80 + Math.floor(j / 2) * 14) + '" width="11" height="11" rx="3" fill="' + (j === i ? '#ffd23e' : '#5a5a60') + '"/>'; }).join('') + '</g></g>' +
          '<circle cx="' + kx + '" cy="' + (ky + 4) + '" r="44" fill="#000" opacity=".45"/>' +
          '<g transform="translate(' + kx + ' ' + ky + ')"><g class="knob-rot"' + rotAttr(pos[i] * 60) + '><circle r="40" fill="url(#vk-knob)" stroke="#1b2028" stroke-width="3"/><rect x="-9" y="-40" width="18" height="80" rx="9" fill="#d5dbe4" stroke="#8a95a6" stroke-width="2"/><path d="M0 -10V-34" stroke="#c8323c" stroke-width="6" stroke-linecap="round"/></g></g>');
      }).join('') +
      hsx('zuenden', 'Zündknopf',
        '<circle cx="886" cy="694" r="42" fill="#000" opacity=".45"/><circle cx="880" cy="690" r="40" fill="#1d2430" stroke="#0b0e14" stroke-width="3"/><circle cx="880" cy="690" r="28" fill="url(#vk-btn)" class="press"/>' +
        '<path d="M880 676l-8 14h8l-6 14" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<circle cx="940" cy="640" r="7" fill="#5a1a22"/><circle cx="940" cy="640" r="7" fill="#ff7a3a" data-if="stove" filter="url(#v-glow)"/>');
    return s + vClose();
  }

  /* ---------- Werkstatt: Sicherungskasten offen ---------- */
  var SOCK_X = [330, 510, 690, 870], SOCK_Y = 260, PLUG_REST = [720, 400, 880, 560];
  var pickedPlug = -1;
  function plugsArr() { return S.p.plugs || (S.p.plugs = [-1, -1, -1, -1]); }
  function plugPos(w) { var pl = plugsArr(), s = pl.indexOf(w); return s >= 0 ? [SOCK_X[s], SOCK_Y + 26] : [PLUG_REST[w], 560]; }
  function cableD(w, x, y) { var ax = PLUG_REST[w]; return 'M' + ax + ' 830C' + ax + ' 720 ' + x + ' ' + (y + 220) + ' ' + x + ' ' + (y + 66); }
  function viewFuse() {
    var pl = plugsArr();
    var defs = '<linearGradient id="vf-steel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5a6270"/><stop offset=".5" stop-color="#3b4350"/><stop offset="1" stop-color="#252b36"/></linearGradient>' +
      '<linearGradient id="vf-plate" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#97a2b4"/><stop offset="1" stop-color="#5a6270"/></linearGradient>' +
      '<pattern id="vf-haz" width="40" height="40" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="20" height="40" fill="#ffc43d"/><rect x="20" width="20" height="40" fill="#1a1d24"/></pattern>' +
      '<radialGradient id="vf-sock" cx=".5" cy=".4" r=".6"><stop offset="0" stop-color="#2b313b"/><stop offset="1" stop-color="#0b0e14"/></radialGradient>';
    var s = vOpen('Sicherungskasten, geöffnet', defs) +
      hsx('sicherung', 'Innenseite des Sicherungskastens', '<rect width="1200" height="800" fill="#10141c"/><rect x="150" y="50" width="900" height="760" rx="24" fill="url(#vf-steel)" stroke="#0b0e14" stroke-width="5"/><rect x="150" y="50" width="900" height="34" rx="12" fill="url(#vf-haz)" opacity=".85"/>' +
        '<g fill="#1a1d24">' + [[180, 110], [1020, 110], [180, 760], [1020, 760]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="9"/>'; }).join('') + '</g>', 'bg') +
      '<text x="600" y="128" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-weight="800" font-size="26" fill="#e8ecf2" letter-spacing="6" pointer-events="none">HAUPTSTROM</text>' +
      '<g pointer-events="none"><circle cx="980" cy="120" r="16" fill="#5a1a22" stroke="#0b0e14" stroke-width="3"/><circle cx="980" cy="120" r="12" fill="#ff4d5e" class="glow-pulse" data-if="!power"/><circle cx="980" cy="120" r="12" fill="#4dff9a" filter="url(#v-glow)" data-if="power"/></g>' +
      SOCK_X.map(function (x, i) {
        return hsx('buchse-' + i, 'Buchse ' + SYM_NAME[SOCKETS[i]] + (pl[i] >= 0 ? ', belegt mit ' + WIRES[pl[i]].n : ', leer'),
          '<rect x="' + (x - 62) + '" y="160" width="124" height="170" rx="14" fill="url(#vf-plate)" stroke="#1a1d24" stroke-width="3"/>' +
          '<rect x="' + (x - 34) + '" y="170" width="68" height="40" rx="8" fill="#fbf3df" stroke="#1a1d24" stroke-width="2"/>' + sym(SOCKETS[i], x, 190, 1.3, '#2b1806', 2.6) +
          '<circle cx="' + x + '" cy="' + SOCK_Y + '" r="40" fill="url(#vf-sock)" stroke="#c9d1dc" stroke-width="4"/><rect x="' + (x - 16) + '" y="' + (SOCK_Y - 10) + '" width="8" height="20" rx="3" fill="#000"/><rect x="' + (x + 8) + '" y="' + (SOCK_Y - 10) + '" width="8" height="20" rx="3" fill="#000"/>' +
          (pickedPlug >= 0 && pl[i] < 0 ? '<circle cx="' + x + '" cy="' + SOCK_Y + '" r="50" fill="none" stroke="#ffe3a1" stroke-width="3" stroke-dasharray="6 6" class="glow-pulse"/>' : ''));
      }).join('') +
      '<g pointer-events="none">' + [0, 1, 2, 3].map(function (w) { var p = plugPos(w); return '<path class="cable" id="cable-' + w + '" d="' + cableD(w, p[0], p[1]) + '" stroke="' + WIRES[w].c + '" stroke-width="16" fill="none" stroke-linecap="round"/><path id="cableHi-' + w + '" d="' + cableD(w, p[0], p[1]) + '" stroke="#fff" stroke-width="3" fill="none" opacity=".3" transform="translate(-4 0)"/>'; }).join('') + '</g>' +
      [0, 1, 2, 3].map(function (w) {
        var p = plugPos(w), inS = pl.indexOf(w) >= 0;
        return hsx('stecker-' + w, 'Stecker ' + WIRES[w].n + (inS ? ', eingesteckt' : ''),
          '<path d="M-14 -40v18M14 -40v18" stroke="#c9d1dc" stroke-width="8" stroke-linecap="round"/><rect x="-30" y="-24" width="60" height="76" rx="12" fill="' + WIRES[w].c + '" stroke="#11151b" stroke-width="3"/>' +
          '<rect x="-22" y="-16" width="8" height="58" rx="4" fill="#fff" opacity=".3"/><path d="M-30 30h60M-30 40h60" stroke="#11151b" stroke-width="2" opacity=".35"/>' +
          '<text y="18" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="900" font-size="14" fill="#11151b">' + WIRES[w].n + '</text>',
          'plug' + (pickedPlug === w ? ' picked' : ''), ' data-drag="plug" data-x="' + p[0] + '" data-y="' + p[1] + '" style="transform:translate(' + p[0] + 'px,' + p[1] + 'px)"');
      }).join('') +
      '<g data-if="power" pointer-events="none"><rect x="150" y="50" width="900" height="760" rx="24" fill="#9fffd0" opacity=".06"/></g>';
    return s + vClose();
  }
  function plugInto(w, sIdx) {
    var pl = plugsArr();
    var cur = pl.indexOf(w); if (cur >= 0) pl[cur] = -1;
    pl[sIdx] = w; pickedPlug = -1; save();
    tone(160, 0.08, 'square', 0.06); tone(900, 0.04, 'square', 0.04, 0.05);
    renderRoom(null);
    if (pl.every(function (v) { return v >= 0; })) {
      if (pl.every(function (v, k) { return v === WIRE_SOL[k]; })) {
        S.f.power = true; save(); update(); sfx.open();
        say('Bzzzt – Strom ist da! Die Lampen flackern auf, und irgendwo klackt es: Der Spind ist aufgesprungen.');
      } else {
        sfx.err(); var sc = $('.scene', el.stage); if (sc) { sc.classList.remove('shake'); void sc.getBBox; sc.classList.add('shake'); }
        say('Funken sprühen – die Sicherung springt raus! Mindestens ein Kabel steckt in der falschen Buchse.');
      }
    } else say(WIRES[w].n + ' steckt in der Buchse „' + SYM_NAME[SOCKETS[sIdx]] + '“.');
  }
  function unplug(w) { var pl = plugsArr(), cur = pl.indexOf(w); if (cur >= 0) pl[cur] = -1; save(); tone(520, 0.05, 'triangle', 0.06); }

  /* ---------- Werkstatt: Lasertisch von oben ---------- */
  var LZ = { x: 225, y: 130, c: 150 };
  function lzPt(q) { return (LZ.x + q[0] * LZ.c + LZ.c / 2).toFixed(0) + ',' + (LZ.y + q[1] * LZ.c + LZ.c / 2).toFixed(0); }
  function viewLaser() {
    var st = S.p.mirrors || (S.p.mirrors = MIRROR_START.slice()), f = S.f, tr = traceLaser(st, f.mirrorPlaced);
    var defs = '<radialGradient id="vl-m" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#bfe0ff"/><stop offset="1" stop-color="#5a7aa0"/></radialGradient>' +
      '<linearGradient id="vl-steel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#97a2b4"/><stop offset="1" stop-color="#3b4350"/></linearGradient>';
    var s = vOpen('Lasertisch von oben', defs) +
      hsx('lasertisch', 'Lasertisch', '<rect width="1200" height="800" fill="#0d111a"/><rect x="190" y="95" width="820" height="670" rx="26" fill="url(#vl-steel)" stroke="#0b0e14" stroke-width="4" filter="url(#v-sh)"/><rect x="' + LZ.x + '" y="' + LZ.y + '" width="750" height="600" rx="10" fill="#1b2230" stroke="#6b7587" stroke-width="3"/>' +
        (function () { var g = ''; for (var c = 1; c < 5; c++) g += '<path d="M' + (LZ.x + c * 150) + ' ' + LZ.y + 'v600" stroke="#2b3548" stroke-width="3"/>'; for (var r = 1; r < 4; r++) g += '<path d="M' + LZ.x + ' ' + (LZ.y + r * 150) + 'h750" stroke="#2b3548" stroke-width="3"/>'; return g; })(), 'bg') +
      hsx('laserquelle', 'Laser', '<rect x="60" y="310" width="150" height="90" rx="14" fill="#3b4350" stroke="#9aa6bb" stroke-width="3"/><rect x="74" y="324" width="50" height="62" rx="6" fill="#1d2430"/><circle cx="210" cy="355" r="12" fill="#5a1a22"/><circle cx="210" cy="355" r="12" fill="#ff4d5e" filter="url(#v-glow)" data-if="power"/>' +
        '<text x="99" y="362" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="900" font-size="14" fill="#c9d1dc">LASER</text>') +
      hsx('sensor', 'Lichtsensor', '<rect x="860" y="14" width="80" height="80" rx="14" fill="#3b4350" stroke="#9aa6bb" stroke-width="3"/><circle cx="900" cy="64" r="20" fill="#2b313b" stroke="#9aa6bb" stroke-width="3"/><circle class="sensor-on" cx="900" cy="64" r="16" fill="#4dff9a" filter="url(#v-glow)" style="opacity:' + (tr.hit && f.power && f.mirrorPlaced ? 1 : 0) + '"/>' +
        '<text x="846" y="44" text-anchor="end" font-family="Nunito, sans-serif" font-weight="900" font-size="18" fill="#c9d1dc">Sensor</text>') +
      '<polyline class="beam" points="' + tr.pts.map(lzPt).join(' ') + '" fill="none" stroke="#ff4d5e" stroke-width="9" stroke-linejoin="round" stroke-linecap="round" filter="url(#v-glow)" pointer-events="none" style="opacity:' + (f.power ? 1 : 0) + '"/>' +
      MIRRORS.map(function (m, i) {
        var cx = LZ.x + m.c * LZ.c + LZ.c / 2, cy = LZ.y + m.r * LZ.c + LZ.c / 2;
        var mirror = '<circle cx="' + cx + '" cy="' + cy + '" r="64" fill="#fff" fill-opacity=".04"/><circle cx="' + cx + '" cy="' + cy + '" r="26" fill="#3b4350" stroke="#9aa6bb" stroke-width="3"/>' +
          '<g transform="translate(' + cx + ' ' + cy + ')"><g class="mrot"' + rotAttr(st[i] === 0 ? -45 : 45) + '><rect x="-62" y="-11" width="124" height="22" rx="8" fill="#2b313b"/><rect x="-58" y="-7" width="116" height="10" rx="4" fill="url(#vl-m)"/><rect x="-58" y="3" width="116" height="4" rx="2" fill="#11151b"/></g></g>';
        if (i === LASER_MISSING) {
          return '<g data-if="!mirrorPlaced">' + hsx('halter', 'Leere Spiegelhalterung', '<circle cx="' + cx + '" cy="' + cy + '" r="40" fill="none" stroke="#9aa6bb" stroke-width="4" stroke-dasharray="10 8"/><circle cx="' + cx + '" cy="' + cy + '" r="8" fill="#9aa6bb"/>') + '</g>' +
            '<g data-if="mirrorPlaced">' + hsx('spiegel-' + i, 'Spiegel ' + (i + 1) + ' drehen', mirror) + '</g>';
        }
        return hsx('spiegel-' + i, 'Spiegel ' + (i + 1) + ' drehen', mirror);
      }).join('');
    return s + vClose();
  }
  function paintLaser() {
    var st = S.p.mirrors, f = S.f, tr = traceLaser(st, f.mirrorPlaced);
    $$('#stage .mrot').forEach(function (g) { var i = +g.closest('[data-hs]').getAttribute('data-hs').split('-')[1]; rotTo(g, st[i] === 0 ? -45 : 45); });
    var b = $('#stage .beam'); if (b) { b.setAttribute('points', tr.pts.map(lzPt).join(' ')); b.style.opacity = f.power ? 1 : 0; }
    var hit = tr.hit && f.power && f.mirrorPlaced;
    var sn = $('#stage .sensor-on'); if (sn) sn.style.opacity = hit ? 1 : 0;
    return hit;
  }

  /* ---------- Uhrenkammer: Zifferblatt ---------- */
  var activeHand = 1;
  function handAngle(h) { var c = S.p.clock || (S.p.clock = [11, 0]); return h === 0 ? ((c[0] + 1) % 12) * 30 : c[1] * 30; }
  function viewDial() {
    var defs = '<radialGradient id="vu-face" cx=".45" cy=".4" r=".7"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#e6d3a8"/></radialGradient>' +
      '<linearGradient id="vu-brass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe9b0"/><stop offset=".45" stop-color="#d09a2e"/><stop offset="1" stop-color="#6b3d08"/></linearGradient>' +
      '<linearGradient id="vu-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#22130a"/><stop offset="1" stop-color="#4a2c17"/></linearGradient>';
    var hand = function (h) {
      var len = h === 0 ? 180 : 280, w = h === 0 ? 26 : 16;
      return hsx('zeiger-' + h, (h === 0 ? 'Kleiner Zeiger (Stunden)' : 'Großer Zeiger (Minuten)') + ' – ziehen oder Pfeiltasten', '<g transform="translate(600 400)"><g class="hand-rot"' + rotAttr(handAngle(h)) + '>' +
        '<path d="M0 -40V' + (-len) + '" stroke="transparent" stroke-width="54" stroke-linecap="round"/>' +
        '<path d="M0 40V' + (-len + 30) + '" stroke="#1a120a" stroke-width="' + w + '" stroke-linecap="round"/><path d="M0 ' + (-len + 60) + 'L' + (-w * 0.9) + ' ' + (-len + 30) + 'L0 ' + (-len) + 'L' + (w * 0.9) + ' ' + (-len + 30) + 'Z" fill="#1a120a"/>' +
        '<path d="M-3 20V' + (-len + 40) + '" stroke="#5a4030" stroke-width="3" opacity=".6"/></g></g>', 'hand' + (activeHand === h ? ' active' : ''), ' data-drag="hand"');
    };
    var s = vOpen('Zifferblatt der großen Uhr', defs) +
      '<rect width="1200" height="800" fill="url(#vu-wall)"/>' +
      '<circle cx="606" cy="412" r="360" fill="#000" opacity=".5" filter="url(#v-soft)"/>' +
      '<g pointer-events="none"><circle cx="600" cy="400" r="362" fill="url(#vu-brass)"/><circle cx="600" cy="400" r="338" fill="none" stroke="#6b3d08" stroke-width="4"/></g>' +
      hsx('zifferblatt', 'Zifferblatt – tippe auf eine Zahl, um den gewählten Zeiger dorthin zu stellen', '<circle cx="600" cy="400" r="330" fill="url(#vu-face)" stroke="#6b3d08" stroke-width="3"/>' + clockFace(600, 400, 326, true) +
        '<circle cx="600" cy="560" r="18" fill="#1a0e06" stroke="#6b3d08" stroke-width="5"/><circle cx="600" cy="560" r="6" fill="#6b3d08"/>' +
        '<text x="600" y="290" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-style="italic" font-size="22" fill="#8a6a4a">Q. Klee · Uhrmacher</text>', 'bg') +
      hand(0) + hand(1) +
      '<circle cx="600" cy="400" r="26" fill="url(#vu-brass)" stroke="#5a3408" stroke-width="3" pointer-events="none"/><circle cx="600" cy="400" r="8" fill="#5a3408" pointer-events="none"/>' +
      '<path d="M370 170a330 330 0 0 1 150-90" stroke="#fff" stroke-width="14" stroke-linecap="round" opacity=".25" pointer-events="none"/>';
    return s + vClose();
  }
  function setHand(h, k) {
    var c = S.p.clock || (S.p.clock = [11, 0]);
    if (h === 0) c[0] = (k + 11) % 12; else c[1] = k % 12;
    save();
    rotTo($('#stage [data-hs="zeiger-' + h + '"] .hand-rot'), handAngle(h));
    tone(1400, 0.03, 'square', 0.05); tone(900, 0.03, 'square', 0.04, 0.04);
    checkClock();
  }
  function checkClock() {
    var c = S.p.clock;
    if (S.f.doorU || c[0] !== 2 || c[1] !== 9) return;
    playing = false; say('Die Zeiger rasten ein: 3:45 …');
    [0, 1, 2].forEach(function (i) { setTimeout(function () { sfx.bell(196); }, 300 + i * 650); });
    setTimeout(function () { playing = true; openDoor('doorU'); }, 2300);
  }

  /* ---------- Sternwarte: Blick durchs Fernrohr ---------- */
  var SKY_GOAL = [1900, 350];
  function panArr() { return S.p.pan || (S.p.pan = [100, -800]); }
  function panClamp(p) { return [clamp(p[0], -1470, 270), clamp(p[1], -870, 70)]; }
  function viewScope() {
    var p = panArr(), r = rng(1234), stars = '';
    for (var i = 0; i < 380; i++) stars += '<circle cx="' + (r() * 2400).toFixed(0) + '" cy="' + (r() * 1600).toFixed(0) + '" r="' + (0.8 + r() * 2.4).toFixed(1) + '" fill="#fff" opacity="' + (0.35 + r() * 0.65).toFixed(2) + '"' + (i % 9 === 0 ? ' class="twinkle d' + (i % 3) + '"' : '') + '/>';
    var pts = [[-140, -80, 'komet'], [40, -130, 'planet'], [150, 30, 'mond'], [-40, 120, 'stern']].map(function (q) { return [SKY_GOAL[0] + q[0], SKY_GOAL[1] + q[1], q[2]]; });
    var con = '<path d="M' + pts.map(function (q) { return q[0] + ' ' + q[1]; }).join('L') + '" fill="none" stroke="#ffe3a1" stroke-width="3" stroke-dasharray="8 10" opacity=".75"/>' +
      pts.map(function (q, i) { return '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="40" fill="#ffe3a1" opacity=".12"/>' + sym(q[2], q[0], q[1], 2.8, '#ffe3a1', 1.6) + '<text x="' + (q[0] + 34) + '" y="' + (q[1] - 28) + '" font-family="Fraunces, Georgia, serif" font-weight="800" font-size="28" fill="#ffe3a1">' + (i + 1) + '</text>'; }).join('');
    var defs = '<clipPath id="vt-eye"><circle cx="600" cy="400" r="330"/></clipPath>' +
      '<linearGradient id="vt-sky" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#1b1f5a"/><stop offset=".5" stop-color="#0b0e30"/><stop offset="1" stop-color="#050716"/></linearGradient>' +
      '<linearGradient id="vt-brass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe9b0"/><stop offset=".5" stop-color="#d09a2e"/><stop offset="1" stop-color="#6b3d08"/></linearGradient>' +
      '<radialGradient id="vt-lens" cx=".5" cy=".5" r=".5"><stop offset=".8" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".85"/></radialGradient>';
    var arrow = function (id, label, x, y, rot) {
      return hsx(id, label, '<circle cx="' + x + '" cy="' + y + '" r="34" fill="#232857" stroke="url(#vt-brass)" stroke-width="4"/><path d="M' + (x - 10) + ' ' + (y + 6) + 'l10-12 10 12" transform="rotate(' + rot + ' ' + x + ' ' + y + ')" stroke="#ffe3a1" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>');
    };
    var s = vOpen('Blick durchs Fernrohr', defs) +
      hsx('okular', 'Fernrohr', '<rect width="1200" height="800" fill="#05060f"/>', 'bg') +
      hsx('himmel', 'Sternenhimmel – ziehen, um dich umzusehen',
        '<g clip-path="url(#vt-eye)"><rect x="200" y="0" width="800" height="800" fill="#050716"/>' +
        '<g class="skypan" style="transform:translate(' + p[0] + 'px,' + p[1] + 'px)"><rect width="2400" height="1600" fill="url(#vt-sky)"/>' +
        '<ellipse cx="1200" cy="800" rx="1400" ry="160" transform="rotate(-24 1200 800)" fill="#8a7ad8" opacity=".14" filter="url(#v-soft)"/>' + stars +
        '<g transform="translate(560 1240)"><circle r="46" fill="#e98a5c"/><ellipse rx="86" ry="18" fill="none" stroke="#ffe3a1" stroke-width="5" transform="rotate(-18)"/></g>' +
        '<g transform="translate(420 420)" opacity=".7"><ellipse rx="90" ry="40" fill="#c9b8ff" opacity=".25" transform="rotate(30)"/><circle r="10" fill="#fff"/></g>' +
        '<g transform="translate(1500 1150)"><circle r="60" fill="#f6f0d8"/><circle cx="-16" cy="-10" r="12" fill="#e6d7a8"/><circle cx="20" cy="18" r="9" fill="#e6d7a8"/></g>' +
        con + '<g data-if="sky"><circle cx="' + SKY_GOAL[0] + '" cy="' + SKY_GOAL[1] + '" r="230" fill="none" stroke="#ffe3a1" stroke-width="4" opacity=".5" class="glow-pulse"/></g></g>' +
        '<circle cx="600" cy="400" r="330" fill="url(#vt-lens)"/><path d="M600 90v80M600 630v80M290 400h80M830 400h80" stroke="#9aa6bb" stroke-width="2" opacity=".6"/><circle cx="600" cy="400" r="6" fill="none" stroke="#9aa6bb" stroke-width="2" opacity=".6"/></g>',
        'sky', ' data-drag="pan"') +
      '<circle cx="600" cy="400" r="346" fill="none" stroke="url(#vt-brass)" stroke-width="30" pointer-events="none"/><circle cx="600" cy="400" r="330" fill="none" stroke="#1a120a" stroke-width="4" pointer-events="none"/>' +
      arrow('pan-2', 'Nach oben schauen', 1080, 560, 0) + arrow('pan-0', 'Nach links schauen', 1006, 636, -90) + arrow('pan-1', 'Nach rechts schauen', 1154, 636, 90) + arrow('pan-3', 'Nach unten schauen', 1080, 712, 180) +
      '<text x="1080" y="510" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="800" font-size="17" fill="#9aa6bb" pointer-events="none">umsehen</text>';
    return s + vClose();
  }
  function applyPan(p) { var g = $('#stage .skypan'); if (g) g.style.transform = 'translate(' + p[0] + 'px,' + p[1] + 'px)'; }
  function checkSky() {
    if (S.f.sky) return;
    var p = panArr(), cx = 600 - p[0], cy = 400 - p[1];
    if (Math.hypot(cx - SKY_GOAL[0], cy - SKY_GOAL[1]) < 240) {
      S.f.sky = true; save(); addNote('himmel'); update(); sfx.ok();
      say('Da! Eine Bahn aus vier Himmelskörpern, nummeriert wie von Hand: Komet, Planet, Mond, Stern. Notiert.');
    }
  }

  /* ================= Haus 2: Der Leuchtturm ================= */
  SYM.anker = '<circle cy="-6.5" r="2.4"/><path d="M0-4v13M-5-1h10M-8 3c1 4 4 6 8 6s7-2 8-6"/>';
  SYM.fisch = '<path d="M-8 0c3-5 9-6 13-2l4-4v12l-4-4c-4 4-10 3-13-2Z"/><circle cx="-3" cy="-1" r=".8" fill="currentColor"/>';
  SYM.muschel = '<path d="M0 8-8-2c0-5 4-8 8-8s8 3 8 8Z"/><path d="M0 8V-6M0 8-4-5M0 8 4-5"/>';
  SYM_NAME.anker = 'Anker'; SYM_NAME.fisch = 'Fisch'; SYM_NAME.muschel = 'Muschel';

  ITEMS.oel = { name: 'Ölkanne', desc: 'Eine kleine Ölkanne mit langer Tülle. Gut gegen Rost.' };
  ITEMS.kurbel = { name: 'Kurbel', desc: 'Eine eiserne Kurbel mit Holzgriff. Sie passt auf eine Winde.' };
  ITEMS.tschluessel = { name: 'Treppenschlüssel', desc: 'Ein schwerer Eisenschlüssel mit einem Anker am Griff.' };
  ITEMS.riemen = { name: 'Antriebsriemen', desc: 'Ein breiter Riemen aus Gummi. Er gehört auf einen Motor.' };
  ITEMS.tuch = { name: 'Putztuch', desc: 'Ein kariertes Tuch. Damit bekommt man Ruß weg.' };
  ITEMS.gluehstrumpf = { name: 'Glühstrumpf', desc: 'Ein feines weißes Netz. In der Lampe leuchtet es hell.' };

  function itemIcon2(id) {
    var s = '';
    if (id === 'oel') {
      s = '<path d="M38 30 60 12l2 3-20 20Z" fill="url(#it-metal)" stroke="#2a313b" stroke-width="2" stroke-linejoin="round"/>' +
        '<path d="M14 30h28l4 26H10Z" fill="#c8402f" stroke="#5a1a12" stroke-width="2" stroke-linejoin="round"/><ellipse cx="28" cy="30" rx="14" ry="4" fill="#e8604a" stroke="#5a1a12" stroke-width="2"/>' +
        '<path d="M20 26c0-10 16-10 16 0" stroke="#2a313b" stroke-width="4" fill="none"/><rect x="15" y="36" width="3" height="16" rx="1.5" fill="#fff" opacity=".4"/>' +
        '<path d="M61 18c0 2-1.4 3.4-3 3.4S55 20 55 18s3-5 3-5 3 3 3 5Z" fill="#e0b44a"/>';
    } else if (id === 'kurbel') {
      s = '<path d="M14 50V22h30" stroke="#2a313b" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M14 50V22h30" stroke="url(#it-metal)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>' +
        '<rect x="40" y="12" width="12" height="22" rx="5" fill="#8a5a32" stroke="#3a200d" stroke-width="2"/><rect x="42" y="14" width="3" height="16" rx="1.5" fill="#fff" opacity=".4"/>' +
        '<rect x="8" y="46" width="12" height="12" rx="2" fill="#3b4350" stroke="#1b2028" stroke-width="2"/>';
    } else if (id === 'tschluessel') {
      s = '<g transform="rotate(40 32 32)"><path d="M22 32h34M50 32v9h5v-9M42 32v6h5v-6" stroke="#3b4350" stroke-width="6" stroke-linecap="round" fill="none"/><path d="M22 32h34" stroke="#9aa4b2" stroke-width="3" stroke-linecap="round"/>' +
        '<g fill="none" stroke="#3b4350" stroke-width="5" stroke-linecap="round"><circle cx="12" cy="22" r="4"/><path d="M12 26v16M6 30h12M4 36c2 6 5 8 8 8s6-2 8-8"/></g></g>';
    } else if (id === 'riemen') {
      s = '<ellipse cx="32" cy="32" rx="25" ry="16" fill="none" stroke="#1a1d22" stroke-width="10"/><ellipse cx="32" cy="32" rx="25" ry="16" fill="none" stroke="#3a3f48" stroke-width="6"/>' +
        '<path d="M14 26c6-6 14-8 22-8" stroke="#6a717c" stroke-width="2" stroke-linecap="round" fill="none"/>';
    } else if (id === 'tuch') {
      s = '<path d="M10 20 38 12l16 18-26 22-18-16Z" fill="#3b78e7" stroke="#1d3f86" stroke-width="2" stroke-linejoin="round"/>' +
        '<g stroke="#f4f1ea" stroke-width="2.5" opacity=".8"><path d="M17 17l16 24M26 14l16 24M14 30l30-10M18 40l28-12"/></g><path d="M38 12l16 18" stroke="#1d3f86" stroke-width="2"/>';
    } else if (id === 'gluehstrumpf') {
      s = '<path d="M22 12h20l4 30c0 8-6 14-14 14s-14-6-14-14Z" fill="#fbf7ec" stroke="#b9ad92" stroke-width="2"/>' +
        '<g stroke="#c9bea2" stroke-width="1.5" opacity=".9"><path d="M20 22h24M19 30h26M18 38h28M20 46h24M28 12l-4 42M36 12l4 42M32 12v44"/></g><rect x="22" y="8" width="20" height="6" rx="2" fill="url(#it-brass)"/>';
    }
    return s;
  }

  NOTES.logbuch = { t: 'Logbuch im Bootshaus', x: '„Für die Seekiste: Lies die Flaggen von rechts nach links!“ – F.' };
  NOTES.flaggen = { t: 'Signalflaggen', x: 'An der Leine, von links nach rechts: Blau-Gelb · Gelb mit Punkt · Rot · Blau-Weiß-Blau' };
  NOTES.kurs = { t: 'Logbuch der Wärterin', x: 'Kurs der Seestern heute: Nordost. Die Schublade im Kartentisch öffnet sich, wenn der Kompass den Kurs zeigt.' };
  NOTES.morse = { t: 'Morsetabelle', x: 'A ·—  E ·  I ··  L ·—··  M ——  O ———  S ···  T —  ·  Passwort fürs Funkgerät: der Name meiner Mitbewohnerin. – F.' };
  NOTES.mia = { t: 'Fressnapf', x: 'Auf dem Napf steht: MIA' };
  NOTES.plan = { t: 'Wartungsplan', x: 'Werkzeugkiste: Zahl der Nieten am Kessel – obere Reihe, mittlere Reihe, untere Reihe.' };
  NOTES.kennung = { t: 'Zettel an der Linse', x: 'Kennung Möwenfels: lang – kurz – kurz – lang' };
  NOTES.scheiben = { t: 'Fensterscheiben', x: 'In die Scheiben sind Zeichen geritzt, von links: Fisch · Anker · Muschel' };

  var FLAG_NAME = ['Rot', 'Blau-Gelb', 'Rotes Kreuz', 'Gelb mit Punkt', 'Blau-Weiß-Blau'];
  var FLAG_LINE = [1, 3, 0, 4];
  function flagArt(k, x, y, w, h) {
    var a = '<g transform="translate(' + x + ' ' + y + ')">';
    if (k === 0) a += '<rect width="' + w + '" height="' + h + '" fill="#d63a2f"/>';
    if (k === 1) a += '<rect width="' + w + '" height="' + h / 2 + '" fill="#2b5fb3"/><rect y="' + h / 2 + '" width="' + w + '" height="' + h / 2 + '" fill="#f2c230"/>';
    if (k === 2) a += '<rect width="' + w + '" height="' + h + '" fill="#f4f1ea"/><rect x="' + (w / 2 - w * 0.12) + '" width="' + w * 0.24 + '" height="' + h + '" fill="#d63a2f"/><rect y="' + (h / 2 - h * 0.14) + '" width="' + w + '" height="' + h * 0.28 + '" fill="#d63a2f"/>';
    if (k === 3) a += '<rect width="' + w + '" height="' + h + '" fill="#f2c230"/><circle cx="' + w / 2 + '" cy="' + h / 2 + '" r="' + h * 0.26 + '" fill="#1a1a1a"/>';
    if (k === 4) a += '<rect width="' + w + '" height="' + h + '" fill="#2b5fb3"/><rect x="' + w / 3 + '" width="' + w / 3 + '" height="' + h + '" fill="#f4f1ea"/>';
    return a + '<rect width="' + w + '" height="' + h + '" fill="none" stroke="#0e1116" stroke-width="2" opacity=".5"/></g>';
  }
  function flagFace(k) { return '<svg viewBox="-2 -2 44 34" aria-hidden="true">' + flagArt(k, 0, 0, 40, 30) + '</svg>'; }

  function seaGlimpse(x, y, w, h, p) {
    var r = rng(x + y), d = '';
    for (var i = 0; i < 18; i++) { var yy = y + h * 0.45 + r() * h * 0.5, xx = x + r() * w; d += '<path d="M' + xx.toFixed(0) + ' ' + yy.toFixed(0) + 'q10 -6 20 0t20 0" stroke="#5a86b0" stroke-width="2" fill="none" opacity=".6"/>'; }
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="url(#' + p + 'storm)"/>' +
      '<rect x="' + x + '" y="' + (y + h * 0.45) + '" width="' + w + '" height="' + h * 0.55 + '" fill="#0e2038"/>' + d +
      '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="#e6f0ff" class="lightning" opacity="0"/>';
  }
  function stormDefs(p) {
    return '<linearGradient id="' + p + 'storm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a1020"/><stop offset="1" stop-color="#2a3c5a"/></linearGradient>';
  }

  /* ---------- Raum 7: Bootshaus ---------- */
  function roomB() {
    var p = 'rb-', f = S.f, cr = Math.min(1, (S.p.crank || 0) / 1080);
    var planks = '';
    for (var x = 0; x < 1200; x += 56) planks += '<path d="M' + x + ' 0v566" stroke="#0e0a06" stroke-width="3"/><path d="M' + (x + 3) + ' 0v566" stroke="#a07040" stroke-opacity=".12" stroke-width="2"/>';
    var rain = '';
    var rr = rng(9);
    for (var k = 0; k < 26; k++) rain += '<path d="M' + (60 + rr() * 230).toFixed(0) + ' ' + (130 + rr() * 400).toFixed(0) + 'l-6 22" stroke="#9fc4e8" stroke-width="2" opacity=".5"/>';
    return '<svg class="scene enter" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid meet" aria-label="Bootshaus"><defs>' +
      '<linearGradient id="rb-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c140e"/><stop offset="1" stop-color="#3e2a1a"/></linearGradient>' +
      '<linearGradient id="rb-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a5232"/><stop offset="1" stop-color="#4a2e18"/></linearGradient>' +
      '<linearGradient id="rb-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#16324a"/><stop offset="1" stop-color="#061420"/></linearGradient>' +
      '<linearGradient id="rb-iron" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8a929e"/><stop offset=".5" stop-color="#4a525e"/><stop offset="1" stop-color="#22272e"/></linearGradient>' +
      '<linearGradient id="rb-tarp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a8a5a"/><stop offset="1" stop-color="#3e4a2a"/></linearGradient>' +
      '<linearGradient id="rb-hull" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8e4dc"/><stop offset=".5" stop-color="#c8402f"/><stop offset="1" stop-color="#7a1e14"/></linearGradient>' +
      '<radialGradient id="rb-lamp" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffd27a" stop-opacity=".55"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="rb-tower" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2a3a"/><stop offset="1" stop-color="#4a4258"/></linearGradient>' +
      stormDefs(p) + '<linearGradient id="rb-brass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe9b0"/><stop offset=".45" stop-color="#d09a2e"/><stop offset="1" stop-color="#6b3d08"/></linearGradient>' +
      vig(p) + filters(p) + '</defs>' +
      '<g class="hs bg" data-hs="wandB"><rect width="1200" height="566" fill="url(#rb-wall)"/>' + planks + '</g>' +
      '<path d="M0 40h1200M0 300h1200" stroke="#2a1a0e" stroke-width="18" pointer-events="none"/>' +
      '<ellipse cx="600" cy="260" rx="520" ry="330" fill="url(#rb-lamp)" pointer-events="none"/>' +
      // Seetor links mit Blick aufs Meer
      hs('seetor', 'Großes Tor zum Meer',
        '<rect x="40" y="120" width="260" height="446" fill="#0a0e18"/>' + seaGlimpse(40, 120, 260, 446, p) + rain +
        '<g fill="url(#rb-wood)" stroke="#1a0e06" stroke-width="3">' + [52, 104, 156, 208, 260].map(function (x) { return '<rect x="' + x + '" y="120" width="30" height="446"/>'; }).join('') + '</g>' +
        '<rect x="34" y="114" width="272" height="16" fill="#3a2414"/><path d="M40 300h260" stroke="#3a2414" stroke-width="14"/>') +
      // Netz mit Schuh
      hs('netz', 'Fischernetz',
        '<path d="M330 160c40 30 100 30 150 0" stroke="#5a3a1a" stroke-width="6" fill="none"/>' +
        '<g stroke="#b59a6a" stroke-width="2" fill="none" opacity=".85">' + (function () { var s = ''; for (var i = 0; i < 9; i++) s += '<path d="M' + (334 + i * 18) + ' 170c-6 60 6 120-10 210M' + (334 + i * 18) + ' 170c10 70-4 130 14 210"/>'; for (var j = 0; j < 7; j++) s += '<path d="M330 ' + (200 + j * 30) + 'c50 ' + (j % 2 ? 8 : -8) + ' 100 ' + (j % 2 ? -8 : 8) + ' 150 0"/>'; return s; })() + '</g>' +
        '<g transform="translate(400 320) rotate(-14)"><path d="M0 0h40c10 0 18 8 18 18H-4Z" fill="#5a3a1a"/><rect x="-6" y="16" width="66" height="8" rx="3" fill="#2a1a0e"/></g>' +
        '<ellipse cx="452" cy="250" rx="14" ry="10" fill="#e0773a"/><circle cx="446" cy="246" r="2" fill="#000"/>') +
      // Flaggenleine
      hs('flaggen', 'Leine mit Signalflaggen',
        '<path d="M330 80C470 120 700 120 880 80" stroke="#c9b48a" stroke-width="4" fill="none"/>' +
        FLAG_LINE.map(function (k, i) { var x = 400 + i * 120, y = 100 + (i === 1 || i === 2 ? 8 : 2); return '<g class="sway" style="animation-delay:' + (-i * 0.6) + 's">' + flagArt(k, x, y, 64, 48) + '</g>'; }).join('')) +
      // Hängelampe
      '<g pointer-events="none"><path d="M600 0v96" stroke="#2a1a0e" stroke-width="4"/><g class="sway"><path d="M574 96h52l-8 40h-36Z" fill="#2a2f38"/><ellipse cx="600" cy="140" rx="16" ry="10" fill="#ffe3a1" class="flicker"/><circle cx="600" cy="140" r="50" fill="url(#rb-lamp)"/></g></g>' +
      // Rettungsring
      hs('ring', 'Rettungsring',
        '<circle cx="1000" cy="150" r="46" fill="none" stroke="#f4f1ea" stroke-width="26" filter="url(#rb-sh)"/>' +
        '<g fill="none" stroke="#d63a2f" stroke-width="26" stroke-dasharray="36 36"><circle cx="1000" cy="150" r="46" transform="rotate(20 1000 150)"/></g><text x="1000" y="214" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="900" font-size="15" fill="#c9b48a">MÖWENFELS</text>') +
      // Turmtor rechts mit Winde
      '<rect x="900" y="230" width="260" height="336" fill="url(#rb-tower)"/><path d="M900 230h260" stroke="#1a1424" stroke-width="10"/>' +
      '<g data-if="doorB"><rect x="930" y="260" width="200" height="306" fill="#14101e"/><path d="M960 566 1000 470h60l40 96" fill="#2a2438"/><path d="M990 500h80M1000 470h60M980 530h100" stroke="#4a4258" stroke-width="8"/></g>' +
      hs('tor', 'Schweres Tor zum Turm',
        '<g class="tor-lift" style="transform:translateY(' + (-cr * 290) + 'px)"><rect x="930" y="260" width="200" height="306" fill="url(#rb-wood)" stroke="#1a0e06" stroke-width="4"/>' +
        '<g stroke="#1a0e06" stroke-width="3" opacity=".6"><path d="M980 260v306M1030 260v306M1080 260v306"/></g>' +
        '<g fill="url(#rb-iron)"><rect x="930" y="300" width="200" height="16"/><rect x="930" y="500" width="200" height="16"/></g>' +
        '<g fill="#22272e">' + [945, 1115].map(function (x) { return '<circle cx="' + x + '" cy="308" r="4"/><circle cx="' + x + '" cy="508" r="4"/>'; }).join('') + '</g>' +
        '<path d="M1030 260v-30" stroke="#c9b48a" stroke-width="5"/></g>') +
      '<path d="M1030 230V80M1030 80h-150V380" stroke="#c9b48a" stroke-width="5" fill="none" pointer-events="none"/><circle cx="1030" cy="80" r="16" fill="url(#rb-iron)" pointer-events="none"/><circle cx="880" cy="80" r="16" fill="url(#rb-iron)" pointer-events="none"/>' +
      hs('winde', 'Seilwinde neben dem Tor',
        '<g filter="url(#rb-sh)"><rect x="836" y="376" width="88" height="150" rx="8" fill="url(#rb-iron)" stroke="#1b2028" stroke-width="3"/></g>' +
        '<circle cx="880" cy="430" r="34" fill="#3b4350" stroke="#1b2028" stroke-width="4"/><g class="spin-slow"><path d="' + gearD(880, 430, 30, 24, 12) + '" fill="url(#rb-brass)" opacity=".9"/></g><circle cx="880" cy="430" r="10" fill="#22272e"/>' +
        '<g data-if="!oiled"><g fill="#b5532a" opacity=".75"><circle cx="860" cy="410" r="7"/><circle cx="900" cy="452" r="9"/><circle cx="866" cy="456" r="5"/><circle cx="902" cy="404" r="5"/></g></g>' +
        '<g data-if="oiled"><path d="M890 420c8 4 10 14 4 20" stroke="#e0b44a" stroke-width="3" fill="none" opacity=".8"/></g>' +
        '<g data-if="crankOn"><path d="M880 430h44v40" stroke="#3b4350" stroke-width="9" stroke-linecap="round" fill="none"/><rect x="916" y="462" width="16" height="30" rx="6" fill="#8a5a32"/></g>' +
        '<rect x="846" y="500" width="68" height="20" rx="4" fill="#22272e"/>') +
      // Boden / Stege und Wasserkanal
      '<rect y="566" width="1200" height="234" fill="url(#rb-wood)" pointer-events="none"/>' +
      '<g stroke="#2a1a0e" stroke-width="3" opacity=".6" pointer-events="none">' + (function () { var s = ''; for (var y = 590; y < 800; y += 34) s += '<path d="M0 ' + y + 'h1200"/>'; return s; })() + '</g>' +
      '<g class="hs bg" data-hs="wasser"><rect x="340" y="580" width="520" height="220" fill="url(#rb-water)"/>' +
      '<g stroke="#4a7aa8" stroke-width="2" fill="none" opacity=".5"><path class="ripple-x" d="M370 650q20-8 40 0t40 0M700 700q20-8 40 0t40 0M520 760q20-8 40 0t40 0"/></g></g>' +
      '<path d="M340 580v220M860 580v220" stroke="#2a1a0e" stroke-width="14" pointer-events="none"/>' +
      // Ruderboot
      '<g class="bob" style="animation-duration:4s">' +
      '<path d="M380 640c40 70 400 70 440 0Z" fill="url(#rb-hull)" stroke="#3a120c" stroke-width="4"/><path d="M380 640h440" stroke="#5a3a1a" stroke-width="10"/>' +
      '<text x="600" y="690" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-weight="800" font-size="22" fill="#f4f1ea">MÖWE</text>' +
      '<g data-if="tarp"><path d="M440 640l80-30h160l80 30" fill="#3a2414"/><path d="M470 600l260 40M490 640l200-50" stroke="#8a5a32" stroke-width="8" stroke-linecap="round"/></g>' +
      hs('oelkanne', 'Ölkanne im Boot', '<g transform="translate(560 588) scale(1.2)">' + '<path d="M38 30 60 12l2 3-20 20Z" fill="#9aa4b2" stroke="#2a313b" stroke-width="2"/><path d="M14 30h28l4 26H10Z" fill="#c8402f" stroke="#5a1a12" stroke-width="2"/><path d="M20 26c0-10 16-10 16 0" stroke="#2a313b" stroke-width="4" fill="none"/></g>', ' data-if="tarp&!oelTaken"') +
      hs('plane', 'Plane über dem Boot',
        '<path d="M400 644c30-70 370-70 400 0-40 16-360 16-400 0Z" fill="url(#rb-tarp)" stroke="#2a3418" stroke-width="3"/>' +
        '<g stroke="#2a3418" stroke-width="2" fill="none" opacity=".6"><path d="M480 600c10 20 10 34 0 46M600 586v62M720 600c-10 20-10 34 0 46"/></g>' +
        '<g stroke="#c9b48a" stroke-width="3"><path d="M430 640l-14 30M770 640l14 30"/></g>', ' data-if="!tarp"') +
      '</g>' +
      // Fass mit Logbuch (links)
      '<g filter="url(#rb-sh)" pointer-events="none"><path d="M150 520c-6 40-6 80 0 120h120c6-40 6-80 0-120Z" fill="#6a4426" stroke="#2a1a0e" stroke-width="3"/><path d="M146 548h128M146 612h128" stroke="url(#rb-iron)" stroke-width="8"/></g>' +
      hs('logbuch', 'Logbuch auf dem Fass',
        '<g transform="rotate(-6 210 512)"><rect x="168" y="496" width="88" height="26" rx="4" fill="#1d3f86" stroke="#0e1e44" stroke-width="2"/><rect x="172" y="492" width="80" height="10" fill="#f4f1ea"/><path d="M176 508h40" stroke="#c9b48a" stroke-width="3"/></g>') +
      // Eimer mit Krebs
      hs('eimer', 'Eimer mit Krebs',
        '<path d="M60 650l10 70h70l10-70Z" fill="url(#rb-iron)" stroke="#1b2028" stroke-width="3"/><ellipse cx="105" cy="650" rx="45" ry="10" fill="#0e2038" stroke="#1b2028" stroke-width="3"/>' +
        '<g class="crab"><ellipse cx="105" cy="640" rx="18" ry="11" fill="#e0573a"/><path d="M88 636l-12-10M122 636l12-10" stroke="#e0573a" stroke-width="5" stroke-linecap="round"/><circle cx="99" cy="632" r="2" fill="#000"/><circle cx="111" cy="632" r="2" fill="#000"/></g>') +
      // Seekiste (rechts vorne)
      hs('kiste', 'Seekiste mit Flaggenschloss',
        '<g filter="url(#rb-sh)"><rect x="920" y="620" width="220" height="110" rx="10" fill="url(#rb-wood)" stroke="#1a0e06" stroke-width="4"/>' +
        '<path d="M920 652h220" stroke="#1a0e06" stroke-width="4"/><rect x="920" y="620" width="220" height="110" rx="10" fill="none" stroke="url(#rb-iron)" stroke-width="6" stroke-dasharray="40 140"/></g>' +
        '<g data-if="!chestB"><rect x="996" y="660" width="68" height="40" rx="6" fill="url(#rb-brass)" stroke="#6b3d08" stroke-width="2"/>' +
        [0, 1, 2, 3].map(function (i) { return '<rect x="' + (1001 + i * 15.5) + '" y="672" width="12" height="16" rx="2" fill="#2a1a0e"/>'; }).join('') + '</g>' +
        '<g data-if="chestB"><path d="M920 620l20-50h180l20 50" fill="#5a3a1a" stroke="#1a0e06" stroke-width="4"/></g>') +
      '<rect width="1200" height="800" fill="url(#rb-vig)" pointer-events="none"/></svg>';
  }

  /* Ansicht: Seilwinde (Kurbel im Kreis drehen) */
  function viewWinde() {
    var a = (S.p.crank || 0), pr = Math.min(1, a / 1080);
    var defs = '<linearGradient id="vw-iron" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9aa4b2"/><stop offset=".5" stop-color="#4a525e"/><stop offset="1" stop-color="#22272e"/></linearGradient>' +
      '<linearGradient id="vw-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c140e"/><stop offset="1" stop-color="#3e2a1a"/></linearGradient>' +
      '<linearGradient id="vw-brass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe9b0"/><stop offset=".45" stop-color="#d09a2e"/><stop offset="1" stop-color="#6b3d08"/></linearGradient>';
    var rope = ''; for (var i = 0; i < 9; i++) rope += '<path d="M' + (470 + i * 26) + ' 290v220" stroke="#c9b48a" stroke-width="14" opacity="' + (0.55 + (i % 2) * 0.25) + '"/>';
    return vOpen('Seilwinde', defs) +
      '<rect width="1200" height="800" fill="url(#vw-wall)"/>' + (function () { var s = ''; for (var x = 0; x < 1200; x += 70) s += '<path d="M' + x + ' 0v800" stroke="#0e0a06" stroke-width="4"/>'; return s; })() +
      // Anzeige: wie weit ist das Tor oben?
      '<g pointer-events="none"><rect x="1010" y="140" width="90" height="520" rx="14" fill="#14101e" stroke="#4a4258" stroke-width="4"/>' +
      '<rect class="gate-fill" x="1022" y="' + (152 + 496 * (1 - pr)) + '" width="66" height="' + (496 * pr) + '" rx="8" fill="#5ee6a8" opacity=".8"/>' +
      '<text x="1055" y="120" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="900" font-size="24" fill="#c9b48a">TOR</text>' +
      '<path d="M1030 400h50M1030 276h50M1030 524h50" stroke="#4a4258" stroke-width="3"/></g>' +
      // Windengehäuse
      '<g filter="url(#v-sh)" pointer-events="none"><rect x="380" y="220" width="440" height="360" rx="30" fill="url(#vw-iron)" stroke="#1b2028" stroke-width="5"/></g>' +
      '<rect x="440" y="280" width="320" height="240" rx="20" fill="#2a1a0e" pointer-events="none"/>' + '<g pointer-events="none">' + rope + '</g>' +
      '<path d="M600 280V0" stroke="#c9b48a" stroke-width="16" pointer-events="none"/>' +
      // Zahnrad mit Kurbel
      '<g transform="translate(600 400)"><g class="crank-rot"' + rotAttr(a) + '>' +
      '<path d="' + gearD(0, 0, 150, 130, 24) + '" fill="url(#vw-brass)" stroke="#6b3d08" stroke-width="3" pointer-events="none"/>' +
      '<circle r="100" fill="none" stroke="#8a560f" stroke-width="4" opacity=".6" pointer-events="none"/><circle r="40" fill="#3b4350" stroke="#1b2028" stroke-width="5" pointer-events="none"/>' +
      hsx('griff', 'Kurbelgriff – im Kreis ziehen oder antippen', '<circle r="300" fill="transparent"/><path d="M0 0h230" stroke="#22272e" stroke-width="30" stroke-linecap="round"/><path d="M0 0h230" stroke="url(#vw-iron)" stroke-width="18" stroke-linecap="round"/>' +
        '<circle cx="230" r="44" fill="#8a5a32" stroke="#3a200d" stroke-width="5"/><circle cx="222" cy="-10" r="12" fill="#fff" opacity=".3"/>', 'crank', ' data-drag="crank"') +
      '</g></g>' +
      '<g pointer-events="none" opacity=".75"><path d="M820 160a300 300 0 0 1 60 120" stroke="#ffe3a1" stroke-width="10" fill="none" stroke-linecap="round" stroke-dasharray="2 22"/><path d="M886 270l-6 30-22-20Z" fill="#ffe3a1"/></g>' +
      vClose();
  }
  function crankTo(a) {
    if (S.f.doorB || S.p.crankDone) return;
    S.p.crank = Math.max(0, Math.min(1080, a));
    var pr = S.p.crank / 1080, g = $('#stage .gate-fill');
    if (g) { g.setAttribute('y', 152 + 496 * (1 - pr)); g.setAttribute('height', 496 * pr); }
    if (S.p.crank >= 1080) {
      S.p.crankDone = true; save(); playing = false; sfx.ok();
      say('Klack! Die Sperrklinke rastet ein – das Tor ist ganz oben.');
      setTimeout(function () { playing = true; openDoor('doorB'); }, 900);
    }
  }

  /* ---------- Raum 8: Wärterstube ---------- */
  function roomS() {
    var p = 'rs-', f = S.f;
    return '<svg class="scene enter" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid meet" aria-label="Wärterstube"><defs>' +
      '<radialGradient id="rs-wall" cx=".5" cy=".35" r=".8"><stop offset="0" stop-color="#e9e2d2"/><stop offset=".6" stop-color="#b9ae98"/><stop offset="1" stop-color="#5a5244"/></radialGradient>' +
      '<linearGradient id="rs-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a3a22"/><stop offset="1" stop-color="#8a5a32"/></linearGradient>' +
      '<linearGradient id="rs-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a5a32"/><stop offset="1" stop-color="#4a2e18"/></linearGradient>' +
      '<linearGradient id="rs-iron" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5a626e"/><stop offset=".5" stop-color="#2a2f38"/><stop offset="1" stop-color="#14171c"/></linearGradient>' +
      '<linearGradient id="rs-brass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe9b0"/><stop offset=".45" stop-color="#d09a2e"/><stop offset="1" stop-color="#6b3d08"/></linearGradient>' +
      '<linearGradient id="rs-chair" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b8403a"/><stop offset="1" stop-color="#6a1e1a"/></linearGradient>' +
      '<radialGradient id="rs-fire" cx=".5" cy=".6" r=".6"><stop offset="0" stop-color="#ffe27a"/><stop offset=".5" stop-color="#ff7a2a"/><stop offset="1" stop-color="#7a1a0a"/></radialGradient>' +
      '<radialGradient id="rs-warm" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffb05a" stop-opacity=".35"/><stop offset="1" stop-color="#ffb05a" stop-opacity="0"/></radialGradient>' +
      '<clipPath id="rs-win"><circle cx="640" cy="220" r="96"/></clipPath>' +
      stormDefs(p) + vig(p) + filters(p) + '</defs>' +
      '<g class="hs bg" data-hs="wandS"><rect width="1200" height="566" fill="url(#rs-wall)"/>' +
      '<g stroke="#8a806c" stroke-width="2" fill="none" opacity=".35">' + (function () { var s = ''; for (var y = 40; y < 566; y += 60) for (var x = (y / 60 % 2) * 50; x < 1200; x += 100) s += '<rect x="' + x + '" y="' + y + '" width="100" height="60" rx="10"/>'; return s; })() + '</g></g>' +
      '<path d="M0 30h1200" stroke="#3a2414" stroke-width="26" pointer-events="none"/><g fill="#2a1a0e" pointer-events="none"><rect x="200" y="20" width="22" height="40"/><rect x="980" y="20" width="22" height="40"/></g>' +
      '<ellipse cx="140" cy="430" rx="260" ry="220" fill="url(#rs-warm)" pointer-events="none"/>' +
      // Ofen mit Kessel
      hs('ofen', 'Ofen mit Teekessel',
        '<path d="M120 60v250" stroke="url(#rs-iron)" stroke-width="26"/>' +
        '<g filter="url(#rs-sh)"><path d="M70 330h100l10 200H60Z" fill="url(#rs-iron)" stroke="#0e1116" stroke-width="3"/><ellipse cx="120" cy="330" rx="56" ry="14" fill="#3a3f48" stroke="#0e1116" stroke-width="3"/></g>' +
        '<rect x="90" y="420" width="60" height="50" rx="8" fill="#0e1116"/><rect x="96" y="426" width="48" height="38" rx="6" fill="url(#rs-fire)" class="flicker"/>' +
        '<path d="M60 530h120l10 30H50Z" fill="#14171c"/>' +
        '<g transform="translate(120 300)"><path d="M-36 0c0-30 72-30 72 0Z" fill="#c8402f" stroke="#5a1a12" stroke-width="3"/><path d="M36-8l24-16" stroke="#c8402f" stroke-width="8" stroke-linecap="round"/><path d="M-20-22c0-16 40-16 40 0" stroke="#2a1a0e" stroke-width="5" fill="none"/>' +
        '<g class="steam"><path d="M60-30c-8-10 8-16 0-26" stroke="#fff" stroke-width="4" fill="none" opacity=".6"/></g></g>') +
      // Treppentür mit Vorhängeschloss
      '<g data-if="doorS"><rect x="232" y="170" width="140" height="396" rx="70" fill="#14101e"/><g stroke="#4a4258" stroke-width="10"><path d="M260 540h90M272 480h70M286 420h50M298 360h30"/></g></g>' +
      hs('treppe', 'Tür zur Treppe nach oben',
        '<g data-if="!doorS"><path d="M232 566V240a70 70 0 0 1 140 0v326Z" fill="url(#rs-wood)" stroke="#2a1a0e" stroke-width="4"/>' +
        '<g stroke="#2a1a0e" stroke-width="3" opacity=".5"><path d="M268 190v376M302 172v394M336 190v376"/></g>' +
        '<path d="M232 300h140M232 480h140" stroke="url(#rs-iron)" stroke-width="12"/>' +
        '<g transform="translate(350 380)"><path d="M-14 0v-14a14 14 0 0 1 28 0V0" stroke="#8a929e" stroke-width="6" fill="none"/><rect x="-20" y="-2" width="40" height="34" rx="6" fill="url(#rs-brass)" stroke="#6b3d08" stroke-width="2"/><circle cy="12" r="4" fill="#3a200d"/><path d="M0 14v8" stroke="#3a200d" stroke-width="3"/></g></g>' +
        '<g data-if="doorS"><path d="M232 566V240a70 70 0 0 1 20-50v376Z" fill="url(#rs-wood)"/></g>') +
      // Schlüsselkasten
      hs('schluesselkasten', 'Schlüsselkasten mit Glastür',
        '<g filter="url(#rs-sh)"><rect x="404" y="150" width="96" height="140" rx="8" fill="url(#rs-wood)" stroke="#2a1a0e" stroke-width="3"/></g><rect x="414" y="160" width="76" height="120" rx="4" fill="#2a1a0e"/>' +
        '<g stroke="url(#rs-brass)" stroke-width="3"><path d="M432 172v14M452 172v14M472 172v14"/></g>' +
        '<g data-if="!keyS"><g transform="translate(452 220) rotate(90)"><path d="M-8 0h40M26 0v8h5V0M18 0v6h5V0" stroke="#8a929e" stroke-width="5" stroke-linecap="round" fill="none"/><circle cx="-14" r="7" fill="none" stroke="#8a929e" stroke-width="4"/></g></g>' +
        '<path d="M432 188c-4 10-4 20 0 30M472 188c4 12 2 24-2 34" stroke="#c9b48a" stroke-width="2" fill="none"/>' +
        '<g data-if="!kasten"><rect x="414" y="160" width="76" height="120" rx="4" fill="#bfe9ff" fill-opacity=".18" stroke="#c9b48a" stroke-width="3"/><path d="M424 176l20-12M424 196l34-24" stroke="#fff" stroke-width="3" opacity=".35"/><circle cx="484" cy="222" r="6" fill="#d63a2f" class="glow-pulse"/></g>' +
        '<g data-if="kasten"><path d="M414 160l-40 10v120l40-10Z" fill="#bfe9ff" fill-opacity=".2" stroke="#c9b48a" stroke-width="3"/><circle cx="484" cy="222" r="6" fill="#5ee6a8"/></g>') +
      // Rundes Fenster mit Sturm
      hs('fenster', 'Rundes Fenster',
        '<circle cx="640" cy="220" r="112" fill="url(#rs-brass)" filter="url(#rs-sh)"/><g clip-path="url(#rs-win)">' + seaGlimpse(540, 120, 200, 200, p) +
        (function () { var r = rng(5), s = ''; for (var i = 0; i < 16; i++) s += '<path d="M' + (550 + r() * 180).toFixed(0) + ' ' + (130 + r() * 170).toFixed(0) + 'l-5 18" stroke="#9fc4e8" stroke-width="2" opacity=".6"/>'; return s; })() + '</g>' +
        '<circle cx="640" cy="220" r="96" fill="none" stroke="#6b3d08" stroke-width="4"/><path d="M544 220h192M640 124v192" stroke="url(#rs-brass)" stroke-width="8"/>' +
        '<g fill="#6b3d08">' + [0, 45, 90, 135, 180, 225, 270, 315].map(function (d) { var a = d * Math.PI / 180; return '<circle cx="' + (640 + Math.cos(a) * 104).toFixed(0) + '" cy="' + (220 + Math.sin(a) * 104).toFixed(0) + '" r="4"/>'; }).join('') + '</g>') +
      // Regal mit Logbuch und Buddelschiff
      '<path d="M800 150h290" stroke="url(#rs-wood)" stroke-width="16" pointer-events="none"/><path d="M820 158v20M1070 158v20" stroke="#2a1a0e" stroke-width="6" pointer-events="none"/>' +
      '<g pointer-events="none"><g transform="translate(830 76)"><rect width="22" height="70" fill="#2b5fb3"/><rect x="24" y="8" width="18" height="62" fill="#3fa65c"/><rect x="44" y="4" width="24" height="66" fill="#c9b48a"/></g>' +
      '<g transform="translate(960 110)"><ellipse cx="50" cy="22" rx="54" ry="20" fill="#bfe9ff" fill-opacity=".25" stroke="#c9e4f0" stroke-width="3"/><path d="M100 22h18" stroke="#8a5a32" stroke-width="10"/><path d="M20 30h50l-8 6H28Z" fill="#7a3a1a"/><path d="M44 30V8l16 20ZM40 30V12l-12 16Z" fill="#f4f1ea"/></g></g>' +
      hs('regal', 'Rotes Logbuch im Regal', '<g transform="rotate(8 920 110)"><rect x="904" y="70" width="34" height="78" rx="3" fill="#b8403a" stroke="#5a1a12" stroke-width="2"/><path d="M908 84h26M908 132h26" stroke="#f2c230" stroke-width="3"/></g>') +
      // Funkgerät auf dem Tisch
      '<g pointer-events="none"><rect x="800" y="440" width="300" height="18" rx="4" fill="url(#rs-wood)"/><path d="M820 458v108M1080 458v108" stroke="#3a2414" stroke-width="14"/></g>' +
      hs('funk', 'Funkgerät mit Morsetaste',
        '<g filter="url(#rs-sh)"><rect x="820" y="300" width="200" height="140" rx="12" fill="#4a5a4a" stroke="#1a221a" stroke-width="4"/></g>' +
        '<rect x="836" y="316" width="100" height="60" rx="6" fill="#0e2a1a" stroke="#1a221a" stroke-width="3"/>' +
        '<path d="M844 346q10-14 20 0t20 0 20 0 20 0" stroke="#5ee6a8" stroke-width="3" fill="none" class="flicker"/>' +
        '<circle cx="970" cy="340" r="22" fill="#2a2f38" stroke="#0e1116" stroke-width="3"/><path d="M970 340l12-12" stroke="#c9b48a" stroke-width="4" stroke-linecap="round"/>' +
        '<g fill="#2a2f38"><circle cx="852" cy="410" r="10"/><circle cx="884" cy="410" r="10"/></g><circle cx="1000" cy="410" r="7" fill="' + (f.radio ? '#5ee6a8' : '#d63a2f') + '" class="glow-pulse"/>' +
        '<path d="M960 300l40-60" stroke="#2a2f38" stroke-width="4"/><circle cx="1000" cy="240" r="5" fill="#d63a2f"/>' +
        '<g transform="translate(1040 420)"><rect x="-6" y="0" width="60" height="16" rx="4" fill="url(#rs-wood)"/><path d="M4 2l36-12" stroke="url(#rs-brass)" stroke-width="7" stroke-linecap="round"/><circle cx="42" cy="-12" r="8" fill="#1a1a1a"/></g>') +
      // Boden
      '<rect y="566" width="1200" height="234" fill="url(#rs-floor)" pointer-events="none"/><g stroke="#3a2414" stroke-width="3" opacity=".5" pointer-events="none">' + (function () { var s = ''; for (var x = -200; x < 1400; x += 90) s += '<path d="M' + (600 + (x - 600) * 0.55) + ' 566L' + x + ' 800"/>'; return s; })() + '</g>' +
      '<ellipse cx="600" cy="700" rx="300" ry="60" fill="#7a2a2a" opacity=".5" pointer-events="none"/><ellipse cx="600" cy="700" rx="260" ry="46" fill="none" stroke="#c9b48a" stroke-width="4" stroke-dasharray="10 8" opacity=".5" pointer-events="none"/>' +
      // Kartentisch
      hs('kartentisch', 'Kartentisch mit Seekarte und Kompass',
        '<g filter="url(#rs-sh)"><path d="M440 500h340l30 70H410Z" fill="url(#rs-wood)" stroke="#2a1a0e" stroke-width="3"/><path d="M410 570h400v18H410Z" fill="#3a2414"/><path d="M430 588v110M790 588v110" stroke="#3a2414" stroke-width="16"/></g>' +
        '<path d="M460 506h300l20 56H440Z" fill="#cfe0e8"/><path d="M480 520c40 10 60-6 90 8s50 26 90 10 40 4 70 0" stroke="#c9b48a" stroke-width="10" fill="none"/><path d="M520 540l40-14 50 10 60-8" stroke="#d63a2f" stroke-width="3" stroke-dasharray="6 5" fill="none"/>' +
        '<ellipse cx="720" cy="548" rx="34" ry="14" fill="url(#rs-brass)"/><ellipse cx="720" cy="546" rx="26" ry="10" fill="#f4f1ea"/><path d="M710 550l20-8" stroke="#d63a2f" stroke-width="3"/>' +
        '<g data-if="drawerS"><path d="M560 588h120v24H560Z" fill="#6a4426" stroke="#2a1a0e" stroke-width="2"/><rect x="574" y="590" width="40" height="8" fill="#f4f1ea"/></g>') +
      // Sessel mit Mia
      hs('mia', 'Katze Mia im Sessel',
        '<g filter="url(#rs-sh)"><path d="M930 800V600c0-50 40-70 120-70s120 20 120 70v200Z" fill="url(#rs-chair)"/><path d="M910 650c0-30 40-30 40 0v150h-40ZM1150 650c0-30 40-30 40 0v150h-40Z" fill="#8a2a24"/><path d="M950 700h200v100H950Z" fill="#9a302a"/></g>' +
        '<g transform="translate(1050 680)"><ellipse rx="70" ry="34" fill="#3a3a44"/><ellipse cx="-56" cy="-14" rx="30" ry="26" fill="#3a3a44"/><path d="M-78-34l6-22 12 16ZM-50-38l10-18 6 20Z" fill="#3a3a44"/>' +
        '<path d="M-68-14c4 3 8 3 12 0M-50-14c4 3 8 3 12 0" stroke="#c9b48a" stroke-width="2.5" stroke-linecap="round" fill="none"/><path d="M-60-4l4 3 4-3" stroke="#e8a0a0" stroke-width="2" fill="none"/>' +
        '<g class="cat-tail"><path d="M64 0c30 10 30 40 6 40" stroke="#3a3a44" stroke-width="16" stroke-linecap="round" fill="none"/></g>' +
        '<g class="zzz" fill="#f4f1ea" font-family="Nunito, sans-serif" font-weight="900"><text x="-30" y="-56" font-size="20">z</text><text x="-14" y="-78" font-size="26">Z</text></g></g>') +
      hs('napf', 'Fressnapf',
        '<ellipse cx="860" cy="736" rx="56" ry="16" fill="#000" opacity=".3"/><path d="M806 712h108l-10 26H816Z" fill="#3b78e7" stroke="#1d3f86" stroke-width="3"/><ellipse cx="860" cy="712" rx="54" ry="10" fill="#c97a3a"/>' +
        '<text x="860" y="733" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="900" font-size="15" fill="#fff">MIA</text>') +
      '<rect width="1200" height="800" fill="url(#rs-vig)" pointer-events="none"/></svg>';
  }

  /* Ansicht: Kartentisch von oben mit Kompass */
  var NEEDLE_LBL = ['N', 'NO', 'O', 'SO', 'S', 'SW', 'W', 'NW'];
  function needleIdx() { return S.p.needle == null ? (S.p.needle = 4) : S.p.needle; }
  function viewKarte() {
    var defs = '<linearGradient id="vk-wood" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7a4a26"/><stop offset="1" stop-color="#3a200d"/></linearGradient>' +
      '<linearGradient id="vk-sea" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d6e8ef"/><stop offset="1" stop-color="#a9c9d8"/></linearGradient>' +
      '<linearGradient id="vk-brass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe9b0"/><stop offset=".45" stop-color="#d09a2e"/><stop offset="1" stop-color="#6b3d08"/></linearGradient>' +
      '<radialGradient id="vk-face" cx=".45" cy=".4" r=".7"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#e6d3a8"/></radialGradient>';
    var cx = 850, cy = 380, R = 190, open = S.f.drawerS;
    var marks = '';
    NEEDLE_LBL.forEach(function (l, i) {
      var a = (i * 45 - 90) * Math.PI / 180, x = cx + Math.cos(a) * (R - 34), y = cy + Math.sin(a) * (R - 34);
      marks += '<text x="' + x.toFixed(0) + '" y="' + (y + 10).toFixed(0) + '" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-weight="800" font-size="' + (i % 2 ? 24 : 32) + '" fill="' + (i === 0 ? '#c8402f' : '#3a200d') + '">' + l + '</text>';
    });
    for (var t = 0; t < 72; t++) { var a = t * 5 * Math.PI / 180; marks += '<path d="M' + (cx + Math.cos(a) * (R - 8)).toFixed(1) + ' ' + (cy + Math.sin(a) * (R - 8)).toFixed(1) + 'L' + (cx + Math.cos(a) * (R - (t % 9 ? 16 : 24))).toFixed(1) + ' ' + (cy + Math.sin(a) * (R - (t % 9 ? 16 : 24))).toFixed(1) + '" stroke="#6b3d08" stroke-width="2"/>'; }
    return vOpen('Kartentisch von oben', defs) +
      '<rect width="1200" height="800" fill="url(#vk-wood)"/>' + woodGrain(5, 1200, 800, '#2a1408') +
      // Seekarte
      '<g filter="url(#v-sh)" pointer-events="none"><rect x="70" y="80" width="1000" height="600" rx="6" fill="url(#vk-sea)" transform="rotate(-2 570 380)"/></g>' +
      '<g transform="rotate(-2 570 380)" pointer-events="none">' +
      '<path d="M70 80h260c-20 80 30 120 10 200s-60 120-40 220c10 60-40 120-60 180H70Z" fill="#e9d9b0" stroke="#8a6a3a" stroke-width="3"/>' +
      '<path d="M480 160c40-30 90-20 100 20s-30 60-70 50-50-40-30-70ZM560 560c30-20 70-10 70 20s-40 40-60 30-30-30-10-50Z" fill="#e9d9b0" stroke="#8a6a3a" stroke-width="3"/>' +
      '<g stroke="#8aa9b8" stroke-width="2" fill="none" opacity=".7">' + (function () { var s = ''; for (var i = 0; i < 8; i++) s += '<path d="M' + (360 + i * 20) + ' 100c' + (40 - i * 4) + ' 120 ' + (-30 + i * 2) + ' 300 10 560"/>'; return s; })() + '</g>' +
      '<path d="M300 380C400 360 520 320 640 250" stroke="#c8402f" stroke-width="4" stroke-dasharray="12 10" fill="none"/>' +
      '<g transform="translate(640 250) rotate(-30)"><path d="M-20 6h40l-6 8h-28Z" fill="#c8402f"/><path d="M0 6v-24l14 22Z" fill="#fff"/></g>' +
      '<g transform="translate(300 380)"><path d="M-8 0-5-30h10L8 0Z" fill="#fff" stroke="#3a200d" stroke-width="2"/><path d="M-6-10h12M-5-20h10" stroke="#c8402f" stroke-width="4"/><path d="M5-30 60-48v24Z" fill="#ffe3a1" opacity=".7"/></g>' +
      '<text x="120" y="640" font-family="Fraunces, Georgia, serif" font-style="italic" font-size="26" fill="#6b4a2a">Möwenfels</text>' +
      '<text x="600" y="130" font-family="Fraunces, Georgia, serif" font-style="italic" font-size="22" fill="#4a6a7a">Hafen →</text>' +
      '<g transform="translate(200 200)" opacity=".7"><circle r="40" fill="none" stroke="#6b4a2a" stroke-width="2"/><path d="M0-48 6-6 0 0-6-6ZM0 48 6 6 0 0-6 6Z" fill="#6b4a2a"/><text y="-54" text-anchor="middle" font-size="18" font-weight="900" fill="#6b4a2a" font-family="Nunito, sans-serif">N</text></g></g>' +
      // Kompass
      '<circle cx="' + (cx + 8) + '" cy="' + (cy + 14) + '" r="' + (R + 26) + '" fill="#000" opacity=".4" filter="url(#v-soft)" pointer-events="none"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + (R + 22) + '" fill="url(#vk-brass)" stroke="#5a3408" stroke-width="4" pointer-events="none"/>' +
      hsx('rose', 'Kompassrose – tippe die Nadel an oder zieh sie', '<circle cx="' + cx + '" cy="' + cy + '" r="' + R + '" fill="url(#vk-face)" stroke="#6b3d08" stroke-width="3"/>' + marks, 'bg') +
      hsx('nadel', 'Kompassnadel – antippen zum Drehen, oder ziehen', '<g transform="translate(' + cx + ' ' + cy + ')"><g class="needle-rot"' + rotAttr(needleIdx() * 45) + '>' +
        '<circle r="150" fill="transparent"/><path d="M0-150 18 0H-18Z" fill="#c8402f" stroke="#5a1a12" stroke-width="3" stroke-linejoin="round"/><path d="M0 150 18 0H-18Z" fill="#e8e4dc" stroke="#6b6458" stroke-width="3" stroke-linejoin="round"/>' +
        '<path d="M-3-120 4-20" stroke="#fff" stroke-width="3" opacity=".5"/></g></g>', 'needle', ' data-drag="needle"') +
      '<circle cx="' + cx + '" cy="' + cy + '" r="18" fill="url(#vk-brass)" stroke="#5a3408" stroke-width="3" pointer-events="none"/>' +
      '<path d="M' + (cx - 130) + ' ' + (cy - 110) + 'a170 170 0 0 1 80 -60" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity=".3" pointer-events="none"/>' +
      // Schublade an der Tischkante
      '<rect x="160" y="700" width="520" height="100" fill="#3a200d" pointer-events="none"/>' +
      hsx('lade', 'Schublade im Kartentisch', open ?
        '<rect x="200" y="640" width="440" height="160" rx="6" fill="#6a4426" stroke="#2a1408" stroke-width="4"/><rect x="214" y="654" width="412" height="146" fill="#2a1408"/>' +
        (S.notes.indexOf('morse') < 0 ? '<g transform="rotate(-4 420 720)"><rect x="300" y="664" width="240" height="120" rx="4" fill="#fbf3df"/><text x="420" y="700" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="900" font-size="22" fill="#3b2a1a">MORSE</text><text x="420" y="740" text-anchor="middle" font-size="26" fill="#3b2a1a" font-family="Nunito, sans-serif">A ·— E · I ··</text></g>' : '') :
        '<rect x="200" y="716" width="440" height="84" rx="6" fill="#6a4426" stroke="#2a1408" stroke-width="4"/><rect x="380" y="740" width="80" height="16" rx="8" fill="url(#vk-brass)"/>') +
      vClose();
  }
  function setNeedle(k) {
    S.p.needle = ((k % 8) + 8) % 8; save();
    rotTo($('#stage [data-hs="nadel"] .needle-rot'), S.p.needle * 45);
    tone(800 + S.p.needle * 40, 0.05, 'triangle', 0.06);
    if (S.p.needle === 1 && !S.f.drawerS) {
      S.f.drawerS = true; save(); playing = false;
      setTimeout(function () { sfx.open(); renderRoom(null); playing = true; say('Nordost! Klick – unten springt die Schublade des Kartentisches auf. Darin liegt ein Blatt.'); }, 450);
    } else say('Die Nadel zeigt nach ' + ['Norden', 'Nordosten', 'Osten', 'Südosten', 'Süden', 'Südwesten', 'Westen', 'Nordwesten'][S.p.needle] + '.');
  }

  /* Minispiel: Funkgerät (Morsen) */
  var MORSE = { A: '.-', E: '.', I: '..', L: '.-..', M: '--', O: '---', S: '...', T: '-', N: '-.', K: '-.-', R: '.-.', U: '..-', D: '-..', H: '....' };
  var MORSE_WORD = 'MIA';
  function morseRadio() {
    var done = [], cur = '';
    var html = '<div class="pz"><p>Ein altes Funkgerät mit Morsetaste. Ein Zettel klebt daran: „Erst das Passwort funken, dann öffnet sich mein Schlüsselkasten. – F.“</p>' +
      '<div class="mo-screen" aria-live="polite"><div class="mo-letters"></div><div class="mo-cur"></div></div>' +
      '<div class="mo-keys"><button class="pz-btn mo-k" type="button" data-mo="." data-focus aria-label="Kurz"><span class="mo-dot"></span><small>kurz</small></button>' +
      '<button class="pz-btn mo-k" type="button" data-mo="-" aria-label="Lang"><span class="mo-dash"></span><small>lang</small></button>' +
      '<button class="pz-btn mo-k" type="button" data-mo="next" aria-label="Buchstabe fertig"><svg class="i"><use href="#i-right"/></svg><small>Buchstabe fertig</small></button></div>' +
      '<div class="mo-row"><button class="btn small" type="button" data-mo="clr"><svg class="i"><use href="#i-restart"/></svg><span>Löschen</span></button>' +
      '<button class="btn small primary" type="button" data-mo="send"><svg class="i"><use href="#i-sound"/></svg><span>Senden</span></button></div>' +
      pzHelpHtml() + '<div class="pz-status" aria-live="polite"></div></div>';
    function dec(c) { for (var k in MORSE) if (MORSE[k] === c) return k; return '?'; }
    function paint(b) {
      $('.mo-letters', b).innerHTML = done.map(function (c) { return '<span><b>' + dec(c) + '</b><small>' + c.replace(/\./g, '·').replace(/-/g, '—') + '</small></span>'; }).join('') || '<em>Noch nichts gefunkt</em>';
      $('.mo-cur', b).textContent = cur ? cur.replace(/\./g, '·').replace(/-/g, '—') : '';
    }
    openModal('Funkgerät', html, {
      onOpen: function (b) {
        paint(b);
        pzHelp(b, 'morse', 'Funkgeräte sprechen in Morsezeichen: kurze und lange Töne. Welcher Buchstabe wie klingt, steht auf der Morsetabelle – sie liegt in der Schublade vom Kartentisch. Und das Passwort? Frida nennt es „der Name meiner Mitbewohnerin“. Wer schläft denn da im Sessel?', function () {
          var all = done.concat(cur ? [cur] : []), target = MORSE_WORD.split('').map(function (L) { return MORSE[L]; });
          for (var i = 0; i < all.length; i++) {
            var want = target[i];
            if (want == null || (i < done.length ? all[i] !== want : want.indexOf(all[i]) !== 0)) return { node: $('[data-mo="clr"]', b), text: 'Da stimmt etwas nicht – lösch und fang neu an.' };
          }
          if (cur && cur === target[done.length]) return { node: $('[data-mo="next"]', b), text: 'Buchstabe ' + MORSE_WORD[done.length] + ' ist fertig.' };
          if (done.length >= target.length) return { node: $('[data-mo="send"]', b), text: 'Jetzt senden!' };
          var nx = target[done.length][cur.length];
          return { node: $('[data-mo="' + nx + '"]', b), text: 'Für ' + MORSE_WORD[done.length] + ': als Nächstes ' + (nx === '.' ? 'kurz' : 'lang') + '.' };
        });
        b.addEventListener('click', function (e) {
          var k = e.target.closest('[data-mo]'); if (!k || k.disabled) return;
          var v = k.getAttribute('data-mo');
          if (v === '.' || v === '-') { if (cur.length < 5) cur += v; tone(720, v === '.' ? 0.09 : 0.28, 'sine', 0.1); status(''); }
          else if (v === 'next') { if (cur) { done.push(cur); cur = ''; sfx.click(); } }
          else if (v === 'clr') { done = []; cur = ''; sfx.click(); status(''); }
          else if (v === 'send') {
            if (cur) { done.push(cur); cur = ''; }
            var word = done.map(dec).join('');
            if (word === MORSE_WORD) {
              paint(b);
              solved('„… hier Seestern, hört ihr uns? …“ – und klick! Der Schlüsselkasten springt auf.', function () {
                S.f.radio = true; S.f.kasten = true; save(); update(); sfx.open();
                say('Kapitän Ole meldet sich aus dem Sturm! Gleichzeitig springt die Glastür vom Schlüsselkasten auf.');
              });
              return;
            }
            wrong(word ? 'Gesendet: „' + word + '“ – das Funkgerät rauscht nur.' : 'Du hast noch nichts gemorst.');
            done = []; cur = '';
          }
          paint(b);
        });
        b.addEventListener('keydown', function (e) {
          var m = { '.': '.', '-': '-', Backspace: 'clr' }[e.key];
          if (m) { var k = $('[data-mo="' + m + '"]', b); if (k) { e.preventDefault(); k.click(); } }
        });
      }
    });
  }

  /* ---------- Raum 9: Maschinenraum ---------- */
  var RIVETS = [5, 8, 3];
  function roomM() {
    var p = 'rm-', f = S.f, run = !!f.running;
    var plates = '';
    for (var y = 0; y < 566; y += 140) for (var x = 0; x < 1200; x += 200) {
      plates += '<rect x="' + x + '" y="' + y + '" width="200" height="140" fill="none" stroke="#0e1612" stroke-width="3"/>';
      plates += '<g fill="#5a6a62" opacity=".6"><circle cx="' + (x + 12) + '" cy="' + (y + 12) + '" r="3"/><circle cx="' + (x + 188) + '" cy="' + (y + 12) + '" r="3"/><circle cx="' + (x + 12) + '" cy="' + (y + 128) + '" r="3"/><circle cx="' + (x + 188) + '" cy="' + (y + 128) + '" r="3"/></g>';
    }
    var pp = S.p.pipes || PIPE_START;
    return '<svg class="scene enter" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid meet" aria-label="Maschinenraum"><defs>' +
      '<linearGradient id="rm-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a2420"/><stop offset="1" stop-color="#34443c"/></linearGradient>' +
      '<linearGradient id="rm-iron" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8a929e"/><stop offset=".5" stop-color="#4a525e"/><stop offset="1" stop-color="#22272e"/></linearGradient>' +
      '<linearGradient id="rm-tank" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3a2a1a"/><stop offset=".35" stop-color="#a0704a"/><stop offset=".6" stop-color="#7a4a2a"/><stop offset="1" stop-color="#2a1a0e"/></linearGradient>' +
      '<linearGradient id="rm-brass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe9b0"/><stop offset=".45" stop-color="#d09a2e"/><stop offset="1" stop-color="#6b3d08"/></linearGradient>' +
      '<linearGradient id="rm-green" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a7a5a"/><stop offset="1" stop-color="#1a4030"/></linearGradient>' +
      '<radialGradient id="rm-lamp" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffd27a" stop-opacity=".4"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient>' +
      '<pattern id="rm-grate" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="#1e2622"/><path d="M0 12h24M12 0v24" stroke="#3a4840" stroke-width="5"/></pattern>' +
      vig(p) + filters(p) + '</defs>' +
      '<g class="hs bg" data-hs="wandM"><rect width="1200" height="566" fill="url(#rm-wall)"/>' + plates + '</g>' +
      '<ellipse cx="600" cy="250" rx="500" ry="300" fill="url(#rm-lamp)" pointer-events="none"/>' +
      // Deckenluke mit Leiter
      '<rect x="520" y="0" width="160" height="34" fill="' + (f.doorM ? '#fff3c4' : '#0e1612') + '" pointer-events="none"/>' +
      '<g data-if="doorM" pointer-events="none"><rect x="520" y="0" width="160" height="34" fill="#fff3c4"/><path d="M560 34v532M640 34v532" stroke="url(#rm-iron)" stroke-width="10"/><g stroke="url(#rm-iron)" stroke-width="7">' + (function () { var s = ''; for (var y = 70; y < 560; y += 50) s += '<path d="M560 ' + y + 'h80"/>'; return s; })() + '</g></g>' +
      // Großes Uhrwerk (hinten Mitte) mit Welle nach oben
      '<g pointer-events="none" opacity=".95"><path d="M600 34v200" stroke="url(#rm-iron)" stroke-width="26" data-if="!doorM"/>' +
      '<g transform="translate(600 250)"><g class="' + (run ? 'spin' : '') + '"><path d="' + gearD(0, 0, 110, 92, 22) + '" fill="url(#rm-brass)" stroke="#6b3d08" stroke-width="3"/><circle r="70" fill="none" stroke="#8a560f" stroke-width="5"/><circle r="22" fill="#3b4350"/></g></g>' +
      '<g transform="translate(756 300)"><g class="' + (run ? 'spin' : '') + '" style="animation-direction:reverse;animation-duration:3s"><path d="' + gearD(0, 0, 56, 44, 14) + '" fill="url(#rm-brass)" stroke="#6b3d08" stroke-width="3"/><circle r="14" fill="#3b4350"/></g></g>' +
      '<g transform="translate(470 330)"><g class="' + (run ? 'spin' : '') + '" style="animation-direction:reverse;animation-duration:4s"><path d="' + gearD(0, 0, 44, 34, 12) + '" fill="url(#rm-brass)" stroke="#6b3d08" stroke-width="3"/><circle r="10" fill="#3b4350"/></g></g></g>' +
      // Kessel / Öltank links
      hs('kessel', 'Großer Öltank mit Nieten',
        '<g filter="url(#rm-sh)"><rect x="60" y="150" width="230" height="410" rx="60" fill="url(#rm-tank)" stroke="#1a0e06" stroke-width="4"/></g>' +
        RIVETS.map(function (n, r) { var y = 230 + r * 120, s = ''; for (var i = 0; i < n; i++) s += '<circle cx="' + (80 + (190 / (n + 1)) * (i + 1)).toFixed(0) + '" cy="' + y + '" r="6" fill="url(#rm-brass)" stroke="#3a200d" stroke-width="1.5"/>'; return '<path d="M62 ' + y + 'h226" stroke="#2a1a0e" stroke-width="10" opacity=".5"/>' + s; }).join('') +
        '<circle cx="175" cy="186" r="24" fill="#f4f1ea" stroke="url(#rm-brass)" stroke-width="6"/><path d="M175 186l12-10" stroke="#c8402f" stroke-width="3"/>' +
        '<text x="175" y="545" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="900" font-size="22" fill="#f2c230" opacity=".8">ÖL</text>') +
      // Rohrwand
      hs('rohre', 'Wand mit drehbaren Rohrstücken',
        '<g filter="url(#rm-sh)"><rect x="320" y="370" width="230" height="180" rx="10" fill="#14201a" stroke="url(#rm-iron)" stroke-width="6"/></g>' +
        '<g transform="translate(330 380) scale(.52)">' + pipeGrid(pp, true) + '</g>' +
        '<path d="M290 420h40" stroke="' + (f.oil ? '#e0b44a' : 'url(#rm-iron)') + '" stroke-width="16"/><path d="M540 460h220" stroke="' + (f.oil ? '#e0b44a' : 'url(#rm-iron)') + '" stroke-width="16"/>') +
      // Motor rechts
      hs('motor', 'Motor mit Schwungrad',
        '<g filter="url(#rm-sh)"><rect x="760" y="400" width="200" height="160" rx="16" fill="url(#rm-green)" stroke="#0e1612" stroke-width="4"/></g>' +
        '<g fill="url(#rm-iron)"><rect x="780" y="380" width="30" height="24" rx="4"/><rect x="830" y="380" width="30" height="24" rx="4"/><rect x="880" y="380" width="30" height="24" rx="4"/></g>' +
        '<g transform="translate(860 470)"><g class="' + (run ? 'spin' : '') + '" style="animation-duration:1.2s"><circle r="50" fill="#22272e" stroke="url(#rm-iron)" stroke-width="10"/><path d="M-50 0h100M0-50v100" stroke="url(#rm-iron)" stroke-width="8"/></g><circle r="12" fill="url(#rm-brass)"/></g>' +
        '<g data-if="belt"><path d="M836 422 740 270M884 518 772 330" stroke="#1a1d22" stroke-width="12" stroke-linecap="round"/></g>' +
        '<g data-if="!belt"><path d="M812 432c-20-20-30-40-20-60" stroke="#f2c230" stroke-width="3" stroke-dasharray="6 6" fill="none"/></g>' +
        '<g class="' + (run ? 'bubble' : '') + '" opacity="' + (run ? 1 : 0) + '"><circle cx="800" cy="370" r="8" fill="#9aa4b2" opacity=".5"/></g>') +
      // Hauptschalter
      hs('hebel', 'Hauptschalter',
        '<rect x="1000" y="250" width="80" height="170" rx="10" fill="url(#rm-iron)" stroke="#1b2028" stroke-width="3" filter="url(#rm-sh)"/><rect x="1030" y="270" width="20" height="130" rx="10" fill="#14171c"/>' +
        '<text x="1040" y="244" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="900" font-size="16" fill="#c9b48a">AN</text><text x="1040" y="444" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="900" font-size="16" fill="#c9b48a">AUS</text>' +
        '<g class="lever-rot" style="transform-origin:1040px 335px;transform:rotate(' + (run ? -40 : 40) + 'deg)"><path d="M1040 335V250" stroke="#c8402f" stroke-width="12" stroke-linecap="round"/><circle cx="1040" cy="246" r="16" fill="#d63a2f" stroke="#5a1a12" stroke-width="3"/></g><circle cx="1040" cy="335" r="12" fill="url(#rm-brass)"/>') +
      // Wartungsplan
      hs('plan', 'Wartungsplan an der Wand',
        '<g transform="rotate(3 1130 180)"><rect x="1090" y="110" width="90" height="120" fill="#fbf3df" stroke="#c9b48a" stroke-width="2"/><circle cx="1135" cy="116" r="5" fill="#c8402f"/>' +
        '<g stroke="#8a7a6a" stroke-width="3"><path d="M1100 140h70M1100 156h56M1100 172h64M1100 188h40"/></g><g fill="#8a7a6a"><circle cx="1110" cy="210" r="4"/><circle cx="1124" cy="210" r="4"/><circle cx="1138" cy="210" r="4"/></g></g>') +
      // Boden
      '<rect y="566" width="1200" height="234" fill="url(#rm-grate)" pointer-events="none"/><rect y="560" width="1200" height="10" fill="#0e1612" pointer-events="none"/>' +
      '<ellipse cx="300" cy="700" rx="120" ry="20" fill="#000" opacity=".5" pointer-events="none"/><ellipse cx="300" cy="700" rx="60" ry="10" fill="#e0b44a" opacity=".25" pointer-events="none"/>' +
      // Werkzeugkiste
      hs('werkzeugkiste', 'Werkzeugkiste mit Zahlenschloss',
        '<g filter="url(#rm-sh)"><rect x="980" y="620" width="190" height="100" rx="10" fill="#c8402f" stroke="#5a1a12" stroke-width="4"/><path d="M980 650h190" stroke="#5a1a12" stroke-width="4"/>' +
        '<path d="M1040 620v-20h70v20" stroke="url(#rm-iron)" stroke-width="10" fill="none"/></g>' +
        '<g data-if="!box"><rect x="1040" y="660" width="70" height="34" rx="6" fill="url(#rm-brass)" stroke="#6b3d08" stroke-width="2"/><g fill="#2a1a0e"><rect x="1048" y="668" width="14" height="18" rx="2"/><rect x="1068" y="668" width="14" height="18" rx="2"/><rect x="1088" y="668" width="14" height="18" rx="2"/></g></g>' +
        '<g data-if="box"><path d="M980 620l14-40h162l14 40" fill="#a8302a" stroke="#5a1a12" stroke-width="4"/></g>') +
      '<rect width="1200" height="800" fill="url(#rm-vig)" pointer-events="none"/></svg>';
  }

  /* Ansicht: Kessel ganz nah – Nieten zählen (antippen markiert sie mit Kreide) */
  function viewKessel() {
    var defs = '<linearGradient id="vq-tank" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3a2a1a"/><stop offset=".35" stop-color="#b0805a"/><stop offset=".6" stop-color="#8a5a32"/><stop offset="1" stop-color="#2a1a0e"/></linearGradient>' +
      '<radialGradient id="vq-rivet" cx=".35" cy=".3" r=".7"><stop offset="0" stop-color="#fff0c0"/><stop offset=".5" stop-color="#c8891f"/><stop offset="1" stop-color="#5a3408"/></radialGradient>' +
      '<linearGradient id="vq-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a2420"/><stop offset="1" stop-color="#34443c"/></linearGradient>';
    var mk = S.p.marks || (S.p.marks = {}), s = '';
    RIVETS.forEach(function (n, r) {
      var y = 220 + r * 190;
      s += '<path d="M160 ' + y + 'h880" stroke="#2a1a0e" stroke-width="26" opacity=".45" pointer-events="none"/><path d="M160 ' + (y - 10) + 'h880" stroke="#d8a878" stroke-width="3" opacity=".35" pointer-events="none"/>';
      for (var i = 0; i < n; i++) {
        var x = 160 + (880 / (n + 1)) * (i + 1), id = r + '' + i, on = !!mk[id];
        s += hsx('niete-' + (r * 10 + i), 'Niete in Reihe ' + (r + 1) + ' – antippen markiert sie', '<circle cx="' + x.toFixed(0) + '" cy="' + y + '" r="34" fill="transparent"/><circle cx="' + x.toFixed(0) + '" cy="' + (y + 4) + '" r="20" fill="#000" opacity=".35"/><circle cx="' + x.toFixed(0) + '" cy="' + y + '" r="19" fill="url(#vq-rivet)" stroke="#3a200d" stroke-width="2"/>' +
          '<g class="chalk" opacity="' + (on ? 1 : 0) + '"><path d="M' + (x - 14).toFixed(0) + ' ' + (y - 26) + 'l14 10 18-26" stroke="#f4f1ea" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" fill="none"/></g>', 'rivet');
      }
    });
    return vOpen('Öltank ganz nah', defs) + '<rect width="1200" height="800" fill="url(#vq-wall)"/>' +
      '<g filter="url(#v-sh)" pointer-events="none"><rect x="120" y="60" width="960" height="720" rx="120" fill="url(#vq-tank)"/></g>' +
      '<g pointer-events="none"><rect x="470" y="96" width="260" height="60" rx="8" fill="url(#vq-rivet)" opacity=".85"/><text x="600" y="136" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-weight="800" font-size="30" fill="#3a200d">MÖWENFELS 1887</text></g>' +
      s +
      '<g pointer-events="none" font-family="Nunito, sans-serif" font-weight="900" font-size="26" fill="#f4f1ea" opacity=".8"><text x="1070" y="228" text-anchor="end">oben</text><text x="1070" y="418" text-anchor="end">Mitte</text><text x="1070" y="608" text-anchor="end">unten</text></g>' +
      '<path d="M220 120c-40 60-50 200-40 360" stroke="#fff" stroke-width="14" stroke-linecap="round" opacity=".12" pointer-events="none"/>' +
      vClose();
  }

  /* Minispiel: Rohre drehen (3×4). Bits: N=1, O=2, S=4, W=8 */
  var PIPE_PATH = [[0, 0, 10], [0, 1, 12], [1, 1, 5], [2, 1, 3], [2, 2, 9], [1, 2, 6], [1, 3, 10]];
  var PIPE_BASE = [10, 12, 3, 10, 14, 5, 6, 10, 3, 3, 9, 10]; // Grundform je Feld (Zeile für Zeile)
  var PIPE_START = [1, 2, 0, 1, 1, 1, 3, 0, 2, 1, 2, 1];       // Startdrehung je Feld
  function rotMask(m, n) { for (var i = 0; i < ((n % 4) + 4) % 4; i++) m = ((m << 1) | (m >> 3)) & 15; return m; }
  function pipeMask(k, rot) { return rotMask(PIPE_BASE[k], rot[k]); }
  function pipeFlow(rot) {
    // vom Tank links (Zeile 0, Spalte 0 von Westen) dem Öl folgen
    var seen = {}, q = [], out = false;
    if (pipeMask(0, rot) & 8) { q.push(0); seen[0] = 1; }
    while (q.length) {
      var k = q.shift(), r = Math.floor(k / 4), c = k % 4, m = pipeMask(k, rot);
      if (k === 7 && (m & 2)) out = true;
      [[1, -1, 0, 4], [2, 0, 1, 8], [4, 1, 0, 1], [8, 0, -1, 2]].forEach(function (d) {
        if (!(m & d[0])) return;
        var rr = r + d[1], cc = c + d[2]; if (rr < 0 || rr > 2 || cc < 0 || cc > 3) return;
        var kk = rr * 4 + cc; if (seen[kk] || !(pipeMask(kk, rot) & d[3])) return;
        seen[kk] = 1; q.push(kk);
      });
    }
    return { seen: seen, out: out };
  }
  function pipeTile(m, oil) {
    var c = oil ? '#e0b44a' : '#8a929e', s = '<svg viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" rx="10" fill="#1e2a24"/>';
    [[1, 'M50 50V-2'], [2, 'M50 50H102'], [4, 'M50 50V102'], [8, 'M50 50H-2']].forEach(function (d) {
      if (m & d[0]) s += '<path d="' + d[1] + '" stroke="#14171c" stroke-width="30"/><path d="' + d[1] + '" stroke="' + c + '" stroke-width="20"/><path d="' + d[1] + '" stroke="#fff" stroke-width="4" opacity=".25" transform="translate(-5 -5)"/>';
    });
    return s + '<circle cx="50" cy="50" r="16" fill="' + c + '" stroke="#14171c" stroke-width="5"/></svg>';
  }
  function pipeGrid(rot, mini) {
    var fl = pipeFlow(rot), s = '';
    for (var k = 0; k < 12; k++) {
      var x = (k % 4) * 104, y = Math.floor(k / 4) * 104;
      s += '<g transform="translate(' + x + ' ' + y + ')"><g transform="rotate(' + rot[k] * 90 + ' 50 50)">' + pipeTile(PIPE_BASE[k], !!fl.seen[k]).replace('<svg viewBox="0 0 100 100" aria-hidden="true">', '').replace('</svg>', '') + '</g></g>';
    }
    return s;
  }
  function pipesPuzzle() {
    var rot = S.p.pipes || (S.p.pipes = PIPE_START.slice());
    var html = '<div class="pz"><p>Das Öl soll vom Tank (links) zum Motor (rechts) fließen. Tippe ein Rohrstück an, um es zu drehen.</p>' +
      '<div class="pipes"><span class="pipe-in" aria-hidden="true">Tank</span><div class="pipe-grid"></div><span class="pipe-out" aria-hidden="true">Motor</span></div>' +
      pzHelpHtml(true) + '<div class="pz-status" aria-live="polite"></div></div>';
    function paint(b, focusK) {
      var fl = pipeFlow(rot), g = $('.pipe-grid', b), h = '';
      for (var k = 0; k < 12; k++) h += '<button type="button" class="pipe" data-p="' + k + '" aria-label="Rohr ' + (k + 1) + (fl.seen[k] ? ', Öl fließt' : '') + '"><span style="transform:rotate(' + (S.p.pipesA ? S.p.pipesA[k] : rot[k]) * 90 + 'deg)">' + pipeTile(PIPE_BASE[k], !!fl.seen[k]) + '</span></button>';
      g.innerHTML = h;
      $('.pipe-in', b).classList.add('oil'); $('.pipe-out', b).classList.toggle('oil', fl.out);
      if (focusK != null) { var n = $('[data-p="' + focusK + '"]', b); if (n) n.focus(); }
      return fl;
    }
    openModal('Rohrwand', html, {
      onOpen: function (b) {
        if (!S.p.pipesA) S.p.pipesA = rot.slice();
        paint(b);
        pzReset(b, function () { S.p.pipes = rot = PIPE_START.slice(); S.p.pipesA = rot.slice(); paint(b); renderRoom(null); });
        pzHelp(b, 'pipes', 'Das Öl fließt nur durch Rohre, die sich berühren. Fang links beim Tank an: Welches Rohr muss als Erstes nach links zeigen? Dann folge dem Weg Stück für Stück bis zum Motor rechts in der mittleren Reihe.', function () {
          for (var i = 0; i < PIPE_PATH.length; i++) {
            var P = PIPE_PATH[i], k = P[0] * 4 + P[1];
            if (pipeMask(k, rot) !== P[2]) {
              var n = 0; while (n < 4 && rotMask(PIPE_BASE[k], rot[k] + n) !== P[2]) n++;
              return { node: $('[data-p="' + k + '"]', b), text: 'Dreh dieses Rohr noch ' + n + '-mal.' };
            }
          }
          return null;
        });
        b.addEventListener('click', function (e) {
          var n = e.target.closest('[data-p]'); if (!n || n.disabled) return;
          var k = +n.getAttribute('data-p');
          rot[k] = (rot[k] + 1) % 4; S.p.pipesA[k]++; save();
          tone(260 + k * 20, 0.06, 'triangle', 0.08);
          var sp = $('span', n); if (sp) sp.style.transform = 'rotate(' + S.p.pipesA[k] * 90 + 'deg)';
          setTimeout(function () {
            var fl = paint(b, k);
            if (fl.out && !S.f.oil) solved('Gluck, gluck – das Öl fließt bis zum Motor!', function () { S.f.oil = true; save(); renderRoom(null); sfx.water(); say('Durch die Rohre gluckert Öl zum Motor. Er ist bereit – fast.'); });
          }, 180);
        });
      }
    });
  }

  /* ---------- Raum 10: Laternenraum ---------- */
  var DOSE_SYMS = ['anker', 'fisch', 'welle', 'muschel', 'stern'];
  var PANE_SYM = ['fisch', 'anker', 'muschel'];
  var PANES = [[110, 90, 300, 380], [450, 60, 300, 410], [790, 90, 300, 380]];
  function soot(i, p) {
    var P = PANES[i], w = S.p.wipe && S.p.wipe[i] || [], done = S.f['pane' + i];
    if (done) return '';
    var m = '<mask id="' + p + 'm' + i + '"><rect x="' + P[0] + '" y="' + P[1] + '" width="' + P[2] + '" height="' + P[3] + '" fill="#fff"/><g class="wipe-holes" fill="#000">';
    for (var k = 0; k < 48; k++) if (w[k]) { var cx = P[0] + (k % 8 + 0.5) * P[2] / 8, cy = P[1] + (Math.floor(k / 8) + 0.5) * P[3] / 6; m += '<circle cx="' + cx.toFixed(0) + '" cy="' + cy.toFixed(0) + '" r="' + (P[2] / 8 * 0.85).toFixed(0) + '"/>'; }
    m += '</g></mask>';
    return '<defs>' + m + '</defs><rect class="soot" x="' + P[0] + '" y="' + P[1] + '" width="' + P[2] + '" height="' + P[3] + '" fill="url(#' + p + 'soot)" mask="url(#' + p + 'm' + i + ')"/>';
  }
  function sootDefs(p) {
    return '<pattern id="' + p + 'soot" width="160" height="160" patternUnits="userSpaceOnUse"><rect width="160" height="160" fill="#2e2822"/>' +
      (function () { var r = rng(31), s = ''; for (var i = 0; i < 26; i++) s += '<ellipse cx="' + (r() * 160).toFixed(0) + '" cy="' + (r() * 160).toFixed(0) + '" rx="' + (10 + r() * 26).toFixed(0) + '" ry="' + (6 + r() * 14).toFixed(0) + '" fill="' + (r() > 0.5 ? '#1c1814' : '#4a4036') + '" opacity=".35"/>'; return s; })() +
      '<path d="M10 30c30-6 60 8 90 0M40 110c30-8 70 6 110-2" stroke="#5a4e40" stroke-width="3" fill="none" opacity=".3"/></pattern>';
  }
  function etch(i) {
    var P = PANES[i];
    return '<g opacity=".85">' + sym(PANE_SYM[i], P[0] + P[2] - 50, P[1] + P[3] - 50, 2.6, '#e6f4ff', 2) + '</g>';
  }
  function roomL() {
    var p = 'rl-', f = S.f, lit = !!f.lit;
    var panes = '';
    PANES.forEach(function (P, i) {
      panes += '<rect x="' + P[0] + '" y="' + P[1] + '" width="' + P[2] + '" height="' + P[3] + '" fill="url(#' + p + 'night)"/>' +
        '<rect x="' + P[0] + '" y="' + (P[1] + P[3] * 0.62) + '" width="' + P[2] + '" height="' + P[3] * 0.38 + '" fill="#0e2038"/>' +
        '<g stroke="#4a76a0" stroke-width="2" fill="none" opacity=".6">' + [0.7, 0.8, 0.9].map(function (q) { return '<path d="M' + (P[0] + 20) + ' ' + (P[1] + P[3] * q) + 'q20 -8 40 0t40 0 40 0 40 0 40 0 40 0"/>'; }).join('') + '</g>' +
        (i === 2 ? '<g class="bob"><circle cx="' + (P[0] + 120) + '" cy="' + (P[1] + P[3] * 0.6) + '" r="5" fill="#ffe3a1"/><circle cx="' + (P[0] + 140) + '" cy="' + (P[1] + P[3] * 0.6) + '" r="4" fill="#d63a2f"/></g>' : '') +
        '<rect x="' + P[0] + '" y="' + P[1] + '" width="' + P[2] + '" height="' + P[3] + '" fill="#e6f0ff" class="lightning" opacity="0"/>' +
        (f['pane' + i] ? etch(i) : '') + soot(i, p);
    });
    return '<svg class="scene enter" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid meet" aria-label="Laternenraum"><defs>' +
      '<linearGradient id="rl-night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a1020"/><stop offset="1" stop-color="#2a3c5a"/></linearGradient>' +
      '<linearGradient id="rl-iron" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5a626e"/><stop offset=".5" stop-color="#2a2f38"/><stop offset="1" stop-color="#14171c"/></linearGradient>' +
      '<linearGradient id="rl-brass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe9b0"/><stop offset=".45" stop-color="#d09a2e"/><stop offset="1" stop-color="#6b3d08"/></linearGradient>' +
      '<radialGradient id="rl-lens" cx=".5" cy=".45" r=".6"><stop offset="0" stop-color="' + (lit ? '#fffbe8' : '#d8eef8') + '" stop-opacity=".9"/><stop offset=".6" stop-color="' + (lit ? '#ffd27a' : '#8ab8d0') + '" stop-opacity=".5"/><stop offset="1" stop-color="#3a5a70" stop-opacity=".3"/></radialGradient>' +
      '<radialGradient id="rl-glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff3c4" stop-opacity=".9"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></radialGradient>' +
      sootDefs(p) + vig(p) + filters(p) + '</defs>' +
      '<g class="hs bg" data-hs="wandL"><rect width="1200" height="800" fill="#14171c"/></g>' +
      hs('scheiben', 'Fensterscheiben rundherum', panes +
        '<g fill="none" stroke="url(#rl-iron)" stroke-width="22">' + PANES.map(function (P) { return '<rect x="' + P[0] + '" y="' + P[1] + '" width="' + P[2] + '" height="' + P[3] + '"/>'; }).join('') + '</g>') +
      '<path d="M0 40h1200" stroke="url(#rl-iron)" stroke-width="40" pointer-events="none"/>' +
      (lit ? '<circle cx="600" cy="320" r="420" fill="url(#rl-glow)" pointer-events="none" class="glow-pulse"/>' : '') +
      // Große Linse
      hs('lampe', 'Große Linse mit der Lampe',
        '<g filter="url(#rl-sh)"><path d="M470 520 490 140h220l20 380Z" fill="url(#rl-lens)" stroke="url(#rl-brass)" stroke-width="8"/></g>' +
        '<g stroke="url(#rl-brass)" stroke-width="5" fill="none" opacity=".85">' + [180, 230, 280, 330, 380, 430, 480].map(function (y) { return '<path d="M' + (488 - (y - 140) * 0.05) + ' ' + y + 'q112 -18 224 0"/>'; }).join('') + '</g>' +
        '<g stroke="#fff" stroke-width="4" opacity=".5"><path d="M520 170v320M540 170v320"/></g>' +
        '<rect x="572" y="290" width="56" height="90" rx="10" fill="#2a2f38" stroke="#14171c" stroke-width="3"/>' +
        '<g data-if="mantle"><path d="M582 300h36l4 54c0 10-10 16-22 16s-22-6-22-16Z" fill="' + (lit ? '#fffbe8' : '#fbf7ec') + '"/>' + (lit ? '<circle cx="600" cy="330" r="60" fill="url(#rl-glow)"/>' : '') + '</g>' +
        '<g data-if="!mantle"><path d="M590 300v20M610 300v20" stroke="#8a929e" stroke-width="4"/></g>' +
        '<path d="M450 520h300l20 50H430Z" fill="url(#rl-iron)" stroke="#0e1116" stroke-width="3"/>') +
      hs('zettelL', 'Zettel am Sockel der Linse',
        '<g transform="rotate(-6 640 548)"><rect x="606" y="528" width="76" height="42" fill="#fff47a" stroke="#c9b048" stroke-width="2"/><path d="M614 542h30M650 542h6M662 542h6M674 542h4M614 556h40" stroke="#6a5a1a" stroke-width="4" stroke-linecap="round"/></g>') +
      // Boden: Gitter + Geländer
      '<rect y="580" width="1200" height="220" fill="#1e2226" pointer-events="none"/><g stroke="#2e343c" stroke-width="5" pointer-events="none">' + (function () { var s = ''; for (var x = 0; x < 1200; x += 30) s += '<path d="M' + x + ' 580v220"/>'; return s; })() + '</g>' +
      '<path d="M0 560h1200" stroke="url(#rl-brass)" stroke-width="10" pointer-events="none"/>' +
      // Werkzeugtasche
      hs('tasche', 'Fridas Werkzeugtasche',
        '<g filter="url(#rl-sh)"><path d="M90 700c0-50 20-70 90-70s90 20 90 70v40H90Z" fill="#6a4426" stroke="#2a1408" stroke-width="4"/><path d="M130 640c0-40 100-40 100 0" stroke="#3a200d" stroke-width="10" fill="none"/></g>' +
        '<path d="M100 690h160" stroke="#2a1408" stroke-width="4"/><rect x="168" y="680" width="24" height="18" rx="3" fill="url(#rl-brass)"/>' +
        '<g data-if="!tuchTaken"><path d="M210 640l30-20 20 30-26 14Z" fill="#3b78e7" stroke="#1d3f86" stroke-width="2"/></g>') +
      // Dose im Regal
      '<path d="M270 548h170" stroke="url(#rl-brass)" stroke-width="10" pointer-events="none"/><path d="M290 552v14M420 552v14" stroke="#14171c" stroke-width="6" pointer-events="none"/>' +
      hs('dose', 'Ersatzteil-Dose mit Symbolrädern',
        '<g filter="url(#rl-sh)"><rect x="295" y="460" width="120" height="86" rx="12" fill="#2b5fb3" stroke="#14306a" stroke-width="3"/><ellipse cx="355" cy="460" rx="60" ry="12" fill="#3b78e7" stroke="#14306a" stroke-width="3"/></g>' +
        '<g data-if="!dose">' + [0, 1, 2].map(function (i) { return '<rect x="' + (311 + i * 30) + '" y="486" width="26" height="34" rx="4" fill="#f4f1ea"/>'; }).join('') + '</g>' +
        '<g data-if="dose"><ellipse cx="395" cy="442" rx="56" ry="12" fill="#3b78e7" stroke="#14306a" stroke-width="3" transform="rotate(-20 395 442)"/></g>') +
      // Schaltpult
      hs('pultL', 'Schaltpult für das Leuchtfeuer',
        '<g filter="url(#rl-sh)"><path d="M820 640h300l-20 120H840Z" fill="url(#rl-iron)" stroke="#0e1116" stroke-width="3"/><path d="M820 640h300l-30-40H850Z" fill="#3a3f48" stroke="#0e1116" stroke-width="3"/></g>' +
        [0, 1, 2, 3].map(function (i) { var v = (S.p.seq || [0, 0, 0, 0])[i]; return '<rect x="' + (872 + i * 52) + '" y="608" width="36' + '" height="22" rx="4" fill="' + (v ? '#f2c230' : '#8a929e') + '"/>'; }).join('') +
        '<circle cx="1060" cy="700" r="20" fill="' + (lit ? '#5ee6a8' : '#d63a2f') + '" stroke="#5a1a12" stroke-width="3"/>') +
      '<rect width="1200" height="800" fill="url(#rl-vig)" pointer-events="none"/></svg>';
  }

  /* Ansicht: Fenster putzen (wischen) */
  function viewFenster() {
    var p = 'vf-', defs = '<linearGradient id="vf-night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a1020"/><stop offset="1" stop-color="#2a3c5a"/></linearGradient>' +
      '<linearGradient id="vf-iron" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5a626e"/><stop offset=".5" stop-color="#2a2f38"/><stop offset="1" stop-color="#14171c"/></linearGradient>' + sootDefs(p);
    var s = vOpen('Fensterscheiben', defs) + '<rect width="1200" height="800" fill="#14171c"/>';
    PANES.forEach(function (P, i) {
      s += '<rect x="' + P[0] + '" y="' + P[1] + '" width="' + P[2] + '" height="' + P[3] + '" fill="url(#vf-night)"/>' +
        '<rect x="' + P[0] + '" y="' + (P[1] + P[3] * 0.6) + '" width="' + P[2] + '" height="' + P[3] * 0.4 + '" fill="#0e2038"/>' +
        (function () { var r = rng(i + 3), w = ''; for (var k = 0; k < 14; k++) w += '<path d="M' + (P[0] + r() * P[2]).toFixed(0) + ' ' + (P[1] + P[3] * (0.65 + r() * 0.3)).toFixed(0) + 'q12 -7 24 0t24 0" stroke="#4a76a0" stroke-width="3" fill="none" opacity=".7"/>'; return w; })() +
        (i === 2 ? '<g><circle cx="' + (P[0] + 150) + '" cy="' + (P[1] + P[3] * 0.58) + '" r="8" fill="#ffe3a1" class="glow-pulse"/><circle cx="' + (P[0] + 176) + '" cy="' + (P[1] + P[3] * 0.58) + '" r="6" fill="#d63a2f"/></g>' : '') +
        etch(i) +
        hsx('pane-' + i, 'Scheibe ' + (i + 1) + ' – mit dem Finger darüber wischen', '<g class="pane-soot">' + soot(i, p) + '</g><rect x="' + P[0] + '" y="' + P[1] + '" width="' + P[2] + '" height="' + P[3] + '" fill="transparent"/>', 'pane', ' data-drag="wipe"');
    });
    s += '<g fill="none" stroke="url(#vf-iron)" stroke-width="26" pointer-events="none">' + PANES.map(function (P) { return '<rect x="' + P[0] + '" y="' + P[1] + '" width="' + P[2] + '" height="' + P[3] + '"/>'; }).join('') + '</g>';
    s += '<path d="M0 640h1200" stroke="url(#vf-iron)" stroke-width="30" pointer-events="none"/>';
    return s + vClose();
  }
  function wipeAt(i, x, y) {
    if (S.f['pane' + i]) return;
    var P = PANES[i], w = S.p.wipe || (S.p.wipe = [[], [], []]), arr = w[i];
    var cx = Math.floor((x - P[0]) / (P[2] / 8)), cy = Math.floor((y - P[1]) / (P[3] / 6));
    var added = false;
    for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) {
      if (Math.abs(dx) + Math.abs(dy) > 1) continue;
      var gx = cx + dx, gy = cy + dy; if (gx < 0 || gx > 7 || gy < 0 || gy > 5) continue;
      var k = gy * 8 + gx; if (!arr[k]) { arr[k] = 1; added = true; }
    }
    var holes = $('#stage [data-hs="pane-' + i + '"] .wipe-holes');
    if (holes) holes.insertAdjacentHTML('beforeend', '<circle cx="' + x.toFixed(0) + '" cy="' + y.toFixed(0) + '" r="46"/>');
    if (added && Math.random() < 0.3) tone(2000 + Math.random() * 800, 0.03, 'sine', 0.012);
    var n = 0; for (var q = 0; q < 48; q++) if (arr[q]) n++;
    if (n >= 40) {
      S.f['pane' + i] = true; save();
      var g = $('#stage [data-hs="pane-' + i + '"] .pane-soot'); if (g) { g.style.transition = 'opacity .6s'; g.style.opacity = '0'; }
      sfx.ok();
      say('Blitzblank! In die Scheibe ist ein Zeichen geritzt: ' + SYM_NAME[PANE_SYM[i]] + '.');
      if (S.f.pane0 && S.f.pane1 && S.f.pane2 && !S.f.clean) {
        S.f.clean = true; addNote('scheiben'); save();
        setTimeout(function () { say('Alle drei Scheiben sind sauber. Die Zeichen, von links: Fisch, Anker, Muschel. Notiert. Und da draußen … sind das Schiffslichter?'); }, 1300);
      }
    }
  }

  /* Minispiel: Schaltpult (Kennung einstellen) */
  var KENNUNG = [1, 0, 0, 1]; // 1 = lang, 0 = kurz
  function sequencer() {
    var seq = S.p.seq || (S.p.seq = [0, 0, 0, 0]);
    var html = '<div class="pz"><p>Vier Schalter für das Blinkmuster des Leuchtfeuers. Jeder Schalter steht auf <strong>kurz</strong> oder <strong>lang</strong>.</p>' +
      '<div class="seq-row">' + [0, 1, 2, 3].map(function (i) { return '<button type="button" class="pz-btn seq-sw" data-q="' + i + '"' + (i === 0 ? ' data-focus' : '') + '></button>'; }).join('') + '</div>' +
      '<div class="seq-lamp" aria-hidden="true"><span></span></div>' +
      '<div class="mo-row"><button class="btn small" type="button" data-test><svg class="i"><use href="#i-eye"/></svg><span>Probelauf</span></button>' +
      '<button class="btn small primary" type="button" data-fire><svg class="i"><use href="#i-bulb"/></svg><span>Leuchtfeuer zünden</span></button></div>' +
      pzHelpHtml(true) + '<div class="pz-status" aria-live="polite"></div></div>';
    var busy = false;
    function paint(b) { $$('.seq-sw', b).forEach(function (n, i) { n.innerHTML = '<span class="' + (seq[i] ? 'mo-dash' : 'mo-dot') + '"></span><small>' + (seq[i] ? 'lang' : 'kurz') + '</small>'; n.classList.toggle('long', !!seq[i]); n.setAttribute('aria-label', 'Schalter ' + (i + 1) + ': ' + (seq[i] ? 'lang' : 'kurz')); }); }
    function blink(b, then) {
      busy = true; var lamp = $('.seq-lamp', b), t = 0;
      seq.forEach(function (v) {
        var d = v ? 900 : 300;
        setTimeout(function () { lamp.classList.add('on'); tone(520, d / 1000, 'sine', 0.06); }, t);
        setTimeout(function () { lamp.classList.remove('on'); }, t + d);
        t += d + 350;
      });
      setTimeout(function () { busy = false; if (then) then(); }, t + 100);
    }
    openModal('Schaltpult', html, {
      onOpen: function (b) {
        paint(b);
        pzReset(b, function () { if (busy) return; S.p.seq = seq = [0, 0, 0, 0]; paint(b); syncPult(); });
        pzHelp(b, 'seq', 'Jeder Leuchtturm blinkt in seinem eigenen Muster – das nennt man Kennung. So erkennen Schiffe, welcher Leuchtturm es ist. Frida hat die Kennung vom Möwenfels aufgeschrieben: Schau dir den gelben Zettel an der Linse an.', function () {
          for (var i = 0; i < 4; i++) if (seq[i] !== KENNUNG[i]) return { node: $('[data-q="' + i + '"]', b), text: 'Schalter ' + (i + 1) + ' muss auf ' + (KENNUNG[i] ? 'lang' : 'kurz') + '.' };
          if (!S.f.mantle) return { text: 'Das Muster stimmt! Aber in der Lampe fehlt noch der Glühstrumpf.' };
          return { node: $('[data-fire]', b), text: 'Alles bereit – zünden!' };
        });
        b.addEventListener('click', function (e) {
          if (busy) return;
          var q = e.target.closest('[data-q]');
          if (q && !q.disabled) { var i = +q.getAttribute('data-q'); seq[i] = seq[i] ? 0 : 1; save(); sfx.sw(); paint(b); status(''); syncPult(); return; }
          if (e.target.closest('[data-test]')) { status('Probelauf …'); blink(b, function () { status(''); }); return; }
          if (e.target.closest('[data-fire]')) {
            if (!S.f.mantle) { wrong('Die Lampe hat keinen Glühstrumpf – ohne ihn bleibt sie dunkel.'); return; }
            blink(b, function () {
              if (seq.join() === KENNUNG.join()) solved('Lang – kurz – kurz – lang! Das Leuchtfeuer brennt!', function () { S.f.lit = true; save(); renderRoom(null); openDoor('lit'); });
              else wrong('Das Licht blinkt – aber das ist nicht die Kennung vom Möwenfels. Die Seestern antwortet nicht.');
            });
          }
        });
      }
    });
  }
  function syncPult() { var g = $('#stage [data-hs="pultL"]'); if (g && S.view == null) renderRoom(null); }

  /* ================= Raum-Definitionen ================= */
  var ROOMS = [
    {
      key: 'arbeit', name: 'Arbeitszimmer', svg: room1, act: function (id, n) { act1(id, n); },
      intro: 'Die Tür ist hinter dir ins Schloss gefallen. Das Arbeitszimmer des Professors riecht nach Papier und Tinte. Irgendwo hier muss der Weg nach draußen versteckt sein.',
      next: 'Weiter ins Labor',
      views: { desk: { name: 'Schreibtisch', from: 'tisch', svg: viewDesk, intro: 'Du beugst dich über den Schreibtisch. Papiere liegen kreuz und quer – du kannst sie mit dem Finger zur Seite schieben.' } }
    },
    {
      key: 'labor', name: 'Gewächshaus-Labor', svg: room2, act: function (id, n) { act2(id, n); },
      intro: 'Ein Labor voller Pflanzen, Kolben und Rohre. Eine schwere Stahltür führt weiter – daneben brummt eine Maschine.',
      next: 'Weiter in die Küche',
      views: { sink: { name: 'Spüle', from: 'hahn', svg: viewSink, intro: 'Du schaust von oben in die Spüle: zwei Wasserhähne, ein Stöpsel an der Kette – und eine Quietscheente.' } }
    },
    {
      key: 'kueche', name: 'Küche', svg: roomK, act: function (id, n) { actK(id, n); },
      intro: 'Die Küche des Professors. Auf dem Herd steht ein Topf, der Kühlschrank ist mit einem Buchstabenschloss gesichert. Die Tür hat ein großes Schlüsselloch.',
      next: 'Weiter in die Werkstatt',
      views: { stove: { name: 'Herd', from: 'herd', svg: viewStove, intro: 'Der Herd von oben: vier Platten, vier Drehknöpfe und ein roter Zündknopf. Tippe die Knöpfe an, um sie zu drehen.' } }
    },
    {
      key: 'werk', name: 'Werkstatt', svg: roomW, act: function (id, n) { actW(id, n); },
      intro: 'Eine Werkstatt im Halbdunkel – der Strom ist ausgefallen. Die Panzertür öffnet sich nur, wenn ein Laserstrahl ihren Sensor trifft.',
      next: 'Weiter in die Uhrenkammer',
      views: {
        fuse: { name: 'Sicherungskasten', from: 'kasten', svg: viewFuse, intro: 'Der Kasten ist offen. Vier Buchsen mit Symbolen, vier lose Stecker. Zieh einen Stecker in eine Buchse – oder tippe erst den Stecker und dann die Buchse an.' },
        lasertable: { name: 'Lasertisch', from: 'laser', svg: viewLaser, intro: 'Der Lasertisch von oben. Tippe einen Spiegel an, um ihn zu drehen.' }
      }
    },
    {
      key: 'uhr', name: 'Uhrenkammer', svg: roomU, act: function (id, n) { actU(id, n); },
      intro: 'Ein Raum voller tickender Uhren. Eine riesige Wanduhr beherrscht die Wand – aber sie steht still.',
      next: 'Weiter in die Sternwarte',
      views: { dial: { name: 'Zifferblatt', from: 'uhrgross', svg: viewDial, intro: 'Ganz nah vor dem Zifferblatt. Zieh die Zeiger mit dem Finger – oder tippe einen Zeiger an und dann auf eine Zahl.' } }
    },
    {
      key: 'stern', name: 'Sternwarte', svg: room3, act: function (id, n) { act3(id, n); },
      intro: 'Eine Sternwarte unter einer Kuppel. Durch den Spalt funkeln Sterne. Die runde Luke an der Wand ist der letzte Ausgang.',
      next: null,
      views: { scope: { name: 'Fernrohr', from: 'teleskop', svg: viewScope, intro: 'Du schaust durchs Fernrohr. Zieh den Himmel herum, um dich umzusehen.' } }
    },
    {
      key: 'boot', name: 'Bootshaus', svg: roomB, act: function (id, n) { actB(id, n); },
      intro: 'Durch eine Seitentür schlüpfst du ins Bootshaus am Fuß des Leuchtturms. Der Sturm rüttelt an den Brettern. Das Tor zum Turm ist heruntergelassen – es hängt an einer Seilwinde.',
      views: { winde: { name: 'Seilwinde', from: 'winde', svg: viewWinde, intro: 'Die Winde ganz nah. Pack den Kurbelgriff und zieh ihn im Kreis herum – oder tippe ihn immer wieder an.' } }
    },
    {
      key: 'stube', name: 'Wärterstube', svg: roomS, act: function (id, n) { actS(id, n); },
      intro: 'Fridas gemütliche Stube: Ofen, Teekessel, ein Sessel mit schlafender Katze. Die Tür zur Treppe nach oben ist mit einem Vorhängeschloss gesichert.',
      views: { karte: { name: 'Kartentisch', from: 'kartentisch', svg: viewKarte, intro: 'Der Kartentisch von oben. Die Kompassnadel lässt sich drehen – tippe sie an oder zieh sie herum.' } }
    },
    {
      key: 'masch', name: 'Maschinenraum', svg: roomM, act: function (id, n) { actM(id, n); },
      intro: 'Der Maschinenraum. Ein riesiges Zahnrad treibt die Linse ganz oben an – aber alles steht still. Die Luke nach oben öffnet sich erst, wenn die Maschine läuft.',
      views: { kessel: { name: 'Öltank', from: 'kessel', svg: viewKessel, intro: 'Der Öltank ganz nah. Reihen voller Nieten – tippe eine Niete an, um sie mit Kreide abzuhaken.' } }
    },
    {
      key: 'laterne', name: 'Laternenraum', svg: roomL, act: function (id, n) { actL(id, n); },
      intro: 'Ganz oben! Die große Linse thront in der Mitte, rundherum Glas – aber die Scheiben sind schwarz vor Ruß, und die Lampe ist aus.',
      views: { fenster: { name: 'Fensterscheiben', from: 'scheiben', svg: viewFenster, intro: 'Mit dem Putztuch in der Hand. Wisch mit dem Finger über die rußigen Scheiben.' } }
    }
  ];

  /* ================= Häuser ================= */
  var HOUSES = [
    { key: 'haus', name: 'Das Erfinderhaus', short: 'Erfinderhaus', first: 0, count: 6 },
    { key: 'turm', name: 'Der Leuchtturm', short: 'Leuchtturm', first: 6, count: 4 }
  ];
  function houseOf(i) { for (var h = HOUSES.length - 1; h >= 0; h--) if (i >= HOUSES[h].first) return h; return 0; }
  function localNo(i) { return i - HOUSES[houseOf(i)].first + 1; }
  function levelLabel(i) { return HOUSES[houseOf(i)].short + ', Level ' + localNo(i); }
  function houseStats(h) {
    var H = HOUSES[h], L = levelStats(), s = 0, d = 0;
    for (var i = H.first; i < H.first + H.count; i++) if (L[i]) { s += L[i].s; d++; }
    return { stars: s, done: d };
  }

  /* ================= DOM ================= */
  var el = {
    hud: $('#hud'), stage: $('#stage'), bottom: $('#bottom'), narrator: $('#narrator'), inv: $('#inv'),
    title: $('#titleScreen'), roomNo: $('#roomNo'), roomName: $('#roomName'), timer: $('#timer'),
    wrap: $('#modalWrap'), modal: $('#modal'), mTitle: $('#modalTitle'), mBody: $('#modalBody'), mClose: $('#modalClose'),
    toast: $('#toast'), fade: $('#fade'), notesBadge: $('#notesBadge')
  };
  document.body.insertAdjacentHTML('afterbegin', ITEM_DEFS);
  /* Material-Texturen: Rauschen, Holz, Stein, gebürstetes Metall, Putz – einmal erzeugt, überall als url(#tex-…) nutzbar */
  (function makeTex() {
    var out = {};
    function cv(w, h, fn) { var c = document.createElement('canvas'); c.width = w; c.height = h; var x = c.getContext('2d'); if (!x) return null; fn(x, w, h); return c.toDataURL('image/png'); }
    function R(a, b) { return a + Math.random() * (b - a); }
    try {
      out.grain = cv(220, 220, function (x, w, h) {
        var d = x.createImageData(w, h);
        for (var i = 0; i < d.data.length; i += 4) { var v = Math.random() < 0.5 ? 0 : 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = Math.random() * 26; }
        x.putImageData(d, 0, 0);
      });
      var woodFn = function (x, w, h) {
        for (var i = 0; i < 120; i++) {
          var y0 = R(0, h), a = R(0.04, 0.16), amp = R(1, 6), ph = R(0, 6.28), k = Math.round(R(1, 3));
          x.strokeStyle = Math.random() < 0.7 ? 'rgba(40,20,5,' + a + ')' : 'rgba(255,235,200,' + a * 0.8 + ')';
          x.lineWidth = R(0.6, 2.6); x.beginPath();
          for (var X = 0; X <= w; X += 8) { var y = y0 + Math.sin(X / w * Math.PI * 2 * k + ph) * amp; if (X) x.lineTo(X, y); else x.moveTo(X, y); }
          x.stroke();
        }
        for (var n = 0; n < 2; n++) {
          var cx = R(40, w - 40), cy = R(20, h - 20);
          for (var r = 2; r < 16; r += 2.2) { x.strokeStyle = 'rgba(50,25,5,' + (0.28 - r / 80) + ')'; x.lineWidth = 1.4; x.beginPath(); x.ellipse(cx, cy, r * 2.6, r, 0, 0, 7); x.stroke(); }
        }
      };
      out.wood = cv(480, 140, woodFn);
      out.stone = cv(260, 260, function (x, w, h) {
        for (var i = 0; i < 260; i++) {
          var cx = R(0, w), cy = R(0, h), r = R(4, 30), dark = Math.random() < 0.55;
          for (var ox = -w; ox <= w; ox += w) for (var oy = -h; oy <= h; oy += h) {
            var gr = x.createRadialGradient(cx + ox, cy + oy, 0, cx + ox, cy + oy, r);
            gr.addColorStop(0, dark ? 'rgba(0,0,0,.12)' : 'rgba(255,255,255,.10)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
            x.fillStyle = gr; x.fillRect(cx + ox - r, cy + oy - r, r * 2, r * 2);
          }
        }
        var d = x.getImageData(0, 0, w, h);
        for (var j = 0; j < d.data.length; j += 4) if (Math.random() < 0.18) { d.data[j + 3] = Math.max(d.data[j + 3], R(10, 50)); }
        x.putImageData(d, 0, 0);
      });
      out.brush = cv(300, 120, function (x, w, h) {
        for (var i = 0; i < 260; i++) { var y = R(0, h); x.strokeStyle = Math.random() < 0.5 ? 'rgba(255,255,255,' + R(0.04, 0.14) + ')' : 'rgba(0,0,0,' + R(0.03, 0.1) + ')'; x.lineWidth = R(0.4, 1.4); x.beginPath(); x.moveTo(0, y); x.lineTo(w, y + R(-1, 1)); x.stroke(); }
      });
      out.plaster = cv(300, 300, function (x, w, h) {
        for (var i = 0; i < 140; i++) {
          var cx = R(0, w), cy = R(0, h), r = R(20, 70);
          for (var ox = -w; ox <= w; ox += w) for (var oy = -h; oy <= h; oy += h) {
            var gr = x.createRadialGradient(cx + ox, cy + oy, 0, cx + ox, cy + oy, r);
            gr.addColorStop(0, Math.random() < 0.5 ? 'rgba(80,60,30,.05)' : 'rgba(255,255,255,.05)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
            x.fillStyle = gr; x.fillRect(cx + ox - r, cy + oy - r, r * 2, r * 2);
          }
        }
      });
      out.fabric = cv(80, 80, function (x, w, h) {
        for (var y = 0; y < h; y += 4) { x.fillStyle = 'rgba(0,0,0,.07)'; x.fillRect(0, y, w, 1.5); }
        for (var X = 0; X < w; X += 4) { x.fillStyle = 'rgba(255,255,255,.05)'; x.fillRect(X, 0, 1.5, h); }
      });
    } catch (err) { out = {}; }
    var pat = function (id, url, w, h, extra) { return url ? '<pattern id="tex-' + id + '" patternUnits="userSpaceOnUse" width="' + w + '" height="' + h + '"' + (extra || '') + '><image href="' + url + '" width="' + w + '" height="' + h + '"/></pattern>' : '<pattern id="tex-' + id + '" width="1" height="1"/>'; };
    document.body.insertAdjacentHTML('afterbegin', '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' +
      pat('grain', out.grain, 220, 220) + pat('wood', out.wood, 480, 140) + pat('woodv', out.wood, 480, 140, ' patternTransform="rotate(90)"') +
      pat('stone', out.stone, 260, 260) + pat('brush', out.brush, 300, 120) + pat('plaster', out.plaster, 300, 300) + pat('fabric', out.fabric, 80, 80) + '</defs></svg>');
  })();
  var GRAIN = '<rect class="tex-grain" width="1200" height="800" fill="url(#tex-grain)" pointer-events="none"/>';
  $('#titleArt').innerHTML = titleArt();

  /* ---------- Ausgabe ---------- */
  function say(t) {
    el.narrator.innerHTML = '<span class="nr-ic" aria-hidden="true"><svg class="i"><use href="#i-quill"/></svg></span><span class="nr-tx"></span>';
    $('.nr-tx', el.narrator).textContent = t;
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
    if (!silent) { sfx.pick(); toast(itemIcon(id) + '<span>Gefunden: ' + ITEMS[id].name + '</span>'); flyToInv(id); }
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
    if (COMBOS[pair]) { sel = null; renderInv(); COMBOS[pair](); return; }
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
  function renderRoom(mode) {
    var R = ROOMS[S.room], V = S.view && R.views ? R.views[S.view] : null;
    if (S.view && !V) S.view = null;
    var ae = document.activeElement, fid = ae && el.stage.contains(ae) && ae.getAttribute ? ae.getAttribute('data-hs') : null;
    var art = V ? V.svg() : R.svg();
    art = art.replace(/<\/svg>\s*$/, GRAIN + '</svg>');
    if (!V && R.walls && R.turn) art = art.replace(/<\/svg>\s*$/, turnUi(R) + '</svg>');
    el.stage.innerHTML = art +
      '<div class="stage-top">' + (V ? '<button class="view-back" type="button" data-back aria-label="Zurück in den Raum: ' + R.name + '"><span class="vb-ic"><svg class="i"><use href="#i-back"/></svg></span><span class="vb-tx"><small>Zurück zum</small>' + R.name + '</span></button>' : '') + '</div>' +
      '<p class="rotate-tip"><svg class="i"><use href="#i-phone"/></svg>Tipp: Handy quer halten für eine größere Ansicht</p>';
    el.narrator.classList.remove('flash');
    $('.stage-top', el.stage).appendChild(el.narrator);
    var sc = $('.scene', el.stage);
    if (sc) {
      sc.classList.remove('enter');
      if (mode === true || mode === 'enter') sc.classList.add('enter');
      else if (mode === 'view-in' || mode === 'view-out' || mode === 'turn-l' || mode === 'turn-r') sc.classList.add(mode);
    }
    el.roomNo.textContent = HOUSES[houseOf(S.room)].short + ' · Level ' + localNo(S.room) + ' / ' + HOUSES[houseOf(S.room)].count;
    var AR = R.walls ? areaOf(R, S.wall || 0) : null;
    el.roomName.textContent = V ? R.name + ' › ' + V.name : AR ? AR.name + (AR.walls.length > 1 ? ' › ' + R.wallNames[S.wall || 0] : '') : R.walls && R.wallNames ? R.name + ' › ' + R.wallNames[S.wall || 0] : R.name;
    update();
    if (fid) { var fn = $('#stage [data-hs="' + fid + '"]'); if (fn) fn.focus({ preventScroll: true }); }
  }

  /* ================= Modal ================= */
  var mOpts = {}, lastFocus = null;
  function openModal(title, html, o) {
    mOpts = o || {};
    lastFocus = document.activeElement;
    el.mTitle.textContent = title;
    var nb = document.createElement('div'); nb.className = 'modal-body'; nb.id = 'modalBody';
    el.mBody.parentNode.replaceChild(nb, el.mBody); el.mBody = nb; // frischer Bereich: keine alten Klick-Handler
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
      else if (S && S.view && playing) { leaveView(); e.preventDefault(); }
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

  /* ---------- Tipps direkt im Rätsel ----------
     Stufe 1: Erklärung / wo der Hinweis steckt. Stufe 2: nächster Zug wird markiert.
     Jede neue Stufe zählt als Tipp (kostet Sterne), weitere Züge zeigen ist dann frei. */
  function pzHelpHtml(reset, noTip) {
    return '<div class="pz-help"><div class="pz-hint" hidden></div><div class="pz-btns">' +
      (reset ? '<button class="btn small pz-reset" type="button" data-reset><svg class="i"><use href="#i-restart"/></svg><span>Von vorn</span></button>' : '') +
      (noTip ? '' : '<button class="btn small pz-tip" type="button" data-pztip><svg class="i"><use href="#i-bulb"/></svg><span>Tipp</span></button>') + '</div></div>';
  }
  /* Rätsel auf den Anfang zurücksetzen (Knopf „Von vorn“) */
  function pzReset(b, fn) {
    b.addEventListener('click', function (e) {
      var r = e.target.closest('[data-reset]'); if (!r || r.disabled) return;
      $$('.pz-glow', b).forEach(function (n) { n.classList.remove('pz-glow'); });
      fn(); save(); sfx.click(); status('Alles wieder wie am Anfang.');
    });
  }
  function pzHelp(b, key, idea, move) {
    var ph = S.p.ph || (S.p.ph = {}), box = $('.pz-hint', b), btn = $('[data-pztip]', b), lbl = $('span', btn);
    // Rätsel-Teile in einen Block fassen (Handy quer: links Rätsel, rechts Text und Tipp)
    var pz = $('.pz', b);
    if (pz && !$('.pz-main', pz)) {
      var main = document.createElement('div'); main.className = 'pz-main';
      Array.prototype.slice.call(pz.children).forEach(function (c) { if (!c.matches('p, .pz-help, .pz-status')) main.appendChild(c); });
      pz.insertBefore(main, $('.pz-help', pz));
    }
    function showIdea() { box.hidden = false; box.innerHTML = '<svg class="i"><use href="#i-bulb"/></svg><span>' + (typeof idea === 'function' ? idea() : idea) + '</span>'; }
    function label() { lbl.textContent = (ph[key] || 0) >= 1 ? 'Nächsten Zug zeigen' : 'Tipp'; }
    function clearGlow() { $$('.pz-glow', b).forEach(function (n) { n.classList.remove('pz-glow'); }); }
    if (ph[key] >= 1) showIdea();
    label();
    b.addEventListener('click', function (e) {
      if (!e.target.closest('[data-pztip]')) { if (!e.target.closest('.pz-help')) clearGlow(); return; }
      sfx.look();
      var st = ph[key] || 0;
      if (st === 0) { ph[key] = 1; S.h++; showIdea(); label(); save(); return; }
      if (st === 1) { ph[key] = 2; S.h++; save(); }
      clearGlow();
      var m = move();
      if (m && m.node) {
        void m.node.offsetWidth; m.node.classList.add('pz-glow');
        if (m.text) status(m.text, 'tipline');
        if (m.node.focus) m.node.focus({ preventScroll: true });
        if (m.node.scrollIntoView) m.node.scrollIntoView({ block: 'nearest', behavior: opts.calm ? 'auto' : 'smooth' });
      } else status(m && m.text ? m.text : 'Hier gibt es gerade nichts zu tun.', 'tipline');
    }, true);
  }
  /* Lichterfeld lösen: kleinste Menge an Lämpchen, die man antippen muss */
  function lightsPlan(L) {
    var best = null;
    for (var m = 0; m < 512; m++) {
      var x = L.slice(), cnt = 0;
      for (var i = 0; i < 9; i++) if (m >> i & 1) {
        cnt++; var r = Math.floor(i / 3), c = i % 3;
        [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { var rr = r + d[0], cc = c + d[1]; if (rr >= 0 && rr < 3 && cc >= 0 && cc < 3) x[rr * 3 + cc] ^= 1; });
      }
      if (x.every(function (v) { return v; }) && (!best || cnt < best.cnt)) best = { m: m, cnt: cnt };
    }
    if (!best) return [];
    var out = []; for (var k = 0; k < 9; k++) if (best.m >> k & 1) out.push(k);
    return out;
  }
  /* Schiebepuzzle lösen (IDA* mit Manhattan-Abstand) – liefert das Feld, das als Nächstes geschoben wird */
  function slideNext(sl) {
    var s = sl.slice(), path = [];
    function h() { var d = 0; for (var k = 0; k < 9; k++) { var t = s[k]; if (t !== 8) d += Math.abs(Math.floor(k / 3) - Math.floor(t / 3)) + Math.abs(k % 3 - t % 3); } return d; }
    function nbs(e) { var r = Math.floor(e / 3), c = e % 3, o = []; if (r > 0) o.push(e - 3); if (r < 2) o.push(e + 3); if (c > 0) o.push(e - 1); if (c < 2) o.push(e + 1); return o; }
    function dfs(g, bound, e, prev) {
      var f = g + h(); if (f > bound) return f; if (f === g) return -1; // h()==0 -> gelöst
      var min = Infinity, n = nbs(e);
      for (var i = 0; i < n.length; i++) {
        var k = n[i]; if (k === prev) continue;
        s[e] = s[k]; s[k] = 8; path.push(k);
        var t = dfs(g + 1, bound, k, e);
        if (t === -1) return -1;
        if (t < min) min = t;
        path.pop(); s[k] = s[e]; s[e] = 8;
      }
      return min;
    }
    var e0 = s.indexOf(8), bound = h();
    if (bound === 0) return -1;
    for (var it = 0; it < 40; it++) { var t = dfs(0, bound, e0, -1); if (t === -1) return path[0]; bound = t; }
    return -1;
  }

  /* ---------- Rätsel: Räder (Zahlen oder Symbole) ---------- */
  function wheels(o) {
    // o: {key, count, n, render(v), label(v), solution[], title, intro, done()}
    var pos = S.p[o.key] || (S.p[o.key] = (o.start ? o.start.slice() : new Array(o.count).fill(0)));
    if (o.faces) { o.render = null; }
    var R = function (i, v) { return o.faces ? o.faces[i](v) : o.render(v); };
    var LB = function (i, v) { return o.faces ? o.faces[i](v) : o.label(v); };
    var html = '<div class="pz">' + (o.intro ? '<p>' + o.intro + '</p>' : '') + '<div class="pz-row">';
    for (var i = 0; i < o.count; i++) {
      html += '<div class="wheel">' + (o.heads ? o.heads[i] : '') + '<button class="pz-btn" type="button" data-w="' + i + '" data-d="1" aria-label="Rad ' + (i + 1) + ' weiterdrehen"' + (i === 0 ? ' data-focus' : '') + '><svg class="i"><use href="#i-up"/></svg></button>' +
        '<div class="wheel-face' + (o.symbols ? ' sym' : '') + '" id="wf' + i + '" role="img" aria-label="Rad ' + (i + 1) + ': ' + LB(i, pos[i]) + '">' + R(i, pos[i]) + '</div>' +
        '<button class="pz-btn" type="button" data-w="' + i + '" data-d="-1" aria-label="Rad ' + (i + 1) + ' zurückdrehen"><svg class="i"><use href="#i-down"/></svg></button></div>';
    }
    html += '</div>' + pzHelpHtml(true, !o.idea) + '<div class="pz-status" aria-live="polite"></div></div>';
    openModal(o.title, html, {
      onOpen: function (b) {
        var start0 = o.start ? o.start.slice() : new Array(o.count).fill(0);
        pzReset(b, function () {
          for (var i = 0; i < o.count; i++) { pos[i] = start0[i]; var f = $('#wf' + i, b); f.innerHTML = R(i, pos[i]); f.setAttribute('aria-label', 'Rad ' + (i + 1) + ': ' + LB(i, pos[i])); }
          if (o.onTurn) o.onTurn();
        });
        if (o.idea) pzHelp(b, o.key, o.idea, function () {
          for (var i = 0; i < o.count; i++) if (pos[i] !== o.solution[i]) {
            var nn = o.ns ? o.ns[i] : o.n, fw = (o.solution[i] - pos[i] + nn) % nn, up = fw <= nn - fw;
            return { node: $('[data-w="' + i + '"][data-d="' + (up ? 1 : -1) + '"]', b), text: 'Dreh Rad ' + (i + 1) + ' ' + (up ? 'nach oben' : 'nach unten') + ' – noch ' + Math.min(fw, nn - fw) + '-mal.' };
          }
          return null;
        });
        b.addEventListener('click', function (e) {
          var btn = e.target.closest('[data-w]'); if (!btn || btn.disabled) return;
          var i = +btn.getAttribute('data-w'), d = +btn.getAttribute('data-d');
          var nn = o.ns ? o.ns[i] : o.n; pos[i] = (pos[i] + d + nn) % nn; save();
          var f = $('#wf' + i, b); f.innerHTML = R(i, pos[i]); f.setAttribute('aria-label', 'Rad ' + (i + 1) + ': ' + LB(i, pos[i]));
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
      pzHelpHtml() + '<div class="pz-status" aria-live="polite"></div></div>';
    function show(b) { $$('.kp-display span', b).forEach(function (s, i) { s.textContent = entry[i] || ''; }); }
    function check(b) {
      if (entry === '2815') { solved('Piep! Das Schloss klickt.', function () { openDoor('door1'); }); }
      else { wrong('Falscher Code.'); entry = ''; setTimeout(function () { show(b); }, 300); }
    }
    openModal('Tastenfeld', html, {
      onOpen: function (b) {
        pzHelp(b, 'keypad', 'Der Code steht irgendwo im Zimmer – aber unsichtbar. Unsichtbare Schrift wird mit violettem UV-Licht sichtbar, und zwar nur, wenn es dunkel ist.', function () {
          if (!S.f.uvRevealed) return { text: S.f.lightOff ? 'Leuchte mit der geladenen UV-Lampe auf die Wand über dem Schreibtisch.' : has('uvlampe2') ? 'Mach zuerst mit dem Schalter neben der Tür das Licht aus.' : 'Du brauchst zuerst eine funktionierende UV-Lampe.' };
          var code = '2815', ok = code.indexOf(entry) === 0;
          if (!ok) return { node: $('[data-k="C"]', b), text: 'Lösch die Eingabe zuerst.' };
          if (entry.length >= 4) return null;
          return { node: $('[data-k="' + code[entry.length] + '"]', b), text: 'Diese Taste als Nächstes.' };
        });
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
      pzHelpHtml(true) + '<div class="pz-status" aria-live="polite"></div></div>';
    function paint(b) { $$('.light', b).forEach(function (n, i) { n.classList.toggle('on', !!L[i]); n.setAttribute('aria-pressed', String(!!L[i])); n.setAttribute('aria-label', 'Lämpchen ' + (i + 1) + (L[i] ? ', an' : ', aus')); }); }
    openModal('Lichterfeld', html, {
      onOpen: function (b) {
        pzReset(b, function () { S.p.lights = L = [0, 1, 1, 1, 0, 1, 1, 1, 0]; paint(b); });
        pzHelp(b, 'lights', 'Jedes Lämpchen schaltet sich selbst und seine Nachbarn oben, unten, links und rechts um – nicht die schrägen. Tipp: Probier es mal mit den Lämpchen, die gerade aus sind. Und jedes Lämpchen muss man höchstens einmal antippen.', function () {
          var plan = lightsPlan(L);
          if (!plan.length) return null;
          return { node: $('[data-l="' + plan[0] + '"]', b), text: 'Tippe dieses Lämpchen an. Danach noch ' + (plan.length - 1) + (plan.length - 1 === 1 ? ' weiteres.' : ' weitere.') };
        });
        b.addEventListener('click', function (e) {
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
      '<div class="seq" aria-hidden="true"></div>' + pzHelpHtml(true) + '<div class="pz-status" aria-live="polite"></div></div>';
    openModal('Glockenspiel', html, {
      onOpen: function (b) {
        var seqEl = $('.seq', b);
        pzReset(b, function () { seq = []; seqEl.innerHTML = ''; });
        pzHelp(b, 'glock', 'Im Raum liegt ein Notenblatt mit bunten Noten. Unter jeder Note stehen Punkte – und jeder Klangstab hat auch Punkte. Spiel die Stäbe in der Reihenfolge der Noten.', function () {
          var k = 0; // wie viel der Melodie schon richtig am Ende steht
          for (var len = Math.min(seq.length, MELODY.length - 1); len > 0; len--) { if (seq.slice(-len).join() === MELODY.slice(0, len).join()) { k = len; break; } }
          var v = MELODY[k];
          return { node: $('[data-b="' + v + '"]', b), text: 'Ton ' + (k + 1) + ' von ' + MELODY.length + ': dieser Stab (' + v + ' Punkt' + (v > 1 ? 'e' : '') + ').' };
        });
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
  var DOOR_MSG = {
    door3: 'Die Luke dreht sich und öffnet sich. Frische Morgenluft strömt herein!',
    doorU: 'Das Zifferblatt schwingt zur Seite – dahinter führt eine Treppe nach oben!',
    doorW: 'Der Sensor leuchtet grün – die Panzertür fährt auf!',
    doorB: 'Das Tor ist oben – dahinter windet sich eine Treppe in den Turm!',
    doorS: 'Das Vorhängeschloss springt auf. Die Treppe führt nach oben!',
    doorM: 'Die Zahnräder greifen – über dir klappt die Deckenluke auf!',
    lit: 'Das Leuchtfeuer strahlt hinaus aufs Meer: lang – kurz – kurz – lang!'
  };
  function openDoor(flag) {
    S.f[flag] = true; save();
    if (S.view) {
      playing = false;
      setTimeout(function () { S.view = null; pickedPlug = -1; renderRoom('view-out'); playing = true; openDoor(flag); }, 1000);
      return;
    }
    update(); sfx.open(); playing = false;
    say(DOOR_MSG[flag] || 'Die Tür schwingt auf!');
    setTimeout(function () { roomDone(); }, 1200);
  }
  function fmt(ms) { var s = Math.floor(ms / 1000); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }
  function starSvg(on) { return '<svg viewBox="0 0 24 24" class="' + (on ? 'on' : '') + '"><path d="m12 2.5 2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.3l-5.8 3.1 1.1-6.5L2.6 9.3l6.5-.9Z" fill="' + (on ? 'url(#st-g)' : '#3a2f4d') + '" stroke="' + (on ? '#8a560f' : '#5a4a70') + '" stroke-width="1.2" stroke-linejoin="round"/>' + (on ? '<path d="M9 8.6 12 4.5" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".7"/>' : '') + '</svg>'; }
  function starsFor(ms, hints, R) { var m = ms / 60000, par = R && R.areas ? 3 + R.areas.length * 2 : 6; if (m <= par && hints === 0) return 3; if (m <= par * 2 && hints <= 2) return 2; return 1; }
  var STAR_DEFS = '<svg width="0" height="0" style="position:absolute"><defs><linearGradient id="st-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0b0"/><stop offset=".5" stop-color="#f0b94a"/><stop offset="1" stop-color="#c47a12"/></linearGradient></defs></svg>';
  function roomDone() {
    playing = false; sel = null; renderInv();
    var i = S.room, R = ROOMS[i], h = houseOf(i), H = HOUSES[h], lastH = i === H.first + H.count - 1, stars = starsFor(S.t, S.h, R);
    var L = levelStats(), prev = L[i], isBest = !prev || S.t < prev.t;
    L[i] = { s: Math.max(stars, prev ? prev.s : 0), t: isBest ? S.t : prev.t, n: (prev ? prev.n || 1 : 0) + 1 };
    store.set(KEY_LEVELS, L); unlock(i + 1);
    S.done = true; store.del(KEY_SAVE);
    var sk = 'lvl-' + i;
    if (STORY[sk] && !storySeen(sk)) playStory(sk, function () { roomResult(i, stars, isBest, prev); });
    else roomResult(i, stars, isBest, prev);
  }
  function roomResult(i, stars, isBest, prev) {
    var R = ROOMS[i], h = houseOf(i), H = HOUSES[h], lastH = i === H.first + H.count - 1, L = levelStats(), nx = ROOMS[i + 1];
    if (lastH) sfx.win(); else sfx.ok();
    var hs = houseStats(h);
    openModal(lastH ? (H.doneTitle || 'Du bist entkommen!') : 'Level geschafft!', '<div class="result">' + STAR_DEFS +
      (lastH ? '<p><strong>' + H.name + '</strong> ist geschafft! ' + (nx ? 'Ein neues Abenteuer wartet: <strong>' + HOUSES[h + 1].name + '</strong>.' : 'Du hast alle Häuser geschafft – Glückwunsch, Meister der Rätsel!') + '</p>'
        : '<p>Level ' + localNo(i) + ' – <strong>' + R.name + '</strong> – ist gelöst!</p>') +
      '<div class="stars" role="img" aria-label="' + stars + ' von 3 Sternen">' + [1, 2, 3].map(function (k) { return starSvg(k <= stars); }).join('') + '</div>' +
      '<div class="stats"><div class="stat"><small>Zeit</small><strong>' + fmt(S.t) + '</strong></div><div class="stat"><small>Tipps</small><strong>' + S.h + '</strong></div>' +
      '<div class="stat"><small>Bestzeit</small><strong>' + fmt(L[i].t) + '</strong></div></div>' +
      (isBest && prev ? '<p style="color:var(--brass-1)">Neue Bestzeit für dieses Level!</p>' : '') +
      (lastH ? '<p><small>' + H.short + ': ' + hs.stars + ' von ' + H.count * 3 + ' Sternen gesammelt.</small></p>' : '<p><small>3 Sterne: bis 6 Minuten ohne Tipp. 2 Sterne: bis 12 Minuten mit höchstens 2 Tipps.</small></p>') +
      '<div class="acts">' + (nx ? '<button class="btn primary" type="button" data-next data-focus><svg class="i"><use href="#i-play"/></svg><span>' + (lastH ? 'Weiter: ' + HOUSES[h + 1].name : 'Nächstes Level: ' + nx.name) + '</span></button>' : '') +
      '<button class="btn' + (nx ? '' : ' primary') + '" type="button" data-again' + (nx ? '' : ' data-focus') + '><svg class="i"><use href="#i-restart"/></svg><span>Nochmal spielen</span></button>' +
      '<button class="btn" type="button" data-menu><svg class="i"><use href="#i-map"/></svg><span>' + (lastH ? 'Weltkarte' : 'Levelkarte') + '</span></button></div></div>', {
      noClose: true,
      onOpen: function (b) {
        var n = $('[data-next]', b); if (n) n.addEventListener('click', function () { closeModal(true); startLevel(i + 1); });
        $('[data-again]', b).addEventListener('click', function () { closeModal(true); startLevel(i); });
        $('[data-menu]', b).addEventListener('click', function () { closeModal(true); if (lastH) showMap(i + 1, 'world'); else showMap(i + 1, h); });
      }
    });
  }

  /* ================= Interaktionen pro Raum ================= */
  function useFail() { sfx.err(); say('Das hilft hier nicht weiter.'); sel = null; renderInv(); }

  function act1(id, n) {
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
        if (sel && sel !== 'lupe') return useFail();
        sfx.look();
        if (!f.lupe) {
          openModal('Bücherregal', '<p>Lauter alte Bücher über Mechanik und Sterne. Drei Buchrücken sind auffällig bunt – auf jedem steht eine winzige Zahl. Viel zu klein zum Lesen!</p>' + closeBooks(true));
          say('Auf den bunten Büchern stehen winzige Zahlen. Mit einer Lupe könntest du sie lesen.');
          return;
        }
        if (sel) { sel = null; renderInv(); }
        f.shelf = true; addNote('buecher');
        openModal('Bücherregal', '<p>Durch die Lupe werden die winzigen Zahlen auf den drei bunten Buchrücken groß und deutlich.</p>' + closeBooks(false));
        say('Drei bunte Bücher mit Zahlen: Grün 9, Rot 7, Blau 3. Steht im Notizbuch.');
        return;
      case 'tisch':
        if (sel === 'uvlampe2' || sel === 'uvlampe') return act1('wand');
        if (sel) return useFail();
        goView('desk'); return;
      case 'deskTop':
        if (sel) return useFail();
        say('Eine Schreibtischplatte aus Nussholz – voller Tintenkleckse und Kaffeeringe.'); return;
      case 'papier':
        if (sel) return useFail();
        var o = paperOff(n), P = PAPERS[n], away = Math.hypot(o[0], o[1]) > 20;
        S.p.papers[n] = away ? [0, 0] : P.aside.slice(); save();
        var pn = $('#stage [data-hs="papier-' + n + '"]');
        if (pn) { pn.parentNode.appendChild(pn); pn.style.transform = 'translate(' + S.p.papers[n][0] + 'px,' + S.p.papers[n][1] + 'px)'; pn.focus({ preventScroll: true }); }
        tone(away ? 260 : 220, 0.08, 'triangle', 0.05);
        if (!away) { var said = S.f.lupeSeen; afterPapers(); if (said === S.f.lupeSeen && !(n === 1 && S.f.skizzeSeen)) say(P.label + ': zur Seite geschoben.'); }
        else say(P.label + ': zurückgelegt.');
        return;
      case 'lupe':
        if (sel) return useFail();
        if (covered(0)) { say('Da liegt etwas unter dem Brief. Schieb ihn erst zur Seite.'); sfx.err(); return; }
        f.lupe = true; save(); update(); give('lupe');
        say('Eine Lupe mit Messingrand – damit kannst du winzige Schrift lesen.'); return;
      case 'skizze':
        if (sel) return useFail();
        if (covered(1)) { say('Unter dem Rechenblatt schaut eine Ecke Papier hervor. Schieb das Blatt zur Seite.'); sfx.err(); return; }
        addNote('tinte'); sfx.look();
        say('Eine Skizze des Professors: „Geheimtinte! Nur im Dunkeln mit UV-Licht zu sehen.“ Notiert.'); return;
      case 'tischlampe':
        if (sel) return useFail();
        f.deskOff = !f.deskOff; save(); update(); sfx.sw();
        say(f.deskOff ? 'Klick – die Schreibtischlampe ist aus.' : 'Klick – warmes Licht fällt auf den Schreibtisch.'); return;
      case 'globus':
        if (sel) return useFail();
        var gl = $('#stage .globe-spin'); if (gl) { gl.classList.remove('spinning'); void gl.getBoundingClientRect(); gl.classList.add('spinning'); }
        tone(300, 0.5, 'sine', 0.05, 0, 600);
        say(['Der Globus dreht sich surrend. Du stoppst ihn mit dem Finger – auf dem Ozean.', 'Wieder gedreht: Diesmal landet dein Finger auf einer kleinen Insel.', 'Wusch! Der Globus dreht sich wie verrückt.'][(f.globe = ((f.globe || 0) + 1) % 3)]); return;
      case 'tinte':
        if (sel) return useFail();
        say('Ein Tintenfass mit Gänsefeder. Die Tinte ist eingetrocknet.'); sfx.look(); return;
      case 'tasse':
        if (sel) return useFail();
        say('Kalter Tee mit Zitrone. Der Professor ist wohl schon länger weg.'); sfx.look(); return;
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
          idea: function () { return f.painting ? 'Der Zettel hinter dem Gemälde nennt drei Farben: Rot, Blau, Grün. Im Bücherregal stehen drei Bücher in genau diesen Farben – auf ihnen stehen winzige Zahlen. Mit der Lupe vom Schreibtisch kannst du sie lesen.' : 'Irgendwo im Zimmer ist ein Zettel versteckt, der dir die Reihenfolge verrät. Ein Bild hängt verdächtig schief …'; },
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

  function act2(id, n) {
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
        if (sel === 'kanne2') { say('Die Kanne ist schon voll.'); sel = null; renderInv(); return; }
        if (sel && sel !== 'kanne') return useFail();
        goView('sink', sel === 'kanne' ? 'Stell die Gießkanne ins Becken: Tippe mit der ausgewählten Kanne auf das Spülbecken.' : null); return;
      case 'spuelTop':
        if (sel) return useFail();
        say('Grün-weiße Kacheln rund um die Spüle. Blitzsauber.'); return;
      case 'becken':
        if (sel === 'kanne') { take('kanne'); f.kanneIn = true; f.kanneFull = false; save(); update(); tone(300, 0.1, 'triangle', 0.08); sinkTick(); say((f.waterK || f.waterW) ? 'Du stellst die Kanne unter den Strahl. Sie füllt sich …' : 'Die Gießkanne steht im Becken. Jetzt noch das Wasser aufdrehen.'); return; }
        if (sel === 'kanne2') { say('Die Kanne ist schon voll.'); sel = null; renderInv(); return; }
        if (sel) return useFail();
        say(f.basinFull ? 'Das Becken ist voll Wasser.' : f.plug ? 'Der Stöpsel steckt. Das Becken würde sich füllen.' : 'Ein tiefes Spülbecken aus Stahl. Der Abfluss ist offen.'); return;
      case 'hahnKalt': case 'hahnWarm':
        if (sel === 'kanne') return act2('becken');
        if (sel) return useFail();
        var key = id === 'hahnKalt' ? 'waterK' : 'waterW';
        f[key] = !f[key]; save(); update();
        rotTo($('#stage [data-hs="' + id + '"] .tap-rot'), f[key] ? 90 : 0);
        if (f[key]) sfx.water(); else tone(180, 0.1, 'sine', 0.05);
        if (!f.waterK && !f.waterW && f.kanneIn && !f.kanneFull) say('Wasser aus. Die Kanne ist noch nicht voll.');
        else say(f[key] ? (id === 'hahnKalt' ? 'Kaltes Wasser rauscht ins Becken.' : 'Warmes Wasser dampft ins Becken.') : 'Du drehst den Hahn zu.');
        sinkTick(); return;
      case 'kanneB':
        if (sel) return useFail();
        if (f.kanneFull) { f.kanneIn = false; f.kanneFull = false; save(); update(); give('kanne2'); say('Du nimmst die volle Gießkanne. Schwer!'); return; }
        say((f.waterK || f.waterW) ? 'Sie füllt sich noch … einen Moment.' : 'Die Kanne steht im Becken. Dreh einen Wasserhahn auf!'); return;
      case 'stopfen':
        if (sel) return useFail();
        f.plug = !f.plug;
        if (!f.plug && f.basinFull) { f.basinFull = false; tone(400, 0.6, 'sine', 0.06, 0, 120); say('Gluck, gluck – das Wasser läuft ab.'); }
        else say(f.plug ? 'Der Stöpsel sitzt im Abfluss.' : 'Du ziehst den Stöpsel an der Kette heraus.');
        save(); update(); sfx.click(); sinkTick(); return;
      case 'ente':
        if (sel) return useFail();
        tone(1100, 0.12, 'square', 0.05, 0, 700); tone(1000, 0.14, 'square', 0.05, 0.14, 650);
        f.duckIn = !f.duckIn; save(); update();
        say(f.duckIn ? (f.basinFull ? 'Quietsch! Die Ente paddelt im Becken.' : 'Quietsch! Die Ente sitzt im leeren Becken und wartet auf Wasser.') : 'Quietsch! Die Ente sitzt wieder auf der Arbeitsplatte.'); return;
      case 'seife':
        if (sel) return useFail();
        say('Ein Stück Rosenseife. Es duftet – und flutscht dir fast aus der Hand.'); tone(700, 0.2, 'sine', 0.04, 0, 1100); return;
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
          idea: 'Die Tafel im Labor zeigt drei Glaskolben in einer Reihenfolge. Auf jeden Kolben ist ein Symbol geätzt. Die Symbole in der Reihenfolge der Tafel ergeben die Lösung.',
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

  function act3(id, n) {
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
        goView('scope', f.sky ? 'Die Sternenbahn ist noch da: Komet, Planet, Mond, Stern.' : null); return;
      case 'himmel':
        if (sel) return useFail();
        say(f.sky ? 'Die Sternenbahn: Komet → Planet → Mond → Stern.' : 'Sterne, so weit das Auge reicht. Zieh den Himmel herum oder nutze die Pfeile rechts.'); return;
      case 'pan':
        if (sel) return useFail();
        panBy(n); return;
      case 'okular':
        if (sel) return useFail();
        say('Rund um die Linse ist alles schwarz.'); return;
      case 'luke':
        if (sel) return useFail();
        sfx.look();
        wheels({
          key: 'hatch', count: 4, n: HATCH_SYMS.length, symbols: true, title: 'Ringe der Luke',
          intro: 'Vier Ringe mit Himmelssymbolen. Oben fängt es an, dann geht es im Uhrzeigersinn weiter.',
          render: function (v) { return symSvg(HATCH_SYMS[v], '#2b1806'); }, label: function (v) { return SYM_NAME[HATCH_SYMS[v]]; },
          solution: [3, 4, 1, 2], okMsg: 'Die Ringe rasten ein. Die Luke entriegelt sich!',
          idea: 'Schau durchs Fernrohr: Am Himmel gibt es eine Bahn aus vier Himmelskörpern, die nummeriert sind. Ring 1 ist oben, dann geht es im Uhrzeigersinn weiter.',
          onTurn: function () { syncHatch(); },
          done: function () { openDoor('door3'); }
        });
        return;
    }
  }
  /* ---------- Rätsel: Schiebepuzzle ---------- */
  function slidePuzzle() {
    var sl = S.p.slide || (S.p.slide = SLIDE_START.slice());
    var html = '<div class="pz"><p>Ein Holzbild aus neun Feldern – eins fehlt. Tippe ein Teil neben der Lücke an, um es zu verschieben. Die kleinen Zahlen zeigen, wo jedes Teil hingehört.</p>' +
      '<div class="slide"></div>' + pzHelpHtml(true) + '<div class="pz-status" aria-live="polite"></div></div>';
    function paint(b, focusPos) {
      var g = $('.slide', b), h = '';
      for (var k = 0; k < 9; k++) {
        var t = sl[k];
        if (t === 8) h += '<button type="button" class="tile empty" data-s="' + k + '" aria-label="Lücke" disabled></button>';
        else h += '<button type="button" class="tile" data-s="' + k + '" aria-label="Teil ' + (t + 1) + '">' + tileSvg(t, true) + '</button>';
      }
      g.innerHTML = h;
      if (focusPos != null) { var f = $('[data-s="' + focusPos + '"]', b); if (f && !f.disabled) f.focus(); else { var a = $('.tile:not(.empty)', b); if (a) a.focus(); } }
    }
    function done() { for (var k = 0; k < 8; k++) if (sl[k] !== k) return false; return true; }
    openModal('Holzbild', html, {
      onOpen: function (b) {
        paint(b);
        pzReset(b, function () { if (b.dataset.done) return; S.p.slide = sl = SLIDE_START.slice(); paint(b); syncSlide(); });
        pzHelp(b, 'slide', 'Die kleinen Zahlen zeigen, wo jedes Teil hingehört: 1 2 3 in der oberen Reihe, 4 5 6 in der Mitte, 7 8 unten – die Lücke kommt nach unten rechts. Bring zuerst die obere Reihe in Ordnung, dann die linke Spalte, und schieb den Rest zuletzt im Kreis.', function () {
          var k = slideNext(sl);
          if (k < 0) return null;
          return { node: $('[data-s="' + k + '"]', b), text: 'Schieb dieses Teil in die Lücke.' };
        });
        setTimeout(function () { var a = $('.tile:not(.empty)', b); if (a) a.focus(); }, 60);
        b.addEventListener('click', function (e) {
          var n = e.target.closest('[data-s]'); if (!n || n.disabled || b.dataset.done) return;
          var k = +n.getAttribute('data-s'), e8 = sl.indexOf(8);
          var adj = (Math.abs(k - e8) === 3) || (Math.abs(k - e8) === 1 && Math.floor(k / 3) === Math.floor(e8 / 3));
          if (!adj) { sfx.err(); return; }
          sl[e8] = sl[k]; sl[k] = 8; save();
          tone(300 + Math.random() * 60, 0.06, 'triangle', 0.08);
          paint(b, e8);
          syncSlide();
          if (done()) {
            b.dataset.done = '1';
            $('.slide', b).innerHTML = [0, 1, 2, 3, 4, 5, 6, 7, 8].map(function (t) { return '<span class="tile">' + tileSvg(t, false) + '</span>'; }).join('');
            solved('Die Eule ist vollständig! Unten springt ein Fach auf.', function () {
              S.f.mosaic = true; save(); update(); syncSlide(); sfx.open(); give('aufzieh');
              say('Unter dem Holzbild öffnet sich ein kleines Fach. Darin liegt ein Aufziehschlüssel mit Flügelgriff.');
            });
          }
        });
      }
    });
  }
  function syncSlide() { var g = $('#stage .slide-mini'); if (g) g.innerHTML = slideMini(S.p.slide || SLIDE_START); }
  function syncKnobs() { $$('#stage .knob').forEach(function (g) { var i = +g.getAttribute('data-k'); g.innerHTML = knobSvg(S.p.stove[i], 556 + i * 56, 478, 13); }); }
  function syncFridge() {
    var g = $('#stage .fridge-letters'); if (!g) return;
    g.innerHTML = S.p.fridge.map(function (v, i) { return '<rect x="' + (126 + i * 19) + '" y="302" width="16" height="22" rx="3" fill="#11151b"/><text x="' + (134 + i * 19) + '" y="319" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-weight="800" font-size="15" fill="#ffe3a1">' + LETTERS[v] + '</text>'; }).join('');
  }
  function syncClock() { var g = $('#stage .big-hands'); if (g) g.innerHTML = clockHands(S.p.clock[0] + 1, S.p.clock[1] * 5, 900, 330, 146); }
  function cuckoo(times) {
    var bird = $('#stage .cuckoo-bird'), door = $('#stage .cuckoo-door');
    for (var i = 0; i < times; i++) {
      (function (i) {
        setTimeout(function () {
          if (bird) bird.style.opacity = '1'; if (door) door.style.opacity = '0';
          tone(784, 0.22, 'sine', 0.16); tone(622, 0.3, 'sine', 0.16, 0.24);
          setTimeout(function () { if (bird) bird.style.opacity = '0'; if (door) door.style.opacity = '1'; }, 520);
        }, i * 800);
      })(i);
    }
  }

  /* ---------- Aktionen: Küche ---------- */
  function actK(id, n) {
    var f = S.f;
    switch (id) {
      case 'wandK':
        if (sel) return useFail();
        say('Warme Küchenwände, es riecht nach Zimt und angebranntem Toast.'); return;
      case 'gewuerz':
        if (sel) return useFail();
        addNote('gewuerz'); sfx.look();
        openModal('Gewürzregal', '<p>Acht Gläser mit Buchstaben. Auf vier Deckeln stehen kleine Zahlen.</p>' + closeGewuerz());
        say('Vier Gläser haben Nummern auf dem Deckel. Notiert.'); return;
      case 'buch':
        if (sel) return useFail();
        addNote('rezept'); sfx.look();
        openModal('Kochbuch', '<p>Ein Rezept mit Bleistift-Notizen. Daneben sind vier Herdknöpfe gezeichnet.</p>' + closeRezept());
        say('Ein Rezept zum Eis-Schmelzen – mit einer Zeichnung der Herdknöpfe. Notiert.'); return;
      case 'kuehl':
        if (sel) return useFail();
        if (f.fridge) { say('Der Kühlschrank ist offen. Milch, Käse, Gurken – nichts Nützliches mehr.'); return; }
        sfx.look();
        wheels({
          key: 'fridge', count: 4, n: LETTERS.length, title: 'Buchstabenschloss',
          intro: 'Der Kühlschrank ist mit einem Schloss aus vier Buchstabenrädern gesichert.',
          render: function (v) { return LETTERS[v]; }, label: function (v) { return LETTERS[v]; },
          solution: [3, 0, 4, 8], okMsg: 'K-A-L-T – das Schloss springt auf!',
          idea: 'Sieh dir das Gewürzregal an: Auf vier Gläsern stehen kleine Zahlen auf dem Deckel. Lies die Buchstaben dieser Gläser in der Reihenfolge der Zahlen – das ist ein Wort, das gut zu einem Kühlschrank passt.',
          onTurn: syncFridge,
          done: function () { f.fridge = true; save(); update(); sfx.open(); give('eisblock'); say('Eisige Luft! Im Gefrierfach liegt ein Eisblock – und darin ist ein Schlüssel eingefroren.'); }
        });
        return;
      case 'herd':
        if (sel === 'eisblock') { goView('stove'); setTimeout(putIce, opts.calm ? 0 : 260); return; }
        if (sel) return useFail();
        goView('stove'); return;
      case 'herdplatte':
        if (sel) return useFail();
        say('Ein alter Emaille-Herd mit vier Gasflammen.'); return;
      case 'knopf':
        if (sel) return useFail();
        if (f.stove) { say('Lieber nichts verstellen, solange die Flammen brennen.'); sfx.err(); return; }
        var st = S.p.stove || (S.p.stove = [0, 0, 0, 0]);
        st[n] = (st[n] + 1) % 4; save();
        var kn = $('#stage [data-hs="knopf-' + n + '"]');
        if (kn) { rotTo($('.knob-rot', kn), st[n] * 60); kn.setAttribute('aria-label', 'Herdknopf ' + (n + 1) + ', steht auf ' + KNOB_LBL[st[n]]); }
        tone(900 + n * 80, 0.03, 'square', 0.05);
        say('Knopf ' + (n + 1) + ' steht auf „' + KNOB_LBL[st[n]] + '“.'); return;
      case 'zuenden':
        if (sel) return useFail();
        if (f.stove) { say('Die Flammen brennen schon.'); return; }
        var cur = S.p.stove || [0, 0, 0, 0];
        if (cur.every(function (v, k) { return v === STOVE_SOL[k]; })) {
          f.stove = true; save(); update();
          tone(90, 0.5, 'sawtooth', 0.05, 0, 220); sfx.ok();
          if (f.iceInPot && !f.melted) meltIce(); else say('Wusch – blaue Flammen züngeln unter dem Topf!');
        } else {
          sfx.err(); tone(1200, 0.03, 'square', 0.05, 0.1);
          say('Klick, klick … Die Sicherung blockiert. So springt der Herd nicht an.');
        }
        return;
      case 'topf':
        if (sel === 'eisblock') return putIce();
        if (sel) return useFail();
        if (f.melted && !f.keyTaken) { f.keyTaken = true; save(); update(); give('schluessel'); say('Du fischst den Schlüssel aus dem warmen Wasser.'); return; }
        if (f.iceInPot && !f.melted) { say(f.stove ? 'Das Eis zischt im heißen Topf …' : 'Der Eisblock liegt im kalten Topf. Der Herd müsste heiß werden.'); return; }
        say(f.melted ? 'Nur noch warmes Wasser im Topf.' : 'Ein großer Kochtopf. Leer.'); sfx.look(); return;
      case 'kessel':
        if (sel) return useFail();
        tone(1600, 0.6, 'sine', 0.05, 0, 2000);
        say(f.stove ? 'Der Kessel pfeift fröhlich vor sich hin.' : 'Ein roter Wasserkessel. Er pfeift nur, wenn er heiß ist – du pfeifst trotzdem kurz.'); return;
      case 'salz':
        if (sel) return useFail();
        say('Ein Salzstreuer. Du streust eine Prise über deine Schulter – bringt Glück!'); tone(2400, 0.08, 'triangle', 0.03); return;
      case 'tuerK':
        if (sel === 'schluessel') { take('schluessel'); openDoor('doorK'); return; }
        if (sel) return useFail();
        say('Die Tür hat ein großes, altmodisches Schlüsselloch.'); sfx.look(); return;
    }
  }
  function putIce() {
    if (!has('eisblock')) return;
    take('eisblock'); S.f.iceInPot = true; save(); update();
    if (S.f.stove) meltIce(); else { sfx.click(); say('Du legst den Eisblock in den Topf. Jetzt müsste der Herd nur noch heiß werden.'); }
  }
  function meltIce() {
    sfx.water();
    say('Das Eis zischt und knackt im heißen Topf …');
    setTimeout(function () { S.f.melted = true; save(); update(); sfx.ok(); say('Das Eis ist geschmolzen – im Topf glänzt ein Schlüssel! Tippe den Topf an, um ihn herauszufischen.'); }, 2200);
  }

  /* ---------- Aktionen: Werkstatt ---------- */
  function actW(id, n) {
    var f = S.f;
    switch (id) {
      case 'wandW':
        if (sel) return useFail();
        say(f.power ? 'Ziegelwände, Rohre, Werkzeug. Hier wurde viel gebastelt.' : 'Es ist dämmrig. Nur ein rotes Warnlicht am Sicherungskasten blinkt.'); return;
      case 'poster':
        if (sel) return useFail();
        addNote('kabel'); sfx.look();
        openModal('Kabelplan', '<p>Ein Plakat mit einer Anleitung: Welches Kabel gehört an welches Symbol?</p><div class="note-paper" style="transform:none">' +
          WIRE_PLAN.map(function (w) { var c = WIRES.filter(function (x) { return x.n === w[0]; })[0].c; return '<div style="display:flex;align-items:center;gap:12px;margin:6px 0"><span style="display:inline-block;width:60px;height:10px;border-radius:5px;background:' + c + '"></span><span style="min-width:4em">' + w[0] + '</span><span style="width:30px;height:30px;color:#3b2a1a">' + symSvg(w[1], '#3b2a1a') + '</span>' + SYM_NAME[w[1]] + '</div>'; }).join('') + '</div>');
        say('Der Kabelplan: Rot zum Dreieck, Gelb zum Stern, Grün zum Quadrat, Blau zum Kreis. Notiert.'); return;
      case 'kasten':
        if (sel) return useFail();
        goView('fuse', f.power ? 'Der Strom fließt. Das grüne Lämpchen leuchtet.' : null); return;
      case 'sicherung':
        if (sel) return useFail();
        say(f.power ? 'Alles verkabelt. Es summt leise.' : 'Im Kasten riecht es nach verschmortem Gummi.'); return;
      case 'buchse':
        if (sel) return useFail();
        if (f.power) { say('Finger weg – hier fließt jetzt Strom!'); return; }
        if (pickedPlug >= 0) { plugInto(pickedPlug, n); return; }
        var pl = plugsArr();
        say('Buchse „' + SYM_NAME[SOCKETS[n]] + '“' + (pl[n] >= 0 ? ': Darin steckt ' + WIRES[pl[n]].n + '.' : '. Zieh einen Stecker hierher – oder tippe zuerst einen Stecker an.')); return;
      case 'stecker':
        if (sel) return useFail();
        if (f.power) { say('Finger weg – hier fließt jetzt Strom!'); return; }
        if (plugsArr().indexOf(n) >= 0) { unplug(n); pickedPlug = n; renderRoom(null); say(WIRES[n].n + ' ist ausgesteckt. Tippe jetzt eine Buchse an.'); return; }
        pickedPlug = pickedPlug === n ? -1 : n; tone(700, 0.04, 'triangle', 0.05); renderRoom(null);
        say(pickedPlug >= 0 ? 'Stecker ' + WIRES[n].n + ' in der Hand. Tippe jetzt eine Buchse an.' : 'Stecker losgelassen.'); return;
      case 'spind':
        if (sel) return useFail();
        if (!f.power) { say('Ein Spind mit Elektroschloss. Ohne Strom tut sich da nichts.'); sfx.look(); return; }
        if (!f.mirrorTaken) { f.mirrorTaken = true; save(); update(); give('spiegel'); say('Im Spind steht ein kleiner Spiegel auf einem Fuß. Du nimmst ihn mit.'); return; }
        say('Der Spind ist leer. Nur ein alter Kittel hängt darin.'); return;
      case 'laser':
        if (sel === 'spiegel') { take('spiegel'); f.mirrorPlaced = true; save(); update(); sfx.ok(); goView('lasertable', 'Der Spiegel passt genau in die leere Halterung. Jetzt die Spiegel drehen!'); return; }
        if (sel) return useFail();
        goView('lasertable', !f.mirrorPlaced ? 'Der Lasertisch von oben. Eine Halterung ist leer – da fehlt ein Spiegel.' : !f.power ? 'Der Lasertisch von oben. Ohne Strom bleibt der Laser dunkel.' : null); return;
      case 'lasertisch':
        if (sel) return useFail();
        say('Eine Platte mit Raster. Fünf Felder haben drehbare Spiegel.'); return;
      case 'halter':
        if (sel === 'spiegel') { take('spiegel'); f.mirrorPlaced = true; save(); renderRoom(null); sfx.ok(); say('Klack – der Spiegel sitzt in der Halterung.'); if (paintLaser()) openDoor('doorW'); return; }
        if (sel) return useFail();
        say('Eine leere Spiegelhalterung. Hier fehlt ein Spiegel.'); sfx.look(); return;
      case 'spiegel':
        if (sel) return useFail();
        if (f.doorW) { say('Der Strahl trifft den Sensor.'); return; }
        S.p.mirrors[n] ^= 1; save();
        tone(700 + n * 90, 0.06, 'triangle', 0.08);
        if (paintLaser()) { sfx.ok(); say('Treffer! Der Sensor leuchtet grün.'); openDoor('doorW'); }
        else if (!f.power) say('Der Spiegel dreht sich. Ohne Strom bleibt der Laser aber aus.');
        return;
      case 'laserquelle':
        if (sel) return useFail();
        say(f.power ? 'Der Laser summt und schickt einen roten Strahl nach rechts.' : 'Der Laser ist aus. Kein Strom.'); return;
      case 'sensor':
        if (sel) return useFail();
        say(f.doorW ? 'Der Sensor leuchtet grün.' : 'Der Sensor oben rechts. Der Strahl muss genau hier hineinlaufen.'); return;
      case 'tuerW':
        if (sel) return useFail();
        say('Eine Panzertür ohne Griff. Oben sitzt ein Lichtsensor – der Laser muss ihn treffen.'); sfx.look(); return;
    }
  }

  /* ---------- Aktionen: Uhrenkammer ---------- */
  function actU(id, n) {
    var f = S.f;
    switch (id) {
      case 'wandU':
        if (sel) return useFail();
        say('Überall tickt es. Hunderte Uhren – und keine zeigt dieselbe Zeit.'); return;
      case 'kuckuck':
        if (sel) return useFail();
        f.cuckoo = true; save(); addNote('kuckuck');
        cuckoo(3);
        say('Die Kuckucksuhr ruft: Kuckuck! Kuckuck! Kuckuck! Ihr großer Zeiger steht auf der Neun. Notiert.'); return;
      case 'mosaik':
        if (sel) return useFail();
        if (f.mosaic) { say('Das Eulenbild ist vollständig. Das Fach darunter ist leer.'); return; }
        sfx.look(); slidePuzzle(); return;
      case 'uhrgross':
        if (!f.wound) {
          if (sel === 'aufzieh') { take('aufzieh'); f.wound = true; save(); update(); sfx.ok(); say('Du ziehst die große Uhr auf. Ratsch, ratsch – jetzt lassen sich die Zeiger bewegen!'); return; }
          if (sel) return useFail();
          say('Eine riesige Wanduhr. Sie steht still, die Zeiger rühren sich nicht. Unten ist ein Loch zum Aufziehen.'); sfx.look(); return;
        }
        if (sel) return useFail();
        goView('dial'); return;
      case 'zeiger':
        if (sel) return useFail();
        activeHand = n; $$('#stage .hand').forEach(function (h) { h.classList.toggle('active', h.getAttribute('data-hs') === 'zeiger-' + n); });
        tone(800, 0.04, 'triangle', 0.05);
        say((n === 0 ? 'Kleiner Zeiger' : 'Großer Zeiger') + ' gewählt. Tippe auf eine Zahl – oder zieh ihn direkt.'); return;
      case 'zifferblatt':
        if (sel) return useFail();
        if (!lastSvgPt || lastPt == null) { say('Wähle einen Zeiger und dreh ihn mit den Pfeiltasten.'); return; }
        var ang = (Math.atan2(lastSvgPt.x - 600, -(lastSvgPt.y - 400)) * 180 / Math.PI + 360) % 360;
        setHand(activeHand, Math.round(ang / 30) % 12); return;
    }
  }

  /* ---------- Tipps: neue Räume ---------- */
  function hintNew(rk) {
    var f = S.f, seen = function (k) { return S.notes.indexOf(k) >= 0; };
    if (rk === 'kueche') {
      if (!f.fridge) return seen('gewuerz') ? ['fridge2', 'Die Zahlen auf den Deckeln geben die Reihenfolge der Buchstaben vor.', 'Stelle das Kühlschrankschloss auf K – A – L – T.'] : ['fridge', 'Das Kühlschrankschloss will ein Wort aus vier Buchstaben. Sieh dir das Gewürzregal an.', 'Die nummerierten Gläser ergeben KALT. Stelle das Schloss auf K – A – L – T.'];
      if (!f.stove) return seen('rezept') ? ['stove2', 'Die Zeichnung im Kochbuch zeigt, wie die Herdknöpfe stehen müssen.', 'Tippe auf den Herd, stelle die Knöpfe von links nach rechts auf 3 – aus – 2 – 1 und drück den roten Zündknopf.'] : ['stove', 'Der Herd hat eine Sicherung. Im Kochbuch steht, wie man ihn einschaltet.', 'Tippe auf den Herd, stelle die Knöpfe von links nach rechts auf 3 – aus – 2 – 1 und drück den roten Zündknopf.'];
      if (!f.melted) return ['melt', 'Ein Schlüssel im Eis? Wärme hilft.', 'Wähle den Eisblock und tippe auf den Topf auf dem Herd.'];
      if (!f.keyTaken) return ['key', 'Im Topf liegt jetzt etwas Glänzendes.', 'Tippe auf den Herd und dann auf den Topf, um den Schlüssel herauszufischen.'];
      return ['doorK', 'Jetzt hast du einen Schlüssel.', 'Wähle den Schlüssel und tippe auf die Tür.'];
    }
    if (rk === 'werk') {
      if (!f.power) return ['power', 'Der Sicherungskasten hat lose Kabel. An der Wand hängt ein Plan.', 'Öffne den Sicherungskasten und stecke: Stern = Gelb, Kreis = Blau, Dreieck = Rot, Quadrat = Grün.'];
      if (!f.mirrorTaken) return ['spind', 'Mit Strom springt etwas auf.', 'Der Spind rechts ist jetzt offen. Tippe ihn an und nimm den Spiegel.'];
      if (!f.mirrorPlaced) return ['place', 'Auf dem Lasertisch fehlt ein Spiegel.', 'Wähle den Spiegel und tippe auf den Lasertisch.'];
      return ['beam', 'Lenke den Laserstrahl in den Sensor oben rechts.', 'Der Strahl soll nach rechts, dann in der mittleren Spalte nach unten, in der untersten Reihe nach rechts und am Ende nach oben laufen. Drehe die drei Spiegel auf diesem Weg passend.'];
    }
    if (!f.mosaic) return ['mosaic', 'Das Holzbild an der Wand ist ein Schiebepuzzle.', 'Schiebe die Teile, bis die Zahlen so liegen: 1 2 3 / 4 5 6 / 7 8 und die Lücke unten rechts ist.'];
    if (!f.wound) return ['wound', 'Die große Uhr steht still.', 'Wähle den Aufziehschlüssel und tippe auf die große Uhr.'];
    if (!f.cuckoo) return ['cuckoo', 'Die Kuckucksuhr weiß, wie spät es sein muss.', 'Tippe die Kuckucksuhr an und zähle die Rufe.'];
    return ['clock', 'Stelle die große Uhr auf die Zeit, die die Kuckucksuhr verrät.', 'Drei Rufe = 3 Uhr, großer Zeiger auf der 9 = 45 Minuten. Tippe auf die große Uhr und dreh die Zeiger auf 3:45.'];
  }


  /* ---------- Aktionen: Leuchtturm ---------- */
  function actB(id, n) {
    var f = S.f;
    switch (id) {
      case 'wandB': if (sel) return useFail(); say('Alte Bretter, salzige Luft. Draußen heult der Sturm.'); return;
      case 'seetor': if (sel) return useFail(); sfx.water(); say('Durch die Ritzen des Seetors siehst du das tobende Meer. Da willst du jetzt nicht raus.'); return;
      case 'netz': if (sel) return useFail(); say('Ein altes Fischernetz – darin hat sich ein Gummistiefel und ein kleiner Kugelfisch aus Plastik verfangen.'); return;
      case 'ring': if (sel) return useFail(); say('Ein Rettungsring. Auf ihm steht MÖWENFELS – so heißt der Leuchtturm.'); return;
      case 'eimer': if (sel) return useFail(); tone(1800, 0.05, 'square', 0.03); tone(1500, 0.05, 'square', 0.03, 0.08); say('Ein kleiner Krebs im Eimer klappert empört mit den Scheren.'); return;
      case 'wasser': if (sel) return useFail(); sfx.water(); say('Dunkles, kaltes Wasser plätschert im Kanal unter dem Boot.'); return;
      case 'flaggen':
        if (sel) return useFail();
        addNote('flaggen'); sfx.look();
        openModal('Signalflaggen', '<p>Vier bunte Signalflaggen flattern an der Leine – von links nach rechts:</p><div class="flag-row">' +
          FLAG_LINE.map(function (k) { return '<figure>' + flagFace(k) + '<figcaption>' + FLAG_NAME[k] + '</figcaption></figure>'; }).join('') + '</div>');
        say('Vier Signalflaggen an der Leine. Notiert.'); return;
      case 'logbuch':
        if (sel) return useFail();
        addNote('logbuch'); sfx.look();
        openModal('Logbuch', '<div class="note-paper">Sturm seit Mittag. Boot vertäut. Winde muss dringend geölt werden!<br><br><em>„Für die Seekiste: Lies die Flaggen von rechts nach links!“ – F.</em></div>');
        say('Fridas Logbuch. Ein Satz über die Seekiste ist unterstrichen. Notiert.'); return;
      case 'plane':
        if (sel) return useFail();
        f.tarp = true; save(); update(); tone(180, 0.25, 'sawtooth', 0.03, 0, 90);
        say('Du ziehst die Plane vom Boot. Darunter: zwei Ruder – und eine Ölkanne!'); return;
      case 'oelkanne':
        if (sel) return useFail();
        f.oelTaken = true; save(); update(); give('oel');
        say('Eine Ölkanne. Damit läuft Rostiges wieder wie geschmiert.'); return;
      case 'kiste':
        if (sel) return useFail();
        if (f.chestB) { say('Die Seekiste ist leer – bis auf ein paar Muscheln.'); return; }
        sfx.look();
        wheels({
          key: 'chestB', count: 4, n: 5, symbols: true, title: 'Seekiste',
          intro: 'Das Schloss der Seekiste hat vier Räder mit Signalflaggen.',
          render: flagFace, label: function (v) { return FLAG_NAME[v]; },
          solution: FLAG_LINE.slice().reverse(), okMsg: 'Klack – die Seekiste ist offen!',
          idea: 'Die vier Flaggen an der Leine verraten den Code. Aber Achtung: Im Logbuch auf dem Fass steht, in welcher Richtung man sie lesen muss.',
          done: function () { f.chestB = true; save(); update(); sfx.open(); give('kurbel'); say('In der Kiste liegt eine eiserne Kurbel. Die passt doch bestimmt auf die Winde!'); }
        });
        return;
      case 'tor':
        if (sel) return useFail();
        say(f.crankOn && f.oiled ? 'Das Tor hängt an einem Seil. Zieh es mit der Winde hoch!' : 'Ein schweres Holztor. Viel zu schwer zum Hochheben – es hängt an einem Seil, das zur Winde führt.'); sfx.look(); return;
      case 'winde':
        if (sel === 'oel') { take('oel'); f.oiled = true; save(); update(); sfx.water(); say('Gluck, gluck – du ölst die rostige Winde. Jetzt quietscht sie bestimmt nicht mehr.'); return; }
        if (sel === 'kurbel') {
          take('kurbel'); f.crankOn = true; save(); update(); sfx.click();
          say(f.oiled ? 'Die Kurbel sitzt! Tippe die Winde an, um sie zu drehen.' : 'Die Kurbel sitzt. Aber die Winde ist völlig verrostet – sie bewegt sich keinen Millimeter.'); return;
        }
        if (sel) return useFail();
        if (!f.crankOn) { say('Eine Seilwinde für das Tor. ' + (f.oiled ? 'Es fehlt nur noch der Griff zum Drehen.' : 'Völlig verrostet – und der Griff fehlt.')); sfx.look(); return; }
        if (!f.oiled) { sfx.err(); tone(140, 0.4, 'sawtooth', 0.04); say('Krrrk! Die Winde ist festgerostet. Da braucht es etwas Öl.'); return; }
        goView('winde'); return;
      case 'griff':
        if (sel) return useFail();
        crankTo((S.p.crank || 0) + 90);
        rotTo($('#stage .crank-rot'), S.p.crank || 0);
        tone(300, 0.06, 'triangle', 0.06);
        if (!S.f.doorB) say(S.p.crank < 360 ? 'Knarz … das Tor hebt sich ein Stück. Weiter drehen – oder zieh den Griff im Kreis herum!' : 'Das Tor ist schon ' + Math.round(S.p.crank / 10.8) + ' % oben.');
        return;
    }
  }
  function actS(id, n) {
    var f = S.f;
    switch (id) {
      case 'wandS': if (sel) return useFail(); say('Gemütlich hier: Fliesen, ein Ofen und der Geruch von Tee.'); return;
      case 'ofen': if (sel) return useFail(); tone(1500, 0.5, 'sine', 0.04, 0, 1900); say('Im Ofen knistert ein Feuer, der Teekessel summt leise.'); return;
      case 'fenster': if (sel) return useFail(); sfx.water(); say('Regen peitscht ans runde Fenster. Ganz weit draußen blinkt ein winziges Licht – die Seestern?'); return;
      case 'regal':
        if (sel) return useFail();
        addNote('kurs'); sfx.look();
        openModal('Rotes Logbuch', '<div class="note-paper">Heute: Die <strong>Seestern</strong> kommt zurück.<br>Kurs: <strong>Nordost</strong>.<br><br><em>Merke: Die Schublade vom Kartentisch geht nur auf, wenn der Kompass den Kurs zeigt.</em></div>');
        say('Das Logbuch der Wärterin. Notiert.'); return;
      case 'mia':
        if (sel) return useFail();
        [0, 0.12, 0.24].forEach(function (d) { tone(90 + d * 40, 0.12, 'sawtooth', 0.025, d); });
        say('Die Katze schnurrt im Schlaf und streckt eine Pfote aus. Auf dem Halsband steht kein Name.'); return;
      case 'napf': if (sel) return useFail(); addNote('mia'); sfx.look(); say('Ein Fressnapf. Darauf steht in großen Buchstaben: MIA. Notiert.'); return;
      case 'kartentisch': if (sel) return useFail(); goView('karte'); return;
      case 'rose': if (sel) return useFail(); say('Eine Kompassrose. Rot ist Norden. Dreh die Nadel, indem du sie antippst oder ziehst.'); return;
      case 'nadel': if (sel) return useFail(); setNeedle(needleIdx() + 1); return;
      case 'lade':
        if (sel) return useFail();
        if (!f.drawerS) { sfx.err(); say('Die Schublade klemmt. Da ist ein kleines Kompass-Zeichen am Griff.'); return; }
        if (S.notes.indexOf('morse') < 0) {
          addNote('morse'); sfx.pick(); renderRoom(null);
          openModal('Morsetabelle', '<div class="note-paper morse-paper">' + 'A E I L M O S T'.split(' ').map(function (L) { return '<span><b>' + L + '</b>' + MORSE[L].replace(/\./g, '·').replace(/-/g, '—') + '</span>'; }).join('') +
            '</div><p>Darunter steht: „Passwort fürs Funkgerät: der Name meiner Mitbewohnerin. – F.“</p>');
          say('Eine Morsetabelle! Notiert.'); return;
        }
        say('Die Schublade ist leer.'); return;
      case 'funk':
        if (sel) return useFail();
        if (f.radio) { say('Aus dem Funkgerät knistert es: „… Seestern hier … wir warten auf euer Licht …“'); return; }
        sfx.look(); morseRadio(); return;
      case 'schluesselkasten':
        if (sel) return useFail();
        if (!f.kasten) { sfx.err(); say('Ein Schlüsselkasten mit Glastür. Er ist elektrisch verriegelt – ein Kabel führt zum Funkgerät.'); return; }
        if (!f.keyS) { f.keyS = true; save(); update(); give('tschluessel'); say('Du nimmst den Schlüssel mit dem Anker am Griff.'); return; }
        say('Der Kasten ist leer.'); return;
      case 'treppe':
        if (sel === 'tschluessel') { take('tschluessel'); openDoor('doorS'); return; }
        if (sel) return useFail();
        sfx.look(); say('Die Tür zur Treppe ist mit einem Vorhängeschloss gesichert. Auf dem Schloss ist ein Anker eingraviert.'); return;
    }
  }
  function actM(id, n) {
    var f = S.f;
    switch (id) {
      case 'wandM': if (sel) return useFail(); say('Eiserne Platten, Nieten und der Geruch von Maschinenöl.'); return;
      case 'kessel': if (sel) return useFail(); goView('kessel'); return;
      case 'niete':
        if (sel) return useFail();
        var r = Math.floor(n / 10), i = n % 10, mk = S.p.marks || (S.p.marks = {}), k = r + '' + i;
        mk[k] = !mk[k]; save();
        var g = $('#stage [data-hs="niete-' + n + '"] .chalk'); if (g) g.setAttribute('opacity', mk[k] ? 1 : 0);
        tone(mk[k] ? 1300 : 900, 0.04, 'triangle', 0.05);
        var cnt = 0; for (var q = 0; q < RIVETS[r]; q++) if (mk[r + '' + q]) cnt++;
        say('Reihe ' + ['oben', 'Mitte', 'unten'][r] + ': ' + cnt + ' Niete' + (cnt === 1 ? '' : 'n') + ' abgehakt.'); return;
      case 'plan':
        if (sel) return useFail();
        addNote('plan'); sfx.look();
        openModal('Wartungsplan', '<div class="note-paper">1. Öl nachfüllen<br>2. Riemen prüfen<br>3. Hebel umlegen<br><br><em>Werkzeugkiste: Zahl der Nieten am Kessel – obere Reihe, mittlere Reihe, untere Reihe.</em></div>');
        say('Ein Wartungsplan. Notiert.'); return;
      case 'werkzeugkiste':
        if (sel) return useFail();
        if (f.box) { say('Die Werkzeugkiste ist offen – Schraubenschlüssel, Zangen, Putzlappen.'); return; }
        sfx.look();
        wheels({
          key: 'boxM', count: 3, n: 10, title: 'Werkzeugkiste',
          intro: 'Ein Zahlenschloss mit drei Rädern.',
          render: function (v) { return String(v); }, label: function (v) { return String(v); },
          solution: RIVETS.slice(), okMsg: 'Klick – die Kiste springt auf!',
          idea: 'Der Wartungsplan an der Wand verrät es: Zähl die Nieten am großen Öltank – jede Reihe ergibt eine Ziffer. Tipp: Am Tank kannst du gezählte Nieten antippen, dann bekommen sie einen Kreidehaken.',
          done: function () { f.box = true; save(); update(); sfx.open(); give('riemen'); say('Ganz unten in der Kiste: ein breiter Antriebsriemen!'); }
        });
        return;
      case 'rohre':
        if (sel) return useFail();
        if (f.oil) { say('Das Öl fließt durch die Rohre zum Motor.'); return; }
        sfx.look(); pipesPuzzle(); return;
      case 'motor':
        if (sel === 'riemen') { take('riemen'); f.belt = true; save(); update(); sfx.click(); say('Du spannst den Riemen vom Motor zum großen Zahnrad. Passt!'); return; }
        if (sel) return useFail();
        say(f.belt ? 'Der Motor ist mit dem Zahnrad verbunden.' : 'Ein Motor mit Schwungrad. Eine leere Rille zeigt: Hier fehlt ein Riemen zum Zahnrad.'); sfx.look(); return;
      case 'hebel':
        if (sel) return useFail();
        if (f.running) return;
        if (!f.oil) { sfx.err(); [0, 0.15, 0.3].forEach(function (d) { tone(70, 0.1, 'sawtooth', 0.06, d); }); say('Tuck … tuck … pfft. Der Motor stottert und geht aus. Er bekommt kein Öl!'); return; }
        if (!f.belt) { tone(80, 0.8, 'sawtooth', 0.05); say('Der Motor brummt los – aber das große Zahnrad dreht sich nicht. Es fehlt die Verbindung.'); return; }
        f.running = true; save(); renderRoom(null);
        tone(70, 1.2, 'sawtooth', 0.06, 0, 110); sfx.ok();
        openDoor('doorM'); return;
    }
  }
  function actL(id, n) {
    var f = S.f;
    switch (id) {
      case 'wandL': if (sel) return useFail(); say('Ganz oben im Turm. Der Wind pfeift ums Glas.'); return;
      case 'tasche':
        if (sel) return useFail();
        if (!f.tuchTaken) { f.tuchTaken = true; save(); update(); give('tuch'); say('Fridas Werkzeugtasche. Obendrauf liegt ein Putztuch.'); return; }
        say('Hammer, Schraubenzieher, Ersatzbirnen – alles kaputt.'); return;
      case 'scheiben':
        if (sel && sel !== 'tuch') return useFail();
        if (f.clean) { say('Die Scheiben sind blitzblank. Eingeritzte Zeichen: Fisch, Anker, Muschel.'); return; }
        if (!has('tuch')) { sfx.look(); say('Die Scheiben sind schwarz vor Ruß. Ohne Tuch siehst du nichts – und hinaus leuchten kann auch keiner.'); return; }
        sel = null; renderInv(); goView('fenster'); return;
      case 'pane':
        if (sel) return useFail();
        if (S.f['pane' + n]) { say('Diese Scheibe ist sauber.'); return; }
        var P = PANES[n], pt = lastSvgPt && lastPt ? lastSvgPt : { x: P[0] + P[2] / 2, y: P[1] + P[3] / 2 };
        wipeAt(n, pt.x, pt.y); say('Wisch mit dem Finger über die Scheibe – halt gedrückt und reib hin und her.'); return;
      case 'zettelL':
        if (sel) return useFail();
        addNote('kennung'); sfx.look();
        openModal('Zettel an der Linse', '<div class="note-paper">Kennung Möwenfels:<br><strong style="font-size:1.4em;letter-spacing:.1em">lang – kurz – kurz – lang</strong><br><br><em>Jeder Leuchtturm blinkt anders, damit Schiffe ihn erkennen. – F.</em></div>');
        say('Die Kennung vom Möwenfels. Notiert.'); return;
      case 'dose':
        if (sel) return useFail();
        if (f.dose) { say('Die Dose ist leer.'); return; }
        sfx.look();
        wheels({
          key: 'doseL', count: 3, n: DOSE_SYMS.length, symbols: true, title: 'Ersatzteil-Dose',
          intro: 'Eine blaue Dose mit drei Symbolrädern auf dem Deckel. Darauf steht: „Ersatz-Glühstrumpf“.',
          render: function (v) { return symSvg(DOSE_SYMS[v], '#14306a'); }, label: function (v) { return SYM_NAME[DOSE_SYMS[v]]; },
          solution: [1, 0, 3], okMsg: 'Der Deckel dreht sich auf!',
          idea: 'Die Fensterscheiben sind voller Ruß. Wenn du sie putzt, kommen eingeritzte Zeichen zum Vorschein – von links nach rechts gelesen.',
          done: function () { f.dose = true; save(); update(); sfx.open(); give('gluehstrumpf'); say('In der Dose liegt ein Glühstrumpf – genau das, was der Lampe fehlt!'); }
        });
        return;
      case 'lampe':
        if (sel === 'gluehstrumpf') { take('gluehstrumpf'); f.mantle = true; save(); update(); sfx.click(); say('Vorsichtig setzt du den Glühstrumpf in die Lampe. Jetzt muss sie nur noch gezündet werden – am Schaltpult.'); return; }
        if (sel) return useFail();
        say(f.mantle ? 'Die Lampe ist bereit. Das Schaltpult zündet sie.' : 'Die große Linse. In der Lampe in ihrer Mitte ist der Glühstrumpf zerrissen – ohne ihn bleibt es dunkel.'); sfx.look(); return;
      case 'pultL':
        if (sel) return useFail();
        if (f.lit) return;
        sfx.look(); sequencer(); return;
    }
  }

  /* ---------- Tipps: Leuchtturm ---------- */
  function hintTurm(rk) {
    var f = S.f, seen = function (k) { return S.notes.indexOf(k) >= 0; };
    if (rk === 'boot') {
      if (!f.oelTaken) return f.tarp ? ['oel', 'Im Boot liegt jetzt etwas Nützliches.', 'Tippe die Ölkanne im Boot an.'] : ['plane', 'Unter der Plane auf dem Boot könnte etwas liegen.', 'Tippe auf die Plane über dem Ruderboot.'];
      if (!f.oiled) return ['oil', 'Die Seilwinde neben dem Tor ist verrostet.', 'Wähle die Ölkanne und tippe auf die Seilwinde.'];
      if (!f.chestB) return seen('logbuch') ? ['chest2', 'Die Flaggen an der Leine sind der Code – aber rückwärts gelesen.', 'Stelle die Seekiste auf: Blau-Weiß-Blau, Rot, Gelb mit Punkt, Blau-Gelb.'] : ['chest', 'Die Seekiste hat ein Flaggenschloss. Lies das Logbuch auf dem Fass.', 'Lies die Flaggen an der Leine von rechts nach links: Blau-Weiß-Blau, Rot, Gelb mit Punkt, Blau-Gelb.'];
      if (!f.crankOn) return ['crank', 'Der Winde fehlt ein Griff.', 'Wähle die Kurbel und tippe auf die Seilwinde.'];
      return ['wind', 'Mit der Winde ziehst du das Tor hoch.', 'Tippe auf die Winde und dreh die Kurbel dreimal ganz herum – im Kreis ziehen oder oft antippen.'];
    }
    if (rk === 'stube') {
      if (!f.drawerS) return seen('kurs') ? ['needle', 'Der Kurs der Seestern steht im Logbuch. Der Kompass liegt auf dem Kartentisch.', 'Tippe auf den Kartentisch und dreh die Kompassnadel auf NO (Nordost).'] : ['kurs', 'Im Regal steht ein rotes Logbuch.', 'Lies das rote Logbuch, dann dreh am Kartentisch die Kompassnadel auf NO.'];
      if (!seen('morse')) return ['morse', 'Die Schublade im Kartentisch ist aufgesprungen.', 'Tippe auf den Kartentisch und dann auf die offene Schublade.'];
      if (!f.radio) return seen('mia') ? ['radio2', 'Das Passwort ist der Name auf dem Fressnapf.', 'Morse am Funkgerät MIA: M = lang lang, I = kurz kurz, A = kurz lang. Nach jedem Buchstaben „Buchstabe fertig“, am Ende „Senden“.'] : ['radio', 'Das Passwort ist der Name von Fridas Mitbewohnerin – sie schläft im Sessel. Schau auf ihren Napf.', 'Morse am Funkgerät MIA: M = lang lang, I = kurz kurz, A = kurz lang.'];
      if (!f.keyS) return ['keyS', 'Der Schlüsselkasten hat sich geöffnet.', 'Tippe den Schlüsselkasten an.'];
      return ['doorS', 'Der Schlüssel hat einen Anker – wie das Schloss an der Treppentür.', 'Wähle den Treppenschlüssel und tippe auf die Tür zur Treppe.'];
    }
    if (rk === 'masch') {
      if (!f.oil) return ['pipes', 'Der Motor bekommt kein Öl. Sieh dir die Rohrwand an.', 'Tippe auf die Rohrwand und dreh die Rohrstücke, bis das Öl vom Tank bis zum Motor fließt. Im Rätsel zeigt dir der Tipp-Knopf Rohr für Rohr.'];
      if (!f.box) return seen('plan') ? ['box2', 'Zähl die Nieten am Öltank, Reihe für Reihe.', 'Oben 5, Mitte 8, unten 3: Stelle die Werkzeugkiste auf 5 – 8 – 3.'] : ['box', 'An der Wand hängt ein Wartungsplan.', 'Lies den Wartungsplan. Dann zähle am Öltank die Nieten: 5 – 8 – 3.'];
      if (!f.belt) return ['belt', 'Dem Motor fehlt die Verbindung zum Zahnrad.', 'Wähle den Antriebsriemen und tippe auf den Motor.'];
      return ['lever', 'Öl fließt, der Riemen sitzt.', 'Leg den roten Hauptschalter um.'];
    }
    if (!f.mantle) {
      if (!f.dose) {
        if (!f.clean) return has('tuch') || f.tuchTaken ? ['wipe', 'Die Scheiben sind voller Ruß. Darunter verbirgt sich etwas.', 'Tippe auf die Scheiben und wisch mit dem Finger über alle drei, bis sie sauber sind.'] : ['tuch', 'Zum Putzen brauchst du etwas. Sieh dir Fridas Tasche an.', 'Tippe die Werkzeugtasche unten links an.'];
        return ['dose', 'Die Zeichen auf den Scheiben passen zur Dose im Regal.', 'Stelle die Dose auf Fisch – Anker – Muschel.'];
      }
      return ['mantle', 'In der Lampe fehlt der Glühstrumpf.', 'Wähle den Glühstrumpf und tippe auf die große Linse.'];
    }
    return seen('kennung') ? ['seq2', 'Das Schaltpult stellt das Blinkmuster ein.', 'Stell die Schalter auf lang – kurz – kurz – lang und tippe „Leuchtfeuer zünden“.'] : ['seq', 'Am Sockel der Linse klebt ein gelber Zettel.', 'Die Kennung ist lang – kurz – kurz – lang. Stell sie am Schaltpult ein und zünde.'];
  }

  /* ================= Tipps ================= */
  function hintFor() {
    var f = S.f, rk = ROOMS[S.room].key;
    if (ROOMS[S.room].hint) return ROOMS[S.room].hint(f, function (k) { return S.notes.indexOf(k) >= 0; });
    if (rk === 'kueche' || rk === 'werk' || rk === 'uhr') return hintNew(rk);
    if (rk === 'boot' || rk === 'stube' || rk === 'masch' || rk === 'laterne') return hintTurm(rk);
    if (rk === 'arbeit') {
      if (!f.painting) return ['bild', 'Bilder hängen selten ohne Grund schief …', 'Tippe auf das Gemälde mit dem Leuchtturm.'];
      if (!f.lupe && !f.drawer) return S.notes.indexOf('tinte') >= 0 || f.lupeSeen ? ['lupe2', 'Unter den Papieren auf dem Schreibtisch lag etwas.', 'Tippe auf den Schreibtisch, schiebe den Brief zur Seite und nimm die Lupe.'] : ['lupe', 'Die Zahlen auf den bunten Büchern sind winzig. Auf dem Schreibtisch liegt vielleicht etwas Hilfreiches.', 'Tippe auf den Schreibtisch, schiebe die Papiere zur Seite und nimm die Lupe.'];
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
    if (rk === 'labor') {
      if (!f.cab) return ['cab', 'Der Schrank hat ein Feld mit neun Lämpchen. Alle sollen leuchten.', 'Tippe die drei dunklen Lämpchen an: oben links, Mitte, unten rechts.'];
      if (!f.bloom) {
        if (f.kanneIn) return ['fill2', 'Die Gießkanne steht im Spülbecken.', f.kanneFull ? 'Die Kanne ist voll – tippe sie an, um sie zu nehmen.' : 'Dreh einen Wasserhahn auf und warte, bis die Kanne voll ist. Dann tippe sie an.'];
        if (has('kanne')) return ['fill', 'Die Gießkanne ist leer.', 'Tippe auf die Spüle, stell die Gießkanne ins Becken und dreh einen Wasserhahn auf.'];
        return ['bloom', 'Die große Knospe hat Durst.', 'Wähle die volle Gießkanne und tippe auf die Pflanze.'];
      }
      if (!f.gear) return ['gear', 'Der Maschine neben der Tür fehlt etwas Rundes.', 'Wähle das Zahnrad und tippe auf die Maschine.'];
      return ['dials', 'Die Tafel zeigt eine Reihenfolge von Kolben – und die Kolben tragen Symbole.', 'Stelle die Drehscheiben auf Mond – Dreieck – Kreis.'];
    }
    if (!f.chest) return ['chest', 'Auf der Truhe ist eine Musiknote. Vielleicht öffnet Musik sie.', 'Spiele auf dem Glockenspiel die Punkte vom Notenblatt: 3 – 5 – 1 – 4 – 2 – 3.'];
    if (!f.lens) return ['lens', 'Das Fernrohr ist blind.', 'Wähle die Linse und tippe auf das Fernrohr.'];
    if (!f.sky) return ['sky', 'Schau durch das Fernrohr und such den Himmel ab.', 'Tippe auf das Fernrohr. Die Sternenbahn liegt weit oben rechts – zieh den Himmel nach unten links oder benutze die Pfeile.'];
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
    if (!playing || !el.wrap.hidden || viewBusy) return;
    var id = node.getAttribute('data-hs'), m = /^(.+)-(\d+)$/.exec(id);
    tip.hidden = true;
    if (!node.classList.contains('bg') && !node.hasAttribute('data-drag') && !opts.calm) { node.classList.remove('poke'); void node.getBoundingClientRect(); node.classList.add('poke'); }
    ROOMS[S.room].act(m ? m[1] : id, m ? +m[2] : -1);
    save();
  }
  el.stage.addEventListener('click', function (e) {
    if (Date.now() < noClickUntil) return;
    if (e.target.closest('[data-back]')) { leaveView(); return; }
    var tn = e.target.closest('[data-turn]'); if (tn) { turnWall(+tn.getAttribute('data-turn')); return; }
    var n = e.target.closest('[data-hs]'); if (n) activate(n);
  });
  el.stage.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    var tn = e.target.closest('[data-turn]'); if (tn) { e.preventDefault(); turnWall(+tn.getAttribute('data-turn')); return; }
    var n = e.target.closest('[data-hs]'); if (n) { e.preventDefault(); activate(n); }
  });
  /* ================= Räume mit mehreren Wänden / Tunnel-Abschnitten ================= */
  /* Level mit mehreren Räumen: R.areas = [{ name, walls: [Wandnummern] }] – gedreht wird nur innerhalb eines Raums */
  function areaOf(R, k) { if (!R.areas) return null; for (var i = 0; i < R.areas.length; i++) if (R.areas[i].walls.indexOf(k) >= 0) return R.areas[i]; return null; }
  function turnUi(R) {
    var k = S.wall || 0, ar = areaOf(R, k);
    if (ar) {
      var W = ar.walls, m = W.length, j = W.indexOf(k);
      if (m < 2) return '';
      var arrowA = function (d, x, to) {
        return '<g class="turn-btn" data-turn="' + d + '" role="button" tabindex="0" aria-label="Umdrehen nach ' + (d < 0 ? 'links' : 'rechts') + ': ' + R.wallNames[to] + '">' +
          '<circle cx="' + x + '" cy="400" r="46" fill="transparent"/><circle class="tb-bg" cx="' + x + '" cy="400" r="34"/>' +
          '<path d="' + (d < 0 ? 'M' + (x + 7) + ' 384l-16 16 16 16' : 'M' + (x - 7) + ' 384l16 16-16 16') + '" fill="none" stroke="#3a2408" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<text x="' + (d < 0 ? x - 34 : x + 34) + '" y="462" text-anchor="' + (d < 0 ? 'start' : 'end') + '" class="tb-lbl">' + R.wallNames[to] + '</text></g>';
      };
      var dts = '';
      for (var q = 0; q < m; q++) dts += '<circle cx="' + (600 - (m - 1) * 11 + q * 22) + '" cy="784" r="' + (q === j ? 6 : 4) + '" fill="' + (q === j ? '#ffe3a1' : '#ffffff') + '" opacity="' + (q === j ? 1 : 0.4) + '"/>';
      return '<g class="turn-ui">' + (m === 2 ? arrowA(1, 1154, W[(j + 1) % m]) : arrowA(-1, 46, W[(j + m - 1) % m]) + arrowA(1, 1154, W[(j + 1) % m])) + '<g pointer-events="none">' + dts + '</g></g>';
    }
    var n = R.walls.length, L = (k + n - 1) % n, Rt = (k + 1) % n;
    var arrow = function (d, x, to) {
      return '<g class="turn-btn" data-turn="' + d + '" role="button" tabindex="0" aria-label="Umdrehen nach ' + (d < 0 ? 'links' : 'rechts') + ': ' + R.wallNames[to] + '">' +
        '<circle cx="' + x + '" cy="400" r="46" fill="transparent"/><circle class="tb-bg" cx="' + x + '" cy="400" r="34"/>' +
        '<path d="' + (d < 0 ? 'M' + (x + 7) + ' 384l-16 16 16 16' : 'M' + (x - 7) + ' 384l16 16-16 16') + '" fill="none" stroke="#3a2408" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<text x="' + (d < 0 ? x - 34 : x + 34) + '" y="462" text-anchor="' + (d < 0 ? 'start' : 'end') + '" class="tb-lbl">' + R.wallNames[to] + '</text></g>';
    };
    var dots = '';
    for (var i = 0; i < n; i++) dots += '<circle cx="' + (600 - (n - 1) * 11 + i * 22) + '" cy="784" r="' + (i === k ? 6 : 4) + '" fill="' + (i === k ? '#ffe3a1' : '#ffffff') + '" opacity="' + (i === k ? 1 : 0.4) + '"/>';
    return '<g class="turn-ui">' + arrow(-1, 46, L) + arrow(1, 1154, Rt) + '<g pointer-events="none">' + dots + '</g></g>';
  }
  function goWall(k, dir, msg) {
    var R = ROOMS[S.room]; if (!R.walls || viewBusy) return;
    var n = R.walls.length; k = (k + n) % n;
    var seenW = S.p._w || (S.p._w = [0]), first = seenW.indexOf(k) < 0;
    if (first) seenW.push(k);
    S.wall = k; save(); tip.hidden = true;
    tone(dir < 0 ? 330 : 392, 0.06, 'triangle', 0.035);
    renderRoom(dir < 0 ? 'turn-l' : 'turn-r');
    var wi = R.wallIntro && R.wallIntro[k];
    if (msg) say(msg); else if (first && wi) say(wi); else if (R.wallNames) say(R.wallNames[k] + '.');
    if (lastPt == null) { var f = $('#stage [data-turn="' + (dir < 0 ? -1 : 1) + '"]'); if (f) f.focus({ preventScroll: true }); }
  }
  function turnWall(d) {
    if (!playing || !el.wrap.hidden || !S || S.view) return;
    var R = ROOMS[S.room]; if (!R.walls || !R.turn) return;
    var ar = areaOf(R, S.wall || 0);
    if (ar) { var W = ar.walls, m = W.length; if (m < 2) return; goWall(W[(W.indexOf(S.wall || 0) + d + m) % m], d); return; }
    goWall((S.wall || 0) + d, d);
  }
  document.addEventListener('keydown', function (e) {
    if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && playing && el.wrap.hidden && S && !S.view && ROOMS[S.room].turn && !(e.target && e.target.closest && e.target.closest('input, textarea'))) {
      e.preventDefault(); turnWall(e.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  /* ================= Ansichten, Ziehen, Zeiger-Hilfen ================= */
  var viewBusy = false, lastPt = null, lastSvgPt = null;
  function goView(key, msg) {
    var R = ROOMS[S.room], V = R.views && R.views[key];
    if (!V || viewBusy) return;
    viewBusy = true; tip.hidden = true;
    var kb = el.stage.contains(document.activeElement) && !lastPt;
    var sc = $('.scene', el.stage), delay = opts.calm ? 0 : 230;
    if (sc && delay) {
      if (lastPt) { var r = sc.getBoundingClientRect(); sc.style.transformOrigin = (lastPt.x - r.left) + 'px ' + (lastPt.y - r.top) + 'px'; }
      sc.classList.add('zoom-go');
    }
    sfx.look();
    setTimeout(function () {
      S.view = key; save(); renderRoom('view-in'); viewBusy = false;
      say(msg || V.intro);
      if (kb) { var f = $('#stage .view .hs:not(.bg)'); if (f) f.focus(); }
    }, delay);
  }
  function leaveView() {
    if (!S.view || viewBusy) return;
    var V = ROOMS[S.room].views[S.view];
    S.view = null; pickedPlug = -1; save(); sfx.click(); tip.hidden = true;
    renderRoom('view-out');
    say('Du trittst einen Schritt zurück.');
    if (V && V.from) { var n = $('#stage [data-hs="' + V.from + '"]'); if (n && document.activeElement === document.body && !lastPt) n.focus(); }
  }

  var tip = document.createElement('div'); tip.className = 'hs-tip'; tip.hidden = true; tip.setAttribute('aria-hidden', 'true'); document.body.appendChild(tip);
  var follower = document.createElement('div'); follower.className = 'cursor-item'; follower.hidden = true; follower.setAttribute('aria-hidden', 'true'); document.body.appendChild(follower);
  function toSvg(svg, e) {
    var m = svg && svg.getScreenCTM(); if (!m) return { x: 0, y: 0 };
    var pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; return pt.matrixTransform(m.inverse());
  }
  el.stage.addEventListener('pointerdown', function (e) {
    lastPt = { x: e.clientX, y: e.clientY };
    var sc = $('.scene', el.stage); if (sc) lastSvgPt = toSvg(sc, e);
  }, true);
  document.addEventListener('keydown', function () { lastPt = null; }, true);
  document.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') { tip.hidden = true; follower.hidden = true; return; }
    var inStage = playing && el.wrap.hidden && el.stage.contains(e.target);
    var n = inStage && !drag ? e.target.closest('.hs:not(.bg)') : null;
    if (n) {
      var t = (sel ? ITEMS[sel].name + ' → ' : '') + n.getAttribute('aria-label').split(' – ')[0];
      if (tip.textContent !== t) tip.textContent = t;
      tip.hidden = false;
      var left = e.clientX + 18 + tip.offsetWidth > window.innerWidth - 8 ? e.clientX - 12 - tip.offsetWidth : e.clientX + 18;
      tip.style.transform = 'translate(' + left + 'px,' + (e.clientY + (sel ? 48 : 22)) + 'px)';
    } else tip.hidden = true;
    if (sel && inStage) {
      if (follower.getAttribute('data-id') !== sel) { follower.innerHTML = itemIcon(sel); follower.setAttribute('data-id', sel); }
      follower.hidden = false; follower.style.transform = 'translate(' + (e.clientX + 6) + 'px,' + (e.clientY + 6) + 'px)';
    } else follower.hidden = true;
  });
  el.stage.addEventListener('pointerleave', function () { tip.hidden = true; follower.hidden = true; });

  function flyToInv(id) {
    if (!lastPt || opts.calm || !Element.prototype.animate) return;
    var slot = $('[data-item="' + id + '"]', el.inv); if (!slot) return;
    var r = slot.getBoundingClientRect(), fl = document.createElement('div');
    fl.className = 'fly'; fl.innerHTML = itemIcon(id); document.body.appendChild(fl);
    var sx = lastPt.x - 32, sy = lastPt.y - 32, tx = r.left + r.width / 2 - 32, ty = r.top + r.height / 2 - 32;
    slot.style.visibility = 'hidden';
    var a = fl.animate([
      { transform: 'translate(' + sx + 'px,' + sy + 'px) scale(1.5)', opacity: 0.4 },
      { transform: 'translate(' + ((sx + tx) / 2) + 'px,' + (Math.min(sy, ty) - 140) + 'px) scale(1.2)', opacity: 1, offset: 0.45 },
      { transform: 'translate(' + tx + 'px,' + ty + 'px) scale(.75)', opacity: 1 }
    ], { duration: 700, easing: 'cubic-bezier(.45,0,.25,1)' });
    a.onfinish = function () { fl.remove(); var s2 = $('[data-item="' + id + '"]', el.inv); if (s2) { s2.style.visibility = ''; s2.classList.remove('land'); void s2.offsetWidth; s2.classList.add('land'); } };
  }

  /* Ziehen mit Finger oder Maus */
  var drag = null, noClickUntil = 0;
  var DRAG = {
    paper: {
      start: function (d) { d.i = +d.id.split('-')[1]; d.o0 = paperOff(d.i).slice(); d.n.parentNode.appendChild(d.n); tone(240, 0.05, 'triangle', 0.04); },
      move: function (d, p) {
        var P = PAPERS[d.i], o = [d.o0[0] + p.x - d.x0, d.o0[1] + p.y - d.y0];
        o[0] = clamp(o[0], 90 - P.x, 1110 - P.x); o[1] = clamp(o[1], 90 - P.y, 710 - P.y);
        d.o = o; d.n.style.transform = 'translate(' + o[0] + 'px,' + o[1] + 'px)';
      },
      end: function (d) { if (d.o) { S.p.papers[d.i] = d.o; save(); } tone(200, 0.06, 'triangle', 0.04); afterPapers(); }
    },
    plug: {
      start: function (d) { d.w = +d.id.split('-')[1]; d.px = +d.n.getAttribute('data-x'); d.py = +d.n.getAttribute('data-y'); d.n.parentNode.appendChild(d.n); pickedPlug = -1; },
      move: function (d, p) {
        var x = d.px + p.x - d.x0, y = d.py + p.y - d.y0; d.x = x; d.y = y;
        d.n.style.transform = 'translate(' + x + 'px,' + y + 'px)';
        var c = $('#cable-' + d.w), c2 = $('#cableHi-' + d.w); if (c) c.setAttribute('d', cableD(d.w, x, y)); if (c2) c2.setAttribute('d', cableD(d.w, x, y));
      },
      end: function (d) {
        var best = -1, bd = 120;
        SOCK_X.forEach(function (sx, i) { var dd = Math.hypot(d.x - sx, d.y - 40 - SOCK_Y); if (dd < bd) { bd = dd; best = i; } });
        if (best >= 0 && !S.f.power) plugInto(d.w, best);
        else { unplug(d.w); renderRoom(null); }
      }
    },
    hand: {
      start: function (d) { d.h = +d.id.split('-')[1]; d.g = $('.hand-rot', d.n); activeHand = d.h; $$('#stage .hand').forEach(function (n) { n.classList.toggle('active', n === d.n); }); },
      move: function (d, p) {
        var a = (Math.atan2(p.x - 600, -(p.y - 400)) * 180 / Math.PI + 360) % 360;
        rotTo(d.g, a);
        var k = Math.round(a / 30) % 12; if (k !== d.k) { d.k = k; tone(1500, 0.02, 'square', 0.03); }
      },
      end: function (d) { if (d.k != null) setHand(d.h, d.k); }
    },
    crank: {
      start: function (d, p) { d.last = Math.atan2(p.y - 400, p.x - 600) * 180 / Math.PI; d.g = $('#stage .crank-rot'); d.tick = 0; },
      move: function (d, p) {
        if (S.f.doorB) return;
        var a = Math.atan2(p.y - 400, p.x - 600) * 180 / Math.PI, da = ((a - d.last + 540) % 360) - 180; d.last = a;
        var nv = clamp((S.p.crank || 0) + da, 0, 1080);
        d.node = d.g; crankTo(nv);
        if (d.g) { d.g.setAttribute('data-a', S.p.crank); d.g.style.transform = 'rotate(' + S.p.crank + 'deg)'; }
        d.tick += Math.abs(da); if (d.tick > 30) { d.tick = 0; tone(260 + (S.p.crank / 1080) * 200, 0.04, 'triangle', 0.05); }
      },
      end: function () { save(); if (!S.f.doorB) say((S.p.crank || 0) < 1080 ? 'Das Tor ist ' + Math.round((S.p.crank || 0) / 10.8) + ' % oben. Weiterdrehen!' : ''); }
    },
    needle: {
      start: function (d) { d.g = $('.needle-rot', d.n); },
      move: function (d, p) {
        var a = (Math.atan2(p.x - 850, -(p.y - 380)) * 180 / Math.PI + 360) % 360;
        rotTo(d.g, a);
        var k = Math.round(a / 45) % 8; if (k !== d.k) { d.k = k; tone(1400, 0.02, 'square', 0.03); }
      },
      end: function (d) { if (d.k != null) setNeedle(d.k); else rotTo(d.g, needleIdx() * 45); }
    },
    wipe: {
      start: function (d, p) { d.i = +d.id.split('-')[1]; wipeAt(d.i, p.x, p.y); },
      move: function (d, p) { wipeAt(d.i, p.x, p.y); },
      end: function () { save(); }
    },
    pan: {
      start: function (d) { d.p0 = panArr().slice(); },
      move: function (d, p) { var np = panClamp([d.p0[0] + (p.x - d.x0) * 1.6, d.p0[1] + (p.y - d.y0) * 1.6]); S.p.pan = np; applyPan(np); },
      end: function () { save(); checkSky(); }
    }
  };
  el.stage.addEventListener('pointerdown', function (e) {
    if (e.button > 0) return;
    var n = e.target.closest('[data-drag]'); if (!n || !playing || !el.wrap.hidden || viewBusy) return;
    if (S.f.power && n.getAttribute('data-drag') === 'plug') return;
    var svg = n.ownerSVGElement, p = toSvg(svg, e);
    drag = { n: n, kind: n.getAttribute('data-drag'), id: n.getAttribute('data-hs'), x0: p.x, y0: p.y, moved: false, pid: e.pointerId, svg: svg };
  });
  el.stage.addEventListener('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.pid) return;
    var p = toSvg(drag.svg, e);
    if (!drag.moved) {
      if (Math.hypot(p.x - drag.x0, p.y - drag.y0) < 10) return;
      drag.moved = true; tip.hidden = true;
      DRAG[drag.kind].start(drag, p);
      try { drag.n.setPointerCapture(drag.pid); } catch (x) { /* egal */ }
      drag.n.classList.add('dragging'); el.stage.classList.add('is-dragging');
    }
    e.preventDefault();
    DRAG[drag.kind].move(drag, p);
  });
  function endDrag(e) {
    if (!drag) return;
    var d = drag; drag = null;
    if (!d.moved) return;
    d.n.classList.remove('dragging'); el.stage.classList.remove('is-dragging');
    noClickUntil = Date.now() + 350;
    DRAG[d.kind].end(d, toSvg(d.svg, e));
  }
  el.stage.addEventListener('pointerup', endDrag);
  el.stage.addEventListener('pointercancel', endDrag);
  el.stage.addEventListener('keydown', function (e) {
    var n = e.target.closest && e.target.closest('[data-hs]'); if (!n || !playing || !el.wrap.hidden) return;
    var id = n.getAttribute('data-hs'), dir = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key];
    if (dir == null) return;
    if (/^zeiger-/.test(id)) {
      e.preventDefault(); var h = +id.split('-')[1]; activeHand = h;
      setHand(h, Math.round(handAngle(h) / 30 + dir + 12) % 12);
    } else if (id === 'himmel') {
      e.preventDefault(); var k = { ArrowLeft: 0, ArrowRight: 1, ArrowUp: 2, ArrowDown: 3 }[e.key]; panBy(k);
    } else if (id === 'nadel') {
      e.preventDefault(); setNeedle(needleIdx() + dir);
    } else if (id === 'griff' && dir > 0) {
      e.preventDefault(); activate(n);
    }
  });
  function panBy(k) {
    var p = panArr().slice(), st = 180;
    if (k === 0) p[0] += st; else if (k === 1) p[0] -= st; else if (k === 2) p[1] += st; else p[1] -= st;
    S.p.pan = panClamp(p); save(); applyPan(S.p.pan); tone(600 + k * 40, 0.04, 'sine', 0.05);
    checkSky();
  }
  function afterPapers() {
    if (!S.f.lupeSeen && !covered(0) && !S.f.lupe) { S.f.lupeSeen = true; save(); say('Unter dem Brief liegt eine Lupe!'); }
    else if (!S.f.skizzeSeen && !covered(1)) { S.f.skizzeSeen = true; save(); say('Unter dem Rechenblatt kommt eine Skizze zum Vorschein.'); }
  }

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
      '<button class="btn" type="button" data-restart><svg class="i"><use href="#i-restart"/></svg><span>Level neu starten</span></button>' +
      '<button class="btn" type="button" data-levels><svg class="i"><use href="#i-map"/></svg><span>Levelkarte</span></button>' +
      '<a class="btn" href="' + COLLECTION + '"><svg class="i"><use href="#i-grid"/></svg><span>Zur Spielesammlung</span></a>' +
      '<p style="margin:4px 0 0;text-align:center"><small>Dein Fortschritt wird automatisch gespeichert. Die Zeit läuft in der Pause nicht weiter.</small></p></div>', {
      pause: true,
      onOpen: function (b) {
        b.addEventListener('click', function (e) {
          var t = e.target.closest('[data-opt]');
          if (t) { var k = t.getAttribute('data-opt'); opts[k] = !opts[k]; t.setAttribute('aria-checked', String(opts[k])); applyOpts(); sfx.click(); return; }
          if (e.target.closest('[data-resume]')) closeModal();
          if (e.target.closest('[data-restart]')) confirmRestart();
          if (e.target.closest('[data-levels]')) { closeModal(true); showMap(undefined, houseOf(S.room)); }
        });
      }
    });
  }
  function confirmRestart() {
    closeModal(true);
    openModal('Level neu starten?', '<p>Dein Fortschritt in diesem Level geht dabei verloren.</p><div class="acts" style="display:flex;gap:12px;flex-wrap:wrap"><button class="btn primary" type="button" data-yes><svg class="i"><use href="#i-restart"/></svg><span>Ja, neu starten</span></button><button class="btn" type="button" data-no data-focus><span>Abbrechen</span></button></div>', {
      pause: true,
      onOpen: function (b) {
        $('[data-yes]', b).addEventListener('click', function () { closeModal(true); startLevel(S.room); });
        $('[data-no]', b).addEventListener('click', function () { closeModal(true); });
      }
    });
  }

  /* ================= Weitere Häuser (houses/*.js) =================
     Jede Haus-Datei legt eine Funktion in window.ESCAPE_HOUSES ab. Sie bekommt hier die Werkzeuge
     des Spiels (API) und meldet ihr Haus mit A.addHouse({...}) an. */
  HOUSES[0].art = function (x, y, s, done) { return houseArt(x, y, s, done); };
  HOUSES[0].artH = 290; HOUSES[0].doneTitle = 'Du bist entkommen!';
  HOUSES[0].icon = 'M3 11 12 4l9 7M5 10v10h14V10M10 20v-6h4v6';
  HOUSES[1].art = function (x, y, s, done, dim) { return towerArt(x, y, s * 0.95, done, dim); };
  HOUSES[1].artH = 330; HOUSES[1].doneTitle = 'Das Licht brennt wieder!';
  HOUSES[1].icon = 'M9 21 10.5 7h3L15 21ZM8 7h8M10 4h4v3h-4ZM12 4V2.5M4 9l4-1M20 9l-4-1';

  /* Allgemeines Zahlenschloss mit Tastenfeld */
  /* Gegenstand von beiden Seiten ansehen (Karte, Foto, Schublade von unten …) */
  function inspect(o) {
    var k = o.start || 0, seen = {};
    var html = '<div class="insp">' + (o.intro ? '<p>' + o.intro + '</p>' : '') +
      '<div class="insp-card" data-flip role="button" tabindex="0" aria-label="Umdrehen"><div class="insp-in">' +
      o.sides.map(function (s, i) { return '<div class="insp-side s' + i + '">' + s.svg + '</div>'; }).join('') + '</div></div>' +
      '<div class="simon-row"><button class="btn small" type="button" data-flip data-focus><svg class="i"><use href="#i-restart"/></svg><span>' + (o.flipLabel || 'Umdrehen') + '</span></button></div>' +
      '<p class="insp-lbl" aria-live="polite"></p></div>';
    openModal(o.title, html, {
      onOpen: function (b) {
        var show = function () {
          $('.insp-in', b).classList.toggle('flipped', k === 1);
          $('.insp-lbl', b).textContent = o.sides[k].label || '';
          if (!seen[k]) { seen[k] = 1; if (o.onSide) o.onSide(k); }
        };
        show();
        b.addEventListener('click', function (e) { if (e.target.closest('[data-flip]')) { k = 1 - k; sfx.look(); show(); } });
        b.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.insp-card')) { e.preventDefault(); k = 1 - k; show(); } });
      },
      onClose: o.onClose
    });
  }
  /* Buch / Heft zum Durchblättern */
  function book(o) {
    var k = 0, n = o.pages.length;
    var html = '<div class="insp book">' + (o.intro ? '<p>' + o.intro + '</p>' : '') + '<div class="book-page" aria-live="polite"></div>' +
      '<div class="simon-row"><button class="btn small" type="button" data-pg="-1"><svg class="i" style="transform:scaleX(-1)"><use href="#i-play"/></svg><span>Zurück</span></button>' +
      '<span class="book-no"></span><button class="btn small" type="button" data-pg="1" data-focus><span>Weiterblättern</span><svg class="i"><use href="#i-play"/></svg></button></div></div>';
    openModal(o.title, html, {
      onOpen: function (b) {
        var show = function (dir) {
          var pg = $('.book-page', b); pg.innerHTML = o.pages[k].svg; pg.classList.remove('turn-l', 'turn-r'); void pg.offsetWidth; if (dir) pg.classList.add(dir > 0 ? 'turn-r' : 'turn-l');
          $('.book-no', b).textContent = 'Seite ' + (k + 1) + ' von ' + n;
          $('[data-pg="-1"]', b).disabled = k === 0; $('[data-pg="1"]', b).disabled = k === n - 1;
          if (o.onPage) o.onPage(k);
        };
        show(0);
        b.addEventListener('click', function (e) { var t = e.target.closest('[data-pg]'); if (!t || t.disabled) return; k = Math.max(0, Math.min(n - 1, k + +t.getAttribute('data-pg'))); tone(1400, 0.04, 'triangle', 0.02); show(+t.getAttribute('data-pg')); });
      },
      onClose: o.onClose
    });
  }
  function codepad(o) {
    var entry = '', len = o.code.length;
    var html = '<div class="pz">' + (o.intro ? '<p>' + o.intro + '</p>' : '') +
      '<div class="kp-display" aria-live="polite">' + new Array(len + 1).join('<span></span>') + '</div>' +
      '<div class="keypad">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, 'C', 0, 'OK'].map(function (k, i) { return '<button class="pz-btn" type="button" data-k="' + k + '"' + (i === 0 ? ' data-focus' : '') + ' aria-label="' + (k === 'C' ? 'Löschen' : k === 'OK' ? 'Bestätigen' : k) + '">' + k + '</button>'; }).join('') + '</div>' +
      pzHelpHtml(false, !o.idea) + '<div class="pz-status" aria-live="polite"></div></div>';
    function show(b) { $$('.kp-display span', b).forEach(function (s, i) { s.textContent = entry[i] || ''; }); }
    function check(b) {
      if (entry === o.code) solved(o.okMsg || 'Piep! Das Schloss klickt.', o.done);
      else { wrong(o.badMsg || 'Falscher Code.'); entry = ''; setTimeout(function () { show(b); }, 300); }
    }
    openModal(o.title, html, {
      onOpen: function (b) {
        if (o.idea) pzHelp(b, o.key || 'code', o.idea, function () {
          if (o.ready && !o.ready()) return { text: o.notReady || o.idea };
          if (o.code.indexOf(entry) !== 0) return { node: $('[data-k="C"]', b), text: 'Lösch die Eingabe zuerst.' };
          if (entry.length >= len) return null;
          return { node: $('[data-k="' + o.code[entry.length] + '"]', b), text: 'Diese Taste als Nächstes.' };
        });
        b.addEventListener('click', function (e) {
          var k = e.target.closest('[data-k]'); if (!k || k.disabled) return;
          var v = k.getAttribute('data-k');
          sfx.beep();
          if (v === 'C') { entry = ''; status(''); }
          else if (v === 'OK') { if (entry.length) check(b); }
          else if (entry.length < len) { entry += v; status(''); if (entry.length === len) { show(b); setTimeout(function () { check(b); }, 220); return; } }
          show(b);
        });
        b.addEventListener('keydown', function (e) { if (/^[0-9]$/.test(e.key)) { var k = $('[data-k="' + e.key + '"]', b); if (k) k.click(); } });
      }
    });
  }

  var API = {
    $: $, $$: $$, store: store, say: say, toast: toast, give: give, take: take, swap: swap, has: has, addNote: addNote,
    openModal: openModal, closeModal: closeModal, solved: solved, wrong: wrong, status: status,
    pzHelpHtml: pzHelpHtml, pzHelp: pzHelp, pzReset: pzReset, wheels: wheels, codepad: codepad, inspect: inspect, book: book, areaOf: function (k) { return areaOf(ROOMS[S.room], k == null ? S.wall || 0 : k); },
    addChar: function (k, c) { XCHARS[k] = c; }, addStory: function (k, pages) { XSTORY[k] = pages; },
    sfx: sfx, tone: tone, save: save, renderRoom: renderRoom, update: update, openDoor: openDoor, useFail: useFail,
    goView: goView, leaveView: leaveView, goWall: goWall, rng: rng, gearD: gearD, filters: filters, vig: vig,
    vOpen: vOpen, vClose: vClose, hs: hs, hsx: hsx, sym: sym, symSvg: symSvg, SYM_NAME: SYM_NAME, clamp: clamp,
    rotTo: rotTo, rotAttr: rotAttr, DRAG: DRAG, itemIcon: itemIcon, NOTES: NOTES, ITEMS: ITEMS,
    unsel: function () { sel = null; renderInv(); },
    charDefs: function (p) { return charDefs(p); }, eye: function (x, y, l) { return eye(x, y, l); },
    noClick: function (ms) { noClickUntil = Date.now() + (ms || 350); },
    addHouse: function (d) {
      var first = ROOMS.length;
      d.rooms.forEach(function (R, k) {
        if (R.walls) R.svg = function () { return R.walls[S.wall || 0](); };
        ROOMS.push(R);
      });
      var fixBg = function (pages) { return pages.map(function (p) { if (p.bg && typeof p.bg === 'object' && p.bg.r !== undefined) { p.bg.room = first + p.bg.r; delete p.bg.r; } return p; }); };
      if (d.stories) {
        if (d.stories.intro) XSTORY[d.key + '-intro'] = fixBg(d.stories.intro);
        (d.stories.levels || []).forEach(function (pg, k) { if (pg) XSTORY['lvl-' + (first + k)] = fixBg(pg); });
      }
      Object.keys(d.notes || {}).forEach(function (k) { NOTES[k] = d.notes[k]; });
      Object.keys(d.items || {}).forEach(function (k) { ITEMS[k] = { name: d.items[k].name, desc: d.items[k].desc }; if (d.items[k].icon) ITEM_ICON[k] = d.items[k].icon; });
      Object.keys(d.combos || {}).forEach(function (k) { COMBOS[k.split('+').sort().join('+')] = d.combos[k]; });
      Object.keys(d.doors || {}).forEach(function (k) { DOOR_MSG[k] = d.doors[k]; });
      Object.keys(d.chars || {}).forEach(function (k) { XCHARS[k] = d.chars[k]; });
      HOUSES.push({ key: d.key, name: d.name, short: d.short, first: first, count: d.rooms.length, art: d.art, artH: d.artH, icon: d.icon, theme: d.theme, layout: d.layout, goal: d.goal, doneTitle: d.doneTitle, oldMap: d.oldMap });
      return first;
    }
  };
  Object.defineProperty(API, 'S', { get: function () { return S; } });
  Object.defineProperty(API, 'sel', { get: function () { return sel; } });
  Object.defineProperty(API, 'lastSvgPt', { get: function () { return lastSvgPt; } });
  (window.ESCAPE_HOUSES || []).forEach(function (f) { try { f(API); } catch (err) { if (window.console) console.error('Haus konnte nicht geladen werden', err); } });
  (function layoutMigrate() {
    // Level werden über ihre Nummer gespeichert. Bekommt ein Haus neue Level, rutschen die folgenden Häuser nach hinten:
    // gespeicherte Sterne, Freischaltung, Spielstand und gesehene Geschichten ziehen mit um.
    var KEY_LAYOUT = 'escape-layout-v1', KS = 'erfinderhaus-story-v1';
    var now = {}; HOUSES.forEach(function (H) { now[H.key] = H.count; });
    var old = store.get(KEY_LAYOUT) || { haus: 6, turm: 4, burg: 3, labor: 3, schule: 3 };
    var same = HOUSES.every(function (H) { return old[H.key] === H.count; });
    if (!same) {
      var map = {}, oi = 0;
      HOUSES.forEach(function (H) { var c = old[H.key] || 0, om = H.oldMap && H.oldMap[c]; for (var j = 0; j < c; j++) map[oi + j] = om ? (om[j] == null ? null : H.first + om[j]) : j < H.count ? H.first + j : null; oi += c; }); // oldMap: wenn ein Level eingeschoben wurde
      var conv = function (i) { i = +i; return map.hasOwnProperty(i) ? map[i] : i; };
      var L = store.get(KEY_LEVELS);
      if (L) { var N = {}; Object.keys(L).forEach(function (k) { var n = conv(k); if (n != null) N[n] = L[k]; }); store.set(KEY_LEVELS, N); }
      var u = store.get(KEY_UNLOCK);
      if (u != null) { var nu = conv(u); store.set(KEY_UNLOCK, nu == null ? 0 : nu); }
      var sv = store.get(KEY_SAVE);
      if (sv && sv.room != null) { var nr = conv(sv.room); if (nr == null) store.del(KEY_SAVE); else { sv.room = nr; store.set(KEY_SAVE, sv); } }
      var st = store.get(KS);
      if (st) { var ns = {}; Object.keys(st).forEach(function (k) { var m = /^lvl-(\d+)$/.exec(k); if (m) { var n = conv(m[1]); if (n != null) ns['lvl-' + n] = 1; } else ns[k] = st[k]; }); store.set(KS, ns); }
    }
    store.set(KEY_LAYOUT, now);
  })();

  /* ================= Ablauf ================= */
  function enterGame() {
    el.title.hidden = true; $('#mapScreen').hidden = true; el.hud.hidden = false; el.bottom.hidden = false; el.narrator.hidden = false;
    S.view = null; pickedPlug = -1;
    renderRoom(true); renderInv();
    el.timer.textContent = fmt(S.t);
    el.notesBadge.hidden = !S.notes.length; el.notesBadge.textContent = String(S.notes.length);
    say(ROOMS[S.room].intro);
    playing = true;
  }
  function startLevel(i, noStory) {
    var H = HOUSES[houseOf(i)], intro = H.key + '-intro';
    actx();
    if (!noStory && i === H.first && STORY[intro] && !storySeen(intro)) { playStory(intro, function () { startLevel(i, true); }); return; }
    S = fresh(); S.room = i; sel = null;
    save();
    if (noStory) { enterGame(); return; }
    el.fade.classList.add('on');
    setTimeout(function () { enterGame(); el.fade.classList.remove('on'); }, 500);
  }
  function showTitle() {
    playing = false; sel = null; tip.hidden = true; follower.hidden = true;
    if (S && !S.done) save();
    el.fade.classList.add('on');
    setTimeout(function () {
      el.hud.hidden = true; el.bottom.hidden = true; el.narrator.hidden = true; el.stage.innerHTML = ''; $('#mapScreen').hidden = true; el.title.hidden = false;
      refreshTitle(); el.fade.classList.remove('on');
      var f = $('#btnContinue:not([hidden])') || $('#btnMap'); if (f) f.focus();
    }, 450);
  }
  /* Level wählen – ein angefangenes anderes Level wird vorher abgefragt */
  function askStart(i) {
    var saved = migrate(store.get(KEY_SAVE));
    var busy = saved && !saved.done && (saved.inv.length || Object.keys(saved.f).length || saved.t > 30000);
    if (busy && saved.room !== i) {
      openModal('Anderes Level starten?', '<p>Du hast ' + levelLabel(saved.room) + ' (' + ROOMS[saved.room].name + ') angefangen. Wenn du jetzt ' + ROOMS[i].name + ' startest, geht dieser Fortschritt verloren.</p><div style="display:flex;gap:12px;flex-wrap:wrap"><button class="btn primary" type="button" data-yes><svg class="i"><use href="#i-play"/></svg><span>' + ROOMS[i].name + ' starten</span></button><button class="btn" type="button" data-no data-focus><span>Abbrechen</span></button></div>', {
        onOpen: function (b) {
          $('[data-yes]', b).addEventListener('click', function () { closeModal(true); startLevel(i); });
          $('[data-no]', b).addEventListener('click', function () { closeModal(true); });
        }
      });
    } else if (busy) { S = saved; sel = null; actx(); enterGame(); }
    else startLevel(i);
  }
  function nextLevel() { var L = levelStats(), u = unlocked(); for (var i = 0; i <= u; i++) if (!L[i]) return i; return 0; }
  $('#btnContinue').addEventListener('click', function () {
    S = migrate(store.get(KEY_SAVE)); sel = null;
    if (!S) { startLevel(0); return; }
    actx(); enterGame();
  });
  function refreshTitle() {
    var saved = migrate(store.get(KEY_SAVE));
    if (saved && !saved.done && saved.room > unlocked()) store.set(KEY_UNLOCK, saved.room);
    var cont = saved && !saved.done && (saved.inv.length || Object.keys(saved.f).length || saved.t > 30000);
    $('#btnContinue').hidden = !cont;
    if (cont) $('#continueLbl').textContent = 'Weiterspielen: ' + ROOMS[saved.room].name + ' (' + fmt(saved.t) + ')';
    var L = levelStats(), done = Object.keys(L).length;
    $('#btnMap').classList.toggle('primary', !cont); $('#btnContinue').classList.toggle('primary', !!cont);
    var total = 0; Object.keys(L).forEach(function (k) { total += L[k].s; });
    $('#bestLine').hidden = !done;
    $('#bestLine').textContent = done + ' von ' + ROOMS.length + ' Level gelöst · ' + total + ' von ' + ROOMS.length * 3 + ' Sternen';
  }
  (function initTitle() {
    store.del('erfinderhaus-best-v1'); // alte Gesamt-Bestzeit (Räume hintereinander) gibt es nicht mehr
    applyOpts();
    document.body.insertAdjacentHTML('afterbegin', STAR_DEFS);
    refreshTitle();
  })();

  /* ================= Levelkarte: Querschnitt durchs Erfinderhaus ================= */
  var MAP_ICONS = [
    'M5 20h14M7 20v-6h10v6M9 14V9.5l5-3.5M14 6l3.2 1.6-1.6 3.2', // Schreibtischlampe
    'M9.5 3h5M10.5 3v6.2L5.6 17.6A2.2 2.2 0 0 0 7.5 21h9a2.2 2.2 0 0 0 1.9-3.4l-4.9-8.4V3M7.5 15h9', // Kolben
    'M4 11h16M5.5 11v6a3 3 0 0 0 3 3h7a3 3 0 0 0 3-3v-6M2.5 11h2M19.5 11h2M9.5 7.5c0-1.3 1.2-1.3 1.2-2.6M13.5 7.5c0-1.3 1.2-1.3 1.2-2.6', // Topf
    'M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7ZM12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1', // Zahnrad
    'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 7v5l3.5 2', // Uhr
    'M3.5 14.5 15 8.5l2 4-11.5 6ZM15 8.5l3.6-1.9 2 4-3.6 1.9M9.5 16.8 7.5 21M11.5 15.8l2 5.2' // Fernrohr
  ];
  var mapJust = -1; // frisch freigeschaltetes Level (Pfad wird gezeichnet)
  function mapLayout() {
    var a = $('#mapArea'), w = a.clientWidth || 800, h = a.clientHeight || 600, r = w / h;
    // drei Formate, damit die Karte Hoch- und Querformat gut ausfüllt
    if (r < 0.9) return { W: 600, H: 1000, X0: 60, X1: 540, G: 940, FH: 200, RO: 26, NR: 44, F: 26 };
    if (r > 1.85) return { W: 1400, H: 640, X0: 400, X1: 1000, G: 610, FH: 140, RO: 34, NR: 36, F: 24 };
    return { W: 1200, H: 800, X0: 300, X1: 900, G: 770, FH: 170, RO: 34, NR: 40, F: 24 };
  }
  function mapSvg() {
    var M = mapLayout(), W = M.W, H = M.H, X0 = M.X0, X1 = M.X1, G = M.G, FH = M.FH, CX = (X0 + X1) / 2;
    var Y1 = G - FH, Y2 = G - 2 * FH, AP = Y2 - FH * 1.15, DR = FH * 0.38;
    var u = unlocked(), L = levelStats(), saved = migrate(store.get(KEY_SAVE));
    var busy = saved && !saved.done && (saved.inv.length || Object.keys(saved.f).length || saved.t > 30000) ? saved.room : -1;
    var cur = busy >= 0 ? busy : nextLevel();
    // Räume: [x0, y0, x1, y1] + Knoten
    var cells = [
      [X0, Y1, CX, G], [CX, Y1, X1, G], [CX, Y2, X1, Y1], [X0, Y2, CX, Y1]
    ].map(function (c) { return { x0: c[0], y0: c[1], x1: c[2], y1: c[3], cx: (c[0] + c[2]) / 2, cy: (c[1] + c[3]) / 2 - FH * 0.06 }; });
    cells.push({ attic: true, cx: CX, cy: Y2 - FH * 0.42 });
    cells.push({ dome: true, cx: CX, cy: AP - DR * 0.55 });
    var r = rng(7), sky = '';
    for (var i = 0; i < 70; i++) sky += '<circle cx="' + (r() * W).toFixed(0) + '" cy="' + (r() * H * 0.7).toFixed(0) + '" r="' + (0.6 + r() * 1.5).toFixed(1) + '" fill="#fff" opacity="' + (0.3 + r() * 0.6).toFixed(2) + '"' + (i % 7 === 0 ? ' class="twinkle d' + (i % 3) + '"' : '') + '/>';
    var s = '<svg class="map" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid meet" role="group" aria-label="Levelkarte"><defs>' +
      '<linearGradient id="mp-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b0819"/><stop offset=".7" stop-color="#261a44"/><stop offset="1" stop-color="#4a2a58"/></linearGradient>' +
      '<linearGradient id="mp-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a2a52"/><stop offset="1" stop-color="#2a1e3d"/></linearGradient>' +
      '<radialGradient id="mp-lit" cx=".5" cy=".35" r=".75"><stop offset="0" stop-color="#ffd98a" stop-opacity=".55"/><stop offset=".6" stop-color="#c77a2a" stop-opacity=".22"/><stop offset="1" stop-color="#3a2040" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="mp-open" cx=".5" cy=".4" r=".75"><stop offset="0" stop-color="#b9a0ff" stop-opacity=".35"/><stop offset="1" stop-color="#2a1e3d" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="mp-roof" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a3448"/><stop offset="1" stop-color="#3a2236"/></linearGradient>' +
      '<linearGradient id="mp-med" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0b8"/><stop offset=".5" stop-color="#f0b94a"/><stop offset="1" stop-color="#a8650f"/></linearGradient>' +
      '<linearGradient id="mp-lock" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a4d70"/><stop offset="1" stop-color="#2e2540"/></linearGradient>' +
      '<radialGradient id="mp-moon" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff6d6" stop-opacity=".5"/><stop offset="1" stop-color="#fff6d6" stop-opacity="0"/></radialGradient>' +
      '<pattern id="mp-brick" width="40" height="20" patternUnits="userSpaceOnUse"><path d="M0 .5h40M0 10.5h40M20 0v10M.5 10v10" stroke="#000" stroke-opacity=".14" stroke-width="1"/></pattern>' +
      '<filter id="mp-sh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="5" stdDeviation="5" flood-color="#000" flood-opacity=".55"/></filter>' +
      '</defs><rect width="' + W + '" height="' + H + '" fill="url(#mp-sky)"/>' + sky +
      '<circle cx="' + (W * 0.86) + '" cy="' + (H * 0.12) + '" r="' + (FH * 0.9) + '" fill="url(#mp-moon)"/><circle cx="' + (W * 0.86) + '" cy="' + (H * 0.12) + '" r="' + (FH * 0.26) + '" fill="#fbf1d0"/>' +
      '<path d="M0 ' + (G - 20) + 'C' + W * 0.2 + ' ' + (G - 70) + ' ' + W * 0.4 + ' ' + (G - 30) + ' ' + W * 0.5 + ' ' + (G - 10) + 'S' + W * 0.85 + ' ' + (G - 60) + ' ' + W + ' ' + (G - 30) + 'V' + H + 'H0Z" fill="#1c1430"/>' +
      '<rect x="0" y="' + G + '" width="' + W + '" height="' + (H - G) + '" fill="#140e22"/>';
    // Bäume links/rechts, wenn Platz
    if (X0 > 160) [[X0 * 0.35, 1], [X0 * 0.7, 0.8], [W - X0 * 0.45, 1.1]].forEach(function (t) {
      var tx = t[0], k = t[1] * FH / 170;
      s += '<g fill="#120c20"><rect x="' + (tx - 8 * k) + '" y="' + (G - 90 * k) + '" width="' + 16 * k + '" height="' + 90 * k + '"/><circle cx="' + tx + '" cy="' + (G - 130 * k) + '" r="' + 62 * k + '"/><circle cx="' + (tx - 40 * k) + '" cy="' + (G - 100 * k) + '" r="' + 40 * k + '"/><circle cx="' + (tx + 42 * k) + '" cy="' + (G - 104 * k) + '" r="' + 44 * k + '"/></g>';
    });
    // Haus: Dach, Kuppel, Wände
    var ov = FH * 0.22;
    s += '<g filter="url(#mp-sh)">' +
      '<rect x="' + (CX - DR) + '" y="' + (AP - DR * 0.35) + '" width="' + 2 * DR + '" height="' + DR * 0.6 + '" fill="#4a3a5e"/>' +
      '<path d="M' + (CX - DR * 1.05) + ' ' + (AP - DR * 0.3) + 'a' + DR * 1.05 + ' ' + DR * 1.05 + ' 0 0 1 ' + DR * 2.1 + ' 0Z" fill="#6a5a86"/>' +
      '<path d="M' + (CX - DR * 0.15) + ' ' + (AP - DR * 1.3) + 'h' + DR * 0.3 + 'v' + DR + 'h-' + DR * 0.3 + 'Z" fill="#1a1230" opacity=".7"/>' +
      '<path d="M' + (X0 - ov) + ' ' + (Y2 + 4) + 'L' + CX + ' ' + AP + 'L' + (X1 + ov) + ' ' + (Y2 + 4) + 'Z" fill="url(#mp-roof)"/>' +
      '<path d="M' + (X0 - ov) + ' ' + (Y2 + 4) + 'L' + CX + ' ' + AP + 'L' + (X1 + ov) + ' ' + (Y2 + 4) + '" fill="none" stroke="#7a4a5c" stroke-width="10" stroke-linejoin="round"/>' +
      '<rect x="' + X0 + '" y="' + Y2 + '" width="' + (X1 - X0) + '" height="' + (G - Y2) + '" fill="url(#mp-wall)"/>' +
      '<rect x="' + (X1 - (X1 - X0) * 0.16) + '" y="' + (AP + FH * 0.25) + '" width="' + FH * 0.16 + '" height="' + FH * 0.5 + '" fill="#3a2236"/></g>';
    // Räume
    var path = [];
    cells.forEach(function (c, i) {
      var R = ROOMS[i], open = i <= u, st = L[i], state = st ? 'done' : open ? 'open' : 'locked';
      path.push([c.cx, c.cy]);
      if (c.x0 !== undefined) {
        var pad = 10;
        s += '<g class="mroom ' + state + '"><rect x="' + (c.x0 + pad) + '" y="' + (c.y0 + pad) + '" width="' + (c.x1 - c.x0 - 2 * pad) + '" height="' + (c.y1 - c.y0 - 2 * pad) + '" rx="6" fill="#1a1228"/>' +
          '<rect x="' + (c.x0 + pad) + '" y="' + (c.y0 + pad) + '" width="' + (c.x1 - c.x0 - 2 * pad) + '" height="' + (c.y1 - c.y0 - 2 * pad) + '" rx="6" fill="url(#mp-brick)"/>' +
          (state !== 'locked' ? '<rect x="' + (c.x0 + pad) + '" y="' + (c.y0 + pad) + '" width="' + (c.x1 - c.x0 - 2 * pad) + '" height="' + (c.y1 - c.y0 - 2 * pad) + '" rx="6" fill="url(#mp-' + (state === 'done' ? 'lit' : 'open') + ')"/>' : '') +
          '<rect x="' + (c.x0 + pad) + '" y="' + (c.y1 - pad - 8) + '" width="' + (c.x1 - c.x0 - 2 * pad) + '" height="8" fill="#000" opacity=".3"/></g>';
      } else if (c.attic) {
        var aw = (X1 - X0) * 0.36, ah = FH * 0.62, ay = Y2 - 8;
        s += '<g class="mroom ' + state + '"><path d="M' + (CX - aw) + ' ' + ay + 'L' + CX + ' ' + (ay - ah) + 'L' + (CX + aw) + ' ' + ay + 'Z" fill="#1a1228"/>' +
          (state !== 'locked' ? '<path d="M' + (CX - aw) + ' ' + ay + 'L' + CX + ' ' + (ay - ah) + 'L' + (CX + aw) + ' ' + ay + 'Z" fill="url(#mp-' + (state === 'done' ? 'lit' : 'open') + ')"/>' : '') + '</g>';
      } else {
        s += '<g class="mroom ' + state + '"><path d="M' + (CX - DR * 0.85) + ' ' + (AP - DR * 0.32) + 'a' + DR * 0.85 + ' ' + DR * 0.85 + ' 0 0 1 ' + DR * 1.7 + ' 0Z" fill="#1a1228" opacity=".75"/>' +
          (state !== 'locked' ? '<path d="M' + (CX - DR * 0.85) + ' ' + (AP - DR * 0.32) + 'a' + DR * 0.85 + ' ' + DR * 0.85 + ' 0 0 1 ' + DR * 1.7 + ' 0Z" fill="url(#mp-' + (state === 'done' ? 'lit' : 'open') + ')"/>' : '') + '</g>';
      }
    });
    // Geschossdecken
    s += '<path d="M' + X0 + ' ' + Y1 + 'H' + X1 + 'M' + X0 + ' ' + Y2 + 'H' + X1 + '" stroke="#4e3b66" stroke-width="8"/><path d="M' + CX + ' ' + Y2 + 'V' + G + '" stroke="#4e3b66" stroke-width="8"/>' +
      '<rect x="' + (X0 - 6) + '" y="' + (Y2 - 2) + '" width="' + (X1 - X0 + 12) + '" height="' + (G - Y2 + 4) + '" fill="none" stroke="#4e3b66" stroke-width="10" rx="4"/>';
    // Pfad
    var goal = [CX, AP - DR * 1.95];
    path.push(goal);
    function seg(a, b, k) {
      var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], len = Math.sqrt(dx * dx + dy * dy) || 1, o = k % 2 ? 0.16 : -0.16;
      return 'M' + a[0] + ' ' + a[1] + 'Q' + (mx - dy * o).toFixed(1) + ' ' + (my + dx * o).toFixed(1) + ' ' + b[0] + ' ' + b[1];
    }
    var pathS = '';
    for (var k = 0; k < path.length - 1; k++) {
      var d = seg(path[k], path[k + 1], k), dn = !!L[k];
      pathS += '<path d="' + d + '" class="mpath-bg"/>' + (dn ? '<path d="' + d + '" class="mpath' + (mapJust === k + 1 || (k === 5 && mapJust === 6) ? ' draw' : '') + '" pathLength="100"/>' : '');
    }
    s += '<g class="mpaths">' + pathS + '</g>';
    // Ziel: Flagge auf der Kuppel
    var allDone = houseStats(0).done >= HOUSES[0].count;
    s += '<g class="mgoal' + (allDone ? ' done' : '') + '" transform="translate(' + goal[0] + ' ' + goal[1] + ')"><path d="M0 26V-26" stroke="#e8dcc0" stroke-width="4" stroke-linecap="round"/><path class="sway" d="M2 -26h30l-8 10 8 10H2Z" fill="' + (allDone ? '#f0b94a' : '#6a5a86') + '"/></g>';
    // Knoten
    var ctx = { u: u, L: L, busy: busy, cur: cur, saved: saved };
    cells.forEach(function (c, i) { s += mapNode(i, c, M, ctx); });
    return s + '</svg>';
  }
  function mapNode(i, c, M, ctx) {
      var u = ctx.u, L = ctx.L, busy = ctx.busy, cur = ctx.cur, saved = ctx.saved, FH = M.FH;
      var R = ROOMS[i], open = i <= u, st = L[i], state = st ? 'done' : open ? 'open' : 'locked', NR = M.NR, no = localNo(i);
      var lbl = R.name;
      var aria = 'Level ' + no + ': ' + (open ? R.name + (st ? ', ' + st.s + ' von 3 Sternen, Bestzeit ' + fmt(st.t) : busy === i ? ', angefangen' : ', noch nicht gelöst') : (no > 1 ? 'gesperrt – löse zuerst Level ' + (no - 1) : 'gesperrt – löse zuerst ' + HOUSES[houseOf(i) - 1].name));
      var g = '<g class="mnode ' + state + (i === cur ? ' cur' : '') + (mapJust === i ? ' just' : '') + '" data-lvl="' + i + '" transform="translate(' + c.cx + ' ' + c.cy + ')"' +
        (open ? ' role="button" tabindex="0"' : ' role="img"') + ' aria-label="' + aria + '">';
      // große Trefferfläche
      if (c.x0 !== undefined) g += '<rect class="mhit" x="' + (c.x0 - c.cx + 10) + '" y="' + (c.y0 - c.cy + 10) + '" width="' + (c.x1 - c.x0 - 20) + '" height="' + (c.y1 - c.y0 - 20) + '" rx="6"/>';
      else g += '<circle class="mhit" r="' + NR * 1.9 + '"/>';
      // Wasserzeichen-Symbol
      var mic = MAP_ICONS[i] || ROOMS[i].icon;
      if (c.x0 !== undefined && mic) g += '<g transform="translate(' + ((c.x1 - c.x0) * (i % 2 ? 0.3 : -0.3)) + ' ' + (FH * 0.05) + ') scale(' + (FH / 70).toFixed(2) + ') translate(-12 -12)"><path d="' + mic + '" fill="none" stroke="' + (state === 'locked' ? '#5a4a70' : '#ffe3a1') + '" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" opacity="' + (state === 'locked' ? 0.35 : 0.28) + '"/></g>';
      if (i === cur && open) g += '<circle class="mpulse" r="' + NR + '"/>';
      g += '<circle r="' + (NR + 5) + '" fill="#1a1228" opacity=".6"/>' +
        '<circle class="mmed" r="' + NR + '" fill="url(#mp-' + (open ? 'med' : 'lock') + ')" stroke="' + (open ? '#fff3c4' : '#6a5a86') + '" stroke-width="3"/>' +
        '<circle r="' + (NR - 8) + '" fill="none" stroke="' + (open ? '#8a560f' : '#1a1228') + '" stroke-width="2" opacity=".5"/>';
      if (open) g += '<text y="' + (NR * 0.36) + '" text-anchor="middle" class="mnum" style="font-size:' + NR * 1.05 + 'px">' + no + '</text>';
      else g += '<g transform="scale(' + (NR / 26).toFixed(2) + ') translate(-12 -12)"><rect x="5" y="10.5" width="14" height="10" rx="2.5" fill="#9a8fb0"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="#9a8fb0" stroke-width="2.4"/></g>';
      // Sterne als Bogen über der Medaille
      if (open) [-38, 0, 38].forEach(function (ang, k) {
        var rad = (ang - 90) * Math.PI / 180, sx = Math.cos(rad) * (NR + 4), sy = Math.sin(rad) * (NR + 4), on = st && k < st.s, sz = NR * (k === 1 ? 0.62 : 0.5);
        g += '<g transform="translate(' + sx.toFixed(1) + ' ' + sy.toFixed(1) + ') scale(' + (sz / 12).toFixed(2) + ') translate(-12 -12)"><path d="m12 2.5 2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.3l-5.8 3.1 1.1-6.5L2.6 9.3l6.5-.9Z" fill="' + (on ? 'url(#st-g)' : '#2a2040') + '" stroke="' + (on ? '#7a4a0e' : '#6a5a86') + '" stroke-width="1.6" stroke-linejoin="round"/></g>';
      });
      // Namensschild
      var tw = lbl.length * M.F * 0.56 + 28, ty = NR + M.F * 0.55 + 10;
      g += '<g class="mlabel" transform="translate(0 ' + ty + ')"><rect x="' + (-tw / 2) + '" y="' + (-M.F * 0.8) + '" width="' + tw + '" height="' + M.F * 1.6 + '" rx="' + M.F * 0.8 + '"/><text text-anchor="middle" y="' + (M.F * 0.34) + '" style="font-size:' + M.F + 'px">' + lbl + '</text></g>';
      if (st) g += '<text class="mtime" text-anchor="middle" y="' + (ty + M.F * 1.75) + '" style="font-size:' + M.F * 0.78 + 'px">' + fmt(st.t) + '</text>';
      else if (busy === i) g += '<text class="mtime busy" text-anchor="middle" y="' + (ty + M.F * 1.75) + '" style="font-size:' + M.F * 0.78 + 'px">angefangen · ' + fmt(saved.t) + '</text>';
      else if (i === cur && open) g += '<text class="mtime next" text-anchor="middle" y="' + (ty + M.F * 1.75) + '" style="font-size:' + M.F * 0.78 + 'px">Hier geht’s weiter</text>';
      return g + '</g>';
  }
  /* ================= Karte: Leuchtturm im Querschnitt + Weltkarte ================= */
  var mapMode = 'world';
  function mapCommonDefs() {
    return '<linearGradient id="mp-med" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0b8"/><stop offset=".5" stop-color="#f0b94a"/><stop offset="1" stop-color="#a8650f"/></linearGradient>' +
      '<linearGradient id="mp-lock" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a4d70"/><stop offset="1" stop-color="#2e2540"/></linearGradient>' +
      '<radialGradient id="mp-lit" cx=".5" cy=".35" r=".75"><stop offset="0" stop-color="#ffd98a" stop-opacity=".55"/><stop offset=".6" stop-color="#c77a2a" stop-opacity=".22"/><stop offset="1" stop-color="#3a2040" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="mp-open" cx=".5" cy=".4" r=".75"><stop offset="0" stop-color="#b9a0ff" stop-opacity=".35"/><stop offset="1" stop-color="#2a1e3d" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="mp-moon" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff6d6" stop-opacity=".5"/><stop offset="1" stop-color="#fff6d6" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="mp-beam" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff3c4" stop-opacity=".8"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></linearGradient>' +
      '<radialGradient id="mp-glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffe3a1" stop-opacity=".9"/><stop offset="1" stop-color="#ffe3a1" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="mp-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1e3656"/><stop offset="1" stop-color="#081626"/></linearGradient>' +
      '<filter id="mp-sh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="5" stdDeviation="5" flood-color="#000" flood-opacity=".55"/></filter>';
  }
  function mapStarsSky(W, H, n, seed) {
    var r = rng(seed), s = '';
    for (var i = 0; i < n; i++) s += '<circle cx="' + (r() * W).toFixed(0) + '" cy="' + (r() * H).toFixed(0) + '" r="' + (0.6 + r() * 1.5).toFixed(1) + '" fill="#fff" opacity="' + (0.3 + r() * 0.6).toFixed(2) + '"' + (i % 7 === 0 ? ' class="twinkle d' + (i % 3) + '"' : '') + '/>';
    return s;
  }
  function mapWaves(W, y, col, amp, seed) {
    var d = 'M0 ' + y, step = 60;
    for (var x = 0; x < W + step; x += step) d += 'q' + step / 4 + ' ' + (-amp) + ' ' + step / 2 + ' 0t' + step / 2 + ' 0';
    return '<path d="' + d + 'V' + (y + 2000) + 'H0Z" fill="' + col + '"/>';
  }
  function mapSeg(a, b, k) {
    var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], o = k % 2 ? 0.16 : -0.16;
    return 'M' + a[0].toFixed(1) + ' ' + a[1].toFixed(1) + 'Q' + (mx - dy * o).toFixed(1) + ' ' + (my + dx * o).toFixed(1) + ' ' + b[0].toFixed(1) + ' ' + b[1].toFixed(1);
  }
  /* Leuchtturm als Silhouette (Fuß bei x,y; Höhe ~ 330*s) */
  function towerArt(x, y, s, lit, dim) {
    var w0 = 60 * s, w1 = 42 * s, h = 250 * s, t = y - h;
    var band = function (f0, f1) { var a = y - h * f0, b = y - h * f1, wa = w0 + (w1 - w0) * f0, wb = w0 + (w1 - w0) * f1; return '<path d="M' + (x - wa) + ' ' + a + 'L' + (x - wb) + ' ' + b + 'H' + (x + wb) + 'L' + (x + wa) + ' ' + a + 'Z" fill="' + (dim ? '#5a2a32' : '#c8402f') + '"/>'; };
    return (lit ? '<g class="beam-sweep" style="transform-origin:' + x + 'px ' + (t - 40 * s) + 'px"><path d="M' + x + ' ' + (t - 40 * s) + 'l' + 900 * s + ' ' + (-90 * s) + 'v' + 180 * s + 'Z" fill="url(#mp-beam)"/><path d="M' + x + ' ' + (t - 40 * s) + 'l' + (-900 * s) + ' ' + (-90 * s) + 'v' + 180 * s + 'Z" fill="url(#mp-beam)" opacity=".5"/></g><circle cx="' + x + '" cy="' + (t - 40 * s) + '" r="' + 70 * s + '" fill="url(#mp-glow)"/>' : '') +
      '<path d="M' + (x - w0) + ' ' + y + 'L' + (x - w1) + ' ' + t + 'H' + (x + w1) + 'L' + (x + w0) + ' ' + y + 'Z" fill="' + (dim ? '#6a6478' : '#ece6da') + '"/>' +
      band(0.18, 0.36) + band(0.58, 0.76) +
      '<path d="M' + (x + w0 * 0.3) + ' ' + y + 'L' + (x + w1 * 0.3) + ' ' + t + 'H' + (x + w1) + 'L' + (x + w0) + ' ' + y + 'Z" fill="#000" opacity=".18"/>' +
      '<rect x="' + (x - w1 - 10 * s) + '" y="' + (t - 8 * s) + '" width="' + (2 * w1 + 20 * s) + '" height="' + 10 * s + '" rx="' + 3 * s + '" fill="#2a2f38"/>' +
      '<rect x="' + (x - w1 * 0.75) + '" y="' + (t - 62 * s) + '" width="' + w1 * 1.5 + '" height="' + 54 * s + '" rx="' + 4 * s + '" fill="' + (lit ? '#fff3c4' : dim ? '#2a3040' : '#3a4a5a') + '" stroke="#2a2f38" stroke-width="' + 5 * s + '"/>' +
      '<path d="M' + (x - w1 * 0.95) + ' ' + (t - 62 * s) + 'L' + x + ' ' + (t - 96 * s) + 'L' + (x + w1 * 0.95) + ' ' + (t - 62 * s) + 'Z" fill="' + (dim ? '#5a2a32' : '#c8402f') + '" stroke="#2a2f38" stroke-width="' + 4 * s + '"/>' +
      '<rect x="' + (x - 11 * s) + '" y="' + (y - 40 * s) + '" width="' + 22 * s + '" height="' + 40 * s + '" rx="' + 11 * s + '" fill="#3a2414"/>';
  }
  /* Erfinderhaus als Silhouette (Fuß bei x,y) */
  function houseArt(x, y, s, lit) {
    var w = 120 * s, h = 150 * s, win = function (wx, wy, on) { return '<rect x="' + (x + wx * s - 14 * s) + '" y="' + (y - wy * s) + '" width="' + 28 * s + '" height="' + 34 * s + '" rx="' + 4 * s + '" fill="' + (on ? '#ffd27a' : '#2a1e3d') + '" stroke="#1a1228" stroke-width="' + 3 * s + '"/>'; };
    return '<path d="M' + (x - w - 20 * s) + ' ' + (y - h) + 'L' + x + ' ' + (y - h - 110 * s) + 'L' + (x + w + 20 * s) + ' ' + (y - h) + 'Z" fill="#5a3448" stroke="#7a4a5c" stroke-width="' + 6 * s + '" stroke-linejoin="round"/>' +
      '<path d="M' + (x - 40 * s) + ' ' + (y - h - 110 * s) + 'a' + 40 * s + ' ' + 40 * s + ' 0 0 1 ' + 80 * s + ' 0Z" fill="#6a5a86"/><path d="M' + (x - 6 * s) + ' ' + (y - h - 150 * s) + 'h' + 12 * s + 'v' + 30 * s + 'h' + (-12 * s) + 'Z" fill="#1a1230" opacity=".7"/>' +
      '<rect x="' + (x + w * 0.6) + '" y="' + (y - h - 90 * s) + '" width="' + 24 * s + '" height="' + 70 * s + '" fill="#3a2236"/>' +
      '<rect x="' + (x - w) + '" y="' + (y - h) + '" width="' + 2 * w + '" height="' + h + '" fill="#3a2a52" stroke="#4e3b66" stroke-width="' + 6 * s + '"/>' +
      win(-70, 130, lit) + win(70, 130, lit) + win(-70, 66, true) + win(70, 66, lit) +
      '<rect x="' + (x - 18 * s) + '" y="' + (y - 54 * s) + '" width="' + 36 * s + '" height="' + 54 * s + '" rx="' + 18 * s + '" fill="#6a4426" stroke="#2a1408" stroke-width="' + 3 * s + '"/>';
  }
  function towerMapSvg() {
    var M = mapLayout(), W = M.W, H = M.H, G = M.G, FH = M.FH, CX = W / 2, r = W / H;
    var y0 = G - FH * 0.45, fh = (y0 - 44) / 4.6, wb = fh * 1.05, wt = fh * 0.72;
    var u = unlocked(), L = levelStats(), saved = migrate(store.get(KEY_SAVE));
    var busy = saved && !saved.done && (saved.inv.length || Object.keys(saved.f).length || saved.t > 30000) ? saved.room : -1;
    var cur = busy >= 0 ? busy : nextLevel(), H1 = HOUSES[1], allDone = houseStats(1).done >= H1.count;
    var hw = function (y) { var f = (y0 - y) / (3 * fh); return wb + (wt - wb) * Math.min(1, Math.max(0, f)); };
    var s = '<svg class="map" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid meet" role="group" aria-label="Levelkarte: Der Leuchtturm"><defs>' + mapCommonDefs() +
      '<linearGradient id="mt-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070b18"/><stop offset=".7" stop-color="#1a2a48"/><stop offset="1" stop-color="#2a3c5a"/></linearGradient>' +
      '<linearGradient id="mt-wall" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#cfc8ba"/><stop offset=".45" stop-color="#f4efe4"/><stop offset="1" stop-color="#9a9488"/></linearGradient>' +
      '<linearGradient id="mt-rock" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3448"/><stop offset="1" stop-color="#14101e"/></linearGradient>' +
      '<pattern id="mt-stone" width="40" height="20" patternUnits="userSpaceOnUse"><path d="M0 .5h40M0 10.5h40M20 0v10M.5 10v10" stroke="#000" stroke-opacity=".12" stroke-width="1"/></pattern>' +
      '</defs><rect width="' + W + '" height="' + H + '" fill="url(#mt-sky)"/>' + mapStarsSky(W, H * 0.6, 50, 13);
    // Wolken
    var rc = rng(21);
    for (var c = 0; c < 6; c++) { var cx0 = rc() * W, cy0 = 30 + rc() * H * 0.3, cw = 80 + rc() * 160; s += '<ellipse cx="' + cx0.toFixed(0) + '" cy="' + cy0.toFixed(0) + '" rx="' + cw.toFixed(0) + '" ry="' + (cw * 0.22).toFixed(0) + '" fill="#2a3a58" opacity=".55"/>'; }
    // Leuchtfeuer, wenn alles geschafft
    var top = y0 - 4 * fh, lan = top + fh;
    if (allDone) s += '<g class="beam-sweep" style="transform-origin:' + CX + 'px ' + (top + fh * 0.55) + 'px"><path d="M' + CX + ' ' + (top + fh * 0.55) + 'l' + W + ' -120v240Z" fill="url(#mp-beam)"/><path d="M' + CX + ' ' + (top + fh * 0.55) + 'l' + (-W) + ' -120v240Z" fill="url(#mp-beam)" opacity=".5"/></g>';
    // Meer und Felsen
    s += mapWaves(W, G - FH * 0.3, '#1e3656', 8) + '<path d="M' + (CX - wb * 2.2) + ' ' + H + 'C' + (CX - wb * 1.9) + ' ' + (y0 - 10) + ' ' + (CX - wb * 0.6) + ' ' + (y0 - 20) + ' ' + CX + ' ' + (y0 - 14) + 'S' + (CX + wb * 2) + ' ' + (y0 - 6) + ' ' + (CX + wb * 2.6) + ' ' + H + 'Z" fill="url(#mt-rock)"/>' +
      mapWaves(W, G - FH * 0.12, '#152a46', 10) + mapWaves(W, G + FH * 0.12, '#0c1c32', 12);
    // Turm
    s += '<g filter="url(#mp-sh)"><path d="M' + (CX - wb) + ' ' + y0 + 'L' + (CX - wt) + ' ' + lan + 'H' + (CX + wt) + 'L' + (CX + wb) + ' ' + y0 + 'Z" fill="url(#mt-wall)"/>' +
      '<rect x="' + (CX - wt - 18) + '" y="' + (lan - 10) + '" width="' + (2 * wt + 36) + '" height="14" rx="4" fill="#2a2f38"/>' +
      '<path d="M' + (CX - wt * 0.9) + ' ' + top + 'L' + CX + ' ' + (top - fh * 0.6) + 'L' + (CX + wt * 0.9) + ' ' + top + 'Z" fill="#c8402f" stroke="#2a2f38" stroke-width="6" stroke-linejoin="round"/>' +
      '<path d="M' + CX + ' ' + (top - fh * 0.6) + 'v-18" stroke="#2a2f38" stroke-width="5"/><circle cx="' + CX + '" cy="' + (top - fh * 0.6 - 22) + '" r="6" fill="#2a2f38"/></g>';
    // Räume
    var nodes = [];
    for (var k = 0; k < 4; k++) {
      var i = H1.first + k, open = i <= u, st = L[i], state = st ? 'done' : open ? 'open' : 'locked';
      var yb = y0 - k * fh, yt = yb - fh, wB = hw(yb) - 14, wT = hw(yt) - 14, pad = 12;
      if (k < 3) {
        var d = 'M' + (CX - wB) + ' ' + (yb - pad) + 'L' + (CX - wT) + ' ' + (yt + pad) + 'H' + (CX + wT) + 'L' + (CX + wB) + ' ' + (yb - pad) + 'Z';
        s += '<g class="mroom ' + state + '"><path d="' + d + '" fill="#1a1626"/><path d="' + d + '" fill="url(#mt-stone)"/>' + (state !== 'locked' ? '<path d="' + d + '" fill="url(#mp-' + (state === 'done' ? 'lit' : 'open') + ')"/>' : '') + '</g>';
        s += '<path d="M' + (CX - hw(yt)) + ' ' + yt + 'H' + (CX + hw(yt)) + '" stroke="#8a8478" stroke-width="8"/>';
        // rote Ringe außen
        s += '<path d="M' + (CX - hw(yt + fh * 0.18)) + ' ' + (yt + fh * 0.18) + 'L' + (CX - hw(yt)) + ' ' + yt + 'h14L' + (CX - hw(yt + fh * 0.18) + 14) + ' ' + (yt + fh * 0.18) + 'ZM' + (CX + hw(yt + fh * 0.18)) + ' ' + (yt + fh * 0.18) + 'L' + (CX + hw(yt)) + ' ' + yt + 'h-14L' + (CX + hw(yt + fh * 0.18) - 14) + ' ' + (yt + fh * 0.18) + 'Z" fill="#c8402f"/>';
      } else {
        // Laternenraum: Glas
        var gw = wt * 0.86;
        s += '<g class="mroom ' + state + '"><rect x="' + (CX - gw) + '" y="' + (top + 6) + '" width="' + 2 * gw + '" height="' + (fh - 22) + '" rx="6" fill="' + (allDone ? '#fff3c4' : '#1a2438') + '" stroke="#2a2f38" stroke-width="7"/>' +
          (state !== 'locked' && !allDone ? '<rect x="' + (CX - gw) + '" y="' + (top + 6) + '" width="' + 2 * gw + '" height="' + (fh - 22) + '" rx="6" fill="url(#mp-open)"/>' : '') +
          '<path d="M' + (CX - gw / 3) + ' ' + (top + 6) + 'v' + (fh - 22) + 'M' + (CX + gw / 3) + ' ' + (top + 6) + 'v' + (fh - 22) + '" stroke="#2a2f38" stroke-width="5"/></g>';
      }
      // Bootshaus-Anbau mit Boot
      if (k === 0) s += '<path d="M' + (CX - wb - fh * 1.1) + ' ' + y0 + 'v' + (-fh * 0.55) + 'l' + fh * 0.55 + ' ' + (-fh * 0.3) + 'l' + fh * 0.55 + ' ' + fh * 0.3 + 'v' + fh * 0.55 + 'Z" fill="#5a3a22" stroke="#2a1a0e" stroke-width="4"/>' +
        '<g class="bob"><path d="M' + (CX - wb - fh * 1.6) + ' ' + (G - FH * 0.26) + 'h' + fh * 0.7 + 'l-' + fh * 0.12 + ' ' + fh * 0.16 + 'h-' + fh * 0.46 + 'Z" fill="#c8402f"/></g>';
      var side = k % 2 ? 1 : -1, dx = fh * (r > 1.85 ? 2.4 : r < 0.9 ? 0.98 : 1.75);
      var ny = yb - fh * 0.5, nx = CX + side * dx;
      s += '<path d="M' + CX + ' ' + ny + 'H' + nx + '" stroke="#ffe3a1" stroke-width="3" stroke-dasharray="4 8" opacity="' + (open ? 0.5 : 0.18) + '"/>';
      nodes.push({ i: i, c: { cx: nx, cy: ny } });
    }
    // Pfad
    var goal = [CX, top - fh * 0.6 - 40], pathS = '';
    var pts = nodes.map(function (n) { return [n.c.cx, n.c.cy]; }).concat([goal]);
    for (var q = 0; q < pts.length - 1; q++) {
      var dd = mapSeg(pts[q], pts[q + 1], q), dn = !!L[H1.first + q];
      pathS += '<path d="' + dd + '" class="mpath-bg"/>' + (dn ? '<path d="' + dd + '" class="mpath' + (mapJust === H1.first + q + 1 ? ' draw' : '') + '" pathLength="100"/>' : '');
    }
    s += '<g class="mpaths">' + pathS + '</g>';
    var ctx = { u: u, L: L, busy: busy, cur: cur, saved: saved };
    nodes.forEach(function (n) { s += mapNode(n.i, n.c, M, ctx); });
    return s + '</svg>';
  }
  /* Weltkarte: alle Häuser auf einem Weg, der sich über die Karte schlängelt */
  function worldMapSvg() {
    var M = mapLayout(), W = M.W, H = M.H, r = W / H, n = HOUSES.length, u = unlocked();
    var cols = r > 1.85 ? n : r < 0.9 ? 2 : 3, rows = Math.ceil(n / cols);
    var top = H * (r < 0.9 ? 0.06 : 0.08), cw = W / cols, ch = (H - top) / rows;
    var F = M.F * (cols >= 5 ? 0.82 : r < 0.9 ? 0.86 : 1), NR = M.NR * (cols >= 5 ? 0.95 : 1.05);
    var labelH = NR * 1.35 + F * 3.3;
    var sc = Math.max(0.3, Math.min((ch - labelH - 14) / 330, cw * 0.78 / 300));
    var P = HOUSES.map(function (Hh, i) {
      var row = Math.floor(i / cols), c = i % cols; if (row % 2) c = cols - 1 - c;
      if (row === rows - 1 && row % 2 === 0 && n % cols) c += (cols - n % cols) / 2;
      if (row === rows - 1 && row % 2 === 1 && n % cols) c -= (cols - n % cols) / 2;
      return [cw * (c + 0.5), top + ch * row + ch - labelH - 4];
    });
    var s = '<svg class="map" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid meet" role="group" aria-label="Weltkarte"><defs>' + mapCommonDefs() +
      '<linearGradient id="mw-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b0819"/><stop offset=".55" stop-color="#261a44"/><stop offset="1" stop-color="#3a2a5a"/></linearGradient>' +
      '<linearGradient id="mw-hill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1e44"/><stop offset="1" stop-color="#140e22"/></linearGradient>' +
      '</defs><rect width="' + W + '" height="' + H + '" fill="url(#mw-sky)"/>' + mapStarsSky(W, H * 0.9, 90, 5) +
      '<circle cx="' + (W * 0.9) + '" cy="' + (H * 0.07) + '" r="' + M.FH * 0.6 + '" fill="url(#mp-moon)"/><circle cx="' + (W * 0.9) + '" cy="' + (H * 0.07) + '" r="' + M.FH * 0.17 + '" fill="#fbf1d0"/>';
    // Hügel je Reihe
    for (var row = 0; row < rows; row++) {
      var gy = top + ch * row + ch - labelH - 4, rr = rng(row * 7 + 3), d = 'M0 ' + (gy + 6);
      for (var x = 0; x <= W; x += W / 6) d += 'Q' + (x + W / 12) + ' ' + (gy - 10 - rr() * 26) + ' ' + (x + W / 6) + ' ' + (gy + 4);
      s += '<path d="' + d + 'V' + (gy + labelH * 0.75) + 'Q' + W / 2 + ' ' + (gy + labelH * 0.95) + ' 0 ' + (gy + labelH * 0.75) + 'Z" fill="url(#mw-hill)" opacity=".9"/>';
    }
    // Weg
    var pathS = '';
    for (var k = 0; k < n - 1; k++) {
      var a = [P[k][0], P[k][1] + NR * 0.3], b = [P[k + 1][0], P[k + 1][1] + NR * 0.3], wd = mapSeg(a, b, k), open = u >= HOUSES[k + 1].first;
      pathS += '<path d="' + wd + '" class="mpath-bg"/>' + (open ? '<path d="' + wd + '" class="mpath' + (mapJust === HOUSES[k + 1].first ? ' draw' : '') + '" pathLength="100"/>' : '');
    }
    s += '<g class="mpaths">' + pathS + '</g>';
    HOUSES.forEach(function (H0, h) {
      var st = houseStats(h), open = h === 0 || u >= H0.first, done = st.done >= H0.count, state = done ? 'done' : open ? 'open' : 'locked';
      var p = P[h], ah = (H0.artH || 300) * sc;
      var aria = H0.name + ': ' + (open ? st.done + ' von ' + H0.count + ' Level gelöst, ' + st.stars + ' von ' + H0.count * 3 + ' Sternen' : 'gesperrt – löse zuerst ' + HOUSES[h - 1].name);
      var g = '<g class="mnode mhouse ' + state + '" data-house="' + h + '"' + (open ? ' role="button" tabindex="0"' : ' role="img"') + ' aria-label="' + aria + '">' +
        '<rect class="mhit" x="' + (p[0] - cw * 0.46) + '" y="' + (p[1] - ah - 6) + '" width="' + cw * 0.92 + '" height="' + (ah + labelH + 6) + '" rx="18"/>' +
        '<g filter="url(#mp-sh)">' + H0.art(p[0], p[1], sc, done, !open) + '</g>';
      var my = p[1] + NR * 0.3;
      g += '<g transform="translate(' + p[0] + ' ' + my + ')"><circle r="' + (NR + 5) + '" fill="#1a1228" opacity=".6"/><circle class="mmed" r="' + NR + '" fill="url(#mp-' + (open ? 'med' : 'lock') + ')" stroke="' + (open ? '#fff3c4' : '#6a5a86') + '" stroke-width="3"/>';
      if (open) g += '<g transform="scale(' + (NR / 15).toFixed(2) + ') translate(-12 -12)"><path d="' + H0.icon + '" fill="none" stroke="#5a3408" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g>';
      else g += '<g transform="scale(' + (NR / 26).toFixed(2) + ') translate(-12 -12)"><rect x="5" y="10.5" width="14" height="10" rx="2.5" fill="#9a8fb0"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="#9a8fb0" stroke-width="2.4"/></g>';
      var lbl = H0.name, tw = lbl.length * F * 0.56 + 32;
      if (tw > cw * 0.96) { lbl = H0.short; tw = lbl.length * F * 0.56 + 32; }
      var ty = NR + F * 0.6 + 8;
      g += '<g class="mlabel" transform="translate(0 ' + ty + ')"><rect x="' + (-tw / 2) + '" y="' + (-F * 0.8) + '" width="' + tw + '" height="' + F * 1.6 + '" rx="' + F * 0.8 + '"/><text text-anchor="middle" y="' + (F * 0.34) + '" style="font-size:' + F + 'px">' + lbl + '</text></g>';
      g += '<text class="mtime' + (open && !done ? ' next' : '') + '" text-anchor="middle" y="' + (ty + F * 1.65) + '" style="font-size:' + F * 0.74 + 'px">' + (open ? st.stars + ' / ' + H0.count * 3 + ' Sterne · ' + st.done + '/' + H0.count + ' Level' : 'Löse zuerst ' + HOUSES[h - 1].short) + '</text>';
      s += g + '</g></g>';
    });
    return s + '</svg>';
  }

  /* Levelkarte für weitere Häuser: Querschnitt durch das Gebäude (Thema und Raumlage aus der Haus-Datei) */
  function bldMapSvg(h) {
    var M = mapLayout(), W = M.W, Hh = M.H, X0 = M.X0, X1 = M.X1, FH = M.FH, CX = (X0 + X1) / 2;
    var Hs = HOUSES[h], T = Hs.theme, lay = Hs.layout;
    var hasCel = lay.some(function (l) { return l[1] < 0; }), up = 0;
    lay.forEach(function (l) { up = Math.max(up, l[1] + 1); });
    var G = M.G - (hasCel ? FH * 1.1 : 0);
    if (up * FH + FH * 1.25 > G - 20) FH = (G - 20) / (up + 1.25);
    if (hasCel && G + FH * 1.05 > Hh - 6) { G = Hh - 6 - FH * 1.05; }
    var u = unlocked(), L = levelStats(), saved = migrate(store.get(KEY_SAVE));
    var busy = saved && !saved.done && (saved.inv.length || Object.keys(saved.f).length || saved.t > 30000) ? saved.room : -1;
    var cur = busy >= 0 ? busy : nextLevel(), allDone = houseStats(h).done >= Hs.count;
    var Y = G - up * FH, ov = FH * 0.18;
    var s = '<svg class="map" viewBox="0 0 ' + W + ' ' + Hh + '" preserveAspectRatio="xMidYMid meet" role="group" aria-label="Levelkarte: ' + Hs.name + '"><defs>' + mapCommonDefs() +
      '<linearGradient id="mb-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + T.sky[0] + '"/><stop offset="1" stop-color="' + T.sky[1] + '"/></linearGradient>' +
      '<linearGradient id="mb-wall" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="' + T.wall[1] + '"/><stop offset=".45" stop-color="' + T.wall[0] + '"/><stop offset="1" stop-color="' + T.wall[1] + '"/></linearGradient>' +
      '<linearGradient id="mb-earth" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + T.earth[0] + '"/><stop offset="1" stop-color="' + T.earth[1] + '"/></linearGradient>' +
      '<pattern id="mb-brick" width="40" height="20" patternUnits="userSpaceOnUse"><path d="M0 .5h40M0 10.5h40M20 0v10M.5 10v10" stroke="#000" stroke-opacity=".16" stroke-width="1"/></pattern>' +
      '</defs><rect width="' + W + '" height="' + Hh + '" fill="url(#mb-sky)"/>' + mapStarsSky(W, G * 0.8, 60, h * 11);
    // Boden + Erde
    s += '<path d="M0 ' + (G - 16) + 'C' + W * 0.25 + ' ' + (G - 50) + ' ' + W * 0.45 + ' ' + (G - 18) + ' ' + CX + ' ' + (G - 6) + 'S' + W * 0.85 + ' ' + (G - 46) + ' ' + W + ' ' + (G - 20) + 'V' + Hh + 'H0Z" fill="' + T.ground + '"/>' +
      '<rect x="0" y="' + G + '" width="' + W + '" height="' + (Hh - G) + '" fill="url(#mb-earth)"/>';
    var er = rng(h * 5);
    for (var q = 0; q < 26; q++) s += '<ellipse cx="' + (er() * W).toFixed(0) + '" cy="' + (G + 14 + er() * (Hh - G - 20)).toFixed(0) + '" rx="' + (4 + er() * 10).toFixed(0) + '" ry="' + (3 + er() * 6).toFixed(0) + '" fill="#000" opacity=".18"/>';
    // Bäume/Deko am Rand
    if (X0 > 160) [[X0 * 0.4, 1], [W - X0 * 0.5, 1.15]].forEach(function (t) {
      var tx = t[0], k = t[1] * FH / 170;
      s += '<g fill="' + T.tree + '"><rect x="' + (tx - 8 * k) + '" y="' + (G - 90 * k) + '" width="' + 16 * k + '" height="' + 90 * k + '"/><circle cx="' + tx + '" cy="' + (G - 130 * k) + '" r="' + 58 * k + '"/><circle cx="' + (tx - 38 * k) + '" cy="' + (G - 98 * k) + '" r="' + 38 * k + '"/><circle cx="' + (tx + 40 * k) + '" cy="' + (G - 102 * k) + '" r="' + 42 * k + '"/></g>';
    });
    // Gebäude
    var roofTop = Y;
    s += '<g filter="url(#mp-sh)"><rect x="' + X0 + '" y="' + Y + '" width="' + (X1 - X0) + '" height="' + (G - Y) + '" fill="url(#mb-wall)"/><rect x="' + X0 + '" y="' + Y + '" width="' + (X1 - X0) + '" height="' + (G - Y) + '" fill="url(#mb-brick)"/>';
    if (T.roof === 'tower') { // Zinnen
      var zw = (X1 - X0 + 2 * ov) / 9;
      for (var z = 0; z < 9; z += 2) s += '<rect x="' + (X0 - ov + z * zw) + '" y="' + (Y - FH * 0.28) + '" width="' + zw + '" height="' + (FH * 0.3) + '" fill="' + T.wall[1] + '"/>';
      s += '<rect x="' + (X0 - ov) + '" y="' + (Y - 6) + '" width="' + (X1 - X0 + 2 * ov) + '" height="14" fill="' + T.trim + '"/>';
      s += '<rect x="' + (X1 - FH * 0.35) + '" y="' + (Y - FH * 0.9) + '" width="' + FH * 0.42 + '" height="' + FH * 0.9 + '" fill="' + T.wall[1] + '"/><path d="M' + (X1 - FH * 0.42) + ' ' + (Y - FH * 0.9) + 'l' + FH * 0.28 + ' ' + (-FH * 0.4) + 'l' + FH * 0.28 + ' ' + FH * 0.4 + 'Z" fill="' + T.roofC + '"/>';
      roofTop = Y - FH * 0.3;
    } else if (T.roof === 'flat') { // Flachdach mit Antenne und Schüssel
      s += '<rect x="' + (X0 - ov * 0.4) + '" y="' + (Y - 14) + '" width="' + (X1 - X0 + ov * 0.8) + '" height="18" rx="4" fill="' + T.trim + '"/>' +
        '<path d="M' + (X0 + (X1 - X0) * 0.2) + ' ' + (Y - 14) + 'v' + (-FH * 0.7) + 'M' + (X0 + (X1 - X0) * 0.2 - 16) + ' ' + (Y - 14 - FH * 0.5) + 'h32" stroke="' + T.trim + '" stroke-width="5"/><circle cx="' + (X0 + (X1 - X0) * 0.2) + '" cy="' + (Y - 14 - FH * 0.7) + '" r="6" fill="#ff5a5a" class="glow-pulse"/>' +
        '<path d="M' + (X1 - (X1 - X0) * 0.3) + ' ' + (Y - 14) + 'v-14" stroke="' + T.trim + '" stroke-width="6"/><path d="M' + (X1 - (X1 - X0) * 0.3 - FH * 0.3) + ' ' + (Y - 28 - FH * 0.1) + 'a' + FH * 0.3 + ' ' + FH * 0.22 + ' 0 0 0 ' + FH * 0.6 + ' 0Z" fill="' + T.wall[0] + '" stroke="' + T.trim + '" stroke-width="4"/>';
      roofTop = Y - 14 - FH * 0.7;
    } else { // Satteldach, bei der Schule mit Uhrtürmchen
      var AP = Y - FH * 0.95;
      s += '<path d="M' + (X0 - ov) + ' ' + (Y + 4) + 'L' + CX + ' ' + AP + 'L' + (X1 + ov) + ' ' + (Y + 4) + 'Z" fill="' + T.roofC + '"/><path d="M' + (X0 - ov) + ' ' + (Y + 4) + 'L' + CX + ' ' + AP + 'L' + (X1 + ov) + ' ' + (Y + 4) + '" fill="none" stroke="' + T.trim + '" stroke-width="10" stroke-linejoin="round"/>';
      if (T.roof === 'clock') {
        var cr = FH * 0.2, cy = Y - FH * 0.42;
        s += '<circle cx="' + CX + '" cy="' + cy + '" r="' + (cr + 6) + '" fill="' + T.trim + '"/><circle cx="' + CX + '" cy="' + cy + '" r="' + cr + '" fill="#fbf3df"/><path d="M' + CX + ' ' + cy + 'v' + (-cr * 0.7) + 'M' + CX + ' ' + cy + 'l' + cr * 0.5 + ' ' + cr * 0.2 + '" stroke="#2a1e3d" stroke-width="4" stroke-linecap="round"/>' +
          '<rect x="' + (CX - FH * 0.14) + '" y="' + (AP - FH * 0.4) + '" width="' + FH * 0.28 + '" height="' + FH * 0.42 + '" fill="' + T.wall[1] + '"/><path d="M' + (CX - FH * 0.2) + ' ' + (AP - FH * 0.4) + 'L' + CX + ' ' + (AP - FH * 0.7) + 'L' + (CX + FH * 0.2) + ' ' + (AP - FH * 0.4) + 'Z" fill="' + T.roofC + '"/>';
        AP -= FH * 0.7;
      }
      roofTop = AP;
    }
    s += '</g>';
    // Räume
    var cells = lay.map(function (l) {
      var span = l[2] === 2, x0 = span || l[0] === 0 ? X0 : CX, x1 = span || l[0] === 1 ? X1 : CX, y0, y1;
      if (l[1] >= 0) { y1 = G - l[1] * FH; y0 = y1 - FH; } else { y0 = G + 12; y1 = G + 12 + FH * 0.92; if (span) { x0 = X0 - FH * 0.6; x1 = X1 + FH * 0.6; } }
      return { x0: x0, y0: y0, x1: x1, y1: y1, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 - FH * 0.04, cel: l[1] < 0 };
    });
    cells.forEach(function (c, k) {
      var i = Hs.first + k, open = i <= u, st = L[i], state = st ? 'done' : open ? 'open' : 'locked', pad = 10;
      var rx = c.cel ? FH * 0.35 : 6, rect = function (fill) { return '<rect x="' + (c.x0 + pad) + '" y="' + (c.y0 + pad) + '" width="' + (c.x1 - c.x0 - 2 * pad) + '" height="' + (c.y1 - c.y0 - 2 * pad) + '" rx="' + rx + '" fill="' + fill + '"/>'; };
      s += '<g class="mroom ' + state + '">' + rect('#1a1228') + rect('url(#mb-brick)') + (state !== 'locked' ? rect('url(#mp-' + (state === 'done' ? 'lit' : 'open') + ')') : '') +
        (c.cel ? '' : '<rect x="' + (c.x0 + pad) + '" y="' + (c.y1 - pad - 8) + '" width="' + (c.x1 - c.x0 - 2 * pad) + '" height="8" fill="#000" opacity=".3"/>') + '</g>';
    });
    // Geschossdecken
    for (var f = 1; f < up; f++) s += '<path d="M' + X0 + ' ' + (G - f * FH) + 'H' + X1 + '" stroke="' + T.trim + '" stroke-width="8"/>';
    for (var f2 = 0; f2 < up; f2++) {
      var both = lay.some(function (l) { return l[1] === f2 && l[2] !== 2; });
      if (both) s += '<path d="M' + CX + ' ' + (G - f2 * FH) + 'V' + (G - (f2 + 1) * FH) + '" stroke="' + T.trim + '" stroke-width="8"/>';
    }
    s += '<rect x="' + (X0 - 6) + '" y="' + (Y - 2) + '" width="' + (X1 - X0 + 12) + '" height="' + (G - Y + 4) + '" fill="none" stroke="' + T.trim + '" stroke-width="10" rx="4"/>';
    // Pfad
    var pts = cells.map(function (c) { return [c.cx, c.cy]; }), goal = Hs.goal === 'out' ? [X1 + Math.min(FH * 1.2, (W - X1) * 0.6), G - FH * 0.35] : [CX, roofTop - 40];
    pts.push(goal);
    var pathS = '';
    for (var k2 = 0; k2 < pts.length - 1; k2++) {
      var dd = mapSeg(pts[k2], pts[k2 + 1], k2), dn = !!L[Hs.first + k2];
      pathS += '<path d="' + dd + '" class="mpath-bg"/>' + (dn ? '<path d="' + dd + '" class="mpath' + (mapJust === Hs.first + k2 + 1 ? ' draw' : '') + '" pathLength="100"/>' : '');
    }
    s += '<g class="mpaths">' + pathS + '</g>';
    s += '<g class="mgoal' + (allDone ? ' done' : '') + '" transform="translate(' + goal[0] + ' ' + goal[1] + ')"><path d="M0 26V-26" stroke="#e8dcc0" stroke-width="4" stroke-linecap="round"/><path class="sway" d="M2 -26h30l-8 10 8 10H2Z" fill="' + (allDone ? '#f0b94a' : '#6a5a86') + '"/></g>';
    var ctx = { u: u, L: L, busy: busy, cur: cur, saved: saved };
    cells.forEach(function (c, k) { s += mapNode(Hs.first + k, c, M, ctx); });
    return s + '</svg>';
  }
  function renderMap() {
    var M = mapLayout(), gy = (M.G / M.H * 100).toFixed(1), L = levelStats(), total = 0, done = 0, max = 0, n = 0;
    if (mapMode === 'world') {
      $('#mapArea').innerHTML = worldMapSvg();
      $('#mapArea').style.background = 'linear-gradient(180deg, #0b0819 0%, #261a44 60%, #1e3656 ' + gy + '%, #0c1c32 100%)';
      Object.keys(L).forEach(function (k) { total += L[k].s; done++; }); max = ROOMS.length * 3; n = ROOMS.length;
      $('#mapSub').textContent = 'Escape Room'; $('#mapTitle').textContent = 'Weltkarte';
      $('#mapHintTx').textContent = 'Tippe auf ein Haus, um seine Levelkarte zu öffnen.';
      $('#mapBack').setAttribute('aria-label', 'Zurück zum Titel'); $('#mapStory').hidden = true;
    } else {
      var H = HOUSES[mapMode], hs = houseStats(mapMode);
      $('#mapArea').innerHTML = mapMode === 0 ? mapSvg() : mapMode === 1 ? towerMapSvg() : bldMapSvg(mapMode);
      $('#mapArea').style.background = mapMode === 0 ? 'linear-gradient(180deg, #0b0819 0%, #261a44 70%, #3c2450 ' + (gy - 4) + '%, #1c1430 ' + (gy - 2) + '%, #140e22 ' + gy + '%)'
        : mapMode === 1 ? 'linear-gradient(180deg, #070b18 0%, #1a2a48 60%, #1e3656 ' + (gy - 6) + '%, #0c1c32 100%)'
        : 'linear-gradient(180deg, ' + H.theme.sky[0] + ' 0%, ' + H.theme.sky[1] + ' 70%, ' + H.theme.ground + ' 100%)';
      total = hs.stars; done = hs.done; max = H.count * 3; n = H.count;
      $('#mapSub').textContent = H.name; $('#mapTitle').textContent = 'Levelkarte';
      $('#mapHintTx').textContent = 'Tippe auf einen Raum, um das Level zu spielen. Gelöste Level kannst du jederzeit nochmal spielen.';
      $('#mapBack').setAttribute('aria-label', 'Zurück zur Weltkarte'); $('#mapStory').hidden = false;
    }
    mapShape = M.W + 'x' + M.H;
    $('#mapStars').innerHTML = '<svg viewBox="0 0 24 24"><path d="m12 2.5 2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.3l-5.8 3.1 1.1-6.5L2.6 9.3l6.5-.9Z" fill="url(#st-g)" stroke="#7a4a0e" stroke-width="1.2" stroke-linejoin="round"/></svg><span><b>' + total + '</b> / ' + max + '</span><small>' + done + ' von ' + n + ' gelöst</small>';
    mapJust = -1;
  }
  function mapFocus() { var f = $('#mapArea .mnode.cur') || $('#mapArea .mnode[tabindex]'); if (f) f.focus({ preventScroll: true }); }
  function showMap(just, mode) {
    playing = false; sel = null; tip.hidden = true; follower.hidden = true;
    if (S && !S.done) save();
    mapJust = typeof just === 'number' ? just : -1;
    mapMode = mode === undefined ? 'world' : mode;
    el.fade.classList.add('on');
    setTimeout(function () {
      el.hud.hidden = true; el.bottom.hidden = true; el.narrator.hidden = true; el.stage.innerHTML = ''; el.title.hidden = true;
      $('#mapScreen').hidden = false; renderMap(); el.fade.classList.remove('on');
      mapFocus();
    }, 450);
  }
  function switchMap(mode) {
    mapMode = mode; sfx.click();
    var a = $('#mapArea'); a.classList.add('swap');
    setTimeout(function () { renderMap(); a.classList.remove('swap'); mapFocus(); }, opts.calm ? 0 : 220);
  }
  function mapPick(n) {
    if (!n || !n.hasAttribute('tabindex')) { if (n) { sfx.err(); n.classList.remove('nope'); void n.getBoundingClientRect(); n.classList.add('nope'); } return; }
    if (n.hasAttribute('data-house')) { switchMap(+n.getAttribute('data-house')); return; }
    sfx.click(); askStart(+n.getAttribute('data-lvl'));
  }
  $('#mapArea').addEventListener('click', function (e) { mapPick(e.target.closest('.mnode')); });
  $('#mapArea').addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    var n = e.target.closest('.mnode'); if (n) { e.preventDefault(); mapPick(n); }
  });
  $('#mapBack').addEventListener('click', function () { if (mapMode !== 'world') switchMap('world'); else { sfx.click(); showTitle(); } });
  $('#mapStory').addEventListener('click', function () {
    if (mapMode === 'world') return;
    var H = HOUSES[mapMode], L = levelStats(), keys = [H.key + '-intro'];
    for (var i = H.first; i < H.first + H.count; i++) if (L[i]) keys.push('lvl-' + i);
    sfx.click(); var m = mapMode;
    playStory(keys, function () { $('#mapScreen').hidden = false; renderMap(); mapFocus(); });
  });
  $('#btnMap').addEventListener('click', function () { sfx.click(); actx(); showMap(); });
  var mapShape = '';
  window.addEventListener('resize', function () {
    if ($('#mapScreen').hidden) return;
    var M = mapLayout(), k = M.W + 'x' + M.H; if (k !== mapShape) { mapShape = k; renderMap(); }
  });

  /* ================= Geschichten ================= */
  /* Figuren als Brustbild (viewBox 0 0 400 520) */
  function charDefs(p) {
    return '<linearGradient id="' + p + 'skin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd9b8"/><stop offset="1" stop-color="#e9a983"/></linearGradient>' +
      '<radialGradient id="' + p + 'cheek" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ff8a8a" stop-opacity=".55"/><stop offset="1" stop-color="#ff8a8a" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="' + p + 'brass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0b8"/><stop offset=".5" stop-color="#d9a33a"/><stop offset="1" stop-color="#7a4a0e"/></linearGradient>' +
      '<radialGradient id="' + p + 'glass" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff" stop-opacity=".7"/><stop offset="1" stop-color="#bfe9ff" stop-opacity=".15"/></radialGradient>';
  }
  function eye(x, y, look) {
    return '<ellipse cx="' + x + '" cy="' + y + '" rx="9" ry="11" fill="#fff"/><circle cx="' + (x + (look || 0)) + '" cy="' + (y + 1) + '" r="6.5" fill="#3a2414"/><circle cx="' + (x + (look || 0) + 2) + '" cy="' + (y - 2) + '" r="2.2" fill="#fff"/>';
  }
  function charKlee(p) {
    return '<svg viewBox="0 0 400 520" aria-hidden="true"><defs>' + charDefs(p) +
      '<linearGradient id="' + p + 'coat" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8a5a32"/><stop offset="1" stop-color="#4a2a14"/></linearGradient>' +
      '<linearGradient id="' + p + 'vest" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f5a4a"/><stop offset="1" stop-color="#1c3a2f"/></linearGradient></defs>' +
      // Körper
      '<path d="M30 520c4-90 40-150 110-168h120c70 18 106 78 110 168Z" fill="url(#' + p + 'coat)"/>' +
      '<path d="M150 352 200 520 250 352Z" fill="url(#' + p + 'vest)"/><path d="M168 352 200 430 232 352Z" fill="#f6f0e2"/>' +
      '<g fill="url(#' + p + 'brass)"><circle cx="200" cy="452" r="6"/><circle cx="200" cy="486" r="6"/></g>' +
      '<path d="M228 470c20 4 30 14 30 24" stroke="url(#' + p + 'brass)" stroke-width="3" fill="none"/><circle cx="258" cy="498" r="9" fill="url(#' + p + 'brass)"/>' +
      '<path d="M140 352c-10 30-14 60-12 100M260 352c10 30 14 60 12 100" stroke="#3a200d" stroke-width="4" fill="none" opacity=".5"/>' +
      // Fliege
      '<path d="M200 366 170 352v30ZM200 366l30-14v30Z" fill="#3fa65c" stroke="#1c5a2f" stroke-width="3" stroke-linejoin="round"/><circle cx="200" cy="366" r="7" fill="#2f8a4a"/>' +
      // Hals + Kopf
      '<path d="M176 300h48v52h-48Z" fill="#e9a983"/>' +
      '<ellipse cx="200" cy="226" rx="92" ry="104" fill="url(#' + p + 'skin)"/>' +
      '<ellipse cx="108" cy="236" rx="16" ry="24" fill="#e9a983"/><ellipse cx="292" cy="236" rx="16" ry="24" fill="#e9a983"/>' +
      // wilde Haare
      '<g fill="#f6f3ec" stroke="#c9c2b4" stroke-width="3">' +
      '<path d="M96 226c-40-10-50-50-20-66-20-30 10-60 40-46 0-40 50-60 76-32 20-30 70-20 72 18 34-12 62 24 40 52 34 12 30 60-12 70-6-40-30-60-60-70-40 14-90 12-122-6-12 20-16 46-14 80Z"/>' +
      '<path d="M86 260c-20 10-30 34-16 50 10-6 18-22 22-40ZM314 260c20 10 30 34 16 50-10-6-18-22-22-40Z"/></g>' +
      // Schutzbrille auf der Stirn
      '<path d="M112 150c40-18 136-18 176 0" stroke="#3a2414" stroke-width="10" fill="none"/>' +
      '<circle cx="168" cy="150" r="22" fill="url(#' + p + 'glass)" stroke="url(#' + p + 'brass)" stroke-width="7"/><circle cx="232" cy="150" r="22" fill="url(#' + p + 'glass)" stroke="url(#' + p + 'brass)" stroke-width="7"/>' +
      // Augenbrauen, Augen, Brille
      '<path d="M140 194c12-12 34-14 46-4M214 190c12-10 34-8 46 4" stroke="#f6f3ec" stroke-width="10" stroke-linecap="round" fill="none"/>' +
      eye(165, 224) + eye(235, 224) +
      '<circle cx="165" cy="224" r="27" fill="none" stroke="url(#' + p + 'brass)" stroke-width="5"/><circle cx="235" cy="224" r="27" fill="none" stroke="url(#' + p + 'brass)" stroke-width="5"/><path d="M192 222c5-4 11-4 16 0" stroke="url(#' + p + 'brass)" stroke-width="5" fill="none"/>' +
      '<path d="M150 210a18 18 0 0 1 12-8" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>' +
      // Wangen, Nase, Schnurrbart, Mund
      '<ellipse cx="140" cy="266" rx="20" ry="13" fill="url(#' + p + 'cheek)"/><ellipse cx="260" cy="266" rx="20" ry="13" fill="url(#' + p + 'cheek)"/>' +
      '<ellipse cx="200" cy="258" rx="17" ry="20" fill="#e39a72"/><ellipse cx="194" cy="252" rx="5" ry="6" fill="#fff" opacity=".45"/>' +
      '<path d="M200 278c-24-12-56-10-70 8 14 8 30 8 40 0 10 10 22 10 30-2 8 12 20 12 30 2 10 8 26 8 40 0-14-18-46-20-70-8Z" fill="#f6f3ec" stroke="#c9c2b4" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M178 300c12 12 32 12 44 0" stroke="#8a3a2a" stroke-width="5" stroke-linecap="round" fill="none"/>' +
      '</svg>';
  }
  function charFrida(p) {
    var fr = '';
    [[150, 262], [160, 272], [142, 276], [250, 262], [240, 272], [258, 276]].forEach(function (c) { fr += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="2.6" fill="#c46a3a" opacity=".7"/>'; });
    return '<svg viewBox="0 0 400 520" aria-hidden="true"><defs>' + charDefs(p) +
      '<linearGradient id="' + p + 'coat" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe27a"/><stop offset=".55" stop-color="#f2b81f"/><stop offset="1" stop-color="#b9800a"/></linearGradient>' +
      '<linearGradient id="' + p + 'braid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8e4dc"/><stop offset="1" stop-color="#a9a39a"/></linearGradient></defs>' +
      // Regenmantel
      '<path d="M28 520c6-96 46-150 118-166h108c72 16 112 70 118 166Z" fill="url(#' + p + 'coat)"/>' +
      '<path d="M146 354 200 410 254 354l26 22-80 70-80-70Z" fill="#f7c93a" stroke="#b9800a" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M200 446v74" stroke="#b9800a" stroke-width="4"/><g fill="#5a3a12"><circle cx="186" cy="470" r="6"/><circle cx="186" cy="500" r="6"/></g>' +
      '<path d="M60 470c20-10 40-12 60-8M340 470c-20-10-40-12-60-8" stroke="#b9800a" stroke-width="3" fill="none" opacity=".6"/>' +
      // Zopf über der Schulter
      '<path d="M282 270c30 40 30 100 4 150" stroke="url(#' + p + 'braid)" stroke-width="30" stroke-linecap="round" fill="none"/>' +
      '<g stroke="#9a948a" stroke-width="3" fill="none" opacity=".8"><path d="M292 300c-8 8-14 8-22 4M300 334c-8 8-16 8-22 4M300 368c-8 8-16 8-22 4M294 400c-8 8-14 8-20 4"/></g>' +
      '<rect x="276" y="414" width="22" height="12" rx="4" fill="#d63a2f"/>' +
      // Hals + Kopf
      '<path d="M178 300h44v54h-44Z" fill="#e9a983"/>' +
      '<ellipse cx="200" cy="236" rx="86" ry="96" fill="url(#' + p + 'skin)"/>' +
      '<path d="M120 206c10-40 40-60 80-60s70 20 80 60c-30-14-50-18-80-18s-50 4-80 18Z" fill="#d9d4cb"/>' +
      // Südwester
      '<path d="M86 190c4-70 52-108 114-108s110 38 114 108Z" fill="url(#' + p + 'coat)" stroke="#b9800a" stroke-width="4"/>' +
      '<path d="M60 196c40-22 240-22 280 0 10 6 8 18-4 20-60 8-212 8-272 0-12-2-14-14-4-20Z" fill="#f7c93a" stroke="#b9800a" stroke-width="4"/>' +
      '<path d="M120 112c20-14 46-20 70-20" stroke="#fff6c8" stroke-width="7" stroke-linecap="round" fill="none" opacity=".8"/>' +
      // Gesicht
      '<path d="M146 218c10-8 26-8 36 0M218 218c10-8 26-8 36 0" stroke="#8a7a6a" stroke-width="6" stroke-linecap="round" fill="none"/>' +
      eye(164, 240, 1) + eye(236, 240, 1) +
      '<path d="M146 254c6 4 12 6 18 6M254 254c-6 4-12 6-18 6" stroke="#c48a6a" stroke-width="2.5" stroke-linecap="round" fill="none"/>' +
      '<ellipse cx="146" cy="276" rx="20" ry="13" fill="url(#' + p + 'cheek)"/><ellipse cx="254" cy="276" rx="20" ry="13" fill="url(#' + p + 'cheek)"/>' + fr +
      '<path d="M192 248c-4 14-6 22 0 26 6 2 12 0 14-2" stroke="#c4805a" stroke-width="4" stroke-linecap="round" fill="none"/>' +
      '<path d="M170 296c16 16 44 16 60 0-8 18-52 18-60 0Z" fill="#8a2a2a" stroke="#8a2a2a" stroke-width="3" stroke-linejoin="round"/><path d="M180 300c12 6 28 6 40 0" stroke="#fff" stroke-width="4" stroke-linecap="round"/>' +
      '</svg>';
  }
  function charOle(p) {
    return '<svg viewBox="0 0 400 520" aria-hidden="true"><defs>' + charDefs(p) +
      '<linearGradient id="' + p + 'coat" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#34507a"/><stop offset="1" stop-color="#16243c"/></linearGradient>' +
      '<linearGradient id="' + p + 'beard" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e0773a"/><stop offset="1" stop-color="#a8461a"/></linearGradient></defs>' +
      '<path d="M26 520c6-96 48-150 120-166h108c72 16 114 70 120 166Z" fill="url(#' + p + 'coat)"/>' +
      '<path d="M150 354 200 520 250 354" fill="none" stroke="#0e1828" stroke-width="5"/>' +
      '<g fill="url(#' + p + 'brass)"><circle cx="172" cy="430" r="8"/><circle cx="228" cy="430" r="8"/><circle cx="176" cy="480" r="8"/><circle cx="224" cy="480" r="8"/></g>' +
      // Funkgerät-Mikrofon in der Hand
      '<path d="M300 520c-10-40-6-70 10-90" stroke="#16243c" stroke-width="46" stroke-linecap="round" fill="none"/>' +
      '<rect x="292" y="380" width="44" height="64" rx="12" fill="#2a2f38" stroke="#0e1116" stroke-width="3"/><g stroke="#5a6270" stroke-width="3"><path d="M302 396h24M302 406h24M302 416h24"/></g>' +
      '<path d="M314 444c0 30-20 40-40 50" stroke="#0e1116" stroke-width="4" fill="none"/>' +
      '<path d="M178 300h44v54h-44Z" fill="#e9a983"/>' +
      '<ellipse cx="200" cy="230" rx="88" ry="98" fill="url(#' + p + 'skin)"/>' +
      '<ellipse cx="112" cy="236" rx="14" ry="22" fill="#e9a983"/><ellipse cx="288" cy="236" rx="14" ry="22" fill="#e9a983"/>' +
      // Bart
      '<path d="M112 236c0 70 30 130 88 136 58-6 88-66 88-136-14 30-40 44-88 44s-74-14-88-44Z" fill="url(#' + p + 'beard)"/>' +
      '<g stroke="#8a3a12" stroke-width="3" fill="none" opacity=".6"><path d="M150 300c4 16 10 30 20 40M200 320v36M250 300c-4 16-10 30-20 40"/></g>' +
      '<path d="M158 272c14-12 28-14 42-6 14-8 28-6 42 6-14 10-28 10-42 4-14 6-28 6-42-4Z" fill="#c45a24"/>' +
      '<path d="M182 296c10 6 26 6 36 0" stroke="#7a2a1a" stroke-width="5" stroke-linecap="round" fill="none"/>' +
      // Kapitänsmütze
      '<path d="M104 170c0-50 44-80 96-80s96 30 96 80Z" fill="#f4f1ea" stroke="#9a948a" stroke-width="3"/>' +
      '<path d="M98 168h204v26H98Z" fill="#16243c"/><path d="M110 194c30 14 150 14 180 0l10 14c-40 18-160 18-200 0Z" fill="#0e1828"/>' +
      '<g transform="translate(200 160)" fill="none" stroke="url(#' + p + 'brass)" stroke-width="5" stroke-linecap="round"><circle cy="-14" r="6"/><path d="M0-8v26M-12 4h24M-16 10c4 10 10 14 16 14s12-4 16-14"/></g>' +
      '<path d="M146 216c10-8 26-8 36 0M218 216c10-8 26-8 36 0" stroke="#a8461a" stroke-width="8" stroke-linecap="round" fill="none"/>' +
      eye(164, 236) + eye(236, 236) +
      '<ellipse cx="200" cy="258" rx="16" ry="18" fill="#e39a72"/>' +
      '<ellipse cx="146" cy="262" rx="18" ry="11" fill="url(#' + p + 'cheek)"/><ellipse cx="254" cy="262" rx="18" ry="11" fill="url(#' + p + 'cheek)"/>' +
      '</svg>';
  }
  var CHARS = {
    klee: { name: 'Professor Klee', art: charKlee },
    frida: { name: 'Frida', art: charFrida },
    ole: { name: 'Kapitän Ole', art: charOle }
  };

  /* Hintergründe für Geschichten (viewBox 1200x700) */
  function stBg(key) {
    var r = rng(key.length * 13), stars = '';
    for (var i = 0; i < 80; i++) stars += '<circle cx="' + (r() * 1200).toFixed(0) + '" cy="' + (r() * 380).toFixed(0) + '" r="' + (0.6 + r() * 1.6).toFixed(1) + '" fill="#fff" opacity="' + (0.3 + r() * 0.6).toFixed(2) + '"' + (i % 6 === 0 ? ' class="twinkle d' + (i % 3) + '"' : '') + '/>';
    var rain = '';
    if (key === 'kueste') for (var k = 0; k < 70; k++) { var x = r() * 1300 - 50, y = r() * 700; rain += '<path d="M' + x.toFixed(0) + ' ' + y.toFixed(0) + 'l-14 40" stroke="#9fc4e8" stroke-width="2" opacity="' + (0.2 + r() * 0.4).toFixed(2) + '"/>'; }
    var head = '<svg viewBox="0 0 1200 700" preserveAspectRatio="' + (key === 'brief' ? 'xMidYMid' : 'xMaxYMid') + ' slice" aria-hidden="true"><defs>' +
      '<linearGradient id="sb-night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#090716"/><stop offset=".7" stop-color="#2a1c4a"/><stop offset="1" stop-color="#4a2a58"/></linearGradient>' +
      '<linearGradient id="sb-dawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a2a6a"/><stop offset=".45" stop-color="#e2708a"/><stop offset=".8" stop-color="#ffc27a"/><stop offset="1" stop-color="#ffe6a8"/></linearGradient>' +
      '<linearGradient id="sb-storm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a1020"/><stop offset=".6" stop-color="#1e2c48"/><stop offset="1" stop-color="#2a3c5a"/></linearGradient>' +
      '<linearGradient id="sb-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a3050"/><stop offset="1" stop-color="#081626"/></linearGradient>' +
      '<linearGradient id="sb-beam" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff3c4" stop-opacity=".85"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></linearGradient>' +
      '<radialGradient id="sb-glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffe3a1" stop-opacity=".9"/><stop offset="1" stop-color="#ffe3a1" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="sb-sun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff8d8"/><stop offset=".4" stop-color="#ffd27a" stop-opacity=".8"/><stop offset="1" stop-color="#ff9a6a" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="sb-paper" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbf3df"/><stop offset="1" stop-color="#e8d6ae"/></linearGradient>' +
      '</defs>';
    var lighthouse = function (x, y, s, lit) {
      return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
        (lit ? '<g class="beam-sweep"><path d="M0 -200 1400 -330v240Z" fill="url(#sb-beam)"/><path d="M0 -200-1400 -330v240Z" fill="url(#sb-beam)" opacity=".5"/></g><circle cy="-200" r="90" fill="url(#sb-glow)"/>' : '') +
        '<path d="M-60 0-40-180h80L60 0Z" fill="#e8e4dc"/><path d="M-55-40h110l-4-30H-51ZM-47-110h94l-3-30h-88Z" fill="#c8402f"/>' +
        '<rect x="-52" y="-190" width="104" height="12" rx="3" fill="#2a2f38"/><rect x="-34" y="-232" width="68" height="44" rx="4" fill="' + (lit ? '#fff3c4' : '#3a4a5a') + '" stroke="#2a2f38" stroke-width="6"/>' +
        '<path d="M-42-232 0-262 42-232Z" fill="#c8402f" stroke="#2a2f38" stroke-width="4"/><path d="M0-262v-14" stroke="#2a2f38" stroke-width="4"/>' +
        '<rect x="-12" y="-44" width="24" height="44" rx="12" fill="#3a2414"/></g>';
    };
    var waves = function (y, col, op) { var d = 'M0 ' + y; for (var x = 0; x <= 1200; x += 60) d += 'q15 -12 30 0t30 0'; return '<path d="' + d + 'V700H0Z" fill="' + col + '" opacity="' + op + '"/>'; };
    if (key === 'nacht') return titleArt();
    if (key === 'dach') return head + '<rect width="1200" height="700" fill="url(#sb-dawn)"/>' +
      '<circle cx="880" cy="430" r="200" fill="url(#sb-sun)"/><circle cx="880" cy="430" r="70" fill="#fff4d0"/>' +
      '<path d="M0 470c200-30 400-20 600-40s420-10 600 10v260H0Z" fill="#7a4a7a" opacity=".6"/><path d="M0 520c260-30 520-10 760-30s320 0 440 20v190H0Z" fill="#5a3060" opacity=".8"/>' +
      '<g fill="#3a1e3a"><path d="M0 560 200 470l200 90v140H0Z"/><path d="M380 600 560 520l200 80v100H380Z"/></g>' +
      '<path d="M0 620h1200v80H0Z" fill="#4a2a3a"/><g stroke="#2a1424" stroke-width="3" opacity=".6">' + (function () { var s = ''; for (var x = 0; x < 1200; x += 60) s += '<path d="M' + x + ' 620v80"/>'; return s; })() + '</g>' +
      '<g transform="translate(860 560)"><rect x="-60" y="0" width="120" height="10" rx="4" fill="#6a3a1a"/><path d="M-50 10v50M50 10v50" stroke="#6a3a1a" stroke-width="8"/><path d="M-20-30h40c0 26-6 30-20 30s-20-4-20-30Z" fill="#f4f1ea"/><path d="M20-22c14 0 14 16 0 16" stroke="#f4f1ea" stroke-width="5" fill="none"/><path d="M-8-44c-4-8 4-12 0-20M6-44c-4-8 4-12 0-20" stroke="#fff" stroke-width="3" fill="none" opacity=".7" class="steam"/></g></svg>';
    if (key === 'brief') return head + '<rect width="1200" height="700" fill="#2a1a10"/>' +
      '<g opacity=".4" stroke="#1a0e06" stroke-width="3">' + (function () { var s = ''; for (var y = 0; y < 700; y += 46) s += '<path d="M0 ' + y + 'h1200"/>'; return s; })() + '</g>' +
      '<g transform="rotate(-4 600 350)"><rect x="300" y="80" width="600" height="540" rx="8" fill="url(#sb-paper)"/>' +
      '<g stroke="#4a6a9a" stroke-width="4" stroke-linecap="round" opacity=".55">' + (function () { var s = ''; for (var y = 200; y < 560; y += 40) s += '<path d="M360 ' + y + 'h' + (380 + (y * 7 % 90)) + '"/>'; return s; })() + '</g>' +
      '<text x="360" y="160" font-family="Fraunces, Georgia, serif" font-style="italic" font-size="40" fill="#2a3a6a">Lieber Quirin,</text>' +
      '<g transform="translate(790 170)"><rect x="-50" y="-60" width="100" height="120" fill="#fff" stroke="#c8402f" stroke-width="4" stroke-dasharray="6 4"/>' + lighthouse(0, 50, 0.4, false) + '</g>' +
      '<circle cx="780" cy="520" r="60" fill="#8a2a2a" opacity=".35"/><path d="M380 560c40-20 80 20 120 0" stroke="#2a3a6a" stroke-width="4" fill="none"/><text x="380" y="600" font-family="Fraunces, Georgia, serif" font-style="italic" font-size="34" fill="#2a3a6a">Deine Frida</text>' +
      '<g fill="#7fb6e0" opacity=".5"><circle cx="460" cy="300" r="14"/><circle cx="700" cy="420" r="10"/><circle cx="560" cy="480" r="8"/></g></g></svg>';
    if (key === 'kueste') return head + '<rect width="1200" height="700" fill="url(#sb-storm)"/>' + stars.slice(0, 600) +
      '<path d="M640 0 600 120l40 10-60 150" stroke="#e6f0ff" stroke-width="5" fill="none" class="lightning" opacity="0"/>' +
      '<path d="M0 260c120-30 200-60 280-40s160 50 260 20" fill="none" stroke="#3a4a6a" stroke-width="60" opacity=".35" stroke-linecap="round"/>' +
      waves(470, '#1e3656', 1) + waves(520, '#152a46', 1) + waves(590, '#0c1c32', 1) +
      '<path d="M700 700V420c40-30 120-60 200-60s180 20 300 10v330Z" fill="#14101e"/><path d="M700 420c40-30 120-60 200-60" stroke="#2a2438" stroke-width="10" fill="none"/>' +
      lighthouse(980, 380, 1.1, false) +
      '<g transform="translate(260 520)"><g class="bob"><path d="M-60 0h120l-20 26H-40Z" fill="#c8402f"/><path d="M0 0v-70l40 60H0Z" fill="#e8e4dc"/><circle cx="-40" cy="-6" r="4" fill="#ffe3a1"/><circle cx="-20" cy="-6" r="4" fill="#ffe3a1"/></g></g>' +
      '<g>' + rain + '</g></svg>';
    if (key === 'licht') return head + '<rect width="1200" height="700" fill="url(#sb-night)"/>' + stars +
      waves(470, '#1e3656', 1) + waves(530, '#152a46', 1) + waves(600, '#0c1c32', 1) +
      '<path d="M700 700V420c40-30 120-60 200-60s180 20 300 10v330Z" fill="#14101e"/>' + lighthouse(980, 380, 1.1, true) +
      '<g transform="translate(360 500)"><g class="bob"><path d="M-110 0h220l-36 40H-74Z" fill="#c8402f"/><path d="M-80 0v-30h120v30" fill="#e8e4dc"/><path d="M-10-30v-120l70 110H-10Z" fill="#f4f1ea"/><path d="M-20-30v-90l-60 80h60Z" fill="#e8e4dc"/>' +
      '<g fill="#ffe3a1"><circle cx="-60" cy="-14" r="5"/><circle cx="-36" cy="-14" r="5"/><circle cx="-12" cy="-14" r="5"/><circle cx="12" cy="-14" r="5"/></g>' +
      '<text x="-70" y="28" font-family="Nunito, sans-serif" font-weight="900" font-size="18" fill="#fff4d6">SEESTERN</text></g></g></svg>';
    if (key === 'insel') return head + '<rect width="1200" height="700" fill="url(#sb-dawn)"/>' + waves(480, '#3a6a9a', 0.9) + waves(540, '#2a5080', 1) +
      '<circle cx="900" cy="400" r="60" fill="#fff4d0"/></svg>';
    return head + '<rect width="1200" height="700" fill="url(#sb-night)"/>' + stars + '</svg>';
  }

  /* Geschichten-Daten: who = Figur oder leer (Erzähler); bg = Hintergrund oder {room: i} */
  var STORY = {
    'haus-intro': [
      { bg: 'nacht', t: 'Es ist eine stürmische Nacht. Seit Tagen hat niemand Professor Quirin Klee gesehen – den verrücktesten Erfinder der ganzen Stadt.' },
      { bg: 'nacht', t: 'Du klopfst an seine Tür. Sie schwingt von allein auf … und als du eintrittst, fällt sie hinter dir krachend ins Schloss.' },
      { bg: 'nacht', t: 'Aus einem alten Lautsprecher knistert eine Stimme:' },
      { bg: 'nacht', who: 'klee', voice: true, t: '„Willkommen in meinem Haus! Wenn du mich finden willst, musst du jedes Rätsel lösen. Ich bin ganz oben. Viel Glück!“' }
    ],
    'lvl-0': [
      { bg: { room: 0 }, t: 'Das Tastenfeld piept, die Tür springt auf. Dahinter riecht es nach Erde und Blüten.' },
      { bg: { room: 0 }, who: 'klee', voice: true, t: '„Nicht schlecht! Aber mein Gewächshaus-Labor knackst du nicht so leicht.“' }
    ],
    'lvl-1': [
      { bg: { room: 1 }, who: 'klee', voice: true, t: '„Du hast meine Riesenknospe gegossen? Sie heißt übrigens Berta. Sie mag dich!“' },
      { bg: { room: 1 }, t: 'Hinter der Stahltür duftet es nach frischem Brot. Die Küche!' }
    ],
    'lvl-2': [
      { bg: { room: 2 }, t: 'Der Eisschlüssel tropft noch, als du aufschließt. Von unten hörst du ein Brummen und Klappern.' },
      { bg: { room: 2 }, who: 'klee', voice: true, t: '„Vorsicht in der Werkstatt! Da ist gestern leider der Strom ausgefallen …“' }
    ],
    'lvl-3': [
      { bg: { room: 3 }, t: 'Der Laser trifft den Sensor, die Panzertür fährt auf. Dahinter: Ticken. Hunderte Uhren ticken durcheinander.' }
    ],
    'lvl-4': [
      { bg: { room: 4 }, who: 'klee', voice: true, t: '„Pünktlich wie ein Uhrwerk! Jetzt fehlt nur noch meine Sternwarte ganz oben.“' }
    ],
    'lvl-5': [
      { bg: 'dach', t: 'Die Luke öffnet sich auf ein Dach im Morgenrot. Und dort, an einem kleinen Tisch, sitzt …' },
      { bg: 'dach', who: 'klee', t: '„Na endlich! Ich wollte nur testen, ob jemand mein Haus knacken kann. Tee?“' },
      { bg: 'dach', who: 'klee', t: '„Weißt du, heute ist ein besonderer Tag. Mit dem Schiff Seestern kommt mein Sternenkompass zurück – das allererste Ding, das ich je gebaut habe. Damals, als ich so alt war wie du.“' },
      { bg: 'dach', who: 'klee', t: '„Du bist genau die richtige Person für ein neues Abenteuer. Heute Morgen kam nämlich dieser Brief …“' },
      { bg: 'brief', who: 'frida', t: '„Lieber Quirin! Das Licht meines Leuchtturms ist ausgegangen, und der Sturm hat alles verriegelt. Heute Nacht kommt die Seestern zurück in den Hafen – bitte hilf mir! Deine Frida“' },
      { bg: 'dach', who: 'klee', t: '„Ich bin zu alt für Leuchtturmtreppen. Aber du schaffst das! Der Leuchtturm steht auf dem Möwenfels, gleich am Meer.“' }
    ],
    'turm-intro': [
      { bg: 'kueste', t: 'Am Abend erreichst du den Möwenfels. Der Wind heult, Wellen donnern gegen die Klippen – und der Leuchtturm ist dunkel.' },
      { bg: 'kueste', who: 'frida', t: '„Da bist du ja! Quirin hat mich angerufen. Ich bin Frida, die Leuchtturmwärterin.“' },
      { bg: 'kueste', who: 'frida', t: '„Der Sturm hat die Tür zugeschlagen, und ich hab mich ausgesperrt. Ausgerechnet heute!“' },
      { bg: 'kueste', who: 'frida', t: '„Draußen auf dem Meer ist die Seestern unterwegs. Ohne unser Licht findet sie den Hafen nicht. Kommst du durchs Bootshaus hinein?“' }
    ],
    'lvl-6': [
      { bg: { room: 6 }, who: 'frida', t: '„Das Tor ist oben! Du bist ja flinker als meine Katze Mia.“' },
      { bg: { room: 6 }, t: 'Eine Wendeltreppe führt hinauf in Fridas gemütliche Stube.' }
    ],
    'lvl-7': [
      { bg: { room: 7 }, t: 'Aus dem Funkgerät knistert es:' },
      { bg: { room: 7 }, who: 'ole', t: '„Hier spricht Kapitän Ole von der Seestern! Wir sehen nichts als Regen. Wo bleibt euer Licht?“' },
      { bg: { room: 7 }, who: 'frida', t: '„Halt durch, Ole! Wir sind gleich oben im Maschinenraum!“' }
    ],
    'lvl-8': [
      { bg: { room: 8 }, t: 'Das Uhrwerk rattert los. Über dir beginnt sich etwas Riesiges zu drehen: die große Linse!' },
      { bg: { room: 8 }, who: 'frida', t: '„Jetzt fehlt nur noch die Lampe. Ab in den Laternenraum – ganz nach oben!“' }
    ],
    'lvl-9': [
      { bg: 'licht', t: 'Das Leuchtfeuer flammt auf und wandert über das Meer: lang, kurz, kurz, lang.' },
      { bg: 'licht', who: 'ole', t: '„Seestern an Möwenfels: Wir sehen euch! Kurs auf den Hafen!“' },
      { bg: 'licht', who: 'frida', t: '„Geschafft! Du hast heute ein ganzes Schiff nach Hause gebracht.“' },
      { bg: 'insel', t: 'Am Morgen legt die Seestern im Hafen an. Professor Klee ist schon da – er hüpft vor Freude von einem Bein aufs andere.' },
      { bg: 'insel', who: 'ole', t: '„Quirin … es tut mir leid. Im Sturm ist jemand an Bord geschlichen. Deine Kiste ist aufgebrochen – und leer.“' },
      { bg: 'insel', who: 'ole', t: '„Drin lag nur das hier: eine schwarz-weiße Feder und ein Zettel. „Der Kompass gehört mir. Wer ihn will, muss schlauer sein als ich. – E.““' },
      { bg: 'insel', who: 'klee', t: '„Eine Elsterfeder! Und auf dem Zettel ist ein Stempel … Burg Grauwacht. Die Diebin hat eine Spur gelegt – sie will, dass wir ihr folgen.“' },
      { bg: 'insel', who: 'frida', t: '„Dann los, ihr zwei! Mia und ich halten hier die Stellung. Bringt den Kompass zurück!“' }
    ]
  };
  Object.assign(STORY, XSTORY); Object.assign(CHARS, XCHARS);
  var KEY_STORY = 'erfinderhaus-story-v1';
  function storySeen(k) { return !!(store.get(KEY_STORY) || {})[k]; }
  function markStory(k) { var o = store.get(KEY_STORY) || {}; o[k] = 1; store.set(KEY_STORY, o); }

  /* Abspielen */
  var story = null;
  function bgHtml(bg) {
    if (bg && typeof bg === 'object' && bg.art) return bg.art;
    if (bg && typeof bg === 'object') {
      // Raum als Hintergrund (Anfangszustand, unscharf)
      var keep = S, tmp = fresh(); tmp.room = bg.room; tmp.done = true; tmp.wall = bg.wall || 0; if (bg.f) tmp.f = bg.f;
      if (keep && keep.room === bg.room && !bg.wall && !bg.f) tmp = keep;
      S = tmp; var h = ''; try { h = ROOMS[bg.room].svg(); } catch (x) { h = stBg(''); } S = keep;
      return '<div class="st-room" inert>' + h.replace(/ id="/g, ' id="st-').replace(/url\(#(?!tex-)/g, 'url(#st-').replace(/ tabindex="0"/g, '') + '</div>';
    }
    return stBg(bg || '');
  }
  function playStory(keys, done) {
    var pages = [];
    (Array.isArray(keys) ? keys : [keys]).forEach(function (k) { if (STORY[k]) pages = pages.concat(STORY[k]); markStory(k); });
    if (!pages.length) { if (done) done(); return; }
    story = { pages: pages, i: -1, done: done, bgKey: null, typing: 0 };
    var scr = $('#storyScreen');
    playing = false; tip.hidden = true; follower.hidden = true;
    el.fade.classList.add('on');
    setTimeout(function () {
      scr.hidden = false; el.fade.classList.remove('on');
      storyNext();
      $('#stNext').focus({ preventScroll: true });
    }, 420);
  }
  function storyText(t) {
    var tx = $('#stText');
    clearInterval(story.typing);
    if (opts.calm) { tx.textContent = t; story.full = true; return; }
    var n = 0; story.full = false; tx.textContent = '';
    story.typing = setInterval(function () {
      n += 2; tx.textContent = t.slice(0, n);
      if (n % 6 === 0) tone(900 + Math.random() * 200, 0.015, 'triangle', 0.015);
      if (n >= t.length) { clearInterval(story.typing); story.full = true; tx.textContent = t; }
    }, 28);
  }
  function storyNext() {
    if (!story) return;
    var P = story.pages[story.i];
    if (P && !story.full) { clearInterval(story.typing); story.full = true; $('#stText').textContent = P.t; return; }
    story.i++;
    if (story.i >= story.pages.length) { storyEnd(); return; }
    P = story.pages[story.i];
    var bgKey = JSON.stringify(P.bg);
    if (bgKey !== story.bgKey) {
      story.bgKey = bgKey;
      var b = $('#stBg'); b.innerHTML = bgHtml(P.bg); b.classList.remove('kb'); void b.offsetWidth; b.classList.add('kb');
    }
    var C = P.who ? CHARS[P.who] : null, ch = $('#stChar');
    if (C) {
      if (ch.getAttribute('data-who') !== P.who) { ch.innerHTML = C.art('stc-'); ch.setAttribute('data-who', P.who); ch.classList.remove('in'); void ch.offsetWidth; ch.classList.add('in'); }
      ch.hidden = false; ch.classList.toggle('voice', !!P.voice);
      $('#stName').textContent = C.name + (P.voice ? ' (Lautsprecher)' : ''); $('#stName').hidden = false;
      $('#stPortrait').innerHTML = C.art('stp-').replace('viewBox="0 0 400 520"', 'viewBox="90 80 220 220"'); $('#stPortrait').hidden = false;
    } else {
      ch.hidden = true; ch.removeAttribute('data-who');
      $('#stName').hidden = true; $('#stPortrait').hidden = false;
      $('#stPortrait').innerHTML = '<svg viewBox="0 0 24 24" class="i st-book"><use href="#i-book"/></svg>';
    }
    $('#stBox').classList.toggle('narr', !C);
    $('#stDots').innerHTML = story.pages.map(function (x, k) { return '<i class="' + (k === story.i ? 'on' : k < story.i ? 'past' : '') + '"></i>'; }).join('');
    $('#stNextLbl').textContent = story.i === story.pages.length - 1 ? 'Los geht’s' : 'Weiter';
    storyText(P.t);
  }
  function storyEnd() {
    if (!story) return;
    clearInterval(story.typing);
    var d = story.done; story = null;
    el.fade.classList.add('on');
    setTimeout(function () {
      $('#storyScreen').hidden = true; $('#stChar').removeAttribute('data-who');
      el.fade.classList.remove('on');
      if (d) d();
    }, 420);
  }
  $('#stNext').addEventListener('click', function (e) { e.stopPropagation(); sfx.click(); storyNext(); });
  $('#stSkip').addEventListener('click', function (e) { e.stopPropagation(); sfx.click(); storyEnd(); });
  $('#storyScreen').addEventListener('click', function (e) { if (!e.target.closest('button')) storyNext(); });
  document.addEventListener('keydown', function (e) {
    if (!story || $('#storyScreen').hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); storyEnd(); }
    else if ((e.key === 'Enter' || e.key === ' ') && !e.target.closest('button')) { e.preventDefault(); storyNext(); }
  });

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
