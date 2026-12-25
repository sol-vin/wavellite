// =============================================================================
// Headless Node V8 End-to-End WASM Compiler + Linker + Asyncify + Runner Spec
// =============================================================================
// Proves Wavellite's core invariant & Phase 2 capabilities with `PATH = ''`:
//   1. Boots `dist/wasm/wavellite_compiler.js` + `wavellite_compiler.wasm.gz`.
//   2. Tests `Crystal.format` inside WebAssembly.
//   3. Multi-file project + Boehm GC allocation churn + class variable roots.
//   4. JSON + PCRE2 Regex + Gzip VFS + batch STDIN.
//   5. WebAssembly Exceptions (`raise` / `rescue` + unhandled exception STDERR).
//   6. Structured JSON syntax/semantic error diagnostics & cancellation.
//   7. Cooperative Fibers (`spawn` + `Channel` + `sleep` + `Fiber.yield`) via Binaryen.
//   8. Virtual PTY (`tty?`, `STDIN.raw`, 64-bit `Opal` `ioctl(TIOCGWINSZ)` & `poll`).
//   9. Virtual Loopback `TCPServer` + `TCPSocket` + `UDPSocket` + sandbox guard.
//  10. Full in-process `HTTP::Server` + `HTTP::Client` + `HTTP::WebSocket` roundtrip.
// =============================================================================

import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import zlib from 'node:zlib';
import { EXAMPLE_TIERS, EXAMPLE_CATEGORIES, EXAMPLES } from '../web/js/examples.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');
const distDir = path.join(repoRoot, 'dist');
const distWasmDir = path.join(distDir, 'wasm');
const require = createRequire(import.meta.url);

// Enforce zero external `crystal`, `shards`, `emcc`, or `wasm-ld` executable access!
process.env.PATH = '';

function readULEB128(bytes, st) {
  let result = 0;
  let shift = 0;
  while (st.pos < bytes.length) {
    const b = bytes[st.pos++];
    result |= (b & 0x7f) << shift;
    if ((b & 0x80) === 0) break;
    shift += 7;
  }
  return result >>> 0;
}

function parseDylink0MemorySize(wasmBytes) {
  const st = { pos: 8 };
  const dec = new TextDecoder('utf-8');
  while (st.pos < wasmBytes.length) {
    const id = wasmBytes[st.pos++];
    const sz = readULEB128(wasmBytes, st);
    const end = st.pos + sz;
    if (id === 0) {
      const nLen = readULEB128(wasmBytes, st);
      const name = dec.decode(wasmBytes.subarray(st.pos, st.pos + nLen));
      st.pos += nLen;
      if (name === 'dylink.0') {
        while (st.pos < end) {
          const subType = wasmBytes[st.pos++];
          const subSz = readULEB128(wasmBytes, st);
          const subEnd = st.pos + subSz;
          if (subType === 1) return readULEB128(wasmBytes, st);
          st.pos = subEnd;
        }
      }
    }
    st.pos = end;
  }
  return 0;
}

function extractZipSync(FS, zipBuf, destRoot) {
  const view = new DataView(zipBuf.buffer, zipBuf.byteOffset, zipBuf.byteLength);
  let eocd = -1;
  for (let i = zipBuf.byteLength - 22; i >= Math.max(0, zipBuf.byteLength - 65558); i--) {
    if (view.getUint32(i, true) === 0x06054b50) {
      eocd = i;
      break;
    }
  }
  assert.ok(eocd >= 0, 'Missing ZIP EOCD');
  const count = view.getUint16(eocd + 10, true);
  let cd = view.getUint32(eocd + 16, true);
  try { FS.mkdir(destRoot); } catch (_) {}

  for (let i = 0; i < count; i++) {
    const method = view.getUint16(cd + 10, true);
    const compSize = view.getUint32(cd + 20, true);
    const nameLen = view.getUint16(cd + 28, true);
    const extraLen = view.getUint16(cd + 30, true);
    const commentLen = view.getUint16(cd + 32, true);
    const lfh = view.getUint32(cd + 42, true);
    const name = Buffer.from(zipBuf.subarray(cd + 46, cd + 46 + nameLen)).toString('utf8');
    cd += 46 + nameLen + extraLen + commentLen;
    if (name.endsWith('/')) continue;

    const lfhNameLen = view.getUint16(lfh + 26, true);
    const lfhExtraLen = view.getUint16(lfh + 28, true);
    const start = lfh + 30 + lfhNameLen + lfhExtraLen;
    const slice = zipBuf.subarray(start, start + compSize);
    const data = method === 0 ? slice : zlib.inflateRawSync(slice);
    FS.writeFile(destRoot + '/' + name, new Uint8Array(data));
  }
}

let lastCapturedMemoryBase = 0;
let activeEnvHook = null;
let activeCompilerWasmMemory = null;

const origInstantiate = WebAssembly.instantiate.bind(WebAssembly);
WebAssembly.instantiate = function (source, imports) {
  if (imports && typeof imports === 'object') {
    if (!imports.asyncify) {
      imports.asyncify = {
        start_unwind() {},
        stop_unwind() {},
        start_rewind() {},
        stop_rewind() {},
      };
    }
    if (imports.env) {
      let isSide = false;
      try {
        const mb = imports.env.__memory_base;
        if (typeof mb === 'number') {
          lastCapturedMemoryBase = mb >>> 0;
          isSide = true;
        } else if (mb && typeof mb === 'object' && 'value' in mb) {
          lastCapturedMemoryBase = Number(mb.value) >>> 0;
          isSide = true;
        }
      } catch (_) {}

      if (isSide && activeEnvHook) {
        const origEnv = imports.env;
        const h = activeEnvHook;
        imports.env = new Proxy(origEnv, {
          get(target, prop, receiver) {
            if (prop === 'isatty') return (fd) => h.isatty(fd | 0) | 0;
            if (prop === 'ioctl') return (fd, req, arg) => h.ioctl(origEnv.memory, fd | 0, req, Number(arg || 0) >>> 0) | 0;
            if (prop === 'poll') return (fds, nfds, tms) => h.poll(origEnv.memory, Number(fds || 0) >>> 0, Number(nfds || 0) >>> 0, Number(tms || 0) | 0) | 0;
            return Reflect.get(target, prop, receiver);
          },
        });
      }
    }
  }
  return origInstantiate(source, imports).then((res) => {
    try {
      const inst = res && res.instance ? res.instance : res;
      if (inst && inst.exports && inst.exports.memory && inst.exports.memory.buffer) {
        if (
          inst.exports._wavellite_compiler_wasm_build ||
          inst.exports.wavellite_compiler_wasm_build ||
          inst.exports.memory.buffer.byteLength >= 128 * 1024 * 1024
        ) {
          activeCompilerWasmMemory = inst.exports.memory;
        }
      }
    } catch (_) {}
    return res;
  });
};

async function main() {
  console.log('=== Wavellite Zero-Crystal V8 WebAssembly Pipeline Spec (Phase 2) ===');

  const compilerJsPath = path.join(distWasmDir, 'wavellite_compiler.js');
  const compilerGzPath = path.join(distWasmDir, 'wavellite_compiler.wasm.gz');
  const runnerJsPath = path.join(distWasmDir, 'wavellite_runner.js');
  const runnerWasmPath = path.join(distWasmDir, 'wavellite_runner.wasm');
  const linkKitPath = path.join(distWasmDir, 'web_link_kit.zip');
  const binaryenJsPath = path.join(distDir, 'vendor', 'binaryen.js');

  for (const p of [compilerJsPath, compilerGzPath, runnerJsPath, runnerWasmPath, linkKitPath, binaryenJsPath]) {
    assert.ok(fs.existsSync(p), `Missing expected build artifact: ${p}`);
  }

  const binaryenMod = await import(pathToFileURL(binaryenJsPath).href);
  const binaryen = binaryenMod.default || binaryenMod;

  const gzSizeMb = (fs.statSync(compilerGzPath).size / (1024 * 1024)).toFixed(2);
  console.log(`[1/10] Decompressing wavellite_compiler.wasm.gz (${gzSizeMb} MB)...`);
  const compilerWasmBytes = new Uint8Array(zlib.gunzipSync(fs.readFileSync(compilerGzPath)));
  assert.ok(WebAssembly.validate(compilerWasmBytes), 'wavellite_compiler.wasm failed V8 WebAssembly.validate');

  let stages = [];
  let diags = [];
  let shouldCancel = false;
  let lastCompilerHeapMb = 0;

  globalThis.self = globalThis;
  globalThis.__wavelliteWorkerCheckCancel = () => (shouldCancel ? 1 : 0);
  globalThis.__wavelliteWorkerOnProgress = (idx, tot, name, elapsedMs, heapMb) => {
    if (typeof heapMb === 'number' && heapMb > 0) lastCompilerHeapMb = heapMb;
    stages.push({ idx, tot, name, elapsedMs, heapMb });
  };
  globalThis.__wavelliteWorkerOnDiag = (diagJson) => {
    diags.push(JSON.parse(diagJson));
  };

  const WavelliteCompilerModule = require(compilerJsPath);
  const linkKitBytes = fs.readFileSync(linkKitPath);
  const MAX_REUSE_HEAP_BYTES = 900 * 1024 * 1024;
  let compilerMod = null;
  let cFS = null;

  function getCompilerMemoryBytes(mod) {
    const mem =
      activeCompilerWasmMemory ||
      (mod && mod.HEAPU8) ||
      (mod && mod.wasmMemory) ||
      (mod && mod.asm && mod.asm.memory) ||
      (mod && mod.wasmExports && mod.wasmExports.memory);
    if (mem && mem.buffer && typeof mem.buffer.byteLength === 'number') {
      return mem.buffer.byteLength;
    }
    return lastCompilerHeapMb * 1024 * 1024;
  }

  async function createCompilerInstance() {
    activeCompilerWasmMemory = null;
    compilerMod = null;
    cFS = null;
    lastCompilerHeapMb = 0;
    if (typeof globalThis.gc === 'function') globalThis.gc();
    compilerMod = await WavelliteCompilerModule({
      wasmBinary: compilerWasmBytes,
      locateFile: (p) => path.join(distWasmDir, p),
      print: () => {},
      printErr: (t) => process.stderr.write('[CompilerErr] ' + t + '\n'),
    });
    cFS = compilerMod.FS;
    for (const d of ['/cache', '/work', '/work/project', '/web_link_kit']) {
      try { cFS.mkdir(d); } catch (_) {}
    }
    extractZipSync(cFS, linkKitBytes, '/web_link_kit');
    const rc = compilerMod.ccall('wavellite_compiler_wasm_init', 'number', ['string'], ['/cache']);
    assert.equal(rc, 0, 'wavellite_compiler_wasm_init must succeed');
  }

  await createCompilerInstance();
  const banner = compilerMod.ccall('wavellite_compiler_version', 'string', [], []);
  console.log(`       Initialized: ${banner}`);
  assert.match(banner, /Crystal.*LLVM 24/);

  // 2. Test in-WASM Crystal.format
  console.log('[2/10] Testing in-WASM Crystal.format...');
  const fmtPtr = compilerMod.ccall('wavellite_compiler_wasm_format', 'number', ['string'], ['def add(a,b)\na+b\nend']);
  const fmtRes = JSON.parse(compilerMod.UTF8ToString(fmtPtr));
  compilerMod._free(fmtPtr);
  assert.equal(fmtRes.ok, true);
  assert.equal(fmtRes.formatted, 'def add(a, b)\n  a + b\nend\n');
  console.log('       Formatter OK.');

  const WavelliteRunnerModule = require(runnerJsPath);
  const runnerWasmBytes = new Uint8Array(fs.readFileSync(runnerWasmPath));

  function cleanMemDir(FS, dir) {
    let list = [];
    try { list = FS.readdir(dir); } catch (_) { return; }
    for (const f of list) {
      if (f === '.' || f === '..') continue;
      const full = dir + '/' + f;
      try {
        const st = FS.stat(full);
        if (FS.isDir(st.mode)) {
          cleanMemDir(FS, full);
          FS.rmdir(full);
        } else {
          FS.unlink(full);
        }
      } catch (_) {}
    }
  }

  function mkdirpMem(FS, dir) {
    let cur = '';
    for (const p of dir.split('/').filter(Boolean)) {
      cur += '/' + p;
      try { FS.mkdir(cur); } catch (_) {}
    }
  }

  function splitCliArgs(argvStr) {
    if (!argvStr || !argvStr.trim()) return [];
    const out = [];
    const re = /"([^"\\]*(?:\\.[^"\\]*)*)"|'([^'\\]*(?:\\.[^'\\]*)*)'|(\S+)/g;
    let m;
    while ((m = re.exec(argvStr)) !== null) {
      out.push(m[1] !== undefined ? m[1] : m[2] !== undefined ? m[2] : m[3]);
    }
    return out;
  }

  async function compileAndRun(
    filesMap,
    { entry = 'main.cr', stdin = '', argv = '', release = false, asyncify = true, cols = 100, rows = 32 } = {}
  ) {
    if (!compilerMod) {
      await createCompilerInstance();
    } else if (getCompilerMemoryBytes(compilerMod) > MAX_REUSE_HEAP_BYTES) {
      await createCompilerInstance();
    }
    stages = [];
    diags = [];
    cleanMemDir(cFS, '/work/project');
    for (const [name, content] of Object.entries(filesMap)) {
      const full = '/work/project/' + name;
      mkdirpMem(cFS, full.slice(0, full.lastIndexOf('/')));
      cFS.writeFile(full, Buffer.from(content, 'utf8'));
    }
    try { cFS.unlink('/work/user_program.wasm'); } catch (_) {}

    const req = {
      entry: '/work/project/' + entry,
      output: '/work/user_program.wasm',
      working_dir: '/work/project',
      cache_dir: '/cache',
      crystal_paths: ['/work/project', '/work/project/src', '/work/project/lib'],
      release,
      single_module: true,
      web_link_kit_dir: '/web_link_kit',
    };
    const buildRc = compilerMod.ccall('wavellite_compiler_wasm_build', 'number', ['string'], [JSON.stringify(req)]);
    if (buildRc !== 0) {
      return { buildRc, diags: diags.slice(), stdout: '', stderr: '', exitCode: buildRc };
    }

    let userWasm = new Uint8Array(cFS.readFile('/work/user_program.wasm'));
    if (asyncify) {
      binaryen.clearPassArguments();
      binaryen.setDebugInfo(!release);
      const bMod = binaryen.readBinary(userWasm);
      const candidatePrefixes = ['GC_', '_Z', 'pcre2_', '_pcre2_', 'yaml_', 'adl_', 'OPL3_', 'ma_', 'drwav_', 'drmp3_', 'drflac_', 'stb_vorbis_', 'stbi_', 'jar_', 'qoa', 'rl', 'Gui', 'wavellite_raudio_', 'OnSendAudioDataToDevice', 'ReadAudioBufferFrames', 'MixAudioFrames', '__wasm_apply_'];
      const candidateExact = ['__crystal_wasm_fiber_trampoline', 'platform_get_mem', '__crystal_once', '~metaclass', '~instance_type'];
      const pcre2StaticExact = ['match', 'internal_dfa_match', 'parse_regex', 'compile_regex', 'compile_branch', 'set_start_bits', 'compare_opcodes', 'auto_possessify', 'study'];
      const matched = new Set();
      let needsFpCastEmu = false;
      const nFns = typeof bMod.getNumFunctions === 'function' ? bMod.getNumFunctions() : 0;
      const fnNames = [];
      let hasPcre2 = false;
      for (let fi = 0; fi < nFns; fi++) {
        const fnRef = bMod.getFunctionByIndex(fi);
        const info = binaryen.getFunctionInfo(fnRef) || {};
        const fnName = info.name || '';
        if (!fnName) continue;
        fnNames.push(fnName);
        if (fnName.startsWith('pcre2_') || fnName.startsWith('_pcre2_')) hasPcre2 = true;
      }
      for (const fnName of fnNames) {
        if (!needsFpCastEmu && (fnName.includes('CDoom::Actionf') || fnName.includes('Doocr::'))) {
          needsFpCastEmu = true;
        }
        for (const ex of candidateExact) if (fnName === ex) matched.add(ex);
        if (hasPcre2) {
          for (const pex of pcre2StaticExact) if (fnName === pex) matched.add(pex);
        }
        for (const pr of candidatePrefixes) if (fnName.startsWith(pr)) matched.add(pr + '*');
        if (fnName.startsWith('~')) {
          if (fnName.endsWith(':init')) matched.add('~*:init');
          else if (fnName.endsWith(':const_init')) matched.add('~*:const_init');
          else if (fnName.endsWith(':read')) matched.add('~*:read');
          else if (fnName.endsWith(':const_read')) matched.add('~*:const_read');
        }
        if (
          fnName.startsWith('__crystal_raise') ||
          fnName.includes('wait_writable') ||
          fnName.includes('print_exception') ||
          fnName.startsWith('*Crystal::System::print_error')
        ) {
          matched.add(fnName);
        }
      }
      binaryen.setPassArgument('asyncify-ignore-imports', '1');
      if (matched.size > 0) {
        binaryen.setPassArgument('asyncify-removelist', Array.from(matched).join(','));
      }
      const passes = [];
      if (needsFpCastEmu) passes.push('fpcast-emu');
      passes.push('asyncify');
      if (release) passes.push('strip-debug', 'strip-producers');
      bMod.runPasses(passes);
      userWasm = bMod.emitBinary();
      bMod.dispose();
    }

    assert.ok(WebAssembly.validate(userWasm), 'Compiled user_program.wasm must pass V8 WebAssembly.validate');
    const dsoMemSize = parseDylink0MemorySize(userWasm);

    const stdinBytes = Buffer.from(stdin, 'utf8');
    let stdinPos = 0;
    let ptyRaw = 0;
    let ptyEcho = 1;
    const boundPorts = [];
    const outChunks = [];
    const errChunks = [];
    let dsoAudioPump = null;
    let audioEstEndMs = 0;
    let audioSampleRate = 44100;
    const audioStats = { initCount: 0, pushedFrames: 0, pushedChunks: 0, peak: 0 };

    globalThis.__wavelliteHost = {
      ptySetMode(r, e) { ptyRaw = r | 0; ptyEcho = e | 0; return 0; },
      ptyGetMode() { return { raw: ptyRaw, echo: ptyEcho }; },
      ptyHasReady() { return stdinPos < stdinBytes.length ? 1 : 0; },
      ptyRead(heapU8, dstPtr, maxLen) {
        if (stdinPos >= stdinBytes.length) return 0;
        if (ptyRaw) {
          const n = Math.min(maxLen, stdinBytes.length - stdinPos);
          for (let i = 0; i < n; i++) heapU8[dstPtr + i] = stdinBytes[stdinPos++];
          return n;
        }
        let copied = 0;
        while (copied < maxLen && stdinPos < stdinBytes.length) {
          const b = stdinBytes[stdinPos++];
          heapU8[dstPtr + copied++] = b;
          if (b === 10) break;
        }
        return copied;
      },
      waitMs(ms) {
        if (dsoAudioPump && audioStats.initCount > 0) {
          try { dsoAudioPump(); } catch (_) {}
        }
        if (ms > 0) {
          const sab = new SharedArrayBuffer(4);
          let rem = Math.min(ms, 40);
          while (rem > 0) {
            const sl = Math.min(rem, 10);
            Atomics.wait(new Int32Array(sab), 0, 0, sl);
            rem -= sl;
            if (dsoAudioPump && audioStats.initCount > 0) {
              try { dsoAudioPump(); } catch (_) {}
            }
          }
        }
        return 0;
      },
      netNotifyPort(port, proto, isOpen) {
        boundPorts.push({ port, proto: proto === 2 ? 'udp' : 'tcp', open: Boolean(isOpen) });
      },
      netPollPacket() { return null; },
      netUiSend() {},
      netUiClose() {},
      audioInit(sr) {
        audioSampleRate = (sr | 0) > 0 ? (sr | 0) : 44100;
        audioEstEndMs = performance.now();
        audioStats.initCount++;
        return 0;
      },
      audioClose() {
        audioEstEndMs = 0;
      },
      audioQueuedFrames() {
        const now = performance.now();
        if (audioEstEndMs <= now) return 0;
        return Math.round(((audioEstEndMs - now) / 1000) * audioSampleRate);
      },
      audioPushPcm(interleavedF32, frameCount, sr) {
        const frames = frameCount | 0;
        const rate = (sr | 0) > 0 ? (sr | 0) : audioSampleRate;
        const now = performance.now();
        if (audioEstEndMs < now) audioEstEndMs = now;
        audioEstEndMs += (frames / rate) * 1000;
        audioStats.pushedFrames += frames;
        audioStats.pushedChunks++;
        for (let i = 0; i < interleavedF32.length; i++) {
          const a = Math.abs(interleavedF32[i]);
          if (a > audioStats.peak) audioStats.peak = a;
        }
      },
    };

    activeEnvHook = {
      isatty: (fd) => (fd === 0 || fd === 1 || fd === 2 ? 1 : 0),
      ioctl: (wasmMem, fd, reqCode, argPtr) => {
        const rNum = Number(reqCode) >>> 0;
        if ((rNum === 0x5413 || rNum === 0x40087468) && (fd === 0 || fd === 1 || fd === 2)) {
          const dv = new DataView(wasmMem.buffer, argPtr, 8);
          dv.setUint16(0, rows, true);
          dv.setUint16(2, cols, true);
          dv.setUint16(4, cols * 8, true);
          dv.setUint16(6, rows * 16, true);
          return 0;
        }
        return -1;
      },
      poll: (wasmMem, fdsPtr, nfds) => {
        const dv = new DataView(wasmMem.buffer);
        let ready = 0;
        for (let i = 0; i < nfds; i++) {
          const base = fdsPtr + i * 8;
          const fd = dv.getInt32(base, true);
          const ev = dv.getInt16(base + 4, true);
          let rev = 0;
          if (fd === 0 && (ev & 1) && stdinPos < stdinBytes.length) rev |= 1;
          dv.setInt16(base + 6, rev, true);
          if (rev) ready++;
        }
        return ready;
      },
    };

    const runnerMod = await WavelliteRunnerModule({
      wasmBinary: runnerWasmBytes,
      locateFile: (p) => path.join(distWasmDir, p),
      preRun: [
        (m) => {
          m.FS.init(
            () => (stdinPos < stdinBytes.length ? stdinBytes[stdinPos++] : null),
            (ch) => { if (ch !== null && ch !== undefined) outChunks.push(ch & 0xff); },
            (ch) => { if (ch !== null && ch !== undefined) errChunks.push(ch & 0xff); }
          );
        },
      ],
    });

    mkdirpMem(runnerMod.FS, '/work/project');
    for (const [name, content] of Object.entries(filesMap)) {
      const full = '/work/project/' + name;
      mkdirpMem(runnerMod.FS, full.slice(0, full.lastIndexOf('/')));
      runnerMod.FS.writeFile(full, Buffer.from(content, 'utf8'));
    }
    runnerMod.FS.chdir('/work/project');
    runnerMod.FS.writeFile('/tmp/user_program.wasm', userWasm);

    lastCapturedMemoryBase = 0;
    await runnerMod.loadDynamicLibrary('/tmp/user_program.wasm', {
      loadAsync: true,
      global: true,
      nodelete: true,
    });

    const lib = runnerMod.LDSO.loadedLibsByName['/tmp/user_program.wasm'];
    const entryFn = lib.exports.__wavellite_user_entry;
    assert.equal(typeof entryFn, 'function', '__wavellite_user_entry must be exported');
    if (typeof lib.exports.wavellite_raudio_pump === 'function') {
      dsoAudioPump = lib.exports.wavellite_raudio_pump;
    }

    const dsoStart = lastCapturedMemoryBase >>> 0;
    const dsoEnd = (dsoStart + dsoMemSize) >>> 0;

    const sp = runnerMod.stackSave();
    const cliTokens = [entry, ...splitCliArgs(argv)];
    const ptrArgv = runnerMod.stackAlloc((cliTokens.length + 1) * 4);
    const heap32 = runnerMod.HEAPU32 || new Uint32Array(runnerMod.wasmMemory.buffer);
    for (let i = 0; i < cliTokens.length; i++) {
      const tok = cliTokens[i];
      const bLen = runnerMod.lengthBytesUTF8(tok) + 1;
      const pTok = runnerMod.stackAlloc(bLen);
      runnerMod.stringToUTF8(tok, pTok, bLen);
      heap32[(ptrArgv >> 2) + i] = pTok;
    }
    heap32[(ptrArgv >> 2) + cliTokens.length] = 0;

    let exitCode = 0;
    try {
      exitCode = entryFn(dsoStart, dsoEnd, cliTokens.length, ptrArgv) | 0;
    } catch (err) {
      if (err && (err.name === 'ExitStatus' || typeof err.status === 'number')) {
        exitCode = err.status | 0;
      } else {
        throw err;
      }
    } finally {
      dsoAudioPump = null;
      activeEnvHook = null;
      globalThis.__wavelliteHost = null;
      runnerMod.stackRestore(sp);
      runnerMod._wavellite_flush_stdio();
    }

    return {
      buildRc: 0,
      diags: diags.slice(),
      stagesCount: stages.length,
      boundPorts,
      audioStats,
      stdout: Buffer.from(outChunks).toString('utf8'),
      stderr: Buffer.from(errChunks).toString('utf8'),
      exitCode,
    };
  }

  const onlyExamplesFilter = process.env.WAVELLITE_ONLY_EXAMPLES
    ? new Set(process.env.WAVELLITE_ONLY_EXAMPLES.split(',').map((s) => s.trim()).filter(Boolean))
    : null;

  if (!onlyExamplesFilter) {
  // 3. Multi-file project + Boehm GC class variable roots + generics + macros
  console.log('[3/10] Compiling & running multi-file project + Boehm GC stress test...');
  const res1 = await compileAndRun({
    'main.cr': `
      require "./store"
      5000.times { |i| Store.record("item_#{i}") }
      GC.collect
      puts "Total=#{Store.count} First=#{Store.first} Last=#{Store.last}"
    `,
    'store.cr': `
      class Store
        @@items = [] of String
        def self.record(v : String)
          @@items << v
        end
        def self.count; @@items.size; end
        def self.first; @@items.first; end
        def self.last; @@items.last; end
      end
    `,
  });
  assert.equal(res1.buildRc, 0, 'Multi-file build failed: ' + JSON.stringify(res1.diags));
  assert.equal(res1.exitCode, 0);
  assert.equal(res1.stdout.trim(), 'Total=5000 First=item_0 Last=item_4999');

  // 3b. Crystal::WasmGC LLVM root spilling under -O3 release WITHOUT Binaryen (asyncify: false)
  // Proves disguised MixedUnionType (Int64 | String, Int32 | Array(String)) SSA roots survive GC.collect!
  const wasmGcRes = await compileAndRun(
    {
      'main.cr': `
        @[NoInline]
        def make_mixed_union(i : Int32) : Int64 | String
          i.even? ? "mineral_union_payload_#{i}_#{"x" * 48}" : i.to_i64
        end

        @[NoInline]
        def churn_gc_heap : Nil
          4000.times { |k| Bytes.new(128, (k & 0xff).to_u8) }
          GC.collect
        end

        @[NoInline]
        def verify_union_roots : String
          u1 = make_mixed_union(42)
          u2 : Int32 | Array(String) = ["wavellite_gc_a_#{10 + 1}", "wavellite_gc_b_#{20 + 2}"]
          churn_gc_heap
          s1 = u1.is_a?(String) ? u1[0, 24] : "bad"
          s2 = u2.is_a?(Array(String)) ? u2.join("+") : "bad"
          "#{s1}|#{s2}"
        end

        puts verify_union_roots
      `,
    },
    { release: true, asyncify: false }
  );
  assert.equal(wasmGcRes.buildRc, 0, 'WasmGC release build failed: ' + JSON.stringify(wasmGcRes.diags));
  assert.equal(wasmGcRes.exitCode, 0, 'WasmGC release stderr: ' + wasmGcRes.stderr);
  assert.equal(wasmGcRes.stdout.trim(), 'mineral_union_payload_42|wavellite_gc_a_11+wavellite_gc_b_22');
  console.log(`       Multi-file + Crystal::WasmGC -O3 MixedUnionType roots (zero Binaryen) OK (${res1.stagesCount} compiler progress events).`);

  // 4. JSON + PCRE2 Regex + Virtual FS + Gzip + STDIN
  console.log('[4/10] Compiling & running JSON + PCRE2 Regex + Gzip VFS + STDIN...');
  const res2 = await compileAndRun(
    {
      'main.cr': `
        require "json"
        require "compress/gzip"

        line = STDIN.gets || ""
        m = /name=(?<who>[a-z]+)/i.match(line)
        who = m.try(&.["who"]) || "none"
        raw = File.read("hello.txt").strip

        io = IO::Memory.new
        Compress::Gzip::Writer.open(io) { |gz| gz.print("#{who}:#{raw}") }
        io.rewind
        unzipped = Compress::Gzip::Reader.open(io, &.gets_to_end)
        puts({result: unzipped}.to_json)
      `,
      'hello.txt': 'wavellite-vfs',
    },
    { stdin: 'name=CrystalWasm\n' }
  );
  assert.equal(res2.buildRc, 0, 'Stdlib features build failed: ' + JSON.stringify(res2.diags));
  assert.equal(res2.exitCode, 0);
  assert.equal(res2.stdout.trim(), '{"result":"CrystalWasm:wavellite-vfs"}');
  console.log('       JSON + PCRE2 + Gzip + VFS + STDIN OK.');

  // 5. WebAssembly Exceptions (`raise` / `rescue` + unhandled exception STDERR)
  console.log('[5/10] Testing WebAssembly Exception handling (`raise` / `rescue` + unhandled exit)...');
  const res3 = await compileAndRun({
    'main.cr': `
      class CustomMineralError < Exception; end
      begin
        raise CustomMineralError.new("cleavage plane fracture")
      rescue ex : CustomMineralError
        puts "Caught: #{ex.message}"
      end
      raise "intentional top-level error"
    `,
  });
  assert.equal(res3.buildRc, 0);
  assert.equal(res3.exitCode, 1);
  assert.match(res3.stdout, /Caught: cleavage plane fracture/);
  assert.match(res3.stderr, /Unhandled exception: intentional top-level error/);
  console.log('       WebAssembly Exceptions OK.');

  // 6. Structured Diagnostics & Cooperative Cancellation
  console.log('[6/10] Testing compiler diagnostics & cooperative cancellation...');
  const errRes = await compileAndRun({
    'main.cr': 'def broken(x : Int32) : String\n  x + 1\nend\nbroken(5)\n',
  });
  assert.notEqual(errRes.buildRc, 0);
  assert.ok(errRes.diags.length >= 1);
  assert.equal(errRes.diags[0].severity, 'error');
  assert.ok(errRes.diags[0].line >= 1);

  shouldCancel = true;
  const cancelRc = compilerMod.ccall(
    'wavellite_compiler_wasm_build',
    'number',
    ['string'],
    [JSON.stringify({ entry: '/work/project/main.cr', output: '/work/cancelled.wasm', cache_dir: '/cache' })]
  );
  assert.equal(cancelRc, 130, 'Cancelled build must return EXIT_CANCELLED (130)');
  shouldCancel = false;
  console.log('       Diagnostics & cancellation OK.');

  // 7. Cooperative Fibers (`spawn` + `Channel` + `sleep` + `Fiber.yield` + `rescue`/`ensure` WASM EH + Boehm GC)
  console.log('[7/10] Testing Cooperative Fibers (`spawn`, `Channel`, `sleep`, `rescue`/`ensure` yields, `GC.collect`)...');
  const fiberRes = await compileAndRun(
    {
      'main.cr': `
        class RecoverableFiberError < Exception; end

        ch = Channel(Int32).new(4)
        events = Channel(String).new(8)
        4.times do |idx|
          spawn do
            acc = 0
            begin
              (1..10).each do |n|
                acc += (idx + 1) * n
                Fiber.yield
              end
              raise RecoverableFiberError.new("yield-in-rescue-#{idx}") if idx.even?
            rescue ex : RecoverableFiberError
              Fiber.yield
              sleep 2.milliseconds
              events.send(ex.message.not_nil!)
            ensure
              Fiber.yield
              GC.collect
              events.send("ensure-#{idx}")
            end
            ch.send(acc)
          end
        end
        total = 0
        4.times { total += ch.receive }
        ev_list = Array(String).new(6) { events.receive }.sort!

        # Verify Crystal 1.23+ RFC 0014 select + timeout(...) on EventLoop::Emscripten (#18143)
        idle_ch = Channel(String).new
        sel_timeout = select
        when msg = idle_ch.receive
          "unexpected:#{msg}"
        when timeout(5.milliseconds)
          "timed_out"
        end

        ready_ch = Channel(String).new(1)
        spawn { ready_ch.send("delivered") }
        sel_delivered = select
        when msg = ready_ch.receive
          msg
        when timeout(250.milliseconds)
          "unexpected_timeout"
        end

        puts "FIBERS_SUM=#{total}|EH=#{ev_list.join(",")}|SEL=#{sel_timeout},#{sel_delivered}"
      `,
    },
    { release: true }
  );
  assert.equal(fiberRes.buildRc, 0, 'Fiber build failed: ' + JSON.stringify(fiberRes.diags));
  assert.equal(fiberRes.exitCode, 0, 'Fiber run stderr: ' + fiberRes.stderr);
  assert.equal(
    fiberRes.stdout.trim(),
    'FIBERS_SUM=550|EH=ensure-0,ensure-1,ensure-2,ensure-3,yield-in-rescue-0,yield-in-rescue-2|SEL=timed_out,delivered'
  );
  console.log('       Cooperative Fibers + select/timeout + WASM EH rescue/ensure yields + Binaryen Asyncify (-O3) OK.');

  // 8. Virtual PTY (`tty?`, `STDIN.raw`, Opal 64-bit `ioctl(TIOCGWINSZ)` & `poll`)
  console.log('[8/10] Testing Virtual PTY (`tty?`, `STDIN.raw`, Opal 64-bit `ioctl` & `poll`)...');
  const ptyRes = await compileAndRun(
    {
      'main.cr': `
        lib LibOpalProbe
          struct Winsize
            ws_row : UInt16
            ws_col : UInt16
            ws_xpixel : UInt16
            ws_ypixel : UInt16
          end
          struct PollFD
            fd : Int32
            events : Int16
            revents : Int16
          end
          fun ioctl(fd : Int32, request : UInt64, arg : Winsize*) : Int32
          fun opal_poll = poll(fds : Void*, nfds : UInt64, timeout : Int32) : Int32
        end

        ws = LibOpalProbe::Winsize.new
        rc = LibOpalProbe.ioctl(1, 0x5413_u64, pointerof(ws))
        pfd = LibOpalProbe::PollFD.new(fd: 0, events: 1_i16, revents: 0_i16)
        ready = LibOpalProbe.opal_poll(pointerof(pfd).as(Void*), 1_u64, 5)

        buf = Bytes.new(16)
        n = 0
        STDIN.raw do
          n = STDIN.read(buf)
        end
        puts "TTY=#{STDIN.tty? && STDOUT.tty?} IOCTL=#{rc}:#{ws.ws_col}x#{ws.ws_row} POLL=#{ready} RAW=#{buf[0, n].hexstring}"
      `,
    },
    { stdin: '\x1b[A', cols: 112, rows: 36 }
  );
  assert.equal(ptyRes.buildRc, 0, 'PTY build failed: ' + JSON.stringify(ptyRes.diags));
  assert.equal(ptyRes.exitCode, 0, 'PTY stderr: ' + ptyRes.stderr);
  assert.equal(ptyRes.stdout.trim(), 'TTY=true IOCTL=0:112x36 POLL=1 RAW=1b5b41');
  console.log('       Virtual PTY & Opal 64-bit ioctl/poll ABI OK.');

  // 9. Virtual Loopback TCPServer + TCPSocket + UDPSocket + External Sandbox Guard
  console.log('[9/10] Testing Virtual Loopback TCPServer, TCPSocket, and UDPSocket...');
  const sockRes = await compileAndRun({
    'main.cr': `
      require "socket"

      tcp_srv = TCPServer.new("127.0.0.1", 9101)
      spawn do
        if client = tcp_srv.accept?
          msg = client.gets || ""
          client.puts "ECHO:#{msg.upcase}"
          client.close
        end
      end

      tcp_reply = TCPSocket.open("localhost", 9101) do |s|
        s.puts "wavellite"
        s.gets
      end

      udp_srv = UDPSocket.new
      udp_srv.bind("127.0.0.1", 9102)
      spawn do
        dgram, sender = udp_srv.receive
        udp_srv.send("DGRAM:#{dgram.reverse}", to: sender)
      end

      udp_cli = UDPSocket.new
      udp_cli.connect("127.0.0.1", 9102)
      udp_cli.send("crystal")
      udp_reply, _ = udp_cli.receive

      sandbox_blocked = false
      begin
        TCPSocket.new("example.org", 9999)
      rescue ex : Socket::ConnectError
        sandbox_blocked = ex.message.to_s.includes?("example.org")
      end

      udp_cli.close
      udp_srv.close
      tcp_srv.close
      puts "#{tcp_reply}|#{udp_reply}|BLOCKED=#{sandbox_blocked}"
    `,
  });
  assert.equal(sockRes.buildRc, 0, 'Socket build failed: ' + JSON.stringify(sockRes.diags));
  assert.equal(sockRes.exitCode, 0, 'Socket stderr: ' + sockRes.stderr);
  assert.equal(sockRes.stdout.trim(), 'ECHO:WAVELLITE|DGRAM:latsyrc|BLOCKED=true');
  assert.ok(sockRes.boundPorts.some((p) => p.port === 9101 && p.proto === 'tcp' && p.open));
  assert.ok(sockRes.boundPorts.some((p) => p.port === 9102 && p.proto === 'udp' && p.open));
  console.log('       Virtual TCP & UDP Loopback OK.');

  // 10. Full In-Process HTTP::Server + HTTP::Client + HTTP::WebSocket Roundtrip
  console.log('[10/10] Testing in-process HTTP::Server + HTTP::Client + HTTP::WebSocket...');
  const httpRes = await compileAndRun({
    'main.cr': `
      require "http/server"
      require "http/client"
      require "http/web_socket"
      require "json"

      ws_handler = HTTP::WebSocketHandler.new do |ws, ctx|
        next unless ctx.request.path == "/ws"
        ws.on_message do |msg|
          ws.send("WS_OK:#{msg}")
          ws.close
        end
      end

      server = HTTP::Server.new([ws_handler]) do |ctx|
        ctx.response.content_type = "application/json"
        ctx.response.print({status: "ok", path: ctx.request.path}.to_json)
      end

      addr = server.bind_tcp("127.0.0.1", 8189)
      spawn { server.listen }
      Fiber.yield

      resp = HTTP::Client.get("http://127.0.0.1:#{addr.port}/mineral")

      ws_got = ""
      ws = HTTP::WebSocket.new("ws://127.0.0.1:#{addr.port}/ws")
      ws.on_message { |m| ws_got = m }
      spawn do
        Fiber.yield
        ws.send("opal")
      end
      ws.run

      server.close
      puts "HTTP=#{resp.status_code}:#{resp.body}|#{ws_got}"
    `,
  });
  assert.equal(httpRes.buildRc, 0, 'HTTP/WS build failed: ' + JSON.stringify(httpRes.diags));
  assert.equal(httpRes.exitCode, 0, 'HTTP/WS stderr: ' + httpRes.stderr);
  assert.equal(httpRes.stdout.trim(), 'HTTP=200:{"status":"ok","path":"/mineral"}|WS_OK:opal');
  console.log('        HTTP::Server + HTTP::Client + HTTP::WebSocket OK.');

  // 10b. Raylib 6.0 / Raygui 5.0 / ADLMIDI Link Kit + Crystal::ABI::Wasm32 Struct Returns + ExecutionContext + Macro `date`
  console.log('[10b/11] Testing Raylib/Raygui/ADLMIDI link kit, Wasm32 struct-return ABI, ExecutionContext, and Macro `date`...');
  for (const libName of ['libraylib.a', 'libraygui.a', 'libADLMIDI.a']) {
    const st = cFS.stat('/web_link_kit/' + libName);
    assert.ok(st && st.size > 1024, `Expected /web_link_kit/${libName} to be extracted and non-empty`);
  }
  const rayAbiRes = await compileAndRun({
    'main.cr': `
      BUILD_STAMP = {{ "#{ \`date -u +"%Y-%m-%d UTC"\`.strip }" }}

      lib LibRayAbiProbe
        struct Vector2
          x : Float32
          y : Float32
        end
        struct Color
          r : UInt8
          g : UInt8
          b : UInt8
          a : UInt8
        end
        struct Rectangle
          x : Float32
          y : Float32
          width : Float32
          height : Float32
        end

        fun vector2_add = Vector2Add(v1 : Vector2, v2 : Vector2) : Vector2
        fun color_from_hsv = ColorFromHSV(hue : Float32, saturation : Float32, value : Float32) : Color
        fun check_collision_circle_rec = CheckCollisionCircleRec(center : Vector2, radius : Float32, rec : Rectangle) : Bool

        struct AudioStream
          buffer : Void*
          processor : Void*
          sample_rate : UInt32
          sample_size : UInt32
          channels : UInt32
        end

        fun init_audio_device = InitAudioDevice : Void
        fun close_audio_device = CloseAudioDevice : Void
        fun set_master_volume = SetMasterVolume(vol : Float32) : Void
        fun get_master_volume = GetMasterVolume : Float32
        fun set_audio_stream_buffer_size_default = SetAudioStreamBufferSizeDefault(size : Int32) : Void
        fun load_audio_stream = LoadAudioStream(sample_rate : UInt32, sample_size : UInt32, channels : UInt32) : AudioStream
        fun unload_audio_stream = UnloadAudioStream(stream : AudioStream) : Void
        fun play_audio_stream = PlayAudioStream(stream : AudioStream) : Void
        fun is_audio_stream_processed = IsAudioStreamProcessed(stream : AudioStream) : Bool
        fun update_audio_stream = UpdateAudioStream(stream : AudioStream, data : Void*, frame_count : Int32) : Void
      end

      lib LibAdlProbe
        fun adl_linkedLibraryVersion : LibC::Char*
        fun adl_init(sample_rate : LibC::Long) : Void*
        fun adl_setNumChips(dev : Void*, n : LibC::Int) : LibC::Int
        fun adl_setBank(dev : Void*, bank : LibC::Int) : LibC::Int
        fun adl_reset(dev : Void*) : Void
        fun adl_rt_resetState(dev : Void*) : Void
        fun adl_rt_patchChange(dev : Void*, ch : UInt8, patch : UInt8) : Void
        fun adl_rt_noteOn(dev : Void*, ch : UInt8, note : UInt8, vel : UInt8) : LibC::Int
        fun adl_generate(dev : Void*, count : LibC::Int, out : Int16*) : LibC::Int
        fun adl_close(dev : Void*) : Void
      end

      Fiber::ExecutionContext.default.resize(1)
      ch = Channel(Int32).new(1)
      iso = Fiber::ExecutionContext::Isolated.new("doom-io-probe") do
        sleep 1.millisecond
        ch.send(77)
      end
      iso_val = ch.receive
      iso.wait

      v = LibRayAbiProbe.vector2_add(
        LibRayAbiProbe::Vector2.new(x: 12.5_f32, y: -3.5_f32),
        LibRayAbiProbe::Vector2.new(x: 7.5_f32, y: 13.5_f32)
      )
      c = LibRayAbiProbe.color_from_hsv(120.0_f32, 1.0_f32, 1.0_f32)
      hit = LibRayAbiProbe.check_collision_circle_rec(
        v,
        5.0_f32,
        LibRayAbiProbe::Rectangle.new(x: 18.0_f32, y: 8.0_f32, width: 10.0_f32, height: 10.0_f32)
      )

      adl_ver = String.new(LibAdlProbe.adl_linkedLibraryVersion)
      dev = LibAdlProbe.adl_init(44100)
      LibAdlProbe.adl_setNumChips(dev, 2)
      LibAdlProbe.adl_setBank(dev, 0)
      LibAdlProbe.adl_rt_resetState(dev)
      LibAdlProbe.adl_rt_noteOn(dev, 0_u8, 60_u8, 127_u8)
      pcm = Slice(Int16).new(4096, 0_i16)
      gen = LibAdlProbe.adl_generate(dev, pcm.size, pcm.to_unsafe)
      peak = pcm.max_of(&.abs)

      # Stream real OPL3 PCM through RAudio AudioStream with SetMasterVolume(10.0) across multiple sleep ticks
      LibRayAbiProbe.init_audio_device
      LibRayAbiProbe.set_master_volume(10.0_f32)
      vol_ok = (LibRayAbiProbe.get_master_volume - 10.0_f32).abs < 0.01_f32
      LibRayAbiProbe.set_audio_stream_buffer_size_default(512)
      stream = LibRayAbiProbe.load_audio_stream(44100_u32, 16_u32, 2_u32)
      LibRayAbiProbe.play_audio_stream(stream)
      stream_buf = Slice(Int16).new(512 * 2, 0_i16)
      stream_updates = 0
      18.times do
        while LibRayAbiProbe.is_audio_stream_processed(stream)
          LibAdlProbe.adl_generate(dev, stream_buf.size, stream_buf.to_unsafe)
          LibRayAbiProbe.update_audio_stream(stream, stream_buf.to_unsafe.as(Void*), 512)
          stream_updates += 1
        end
        sleep 15.milliseconds
      end
      LibRayAbiProbe.unload_audio_stream(stream)
      LibRayAbiProbe.close_audio_device
      LibAdlProbe.adl_close(dev)

      require "digest/sha256"
      require "digest/sha512"
      require "digest/sha1"
      require "digest/md5"

      MAIN_THREAD_REF = Thread.current
      class Fiber::ExecutionContext::Monitor
        private def transfer_schedulers_blocked_on_syscall : Nil
          ExecutionContext.each do |ec|
            ec.each_scheduler do |sched|
              next if sched.thread == MAIN_THREAD_REF
              next unless sched.detach_syscall?
              @busy = true
              pool = ExecutionContext.thread_pool
              pool.detach(sched.thread)
              pool.checkout(sched)
            end
          end
        end
      end

      lib LibCSchedProbe
        fun sched_yield : Int32
      end

      eager_iso = 0
      iso_ctx = Fiber::ExecutionContext::Isolated.new("eager-probe") do
        eager_iso = 99
      end
      # Verify Isolated.new eagerly ran its startup slice before an empty spin check!
      eager_ok = (eager_iso == 99)
      iso_ctx.wait
      LibCSchedProbe.sched_yield

      sha256_ok = Digest::SHA256.hexdigest("abc") == "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"
      sha512_ok = Digest::SHA512.hexdigest("abc").starts_with?("ddaf35a193617abacc417349ae204131")
      sha1_ok = Digest::SHA1.hexdigest("abc") == "a9993e364706816aba3e25717850c26c9cd0d89d"
      md5_ok = Digest::MD5.hexdigest("abc") == "900150983cd24fb0d6963f7d28e17f72"

      puts "STAMP=#{BUILD_STAMP.ends_with?("UTC")}|VEC=#{v.x.to_i},#{v.y.to_i}|HSV=#{c.r},#{c.g},#{c.b},#{c.a}|HIT=#{hit}|ISO=#{iso_val}:#{eager_ok}|DIGEST=#{sha256_ok && sha512_ok && sha1_ok && md5_ok}|ADL=#{!adl_ver.empty?}:#{gen}:#{peak > 0}|VOL10=#{vol_ok}|STREAM=#{stream_updates >= 10}"
    `,
  });
  assert.equal(rayAbiRes.buildRc, 0, 'Raylib/ADLMIDI ABI build failed: ' + JSON.stringify(rayAbiRes.diags));
  assert.equal(rayAbiRes.exitCode, 0, 'Raylib/ADLMIDI ABI stderr: ' + rayAbiRes.stderr);
  assert.equal(
    rayAbiRes.stdout.trim().split('\n').pop(),
    'STAMP=true|VEC=20,10|HSV=0,255,0,255|HIT=true|ISO=77:true|DIGEST=true|ADL=true:4096:true|VOL10=true|STREAM=true'
  );
  assert.ok(rayAbiRes.audioStats.pushedFrames >= 8192, `Expected >= 8192 continuously streamed RAudio frames, got ${JSON.stringify(rayAbiRes.audioStats)}`);
  assert.ok(rayAbiRes.audioStats.peak > 0.08, `Expected amplified SetMasterVolume(10.0) OPL3 PCM peak > 0.08, got ${JSON.stringify(rayAbiRes.audioStats)}`);
  console.log(`        Raylib 6.0 + RAudio Continuous Stream (${rayAbiRes.audioStats.pushedFrames} frames, peak=${rayAbiRes.audioStats.peak.toFixed(3)}) + ADLMIDI OPL3 + doo-cr v0.2.0 Shims OK.`);
  }

  // 11. Compile & Execute EVERY Deterministic Built-In Example in `web/js/examples.js`!
  const tierIds = new Set(EXAMPLE_TIERS.map((t) => t.id));
  const catMap = new Map(EXAMPLE_CATEGORIES.map((c) => [c.id, c]));
  assert.equal(EXAMPLE_TIERS.length, 4, 'Expected 4 example tiers (basic, advanced, macros_dsl, programs)');
  assert.equal(EXAMPLE_CATEGORIES.length, 16, 'Expected 16 example categories');
  assert.equal(EXAMPLES.length, 86, `Expected 86 examples, got ${EXAMPLES.length}`);
  for (const cat of EXAMPLE_CATEGORIES) {
    assert.ok(tierIds.has(cat.tier), `Category '${cat.id}' has unknown tier '${cat.tier}'`);
  }
  const seenIds = new Set();
  for (const ex of EXAMPLES) {
    assert.ok(!seenIds.has(ex.id), `Duplicate example id '${ex.id}'`);
    seenIds.add(ex.id);
    assert.ok(tierIds.has(ex.tier), `Example '${ex.id}' has unknown tier '${ex.tier}'`);
    assert.ok(catMap.has(ex.category), `Example '${ex.id}' has unknown category '${ex.category}'`);
    assert.equal(ex.tier, catMap.get(ex.category).tier, `Example '${ex.id}' tier mismatch with category '${ex.category}'`);
    assert.ok(Array.isArray(ex.tags) && ex.tags.length >= 2, `Example '${ex.id}' should have >= 2 tags`);
  }

  const batchExamples = EXAMPLES.filter(
    (ex) =>
      !ex.interactive &&
      !('shard.yml' in (ex.files || {})) &&
      (!onlyExamplesFilter || onlyExamplesFilter.has(ex.id))
  );
  console.log(`[11/11] Compiling & executing all ${batchExamples.length} deterministic stdlib examples from web/js/examples.js...`);
  const exampleFailures = [];
  for (let i = 0; i < batchExamples.length; i++) {
    const ex = batchExamples[i];
    try {
      const exRes = await compileAndRun(ex.files, {
        entry: ex.entry || 'main.cr',
        stdin: ex.stdin || '',
        argv: ex.argv || '',
      });
      if (exRes.buildRc !== 0) {
        exampleFailures.push(`[${ex.category}/${ex.id}] build failed: ${JSON.stringify(exRes.diags)}`);
        console.log(`        ✗ (${i + 1}/${batchExamples.length}) [${ex.category}] ${ex.id} (BUILD FAILED)`);
      } else if (exRes.exitCode !== 0) {
        exampleFailures.push(`[${ex.category}/${ex.id}] exit=${exRes.exitCode} stderr=${exRes.stderr} stdout=${exRes.stdout}`);
        console.log(`        ✗ (${i + 1}/${batchExamples.length}) [${ex.category}] ${ex.id} (EXIT ${exRes.exitCode})`);
      } else if (exRes.stderr.includes('Unhandled exception')) {
        exampleFailures.push(`[${ex.category}/${ex.id}] background fiber exception in stderr: ${exRes.stderr}`);
        console.log(`        ✗ (${i + 1}/${batchExamples.length}) [${ex.category}] ${ex.id} (FIBER EXCEPTION)`);
      } else if (!exRes.stdout.trim()) {
        exampleFailures.push(`[${ex.category}/${ex.id}] empty stdout`);
        console.log(`        ✗ (${i + 1}/${batchExamples.length}) [${ex.category}] ${ex.id} (EMPTY STDOUT)`);
      } else {
        console.log(`        ✓ (${i + 1}/${batchExamples.length}) [${ex.category}] ${ex.id}`);
      }
    } catch (err) {
      compilerMod = null;
      const msg = err && err.stack ? err.stack : typeof err === 'object' ? JSON.stringify(err) : String(err);
      exampleFailures.push(`[${ex.category}/${ex.id}] runtime exception: ${msg}`);
      console.log(`        ✗ (${i + 1}/${batchExamples.length}) [${ex.category}] ${ex.id} (EXCEPTION: ${msg})`);
    }
  }
  assert.equal(exampleFailures.length, 0, `Examples failed:\n` + exampleFailures.join('\n\n'));

  console.log(`\n✓ ALL 11 WAVELLITE V8 PIPELINE SPECS + ${batchExamples.length} CRYSTAL FEATURE EXAMPLES PASSED!`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
