// =============================================================================
// Wavellite In-Browser Crystal + LLVM 24 + wasm-ld Dedicated Compiler Worker
// =============================================================================
// Runs `wavellite_compiler.js` + `wavellite_compiler.wasm` inside an isolated
// Web Worker. Decompresses `wavellite_compiler.wasm.gz` via DecompressionStream
// and caches validated boot assets in CacheStorage on first visit, keeps
// `/cache/crystal_units` warm across builds, recycles linear memory cleanly
// above 900 MB, and executes `Crystal::Compiler`, `Crystal.format`, and
// `lld::wasm::link` 100% client-side with zero external calls.
// =============================================================================
'use strict';

const CACHE_NAME = 'wavellite-wasm-v2';
const MAX_REUSE_HEAP_BYTES = 900 * 1024 * 1024;

let compilerModule = null;
let initPromise = null;
let binaryenPromise = null;
let cancelView = null;
let versionBanner = '';
let cachedWasmBytes = null;
let cachedKitBytes = null;
let cachedBaseUrl = '';
let lastCompilerHeapMb = 0;
let activeCompilerWasmMemory = null;
let activeBuildRequestId = 0;

// Capture the compiler's exact WebAssembly.Memory export on instantiation so
// heap recycling accurately tracks total WASM linear memory (GC + LLVM + LLD + MEMFS).
const origWasmInstantiate = WebAssembly.instantiate.bind(WebAssembly);
WebAssembly.instantiate = async function (source, imports) {
  const res = await origWasmInstantiate(source, imports);
  const inst = res && res.instance ? res.instance : res;
  if (inst && inst.exports && inst.exports.memory instanceof WebAssembly.Memory) {
    // Only record the compiler module's memory (not Binaryen's)
    if (
      inst.exports._wavellite_compiler_wasm_build ||
      inst.exports.wavellite_compiler_wasm_build ||
      inst.exports.memory.buffer.byteLength >= 128 * 1024 * 1024
    ) {
      activeCompilerWasmMemory = inst.exports.memory;
    }
  }
  return res;
};

function isCurrentRequestCancelled() {
  if (!cancelView || activeBuildRequestId <= 0) return false;
  return Atomics.load(cancelView, 0) >= activeBuildRequestId;
}

function sleepMs(ms) {
  return new Promise(function (resolve) {
    setTimeout(resolve, ms);
  });
}

function formatError(err) {
  if (!err) return 'Unknown error';
  if (typeof err === 'string') return err;
  const name = err.name ? err.name + ': ' : '';
  const msg = err.message ? err.message : typeof err === 'object' ? JSON.stringify(err) : String(err);
  return msg.startsWith(err.name || '') ? msg : name + msg;
}

function getCompilerMemoryBytes(mod) {
  if (activeCompilerWasmMemory && activeCompilerWasmMemory.buffer) {
    return activeCompilerWasmMemory.buffer.byteLength;
  }
  const mem =
    (mod && mod.HEAPU8) ||
    (mod && mod.wasmMemory) ||
    (mod && mod.asm && mod.asm.memory) ||
    (mod && mod.wasmExports && mod.wasmExports.memory);
  if (mem && mem.buffer && typeof mem.buffer.byteLength === 'number') {
    return mem.buffer.byteLength;
  }
  return lastCompilerHeapMb * 1024 * 1024;
}

async function getBinaryen(baseUrl) {
  if (!binaryenPromise) {
    binaryenPromise = import(new URL('vendor/binaryen.js', baseUrl).href)
      .then(function (m) {
        return m && m.default ? m.default : m;
      })
      .catch(function (err) {
        binaryenPromise = null;
        throw err;
      });
  }
  return binaryenPromise;
}

async function fetchBytesOnce(url, expectedBytes, onProgress, cacheMode) {
  const resp = await fetch(url, {
    cache: cacheMode || 'default',
    credentials: 'same-origin',
  });
  if (!resp.ok) {
    throw new Error('HTTP ' + resp.status + ' fetching ' + url);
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

async function fetchBytesWithRetry(url, opts) {
  const options = opts || {};
  const attempts = options.attempts || 3;
  const label = options.label || url;
  let lastErr = null;

  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      const cacheMode = attempt === 1 ? options.cache || 'default' : 'reload';
      return await fetchBytesOnce(url, options.expectedBytes || 0, options.onProgress, cacheMode);
    } catch (err) {
      lastErr = err;
      if (attempt < attempts) {
        await sleepMs(350 * attempt);
      }
    }
  }
  throw new Error('Failed loading ' + label + ' (' + formatError(lastErr) + ')');
}

async function gunzipIfNeeded(bytes) {
  if (bytes.byteLength >= 4 && bytes[0] === 0x00 && bytes[1] === 0x61 && bytes[2] === 0x73 && bytes[3] === 0x6d) {
    return bytes;
  }
  if (bytes.byteLength < 18 || bytes[0] !== 0x1f || bytes[1] !== 0x8b) {
    throw new Error('Invalid gzip header on compiler WebAssembly archive (' + bytes.byteLength + ' bytes)');
  }
  const ds = new DecompressionStream('gzip');
  const writer = ds.writable.getWriter();
  writer
    .write(bytes)
    .then(function () {
      return writer.close();
    })
    .catch(function () {});
  return new Uint8Array(await new Response(ds.readable).arrayBuffer());
}

function isValidCompilerWasm(bytes, expectedRawBytes) {
  if (!bytes || bytes.byteLength < 1024) return false;
  if (bytes[0] !== 0x00 || bytes[1] !== 0x61 || bytes[2] !== 0x73 || bytes[3] !== 0x6d) return false;
  if (expectedRawBytes && expectedRawBytes > 0 && bytes.byteLength !== expectedRawBytes) return false;
  try {
    return WebAssembly.validate(bytes);
  } catch (_) {
    return false;
  }
}

function evaluateEmscriptenFactory(jsText, globalName, sourceUrl) {
  if (typeof self[globalName] === 'function') {
    return self[globalName];
  }
  try {
    const fn = new Function(
      jsText +
        '\nreturn typeof ' +
        globalName +
        ' !== "undefined" ? ' +
        globalName +
        ' : self.' +
        globalName +
        ';\n//# sourceURL=' +
        sourceUrl
    );
    const factory = fn();
    if (typeof factory === 'function') {
      self[globalName] = factory;
      return factory;
    }
  } catch (_) {}

  // Fallback to same-origin Blob importScripts if Function evaluation is restricted by browser policy
  const blobUrl = URL.createObjectURL(new Blob([jsText], { type: 'application/javascript' }));
  try {
    importScripts(blobUrl);
  } finally {
    URL.revokeObjectURL(blobUrl);
  }
  if (typeof self[globalName] !== 'function') {
    throw new Error('Emscripten module factory ' + globalName + ' did not initialize');
  }
  return self[globalName];
}

async function loadCachedOrFetchBytes(cache, cacheKeyUrl, fetchFn, validatorFn) {
  if (cache && cacheKeyUrl) {
    try {
      const hit = await cache.match(cacheKeyUrl);
      if (hit) {
        const bytes = new Uint8Array(await hit.arrayBuffer());
        if (!validatorFn || validatorFn(bytes)) {
          return { bytes: bytes, fromCache: true };
        }
        await cache.delete(cacheKeyUrl);
      }
    } catch (_) {}
  }

  const freshBytes = await fetchFn();
  if (validatorFn && !validatorFn(freshBytes)) {
    throw new Error('Downloaded binary failed integrity validation');
  }

  if (cache && cacheKeyUrl) {
    try {
      await cache.put(
        cacheKeyUrl,
        new Response(freshBytes.slice(0), {
          status: 200,
          headers: { 'Content-Type': 'application/octet-stream' },
        })
      );
    } catch (_) {}
  }

  return { bytes: freshBytes, fromCache: false };
}

async function loadCompilerAssets(baseUrl) {
  let manifest = { sha256: 'dev', rawBytes: 0, gzBytes: 0, hasGzip: true, hasRaw: false };
  try {
    const mBytes = await fetchBytesWithRetry(new URL('wasm/wasm_manifest.json', baseUrl).href, {
      label: 'wasm/wasm_manifest.json',
      cache: 'no-cache',
      attempts: 2,
    });
    const parsed = JSON.parse(new TextDecoder('utf-8').decode(mBytes));
    manifest = Object.assign(manifest, parsed);
  } catch (_) {}

  const hasVersion = Boolean(manifest.sha256 && manifest.sha256 !== 'dev');
  let cache = null;
  if (typeof caches !== 'undefined' && hasVersion) {
    try {
      cache = await caches.open(CACHE_NAME);
      // Clean up legacy cache bucket if present
      caches.delete('wavellite-wasm-v1').catch(function () {});
    } catch (_) {
      cache = null;
    }
  }

  const tag = manifest.sha256 || 'dev';
  const kitTag = manifest.kitSha256 || tag;
  const wasmCacheUrl = cache ? new URL('__wavellite_cache__/compiler-' + tag + '.wasm', baseUrl).href : '';
  const kitCacheUrl = cache ? new URL('__wavellite_cache__/kit-' + kitTag + '.zip', baseUrl).href : '';
  const jsCacheUrl = cache ? new URL('__wavellite_cache__/compiler-' + tag + '.js', baseUrl).href : '';

  if (cache) {
    try {
      const keys = await cache.keys();
      const keep = new Set([wasmCacheUrl, kitCacheUrl, jsCacheUrl]);
      for (const req of keys) {
        if (!keep.has(req.url) && req.url.includes('/__wavellite_cache__/')) {
          await cache.delete(req);
        }
      }
    } catch (_) {}
  }

  const downloadAndValidateWasm = async function () {
    let lastGzErr = null;
    if (manifest.hasGzip !== false) {
      const gzUrl = new URL('wasm/wavellite_compiler.wasm.gz', baseUrl).href;
      for (let attempt = 1; attempt <= 3; attempt++) {
        try {
          const gzData = await fetchBytesOnce(
            gzUrl,
            manifest.gzBytes,
            function (loaded, total) {
              const pct = total > 0 ? Math.min(92, Math.round((loaded / total) * 92)) : 50;
              const mb = (loaded / (1024 * 1024)).toFixed(1);
              const totMb = total > 0 ? ' / ' + (total / (1024 * 1024)).toFixed(1) + ' MB' : ' MB';
              self.postMessage({
                type: 'boot-status',
                text: 'Downloading compiler (' + mb + totMb + ')...',
                percent: pct,
              });
            },
            attempt === 1 ? 'default' : 'reload'
          );
          self.postMessage({ type: 'boot-status', text: 'Decompressing LLVM 24 + Crystal WebAssembly...', percent: 95 });
          const raw = await gunzipIfNeeded(gzData);
          if (!isValidCompilerWasm(raw, manifest.rawBytes)) {
            throw new Error('Decompressed WebAssembly binary is incomplete or corrupted (' + raw.byteLength + ' bytes)');
          }
          return raw;
        } catch (err) {
          lastGzErr = err;
          if (attempt < 3) {
            await sleepMs(400 * attempt);
          }
        }
      }
      if (!manifest.hasRaw) {
        throw new Error('Failed loading wasm/wavellite_compiler.wasm.gz (' + formatError(lastGzErr) + ')');
      }
    }

    const rawUrl = new URL('wasm/wavellite_compiler.wasm', baseUrl).href;
    return await fetchBytesWithRetry(rawUrl, {
      label: 'wasm/wavellite_compiler.wasm',
      expectedBytes: manifest.rawBytes,
      onProgress: function (loaded, total) {
        const pct = total > 0 ? Math.min(95, Math.round((loaded / total) * 95)) : 50;
        const mb = (loaded / (1024 * 1024)).toFixed(1);
        self.postMessage({ type: 'boot-status', text: 'Downloading compiler (' + mb + ' MB)...', percent: pct });
      },
    });
  };

  if (cache && wasmCacheUrl) {
    try {
      const hit = await cache.match(wasmCacheUrl);
      if (hit) {
        self.postMessage({ type: 'boot-status', text: 'Loading cached WebAssembly compiler...', percent: 95 });
      }
    } catch (_) {}
  }

  const [wasmRes, kitRes, jsRes] = await Promise.all([
    loadCachedOrFetchBytes(cache, wasmCacheUrl, downloadAndValidateWasm, function (b) {
      return isValidCompilerWasm(b, manifest.rawBytes);
    }),
    loadCachedOrFetchBytes(
      cache,
      kitCacheUrl,
      function () {
        return fetchBytesWithRetry(new URL('wasm/web_link_kit.zip', baseUrl).href, {
          label: 'wasm/web_link_kit.zip',
        });
      },
      function (b) {
        return b && b.byteLength > 22 && b[0] === 0x50 && b[1] === 0x4b;
      }
    ),
    loadCachedOrFetchBytes(
      cache,
      jsCacheUrl,
      function () {
        return fetchBytesWithRetry(new URL('wasm/wavellite_compiler.js', baseUrl).href, {
          label: 'wasm/wavellite_compiler.js',
        });
      },
      function (b) {
        return b && b.byteLength > 1024;
      }
    ),
  ]);

  return {
    wasmBytes: wasmRes.bytes,
    kitBytes: kitRes.bytes,
    compilerJsText: new TextDecoder('utf-8').decode(jsRes.bytes),
    manifest: manifest,
    fromCache: wasmRes.fromCache,
  };
}

async function extractZipToMemFS(FS, zipBytes, destRoot) {
  const view = new DataView(zipBytes.buffer, zipBytes.byteOffset, zipBytes.byteLength);
  let eocdPos = -1;
  for (let i = zipBytes.byteLength - 22; i >= Math.max(0, zipBytes.byteLength - 65558); i--) {
    if (view.getUint32(i, true) === 0x06054b50) {
      eocdPos = i;
      break;
    }
  }
  if (eocdPos < 0) throw new Error('Invalid ZIP archive (missing EOCD)');
  const cdCount = view.getUint16(eocdPos + 10, true);
  let cdPos = view.getUint32(eocdPos + 16, true);
  const decoder = new TextDecoder('utf-8');

  mkdirpSync(FS, destRoot);

  for (let idx = 0; idx < cdCount; idx++) {
    if (view.getUint32(cdPos, true) !== 0x02014b50) break;
    const method = view.getUint16(cdPos + 10, true);
    const compSize = view.getUint32(cdPos + 20, true);
    const nameLen = view.getUint16(cdPos + 28, true);
    const extraLen = view.getUint16(cdPos + 30, true);
    const commentLen = view.getUint16(cdPos + 32, true);
    const lfhOffset = view.getUint32(cdPos + 42, true);
    const rawName = decoder.decode(zipBytes.subarray(cdPos + 46, cdPos + 46 + nameLen)).replace(/\\/g, '/');
    cdPos += 46 + nameLen + extraLen + commentLen;

    if (!rawName || rawName.includes('..')) continue;
    const fullDest = destRoot.replace(/\/+$/, '') + '/' + rawName.replace(/^\/+/, '');
    if (rawName.endsWith('/')) {
      mkdirpSync(FS, fullDest);
      continue;
    }
    const lfhNameLen = view.getUint16(lfhOffset + 26, true);
    const lfhExtraLen = view.getUint16(lfhOffset + 28, true);
    const dataStart = lfhOffset + 30 + lfhNameLen + lfhExtraLen;
    const compSlice = zipBytes.subarray(dataStart, dataStart + compSize);

    let fileBytes = null;
    if (method === 0) {
      fileBytes = compSlice;
    } else if (method === 8) {
      const ds = new DecompressionStream('deflate-raw');
      const writer = ds.writable.getWriter();
      writer
        .write(compSlice)
        .then(function () {
          return writer.close();
        })
        .catch(function () {});
      fileBytes = new Uint8Array(await new Response(ds.readable).arrayBuffer());
    } else {
      throw new Error('Unsupported ZIP compression method ' + method);
    }

    const slashIdx = fullDest.lastIndexOf('/');
    if (slashIdx > 0) mkdirpSync(FS, fullDest.slice(0, slashIdx));
    FS.writeFile(fullDest, fileBytes);
  }
}

function mkdirpSync(FS, dirPath) {
  const parts = dirPath.split('/').filter(Boolean);
  let cur = '';
  for (const p of parts) {
    cur += '/' + p;
    try { FS.mkdir(cur); } catch (_) {}
  }
}

function cleanDirSync(FS, dirPath) {
  let entries = [];
  try {
    entries = FS.readdir(dirPath);
  } catch (_) {
    return;
  }
  for (const name of entries) {
    if (name === '.' || name === '..') continue;
    const full = dirPath.replace(/\/+$/, '') + '/' + name;
    try {
      const st = FS.stat(full);
      if (FS.isDir(st.mode)) {
        cleanDirSync(FS, full);
        FS.rmdir(full);
      } else {
        FS.unlink(full);
      }
    } catch (_) {}
  }
}

async function ensureInitialized() {
  if (initPromise) return initPromise;
  initPromise = (async function () {
    self.__wavelliteWorkerCheckCancel = function () {
      return isCurrentRequestCancelled() ? 1 : 0;
    };
    self.__wavelliteWorkerOnProgress = function (stageIdx, totalStages, stageName, elapsedMs, heapMb) {
      if (typeof heapMb === 'number' && heapMb > 0) {
        lastCompilerHeapMb = heapMb;
      }
      if (isCurrentRequestCancelled()) return;
      self.postMessage({
        type: 'progress',
        requestId: activeBuildRequestId,
        stageIdx: stageIdx,
        totalStages: totalStages,
        stageName: stageName,
        elapsedMs: elapsedMs,
        heapMb: heapMb,
      });
    };
    self.__wavelliteWorkerOnDiag = function (diagJson) {
      if (isCurrentRequestCancelled()) return;
      self.postMessage({
        type: 'diag',
        requestId: activeBuildRequestId,
        diagJson: diagJson,
      });
    };

    const baseUrl = new URL('../', self.location.href).href;
    const { wasmBytes, kitBytes, compilerJsText, manifest, fromCache } = await loadCompilerAssets(baseUrl);

    cachedBaseUrl = baseUrl;
    cachedWasmBytes = wasmBytes;
    cachedKitBytes = kitBytes;

    self.postMessage({ type: 'boot-status', text: 'Instantiating compiler runtime...', percent: 98 });
    const compilerJsUrl = new URL('wasm/wavellite_compiler.js', baseUrl).href;
    evaluateEmscriptenFactory(compilerJsText, 'WavelliteCompilerModule', compilerJsUrl);

    compilerModule = await instantiateFreshCompiler(true);

    versionBanner = compilerModule.ccall('wavellite_compiler_version', 'string', [], []);
    self.postMessage({
      type: 'ready',
      versionBanner: versionBanner,
      fromCache: fromCache,
      manifest: manifest,
    });
    return compilerModule;
  })();
  return initPromise;
}

async function instantiateFreshCompiler(reportBootStatus) {
  lastCompilerHeapMb = 0;
  activeCompilerWasmMemory = null;
  const mod = await self.WavelliteCompilerModule({
    wasmBinary: cachedWasmBytes,
    locateFile: function (p) {
      return new URL('wasm/' + p, cachedBaseUrl).href;
    },
    print: function () {},
    printErr: function (txt) {
      console.warn('[WavelliteCompiler]', txt);
    },
  });

  const FS = mod.FS;
  mkdirpSync(FS, '/web_link_kit');
  mkdirpSync(FS, '/cache');
  mkdirpSync(FS, '/work/project');

  await extractZipToMemFS(FS, cachedKitBytes, '/web_link_kit');

  if (reportBootStatus) {
    self.postMessage({ type: 'boot-status', text: 'Materializing Crystal stdlib VFS...', percent: 99 });
  }
  const rc = mod.ccall('wavellite_compiler_wasm_init', 'number', ['string'], ['/cache']);
  if (rc !== 0) {
    throw new Error('wavellite_compiler_wasm_init failed with exit code ' + rc);
  }
  return mod;
}

async function getHealthyCompilerModule() {
  await ensureInitialized();
  if (!compilerModule && cachedWasmBytes && cachedKitBytes) {
    compilerModule = await instantiateFreshCompiler(false);
    return compilerModule;
  }
  const memBytes = getCompilerMemoryBytes(compilerModule);
  if (memBytes > MAX_REUSE_HEAP_BYTES && cachedWasmBytes && cachedKitBytes) {
    compilerModule = null;
    compilerModule = await instantiateFreshCompiler(false);
  }
  return compilerModule;
}

let workerMessageQueue = Promise.resolve();

self.onmessage = function (e) {
  const data = e.data || {};
  if (data.cancelBuffer) {
    try { cancelView = new Int32Array(data.cancelBuffer); } catch (_) {}
  }
  workerMessageQueue = workerMessageQueue
    .then(function () {
      return handleWorkerMessage(data);
    })
    .catch(function (err) {
      console.error('[WavelliteCompilerWorker] Unhandled queue error:', err);
    });
};

async function handleWorkerMessage(data) {
  if (data.cmd === 'init') {
    try {
      await ensureInitialized();
    } catch (err) {
      initPromise = null;
      compilerModule = null;
      self.postMessage({
        type: 'boot-error',
        message: formatError(err),
      });
    }
    return;
  }

  if (data.cmd === 'format') {
    try {
      const mod = await getHealthyCompilerModule();
      const ptr = mod.ccall('wavellite_compiler_wasm_format', 'number', ['string'], [data.source || '']);
      if (!ptr) {
        throw new Error('Formatter returned null buffer');
      }
      const jsonStr = mod.UTF8ToString(ptr);
      mod._free(ptr);
      const parsed = JSON.parse(jsonStr);
      self.postMessage({
        type: 'format-done',
        requestId: data.requestId,
        result: parsed,
      });
    } catch (err) {
      self.postMessage({
        type: 'format-done',
        requestId: data.requestId,
        result: {
          ok: false,
          message: formatError(err),
          line: 1,
          column: 1,
        },
      });
    }
    return;
  }

  if (data.cmd === 'build') {
    const t0 = performance.now();
    activeBuildRequestId = data.requestId | 0;
    try {
      if (isCurrentRequestCancelled()) {
        self.postMessage({
          type: 'build-done',
          requestId: data.requestId,
          exitCode: 130,
          compileMs: 0,
        });
        return;
      }
      const mod = await getHealthyCompilerModule();
      if (isCurrentRequestCancelled()) {
        self.postMessage({
          type: 'build-done',
          requestId: data.requestId,
          exitCode: 130,
          compileMs: performance.now() - t0,
        });
        return;
      }
      const FS = mod.FS;
      const projDir = '/work/project';
      mkdirpSync(FS, projDir);
      cleanDirSync(FS, projDir);

      const files = data.files || {};
      const encoder = new TextEncoder();
      for (const relPath of Object.keys(files)) {
        const cleanRel = relPath.replace(/\\/g, '/').replace(/^\/+/, '');
        if (!cleanRel || cleanRel.includes('..')) continue;
        const fullPath = projDir + '/' + cleanRel;
        const slash = fullPath.lastIndexOf('/');
        if (slash > 0) mkdirpSync(FS, fullPath.slice(0, slash));
        const val = files[relPath];
        FS.writeFile(fullPath, typeof val === 'string' ? encoder.encode(val) : new Uint8Array(val));
      }

      const outWasm = '/work/user_program.wasm';
      try { FS.unlink(outWasm); } catch (_) {}

      const rawEntry = (data.entry || 'main.cr').replace(/^\/+/, '');
      const buildReq = {
        entry: projDir + '/' + rawEntry,
        output: outWasm,
        working_dir: projDir,
        cache_dir: '/cache',
        crystal_paths: [projDir, projDir + '/src', projDir + '/lib'],
        flags: Array.isArray(data.flags) ? data.flags : [],
        release: Boolean(data.release),
        single_module: Boolean(data.release) || Object.keys(files).length <= 8,
        web_link_kit_dir: '/web_link_kit',
      };

      const exitCode = mod.ccall(
        'wavellite_compiler_wasm_build',
        'number',
        ['string'],
        [JSON.stringify(buildReq)]
      );
      const compileMs = performance.now() - t0;

      if (isCurrentRequestCancelled() || exitCode === 130) {
        self.postMessage({
          type: 'build-done',
          requestId: data.requestId,
          exitCode: 130,
          compileMs: compileMs,
        });
      } else if (exitCode === 0) {
        let outBytes = FS.readFile(outWasm);
        if (data.asyncify !== false) {
          const baseUrl = new URL('../', self.location.href).href;
          self.postMessage({
            type: 'progress',
            requestId: data.requestId,
            stageIdx: 14,
            totalStages: 14,
            stageName: 'Binaryen Asyncify|sub=1/1|cached=0|detail=instrumenting cooperative Wasm fibers',
            elapsedMs: -1,
            heapMb: lastCompilerHeapMb || 0,
          });
          const binaryen = await getBinaryen(baseUrl);
          if (isCurrentRequestCancelled()) {
            self.postMessage({
              type: 'build-done',
              requestId: data.requestId,
              exitCode: 130,
              compileMs: performance.now() - t0,
            });
            return;
          }
          binaryen.clearPassArguments();
          binaryen.setDebugInfo(!data.release);
          const bMod = binaryen.readBinary(outBytes);
          const candidatePrefixes = [
            'GC_',
            '_Z',
            'pcre2_',
            '_pcre2_',
            'yaml_',
            'adl_',
            'OPL3_',
            'ma_',
            'drwav_',
            'drmp3_',
            'drflac_',
            'stb_vorbis_',
            'stbi_',
            'jar_',
            'qoa',
            'rl',
            'Gui',
            'wavellite_raudio_',
            'OnSendAudioDataToDevice',
            'ReadAudioBufferFrames',
            'MixAudioFrames',
            '__wasm_apply_',
          ];
          const candidateExact = [
            '__crystal_wasm_fiber_trampoline',
            'platform_get_mem',
            '__crystal_once',
            '~metaclass',
            '~instance_type',
          ];
          const pcre2StaticExact = [
            'match',
            'internal_dfa_match',
            'parse_regex',
            'compile_regex',
            'compile_branch',
            'set_start_bits',
            'compare_opcodes',
            'auto_possessify',
            'study',
          ];
          const matchedPatterns = new Set();
          let needsFpCastEmu = Boolean(data.fpcastEmu);
          const nFns = typeof bMod.getNumFunctions === 'function' ? bMod.getNumFunctions() : 0;
          try {
            const fnNames = [];
            let hasPcre2 = false;
            for (let fi = 0; fi < nFns; fi++) {
              const fnRef = bMod.getFunctionByIndex(fi);
              const info = binaryen.getFunctionInfo(fnRef);
              const fnName = (info && info.name) || '';
              if (!fnName) continue;
              fnNames.push(fnName);
              if (fnName.startsWith('pcre2_') || fnName.startsWith('_pcre2_')) {
                hasPcre2 = true;
              }
            }
            for (let ni = 0; ni < fnNames.length; ni++) {
              const fnName = fnNames[ni];
              if (!needsFpCastEmu && (fnName.includes('CDoom::Actionf') || fnName.includes('Doocr::'))) {
                needsFpCastEmu = true;
              }
              for (let ei = 0; ei < candidateExact.length; ei++) {
                if (fnName === candidateExact[ei]) matchedPatterns.add(candidateExact[ei]);
              }
              if (hasPcre2) {
                for (let pei = 0; pei < pcre2StaticExact.length; pei++) {
                  if (fnName === pcre2StaticExact[pei]) matchedPatterns.add(pcre2StaticExact[pei]);
                }
              }
              for (let pi = 0; pi < candidatePrefixes.length; pi++) {
                if (fnName.startsWith(candidatePrefixes[pi])) matchedPatterns.add(candidatePrefixes[pi] + '*');
              }
              if (fnName.startsWith('~')) {
                if (fnName.endsWith(':init')) matchedPatterns.add('~*:init');
                else if (fnName.endsWith(':const_init')) matchedPatterns.add('~*:const_init');
                else if (fnName.endsWith(':read')) matchedPatterns.add('~*:read');
                else if (fnName.endsWith(':const_read')) matchedPatterns.add('~*:const_read');
              }
              if (
                fnName.startsWith('__crystal_raise') ||
                fnName.includes('wait_writable') ||
                fnName.includes('print_exception') ||
                fnName.startsWith('*Crystal::System::print_error')
              ) {
                matchedPatterns.add(fnName);
              }
            }
          } catch (_) {
            matchedPatterns.add('__crystal_wasm_fiber_trampoline');
            matchedPatterns.add('GC_*');
            matchedPatterns.add('platform_get_mem');
          }
          binaryen.setPassArgument('asyncify-ignore-imports', '1');
          if (matchedPatterns.size > 0) {
            binaryen.setPassArgument('asyncify-removelist', Array.from(matchedPatterns).join(','));
          }
          const passes = [];
          if (needsFpCastEmu) passes.push('fpcast-emu');
          passes.push('asyncify');
          if (data.release) {
            passes.push('strip-debug', 'strip-producers');
          }
          bMod.runPasses(passes);
          outBytes = bMod.emitBinary();
          bMod.dispose();
        }

        if (isCurrentRequestCancelled()) {
          self.postMessage({
            type: 'build-done',
            requestId: data.requestId,
            exitCode: 130,
            compileMs: performance.now() - t0,
          });
          return;
        }

        const totalMs = performance.now() - t0;
        const copy = outBytes.slice().buffer;
        self.postMessage(
          {
            type: 'build-done',
            requestId: data.requestId,
            exitCode: 0,
            compileMs: totalMs,
            wasmBytes: copy,
          },
          [copy]
        );
      } else {
        self.postMessage({
          type: 'build-done',
          requestId: data.requestId,
          exitCode: exitCode,
          compileMs: compileMs,
        });
      }
    } catch (err) {
      activeCompilerWasmMemory = null;
      compilerModule = null;
      const errMsg = formatError(err);
      self.postMessage({
        type: 'diag',
        requestId: data.requestId,
        diagJson: JSON.stringify({
          severity: 'error',
          file: data.entry || 'main.cr',
          line: 1,
          column: 1,
          size: 0,
          message: 'Compiler Worker exception: ' + errMsg,
          formatted: 'Compiler Worker exception: ' + errMsg,
          frames: [],
        }),
      });
      self.postMessage({
        type: 'build-done',
        requestId: data.requestId,
        exitCode: 1,
        compileMs: performance.now() - t0,
      });
    } finally {
      activeBuildRequestId = 0;
    }
  }
}

