/* KidiKode — service worker: aplikasi tetap bisa dibuka tanpa internet setelah kunjungan pertama. */
const VERSI = 'kidikode-v13';
const INTI = [
  './', 'index.html', 'manifest.webmanifest',
  'css/warna.css', 'css/app.css', 'css/tampilan.css',
  'js/pengaturan.js', 'js/ikon.js', 'js/latar.js', 'js/misi-dunia1.js', 'js/misi-dunia2.js', 'js/blok.js', 'js/suara.js', 'js/mesin.js', 'js/panggung.js', 'js/app.js', 'js/liburan.js', 'js/laporan.js',
  'js/mesin2.js', 'js/blok2.js', 'js/misi-menengah1.js', 'js/misi-menengah2.js', 'js/misi-atas1.js', 'js/misi-atas2.js',
  'aset/logo/logo-a-piko.svg', 'aset/ikon/ikon-192.png', 'aset/ikon/ikon-512.png', 'aset/ikon/ikon-512.svg',
  'aset/maskot/piko-netral.svg', 'aset/maskot/piko-senang.svg', 'aset/maskot/piko-bingung.svg',
  'aset/maskot/piko-semangat.svg', 'aset/maskot/piko-petak.svg', 'aset/maskot/piko-ngantuk.svg',
  'aset/maskot/cilo-kancil.svg', 'aset/maskot/gabo-orangutan.svg'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSI).then(function (c) { return c.addAll(INTI); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (k) {
    return Promise.all(k.filter(function (n) { return n !== VERSI; }).map(function (n) { return caches.delete(n); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  const luar = url.origin !== location.origin;
  if (luar) {
    // Blockly dan huruf dari CDN: ambil dari simpanan dulu (versinya dikunci)
    e.respondWith(caches.match(e.request).then(function (ada) {
      return ada || fetch(e.request).then(function (r) {
        if (r.ok || r.type === 'opaque') { const salin = r.clone(); caches.open(VERSI).then(function (c) { c.put(e.request, salin); }); }
        return r;
      });
    }));
    return;
  }
  // File aplikasi: coba jaringan dulu supaya perubahan langsung terlihat, simpanan sebagai cadangan
  e.respondWith(fetch(e.request).then(function (r) {
    const salin = r.clone();
    caches.open(VERSI).then(function (c) { c.put(e.request, salin); });
    return r;
  }).catch(function () { return caches.match(e.request, { ignoreSearch: true }); }));
});
