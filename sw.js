/* Guarda só a tela no aparelho, para abrir sem internet. Os dados vão direto ao servidor. */
const VER = 'ponto-v2', SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(VER).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('ponto-') && x !== VER).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url);
  if (q.method !== 'GET' || u.hostname === 'script.google.com' || u.hostname.endsWith('googleusercontent.com')) return;
  const guarda = (k, r) => { if (r.ok) { const c = r.clone(); caches.open(VER).then(x => x.put(k, c)); } return r; };
  if (q.mode === 'navigate') e.respondWith(fetch(u.href, { cache: 'no-cache' }).then(r => guarda('./index.html', r)).catch(() => caches.match('./index.html')));
  else e.respondWith(caches.match(q).then(h => h || fetch(q).then(r => u.origin === location.origin || /^fonts\.(gstatic|googleapis)\.com$/.test(u.hostname) ? guarda(q, r) : r)));
});
