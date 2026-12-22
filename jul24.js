/* =====================================================================
   jul24.js – julaftenpynt, bare for luke 24
   ---------------------------------------------------------------------
   Lager to lag som style.css bare viser når luke 24 står for tur
   (klassen «jul24» på #scene, satt av app.js):
     #julramme – innvendig ramme med granbar, snø og julekuler,
                 både rundt forsiden og rundt det åpne kartet
     #julpynt  – juleelementer på kartet: husnissen (brukerens bilde) på
                 kjøkkenet, inngangsdøren som murvegg og små påskeegg
                 rundt i leiligheten (tabellen i kapittel 13)
   Alt er tegnet som SVG her, så leilighet_kart.png er uendret.
   Koordinatene er kartets piksler (2048 × 1536).
   ===================================================================== */
(function () {
  'use strict';

  var W = 2048, H = 1536;
  var scene = document.getElementById('scene');
  var kart = document.getElementById('kart');
  var sporlag = document.getElementById('fotsporlag');
  if (!scene || !kart) { return; }

  // Fast «tilfeldighet», så rammen ser lik ut hver gang
  var froe = 24;
  function tilf() { froe = (froe * 16807) % 2147483647; return (froe - 1) / 2147483646; }
  function r1(v) { return Math.round(v * 10) / 10; }

  /* ---------- Felles former ---------- */

  // Fargeforløp for kulene: Galtvort-husenes farger
  var KULER = [
    ['kr', '#e0453a', '#9c1f1a', '#4f0a08'],   // rød
    ['kg', '#f7dd8a', '#c9992f', '#6e4c10'],   // gull
    ['kn', '#4fae74', '#1d6b3c', '#0b3018'],   // grønn
    ['ks', '#ffffff', '#b9c0c8', '#5d6670'],   // sølv
    ['kb', '#5a7fd6', '#22408f', '#0d1d4a']    // blå
  ];
  function kuleDefs() {
    var s = '';
    KULER.forEach(function (k) {
      s += '<radialGradient id="' + k[0] + '" cx=".36" cy=".32" r=".75">' +
        '<stop offset="0" stop-color="' + k[1] + '"/><stop offset=".55" stop-color="' + k[2] + '"/>' +
        '<stop offset="1" stop-color="' + k[3] + '"/></radialGradient>';
    });
    return s;
  }
  var GULL = '<linearGradient id="gull" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" stop-color="#fff1b8"/><stop offset=".45" stop-color="#e2b54e"/>' +
    '<stop offset="1" stop-color="#8a5f17"/></linearGradient>';

  // Julekule med tråd. (x, y) er kulens midtpunkt.
  function kule(x, y, r, farge, traad) {
    var s = '';
    if (traad) { s += '<path d="M' + r1(x) + ',' + r1(y - r - traad) + 'V' + r1(y - r) + '" stroke="#7a5a1e" stroke-width="2.4"/>'; }
    s += '<rect x="' + r1(x - r * 0.32) + '" y="' + r1(y - r - r * 0.32) + '" width="' + r1(r * 0.64) + '" height="' + r1(r * 0.4) +
      '" rx="2" fill="url(#gull)" stroke="#6e4c10" stroke-width="1.5"/>';
    s += '<circle cx="' + r1(x) + '" cy="' + r1(y) + '" r="' + r + '" fill="url(#' + farge + ')" stroke="rgba(40,20,5,.55)" stroke-width="1.5"/>';
    s += '<ellipse cx="' + r1(x - r * 0.33) + '" cy="' + r1(y - r * 0.38) + '" rx="' + r1(r * 0.28) + '" ry="' + r1(r * 0.17) +
      '" fill="#fff" opacity=".55" transform="rotate(-30 ' + r1(x - r * 0.33) + ' ' + r1(y - r * 0.38) + ')"/>';
    return s;
  }

  // Iskrystall med seks armer
  function snofnugg(x, y, r, vinkel) {
    var d = '', i, a, ex, ey, mx, my, gx, gy;
    for (i = 0; i < 6; i++) {
      a = (vinkel + i * 60) * Math.PI / 180;
      ex = x + Math.cos(a) * r; ey = y + Math.sin(a) * r;
      d += 'M' + r1(x) + ',' + r1(y) + 'L' + r1(ex) + ',' + r1(ey);
      mx = x + Math.cos(a) * r * 0.58; my = y + Math.sin(a) * r * 0.58;
      gx = Math.cos(a + 0.75) * r * 0.3; gy = Math.sin(a + 0.75) * r * 0.3;
      d += 'M' + r1(mx) + ',' + r1(my) + 'l' + r1(gx) + ',' + r1(gy);
      gx = Math.cos(a - 0.75) * r * 0.3; gy = Math.sin(a - 0.75) * r * 0.3;
      d += 'M' + r1(mx) + ',' + r1(my) + 'l' + r1(gx) + ',' + r1(gy);
    }
    return d;
  }

  // Kristtorn: to blader og tre bær
  function kristtorn(x, y, s, v) {
    var blad = 'M0,0C8,-6 14,-4 20,-10C22,-4 28,-3 34,-6C32,0 36,4 40,6C34,8 30,12 30,18C24,14 18,16 14,20C12,14 6,10 0,0Z';
    return '<g transform="translate(' + r1(x) + ',' + r1(y) + ') rotate(' + v + ') scale(' + s + ')">' +
      '<path d="' + blad + '" fill="#1f6a35" stroke="#0d3a1b" stroke-width="2"/>' +
      '<path d="' + blad + '" fill="#2b7d42" stroke="#0d3a1b" stroke-width="2" transform="scale(-1,1) rotate(-25)"/>' +
      '<path d="M2,1L30,8M-2,1L-28,-4" stroke="#0d3a1b" stroke-width="1.4" fill="none"/>' +
      '<circle cx="-3" cy="6" r="6" fill="#c01e1e" stroke="#5e0a0a" stroke-width="1.5"/>' +
      '<circle cx="6" cy="9" r="6" fill="#d42a26" stroke="#5e0a0a" stroke-width="1.5"/>' +
      '<circle cx="1" cy="-3" r="6" fill="#b81a1a" stroke="#5e0a0a" stroke-width="1.5"/>' +
      '<circle cx="-1" cy="4" r="1.8" fill="#fff" opacity=".7"/></g>';
  }

  /* ---------- Rammen ---------- */
  var INN = 36;           // granbarets midtlinje, avstand fra kanten
  var TOPP_HENG = 52;     // hvor dypt girlanderne henger
  var GIRL_ANTALL = 8;    // girlandere langs toppen

  // Granbar langs en liste med punkter: nåler i tre grønnfarger + lys snø
  function granbar(punkter, tykk, naler) {
    var i, j, a, b, dx, dy, L, n, t, x, y, k, v, len, ang;
    for (i = 0; i < punkter.length - 1; i++) {
      a = punkter[i]; b = punkter[i + 1];
      dx = b[0] - a[0]; dy = b[1] - a[1];
      L = Math.sqrt(dx * dx + dy * dy);
      n = Math.max(1, Math.round(L / 9));
      ang = Math.atan2(dy, dx);
      for (j = 0; j < n; j++) {
        t = (j + tilf()) / n;
        x = a[0] + dx * t; y = a[1] + dy * t;
        for (k = 0; k < 4; k++) {
          v = ang + (tilf() < 0.5 ? 1 : -1) * (0.5 + tilf() * 1.1) + (tilf() - 0.5) * 0.4;
          len = tykk * (0.45 + tilf() * 0.6);
          naler[Math.floor(tilf() * 3)] += 'M' + r1(x) + ',' + r1(y) + 'l' + r1(Math.cos(v) * len) + ',' + r1(Math.sin(v) * len);
        }
      }
    }
  }

  function bue(x0, x1, y, dyp, steg) {
    var p = [], i, t;
    for (i = 0; i <= steg; i++) {
      t = i / steg;
      p.push([x0 + (x1 - x0) * t, y + dyp * 4 * t * (1 - t)]);
    }
    return p;
  }

  function lagRamme() {
    froe = 24;
    var naler = ['', '', ''], sno = '', lys = '', kulerS = '', fnugg = '', i, x0, x1, p, k;
    var hoyre = W - INN, bunn = H - INN;

    // Rett granbar langs alle fire kanter
    granbar([[INN, INN], [hoyre, INN], [hoyre, bunn], [INN, bunn], [INN, INN]], 30, naler);

    // Girlandere som henger i buer langs toppen
    var bredde = (W - 2 * INN) / GIRL_ANTALL, ender = [];
    for (i = 0; i < GIRL_ANTALL; i++) {
      x0 = INN + i * bredde; x1 = x0 + bredde;
      p = bue(x0, x1, INN + 6, TOPP_HENG, 14);
      granbar(p, 20, naler);
      ender.push(x1);
      // Snø på oversiden av buen
      sno += 'M' + r1(x0 + 20) + ',' + r1(INN) + 'Q' + r1((x0 + x1) / 2) + ',' + r1(INN + 6 + TOPP_HENG * 2 - 30) + ' ' + r1(x1 - 20) + ',' + r1(INN);
      // Små gylne lys langs buen
      for (k = 2; k < 14; k += 3) { lys += '<circle cx="' + r1(p[k][0]) + '" cy="' + r1(p[k][1] + 6) + '" r="14" fill="url(#lysglod)"/><circle cx="' + r1(p[k][0]) + '" cy="' + r1(p[k][1] + 6) + '" r="3.6" fill="#fff6cf"/>'; }
    }

    // Julekuler der girlanderne møtes, i husfarger
    for (i = 0; i < ender.length - 1; i++) {
      kulerS += kule(ender[i], INN + 58 + (i % 2) * 16, 17 + (i % 3) * 2, KULER[i % KULER.length][0], 30 + (i % 2) * 16);
    }
    // Kuler som henger ned langs sidene
    [330, 620, 910, 1200].forEach(function (y, j) {
      kulerS += kule(INN + 8, y, 15, KULER[(j + 2) % KULER.length][0], 0);
      kulerS += kule(hoyre - 8, y + 140, 15, KULER[(j + 4) % KULER.length][0], 0);
    });
    // Lys langs sidene og bunnen
    for (i = 200; i < H - 120; i += 115) {
      lys += '<circle cx="' + INN + '" cy="' + i + '" r="13" fill="url(#lysglod)"/><circle cx="' + INN + '" cy="' + i + '" r="3.4" fill="#fff6cf"/>';
      lys += '<circle cx="' + hoyre + '" cy="' + (i + 55) + '" r="13" fill="url(#lysglod)"/><circle cx="' + hoyre + '" cy="' + (i + 55) + '" r="3.4" fill="#fff6cf"/>';
    }
    for (i = 170; i < W - 120; i += 125) {
      lys += '<circle cx="' + i + '" cy="' + bunn + '" r="13" fill="url(#lysglod)"/><circle cx="' + i + '" cy="' + bunn + '" r="3.4" fill="#fff6cf"/>';
    }

    // Snøfnugg spredt langs kantene
    for (i = 0; i < 46; i++) {
      var side = i % 4, t = tilf(), fx, fy;
      if (side === 0) { fx = 80 + t * (W - 160); fy = 8 + tilf() * 18; }
      else if (side === 1) { fx = W - 8 - tilf() * 22; fy = 120 + t * (H - 240); }
      else if (side === 2) { fx = 80 + t * (W - 160); fy = H - 8 - tilf() * 22; }
      else { fx = 8 + tilf() * 22; fy = 120 + t * (H - 240); }
      fnugg += snofnugg(fx, fy, 6 + tilf() * 6, tilf() * 60);
    }

    // Hjørnene: snøfonn nederst, kristtorn og gullsløyfe
    var hjorner = '';
    hjorner += '<path d="M0,' + H + 'V' + (H - 120) + 'C30,' + (H - 130) + ' 50,' + (H - 92) + ' 80,' + (H - 86) + 'C120,' + (H - 80) + ' 150,' + (H - 58) + ' 220,' + (H - 50) + 'C250,' + (H - 30) + ' 260,' + (H - 10) + ' 300,' + H + 'Z" fill="#fbfdff" stroke="#c9d6e3" stroke-width="2"/>';
    hjorner += '<path d="M' + W + ',' + H + 'V' + (H - 120) + 'C' + (W - 30) + ',' + (H - 130) + ' ' + (W - 50) + ',' + (H - 92) + ' ' + (W - 80) + ',' + (H - 86) + 'C' + (W - 120) + ',' + (H - 80) + ' ' + (W - 150) + ',' + (H - 58) + ' ' + (W - 220) + ',' + (H - 50) + 'C' + (W - 250) + ',' + (H - 30) + ' ' + (W - 260) + ',' + (H - 10) + ' ' + (W - 300) + ',' + H + 'Z" fill="#fbfdff" stroke="#c9d6e3" stroke-width="2"/>';
    [[INN + 4, INN + 6, 0], [W - INN - 4, INN + 6, 90], [INN + 4, H - INN - 4, -90], [W - INN - 4, H - INN - 4, 180]].forEach(function (h) {
      hjorner += kristtorn(h[0] + (h[2] === 90 || h[2] === 180 ? -26 : 26), h[1], 1.25, h[2] + 20);
      hjorner += kristtorn(h[0], h[1] + (h[2] === -90 || h[2] === 180 ? -26 : 26), 1.15, h[2] + 110);
      hjorner += sloyfe(h[0], h[1]);
    });

    return '<svg class="lag-svg" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" aria-hidden="true">' +
      '<defs>' + kuleDefs() + GULL +
      '<radialGradient id="lysglod"><stop offset="0" stop-color="#ffe9a0" stop-opacity=".95"/><stop offset=".35" stop-color="#ffd36a" stop-opacity=".5"/><stop offset="1" stop-color="#ffc040" stop-opacity="0"/></radialGradient>' +
      '</defs>' +
      // Tynn forgylt list innenfor granbaret
      '<rect x="' + (INN + 30) + '" y="' + (INN + 30) + '" width="' + (W - 2 * INN - 60) + '" height="' + (H - 2 * INN - 60) + '" fill="none" stroke="#c9992f" stroke-width="4" opacity=".85"/>' +
      '<rect x="' + (INN + 37) + '" y="' + (INN + 37) + '" width="' + (W - 2 * INN - 74) + '" height="' + (H - 2 * INN - 74) + '" fill="none" stroke="#8a5f17" stroke-width="1.6" opacity=".6"/>' +
      '<g fill="none" stroke-linecap="round" stroke-width="4.2">' +
      '<path d="' + naler[0] + '" stroke="#123f22"/><path d="' + naler[1] + '" stroke="#1d5a30"/><path d="' + naler[2] + '" stroke="#2f7a43"/></g>' +
      // Snø oppå granbaret i toppen
      '<path d="M0,0H' + W + 'V' + (INN - 4) + 'C' + (W - 60) + ',' + (INN + 10) + ' ' + (W - 140) + ',' + (INN - 8) + ' ' + (W - 220) + ',' + (INN + 4) + 'L220,' + (INN + 4) + 'C140,' + (INN - 8) + ' 60,' + (INN + 10) + ' 0,' + (INN - 4) + 'Z" fill="#fbfdff" opacity=".92"/>' +
      '<path d="' + sno + '" fill="none" stroke="#fbfdff" stroke-width="7" stroke-linecap="round" opacity=".85"/>' +
      lys + kulerS +
      '<path d="' + fnugg + '" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" fill="none" opacity=".9"/>' +
      hjorner +
      '</svg>';
  }

  // Gullsløyfe
  function sloyfe(x, y) {
    return '<g transform="translate(' + r1(x) + ',' + r1(y) + ')">' +
      '<path d="M0,0C-14,-22 -40,-20 -38,-4C-36,10 -14,8 0,0Z" fill="url(#gull)" stroke="#6e4c10" stroke-width="2"/>' +
      '<path d="M0,0C14,-22 40,-20 38,-4C36,10 14,8 0,0Z" fill="url(#gull)" stroke="#6e4c10" stroke-width="2"/>' +
      '<path d="M-2,2L-16,34L-6,30L-2,40Z M2,2L16,34L6,30L2,40Z" fill="url(#gull)" stroke="#6e4c10" stroke-width="1.8"/>' +
      '<circle r="7.5" fill="url(#gull)" stroke="#6e4c10" stroke-width="2"/></g>';
  }

  /* ---------- Juleelementer på kartet ---------- */

  // Husnissen er brukerens eget bilde (assets/husnisse.png, gjennomsiktig).
  // (x, y) er midt mellom føttene, og h er høyden på kartet.
  function husnisse(x, y, h) {
    var b = Math.round(h * 167 / 220);
    return '<image href="assets/husnisse.png" x="' + r1(x - b / 2) + '" y="' + r1(y - h) +
      '" width="' + b + '" height="' + h + '"/>';
  }

  // Ridderstatuene ved inngangsdøren er en del av det frosne kartet. På luke 24
  // dekkes de med en bit gulv som er hentet fra kartet rett ovenfor, så bare muren synes der.
  function dekkRiddere() {
    return '<linearGradient id="ridderfade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/>' +
      '<stop offset=".3" stop-color="#fff"/></linearGradient>' +
      '<mask id="ridderlapp"><rect x="696" y="1020" width="172" height="146" fill="url(#ridderfade)"/></mask>' +
      '<image href="assets/leilighet_kart.png" x="0" y="112" width="' + W + '" height="' + H + '" mask="url(#ridderlapp)"/>';
  }

  // Inngangsdøren tegnet som murveggen bak Den lekke heksekjelen, sett innenfra.
  // Gruppen har id «ytterdor-mur», så trykket på muren kan kobles til senere.
  function mur(x0, y0, x1, y1) {
    var s = '<g id="ytterdor-mur">', BR = 26, HO = 13, rad = 0, y, x, xa, xb;
    var FARGER = ['#8e3b26', '#9c4a2e', '#7a3220', '#a85a38', '#86402a', '#6f2e1e', '#94503a'];
    s += '<rect x="' + (x0 - 4) + '" y="' + (y0 - 2) + '" width="' + (x1 - x0 + 8) + '" height="' + (y1 - y0 + 8) +
      '" rx="3" fill="#3a2a1c" opacity=".3"/>';
    s += '<rect x="' + x0 + '" y="' + y0 + '" width="' + (x1 - x0) + '" height="' + (y1 - y0) + '" fill="#cfc2a2"/>';
    for (y = y0 + 2; y < y1 - 2; y += HO + 2, rad++) {
      for (x = x0 + 2 - (rad % 2 ? BR / 2 : 0); x < x1 - 2; x += BR + 2) {
        xa = Math.max(x, x0 + 2); xb = Math.min(x + BR, x1 - 2);
        s += '<rect x="' + r1(xa) + '" y="' + y + '" width="' + r1(xb - xa) + '" height="' + Math.min(HO, y1 - 2 - y) +
          '" rx="1.5" fill="' + FARGER[Math.floor(tilf() * FARGER.length)] + '" stroke="#4a1e12" stroke-width="1"/>';
      }
    }
    s += '<rect x="' + x0 + '" y="' + y0 + '" width="' + (x1 - x0) + '" height="' + (y1 - y0) +
      '" fill="none" stroke="#3a2210" stroke-width="3"/>';
    return s + '</g>';
  }

  // En enslig stripete sokk – et lite nikk til alle husnisser
  function sokk(x, y, v) {
    return '<g transform="translate(' + x + ',' + y + ') rotate(' + v + ')">' +
      '<path d="M-9,-26H9V6C9,14 16,16 22,18C28,20 28,30 20,30H-2C-8,30 -9,24 -9,18Z" fill="#f2ece0" stroke="#3a2a14" stroke-width="2"/>' +
      '<path d="M-9,-18H9M-9,-8H9M-9,2H9" stroke="#2f6e3e" stroke-width="5"/>' +
      '<path d="M-9,-26H9" stroke="#9c1f1a" stroke-width="5"/></g>';
  }

  function juletre(x, y) {
    var s = '<g transform="translate(' + x + ',' + y + ') scale(.72)">';
    s += '<rect x="-9" y="-6" width="18" height="18" fill="#6b3f1f" stroke="#3a2210" stroke-width="2"/>';
    s += '<path d="M0,-150L-34,-96H-18L-50,-52H-30L-66,-4H66L30,-52H50L18,-96H34Z" fill="#1d5a30" stroke="#0d3a1b" stroke-width="3" stroke-linejoin="round"/>';
    s += '<path d="M-26,-92C-8,-84 10,-86 24,-98M-40,-46C-14,-36 16,-40 40,-56M-56,-8C-20,4 22,0 58,-14" stroke="#e2b54e" stroke-width="3" fill="none"/>';
    [[-14, -104, 'kr'], [12, -82, 'kb'], [-26, -60, 'kg'], [24, -44, 'kr'], [-38, -22, 'ks'], [6, -28, 'kn'], [40, -12, 'kg'], [-10, -64, 'ks']].forEach(function (k) {
      s += '<circle cx="' + k[0] + '" cy="' + k[1] + '" r="6.5" fill="url(#' + k[2] + ')" stroke="rgba(40,20,5,.5)" stroke-width="1"/>';
    });
    s += '<path d="M0,-170L5,-158L18,-158L8,-150L12,-137L0,-145L-12,-137L-8,-150L-18,-158L-5,-158Z" fill="url(#gull)" stroke="#6e4c10" stroke-width="1.6"/>';
    // Gaver under treet
    s += '<rect x="-64" y="-2" width="34" height="26" fill="#9c1f1a" stroke="#3a2210" stroke-width="2"/><path d="M-47,-2V24M-64,11H-30" stroke="#e2b54e" stroke-width="4"/>';
    s += '<rect x="26" y="0" width="40" height="24" fill="#22408f" stroke="#3a2210" stroke-width="2"/><path d="M46,0V24M26,12H66" stroke="#dfe4ea" stroke-width="4"/>';
    s += '<rect x="-22" y="10" width="30" height="20" fill="#1d6b3c" stroke="#3a2210" stroke-width="2"/><path d="M-7,10V30M-22,20H8" stroke="#e2b54e" stroke-width="3.5"/>';
    return s + '</g>';
  }

  // Svevende stearinlys, som i Storsalen på Galtvort
  function svevelys(x, y, h) {
    return '<g transform="translate(' + x + ',' + y + ')">' +
      '<circle cx="0" cy="-' + (h + 8) + '" r="20" fill="url(#lysglod)"/>' +
      '<rect x="-6" y="-' + h + '" width="12" height="' + h + '" rx="2" fill="#f6efd8" stroke="#7a6a48" stroke-width="1.6"/>' +
      '<path d="M0,-' + (h + 15) + 'C5,-' + (h + 8) + ' 4,-' + (h + 2) + ' 0,-' + (h + 1) + 'C-4,-' + (h + 2) + ' -5,-' + (h + 8) + ' 0,-' + (h + 15) + 'Z" fill="#ffcf4a" stroke="#d98a1a" stroke-width="1"/>' +
      '<ellipse cx="0" cy="14" rx="9" ry="3" fill="#3a2210" opacity=".14"/></g>';
  }

  function snomann(x, y) {
    return '<g transform="translate(' + x + ',' + y + ')">' +
      '<ellipse cx="0" cy="40" rx="26" ry="7" fill="#3a2210" opacity=".15"/>' +
      '<circle cx="0" cy="18" r="24" fill="#fbfdff" stroke="#8b9aa8" stroke-width="2"/>' +
      '<circle cx="0" cy="-16" r="16" fill="#fbfdff" stroke="#8b9aa8" stroke-width="2"/>' +
      '<path d="M-14,-4C-4,2 6,2 15,-4L18,6L10,4" stroke="#9c1f1a" stroke-width="6" fill="none" stroke-linecap="round"/>' +
      '<path d="M-1,-15L12,-12L-1,-11Z" fill="#e0731f"/>' +
      '<circle cx="-5" cy="-20" r="2" fill="#222"/><circle cx="5" cy="-20" r="2" fill="#222"/>' +
      '<circle cx="0" cy="12" r="2.2" fill="#222"/><circle cx="0" cy="22" r="2.2" fill="#222"/>' +
      '<path d="M-12,-30H12L8,-31V-48H-8V-31Z" fill="#2a2a2a"/><path d="M-8,-35H8" stroke="#c9992f" stroke-width="3"/>' +
      '</g>';
  }

  // Snøugle med nisselue
  function ugle(x, y) {
    return '<g transform="translate(' + x + ',' + y + ')">' +
      '<ellipse cx="0" cy="6" rx="24" ry="30" fill="#f7f6f1" stroke="#6d6a60" stroke-width="2"/>' +
      '<path d="M-10,8l3,3l3,-3M4,18l3,3l3,-3M-14,22l3,3l3,-3M8,4l3,3l3,-3" stroke="#3a3a36" stroke-width="1.8" fill="none"/>' +
      '<circle cx="-9" cy="-10" r="8" fill="#fff" stroke="#6d6a60" stroke-width="1.5"/><circle cx="9" cy="-10" r="8" fill="#fff" stroke="#6d6a60" stroke-width="1.5"/>' +
      '<circle cx="-9" cy="-10" r="4.5" fill="#e3a51f"/><circle cx="9" cy="-10" r="4.5" fill="#e3a51f"/>' +
      '<circle cx="-9" cy="-10" r="2.2" fill="#111"/><circle cx="9" cy="-10" r="2.2" fill="#111"/>' +
      '<path d="M-3,-4L0,3L3,-4Z" fill="#3a3a36"/>' +
      '<path d="M-20,-18C-12,-40 10,-44 22,-30C30,-22 34,-12 36,-4C28,-10 22,-14 18,-16Z" fill="#c22a22" stroke="#5e0a0a" stroke-width="1.8"/>' +
      '<path d="M-22,-18C-8,-24 8,-24 20,-17" stroke="#fbfaf4" stroke-width="7" stroke-linecap="round" fill="none"/>' +
      '<circle cx="37" cy="-3" r="6" fill="#fbfaf4" stroke="#9fa7ae" stroke-width="1.3"/>' +
      '</g>';
  }

  // Gullsnoppen med en bitte liten nisselue
  function snopp(x, y) {
    return '<g transform="translate(' + x + ',' + y + ')">' +
      '<path d="M-10,-2C-30,-22 -58,-20 -66,-10C-50,-12 -36,-6 -26,0C-40,0 -52,6 -56,12C-40,6 -24,6 -10,4Z" fill="#f6f1e4" stroke="#8a7d5e" stroke-width="1.6"/>' +
      '<path d="M10,-2C30,-22 58,-20 66,-10C50,-12 36,-6 26,0C40,0 52,6 56,12C40,6 24,6 10,4Z" fill="#f6f1e4" stroke="#8a7d5e" stroke-width="1.6"/>' +
      '<circle r="13" fill="url(#gull)" stroke="#6e4c10" stroke-width="2"/>' +
      '<path d="M-9,-6C-4,-2 4,-2 9,-6" stroke="#8a5f17" stroke-width="1.4" fill="none"/>' +
      '<path d="M-10,-9C-6,-24 6,-28 14,-22C18,-18 20,-14 22,-10C16,-14 12,-14 10,-12Z" fill="#c22a22" stroke="#5e0a0a" stroke-width="1.4"/>' +
      '<path d="M-11,-9C-4,-13 4,-13 10,-10" stroke="#fbfaf4" stroke-width="4.5" stroke-linecap="round" fill="none"/>' +
      '<circle cx="23" cy="-9" r="3.6" fill="#fbfaf4"/></g>';
  }

  function pepperkaker(x, y) {
    var mann = 'M0,-14a5,5 0 1,1 0.1,0M-4,-6H4L12,-4L11,1L4,0L6,12L2,14L0,7L-2,14L-6,12L-4,0L-11,1L-12,-4Z';
    return '<g transform="translate(' + x + ',' + y + ')">' +
      '<ellipse cx="0" cy="0" rx="40" ry="34" fill="#f4efe4" stroke="#7a6a48" stroke-width="2"/>' +
      '<ellipse cx="0" cy="0" rx="31" ry="26" fill="none" stroke="#2b5fa8" stroke-width="2" opacity=".6"/>' +
      '<g fill="#a8642a" stroke="#5e3410" stroke-width="1.2">' +
      '<path d="' + mann + '" transform="translate(-13,0) rotate(-12)"/>' +
      '<path d="' + mann + '" transform="translate(13,2) rotate(14)"/>' +
      '<path d="M0,-12L3,-4L12,-4L5,1L8,10L0,5L-8,10L-5,1L-12,-4L-3,-4Z" transform="translate(0,-14) scale(.8)"/></g>' +
      '<path d="M-14,-6h2M-14,-1h2M12,-4h2M12,1h2" stroke="#fff" stroke-width="1.6"/>' +
      '</g>';
  }

  function krans(x, y) {
    var s = '<g transform="translate(' + x + ',' + y + ')">', i, a;
    s += '<circle r="20" fill="none" stroke="#1d5a30" stroke-width="11"/>';
    for (i = 0; i < 12; i++) {
      a = i * 30 * Math.PI / 180;
      s += '<path d="M' + r1(Math.cos(a) * 20) + ',' + r1(Math.sin(a) * 20) + 'l' + r1(Math.cos(a + 1.2) * 9) + ',' + r1(Math.sin(a + 1.2) * 9) + '" stroke="#2f7a43" stroke-width="4" stroke-linecap="round"/>';
    }
    s += '<circle cx="-12" cy="-14" r="3.5" fill="#c01e1e"/><circle cx="16" cy="-8" r="3.5" fill="#c01e1e"/><circle cx="4" cy="18" r="3.5" fill="#c01e1e"/>';
    s += '<g transform="translate(0,20) scale(.55)"><path d="M0,0C-14,-22 -40,-20 -38,-4C-36,10 -14,8 0,0Z M0,0C14,-22 40,-20 38,-4C36,10 14,8 0,0Z" fill="#c22a22" stroke="#5e0a0a" stroke-width="3"/><circle r="7" fill="#c22a22" stroke="#5e0a0a" stroke-width="3"/></g>';
    return s + '</g>';
  }

  function lagKartPynt() {
    froe = 1224;
    var fnugg = '', i;
    // Noen få snøfnugg i det tomme feltet nede til venstre, utenfor leiligheten
    for (i = 0; i < 14; i++) {
      fnugg += snofnugg(70 + tilf() * 760, 1240 + tilf() * 250, 7 + tilf() * 7, tilf() * 60);
    }
    return '<svg class="lag-svg" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" aria-hidden="true">' +
      '<defs>' + kuleDefs() + GULL +
      '<radialGradient id="lysglod"><stop offset="0" stop-color="#ffe9a0" stop-opacity=".95"/><stop offset=".35" stop-color="#ffd36a" stop-opacity=".5"/><stop offset="1" stop-color="#ffc040" stop-opacity="0"/></radialGradient>' +
      '</defs>' +
      // Plasseringene følger tabellen i kapittel 13 (rutenett x,y). Kommentaren
      // sier ruten, og tallene er finjustert innenfor ruten der figuren ellers
      // ville dekket en vegg, et møbel eller et romnavn.
      dekkRiddere() +                         // 6,8  ridderstatuene fjernes på luke 24
      mur(578, 1163, 898, 1211) +            // 5,8–7,8  hele ytterveggen i Inngangshallen, med inngangsdøren
      krans(785, 1180) +                      // 6,8  kransen henger på muren, foran inngangsdøren
      husnisse(338, 404, 186) +               // 3,3  kjøkkengulvet, over romnavnet
      sokk(1000, 1310, -14) +                 // 8,9  på sofaen
      juletre(1572, 792) +                    // 12,5 ved TV-benken, inntil veggen mot Sovesalen
      svevelys(1712, 1030, 34) + svevelys(1830, 1012, 40) + svevelys(1770, 1140, 30) +  // 13,7 over spisebordet
      snomann(1760, 512) +                    // 13,4 balkongen, ved balkongdøren
      ugle(122, 150) +                        // 1,1  på kjøleskapet
      snopp(1440, 372) +                      // 11,3 på dyna
      pepperkaker(522, 330) +                 // 4,3  på kjøkkenbenken
      '<path d="' + fnugg + '" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" fill="none" opacity=".8"/>' +
      '</svg>';
  }


  /* ---------- Forsiden: fotspor som går over fra menneske til varulv ---------- */
  // Fire avtrykk, tegnet med tåa oppover (som FOT i app.js) og snudd i retningen sporet går.
  var AVTRYKK = [
    // 0: menneskesko, samme form som fotsporene i resten av kalenderen
    '<path d="M1,-21C8,-21 10,-12 9,-5C8,1 5,3 1,3C-4,3 -8,0 -8,-6C-9,-14 -6,-21 1,-21Z"/><ellipse cx="0" cy="13" rx="6" ry="7.5"/>',
    // 1: bar fot, tærne kommer fram
    '<path d="M2,-17C8,-17 9,-10 8,-3C7,3 5,6 1,6C-4,6 -7,3 -7,-3C-8,-11 -5,-17 2,-17Z"/><ellipse cx="0" cy="14" rx="5.8" ry="7.2"/>' +
      '<ellipse cx="-4.6" cy="-23" rx="3.9" ry="4.6"/><circle cx="1.6" cy="-25.6" r="3"/><circle cx="6.4" cy="-24.4" r="2.7"/><circle cx="10.2" cy="-21.2" r="2.4"/><circle cx="12.4" cy="-16.8" r="2.1"/>',
    // 2: midt imellom: lang fotsåle som et menneske, men tærne er blitt til klør
    '<path d="M1,-15C9,-15 11,-6 10,1C9,8 6,12 1,12C-5,12 -9,8 -9,1C-10,-6 -7,-15 1,-15Z"/>' +
      '<ellipse cx="-8.5" cy="-19" rx="3.4" ry="4.8" transform="rotate(-20 -8.5 -19)"/><ellipse cx="-2.6" cy="-24" rx="3.4" ry="5"/>' +
      '<ellipse cx="4" cy="-24" rx="3.4" ry="5"/><ellipse cx="9.8" cy="-19" rx="3.4" ry="4.8" transform="rotate(20 9.8 -19)"/>' +
      '<path d="M-12.4,-24L-12.6,-29.5L-9.6,-25Z M-3.9,-29.6L-2.6,-34.5L-1.3,-29.6Z M2.7,-29.6L4,-34.5L5.3,-29.6Z M11,-25L14,-29.5L13.8,-24Z"/>',
    // 3: varulvpote: bred trede, fire tråputer og tydelige klør
    '<path d="M-11.5,5C-13,-3 -7,-8.5 0,-7.5C7,-8.5 13,-3 11.5,5C10.5,10.5 5,10.5 0,9C-5,10.5 -10.5,10.5 -11.5,5Z"/>' +
      '<ellipse cx="-12.5" cy="-13" rx="4.2" ry="5.6" transform="rotate(-18 -12.5 -13)"/><ellipse cx="-4.6" cy="-20.5" rx="4.4" ry="6.2"/>' +
      '<ellipse cx="4.6" cy="-20.5" rx="4.4" ry="6.2"/><ellipse cx="12.5" cy="-13" rx="4.2" ry="5.6" transform="rotate(18 12.5 -13)"/>' +
      '<path d="M-17.5,-18L-17,-25L-14,-19.5Z M-6.4,-28L-4.6,-35L-2.8,-28Z M2.8,-28L4.6,-35L6.4,-28Z M14,-19.5L17,-25L17.5,-18Z"/>'
  ];
  // Sporet: [avtrykk, skala]. Gradvis overgang fra sko til pote, og potene blir større.
  var SPOR = [
    [0, 1.72], [0, 1.72], [0, 1.72], [0, 1.72],
    [1, 1.78], [1, 1.78], [1, 1.84],
    [2, 1.9], [2, 1.95], [2, 2.01],
    [3, 2.07], [3, 2.13], [3, 2.18], [3, 2.24], [3, 2.3], [3, 2.36]
  ];
  function lagForsideSpor() {
    var n = SPOR.length, s = '', i, t, x, y, side, vinkel, tr;
    for (i = 0; i < n; i++) {
      t = i / (n - 1);
      x = 270 + t * 1500;                               // fra venstre mot høyre under seglet
      y = 1305 - Math.sin(t * Math.PI) * 70;            // en svak bue
      vinkel = 90 - Math.cos(t * Math.PI) * 9;          // følger buen
      side = (i % 2 ? 1 : -1) * (24 - t * 14);          // menneskesteg står bredt, ulven går nesten på linje
      x += Math.sin((vinkel - 90) * Math.PI / 180) * side;
      y += side;
      tr = 'translate(' + r1(x) + ',' + r1(y) + ') rotate(' + r1(vinkel) + ') scale(' +
           (i % 2 ? '' : '-') + SPOR[i][1] + ',' + SPOR[i][1] + ')';
      s += '<g class="fs" style="-webkit-animation-delay:' + r1(i * 0.45) + 's;animation-delay:' + r1(i * 0.45) + 's" transform="' + tr + '">' + AVTRYKK[SPOR[i][0]] + '</g>';
    }
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" aria-hidden="true">' +
      '<g fill="#3a2210">' + s + '</g></svg>';
  }

  /* ---------- Sett inn lagene ---------- */
  var pynt = document.createElement('div');
  pynt.id = 'julpynt';
  pynt.className = 'lag';
  pynt.innerHTML = lagKartPynt();
  kart.insertBefore(pynt, sporlag);   // under fotsporene, så sporene alltid synes

  var ramme = document.createElement('div');
  ramme.id = 'julramme';
  ramme.className = 'lag';
  ramme.innerHTML = lagRamme();
  scene.insertBefore(ramme, document.getElementById('forside-lag'));

  var forsideLag = document.getElementById('forside-lag');
  if (forsideLag) {
    var fspor = document.createElement('div');
    fspor.id = 'julspor';
    fspor.className = 'lag';
    fspor.innerHTML = lagForsideSpor();
    forsideLag.insertBefore(fspor, forsideLag.firstChild);   // under seglet
  }
})();
