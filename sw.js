// Service worker: werkt offline. Verhoog VERSION bij elke wijziging aan de app-bestanden.
const VERSION = 'training-v88';
const ASSETS = ['./', 'index.html', 'styles.css', 'app.js', 'stats.js', 'cal.js', 'demo.js', 'muscles.js', 'manifest.webmanifest',
  'sync.js', 'firebase-config.js', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Eerst netwerk (zodat updates meteen binnenkomen), bij geen verbinding uit de cache.
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const same = new URL(req.url).origin === location.origin;
  // Google Agenda en aanmelden: nooit uit de cache beantwoorden
  if (!same && !req.url.startsWith('https://fonts.')) return;
  // Eigen bestanden altijd bij de server nakijken (geen verouderde kopie uit de browsercache)
  e.respondWith(
    (same ? fetch(req.url, {cache: 'no-cache', credentials: 'same-origin'}) : fetch(req)).then(res => {
      if (res.ok && (new URL(req.url).origin === location.origin || req.url.startsWith('https://fonts.'))) {
        const copy = res.clone();
        caches.open(VERSION).then(c => c.put(req, copy));
      }
      return res;
    }).catch(() => caches.match(req, {ignoreSearch: true}).then(r => r || caches.match('index.html')))
  );
});
