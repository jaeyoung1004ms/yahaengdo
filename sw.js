// 온라인이면 항상 최신 파일, 오프라인이면 저장본 사용
const PREFIX = 'yahaengdo-'; // 같은 도메인의 다른 앱 캐시는 건드리지 않음
const CACHE = PREFIX + 'v5';
const FILES = ['./', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png',
  ...['hero_idle', 'hero_run', 'hero_attack', 'hero_hit', 'yacha', 'jangseung', 'heukcheol', 'boar', 'eye', 'lantern', 'foxclone', 'gumiho', 'title_bg_v2', 'prop_lamp', 'prop_lamp_broken', 'prop_cairn', 'prop_pillar', 'prop_rock'].map(n => `./assets/${n}.webp`)];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  if (e.request.headers.has('range') || e.request.url.endsWith('.mp4')) return; // 영상은 구간 요청이라 브라우저에 맡김
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const res = await fetch(e.request, { cache: 'no-cache' });
      if (res.ok) e.waitUntil(cache.put(e.request, res.clone()));
      return res;
    } catch (err) {
      const hit = await cache.match(e.request, { ignoreSearch: true })
        || (e.request.mode === 'navigate' && await cache.match('./'));
      if (hit) return hit;
      throw err;
    }
  })());
});
