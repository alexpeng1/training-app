// Lets the app open without a connection. Only handles the app's own files; requests to Hevy are never stored here.
const CACHE = 'training-8317bc2f38', SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
// other apps on the same site keep their own caches, so only old training- ones are cleared
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('training-') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url);
  if (q.method !== 'GET' || u.origin !== location.origin || u.pathname.includes('/v1/')) return;
  if (q.mode !== 'navigate') { e.respondWith(caches.match(q).then(r => r || fetch(q))); return; }
  // the page: newest copy if it arrives within 3 seconds, otherwise the saved one
  const net = fetch(q).then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put('index.html', copy)); } return r; });
  const saved = () => caches.match('index.html');
  e.respondWith(Promise.race([net, new Promise((_, no) => setTimeout(no, 3000))]).catch(async () => (await saved()) || net));
});
