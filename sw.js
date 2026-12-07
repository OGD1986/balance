const prefix = 'balance-v3-' + self.registration.scope;
const cacheName = prefix + '-2';
const shell = ['./', './index.html', './app.js', './manifest.webmanifest', './icon-192.png', './icon-512.png'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(shell)));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith(prefix) && key !== cacheName).map(key => caches.delete(key))
  )));
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const urls = shell.map(path => new URL(path, self.registration.scope).href);
  const url = new URL(event.request.url);
  if (event.request.mode === 'navigate') url.search = '';
  if (!urls.includes(url.href)) return;
  event.respondWith(caches.open(cacheName).then(async cache =>
    await cache.match(url.href) || fetch(event.request)
  ));
});
