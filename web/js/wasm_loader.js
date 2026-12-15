// Streaming `.wasm.gz` downloader + `DecompressionStream('gzip')` + `CacheStorage`
// persistence layer designed for GitHub Pages (bypasses Fastly's 10 MB gzip limit).

const CACHE_NAME = 'wavellite-wasm-v1';

async function fetchWithProgress(url, expectedBytes, onProgress) {
  const resp = await fetch(url, { cache: 'no-cache' });
  if (!resp.ok) {
    throw new Error(`HTTP ${resp.status} fetching ${url}`);
  }
  const total = parseInt(resp.headers.get('content-length') || '0', 10) || expectedBytes || 0;
  if (!resp.body || typeof onProgress !== 'function') {
    const ab = await resp.arrayBuffer();
    if (onProgress) onProgress(ab.byteLength, ab.byteLength);
    return new Uint8Array(ab);
  }

  const reader = resp.body.getReader();
  const chunks = [];
  let loaded = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    loaded += value.byteLength;
    onProgress(loaded, total);
  }

  const out = new Uint8Array(loaded);
  let offset = 0;
  for (const c of chunks) {
    out.set(c, offset);
    offset += c.byteLength;
  }
  return out;
}

async function gunzipBytes(gzBytes) {
  // Check gzip magic header 0x1f 0x8b (in case a server already decoded Content-Encoding)
  if (gzBytes.byteLength >= 4 && gzBytes[0] === 0x00 && gzBytes[1] === 0x61 && gzBytes[2] === 0x73 && gzBytes[3] === 0x6d) {
    return gzBytes;
  }
  const ds = new DecompressionStream('gzip');
  const writer = ds.writable.getWriter();
  writer.write(gzBytes);
  writer.close();
  const ab = await new Response(ds.readable).arrayBuffer();
  return new Uint8Array(ab);
}

export async function loadCompilerWasmBytes(baseUrl, onStatus) {
  let manifest = {
    sha256: 'dev',
    rawBytes: 0,
    gzBytes: 0,
    hasGzip: true,
    crystalVersion: '1.23.0-dev',
    llvmVersion: '24.0.0',
  };

  try {
    const mResp = await fetch(new URL('wasm/wasm_manifest.json', baseUrl).href, { cache: 'no-store' });
    if (mResp.ok) {
      manifest = Object.assign(manifest, await mResp.json());
    }
  } catch (_) {}

  const cacheKeyUrl = new URL(`/__wavellite_cache__/compiler-${manifest.sha256}.wasm`, baseUrl).href;
  const canCache = typeof caches !== 'undefined' && manifest.sha256 && manifest.sha256 !== 'dev';

  if (canCache) {
    try {
      const cache = await caches.open(CACHE_NAME);
      const hit = await cache.match(cacheKeyUrl);
      if (hit) {
        if (onStatus) onStatus('Loading cached WebAssembly compiler...', 100);
        const ab = await hit.arrayBuffer();
        if (ab.byteLength > 1024 && new Uint8Array(ab, 0, 4)[0] === 0x00) {
          return { wasmBytes: new Uint8Array(ab), manifest, fromCache: true };
        }
      }
    } catch (_) {}
  }

  let rawBytes = null;
  if (manifest.hasGzip !== false) {
    try {
      const gzUrl = new URL('wasm/wavellite_compiler.wasm.gz', baseUrl).href;
      const gzData = await fetchWithProgress(gzUrl, manifest.gzBytes, (loaded, total) => {
        const pct = total > 0 ? Math.min(99, Math.round((loaded / total) * 100)) : 0;
        const mb = (loaded / (1024 * 1024)).toFixed(1);
        const totMb = total > 0 ? ` / ${(total / (1024 * 1024)).toFixed(1)} MB` : ' MB';
        if (onStatus) onStatus(`Downloading compiler (${mb}${totMb})...`, pct);
      });
      if (onStatus) onStatus('Decompressing WebAssembly compiler...', 99);
      rawBytes = await gunzipBytes(gzData);
    } catch (_) {
      rawBytes = null;
    }
  }

  if (!rawBytes) {
    const rawUrl = new URL('wasm/wavellite_compiler.wasm', baseUrl).href;
    rawBytes = await fetchWithProgress(rawUrl, manifest.rawBytes, (loaded, total) => {
      const pct = total > 0 ? Math.min(99, Math.round((loaded / total) * 100)) : 0;
      const mb = (loaded / (1024 * 1024)).toFixed(1);
      if (onStatus) onStatus(`Downloading compiler (${mb} MB)...`, pct);
    });
  }

  if (canCache && rawBytes && rawBytes.byteLength > 1024) {
    try {
      const cache = await caches.open(CACHE_NAME);
      const keys = await cache.keys();
      for (const req of keys) {
        if (req.url !== cacheKeyUrl && req.url.includes('/__wavellite_cache__/compiler-')) {
          await cache.delete(req);
        }
      }
      await cache.put(
        cacheKeyUrl,
        new Response(rawBytes.slice(0), {
          status: 200,
          headers: { 'Content-Type': 'application/wasm' },
        })
      );
    } catch (_) {}
  }

  return { wasmBytes: rawBytes, manifest, fromCache: false };
}
