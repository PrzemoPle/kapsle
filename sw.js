// Tryb offline: najpierw sieć (świeża wersja), a bez internetu kopia z telefonu
const V = 'kapsle-ad6e36d8ec', FILES = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('kapsle-') && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  if (e.request.mode === 'navigate') {
    const net = fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(V).then(x => x.put('./', c)); } return r; });
    const slow = new Promise((_, no) => setTimeout(no, 3000));
    e.respondWith(Promise.race([net, slow]).catch(() => caches.match('./').then(r => r || net)));
  } else e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
