/* =====================================================================
   app.js – dato, progresjon, testmodus, rutenett og fotspor-motor
   ===================================================================== */
(function () {
  'use strict';

  // Testpanelet åpnes bare med fem trykk i øvre venstre hjørne eller med #test i adressen.
  var DEMO_APNE_TESTPANEL = false;

  // TESTKOPI: står alltid på luke 24 med testdato 24. desember, så luke 24 kan prøves før julaften.
  // Settes til false hvis testkopien skal oppføre seg som den ekte kalenderen.
  var TESTKOPI_LUKE24 = true;

  var ANTALL_LUKER = 24;
  // Kartet fyller skjermen i samme format som bildene (2048 × 1536 px, liggende).
  // Fotspor og rutenett bruker bildets piksler som koordinater, så ingenting strekkes.
  var KART_BREDDE = 2048;
  var KART_HOYDE = 1536;
  // Egne nøkler for testkopien, så den aldri rører fremdriften i den ekte kalenderen
  var NOKKEL = 'ukruttkart-test24.aktivLuke';   // localStorage-nøkkel
  var NOKKEL_REBUS = 'ukruttkart-test24.lostRebus';  // luken der rebusen er løst, men kartet ikke lukket
  var BRETT_MS = 1800;                   // må matche transition i style.css
  var STEG = 68;                         // avstand mellom fotavtrykk (kartpiksler)
  var SIDE = 19;                         // sideavstand venstre/høyre fot (kartpiksler)
  var FOT_SKALA = 1.65;                  // størrelse på fotavtrykkene
  var TAKT = 0.3;                        // sekunder mellom hvert fotavtrykk

  var MANEDER = ['januar', 'februar', 'mars', 'april', 'mai', 'juni', 'juli', 'august', 'september', 'oktober', 'november', 'desember'];

  // Ett fotavtrykk (sko), peker oppover, sentrert i 0,0
  var FOT = '<path d="M1,-21C8,-21 10,-12 9,-5C8,1 5,3 1,3C-4,3 -8,0 -8,-6C-9,-14 -6,-21 1,-21Z"/><ellipse cx="0" cy="13" rx="6" ry="7.5"/>';

  function $(id) { return document.getElementById(id); }

  var scene = $('scene'), ramme = $('ramme'), kart = $('kart');
  var segl = $('segl'), seglTall = $('segl-tall'), melding = $('melding'), lagringsvarsel = $('lagringsvarsel');
  var sporBoks = $('fotsporlag'), rutenettBoks = $('rutenett');
  var klaffV = $('klaff-v'), klaffH = $('klaff-h');
  var panel = $('testpanel'), testmerke = $('testmerke'), toastEl = $('toast');
  var rebusTekst = $('rebus-tekst'), rebusSvar = $('rebus-svar'), rebusNr = $('rebus-nr');

  var konfig = window.KONFIG;
  var kol = 15, rad = 10;
  var celleB = KART_BREDDE / kol, celleH = KART_HOYDE / rad;  // én rute i kartpiksler

  var tilstand = {
    aktivLuke: 1,        // luken som står for tur (1–24, 25 = alle åpnet)
    testDato: null,      // null = ekte dato, ellers 0–24 (0 = før desember)
    visRutenett: false,
    fase: 'lukket',      // lukket | apner | apen | lukker
    apenLuke: null
  };

  function veksleKlasse(el, navn, paa) {
    if (paa) { el.classList.add(navn); } else { el.classList.remove(navn); }
  }

  /* ---------- Lagring ---------- */
  var lagringOk = (function () {
    try {
      var k = '__ukrutt_test24';
      window.localStorage.setItem(k, '1');
      window.localStorage.removeItem(k);
      return true;
    } catch (e) { return false; }
  })();

  function hentLagretLuke() {
    if (!lagringOk) { return null; }
    try {
      var n = parseInt(window.localStorage.getItem(NOKKEL), 10);
      return (n >= 1 && n <= ANTALL_LUKER + 1) ? n : null;
    } catch (e) { return null; }
  }
  function lagreLuke(n) {
    if (!lagringOk) { return; }
    try { window.localStorage.setItem(NOKKEL, String(n)); } catch (e) { /* ignorer */ }
  }

  function hentLostRebus() {
    if (!lagringOk) { return null; }
    try { return parseInt(window.localStorage.getItem(NOKKEL_REBUS), 10) || null; } catch (e) { return null; }
  }
  function lagreLostRebus(n) {
    if (!lagringOk) { return; }
    try { window.localStorage.setItem(NOKKEL_REBUS, String(n)); } catch (e) { /* ignorer */ }
  }
  function glemLostRebus() {
    if (!lagringOk) { return; }
    try { window.localStorage.removeItem(NOKKEL_REBUS); } catch (e) { /* ignorer */ }
  }

  /* ---------- Dato ---------- */
  function ekteDagIDesember() {
    var d = new Date();
    return d.getMonth() === 11 ? d.getDate() : 0;
  }
  function dagensDatoIDesember() {
    return tilstand.testDato !== null ? tilstand.testDato : ekteDagIDesember();
  }
  function dagerTilDesember() {
    var d = new Date();
    return d.getMonth() === 10 ? 31 - d.getDate() : null;
  }
  function datoTekst(d) { return d.getDate() + '. ' + MANEDER[d.getMonth()] + ' ' + d.getFullYear(); }
  function testdatoTekst(v) { return v === 0 ? 'før 1. desember' : v + '. desember'; }

  /* ---------- Konfigurasjon ---------- */
  function finnDag(n) {
    var liste = konfig.dager, i;
    for (i = 0; i < liste.length; i++) {
      if (liste[i] && liste[i].dag === n) { return liste[i]; }
    }
    return null;
  }
  function gyldigPunkt(p) {
    return !!p && typeof p.x === 'number' && typeof p.y === 'number' &&
      p.x >= 1 && p.x <= kol && p.y >= 1 && p.y <= rad;
  }
  function feilIDag(n) {
    var d = finnDag(n), i;
    if (!d) { return 'Luke ' + n + ' finnes ikke.'; }
    if (!gyldigPunkt(d.start)) { return 'Luke ' + n + ': «start» mangler eller er utenfor rutenettet.'; }
    if (!gyldigPunkt(d.slutt)) { return 'Luke ' + n + ': «slutt» mangler eller er utenfor rutenettet.'; }
    if (d.via) {
      if (!Array.isArray(d.via)) { return 'Luke ' + n + ': «via» må være en liste i [ ].'; }
      for (i = 0; i < d.via.length; i++) {
        if (!gyldigPunkt(d.via[i])) { return 'Luke ' + n + ': mellompunkt nr. ' + (i + 1) + ' er ugyldig.'; }
      }
    }
    return '';
  }
  // Ett spørsmål: { tekst, svar } hvis det er gyldig, ellers null
  function lagSporsmal(tekst, svar) {
    if (typeof tekst !== 'string' || !tekst.trim()) { return null; }
    if (!Array.isArray(svar) || svar.length < 2) { return null; }
    for (var i = 0; i < svar.length; i++) {
      if (typeof svar[i] !== 'string' || !svar[i].trim()) { return null; }
    }
    return { tekst: tekst.trim(), svar: svar };
  }
  // Gir en liste med spørsmål hvis luken har en gyldig rebus, ellers null.
  // En luke kan ha ett spørsmål (rebus + svar) eller flere på rad (rebuser: [ ... ]).
  function rebusFor(n) {
    var d = finnDag(n), liste = [], i, sp;
    if (!d) { return null; }
    if (Array.isArray(d.rebuser)) {
      for (i = 0; i < d.rebuser.length; i++) {
        sp = d.rebuser[i] && lagSporsmal(d.rebuser[i].rebus, d.rebuser[i].svar);
        if (!sp) { return null; }
        liste.push(sp);
      }
    } else {
      sp = lagSporsmal(d.rebus, d.svar);
      if (sp) { liste.push(sp); }
    }
    return liste.length ? liste : null;
  }
  function rebusOversikt() {
    var med = [], ugyldig = [], n, d;
    for (n = 1; n <= ANTALL_LUKER; n++) {
      d = finnDag(n);
      if (rebusFor(n)) { med.push(n); }
      else if (d && (d.rebus || d.svar || d.rebuser)) { ugyldig.push(n); }
    }
    return { med: med, ugyldig: ugyldig };
  }

  function alleKonfigFeil() {
    var feil = [], n, f;
    for (n = 1; n <= ANTALL_LUKER; n++) {
      f = feilIDag(n);
      if (f) { feil.push(f); }
    }
    return feil;
  }

  /* ---------- Modul 1: forsiden ---------- */
  function kanApne() {
    var n = tilstand.aktivLuke;
    return n <= ANTALL_LUKER && n <= dagensDatoIDesember() && !feilIDag(n);
  }

  function oppdaterForside() {
    var n = tilstand.aktivLuke;
    var dag = dagensDatoIDesember();
    var tall = String(n), tekst = '', kan = false, ferdig = false, igjen;

    if (n > ANTALL_LUKER) {
      ferdig = true;
      tall = '✦';
      tekst = 'Alle 24 luker er funnet. God jul!';
    } else if (feilIDag(n)) {
      tekst = 'Luke ' + n + ' mangler en gyldig rute i config.js.';
    } else if (dag === 0) {
      tekst = 'Kartet våkner 1. desember.';
      igjen = tilstand.testDato === null ? dagerTilDesember() : null;
      if (igjen === 1) { tekst += ' Bare én natt igjen.'; }
      else if (igjen) { tekst += ' Om ' + igjen + ' dager.'; }
    } else if (n > dag) {
      tekst = 'Luke ' + n + ' kan åpnes ' + n + '. desember.';
    } else {
      kan = true;
    }

    seglTall.textContent = tall;
  // Luke 24: julaftenramme, gulltall og julepynt på kartet (jul24.js og style.css)
  veksleKlasse(scene, 'jul24', n === ANTALL_LUKER);
    lagForsideBilde(n === ANTALL_LUKER);
    segl.disabled = !kan;
    veksleKlasse(segl, 'last', !kan);
    veksleKlasse(segl, 'ferdig', ferdig);
    segl.setAttribute('aria-label', kan ? 'Åpne luke ' + n : (ferdig ? 'Alle luker er åpnet' : 'Luke ' + n + ' er ikke klar ennå'));
    melding.textContent = tekst;
    lagringsvarsel.textContent = lagringOk ? '' :
      'Kalenderen får ikke lagret hvor langt du har kommet på denne enheten. Den virker likevel, men husker ikke luken hvis appen lukkes.';
  }

  // Forsidebildet. I ferdig versjon: background-image: url(assets/forside_kart.jpg) i style.css.
  // utenSpor: luke 24 har egne fotspor som endrer seg (jul24.js), så de vanlige tegnes ikke
  var forsideUtenSpor = null;
  function lagForsideBilde(utenSpor) {
    utenSpor = !!utenSpor;
    if (utenSpor === forsideUtenSpor) { return; }
    forsideUtenSpor = utenSpor;
    var fotspor = '', i, x, y;
    for (i = 0; i < (utenSpor ? 0 : 8); i++) {
      x = 730 + i * 85;
      y = 1335 + (i % 2 ? -15 : 15);
      fotspor += '<g transform="translate(' + x + ',' + y + ') rotate(90) scale(' + (i % 2 ? '-1.1,1.1' : '1.1,1.1') + ')">' + FOT + '</g>';
    }
    var svg = [
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2048 1536" preserveAspectRatio="none">',
      '<defs>',
      '<radialGradient id="g" gradientUnits="userSpaceOnUse" cx="1024" cy="720" r="1350">',
      '<stop offset="0" stop-color="#f0dcae"/><stop offset=".55" stop-color="#dec18a"/><stop offset=".85" stop-color="#c39a5c"/><stop offset="1" stop-color="#94672f"/>',
      '</radialGradient>',
      '<linearGradient id="f" x1="0" x2="1" y1="0" y2="0">',
      '<stop offset="0" stop-color="#4a2e14" stop-opacity="0"/><stop offset=".5" stop-color="#4a2e14" stop-opacity=".4"/><stop offset="1" stop-color="#4a2e14" stop-opacity="0"/>',
      '</linearGradient>',
      '<radialGradient id="s"><stop offset="0" stop-color="#7a4e22" stop-opacity=".12"/><stop offset="1" stop-color="#7a4e22" stop-opacity="0"/></radialGradient>',
      '</defs>',
      '<rect width="2048" height="1536" fill="url(#g)"/>',
      '<g fill="url(#s)"><circle cx="410" cy="1170" r="300"/><circle cx="1610" cy="350" r="330"/><ellipse cx="1340" cy="1290" rx="380" ry="140"/></g>',
      '<g fill="none" stroke="#4a2e14"><rect x="64" y="64" width="1920" height="1408" stroke-width="7"/><rect x="88" y="88" width="1872" height="1360" stroke-width="2.2"/></g>',
      '<g fill="#4a2e14">',
      '<path d="M88,60 L116,88 L88,116 L60,88 Z"/><path d="M1960,60 L1988,88 L1960,116 L1932,88 Z"/>',
      '<path d="M88,1420 L116,1448 L88,1476 L60,1448 Z"/><path d="M1960,1420 L1988,1448 L1960,1476 L1932,1448 Z"/>',
      '</g>',
      '<line x1="0" y1="768" x2="2048" y2="768" stroke="#4a2e14" stroke-width="3" opacity=".12"/>',
      '<rect x="976" y="0" width="96" height="1536" fill="url(#f)"/>',
      '<g fill="#3a2210" text-anchor="middle">',
      '<text x="1024" y="330" font-size="175" font-family="\'Snell Roundhand\',\'Apple Chancery\',\'Monotype Corsiva\',Palatino,Georgia,serif">Ukruttkartet</text>',
      '<text x="1024" y="434" font-size="56" font-style="italic" font-family="Palatino,\'Palatino Linotype\',Georgia,serif">en adventskalender</text>',
      '</g>',
      '<path d="M765,492 H990 M1058,492 H1283" stroke="#4a2e14" stroke-width="3" fill="none"/>',
      '<path d="M1024,472 L1044,492 L1024,512 L1004,492 Z" fill="#4a2e14"/>',
      '<g fill="#3a2210" opacity=".42">', fotspor, '</g>',
      '</svg>'
    ].join('');
    var url = 'url("data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg) + '")';
    var sider = document.querySelectorAll('.forside-side');
    for (i = 0; i < sider.length; i++) { sider[i].style.backgroundImage = url; }
  }

  /* ---------- Modul 2: åpning og lukking ---------- */
  function apneLuke() {
    if (tilstand.fase !== 'lukket' || !kanApne()) { return; }
    tilstand.fase = 'apner';
    var n = tilstand.aktivLuke;
    // «nogood» spilles først; rebusen (eller kartet) vises når klippet er ferdig
    veksleKlasse(scene, 'lytter', true);
    spillLyd('nogood', function () {
      veksleKlasse(scene, 'lytter', false);
      forAapning(n, function () { kjorAapning(n); });
    });
  }

  // Rebus (fase 2): vises mellom seglet og kartet. Kaller fortsett() når svaret er riktig.
  function forAapning(n, fortsett) {
    var r = rebusFor(n);
    if (!r || hentLostRebus() === n) { fortsett(); return; }
    visRebus(n, r, fortsett);
  }

  function stokk(liste) {
    var i, j, t;
    for (i = liste.length - 1; i > 0; i--) {
      j = Math.floor(Math.random() * (i + 1));
      t = liste[i]; liste[i] = liste[j]; liste[j] = t;
    }
    return liste;
  }

  // Viser spørsmålene etter tur. Kartet åpnes når det siste er besvart riktig.
  function visRebus(n, liste, fortsett, nr) {
    nr = nr || 0;
    var r = liste[nr], siste = nr === liste.length - 1;
    // Det første svaret i config.js er riktig; rekkefølgen stokkes hver gang
    var alternativer = stokk(r.svar.map(function (tekst, i) { return { tekst: tekst, riktig: i === 0 }; }));
    var ferdig = false;
    rebusNr.textContent = liste.length > 1 ? 'Spørsmål ' + (nr + 1) + ' av ' + liste.length : '';
    rebusTekst.textContent = r.tekst;
    rebusSvar.innerHTML = '';
    alternativer.forEach(function (alt) {
      var knapp = document.createElement('button');
      knapp.type = 'button';
      knapp.className = 'rebus-knapp';
      knapp.textContent = alt.tekst;
      knapp.addEventListener('click', function () {
        if (ferdig || knapp.disabled) { return; }
        if (alt.riktig) {
          ferdig = true;
          veksleKlasse(knapp, 'riktig', true);
          if (siste) { lagreLostRebus(n); }
          setTimeout(function () {
            veksleKlasse(scene, 'rebus-vis', false);
            setTimeout(function () {
              if (siste) { fortsett(); } else { visRebus(n, liste, fortsett, nr + 1); }
            }, 450);
          }, 900);
        } else {
          veksleKlasse(knapp, 'feil', true);
          knapp.disabled = true;
        }
      });
      rebusSvar.appendChild(knapp);
    });
    veksleKlasse(scene, 'segl-skjult', true);
    veksleKlasse(scene, 'rebus-vis', true);
  }

  function kjorAapning(n) {
    tilstand.apenLuke = n;
    sporBoks.innerHTML = '';
    veksleKlasse(sporBoks, 'tonet', false);
    tegnRutenett();
    veksleKlasse(scene, 'segl-skjult', true);
    setTimeout(function () {
      veksleKlasse(scene, 'apen', true);
      // Fotsporene starter litt før klaffene er helt ute
      setTimeout(function () {
        if (erLuke24(n)) { window.LUKE24.kartApnet(); } else { tegnFotspor(n); }
      }, BRETT_MS * 0.7);
      setTimeout(function () {
        veksleKlasse(klaffV, 'borte', true);
        veksleKlasse(klaffH, 'borte', true);
        veksleKlasse(scene, 'kart-aktiv', true);
        tilstand.fase = 'apen';
      }, BRETT_MS + 50);
    }, 400);
  }

  function erLuke24(n) { return n === ANTALL_LUKER && !!window.LUKE24; }

  /* ---------- Lyd ---------- */
  // Lydklippene hentes som blob, så de også spilles av uten internett (via sw.js).
  var lyder = {};
  function lastLyd(navn, fil) {
    if (!window.fetch || !window.URL || !URL.createObjectURL) { return; }
    fetch(fil).then(function (r) {
      if (!r.ok) { throw new Error('mangler'); }
      return r.blob();
    }).then(function (b) {
      var lyd = new Audio(URL.createObjectURL(b));
      lyd.preload = 'auto';
      lyder[navn] = lyd;
    }).catch(function () { /* ingen lyd – kalenderen virker likevel */ });
  }
  // Må kalles direkte fra et trykk, ellers stopper iPadOS avspillingen.
  // ferdig() kalles når klippet er spilt ferdig, eller med en gang hvis lyden ikke virker.
  function spillLyd(navn, ferdig) {
    var lyd = lyder[navn], kalt = false, timer = null;
    function videre() {
      if (kalt) { return; }
      kalt = true;
      if (timer) { clearTimeout(timer); }
      if (lyd) { lyd.removeEventListener('ended', videre); }
      if (ferdig) { ferdig(); }
    }
    if (!lyd) { videre(); return; }
    try {
      lyd.currentTime = 0;
      if (ferdig) {
        lyd.addEventListener('ended', videre);
        // Sikring i tilfelle «ended» aldri kommer
        timer = setTimeout(videre, ((lyd.duration && isFinite(lyd.duration)) ? lyd.duration : 4) * 1000 + 800);
      }
      var p = lyd.play();
      if (p && p.catch) { p.catch(videre); }
    } catch (e) { videre(); }
  }

  function mischiefManaged() {
    if (tilstand.fase !== 'apen') { return; }
    tilstand.fase = 'lukker';
    spillLyd('mischief');
    veksleKlasse(scene, 'kart-aktiv', false);
    veksleKlasse(sporBoks, 'tonet', true);
    setTimeout(function () {
      veksleKlasse(klaffV, 'borte', false);
      veksleKlasse(klaffH, 'borte', false);
      void klaffV.offsetWidth; // tving Safari til å registrere synligheten før brettingen
      veksleKlasse(scene, 'apen', false);
      setTimeout(function () {
        tilstand.aktivLuke = Math.min(tilstand.apenLuke + 1, ANTALL_LUKER + 1);
        lagreLuke(tilstand.aktivLuke);
        glemLostRebus();
        tilstand.apenLuke = null;
        sporBoks.innerHTML = '';
        tegnRutenett();
        oppdaterForside();
        oppdaterPanel();
        veksleKlasse(scene, 'segl-skjult', false);
        tilstand.fase = 'lukket';
      }, BRETT_MS + 50);
    }, 450);
  }

  /* ---------- Modul 3: fotspor-motor ---------- */
  function tilPunkt(p) { return { x: (p.x - 0.5) * celleB, y: (p.y - 0.5) * celleH }; }
  function rutePunkter(d) { return [d.start].concat(d.via || [], [d.slutt]).map(tilPunkt); }
  function avstand(a, b) { var dx = a.x - b.x, dy = a.y - b.y; return Math.sqrt(dx * dx + dy * dy); }
  function r1(v) { return Math.round(v * 10) / 10; }
  function forsinkelse(t) { var v = t.toFixed(2) + 's'; return '-webkit-animation-delay:' + v + ';animation-delay:' + v; }

  // Legger fotavtrykk med fast steglengde langs ruten, vekselvis høyre og venstre fot
  function beregnSpor(pk) {
    var spor = [], d = 0, hoyre = true, vinkel = 0, ux = 0, uy = -1;
    var i, a, b, dx, dy, L, s;
    for (i = 0; i < pk.length - 1; i++) {
      a = pk[i]; b = pk[i + 1];
      dx = b.x - a.x; dy = b.y - a.y;
      L = Math.sqrt(dx * dx + dy * dy);
      if (L < 1) { continue; }
      ux = dx / L; uy = dy / L;
      vinkel = Math.atan2(uy, ux) * 180 / Math.PI + 90;
      while (d <= L) {
        s = hoyre ? 1 : -1;
        spor.push({ x: a.x + ux * d - uy * SIDE * s, y: a.y + uy * d + ux * SIDE * s, v: vinkel, hoyre: hoyre });
        hoyre = !hoyre;
        d += STEG;
      }
      d -= L;
    }
    var maal = pk[pk.length - 1];
    while (spor.length > 1 && avstand(spor[spor.length - 1], maal) < STEG * 0.9) { spor.pop(); }
    // Stående fotpar på gjemmestedet
    spor.push({ x: maal.x - uy * SIDE, y: maal.y + ux * SIDE, v: vinkel, hoyre: true, slutt: true });
    spor.push({ x: maal.x + uy * SIDE, y: maal.y - ux * SIDE, v: vinkel, hoyre: false, slutt: true });
    return spor;
  }

  function tegnFotspor(n) {
    if (feilIDag(n)) { sporBoks.innerHTML = ''; return; }
    tegnSporI(sporBoks, rutePunkter(finnDag(n)));
  }

  // Tegner animerte fotspor langs punktene (kartpiksler) i boksen
  function tegnSporI(boks, pk) {
    var spor = beregnSpor(pk);
    var W = KART_BREDDE, H = KART_HOYDE, antVanlige = spor.length - 2;
    var deler = ['<svg class="lag-svg" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none"><g fill="#36200d">'];
    var i, s, t;
    for (i = 0; i < spor.length; i++) {
      s = spor[i];
      t = s.slutt ? antVanlige * TAKT + (i - antVanlige) * 0.15 : i * TAKT;
      deler.push('<g class="spor' + (s.slutt ? ' slutt' : '') + '" style="' + forsinkelse(t) + '" transform="translate(' +
        r1(s.x) + ',' + r1(s.y) + ') rotate(' + r1(s.v) + ') scale(' + (s.hoyre ? '' : '-') + FOT_SKALA + ',' + FOT_SKALA + ')">' + FOT + '</g>');
    }
    deler.push('</g></svg>');
    veksleKlasse(boks, 'tonet', false);
    boks.innerHTML = deler.join('');
    return (spor.length - 2) * TAKT + 0.6;   // sekunder til fotparet står
  }

  /* ---------- Rutenett-overlegg (testmodus) ---------- */
  function tegnRutenett() {
    if (!tilstand.visRutenett) { rutenettBoks.innerHTML = ''; return; }
    var W = KART_BREDDE, H = KART_HOYDE, x, y;
    var s = ['<svg class="lag-svg" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none">'];
    s.push('<g stroke="#1e4fd6" stroke-opacity=".55" stroke-width="2.5">');
    for (x = 1; x < kol; x++) { s.push('<line x1="' + r1(x * celleB) + '" y1="0" x2="' + r1(x * celleB) + '" y2="' + H + '"/>'); }
    for (y = 1; y < rad; y++) { s.push('<line x1="0" y1="' + r1(y * celleH) + '" x2="' + W + '" y2="' + r1(y * celleH) + '"/>'); }
    s.push('</g><g fill="#1e4fd6" fill-opacity=".9" font-family="Helvetica, Arial, sans-serif" font-size="24" font-weight="bold">');
    for (y = 1; y <= rad; y++) {
      for (x = 1; x <= kol; x++) {
        s.push('<text x="' + r1((x - 1) * celleB + 9) + '" y="' + r1((y - 1) * celleH + 29) + '">' + x + ',' + y + '</text>');
      }
    }
    s.push('</g>');
    var n = tilstand.apenLuke;
    if (n && !feilIDag(n)) {
      var pk = rutePunkter(finnDag(n));
      s.push('<polyline points="' + pk.map(function (p) { return r1(p.x) + ',' + r1(p.y); }).join(' ') +
        '" fill="none" stroke="#c62828" stroke-width="4" stroke-dasharray="14 10"/>');
      pk.forEach(function (p, i) {
        var erStart = i === 0, erSlutt = i === pk.length - 1;
        var farge = erStart ? '#2e7d32' : (erSlutt ? '#c62828' : '#ef6c00');
        var tekst = erStart ? 'S' : (erSlutt ? 'M' : String(i));
        s.push('<circle cx="' + r1(p.x) + '" cy="' + r1(p.y) + '" r="30" fill="' + farge + '" stroke="#fff" stroke-width="4"/>');
        s.push('<text x="' + r1(p.x) + '" y="' + r1(p.y + 11) + '" text-anchor="middle" fill="#fff" font-family="Helvetica, Arial, sans-serif" font-size="30" font-weight="bold">' + tekst + '</text>');
      });
    }
    s.push('</svg>');
    rutenettBoks.innerHTML = s.join('');
  }

  /* ---------- Testmodus ---------- */
  function visToast(tekst) {
    toastEl.textContent = tekst;
    veksleKlasse(toastEl, 'vis', true);
    clearTimeout(visToast.t);
    visToast.t = setTimeout(function () { veksleKlasse(toastEl, 'vis', false); }, 2600);
  }

  function visPanel(vis) {
    veksleKlasse(panel, 'vis', vis);
    if (vis) { oppdaterPanel(); }
  }

  function oppdaterPanel() {
    var feil = alleKonfigFeil();
    var linjer = [
      'Ekte dato: ' + datoTekst(new Date()),
      'Dato som brukes: ' + (tilstand.testDato === null ? 'ekte dato' : testdatoTekst(tilstand.testDato) + ' (testdato)'),
      'Lagring: ' + (lagringOk ? '<span class="ok">virker</span>' : '<span class="ikke">utilgjengelig – fremdriften huskes ikke</span>'),
      'config.js: ' + (feil.length ? '<span class="ikke">' + feil.length + ' feil</span>' : '<span class="ok">alle 24 luker OK</span>')
    ];
    feil.forEach(function (f) { linjer.push('<span class="ikke">' + f + '</span>'); });
    var rb = rebusOversikt();
    linjer.push('Rebus: ' + (rb.med.length ? 'luke ' + rb.med.join(', ') : 'ingen'));
    if (rb.ugyldig.length) {
      linjer.push('<span class="ikke">Ufullstendig rebus (trenger minst to svar): luke ' + rb.ugyldig.join(', ') + '</span>');
    }
    $('tp-status').innerHTML = '<div>' + linjer.join('</div><div>') + '</div>';

    var datoBryter = $('tp-dato-bryter');
    datoBryter.textContent = 'Testdato: ' + (tilstand.testDato === null ? 'av' : 'på');
    veksleKlasse(datoBryter, 'pa', tilstand.testDato !== null);
    $('tp-dato-verdi').textContent = tilstand.testDato === null ? 'ekte dato' : testdatoTekst(tilstand.testDato);
    $('tp-luke-verdi').textContent = tilstand.aktivLuke > ANTALL_LUKER ? 'alle åpnet' : 'luke ' + tilstand.aktivLuke;

    var rutBryter = $('tp-rutenett');
    rutBryter.textContent = 'Rutenett: ' + (tilstand.visRutenett ? 'på' : 'av');
    veksleKlasse(rutBryter, 'pa', tilstand.visRutenett);

    testmerke.textContent = (TESTKOPI_LUKE24 ? 'TESTKOPI · ' : '') + (tilstand.testDato === null ? 'ekte dato' : 'Testdato: ' + testdatoTekst(tilstand.testDato));
    veksleKlasse(testmerke, 'vis', TESTKOPI_LUKE24 || tilstand.testDato !== null);
    if (window.LUKE24) { $('tp-l24-status').textContent = window.LUKE24.statusTekst(); }
  }

  function miljoSjekk() {
    var ua = navigator.userAgent || '';
    var ios = ua.match(/OS (\d+)_(\d+)/);
    var safari = ua.match(/Version\/(\d+(\.\d+)?)/);
    var ipadSomMac = /Macintosh/.test(ua) && navigator.maxTouchPoints > 1;
    var st = document.createElement('div').style;
    var css3d = ('WebkitPerspective' in st) || ('perspective' in st);
    var hjem = window.navigator.standalone === true ||
      (!!window.matchMedia && window.matchMedia('(display-mode: standalone)').matches);
    var iosTekst = ios ? ios[1] + '.' + ios[2] : (ipadSomMac ? 'iPadOS 13 eller nyere' : 'ikke en iPad/iPhone');
    var r = [
      'JavaScript: <span class="ok">virker</span>',
      'CSS 3D: ' + (css3d ? '<span class="ok">støttes</span>' : '<span class="ikke">mangler</span>'),
      'localStorage: ' + (lagringOk ? '<span class="ok">virker</span>' : '<span class="ikke">virker ikke</span>'),
      'Startet fra Hjem-skjermen: ' + (hjem ? 'ja' : 'nei'),
      'Adresse: ' + location.protocol.replace(':', ''),
      'iOS: ' + iosTekst,
      'Safari-versjon: ' + (safari ? safari[1] : 'ukjent'),
      'Uten internett: ' + offlineStatus()
    ];
    $('tp-miljo').innerHTML = '<div>' + r.join('</div><div>') + '</div>';
  }

  function offlineStatus() {
    if (!('serviceWorker' in navigator)) { return '<span class="ikke">støttes ikke</span>'; }
    if (navigator.serviceWorker.controller) { return '<span class="ok">klar</span>'; }
    return '<span class="ikke">ikke klar ennå – åpne appen på nytt med internett</span>';
  }

  /* ---------- Bruk uten internett ---------- */
  // sw.js lagrer filene på iPaden. Virker bare via https (GitHub Pages), ikke fra en lokal fil.
  function registrerOffline() {
    if (!('serviceWorker' in navigator)) { return; }
    try {
      navigator.serviceWorker.register('sw.js').catch(function () { /* f.eks. lokal fil – ignorer */ });
      navigator.serviceWorker.addEventListener('controllerchange', miljoSjekk);
    } catch (e) { /* ignorer */ }
    // Be Safari om å ikke slette lagrede data
    try {
      if (navigator.storage && navigator.storage.persist) { navigator.storage.persist().catch(function () {}); }
    } catch (e) { /* ignorer */ }
  }

  function endreTestdato(delta) {
    if (tilstand.testDato === null) {
      tilstand.testDato = Math.max(1, Math.min(ANTALL_LUKER, tilstand.aktivLuke));
    } else {
      tilstand.testDato = Math.max(0, Math.min(ANTALL_LUKER, tilstand.testDato + delta));
    }
    oppdaterForside();
    oppdaterPanel();
  }

  function endreLuke(delta) {
    tilstand.aktivLuke = Math.max(1, Math.min(ANTALL_LUKER + 1, tilstand.aktivLuke + delta));
    lagreLuke(tilstand.aktivLuke);
    glemLostRebus();
    if (window.LUKE24) { window.LUKE24.nullstill(); }
    oppdaterForside();
    oppdaterPanel();
  }

  function kobleTestmodus() {
    var trykk = [];
    $('hjorne').addEventListener('click', function () {
      var naa = Date.now();
      trykk.push(naa);
      trykk = trykk.filter(function (t) { return naa - t < 2500; });
      if (trykk.length >= 5) {
        trykk = [];
        visPanel(!panel.classList.contains('vis'));
      }
    });
    testmerke.addEventListener('click', function () { visPanel(true); });
    $('tp-lukk').addEventListener('click', function () { visPanel(false); });

    $('tp-dato-bryter').addEventListener('click', function () {
      if (tilstand.testDato === null) { endreTestdato(0); }
      else { tilstand.testDato = null; oppdaterForside(); oppdaterPanel(); }
    });
    $('tp-dato-minus').addEventListener('click', function () { endreTestdato(-1); });
    $('tp-dato-pluss').addEventListener('click', function () { endreTestdato(1); });
    $('tp-luke-minus').addEventListener('click', function () { endreLuke(-1); });
    $('tp-luke-pluss').addEventListener('click', function () { endreLuke(1); });

    // Luke 24: start på nytt fra forsiden, med testdato 24. desember
    $('tp-l24-start').addEventListener('click', function () {
      if (tilstand.fase !== 'lukket') { location.reload(); return; }
      tilstand.testDato = ANTALL_LUKER;
      tilstand.aktivLuke = ANTALL_LUKER;
      lagreLuke(ANTALL_LUKER);
      glemLostRebus();
      if (window.LUKE24) { window.LUKE24.nullstill(); }
      oppdaterForside();
      oppdaterPanel();
      visPanel(false);
      visToast('Luke 24 er klar på forsiden.');
    });
    $('tp-l24-reload').addEventListener('click', function () {
      if (window.LUKE24) { window.LUKE24.nullstill(); }
      lagreLuke(ANTALL_LUKER);
      glemLostRebus();
      location.reload();
    });
    $('tp-l24-lukk').addEventListener('click', function () {
      if (window.LUKE24 && window.LUKE24.simulerLukkApne()) { visPanel(false); }
      else { visToast('Virker når kartet i luke 24 er åpent og venter på at iPaden lukkes.'); }
    });
    ['mur', 'dor', 'kjeller'].forEach(function (hopp) {
      $('tp-l24-' + hopp).addEventListener('click', function () {
        if (!window.LUKE24 || tilstand.fase !== 'apen' || tilstand.apenLuke !== ANTALL_LUKER) {
          visToast('Åpne kartet i luke 24 først.');
          return;
        }
        visPanel(false);
        window.LUKE24.hoppTil(hopp);
      });
    });

    $('tp-nullstill').addEventListener('click', function () {
      if (!window.confirm('Sette kalenderen tilbake til luke 1?')) { return; }
      tilstand.aktivLuke = 1;
      lagreLuke(1);
      glemLostRebus();
      oppdaterForside();
      oppdaterPanel();
      visToast('Kalenderen står nå på luke 1.');
    });

    $('tp-rutenett').addEventListener('click', function () {
      tilstand.visRutenett = !tilstand.visRutenett;
      tegnRutenett();
      oppdaterPanel();
      if (tilstand.visRutenett && tilstand.fase !== 'apen') { visToast('Rutenettet vises når kartet er åpent.'); }
    });

    // Les av koordinat ved trykk på kartet
    kart.addEventListener('click', function (e) {
      if (!tilstand.visRutenett || tilstand.fase !== 'apen') { return; }
      var r = kart.getBoundingClientRect();
      var rotert = document.body.classList.contains('rotert');
      var fx = rotert ? (e.clientY - r.top) / r.height : (e.clientX - r.left) / r.width;
      var fy = rotert ? (r.right - e.clientX) / r.width : (e.clientY - r.top) / r.height;
      var x = Math.floor(fx * kol) + 1;
      var y = Math.floor(fy * rad) + 1;
      x = Math.max(1, Math.min(kol, x));
      y = Math.max(1, Math.min(rad, y));
      visToast('{ x: ' + x + ', y: ' + y + ' }');
    });

    window.addEventListener('hashchange', function () {
      if (location.hash === '#test') { visPanel(true); }
    });
  }

  /* ---------- Layout ---------- */
  function tilpassScene() {
    // iPad på høykant: roter hele kalenderen 90° (se .rotert i style.css)
    var vw = window.innerWidth, vh = window.innerHeight, bord = $('bord');
    var staaende = vh > vw;
    veksleKlasse(document.body, 'rotert', staaende);
    bord.style.width = staaende ? vh + 'px' : '';
    bord.style.height = staaende ? vw + 'px' : '';
    var B = ramme.clientWidth, H = ramme.clientHeight;
    if (!B || !H) { return; }
    // Fyller skjermen. Har skjermen et annet format enn 4:3, får kartet mørke kanter.
    var forhold = KART_BREDDE / KART_HOYDE;
    var w = Math.min(B, H * forhold);
    var h = w / forhold;
    scene.style.width = w + 'px';
    scene.style.height = h + 'px';
    scene.style.left = ((B - w) / 2) + 'px';
    scene.style.top = ((H - h) / 2) + 'px';
    scene.style.fontSize = (h / 100) + 'px';
  }

  function hindreScrolling() {
    function iPanel(el) {
      while (el) { if (el === panel) { return true; } el = el.parentNode; }
      return false;
    }
    document.addEventListener('touchmove', function (e) {
      if (!iPanel(e.target)) { e.preventDefault(); }
    }, { passive: false });
    document.addEventListener('gesturestart', function (e) { e.preventDefault(); });
  }

  /* ---------- Oppstart ---------- */
  function start() {
    if (!konfig || !Array.isArray(konfig.dager)) {
      segl.style.display = 'none';
      melding.textContent = 'Fant ikke config.js, eller filen har en skrivefeil. Sjekk komma og klammer.';
      tilpassScene();
      window.addEventListener('resize', tilpassScene);
      return;
    }
    if (konfig.rutenett) {
      kol = konfig.rutenett.kolonner || kol;
      rad = konfig.rutenett.rader || rad;
      celleB = KART_BREDDE / kol;
      celleH = KART_HOYDE / rad;
    }
    tilstand.aktivLuke = hentLagretLuke() || (TESTKOPI_LUKE24 ? ANTALL_LUKER : 1);
    if (TESTKOPI_LUKE24) { tilstand.testDato = ANTALL_LUKER; }

    // Luke 24 (luke24.js) bruker fotspor-motoren og lyden herfra
    if (window.LUKE24) {
      window.LUKE24.init({
        scene: scene,
        sporBoks: sporBoks,
        tegnSporI: tegnSporI,
        rutePunkter: rutePunkter,
        finnDag: finnDag,
        lastLyd: lastLyd,
        spillLyd: spillLyd,
        lyder: lyder,
        mischiefManaged: mischiefManaged,
        visToast: visToast,
        erApen: function () { return tilstand.fase === 'apen' && tilstand.apenLuke === ANTALL_LUKER; },
        oppdaterPanel: function () { oppdaterPanel(); }
      });
    }

    hindreScrolling();
    kobleTestmodus();
    miljoSjekk();
    registrerOffline();
    lastLyd('nogood', 'assets/nogood.mp3');
    lastLyd('mischief', 'assets/mischief.mp3');

    segl.addEventListener('click', apneLuke);
    $('mm-knapp').addEventListener('click', mischiefManaged);
    $('igjen-knapp').addEventListener('click', function () {
      if (tilstand.fase === 'apen' && !erLuke24(tilstand.apenLuke)) { tegnFotspor(tilstand.apenLuke); }
    });

    window.addEventListener('resize', tilpassScene);
    window.addEventListener('orientationchange', function () { setTimeout(tilpassScene, 300); });
    tilpassScene();
    oppdaterForside();
    oppdaterPanel();

    if (DEMO_APNE_TESTPANEL) {
      $('tp-demo').textContent = 'Prøveversjon: panelet åpnes automatisk. Slå på testdato for å åpne en luke.';
    }
    if (DEMO_APNE_TESTPANEL || location.hash === '#test') { visPanel(true); }
  }

  start();
})();
