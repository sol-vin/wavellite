// =============================================================================
// Wavellite Cross-Origin Isolation Service Worker (`coi-serviceworker.js`)
// =============================================================================
// Enables `SharedArrayBuffer` & `Atomics.wait` on static GitHub Pages and local
// HTTP servers by injecting `Cross-Origin-Opener-Policy: same-origin` and
// `Cross-Origin-Embedder-Policy: credentialless` (or `require-corp` on Safari)
// on same-origin navigation responses.
// =============================================================================
'use strict';

if (typeof window === 'undefined') {
  self.addEventListener('install', () => self.skipWaiting());
  self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

  self.addEventListener('fetch', (event) => {
    const req = event.request;
    if (req.cache === 'only-if-cached' && req.mode !== 'same-origin') {
      return;
    }

    event.respondWith(
      fetch(req).then((response) => {
        if (!response || response.status === 0 || response.type === 'opaque') {
          return response;
        }
        const headers = new Headers(response.headers);
        const ua = (self.navigator && self.navigator.userAgent) || '';
        const isSafari = /Safari/.test(ua) && !/Chrome|Chromium|CriOS|Edg|Firefox|FxiOS/.test(ua);
        headers.set('Cross-Origin-Opener-Policy', 'same-origin');
        headers.set('Cross-Origin-Embedder-Policy', isSafari ? 'require-corp' : 'credentialless');
        headers.set('Cross-Origin-Resource-Policy', 'cross-origin');

        return new Response(response.body, {
          status: response.status,
          statusText: response.statusText,
          headers,
        });
      })
    );
  });
} else {
  (function registerCoiServiceWorker() {
    if (window.crossOriginIsolated) {
      try { sessionStorage.removeItem('wavellite_coi_reloaded'); } catch (_) {}
      return;
    }
    if (!window.isSecureContext || !('serviceWorker' in navigator)) return;

    let alreadyReloaded = false;
    try {
      alreadyReloaded = sessionStorage.getItem('wavellite_coi_reloaded') === '1';
    } catch (_) {}

    if (!alreadyReloaded) {
      window.__wavelliteCoiPromise = new Promise((resolve) => {
        const fallbackTimer = setTimeout(resolve, 1200);

        const triggerReloadOnce = () => {
          if (window.crossOriginIsolated) {
            clearTimeout(fallbackTimer);
            resolve();
            return;
          }
          try {
            if (sessionStorage.getItem('wavellite_coi_reloaded') === '1') {
              clearTimeout(fallbackTimer);
              resolve();
              return;
            }
            sessionStorage.setItem('wavellite_coi_reloaded', '1');
          } catch (_) {}
          window.location.reload();
        };

        navigator.serviceWorker.addEventListener('controllerchange', triggerReloadOnce);

        navigator.serviceWorker
          .register(new URL('./coi-serviceworker.js', window.location.href).href)
          .then((reg) => {
            if (reg.active && !navigator.serviceWorker.controller) {
              triggerReloadOnce();
              return;
            }
            const trackInstalling = (sw) => {
              if (!sw) return;
              sw.addEventListener('statechange', () => {
                if (sw.state === 'activated') {
                  triggerReloadOnce();
                }
              });
            };
            if (reg.installing || reg.waiting) {
              trackInstalling(reg.installing || reg.waiting);
            }
            reg.addEventListener('updatefound', () => trackInstalling(reg.installing));
          })
          .catch((err) => {
            console.warn('[WavelliteCOI] Service worker registration skipped:', err);
            clearTimeout(fallbackTimer);
            resolve();
          });
      });
    }
  })();
}
