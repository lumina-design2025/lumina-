// Lumina Service Worker (v30) — Split App Shell Precache & Version-Safe Cache
const SW_VERSION = 'v30';
const SHELL_CACHE = 'lumina-shell-v30';
const APP_VER = 'v38';

const SHELL_URLS = [
  './',
  './index.html',
  './styles.css?v=' + APP_VER,
  './app-core.js?v=' + APP_VER,
  './app-quiz.js?v=' + APP_VER,
  './app-media.js?v=' + APP_VER,
  './app-tools.js?v=' + APP_VER,
  './app-i18n-en.js?v=' + APP_VER
];

const SHELL_FILENAMES = new Set([
  '',
  'index.html',
  'styles.css',
  'app-core.js',
  'app-quiz.js',
  'app-media.js',
  'app-tools.js',
  'app-i18n-en.js'
]);

function getScopeBasePath() {
  try {
    const base = new URL('./', self.registration.scope).pathname;
    return base.endsWith('/') ? base : base + '/';
  } catch (e) {
    return '/';
  }
}

function isShellRequest(url) {
  if (url.origin !== self.location.origin) return false;
  const basePath = getScopeBasePath();
  if (!url.pathname.startsWith(basePath)) return false;
  const rel = url.pathname.slice(basePath.length);
  if (rel.includes('/')) return false;
  return SHELL_FILENAMES.has(rel);
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    try {
      const cache = await caches.open(SHELL_CACHE);
      await Promise.all(SHELL_URLS.map(async (u) => {
        try {
          const req = new Request(u, { cache: 'reload' });
          const res = await fetch(req);
          if (res && res.ok) await cache.put(u, res.clone());
        } catch (e) {}
      }));
    } catch (e) {}
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    try {
      const keys = await caches.keys();
      await Promise.all(keys.map((k) => (k !== SHELL_CACHE ? caches.delete(k) : Promise.resolve())));
    } catch (e) {}
    await self.clients.claim();
  })());
});

self.addEventListener('message', (event) => {
  const data = event && event.data ? event.data : null;
  if (!data || !data.type) return;

  if (data.type === 'LUMINA_PING') {
    const reply = { version: SW_VERSION, cache: SHELL_CACHE, appVersion: APP_VER };
    if (event.ports && event.ports[0]) {
      event.ports[0].postMessage(reply);
    } else if (event.source && event.source.postMessage) {
      event.source.postMessage(reply);
    }
    return;
  }

  if (data.type === 'LUMINA_REFRESH_CACHE') {
    event.waitUntil((async () => {
      try {
        const cache = await caches.open(SHELL_CACHE);
        let changed = false;
        const prevIndex = await cache.match('./index.html', { ignoreSearch: true });
        const prevText = prevIndex ? await prevIndex.text().catch(() => '') : '';

        await Promise.all(SHELL_URLS.map(async (u) => {
          try {
            const res = await fetch(new Request(u, { cache: 'no-cache' }));
            if (res && res.ok) {
              if (u === './index.html') {
                const nextText = await res.clone().text().catch(() => '');
                if (prevText && nextText && nextText !== prevText) changed = true;
              }
              await cache.put(u, res.clone());
            }
          } catch (e) {}
        }));

        if (changed) {
          const clientsList = await self.clients.matchAll({ type: 'window' });
          clientsList.forEach((client) => {
            try { client.postMessage({ type: 'LUMINA_SHELL_UPDATED', version: SW_VERSION }); } catch (e) {}
          });
        }
      } catch (e) {}
    })());
  }
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (!req || req.method !== 'GET') return;
  if (req.headers && req.headers.has('range')) return;

  let url;
  try { url = new URL(req.url); } catch (e) { return; }

  if (!isShellRequest(url)) return;

  const isNavDoc = req.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('/index.html');

  event.respondWith((async () => {
    const cache = await caches.open(SHELL_CACHE);
    const cached = isNavDoc
      ? await cache.match(req, { ignoreSearch: true })
      : await cache.match(req);

    const netFetch = fetch(req).then(async (res) => {
      if (res && res.ok && res.type === 'basic') {
        try { await cache.put(req, res.clone()); } catch (e) {}
      }
      return res;
    }).catch(() => null);

    if (cached) {
      event.waitUntil(netFetch);
      return cached;
    }

    const fresh = await netFetch;
    if (fresh) return fresh;

    if (isNavDoc) {
      const fallback = await cache.match('./index.html', { ignoreSearch: true });
      if (fallback) return fallback;
    } else {
      const offlineAssetFallback = await cache.match(req, { ignoreSearch: true });
      if (offlineAssetFallback) return offlineAssetFallback;
    }
    return new Response('Offline', { status: 503, statusText: 'Offline' });
  })());
});
