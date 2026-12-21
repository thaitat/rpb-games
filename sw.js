// Service worker: เก็บไฟล์แอปไว้ในเครื่องเพื่อเปิดได้แม้สัญญาณไม่ดี
// เมื่อแก้ไขไฟล์แล้วอัปโหลดใหม่ ให้เปลี่ยนเลขเวอร์ชันด้านล่าง
const CACHE = 'rpb-games-v1';
const FILES = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  // ไม่แคชข้อมูลผลการแข่งขัน (Google Apps Script) และคำขอจากเว็บอื่น
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  // ไฟล์แอป: ใช้จากเน็ตก่อน ถ้าออฟไลน์ค่อยใช้จากแคช
  e.respondWith(
    fetch(e.request)
      .then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; })
      .catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
  );
});
