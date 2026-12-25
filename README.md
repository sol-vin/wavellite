# Wavellite 💎

<!-- carbon:badges -->
[![CI](https://github.com/sol-vin/wavellite/actions/workflows/ci.yml/badge.svg)](https://github.com/sol-vin/wavellite/actions/workflows/ci.yml)
[![Crystal](https://img.shields.io/badge/crystal-%3E%3D%201.20.0-black.svg)](https://crystal-lang.org)
[![Version](https://img.shields.io/badge/version-0.2.22-blue.svg)](https://github.com/sol-vin/wavellite/releases)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Docs](https://img.shields.io/badge/docs-Live%20Playground-blue.svg)](https://sol-vin.github.io/wavellite/)
<!-- /carbon:badges -->

**Wavellite** is a 100% client-side Crystal code playground, WebGL2 graphics framebuffer, interactive TUI terminal, shard workspace, and virtual server sandbox (inspired by `carc.in`) powered by the **Crystal compiler, LLVM 24 WebAssembly backend, LLD (`wasm-ld`), and Binaryen Asyncify compiled directly to WebAssembly**.

The entire site compiles down to static HTML, CSS, JavaScript, and `.wasm` assets hosted directly on **GitHub Pages** at **[sol-vin.github.io/wavellite](https://sol-vin.github.io/wavellite/)**—with **zero backend servers** and **zero runtime calls to any external `crystal` or `shards` executable**.

---

## Key Capabilities

- **True In-Browser Crystal Compilation (`wavellite_compiler.wasm`)** — Runs [`sol-vin/crystal`](https://github.com/sol-vin/crystal) (`wasm32-emscripten`) + LLVM 24 `WebAssembly` code generation (`Crystal::WasmGC` conservative GC root spilling) + in-process `lld::wasm::link` + Binaryen (`--asyncify`) inside a dedicated Web Worker with an embedded compressed Crystal standard library (`Crystal::VirtualFS`), pure-Crystal FIPS 180-4 `Digest::SHA256` / `SHA512` / `SHA1` / `MD5`, and full `YAML` / `JSON` / `Regex` / `Gzip` / `Zip` / `Spec` / `ECR` / `Crystal::Parser` link support.
- **Raylib 6.0 WebGL2 Framebuffer, Raygui 5.0 & OPL3 Audio (`sol-vin/raylib-cr@wasm`)** — Dedicated `[ FRAMEBUFFER ]` WebGL2 `OffscreenCanvas` viewport powered by `libraylib.a` (Raylib 6.0 `rcore`, `rlgl`, `rshapes`, `rtextures`, `rtext`, `rmodels`), `libraygui.a` (Raygui 5.0), `RAudio` WebAudio PCM streaming, and `libADLMIDI.a` (79-bank OPL3 FM synthesis)—capable of compiling and running unforked [`D-Shwagginz/doo-cr`](https://github.com/D-Shwagginz/doo-cr) (`DOOM1.WAD`) live in the browser with keyboard, mouse, wheel, pointer-lock, fullscreen, and PNG snapshot controls.
- **86 Tiered Crystal Examples & Dedicated `Framebuffer` + `Macros & DSLs` Explorer** — Built-in two-pane `EXAMPLES // Crystal Feature Explorer` modal organized into **4 progressive tracks** (**01 // Basic & Fundamentals** [16], **02 // Advanced & Stdlib** [25], **03 // Macros & DSLs** [24], and **04 // Whole Programs & Apps** [21]) across **16 dedicated categories**, including 6 Raylib WebGL2 Framebuffer workspaces (2D Drawing Zoo, 2D Camera & Particles, 3D Orbital Scene & Ray Picking, Raygui 5.0 Workbench & Synth, GLSL ES Shader Canvas, and playable Crystal DOOM via `D-Shwagginz/doo-cr`), real-world macro nesting, and [`sol-vin/lapis`](https://github.com/sol-vin/lapis) engine DSL architectures.
- **Shards Manager `[ PROGRAM FEATURES ]` Switches & Binary Assets (`wavellite.features` / `wavellite.assets`)** — First-class YAML-highlighted `shard.yml` workspace tab and **Shards** drawer that resolves GitHub Crystal shards into **IndexedDB**, downloads and caches binary runtime assets (such as `DOOM1.WAD`) into MEMFS, and provides 1-click `[ PROGRAM FEATURES ]` toggles (`Framebuffer`, `Output`, `Network`, `Input / ARGV`) two-way synced with `wavellite.features` in `shard.yml` to keep the Sandbox tab bar clean.
- **Right-Edge Pop-Out Stats & Compiler Sidebar (`[ STATS // COMPILER ]`)** — Dedicated overlay sidebar anchored to the right viewport edge housing build metrics (compile time, `.wasm` binary size, run duration, compiler peak heap, runner heap, and cached bitcode units), clickable compiler diagnostics, 14-stage LLVM/Crystal telemetry bars, and the streaming compiler log.
- **`SOL.VIN` Minimalist Layout & 102-Palette Engine** — Retro HTML-core dual `.terminal-window` chrome with an interactive 3D wireframe header cube, `HoldClick` + 102-palette `PaletteEngine` color catalog, and real-time theme synchronization across CodeMirror 6 and `xterm.js`.
- **Interactive `xterm.js` Virtual PTY & `Opal` TUI Support** — Vendored `xterm.js` terminal emulator backed by a `SharedArrayBuffer` virtual PTY (`coi-serviceworker.js`) supporting raw and cooked modes, SGR mouse tracking, 24-bit TrueColor, alternate screen buffers, `ioctl(TIOCGWINSZ)` live split-pane resize, `poll(fd=0)`, and cooperative Crystal `Fiber`s (`spawn`, `Channel`, `sleep`)—running full-screen [`sol-vin/opal`](https://github.com/sol-vin/opal) TEA TUIs live in the browser.
- **Hybrid Browser Networking & Live Network Inspector** — Full in-process multi-fiber loopback `TCPServer`, `TCPSocket`, `UDPSocket`, `HTTP::Server`, and `HTTP::WebSocketHandler` testable live from the built-in **Network** tab (HTTP client with HTML preview, WebSocket console, raw TCP, and UDP datagrams), plus external `HTTP::Client` (`http://` & `https://`) and `HTTP::WebSocket` (`ws://` & `wss://`) browser bridges.
- **Native In-WASM Formatting & Diagnostics** — Formats Crystal code in milliseconds via `Crystal.format` (`Ctrl+Shift+F`), renders inline CodeMirror 6 diagnostic squiggles, and terminates infinite loops in 0 ms via `Worker.terminate()`.
- **GitHub Pages Streaming, Offline Cache & URL Sharing** — Streams `wavellite_compiler.wasm.gz` via `DecompressionStream('gzip')` into `CacheStorage` for sub-200 ms warm boots, and encodes multi-file + `shard.yml` workspaces into shareable `#v1=...` URL hashes.

---

## Architecture

1. **`src/compiler/wavellite_compiler.cr` + `c_src/lld_bridge.cpp`** — Cross-compiled to `wasm32-unknown-emscripten` and linked against LLVM 24 WebAssembly static archives, `liblldWasm.a`, `libgc.a`, `libpcre2-8.a`, `libz.a`, `libyaml.a`, `libraylib.a`, `libraygui.a`, `libADLMIDI.a`, and embedded `stdlib_vfs_blob.o`, using `Crystal::WasmGC` LLVM root spilling and vendored Binaryen (`fpcast-emu` and `asyncify`) for cooperative Wasm fiber switching and C function-pointer ABI compatibility.
2. **`c_src/wavellite_runner.c` + `c_src/rcore_wavellite.c` + `c_src/raudio_wavellite.c`** — Prebuilt Emscripten `MAIN_MODULE=1` POSIX/libc + WebGL2 Raylib 6.0 / Raygui 5.0 / RAudio / ADLMIDI execution host that dynamically loads freshly linked user `.wasm` side modules, renders WebGL2 frames on a Worker `OffscreenCanvas` with lock-free `ImageBitmap` swapchain presentation and WebAudio PCM streaming, registers relocated DSO static data roots with Boehm GC, and bridges the `SharedArrayBuffer` virtual PTY, virtual TCP/UDP inspector, and external `XMLHttpRequest` / `WebSocket` APIs.
3. **`web/`** — Zero-CDN static HTML/CSS/ESM frontend (`index.html`, `coi-serviceworker.js`, `js/app.js`, `js/shards.js`, `js/wavellite_compiler.worker.js`, `js/wavellite_runner.worker.js`, `js/wasm_loader.js`, `js/share.js`, and vendored CodeMirror 6, `xterm.js`, and Binaryen bundles).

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
# 1. Headless Node V8 compiler + linker + Asyncify fibers + PTY + TCP/UDP/HTTP suite (PATH='')
node ./spec/wasm_pipeline_spec.mjs

# 2. Headless browser E2E static site suite (coi-serviceworker, xterm.js, sol-vin/opal shard TUI, HTTP::Server)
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
