// Service worker: menyimpan tampilan aplikasi agar cepat dibuka & tetap bisa dibuka saat sinyal lemah.
// Data BH dan foto selalu diambil langsung dari Google (tidak disimpan di sini).
const CACHE = 'jembatan-iv3-v10';
const SHELL = ['./', './index.html', './icon-192.png?v=4', './icon-512.png?v=4',
  'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css',
  'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (u.hostname.endsWith('google.com') || u.hostname.endsWith('googleusercontent.com') || u.hostname.includes('arcgisonline') || u.hostname.includes('openstreetmap')) return;
  // Halaman aplikasi: coba jaringan dulu (agar versi terbaru), jika gagal pakai simpanan.
  if (e.request.mode === 'navigate' || u.pathname.endsWith('.html') || u.pathname.endsWith('manifest.json')) {
    e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return r; })
      .catch(() => caches.match(e.request).then(r => r || caches.match('./index.html'))));
    return;
  }
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => {
    if (res.ok && (u.origin === location.origin || u.hostname === 'cdnjs.cloudflare.com' || u.hostname.includes('fonts.g'))) {
      const c = res.clone(); caches.open(CACHE).then(x => x.put(e.request, c));
    }
    return res;
  })));
});
