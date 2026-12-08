/* Figur für die durchgehende Geschichte: Henriette Elster, genannt „die Elster“ – Meisterdiebin mit Federmantel */
(window.ESCAPE_HOUSES = window.ESCAPE_HOUSES || []).push(function (A) {
  'use strict';
  function charElster(p, unmasked) {
    return '<svg viewBox="0 0 400 520" aria-hidden="true"><defs>' +
      '<linearGradient id="' + p + 'coat" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a3040"/><stop offset=".55" stop-color="#121620"/><stop offset="1" stop-color="#1a2a48"/></linearGradient>' +
      '<linearGradient id="' + p + 'shine" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3a6aa8" stop-opacity="0"/><stop offset=".5" stop-color="#5ab4c8" stop-opacity=".7"/><stop offset="1" stop-color="#7a5ab8" stop-opacity="0"/></linearGradient>' +
      '<radialGradient id="' + p + 'skin" cx=".45" cy=".4" r=".65"><stop offset="0" stop-color="#f6dcc4"/><stop offset="1" stop-color="#d8a888"/></radialGradient>' +
      '<linearGradient id="' + p + 'hair" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3a44"/><stop offset="1" stop-color="#1a1a22"/></linearGradient></defs>' +
      // Mantel mit Federkragen
      '<path d="M70 520c-6-120 20-210 70-250h120c50 40 76 130 70 250Z" fill="url(#' + p + 'coat)"/>' +
      '<path d="M100 520c10-90 30-150 60-190M300 520c-10-90-30-150-60-190" stroke="url(#' + p + 'shine)" stroke-width="14" fill="none" opacity=".8"/>' +
      '<path d="M200 300v220" stroke="#f4f4f0" stroke-width="22"/><path d="M200 300v220" stroke="#d8d8d0" stroke-width="2"/>' +
      [0, 1, 2, 3, 4, 5, 6, 7, 8].map(function (i) { var a = -0.9 + i * 0.225, x = 200 + Math.sin(a) * 120, y = 300 - Math.cos(a) * 34; return '<path d="M200 300Q' + (200 + Math.sin(a) * 70).toFixed(0) + ' ' + (290 - Math.cos(a) * 30).toFixed(0) + ' ' + x.toFixed(0) + ' ' + y.toFixed(0) + 'q-8 30-30 34Z" fill="' + (i % 3 === 1 ? '#f4f4f0' : '#141824') + '" stroke="#3a5a8a" stroke-width="2"/>'; }).join('') +
      '<circle cx="200" cy="330" r="12" fill="#5ab4c8" stroke="#c8a030" stroke-width="4"/><circle cx="196" cy="326" r="4" fill="#fff" opacity=".7"/>' +
      // Hals und Kopf
      '<path d="M178 250h44v40h-44Z" fill="#d8a888"/>' +
      '<path d="M120 200c-10-90 40-140 80-140s92 40 82 140c-6 40-20 70-30 80h-104c-14-14-24-44-28-80Z" fill="url(#' + p + 'hair)"/>' +
      '<ellipse cx="200" cy="190" rx="62" ry="76" fill="url(#' + p + 'skin)"/>' +
      '<path d="M136 160c20-50 110-60 130-10-30-24-80-34-130 10Z" fill="url(#' + p + 'hair)"/><path d="M248 120c30 10 40 40 36 80-8-30-20-50-36-80Z" fill="#f4f4f0" opacity=".85"/>' +
      (unmasked ?
        '<g fill="#3a2418"><ellipse cx="176" cy="190" rx="8" ry="10"/><ellipse cx="226" cy="190" rx="8" ry="10"/></g><g fill="#fff"><circle cx="179" cy="186" r="3"/><circle cx="229" cy="186" r="3"/></g><path d="M162 172q14-8 28 0M212 172q14-8 28 0" stroke="#3a3a44" stroke-width="4" fill="none" stroke-linecap="round"/>' :
        '<path d="M140 186c10-22 40-26 60-12 20-14 50-10 60 12-6 20-34 26-60 10-26 16-54 10-60-10Z" fill="#141824" stroke="#3a5a8a" stroke-width="3"/><g fill="#f6dcc4"><ellipse cx="176" cy="188" rx="13" ry="9"/><ellipse cx="226" cy="188" rx="13" ry="9"/></g><g fill="#2a3a5a"><circle cx="178" cy="188" r="6"/><circle cx="228" cy="188" r="6"/></g><g fill="#fff"><circle cx="180" cy="186" r="2"/><circle cx="230" cy="186" r="2"/></g>') +
      '<path d="M196 200q4 16 0 24" stroke="#b88a6a" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      (unmasked ? '<path d="M180 236q20 12 40 0" stroke="#a8504a" stroke-width="5" fill="none" stroke-linecap="round"/>' : '<path d="M178 236q22 8 46-4" stroke="#a8504a" stroke-width="5" fill="none" stroke-linecap="round"/>') +
      // Elsterfeder im Haar
      '<g transform="translate(120 130) rotate(-30)"><path d="M0 0c-10-30-6-70 10-96 14 30 12 70-10 96Z" fill="#141824" stroke="#3a5a8a" stroke-width="2"/><path d="M0 0c4-30 6-60 10-96" stroke="#5ab4c8" stroke-width="2"/><path d="M-4-60c6 4 10 8 14 14" stroke="#f4f4f0" stroke-width="5"/></g>' +
      '</svg>';
  }
  A.addChar('elster', { name: 'Die Elster', art: function (p) { return charElster(p, false); } });
  A.addChar('henni', { name: 'Henni Elster', art: function (p) { return charElster(p, true); } });
});
