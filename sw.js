/* Always asks the website first, so updates show at once. The saved copy is used only when offline.
   Student and payment data in this demo are samples kept in the browser. */
const C = 'raizo-demo-1';
const BASE = new URL('./', self.location).pathname;
self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => c.addAll(['./', 'my/', 'api.js', 'pwa.js', 'demo.js', 'icons/app-192.png'].map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('raizo-demo-') && n !== C).map(n => caches.delete(n)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(BASE) || u.pathname.endsWith('.php')) return;
  const key = u.origin + u.pathname.replace(/index\.html$/, '');
  e.respondWith((async () => {
    try {
      const r = await fetch(e.request, { cache: 'no-cache' });
      if (r.ok && !r.redirected && r.type === 'basic') { const copy = r.clone(); e.waitUntil(caches.open(C).then(c => c.put(key, copy)).catch(() => {})); }
      return r;
    } catch (x) {
      const m = await (await caches.open(C)).match(key);
      if (m) return m;
      throw x;
    }
  })());
});
