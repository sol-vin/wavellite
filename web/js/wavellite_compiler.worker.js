// =============================================================================
// Wavellite In-Browser Crystal + LLVM 24 + wasm-ld Dedicated Compiler Worker
// =============================================================================
// Runs `wavellite_compiler.js` + `wavellite_compiler.wasm` inside an isolated
// Web Worker. Decompresses `wavellite_compiler.wasm.gz` via DecompressionStream
// and caches it in CacheStorage on first visit, keeps `/cache/crystal_units`
// warm across builds, and executes `Crystal::Compiler`, `Crystal.format`, and
// `lld::wasm::link` 100% client-side with zero external calls.
// =============================================================================
'use strict';

const CACHE_NAME = 'wavellite-wasm-v1';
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

function getCompilerMemoryBytes(mod) {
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

async function fetchWithProgress(url, expectedBytes, onProgress) {
  const resp = await fetch(url, { cache: 'no-cache' });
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

async function gunzipIfNeeded(bytes) {
  if (bytes.byteLength >= 4 && bytes[0] === 0x00 && bytes[1] === 0x61 && bytes[2] === 0x73 && bytes[3] === 0x6d) {
    return bytes;
  }
  const ds = new DecompressionStream('gzip');
  const writer = ds.writable.getWriter();
  writer.write(bytes);
  writer.close();
  return new Uint8Array(await new Response(ds.readable).arrayBuffer());
}

async function loadCompilerWasmBinary() {
  const baseUrl = new URL('../', self.location.href).href;
  let manifest = { sha256: 'dev', rawBytes: 0, gzBytes: 0, hasGzip: true };
  try {
    const mResp = await fetch(new URL('wasm/wasm_manifest.json', baseUrl).href, { cache: 'no-store' });
    if (mResp.ok) {
      manifest = Object.assign(manifest, await mResp.json());
    }
  } catch (_) {}

  const cacheKeyUrl = new URL('/__wavellite_cache__/compiler-' + manifest.sha256 + '.wasm', baseUrl).href;
  const canCache = typeof caches !== 'undefined' && manifest.sha256 && manifest.sha256 !== 'dev';

  if (canCache) {
    try {
      const cache = await caches.open(CACHE_NAME);
      const hit = await cache.match(cacheKeyUrl);
      if (hit) {
        self.postMessage({ type: 'boot-status', text: 'Loading cached WebAssembly compiler...', percent: 95 });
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
      const gzData = await fetchWithProgress(gzUrl, manifest.gzBytes, function (loaded, total) {
        const pct = total > 0 ? Math.min(92, Math.round((loaded / total) * 92)) : 50;
        const mb = (loaded / (1024 * 1024)).toFixed(1);
        const totMb = total > 0 ? ' / ' + (total / (1024 * 1024)).toFixed(1) + ' MB' : ' MB';
        self.postMessage({ type: 'boot-status', text: 'Downloading compiler (' + mb + totMb + ')...', percent: pct });
      });
      self.postMessage({ type: 'boot-status', text: 'Decompressing LLVM 24 + Crystal WebAssembly...', percent: 95 });
      rawBytes = await gunzipIfNeeded(gzData);
    } catch (_) {
      rawBytes = null;
    }
  }

  if (!rawBytes) {
    const rawUrl = new URL('wasm/wavellite_compiler.wasm', baseUrl).href;
    rawBytes = await fetchWithProgress(rawUrl, manifest.rawBytes, function (loaded, total) {
      const pct = total > 0 ? Math.min(95, Math.round((loaded / total) * 95)) : 50;
      const mb = (loaded / (1024 * 1024)).toFixed(1);
      self.postMessage({ type: 'boot-status', text: 'Downloading compiler (' + mb + ' MB)...', percent: pct });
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
      writer.write(compSlice);
      writer.close();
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
      return cancelView ? Atomics.load(cancelView, 0) : 0;
    };
    self.__wavelliteWorkerOnProgress = function (stageIdx, totalStages, stageName, elapsedMs, heapMb) {
      if (typeof heapMb === 'number' && heapMb > 0) {
        lastCompilerHeapMb = heapMb;
      }
      self.postMessage({
        type: 'progress',
        stageIdx: stageIdx,
        totalStages: totalStages,
        stageName: stageName,
        elapsedMs: elapsedMs,
        heapMb: heapMb,
      });
    };
    self.__wavelliteWorkerOnDiag = function (diagJson) {
      self.postMessage({
        type: 'diag',
        diagJson: diagJson,
      });
    };

    const baseUrl = new URL('../', self.location.href).href;
    const [{ wasmBytes, manifest, fromCache }, kitResp] = await Promise.all([
      loadCompilerWasmBinary(),
      fetch(new URL('wasm/web_link_kit.zip', baseUrl).href),
    ]);
    if (!kitResp.ok) {
      throw new Error('Failed to fetch wasm/web_link_kit.zip (' + kitResp.status + ')');
    }
    const kitBytes = new Uint8Array(await kitResp.arrayBuffer());

    cachedBaseUrl = baseUrl;
    cachedWasmBytes = wasmBytes;
    cachedKitBytes = kitBytes;

    self.postMessage({ type: 'boot-status', text: 'Instantiating compiler runtime...', percent: 98 });
    importScripts(new URL('wasm/wavellite_compiler.js', baseUrl).href);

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

self.onmessage = async function (e) {
  const data = e.data || {};
  if (data.cancelBuffer) {
    try { cancelView = new Int32Array(data.cancelBuffer); } catch (_) {}
  }

  if (data.cmd === 'init') {
    try {
      await ensureInitialized();
    } catch (err) {
      initPromise = null;
      self.postMessage({
        type: 'boot-error',
        message: err && err.message ? err.message : String(err),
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
          message: err && err.message ? err.message : String(err),
          line: 1,
          column: 1,
        },
      });
    }
    return;
  }

  if (data.cmd === 'build') {
    const t0 = performance.now();
    try {
      const mod = await getHealthyCompilerModule();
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
        single_module: true,
        web_link_kit_dir: '/web_link_kit',
      };

      const exitCode = mod.ccall(
        'wavellite_compiler_wasm_build',
        'number',
        ['string'],
        [JSON.stringify(buildReq)]
      );
      const compileMs = performance.now() - t0;

      if (exitCode === 0) {
        let outBytes = FS.readFile(outWasm);
        if (data.asyncify !== false) {
          const baseUrl = new URL('../', self.location.href).href;
          self.postMessage({
            type: 'progress',
            stageIdx: 14,
            totalStages: 14,
            stageName: 'Binaryen Asyncify|sub=1/1|cached=0|detail=instrumenting cooperative Wasm fibers',
            elapsedMs: -1,
            heapMb: 0,
          });
          const binaryen = await getBinaryen(baseUrl);
          binaryen.clearPassArguments();
          binaryen.setDebugInfo(!data.release);
          binaryen.setPassArgument('asyncify-ignore-imports', '1');
          binaryen.setPassArgument('asyncify-removelist', '__crystal_wasm_fiber_trampoline,GC_*,platform_get_mem');
          const bMod = binaryen.readBinary(outBytes);
          const passes = ['spill-pointers', 'asyncify'];
          if (data.release) {
            passes.push('strip-debug', 'strip-producers');
          }
          bMod.runPasses(passes);
          outBytes = bMod.emitBinary();
          bMod.dispose();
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
      compilerModule = null;
      const errMsg = err && err.message ? err.message : typeof err === 'object' ? JSON.stringify(err) : String(err);
      self.postMessage({
        type: 'diag',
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
    }
  }
};
