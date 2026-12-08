/* Das Erfinderhaus – Escape Room
   Sechs Räume (Arbeitszimmer, Labor, Küche, Werkstatt, Uhrenkammer, Sternwarte), Point-and-Click,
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
  function fresh() { return { v: 3, room: 0, view: null, inv: [], f: {}, p: {}, notes: [], t: 0, h: 0, roomStart: 0, hk: '', hl: 0, done: false }; }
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
  function unlocked() { return Math.max(0, Math.min(5, +(store.get(KEY_UNLOCK) || 0))); }
  function unlock(i) { if (i > unlocked()) store.set(KEY_UNLOCK, Math.min(5, i)); }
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
    el.stage.innerHTML = (V ? V.svg() : R.svg()) +
      '<div class="stage-top">' + (V ? '<button class="view-back" type="button" data-back aria-label="Zurück in den Raum: ' + R.name + '"><span class="vb-ic"><svg class="i"><use href="#i-back"/></svg></span><span class="vb-tx"><small>Zurück zum</small>' + R.name + '</span></button>' : '') + '</div>' +
      '<p class="rotate-tip"><svg class="i"><use href="#i-phone"/></svg>Tipp: Handy quer halten für eine größere Ansicht</p>';
    el.narrator.classList.remove('flash');
    $('.stage-top', el.stage).appendChild(el.narrator);
    var sc = $('.scene', el.stage);
    if (sc) {
      sc.classList.remove('enter');
      if (mode === true || mode === 'enter') sc.classList.add('enter');
      else if (mode === 'view-in' || mode === 'view-out') sc.classList.add(mode);
    }
    el.roomNo.textContent = 'Level ' + (S.room + 1) + ' / ' + ROOMS.length;
    el.roomName.textContent = V ? R.name + ' › ' + V.name : R.name;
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
  function pzHelpHtml() {
    return '<div class="pz-help"><div class="pz-hint" hidden></div>' +
      '<button class="btn small pz-tip" type="button" data-pztip><svg class="i"><use href="#i-bulb"/></svg><span>Tipp</span></button></div>';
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
    html += '</div>' + (o.idea ? pzHelpHtml() : '') + '<div class="pz-status" aria-live="polite"></div></div>';
    openModal(o.title, html, {
      onOpen: function (b) {
        if (o.idea) pzHelp(b, o.key, o.idea, function () {
          for (var i = 0; i < o.count; i++) if (pos[i] !== o.solution[i]) {
            var fw = (o.solution[i] - pos[i] + o.n) % o.n, up = fw <= o.n - fw;
            return { node: $('[data-w="' + i + '"][data-d="' + (up ? 1 : -1) + '"]', b), text: 'Dreh Rad ' + (i + 1) + ' ' + (up ? 'nach oben' : 'nach unten') + ' – noch ' + Math.min(fw, o.n - fw) + '-mal.' };
          }
          return null;
        });
        b.addEventListener('click', function (e) {
          var btn = e.target.closest('[data-w]'); if (!btn || btn.disabled) return;
          var i = +btn.getAttribute('data-w'), d = +btn.getAttribute('data-d');
          pos[i] = (pos[i] + d + o.n) % o.n; save();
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
      '<button class="btn small" type="button" data-reset><svg class="i"><use href="#i-restart"/></svg><span>Zurücksetzen</span></button>' +
      pzHelpHtml() + '<div class="pz-status" aria-live="polite"></div></div>';
    function paint(b) { $$('.light', b).forEach(function (n, i) { n.classList.toggle('on', !!L[i]); n.setAttribute('aria-pressed', String(!!L[i])); n.setAttribute('aria-label', 'Lämpchen ' + (i + 1) + (L[i] ? ', an' : ', aus')); }); }
    openModal('Lichterfeld', html, {
      onOpen: function (b) {
        pzHelp(b, 'lights', 'Jedes Lämpchen schaltet sich selbst und seine Nachbarn oben, unten, links und rechts um – nicht die schrägen. Tipp: Probier es mal mit den Lämpchen, die gerade aus sind. Und jedes Lämpchen muss man höchstens einmal antippen.', function () {
          var plan = lightsPlan(L);
          if (!plan.length) return null;
          return { node: $('[data-l="' + plan[0] + '"]', b), text: 'Tippe dieses Lämpchen an. Danach noch ' + (plan.length - 1) + (plan.length - 1 === 1 ? ' weiteres.' : ' weitere.') };
        });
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
      '<div class="seq" aria-hidden="true"></div>' + pzHelpHtml() + '<div class="pz-status" aria-live="polite"></div></div>';
    openModal('Glockenspiel', html, {
      onOpen: function (b) {
        var seqEl = $('.seq', b);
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
  function openDoor(flag) {
    S.f[flag] = true; save();
    if (S.view) {
      playing = false;
      setTimeout(function () { S.view = null; pickedPlug = -1; renderRoom('view-out'); playing = true; openDoor(flag); }, 1000);
      return;
    }
    update(); sfx.open(); playing = false;
    say(flag === 'door3' ? 'Die Luke dreht sich und öffnet sich. Frische Morgenluft strömt herein!' : flag === 'doorU' ? 'Das Zifferblatt schwingt zur Seite – dahinter führt eine Treppe nach oben!' : flag === 'doorW' ? 'Der Sensor leuchtet grün – die Panzertür fährt auf!' : 'Die Tür schwingt auf!');
    setTimeout(function () { roomDone(); }, 1200);
  }
  function fmt(ms) { var s = Math.floor(ms / 1000); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }
  function starSvg(on) { return '<svg viewBox="0 0 24 24" class="' + (on ? 'on' : '') + '"><path d="m12 2.5 2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.3l-5.8 3.1 1.1-6.5L2.6 9.3l6.5-.9Z" fill="' + (on ? 'url(#st-g)' : '#3a2f4d') + '" stroke="' + (on ? '#8a560f' : '#5a4a70') + '" stroke-width="1.2" stroke-linejoin="round"/>' + (on ? '<path d="M9 8.6 12 4.5" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".7"/>' : '') + '</svg>'; }
  function starsFor(ms, hints) { var m = ms / 60000; if (m <= 6 && hints === 0) return 3; if (m <= 12 && hints <= 2) return 2; return 1; }
  var STAR_DEFS = '<svg width="0" height="0" style="position:absolute"><defs><linearGradient id="st-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0b0"/><stop offset=".5" stop-color="#f0b94a"/><stop offset="1" stop-color="#c47a12"/></linearGradient></defs></svg>';
  function roomDone() {
    playing = false; sel = null; renderInv();
    var i = S.room, R = ROOMS[i], last = i === ROOMS.length - 1, stars = starsFor(S.t, S.h);
    var L = levelStats(), prev = L[i], isBest = !prev || S.t < prev.t;
    L[i] = { s: Math.max(stars, prev ? prev.s : 0), t: isBest ? S.t : prev.t, n: (prev ? prev.n || 1 : 0) + 1 };
    store.set(KEY_LEVELS, L); unlock(i + 1);
    S.done = true; store.del(KEY_SAVE);
    if (last) sfx.win(); else sfx.ok();
    openModal(last ? 'Du bist entkommen!' : 'Level geschafft!', '<div class="result">' + STAR_DEFS +
      (last ? '<p>Die Luke öffnet sich auf ein Dach im Morgenrot. Dort sitzt Professor Klee mit einer Tasse Tee: „Na endlich! Ich wollte nur testen, ob jemand mein Haus knacken kann.“</p>'
        : '<p>Level ' + (i + 1) + ' – <strong>' + R.name + '</strong> – ist gelöst!</p>') +
      '<div class="stars" role="img" aria-label="' + stars + ' von 3 Sternen">' + [1, 2, 3].map(function (k) { return starSvg(k <= stars); }).join('') + '</div>' +
      '<div class="stats"><div class="stat"><small>Zeit</small><strong>' + fmt(S.t) + '</strong></div><div class="stat"><small>Tipps</small><strong>' + S.h + '</strong></div>' +
      '<div class="stat"><small>Bestzeit</small><strong>' + fmt(L[i].t) + '</strong></div></div>' +
      (isBest && prev ? '<p style="color:var(--brass-1)">Neue Bestzeit für dieses Level!</p>' : '') +
      '<p><small>3 Sterne: bis 6 Minuten ohne Tipp. 2 Sterne: bis 12 Minuten mit höchstens 2 Tipps.</small></p>' +
      '<div class="acts">' + (last ? '' : '<button class="btn primary" type="button" data-next data-focus><svg class="i"><use href="#i-play"/></svg><span>Nächstes Level: ' + ROOMS[i + 1].name + '</span></button>') +
      '<button class="btn' + (last ? ' primary' : '') + '" type="button" data-again' + (last ? ' data-focus' : '') + '><svg class="i"><use href="#i-restart"/></svg><span>Nochmal spielen</span></button>' +
      '<button class="btn" type="button" data-menu><svg class="i"><use href="#i-map"/></svg><span>Levelkarte</span></button></div></div>', {
      noClose: true,
      onOpen: function (b) {
        var n = $('[data-next]', b); if (n) n.addEventListener('click', function () { closeModal(true); startLevel(i + 1); });
        $('[data-again]', b).addEventListener('click', function () { closeModal(true); startLevel(i); });
        $('[data-menu]', b).addEventListener('click', function () { closeModal(true); showMap(i + 1); });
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
      '<div class="slide"></div>' + pzHelpHtml() + '<div class="pz-status" aria-live="polite"></div></div>';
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


  /* ================= Tipps ================= */
  function hintFor() {
    var f = S.f, rk = ROOMS[S.room].key;
    if (rk === 'kueche' || rk === 'werk' || rk === 'uhr') return hintNew(rk);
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
    var n = e.target.closest('[data-hs]'); if (n) activate(n);
  });
  el.stage.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    var n = e.target.closest('[data-hs]'); if (n) { e.preventDefault(); activate(n); }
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
          if (e.target.closest('[data-levels]')) { closeModal(true); showMap(); }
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
  function startLevel(i) {
    S = fresh(); S.room = i; sel = null;
    save();
    el.fade.classList.add('on');
    setTimeout(function () { enterGame(); el.fade.classList.remove('on'); }, 500);
    actx();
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
      openModal('Anderes Level starten?', '<p>Du hast Level ' + (saved.room + 1) + ' (' + ROOMS[saved.room].name + ') angefangen. Wenn du jetzt Level ' + (i + 1) + ' startest, geht dieser Fortschritt verloren.</p><div style="display:flex;gap:12px;flex-wrap:wrap"><button class="btn primary" type="button" data-yes><svg class="i"><use href="#i-play"/></svg><span>Level ' + (i + 1) + ' starten</span></button><button class="btn" type="button" data-no data-focus><span>Abbrechen</span></button></div>', {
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
    if (cont) $('#continueLbl').textContent = 'Weiterspielen: Level ' + (saved.room + 1) + ' (' + fmt(saved.t) + ')';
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
      pathS += '<path d="' + d + '" class="mpath-bg"/>' + (dn ? '<path d="' + d + '" class="mpath' + (mapJust === k + 1 || (k === ROOMS.length - 1 && mapJust === ROOMS.length) ? ' draw' : '') + '" pathLength="100"/>' : '');
    }
    s += '<g class="mpaths">' + pathS + '</g>';
    // Ziel: Flagge auf der Kuppel
    var allDone = Object.keys(L).length >= ROOMS.length;
    s += '<g class="mgoal' + (allDone ? ' done' : '') + '" transform="translate(' + goal[0] + ' ' + goal[1] + ')"><path d="M0 26V-26" stroke="#e8dcc0" stroke-width="4" stroke-linecap="round"/><path class="sway" d="M2 -26h30l-8 10 8 10H2Z" fill="' + (allDone ? '#f0b94a' : '#6a5a86') + '"/></g>';
    // Knoten
    cells.forEach(function (c, i) {
      var R = ROOMS[i], open = i <= u, st = L[i], state = st ? 'done' : open ? 'open' : 'locked', NR = M.NR;
      var lbl = R.name;
      var aria = 'Level ' + (i + 1) + ': ' + (open ? R.name + (st ? ', ' + st.s + ' von 3 Sternen, Bestzeit ' + fmt(st.t) : busy === i ? ', angefangen' : ', noch nicht gelöst') : 'gesperrt – löse zuerst Level ' + i);
      var g = '<g class="mnode ' + state + (i === cur ? ' cur' : '') + (mapJust === i ? ' just' : '') + '" data-lvl="' + i + '" transform="translate(' + c.cx + ' ' + c.cy + ')"' +
        (open ? ' role="button" tabindex="0"' : ' role="img"') + ' aria-label="' + aria + '">';
      // große Trefferfläche
      if (c.x0 !== undefined) g += '<rect class="mhit" x="' + (c.x0 - c.cx + 10) + '" y="' + (c.y0 - c.cy + 10) + '" width="' + (c.x1 - c.x0 - 20) + '" height="' + (c.y1 - c.y0 - 20) + '" rx="6"/>';
      else g += '<circle class="mhit" r="' + NR * 1.9 + '"/>';
      // Wasserzeichen-Symbol
      if (c.x0 !== undefined) g += '<g transform="translate(' + ((c.x1 - c.x0) * (i % 2 ? 0.3 : -0.3)) + ' ' + (FH * 0.05) + ') scale(' + (FH / 70).toFixed(2) + ') translate(-12 -12)"><path d="' + MAP_ICONS[i] + '" fill="none" stroke="' + (state === 'locked' ? '#5a4a70' : '#ffe3a1') + '" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" opacity="' + (state === 'locked' ? 0.35 : 0.28) + '"/></g>';
      if (i === cur && open) g += '<circle class="mpulse" r="' + NR + '"/>';
      g += '<circle r="' + (NR + 5) + '" fill="#1a1228" opacity=".6"/>' +
        '<circle class="mmed" r="' + NR + '" fill="url(#mp-' + (open ? 'med' : 'lock') + ')" stroke="' + (open ? '#fff3c4' : '#6a5a86') + '" stroke-width="3"/>' +
        '<circle r="' + (NR - 8) + '" fill="none" stroke="' + (open ? '#8a560f' : '#1a1228') + '" stroke-width="2" opacity=".5"/>';
      if (open) g += '<text y="' + (NR * 0.36) + '" text-anchor="middle" class="mnum" style="font-size:' + NR * 1.05 + 'px">' + (i + 1) + '</text>';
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
      s += g + '</g>';
    });
    return s + '</svg>';
  }
  function renderMap() {
    var L = levelStats(), total = 0, done = Object.keys(L).length;
    Object.keys(L).forEach(function (k) { total += L[k].s; });
    $('#mapArea').innerHTML = mapSvg();
    var M = mapLayout(), gy = (M.G / M.H * 100).toFixed(1);
    $('#mapArea').style.background = 'linear-gradient(180deg, #0b0819 0%, #261a44 70%, #3c2450 ' + (gy - 4) + '%, #1c1430 ' + (gy - 2) + '%, #140e22 ' + gy + '%)';
    mapShape = M.W + 'x' + M.H;
    $('#mapStars').innerHTML = '<svg viewBox="0 0 24 24"><path d="m12 2.5 2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.3l-5.8 3.1 1.1-6.5L2.6 9.3l6.5-.9Z" fill="url(#st-g)" stroke="#7a4a0e" stroke-width="1.2" stroke-linejoin="round"/></svg><span><b>' + total + '</b> / ' + ROOMS.length * 3 + '</span><small>' + done + ' von ' + ROOMS.length + ' gelöst</small>';
    mapJust = -1;
  }
  function showMap(just) {
    playing = false; sel = null; tip.hidden = true; follower.hidden = true;
    if (S && !S.done) save();
    mapJust = typeof just === 'number' ? just : -1;
    el.fade.classList.add('on');
    setTimeout(function () {
      el.hud.hidden = true; el.bottom.hidden = true; el.narrator.hidden = true; el.stage.innerHTML = ''; el.title.hidden = true;
      $('#mapScreen').hidden = false; renderMap(); el.fade.classList.remove('on');
      var f = $('#mapArea .mnode.cur') || $('#mapArea .mnode[tabindex]'); if (f) f.focus({ preventScroll: true });
    }, 450);
  }
  function mapPick(n) {
    if (!n || !n.hasAttribute('tabindex')) { if (n) { sfx.err(); n.classList.remove('nope'); void n.getBoundingClientRect(); n.classList.add('nope'); } return; }
    sfx.click(); askStart(+n.getAttribute('data-lvl'));
  }
  $('#mapArea').addEventListener('click', function (e) { mapPick(e.target.closest('.mnode')); });
  $('#mapArea').addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    var n = e.target.closest('.mnode'); if (n) { e.preventDefault(); mapPick(n); }
  });
  $('#mapBack').addEventListener('click', function () { sfx.click(); showTitle(); });
  $('#btnMap').addEventListener('click', function () { sfx.click(); actx(); showMap(); });
  var mapShape = '';
  window.addEventListener('resize', function () {
    if ($('#mapScreen').hidden) return;
    var M = mapLayout(), k = M.W + 'x' + M.H; if (k !== mapShape) { mapShape = k; renderMap(); }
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
