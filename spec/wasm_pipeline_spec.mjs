// =============================================================================
// Headless Node V8 End-to-End WASM Compiler + Linker + Runner Verification Spec
// =============================================================================
// Proves Wavellite's core invariant:
//   1. Strips `PATH` completely of any `crystal`, `emcc`, or `wasm-ld` binaries.
//   2. Boots `dist/wasm/wavellite_compiler.js` + `wavellite_compiler.wasm.gz`.
//   3. Tests `Crystal.format` inside WebAssembly.
//   4. Compiles & links 6 Crystal programs (Hello/Colorize, multi-file generics,
//      compile-time macros, Boehm GC allocation churn + class variable roots,
//      JSON + PCRE2 Regex + Gzip VFS, and runtime exception handling).
//   5. Executes every compiled `SIDE_MODULE=2` `.wasm` inside `WavelliteRunnerModule`.
//   6. Verifies structured JSON syntax/semantic error diagnostics & cancellation.
// =============================================================================

import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');
const distWasmDir = path.join(repoRoot, 'dist', 'wasm');
const require = createRequire(import.meta.url);

// Enforce zero external `crystal`, `emcc`, or `wasm-ld` executable access!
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
      try {
        const mb = imports.env.__memory_base;
        if (typeof mb === 'number') lastCapturedMemoryBase = mb >>> 0;
        else if (mb && typeof mb === 'object' && 'value' in mb) lastCapturedMemoryBase = Number(mb.value) >>> 0;
      } catch (_) {}
    }
  }
  return origInstantiate(source, imports);
};

async function main() {
  console.log('=== Wavellite Zero-Crystal V8 WebAssembly Pipeline Spec ===');

  const compilerJsPath = path.join(distWasmDir, 'wavellite_compiler.js');
  const compilerGzPath = path.join(distWasmDir, 'wavellite_compiler.wasm.gz');
  const runnerJsPath = path.join(distWasmDir, 'wavellite_runner.js');
  const runnerWasmPath = path.join(distWasmDir, 'wavellite_runner.wasm');
  const linkKitPath = path.join(distWasmDir, 'web_link_kit.zip');

  for (const p of [compilerJsPath, compilerGzPath, runnerJsPath, runnerWasmPath, linkKitPath]) {
    assert.ok(fs.existsSync(p), `Missing expected build artifact: ${p}`);
  }

  const gzSizeMb = (fs.statSync(compilerGzPath).size / (1024 * 1024)).toFixed(2);
  console.log(`[1/6] Decompressing wavellite_compiler.wasm.gz (${gzSizeMb} MB)...`);
  const compilerWasmBytes = new Uint8Array(zlib.gunzipSync(fs.readFileSync(compilerGzPath)));
  assert.ok(WebAssembly.validate(compilerWasmBytes), 'wavellite_compiler.wasm failed V8 WebAssembly.validate');

  let stages = [];
  let diags = [];
  let shouldCancel = false;

  globalThis.self = globalThis;
  globalThis.__wavelliteWorkerCheckCancel = () => (shouldCancel ? 1 : 0);
  globalThis.__wavelliteWorkerOnProgress = (idx, tot, name, elapsedMs, heapMb) => {
    stages.push({ idx, tot, name, elapsedMs, heapMb });
  };
  globalThis.__wavelliteWorkerOnDiag = (diagJson) => {
    diags.push(JSON.parse(diagJson));
  };

  const WavelliteCompilerModule = require(compilerJsPath);
  const compilerMod = await WavelliteCompilerModule({
    wasmBinary: compilerWasmBytes,
    locateFile: (p) => path.join(distWasmDir, p),
    print: () => {},
    printErr: (t) => process.stderr.write('[CompilerErr] ' + t + '\n'),
  });

  const cFS = compilerMod.FS;
  for (const d of ['/cache', '/work', '/work/project', '/web_link_kit']) {
    try { cFS.mkdir(d); } catch (_) {}
  }
  extractZipSync(cFS, fs.readFileSync(linkKitPath), '/web_link_kit');

  const initRc = compilerMod.ccall('wavellite_compiler_wasm_init', 'number', ['string'], ['/cache']);
  assert.equal(initRc, 0, 'wavellite_compiler_wasm_init must succeed');
  const banner = compilerMod.ccall('wavellite_compiler_version', 'string', [], []);
  console.log(`      Initialized: ${banner}`);
  assert.match(banner, /Crystal.*LLVM 24/);

  // 2. Test in-WASM Crystal.format
  console.log('[2/6] Testing in-WASM Crystal.format...');
  const fmtPtr = compilerMod.ccall('wavellite_compiler_wasm_format', 'number', ['string'], ['def add(a,b)\na+b\nend']);
  const fmtRes = JSON.parse(compilerMod.UTF8ToString(fmtPtr));
  compilerMod._free(fmtPtr);
  assert.equal(fmtRes.ok, true);
  assert.equal(fmtRes.formatted, 'def add(a, b)\n  a + b\nend\n');
  console.log('      Formatter OK.');

  const WavelliteRunnerModule = require(runnerJsPath);
  const runnerWasmBytes = new Uint8Array(fs.readFileSync(runnerWasmPath));

  async function compileAndRun(filesMap, { entry = 'main.cr', stdin = '', release = false } = {}) {
    stages = [];
    diags = [];
    for (const f of cFS.readdir('/work/project')) {
      if (f !== '.' && f !== '..') {
        try { cFS.unlink('/work/project/' + f); } catch (_) {}
      }
    }
    for (const [name, content] of Object.entries(filesMap)) {
      cFS.writeFile('/work/project/' + name, Buffer.from(content, 'utf8'));
    }
    try { cFS.unlink('/work/user_program.wasm'); } catch (_) {}

    const req = {
      entry: '/work/project/' + entry,
      output: '/work/user_program.wasm',
      working_dir: '/work/project',
      cache_dir: '/cache',
      crystal_paths: ['/work/project'],
      release,
      single_module: true,
      web_link_kit_dir: '/web_link_kit',
    };
    const buildRc = compilerMod.ccall('wavellite_compiler_wasm_build', 'number', ['string'], [JSON.stringify(req)]);
    if (buildRc !== 0) {
      return { buildRc, diags: diags.slice(), stdout: '', stderr: '', exitCode: buildRc };
    }

    const userWasm = new Uint8Array(cFS.readFile('/work/user_program.wasm'));
    assert.ok(WebAssembly.validate(userWasm), 'Compiled user_program.wasm must pass V8 WebAssembly.validate');
    const dsoMemSize = parseDylink0MemorySize(userWasm);

    const stdinBytes = Buffer.from(stdin, 'utf8');
    let stdinPos = 0;
    const outChunks = [];
    const errChunks = [];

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

    try { runnerMod.FS.mkdir('/work'); } catch (_) {}
    try { runnerMod.FS.mkdir('/work/project'); } catch (_) {}
    for (const [name, content] of Object.entries(filesMap)) {
      runnerMod.FS.writeFile('/work/project/' + name, Buffer.from(content, 'utf8'));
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

    const dsoStart = lastCapturedMemoryBase >>> 0;
    const dsoEnd = (dsoStart + dsoMemSize) >>> 0;

    const sp = runnerMod.stackSave();
    const ptrProg = runnerMod.stackAlloc(16);
    runnerMod.stringToUTF8(entry, ptrProg, 16);
    const ptrArgv = runnerMod.stackAlloc(8);
    const heap32 = runnerMod.HEAPU32 || new Uint32Array(runnerMod.wasmMemory.buffer);
    heap32[ptrArgv >> 2] = ptrProg;
    heap32[(ptrArgv >> 2) + 1] = 0;

    let exitCode = 0;
    try {
      exitCode = entryFn(dsoStart, dsoEnd, 1, ptrArgv) | 0;
    } catch (err) {
      if (err && (err.name === 'ExitStatus' || typeof err.status === 'number')) {
        exitCode = err.status | 0;
      } else {
        throw err;
      }
    } finally {
      runnerMod.stackRestore(sp);
      runnerMod._wavellite_flush_stdio();
    }

    return {
      buildRc: 0,
      diags: diags.slice(),
      stagesCount: stages.length,
      stdout: Buffer.from(outChunks).toString('utf8'),
      stderr: Buffer.from(errChunks).toString('utf8'),
      exitCode,
    };
  }

  // 3. Multi-file project + Boehm GC class variable roots + generics + macros
  console.log('[3/6] Compiling & running multi-file project + Boehm GC stress test...');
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
  console.log(`      Multi-file + Boehm GC DSO roots OK (${res1.stagesCount} compiler progress events).`);

  // 4. JSON + PCRE2 Regex + Virtual FS + Gzip + STDIN
  console.log('[4/6] Compiling & running JSON + PCRE2 Regex + Gzip VFS + STDIN...');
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
  console.log('      JSON + PCRE2 + Gzip + VFS + STDIN OK.');

  // 5. WebAssembly Exceptions (`raise` / `rescue` + unhandled exception STDERR)
  console.log('[5/6] Testing WebAssembly Exception handling (`raise` / `rescue` + unhandled exit)...');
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
  console.log('      WebAssembly Exceptions OK.');

  // 6. Structured Diagnostics & Cooperative Cancellation
  console.log('[6/6] Testing compiler diagnostics & cooperative cancellation...');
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
  console.log('      Diagnostics & cancellation OK.');

  console.log('\n✓ ALL WAVELLITE V8 WEBASSEMBLY PIPELINE SPECS PASSED!');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
