// Giữ app mở được khi mất sóng: lưu sẵn các file của app, và lưu ô bản đồ đã từng xem.
const V = 'ksv-v12', TILES = 'ksv-tiles3', MAX_TILES = 800;
const SHELL = ['./', './index.html', './app.js', './manifest.webmanifest', './icon-192.png', './icon-512.png', './xlsx.full.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css',
  'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => Promise.allSettled(SHELL.map(u => c.add(u.startsWith('http') ? u : new Request(u, {cache: 'reload'}))))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && k !== TILES).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

// Bỏ phần đuôi Zalo/Facebook tự thêm vào link (?zarsrc=..., ?fbclid=...) để khỏi lưu trùng.
function clean(u){ const x = new URL(u); ['zarsrc','utm_source','utm_medium','utm_campaign','fbclid','gidzl'].forEach(k => x.searchParams.delete(k)); return x.href; }
// Chờ mạng tối đa ms mili giây; quá thì coi như mất sóng (sóng chập chờn không làm app treo).
function withTimeout(p, ms){ return Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('timeout')), ms))]); }

self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.hostname === 'server.arcgisonline.com') {
    // Ô bản đồ: lấy bản đã lưu trước, chưa có thì tải và lưu lại (chỉ lưu ô đã xem, tối đa ~800 ô ≈ 15–25 MB).
    e.respondWith(caches.open(TILES).then(async c => {
      const hit = await c.match(r); if (hit) return hit;
      try {
        const res = await fetch(r);
        if (res.ok) { await c.put(r, res.clone()); if (Math.random() < 0.05) c.keys().then(ks => { if (ks.length > MAX_TILES) ks.slice(0, ks.length - Math.round(MAX_TILES * 0.8)).forEach(k => c.delete(k)); }); }
        return res;
      } catch (x) { return new Response('', {status: 504}); }
    }));
    return;
  }
  const own = u.origin === location.origin;
  if (own || u.hostname === 'cdnjs.cloudflare.com' || u.hostname.endsWith('gstatic.com') || u.hostname === 'fonts.googleapis.com') {
    // File của app: có mạng thì lấy bản mới nhất (chờ tối đa 3 giây), không được thì dùng bản đã lưu.
    // Thư viện ngoài (cdnjs, font) không đổi theo thời gian nên lấy bản đã lưu trước cho nhanh.
    const key = own ? clean(r.url) : r.url;
    const net = () => fetch(own ? new Request(key, {cache: 'no-cache', credentials: 'same-origin'}) : r)
      .then(res => { if (res.ok) { const cp = res.clone(); caches.open(V).then(c => c.put(key, cp)); } return res; });
    const saved = () => caches.match(key, {ignoreVary: true});
    const fallback = () => saved().then(h => h || (r.mode === 'navigate' ? caches.match('./index.html') : new Response('', {status: 504})));
    if (!own) { e.respondWith(saved().then(h => h || net().catch(fallback))); return; }
    e.respondWith(saved().then(h => h ? withTimeout(net(), 3000).catch(() => h) : net().catch(fallback)));
  }
});
