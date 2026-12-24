/* Self Attendance Simple v4.0 — Offline-First Service Worker */
const CACHE_NAME = 'self-attendance-simple-v4';
const APP_SHELL = ['./', './index.html', './manifest.json', './icon.svg', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(APP_SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (u.protocol !== 'http:' && u.protocol !== 'https:') return;
  if (u.origin !== self.location.origin) return;
  if (u.hostname.includes('script.google.com') || u.hostname.includes('script.googleusercontent.com')) return;
  if (req.mode === 'navigate') {
    e.respondWith(caches.match('./index.html', { ignoreSearch: true }).then(cached => {
      const net = fetch(req).then(resp => {
        if (resp && resp.status === 200) { const cp = resp.clone(); caches.open(CACHE_NAME).then(c => c.put('./index.html', cp)); }
        return resp;
      }).catch(() => cached || caches.match('./'));
      return cached || net;
    }));
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(cached => {
    const net = fetch(req).then(resp => {
      if (resp && resp.status === 200 && resp.type === 'basic') { const cp = resp.clone(); caches.open(CACHE_NAME).then(c => c.put(req, cp)); }
      return resp;
    }).catch(() => cached);
    return cached || net;
  }));
});
