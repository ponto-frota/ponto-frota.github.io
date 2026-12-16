/* Guarda só a tela no aparelho, para abrir sem internet. Os dados vão direto ao servidor. */
const VER = 'ponto-v3', SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(VER).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('ponto-') && x !== VER).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url);
  if (q.method !== 'GET' || u.hostname === 'script.google.com' || u.hostname.endsWith('googleusercontent.com')) return;
  const guarda = (k, r) => { if (r.ok) { const c = r.clone(); caches.open(VER).then(x => x.put(k, c)); } return r; };
  // abre a versão nova quando a internet responde em até 3 segundos; senão abre a guardada e atualiza por trás
  if (q.mode === 'navigate') e.respondWith((async () => {
    const c = await caches.open(VER), tem = await c.match('./index.html');
    const rede = fetch(u.href, { cache: 'no-cache' }).then(r => { if (r.ok) c.put('./index.html', r.clone()); return r.ok || !tem ? r : tem.clone(); });
    if (!tem) return rede;
    e.waitUntil(rede.catch(() => {}));
    return Promise.race([rede.catch(() => tem.clone()), new Promise(ok => setTimeout(() => ok(tem.clone()), 3000))]);
  })());
  else e.respondWith(caches.match(q).then(h => h || fetch(q).then(r => u.origin === location.origin || /^fonts\.(gstatic|googleapis)\.com$/.test(u.hostname) ? guarda(q, r) : r)));
});
