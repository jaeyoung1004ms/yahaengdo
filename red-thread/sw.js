// 한 번 열면 전부 기기에 담아 둔다
const V = 'red-thread-ef29569d85', FILES = ['./', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('red-thread-') && n !== V).map(n => caches.delete(n)))).then(() => self.clients.claim())));
const keep = async (req, key) => { const r = await fetch(req, { cache: 'no-cache' }); if (r.ok) await (await caches.open(V)).put(key, r.clone()); return r; };
self.addEventListener('fetch', e => { // 인터넷이 되면 최신, 느리거나 끊기면 담아 둔 것
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  const nav = e.request.mode === 'navigate', key = nav ? './' : e.request, net = keep(nav ? './' : e.request, key); e.waitUntil(net.catch(() => {}));
  e.respondWith((async () => { const hit = await (await caches.open(V)).match(key, { ignoreSearch: true }); if (!hit) return net; if (!nav) { net.catch(() => {}); return hit; }
    return Promise.race([net.then(r => r.ok ? r : hit).catch(() => hit), new Promise(r => setTimeout(() => r(hit), 2500))]); })());
});
