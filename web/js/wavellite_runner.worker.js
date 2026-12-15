// =============================================================================
// Wavellite Sandbox Program Execution Worker (`MAIN_MODULE` + `SIDE_MODULE=2`)
// =============================================================================
// Loads each compiled user Crystal `.wasm` inside a fresh isolated Emscripten
// `WavelliteRunnerModule` instance with streaming UTF-8 `STDOUT`/`STDERR`,
// virtual project files, `STDIN` support, and exact Boehm GC DSO static root
// registration. Terminating this worker stops infinite loops in 0 ms.
// =============================================================================
'use strict';

let runnerScriptLoaded = false;
let runnerWasmBinaryPromise = null;
let lastCapturedMemoryBase = 0;

function readULEB128(bytes, state) {
  let result = 0;
  let shift = 0;
  while (state.pos < bytes.length) {
    const byte = bytes[state.pos++];
    result |= (byte & 0x7f) << shift;
    if ((byte & 0x80) === 0) break;
    shift += 7;
  }
  return result >>> 0;
}

function parseDylink0MemorySize(wasmBytes) {
  if (!wasmBytes || wasmBytes.length < 16) return 0;
  if (wasmBytes[0] !== 0x00 || wasmBytes[1] !== 0x61 || wasmBytes[2] !== 0x73 || wasmBytes[3] !== 0x6d) {
    return 0;
  }
  const st = { pos: 8 };
  const decoder = new TextDecoder('utf-8');
  while (st.pos < wasmBytes.length) {
    const secId = wasmBytes[st.pos++];
    const secSize = readULEB128(wasmBytes, st);
    const secEnd = st.pos + secSize;
    if (secId === 0) {
      const nameLen = readULEB128(wasmBytes, st);
      const name = decoder.decode(wasmBytes.subarray(st.pos, st.pos + nameLen));
      st.pos += nameLen;
      if (name === 'dylink.0') {
        while (st.pos < secEnd) {
          const subType = wasmBytes[st.pos++];
          const subSize = readULEB128(wasmBytes, st);
          const subEnd = st.pos + subSize;
          if (subType === 1) {
            return readULEB128(wasmBytes, st);
          }
          st.pos = subEnd;
        }
      }
    }
    st.pos = secEnd;
  }
  return 0;
}

function ensureAsyncifyAndCaptureBase(imports) {
  if (imports && typeof imports === 'object') {
    if (!imports.asyncify) {
      imports.asyncify = {
        start_unwind: function () {
          throw new Error('Cooperative Fiber context switching requires Phase 2 Asyncify mode.');
        },
        stop_unwind: function () {},
        start_rewind: function () {},
        stop_rewind: function () {},
      };
    }
    if (imports.env) {
      try {
        const mb = imports.env.__memory_base;
        if (typeof mb === 'number') {
          lastCapturedMemoryBase = mb >>> 0;
        } else if (mb && typeof mb === 'object' && 'value' in mb) {
          lastCapturedMemoryBase = Number(mb.value) >>> 0;
        }
      } catch (_) {}
    }
  }
  return imports;
}

const origInstantiate = WebAssembly.instantiate.bind(WebAssembly);
WebAssembly.instantiate = function (source, imports) {
  return origInstantiate(source, ensureAsyncifyAndCaptureBase(imports));
};

if (typeof WebAssembly.instantiateStreaming === 'function') {
  const origStreaming = WebAssembly.instantiateStreaming.bind(WebAssembly);
  WebAssembly.instantiateStreaming = function (source, imports) {
    return origStreaming(source, ensureAsyncifyAndCaptureBase(imports));
  };
}

function mkdirpSync(FS, dirPath) {
  const parts = dirPath.split('/').filter(Boolean);
  let cur = '';
  for (const p of parts) {
    cur += '/' + p;
    try { FS.mkdir(cur); } catch (_) {}
  }
}

async function getRunnerWasmBinary(baseUrl) {
  if (!runnerWasmBinaryPromise) {
    runnerWasmBinaryPromise = fetch(new URL('wasm/wavellite_runner.wasm', baseUrl).href)
      .then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status + ' loading wavellite_runner.wasm');
        return r.arrayBuffer();
      })
      .then(function (ab) {
        return new Uint8Array(ab);
      });
  }
  return runnerWasmBinaryPromise;
}

self.onmessage = async function (e) {
  const data = e.data || {};
  if (data.cmd !== 'run') return;

  const baseUrl = new URL('../', self.location.href).href;
  if (!runnerScriptLoaded) {
    importScripts(new URL('wasm/wavellite_runner.js', baseUrl).href);
    runnerScriptLoaded = true;
  }

  const runnerWasm = await getRunnerWasmBinary(baseUrl);
  const userWasmBytes = new Uint8Array(data.wasmBytes);
  const dsoMemSize = parseDylink0MemorySize(userWasmBytes);

  const stdinBytes = new TextEncoder().encode(data.stdin || '');
  let stdinPos = 0;

  const outDecoder = new TextDecoder('utf-8');
  const errDecoder = new TextDecoder('utf-8');
  const outBuf = [];
  const errBuf = [];

  function flushOut(finalFlush) {
    if (outBuf.length > 0 || finalFlush) {
      const text = outDecoder.decode(new Uint8Array(outBuf), { stream: !finalFlush });
      outBuf.length = 0;
      if (text) {
        self.postMessage({ type: 'stdout', requestId: data.requestId, text: text });
      }
    }
  }

  function flushErr(finalFlush) {
    if (errBuf.length > 0 || finalFlush) {
      const text = errDecoder.decode(new Uint8Array(errBuf), { stream: !finalFlush });
      errBuf.length = 0;
      if (text) {
        self.postMessage({ type: 'stderr', requestId: data.requestId, text: text });
      }
    }
  }

  try {
    const mod = await self.WavelliteRunnerModule({
      wasmBinary: runnerWasm,
      locateFile: function (p) {
        return new URL('wasm/' + p, baseUrl).href;
      },
      preRun: [
        function (m) {
          m.FS.init(
            function () {
              if (stdinPos >= stdinBytes.length) return null;
              return stdinBytes[stdinPos++];
            },
            function (ch) {
              if (ch === null || ch === undefined) return;
              outBuf.push(ch & 0xff);
              if (ch === 10 || outBuf.length >= 2048) flushOut(false);
            },
            function (ch) {
              if (ch === null || ch === undefined) return;
              errBuf.push(ch & 0xff);
              if (ch === 10 || errBuf.length >= 2048) flushErr(false);
            }
          );
        },
      ],
    });

    const FS = mod.FS;
    mkdirpSync(FS, '/work/project');
    mkdirpSync(FS, '/tmp');

    const files = data.files || {};
    const encoder = new TextEncoder();
    for (const relPath of Object.keys(files)) {
      const cleanRel = relPath.replace(/\\/g, '/').replace(/^\/+/, '');
      if (!cleanRel || cleanRel.includes('..')) continue;
      const fullPath = '/work/project/' + cleanRel;
      const slash = fullPath.lastIndexOf('/');
      if (slash > 0) mkdirpSync(FS, fullPath.slice(0, slash));
      const val = files[relPath];
      FS.writeFile(fullPath, typeof val === 'string' ? encoder.encode(val) : new Uint8Array(val));
    }

    FS.chdir('/work/project');
    const dylibPath = '/tmp/user_program.wasm';
    FS.writeFile(dylibPath, userWasmBytes);

    lastCapturedMemoryBase = 0;
    await mod.loadDynamicLibrary(dylibPath, {
      loadAsync: true,
      global: true,
      nodelete: true,
    });

    const loadedLib = mod.LDSO && mod.LDSO.loadedLibsByName && mod.LDSO.loadedLibsByName[dylibPath];
    const exportsObj = (loadedLib && loadedLib.exports) || mod.wasmExports || {};
    const userEntry = exportsObj.__wavellite_user_entry || exportsObj.main;
    if (typeof userEntry !== 'function') {
      throw new Error('Compiled WebAssembly module is missing __wavellite_user_entry export');
    }

    const dsoStart = lastCapturedMemoryBase >>> 0;
    const dsoEnd = (dsoMemSize > 0 ? dsoStart + dsoMemSize : dsoStart) >>> 0;

    const progName = data.entry || 'main.cr';
    const progLen = mod.lengthBytesUTF8(progName) + 1;
    const sp = mod.stackSave();
    const ptrProg = mod.stackAlloc(progLen);
    mod.stringToUTF8(progName, ptrProg, progLen);
    const ptrArgv = mod.stackAlloc(8);
    const heap32 = mod.HEAPU32 || new Uint32Array(mod.wasmMemory.buffer);
    heap32[ptrArgv >> 2] = ptrProg;
    heap32[(ptrArgv >> 2) + 1] = 0;

    let exitCode = 0;
    const t0 = performance.now();
    try {
      if (exportsObj.__wavellite_user_entry) {
        exitCode = userEntry(dsoStart, dsoEnd, 1, ptrArgv) | 0;
      } else {
        exitCode = userEntry(1, ptrArgv) | 0;
      }
    } catch (runErr) {
      if (runErr && (runErr.name === 'ExitStatus' || typeof runErr.status === 'number')) {
        exitCode = runErr.status | 0;
      } else {
        const msg = runErr && runErr.message ? runErr.message : String(runErr);
        errBuf.push(...encoder.encode('\n[Wavellite Trap] ' + msg + '\n'));
        exitCode = 1;
      }
    } finally {
      try { mod.stackRestore(sp); } catch (_) {}
      try { if (mod._wavellite_flush_stdio) mod._wavellite_flush_stdio(); } catch (_) {}
      flushOut(true);
      flushErr(true);
    }

    const runtimeMs = performance.now() - t0;
    self.postMessage({
      type: 'exit',
      requestId: data.requestId,
      exitCode: exitCode,
      runtimeMs: runtimeMs,
    });
  } catch (err) {
    flushOut(true);
    flushErr(true);
    self.postMessage({
      type: 'stderr',
      requestId: data.requestId,
      text: '\n[Runner Error] ' + (err && err.message ? err.message : String(err)) + '\n',
    });
    self.postMessage({
      type: 'exit',
      requestId: data.requestId,
      exitCode: 1,
      runtimeMs: 0,
    });
  }
};
