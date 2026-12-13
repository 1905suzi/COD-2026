/**
 * COD+ 2026 — Çevrimdışı Ders, Alıştırma & El Kitabı Service Worker
 * İnternet varken güncel dosyaları alır ve önbelleği yeniler (Network-First);
 * internet kesildiğinde Dersler (310 ders), El Kitabı ve Alıştırma Arenasını
 * kesintisiz çevrimdışı çalıştırır.
 */
const CACHE_NAME = 'codplus-offline-v137';
const APP_SHELL_ASSETS = [
  './',
  './index.html',
  './style.css',
  './trUniversities.js',
  './script.js',
  './courseData.js',
  './bookData.js',
  './quizBankData.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(APP_SHELL_ASSETS.map((url) => cache.add(url)))
    )
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // Canlı API çağrılarını (Render / GitHub API / Supabase) asla cache'leme
  if (
    url.hostname.includes('onrender.com') ||
    url.hostname.includes('supabase.co') ||
    url.hostname.includes('api.github.com') ||
    url.hostname.includes('script.google.com')
  ) {
    return;
  }

  // Aynı origin statik dosyalar (HTML, CSS, JS, ders/kitap/quiz verisi): Network-First + Offline Cache Fallback
  if (url.origin === self.location.origin) {
    event.respondWith(
      fetch(req)
        .then((networkRes) => {
          if (networkRes && networkRes.status === 200) {
            const copy = networkRes.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
          }
          return networkRes;
        })
        .catch(() =>
          caches.match(req, { ignoreSearch: true }).then((cached) => cached || caches.match('./index.html'))
        )
    );
  }
});
