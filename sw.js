const CACHE = 'olp-1.0.25'; // bump together with APP_VERSION in config.js
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'styles.css',
  ...'app config util dates store sync audio quotes monster walker calpure calimport lifepure vault uikit habits journal goals board life gratitude listpure lists partspure syncpure breathpure calm peek repeatpure todaypure scalepure home planner pomodoro editors settings more welcome'.split(' ').map(n => n + '.js'),
  ...['180', '192', '512'].map(n => `icon-${n}.png`)];

self.addEventListener('install', e => e.waitUntil(caches.open(CACHE)
  .then(c => Promise.allSettled(SHELL.map(u => c.add(new Request(u, { cache: 'reload' })))))
  .then(() => self.skipWaiting())));

self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k.startsWith('olp-') && k !== CACHE).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));

self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  const font = ['fonts.googleapis.com', 'fonts.gstatic.com'].includes(url.hostname);
  if (req.method !== 'GET' || (url.origin !== location.origin && !font)) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(req, { ignoreSearch: !font });
    if (hit && font) return hit;
    const net = fetch(req, font ? undefined : { cache: 'no-cache' }).then(res => {
      if (res.ok || res.type === 'opaque') c.put(req, res.clone());
      return res;
    });
    if (!hit) return net;
    e.waitUntil(net.catch(() => {}));
    return hit;
  }));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true })
    .then(list => list[0] ? list[0].focus() : self.clients.openWindow('./#/focus')));
});
