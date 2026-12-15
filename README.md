# Wavellite 💎

<!-- carbon:badges -->
[![CI](https://github.com/sol-vin/wavellite/actions/workflows/ci.yml/badge.svg)](https://github.com/sol-vin/wavellite/actions/workflows/ci.yml)
[![Crystal](https://img.shields.io/badge/crystal-%3E%3D%201.20.0-black.svg)](https://crystal-lang.org)
[![Version](https://img.shields.io/badge/version-0.1.2-blue.svg)](https://github.com/sol-vin/wavellite/releases)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Docs](https://img.shields.io/badge/docs-Live%20Playground-blue.svg)](https://sol-vin.github.io/wavellite/)
<!-- /carbon:badges -->

**Wavellite** is a 100% client-side Crystal code playground and multi-file project workspace (inspired by `carc.in`) powered by the **Crystal compiler, LLVM 24 WebAssembly backend, and LLD (`wasm-ld`) compiled directly to WebAssembly**.

The entire site compiles down to static HTML, CSS, JavaScript, and `.wasm` assets hosted directly on **GitHub Pages** at **[sol-vin.github.io/wavellite](https://sol-vin.github.io/wavellite/)**—with **zero backend servers** and **zero runtime calls to any external `crystal` executable**.

---

## Key Capabilities

- **True In-Browser Crystal Compilation (`wavellite_compiler.wasm`)** — Runs [`sol-vin/crystal`](https://github.com/sol-vin/crystal) (`wasm32-emscripten`) + LLVM 24 `WebAssembly` code generation + in-process `lld::wasm::link` inside a dedicated Web Worker with an embedded compressed Crystal standard library (`Crystal::VirtualFS`).
- **Isolated Sandbox Execution (`wavellite_runner.wasm`)** — Runs compiled user programs (`SIDE_MODULE=2`) inside a disposable Web Worker hosting an Emscripten `MAIN_MODULE` runtime with real Boehm GC, PCRE2 regular expressions, Zlib/Gzip compression, virtual MEMFS file I/O, WebAssembly exceptions with call traces, and instant `Worker.terminate()` cancellation for runaway loops.
- **Native In-WASM Formatting (`Crystal.format`)** — Formats Crystal code in milliseconds directly inside the WebAssembly compiler worker (`Ctrl+Shift+F`).
- **Syntax-Highlighted Project Workspace** — Vendored zero-CDN CodeMirror 6 editor with Crystal syntax highlighting, multi-file project tabs (`require "./..."` and virtual data files), inline compiler diagnostic squiggles, and clickable error trace frames.
- **GitHub Pages Streaming & Offline Cache** — Pre-compresses `wavellite_compiler.wasm.gz` (~20 MB over the wire), streams decompression via `DecompressionStream('gzip')`, and persists compiled WebAssembly artifacts in browser `CacheStorage` keyed by SHA-256 hash for sub-200 ms warm boots.
- **Serverless URL Sharing** — Compresses single-file and multi-file projects directly into shareable `#v1=...` URL hashes via `CompressionStream('deflate-raw')`.

---

## Architecture

1. **`src/compiler/wavellite_compiler.cr` + `c_src/lld_bridge.cpp`** — Cross-compiled to `wasm32-unknown-emscripten` and linked against LLVM 24 WebAssembly static archives, `liblldWasm.a`, `libgc.a`, `libpcre2-8.a`, `libz.a`, and embedded `stdlib_vfs_blob.o`.
2. **`c_src/wavellite_runner.c`** — Prebuilt Emscripten `MAIN_MODULE=1` POSIX/libc execution host that dynamically loads freshly linked user `.wasm` side modules, registers relocated DSO static data roots with Boehm GC, and streams `STDOUT` / `STDERR` (including ANSI colors from `require "colorize"`) back to the browser UI.
3. **`web/`** — Zero-bundler static HTML/CSS/ESM frontend (`index.html`, `js/app.js`, `js/wavellite_compiler.worker.js`, `js/wavellite_runner.worker.js`, `js/wasm_loader.js`, `js/share.js`, `js/ansi.js`, and vendored `vendor/codemirror.bundle.js`).

---

## Local Build & Verification

### Build Static Site (`dist/`)

**Windows (PowerShell):**
```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\build.ps1
```

**Linux / macOS (Bash):**
```bash
bash ./scripts/build.sh
```

### Run Headless Verification Suites

```bash
# 1. Headless Node V8 compiler + linker + runner suite (runs with crystal stripped from PATH)
node ./spec/wasm_pipeline_spec.mjs

# 2. Headless browser E2E static site suite
node ./spec/e2e_browser_spec.mjs
```

### Preview Locally

```bash
node ./scripts/serve.mjs
# Open http://127.0.0.1:8080
```

---

## License

Released under the [MIT License](LICENSE).
