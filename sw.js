// Giữ app mở được khi mất sóng: lưu sẵn các file của app, và lưu ô bản đồ đã từng xem.
const V = 'ksv-v3', TILES = 'ksv-tiles';
const SHELL = ['./', './index.html', './app.js', './manifest.webmanifest', './icon-192.png', './icon-512.png',
  'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css',
  'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => Promise.allSettled(SHELL.map(u => c.add(u)))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && k !== TILES).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.hostname.endsWith('basemaps.cartocdn.com') || u.hostname === 'server.arcgisonline.com') {
    // Ô bản đồ: lấy bản đã lưu trước, chưa có thì tải và lưu lại (chỉ lưu ô đã xem, tối đa ~3000 ô).
    e.respondWith(caches.open(TILES).then(async c => {
      const hit = await c.match(r); if (hit) return hit;
      try {
        const res = await fetch(r);
        if (res.ok) { await c.put(r, res.clone()); if (Math.random() < 0.05) c.keys().then(ks => { if (ks.length > 3000) ks.slice(0, ks.length - 2500).forEach(k => c.delete(k)); }); }
        return res;
      } catch (x) { return new Response('', {status: 504}); }
    }));
    return;
  }
  if (u.origin === location.origin || u.hostname === 'cdnjs.cloudflare.com' || u.hostname.endsWith('gstatic.com') || u.hostname === 'fonts.googleapis.com' || u.hostname === 'cdn.sheetjs.com') {
    // File của app: có mạng thì lấy bản mới nhất, mất mạng thì dùng bản đã lưu.
    const fresh = u.origin === location.origin ? new Request(r, {cache: 'no-cache'}) : r;
    e.respondWith(fetch(fresh).then(res => { if (res.ok) { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); } return res; })
      .catch(() => caches.match(r).then(h => h || caches.match('./index.html'))));
  }
});
