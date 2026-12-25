# CARBON CHANGELOG
## [0.2.22] - 2026-12-25
### ✨ Features & Improvements
- ✦ add xterm.js PTY with Opal TUI support, browser Shards installer, and virtual TCP/UDP/HTTP/WS networking ([`f035214`](https://github.com/sol-vin/wavellite/commit/f035214))
- ✦ **[UI]** adopt sol.vin minimalist terminal-window layout, 102-palette swapper, and SVG chrome ([`3c86720`](https://github.com/sol-vin/wavellite/commit/3c86720))
- ✦ add 32 categorized Crystal feature examples, catalog modal, libyaml support, and compiler heap recycling ([`8783615`](https://github.com/sol-vin/wavellite/commit/8783615))
- ✦ **[UI]** fix virtual port GUI & run/stop state machine, expand catalog to 40 Crystal examples, and verify all 40 via CDP ([`bb903ab`](https://github.com/sol-vin/wavellite/commit/bb903ab))
- ✦ **[EXAMPLES]** expand catalog to 60 tiered Crystal workspaces and build two-pane #tag explorer UI ([`516874b`](https://github.com/sol-vin/wavellite/commit/516874b))
- ✦ **[EXAMPLES]** add dedicated Macros & DSLs track, Lapis engine DSLs, FSMs, and custom builders (80 examples) ([`bba2d32`](https://github.com/sol-vin/wavellite/commit/bba2d32))
- ✦ **[FRAMEBUFFER]** add Raylib 6.0 WebGL2 framebuffer, doo-cr v0.2.0 shims, feature switches, and stats sidebar ([`c43ee79`](https://github.com/sol-vin/wavellite/commit/c43ee79))
- ✦ **[WASM,COMPILER]** adopt Crystal::WasmGC root spilling, WASM EH fiber fixes, and branch shard snapshot sync ([`d3d0d3a`](https://github.com/sol-vin/wavellite/commit/d3d0d3a))
- ✦ **[COMPILER,WASM]** upgrade to Crystal 1.23-dev cc6bf35dc, fix fiber GC stack clear, and speed up PCRE2 Asyncify ([`0fd225f`](https://github.com/sol-vin/wavellite/commit/0fd225f))

### 🐛 Bug Fixes
- ✓ **[CI]** ignore emsdk-cache for Carbon audit, fix toolchain-sdk expression, and cache Crystal binary in release ([`53f72ff`](https://github.com/sol-vin/wavellite/commit/53f72ff))
- ✓ **[CI]** pass CMAKE_POLICY_VERSION_MINIMUM=3.5 for libyaml under CMake 4 ([`a765e07`](https://github.com/sol-vin/wavellite/commit/a765e07))
- ✓ **[CI]** clone libyaml 0.2.5 git tag so CMake config templates are present ([`0bc9847`](https://github.com/sol-vin/wavellite/commit/0bc9847))
- ✓ **[BOOT]** scope COI ServiceWorker to documents/workers, eliminate Worker importScripts, and validate/retry WASM boot assets ([`c75d71b`](https://github.com/sol-vin/wavellite/commit/c75d71b))
- ✓ **[COMPILER]** drop removed LibLLVM::IS_LT_150 guard for sol-vin/crystal 1.23+ ([`f22b9f5`](https://github.com/sol-vin/wavellite/commit/f22b9f5))
- ✓ **[CI]** wipe stale prefix-cached Crystal stdlib dir before extracting SDK tarball and drop broken microsoft apt list ([`407c141`](https://github.com/sol-vin/wavellite/commit/407c141))
- ✓ **[RUNTIME]** handle Event::Type::Timeout in Emscripten DSO event loop for Crystal 1.23+ ([`eb16793`](https://github.com/sol-vin/wavellite/commit/eb16793))
- ✓ **[RUNTIME]** wrap conditional Event::Type::Timeout case arm in {% begin %} block ([`a1abe2f`](https://github.com/sol-vin/wavellite/commit/a1abe2f))
- ✓ **[NET]** initialize Socket::Addrinfo#@addr for Crystal 1.23+ Unix Addrinfo struct ([`d9527e5`](https://github.com/sol-vin/wavellite/commit/d9527e5))
- ✓ **[AUDIO]** stream RAudio and ADLMIDI PCM continuously via SharedArrayBuffer AudioWorklet ([`bb67664`](https://github.com/sol-vin/wavellite/commit/bb67664))

---
## [0.2.21] - 2026-12-24
### ✨ Features & Improvements
- ✦ add xterm.js PTY with Opal TUI support, browser Shards installer, and virtual TCP/UDP/HTTP/WS networking ([`f035214`](https://github.com/sol-vin/wavellite/commit/f035214))
- ✦ **[UI]** adopt sol.vin minimalist terminal-window layout, 102-palette swapper, and SVG chrome ([`3c86720`](https://github.com/sol-vin/wavellite/commit/3c86720))
- ✦ add 32 categorized Crystal feature examples, catalog modal, libyaml support, and compiler heap recycling ([`8783615`](https://github.com/sol-vin/wavellite/commit/8783615))
- ✦ **[UI]** fix virtual port GUI & run/stop state machine, expand catalog to 40 Crystal examples, and verify all 40 via CDP ([`bb903ab`](https://github.com/sol-vin/wavellite/commit/bb903ab))
- ✦ **[EXAMPLES]** expand catalog to 60 tiered Crystal workspaces and build two-pane #tag explorer UI ([`516874b`](https://github.com/sol-vin/wavellite/commit/516874b))
- ✦ **[EXAMPLES]** add dedicated Macros & DSLs track, Lapis engine DSLs, FSMs, and custom builders (80 examples) ([`bba2d32`](https://github.com/sol-vin/wavellite/commit/bba2d32))
- ✦ **[FRAMEBUFFER]** add Raylib 6.0 WebGL2 framebuffer, doo-cr v0.2.0 shims, feature switches, and stats sidebar ([`c43ee79`](https://github.com/sol-vin/wavellite/commit/c43ee79))
- ✦ **[WASM,COMPILER]** adopt Crystal::WasmGC root spilling, WASM EH fiber fixes, and branch shard snapshot sync ([`d3d0d3a`](https://github.com/sol-vin/wavellite/commit/d3d0d3a))

### 🐛 Bug Fixes
- ✓ **[CI]** ignore emsdk-cache for Carbon audit, fix toolchain-sdk expression, and cache Crystal binary in release ([`53f72ff`](https://github.com/sol-vin/wavellite/commit/53f72ff))
- ✓ **[CI]** pass CMAKE_POLICY_VERSION_MINIMUM=3.5 for libyaml under CMake 4 ([`a765e07`](https://github.com/sol-vin/wavellite/commit/a765e07))
- ✓ **[CI]** clone libyaml 0.2.5 git tag so CMake config templates are present ([`0bc9847`](https://github.com/sol-vin/wavellite/commit/0bc9847))
- ✓ **[BOOT]** scope COI ServiceWorker to documents/workers, eliminate Worker importScripts, and validate/retry WASM boot assets ([`c75d71b`](https://github.com/sol-vin/wavellite/commit/c75d71b))
- ✓ **[COMPILER]** drop removed LibLLVM::IS_LT_150 guard for sol-vin/crystal 1.23+ ([`f22b9f5`](https://github.com/sol-vin/wavellite/commit/f22b9f5))
- ✓ **[CI]** wipe stale prefix-cached Crystal stdlib dir before extracting SDK tarball and drop broken microsoft apt list ([`407c141`](https://github.com/sol-vin/wavellite/commit/407c141))
- ✓ **[RUNTIME]** handle Event::Type::Timeout in Emscripten DSO event loop for Crystal 1.23+ ([`eb16793`](https://github.com/sol-vin/wavellite/commit/eb16793))
- ✓ **[RUNTIME]** wrap conditional Event::Type::Timeout case arm in {% begin %} block ([`a1abe2f`](https://github.com/sol-vin/wavellite/commit/a1abe2f))
- ✓ **[NET]** initialize Socket::Addrinfo#@addr for Crystal 1.23+ Unix Addrinfo struct ([`d9527e5`](https://github.com/sol-vin/wavellite/commit/d9527e5))
- ✓ **[AUDIO]** stream RAudio and ADLMIDI PCM continuously via SharedArrayBuffer AudioWorklet ([`bb67664`](https://github.com/sol-vin/wavellite/commit/bb67664))

---
## [0.2.20] - 2026-12-24
### ✨ Features & Improvements
- ✦ add xterm.js PTY with Opal TUI support, browser Shards installer, and virtual TCP/UDP/HTTP/WS networking ([`f035214`](https://github.com/sol-vin/wavellite/commit/f035214))
- ✦ **[UI]** adopt sol.vin minimalist terminal-window layout, 102-palette swapper, and SVG chrome ([`3c86720`](https://github.com/sol-vin/wavellite/commit/3c86720))
- ✦ add 32 categorized Crystal feature examples, catalog modal, libyaml support, and compiler heap recycling ([`8783615`](https://github.com/sol-vin/wavellite/commit/8783615))
- ✦ **[UI]** fix virtual port GUI & run/stop state machine, expand catalog to 40 Crystal examples, and verify all 40 via CDP ([`bb903ab`](https://github.com/sol-vin/wavellite/commit/bb903ab))
- ✦ **[EXAMPLES]** expand catalog to 60 tiered Crystal workspaces and build two-pane #tag explorer UI ([`516874b`](https://github.com/sol-vin/wavellite/commit/516874b))
- ✦ **[EXAMPLES]** add dedicated Macros & DSLs track, Lapis engine DSLs, FSMs, and custom builders (80 examples) ([`bba2d32`](https://github.com/sol-vin/wavellite/commit/bba2d32))
- ✦ **[FRAMEBUFFER]** add Raylib 6.0 WebGL2 framebuffer, doo-cr v0.2.0 shims, feature switches, and stats sidebar ([`c43ee79`](https://github.com/sol-vin/wavellite/commit/c43ee79))

### 🐛 Bug Fixes
- ✓ **[CI]** ignore emsdk-cache for Carbon audit, fix toolchain-sdk expression, and cache Crystal binary in release ([`53f72ff`](https://github.com/sol-vin/wavellite/commit/53f72ff))
- ✓ **[CI]** pass CMAKE_POLICY_VERSION_MINIMUM=3.5 for libyaml under CMake 4 ([`a765e07`](https://github.com/sol-vin/wavellite/commit/a765e07))
- ✓ **[CI]** clone libyaml 0.2.5 git tag so CMake config templates are present ([`0bc9847`](https://github.com/sol-vin/wavellite/commit/0bc9847))
- ✓ **[BOOT]** scope COI ServiceWorker to documents/workers, eliminate Worker importScripts, and validate/retry WASM boot assets ([`c75d71b`](https://github.com/sol-vin/wavellite/commit/c75d71b))
- ✓ **[COMPILER]** drop removed LibLLVM::IS_LT_150 guard for sol-vin/crystal 1.23+ ([`f22b9f5`](https://github.com/sol-vin/wavellite/commit/f22b9f5))
- ✓ **[CI]** wipe stale prefix-cached Crystal stdlib dir before extracting SDK tarball and drop broken microsoft apt list ([`407c141`](https://github.com/sol-vin/wavellite/commit/407c141))
- ✓ **[RUNTIME]** handle Event::Type::Timeout in Emscripten DSO event loop for Crystal 1.23+ ([`eb16793`](https://github.com/sol-vin/wavellite/commit/eb16793))
- ✓ **[RUNTIME]** wrap conditional Event::Type::Timeout case arm in {% begin %} block ([`a1abe2f`](https://github.com/sol-vin/wavellite/commit/a1abe2f))
- ✓ **[NET]** initialize Socket::Addrinfo#@addr for Crystal 1.23+ Unix Addrinfo struct ([`d9527e5`](https://github.com/sol-vin/wavellite/commit/d9527e5))
- ✓ **[AUDIO]** stream RAudio and ADLMIDI PCM continuously via SharedArrayBuffer AudioWorklet ([`bb67664`](https://github.com/sol-vin/wavellite/commit/bb67664))

---
## [0.2.19] - 2026-12-18
### ✨ Features & Improvements
- ✦ initial client-side Crystal WebAssembly playground, toolchain, and CI ([`cfec6c2`](https://github.com/sol-vin/wavellite/commit/cfec6c2))
- ✦ add xterm.js PTY with Opal TUI support, browser Shards installer, and virtual TCP/UDP/HTTP/WS networking ([`f035214`](https://github.com/sol-vin/wavellite/commit/f035214))
- ✦ **[UI]** adopt sol.vin minimalist terminal-window layout, 102-palette swapper, and SVG chrome ([`3c86720`](https://github.com/sol-vin/wavellite/commit/3c86720))
- ✦ add 32 categorized Crystal feature examples, catalog modal, libyaml support, and compiler heap recycling ([`8783615`](https://github.com/sol-vin/wavellite/commit/8783615))
- ✦ **[UI]** fix virtual port GUI & run/stop state machine, expand catalog to 40 Crystal examples, and verify all 40 via CDP ([`bb903ab`](https://github.com/sol-vin/wavellite/commit/bb903ab))
- ✦ **[EXAMPLES]** expand catalog to 60 tiered Crystal workspaces and build two-pane #tag explorer UI ([`516874b`](https://github.com/sol-vin/wavellite/commit/516874b))
- ✦ **[EXAMPLES]** add dedicated Macros & DSLs track, Lapis engine DSLs, FSMs, and custom builders (80 examples) ([`bba2d32`](https://github.com/sol-vin/wavellite/commit/bba2d32))
- ✦ **[FRAMEBUFFER]** add Raylib 6.0 WebGL2 framebuffer, doo-cr v0.2.0 shims, feature switches, and stats sidebar ([`c43ee79`](https://github.com/sol-vin/wavellite/commit/c43ee79))

### 🐛 Bug Fixes
- ✓ **[CI]** ignore emsdk-cache for Carbon audit, fix toolchain-sdk expression, and cache Crystal binary in release ([`53f72ff`](https://github.com/sol-vin/wavellite/commit/53f72ff))
- ✓ **[CI]** pass CMAKE_POLICY_VERSION_MINIMUM=3.5 for libyaml under CMake 4 ([`a765e07`](https://github.com/sol-vin/wavellite/commit/a765e07))
- ✓ **[CI]** clone libyaml 0.2.5 git tag so CMake config templates are present ([`0bc9847`](https://github.com/sol-vin/wavellite/commit/0bc9847))
- ✓ **[BOOT]** scope COI ServiceWorker to documents/workers, eliminate Worker importScripts, and validate/retry WASM boot assets ([`c75d71b`](https://github.com/sol-vin/wavellite/commit/c75d71b))
- ✓ **[COMPILER]** drop removed LibLLVM::IS_LT_150 guard for sol-vin/crystal 1.23+ ([`f22b9f5`](https://github.com/sol-vin/wavellite/commit/f22b9f5))
- ✓ **[CI]** wipe stale prefix-cached Crystal stdlib dir before extracting SDK tarball and drop broken microsoft apt list ([`407c141`](https://github.com/sol-vin/wavellite/commit/407c141))
- ✓ **[RUNTIME]** handle Event::Type::Timeout in Emscripten DSO event loop for Crystal 1.23+ ([`eb16793`](https://github.com/sol-vin/wavellite/commit/eb16793))
- ✓ **[RUNTIME]** wrap conditional Event::Type::Timeout case arm in {% begin %} block ([`a1abe2f`](https://github.com/sol-vin/wavellite/commit/a1abe2f))
- ✓ **[NET]** initialize Socket::Addrinfo#@addr for Crystal 1.23+ Unix Addrinfo struct ([`d9527e5`](https://github.com/sol-vin/wavellite/commit/d9527e5))

### 🛠️ Chores & Tooling
- • **[REPO]** enforce LF line endings via .gitattributes and harden CI Carbon audit ([`0e96468`](https://github.com/sol-vin/wavellite/commit/0e96468))

---
## [0.2.18] - 2026-12-18
### ✨ Features & Improvements
- ✦ initial client-side Crystal WebAssembly playground, toolchain, and CI ([`cfec6c2`](https://github.com/sol-vin/wavellite/commit/cfec6c2))
- ✦ add xterm.js PTY with Opal TUI support, browser Shards installer, and virtual TCP/UDP/HTTP/WS networking ([`f035214`](https://github.com/sol-vin/wavellite/commit/f035214))
- ✦ **[UI]** adopt sol.vin minimalist terminal-window layout, 102-palette swapper, and SVG chrome ([`3c86720`](https://github.com/sol-vin/wavellite/commit/3c86720))
- ✦ add 32 categorized Crystal feature examples, catalog modal, libyaml support, and compiler heap recycling ([`8783615`](https://github.com/sol-vin/wavellite/commit/8783615))
- ✦ **[UI]** fix virtual port GUI & run/stop state machine, expand catalog to 40 Crystal examples, and verify all 40 via CDP ([`bb903ab`](https://github.com/sol-vin/wavellite/commit/bb903ab))
- ✦ **[EXAMPLES]** expand catalog to 60 tiered Crystal workspaces and build two-pane #tag explorer UI ([`516874b`](https://github.com/sol-vin/wavellite/commit/516874b))
- ✦ **[EXAMPLES]** add dedicated Macros & DSLs track, Lapis engine DSLs, FSMs, and custom builders (80 examples) ([`bba2d32`](https://github.com/sol-vin/wavellite/commit/bba2d32))

### 🐛 Bug Fixes
- ✓ **[CI]** ignore emsdk-cache for Carbon audit, fix toolchain-sdk expression, and cache Crystal binary in release ([`53f72ff`](https://github.com/sol-vin/wavellite/commit/53f72ff))
- ✓ **[CI]** pass CMAKE_POLICY_VERSION_MINIMUM=3.5 for libyaml under CMake 4 ([`a765e07`](https://github.com/sol-vin/wavellite/commit/a765e07))
- ✓ **[CI]** clone libyaml 0.2.5 git tag so CMake config templates are present ([`0bc9847`](https://github.com/sol-vin/wavellite/commit/0bc9847))
- ✓ **[BOOT]** scope COI ServiceWorker to documents/workers, eliminate Worker importScripts, and validate/retry WASM boot assets ([`c75d71b`](https://github.com/sol-vin/wavellite/commit/c75d71b))
- ✓ **[COMPILER]** drop removed LibLLVM::IS_LT_150 guard for sol-vin/crystal 1.23+ ([`f22b9f5`](https://github.com/sol-vin/wavellite/commit/f22b9f5))
- ✓ **[CI]** wipe stale prefix-cached Crystal stdlib dir before extracting SDK tarball and drop broken microsoft apt list ([`407c141`](https://github.com/sol-vin/wavellite/commit/407c141))
- ✓ **[RUNTIME]** handle Event::Type::Timeout in Emscripten DSO event loop for Crystal 1.23+ ([`eb16793`](https://github.com/sol-vin/wavellite/commit/eb16793))
- ✓ **[RUNTIME]** wrap conditional Event::Type::Timeout case arm in {% begin %} block ([`a1abe2f`](https://github.com/sol-vin/wavellite/commit/a1abe2f))
- ✓ **[NET]** initialize Socket::Addrinfo#@addr for Crystal 1.23+ Unix Addrinfo struct ([`d9527e5`](https://github.com/sol-vin/wavellite/commit/d9527e5))

### 🛠️ Chores & Tooling
- • **[REPO]** enforce LF line endings via .gitattributes and harden CI Carbon audit ([`0e96468`](https://github.com/sol-vin/wavellite/commit/0e96468))

---
## [0.2.17] - 2026-12-18
### ✨ Features & Improvements
- ✦ initial client-side Crystal WebAssembly playground, toolchain, and CI ([`cfec6c2`](https://github.com/sol-vin/wavellite/commit/cfec6c2))
- ✦ add xterm.js PTY with Opal TUI support, browser Shards installer, and virtual TCP/UDP/HTTP/WS networking ([`f035214`](https://github.com/sol-vin/wavellite/commit/f035214))
- ✦ **[UI]** adopt sol.vin minimalist terminal-window layout, 102-palette swapper, and SVG chrome ([`3c86720`](https://github.com/sol-vin/wavellite/commit/3c86720))
- ✦ add 32 categorized Crystal feature examples, catalog modal, libyaml support, and compiler heap recycling ([`8783615`](https://github.com/sol-vin/wavellite/commit/8783615))
- ✦ **[UI]** fix virtual port GUI & run/stop state machine, expand catalog to 40 Crystal examples, and verify all 40 via CDP ([`bb903ab`](https://github.com/sol-vin/wavellite/commit/bb903ab))
- ✦ **[EXAMPLES]** expand catalog to 60 tiered Crystal workspaces and build two-pane #tag explorer UI ([`516874b`](https://github.com/sol-vin/wavellite/commit/516874b))
- ✦ **[EXAMPLES]** add dedicated Macros & DSLs track, Lapis engine DSLs, FSMs, and custom builders (80 examples) ([`bba2d32`](https://github.com/sol-vin/wavellite/commit/bba2d32))

### 🐛 Bug Fixes
- ✓ **[CI]** ignore emsdk-cache for Carbon audit, fix toolchain-sdk expression, and cache Crystal binary in release ([`53f72ff`](https://github.com/sol-vin/wavellite/commit/53f72ff))
- ✓ **[CI]** pass CMAKE_POLICY_VERSION_MINIMUM=3.5 for libyaml under CMake 4 ([`a765e07`](https://github.com/sol-vin/wavellite/commit/a765e07))
- ✓ **[CI]** clone libyaml 0.2.5 git tag so CMake config templates are present ([`0bc9847`](https://github.com/sol-vin/wavellite/commit/0bc9847))
- ✓ **[BOOT]** scope COI ServiceWorker to documents/workers, eliminate Worker importScripts, and validate/retry WASM boot assets ([`c75d71b`](https://github.com/sol-vin/wavellite/commit/c75d71b))
- ✓ **[COMPILER]** drop removed LibLLVM::IS_LT_150 guard for sol-vin/crystal 1.23+ ([`f22b9f5`](https://github.com/sol-vin/wavellite/commit/f22b9f5))
- ✓ **[CI]** wipe stale prefix-cached Crystal stdlib dir before extracting SDK tarball and drop broken microsoft apt list ([`407c141`](https://github.com/sol-vin/wavellite/commit/407c141))
- ✓ **[RUNTIME]** handle Event::Type::Timeout in Emscripten DSO event loop for Crystal 1.23+ ([`eb16793`](https://github.com/sol-vin/wavellite/commit/eb16793))
- ✓ **[RUNTIME]** wrap conditional Event::Type::Timeout case arm in {% begin %} block ([`a1abe2f`](https://github.com/sol-vin/wavellite/commit/a1abe2f))
- ✓ **[NET]** initialize Socket::Addrinfo#@addr for Crystal 1.23+ Unix Addrinfo struct ([`d9527e5`](https://github.com/sol-vin/wavellite/commit/d9527e5))

### 🛠️ Chores & Tooling
- • **[REPO]** enforce LF line endings via .gitattributes and harden CI Carbon audit ([`0e96468`](https://github.com/sol-vin/wavellite/commit/0e96468))

---
## [0.1.17] - 2026-12-15
### ✨ Features & Improvements
- ✦ initial client-side Crystal WebAssembly playground, toolchain, and CI ([`cfec6c2`](https://github.com/sol-vin/wavellite/commit/cfec6c2))
- ✦ add xterm.js PTY with Opal TUI support, browser Shards installer, and virtual TCP/UDP/HTTP/WS networking ([`f035214`](https://github.com/sol-vin/wavellite/commit/f035214))
- ✦ **[UI]** adopt sol.vin minimalist terminal-window layout, 102-palette swapper, and SVG chrome ([`3c86720`](https://github.com/sol-vin/wavellite/commit/3c86720))
- ✦ add 32 categorized Crystal feature examples, catalog modal, libyaml support, and compiler heap recycling ([`8783615`](https://github.com/sol-vin/wavellite/commit/8783615))
- ✦ **[UI]** fix virtual port GUI & run/stop state machine, expand catalog to 40 Crystal examples, and verify all 40 via CDP ([`bb903ab`](https://github.com/sol-vin/wavellite/commit/bb903ab))
- ✦ **[EXAMPLES]** expand catalog to 60 tiered Crystal workspaces and build two-pane #tag explorer UI ([`516874b`](https://github.com/sol-vin/wavellite/commit/516874b))
- ✦ **[EXAMPLES]** add dedicated Macros & DSLs track, Lapis engine DSLs, FSMs, and custom builders (80 examples) ([`bba2d32`](https://github.com/sol-vin/wavellite/commit/bba2d32))

### 🐛 Bug Fixes
- ✓ **[CI]** ignore emsdk-cache for Carbon audit, fix toolchain-sdk expression, and cache Crystal binary in release ([`53f72ff`](https://github.com/sol-vin/wavellite/commit/53f72ff))
- ✓ **[CI]** pass CMAKE_POLICY_VERSION_MINIMUM=3.5 for libyaml under CMake 4 ([`a765e07`](https://github.com/sol-vin/wavellite/commit/a765e07))
- ✓ **[CI]** clone libyaml 0.2.5 git tag so CMake config templates are present ([`0bc9847`](https://github.com/sol-vin/wavellite/commit/0bc9847))
- ✓ **[BOOT]** scope COI ServiceWorker to documents/workers, eliminate Worker importScripts, and validate/retry WASM boot assets ([`c75d71b`](https://github.com/sol-vin/wavellite/commit/c75d71b))
- ✓ **[COMPILER]** drop removed LibLLVM::IS_LT_150 guard for sol-vin/crystal 1.23+ ([`f22b9f5`](https://github.com/sol-vin/wavellite/commit/f22b9f5))
- ✓ **[CI]** wipe stale prefix-cached Crystal stdlib dir before extracting SDK tarball and drop broken microsoft apt list ([`407c141`](https://github.com/sol-vin/wavellite/commit/407c141))
- ✓ **[RUNTIME]** handle Event::Type::Timeout in Emscripten DSO event loop for Crystal 1.23+ ([`eb16793`](https://github.com/sol-vin/wavellite/commit/eb16793))
- ✓ **[RUNTIME]** wrap conditional Event::Type::Timeout case arm in {% begin %} block ([`a1abe2f`](https://github.com/sol-vin/wavellite/commit/a1abe2f))

### 🛠️ Chores & Tooling
- • **[REPO]** enforce LF line endings via .gitattributes and harden CI Carbon audit ([`0e96468`](https://github.com/sol-vin/wavellite/commit/0e96468))

---
## [0.1.16] - 2026-12-15
### ✨ Features & Improvements
- ✦ initial client-side Crystal WebAssembly playground, toolchain, and CI ([`cfec6c2`](https://github.com/sol-vin/wavellite/commit/cfec6c2))
- ✦ add xterm.js PTY with Opal TUI support, browser Shards installer, and virtual TCP/UDP/HTTP/WS networking ([`f035214`](https://github.com/sol-vin/wavellite/commit/f035214))
- ✦ **[UI]** adopt sol.vin minimalist terminal-window layout, 102-palette swapper, and SVG chrome ([`3c86720`](https://github.com/sol-vin/wavellite/commit/3c86720))
- ✦ add 32 categorized Crystal feature examples, catalog modal, libyaml support, and compiler heap recycling ([`8783615`](https://github.com/sol-vin/wavellite/commit/8783615))
- ✦ **[UI]** fix virtual port GUI & run/stop state machine, expand catalog to 40 Crystal examples, and verify all 40 via CDP ([`bb903ab`](https://github.com/sol-vin/wavellite/commit/bb903ab))
- ✦ **[EXAMPLES]** expand catalog to 60 tiered Crystal workspaces and build two-pane #tag explorer UI ([`516874b`](https://github.com/sol-vin/wavellite/commit/516874b))
- ✦ **[EXAMPLES]** add dedicated Macros & DSLs track, Lapis engine DSLs, FSMs, and custom builders (80 examples) ([`bba2d32`](https://github.com/sol-vin/wavellite/commit/bba2d32))

### 🐛 Bug Fixes
- ✓ **[CI]** ignore emsdk-cache for Carbon audit, fix toolchain-sdk expression, and cache Crystal binary in release ([`53f72ff`](https://github.com/sol-vin/wavellite/commit/53f72ff))
- ✓ **[CI]** pass CMAKE_POLICY_VERSION_MINIMUM=3.5 for libyaml under CMake 4 ([`a765e07`](https://github.com/sol-vin/wavellite/commit/a765e07))
- ✓ **[CI]** clone libyaml 0.2.5 git tag so CMake config templates are present ([`0bc9847`](https://github.com/sol-vin/wavellite/commit/0bc9847))
- ✓ **[BOOT]** scope COI ServiceWorker to documents/workers, eliminate Worker importScripts, and validate/retry WASM boot assets ([`c75d71b`](https://github.com/sol-vin/wavellite/commit/c75d71b))
- ✓ **[COMPILER]** drop removed LibLLVM::IS_LT_150 guard for sol-vin/crystal 1.23+ ([`f22b9f5`](https://github.com/sol-vin/wavellite/commit/f22b9f5))
- ✓ **[CI]** wipe stale prefix-cached Crystal stdlib dir before extracting SDK tarball and drop broken microsoft apt list ([`407c141`](https://github.com/sol-vin/wavellite/commit/407c141))
- ✓ **[RUNTIME]** handle Event::Type::Timeout in Emscripten DSO event loop for Crystal 1.23+ ([`eb16793`](https://github.com/sol-vin/wavellite/commit/eb16793))

### 🛠️ Chores & Tooling
- • **[REPO]** enforce LF line endings via .gitattributes and harden CI Carbon audit ([`0e96468`](https://github.com/sol-vin/wavellite/commit/0e96468))

---
## [0.1.15] - 2026-12-15
### ✨ Features & Improvements
- ✦ initial client-side Crystal WebAssembly playground, toolchain, and CI ([`cfec6c2`](https://github.com/sol-vin/wavellite/commit/cfec6c2))
- ✦ add xterm.js PTY with Opal TUI support, browser Shards installer, and virtual TCP/UDP/HTTP/WS networking ([`f035214`](https://github.com/sol-vin/wavellite/commit/f035214))
- ✦ **[UI]** adopt sol.vin minimalist terminal-window layout, 102-palette swapper, and SVG chrome ([`3c86720`](https://github.com/sol-vin/wavellite/commit/3c86720))
- ✦ add 32 categorized Crystal feature examples, catalog modal, libyaml support, and compiler heap recycling ([`8783615`](https://github.com/sol-vin/wavellite/commit/8783615))
- ✦ **[UI]** fix virtual port GUI & run/stop state machine, expand catalog to 40 Crystal examples, and verify all 40 via CDP ([`bb903ab`](https://github.com/sol-vin/wavellite/commit/bb903ab))
- ✦ **[EXAMPLES]** expand catalog to 60 tiered Crystal workspaces and build two-pane #tag explorer UI ([`516874b`](https://github.com/sol-vin/wavellite/commit/516874b))
- ✦ **[EXAMPLES]** add dedicated Macros & DSLs track, Lapis engine DSLs, FSMs, and custom builders (80 examples) ([`bba2d32`](https://github.com/sol-vin/wavellite/commit/bba2d32))

### 🐛 Bug Fixes
- ✓ **[CI]** ignore emsdk-cache for Carbon audit, fix toolchain-sdk expression, and cache Crystal binary in release ([`53f72ff`](https://github.com/sol-vin/wavellite/commit/53f72ff))
- ✓ **[CI]** pass CMAKE_POLICY_VERSION_MINIMUM=3.5 for libyaml under CMake 4 ([`a765e07`](https://github.com/sol-vin/wavellite/commit/a765e07))
- ✓ **[CI]** clone libyaml 0.2.5 git tag so CMake config templates are present ([`0bc9847`](https://github.com/sol-vin/wavellite/commit/0bc9847))
- ✓ **[BOOT]** scope COI ServiceWorker to documents/workers, eliminate Worker importScripts, and validate/retry WASM boot assets ([`c75d71b`](https://github.com/sol-vin/wavellite/commit/c75d71b))
- ✓ **[COMPILER]** drop removed LibLLVM::IS_LT_150 guard for sol-vin/crystal 1.23+ ([`f22b9f5`](https://github.com/sol-vin/wavellite/commit/f22b9f5))
- ✓ **[CI]** wipe stale prefix-cached Crystal stdlib dir before extracting SDK tarball and drop broken microsoft apt list ([`407c141`](https://github.com/sol-vin/wavellite/commit/407c141))

### 🛠️ Chores & Tooling
- • **[REPO]** enforce LF line endings via .gitattributes and harden CI Carbon audit ([`0e96468`](https://github.com/sol-vin/wavellite/commit/0e96468))

---
## [0.1.14] - 2026-12-15
### ✨ Features & Improvements
- ✦ initial client-side Crystal WebAssembly playground, toolchain, and CI ([`cfec6c2`](https://github.com/sol-vin/wavellite/commit/cfec6c2))
- ✦ add xterm.js PTY with Opal TUI support, browser Shards installer, and virtual TCP/UDP/HTTP/WS networking ([`f035214`](https://github.com/sol-vin/wavellite/commit/f035214))
- ✦ **[UI]** adopt sol.vin minimalist terminal-window layout, 102-palette swapper, and SVG chrome ([`3c86720`](https://github.com/sol-vin/wavellite/commit/3c86720))
- ✦ add 32 categorized Crystal feature examples, catalog modal, libyaml support, and compiler heap recycling ([`8783615`](https://github.com/sol-vin/wavellite/commit/8783615))
- ✦ **[UI]** fix virtual port GUI & run/stop state machine, expand catalog to 40 Crystal examples, and verify all 40 via CDP ([`bb903ab`](https://github.com/sol-vin/wavellite/commit/bb903ab))
- ✦ **[EXAMPLES]** expand catalog to 60 tiered Crystal workspaces and build two-pane #tag explorer UI ([`516874b`](https://github.com/sol-vin/wavellite/commit/516874b))
- ✦ **[EXAMPLES]** add dedicated Macros & DSLs track, Lapis engine DSLs, FSMs, and custom builders (80 examples) ([`bba2d32`](https://github.com/sol-vin/wavellite/commit/bba2d32))

### 🐛 Bug Fixes
- ✓ **[CI]** ignore emsdk-cache for Carbon audit, fix toolchain-sdk expression, and cache Crystal binary in release ([`53f72ff`](https://github.com/sol-vin/wavellite/commit/53f72ff))
- ✓ **[CI]** pass CMAKE_POLICY_VERSION_MINIMUM=3.5 for libyaml under CMake 4 ([`a765e07`](https://github.com/sol-vin/wavellite/commit/a765e07))
- ✓ **[CI]** clone libyaml 0.2.5 git tag so CMake config templates are present ([`0bc9847`](https://github.com/sol-vin/wavellite/commit/0bc9847))
- ✓ **[BOOT]** scope COI ServiceWorker to documents/workers, eliminate Worker importScripts, and validate/retry WASM boot assets ([`c75d71b`](https://github.com/sol-vin/wavellite/commit/c75d71b))
- ✓ **[COMPILER]** drop removed LibLLVM::IS_LT_150 guard for sol-vin/crystal 1.23+ ([`f22b9f5`](https://github.com/sol-vin/wavellite/commit/f22b9f5))

### 🛠️ Chores & Tooling
- • **[REPO]** enforce LF line endings via .gitattributes and harden CI Carbon audit ([`0e96468`](https://github.com/sol-vin/wavellite/commit/0e96468))

---
## [0.1.13] - 2026-12-15
### ✨ Features & Improvements
- ✦ initial client-side Crystal WebAssembly playground, toolchain, and CI ([`cfec6c2`](https://github.com/sol-vin/wavellite/commit/cfec6c2))
- ✦ add xterm.js PTY with Opal TUI support, browser Shards installer, and virtual TCP/UDP/HTTP/WS networking ([`f035214`](https://github.com/sol-vin/wavellite/commit/f035214))
- ✦ **[UI]** adopt sol.vin minimalist terminal-window layout, 102-palette swapper, and SVG chrome ([`3c86720`](https://github.com/sol-vin/wavellite/commit/3c86720))
- ✦ add 32 categorized Crystal feature examples, catalog modal, libyaml support, and compiler heap recycling ([`8783615`](https://github.com/sol-vin/wavellite/commit/8783615))
- ✦ **[UI]** fix virtual port GUI & run/stop state machine, expand catalog to 40 Crystal examples, and verify all 40 via CDP ([`bb903ab`](https://github.com/sol-vin/wavellite/commit/bb903ab))
- ✦ **[EXAMPLES]** expand catalog to 60 tiered Crystal workspaces and build two-pane #tag explorer UI ([`516874b`](https://github.com/sol-vin/wavellite/commit/516874b))
- ✦ **[EXAMPLES]** add dedicated Macros & DSLs track, Lapis engine DSLs, FSMs, and custom builders (80 examples) ([`bba2d32`](https://github.com/sol-vin/wavellite/commit/bba2d32))

### 🐛 Bug Fixes
- ✓ **[CI]** ignore emsdk-cache for Carbon audit, fix toolchain-sdk expression, and cache Crystal binary in release ([`53f72ff`](https://github.com/sol-vin/wavellite/commit/53f72ff))
- ✓ **[CI]** pass CMAKE_POLICY_VERSION_MINIMUM=3.5 for libyaml under CMake 4 ([`a765e07`](https://github.com/sol-vin/wavellite/commit/a765e07))
- ✓ **[CI]** clone libyaml 0.2.5 git tag so CMake config templates are present ([`0bc9847`](https://github.com/sol-vin/wavellite/commit/0bc9847))
- ✓ **[BOOT]** scope COI ServiceWorker to documents/workers, eliminate Worker importScripts, and validate/retry WASM boot assets ([`c75d71b`](https://github.com/sol-vin/wavellite/commit/c75d71b))

### 🛠️ Chores & Tooling
- • **[REPO]** enforce LF line endings via .gitattributes and harden CI Carbon audit ([`0e96468`](https://github.com/sol-vin/wavellite/commit/0e96468))

---
## [0.1.12] - 2026-12-15
### ✨ Features & Improvements
- ✦ initial client-side Crystal WebAssembly playground, toolchain, and CI ([`cfec6c2`](https://github.com/sol-vin/wavellite/commit/cfec6c2))
- ✦ add xterm.js PTY with Opal TUI support, browser Shards installer, and virtual TCP/UDP/HTTP/WS networking ([`f035214`](https://github.com/sol-vin/wavellite/commit/f035214))
- ✦ **[UI]** adopt sol.vin minimalist terminal-window layout, 102-palette swapper, and SVG chrome ([`3c86720`](https://github.com/sol-vin/wavellite/commit/3c86720))
- ✦ add 32 categorized Crystal feature examples, catalog modal, libyaml support, and compiler heap recycling ([`8783615`](https://github.com/sol-vin/wavellite/commit/8783615))
- ✦ **[UI]** fix virtual port GUI & run/stop state machine, expand catalog to 40 Crystal examples, and verify all 40 via CDP ([`bb903ab`](https://github.com/sol-vin/wavellite/commit/bb903ab))
- ✦ **[EXAMPLES]** expand catalog to 60 tiered Crystal workspaces and build two-pane #tag explorer UI ([`516874b`](https://github.com/sol-vin/wavellite/commit/516874b))

### 🐛 Bug Fixes
- ✓ **[CI]** ignore emsdk-cache for Carbon audit, fix toolchain-sdk expression, and cache Crystal binary in release ([`53f72ff`](https://github.com/sol-vin/wavellite/commit/53f72ff))
- ✓ **[CI]** pass CMAKE_POLICY_VERSION_MINIMUM=3.5 for libyaml under CMake 4 ([`a765e07`](https://github.com/sol-vin/wavellite/commit/a765e07))
- ✓ **[CI]** clone libyaml 0.2.5 git tag so CMake config templates are present ([`0bc9847`](https://github.com/sol-vin/wavellite/commit/0bc9847))
- ✓ **[BOOT]** scope COI ServiceWorker to documents/workers, eliminate Worker importScripts, and validate/retry WASM boot assets ([`c75d71b`](https://github.com/sol-vin/wavellite/commit/c75d71b))

### 🛠️ Chores & Tooling
- • **[REPO]** enforce LF line endings via .gitattributes and harden CI Carbon audit ([`0e96468`](https://github.com/sol-vin/wavellite/commit/0e96468))

---
## [0.1.11] - 2026-12-15
### ✨ Features & Improvements
- ✦ initial client-side Crystal WebAssembly playground, toolchain, and CI ([`cfec6c2`](https://github.com/sol-vin/wavellite/commit/cfec6c2))
- ✦ add xterm.js PTY with Opal TUI support, browser Shards installer, and virtual TCP/UDP/HTTP/WS networking ([`f035214`](https://github.com/sol-vin/wavellite/commit/f035214))
- ✦ **[UI]** adopt sol.vin minimalist terminal-window layout, 102-palette swapper, and SVG chrome ([`3c86720`](https://github.com/sol-vin/wavellite/commit/3c86720))
- ✦ add 32 categorized Crystal feature examples, catalog modal, libyaml support, and compiler heap recycling ([`8783615`](https://github.com/sol-vin/wavellite/commit/8783615))
- ✦ **[UI]** fix virtual port GUI & run/stop state machine, expand catalog to 40 Crystal examples, and verify all 40 via CDP ([`bb903ab`](https://github.com/sol-vin/wavellite/commit/bb903ab))

### 🐛 Bug Fixes
- ✓ **[CI]** ignore emsdk-cache for Carbon audit, fix toolchain-sdk expression, and cache Crystal binary in release ([`53f72ff`](https://github.com/sol-vin/wavellite/commit/53f72ff))
- ✓ **[CI]** pass CMAKE_POLICY_VERSION_MINIMUM=3.5 for libyaml under CMake 4 ([`a765e07`](https://github.com/sol-vin/wavellite/commit/a765e07))
- ✓ **[CI]** clone libyaml 0.2.5 git tag so CMake config templates are present ([`0bc9847`](https://github.com/sol-vin/wavellite/commit/0bc9847))
- ✓ **[BOOT]** scope COI ServiceWorker to documents/workers, eliminate Worker importScripts, and validate/retry WASM boot assets ([`c75d71b`](https://github.com/sol-vin/wavellite/commit/c75d71b))

### 🛠️ Chores & Tooling
- • **[REPO]** enforce LF line endings via .gitattributes and harden CI Carbon audit ([`0e96468`](https://github.com/sol-vin/wavellite/commit/0e96468))

---
## [0.1.10] - 2026-12-15
### ✨ Features & Improvements
- ✦ initial client-side Crystal WebAssembly playground, toolchain, and CI ([`cfec6c2`](https://github.com/sol-vin/wavellite/commit/cfec6c2))
- ✦ add xterm.js PTY with Opal TUI support, browser Shards installer, and virtual TCP/UDP/HTTP/WS networking ([`f035214`](https://github.com/sol-vin/wavellite/commit/f035214))
- ✦ **[UI]** adopt sol.vin minimalist terminal-window layout, 102-palette swapper, and SVG chrome ([`3c86720`](https://github.com/sol-vin/wavellite/commit/3c86720))
- ✦ add 32 categorized Crystal feature examples, catalog modal, libyaml support, and compiler heap recycling ([`8783615`](https://github.com/sol-vin/wavellite/commit/8783615))

### 🐛 Bug Fixes
- ✓ **[CI]** ignore emsdk-cache for Carbon audit, fix toolchain-sdk expression, and cache Crystal binary in release ([`53f72ff`](https://github.com/sol-vin/wavellite/commit/53f72ff))
- ✓ **[CI]** pass CMAKE_POLICY_VERSION_MINIMUM=3.5 for libyaml under CMake 4 ([`a765e07`](https://github.com/sol-vin/wavellite/commit/a765e07))
- ✓ **[CI]** clone libyaml 0.2.5 git tag so CMake config templates are present ([`0bc9847`](https://github.com/sol-vin/wavellite/commit/0bc9847))
- ✓ **[BOOT]** scope COI ServiceWorker to documents/workers, eliminate Worker importScripts, and validate/retry WASM boot assets ([`c75d71b`](https://github.com/sol-vin/wavellite/commit/c75d71b))

### 🛠️ Chores & Tooling
- • **[REPO]** enforce LF line endings via .gitattributes and harden CI Carbon audit ([`0e96468`](https://github.com/sol-vin/wavellite/commit/0e96468))

---
## [0.1.9] - 2026-12-15
### ✨ Features & Improvements
- ✦ initial client-side Crystal WebAssembly playground, toolchain, and CI ([`cfec6c2`](https://github.com/sol-vin/wavellite/commit/cfec6c2))
- ✦ add xterm.js PTY with Opal TUI support, browser Shards installer, and virtual TCP/UDP/HTTP/WS networking ([`f035214`](https://github.com/sol-vin/wavellite/commit/f035214))
- ✦ **[UI]** adopt sol.vin minimalist terminal-window layout, 102-palette swapper, and SVG chrome ([`3c86720`](https://github.com/sol-vin/wavellite/commit/3c86720))
- ✦ add 32 categorized Crystal feature examples, catalog modal, libyaml support, and compiler heap recycling ([`8783615`](https://github.com/sol-vin/wavellite/commit/8783615))

### 🐛 Bug Fixes
- ✓ **[CI]** ignore emsdk-cache for Carbon audit, fix toolchain-sdk expression, and cache Crystal binary in release ([`53f72ff`](https://github.com/sol-vin/wavellite/commit/53f72ff))
- ✓ **[CI]** pass CMAKE_POLICY_VERSION_MINIMUM=3.5 for libyaml under CMake 4 ([`a765e07`](https://github.com/sol-vin/wavellite/commit/a765e07))
- ✓ **[CI]** clone libyaml 0.2.5 git tag so CMake config templates are present ([`0bc9847`](https://github.com/sol-vin/wavellite/commit/0bc9847))

### 🛠️ Chores & Tooling
- • **[REPO]** enforce LF line endings via .gitattributes and harden CI Carbon audit ([`0e96468`](https://github.com/sol-vin/wavellite/commit/0e96468))

---
## [0.1.8] - 2026-12-15
### ✨ Features & Improvements
- ✦ initial client-side Crystal WebAssembly playground, toolchain, and CI ([`cfec6c2`](https://github.com/sol-vin/wavellite/commit/cfec6c2))
- ✦ add xterm.js PTY with Opal TUI support, browser Shards installer, and virtual TCP/UDP/HTTP/WS networking ([`f035214`](https://github.com/sol-vin/wavellite/commit/f035214))
- ✦ **[UI]** adopt sol.vin minimalist terminal-window layout, 102-palette swapper, and SVG chrome ([`3c86720`](https://github.com/sol-vin/wavellite/commit/3c86720))
- ✦ add 32 categorized Crystal feature examples, catalog modal, libyaml support, and compiler heap recycling ([`8783615`](https://github.com/sol-vin/wavellite/commit/8783615))

### 🐛 Bug Fixes
- ✓ **[CI]** ignore emsdk-cache for Carbon audit, fix toolchain-sdk expression, and cache Crystal binary in release ([`53f72ff`](https://github.com/sol-vin/wavellite/commit/53f72ff))
- ✓ **[CI]** pass CMAKE_POLICY_VERSION_MINIMUM=3.5 for libyaml under CMake 4 ([`a765e07`](https://github.com/sol-vin/wavellite/commit/a765e07))

### 🛠️ Chores & Tooling
- • **[REPO]** enforce LF line endings via .gitattributes and harden CI Carbon audit ([`0e96468`](https://github.com/sol-vin/wavellite/commit/0e96468))

---
## [0.1.7] - 2026-12-15
### ✨ Features & Improvements
- ✦ initial client-side Crystal WebAssembly playground, toolchain, and CI ([`cfec6c2`](https://github.com/sol-vin/wavellite/commit/cfec6c2))
- ✦ add xterm.js PTY with Opal TUI support, browser Shards installer, and virtual TCP/UDP/HTTP/WS networking ([`f035214`](https://github.com/sol-vin/wavellite/commit/f035214))
- ✦ **[UI]** adopt sol.vin minimalist terminal-window layout, 102-palette swapper, and SVG chrome ([`3c86720`](https://github.com/sol-vin/wavellite/commit/3c86720))
- ✦ add 32 categorized Crystal feature examples, catalog modal, libyaml support, and compiler heap recycling ([`8783615`](https://github.com/sol-vin/wavellite/commit/8783615))

### 🐛 Bug Fixes
- ✓ **[CI]** ignore emsdk-cache for Carbon audit, fix toolchain-sdk expression, and cache Crystal binary in release ([`53f72ff`](https://github.com/sol-vin/wavellite/commit/53f72ff))

### 🛠️ Chores & Tooling
- • **[REPO]** enforce LF line endings via .gitattributes and harden CI Carbon audit ([`0e96468`](https://github.com/sol-vin/wavellite/commit/0e96468))

---
## [0.1.6] - 2026-12-15
### ✨ Features & Improvements
- ✦ initial client-side Crystal WebAssembly playground, toolchain, and CI ([`cfec6c2`](https://github.com/sol-vin/wavellite/commit/cfec6c2))
- ✦ add xterm.js PTY with Opal TUI support, browser Shards installer, and virtual TCP/UDP/HTTP/WS networking ([`f035214`](https://github.com/sol-vin/wavellite/commit/f035214))
- ✦ **[UI]** adopt sol.vin minimalist terminal-window layout, 102-palette swapper, and SVG chrome ([`3c86720`](https://github.com/sol-vin/wavellite/commit/3c86720))

### 🐛 Bug Fixes
- ✓ **[CI]** ignore emsdk-cache for Carbon audit, fix toolchain-sdk expression, and cache Crystal binary in release ([`53f72ff`](https://github.com/sol-vin/wavellite/commit/53f72ff))

### 🛠️ Chores & Tooling
- • **[REPO]** enforce LF line endings via .gitattributes and harden CI Carbon audit ([`0e96468`](https://github.com/sol-vin/wavellite/commit/0e96468))

---
## [0.1.5] - 2026-12-15
### ✨ Features & Improvements
- ✦ initial client-side Crystal WebAssembly playground, toolchain, and CI ([`cfec6c2`](https://github.com/sol-vin/wavellite/commit/cfec6c2))
- ✦ add xterm.js PTY with Opal TUI support, browser Shards installer, and virtual TCP/UDP/HTTP/WS networking ([`f035214`](https://github.com/sol-vin/wavellite/commit/f035214))

### 🐛 Bug Fixes
- ✓ **[CI]** ignore emsdk-cache for Carbon audit, fix toolchain-sdk expression, and cache Crystal binary in release ([`53f72ff`](https://github.com/sol-vin/wavellite/commit/53f72ff))

### 🛠️ Chores & Tooling
- • **[REPO]** enforce LF line endings via .gitattributes and harden CI Carbon audit ([`0e96468`](https://github.com/sol-vin/wavellite/commit/0e96468))

---
## [0.1.4] - 2026-12-15
### ✨ Features & Improvements
- ✦ initial client-side Crystal WebAssembly playground, toolchain, and CI ([`cfec6c2`](https://github.com/sol-vin/wavellite/commit/cfec6c2))

### 🐛 Bug Fixes
- ✓ **[CI]** ignore emsdk-cache for Carbon audit, fix toolchain-sdk expression, and cache Crystal binary in release ([`53f72ff`](https://github.com/sol-vin/wavellite/commit/53f72ff))

### 🛠️ Chores & Tooling
- • **[REPO]** enforce LF line endings via .gitattributes and harden CI Carbon audit ([`0e96468`](https://github.com/sol-vin/wavellite/commit/0e96468))

---
## [0.1.3] - 2026-12-15
### ✨ Features & Improvements
- ✦ initial client-side Crystal WebAssembly playground, toolchain, and CI ([`cfec6c2`](https://github.com/sol-vin/wavellite/commit/cfec6c2))

### 🛠️ Chores & Tooling
- • **[REPO]** enforce LF line endings via .gitattributes and harden CI Carbon audit ([`0e96468`](https://github.com/sol-vin/wavellite/commit/0e96468))

---
## [0.1.2] - 2026-12-15
### ✨ Features & Improvements
- ✦ initial client-side Crystal WebAssembly playground, toolchain, and CI ([`cfec6c2`](https://github.com/sol-vin/wavellite/commit/cfec6c2))

---
## [0.1.1] - 2026-12-15
---
## [0.1.0] - 2026-12-15
> Initial release
