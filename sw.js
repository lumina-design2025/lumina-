/* Lumina Turbo Instant-Boot (0ms SWR + Strict App-Shell-Only Routing) Service Worker (v27) */
const LUMINA_SW_VERSION = 'v27';
const LUMINA_SHELL_CACHE = 'lumina-shell-v27';
const LUMINA_CDN_CACHE = 'lumina-cdn-v27';
let lastShellRevalidateTs = 0;

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      try {
        const cache = await caches.open(LUMINA_SHELL_CACHE);
        const [htmlRes, catRes] = await Promise.allSettled([
          fetch('./index.html', { cache: 'no-cache' }),
          fetch('./catalog.json', { cache: 'no-cache' })
        ]);
        if (htmlRes.status === 'fulfilled' && htmlRes.value && htmlRes.value.ok && htmlRes.value.status === 200) {
          await cache.put('./index.html', htmlRes.value.clone());
          await cache.put('./', htmlRes.value.clone());
        }
        if (catRes.status === 'fulfilled' && catRes.value && catRes.value.ok && catRes.value.status === 200) {
          await cache.put('./catalog.json', catRes.value.clone());
        }
      } catch (e) {}
      await self.skipWaiting();
    })()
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

async function revalidateAppShell(cache, cachedResp, force = false) {
  const now = Date.now();
  if (!force && cachedResp && (now - lastShellRevalidateTs) < 15000) {
    return null;
  }
  lastShellRevalidateTs = now;
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 8000);
    const fresh = await fetch('./index.html', { cache: 'no-cache', signal: ctrl.signal });
    clearTimeout(timer);
    if (!fresh || !fresh.ok || fresh.status !== 200) return null;

    const oldSig = cachedResp
      ? (cachedResp.headers.get('etag') || cachedResp.headers.get('last-modified') || cachedResp.headers.get('content-length') || '')
      : '';
    const newSig = fresh.headers.get('etag') || fresh.headers.get('last-modified') || fresh.headers.get('content-length') || '';

    await cache.put('./index.html', fresh.clone()).catch(() => {});
    await cache.put('./', fresh.clone()).catch(() => {});

    if (cachedResp && oldSig && newSig && oldSig !== newSig) {
      const clientsList = await self.clients.matchAll({ type: 'window', includeUncontrolled: false });
      clientsList.forEach((c) => {
        try { c.postMessage({ type: 'LUMINA_SHELL_UPDATED', version: LUMINA_SW_VERSION }); } catch (e) {}
      });
    }
    return fresh;
  } catch (e) {
    return null;
  }
}

self.addEventListener('message', (event) => {
  if (!event || !event.data) return;
  if (event.data.type === 'LUMINA_PING') {
    const reply = { type: 'LUMINA_PONG', version: LUMINA_SW_VERSION, shellCache: LUMINA_SHELL_CACHE };
    if (event.ports && event.ports[0]) {
      try { event.ports[0].postMessage(reply); } catch (e) {}
    } else if (event.source && typeof event.source.postMessage === 'function') {
      try { event.source.postMessage(reply); } catch (e) {}
    }
    return;
  }
  if (event.data.type !== 'LUMINA_REFRESH_CACHE') return;
  event.waitUntil(
    (async () => {
      try {
        const cache = await caches.open(LUMINA_SHELL_CACHE);
        const cachedShell = (await cache.match('./index.html')) || (await cache.match('./'));
        await Promise.allSettled([
          revalidateAppShell(cache, cachedShell, true),
          fetch('./catalog.json', { cache: 'no-cache' }).then((res) => {
            if (res && res.ok && res.status === 200) {
              return cache.put('./catalog.json', res.clone());
            }
          })
        ]);
      } catch (e) {}
    })()
  );
});

function isAppShellPath(pathname) {
  let scopePath = '/';
  try {
    scopePath = new URL(self.registration.scope).pathname || '/';
  } catch (e) {}
  const scopeNoSlash = scopePath.length > 1 && scopePath.endsWith('/') ? scopePath.slice(0, -1) : scopePath;
  const p = String(pathname || '/');
  return p === scopePath || p === scopeNoSlash || p === (scopePath + 'index.html');
}

function isNavigationOrShell(request, url) {
  if (url.origin !== self.location.origin) return false;
  // CRITICAL iOS FIX: Only match the exact app shell URL; NEVER intercept PDFs/PPTX/MP3/MP4 downloads!
  if (!isAppShellPath(url.pathname)) return false;
  if (request.mode === 'navigate' || request.destination === 'document') return true;
  if (request.destination && request.destination !== 'document') return false;
  const acc = (request.headers && request.headers.get('accept')) || '';
  return acc.includes('text/html');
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

  // Bypass SW entirely during emergency cache reset
  if (url.searchParams.get('reset-cache') === '1') return;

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

  // 1. App Shell (index.html): Instant 0ms Stale-While-Revalidate + 15s background revalidation cooldown
  if (isNavigationOrShell(req, url)) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(LUMINA_SHELL_CACHE);
        const cached = (await cache.match('./index.html')) || (await cache.match('./')) || (await cache.match(req));
        if (cached) {
          event.waitUntil(revalidateAppShell(cache, cached, false));
          return cached;
        }
        const net = await revalidateAppShell(cache, null, true);
        if (net) return net;
        return new Response('Lumina offline cache not ready yet. Please reconnect once.', {
          status: 503,
          headers: { 'Content-Type': 'text/plain; charset=utf-8' }
        });
      })()
    );
    return;
  }

  // 2. Static catalog.json (~15KB): Fast 2s Network-First (ETag no-cache) + Instant Offline Fallback
  if (isCatalogJson(url)) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(LUMINA_SHELL_CACHE);
        try {
          const ctrl = new AbortController();
          const timer = setTimeout(() => ctrl.abort(), 2000);
          const fresh = await fetch(new Request(req.url, { cache: 'no-cache' }), { signal: ctrl.signal });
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
