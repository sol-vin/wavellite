// =============================================================================
// Wavellite Sandbox Program Execution Worker (`MAIN_MODULE` + `SIDE_MODULE=2`)
// =============================================================================
// Loads each compiled user Crystal `.wasm` inside a fresh isolated Emscripten
// `WavelliteRunnerModule` instance with:
//   - Unbuffered streaming UTF-8 `STDOUT` / `STDERR` into `xterm.js`
//   - `SharedArrayBuffer` Virtual PTY (cooked line editor + raw VT100/mouse,
//     `isatty`, `ioctl(TIOCGWINSZ)`, `poll(fd=0)` via `Atomics.wait`)
//   - Cooperative non-busy sleep (`wavellite_wait_ms` via `Atomics.wait`)
//   - Virtual TCP/UDP <-> UI Network Inspector bridge (`netSab`)
//   - External HTTP/HTTPS (`XMLHttpRequest`) & WS/WSS (`WebSocket`) bridges
// Terminating this worker stops infinite loops in 0 ms.
// =============================================================================
'use strict';

let runnerScriptLoaded = false;
let runnerWasmBinaryPromise = null;
let lastCapturedMemoryBase = 0;
let activeEnvInterceptor = null;

// PTY SharedArrayBuffer Int32 control indices
const PTY_SEQ = 0;
const PTY_WRITE_HEAD = 1;
const PTY_READ_TAIL = 2;
const PTY_RAW_MODE = 3;
const PTY_ECHO_MODE = 4;
const PTY_COLS = 5;
const PTY_ROWS = 6;
const PTY_EOF_FLAG = 7;
const PTY_INTR_FLAG = 8;
const PTY_RING_OFFSET = 64;
const PTY_RING_MASK = 65535; // 65536-byte ring

// Network SharedArrayBuffer Int32 control indices
const NET_SEQ = 0;
const NET_WRITE_POS = 1;
const NET_READ_POS = 2;
const NET_RING_OFFSET = 64;
const NET_RING_SIZE = 262144;

// Framebuffer SharedArrayBuffer Int32 & Uint8 control indices (4096 bytes)
const FB_SEQ = 0;
const FB_SHOULD_CLOSE = 1;
const FB_FOCUSED = 2;
const FB_RESIZED_FLAG = 3;
const FB_WIDTH = 4;
const FB_HEIGHT = 5;
const FB_MOUSE_X = 6;
const FB_MOUSE_Y = 7;
const FB_MOUSE_DX_Q8 = 8;
const FB_MOUSE_DY_Q8 = 9;
const FB_MOUSE_BUTTONS = 10;
const FB_WHEEL_X_Q8 = 11;
const FB_WHEEL_Y_Q8 = 12;
const FB_CURSOR_ON_SCREEN = 13;
const FB_CURSOR_LOCKED = 14;
const FB_AUDIO_QUEUED_FRAMES = 15;
const FB_KEY_Q_HEAD = 16;
const FB_KEY_Q_TAIL = 17;
const FB_CHAR_Q_HEAD = 18;
const FB_CHAR_Q_TAIL = 19;
const FB_TOUCH_COUNT = 20;
const FB_INFLIGHT_FRAMES = 21;
const FB_KEY_Q_BASE = 32;
const FB_CHAR_Q_BASE = 96;
const FB_TOUCH_BASE = 160;
const FB_KEYDOWN_BYTE_OFFSET = 1024;
const FB_QUEUE_MASK = 63;

// WebAudio SharedArrayBuffer Int32 header + Stereo Float32 ring (65,536 frames)
const AUDIO_WRITE_FRAME = 0;
const AUDIO_READ_FRAME = 1;
const AUDIO_SAMPLE_RATE = 2;
const AUDIO_WORKLET_ACTIVE = 3;
const AUDIO_UNDERRUNS = 4;
const AUDIO_STREAM_OPEN = 5;
const AUDIO_PUSHED_FRAMES = 6;
const AUDIO_CONSUMED_FRAMES = 7;
const AUDIO_PUSHED_PEAK_Q15 = 8;
const AUDIO_OUTPUT_PEAK_Q15 = 9;
const AUDIO_HEARTBEAT_QUANTUM = 10;
const AUDIO_FALLBACK_MODE = 11;
const AUDIO_HEADER_BYTES = 64;
const AUDIO_RING_FRAMES = 65536;
const AUDIO_RING_MASK = 65535;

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

function wrapSideModuleImports(imports) {
  if (imports && typeof imports === 'object') {
    if (!imports.asyncify) {
      imports.asyncify = {
        start_unwind: function () {
          throw new Error('Cooperative Fiber context switching requires Asyncify mode enabled.');
        },
        stop_unwind: function () {},
        start_rewind: function () {},
        stop_rewind: function () {},
      };
    }
    if (imports.env) {
      let isSideModule = false;
      try {
        const mb = imports.env.__memory_base;
        if (typeof mb === 'number') {
          lastCapturedMemoryBase = mb >>> 0;
          isSideModule = true;
        } else if (mb && typeof mb === 'object' && 'value' in mb) {
          lastCapturedMemoryBase = Number(mb.value) >>> 0;
          isSideModule = true;
        }
      } catch (_) {}

      if (isSideModule && activeEnvInterceptor) {
        const origEnv = imports.env;
        const hook = activeEnvInterceptor;
        imports.env = new Proxy(origEnv, {
          get: function (target, prop, receiver) {
            if (prop === 'isatty') {
              return function (fd) {
                return hook.isatty(fd | 0) | 0;
              };
            }
            if (prop === 'ioctl') {
              // Coerces both 32-bit `i32` and 64-bit `BigInt` (`UInt64` in `Opal::Terminal::PosixDriver`)
              return function (fd, req, arg) {
                return hook.ioctl(origEnv.memory, fd | 0, req, Number(arg || 0) >>> 0) | 0;
              };
            }
            if (prop === 'poll') {
              // Coerces both 32-bit `nfds_t` (`i32`) and 64-bit `UInt64` (`i64` in `Opal::Terminal::PosixDriver`)
              return function (fdsPtr, nfds, timeoutMs) {
                return hook.poll(origEnv.memory, Number(fdsPtr || 0) >>> 0, Number(nfds || 0) >>> 0, Number(timeoutMs || 0) | 0) | 0;
              };
            }
            if (prop === 'write') {
              const origWrite = Reflect.get(target, prop, receiver);
              return function (fd, buf, count) {
                const rc = origWrite.call(this, fd, buf, count);
                if ((fd | 0) === 1 || (fd | 0) === 2) {
                  hook.flushStdio((fd | 0) === 2);
                }
                return rc;
              };
            }
            return Reflect.get(target, prop, receiver);
          },
        });
      }
    }
  }
  return imports;
}

const origInstantiate = WebAssembly.instantiate.bind(WebAssembly);
WebAssembly.instantiate = function (source, imports) {
  return origInstantiate(source, wrapSideModuleImports(imports));
};

if (typeof WebAssembly.instantiateStreaming === 'function') {
  const origStreaming = WebAssembly.instantiateStreaming.bind(WebAssembly);
  WebAssembly.instantiateStreaming = function (source, imports) {
    return origStreaming(source, wrapSideModuleImports(imports));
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

async function fetchRunnerAssetWithRetry(url, label) {
  let lastErr = null;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const r = await fetch(url, {
        cache: attempt === 1 ? 'default' : 'reload',
        credentials: 'same-origin',
      });
      if (!r.ok) throw new Error('HTTP ' + r.status + ' loading ' + label);
      return new Uint8Array(await r.arrayBuffer());
    } catch (err) {
      lastErr = err;
      if (attempt < 3) {
        await new Promise(function (res) { setTimeout(res, 300 * attempt); });
      }
    }
  }
  throw lastErr || new Error('Failed loading ' + label);
}

async function ensureRunnerFactoryLoaded(baseUrl) {
  if (runnerScriptLoaded && typeof self.WavelliteRunnerModule === 'function') return;
  const jsUrl = new URL('wasm/wavellite_runner.js', baseUrl).href;
  const jsBytes = await fetchRunnerAssetWithRetry(jsUrl, 'wasm/wavellite_runner.js');
  const jsText = new TextDecoder('utf-8').decode(jsBytes);
  try {
    const fn = new Function(
      jsText +
        '\nreturn typeof WavelliteRunnerModule !== "undefined" ? WavelliteRunnerModule : self.WavelliteRunnerModule;\n//# sourceURL=' +
        jsUrl
    );
    const factory = fn();
    if (typeof factory === 'function') {
      self.WavelliteRunnerModule = factory;
      runnerScriptLoaded = true;
      return;
    }
  } catch (_) {}

  const blobUrl = URL.createObjectURL(new Blob([jsText], { type: 'application/javascript' }));
  try {
    importScripts(blobUrl);
  } finally {
    URL.revokeObjectURL(blobUrl);
  }
  runnerScriptLoaded = true;
}

async function getRunnerWasmBinary(baseUrl) {
  if (!runnerWasmBinaryPromise) {
    runnerWasmBinaryPromise = fetchRunnerAssetWithRetry(
      new URL('wasm/wavellite_runner.wasm', baseUrl).href,
      'wasm/wavellite_runner.wasm'
    ).catch(function (err) {
      runnerWasmBinaryPromise = null;
      throw err;
    });
  }
  return runnerWasmBinaryPromise;
}

self.onmessage = async function (e) {
  const data = e.data || {};
  if (data.cmd !== 'run') return;

  const baseUrl = new URL('../', self.location.href).href;
  const encoder = new TextEncoder();
  const outDecoder = new TextDecoder('utf-8');
  const errDecoder = new TextDecoder('utf-8');
  const outBuf = [];
  const errBuf = [];

  try {
    await ensureRunnerFactoryLoaded(baseUrl);
    const runnerWasm = await getRunnerWasmBinary(baseUrl);
  } catch (bootErr) {
    self.postMessage({
      type: 'stderr',
      requestId: data.requestId,
      text: '\n[Runner Boot Error] ' + (bootErr && bootErr.message ? bootErr.message : String(bootErr)) + '\n',
    });
    self.postMessage({
      type: 'exit',
      requestId: data.requestId,
      exitCode: 1,
      runtimeMs: 0,
    });
    return;
  }

  const runnerWasm = await getRunnerWasmBinary(baseUrl);
  const userWasmBytes = new Uint8Array(data.wasmBytes);
  const dsoMemSize = parseDylink0MemorySize(userWasmBytes);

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

  function echoToTerminal(str) {
    if (!str) return;
    self.postMessage({ type: 'stdout', requestId: data.requestId, text: str });
  }

  // ---------------------------------------------------------------------------
  // Virtual PTY & Network SAB State
  // ---------------------------------------------------------------------------
  const hasPtySab = Boolean(data.ptySab && typeof SharedArrayBuffer !== 'undefined' && data.ptySab instanceof SharedArrayBuffer);
  const ptyCtrl = hasPtySab ? new Int32Array(data.ptySab, 0, 16) : null;
  const ptyRing = hasPtySab ? new Uint8Array(data.ptySab, PTY_RING_OFFSET, 65536) : null;

  const hasNetSab = Boolean(data.netSab && typeof SharedArrayBuffer !== 'undefined' && data.netSab instanceof SharedArrayBuffer);
  const netCtrl = hasNetSab ? new Int32Array(data.netSab, 0, 16) : null;
  const netRing = hasNetSab ? new Uint8Array(data.netSab, NET_RING_OFFSET, NET_RING_SIZE) : null;

  const hasFbSab = Boolean(data.fbSab && typeof SharedArrayBuffer !== 'undefined' && data.fbSab instanceof SharedArrayBuffer);
  const fbCtrl = hasFbSab ? new Int32Array(data.fbSab, 0, 256) : null;
  const fbKeyDown = hasFbSab ? new Uint8Array(data.fbSab, FB_KEYDOWN_BYTE_OFFSET, 512) : null;

  const hasAudioSab = Boolean(
    data.audioSab &&
      typeof SharedArrayBuffer !== 'undefined' &&
      data.audioSab instanceof SharedArrayBuffer &&
      data.audioSab.byteLength >= AUDIO_HEADER_BYTES + AUDIO_RING_FRAMES * 2 * 4
  );
  const audioCtrl = hasAudioSab ? new Int32Array(data.audioSab, 0, 16) : null;
  const audioRing = hasAudioSab
    ? new Float32Array(data.audioSab, AUDIO_HEADER_BYTES, AUDIO_RING_FRAMES * 2)
    : null;

  let fbGlCanvas = null;
  let fbGlCtx = null;
  let fbGlHandle = 0;
  let fbGlRuntime = null;
  let fbPresentCanvas = null;
  let fbPresentCtx = null;
  let fbWidth = 0;
  let fbHeight = 0;
  let fbActive = false;
  let fbClipboard = '';
  let audioEstEndMs = 0;
  let audioSampleRate = 44100;
  let audioStreamOpen = false;
  let dsoAudioPump = null;
  let lastWorkletQuantum = -1;
  let lastWorkletAdvanceMs = 0;

  function isAudioWorkletLive(now) {
    if (!audioCtrl) return false;
    if (Atomics.load(audioCtrl, AUDIO_FALLBACK_MODE) !== 0) return false;
    const q = Atomics.load(audioCtrl, AUDIO_HEARTBEAT_QUANTUM);
    if (q > 0 && q !== lastWorkletQuantum) {
      lastWorkletQuantum = q;
      lastWorkletAdvanceMs = now;
    }
    return (
      Atomics.load(audioCtrl, AUDIO_WORKLET_ACTIVE) === 1 &&
      q > 0 &&
      now - lastWorkletAdvanceMs < 250
    );
  }

  let localRawMode = 0;
  let localEchoMode = 1;
  const fallbackCols = (data.cols | 0) > 0 ? (data.cols | 0) : 80;
  const fallbackRows = (data.rows | 0) > 0 ? (data.rows | 0) : 24;
  const isTty = data.isTty !== false;

  const preSeedStdin = encoder.encode(data.stdin || '');
  let preSeedPos = 0;

  const cookedEdit = [];
  const cookedReady = [];
  let cookedReadyPos = 0;
  let cookedEof = false;
  let notifiedStdinWaiting = false;
  const openNotifiedPorts = new Set();
  let nextExtWsId = 1;

  function setStdinWaiting(waiting) {
    const w = Boolean(waiting);
    if (notifiedStdinWaiting === w) return;
    notifiedStdinWaiting = w;
    self.postMessage({
      type: 'pty-waiting',
      requestId: data.requestId,
      waiting: w,
    });
  }

  function getRawMode() {
    return ptyCtrl ? Atomics.load(ptyCtrl, PTY_RAW_MODE) : localRawMode;
  }

  function getEchoMode() {
    return ptyCtrl ? Atomics.load(ptyCtrl, PTY_ECHO_MODE) : localEchoMode;
  }

  function getTermSize() {
    const c = ptyCtrl ? Atomics.load(ptyCtrl, PTY_COLS) : fallbackCols;
    const r = ptyCtrl ? Atomics.load(ptyCtrl, PTY_ROWS) : fallbackRows;
    return {
      cols: c > 0 ? c : 80,
      rows: r > 0 ? r : 24,
    };
  }

  function isSabEof() {
    return ptyCtrl ? Atomics.load(ptyCtrl, PTY_EOF_FLAG) !== 0 : true;
  }

  function popRawRingByte() {
    if (!ptyCtrl) return -1;
    const head = Atomics.load(ptyCtrl, PTY_WRITE_HEAD);
    const tail = Atomics.load(ptyCtrl, PTY_READ_TAIL);
    if (head <= tail) return -1;
    const b = ptyRing[tail & PTY_RING_MASK];
    Atomics.store(ptyCtrl, PTY_READ_TAIL, tail + 1);
    return b;
  }

  function peekRawSourceByte() {
    if (preSeedPos < preSeedStdin.length) return preSeedStdin[preSeedPos];
    if (cookedReadyPos < cookedReady.length) return cookedReady[cookedReadyPos];
    if (!ptyCtrl) return -1;
    const head = Atomics.load(ptyCtrl, PTY_WRITE_HEAD);
    const tail = Atomics.load(ptyCtrl, PTY_READ_TAIL);
    if (head <= tail) return -1;
    return ptyRing[tail & PTY_RING_MASK];
  }

  function popRawSourceByte() {
    if (preSeedPos < preSeedStdin.length) return preSeedStdin[preSeedPos++];
    if (cookedReadyPos < cookedReady.length) {
      const b = cookedReady[cookedReadyPos++];
      if (cookedReadyPos >= cookedReady.length) {
        cookedReady.length = 0;
        cookedReadyPos = 0;
      }
      return b;
    }
    return popRawRingByte();
  }

  function ringAvailable() {
    if (!ptyCtrl) return 0;
    const head = Atomics.load(ptyCtrl, PTY_WRITE_HEAD);
    const tail = Atomics.load(ptyCtrl, PTY_READ_TAIL);
    return head > tail ? head - tail : 0;
  }

  function checkCtrlCInterrupt() {
    if (ptyCtrl && Atomics.load(ptyCtrl, PTY_INTR_FLAG) !== 0) {
      Atomics.store(ptyCtrl, PTY_INTR_FLAG, 0);
      const exitErr = new Error('Interrupted (SIGINT)');
      exitErr.name = 'ExitStatus';
      exitErr.status = 130;
      throw exitErr;
    }
  }

  function pumpCookedInput() {
    checkCtrlCInterrupt();

    // 1. Drain pre-seeded batch STDIN without echoing
    while (preSeedPos < preSeedStdin.length) {
      const b = preSeedStdin[preSeedPos++];
      cookedReady.push(b);
    }

    // 2. Drain live interactive PTY ring bytes with line editing & optional echo
    const echo = getEchoMode() !== 0;
    const echoBytes = [];
    const flushEchoBytes = function () {
      if (echoBytes.length > 0) {
        echoToTerminal(new TextDecoder('utf-8').decode(new Uint8Array(echoBytes)));
        echoBytes.length = 0;
      }
    };

    while (true) {
      const b = popRawRingByte();
      if (b < 0) break;

      if (b === 0x03) {
        // Ctrl+C in cooked mode
        flushEchoBytes();
        if (echo) echoToTerminal('^C\r\n');
        const exitErr = new Error('Interrupted (SIGINT)');
        exitErr.name = 'ExitStatus';
        exitErr.status = 130;
        throw exitErr;
      } else if (b === 0x04) {
        // Ctrl+D (EOF)
        flushEchoBytes();
        if (cookedEdit.length > 0) {
          for (let i = 0; i < cookedEdit.length; i++) cookedReady.push(cookedEdit[i]);
          cookedEdit.length = 0;
        } else {
          cookedEof = true;
        }
      } else if (b === 0x7f || b === 0x08) {
        // Backspace: pop full UTF-8 codepoint
        flushEchoBytes();
        if (cookedEdit.length > 0) {
          while (cookedEdit.length > 0) {
            const popped = cookedEdit.pop();
            if ((popped & 0xc0) !== 0x80) break;
          }
          if (echo) echoToTerminal('\b \b');
        }
      } else if (b === 0x0d || b === 0x0a) {
        // Enter (\r or \n) -> flush line with \n
        flushEchoBytes();
        if (echo) echoToTerminal('\r\n');
        for (let i = 0; i < cookedEdit.length; i++) cookedReady.push(cookedEdit[i]);
        cookedReady.push(0x0a);
        cookedEdit.length = 0;
      } else if (b >= 0x20 || b === 0x09 || b >= 0x80) {
        cookedEdit.push(b);
        if (echo) echoBytes.push(b);
      }
    }
    flushEchoBytes();

    if (isSabEof() && preSeedPos >= preSeedStdin.length) {
      if (cookedEdit.length > 0) {
        for (let i = 0; i < cookedEdit.length; i++) cookedReady.push(cookedEdit[i]);
        cookedEdit.length = 0;
      }
      cookedEof = true;
    }
  }

  function ptyHasReady() {
    if (getRawMode() !== 0) {
      if (preSeedPos < preSeedStdin.length) return 1;
      if (cookedReadyPos < cookedReady.length) return 1;
      if (ringAvailable() > 0) return 1;
      return 0;
    }
    pumpCookedInput();
    return cookedReadyPos < cookedReady.length ? 1 : 0;
  }

  function waitOnSabOnce(sliceMs) {
    if (sliceMs <= 0) return 0;
    if (ptyCtrl && typeof Atomics !== 'undefined' && typeof Atomics.wait === 'function') {
      const seq = Atomics.load(ptyCtrl, PTY_SEQ);
      Atomics.wait(ptyCtrl, PTY_SEQ, seq, sliceMs);
      checkCtrlCInterrupt();
      return 0;
    }
    const end = performance.now() + sliceMs;
    while (performance.now() < end) {}
    return 0;
  }

  function waitOnSab(ms) {
    if (ms <= 0) {
      if (audioStreamOpen && dsoAudioPump) {
        try { dsoAudioPump(); } catch (_) {}
      }
      return 0;
    }
    if (!audioStreamOpen || !dsoAudioPump) {
      return waitOnSabOnce(ms);
    }
    let rem = ms;
    while (rem > 0) {
      try { dsoAudioPump(); } catch (_) {}
      const slice = rem > 10 ? 10 : rem;
      const prevSeq = ptyCtrl ? Atomics.load(ptyCtrl, PTY_SEQ) : 0;
      waitOnSabOnce(slice);
      rem -= slice;
      if (ptyCtrl && Atomics.load(ptyCtrl, PTY_SEQ) !== prevSeq) {
        break;
      }
    }
    try { dsoAudioPump(); } catch (_) {}
    return 0;
  }

  const hostImpl = {
    ptySetMode: function (rawMode, echoMode) {
      localRawMode = rawMode ? 1 : 0;
      localEchoMode = echoMode ? 1 : 0;
      if (ptyCtrl) {
        Atomics.store(ptyCtrl, PTY_RAW_MODE, localRawMode);
        Atomics.store(ptyCtrl, PTY_ECHO_MODE, localEchoMode);
      }
      self.postMessage({
        type: 'pty-mode',
        requestId: data.requestId,
        raw: localRawMode,
        echo: localEchoMode,
      });
      return 0;
    },

    ptyGetMode: function () {
      return {
        raw: getRawMode(),
        echo: getEchoMode(),
      };
    },

    ptyHasReady: function () {
      return ptyHasReady();
    },

    ptyRead: function (heapU8, dstPtr, maxLen, nonblocking) {
      if (maxLen <= 0) return 0;
      flushOut(false);
      flushErr(false);

      while (true) {
        if (getRawMode() !== 0) {
          // Raw mode: frame reads at one logical VT100 key/UTF-8 rune/ANSI-mouse escape token
          // so TUI drivers (`Opal`, `Termbox`, etc.) never drop rapid or multi-key bursts.
          const b0 = popRawSourceByte();
          if (b0 >= 0) {
            let copied = 0;
            heapU8[dstPtr + copied++] = b0;

            if (maxLen > 1) {
              if (b0 === 0x1b) {
                const b1 = peekRawSourceByte();
                if (b1 === 0x5b) {
                  // CSI sequence: \x1b [ <params 0x20..0x3f>* <final 0x40..0x7e>
                  heapU8[dstPtr + copied++] = popRawSourceByte();
                  while (copied < maxLen) {
                    const nxt = peekRawSourceByte();
                    if (nxt < 0) break;
                    heapU8[dstPtr + copied++] = popRawSourceByte();
                    if (nxt >= 0x40 && nxt <= 0x7e) break;
                  }
                } else if (b1 === 0x4f) {
                  // SS3 sequence: \x1b O <final>
                  heapU8[dstPtr + copied++] = popRawSourceByte();
                  if (copied < maxLen && peekRawSourceByte() >= 0) {
                    heapU8[dstPtr + copied++] = popRawSourceByte();
                  }
                } else if (b1 >= 0 && b1 !== 0x1b) {
                  // Alt+<key> (including Alt + UTF-8 rune)
                  const altB = popRawSourceByte();
                  heapU8[dstPtr + copied++] = altB;
                  const extra = (altB & 0xe0) === 0xc0 ? 1 : (altB & 0xf0) === 0xe0 ? 2 : (altB & 0xf8) === 0xf0 ? 3 : 0;
                  for (let k = 0; k < extra && copied < maxLen; k++) {
                    const cb = peekRawSourceByte();
                    if (cb < 0 || (cb & 0xc0) !== 0x80) break;
                    heapU8[dstPtr + copied++] = popRawSourceByte();
                  }
                }
              } else if (b0 >= 0xc0) {
                // Multi-byte UTF-8 rune
                const extra = (b0 & 0xe0) === 0xc0 ? 1 : (b0 & 0xf0) === 0xe0 ? 2 : (b0 & 0xf8) === 0xf0 ? 3 : 0;
                for (let k = 0; k < extra && copied < maxLen; k++) {
                  const cb = peekRawSourceByte();
                  if (cb < 0 || (cb & 0xc0) !== 0x80) break;
                  heapU8[dstPtr + copied++] = popRawSourceByte();
                }
              }
            }
            setStdinWaiting(false);
            return copied;
          }
          if (isSabEof()) {
            setStdinWaiting(false);
            return 0;
          }
          if (nonblocking) return -2;
          waitOnSab(20);
        } else {
          // Cooked line mode
          pumpCookedInput();
          const avail = cookedReady.length - cookedReadyPos;
          if (avail > 0) {
            setStdinWaiting(false);
            const n = Math.min(maxLen, avail);
            for (let i = 0; i < n; i++) {
              heapU8[dstPtr + i] = cookedReady[cookedReadyPos++];
            }
            if (cookedReadyPos >= cookedReady.length) {
              cookedReady.length = 0;
              cookedReadyPos = 0;
            }
            return n;
          }
          if (cookedEof) {
            setStdinWaiting(false);
            return 0;
          }
          if (nonblocking) return -2;
          setStdinWaiting(true);
          waitOnSab(25);
        }
      }
    },

    waitMs: function (ms) {
      flushOut(false);
      flushErr(false);
      return waitOnSab(ms);
    },

    netNotifyPort: function (port, proto, isOpen) {
      const p = port | 0;
      const protoStr = proto === 2 ? 'udp' : 'tcp';
      const key = protoStr + ':' + p;
      const opening = Boolean(isOpen);
      if (opening) {
        openNotifiedPorts.add(key);
      } else if (!openNotifiedPorts.delete(key)) {
        return;
      }
      flushOut(false);
      flushErr(false);
      self.postMessage({
        type: 'net-port',
        requestId: data.requestId,
        port: p,
        proto: protoStr,
        open: opening,
      });
    },

    netPollPacket: function () {
      if (!netCtrl || !netRing) return null;
      const wPos = Atomics.load(netCtrl, NET_WRITE_POS);
      const rPos = Atomics.load(netCtrl, NET_READ_POS);
      if (wPos - rPos < 10) return null;

      const hdr = new Uint8Array(10);
      for (let i = 0; i < 10; i++) {
        hdr[i] = netRing[(rPos + i) % NET_RING_SIZE];
      }
      const dv = new DataView(hdr.buffer);
      const pktType = dv.getUint16(0, true);
      const pktId = dv.getUint32(2, true);
      const pktLen = dv.getUint32(6, true);
      if (wPos - rPos < 10 + pktLen) return null;

      const payload = new Uint8Array(pktLen);
      const bodyStart = rPos + 10;
      for (let i = 0; i < pktLen; i++) {
        payload[i] = netRing[(bodyStart + i) % NET_RING_SIZE];
      }
      Atomics.store(netCtrl, NET_READ_POS, rPos + 10 + pktLen);
      return { type: pktType, id: pktId, bytes: payload };
    },

    netUiSend: function (connId, proto, port, bytes) {
      const copy = bytes.slice().buffer;
      self.postMessage(
        {
          type: 'net-ui-data',
          requestId: data.requestId,
          connId: connId | 0,
          proto: proto === 2 ? 'udp' : 'tcp',
          port: port | 0,
          bytes: copy,
        },
        [copy]
      );
    },

    netUiClose: function (connId) {
      self.postMessage({
        type: 'net-ui-close',
        requestId: data.requestId,
        connId: connId | 0,
      });
    },

    httpFetch: function (method, url, hdrJson, reqBody) {
      try {
        const xhr = new XMLHttpRequest();
        xhr.open(method || 'GET', url, false);
        xhr.responseType = 'arraybuffer';

        if (hdrJson) {
          const pairs = JSON.parse(hdrJson);
          if (Array.isArray(pairs)) {
            for (const pair of pairs) {
              if (Array.isArray(pair) && pair.length >= 2) {
                try {
                  xhr.setRequestHeader(String(pair[0]), String(pair[1]));
                } catch (_) {}
              }
            }
          }
        }

        xhr.send(reqBody && reqBody.byteLength > 0 ? reqBody : null);
        if (xhr.status === 0) {
          return {
            ok: false,
            error: 'Network or CORS policy blocked browser request',
          };
        }

        const rawHdrs = xhr.getAllResponseHeaders() || '';
        const hdrList = [];
        for (const line of rawHdrs.split(/\r?\n/)) {
          const idx = line.indexOf(':');
          if (idx > 0) {
            hdrList.push([line.slice(0, idx).trim(), line.slice(idx + 1).trim()]);
          }
        }
        const ab = xhr.response;
        const bodyU8 = ab instanceof ArrayBuffer ? new Uint8Array(ab) : encoder.encode(String(ab || ''));
        return {
          ok: true,
          status: xhr.status,
          headersJson: JSON.stringify(hdrList),
          body: bodyU8,
        };
      } catch (err) {
        return {
          ok: false,
          error: err && err.message ? err.message : String(err),
        };
      }
    },

    wsConnect: function (url, protocols) {
      const wsId = nextExtWsId++;
      self.postMessage({
        type: 'ext-ws-connect',
        requestId: data.requestId,
        wsId: wsId,
        url: url,
        protocols: protocols || '',
      });
      return wsId;
    },

    wsSend: function (wsId, opcode, bytes) {
      const copy = bytes.slice().buffer;
      self.postMessage(
        {
          type: 'ext-ws-send',
          requestId: data.requestId,
          wsId: wsId | 0,
          opcode: opcode | 0,
          bytes: copy,
        },
        [copy]
      );
      return 0;
    },

    wsClose: function (wsId) {
      self.postMessage({
        type: 'ext-ws-close',
        requestId: data.requestId,
        wsId: wsId | 0,
      });
    },

    // -------------------------------------------------------------------------
    // Raylib 6.0 OffscreenCanvas WebGL2 Framebuffer & WebAudio Host Bridges
    // -------------------------------------------------------------------------
    fbInit: function (glRuntime, width, height, title, flags) {
      const w = Math.max(16, Math.min(4096, width | 0));
      const h = Math.max(16, Math.min(4096, height | 0));
      fbWidth = w;
      fbHeight = h;
      fbGlRuntime = glRuntime;

      if (typeof OffscreenCanvas === 'undefined') {
        return -1;
      }

      try {
        const msaa = ((flags | 0) & 0x00000020) !== 0; // FLAG_MSAA_4X_HINT
        fbGlCanvas = new OffscreenCanvas(w, h);
        const attrs = {
          alpha: false,
          depth: true,
          stencil: true,
          antialias: msaa,
          preserveDrawingBuffer: true,
          powerPreference: 'high-performance',
        };
        fbGlCtx = fbGlCanvas.getContext('webgl2', attrs);
        if (!fbGlCtx) {
          return -1;
        }

        if (glRuntime && typeof glRuntime.registerContext === 'function') {
          if (fbGlHandle && typeof glRuntime.deleteContext === 'function') {
            try { glRuntime.deleteContext(fbGlHandle); } catch (_) {}
          }
          fbGlHandle = glRuntime.registerContext(fbGlCtx, {
            majorVersion: 2,
            minorVersion: 0,
            enableExtensionsByDefault: 1,
            explicitSwapControl: 0,
            renderViaOffscreenBackBuffer: 0,
          });
          glRuntime.makeContextCurrent(fbGlHandle);
        }

        fbPresentCanvas = new OffscreenCanvas(w, h);
        fbPresentCtx = fbPresentCanvas.getContext('2d', { alpha: false });
        fbActive = true;

        if (fbCtrl) {
          Atomics.store(fbCtrl, FB_WIDTH, w);
          Atomics.store(fbCtrl, FB_HEIGHT, h);
          Atomics.store(fbCtrl, FB_SHOULD_CLOSE, 0);
          Atomics.store(fbCtrl, FB_INFLIGHT_FRAMES, 0);
        }

        flushOut(false);
        flushErr(false);
        self.postMessage({
          type: 'fb-init',
          requestId: data.requestId,
          width: w,
          height: h,
          title: title || 'Wavellite Framebuffer',
          flags: flags | 0,
        });
        return 0;
      } catch (err) {
        errBuf.push(...encoder.encode('\n[Framebuffer Init Error] ' + (err && err.message ? err.message : String(err)) + '\n'));
        flushErr(false);
        return -1;
      }
    },

    fbClose: function () {
      if (!fbActive) return;
      fbActive = false;
      if (fbGlRuntime && fbGlHandle && typeof fbGlRuntime.deleteContext === 'function') {
        try { fbGlRuntime.deleteContext(fbGlHandle); } catch (_) {}
      }
      fbGlHandle = 0;
      fbGlCtx = null;
      fbGlCanvas = null;
      fbPresentCtx = null;
      fbPresentCanvas = null;
      self.postMessage({
        type: 'fb-close',
        requestId: data.requestId,
      });
    },

    fbSetTitle: function (title) {
      self.postMessage({
        type: 'fb-title',
        requestId: data.requestId,
        title: title || 'Wavellite Framebuffer',
      });
    },

    fbSetSize: function (width, height) {
      const w = Math.max(16, Math.min(4096, width | 0));
      const h = Math.max(16, Math.min(4096, height | 0));
      fbWidth = w;
      fbHeight = h;
      if (fbGlCanvas) {
        fbGlCanvas.width = w;
        fbGlCanvas.height = h;
      }
      if (fbPresentCanvas) {
        fbPresentCanvas.width = w;
        fbPresentCanvas.height = h;
      }
      if (fbCtrl) {
        Atomics.store(fbCtrl, FB_WIDTH, w);
        Atomics.store(fbCtrl, FB_HEIGHT, h);
      }
      self.postMessage({
        type: 'fb-resize',
        requestId: data.requestId,
        width: w,
        height: h,
      });
    },

    fbSetCursorState: function (hidden, locked, cursorShape) {
      self.postMessage({
        type: 'fb-cursor',
        requestId: data.requestId,
        hidden: Boolean(hidden),
        locked: Boolean(locked),
        cursor: cursorShape | 0,
      });
    },

    fbSetClipboard: function (text) {
      fbClipboard = String(text || '');
      self.postMessage({
        type: 'fb-clipboard',
        requestId: data.requestId,
        text: fbClipboard,
      });
    },

    fbGetClipboard: function () {
      return fbClipboard;
    },

    fbPresent: function (width, height, fps) {
      checkCtrlCInterrupt();
      if (!fbActive || !fbGlCanvas || !fbPresentCanvas || !fbPresentCtx) return;
      if (fbCtrl && typeof Atomics !== 'undefined' && typeof Atomics.wait === 'function') {
        const inflight = Atomics.load(fbCtrl, FB_INFLIGHT_FRAMES);
        if (inflight > 0) {
          Atomics.wait(fbCtrl, FB_INFLIGHT_FRAMES, inflight, 16);
          checkCtrlCInterrupt();
          if (Atomics.load(fbCtrl, FB_INFLIGHT_FRAMES) > 0) {
            return;
          }
        }
      }
      const w = (width | 0) > 0 ? (width | 0) : fbWidth;
      const h = (height | 0) > 0 ? (height | 0) : fbHeight;
      if (fbPresentCanvas.width !== w || fbPresentCanvas.height !== h) {
        fbPresentCanvas.width = w;
        fbPresentCanvas.height = h;
      }
      try {
        // Blit from persistent WebGL2 backbuffer onto staging OffscreenCanvas so
        // `glCanvas` keeps `preserveDrawingBuffer` & `glReadPixels` semantics intact.
        fbPresentCtx.drawImage(fbGlCanvas, 0, 0);
        const bitmap = fbPresentCanvas.transferToImageBitmap();
        flushOut(false);
        flushErr(false);
        if (fbCtrl) {
          Atomics.store(fbCtrl, FB_INFLIGHT_FRAMES, 1);
        }
        self.postMessage(
          {
            type: 'fb-frame',
            requestId: data.requestId,
            bitmap: bitmap,
            width: w,
            height: h,
            fps: fps | 0,
          },
          [bitmap]
        );
      } catch (_) {
        if (fbCtrl) {
          Atomics.store(fbCtrl, FB_INFLIGHT_FRAMES, 0);
        }
      }
    },

    fbPollInput: function (heap32, heapU8, snapPtr) {
      checkCtrlCInterrupt();
      if (!snapPtr) return -1;
      const base32 = snapPtr >>> 2;

      if (!fbCtrl || !fbKeyDown) {
        heap32[base32 + 0] = 0; // should_close
        heap32[base32 + 1] = 1; // focused
        return 0;
      }

      heap32[base32 + 0] = Atomics.load(fbCtrl, FB_SHOULD_CLOSE);
      heap32[base32 + 1] = Atomics.load(fbCtrl, FB_FOCUSED);
      heap32[base32 + 2] = Atomics.exchange(fbCtrl, FB_RESIZED_FLAG, 0);
      const sw = Atomics.load(fbCtrl, FB_WIDTH);
      const sh = Atomics.load(fbCtrl, FB_HEIGHT);
      if (sw > 0 && sh > 0 && fbGlCanvas && (fbGlCanvas.width !== sw || fbGlCanvas.height !== sh)) {
        fbGlCanvas.width = sw;
        fbGlCanvas.height = sh;
        if (fbPresentCanvas) {
          fbPresentCanvas.width = sw;
          fbPresentCanvas.height = sh;
        }
      }
      heap32[base32 + 3] = sw;
      heap32[base32 + 4] = sh;
      heap32[base32 + 5] = Atomics.load(fbCtrl, FB_MOUSE_X);
      heap32[base32 + 6] = Atomics.load(fbCtrl, FB_MOUSE_Y);
      heap32[base32 + 7] = Atomics.exchange(fbCtrl, FB_MOUSE_DX_Q8, 0);
      heap32[base32 + 8] = Atomics.exchange(fbCtrl, FB_MOUSE_DY_Q8, 0);
      heap32[base32 + 9] = Atomics.load(fbCtrl, FB_MOUSE_BUTTONS);
      heap32[base32 + 10] = Atomics.exchange(fbCtrl, FB_WHEEL_X_Q8, 0);
      heap32[base32 + 11] = Atomics.exchange(fbCtrl, FB_WHEEL_Y_Q8, 0);
      heap32[base32 + 12] = Atomics.load(fbCtrl, FB_CURSOR_ON_SCREEN);
      heap32[base32 + 13] = Atomics.load(fbCtrl, FB_CURSOR_LOCKED);

      // Pop up to 16 pressed keys from keyPressedQueue
      const kHead = Atomics.load(fbCtrl, FB_KEY_Q_HEAD);
      let kTail = Atomics.load(fbCtrl, FB_KEY_Q_TAIL);
      let kCount = 0;
      while (kTail < kHead && kCount < 16) {
        heap32[base32 + 15 + kCount] = Atomics.load(fbCtrl, FB_KEY_Q_BASE + (kTail & FB_QUEUE_MASK));
        kTail++;
        kCount++;
      }
      if (kCount > 0) Atomics.store(fbCtrl, FB_KEY_Q_TAIL, kTail);
      heap32[base32 + 14] = kCount;

      // Pop up to 16 UTF-32 codepoints from charPressedQueue
      const cHead = Atomics.load(fbCtrl, FB_CHAR_Q_HEAD);
      let cTail = Atomics.load(fbCtrl, FB_CHAR_Q_TAIL);
      let cCount = 0;
      while (cTail < cHead && cCount < 16) {
        heap32[base32 + 32 + cCount] = Atomics.load(fbCtrl, FB_CHAR_Q_BASE + (cTail & FB_QUEUE_MASK));
        cTail++;
        cCount++;
      }
      if (cCount > 0) Atomics.store(fbCtrl, FB_CHAR_Q_TAIL, cTail);
      heap32[base32 + 31] = cCount;

      // Touch points (up to 8): touch_count at +48, touch_x[8] at +49..56, touch_y[8] at +57..64, touch_id[8] at +65..72
      const tCount = Math.max(0, Math.min(8, Atomics.load(fbCtrl, FB_TOUCH_COUNT)));
      heap32[base32 + 48] = tCount;
      for (let t = 0; t < tCount; t++) {
        heap32[base32 + 49 + t] = Atomics.load(fbCtrl, FB_TOUCH_BASE + t * 3 + 0);
        heap32[base32 + 57 + t] = Atomics.load(fbCtrl, FB_TOUCH_BASE + t * 3 + 1);
        heap32[base32 + 65 + t] = Atomics.load(fbCtrl, FB_TOUCH_BASE + t * 3 + 2);
      }

      // Copy 512-byte key_down state starting at byte offset 73 * 4 = 292
      heapU8.set(fbKeyDown, snapPtr + 73 * 4);
      return 0;
    },

    audioInit: function (sampleRate, channels) {
      audioSampleRate = (sampleRate | 0) > 0 ? (sampleRate | 0) : 44100;
      audioEstEndMs = performance.now();
      audioStreamOpen = true;
      if (audioCtrl) {
        Atomics.store(audioCtrl, AUDIO_SAMPLE_RATE, audioSampleRate);
        Atomics.store(audioCtrl, AUDIO_STREAM_OPEN, 1);
      }
      self.postMessage({
        type: 'fb-audio-init',
        requestId: data.requestId,
        sampleRate: audioSampleRate,
        channels: (channels | 0) > 0 ? (channels | 0) : 2,
      });
      return 0;
    },

    audioClose: function () {
      audioEstEndMs = 0;
      audioStreamOpen = false;
      if (audioCtrl) {
        Atomics.store(audioCtrl, AUDIO_STREAM_OPEN, 0);
      }
      self.postMessage({
        type: 'fb-audio-close',
        requestId: data.requestId,
      });
    },

    audioQueuedFrames: function () {
      const now = performance.now();
      if (isAudioWorkletLive(now)) {
        const w = Atomics.load(audioCtrl, AUDIO_WRITE_FRAME);
        const r = Atomics.load(audioCtrl, AUDIO_READ_FRAME);
        return w > r ? w - r : 0;
      }
      if (audioEstEndMs <= now) return 0;
      return Math.round(((audioEstEndMs - now) / 1000) * audioSampleRate);
    },

    audioPushPcm: function (interleavedF32, frameCount, sampleRate) {
      const frames = frameCount | 0;
      if (frames <= 0 || !interleavedF32 || interleavedF32.length < frames * 2) return;
      const sr = (sampleRate | 0) > 0 ? (sampleRate | 0) : audioSampleRate;
      const now = performance.now();
      if (audioEstEndMs < now) audioEstEndMs = now;
      audioEstEndMs += (frames / sr) * 1000;

      if (audioCtrl && audioRing && Atomics.load(audioCtrl, AUDIO_FALLBACK_MODE) === 0) {
        Atomics.store(audioCtrl, AUDIO_SAMPLE_RATE, sr);
        const w = Atomics.load(audioCtrl, AUDIO_WRITE_FRAME);
        let r = Atomics.load(audioCtrl, AUDIO_READ_FRAME);
        const maxBuffered = AUDIO_RING_FRAMES - 1024;
        if (w + frames - r > maxBuffered) {
          r = w + frames - 6144;
          Atomics.store(audioCtrl, AUDIO_READ_FRAME, r);
        }
        let peakAbs = 0.0;
        for (let i = 0; i < frames; i++) {
          const dst = ((w + i) & AUDIO_RING_MASK) * 2;
          const sL = interleavedF32[i * 2];
          const sR = interleavedF32[i * 2 + 1];
          audioRing[dst] = sL;
          audioRing[dst + 1] = sR;
          const aL = sL < 0 ? -sL : sL;
          const aR = sR < 0 ? -sR : sR;
          if (aL > peakAbs) peakAbs = aL;
          if (aR > peakAbs) peakAbs = aR;
        }
        Atomics.store(audioCtrl, AUDIO_WRITE_FRAME, w + frames);
        Atomics.add(audioCtrl, AUDIO_PUSHED_FRAMES, frames);
        if (peakAbs > 0) {
          const peakQ15 = Math.min(32767, Math.round(peakAbs * 32767));
          const prev = Atomics.load(audioCtrl, AUDIO_PUSHED_PEAK_Q15);
          if (peakQ15 > prev) {
            Atomics.store(audioCtrl, AUDIO_PUSHED_PEAK_Q15, peakQ15);
          }
        }
        return;
      }

      const buf = interleavedF32.buffer;
      self.postMessage(
        {
          type: 'fb-audio-pcm',
          requestId: data.requestId,
          pcmBuffer: buf,
          frameCount: frames,
          sampleRate: sr,
        },
        [buf]
      );
    },
  };

  globalThis.__wavelliteHost = hostImpl;

  activeEnvInterceptor = {
    flushStdio: function (isErr) {
      if (isErr) flushErr(false);
      else flushOut(false);
    },
    isatty: function (fd) {
      if (!isTty) return 0;
      return fd === 0 || fd === 1 || fd === 2 ? 1 : 0;
    },
    ioctl: function (wasmMem, fd, req, argPtr) {
      const reqNum = Number(req) >>> 0;
      // TIOCGWINSZ (Linux/musl 0x5413, macOS 0x40087468)
      if ((reqNum === 0x5413 || reqNum === 0x40087468) && (fd === 0 || fd === 1 || fd === 2)) {
        if (!argPtr || !wasmMem) return -1;
        const buf = wasmMem.buffer;
        const u32 = new Uint32Array(buf);
        let wsPtr = argPtr >>> 0;
        // Detect C variadic stack buffer (`int ioctl(int, int, ...)`) where `*argPtr`
        // points to `struct winsize` 4..128 bytes higher on the caller's stack frame.
        if (typeof req === 'number' && wsPtr + 4 <= buf.byteLength) {
          const cand = u32[wsPtr >>> 2];
          if (cand >= wsPtr + 4 && cand <= wsPtr + 128 && cand + 8 <= buf.byteLength) {
            wsPtr = cand;
          }
        }
        if (wsPtr + 8 > buf.byteLength) return -1;
        const sz = getTermSize();
        const dv = new DataView(buf, wsPtr, 8);
        dv.setUint16(0, sz.rows & 0xffff, true);
        dv.setUint16(2, sz.cols & 0xffff, true);
        dv.setUint16(4, (sz.cols * 8) & 0xffff, true);
        dv.setUint16(6, (sz.rows * 16) & 0xffff, true);
        return 0;
      }
      // TCGETS / TCSETS / TCSETSW / TCSETSF
      if (reqNum >= 0x5401 && reqNum <= 0x5404 && (fd === 0 || fd === 1 || fd === 2)) {
        return 0;
      }
      return -1;
    },
    poll: function (wasmMem, fdsPtr, nfds, timeoutMs) {
      flushOut(false);
      flushErr(false);
      if (!wasmMem || nfds === 0) {
        if (timeoutMs > 0) waitOnSab(Math.min(timeoutMs, 15));
        return 0;
      }

      const evaluateFds = function () {
        const dv = new DataView(wasmMem.buffer);
        let readyCount = 0;
        for (let i = 0; i < nfds; i++) {
          const base = fdsPtr + i * 8;
          if (base + 8 > wasmMem.buffer.byteLength) break;
          const fd = dv.getInt32(base, true);
          const events = dv.getInt16(base + 4, true);
          let revents = 0;
          if (fd === 0 && (events & 0x0001) !== 0) {
            if (ptyHasReady()) {
              revents |= 0x0001; // POLLIN
            } else if ((getRawMode() !== 0 && isSabEof()) || (getRawMode() === 0 && cookedEof)) {
              revents |= 0x0010; // POLLHUP
            }
          }
          if ((fd === 1 || fd === 2) && (events & 0x0004) !== 0) {
            revents |= 0x0004; // POLLOUT
          }
          dv.setInt16(base + 6, revents, true);
          if (revents !== 0) readyCount++;
        }
        return readyCount;
      };

      let ready = evaluateFds();
      if (ready > 0 || timeoutMs === 0) return ready;

      // Cap single poll slice to <= 12 ms so cooperative 60 FPS timers (`Cmd.tick(16.ms)`) stay smooth
      const sliceMs = timeoutMs < 0 ? 12 : Math.min(timeoutMs, 12);
      waitOnSab(sliceMs);
      return evaluateFds();
    },
  };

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
              if (preSeedPos >= preSeedStdin.length) return null;
              return preSeedStdin[preSeedPos++];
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
    if (typeof exportsObj.wavellite_raudio_pump === 'function') {
      dsoAudioPump = exportsObj.wavellite_raudio_pump;
    }

    const dsoStart = lastCapturedMemoryBase >>> 0;
    const dsoEnd = (dsoMemSize > 0 ? dsoStart + dsoMemSize : dsoStart) >>> 0;

    const progName = data.entry || 'main.cr';
    const extraArgs = Array.isArray(data.argv) ? data.argv.map(String) : [];
    const allArgs = [progName].concat(extraArgs);
    const sp = mod.stackSave();
    const argPtrs = [];
    for (const argStr of allArgs) {
      const len = mod.lengthBytesUTF8(argStr) + 1;
      const p = mod.stackAlloc(len);
      mod.stringToUTF8(argStr, p, len);
      argPtrs.push(p);
    }
    const ptrArgv = mod.stackAlloc((allArgs.length + 1) * 4);
    const heap32 = mod.HEAPU32 || new Uint32Array(mod.wasmMemory.buffer);
    for (let i = 0; i < argPtrs.length; i++) {
      heap32[(ptrArgv >> 2) + i] = argPtrs[i];
    }
    heap32[(ptrArgv >> 2) + argPtrs.length] = 0;

    let exitCode = 0;
    const t0 = performance.now();
    try {
      if (exportsObj.__wavellite_user_entry) {
        exitCode = userEntry(dsoStart, dsoEnd, allArgs.length, ptrArgv) | 0;
      } else {
        exitCode = userEntry(allArgs.length, ptrArgv) | 0;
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
      dsoAudioPump = null;
      audioStreamOpen = false;
      if (audioCtrl) {
        try { Atomics.store(audioCtrl, AUDIO_STREAM_OPEN, 0); } catch (_) {}
      }
      try { if (fbActive) hostImpl.fbClose(); } catch (_) {}
      activeEnvInterceptor = null;
      globalThis.__wavelliteHost = null;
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
    activeEnvInterceptor = null;
    globalThis.__wavelliteHost = null;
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
