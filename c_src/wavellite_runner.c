// =============================================================================
// Wavellite Sandbox Execution Host (`MAIN_MODULE=1` Emscripten Runtime)
// =============================================================================
// Compiled once at build time with `EMCC_FORCE_STDLIBS=1 -sMAIN_MODULE=1
// -fwasm-exceptions` so any Crystal program compiled in-browser to a
// `SIDE_MODULE=2` `.wasm` binary can be dynamically loaded in an isolated
// Web Worker with:
//   - Full POSIX MEMFS, stdio streaming, getentropy, clocks & stack limits
//   - SharedArrayBuffer Virtual PTY (raw/cooked/echo, TIOCGWINSZ, poll)
//   - Cooperative non-busy sleep (`Atomics.wait` via `wavellite_wait_ms`)
//   - Virtual Loopback TCP/UDP -> UI Network Inspector bridge
//   - External HTTP/HTTPS (`XMLHttpRequest`) & WS/WSS (`WebSocket`) bridges
// =============================================================================

#include <GLES2/gl2.h>
#include <emscripten.h>
#include <emscripten/stack.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#ifdef __cplusplus
extern "C" {
#endif

// Force-retain OpenGL ES2 / WebGL2 runtime symbols in MAIN_MODULE for Raylib SIDE_MODULEs
EMSCRIPTEN_KEEPALIVE
int wavellite_gl_keepalive_probe(void) {
  return (int)glGetError();
}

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

EM_JS(int, wavellite_js_pty_set_mode, (int raw_mode, int echo_mode), {
  if (globalThis.__wavelliteHost && globalThis.__wavelliteHost.ptySetMode) {
    return globalThis.__wavelliteHost.ptySetMode(raw_mode | 0, echo_mode | 0) | 0;
  }
  return 0;
});

EM_JS(int, wavellite_js_pty_get_mode, (int *out_raw, int *out_echo), {
  var r = 0, e = 1;
  if (globalThis.__wavelliteHost && globalThis.__wavelliteHost.ptyGetMode) {
    var m = globalThis.__wavelliteHost.ptyGetMode();
    if (m) {
      r = m.raw | 0;
      e = m.echo | 0;
    }
  }
  if (out_raw) HEAP32[out_raw >> 2] = r;
  if (out_echo) HEAP32[out_echo >> 2] = e;
  return 0;
});

EM_JS(int, wavellite_js_pty_read, (uint8_t *buf, int max_len, int nonblocking), {
  if (globalThis.__wavelliteHost && globalThis.__wavelliteHost.ptyRead) {
    return globalThis.__wavelliteHost.ptyRead(HEAPU8, buf >>> 0, max_len | 0, nonblocking | 0) | 0;
  }
  return 0;
});

EM_JS(int, wavellite_js_pty_has_ready, (void), {
  if (globalThis.__wavelliteHost && globalThis.__wavelliteHost.ptyHasReady) {
    return globalThis.__wavelliteHost.ptyHasReady() | 0;
  }
  return 0;
});

EM_JS(int, wavellite_js_wait_ms, (int ms), {
  if (globalThis.__wavelliteHost && globalThis.__wavelliteHost.waitMs) {
    return globalThis.__wavelliteHost.waitMs(ms | 0) | 0;
  }
  return 0;
});

EM_JS(void, wavellite_js_net_notify_port, (int port, int proto, int is_open), {
  if (globalThis.__wavelliteHost && globalThis.__wavelliteHost.netNotifyPort) {
    globalThis.__wavelliteHost.netNotifyPort(port | 0, proto | 0, is_open | 0);
  }
});

EM_JS(int, wavellite_js_net_poll_packet, (int *out_type, int *out_id, uint8_t *buf, int buf_cap), {
  if (globalThis.__wavelliteHost && globalThis.__wavelliteHost.netPollPacket) {
    var pkt = globalThis.__wavelliteHost.netPollPacket(buf_cap | 0);
    if (!pkt) return -1;
    if (out_type) HEAP32[out_type >> 2] = pkt.type | 0;
    if (out_id) HEAP32[out_id >> 2] = pkt.id | 0;
    var data = pkt.bytes;
    var n = data ? Math.min(data.length, buf_cap | 0) : 0;
    if (n > 0 && buf) {
      HEAPU8.set(data.subarray(0, n), buf >>> 0);
    }
    return n | 0;
  }
  return -1;
});

EM_JS(void, wavellite_js_net_ui_send, (int conn_id, int proto, int port, const uint8_t *buf, int len), {
  if (globalThis.__wavelliteHost && globalThis.__wavelliteHost.netUiSend) {
    var copy = len > 0 ? HEAPU8.slice(buf >>> 0, (buf >>> 0) + (len | 0)) : new Uint8Array(0);
    globalThis.__wavelliteHost.netUiSend(conn_id | 0, proto | 0, port | 0, copy);
  }
});

EM_JS(void, wavellite_js_net_ui_close, (int conn_id), {
  if (globalThis.__wavelliteHost && globalThis.__wavelliteHost.netUiClose) {
    globalThis.__wavelliteHost.netUiClose(conn_id | 0);
  }
});

EM_JS(int, wavellite_js_http_fetch, (
  const uint8_t *method_ptr, int method_len,
  const uint8_t *url_ptr, int url_len,
  const uint8_t *hdr_ptr, int hdr_len,
  const uint8_t *body_ptr, int body_len,
  int *out_status,
  uint8_t **out_hdr_ptr, int *out_hdr_len,
  uint8_t **out_body_ptr, int *out_body_len
), {
  if (!globalThis.__wavelliteHost || !globalThis.__wavelliteHost.httpFetch) {
    return -1;
  }
  var dec = new TextDecoder("utf-8");
  var enc = new TextEncoder();
  var method = dec.decode(HEAPU8.subarray(method_ptr >>> 0, (method_ptr >>> 0) + (method_len | 0)));
  var url = dec.decode(HEAPU8.subarray(url_ptr >>> 0, (url_ptr >>> 0) + (url_len | 0)));
  var hdrJson = hdr_len > 0 ? dec.decode(HEAPU8.subarray(hdr_ptr >>> 0, (hdr_ptr >>> 0) + (hdr_len | 0))) : "{}";
  var reqBody = body_len > 0 ? HEAPU8.slice(body_ptr >>> 0, (body_ptr >>> 0) + (body_len | 0)) : null;

  var res = globalThis.__wavelliteHost.httpFetch(method, url, hdrJson, reqBody);
  if (!res || !res.ok) {
    var errBytes = enc.encode((res && res.error) ? String(res.error) : "HTTP fetch failed");
    var ePtr = _malloc(Math.max(1, errBytes.length));
    HEAPU8.set(errBytes, ePtr >>> 0);
    if (out_body_ptr) HEAPU32[out_body_ptr >> 2] = ePtr >>> 0;
    if (out_body_len) HEAP32[out_body_len >> 2] = errBytes.length | 0;
    if (out_hdr_ptr) HEAPU32[out_hdr_ptr >> 2] = 0;
    if (out_hdr_len) HEAP32[out_hdr_len >> 2] = 0;
    if (out_status) HEAP32[out_status >> 2] = 0;
    return -1;
  }

  var respHdrBytes = enc.encode(res.headersJson || "[]");
  var hPtr = _malloc(Math.max(1, respHdrBytes.length));
  HEAPU8.set(respHdrBytes, hPtr >>> 0);

  var respBody = res.body || new Uint8Array(0);
  var bPtr = _malloc(Math.max(1, respBody.length));
  if (respBody.length > 0) {
    HEAPU8.set(respBody, bPtr >>> 0);
  }

  if (out_status) HEAP32[out_status >> 2] = res.status | 0;
  if (out_hdr_ptr) HEAPU32[out_hdr_ptr >> 2] = hPtr >>> 0;
  if (out_hdr_len) HEAP32[out_hdr_len >> 2] = respHdrBytes.length | 0;
  if (out_body_ptr) HEAPU32[out_body_ptr >> 2] = bPtr >>> 0;
  if (out_body_len) HEAP32[out_body_len >> 2] = respBody.length | 0;
  return 0;
});

EM_JS(int, wavellite_js_ws_connect, (const uint8_t *url_ptr, int url_len, const uint8_t *proto_ptr, int proto_len), {
  if (!globalThis.__wavelliteHost || !globalThis.__wavelliteHost.wsConnect) {
    return -1;
  }
  var dec = new TextDecoder("utf-8");
  var url = dec.decode(HEAPU8.subarray(url_ptr >>> 0, (url_ptr >>> 0) + (url_len | 0)));
  var protos = proto_len > 0 ? dec.decode(HEAPU8.subarray(proto_ptr >>> 0, (proto_ptr >>> 0) + (proto_len | 0))) : "";
  return globalThis.__wavelliteHost.wsConnect(url, protos) | 0;
});

EM_JS(int, wavellite_js_ws_send, (int ws_id, int opcode, const uint8_t *buf, int len), {
  if (!globalThis.__wavelliteHost || !globalThis.__wavelliteHost.wsSend) {
    return -1;
  }
  var copy = len > 0 ? HEAPU8.slice(buf >>> 0, (buf >>> 0) + (len | 0)) : new Uint8Array(0);
  return globalThis.__wavelliteHost.wsSend(ws_id | 0, opcode | 0, copy) | 0;
});

EM_JS(void, wavellite_js_ws_close, (int ws_id), {
  if (globalThis.__wavelliteHost && globalThis.__wavelliteHost.wsClose) {
    globalThis.__wavelliteHost.wsClose(ws_id | 0);
  }
});

EMSCRIPTEN_KEEPALIVE
int wavellite_pty_set_mode(int raw_mode, int echo_mode) {
  return wavellite_js_pty_set_mode(raw_mode, echo_mode);
}

EMSCRIPTEN_KEEPALIVE
int wavellite_pty_get_mode(int *out_raw, int *out_echo) {
  return wavellite_js_pty_get_mode(out_raw, out_echo);
}

EMSCRIPTEN_KEEPALIVE
int wavellite_pty_read(uint8_t *buf, int max_len, int nonblocking) {
  return wavellite_js_pty_read(buf, max_len, nonblocking);
}

EMSCRIPTEN_KEEPALIVE
int wavellite_pty_has_ready(void) {
  return wavellite_js_pty_has_ready();
}

EMSCRIPTEN_KEEPALIVE
int wavellite_wait_ms(int ms) {
  return wavellite_js_wait_ms(ms);
}

EMSCRIPTEN_KEEPALIVE
void wavellite_net_notify_port(int port, int proto, int is_open) {
  wavellite_js_net_notify_port(port, proto, is_open);
}

EMSCRIPTEN_KEEPALIVE
int wavellite_net_poll_packet(int *out_type, int *out_id, uint8_t *buf, int buf_cap) {
  return wavellite_js_net_poll_packet(out_type, out_id, buf, buf_cap);
}

EMSCRIPTEN_KEEPALIVE
void wavellite_net_ui_send(int conn_id, int proto, int port, const uint8_t *buf, int len) {
  wavellite_js_net_ui_send(conn_id, proto, port, buf, len);
}

EMSCRIPTEN_KEEPALIVE
void wavellite_net_ui_close(int conn_id) {
  wavellite_js_net_ui_close(conn_id);
}

EMSCRIPTEN_KEEPALIVE
int wavellite_http_fetch(
  const uint8_t *method_ptr, int method_len,
  const uint8_t *url_ptr, int url_len,
  const uint8_t *hdr_ptr, int hdr_len,
  const uint8_t *body_ptr, int body_len,
  int *out_status,
  uint8_t **out_hdr_ptr, int *out_hdr_len,
  uint8_t **out_body_ptr, int *out_body_len
) {
  return wavellite_js_http_fetch(
    method_ptr, method_len,
    url_ptr, url_len,
    hdr_ptr, hdr_len,
    body_ptr, body_len,
    out_status,
    out_hdr_ptr, out_hdr_len,
    out_body_ptr, out_body_len
  );
}

EMSCRIPTEN_KEEPALIVE
int wavellite_ws_connect(const uint8_t *url_ptr, int url_len, const uint8_t *proto_ptr, int proto_len) {
  return wavellite_js_ws_connect(url_ptr, url_len, proto_ptr, proto_len);
}

EMSCRIPTEN_KEEPALIVE
int wavellite_ws_send(int ws_id, int opcode, const uint8_t *buf, int len) {
  return wavellite_js_ws_send(ws_id, opcode, buf, len);
}

EMSCRIPTEN_KEEPALIVE
void wavellite_ws_close(int ws_id) {
  wavellite_js_ws_close(ws_id);
}

// -----------------------------------------------------------------------------
// Framebuffer (OffscreenCanvas WebGL2 -> ImageBitmap + fbSab Input) & WebAudio
// -----------------------------------------------------------------------------

EM_JS(int, wavellite_js_fb_init, (int width, int height, const char *title_ptr, int flags), {
  if (!globalThis.__wavelliteHost || !globalThis.__wavelliteHost.fbInit) {
    return -1;
  }
  var title = title_ptr ? UTF8ToString(title_ptr) : "Wavellite Framebuffer";
  var glObj = (typeof GL !== "undefined") ? GL : null;
  return globalThis.__wavelliteHost.fbInit(glObj, width | 0, height | 0, title, flags | 0) | 0;
});

EM_JS(void, wavellite_js_fb_close, (void), {
  if (globalThis.__wavelliteHost && globalThis.__wavelliteHost.fbClose) {
    globalThis.__wavelliteHost.fbClose();
  }
});

EM_JS(void, wavellite_js_fb_set_title, (const char *title_ptr), {
  if (globalThis.__wavelliteHost && globalThis.__wavelliteHost.fbSetTitle) {
    globalThis.__wavelliteHost.fbSetTitle(title_ptr ? UTF8ToString(title_ptr) : "");
  }
});

EM_JS(void, wavellite_js_fb_set_size, (int width, int height), {
  if (globalThis.__wavelliteHost && globalThis.__wavelliteHost.fbSetSize) {
    globalThis.__wavelliteHost.fbSetSize(width | 0, height | 0);
  }
});

EM_JS(void, wavellite_js_fb_set_cursor_state, (int hidden, int locked, int cursor_shape), {
  if (globalThis.__wavelliteHost && globalThis.__wavelliteHost.fbSetCursorState) {
    globalThis.__wavelliteHost.fbSetCursorState(hidden | 0, locked | 0, cursor_shape | 0);
  }
});

EM_JS(void, wavellite_js_fb_set_clipboard, (const char *text_ptr), {
  if (globalThis.__wavelliteHost && globalThis.__wavelliteHost.fbSetClipboard) {
    globalThis.__wavelliteHost.fbSetClipboard(text_ptr ? UTF8ToString(text_ptr) : "");
  }
});

EM_JS(int, wavellite_js_fb_get_clipboard, (char *buf_ptr, int max_len), {
  if (!buf_ptr || max_len <= 0) return 0;
  var txt = "";
  if (globalThis.__wavelliteHost && globalThis.__wavelliteHost.fbGetClipboard) {
    txt = globalThis.__wavelliteHost.fbGetClipboard() || "";
  }
  stringToUTF8(txt, buf_ptr, max_len);
  return 0;
});

EM_JS(void, wavellite_js_fb_present, (int width, int height, int fps), {
  if (globalThis.__wavelliteHost && globalThis.__wavelliteHost.fbPresent) {
    globalThis.__wavelliteHost.fbPresent(width | 0, height | 0, fps | 0);
  }
});

EM_JS(int, wavellite_js_fb_poll_input, (void *snap_ptr), {
  if (globalThis.__wavelliteHost && globalThis.__wavelliteHost.fbPollInput) {
    return globalThis.__wavelliteHost.fbPollInput(HEAP32, HEAPU8, snap_ptr >>> 0) | 0;
  }
  return -1;
});

EM_JS(int, wavellite_js_audio_init, (int sample_rate, int channels), {
  if (globalThis.__wavelliteHost && globalThis.__wavelliteHost.audioInit) {
    return globalThis.__wavelliteHost.audioInit(sample_rate | 0, channels | 0) | 0;
  }
  return 0;
});

EM_JS(void, wavellite_js_audio_close, (void), {
  if (globalThis.__wavelliteHost && globalThis.__wavelliteHost.audioClose) {
    globalThis.__wavelliteHost.audioClose();
  }
});

EM_JS(int, wavellite_js_audio_queued_frames, (void), {
  if (globalThis.__wavelliteHost && globalThis.__wavelliteHost.audioQueuedFrames) {
    return globalThis.__wavelliteHost.audioQueuedFrames() | 0;
  }
  return 0;
});

EM_JS(void, wavellite_js_audio_push_pcm, (const float *pcm_ptr, int frame_count, int sample_rate), {
  if (globalThis.__wavelliteHost && globalThis.__wavelliteHost.audioPushPcm && pcm_ptr && frame_count > 0) {
    var startIdx = (pcm_ptr >>> 2);
    var sampleCount = (frame_count | 0) * 2;
    var f32View = new Float32Array(HEAPU8.buffer, startIdx * 4, sampleCount);
    globalThis.__wavelliteHost.audioPushPcm(f32View.slice(), frame_count | 0, sample_rate | 0);
  }
});

EMSCRIPTEN_KEEPALIVE
int wavellite_fb_init(int width, int height, const char *title, int flags) {
  return wavellite_js_fb_init(width, height, title, flags);
}

EMSCRIPTEN_KEEPALIVE
void wavellite_fb_close(void) {
  wavellite_js_fb_close();
}

EMSCRIPTEN_KEEPALIVE
void wavellite_fb_set_title(const char *title) {
  wavellite_js_fb_set_title(title);
}

EMSCRIPTEN_KEEPALIVE
void wavellite_fb_set_size(int width, int height) {
  wavellite_js_fb_set_size(width, height);
}

EMSCRIPTEN_KEEPALIVE
void wavellite_fb_set_cursor_state(int hidden, int locked, int cursor_shape) {
  wavellite_js_fb_set_cursor_state(hidden, locked, cursor_shape);
}

EMSCRIPTEN_KEEPALIVE
void wavellite_fb_set_clipboard(const char *text) {
  wavellite_js_fb_set_clipboard(text);
}

EMSCRIPTEN_KEEPALIVE
int wavellite_fb_get_clipboard(char *buf, int max_len) {
  return wavellite_js_fb_get_clipboard(buf, max_len);
}

EMSCRIPTEN_KEEPALIVE
void wavellite_fb_present(int width, int height, int fps) {
  wavellite_js_fb_present(width, height, fps);
}

EMSCRIPTEN_KEEPALIVE
int wavellite_fb_poll_input(void *out_snap) {
  return wavellite_js_fb_poll_input(out_snap);
}

EMSCRIPTEN_KEEPALIVE
int wavellite_audio_init(int sample_rate, int channels) {
  return wavellite_js_audio_init(sample_rate, channels);
}

EMSCRIPTEN_KEEPALIVE
void wavellite_audio_close(void) {
  wavellite_js_audio_close();
}

EMSCRIPTEN_KEEPALIVE
int wavellite_audio_queued_frames(void) {
  return wavellite_js_audio_queued_frames();
}

EMSCRIPTEN_KEEPALIVE
void wavellite_audio_push_pcm(const float *interleaved_f32, int frame_count, int sample_rate) {
  wavellite_js_audio_push_pcm(interleaved_f32, frame_count, sample_rate);
}

#ifdef __cplusplus
}
#endif
