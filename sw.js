/* =====================================================================
   sw.js – lar kalenderen virke uten internett
   ---------------------------------------------------------------------
   Er iPaden på nett, hentes nyeste versjon av filene, og de lagres.
   Er den uten nett, brukes den lagrede kopien.
   Kommer det nye filer (f.eks. forside_kart.jpg), legg dem i FILER
   og øk tallet i CACHE.
   ===================================================================== */
// Testkopien har eget navn på lageret, så den aldri sletter den ekte kalenderens lager
var PREFIKS = 'ukrutt-test24-';
var CACHE = PREFIKS + 'v12';
var FILER = ['./', 'index.html', 'style.css', 'app.js', 'config.js', 'jul24.js', 'luke24.js', 'assets/leilighet_kart.png', 'assets/husnisse.png', 'assets/mischief.mp3', 'assets/nogood.mp3',
  'assets/lies.mp3', 'assets/brilliant.mp3', 'assets/kjellerkart.jpg', 'assets/dor_bakgrunn.jpg', 'assets/dor_lukket.jpg', 'assets/dor_halvapen.jpg', 'assets/dor_apen.jpg', 'assets/nisse.mp3',
  'assets/gnom.webp'];
var VENT_MS = 4000;  // så lenge vi venter på nettet før lagret kopi brukes

// Lagre filene første gang. En fil som mangler, stopper ikke de andre.
self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      return Promise.all(FILER.map(function (f) {
        return c.add(new Request(f, { cache: 'reload' })).catch(function () {});
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

// Rydd bort testkopiens gamle lagre (bare dem) og ta over siden med en gang
self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (navn) {
      return Promise.all(navn.filter(function (n) { return n.indexOf(PREFIKS) === 0 && n !== CACHE; })
        .map(function (n) { return caches.delete(n); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) { return; }
  e.respondWith(nettForst(req));
});

// Nett først, lagret kopi hvis nettet mangler eller bruker for lang tid
function nettForst(req) {
  return new Promise(function (resolve) {
    var ferdig = false;
    function svar(r) { if (!ferdig && r) { ferdig = true; resolve(r); } }

    var timer = setTimeout(function () { fraLager(req).then(svar); }, VENT_MS);

    var hent = req.mode === 'navigate' ? fetch(req) : fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' });
    hent.then(function (r) {
      if (r && r.ok && r.type === 'basic') {
        var kopi = r.clone();
        caches.open(CACHE).then(function (c) { c.put(req, kopi); });
      }
      clearTimeout(timer);
      svar(rensRedirect(r));
    }).catch(function () {
      clearTimeout(timer);
      fraLager(req).then(function (r) { svar(r || Response.error()); });
    });
  });
}

function fraLager(req) {
  return caches.match(req, { ignoreSearch: true }).then(function (r) {
    if (r) { return r; }
    if (req.mode === 'navigate') { return caches.match('index.html'); }
    return undefined;
  });
}

// Safari godtar ikke omdirigerte svar på sidebesøk fra en service worker
function rensRedirect(r) {
  if (!r || !r.redirected) { return r; }
  return r.blob().then(function (b) {
    return new Response(b, { status: r.status, statusText: r.statusText, headers: r.headers });
  });
}
