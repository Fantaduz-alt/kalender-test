/* =====================================================================
   luke24.js – gangen i luke 24 (julaften), se kapittel 13 i spesifikasjonen
   ---------------------------------------------------------------------
   Etter rebusen åpnes leilighetskartet, og luken går gjennom disse stegene:
     kart     – sporene viser vei til det første hintet («I open at the close»)
     avspill  – iPaden er lukket og åpnet igjen: sporene går til medaljongen, og en
                avspillingsknapp spiller lies.mp3
     medaljong – klippet er spilt: knappen «Jeg fant neste steg» vises. Hintet i medaljongen
                er «Tapp tre ganger, så senere tre opp og to bortover», så knappen må
                trykkes tre ganger. Da spilles brilliant.mp3.
     spor     – sporene går til inngangsdøren, som er tegnet som en murvegg
     (muren)  – trykk på muren: muren i fullskjerm, «tre opp, to bortover»
     dor      – steinene glir til side, dørbildet og nissen
                (assets/gnom.webp står til venstre for døra og viser mot åpningen)
     kjeller  – «Gå ned til Humlesnurrs hvelv»: kjellerkartet med sporene ned til boden
                (assets/kjellerkart.jpg, samme 15 × 10-rutenett, ruten står i config.js)
     ferdig   – sporene er fremme, og «Mischief Managed» lukker kartet
   Steget lagres, så luken fortsetter der den var hvis siden lastes på nytt.
   Koordinatene er kartets piksler (2048 × 1536).
   ===================================================================== */
(function () {
  'use strict';

  var W = 2048, H = 1536;
  var NOKKEL = 'ukruttkart-test24.luke24steg';   // egen nøkkel for testkopien
  var REKKE = ['kart', 'avspill', 'medaljong', 'spor', 'dor', 'kjeller', 'ferdig'];
  var NAVN = {
    kart: 'kartet er åpent, venter på at iPaden lukkes og åpnes',
    avspill: 'sporene går til medaljongen, avspillingsknappen vises',
    medaljong: 'knappen «Jeg fant neste steg» vises',
    spor: 'sporene går til muren',
    dor: 'dørbildet',
    kjeller: 'kjellerkartet',
    ferdig: 'fremme ved hvelvet'
  };
  var NISSE_TEKST = 'Velkommen til Flirgott. Kle på dere, for dette blir en kald tur.';

  // Muren i fullskjerm: 10 rader × 7 steiner, annenhver rad forskjøvet
  var RADER = 10, KOLONNER = 7;
  var STEIN_B = 100 / KOLONNER, STEIN_H = 100 / RADER;
  // En svak heksegryte er tonet inn i steinen nede til venstre (rad 8, første stein).
  // «Tre opp, to bortover» fra den. Annenhver rad er forskjøvet, så tre opp havner mellom
  // to steiner: derfor godtas begge steinene i rad 5 og steinen rett over i rad 4.
  var GRYTE_RAD = 8;
  var GRYTE_SENTER = STEIN_B / 2;          // prosent fra venstre
  var MAAL_X = GRYTE_SENTER + 2 * STEIN_B; // to steiner bortover
  var MAAL_RADER = [4, 5];

  var U = null, steg = 'kart', el = {}, tidtakere = [], murApen = false, feilTrykk = 0, skjultMens = false;

  function $(id) { return document.getElementById(id); }
  function klasse(e, navn, paa) { if (paa) { e.classList.add(navn); } else { e.classList.remove(navn); } }
  function senere(f, ms) { tidtakere.push(setTimeout(f, ms)); }
  function stoppTidtakere() { tidtakere.forEach(clearTimeout); tidtakere = []; }
  function nr(s) { return REKKE.indexOf(s); }

  /* ---------- Lagring ---------- */
  function hentSteg() {
    try { var s = window.localStorage.getItem(NOKKEL); return nr(s) >= 0 ? s : 'kart'; } catch (e) { return 'kart'; }
  }
  function settSteg(s) {
    steg = s;
    try { window.localStorage.setItem(NOKKEL, s); } catch (e) { /* ignorer */ }
    if (U) { U.oppdaterPanel(); }
  }

  /* ---------- Lyd ---------- */
  // iPadOS spiller bare lyd som startes fra et trykk. Et klipp som skal spilles senere,
  // «låses opp» ved å startes og stoppes lydløst i trykket.
  function lasOpp(navn) {
    var l = U.lyder[navn];
    if (!l) { return; }
    try {
      l.muted = true;
      var p = l.play();
      var ferdig = function () { try { l.pause(); l.currentTime = 0; } catch (e) { /* ignorer */ } l.muted = false; };
      if (p && p.then) { p.then(ferdig, function () { l.muted = false; }); } else { ferdig(); }
    } catch (e) { l.muted = false; }
  }
  function lasOppTale() {
    try {
      if (window.speechSynthesis && window.SpeechSynthesisUtterance) {
        var u = new SpeechSynthesisUtterance(' ');
        u.volume = 0;
        window.speechSynthesis.speak(u);
      }
    } catch (e) { /* ignorer */ }
  }
  // Nissen: assets/nisse.mp3 hvis den finnes, ellers leser iPaden teksten (plassholder)
  function nissenSnakker(ferdig) {
    var kalt = false;
    function videre() { if (!kalt) { kalt = true; ferdig(); } }
    if (U.lyder.nisse) { U.spillLyd('nisse', videre); return; }
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) { senere(videre, 1500); return; }
    try {
      var u = new SpeechSynthesisUtterance(NISSE_TEKST), stemmer = window.speechSynthesis.getVoices() || [], i;
      u.lang = 'nb-NO';
      for (i = 0; i < stemmer.length; i++) {
        if (/^(nb|no|nn)/i.test(stemmer[i].lang)) { u.voice = stemmer[i]; break; }
      }
      u.pitch = 0.6;
      u.rate = 0.85;
      u.onend = videre;
      u.onerror = videre;
      window.speechSynthesis.speak(u);
      senere(videre, 9000);   // sikring hvis «onend» aldri kommer
    } catch (e) { videre(); }
  }

  /* ---------- Bygg lagene ---------- */
  function lagKnapp(id, klassenavn, html, etikett) {
    var b = document.createElement('button');
    b.type = 'button';
    b.id = id;
    if (klassenavn) { b.className = klassenavn; }
    b.innerHTML = html;
    if (etikett) { b.setAttribute('aria-label', etikett); }
    return b;
  }
  function lagDiv(id, klassenavn) {
    var d = document.createElement('div');
    if (id) { d.id = id; }
    if (klassenavn) { d.className = klassenavn; }
    return d;
  }

  function byggDom() {
    var scene = U.scene;

    // Knapper oppå leilighetskartet
    el.kartlag = lagDiv('l24-kartlag', 'lag');
    el.murKnapp = lagKnapp('l24-mur-knapp', '', '', 'Muren ved inngangsdøren');
    el.spill = lagKnapp('l24-spill', '', '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M13,9L32,20L13,31Z" fill="#3a2210"/></svg>', 'Spill av');
    el.kartlag.appendChild(el.murKnapp);
    el.fant = lagKnapp('l24-fant', 'l24-gull', 'Jeg fant neste steg');
    el.kartlag.appendChild(el.spill);
    el.kartlag.appendChild(el.fant);
    scene.appendChild(el.kartlag);

    // Fullskjerm: dørbildet, muren og kjellerkartet
    el.fullskjerm = lagDiv('l24-fullskjerm', 'lag');

    el.dor = lagDiv('l24-dor', 'lag');
    el.dorBilde = lagDiv('l24-dorbilde', 'lag');
    el.dorBilde.innerHTML = lagDorPlassholder();
    el.nedKnapp = lagKnapp('l24-ned', 'l24-gull', 'Gå ned til Humlesnurrs hvelv');
    // Nissen fra Flirgott står til venstre for døra og viser mot døråpningen.
    // Døra er hengslet til venstre og går opp utover, så åpningen er til høyre for ham.
    el.gnom = document.createElement('img');
    el.gnom.id = 'l24-gnom';
    el.gnom.src = 'assets/gnom.webp';
    el.gnom.alt = '';
    el.gnom.draggable = false;
    el.dor.appendChild(el.dorBilde);
    el.dor.appendChild(el.gnom);
    el.dor.appendChild(el.nedKnapp);

    el.mur = lagDiv('l24-mur', 'lag');
    byggMur();

    el.kjeller = lagDiv('l24-kjeller', 'lag');
    // Kjellerkartet (utkast) er tegnet etter grafikk_arbeid/kjellernedgang_skisse.jpg
    el.kjeller.innerHTML = '<img class="lag-svg" src="assets/kjellerkart.jpg" alt="" draggable="false">';
    el.kjellerSpor = lagDiv('l24-kjellerspor', 'lag');
    el.kjeller.appendChild(el.kjellerSpor);
    var rad = lagDiv('l24-knapperad');
    el.igjen = lagKnapp('l24-igjen', '', $('igjen-knapp').innerHTML, 'Vis fotsporene på nytt');
    el.mm = lagKnapp('l24-mm', '', 'Mischief Managed');
    rad.appendChild(el.igjen);
    rad.appendChild(el.mm);
    el.kjeller.appendChild(rad);

    el.fullskjerm.appendChild(el.dor);
    el.fullskjerm.appendChild(el.kjeller);
    el.fullskjerm.appendChild(el.mur);
    scene.appendChild(el.fullskjerm);

    // Brukerens dørbilder: lukket, halvåpen og åpen dør (stående), midt på en uskarp,
    // mørk bakgrunn. Plassholderen står hvis bildene mangler.
    var bilde = new Image();
    bilde.onload = function () {
      el.dorBilde.innerHTML = '<img class="lag-svg l24-dorbakgrunn" src="assets/dor_bakgrunn.jpg" alt="">' +
        '<img class="l24-dorfase lukket" src="assets/dor_lukket.jpg" alt="Til Flirgott-hvelv">' +
        '<img class="l24-dorfase halvapen" src="assets/dor_halvapen.jpg" alt="">' +
        '<img class="l24-dorfase apen" src="assets/dor_apen.jpg" alt="">';
      el.harDorbilder = true;
    };
    bilde.src = 'assets/dor_lukket.jpg';

    el.murKnapp.addEventListener('click', trykkPaKartmur);
    el.spill.addEventListener('click', spillLies);
    el.fant.addEventListener('click', trykkFant);
    el.nedKnapp.addEventListener('click', gaNed);
    el.igjen.addEventListener('click', function () { tegnKjellerSpor(); });
    el.mm.addEventListener('click', mischiefManaged);
  }

  function byggMur() {
    var r, k, venstre, stein, i = 0;
    el.steiner = [];
    for (r = 0; r < RADER; r++) {
      for (k = (r % 2 ? 0 : 0); k <= KOLONNER; k++) {
        venstre = k * STEIN_B - (r % 2 ? STEIN_B / 2 : 0);
        if (venstre >= 100) { continue; }
        if (venstre + STEIN_B <= 0) { continue; }
        stein = lagDiv('', 'l24-stein t' + (i++ % 5));
        stein.style.left = venstre + '%';
        stein.style.top = (r * STEIN_H) + '%';
        stein.style.width = STEIN_B + '%';
        stein.style.height = STEIN_H + '%';
        stein.cx = venstre + STEIN_B / 2;
        stein.rad = r;
        stein.addEventListener('click', trykkPaStein);
        el.mur.appendChild(stein);
        el.steiner.push(stein);
      }
    }
    // Heksegryta, svakt tonet inn i steinen man teller fra
    el.gryte = null;
    el.steiner.forEach(function (t) { if (t.rad === GRYTE_RAD && Math.abs(t.cx - GRYTE_SENTER) < 1) { el.gryte = t; } });
    if (el.gryte) {
      klasse(el.gryte, 'l24-gryte', true);
      el.gryte.innerHTML = '<svg viewBox="0 0 200 110" aria-hidden="true"><g fill="#f3d9a0" stroke="#4a1f0c" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">' +
        '<path d="M74,88L66,104L72,104L80,92Z"/><path d="M126,88L134,104L128,104L120,92Z"/><path d="M97,92L97,106L103,106L103,92Z"/>' +
        '<path d="M62,46C56,60 58,78 72,88C86,96 114,96 128,88C142,78 144,60 138,46Z"/>' +
        '<ellipse cx="100" cy="46" rx="44" ry="9"/><ellipse cx="100" cy="46" rx="36" ry="5" fill="#d9b36a"/>' +
        '<path d="M62,52C54,50 50,56 54,62M138,52C146,50 150,56 146,62" fill="none" stroke-width="3"/>' +
        '<circle cx="88" cy="38" r="5"/><circle cx="104" cy="34" r="6.5"/><circle cx="116" cy="40" r="4"/><circle cx="96" cy="26" r="3"/>' +
        '<path d="M92,20C86,14 94,10 90,4M108,22C114,16 106,12 112,6" fill="none"/></g></svg>';
    }
  }

  /* ---------- Tegninger ---------- */
  function lagDorPlassholder() {
    var nagler = '', i, a;
    for (i = 0; i < 22; i++) {
      a = Math.PI + i * Math.PI / 21;
      nagler += '<circle cx="' + Math.round(1024 + Math.cos(a) * 420) + '" cy="' + Math.round(640 + Math.sin(a) * 420) + '" r="9" fill="#e7c46a" stroke="#5a3a0c" stroke-width="2"/>';
    }
    return '<svg class="lag-svg" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" aria-hidden="true">' +
      '<defs><linearGradient id="l24bronse" x1="0" x2="1"><stop offset="0" stop-color="#5a3a14"/><stop offset=".5" stop-color="#b07a2e"/><stop offset="1" stop-color="#5a3a14"/></linearGradient>' +
      '<radialGradient id="l24lys" cx=".5" cy=".45" r=".7"><stop offset="0" stop-color="#4a3a2a"/><stop offset="1" stop-color="#120c07"/></radialGradient></defs>' +
      '<rect width="2048" height="1536" fill="url(#l24lys)"/>' +
      // Marmorsøyler
      '<rect x="380" y="180" width="130" height="1356" fill="#d8d0c0"/><rect x="1538" y="180" width="130" height="1356" fill="#d8d0c0"/>' +
      '<rect x="360" y="150" width="170" height="44" fill="#eae2d2"/><rect x="1518" y="150" width="170" height="44" fill="#eae2d2"/>' +
      // Døra
      '<path d="M604,1536V640A420,420 0 0 1 1444,640V1536Z" fill="url(#l24bronse)" stroke="#2a1a08" stroke-width="10"/>' +
      '<path d="M1024,220V1536" stroke="#2a1a08" stroke-width="8"/>' + nagler +
      '<circle cx="960" cy="1050" r="34" fill="none" stroke="#e7c46a" stroke-width="10"/><circle cx="1088" cy="1050" r="34" fill="none" stroke="#e7c46a" stroke-width="10"/>' +
      // Skiltet
      '<rect x="664" y="520" width="720" height="150" rx="16" fill="#2a1a08" stroke="#e7c46a" stroke-width="6"/>' +
      '<text x="1024" y="622" text-anchor="middle" font-size="84" fill="#f1cf6e" font-family="\'Snell Roundhand\',\'Apple Chancery\',Palatino,Georgia,serif">Til Flirgott-hvelv</text>' +
      '<text x="1024" y="200" text-anchor="middle" font-size="34" fill="#cbb48a" font-family="Palatino,Georgia,serif" font-style="italic">Plassholder for dørbildet (assets/flirgott_dor.jpg)</text>' +
      '</svg>';
  }

  /* ---------- Leilighetskartet ---------- */
  function tegnKartSpor(hvilken) {
    var d = U.finnDag(24);
    if (!d) { return; }
    var rute = hvilken === 'hint' && d.hint ? d.hint : (hvilken === 'medaljong' && d.medaljong ? d.medaljong : d);
    U.tegnSporI(U.sporBoks, U.rutePunkter(rute));
  }

  function visKartSteg() {
    klasse(el.kartlag, 'vis', true);
    klasse(el.spill, 'vis', nr(steg) >= nr('avspill'));
    klasse(el.spill, 'gloder', steg === 'avspill');
    klasse(el.kartlag, 'medaljong', steg === 'medaljong');
    klasse(el.fant, 'vis', steg === 'medaljong');
    klasse(el.fant, 'halv', false);
    klasse(el.kartlag, 'mur-klar', nr(steg) >= nr('spor'));
    if (steg === 'kart') { tegnKartSpor('hint'); }
    else if (steg === 'avspill' || steg === 'medaljong') { tegnKartSpor('medaljong'); }
    else if (steg === 'spor') { tegnKartSpor('dor'); }
  }

  // «Jeg fant neste steg» må trykkes tre ganger (innen tre sekunder), som hintet i medaljongen sier.
  // Tre trykk gjør det lite sannsynlig at knappen utløses ved et uhell.
  var TRYKK_SOM_TRENGS = 3, fantTrykk = [];
  function trykkFant() {
    if (!U.erApen() || steg !== 'medaljong') { return; }
    var naa = Date.now();
    fantTrykk = fantTrykk.filter(function (t) { return naa - t < 3000; });
    fantTrykk.push(naa);
    if (fantTrykk.length < TRYKK_SOM_TRENGS) {
      klasse(el.fant, 'halv', true);
      senere(function () {
        if (fantTrykk.length && Date.now() - fantTrykk[fantTrykk.length - 1] >= 3000) { fantTrykk = []; klasse(el.fant, 'halv', false); }
      }, 3050);
      return;
    }
    fantTrykk = [];
    U.spillLyd('brilliant');          // rett fra trykket, så iPadOS tillater lyden
    settSteg('spor');
    visKartSteg();
  }

  function spillLies() {
    if (!U.erApen() || nr(steg) < nr('avspill')) { return; }
    klasse(el.spill, 'gloder', false);
    klasse(el.spill, 'spiller', true);
    U.spillLyd('lies', function () {
      klasse(el.spill, 'spiller', false);
      if (steg === 'avspill') { settSteg('medaljong'); visKartSteg(); }
    });
  }

  function trykkPaKartmur() {
    if (!U.erApen()) { return; }
    if (nr(steg) < nr('spor')) {
      // Muren er der, men ikke klar ennå
      klasse(el.murKnapp, 'rist', false);
      void el.murKnapp.offsetWidth;
      klasse(el.murKnapp, 'rist', true);
      return;
    }
    apneMurvisning();
  }

  /* ---------- Muren i fullskjerm ---------- */
  function apneMurvisning() {
    stoppTidtakere();
    murApen = false;
    feilTrykk = 0;
    el.steiner.forEach(function (s) {
      s.style.webkitTransitionDelay = s.style.transitionDelay = '';
      s.style.webkitTransform = s.style.transform = '';
      s.style.opacity = '';
      klasse(s, 'trykket', false);
      klasse(s, 'hint', false);
    });
    if (el.gryte) { klasse(el.gryte, 'gloder', false); }
    klasse(el.mur, 'apner', false);
    klasse(el.mur, 'borte', false);
    klasse(el.dor, 'klar', false);
    klasse(el.dor, 'vis', false);      // dørbildet kommer fram først når steinene flytter seg
    klasse(el.kjeller, 'vis', false);
    klasse(el.mur, 'vis', false);
    visFullskjerm();
    void el.mur.offsetWidth;
    klasse(el.mur, 'vis', true);   // zoomer inn fra døra på kartet
  }

  // Fullskjermen dekker leilighetskartet, så knappene der skjules så lenge
  function visFullskjerm() {
    klasse(el.fullskjerm, 'vis', true);
    klasse(el.kartlag, 'dekket', true);
  }

  function erMaalstein(s) {
    return MAAL_RADER.indexOf(s.rad) >= 0 && Math.abs(s.cx - MAAL_X) < STEIN_B * 0.62;
  }

  function trykkPaStein(e) {
    var s = e.currentTarget;
    if (murApen || !el.mur.classList.contains('vis')) { return; }
    if (!erMaalstein(s)) {
      feilTrykk++;
      klasse(s, 'rist', false);
      void s.offsetWidth;
      klasse(s, 'rist', true);
      if (feilTrykk >= 4 && el.gryte) { klasse(el.gryte, 'gloder', true); }  // tell fra heksegryta
      if (feilTrykk >= 9) {                                              // vis steinen svakt
        el.steiner.forEach(function (t) { if (erMaalstein(t) && t.rad === MAAL_RADER[1]) { klasse(t, 'hint', true); } });
      }
      return;
    }
    // Riktig stein: lås opp lydene som skal spilles etterpå
    murApen = true;
    lasOpp('nisse');
    lasOppTale();
    klasse(s, 'trykket', true);
    senere(function () { flyttSteiner(s); }, 700);
  }

  // Steinene glir til side og danner en bue, som bak Den lekke heksekjelen
  function flyttSteiner(maal) {
    var mx = maal.cx, my = (maal.rad + 0.5) * STEIN_H;
    el.steiner.forEach(function (s) {
      var cy = (s.rad + 0.5) * STEIN_H;
      var bx = (s.cx - 50) / 36, by = (cy - 104) / 92;
      if (bx * bx + by * by > 1) { return; }          // utenfor buen: blir stående
      var avst = Math.sqrt((s.cx - mx) * (s.cx - mx) + (cy - my) * (cy - my));
      var retning = s.cx < 50 ? -1 : 1;
      var lengde = 60 + Math.abs(s.cx - 50) * 4;       // prosent av steinens egen bredde
      var forsink = (avst / 100 * 1.1).toFixed(2) + 's';
      s.style.webkitTransitionDelay = s.style.transitionDelay = forsink;
      s.style.webkitTransform = s.style.transform = 'translate3d(' + (retning * lengde) + '%,0,0) scale(.55)';
      s.style.opacity = '0';
    });
    klasse(el.dor, 'vis', true);
    klasse(el.mur, 'apner', true);
    senere(function () {
      klasse(el.mur, 'borte', true);                   // resten av muren blekner, dørbildet står
      settSteg('dor');
      klasse(el.dor, 'halvapen', false);
      klasse(el.dor, 'apen', false);
      nissenSnakker(apneDora);
    }, 2300);
  }

  // Når nissen har snakket, går døra opp: lukket -> halvåpen -> åpen. Så kommer knappen.
  function apneDora() {
    if (!el.harDorbilder) { klasse(el.dor, 'klar', true); return; }
    klasse(el.dor, 'halvapen', true);
    senere(function () { klasse(el.dor, 'apen', true); }, 1300);
    senere(function () { klasse(el.dor, 'klar', true); }, 2600);
  }

  /* ---------- Dørbildet og kjellerkartet ---------- */
  function visDor(medKnapp) {
    stoppTidtakere();
    klasse(el.mur, 'vis', false);
    klasse(el.kjeller, 'vis', false);
    klasse(el.dor, 'vis', true);
    klasse(el.dor, 'klar', !!medKnapp);
    klasse(el.dor, 'halvapen', true);   // gjenopptatt: døra står allerede åpen
    klasse(el.dor, 'apen', true);
    visFullskjerm();
  }

  function gaNed() {
    if (!el.dor.classList.contains('klar')) { return; }
    settSteg('kjeller');
    visKjeller(true);
  }

  function visKjeller(medOvergang) {
    stoppTidtakere();
    klasse(el.mur, 'vis', false);
    visFullskjerm();
    klasse(el.kjeller, 'ferdig', steg === 'ferdig');
    el.kjellerSpor.innerHTML = '';
    if (medOvergang) {
      // Dørbildet glir opp og kjellerkartet kommer nedenfra: vi går ned
      klasse(el.kjeller, 'under', true);
      klasse(el.kjeller, 'vis', true);
      void el.kjeller.offsetWidth;
      klasse(el.dor, 'opp', true);
      klasse(el.kjeller, 'under', false);
      senere(function () {
        klasse(el.dor, 'vis', false);
        klasse(el.dor, 'opp', false);
        tegnKjellerSpor();
      }, 1300);
    } else {
      klasse(el.dor, 'vis', false);
      klasse(el.kjeller, 'vis', true);
      tegnKjellerSpor();
    }
  }

  function tegnKjellerSpor() {
    var d = U.finnDag(24);
    if (!d || !d.kjeller) { return; }
    var sek = U.tegnSporI(el.kjellerSpor, U.rutePunkter(d.kjeller));
    senere(function () {
      if (steg === 'kjeller') { settSteg('ferdig'); }
      klasse(el.kjeller, 'ferdig', true);
    }, Math.round(sek * 1000));
  }

  function mischiefManaged() {
    if (!el.kjeller.classList.contains('ferdig')) { return; }
    stoppTidtakere();
    klasse(el.fullskjerm, 'lukker', true);
    klasse(el.kartlag, 'vis', false);
    U.mischiefManaged();
    senere(skjulAlt, 2600);
  }

  function skjulAlt() {
    stoppTidtakere();
    ['vis', 'lukker'].forEach(function (k) { klasse(el.fullskjerm, k, false); });
    klasse(el.kartlag, 'dekket', false);
    klasse(el.mur, 'vis', false);
    klasse(el.dor, 'vis', false);
    klasse(el.kjeller, 'vis', false);
    klasse(el.kartlag, 'vis', false);
    el.kjellerSpor.innerHTML = '';
  }

  /* ---------- Lukk og åpne iPaden ---------- */
  function synlighet() {
    if (document.hidden) {
      if (U.erApen() && steg === 'kart') { skjultMens = true; settSteg('avspill'); }
    } else if (skjultMens) {
      skjultMens = false;
      if (U.erApen()) { visKartSteg(); }
    }
  }

  /* ---------- Grensesnitt mot app.js ---------- */
  window.LUKE24 = {
    init: function (api) {
      U = api;
      steg = hentSteg();
      byggDom();
      U.lastLyd('lies', 'assets/lies.mp3');
      U.lastLyd('brilliant', 'assets/brilliant.mp3');
      U.lastLyd('nisse', 'assets/nisse.mp3');     // valgfri: uten filen leser iPaden teksten
      document.addEventListener('visibilitychange', synlighet);
      window.addEventListener('pagehide', function () { if (U.erApen() && steg === 'kart') { skjultMens = true; settSteg('avspill'); } });
      window.addEventListener('pageshow', synlighet);
    },
    // Kalles når kartet i luke 24 er åpnet (i stedet for de vanlige fotsporene)
    kartApnet: function () {
      skjulAlt();
      visKartSteg();
      if (steg === 'dor') { senere(function () { visDor(true); }, 1400); }
      else if (steg === 'kjeller' || steg === 'ferdig') { senere(function () { visKjeller(false); }, 1400); }
    },
    nullstill: function () {
      try { window.localStorage.removeItem(NOKKEL); } catch (e) { /* ignorer */ }
      steg = 'kart';
      skjultMens = false;
      if (el.fullskjerm) { skjulAlt(); }
      if (U) { U.oppdaterPanel(); }
    },
    simulerLukkApne: function () {
      if (!U.erApen() || steg !== 'kart') { return false; }
      settSteg('avspill');
      visKartSteg();
      return true;
    },
    hoppTil: function (hvor) {
      if (hvor === 'mur') { settSteg('spor'); skjulAlt(); visKartSteg(); senere(apneMurvisning, 300); }
      else if (hvor === 'dor') { settSteg('dor'); skjulAlt(); visKartSteg(); visDor(true); }
      else if (hvor === 'kjeller') { settSteg('kjeller'); skjulAlt(); visKartSteg(); visKjeller(false); }
    },
    statusTekst: function () { return 'Steg: ' + (NAVN[steg] || steg) + '.'; }
  };
})();
