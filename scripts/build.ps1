param(
  [string]$EmsdkDir = $(if ($env:EMSDK) { $env:EMSDK } else { "C:\SolVinCache\tools\emsdk" }),
  [string]$LlvmSrc = $(if ($env:WAVELLITE_LLVM24_SRC) { $env:WAVELLITE_LLVM24_SRC } else { "C:\SolVinCache\tools\llvm-24-src" }),
  [string]$LlvmEmscriptenBuild = $(if ($env:WAVELLITE_LLVM_EMSCRIPTEN_BUILD) { $env:WAVELLITE_LLVM_EMSCRIPTEN_BUILD } else { "C:\SolVinCache\tools\llvm-24-emscripten" }),
  [string]$CrystalRepo = $(if ($env:WAVELLITE_CRYSTAL_SRC_REPO) { $env:WAVELLITE_CRYSTAL_SRC_REPO } else { "" }),
  [switch]$Force,
  [int]$Jobs = 8
)

$ErrorActionPreference = "Stop"
$RepoRoot = (Resolve-Path "$PSScriptRoot\..").Path
if (-not $CrystalRepo) {
  $SiblingCrystal = Join-Path (Split-Path $RepoRoot -Parent) "crystal"
  $CrystalRepo = if (Test-Path $SiblingCrystal) { (Resolve-Path $SiblingCrystal).Path } else { "Z:\crystal" }
}
$BuildDir = Join-Path $RepoRoot "build"
$DistDir = Join-Path $RepoRoot "dist"
$DistWasmDir = Join-Path $DistDir "wasm"
$LlvmWasmDllDir = "C:\SolVinCache\tools\llvm-24-wasm\dlls"

New-Item -ItemType Directory -Force -Path $BuildDir, $DistDir, $DistWasmDir | Out-Null

if (-not (Test-Path $EmsdkDir)) {
  throw "Emscripten SDK not found at $EmsdkDir."
}

$PyExe = (Get-ChildItem -Path "$EmsdkDir\python" -Recurse -Filter "python.exe" | Select-Object -First 1).FullName
$NodeExe = (Get-ChildItem -Path "$EmsdkDir\node" -Recurse -Filter "node.exe" | Select-Object -First 1).FullName
if (-not $PyExe -or -not $NodeExe) {
  throw "Emscripten python/node not found under $EmsdkDir"
}

$CrystalBin = if ($env:CRYSTAL_WASM_BIN -and (Test-Path $env:CRYSTAL_WASM_BIN)) {
  $env:CRYSTAL_WASM_BIN
} elseif (Test-Path (Join-Path $CrystalRepo ".build\crystal.exe")) {
  Join-Path $CrystalRepo ".build\crystal.exe"
} else {
  throw "WASM-capable Crystal compiler not found at $CrystalRepo\.build\crystal.exe"
}

$VsCmakeDir = "C:\Program Files (x86)\Microsoft Visual Studio\2022\BuildTools\Common7\IDE\CommonExtensions\Microsoft\CMake\CMake\bin"
$VsNinjaDir = "C:\Program Files (x86)\Microsoft Visual Studio\2022\BuildTools\Common7\IDE\CommonExtensions\Microsoft\CMake\Ninja"

$env:EMSDK = $EmsdkDir
$env:EMSDK_PYTHON = $PyExe
$PathParts = @(
  "$EmsdkDir\upstream\emscripten",
  "$EmsdkDir\upstream\bin",
  (Split-Path $NodeExe),
  (Split-Path $PyExe),
  "$(Split-Path $PyExe)\Scripts"
)
if (Test-Path $VsCmakeDir) { $PathParts += $VsCmakeDir }
if (Test-Path $VsNinjaDir) { $PathParts += $VsNinjaDir }
if (Test-Path $LlvmWasmDllDir) { $PathParts += $LlvmWasmDllDir }
if (Test-Path "C:\SolVinCache\tools\crystal") {
  $PathParts += "C:\SolVinCache\tools\crystal"
  $PathParts += "C:\SolVinCache\tools\crystal\lib"
}
$env:PATH = ($PathParts -join ";") + ";$env:PATH"

$Emcc = if (Test-Path "$EmsdkDir\upstream\emscripten\emcc.bat") { "$EmsdkDir\upstream\emscripten\emcc.bat" } else { "emcc" }
$Empp = if (Test-Path "$EmsdkDir\upstream\emscripten\em++.bat") { "$EmsdkDir\upstream\emscripten\em++.bat" } else { "em++" }
$Emar = if (Test-Path "$EmsdkDir\upstream\emscripten\emar.bat") { "$EmsdkDir\upstream\emscripten\emar.bat" } else { "emar" }
$Emcmake = if (Test-Path "$EmsdkDir\upstream\emscripten\emcmake.bat") { "$EmsdkDir\upstream\emscripten\emcmake.bat" } else { "emcmake" }
$Embuilder = if (Test-Path "$EmsdkDir\upstream\emscripten\embuilder.bat") { "$EmsdkDir\upstream\emscripten\embuilder.bat" } else { "embuilder" }
$EmConfig = if (Test-Path "$EmsdkDir\upstream\emscripten\em-config.bat") { "$EmsdkDir\upstream\emscripten\em-config.bat" } else { "em-config" }
$WasmOpt = Join-Path $EmsdkDir "upstream\bin\wasm-opt.exe"

function Invoke-NativeChecked([scriptblock]$Cmd, [string]$ErrMsg) {
  $prev = $ErrorActionPreference
  $ErrorActionPreference = "Continue"
  try {
    & $Cmd
    if ($LASTEXITCODE -ne 0) {
      throw "$ErrMsg (exit $LASTEXITCODE)"
    }
  } finally {
    $ErrorActionPreference = $prev
  }
}

# 1. Stage WebAssembly Runtime Archives (libgc.a, libpcre2-8.a, libz.a) & web_link_kit.zip
$KitStage = Join-Path $BuildDir "web_link_kit"
New-Item -ItemType Directory -Force -Path $KitStage | Out-Null

$CachedWasmDeps = "C:\SolVinCache\tools\wasm-deps\nothreads"
if ((Test-Path "$CachedWasmDeps\libgc.a") -and (Test-Path "$CachedWasmDeps\libpcre2-8.a")) {
  Copy-Item -Force "$CachedWasmDeps\libgc.a" "$KitStage\libgc.a"
  Copy-Item -Force "$CachedWasmDeps\libpcre2-8.a" "$KitStage\libpcre2-8.a"
} else {
  $DepsWork = Join-Path $BuildDir "wasm_deps_src"
  New-Item -ItemType Directory -Force -Path $DepsWork | Out-Null
  if (-not (Test-Path "$DepsWork\bdwgc")) {
    Invoke-NativeChecked { git clone --depth 1 --branch v8.2.8 https://github.com/ivmai/bdwgc.git "$DepsWork\bdwgc" } "Clone bdwgc failed"
  }
  Invoke-NativeChecked {
    & $Emcmake cmake -S "$DepsWork\bdwgc" -B "$DepsWork\bdwgc-build" `
      -DCMAKE_BUILD_TYPE=Release -DBUILD_SHARED_LIBS=OFF -Denable_threads=OFF `
      -Denable_emscripten_asyncify=OFF -Denable_mmap=OFF -DCMAKE_POSITION_INDEPENDENT_CODE=ON `
      "-DCMAKE_C_FLAGS=-fPIC -fwasm-exceptions -DPLATFORM_GETMEM -DALWAYS_SMALL_CLEAR_STACK -DNO_CLOCK"
    cmake --build "$DepsWork\bdwgc-build" --target gc -j $Jobs
  } "Build bdwgc failed"
  Copy-Item -Force "$DepsWork\bdwgc-build\libgc.a" "$KitStage\libgc.a"

  if (-not (Test-Path "$DepsWork\pcre2")) {
    Invoke-NativeChecked { git clone --depth 1 --branch pcre2-10.49 https://github.com/PCRE2Project/pcre2.git "$DepsWork\pcre2" } "Clone pcre2 failed"
  }
  Invoke-NativeChecked {
    & $Emcmake cmake -S "$DepsWork\pcre2" -B "$DepsWork\pcre2-build" `
      -DCMAKE_BUILD_TYPE=Release -DBUILD_SHARED_LIBS=OFF -DPCRE2_BUILD_PCRE2_8=ON `
      -DPCRE2_BUILD_PCRE2_16=OFF -DPCRE2_BUILD_PCRE2_32=OFF -DPCRE2_BUILD_PCRE2GREP=OFF `
      -DPCRE2_BUILD_TESTS=OFF -DPCRE2_SUPPORT_JIT=OFF -DCMAKE_POSITION_INDEPENDENT_CODE=ON `
      "-DCMAKE_C_FLAGS=-fPIC -fwasm-exceptions"
    cmake --build "$DepsWork\pcre2-build" --target pcre2-8-static -j $Jobs
  } "Build pcre2 failed"
  $BuiltPcre = (Get-ChildItem "$DepsWork\pcre2-build" -Recurse -Filter "libpcre2-8.a" | Select-Object -First 1).FullName
  Copy-Item -Force $BuiltPcre "$KitStage\libpcre2-8.a"
}

$EmCacheDir = (& $EmConfig CACHE | Out-String).Trim()
$EmPicZlib = Join-Path $EmCacheDir "sysroot\lib\wasm32-emscripten\pic\libz.a"
if (-not (Test-Path $EmPicZlib)) {
  Write-Host "[WavelliteBuild] Building PIC zlib via embuilder..."
  Invoke-NativeChecked { & $Embuilder build zlib --pic } "embuilder zlib --pic failed"
}
Copy-Item -Force $EmPicZlib "$KitStage\libz.a"

if (Test-Path "$CachedWasmDeps\libyaml.a") {
  Copy-Item -Force "$CachedWasmDeps\libyaml.a" "$KitStage\libyaml.a"
} elseif (-not (Test-Path "$KitStage\libyaml.a")) {
  Write-Host "[WavelliteBuild] Cross-compiling libyaml 0.2.5 for wasm32-emscripten..."
  $YamlWork = Join-Path $BuildDir "wasm_deps_src\libyaml"
  $YamlBuild = Join-Path $BuildDir "wasm_deps_src\libyaml-build"
  if (-not (Test-Path $YamlWork)) {
    New-Item -ItemType Directory -Force -Path (Split-Path $YamlWork) | Out-Null
    Invoke-NativeChecked { git clone --depth 1 --branch 0.2.5 https://github.com/yaml/libyaml.git "$YamlWork" } "Clone libyaml failed"
  }
  Invoke-NativeChecked {
    & $Emcmake cmake -S "$YamlWork" -B "$YamlBuild" `
      "-DCMAKE_POLICY_VERSION_MINIMUM=3.5" `
      -DCMAKE_BUILD_TYPE=Release -DBUILD_SHARED_LIBS=OFF -DBUILD_TESTING=OFF `
      -DCMAKE_POSITION_INDEPENDENT_CODE=ON `
      "-DCMAKE_C_FLAGS=-fPIC -fwasm-exceptions"
    cmake --build "$YamlBuild" --target yaml -j $Jobs
  } "Build libyaml failed"
  $BuiltYaml = (Get-ChildItem "$YamlBuild" -Recurse -Filter "libyaml.a" | Select-Object -First 1).FullName
  Copy-Item -Force $BuiltYaml "$KitStage\libyaml.a"
  if (Test-Path $CachedWasmDeps) {
    Copy-Item -Force $BuiltYaml "$CachedWasmDeps\libyaml.a"
  }
}

# 1b. Cross-compile Raylib 6.0 (`libraylib.a`), Raygui 5.0 (`libraygui.a`), and libADLMIDI (`libADLMIDI.a`)
$DepsSrcRoot = Join-Path $BuildDir "wasm_deps_src"
New-Item -ItemType Directory -Force -Path $DepsSrcRoot | Out-Null

$RcoreWvSrc = Join-Path $RepoRoot "c_src\rcore_wavellite.c"
$RaudioWvSrc = Join-Path $RepoRoot "c_src\raudio_wavellite.c"
$CachedRaylib = Join-Path $CachedWasmDeps "libraylib.a"
$CachedRaylibSha = Join-Path $CachedWasmDeps "libraylib.sha256"
$RaylibSrc = Join-Path $DepsSrcRoot "raylib"

$RaylibCustomHash = ((Get-FileHash -Algorithm SHA256 $RcoreWvSrc).Hash + ":" + (Get-FileHash -Algorithm SHA256 $RaudioWvSrc).Hash)
$ExistingRaylibHash = if (Test-Path $CachedRaylibSha) { (Get-Content -Raw $CachedRaylibSha).Trim() } else { "" }

$NeedRaylibBuild = $Force -or (-not (Test-Path $CachedRaylib)) `
  -or ($ExistingRaylibHash -ne $RaylibCustomHash) `
  -or ((Get-Item $RcoreWvSrc).LastWriteTimeUtc -gt (Get-Item $CachedRaylib).LastWriteTimeUtc) `
  -or ((Get-Item $RaudioWvSrc).LastWriteTimeUtc -gt (Get-Item $CachedRaylib).LastWriteTimeUtc)

if (-not $NeedRaylibBuild) {
  Copy-Item -Force $CachedRaylib "$KitStage\libraylib.a"
} else {
  Write-Host "[WavelliteBuild] Cross-compiling Raylib 6.0 (Worker OffscreenCanvas WebGL2 + WebAudio) for wasm32-emscripten..."
  if (-not (Test-Path "$RaylibSrc\src\raylib.h")) {
    Invoke-NativeChecked { git clone --depth 1 --branch 6.0 https://github.com/raysan5/raylib.git "$RaylibSrc" } "Clone raylib 6.0 failed"
  }
  $RaylibObjDir = Join-Path $DepsSrcRoot "raylib-objs"
  New-Item -ItemType Directory -Force -Path $RaylibObjDir | Out-Null
  $RaylibUnits = @(
    @{ Src = $RcoreWvSrc; Obj = "$RaylibObjDir\rcore_wavellite.o" },
    @{ Src = $RaudioWvSrc; Obj = "$RaylibObjDir\raudio_wavellite.o" },
    @{ Src = "$RaylibSrc\src\rshapes.c"; Obj = "$RaylibObjDir\rshapes.o" },
    @{ Src = "$RaylibSrc\src\rtextures.c"; Obj = "$RaylibObjDir\rtextures.o" },
    @{ Src = "$RaylibSrc\src\rtext.c"; Obj = "$RaylibObjDir\rtext.o" },
    @{ Src = "$RaylibSrc\src\rmodels.c"; Obj = "$RaylibObjDir\rmodels.o" }
  )
  $RaylibObjs = @()
  foreach ($u in $RaylibUnits) {
    Invoke-NativeChecked {
      & $Emcc -Os -fPIC -fwasm-exceptions -ffunction-sections -fdata-sections `
        -DGRAPHICS_API_OPENGL_ES2 `
        "-I$RaylibSrc\src" `
        -c $u.Src -o $u.Obj
    } "Compiling $($u.Src) failed"
    $RaylibObjs += $u.Obj
  }
  $OutRaylibA = Join-Path $KitStage "libraylib.a"
  if (Test-Path $OutRaylibA) { Remove-Item -Force $OutRaylibA }
  Invoke-NativeChecked { & $Emar rcs "$OutRaylibA" @RaylibObjs } "Archiving libraylib.a failed"
  if (Test-Path $CachedWasmDeps) {
    Copy-Item -Force $OutRaylibA $CachedRaylib
    Set-Content -Path $CachedRaylibSha -Value $RaylibCustomHash -NoNewline -Encoding ASCII
  }
}

$CachedRaygui = Join-Path $CachedWasmDeps "libraygui.a"
if ((-not $Force) -and (Test-Path $CachedRaygui)) {
  Copy-Item -Force $CachedRaygui "$KitStage\libraygui.a"
} else {
  Write-Host "[WavelliteBuild] Cross-compiling Raygui 5.0 for wasm32-emscripten..."
  if (-not (Test-Path "$RaylibSrc\src\raylib.h")) {
    Invoke-NativeChecked { git clone --depth 1 --branch 6.0 https://github.com/raysan5/raylib.git "$RaylibSrc" } "Clone raylib 6.0 failed"
  }
  $RayguiSrc = Join-Path $DepsSrcRoot "raygui"
  if (-not (Test-Path "$RayguiSrc\src\raygui.h")) {
    Invoke-NativeChecked { git clone --depth 1 --branch 5.0 https://github.com/raysan5/raygui.git "$RayguiSrc" } "Clone raygui 5.0 failed"
  }
  $RayguiObjDir = Join-Path $DepsSrcRoot "raygui-objs"
  New-Item -ItemType Directory -Force -Path $RayguiObjDir | Out-Null
  $RayguiImplC = Join-Path $RayguiObjDir "raygui_impl.c"
  "#define RAYGUI_IMPLEMENTATION`n#include `"raygui.h`"`n" | Set-Content -Path $RayguiImplC -Encoding ASCII
  $RayguiObj = Join-Path $RayguiObjDir "raygui_impl.o"
  Invoke-NativeChecked {
    & $Emcc -Os -fPIC -fwasm-exceptions -ffunction-sections -fdata-sections `
      -Wno-unused-parameter -Wno-unused-variable -Wno-sign-compare `
      "-I$RaylibSrc\src" "-I$RayguiSrc\src" `
      -c "$RayguiImplC" -o "$RayguiObj"
  } "Compiling raygui 5.0 failed"
  $OutRayguiA = Join-Path $KitStage "libraygui.a"
  if (Test-Path $OutRayguiA) { Remove-Item -Force $OutRayguiA }
  Invoke-NativeChecked { & $Emar rcs "$OutRayguiA" "$RayguiObj" } "Archiving libraygui.a failed"
  if (Test-Path $CachedWasmDeps) {
    Copy-Item -Force $OutRayguiA $CachedRaygui
  }
}

$CachedAdl = Join-Path $CachedWasmDeps "libADLMIDI.a"
if ((-not $Force) -and (Test-Path $CachedAdl)) {
  Copy-Item -Force $CachedAdl "$KitStage\libADLMIDI.a"
} else {
  Write-Host "[WavelliteBuild] Cross-compiling libADLMIDI for wasm32-emscripten..."
  $AdlSrc = Join-Path $DepsSrcRoot "libADLMIDI"
  $AdlBuild = Join-Path $DepsSrcRoot "libADLMIDI-build"
  if (-not (Test-Path "$AdlSrc\CMakeLists.txt")) {
    Invoke-NativeChecked { git clone --depth 1 https://github.com/Wohlstand/libADLMIDI.git "$AdlSrc" } "Clone libADLMIDI failed"
  }
  Invoke-NativeChecked {
    & $Emcmake cmake -G Ninja -S "$AdlSrc" -B "$AdlBuild" `
      "-DCMAKE_POLICY_VERSION_MINIMUM=3.5" `
      -DCMAKE_BUILD_TYPE=Release `
      -DlibADLMIDI_STATIC=ON `
      -DlibADLMIDI_SHARED=OFF `
      -DWITH_MIDI_SEQUENCER=ON `
      -DWITH_EMBEDDED_BANKS=ON `
      -DUSE_DOSBOX_EMULATOR=ON `
      -DUSE_NUKED_EMULATOR=ON `
      -DUSE_OPAL_EMULATOR=OFF `
      -DUSE_JAVA_EMULATOR=OFF `
      -DUSE_ESFMU_EMULATOR=OFF `
      -DUSE_MAME_EMULATOR=OFF `
      -DUSE_YMFM_EMULATOR=OFF `
      -DCMAKE_POSITION_INDEPENDENT_CODE=ON `
      "-DCMAKE_C_FLAGS=-Os -fPIC -fwasm-exceptions -ffunction-sections -fdata-sections" `
      "-DCMAKE_CXX_FLAGS=-Os -fPIC -fwasm-exceptions -ffunction-sections -fdata-sections"
    cmake --build "$AdlBuild" --config Release -j $Jobs
  } "Build libADLMIDI failed"
  $BuiltAdl = (Get-ChildItem "$AdlBuild" -Recurse -Filter "libADLMIDI*.a" | Select-Object -First 1).FullName
  if (-not $BuiltAdl) { throw "libADLMIDI.a not produced in $AdlBuild" }
  Copy-Item -Force $BuiltAdl "$KitStage\libADLMIDI.a"
  if (Test-Path $CachedWasmDeps) {
    Copy-Item -Force $BuiltAdl $CachedAdl
  }
}

$WebLinkKitZip = Join-Path $DistWasmDir "web_link_kit.zip"
if (Test-Path $WebLinkKitZip) { Remove-Item -Force $WebLinkKitZip }
Add-Type -AssemblyName System.IO.Compression.FileSystem
[System.IO.Compression.ZipFile]::CreateFromDirectory($KitStage, $WebLinkKitZip, [System.IO.Compression.CompressionLevel]::Optimal, $false)
Write-Host "[WavelliteBuild] Packaged web_link_kit.zip ($([Math]::Round((Get-Item $WebLinkKitZip).Length / 1KB, 1)) KB)"

# 2. Ensure Emscripten LLVM 24 WebAssembly + lldWasm static archives exist
if (-not ((Test-Path "$LlvmEmscriptenBuild\lib\libLLVMCore.a") -and (Test-Path "$LlvmEmscriptenBuild\lib\liblldWasm.a"))) {
  throw "Emscripten LLVM 24 build not found at $LlvmEmscriptenBuild. Set WAVELLITE_LLVM_EMSCRIPTEN_BUILD."
}

# 3. Pack Crystal Standard Library VFS -> build/stdlib_vfs_blob.o
$CrystalBinMtime = (Get-Item $CrystalBin).LastWriteTimeUtc
$PackVfsScript = Join-Path $RepoRoot "scripts\pack_stdlib_vfs.cr"
$StdlibBlobC = Join-Path $BuildDir "stdlib_vfs_blob.c"
$StdlibZip = Join-Path $BuildDir "stdlib_vfs.zip"
$StdlibObj = Join-Path $BuildDir "stdlib_vfs_blob.o"
if ($Force -or (-not (Test-Path $StdlibObj)) -or ((Get-Item $PackVfsScript).LastWriteTimeUtc -gt (Get-Item $StdlibObj).LastWriteTimeUtc) -or ($CrystalBinMtime -gt (Get-Item $StdlibObj).LastWriteTimeUtc)) {
  Write-Host "[WavelliteBuild] Packing Crystal stdlib VFS from $CrystalRepo\src..."
  $env:CRYSTAL_PATH = "$CrystalRepo\src"
  Invoke-NativeChecked {
    & $CrystalBin run "$RepoRoot\scripts\pack_stdlib_vfs.cr" -- "$CrystalRepo\src" "$StdlibZip" "$StdlibBlobC"
  } "pack_stdlib_vfs.cr failed"
  Invoke-NativeChecked {
    & $Emcc -Os -ffunction-sections -fdata-sections -c "$StdlibBlobC" -o "$StdlibObj"
  } "Compiling stdlib_vfs_blob.o failed"
}

# 4. Compile c_src/lld_bridge.cpp -> build/lld_bridge.o
$LldBridgeSrc = Join-Path $RepoRoot "c_src\lld_bridge.cpp"
$LldBridgeObj = Join-Path $BuildDir "lld_bridge.o"
if ($Force -or (-not (Test-Path $LldBridgeObj)) -or ((Get-Item $LldBridgeSrc).LastWriteTimeUtc -gt (Get-Item $LldBridgeObj).LastWriteTimeUtc)) {
  Write-Host "[WavelliteBuild] Compiling c_src/lld_bridge.cpp..."
  Invoke-NativeChecked {
    & $Empp -Os -std=c++17 -fno-exceptions -fno-rtti -ffunction-sections -fdata-sections `
      -D__STDC_CONSTANT_MACROS -D__STDC_FORMAT_MACROS -D__STDC_LIMIT_MACROS `
      "-I$LlvmSrc\llvm\include" "-I$LlvmSrc\lld\include" `
      "-I$LlvmEmscriptenBuild\include" "-I$LlvmEmscriptenBuild\tools\lld\include" `
      -c "$LldBridgeSrc" -o "$LldBridgeObj"
  } "Compiling lld_bridge.o failed"
}

# 5. Cross-compile src/compiler/wavellite_compiler.cr -> build/wavellite_compiler.o
$CompilerSrc = Join-Path $RepoRoot "src\compiler\wavellite_compiler.cr"
$CompilerObj = Join-Path $BuildDir "wavellite_compiler.o"
$CompilerCacheDir = Join-Path $BuildDir "crystal_cache_compiler"
$ToolchainUpdated = (Test-Path $CompilerObj) -and ($CrystalBinMtime -gt (Get-Item $CompilerObj).LastWriteTimeUtc)
if ($Force -or $ToolchainUpdated) {
  if (Test-Path $CompilerCacheDir) {
    Remove-Item -Recurse -Force $CompilerCacheDir
  }
}
if ($Force -or (-not (Test-Path $CompilerObj)) -or ((Get-Item $CompilerSrc).LastWriteTimeUtc -gt (Get-Item $CompilerObj).LastWriteTimeUtc) -or $ToolchainUpdated) {
  $CompilerCPath = "$CrystalRepo\src"
  if ((Test-Path "$CrystalRepo\lib\markd") -and (Test-Path "$CrystalRepo\lib\sanitize")) {
    $CompilerCPath = "$CrystalRepo\lib;$CompilerCPath"
  } else {
    $CompilerDepsDir = Join-Path $BuildDir "compiler_deps"
    if (-not ((Test-Path "$CompilerDepsDir\lib\markd") -and (Test-Path "$CompilerDepsDir\lib\sanitize"))) {
      New-Item -ItemType Directory -Force -Path $CompilerDepsDir | Out-Null
      @"
name: wavellite_compiler_deps
version: 0.1.0
dependencies:
  markd:
    github: icyleaf/markd
    version: ~> 0.6.0
  sanitize:
    github: straight-shoota/sanitize
    commit: 75c141b619c77956e88f557149566cd28876398b
"@ | Set-Content -Path "$CompilerDepsDir\shard.yml" -Encoding UTF8
      Push-Location $CompilerDepsDir
      try {
        Invoke-NativeChecked { shards install --skip-postinstall } "shards install compiler_deps failed"
      } finally {
        Pop-Location
      }
    }
    $CompilerCPath = "$CompilerDepsDir\lib;$CompilerCPath"
  }

  Write-Host "[WavelliteBuild] Cross-compiling wavellite_compiler.cr -> wavellite_compiler.o..."
  $env:CRYSTAL_HAS_WRAPPER = "true"
  $env:CRYSTAL_PATH = $CompilerCPath
  $env:CRYSTAL_CONFIG_TARGET = "wasm32-unknown-emscripten"
  $env:CRYSTAL_CACHE_DIR = Join-Path $BuildDir "crystal_cache_compiler"
  $env:LLVM_CONFIG = "echo"
  $env:LLVM_VERSION = "24.0.0git"
  $env:LLVM_TARGETS = "WebAssembly"
  $env:LLVM_LDFLAGS = " "
  try {
    Invoke-NativeChecked {
      & $CrystalBin build `
        --cross-compile `
        "--target=wasm32-unknown-emscripten" `
        "--mattr=+mutable-globals,+bulk-memory,+sign-ext,+nontrapping-fptoint" `
        --single-module --release --no-debug `
        -Dweb -Dwithout_mt -Dwithout_main -Dno_crash_handler `
        -Dstrict_multi_assign -Dpreview_overload_order -Di_know_what_im_doing `
        -Dwithout_interpreter -Dwithout_libxml2 -Dwithout_openssl -Dwithout_iconv `
        "$CompilerSrc" -o "$BuildDir\wavellite_compiler"
    } "Cross-compiling wavellite_compiler.cr failed"
  } finally {
    Remove-Item Env:CRYSTAL_CONFIG_TARGET -ErrorAction SilentlyContinue
    Remove-Item Env:LLVM_CONFIG -ErrorAction SilentlyContinue
    Remove-Item Env:LLVM_LDFLAGS -ErrorAction SilentlyContinue
  }
}

# 6. Link wavellite_compiler.js + wavellite_compiler.wasm & compress to wavellite_compiler.wasm.gz
$CompilerOutJs = Join-Path $DistWasmDir "wavellite_compiler.js"
$CompilerRawWasm = Join-Path $DistWasmDir "wavellite_compiler.wasm"
$CompilerGzWasm = Join-Path $DistWasmDir "wavellite_compiler.wasm.gz"

$NeedCompilerLink = $Force -or (-not (Test-Path $CompilerGzWasm)) -or (-not (Test-Path $CompilerOutJs)) `
  -or ((Get-Item $CompilerObj).LastWriteTimeUtc -gt (Get-Item $CompilerGzWasm).LastWriteTimeUtc) `
  -or ((Get-Item $StdlibObj).LastWriteTimeUtc -gt (Get-Item $CompilerGzWasm).LastWriteTimeUtc) `
  -or ((Get-Item $LldBridgeObj).LastWriteTimeUtc -gt (Get-Item $CompilerGzWasm).LastWriteTimeUtc)

if ($NeedCompilerLink) {
  $LlvmArchives = Get-ChildItem "$LlvmEmscriptenBuild\lib\libLLVM*.a", "$LlvmEmscriptenBuild\lib\liblld*.a" |
    Where-Object {
      $_.Name -notmatch "WindowsManifest|WindowsDriver|LibDriver|DlltoolDriver|lldCOFF|lldELF|lldMachO|lldMinGW|Exegesis|ExecutionEngine|Interpreter|MCJIT|Orc|JITLink|XRay"
    } |
    ForEach-Object { "`"$($_.FullName.Replace('\', '/'))`"" }

  $LinkRsp = Join-Path $BuildDir "link_wavellite_compiler.rsp"
  $RspItems = @(
    "-O0",
    "-sASSERTIONS=0",
    "--profiling-funcs",
    "-fwasm-exceptions",
    "-sWASM_LEGACY_EXCEPTIONS=1",
    "-sENVIRONMENT=worker,node",
    "-sMODULARIZE=1",
    "-sEXPORT_NAME=WavelliteCompilerModule",
    "-sINCOMING_MODULE_JS_API=wasmBinary,locateFile,print,printErr,preRun",
    "-sINVOKE_RUN=0",
    "-sNO_EXIT_RUNTIME=1",
    "-sALLOW_MEMORY_GROWTH=1",
    "-sINITIAL_MEMORY=134217728",
    "-sMAXIMUM_MEMORY=2147483648",
    "-sSTACK_SIZE=16777216",
    "-sFILESYSTEM=1",
    "-sFORCE_FILESYSTEM=1",
    "-sERROR_ON_UNDEFINED_SYMBOLS=0",
    "-sBINARYEN_EXTRA_PASSES=--strip-debug,--strip-producers",
    "-sEXPORTED_FUNCTIONS=_wavellite_compiler_wasm_init,_wavellite_compiler_wasm_build,_wavellite_compiler_wasm_format,_wavellite_compiler_version,_wavellite_lld_link,_malloc,_free",
    "-sEXPORTED_RUNTIME_METHODS=ccall,cwrap,FS,UTF8ToString,stringToUTF8,lengthBytesUTF8",
    "-Wl,--gc-sections",
    "`"$($CompilerObj.Replace('\', '/'))`"",
    "`"$($LldBridgeObj.Replace('\', '/'))`"",
    "`"$($StdlibObj.Replace('\', '/'))`"",
    "`"$("$KitStage\libgc.a".Replace('\', '/'))`"",
    "`"$("$KitStage\libpcre2-8.a".Replace('\', '/'))`"",
    "`"$("$KitStage\libz.a".Replace('\', '/'))`""
  ) + $LlvmArchives + @(
    "-o", "`"$($CompilerOutJs.Replace('\', '/'))`""
  )
  ($RspItems -join "`n") | Set-Content -Path $LinkRsp -Encoding ASCII

  Write-Host "[WavelliteBuild] Linking wavellite_compiler.js + wavellite_compiler.wasm (Crystal::WasmGC + --strip-debug)..."
  Invoke-NativeChecked { & $Empp "@$LinkRsp" } "Linking wavellite_compiler failed"

  $RawBytes = (Get-Item $CompilerRawWasm).Length
  $Sha256 = (Get-FileHash -Algorithm SHA256 $CompilerRawWasm).Hash.ToLowerInvariant().Substring(0, 16)

  Write-Host "[WavelliteBuild] Gzip-compressing wavellite_compiler.wasm -> wavellite_compiler.wasm.gz..."
  $InStream = [System.IO.File]::OpenRead($CompilerRawWasm)
  $OutStream = [System.IO.File]::Create($CompilerGzWasm)
  $GzipStream = New-Object System.IO.Compression.GZipStream($OutStream, [System.IO.Compression.CompressionLevel]::Optimal)
  try {
    $InStream.CopyTo($GzipStream)
  } finally {
    $GzipStream.Dispose()
    $OutStream.Dispose()
    $InStream.Dispose()
  }

  Move-Item -Force $CompilerRawWasm (Join-Path $BuildDir "wavellite_compiler.wasm")
  $GzBytes = (Get-Item $CompilerGzWasm).Length

  $ManifestObj = @{
    sha256 = $Sha256
    kitSha256 = ((Get-FileHash -Algorithm SHA256 (Join-Path $DistWasmDir "web_link_kit.zip")).Hash.Substring(0, 16).ToLowerInvariant())
    rawBytes = $RawBytes
    gzBytes = $GzBytes
    hasGzip = $true
    builtAt = (Get-Date).ToUniversalTime().ToString("yyyy-MM-ddTHH:mm:ssZ")
  }
  ($ManifestObj | ConvertTo-Json -Depth 4) | Set-Content -Path (Join-Path $DistWasmDir "wasm_manifest.json") -Encoding UTF8
  Write-Host "[WavelliteBuild] Built wavellite_compiler.wasm.gz ($([Math]::Round($GzBytes / 1MB, 2)) MB compressed from $([Math]::Round($RawBytes / 1MB, 2)) MB, sha=$Sha256)"
} elseif (Test-Path (Join-Path $DistWasmDir "wasm_manifest.json")) {
  $ManifestPath = Join-Path $DistWasmDir "wasm_manifest.json"
  $ManifestObj = Get-Content -Raw $ManifestPath | ConvertFrom-Json
  $KitHash16 = ((Get-FileHash -Algorithm SHA256 (Join-Path $DistWasmDir "web_link_kit.zip")).Hash.Substring(0, 16).ToLowerInvariant())
  $ManifestObj | Add-Member -NotePropertyName "kitSha256" -NotePropertyValue $KitHash16 -Force
  ($ManifestObj | ConvertTo-Json -Depth 4) | Set-Content -Path $ManifestPath -Encoding UTF8
}

# 7. Compile Sandbox Runner MAIN_MODULE (`wavellite_runner.js` + `wavellite_runner.wasm`)
$RunnerSrc = Join-Path $RepoRoot "c_src\wavellite_runner.c"
$RunnerOutJs = Join-Path $DistWasmDir "wavellite_runner.js"
$RunnerOutWasm = Join-Path $DistWasmDir "wavellite_runner.wasm"
if ($Force -or (-not (Test-Path $RunnerOutWasm)) -or ((Get-Item $RunnerSrc).LastWriteTimeUtc -gt (Get-Item $RunnerOutWasm).LastWriteTimeUtc)) {
  Write-Host "[WavelliteBuild] Building wavellite_runner.js + wavellite_runner.wasm (MAIN_MODULE=1)..."
  $env:EMCC_FORCE_STDLIBS = "1"
  try {
    Invoke-NativeChecked {
      & $Emcc "$RunnerSrc" `
        -O2 `
        -sASSERTIONS=0 `
        -fwasm-exceptions `
        -sWASM_LEGACY_EXCEPTIONS=1 `
        -sMAIN_MODULE=1 `
        "-sENVIRONMENT=worker,node" `
        -sMODULARIZE=1 `
        -sEXPORT_NAME=WavelliteRunnerModule `
        "-sINCOMING_MODULE_JS_API=wasmBinary,locateFile,print,printErr,preRun" `
        -sINVOKE_RUN=0 `
        -sNO_EXIT_RUNTIME=1 `
        -sALLOW_MEMORY_GROWTH=1 `
        -sINITIAL_MEMORY=67108864 `
        -sMAXIMUM_MEMORY=1073741824 `
        -sSTACK_SIZE=8388608 `
        -sFILESYSTEM=1 `
        -sFORCE_FILESYSTEM=1 `
        -sMIN_WEBGL_VERSION=2 `
        -sMAX_WEBGL_VERSION=2 `
        -sOFFSCREENCANVAS_SUPPORT=1 `
        -lGL `
        "-sEXPORTED_FUNCTIONS=_wavellite_flush_stdio,_wavellite_stack_base,_wavellite_stack_end,_wavellite_pty_set_mode,_wavellite_pty_get_mode,_wavellite_pty_read,_wavellite_pty_has_ready,_wavellite_wait_ms,_wavellite_net_notify_port,_wavellite_net_poll_packet,_wavellite_net_ui_send,_wavellite_net_ui_close,_wavellite_http_fetch,_wavellite_ws_connect,_wavellite_ws_send,_wavellite_ws_close,_wavellite_fb_init,_wavellite_fb_close,_wavellite_fb_set_title,_wavellite_fb_set_size,_wavellite_fb_set_cursor_state,_wavellite_fb_set_clipboard,_wavellite_fb_get_clipboard,_wavellite_fb_present,_wavellite_fb_poll_input,_wavellite_audio_init,_wavellite_audio_close,_wavellite_audio_queued_frames,_wavellite_audio_push_pcm,_wavellite_gl_keepalive_probe,_malloc,_free" `
        "-sEXPORTED_RUNTIME_METHODS=FS,GL,LDSO,loadDynamicLibrary,UTF8ToString,stringToUTF8,lengthBytesUTF8,stackSave,stackRestore,stackAlloc,HEAP8,HEAPU8,HEAP32,HEAPU32,wasmMemory" `
        -o "$RunnerOutJs"
    } "Building wavellite_runner failed"
  } finally {
    Remove-Item Env:EMCC_FORCE_STDLIBS -ErrorAction SilentlyContinue
  }
}

# 8. Ensure vendored frontend bundles (CodeMirror 6, xterm.js, Binaryen) & copy static web/ assets into dist/
if ((-not (Test-Path "$RepoRoot\web\vendor\codemirror.bundle.js")) -or
    (-not (Test-Path "$RepoRoot\web\vendor\xterm.bundle.js")) -or
    (-not (Test-Path "$RepoRoot\web\vendor\xterm.css")) -or
    (-not (Test-Path "$RepoRoot\web\vendor\binaryen.js"))) {
  Invoke-NativeChecked { & $NodeExe "$RepoRoot\scripts\vendor_codemirror.mjs" } "Vendoring frontend bundles failed"
}

Copy-Item -Force -Recurse "$RepoRoot\web\*" "$DistDir\"
New-Item -ItemType File -Force -Path "$DistDir\.nojekyll" | Out-Null

Write-Host "`n=== Wavellite Static Site Built Successfully ($DistDir) ==="
Get-ChildItem -Recurse -File $DistDir | Select-Object @{Name="File";Expression={$_.FullName.Substring($DistDir.Length + 1)}}, @{Name="KB";Expression={[Math]::Round($_.Length / 1KB, 1)}} | Format-Table -AutoSize
