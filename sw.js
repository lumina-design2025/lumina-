/* Lumina Offline & Auto-Fresh Service Worker (v22) */
const LUMINA_SHELL_CACHE = 'lumina-shell-v22';
const LUMINA_CDN_CACHE = 'lumina-cdn-v22';
const SHELL_URLS = ['./', './index.html'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(LUMINA_SHELL_CACHE)
      .then((cache) => cache.addAll(SHELL_URLS).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k !== LUMINA_SHELL_CACHE && k !== LUMINA_CDN_CACHE)
          .map((k) => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (!event || !event.data || event.data.type !== 'LUMINA_REFRESH_CACHE') return;
  event.waitUntil(
    (async () => {
      try {
        const cache = await caches.open(LUMINA_SHELL_CACHE);
        const bust = Date.now();
        const [freshHtml, freshCat] = await Promise.allSettled([
          fetch(`./index.html?t=${bust}`, { cache: 'no-store' }),
          fetch(`./catalog.json?t=${bust}`, { cache: 'no-store' })
        ]);
        if (freshHtml.status === 'fulfilled' && freshHtml.value && freshHtml.value.ok) {
          await cache.put('./index.html', freshHtml.value.clone()).catch(() => {});
          await cache.put('./', freshHtml.value.clone()).catch(() => {});
        }
        if (freshCat.status === 'fulfilled' && freshCat.value && freshCat.value.ok) {
          await cache.put('./catalog.json', freshCat.value.clone()).catch(() => {});
        }
      } catch (e) {}
    })()
  );
});

function isNavigationOrShell(request, url) {
  if (request.mode === 'navigate') return true;
  if (url.origin === self.location.origin) {
    const p = url.pathname;
    return p.endsWith('/') || p.endsWith('/index.html');
  }
  return false;
}

function isCatalogJson(url) {
  return url.origin === self.location.origin && url.pathname.endsWith('/catalog.json');
}

function isCacheableStaticCdn(url) {
  const host = url.hostname;
  if (host === 'fonts.googleapis.com' || host === 'fonts.gstatic.com') return true;
  if (host === 'cdn.jsdelivr.net' && url.pathname.startsWith('/npm/pdfjs-dist@')) return true;
  if (host === 'cdnjs.cloudflare.com' && url.pathname.startsWith('/ajax/libs/pdf.js/')) return true;
  return false;
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (!req || req.method !== 'GET') return;

  let url;
  try {
    url = new URL(req.url);
  } catch (e) {
    return;
  }

  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  // Never intercept GitHub API, Raw GitHub, jsDelivr file tree, GTM, or external viewers
  if (
    url.hostname === 'api.github.com' ||
    url.hostname === 'raw.githubusercontent.com' ||
    url.hostname === 'data.jsdelivr.com' ||
    url.hostname === 'www.googletagmanager.com' ||
    url.hostname === 'view.officeapps.live.com'
  ) {
    return;
  }

  // 1. App Shell (index.html): Network-First (no-store so updates arrive immediately) + Cache Fallback (100% offline boot)
  if (isNavigationOrShell(req, url)) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(LUMINA_SHELL_CACHE);
        try {
          const ctrl = new AbortController();
          const timer = setTimeout(() => ctrl.abort(), 5000);
          const fresh = await fetch(new Request(req.url, { cache: 'no-store' }), { signal: ctrl.signal });
          clearTimeout(timer);
          if (fresh && fresh.ok && fresh.status === 200) {
            cache.put('./index.html', fresh.clone()).catch(() => {});
            cache.put('./', fresh.clone()).catch(() => {});
            return fresh;
          }
        } catch (e) {}
        const cached = (await cache.match('./index.html')) || (await cache.match('./')) || (await cache.match(req));
        if (cached) return cached;
        return new Response('Lumina offline cache not ready yet. Please reconnect once.', {
          status: 503,
          headers: { 'Content-Type': 'text/plain; charset=utf-8' }
        });
      })()
    );
    return;
  }

  // 2. Static catalog.json: Network-First (no-store) so new lectures appear immediately, with offline cache fallback
  if (isCatalogJson(url)) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(LUMINA_SHELL_CACHE);
        try {
          const ctrl = new AbortController();
          const timer = setTimeout(() => ctrl.abort(), 5000);
          const fresh = await fetch(new Request(req.url, { cache: 'no-store' }), { signal: ctrl.signal });
          clearTimeout(timer);
          if (fresh && fresh.ok && fresh.status === 200) {
            cache.put('./catalog.json', fresh.clone()).catch(() => {});
            return fresh;
          }
        } catch (e) {}
        const cached = await cache.match('./catalog.json');
        return cached || new Response('', { status: 404 });
      })()
    );
    return;
  }

  // 3. PDF.js engine, worker, cmaps & fonts: Cache-First with background refresh so offline PDFs work without internet
  if (isCacheableStaticCdn(url)) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(LUMINA_CDN_CACHE);
        const cached = await cache.match(req);
        const fetchPromise = fetch(req).then((res) => {
          if (res && (res.ok || res.type === 'opaque')) {
            cache.put(req, res.clone()).catch(() => {});
          }
          return res;
        }).catch(() => null);
        if (cached) {
          event.waitUntil(fetchPromise);
          return cached;
        }
        const net = await fetchPromise;
        return net || new Response('', { status: 504 });
      })()
    );
  }
});
