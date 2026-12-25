#!/usr/bin/env bash
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
BUILD_DIR="$REPO_ROOT/build"
DIST_DIR="$REPO_ROOT/dist"
DIST_WASM_DIR="$DIST_DIR/wasm"
mkdir -p "$BUILD_DIR" "$DIST_DIR" "$DIST_WASM_DIR"

DEFAULT_CRYSTAL_REPO="$REPO_ROOT/../crystal"
if [ ! -d "$DEFAULT_CRYSTAL_REPO/src" ] && [ -n "${CRYSTAL_WASM_PATH:-}" ] && [ -d "$CRYSTAL_WASM_PATH" ]; then
  DEFAULT_CRYSTAL_REPO="$(dirname "$CRYSTAL_WASM_PATH")"
fi
CRYSTAL_REPO="${WAVELLITE_CRYSTAL_SRC_REPO:-$DEFAULT_CRYSTAL_REPO}"
LLVM_SRC="${WAVELLITE_LLVM24_SRC:-$BUILD_DIR/llvm-24-src}"
LLVM_EMSCRIPTEN_BUILD="${WAVELLITE_LLVM_EMSCRIPTEN_BUILD:-$BUILD_DIR/llvm-24-emscripten}"
HOST_TBLGEN_DIR="${WAVELLITE_HOST_TBLGEN_DIR:-$LLVM_SRC/build/bin}"
WASM_DEPS_CACHE="${WAVELLITE_WASM_DEPS_DIR:-$BUILD_DIR/wasm-deps/nothreads}"
JOBS="${WAVELLITE_BUILD_JOBS:-$(nproc 2>/dev/null || echo 4)}"

if [ -n "${EMSDK:-}" ] && [ -f "$EMSDK/emsdk_env.sh" ]; then
  # shellcheck disable=SC1091
  source "$EMSDK/emsdk_env.sh" >/dev/null 2>&1 || true
fi

if ! command -v em++ >/dev/null 2>&1; then
  echo "Error: em++ not found on PATH (activate emsdk first)" >&2
  exit 1
fi

CRYSTAL_BIN="${CRYSTAL_WASM_BIN:-$CRYSTAL_REPO/.build/crystal}"
if [ ! -x "$CRYSTAL_BIN" ]; then
  CRYSTAL_BIN="$(command -v crystal)"
fi

WASM_OPT="$(command -v wasm-opt || echo "${EMSDK:-}/upstream/bin/wasm-opt")"

# 1. Build or reuse static runtime libraries (libgc.a, libpcre2-8.a, libz.a) & package web_link_kit.zip
KIT_STAGE="$BUILD_DIR/web_link_kit"
mkdir -p "$KIT_STAGE" "$WASM_DEPS_CACHE"

if [ ! -f "$WASM_DEPS_CACHE/libgc.a" ] || [ ! -f "$WASM_DEPS_CACHE/.bdwgc_small_clear_stack" ]; then
  echo "[WavelliteBuild] Cross-compiling Boehm GC v8.2.8 for wasm32-emscripten..."
  rm -rf "$BUILD_DIR/deps_src/bdwgc" "$BUILD_DIR/deps_src/bdwgc-build"
  mkdir -p "$BUILD_DIR/deps_src/bdwgc"
  curl -fsSL "https://github.com/ivmai/bdwgc/releases/download/v8.2.8/gc-8.2.8.tar.gz" | tar -C "$BUILD_DIR/deps_src/bdwgc" -xzf - --strip-components=1
  emcmake cmake -S "$BUILD_DIR/deps_src/bdwgc" -B "$BUILD_DIR/deps_src/bdwgc-build" \
    -DCMAKE_POLICY_VERSION_MINIMUM=3.5 \
    -DCMAKE_BUILD_TYPE=Release \
    -DBUILD_SHARED_LIBS=OFF \
    -Denable_threads=OFF \
    -Denable_emscripten_asyncify=OFF \
    -Denable_mmap=OFF \
    -DCMAKE_POSITION_INDEPENDENT_CODE=ON \
    -DCMAKE_C_FLAGS="-fPIC -fwasm-exceptions -DPLATFORM_GETMEM -DALWAYS_SMALL_CLEAR_STACK -DNO_CLOCK"
  cmake --build "$BUILD_DIR/deps_src/bdwgc-build" --target gc -j "$JOBS"
  cp "$BUILD_DIR/deps_src/bdwgc-build/libgc.a" "$WASM_DEPS_CACHE/libgc.a"
  touch "$WASM_DEPS_CACHE/.bdwgc_small_clear_stack"
fi

if [ ! -f "$WASM_DEPS_CACHE/libpcre2-8.a" ]; then
  echo "[WavelliteBuild] Cross-compiling PCRE2 10.49 for wasm32-emscripten..."
  mkdir -p "$BUILD_DIR/deps_src/pcre2"
  curl -fsSL "https://github.com/PCRE2Project/pcre2/releases/download/pcre2-10.49/pcre2-10.49.tar.gz" | tar -C "$BUILD_DIR/deps_src/pcre2" -xzf - --strip-components=1
  emcmake cmake -S "$BUILD_DIR/deps_src/pcre2" -B "$BUILD_DIR/deps_src/pcre2-build" \
    -DCMAKE_POLICY_VERSION_MINIMUM=3.5 \
    -DCMAKE_BUILD_TYPE=Release \
    -DBUILD_SHARED_LIBS=OFF \
    -DPCRE2_BUILD_PCRE2_8=ON \
    -DPCRE2_BUILD_PCRE2_16=OFF \
    -DPCRE2_BUILD_PCRE2_32=OFF \
    -DPCRE2_BUILD_PCRE2GREP=OFF \
    -DPCRE2_BUILD_TESTS=OFF \
    -DPCRE2_SUPPORT_JIT=OFF \
    -DCMAKE_POSITION_INDEPENDENT_CODE=ON \
    -DCMAKE_C_FLAGS="-fPIC -fwasm-exceptions"
  cmake --build "$BUILD_DIR/deps_src/pcre2-build" --target pcre2-8-static -j "$JOBS"
  find "$BUILD_DIR/deps_src/pcre2-build" -name "libpcre2-8.a" -exec cp {} "$WASM_DEPS_CACHE/libpcre2-8.a" \;
fi

if [ ! -f "$WASM_DEPS_CACHE/libz.a" ]; then
  embuilder build zlib --pic
  EM_CACHE_DIR="$(em-config CACHE)"
  cp "$EM_CACHE_DIR/sysroot/lib/wasm32-emscripten/pic/libz.a" "$WASM_DEPS_CACHE/libz.a"
fi

if [ ! -f "$WASM_DEPS_CACHE/libyaml.a" ]; then
  echo "[WavelliteBuild] Cross-compiling libyaml 0.2.5 for wasm32-emscripten..."
  rm -rf "$BUILD_DIR/deps_src/libyaml" "$BUILD_DIR/deps_src/libyaml-build"
  mkdir -p "$BUILD_DIR/deps_src"
  git clone --depth 1 --branch 0.2.5 https://github.com/yaml/libyaml.git "$BUILD_DIR/deps_src/libyaml"
  emcmake cmake -S "$BUILD_DIR/deps_src/libyaml" -B "$BUILD_DIR/deps_src/libyaml-build" \
    -DCMAKE_POLICY_VERSION_MINIMUM=3.5 \
    -DCMAKE_BUILD_TYPE=Release \
    -DBUILD_SHARED_LIBS=OFF \
    -DBUILD_TESTING=OFF \
    -DCMAKE_POSITION_INDEPENDENT_CODE=ON \
    -DCMAKE_C_FLAGS="-fPIC -fwasm-exceptions"
  cmake --build "$BUILD_DIR/deps_src/libyaml-build" --target yaml -j "$JOBS"
  find "$BUILD_DIR/deps_src/libyaml-build" -name "libyaml.a" -exec cp {} "$WASM_DEPS_CACHE/libyaml.a" \;
fi

RAYLIB_CUSTOM_SHA="$(sha256sum "$REPO_ROOT/c_src/rcore_wavellite.c" "$REPO_ROOT/c_src/raudio_wavellite.c" | sha256sum | awk '{print $1}')"
CACHED_RAYLIB_SHA=""
if [ -f "$WASM_DEPS_CACHE/libraylib.sha256" ]; then
  CACHED_RAYLIB_SHA="$(cat "$WASM_DEPS_CACHE/libraylib.sha256" | tr -d '[:space:]')"
fi

if [ ! -f "$WASM_DEPS_CACHE/libraylib.a" ] || \
   [ "$CACHED_RAYLIB_SHA" != "$RAYLIB_CUSTOM_SHA" ] || \
   [ "$REPO_ROOT/c_src/rcore_wavellite.c" -nt "$WASM_DEPS_CACHE/libraylib.a" ] || \
   [ "$REPO_ROOT/c_src/raudio_wavellite.c" -nt "$WASM_DEPS_CACHE/libraylib.a" ]; then
  echo "[WavelliteBuild] Cross-compiling Raylib 6.0 (Worker OffscreenCanvas WebGL2 + WebAudio) for wasm32-emscripten..."
  mkdir -p "$BUILD_DIR/deps_src"
  if [ ! -f "$BUILD_DIR/deps_src/raylib/src/raylib.h" ]; then
    rm -rf "$BUILD_DIR/deps_src/raylib"
    git clone --depth 1 --branch 6.0 https://github.com/raysan5/raylib.git "$BUILD_DIR/deps_src/raylib"
  fi
  RAY_SRC="$BUILD_DIR/deps_src/raylib/src"
  RAY_OBJ="$BUILD_DIR/deps_src/raylib-objs"
  rm -rf "$RAY_OBJ"
  mkdir -p "$RAY_OBJ"
  RAY_CFLAGS=(-Os -fPIC -fwasm-exceptions -ffunction-sections -fdata-sections -DGRAPHICS_API_OPENGL_ES2 "-I$RAY_SRC")
  emcc "${RAY_CFLAGS[@]}" -c "$REPO_ROOT/c_src/rcore_wavellite.c" -o "$RAY_OBJ/rcore_wavellite.o"
  emcc "${RAY_CFLAGS[@]}" -c "$REPO_ROOT/c_src/raudio_wavellite.c" -o "$RAY_OBJ/raudio_wavellite.o"
  emcc "${RAY_CFLAGS[@]}" -c "$RAY_SRC/rshapes.c" -o "$RAY_OBJ/rshapes.o"
  emcc "${RAY_CFLAGS[@]}" -c "$RAY_SRC/rtextures.c" -o "$RAY_OBJ/rtextures.o"
  emcc "${RAY_CFLAGS[@]}" -c "$RAY_SRC/rtext.c" -o "$RAY_OBJ/rtext.o"
  emcc "${RAY_CFLAGS[@]}" -c "$RAY_SRC/rmodels.c" -o "$RAY_OBJ/rmodels.o"
  emar rcs "$WASM_DEPS_CACHE/libraylib.a" \
    "$RAY_OBJ/rcore_wavellite.o" \
    "$RAY_OBJ/raudio_wavellite.o" \
    "$RAY_OBJ/rshapes.o" \
    "$RAY_OBJ/rtextures.o" \
    "$RAY_OBJ/rtext.o" \
    "$RAY_OBJ/rmodels.o"
  printf '%s' "$RAYLIB_CUSTOM_SHA" > "$WASM_DEPS_CACHE/libraylib.sha256"
fi

if [ ! -f "$WASM_DEPS_CACHE/libraygui.a" ]; then
  echo "[WavelliteBuild] Cross-compiling Raygui 5.0 for wasm32-emscripten..."
  mkdir -p "$BUILD_DIR/deps_src"
  if [ ! -f "$BUILD_DIR/deps_src/raylib/src/raylib.h" ]; then
    rm -rf "$BUILD_DIR/deps_src/raylib"
    git clone --depth 1 --branch 6.0 https://github.com/raysan5/raylib.git "$BUILD_DIR/deps_src/raylib"
  fi
  if [ ! -f "$BUILD_DIR/deps_src/raygui/src/raygui.h" ]; then
    rm -rf "$BUILD_DIR/deps_src/raygui"
    git clone --depth 1 --branch 5.0 https://github.com/raysan5/raygui.git "$BUILD_DIR/deps_src/raygui"
  fi
  mkdir -p "$BUILD_DIR/deps_src/raygui-objs"
  printf '#define RAYGUI_IMPLEMENTATION\n#include "raygui.h"\n' > "$BUILD_DIR/deps_src/raygui-objs/raygui_impl.c"
  emcc -Os -fPIC -fwasm-exceptions -ffunction-sections -fdata-sections \
    -Wno-unused-parameter -Wno-unused-variable -Wno-sign-compare \
    "-I$BUILD_DIR/deps_src/raylib/src" "-I$BUILD_DIR/deps_src/raygui/src" \
    -c "$BUILD_DIR/deps_src/raygui-objs/raygui_impl.c" -o "$BUILD_DIR/deps_src/raygui-objs/raygui_impl.o"
  emar rcs "$WASM_DEPS_CACHE/libraygui.a" "$BUILD_DIR/deps_src/raygui-objs/raygui_impl.o"
fi

if [ ! -f "$WASM_DEPS_CACHE/libADLMIDI.a" ]; then
  echo "[WavelliteBuild] Cross-compiling libADLMIDI for wasm32-emscripten..."
  rm -rf "$BUILD_DIR/deps_src/libADLMIDI" "$BUILD_DIR/deps_src/libADLMIDI-build"
  mkdir -p "$BUILD_DIR/deps_src"
  git clone --depth 1 https://github.com/Wohlstand/libADLMIDI.git "$BUILD_DIR/deps_src/libADLMIDI"
  emcmake cmake -S "$BUILD_DIR/deps_src/libADLMIDI" -B "$BUILD_DIR/deps_src/libADLMIDI-build" \
    -DCMAKE_POLICY_VERSION_MINIMUM=3.5 \
    -DCMAKE_BUILD_TYPE=Release \
    -DlibADLMIDI_STATIC=ON \
    -DlibADLMIDI_SHARED=OFF \
    -DWITH_MIDI_SEQUENCER=ON \
    -DWITH_EMBEDDED_BANKS=ON \
    -DUSE_DOSBOX_EMULATOR=ON \
    -DUSE_NUKED_EMULATOR=ON \
    -DUSE_OPAL_EMULATOR=OFF \
    -DUSE_JAVA_EMULATOR=OFF \
    -DUSE_ESFMU_EMULATOR=OFF \
    -DUSE_MAME_EMULATOR=OFF \
    -DUSE_YMFM_EMULATOR=OFF \
    -DCMAKE_POSITION_INDEPENDENT_CODE=ON \
    -DCMAKE_C_FLAGS="-Os -fPIC -fwasm-exceptions -ffunction-sections -fdata-sections" \
    -DCMAKE_CXX_FLAGS="-Os -fPIC -fwasm-exceptions -ffunction-sections -fdata-sections"
  cmake --build "$BUILD_DIR/deps_src/libADLMIDI-build" -j "$JOBS"
  find "$BUILD_DIR/deps_src/libADLMIDI-build" -name "libADLMIDI*.a" -exec cp {} "$WASM_DEPS_CACHE/libADLMIDI.a" \;
fi

cp -f "$WASM_DEPS_CACHE/libgc.a" "$KIT_STAGE/libgc.a"
cp -f "$WASM_DEPS_CACHE/libpcre2-8.a" "$KIT_STAGE/libpcre2-8.a"
cp -f "$WASM_DEPS_CACHE/libz.a" "$KIT_STAGE/libz.a"
cp -f "$WASM_DEPS_CACHE/libyaml.a" "$KIT_STAGE/libyaml.a"
cp -f "$WASM_DEPS_CACHE/libraylib.a" "$KIT_STAGE/libraylib.a"
cp -f "$WASM_DEPS_CACHE/libraygui.a" "$KIT_STAGE/libraygui.a"
cp -f "$WASM_DEPS_CACHE/libADLMIDI.a" "$KIT_STAGE/libADLMIDI.a"

python3 - "$KIT_STAGE" "$DIST_WASM_DIR/web_link_kit.zip" <<'PY'
import os, sys, zipfile
stage_dir, out_zip = sys.argv[1], sys.argv[2]
if os.path.exists(out_zip):
    os.remove(out_zip)
with zipfile.ZipFile(out_zip, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as zf:
    for fn in sorted(os.listdir(stage_dir)):
        full = os.path.join(stage_dir, fn)
        if os.path.isfile(full):
            zf.write(full, fn)
PY

# 2. Build or reuse Emscripten LLVM 24 (WebAssembly) + lldWasm static archives
if [ ! -f "$LLVM_EMSCRIPTEN_BUILD/lib/libLLVMCore.a" ] || [ ! -f "$LLVM_EMSCRIPTEN_BUILD/lib/liblldWasm.a" ]; then
  if [ ! -d "$LLVM_SRC/llvm/include" ] || [ ! -d "$LLVM_SRC/lld/include" ]; then
    echo "[WavelliteBuild] Sparse-cloning LLVM 24 into $LLVM_SRC..."
    rm -rf "$LLVM_SRC"
    git clone --depth 1 --filter=blob:none --sparse https://github.com/llvm/llvm-project.git "$LLVM_SRC"
    git -C "$LLVM_SRC" sparse-checkout set cmake libc libunwind lld llvm third-party
  fi

  if [ ! -x "$HOST_TBLGEN_DIR/llvm-tblgen" ]; then
    echo "[WavelliteBuild] Building host llvm-tblgen..."
    HOST_BUILD_DIR="$(dirname "$HOST_TBLGEN_DIR")"
    mkdir -p "$HOST_BUILD_DIR"
    cmake -G Ninja -S "$LLVM_SRC/llvm" -B "$HOST_BUILD_DIR" \
      -DCMAKE_BUILD_TYPE=Release \
      -DLLVM_TARGETS_TO_BUILD=WebAssembly \
      -DLLVM_INCLUDE_BENCHMARKS=OFF -DLLVM_INCLUDE_TESTS=OFF -DLLVM_INCLUDE_EXAMPLES=OFF
    cmake --build "$HOST_BUILD_DIR" --config Release --target llvm-tblgen llvm-min-tblgen -j "$JOBS"
  fi

  echo "[WavelliteBuild] Cross-compiling LLVM 24 (WebAssembly) + lldWasm with Emscripten..."
  mkdir -p "$LLVM_EMSCRIPTEN_BUILD"
  emcmake cmake -G Ninja -S "$LLVM_SRC/llvm" -B "$LLVM_EMSCRIPTEN_BUILD" \
    -DCMAKE_BUILD_TYPE=Release \
    -DLLVM_ENABLE_PROJECTS=lld \
    -DLLVM_TARGETS_TO_BUILD=WebAssembly \
    -DLLVM_DEFAULT_TARGET_TRIPLE=wasm32-unknown-emscripten \
    -DLLVM_HOST_TRIPLE=wasm32-unknown-emscripten \
    -DLLVM_NATIVE_TOOL_DIR="$HOST_TBLGEN_DIR" \
    -DLLVM_TABLEGEN="$HOST_TBLGEN_DIR/llvm-tblgen" \
    -DLLVM_ENABLE_THREADS=OFF \
    -DLLVM_BUILD_TOOLS=OFF \
    -DLLD_BUILD_TOOLS=OFF \
    -DLLVM_ENABLE_BACKTRACES=OFF \
    -DLLVM_ENABLE_TERMINFO=OFF \
    -DLLVM_ENABLE_ZSTD=OFF \
    -DLLVM_ENABLE_ZLIB=OFF \
    -DLLVM_ENABLE_LIBXML2=OFF \
    -DLLVM_ENABLE_EH=OFF \
    -DLLVM_ENABLE_RTTI=OFF \
    -DLLVM_INCLUDE_BENCHMARKS=OFF \
    -DLLVM_INCLUDE_EXAMPLES=OFF \
    -DLLVM_INCLUDE_TESTS=OFF \
    -DLLVM_INCLUDE_DOCS=OFF \
    -DLLVM_INCLUDE_UTILS=OFF \
    -DLLVM_BUILD_UTILS=OFF \
    -DCMAKE_C_FLAGS="-Os -ffunction-sections -fdata-sections" \
    -DCMAKE_CXX_FLAGS="-Os -fno-rtti -ffunction-sections -fdata-sections"
  cmake --build "$LLVM_EMSCRIPTEN_BUILD" --config Release \
    --target lldWasm lldCommon LLVMPasses LLVMOptDriver LLVMWebAssemblyCodeGen LLVMWebAssemblyAsmParser LLVMWebAssemblyDesc LLVMWebAssemblyDisassembler LLVMWebAssemblyInfo \
    -j "$JOBS"
fi

# If LLVM headers were staged alongside prebuilt SDK rather than full llvm-project checkout:
LLVM_INC_ARGS=()
if [ -d "$LLVM_EMSCRIPTEN_BUILD/sdk_headers/llvm/include" ]; then
  LLVM_INC_ARGS+=("-I$LLVM_EMSCRIPTEN_BUILD/sdk_headers/llvm/include" "-I$LLVM_EMSCRIPTEN_BUILD/sdk_headers/lld/include")
elif [ -d "$LLVM_SRC/llvm/include" ]; then
  LLVM_INC_ARGS+=("-I$LLVM_SRC/llvm/include" "-I$LLVM_SRC/lld/include")
else
  echo "[WavelliteBuild] Sparse-cloning LLVM headers..."
  rm -rf "$LLVM_SRC"
  git clone --depth 1 --filter=blob:none --sparse https://github.com/llvm/llvm-project.git "$LLVM_SRC"
  git -C "$LLVM_SRC" sparse-checkout set llvm/include lld/include
  LLVM_INC_ARGS+=("-I$LLVM_SRC/llvm/include" "-I$LLVM_SRC/lld/include")
fi
LLVM_INC_ARGS+=("-I$LLVM_EMSCRIPTEN_BUILD/include" "-I$LLVM_EMSCRIPTEN_BUILD/tools/lld/include")

# 3. Pack Crystal stdlib VFS -> stdlib_vfs_blob.o
CRYSTAL_SRC_DIR="${CRYSTAL_WASM_PATH:-$CRYSTAL_REPO/src}"
CRYSTAL_PATH="$CRYSTAL_SRC_DIR" "$CRYSTAL_BIN" run "$REPO_ROOT/scripts/pack_stdlib_vfs.cr" -- \
  "$CRYSTAL_SRC_DIR" "$BUILD_DIR/stdlib_vfs.zip" "$BUILD_DIR/stdlib_vfs_blob.c"
emcc -Os -ffunction-sections -fdata-sections -c "$BUILD_DIR/stdlib_vfs_blob.c" -o "$BUILD_DIR/stdlib_vfs_blob.o"

# 4. Compile c_src/lld_bridge.cpp -> lld_bridge.o
em++ -Os -std=c++17 -fno-exceptions -fno-rtti -ffunction-sections -fdata-sections \
  -D__STDC_CONSTANT_MACROS -D__STDC_FORMAT_MACROS -D__STDC_LIMIT_MACROS \
  "${LLVM_INC_ARGS[@]}" \
  -c "$REPO_ROOT/c_src/lld_bridge.cpp" -o "$BUILD_DIR/lld_bridge.o"

# 5. Cross-compile src/compiler/wavellite_compiler.cr -> wavellite_compiler.o
COMPILER_CPATH="$CRYSTAL_SRC_DIR"
if [ -d "$CRYSTAL_REPO/lib/markd" ] && [ -d "$CRYSTAL_REPO/lib/sanitize" ]; then
  COMPILER_CPATH="$CRYSTAL_REPO/lib:$COMPILER_CPATH"
else
  COMPILER_DEPS_DIR="$BUILD_DIR/compiler_deps"
  if [ ! -d "$COMPILER_DEPS_DIR/lib/markd" ] || [ ! -d "$COMPILER_DEPS_DIR/lib/sanitize" ]; then
    mkdir -p "$COMPILER_DEPS_DIR"
    cat > "$COMPILER_DEPS_DIR/shard.yml" <<'SHARD_EOF'
name: wavellite_compiler_deps
version: 0.1.0
dependencies:
  markd:
    github: icyleaf/markd
    version: ~> 0.6.0
  sanitize:
    github: straight-shoota/sanitize
    commit: 75c141b619c77956e88f557149566cd28876398b
SHARD_EOF
    (cd "$COMPILER_DEPS_DIR" && shards install --skip-postinstall)
  fi
  COMPILER_CPATH="$COMPILER_DEPS_DIR/lib:$COMPILER_CPATH"
fi

echo "[WavelliteBuild] Cross-compiling wavellite_compiler.cr -> wavellite_compiler.o..."
CRYSTAL_HAS_WRAPPER=true \
CRYSTAL_PATH="$COMPILER_CPATH" \
CRYSTAL_CONFIG_TARGET="wasm32-unknown-emscripten" \
LLVM_CONFIG="echo" \
LLVM_VERSION="24.0.0git" \
LLVM_TARGETS="WebAssembly" \
LLVM_LDFLAGS=" " \
"$CRYSTAL_BIN" build \
  --cross-compile \
  --target=wasm32-unknown-emscripten \
  --mattr=+mutable-globals,+bulk-memory,+sign-ext,+nontrapping-fptoint \
  --single-module --release --no-debug \
  -Dweb -Dwithout_mt -Dwithout_main -Dno_crash_handler \
  -Dstrict_multi_assign -Dpreview_overload_order -Di_know_what_im_doing \
  -Dwithout_interpreter -Dwithout_libxml2 -Dwithout_openssl -Dwithout_iconv \
  "$REPO_ROOT/src/compiler/wavellite_compiler.cr" -o "$BUILD_DIR/wavellite_compiler"

# 6. Link wavellite_compiler.js + wavellite_compiler.wasm -> wavellite_compiler.wasm.gz
mapfile -t LLVM_ARCHIVES < <(find "$LLVM_EMSCRIPTEN_BUILD/lib" -maxdepth 1 \( -name 'libLLVM*.a' -o -name 'liblld*.a' \) \
  ! -name '*Windows*' ! -name '*LibDriver*' ! -name '*Dlltool*' \
  ! -name '*lldCOFF*' ! -name '*lldELF*' ! -name '*lldMachO*' ! -name '*lldMinGW*' \
  ! -name '*Exegesis*' ! -name '*ExecutionEngine*' ! -name '*Interpreter*' ! -name '*MCJIT*' ! -name '*Orc*' ! -name '*JITLink*' ! -name '*XRay*' | sort)

echo "[WavelliteBuild] Linking wavellite_compiler.js + wavellite_compiler.wasm (Crystal::WasmGC + --strip-debug)..."
em++ -O0 -sASSERTIONS=0 --profiling-funcs -fwasm-exceptions -sWASM_LEGACY_EXCEPTIONS=1 \
  -sENVIRONMENT=worker,node \
  -sMODULARIZE=1 \
  -sEXPORT_NAME=WavelliteCompilerModule \
  -sINCOMING_MODULE_JS_API=wasmBinary,locateFile,print,printErr,preRun \
  -sINVOKE_RUN=0 \
  -sNO_EXIT_RUNTIME=1 \
  -sALLOW_MEMORY_GROWTH=1 \
  -sINITIAL_MEMORY=134217728 \
  -sMAXIMUM_MEMORY=2147483648 \
  -sSTACK_SIZE=16777216 \
  -sFILESYSTEM=1 \
  -sFORCE_FILESYSTEM=1 \
  -sERROR_ON_UNDEFINED_SYMBOLS=0 \
  -sBINARYEN_EXTRA_PASSES=--strip-debug,--strip-producers \
  -sEXPORTED_FUNCTIONS=_wavellite_compiler_wasm_init,_wavellite_compiler_wasm_build,_wavellite_compiler_wasm_format,_wavellite_compiler_version,_wavellite_lld_link,_malloc,_free \
  -sEXPORTED_RUNTIME_METHODS=ccall,cwrap,FS,UTF8ToString,stringToUTF8,lengthBytesUTF8 \
  -Wl,--gc-sections \
  "$BUILD_DIR/wavellite_compiler.o" \
  "$BUILD_DIR/lld_bridge.o" \
  "$BUILD_DIR/stdlib_vfs_blob.o" \
  "$KIT_STAGE/libgc.a" \
  "$KIT_STAGE/libpcre2-8.a" \
  "$KIT_STAGE/libz.a" \
  "${LLVM_ARCHIVES[@]}" \
  -o "$DIST_WASM_DIR/wavellite_compiler.js"

RAW_BYTES=$(wc -c < "$DIST_WASM_DIR/wavellite_compiler.wasm" | tr -d ' ')
SHA256=$(sha256sum "$DIST_WASM_DIR/wavellite_compiler.wasm" | awk '{print substr($1,1,16)}')
KIT_SHA256=$(sha256sum "$DIST_WASM_DIR/web_link_kit.zip" | awk '{print substr($1,1,16)}')
gzip -9 -c "$DIST_WASM_DIR/wavellite_compiler.wasm" > "$DIST_WASM_DIR/wavellite_compiler.wasm.gz"
mv -f "$DIST_WASM_DIR/wavellite_compiler.wasm" "$BUILD_DIR/wavellite_compiler.wasm"
GZ_BYTES=$(wc -c < "$DIST_WASM_DIR/wavellite_compiler.wasm.gz" | tr -d ' ')

cat > "$DIST_WASM_DIR/wasm_manifest.json" <<EOF
{
  "sha256": "$SHA256",
  "kitSha256": "$KIT_SHA256",
  "rawBytes": $RAW_BYTES,
  "gzBytes": $GZ_BYTES,
  "hasGzip": true,
  "builtAt": "$(date -u +%Y-%m-%dT%H:%M:%SZ)"
}
EOF

# 7. Compile Sandbox Runner MAIN_MODULE (`wavellite_runner.js` + `wavellite_runner.wasm`)
echo "[WavelliteBuild] Building wavellite_runner.js + wavellite_runner.wasm (MAIN_MODULE=1)..."
EMCC_FORCE_STDLIBS=1 emcc "$REPO_ROOT/c_src/wavellite_runner.c" \
  -O2 \
  -sASSERTIONS=0 \
  -fwasm-exceptions \
  -sWASM_LEGACY_EXCEPTIONS=1 \
  -sMAIN_MODULE=1 \
  -sENVIRONMENT=worker,node \
  -sMODULARIZE=1 \
  -sEXPORT_NAME=WavelliteRunnerModule \
  -sINCOMING_MODULE_JS_API=wasmBinary,locateFile,print,printErr,preRun \
  -sINVOKE_RUN=0 \
  -sNO_EXIT_RUNTIME=1 \
  -sALLOW_MEMORY_GROWTH=1 \
  -sINITIAL_MEMORY=67108864 \
  -sMAXIMUM_MEMORY=1073741824 \
  -sSTACK_SIZE=8388608 \
  -sFILESYSTEM=1 \
  -sFORCE_FILESYSTEM=1 \
  -sMIN_WEBGL_VERSION=2 \
  -sMAX_WEBGL_VERSION=2 \
  -sOFFSCREENCANVAS_SUPPORT=1 \
  -lGL \
  -sEXPORTED_FUNCTIONS=_wavellite_flush_stdio,_wavellite_stack_base,_wavellite_stack_end,_wavellite_pty_set_mode,_wavellite_pty_get_mode,_wavellite_pty_read,_wavellite_pty_has_ready,_wavellite_wait_ms,_wavellite_net_notify_port,_wavellite_net_poll_packet,_wavellite_net_ui_send,_wavellite_net_ui_close,_wavellite_http_fetch,_wavellite_ws_connect,_wavellite_ws_send,_wavellite_ws_close,_wavellite_fb_init,_wavellite_fb_close,_wavellite_fb_set_title,_wavellite_fb_set_size,_wavellite_fb_set_cursor_state,_wavellite_fb_set_clipboard,_wavellite_fb_get_clipboard,_wavellite_fb_present,_wavellite_fb_poll_input,_wavellite_audio_init,_wavellite_audio_close,_wavellite_audio_queued_frames,_wavellite_audio_push_pcm,_wavellite_gl_keepalive_probe,_malloc,_free \
  -sEXPORTED_RUNTIME_METHODS=FS,GL,LDSO,loadDynamicLibrary,UTF8ToString,stringToUTF8,lengthBytesUTF8,stackSave,stackRestore,stackAlloc,HEAP8,HEAPU8,HEAP32,HEAPU32,wasmMemory \
  -o "$DIST_WASM_DIR/wavellite_runner.js"

# 8. Ensure vendored frontend bundles (CodeMirror 6, xterm.js, Binaryen) & stage static web/ site into dist/
if [ ! -f "$REPO_ROOT/web/vendor/codemirror.bundle.js" ] || \
   [ ! -f "$REPO_ROOT/web/vendor/xterm.bundle.js" ] || \
   [ ! -f "$REPO_ROOT/web/vendor/xterm.css" ] || \
   [ ! -f "$REPO_ROOT/web/vendor/binaryen.js" ]; then
  node "$REPO_ROOT/scripts/vendor_codemirror.mjs"
fi

cp -r "$REPO_ROOT/web/." "$DIST_DIR/"
touch "$DIST_DIR/.nojekyll"

echo "=== Wavellite Static Site Built Successfully ($DIST_DIR) ==="
ls -lh "$DIST_WASM_DIR"
