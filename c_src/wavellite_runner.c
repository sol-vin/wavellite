// =============================================================================
// Wavellite Sandbox Execution Host (`MAIN_MODULE=1` Emscripten Runtime)
// =============================================================================
// Compiled once at build time with `EMCC_FORCE_STDLIBS=1 -sMAIN_MODULE=1
// -fwasm-exceptions` so any Crystal program compiled in-browser to a
// `SIDE_MODULE=2` `.wasm` binary can be dynamically loaded in an isolated
// Web Worker with full POSIX MEMFS, stdio streaming, getentropy, clocks,
// stack introspection, and WebAssembly C++ ABI exception handling.
// =============================================================================

#include <emscripten.h>
#include <emscripten/stack.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>

#ifdef __cplusplus
extern "C" {
#endif

EMSCRIPTEN_KEEPALIVE
void wavellite_flush_stdio(void) {
  fflush(stdout);
  fflush(stderr);
}

EMSCRIPTEN_KEEPALIVE
uintptr_t wavellite_stack_base(void) {
  return emscripten_stack_get_base();
}

EMSCRIPTEN_KEEPALIVE
uintptr_t wavellite_stack_end(void) {
  return emscripten_stack_get_end();
}

#ifdef __cplusplus
}
#endif
