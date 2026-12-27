/* ─────────────────────────────────────────
   BEANTIME — OFFLINE SUPPORT
   sw.js

   Keeps a copy of the site on the phone so it opens with no network.

   Releasing: just publish the changed files. There is no version number to
   bump. Each time the app opens online it checks for new files first, and only
   falls back to the saved copy if the network is missing or slow.

   If you add a new file that the app needs offline, list it below.
───────────────────────────────────────── */

'use strict';

const CACHE = 'beantime';

// Always updated together, so the page never mixes old and new code.
const APP_FILES = ['./', 'app.js', 'styles.css'];

// Rarely change. Served from the saved copy, then refreshed for next time.
const ASSET_FILES = [
  'manifest.webmanifest',
  'fonts/dm-sans-400-normal.woff2',
  'fonts/dm-sans-500-normal.woff2',
  'fonts/dm-sans-600-normal.woff2',
  'fonts/dm-mono-300-normal.woff2',
  'fonts/dm-mono-400-normal.woff2',
  'fonts/dm-mono-500-normal.woff2',
  'fonts/dm-serif-display-400-normal.woff2',
  'fonts/dm-serif-display-400-italic.woff2',
  'icons/apple-touch-icon.png',
  'icons/icon-192.png',
];

// How long to wait for the network before opening the saved copy.
const NETWORK_TIMEOUT_MS = 3000;

const toUrl = (path) => new URL(path, self.registration.scope).href;
const HOME_URL = toUrl('./');
const APP_URLS = APP_FILES.map(toUrl);

/* ─── HELPERS ─── */

// 'no-cache' asks the server whether the file changed instead of trusting the
// browser's own cache, which GitHub Pages lets go stale for 10 minutes.
async function fetchFresh(url) {
  const response = await fetch(url, { cache: 'no-cache' });
  if (!response.ok || response.redirected) throw new Error(`Could not fetch ${url}`);
  return response;
}

// All or nothing: rejects if any file fails.
async function fetchAll(urls) {
  return Promise.all(urls.map(async (url) => [url, await fetchFresh(url)]));
}

async function save(entries) {
  const cache = await caches.open(CACHE);
  await Promise.all(entries.map(([url, response]) => cache.put(url, response)));
}

async function fromCache(url) {
  const cache = await caches.open(CACHE);
  return cache.match(url);
}

/* ─── REQUEST HANDLING ─── */

async function openApp(event) {
  const download = fetchAll(APP_URLS).catch(() => null);
  // Let a slow download finish: the browser keeps what it got, so the next
  // open has less to fetch. It isn't saved here, because the page would
  // already be loading the old files.
  event.waitUntil(download);

  const timeout = new Promise((resolve) => setTimeout(resolve, NETWORK_TIMEOUT_MS, null));
  const fresh = await Promise.race([download, timeout]);
  if (fresh) await save(fresh).catch(() => {});

  return (await fromCache(HOME_URL)) || fetch(event.request);
}

async function serveAsset(event, url) {
  const refresh = fetchFresh(url).then((response) => save([[url, response]]));
  event.waitUntil(refresh.catch(() => {}));
  return (await fromCache(url)) || fetch(event.request);
}

/* ─── EVENTS ─── */

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(fetchAll([...APP_URLS, ...ASSET_FILES.map(toUrl)]).then(save));
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;

  url.search = '';
  url.hash = '';

  if (request.mode === 'navigate') {
    if (url.href === HOME_URL || url.href === toUrl('index.html')) {
      event.respondWith(openApp(event));
    }
  } else if (APP_URLS.includes(url.href)) {
    event.respondWith(fromCache(url.href).then((saved) => saved || fetch(request)));
  } else if (ASSET_FILES.map(toUrl).includes(url.href)) {
    event.respondWith(serveAsset(event, url.href));
  }
});
