/* K-Pass — public PWA service worker
   Pre-caches the app shell (HTML, icons, manifest) and keeps a copy of font CDN responses.
   The page logic is untouched; a new deploy only needs this file's VERSION bumped. */
'use strict';

const VERSION = 'kpass-v2';
const SHELL = VERSION + '-shell';
const RUNTIME = VERSION + '-runtime';

const SHELL_FILES = [
  './',
  'index.html',
  'manifest.json',
  'icon-192.png',
  'icon-512.png',
  'apple-touch-icon.png',
  'og.png'
];

const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com', 'cdn.jsdelivr.net'];

self.addEventListener('install', function (event) {
  event.waitUntil((async function () {
    const cache = await caches.open(SHELL);
    await Promise.all(SHELL_FILES.map(function (url) {
      return cache.add(new Request(url, { cache: 'reload' })).catch(function () {});
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', function (event) {
  event.waitUntil((async function () {
    const keys = await caches.keys();
    await Promise.all(keys.map(function (key) {
      if (key.indexOf('kpass-') === 0 && key !== SHELL && key !== RUNTIME) return caches.delete(key);
      return null;
    }));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', function (event) {
  const request = event.request;
  if (request.method !== 'GET') return;

  let url;
  try { url = new URL(request.url); } catch (e) { return; }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  // 1) Navigations: network first, cached shell when offline
  if (request.mode === 'navigate') {
    event.respondWith((async function () {
      const cache = await caches.open(SHELL);
      try {
        const fresh = await fetch(request);
        if (fresh && fresh.ok) cache.put('index.html', fresh.clone());
        return fresh;
      } catch (e) {
        return (await cache.match('index.html')) || (await cache.match('./')) || Response.error();
      }
    })());
    return;
  }

  // 2) Same-origin files: serve from cache, refresh in the background
  if (url.origin === self.location.origin) {
    event.respondWith((async function () {
      const cache = await caches.open(SHELL);
      const hit = await cache.match(request, { ignoreSearch: true });
      const refresh = fetch(request).then(function (response) {
        if (response && response.ok) cache.put(request, response.clone());
        return response;
      }).catch(function () { return null; });
      return hit || (await refresh) || Response.error();
    })());
    return;
  }

  // 3) Fonts and CDN styles: one visit is enough to keep the same type offline
  if (FONT_HOSTS.indexOf(url.hostname) !== -1) {
    event.respondWith((async function () {
      const cache = await caches.open(RUNTIME);
      const hit = await cache.match(request);
      if (hit) {
        fetch(request).then(function (response) {
          if (response && (response.ok || response.type === 'opaque')) cache.put(request, response.clone());
        }).catch(function () {});
        return hit;
      }
      try {
        const response = await fetch(request);
        if (response && (response.ok || response.type === 'opaque')) cache.put(request, response.clone());
        return response;
      } catch (e) {
        return Response.error();
      }
    })());
  }
});
