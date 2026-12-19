// =============================================================================
// Wavellite Main UI Application Orchestrator (Phase 2)
// =============================================================================
// Connects:
//   - CodeMirror 6 (Crystal + shard.yml YAML syntax & inline diagnostics)
//   - Interactive `xterm.js` Terminal + `SharedArrayBuffer` Virtual PTY (`Opal` TUIs)
//   - Browser-native Crystal Shards resolver & IndexedDB cache (`shards.js`)
//   - Persistent WebAssembly Compiler Worker (Crystal + LLVM 24 + LLD + Binaryen)
//   - Disposable WebAssembly Sandbox Runner Worker + Hybrid Network Inspector
//   - `#v1=` DEFLATE URL sharing & `localStorage` autosave
// =============================================================================

import {
  EditorView,
  EditorState,
  Compartment,
  keymap,
  lineNumbers,
  highlightActiveLineGutter,
  highlightSpecialChars,
  drawSelection,
  dropCursor,
  rectangularSelection,
  crosshairCursor,
  highlightActiveLine,
  defaultKeymap,
  history,
  historyKeymap,
  indentWithTab,
  indentOnInput,
  syntaxHighlighting,
  HighlightStyle,
  bracketMatching,
  foldGutter,
  foldKeymap,
  StreamLanguage,
  tags,
  crystal,
  yaml,
  setDiagnostics,
  lintGutter,
  closeBrackets,
  closeBracketsKeymap,
  autocompletion,
  completionKeymap,
  searchKeymap,
  highlightSelectionMatches,
} from '../vendor/codemirror.bundle.js';

import { Terminal, FitAddon, WebLinksAddon } from '../vendor/xterm.bundle.js';
import { EXAMPLE_TIERS, EXAMPLE_CATEGORIES, EXAMPLES } from './examples.js';
import { encodeWorkspaceToHash, decodeWorkspaceFromHash } from './share.js';
import {
  DEFAULT_SHARD_YML,
  DEFAULT_PROGRAM_FEATURES,
  QUICK_ADD_SHARDS,
  parseShardYmlDependencies,
  parseShardYmlWavelliteConfig,
  updateShardYmlWavelliteFeatures,
  resolveAndFetchShards,
  resolveAndFetchWorkspaceAssets,
  clearShardsCache,
} from './shards.js';

const STORAGE_KEY = 'wavellite_workspace_v1';
const THEME_KEY = 'wavellite_theme_v1';

// SharedArrayBuffer PTY header indices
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
const PTY_RING_SIZE = 65536;
const PTY_RING_MASK = 65535;

// SharedArrayBuffer Network ring indices
const NET_SEQ = 0;
const NET_WRITE_POS = 1;
const NET_READ_POS = 2;
const NET_RING_OFFSET = 64;
const NET_RING_SIZE = 262144;

// SharedArrayBuffer Framebuffer input indices (4096 bytes)
const FB_SAB_BYTES = 4096;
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

// SharedArrayBuffer WebAudio Stereo Float32 Ring (65,536 frames = ~1.48s @ 44.1 kHz)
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
const AUDIO_SAB_BYTES = AUDIO_HEADER_BYTES + AUDIO_RING_FRAMES * 2 * 4;

// Browser KeyboardEvent.code -> Raylib::KeyboardKey (Raylib 6.0 values)
const DOM_CODE_TO_RAYLIB_KEY = Object.freeze({
  Space: 32,
  Quote: 39,
  Comma: 44,
  Minus: 45,
  Period: 46,
  Slash: 47,
  Digit0: 48,
  Digit1: 49,
  Digit2: 50,
  Digit3: 51,
  Digit4: 52,
  Digit5: 53,
  Digit6: 54,
  Digit7: 55,
  Digit8: 56,
  Digit9: 57,
  Semicolon: 59,
  Equal: 61,
  KeyA: 65,
  KeyB: 66,
  KeyC: 67,
  KeyD: 68,
  KeyE: 69,
  KeyF: 70,
  KeyG: 71,
  KeyH: 72,
  KeyI: 73,
  KeyJ: 74,
  KeyK: 75,
  KeyL: 76,
  KeyM: 77,
  KeyN: 78,
  KeyO: 79,
  KeyP: 80,
  KeyQ: 81,
  KeyR: 82,
  KeyS: 83,
  KeyT: 84,
  KeyU: 85,
  KeyV: 86,
  KeyW: 87,
  KeyX: 88,
  KeyY: 89,
  KeyZ: 90,
  BracketLeft: 91,
  Backslash: 92,
  BracketRight: 93,
  Backquote: 96,
  Escape: 256,
  Enter: 257,
  Tab: 258,
  Backspace: 259,
  Insert: 260,
  Delete: 261,
  ArrowRight: 262,
  ArrowLeft: 263,
  ArrowDown: 264,
  ArrowUp: 265,
  PageUp: 266,
  PageDown: 267,
  Home: 268,
  End: 269,
  CapsLock: 280,
  ScrollLock: 281,
  NumLock: 282,
  PrintScreen: 283,
  Pause: 284,
  F1: 290,
  F2: 291,
  F3: 292,
  F4: 293,
  F5: 294,
  F6: 295,
  F7: 296,
  F8: 297,
  F9: 298,
  F10: 299,
  F11: 300,
  F12: 301,
  Numpad0: 320,
  Numpad1: 321,
  Numpad2: 322,
  Numpad3: 323,
  Numpad4: 324,
  Numpad5: 325,
  Numpad6: 326,
  Numpad7: 327,
  Numpad8: 328,
  Numpad9: 329,
  NumpadDecimal: 330,
  NumpadDivide: 331,
  NumpadMultiply: 332,
  NumpadSubtract: 333,
  NumpadAdd: 334,
  NumpadEnter: 335,
  NumpadEqual: 336,
  ShiftLeft: 340,
  ControlLeft: 341,
  AltLeft: 342,
  MetaLeft: 343,
  ShiftRight: 344,
  ControlRight: 345,
  AltRight: 346,
  MetaRight: 347,
  ContextMenu: 348,
});

function mapDomEventToRaylibKey(ev) {
  if (ev.code && DOM_CODE_TO_RAYLIB_KEY[ev.code]) {
    return DOM_CODE_TO_RAYLIB_KEY[ev.code];
  }
  const k = ev.key || '';
  if (k.length === 1) {
    const ch = k.toUpperCase().charCodeAt(0);
    if (ch >= 32 && ch <= 96) return ch;
  }
  return 0;
}

const TERM_RESET_SEQ = '\x1b[?1049l\x1b[?1000l\x1b[?1002l\x1b[?1003l\x1b[?1006l\x1b[?25h\x1b[0m';

function parseCssRgb(colorStr, fallback = [28, 28, 30]) {
  if (!colorStr || typeof colorStr !== 'string') return fallback;
  const s = colorStr.trim();
  const hex = s.startsWith('#') ? s.slice(1) : s;
  if (/^[0-9a-fA-F]{3}$/.test(hex)) {
    return [
      parseInt(hex[0] + hex[0], 16),
      parseInt(hex[1] + hex[1], 16),
      parseInt(hex[2] + hex[2], 16),
    ];
  }
  if (/^[0-9a-fA-F]{6}$/.test(hex)) {
    return [
      parseInt(hex.slice(0, 2), 16),
      parseInt(hex.slice(2, 4), 16),
      parseInt(hex.slice(4, 6), 16),
    ];
  }
  const m = s.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
  if (m) return [parseInt(m[1], 10), parseInt(m[2], 10), parseInt(m[3], 10)];
  return fallback;
}

function buildXtermThemeFromPalette(colors = {}) {
  const rootStyle = typeof getComputedStyle === 'function' ? getComputedStyle(document.documentElement) : null;
  const pick = (key, cssVar, fb) =>
    (colors && colors[key]) || (rootStyle && rootStyle.getPropertyValue(cssVar).trim()) || fb;

  const bg = pick('bg_window', '--bg-window', '') || pick('bg_color', '--bg-color', '#faf6ee');
  const fg = pick('text_color', '--text-color', '#1c1c1e');
  const dim = pick('text_dim', '--text-dim', '#545458');
  const cursor = pick('border_active', '--border-active', '') || pick('accent_color', '--accent-color', fg);
  const [r, g, b] = parseCssRgb(bg, [250, 246, 238]);
  const [tr, tg, tb] = parseCssRgb(fg, [28, 28, 30]);
  const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  const isLight = lum > 0.52;

  if (isLight) {
    return {
      background: bg,
      foreground: fg,
      cursor,
      cursorAccent: bg,
      selectionBackground: `rgba(${tr}, ${tg}, ${tb}, 0.22)`,
      black: '#1c1c1e',
      red: '#b91c1c',
      green: '#047857',
      yellow: '#a16207',
      blue: '#1d4ed8',
      magenta: '#7e22ce',
      cyan: '#0e7490',
      white: fg,
      brightBlack: dim || '#52525b',
      brightRed: '#dc2626',
      brightGreen: '#059669',
      brightYellow: '#b45309',
      brightBlue: '#2563eb',
      brightMagenta: '#9333ea',
      brightCyan: '#0891b2',
      brightWhite: fg,
    };
  }

  return {
    background: bg,
    foreground: fg,
    cursor,
    cursorAccent: bg,
    selectionBackground: `rgba(${tr}, ${tg}, ${tb}, 0.28)`,
    black: '#111827',
    red: '#f87171',
    green: '#34d399',
    yellow: '#fde047',
    blue: '#60a5fa',
    magenta: '#c084fc',
    cyan: '#22d3ee',
    white: fg,
    brightBlack: dim || '#94a3b8',
    brightRed: '#fca5a5',
    brightGreen: '#6ee7b7',
    brightYellow: '#fef08a',
    brightBlue: '#93c5fd',
    brightMagenta: '#d8b4fe',
    brightCyan: '#67e8f9',
    brightWhite: '#ffffff',
  };
}

// Palette-reactive CodeMirror 6 highlight style matching SOL.VIN grayscale.min.css
const solvinHighlightStyle = HighlightStyle.define([
  { tag: [tags.keyword, tags.controlKeyword, tags.definitionKeyword], color: 'var(--accent-color)', fontWeight: '700' },
  { tag: [tags.typeName, tags.className, tags.namespace], color: 'var(--accent-secondary, var(--accent-color))', fontWeight: '700' },
  { tag: [tags.function(tags.variableName), tags.function(tags.propertyName)], color: 'var(--accent-secondary, var(--accent-color))', fontWeight: '700' },
  { tag: [tags.string, tags.special(tags.string), tags.regexp], color: 'var(--accent-tertiary, var(--accent-secondary, var(--text-color)))' },
  { tag: [tags.number, tags.bool, tags.null, tags.atom, tags.labelName, tags.operator], color: 'var(--accent-quaternary, var(--link-color, var(--text-color)))' },
  { tag: [tags.variableName, tags.propertyName], color: 'var(--text-color)' },
  { tag: tags.comment, color: 'var(--text-dim)', fontStyle: 'italic' },
  { tag: tags.meta, color: 'var(--text-dim)', fontWeight: '700' },
]);

function uiSvg(name) {
  return (window.SOLVIN_UI_ICONS && window.SOLVIN_UI_ICONS[name]) || '';
}

const crystalLang = StreamLanguage.define(crystal);
const yamlLang = StreamLanguage.define(yaml);
const langCompartment = new Compartment();
const themeCompartment = new Compartment();

function langExtensionForFile(filename) {
  const lower = (filename || '').toLowerCase();
  if (lower.endsWith('.cr')) return crystalLang;
  if (lower.endsWith('.yml') || lower.endsWith('.yaml')) return yamlLang;
  return [];
}

// Workspace State
const state = {
  files: {},
  activeFile: 'main.cr',
  entry: 'main.cr',
  release: false,
  stdin: '',
  argv: '',
  theme: localStorage.getItem(THEME_KEY) || 'dark',
  compilerReady: false,
  busyMode: null, // null | 'shards' | 'compiling' | 'running' | 'formatting'
  requestSeq: 0,
  activeRequestId: 0,
  diagnostics: [],
  stages: new Map(),
  rawTerminalText: '',
  ptyRaw: false,
  ptyCols: 80,
  ptyRows: 24,
  mountedShardFiles: {},
  mountedAssetFiles: {},
  installedShards: [],
  downloadedAssets: [],
  syncedShardYml: null,
  features: Object.assign({}, DEFAULT_PROGRAM_FEATURES),
  activePanel: 'output',
  statsSidebarOpen: false,
  peakHeapMb: 0,
  lastCompileMs: 0,
  lastWasmKb: 0,
  compilerLogs: [],
  fbActive: false,
  fbTitle: 'RAYLIB // Wavellite Framebuffer',
  fbWidth: 640,
  fbHeight: 360,
  fbFps: 0,
  fbFramesRendered: 0,
  fbFitScale: true,
  fbPixelated: false,
  fbPixelatedManual: false,
  fbAudioMuted: false,
  fbWantsPointerLock: false,
  fbFocused: false,
  currentExampleId: null,
  ptyWaitingInput: false,
  listeningPorts: new Map(),
  runPortHistory: new Map(),
  selectedNetPortKey: null,
  lastRunHadFiberError: false,
  netMode: 'http',
};

// DOM Elements
const el = {
  versionLabel: document.getElementById('compiler-version-label'),
  btnRun: document.getElementById('btn-run'),
  btnRunLabel: document.getElementById('btn-run-label'),
  btnStop: document.getElementById('btn-stop'),
  btnStopLabel: document.getElementById('btn-stop-label'),
  btnFormat: document.getElementById('btn-format'),
  chkRelease: document.getElementById('chk-release'),
  btnExamplesModal: document.getElementById('btn-examples-modal'),
  btnExamplesLabel: document.getElementById('btn-examples-label'),
  selExamples: document.getElementById('sel-examples'),
  examplesModalOverlay: document.getElementById('examples-modal-overlay'),
  examplesModalClose: document.getElementById('examples-modal-close'),
  examplesTierBar: document.getElementById('examples-tier-bar'),
  examplesSearchInput: document.getElementById('examples-search-input'),
  btnExamplesReset: document.getElementById('btn-examples-reset'),
  examplesTraitBar: document.getElementById('examples-trait-bar'),
  examplesCategoryBar: document.getElementById('examples-category-bar'),
  examplesCategoryDesc: document.getElementById('examples-category-desc'),
  examplesTagBar: document.getElementById('examples-tag-bar'),
  examplesCatalogGrid: document.getElementById('examples-catalog-grid'),
  btnShare: document.getElementById('btn-share'),
  btnShareLabel: document.getElementById('btn-share-label'),
  btnPaletteCatalog: document.getElementById('btn-palette-catalog'),
  headerTerminalCmd: document.getElementById('header-terminal-cmd'),
  btnMaxEditor: document.getElementById('btn-max-editor'),
  btnMaxOutput: document.getElementById('btn-max-output'),
  statusPill: document.getElementById('status-pill'),
  statusText: document.getElementById('status-text'),
  workspaceSplit: document.getElementById('workspace-split'),
  splitGutter: document.getElementById('split-gutter'),
  fileTabs: document.getElementById('file-tabs'),
  btnShards: document.getElementById('btn-shards'),
  shardsBadge: document.getElementById('shards-badge'),
  shardsDrawer: document.getElementById('shards-drawer'),
  btnOpenShardYml: document.getElementById('btn-open-shard-yml'),
  btnSyncShards: document.getElementById('btn-sync-shards'),
  btnClearShards: document.getElementById('btn-clear-shards'),
  btnCloseShards: document.getElementById('btn-close-shards'),
  shardsQuickChips: document.getElementById('shards-quick-chips'),
  shardsFeatureToggles: document.getElementById('shards-feature-toggles'),
  featureSwitchChips: Array.from(document.querySelectorAll('.feature-switch-chip')),
  shardsStatusLine: document.getElementById('shards-status-line'),
  shardsInstalledList: document.getElementById('shards-installed-list'),
  btnAddFile: document.getElementById('btn-add-file'),
  editorMount: document.getElementById('editor-mount'),
  cursorPos: document.getElementById('cursor-pos'),
  entryIndicator: document.getElementById('entry-indicator'),
  panelTabs: Array.from(document.querySelectorAll('.panel-tab')),
  btnSandboxFeaturesShortcut: document.getElementById('btn-sandbox-features-shortcut'),
  fbFpsBadge: document.getElementById('fb-fps-badge'),
  netBadge: document.getElementById('net-badge'),
  diagBadge: document.getElementById('diag-badge'),
  ptyModePill: document.getElementById('pty-mode-pill'),
  btnPtyEof: document.getElementById('btn-pty-eof'),
  btnCopyOut: document.getElementById('btn-copy-out'),
  btnClearOut: document.getElementById('btn-clear-out'),
  progressStrip: document.getElementById('progress-strip'),
  progressStageLabel: document.getElementById('progress-stage-label'),
  progressHeapLabel: document.getElementById('progress-heap-label'),
  progressBarFill: document.getElementById('progress-bar-fill'),
  panelFramebuffer: document.getElementById('panel-framebuffer'),
  panelOutput: document.getElementById('panel-output'),
  panelNetwork: document.getElementById('panel-network'),
  panelDiagnostics: document.getElementById('panel-diagnostics'),
  panelStages: document.getElementById('panel-stages'),
  panelStdin: document.getElementById('panel-stdin'),
  panelNoneEnabled: document.getElementById('panel-none-enabled'),
  fbResPill: document.getElementById('fb-res-pill'),
  fbFocusPill: document.getElementById('fb-focus-pill'),
  btnFbScale: document.getElementById('btn-fb-scale'),
  btnFbPixelated: document.getElementById('btn-fb-pixelated'),
  btnFbAudio: document.getElementById('btn-fb-audio'),
  btnFbScreenshot: document.getElementById('btn-fb-screenshot'),
  btnFbFullscreen: document.getElementById('btn-fb-fullscreen'),
  fbStage: document.getElementById('fb-stage'),
  fbWindowCard: document.getElementById('fb-window-card'),
  fbWindowTitle: document.getElementById('fb-window-title'),
  fbWindowStatus: document.getElementById('fb-window-status'),
  fbCanvasWrap: document.getElementById('fb-canvas-wrap'),
  fbCanvas: document.getElementById('framebuffer-canvas'),
  fbEmptyOverlay: document.getElementById('fb-empty-overlay'),
  statsSidebarTab: document.getElementById('stats-sidebar-tab'),
  statsSidebarBackdrop: document.getElementById('stats-sidebar-backdrop'),
  statsSidebar: document.getElementById('stats-sidebar'),
  statsSidebarClose: document.getElementById('stats-sidebar-close'),
  statCompileMs: document.getElementById('stat-compile-ms'),
  statPeakHeap: document.getElementById('stat-peak-heap'),
  statWasmKb: document.getElementById('stat-wasm-kb'),
  statShardsCount: document.getElementById('stat-shards-count'),
  statLastRun: document.getElementById('stat-last-run'),
  statFbInfo: document.getElementById('stat-fb-info'),
  compilerLogOutput: document.getElementById('compiler-log-output'),
  terminalPortsStrip: document.getElementById('terminal-ports-strip'),
  terminalPortsList: document.getElementById('terminal-ports-list'),
  terminalOutput: document.getElementById('terminal-output'),
  netPortsTitle: document.getElementById('net-ports-title'),
  netPortsList: document.getElementById('net-ports-list'),
  netModeBtns: Array.from(document.querySelectorAll('.net-mode-btn')),
  netViewHttp: document.getElementById('net-view-http'),
  netViewStream: document.getElementById('net-view-stream'),
  netHttpMethod: document.getElementById('net-http-method'),
  netHttpPort: document.getElementById('net-http-port'),
  netHttpPath: document.getElementById('net-http-path'),
  netHttpBody: document.getElementById('net-http-body'),
  btnNetHttpSend: document.getElementById('btn-net-http-send'),
  netHttpStatus: document.getElementById('net-http-status'),
  btnNetTabRaw: document.getElementById('btn-net-tab-raw'),
  btnNetTabPreview: document.getElementById('btn-net-tab-preview'),
  netHttpOutput: document.getElementById('net-http-output'),
  netHtmlPreview: document.getElementById('net-html-preview'),
  netStreamPort: document.getElementById('net-stream-port'),
  netStreamPath: document.getElementById('net-stream-path'),
  btnNetStreamConnect: document.getElementById('btn-net-stream-connect'),
  btnNetStreamClose: document.getElementById('btn-net-stream-close'),
  netStreamPayload: document.getElementById('net-stream-payload'),
  btnNetStreamSend: document.getElementById('btn-net-stream-send'),
  netStreamLog: document.getElementById('net-stream-log'),
  diagnosticsList: document.getElementById('diagnostics-list'),
  stagesSummary: document.getElementById('stages-summary'),
  stagesList: document.getElementById('stages-list'),
  argvInput: document.getElementById('argv-input'),
  stdinTextarea: document.getElementById('stdin-textarea'),
  runExitBadge: document.getElementById('run-exit-badge'),
  runMetricsLabel: document.getElementById('run-metrics-label'),
  fileModal: document.getElementById('file-modal'),
  fileModalInput: document.getElementById('file-modal-input'),
  fileModalError: document.getElementById('file-modal-error'),
  fileModalCancel: document.getElementById('file-modal-cancel'),
  fileModalCloseX: document.getElementById('file-modal-close-x'),
  fileModalConfirm: document.getElementById('file-modal-confirm'),
};

const utf8Encoder = new TextEncoder();
const utf8Decoder = new TextDecoder('utf-8');

let editorView = null;
let suppressEditorSync = false;
let xterm = null;
let fitAddon = null;

// Worker & SharedArrayBuffer Channels
let compilerWorker = null;
let runnerWorker = null;
let cancelBuffer = null;
let cancelView = null;
let activePtySab = null;
let activePtyCtrl = null;
let activePtyRing = null;
let activeNetSab = null;
let activeNetCtrl = null;
let activeNetRing = null;
let activeFbSab = null;
let activeFbCtrl = null;
let activeFbKeyDown = null;
let activeAudioSab = null;
let activeAudioCtrl = null;
let lastAudioCtrl = null;
let fbCanvasCtx = null;
let fbAudioCtx = null;
let fbAudioGain = null;
let fbAudioWorkletNode = null;
let fbAudioWorkletLoadPromise = null;
let fbAudioWorkletFailed = false;
let fbAudioNextTime = 0;
let fbFallbackPushedFrames = 0;
let fbFallbackConsumedFrames = 0;
let fbFallbackPeakQ15 = 0;
let fbFpsWindowStartMs = 0;
let fbFpsWindowFrames = 0;

// Active UI Network Sessions & External WebSockets
let nextUiConnId = 1;
const uiHttpSessions = new Map();
let activeUiStreamSession = null;
const externalWebSockets = new Map();

if (typeof SharedArrayBuffer !== 'undefined') {
  try {
    cancelBuffer = new SharedArrayBuffer(4);
    cancelView = new Int32Array(cancelBuffer);
  } catch (_) {
    cancelBuffer = null;
    cancelView = null;
  }
}

function canUseSab() {
  if (typeof SharedArrayBuffer === 'undefined') return false;
  try {
    new SharedArrayBuffer(8);
    return true;
  } catch (_) {
    return false;
  }
}

function setStatus(kind, text) {
  el.statusPill.className = `header-status-badge status-${kind}`;
  el.statusText.textContent = text;
}

function setBusy(mode) {
  state.busyMode = mode;
  const isRunOrCompile = mode === 'compiling' || mode === 'running' || mode === 'shards';
  el.btnRun.classList.toggle('hidden', isRunOrCompile);
  el.btnRun.disabled = mode === 'formatting';
  el.btnStop.classList.toggle('hidden', !isRunOrCompile);
  if (el.statsSidebarTab) {
    el.statsSidebarTab.classList.toggle('is-compiling', mode === 'compiling' || mode === 'shards');
  }
  if (el.btnStopLabel) {
    el.btnStopLabel.textContent = '[ STOP ]';
  }
  if (mode === 'shards') {
    el.btnStop.title = 'Cancel shard resolution';
  } else if (mode === 'compiling') {
    el.btnStop.title = 'Cancel WebAssembly compilation';
  } else if (mode === 'running') {
    el.btnStop.title = 'Stop running WebAssembly sandbox';
  } else {
    el.btnStop.title = 'Stop active build or running program';
  }
  el.btnFormat.disabled = mode !== null;
}

function syncRuntimeStatusUI() {
  if (state.busyMode === 'shards') {
    setStatus('busy', 'Syncing Shards…');
    el.runExitBadge.className = 'exit-badge exit-idle';
    el.runExitBadge.textContent = 'Syncing Shards…';
    return;
  }
  if (state.busyMode === 'compiling') {
    setStatus('busy', state.compilerReady ? 'Compiling…' : 'Booting & Compiling…');
    el.runExitBadge.className = 'exit-badge exit-idle';
    el.runExitBadge.textContent = 'Compiling…';
    return;
  }
  if (state.busyMode === 'formatting') {
    setStatus('busy', 'Formatting…');
    return;
  }
  if (state.busyMode === 'running') {
    const portCount = state.listeningPorts.size;
    if (state.fbActive) {
      const fpsTxt = state.fbFps > 0 ? ` • ${state.fbFps} FPS` : '';
      setStatus('busy', `Framebuffer (${state.fbWidth}×${state.fbHeight}${fpsTxt})`);
      el.runExitBadge.className = 'exit-badge exit-ok';
      el.runExitBadge.textContent = 'Running Framebuffer';
    } else if (portCount > 0) {
      const summary = Array.from(state.listeningPorts.values())
        .map((info) => `${info.proto.toUpperCase()} :${info.port}`)
        .join(', ');
      setStatus('busy', `Listening (${summary})`);
      el.runExitBadge.className = 'exit-badge exit-ok';
      el.runExitBadge.textContent = `Listening (${portCount})`;
    } else if (state.ptyRaw) {
      setStatus('busy', 'Interactive TUI (Raw PTY)');
      el.runExitBadge.className = 'exit-badge exit-ok';
      el.runExitBadge.textContent = 'Running TUI';
    } else if (state.ptyWaitingInput) {
      setStatus('busy', 'Waiting for STDIN…');
      el.runExitBadge.className = 'exit-badge exit-idle';
      el.runExitBadge.textContent = 'Awaiting STDIN';
    } else {
      setStatus('busy', 'Running WASM…');
      el.runExitBadge.className = 'exit-badge exit-idle';
      el.runExitBadge.textContent = 'Running…';
    }
  }
}

function updatePtyModePill() {
  const modeStr = state.ptyRaw ? 'Raw TUI' : 'Cooked';
  el.ptyModePill.textContent = `[ ${state.ptyCols}×${state.ptyRows} • ${modeStr} ]`;
  el.ptyModePill.classList.toggle('pty-raw', state.ptyRaw);
}

function updateHeaderPrompt() {
  if (!el.headerTerminalCmd) return;
  const relFlag = state.release ? ' --release' : '';
  el.headerTerminalCmd.textContent = `crystal run ${state.entry}${relFlag} --target=wasm32-unknown-emscripten`;
}

const PANEL_TO_FEATURE = Object.freeze({
  framebuffer: 'framebuffer',
  output: 'output',
  network: 'network',
  stdin: 'input',
});

const FEATURE_TO_PANEL = Object.freeze({
  framebuffer: 'framebuffer',
  output: 'output',
  network: 'network',
  input: 'stdin',
});

function appendCompilerLog(line) {
  if (!line) return;
  const stamp = new Date().toISOString().slice(11, 19);
  state.compilerLogs.push(`[${stamp}] ${line}`);
  if (state.compilerLogs.length > 160) {
    state.compilerLogs.splice(0, state.compilerLogs.length - 160);
  }
  if (el.compilerLogOutput) {
    el.compilerLogOutput.textContent = state.compilerLogs.join('\n');
    el.compilerLogOutput.scrollTop = el.compilerLogOutput.scrollHeight;
  }
}

function updateStatsSidebarMetrics() {
  if (el.statCompileMs) {
    el.statCompileMs.textContent = state.lastCompileMs > 0 ? `${(state.lastCompileMs / 1000).toFixed(2)}s` : '—';
  }
  if (el.statPeakHeap) {
    el.statPeakHeap.textContent = `${(state.peakHeapMb || 0).toFixed(1)} MB`;
  }
  if (el.statWasmKb) {
    el.statWasmKb.textContent = state.lastWasmKb > 0 ? `${state.lastWasmKb.toFixed(1)} KB` : '—';
  }
  if (el.statShardsCount) {
    const assetCnt = state.downloadedAssets.length;
    el.statShardsCount.textContent = assetCnt > 0
      ? `${state.installedShards.length} (+${assetCnt} asset)`
      : String(state.installedShards.length);
  }
  if (el.statLastRun && el.runExitBadge) {
    el.statLastRun.textContent = el.runExitBadge.textContent || 'Idle';
  }
  if (el.statFbInfo) {
    el.statFbInfo.textContent = state.fbActive
      ? `${state.fbWidth}×${state.fbHeight}${state.fbFps > 0 ? ' @ ' + state.fbFps + ' FPS' : ''}`
      : state.fbFramesRendered > 0
        ? `${state.fbFramesRendered} frames`
        : 'Inactive';
  }
}

function setStatsSidebarOpen(open) {
  const next = Boolean(open);
  state.statsSidebarOpen = next;
  if (el.statsSidebar) {
    el.statsSidebar.classList.toggle('is-open', next);
    el.statsSidebar.setAttribute('aria-hidden', next ? 'false' : 'true');
  }
  if (el.statsSidebarBackdrop) {
    el.statsSidebarBackdrop.classList.toggle('hidden', !next);
  }
  if (el.statsSidebarTab) {
    el.statsSidebarTab.classList.toggle('is-open', next);
    el.statsSidebarTab.setAttribute('aria-expanded', next ? 'true' : 'false');
  }
  if (next) {
    updateStatsSidebarMetrics();
  }
}

function computeInitialFeatures(ws) {
  const files = (ws && ws.files) || {};
  const yml = files['shard.yml'] || '';
  const codeBlob = Object.keys(files)
    .filter((k) => k.endsWith('.cr'))
    .map((k) => String(files[k] || ''))
    .join('\n');

  const usesRaylib =
    Boolean(ws && ws.framebuffer) ||
    /raylib-cr|doo-cr/i.test(yml) ||
    /require\s+["']raylib-cr/i.test(codeBlob);
  const usesNetwork =
    (ws && ws.category === 'prog_servers') ||
    /HTTP::Server|TCPServer|UDPSocket|HTTP::WebSocket/i.test(codeBlob);
  const usesInput = Boolean(ws && (ws.stdin || ws.argv));

  const base = {
    framebuffer: usesRaylib,
    output: true,
    network: usesNetwork,
    input: usesInput,
  };

  if (ws && ws.features && typeof ws.features === 'object') {
    for (const key of ['framebuffer', 'output', 'network', 'input']) {
      if (ws.features[key] !== undefined) {
        base[key] = Boolean(ws.features[key]);
      }
    }
  }

  if (yml) {
    const parsed = parseShardYmlWavelliteConfig(yml);
    if (parsed.hasFeatures) {
      for (const key of ['framebuffer', 'output', 'network', 'input']) {
        if (parsed.features[key] !== undefined) {
          base[key] = Boolean(parsed.features[key]);
        }
      }
    }
  }

  return base;
}

function applyProgramFeaturesUI() {
  for (const chip of el.featureSwitchChips) {
    const feat = chip.dataset.feature;
    chip.classList.toggle('active', Boolean(state.features[feat]));
  }

  for (const tabBtn of el.panelTabs) {
    const feat = tabBtn.dataset.feature;
    if (feat) {
      tabBtn.classList.toggle('hidden', !state.features[feat]);
    }
  }

  const enabledPanels = ['framebuffer', 'output', 'network', 'stdin'].filter(
    (p) => state.features[PANEL_TO_FEATURE[p]]
  );

  if (enabledPanels.length === 0) {
    for (const btn of el.panelTabs) btn.classList.remove('active');
    if (el.panelFramebuffer) el.panelFramebuffer.classList.add('hidden');
    el.panelOutput.classList.add('hidden');
    el.panelNetwork.classList.add('hidden');
    el.panelStdin.classList.add('hidden');
    if (el.panelNoneEnabled) el.panelNoneEnabled.classList.remove('hidden');
    return;
  }

  if (el.panelNoneEnabled) el.panelNoneEnabled.classList.add('hidden');
  if (!enabledPanels.includes(state.activePanel)) {
    switchOutputPanel(enabledPanels[0], { autoEnableFeature: false });
  } else {
    switchOutputPanel(state.activePanel, { autoEnableFeature: false });
  }
}

function setProgramFeature(featureKey, enabled, { syncShardYml = true } = {}) {
  if (!(featureKey in DEFAULT_PROGRAM_FEATURES)) return;
  state.features[featureKey] = Boolean(enabled);

  if (syncShardYml && 'shard.yml' in state.files) {
    const updatedYml = updateShardYmlWavelliteFeatures(state.files['shard.yml'], state.features);
    state.files['shard.yml'] = updatedYml;
    if (state.activeFile === 'shard.yml' && editorView) {
      suppressEditorSync = true;
      editorView.dispatch({
        changes: { from: 0, to: editorView.state.doc.length, insert: updatedYml },
      });
      suppressEditorSync = false;
    }
  }

  if (enabled) {
    state.activePanel = FEATURE_TO_PANEL[featureKey] || state.activePanel;
  }
  applyProgramFeaturesUI();
  saveWorkspaceToLocal();
}

function switchOutputPanel(panelName, { autoEnableFeature = true } = {}) {
  // Redirect non-output panels (`diagnostics` & `stages`) to the right-edge Stats & Compiler Sidebar!
  if (panelName === 'diagnostics' || panelName === 'stages') {
    setStatsSidebarOpen(true);
    const section = panelName === 'diagnostics' ? el.panelDiagnostics : el.panelStages;
    if (section && typeof section.scrollIntoView === 'function') {
      section.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    return;
  }

  const featKey = PANEL_TO_FEATURE[panelName];
  if (featKey && autoEnableFeature && !state.features[featKey]) {
    state.features[featKey] = true;
    for (const chip of el.featureSwitchChips) {
      if (chip.dataset.feature === featKey) chip.classList.add('active');
    }
    for (const tabBtn of el.panelTabs) {
      if (tabBtn.dataset.feature === featKey) tabBtn.classList.remove('hidden');
    }
  }

  state.activePanel = panelName;
  for (const btn of el.panelTabs) {
    btn.classList.toggle('active', btn.dataset.panel === panelName);
  }
  if (el.panelNoneEnabled) el.panelNoneEnabled.classList.add('hidden');
  if (el.panelFramebuffer) el.panelFramebuffer.classList.toggle('hidden', panelName !== 'framebuffer');
  el.panelOutput.classList.toggle('hidden', panelName !== 'output');
  el.panelNetwork.classList.toggle('hidden', panelName !== 'network');
  el.panelStdin.classList.toggle('hidden', panelName !== 'stdin');

  if (panelName === 'output' && fitAddon && xterm) {
    requestAnimationFrame(() => {
      try {
        fitAddon.fit();
        syncTerminalSizeToSab();
      } catch (_) {}
    });
  } else if (panelName === 'framebuffer') {
    requestAnimationFrame(() => {
      applyFramebufferViewportSizing();
    });
  }
}

function saveWorkspaceToLocal() {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        files: state.files,
        activeFile: state.activeFile,
        entry: state.entry,
        release: state.release,
        stdin: state.stdin,
        argv: state.argv,
        features: state.features,
      })
    );
  } catch (_) {}
}

function syncActivePaletteTheme(colors) {
  const pe = window.PaletteEngine;
  const resolved = colors || (pe && pe.currentPalette ? pe.getResolvedColors(pe.currentPalette) : {});
  state.paletteId = (pe && pe.currentPalette && pe.currentPalette.id) || 'warm_paper';
  if (xterm) {
    xterm.options.theme = buildXtermThemeFromPalette(resolved);
  }
}

// -----------------------------------------------------------------------------
// Interactive xterm.js Terminal & Virtual PTY Helpers
// -----------------------------------------------------------------------------
function initXterm() {
  const pe = window.PaletteEngine;
  const initColors = pe && pe.currentPalette ? pe.getResolvedColors(pe.currentPalette) : {};
  xterm = new Terminal({
    convertEol: true,
    cursorBlink: true,
    fontFamily: '"JetBrains Mono", "Cascadia Code", "Fira Code", Consolas, monospace',
    fontSize: 13,
    lineHeight: 1.35,
    scrollback: 5000,
    allowProposedApi: true,
    theme: buildXtermThemeFromPalette(initColors),
  });

  fitAddon = new FitAddon();
  xterm.loadAddon(fitAddon);
  xterm.loadAddon(new WebLinksAddon());
  xterm.open(el.terminalOutput);

  try {
    fitAddon.fit();
    state.ptyCols = xterm.cols || 80;
    state.ptyRows = xterm.rows || 24;
    updatePtyModePill();
  } catch (_) {}

  xterm.onData((inputData) => {
    pushPtyInputString(inputData);
  });

  xterm.onResize(({ cols, rows }) => {
    state.ptyCols = cols;
    state.ptyRows = rows;
    updatePtyModePill();
    syncTerminalSizeToSab();
  });

  const ro = new ResizeObserver(() => {
    if (!el.panelOutput.classList.contains('hidden') && fitAddon) {
      try {
        fitAddon.fit();
        syncTerminalSizeToSab();
      } catch (_) {}
    }
  });
  ro.observe(el.terminalOutput);
}

function syncTerminalSizeToSab() {
  if (!xterm) return;
  state.ptyCols = xterm.cols || 80;
  state.ptyRows = xterm.rows || 24;
  updatePtyModePill();
  if (activePtyCtrl) {
    Atomics.store(activePtyCtrl, PTY_COLS, state.ptyCols);
    Atomics.store(activePtyCtrl, PTY_ROWS, state.ptyRows);
    Atomics.add(activePtyCtrl, PTY_SEQ, 1);
    Atomics.notify(activePtyCtrl, PTY_SEQ);
  }
}

function pushPtyInputString(str) {
  if (!str || state.busyMode !== 'running' || !activePtyCtrl || !activePtyRing) return;
  const raw = Atomics.load(activePtyCtrl, PTY_RAW_MODE) !== 0;

  if (!raw && str === '\x03') {
    // Ctrl+C in cooked mode
    Atomics.store(activePtyCtrl, PTY_INTR_FLAG, 1);
    Atomics.add(activePtyCtrl, PTY_SEQ, 1);
    Atomics.notify(activePtyCtrl, PTY_SEQ);
    return;
  }

  const bytes = utf8Encoder.encode(str);
  let head = Atomics.load(activePtyCtrl, PTY_WRITE_HEAD);
  const tail = Atomics.load(activePtyCtrl, PTY_READ_TAIL);
  const free = PTY_RING_SIZE - (head - tail);
  const count = Math.min(bytes.length, Math.max(0, free));
  for (let i = 0; i < count; i++) {
    activePtyRing[(head + i) & PTY_RING_MASK] = bytes[i];
  }
  Atomics.store(activePtyCtrl, PTY_WRITE_HEAD, head + count);
  Atomics.add(activePtyCtrl, PTY_SEQ, 1);
  Atomics.notify(activePtyCtrl, PTY_SEQ);
}

function sendPtyEof() {
  if (state.busyMode !== 'running' || !activePtyCtrl) return;
  if (Atomics.load(activePtyCtrl, PTY_RAW_MODE) !== 0) {
    pushPtyInputString('\x04');
  } else {
    Atomics.store(activePtyCtrl, PTY_EOF_FLAG, 1);
    Atomics.add(activePtyCtrl, PTY_SEQ, 1);
    Atomics.notify(activePtyCtrl, PTY_SEQ);
  }
}

function resetTerminalModes() {
  state.ptyRaw = false;
  updatePtyModePill();
  if (xterm) {
    xterm.write(TERM_RESET_SEQ);
  }
}

function clearTerminal(placeholder = '') {
  state.rawTerminalText = '';
  if (xterm) {
    xterm.write(TERM_RESET_SEQ);
    xterm.reset();
    if (placeholder) {
      xterm.writeln(`\x1b[90m${placeholder}\x1b[0m`);
    }
  }
}

function writeTerminal(text, kind = 'stdout') {
  if (!text || !xterm) return;
  state.rawTerminalText += text;
  if (kind === 'stderr') {
    xterm.write(`\x1b[31m${text}\x1b[0m`);
  } else if (kind === 'sys') {
    xterm.write(`\x1b[32m${text}\x1b[0m`);
  } else {
    xterm.write(text);
  }
}

function readActiveXtermBufferText() {
  if (!xterm || !xterm.buffer || !xterm.buffer.active) return state.rawTerminalText;
  const buf = xterm.buffer.active;
  const lines = [];
  for (let y = 0; y < buf.length; y++) {
    const line = buf.getLine(y);
    if (line) lines.push(line.translateToString(true));
  }
  while (lines.length > 0 && lines[lines.length - 1] === '') {
    lines.pop();
  }
  return lines.join('\n');
}

// -----------------------------------------------------------------------------
// Raylib WebGL2 Framebuffer UI, `fbSab` Input & WebAudio Stereo PCM Engine
// -----------------------------------------------------------------------------
function syncFbAudioButtonUI() {
  if (!el.btnFbAudio) return;
  if (state.fbAudioMuted) {
    el.btnFbAudio.textContent = '[ AUDIO: OFF ]';
    el.btnFbAudio.classList.remove('active');
    return;
  }
  if (fbAudioCtx && fbAudioCtx.state === 'suspended' && state.busyMode === 'running') {
    el.btnFbAudio.textContent = '[ AUDIO: CLICK TO UNMUTE ]';
    el.btnFbAudio.classList.add('active');
    return;
  }
  el.btnFbAudio.textContent = '[ AUDIO: ON ]';
  el.btnFbAudio.classList.add('active');
}

function attachAudioSabToWorklet() {
  if (!fbAudioWorkletNode || !activeAudioSab) return;
  try {
    fbAudioWorkletNode.port.postMessage({
      type: 'audio-sab',
      audioSab: activeAudioSab,
    });
  } catch (_) {}
}

function detachAudioWorklet() {
  if (!fbAudioWorkletNode) return;
  try {
    fbAudioWorkletNode.port.postMessage({ type: 'detach' });
  } catch (_) {}
}

function resumeFbAudioIfSuspended() {
  if (fbAudioCtx && fbAudioCtx.state === 'suspended' && !state.fbAudioMuted) {
    fbAudioCtx
      .resume()
      .then(() => syncFbAudioButtonUI())
      .catch(() => {});
  }
}

function ensureFbAudioContext(sampleRate = 44100) {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!fbAudioCtx || fbAudioCtx.state === 'closed') {
    fbAudioWorkletNode = null;
    fbAudioWorkletLoadPromise = null;
    try {
      fbAudioCtx = new AudioCtx({ sampleRate, latencyHint: 'interactive' });
    } catch (_) {
      try {
        fbAudioCtx = new AudioCtx({ sampleRate });
      } catch (_e1) {
        try {
          fbAudioCtx = new AudioCtx();
        } catch (_e2) {
          return null;
        }
      }
    }
    fbAudioGain = fbAudioCtx.createGain();
    fbAudioGain.gain.value = state.fbAudioMuted ? 0.0 : 1.0;
    fbAudioGain.connect(fbAudioCtx.destination);
    fbAudioNextTime = fbAudioCtx.currentTime;
    fbAudioCtx.addEventListener('statechange', () => {
      const running = fbAudioCtx && fbAudioCtx.state === 'running';
      if (!running && activeAudioCtrl) {
        try {
          Atomics.store(activeAudioCtrl, AUDIO_WORKLET_ACTIVE, 0);
        } catch (_) {}
      }
      syncFbAudioButtonUI();
    });
  }

  if (fbAudioCtx.state === 'suspended' && !state.fbAudioMuted) {
    fbAudioCtx
      .resume()
      .then(() => syncFbAudioButtonUI())
      .catch(() => {});
  }

  if (!fbAudioWorkletNode && !fbAudioWorkletLoadPromise && !fbAudioWorkletFailed) {
    if (fbAudioCtx.audioWorklet && typeof AudioWorkletNode !== 'undefined' && canUseSab()) {
      const ctxRef = fbAudioCtx;
      fbAudioWorkletLoadPromise = ctxRef.audioWorklet
        .addModule('./js/wavellite_audio.worklet.js')
        .then(() => {
          if (ctxRef !== fbAudioCtx || ctxRef.state === 'closed') return;
          fbAudioWorkletNode = new AudioWorkletNode(ctxRef, 'wavellite-audio-processor', {
            numberOfInputs: 0,
            numberOfOutputs: 1,
            outputChannelCount: [2],
          });
          fbAudioWorkletNode.connect(fbAudioGain);
          attachAudioSabToWorklet();
          syncFbAudioButtonUI();
        })
        .catch((err) => {
          console.warn('[WavelliteAudio] AudioWorklet unavailable, using BufferSource fallback:', err);
          fbAudioWorkletFailed = true;
          if (activeAudioCtrl) {
            try {
              Atomics.store(activeAudioCtrl, AUDIO_FALLBACK_MODE, 1);
            } catch (_) {}
          }
        });
    } else {
      fbAudioWorkletFailed = true;
      if (activeAudioCtrl) {
        try {
          Atomics.store(activeAudioCtrl, AUDIO_FALLBACK_MODE, 1);
        } catch (_) {}
      }
    }
  }

  syncFbAudioButtonUI();
  return fbAudioCtx;
}

function getFbAudioStats() {
  const ctrl = activeAudioCtrl || lastAudioCtrl;
  const writeFrame = ctrl ? Atomics.load(ctrl, AUDIO_WRITE_FRAME) : 0;
  const readFrame = ctrl ? Atomics.load(ctrl, AUDIO_READ_FRAME) : 0;
  return {
    ctxState: fbAudioCtx ? fbAudioCtx.state : 'uninitialized',
    ctxSampleRate: fbAudioCtx ? fbAudioCtx.sampleRate : 0,
    muted: Boolean(state.fbAudioMuted),
    workletReady: Boolean(fbAudioWorkletNode),
    workletActive: ctrl ? Atomics.load(ctrl, AUDIO_WORKLET_ACTIVE) === 1 : false,
    streamOpen: ctrl ? Atomics.load(ctrl, AUDIO_STREAM_OPEN) === 1 : false,
    streamSampleRate: ctrl ? Atomics.load(ctrl, AUDIO_SAMPLE_RATE) : 0,
    pushedFrames: ctrl ? Atomics.load(ctrl, AUDIO_PUSHED_FRAMES) : fbFallbackPushedFrames,
    consumedFrames: ctrl ? Atomics.load(ctrl, AUDIO_CONSUMED_FRAMES) : fbFallbackConsumedFrames,
    queuedFrames: ctrl ? Math.max(0, writeFrame - readFrame) : 0,
    pushedPeak: ctrl ? Atomics.load(ctrl, AUDIO_PUSHED_PEAK_Q15) / 32767 : fbFallbackPeakQ15 / 32767,
    outputPeak: ctrl ? Atomics.load(ctrl, AUDIO_OUTPUT_PEAK_Q15) / 32767 : fbFallbackPeakQ15 / 32767,
    underruns: ctrl ? Atomics.load(ctrl, AUDIO_UNDERRUNS) : 0,
  };
}

function handleFbAudioPcm(pcmArrayBuffer, frameCount, sampleRate) {
  if (!pcmArrayBuffer || frameCount <= 0) return;
  const ctx = ensureFbAudioContext(sampleRate || 44100);
  if (!ctx || !fbAudioGain) return;

  const sr = sampleRate || ctx.sampleRate || 44100;
  const interleaved = new Float32Array(pcmArrayBuffer);
  if (interleaved.length < frameCount * 2) return;

  const audioBuf = ctx.createBuffer(2, frameCount, sr);
  const left = audioBuf.getChannelData(0);
  const right = audioBuf.getChannelData(1);
  let peakAbs = 0.0;
  for (let i = 0; i < frameCount; i++) {
    const sL = interleaved[i * 2];
    const sR = interleaved[i * 2 + 1];
    left[i] = sL;
    right[i] = sR;
    const aL = sL < 0 ? -sL : sL;
    const aR = sR < 0 ? -sR : sR;
    if (aL > peakAbs) peakAbs = aL;
    if (aR > peakAbs) peakAbs = aR;
  }

  fbFallbackPushedFrames += frameCount;
  if (peakAbs > 0) {
    const q15 = Math.min(32767, Math.round(peakAbs * 32767));
    if (q15 > fbFallbackPeakQ15) fbFallbackPeakQ15 = q15;
  }

  const now = ctx.currentTime;
  if (fbAudioNextTime < now + 0.004) {
    fbAudioNextTime = now + 0.02;
  }
  const src = ctx.createBufferSource();
  src.buffer = audioBuf;
  src.connect(fbAudioGain);
  src.onended = () => {
    fbFallbackConsumedFrames += frameCount;
  };
  src.start(fbAudioNextTime);
  fbAudioNextTime += frameCount / sr;
}

function applyFramebufferViewportSizing() {
  if (!el.fbCanvas || !el.fbStage) return;
  const w = Math.max(16, state.fbWidth || 640);
  const h = Math.max(16, state.fbHeight || 360);

  el.fbCanvas.classList.toggle('is-pixelated', Boolean(state.fbPixelated));
  if (el.btnFbPixelated) {
    el.btnFbPixelated.classList.toggle('active', Boolean(state.fbPixelated));
  }
  if (el.btnFbScale) {
    el.btnFbScale.textContent = state.fbFitScale ? '[ FIT ]' : '[ 1:1 ]';
    el.btnFbScale.classList.toggle('active', Boolean(state.fbFitScale));
  }

  if (!state.fbFitScale) {
    el.fbCanvas.style.width = `${w}px`;
    el.fbCanvas.style.height = `${h}px`;
    return;
  }

  const stageRect = el.fbStage.getBoundingClientRect();
  const availW = Math.max(180, stageRect.width - 32);
  const availH = Math.max(140, stageRect.height - 54);
  const scale = Math.min(availW / w, availH / h);
  const dispW = Math.max(120, Math.floor(w * scale));
  const dispH = Math.max(90, Math.floor(h * scale));
  el.fbCanvas.style.width = `${dispW}px`;
  el.fbCanvas.style.height = `${dispH}px`;
}

function updateFramebufferBadges() {
  if (el.fbResPill) {
    const fpsPart = state.fbActive
      ? (state.fbFps > 0 ? `${state.fbFps} FPS` : 'Live')
      : state.fbFramesRendered > 0
        ? 'Stopped'
        : 'Idle';
    el.fbResPill.textContent = `[ ${state.fbWidth}×${state.fbHeight} • ${fpsPart} ]`;
    el.fbResPill.classList.toggle('pty-raw', state.fbActive);
  }
  if (el.fbFpsBadge) {
    el.fbFpsBadge.classList.toggle('hidden', !state.fbActive);
    el.fbFpsBadge.textContent = state.fbFps > 0 ? `${state.fbFps} FPS` : 'LIVE';
  }
  if (el.fbWindowTitle) {
    el.fbWindowTitle.textContent = `RAYLIB // ${state.fbTitle || 'Wavellite Framebuffer'}`;
  }
  if (el.fbWindowStatus) {
    el.fbWindowStatus.textContent = state.fbActive ? 'LIVE WEBGL2' : state.fbFramesRendered > 0 ? 'STOPPED' : 'STANDBY';
  }
  if (el.fbFocusPill) {
    if (document.pointerLockElement === el.fbCanvas) {
      el.fbFocusPill.textContent = '[ Pointer Locked (ESC to Release) ]';
      el.fbFocusPill.classList.add('pty-raw');
    } else if (state.fbFocused) {
      el.fbFocusPill.textContent = '[ Keyboard & Mouse Active ]';
      el.fbFocusPill.classList.add('pty-raw');
    } else {
      el.fbFocusPill.textContent = '[ Click Canvas for Input ]';
      el.fbFocusPill.classList.remove('pty-raw');
    }
  }
  if (el.fbWindowCard) {
    el.fbWindowCard.classList.toggle('is-focused', state.fbFocused);
  }
  updateStatsSidebarMetrics();
}

function pushFbKeyEvent(raylibKeyOrCode, isDown, charCode = 0) {
  if (!activeFbCtrl || !activeFbKeyDown) return;
  let raylibKey = 0;
  if (typeof raylibKeyOrCode === 'number') {
    raylibKey = raylibKeyOrCode | 0;
  } else if (typeof raylibKeyOrCode === 'string') {
    if (DOM_CODE_TO_RAYLIB_KEY[raylibKeyOrCode]) {
      raylibKey = DOM_CODE_TO_RAYLIB_KEY[raylibKeyOrCode];
    } else if (raylibKeyOrCode.length === 1) {
      const ch = raylibKeyOrCode.toUpperCase().charCodeAt(0);
      if (ch >= 32 && ch <= 96) raylibKey = ch;
    }
  }
  if (raylibKey > 0 && raylibKey < 512) {
    activeFbKeyDown[raylibKey] = isDown ? 1 : 0;
    if (isDown) {
      const head = Atomics.load(activeFbCtrl, FB_KEY_Q_HEAD);
      const tail = Atomics.load(activeFbCtrl, FB_KEY_Q_TAIL);
      if (head - tail < 64) {
        Atomics.store(activeFbCtrl, FB_KEY_Q_BASE + (head & FB_QUEUE_MASK), raylibKey);
        Atomics.store(activeFbCtrl, FB_KEY_Q_HEAD, head + 1);
      }
    }
  }
  if (isDown && charCode >= 32) {
    const cHead = Atomics.load(activeFbCtrl, FB_CHAR_Q_HEAD);
    const cTail = Atomics.load(activeFbCtrl, FB_CHAR_Q_TAIL);
    if (cHead - cTail < 64) {
      Atomics.store(activeFbCtrl, FB_CHAR_Q_BASE + (cHead & FB_QUEUE_MASK), charCode);
      Atomics.store(activeFbCtrl, FB_CHAR_Q_HEAD, cHead + 1);
    }
  }
  Atomics.add(activeFbCtrl, FB_SEQ, 1);
}

function pushFbMouseState({ x, y, buttons, wheelX = 0, wheelY = 0, dx = 0, dy = 0, onScreen = true } = {}) {
  if (!activeFbCtrl) return;
  if (typeof x === 'number') Atomics.store(activeFbCtrl, FB_MOUSE_X, Math.round(x));
  if (typeof y === 'number') Atomics.store(activeFbCtrl, FB_MOUSE_Y, Math.round(y));
  if (typeof buttons === 'number') Atomics.store(activeFbCtrl, FB_MOUSE_BUTTONS, buttons | 0);
  if (dx) Atomics.add(activeFbCtrl, FB_MOUSE_DX_Q8, Math.round(dx * 256));
  if (dy) Atomics.add(activeFbCtrl, FB_MOUSE_DY_Q8, Math.round(dy * 256));
  if (wheelX) Atomics.add(activeFbCtrl, FB_WHEEL_X_Q8, Math.round(wheelX * 256));
  if (wheelY) Atomics.add(activeFbCtrl, FB_WHEEL_Y_Q8, Math.round(wheelY * 256));
  Atomics.store(activeFbCtrl, FB_CURSOR_ON_SCREEN, onScreen ? 1 : 0);
  Atomics.add(activeFbCtrl, FB_SEQ, 1);
}

function initFramebufferPanel() {
  if (!el.fbCanvas) return;
  fbCanvasCtx = el.fbCanvas.getContext('2d', { alpha: false });

  const computeLogicalMouse = (ev) => {
    const rect = el.fbCanvas.getBoundingClientRect();
    const sx = rect.width > 0 ? el.fbCanvas.width / rect.width : 1;
    const sy = rect.height > 0 ? el.fbCanvas.height / rect.height : 1;
    return {
      x: Math.max(0, Math.min(el.fbCanvas.width - 1, Math.round((ev.clientX - rect.left) * sx))),
      y: Math.max(0, Math.min(el.fbCanvas.height - 1, Math.round((ev.clientY - rect.top) * sy))),
    };
  };

  el.fbCanvas.addEventListener('focus', () => {
    state.fbFocused = true;
    if (activeFbCtrl) Atomics.store(activeFbCtrl, FB_FOCUSED, 1);
    updateFramebufferBadges();
  });

  el.fbCanvas.addEventListener('blur', () => {
    state.fbFocused = false;
    if (activeFbKeyDown) activeFbKeyDown.fill(0);
    if (activeFbCtrl) {
      Atomics.store(activeFbCtrl, FB_MOUSE_BUTTONS, 0);
    }
    updateFramebufferBadges();
  });

  el.fbCanvas.addEventListener('keydown', (ev) => {
    resumeFbAudioIfSuspended();
    if ((ev.ctrlKey || ev.metaKey) && (ev.key === 'Enter' || ev.key === 'r' || ev.key === 'R')) {
      return;
    }
    const rlKey = mapDomEventToRaylibKey(ev);
    let cp = 0;
    if (ev.key && ev.key.length === 1 && !ev.ctrlKey && !ev.metaKey) {
      cp = ev.key.codePointAt(0) || 0;
    }
    if (rlKey > 0 || cp >= 32) {
      ev.preventDefault();
      pushFbKeyEvent(rlKey, true, cp);
    }
  });

  el.fbCanvas.addEventListener('keyup', (ev) => {
    const rlKey = mapDomEventToRaylibKey(ev);
    if (rlKey > 0) {
      ev.preventDefault();
      pushFbKeyEvent(rlKey, false, 0);
    }
  });

  el.fbCanvas.addEventListener('pointerdown', (ev) => {
    el.fbCanvas.focus();
    ensureFbAudioContext();
    if (state.fbWantsPointerLock && document.pointerLockElement !== el.fbCanvas && el.fbCanvas.requestPointerLock) {
      try {
        const lockPromise = el.fbCanvas.requestPointerLock();
        if (lockPromise && typeof lockPromise.catch === 'function') {
          lockPromise.catch(() => {});
        }
      } catch (_) {}
    }
    const pt = computeLogicalMouse(ev);
    pushFbMouseState({ x: pt.x, y: pt.y, buttons: ev.buttons, onScreen: true });
  });

  el.fbCanvas.addEventListener('pointermove', (ev) => {
    const pt = computeLogicalMouse(ev);
    pushFbMouseState({
      x: pt.x,
      y: pt.y,
      buttons: ev.buttons,
      dx: ev.movementX || 0,
      dy: ev.movementY || 0,
      onScreen: true,
    });
  });

  el.fbCanvas.addEventListener('pointerup', (ev) => {
    const pt = computeLogicalMouse(ev);
    pushFbMouseState({ x: pt.x, y: pt.y, buttons: ev.buttons, onScreen: true });
  });

  el.fbCanvas.addEventListener('pointerleave', (ev) => {
    if (document.pointerLockElement !== el.fbCanvas) {
      pushFbMouseState({ buttons: ev.buttons & 7, onScreen: false });
    }
  });

  el.fbCanvas.addEventListener('contextmenu', (ev) => {
    if (state.fbActive) ev.preventDefault();
  });

  el.fbCanvas.addEventListener(
    'wheel',
    (ev) => {
      if (!state.fbActive) return;
      ev.preventDefault();
      const wy = ev.deltaY < 0 ? 1 : ev.deltaY > 0 ? -1 : 0;
      const wx = ev.deltaX < 0 ? -1 : ev.deltaX > 0 ? 1 : 0;
      pushFbMouseState({ wheelX: wx, wheelY: wy, onScreen: true });
    },
    { passive: false }
  );

  const syncTouches = (ev) => {
    if (!activeFbCtrl || !state.fbActive) return;
    const rect = el.fbCanvas.getBoundingClientRect();
    const sx = rect.width > 0 ? el.fbCanvas.width / rect.width : 1;
    const sy = rect.height > 0 ? el.fbCanvas.height / rect.height : 1;
    const count = Math.min(8, ev.touches.length);
    for (let i = 0; i < count; i++) {
      const t = ev.touches[i];
      const tx = Math.max(0, Math.min(el.fbCanvas.width - 1, Math.round((t.clientX - rect.left) * sx)));
      const ty = Math.max(0, Math.min(el.fbCanvas.height - 1, Math.round((t.clientY - rect.top) * sy)));
      Atomics.store(activeFbCtrl, FB_TOUCH_BASE + i * 3 + 0, tx);
      Atomics.store(activeFbCtrl, FB_TOUCH_BASE + i * 3 + 1, ty);
      Atomics.store(activeFbCtrl, FB_TOUCH_BASE + i * 3 + 2, t.identifier | 0);
      if (i === 0) {
        Atomics.store(activeFbCtrl, FB_MOUSE_X, tx);
        Atomics.store(activeFbCtrl, FB_MOUSE_Y, ty);
      }
    }
    Atomics.store(activeFbCtrl, FB_TOUCH_COUNT, count);
    Atomics.store(activeFbCtrl, FB_MOUSE_BUTTONS, count > 0 ? 1 : 0);
    Atomics.add(activeFbCtrl, FB_SEQ, 1);
  };

  el.fbCanvas.addEventListener('touchstart', (ev) => { ensureFbAudioContext(); syncTouches(ev); }, { passive: true });
  el.fbCanvas.addEventListener('touchmove', (ev) => syncTouches(ev), { passive: true });
  el.fbCanvas.addEventListener('touchend', (ev) => syncTouches(ev), { passive: true });

  document.addEventListener('pointerlockchange', () => {
    const locked = document.pointerLockElement === el.fbCanvas;
    if (activeFbCtrl) {
      Atomics.store(activeFbCtrl, FB_CURSOR_LOCKED, locked ? 1 : 0);
    }
    updateFramebufferBadges();
  });

  if (el.btnFbScale) {
    el.btnFbScale.addEventListener('click', () => {
      state.fbFitScale = !state.fbFitScale;
      applyFramebufferViewportSizing();
    });
  }
  if (el.btnFbPixelated) {
    el.btnFbPixelated.addEventListener('click', () => {
      state.fbPixelatedManual = true;
      state.fbPixelated = !state.fbPixelated;
      applyFramebufferViewportSizing();
    });
  }
  if (el.btnFbAudio) {
    el.btnFbAudio.addEventListener('click', () => {
      const ctx = ensureFbAudioContext();
      if (!state.fbAudioMuted && ctx && ctx.state === 'suspended') {
        ctx
          .resume()
          .then(() => syncFbAudioButtonUI())
          .catch(() => {});
        return;
      }
      state.fbAudioMuted = !state.fbAudioMuted;
      if (fbAudioGain) {
        fbAudioGain.gain.value = state.fbAudioMuted ? 0.0 : 1.0;
      }
      syncFbAudioButtonUI();
    });
  }

  window.addEventListener('pointerdown', () => resumeFbAudioIfSuspended(), { passive: true });
  window.addEventListener('keydown', () => resumeFbAudioIfSuspended(), { passive: true });
  if (el.btnFbScreenshot) {
    el.btnFbScreenshot.addEventListener('click', () => {
      try {
        const url = el.fbCanvas.toDataURL('image/png');
        const a = document.createElement('a');
        a.href = url;
        a.download = `wavellite-framebuffer-${Date.now()}.png`;
        a.click();
      } catch (_) {}
    });
  }
  if (el.btnFbFullscreen) {
    el.btnFbFullscreen.addEventListener('click', () => {
      const target = el.fbWindowCard || el.fbCanvas;
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      } else if (target && target.requestFullscreen) {
        target.requestFullscreen().catch(() => {});
      }
    });
  }

  if (el.fbStage && typeof ResizeObserver !== 'undefined') {
    const fbRo = new ResizeObserver(() => {
      if (el.panelFramebuffer && !el.panelFramebuffer.classList.contains('hidden')) {
        applyFramebufferViewportSizing();
      }
    });
    fbRo.observe(el.fbStage);
  }
}

function initStatsSidebar() {
  if (el.statsSidebarTab) {
    el.statsSidebarTab.addEventListener('click', () => {
      setStatsSidebarOpen(!state.statsSidebarOpen);
    });
  }
  if (el.statsSidebarClose) {
    el.statsSidebarClose.addEventListener('click', () => setStatsSidebarOpen(false));
  }
  if (el.statsSidebarBackdrop) {
    el.statsSidebarBackdrop.addEventListener('click', () => setStatsSidebarOpen(false));
  }
  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape' && state.statsSidebarOpen) {
      setStatsSidebarOpen(false);
    }
  });
}

// -----------------------------------------------------------------------------
// Browser Shards Manager (`shard.yml` + IndexedDB)
// -----------------------------------------------------------------------------
function renderInstalledShards() {
  const count = state.installedShards.length + state.downloadedAssets.length;
  el.shardsBadge.textContent = String(count);
  el.shardsBadge.classList.toggle('hidden', count === 0);

  el.shardsInstalledList.innerHTML = '';
  for (const s of state.installedShards) {
    const pill = document.createElement('div');
    pill.className = 'shard-installed-pill';
    pill.innerHTML = `
      <strong>${s.name}</strong>
      <span class="shard-ref">${s.repo}@${s.ref}</span>
      <span>(${s.fileCount} files${s.fromCache ? ', cached' : ''})</span>
    `;
    el.shardsInstalledList.appendChild(pill);
  }
  for (const a of state.downloadedAssets) {
    const pill = document.createElement('div');
    pill.className = 'shard-installed-pill';
    const kb = (a.byteLength / 1024).toFixed(0);
    pill.innerHTML = `
      <strong>${a.path}</strong>
      <span class="shard-ref">asset</span>
      <span>(${kb} KB${a.fromCache ? ', cached' : ''})</span>
    `;
    el.shardsInstalledList.appendChild(pill);
  }
  updateStatsSidebarMetrics();
}

function addQuickShardToManifest(item) {
  let yml = state.files['shard.yml'] || `name: wavellite_app\nversion: 0.1.0\n\ndependencies:\n`;
  if (!/^dependencies\s*:/m.test(yml)) {
    yml = yml.replace(/\s*$/, '\n\ndependencies:\n');
  }
  const depRegex = new RegExp(`^\\s+${item.name}\\s*:`, 'm');
  if (!depRegex.test(yml)) {
    let block = `  ${item.name}:\n    github: ${item.github}\n`;
    if (item.version) block += `    version: ${item.version}\n`;
    else if (item.branch) block += `    branch: ${item.branch}\n`;
    yml = yml.replace(/^dependencies\s*:\s*$/m, `dependencies:\n${block.trimEnd()}`);
  }
  if (item.name === 'raylib-cr') {
    state.features.framebuffer = true;
    yml = updateShardYmlWavelliteFeatures(yml, state.features);
    applyProgramFeaturesUI();
  }
  state.files['shard.yml'] = yml;
  state.syncedShardYml = null;
  selectFileTab('shard.yml');
  saveWorkspaceToLocal();
}

async function syncWorkspaceShards({ forceRefresh = false } = {}) {
  const yml = state.files['shard.yml'];
  if (!yml || !yml.trim()) {
    state.mountedShardFiles = {};
    state.mountedAssetFiles = {};
    state.installedShards = [];
    state.downloadedAssets = [];
    state.syncedShardYml = '';
    renderInstalledShards();
    el.shardsStatusLine.textContent = 'No shard.yml present in workspace.';
    return true;
  }

  const wvCfg = parseShardYmlWavelliteConfig(yml);
  if (wvCfg.hasFeatures) {
    for (const key of ['framebuffer', 'output', 'network', 'input']) {
      if (wvCfg.features[key] !== undefined) {
        state.features[key] = Boolean(wvCfg.features[key]);
      }
    }
    applyProgramFeaturesUI();
  }

  let deps = [];
  try {
    deps = parseShardYmlDependencies(yml);
  } catch (err) {
    el.shardsStatusLine.textContent = err.message || String(err);
    writeTerminal(`\n[Shards Error] ${err.message || err}\n`, 'stderr');
    return false;
  }

  if (deps.length === 0 && wvCfg.assets.length === 0) {
    state.mountedShardFiles = {};
    state.mountedAssetFiles = {};
    state.installedShards = [];
    state.downloadedAssets = [];
    state.syncedShardYml = yml;
    renderInstalledShards();
    el.shardsStatusLine.textContent = 'No runtime dependencies or assets declared in shard.yml.';
    return true;
  }

  const prevBusy = state.busyMode;
  if (!prevBusy) setBusy('shards');
  syncRuntimeStatusUI();
  el.progressStrip.classList.remove('hidden');
  el.progressBarFill.style.width = '35%';

  try {
    const res = deps.length > 0
      ? await resolveAndFetchShards(yml, {
          forceRefresh,
          onProgress: (msg) => {
            el.progressStageLabel.textContent = `[Shards] ${msg}`;
            el.shardsStatusLine.textContent = msg;
          },
        })
      : { files: {}, installed: [] };

    const assetRes = wvCfg.assets.length > 0
      ? await resolveAndFetchWorkspaceAssets(wvCfg.assets, {
          forceRefresh,
          onProgress: (msg) => {
            el.progressStageLabel.textContent = `[Assets] ${msg}`;
            el.shardsStatusLine.textContent = msg;
          },
        })
      : { files: {}, downloaded: [] };

    state.mountedShardFiles = res.files;
    state.mountedAssetFiles = assetRes.files;
    state.installedShards = res.installed;
    state.downloadedAssets = assetRes.downloaded;
    state.syncedShardYml = yml;
    renderInstalledShards();

    if (res.installed.some((s) => s.name === 'raylib-cr') && !wvCfg.hasFeatures && !state.features.framebuffer) {
      state.features.framebuffer = true;
      applyProgramFeaturesUI();
    }

    const assetInfo = assetRes.downloaded.length > 0 ? ` + ${assetRes.downloaded.length} binary asset(s)` : '';
    const summary = `Synced ${res.installed.length} shard(s) (${Object.keys(res.files).length} source files mounted in lib/)${assetInfo}.`;
    el.shardsStatusLine.textContent = summary;
    appendCompilerLog(summary);
    return true;
  } catch (err) {
    const msg = err && err.message ? err.message : String(err);
    el.shardsStatusLine.textContent = `Error: ${msg}`;
    appendCompilerLog(`Shard/Asset Error: ${msg}`);
    writeTerminal(`\n[Shards Error] ${msg}\n`, 'stderr');
    return false;
  } finally {
    if (!prevBusy && state.busyMode === 'shards') {
      setBusy(null);
      el.progressStrip.classList.add('hidden');
      if (state.compilerReady) setStatus('ready', 'Ready');
      el.runExitBadge.className = 'exit-badge exit-idle';
      el.runExitBadge.textContent = 'Idle';
    }
  }
}

function initShardsDrawer() {
  for (const item of QUICK_ADD_SHARDS) {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'shard-chip';
    chip.textContent = `+ ${item.github}`;
    chip.title = item.desc;
    chip.addEventListener('click', () => addQuickShardToManifest(item));
    el.shardsQuickChips.appendChild(chip);
  }

  for (const fChip of el.featureSwitchChips) {
    fChip.addEventListener('click', () => {
      const feat = fChip.dataset.feature;
      setProgramFeature(feat, !state.features[feat], { syncShardYml: true });
    });
  }

  if (el.btnSandboxFeaturesShortcut) {
    el.btnSandboxFeaturesShortcut.addEventListener('click', () => {
      el.shardsDrawer.classList.remove('hidden');
    });
  }

  el.btnShards.addEventListener('click', () => {
    el.shardsDrawer.classList.toggle('hidden');
  });
  el.btnCloseShards.addEventListener('click', () => {
    el.shardsDrawer.classList.add('hidden');
  });
  el.btnOpenShardYml.addEventListener('click', () => {
    if (!('shard.yml' in state.files)) {
      state.files['shard.yml'] = updateShardYmlWavelliteFeatures(DEFAULT_SHARD_YML, state.features);
    }
    selectFileTab('shard.yml');
  });
  el.btnSyncShards.addEventListener('click', () => {
    syncWorkspaceShards({ forceRefresh: true });
  });
  el.btnClearShards.addEventListener('click', async () => {
    await clearShardsCache();
    state.mountedShardFiles = {};
    state.mountedAssetFiles = {};
    state.installedShards = [];
    state.downloadedAssets = [];
    state.syncedShardYml = null;
    renderInstalledShards();
    el.shardsStatusLine.textContent = 'Cleared IndexedDB shards & assets cache.';
  });
}

// -----------------------------------------------------------------------------
// Hybrid Network Inspector (`netSab` Packet Ring + HTTP / WS / TCP / UDP UI)
// -----------------------------------------------------------------------------
function pushNetPacket(pktType, id, payloadBytes) {
  if (!activeNetCtrl || !activeNetRing) {
    throw new Error('SharedArrayBuffer cross-origin isolation is required for live Network Inspector traffic.');
  }
  const bytes = payloadBytes instanceof Uint8Array ? payloadBytes : utf8Encoder.encode(String(payloadBytes || ''));
  const totalLen = 10 + bytes.length;
  const wPos = Atomics.load(activeNetCtrl, NET_WRITE_POS);
  const rPos = Atomics.load(activeNetCtrl, NET_READ_POS);
  if (NET_RING_SIZE - (wPos - rPos) < totalLen) {
    throw new Error('Virtual network packet ring buffer is full.');
  }

  const hdr = new Uint8Array(10);
  const dv = new DataView(hdr.buffer);
  dv.setUint16(0, pktType & 0xffff, true);
  dv.setUint32(2, id >>> 0, true);
  dv.setUint32(6, bytes.length >>> 0, true);

  for (let i = 0; i < 10; i++) {
    activeNetRing[(wPos + i) % NET_RING_SIZE] = hdr[i];
  }
  const bodyStart = wPos + 10;
  for (let i = 0; i < bytes.length; i++) {
    activeNetRing[(bodyStart + i) % NET_RING_SIZE] = bytes[i];
  }

  Atomics.store(activeNetCtrl, NET_WRITE_POS, wPos + totalLen);
  Atomics.add(activeNetCtrl, NET_SEQ, 1);
  Atomics.notify(activeNetCtrl, NET_SEQ);

  // Also wake `ptyCtrl` so `wavellite_wait_ms` wakes immediately in <0.1 ms
  if (activePtyCtrl) {
    Atomics.add(activePtyCtrl, PTY_SEQ, 1);
    Atomics.notify(activePtyCtrl, PTY_SEQ);
  }
}

function selectVirtualPort(info, jumpToNetwork = false) {
  if (!info) return;
  const key = info.key || `${info.proto}:${info.port}`;
  state.selectedNetPortKey = key;
  el.netHttpPort.value = String(info.port);
  el.netStreamPort.value = String(info.port);
  if (info.proto === 'udp') {
    setNetworkMode('udp');
  } else if (info.proto === 'tcp' && state.netMode === 'udp') {
    setNetworkMode('http');
  }
  renderListeningPorts();
  if (jumpToNetwork) {
    switchOutputPanel('network');
  }
}

function renderListeningPorts() {
  const liveCount = state.listeningPorts.size;
  el.netBadge.textContent = String(liveCount);
  el.netBadge.classList.toggle('hidden', liveCount === 0);

  if (el.terminalPortsStrip && el.terminalPortsList) {
    const wasHidden = el.terminalPortsStrip.classList.contains('hidden');
    const shouldHide = liveCount === 0;
    el.terminalPortsStrip.classList.toggle('hidden', shouldHide);
    el.terminalPortsList.innerHTML = '';

    if (liveCount > 0) {
      for (const info of state.listeningPorts.values()) {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'net-port-chip' + (state.selectedNetPortKey === info.key ? ' active' : '');
        chip.title = `Inspect ${info.proto.toUpperCase()} 127.0.0.1:${info.port} in Network tab`;
        chip.innerHTML = `<span class="port-state-dot"></span>${uiSvg('plug')}<span>[ ${info.proto.toUpperCase()} 127.0.0.1:${info.port} ]</span>`;
        chip.addEventListener('click', () => selectVirtualPort(info, true));
        el.terminalPortsList.appendChild(chip);
      }
      const jumpBtn = document.createElement('button');
      jumpBtn.type = 'button';
      jumpBtn.className = 'mini-btn';
      jumpBtn.textContent = '[ OPEN NETWORK TAB ]';
      jumpBtn.addEventListener('click', () => switchOutputPanel('network'));
      el.terminalPortsList.appendChild(jumpBtn);
    }

    if (wasHidden !== shouldHide && !el.panelOutput.classList.contains('hidden') && fitAddon && xterm) {
      requestAnimationFrame(() => {
        try {
          fitAddon.fit();
          syncTerminalSizeToSab();
        } catch (_) {}
      });
    }
  }

  if (liveCount > 0) {
    if (el.netPortsTitle) {
      el.netPortsTitle.textContent = `[ LISTENING VIRTUAL PORTS (${liveCount} LIVE) ]:`;
    }
    el.netPortsList.innerHTML = '';
    for (const info of state.listeningPorts.values()) {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'net-port-chip' + (state.selectedNetPortKey === info.key ? ' active' : '');
      chip.innerHTML = `<span class="port-state-dot"></span>${uiSvg('plug')}<span>[ ${info.proto.toUpperCase()} 127.0.0.1:${info.port} ]</span>`;
      chip.addEventListener('click', () => selectVirtualPort(info, false));
      el.netPortsList.appendChild(chip);
    }
    for (const info of state.runPortHistory.values()) {
      if (state.listeningPorts.has(info.key)) continue;
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'net-port-chip port-closed' + (state.selectedNetPortKey === info.key ? ' active' : '');
      chip.innerHTML = `<span class="port-state-dot"></span>${uiSvg('plug')}<span>[ ${info.proto.toUpperCase()} 127.0.0.1:${info.port} (CLOSED) ]</span>`;
      chip.addEventListener('click', () => selectVirtualPort(info, false));
      el.netPortsList.appendChild(chip);
    }
    return;
  }

  if (state.runPortHistory.size > 0) {
    if (el.netPortsTitle) {
      el.netPortsTitle.textContent = `[ VIRTUAL PORTS (${state.runPortHistory.size} BOUND IN LAST RUN — CLOSED) ]:`;
    }
    el.netPortsList.innerHTML = '';
    for (const info of state.runPortHistory.values()) {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'net-port-chip port-closed' + (state.selectedNetPortKey === info.key ? ' active' : '');
      chip.innerHTML = `<span class="port-state-dot"></span>${uiSvg('plug')}<span>[ ${info.proto.toUpperCase()} 127.0.0.1:${info.port} (CLOSED) ]</span>`;
      chip.addEventListener('click', () => selectVirtualPort(info, false));
      el.netPortsList.appendChild(chip);
    }
    return;
  }

  if (el.netPortsTitle) {
    el.netPortsTitle.textContent = '[ LISTENING VIRTUAL PORTS ]:';
  }
  el.netPortsList.innerHTML =
    '<span class="net-empty-ports">None active (start a <code>TCPServer</code>, <code>HTTP::Server</code>, or <code>UDPSocket</code>)</span>';
}

function setNetworkMode(mode) {
  state.netMode = mode;
  for (const btn of el.netModeBtns) {
    btn.classList.toggle('active', btn.dataset.netMode === mode);
  }
  const isHttp = mode === 'http';
  el.netViewHttp.classList.toggle('hidden', !isHttp);
  el.netViewStream.classList.toggle('hidden', isHttp);
  el.netStreamPath.classList.toggle('hidden', mode !== 'ws');
  el.btnNetStreamConnect.classList.toggle('hidden', mode === 'udp');
  if (mode === 'udp') {
    el.btnNetStreamClose.classList.add('hidden');
  }
}

function decodeChunkedHttpBody(bodyBytes) {
  const out = [];
  let pos = 0;
  while (pos < bodyBytes.length) {
    let lineEnd = -1;
    for (let i = pos; i + 1 < bodyBytes.length; i++) {
      if (bodyBytes[i] === 13 && bodyBytes[i + 1] === 10) {
        lineEnd = i;
        break;
      }
    }
    if (lineEnd < 0) break;
    const hexLine = utf8Decoder.decode(bodyBytes.subarray(pos, lineEnd)).split(';')[0].trim();
    const chunkSize = parseInt(hexLine, 16);
    if (Number.isNaN(chunkSize) || chunkSize <= 0) break;
    const chunkStart = lineEnd + 2;
    const chunkEnd = Math.min(bodyBytes.length, chunkStart + chunkSize);
    for (let i = chunkStart; i < chunkEnd; i++) out.push(bodyBytes[i]);
    pos = chunkEnd + 2;
  }
  return new Uint8Array(out);
}

function parseRawHttpResponse(rawBytes) {
  let sep = -1;
  for (let i = 0; i + 3 < rawBytes.length; i++) {
    if (rawBytes[i] === 13 && rawBytes[i + 1] === 10 && rawBytes[i + 2] === 13 && rawBytes[i + 3] === 10) {
      sep = i;
      break;
    }
  }
  if (sep < 0) {
    return {
      statusLine: 'TCP Response',
      statusCode: 200,
      headersText: '',
      contentType: 'text/plain',
      bodyText: utf8Decoder.decode(rawBytes),
    };
  }
  const headText = utf8Decoder.decode(rawBytes.subarray(0, sep));
  const lines = headText.split('\r\n');
  const statusLine = lines[0] || 'HTTP/1.1 200 OK';
  const m = statusLine.match(/HTTP\/\d+\.\d+\s+(\d+)/);
  const statusCode = m ? parseInt(m[1], 10) : 200;
  let isChunked = false;
  let contentType = 'text/plain';
  for (const hl of lines.slice(1)) {
    const idx = hl.indexOf(':');
    if (idx > 0) {
      const k = hl.slice(0, idx).trim().toLowerCase();
      const v = hl.slice(idx + 1).trim();
      if (k === 'transfer-encoding' && v.toLowerCase().includes('chunked')) isChunked = true;
      if (k === 'content-type') contentType = v;
    }
  }
  let bodySlice = rawBytes.subarray(sep + 4);
  if (isChunked) {
    bodySlice = decodeChunkedHttpBody(bodySlice);
  }
  return {
    statusLine,
    statusCode,
    headersText: lines.slice(1).join('\n'),
    contentType,
    bodyText: utf8Decoder.decode(bodySlice),
  };
}

function sendUiHttpRequest() {
  if (state.busyMode !== 'running') {
    el.netHttpStatus.className = 'exit-badge exit-fail';
    el.netHttpStatus.textContent = 'Not Running';
    el.netHttpOutput.textContent = 'Start your Crystal server with Run before sending requests.';
    return Promise.resolve(null);
  }

  const method = el.netHttpMethod.value || 'GET';
  const port = parseInt(el.netHttpPort.value, 10) || 8080;
  let reqPath = (el.netHttpPath.value || '/').trim();
  if (!reqPath.startsWith('/')) reqPath = '/' + reqPath;
  const bodyStr = el.netHttpBody.value || '';
  const bodyBytes = utf8Encoder.encode(bodyStr);

  let rawReq = `${method} ${reqPath} HTTP/1.1\r\nHost: localhost:${port}\r\nUser-Agent: Wavellite-NetworkInspector/2.0\r\nAccept: */*\r\nConnection: close\r\n`;
  if (bodyBytes.length > 0 || method === 'POST' || method === 'PUT') {
    const trimmed = bodyStr.trim();
    const ctype = (trimmed.startsWith('{') || trimmed.startsWith('[')) ? 'application/json' : 'text/plain; charset=utf-8';
    rawReq += `Content-Type: ${ctype}\r\nContent-Length: ${bodyBytes.length}\r\n`;
  }
  rawReq += '\r\n';
  const headBytes = utf8Encoder.encode(rawReq);

  const openPayload = new Uint8Array(2 + headBytes.length + bodyBytes.length);
  openPayload[0] = port & 0xff;
  openPayload[1] = (port >> 8) & 0xff;
  openPayload.set(headBytes, 2);
  openPayload.set(bodyBytes, 2 + headBytes.length);

  const connId = nextUiConnId++;
  el.netHttpStatus.className = 'exit-badge exit-idle';
  el.netHttpStatus.textContent = `Sending ${method} :${port}${reqPath}…`;

  return new Promise((resolve) => {
    uiHttpSessions.set(connId, {
      chunks: [],
      totalLen: 0,
      resolve,
    });
    try {
      pushNetPacket(1, connId, openPayload); // UI_TCP_OPEN
      pushNetPacket(3, connId, new Uint8Array(0)); // Half-close client write after request
    } catch (err) {
      uiHttpSessions.delete(connId);
      el.netHttpStatus.className = 'exit-badge exit-fail';
      el.netHttpStatus.textContent = 'Error';
      el.netHttpOutput.textContent = err.message || String(err);
      resolve(null);
    }
  });
}

function finalizeUiHttpSession(connId) {
  const sess = uiHttpSessions.get(connId);
  if (!sess) return;
  uiHttpSessions.delete(connId);

  if (sess.totalLen === 0) {
    el.netHttpStatus.className = 'exit-badge exit-fail';
    el.netHttpStatus.textContent = 'Connection Refused / Empty';
    el.netHttpOutput.textContent = 'No response bytes received (check that your server is bound to the selected port).';
    sess.resolve({ statusCode: 0, bodyText: '' });
    return;
  }

  const full = new Uint8Array(sess.totalLen);
  let off = 0;
  for (const c of sess.chunks) {
    full.set(c, off);
    off += c.length;
  }

  const parsed = parseRawHttpResponse(full);
  const ok = parsed.statusCode >= 200 && parsed.statusCode < 400;
  el.netHttpStatus.className = 'exit-badge ' + (ok ? 'exit-ok' : 'exit-fail');
  el.netHttpStatus.textContent = parsed.statusLine;
  el.netHttpOutput.textContent = (parsed.headersText ? parsed.headersText + '\n\n' : '') + parsed.bodyText;
  el.netHtmlPreview.srcdoc = parsed.bodyText;
  sess.resolve(parsed);
}

function buildMaskedWsFrame(opcode, payloadBytes) {
  const len = payloadBytes.length;
  const hdrLen = len < 126 ? 2 : 4;
  const frame = new Uint8Array(hdrLen + 4 + len);
  frame[0] = 0x80 | (opcode & 0x0f);
  if (len < 126) {
    frame[1] = 0x80 | len;
  } else {
    frame[1] = 0x80 | 126;
    frame[2] = (len >> 8) & 0xff;
    frame[3] = len & 0xff;
  }
  const mask = [0x37, 0xfa, 0x21, 0x3d];
  frame.set(mask, hdrLen);
  for (let i = 0; i < len; i++) {
    frame[hdrLen + 4 + i] = payloadBytes[i] ^ mask[i & 3];
  }
  return frame;
}

function appendStreamLog(line) {
  if (el.netStreamLog.textContent === 'Interactive session log…') {
    el.netStreamLog.textContent = '';
  }
  el.netStreamLog.textContent += line + '\n';
  el.netStreamLog.scrollTop = el.netStreamLog.scrollHeight;
}

function connectUiStreamSession() {
  if (state.busyMode !== 'running') {
    appendStreamLog('[Error] Program is not running.');
    return;
  }
  const port = parseInt(el.netStreamPort.value, 10) || 8080;
  const connId = nextUiConnId++;
  const mode = state.netMode;

  if (mode === 'ws') {
    if (!state.listeningPorts.has(`tcp:${port}`)) {
      appendStreamLog(`[WS] Connection refused — no HTTP/WebSocket server listening on localhost:${port}`);
      return;
    }
    let wsPath = (el.netStreamPath.value || '/ws').trim();
    if (!wsPath.startsWith('/')) wsPath = '/' + wsPath;
    const handshake =
      `GET ${wsPath} HTTP/1.1\r\n` +
      `Host: localhost:${port}\r\n` +
      `Upgrade: websocket\r\n` +
      `Connection: Upgrade\r\n` +
      `Sec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==\r\n` +
      `Sec-WebSocket-Version: 13\r\n\r\n`;
    const hsBytes = utf8Encoder.encode(handshake);
    const payload = new Uint8Array(2 + hsBytes.length);
    payload[0] = port & 0xff;
    payload[1] = (port >> 8) & 0xff;
    payload.set(hsBytes, 2);

    activeUiStreamSession = { connId, mode: 'ws', port, upgraded: false, buf: [], pendingSends: [] };
    pushNetPacket(1, connId, payload);
    appendStreamLog(`[WS] Connecting to ws://localhost:${port}${wsPath}…`);
  } else if (mode === 'tcp') {
    if (!state.listeningPorts.has(`tcp:${port}`)) {
      appendStreamLog(`[TCP] Connection refused — no TCPServer listening on 127.0.0.1:${port}`);
      return;
    }
    const payload = new Uint8Array(2);
    payload[0] = port & 0xff;
    payload[1] = (port >> 8) & 0xff;
    activeUiStreamSession = { connId, mode: 'tcp', port };
    pushNetPacket(1, connId, payload);
    appendStreamLog(`[TCP] Connected to 127.0.0.1:${port}`);
  }

  el.btnNetStreamConnect.classList.add('hidden');
  el.btnNetStreamClose.classList.remove('hidden');
}

function sendUiStreamPayload() {
  if (state.busyMode !== 'running') {
    appendStreamLog('[Error] Program is not running.');
    return;
  }
  const msg = el.netStreamPayload.value || '';
  if (state.netMode === 'udp') {
    const dstPort = parseInt(el.netStreamPort.value, 10) || 9002;
    if (!state.listeningPorts.has(`udp:${dstPort}`)) {
      appendStreamLog(`[UDP] Dropped — no UDPSocket bound on 127.0.0.1:${dstPort}`);
      return;
    }
    const srcPort = 54321;
    const dataBytes = utf8Encoder.encode(msg);
    const pkt = new Uint8Array(4 + dataBytes.length);
    pkt[0] = dstPort & 0xff;
    pkt[1] = (dstPort >> 8) & 0xff;
    pkt[2] = srcPort & 0xff;
    pkt[3] = (srcPort >> 8) & 0xff;
    pkt.set(dataBytes, 4);
    const connId = nextUiConnId++;
    activeUiStreamSession = { connId, mode: 'udp', port: dstPort };
    pushNetPacket(4, connId, pkt);
    appendStreamLog(`→ [UDP :${dstPort}] ${msg}`);
    el.netStreamPayload.value = '';
    return;
  }

  if (!activeUiStreamSession) {
    connectUiStreamSession();
  }
  if (!activeUiStreamSession) return;

  if (activeUiStreamSession.mode === 'ws') {
    if (!activeUiStreamSession.upgraded) {
      activeUiStreamSession.pendingSends.push(msg);
      appendStreamLog(`→ [WS queued] ${msg}`);
    } else {
      const frame = buildMaskedWsFrame(1, utf8Encoder.encode(msg));
      pushNetPacket(2, activeUiStreamSession.connId, frame);
      appendStreamLog(`→ [WS] ${msg}`);
    }
  } else {
    pushNetPacket(2, activeUiStreamSession.connId, utf8Encoder.encode(msg + '\n'));
    appendStreamLog(`→ [TCP] ${msg}`);
  }
  el.netStreamPayload.value = '';
}

function handleUiStreamIncoming(connId, proto, bytes) {
  if (uiHttpSessions.has(connId)) {
    const sess = uiHttpSessions.get(connId);
    sess.chunks.push(bytes);
    sess.totalLen += bytes.length;
    return;
  }
  if (!activeUiStreamSession || activeUiStreamSession.connId !== connId) return;

  if (proto === 'udp' || activeUiStreamSession.mode === 'udp') {
    appendStreamLog(`← [UDP] ${utf8Decoder.decode(bytes)}`);
    return;
  }

  if (activeUiStreamSession.mode === 'tcp') {
    appendStreamLog(`← [TCP] ${utf8Decoder.decode(bytes).replace(/\r?\n$/, '')}`);
    return;
  }

  // WebSocket frame stream
  for (let i = 0; i < bytes.length; i++) activeUiStreamSession.buf.push(bytes[i]);
  const arr = activeUiStreamSession.buf;

  if (!activeUiStreamSession.upgraded) {
    const txt = utf8Decoder.decode(new Uint8Array(arr));
    const sepIdx = txt.indexOf('\r\n\r\n');
    if (sepIdx >= 0) {
      const byteSep = utf8Encoder.encode(txt.slice(0, sepIdx + 4)).length;
      arr.splice(0, byteSep);
      activeUiStreamSession.upgraded = true;
      appendStreamLog('[WS] 101 Switching Protocols (Connected)');
      if (Array.isArray(activeUiStreamSession.pendingSends) && activeUiStreamSession.pendingSends.length > 0) {
        const queued = activeUiStreamSession.pendingSends.splice(0);
        for (const qMsg of queued) {
          const frame = buildMaskedWsFrame(1, utf8Encoder.encode(qMsg));
          pushNetPacket(2, activeUiStreamSession.connId, frame);
          appendStreamLog(`→ [WS] ${qMsg}`);
        }
      }
    } else {
      return;
    }
  }

  while (arr.length >= 2) {
    const opcode = arr[0] & 0x0f;
    let len = arr[1] & 0x7f;
    let hdr = 2;
    if (len === 126) {
      if (arr.length < 4) break;
      len = (arr[2] << 8) | arr[3];
      hdr = 4;
    }
    if (arr.length < hdr + len) break;
    const payload = new Uint8Array(arr.slice(hdr, hdr + len));
    arr.splice(0, hdr + len);
    if (opcode === 1 || opcode === 2) {
      appendStreamLog(`← [WS] ${utf8Decoder.decode(payload)}`);
    } else if (opcode === 8) {
      appendStreamLog('[WS] Server closed WebSocket');
    }
  }
}

function closeActiveUiStream() {
  if (activeUiStreamSession) {
    try {
      if (activeUiStreamSession.mode === 'ws') {
        pushNetPacket(2, activeUiStreamSession.connId, buildMaskedWsFrame(8, new Uint8Array(0)));
      }
      pushNetPacket(3, activeUiStreamSession.connId, new Uint8Array(0));
    } catch (_) {}
    appendStreamLog('[Disconnected]');
    activeUiStreamSession = null;
  }
  el.btnNetStreamClose.classList.add('hidden');
  if (state.netMode !== 'udp') el.btnNetStreamConnect.classList.remove('hidden');
}

function closeAllExternalWebSockets() {
  for (const ws of externalWebSockets.values()) {
    try { ws.close(); } catch (_) {}
  }
  externalWebSockets.clear();
}

function initNetworkPanel() {
  for (const btn of el.netModeBtns) {
    btn.addEventListener('click', () => setNetworkMode(btn.dataset.netMode));
  }
  el.btnNetHttpSend.addEventListener('click', () => sendUiHttpRequest());
  el.btnNetTabRaw.addEventListener('click', () => {
    el.btnNetTabRaw.classList.add('active');
    el.btnNetTabPreview.classList.remove('active');
    el.netHttpOutput.classList.remove('hidden');
    el.netHtmlPreview.classList.add('hidden');
  });
  el.btnNetTabPreview.addEventListener('click', () => {
    el.btnNetTabPreview.classList.add('active');
    el.btnNetTabRaw.classList.remove('active');
    el.netHtmlPreview.classList.remove('hidden');
    el.netHttpOutput.classList.add('hidden');
  });
  el.btnNetStreamConnect.addEventListener('click', connectUiStreamSession);
  el.btnNetStreamClose.addEventListener('click', closeActiveUiStream);
  el.btnNetStreamSend.addEventListener('click', sendUiStreamPayload);
  el.netStreamPayload.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter') sendUiStreamPayload();
  });
}

// -----------------------------------------------------------------------------
// Editor File Tabs & Diagnostics
// -----------------------------------------------------------------------------
function renderFileTabs() {
  el.fileTabs.innerHTML = '';
  const names = Object.keys(state.files);
  for (const name of names) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.role = 'tab';
    btn.className = 'file-tab' + (name === state.activeFile ? ' active' : '');
    const iconHtml = name === 'shard.yml' ? uiSvg('box-archive') : uiSvg('file');
    const iconSpan = document.createElement('span');
    iconSpan.className = 'btn-svg-wrap';
    iconSpan.innerHTML = iconHtml;
    btn.appendChild(iconSpan);
    const label = document.createElement('span');
    label.textContent = name;
    btn.appendChild(label);

    if (name !== state.entry && names.length > 1) {
      const closeSpan = document.createElement('span');
      closeSpan.className = 'file-tab-close';
      closeSpan.textContent = '×';
      closeSpan.title = `Remove ${name}`;
      closeSpan.addEventListener('click', (ev) => {
        ev.stopPropagation();
        delete state.files[name];
        if (name === 'shard.yml') {
          state.mountedShardFiles = {};
          state.installedShards = [];
          state.syncedShardYml = null;
          renderInstalledShards();
        }
        if (state.activeFile === name) {
          selectFileTab(state.entry);
        } else {
          renderFileTabs();
        }
        saveWorkspaceToLocal();
      });
      btn.appendChild(closeSpan);
    }

    btn.addEventListener('click', () => selectFileTab(name));
    el.fileTabs.appendChild(btn);
  }
  el.entryIndicator.textContent = `Entry: ${state.entry}`;
  updateHeaderPrompt();
}

function selectFileTab(name) {
  if (!(name in state.files)) return;
  state.activeFile = name;
  renderFileTabs();
  if (editorView) {
    suppressEditorSync = true;
    editorView.dispatch({
      changes: { from: 0, to: editorView.state.doc.length, insert: state.files[name] },
      effects: langCompartment.reconfigure(langExtensionForFile(name)),
    });
    suppressEditorSync = false;
    applyDiagnosticsToEditor();
  }
  saveWorkspaceToLocal();
}

function normalizeDiagFile(rawFile) {
  if (!rawFile) return state.entry;
  const norm = rawFile.replace(/\\/g, '/');
  const prefix = '/work/project/';
  if (norm.startsWith(prefix)) return norm.slice(prefix.length);
  for (const key of Object.keys(state.files)) {
    if (norm.endsWith('/' + key) || norm === key) return key;
  }
  return norm;
}

function applyDiagnosticsToEditor() {
  if (!editorView) return;
  const cmDiags = [];
  const doc = editorView.state.doc;
  for (const d of state.diagnostics) {
    const file = normalizeDiagFile(d.file);
    if (file !== state.activeFile) continue;
    const lineNum = Math.max(1, Math.min(doc.lines, d.line || 1));
    const lineInfo = doc.line(lineNum);
    const colOffset = Math.max(0, (d.column || 1) - 1);
    const from = Math.min(lineInfo.to, lineInfo.from + colOffset);
    const to = Math.min(
      lineInfo.to,
      Math.max(from + (d.size || 1), from === lineInfo.to ? Math.max(lineInfo.from, from - 1) : from + 1)
    );
    cmDiags.push({
      from: Math.min(from, to),
      to: Math.max(from, to),
      severity: d.severity === 'warning' ? 'warning' : 'error',
      message: d.message || 'Compilation error',
    });
  }
  editorView.dispatch(setDiagnostics(editorView.state, cmDiags));
}

function renderDiagnosticsPanel() {
  const count = state.diagnostics.length;
  el.diagBadge.textContent = String(count);
  el.diagBadge.classList.toggle('hidden', count === 0);
  if (el.statsSidebarTab) {
    el.statsSidebarTab.classList.toggle('has-errors', count > 0);
  }

  if (count === 0) {
    el.diagnosticsList.innerHTML = '<div class="empty-state">No compiler errors or warnings.</div>';
    return;
  }

  el.diagnosticsList.innerHTML = '';
  for (const d of state.diagnostics) {
    const file = normalizeDiagFile(d.file);
    const card = document.createElement('div');
    card.className = 'diag-card' + (d.severity === 'warning' ? ' diag-warning' : '');

    const hdr = document.createElement('div');
    hdr.className = 'diag-header';

    const locBtn = document.createElement('button');
    locBtn.type = 'button';
    locBtn.className = 'diag-loc-btn';
    locBtn.textContent = `${file}:${d.line || 1}:${d.column || 1}`;
    locBtn.addEventListener('click', () => {
      if (file in state.files) {
        selectFileTab(file);
        const lineNum = Math.max(1, Math.min(editorView.state.doc.lines, d.line || 1));
        const lineInfo = editorView.state.doc.line(lineNum);
        const pos = Math.min(lineInfo.to, lineInfo.from + Math.max(0, (d.column || 1) - 1));
        editorView.dispatch({
          selection: { anchor: pos },
          effects: EditorView.scrollIntoView(pos, { y: 'center' }),
        });
        editorView.focus();
      }
    });

    const sevSpan = document.createElement('span');
    sevSpan.textContent = (d.severity || 'error').toUpperCase();
    sevSpan.style.fontWeight = '700';
    sevSpan.style.fontSize = '11px';

    hdr.appendChild(locBtn);
    hdr.appendChild(sevSpan);

    const pre = document.createElement('pre');
    pre.className = 'diag-pre';
    pre.textContent = d.formatted || d.message || 'Error';

    card.appendChild(hdr);
    card.appendChild(pre);
    el.diagnosticsList.appendChild(card);
  }
}

function renderStagesPanel() {
  el.stagesList.innerHTML = '';
  for (const [idx, info] of state.stages.entries()) {
    const row = document.createElement('div');
    row.className = 'stage-row';
    row.innerHTML = `
      <span class="stage-idx">#${idx}</span>
      <span>${info.cleanName}</span>
      <span class="stage-time">${info.elapsedMs >= 0 ? info.elapsedMs.toFixed(1) + ' ms' : 'running…'}</span>
      <span class="stage-heap">${info.heapMb.toFixed(1)} MB</span>
    `;
    el.stagesList.appendChild(row);
  }
}

// -----------------------------------------------------------------------------
// Compiler & Runner WebAssembly Workers
// -----------------------------------------------------------------------------
let compilerBootRetried = false;
let compilerBootFailed = false;

function handleCompilerWorkerFailure(errMessage) {
  if (window.__wavelliteReloading) return;

  if (!compilerBootRetried && !state.busyMode) {
    compilerBootRetried = true;
    try {
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.getRegistration().then((r) => {
          try { if (r) r.update(); } catch (_) {}
        }).catch(() => {});
      }
    } catch (_) {}
    if (compilerWorker) {
      try { compilerWorker.terminate(); } catch (_) {}
      compilerWorker = null;
    }
    state.compilerReady = false;
    setStatus('booting', 'Reconnecting WASM compiler…');
    setTimeout(() => {
      if (!window.__wavelliteReloading) {
        ensureCompilerWorker();
      }
    }, 500);
    return;
  }

  compilerBootFailed = true;
  if (state.busyMode === 'compiling' || state.busyMode === 'formatting') {
    setBusy(null);
  }
  setStatus('error', 'Compiler boot failed');
  el.progressStrip.classList.add('hidden');
  writeTerminal(`\r\n[Compiler Boot Error] ${errMessage} (click [ RUN ] to retry)\r\n`, 'stderr');
}

function ensureCompilerWorker() {
  if (compilerWorker && compilerBootFailed) {
    try { compilerWorker.terminate(); } catch (_) {}
    compilerWorker = null;
    compilerBootFailed = false;
  }
  if (compilerWorker) return compilerWorker;
  compilerWorker = new Worker('./js/wavellite_compiler.worker.js');
  state.compilerReady = false;
  compilerBootFailed = false;

  compilerWorker.onerror = (errEv) => {
    const detail = (errEv && errEv.message) ? errEv.message : 'Failed loading compiler Web Worker script';
    handleCompilerWorkerFailure(detail);
  };

  compilerWorker.onmessage = (e) => {
    const msg = e.data || {};
    if (msg.type === 'boot-status') {
      if (window.__wavelliteReloading) return;
      if (!state.busyMode || !state.compilerReady) {
        setStatus('booting', msg.text);
      }
      el.progressStrip.classList.remove('hidden');
      el.progressStageLabel.textContent = msg.text;
      el.progressHeapLabel.textContent = `${msg.percent || 0}%`;
      el.progressBarFill.style.width = `${msg.percent || 0}%`;
    } else if (msg.type === 'boot-error') {
      handleCompilerWorkerFailure(msg.message || 'Unknown boot error');
    } else if (msg.type === 'ready') {
      state.compilerReady = true;
      compilerBootFailed = false;
      compilerBootRetried = false;
      if (msg.versionBanner) {
        el.versionLabel.textContent = msg.versionBanner;
        appendCompilerLog(`Compiler initialized: ${msg.versionBanner}${msg.fromCache ? ' (CacheStorage hit)' : ''}`);
      }
      if (!state.busyMode) {
        el.progressStrip.classList.add('hidden');
        setStatus('ready', msg.fromCache ? 'Ready (Cached WASM)' : 'Ready');
      } else {
        syncRuntimeStatusUI();
      }
    } else if (msg.type === 'progress') {
      if (msg.requestId && msg.requestId !== state.activeRequestId) return;
      const rawName = msg.stageName || '';
      const parts = rawName.split('|');
      const baseName = parts[0] || 'Compiling';
      let detail = '';
      for (const p of parts.slice(1)) {
        if (p.startsWith('detail=')) detail = p.slice(7);
      }
      const label = detail ? `${baseName} — ${detail}` : baseName;
      const pct = msg.totalStages > 0 ? Math.min(100, Math.round((msg.stageIdx / msg.totalStages) * 100)) : 50;

      el.progressStrip.classList.remove('hidden');
      el.progressStageLabel.textContent = `[${msg.stageIdx}/${msg.totalStages}] ${label}`;
      el.progressHeapLabel.textContent = `${(msg.heapMb || 0).toFixed(1)} MB WASM`;
      el.progressBarFill.style.width = `${pct}%`;

      if ((msg.heapMb || 0) > state.peakHeapMb) {
        state.peakHeapMb = msg.heapMb || 0;
      }
      const prev = state.stages.get(msg.stageIdx);
      state.stages.set(msg.stageIdx, {
        cleanName: baseName,
        elapsedMs: msg.elapsedMs >= 0 ? msg.elapsedMs : prev ? prev.elapsedMs : -1,
        heapMb: msg.heapMb || 0,
      });
      renderStagesPanel();
      updateStatsSidebarMetrics();
    } else if (msg.type === 'diag') {
      if (msg.requestId && msg.requestId !== state.activeRequestId) return;
      try {
        const d = JSON.parse(msg.diagJson);
        state.diagnostics.push(d);
        renderDiagnosticsPanel();
        applyDiagnosticsToEditor();
      } catch (_) {}
    } else if (msg.type === 'format-done') {
      if (msg.requestId !== state.activeRequestId) return;
      setBusy(null);
      setStatus('ready', 'Ready');
      const res = msg.result || {};
      if (res.ok && typeof res.formatted === 'string') {
        state.diagnostics = [];
        renderDiagnosticsPanel();
        applyDiagnosticsToEditor();
        if (res.formatted !== editorView.state.doc.toString()) {
          const cursor = Math.min(res.formatted.length, editorView.state.selection.main.head);
          editorView.dispatch({
            changes: { from: 0, to: editorView.state.doc.length, insert: res.formatted },
            selection: { anchor: cursor },
          });
        }
      } else {
        state.diagnostics = [
          {
            severity: 'error',
            file: state.activeFile,
            line: res.line || 1,
            column: res.column || 1,
            size: res.size || 1,
            message: res.message || 'Syntax error during format',
            formatted: res.message || 'Syntax error during format',
          },
        ];
        renderDiagnosticsPanel();
        applyDiagnosticsToEditor();
        switchOutputPanel('diagnostics');
      }
    } else if (msg.type === 'build-done') {
      if (msg.requestId !== state.activeRequestId) return;
      el.progressStrip.classList.add('hidden');
      const compileMs = msg.compileMs || 0;

      if (msg.exitCode === 0 && msg.wasmBytes) {
        const kbNum = msg.wasmBytes.byteLength / 1024;
        const kb = kbNum.toFixed(1);
        state.lastCompileMs = compileMs;
        state.lastWasmKb = kbNum;
        const shardCount = state.installedShards.length;
        const summary = `Compiled ${Object.keys(state.files).length} workspace file(s)${shardCount ? ` + ${shardCount} shard(s)` : ''} -> ${kb} KB Asyncify WebAssembly side module in ${(compileMs / 1000).toFixed(2)}s.`;
        el.stagesSummary.textContent = summary;
        appendCompilerLog(summary);
        updateStatsSidebarMetrics();
        executeCompiledWasm(msg.requestId, msg.wasmBytes, compileMs);
      } else if (msg.exitCode === 130) {
        setBusy(null);
        setStatus('ready', 'Cancelled');
        el.runExitBadge.className = 'exit-badge exit-fail';
        el.runExitBadge.textContent = 'Cancelled';
        appendCompilerLog('Compilation cancelled by user.');
        updateStatsSidebarMetrics();
        writeTerminal('\r\n[Compilation cancelled]\r\n', 'sys');
      } else {
        state.lastCompileMs = compileMs;
        setBusy(null);
        setStatus('error', 'Compile Error');
        el.runExitBadge.className = 'exit-badge exit-fail';
        el.runExitBadge.textContent = `Compile Exit ${msg.exitCode}`;
        el.runMetricsLabel.textContent = `Compile failed in ${(compileMs / 1000).toFixed(2)}s`;
        appendCompilerLog(`Compilation failed (exit ${msg.exitCode}) in ${(compileMs / 1000).toFixed(2)}s (${state.diagnostics.length} diagnostic(s)).`);
        updateStatsSidebarMetrics();
        for (const d of state.diagnostics) {
          writeTerminal((d.formatted || d.message) + '\n', 'stderr');
        }
        if (state.diagnostics.length > 0 && state.features.output) {
          switchOutputPanel('output', { autoEnableFeature: false });
        } else if (state.diagnostics.length > 0) {
          setStatsSidebarOpen(true);
        }
      }
    }
  };

  compilerWorker.postMessage({ cmd: 'init', cancelBuffer });
  return compilerWorker;
}

function parseArgvString(raw) {
  if (!raw || !raw.trim()) return [];
  const args = [];
  const re = /"([^"\\]*(?:\\.[^"\\]*)*)"|'([^'\\]*(?:\\.[^'\\]*)*)'|(\S+)/g;
  let m;
  while ((m = re.exec(raw)) !== null) {
    args.push(m[1] !== undefined ? m[1] : m[2] !== undefined ? m[2] : m[3]);
  }
  return args;
}

function cleanupRunState({ preservePortHistory = false } = {}) {
  closeAllExternalWebSockets();
  for (const connId of Array.from(uiHttpSessions.keys())) {
    finalizeUiHttpSession(connId);
  }
  activeUiStreamSession = null;
  el.btnNetStreamClose.classList.add('hidden');
  if (state.netMode !== 'udp') el.btnNetStreamConnect.classList.remove('hidden');
  state.listeningPorts.clear();
  if (!preservePortHistory) {
    state.runPortHistory.clear();
    state.selectedNetPortKey = null;
  } else {
    for (const entry of state.runPortHistory.values()) {
      entry.open = false;
    }
  }
  renderListeningPorts();
  state.fbActive = false;
  state.fbFps = 0;
  state.fbWantsPointerLock = false;
  if (document.pointerLockElement === el.fbCanvas && document.exitPointerLock) {
    try { document.exitPointerLock(); } catch (_) {}
  }
  updateFramebufferBadges();
  activePtySab = null;
  activePtyCtrl = null;
  activePtyRing = null;
  activeNetSab = null;
  activeNetCtrl = null;
  activeNetRing = null;
  activeFbSab = null;
  activeFbCtrl = null;
  activeFbKeyDown = null;
  if (activeAudioCtrl) {
    lastAudioCtrl = activeAudioCtrl;
  }
  activeAudioSab = null;
  activeAudioCtrl = null;
  syncFbAudioButtonUI();
}

function executeCompiledWasm(requestId, wasmArrayBuffer, compileMs) {
  if (runnerWorker) {
    try { runnerWorker.terminate(); } catch (_) {}
    runnerWorker = null;
  }
  state.ptyWaitingInput = false;
  state.lastRunHadFiberError = false;
  cleanupRunState({ preservePortHistory: false });
  lastAudioCtrl = null;
  fbFallbackPushedFrames = 0;
  fbFallbackConsumedFrames = 0;
  fbFallbackPeakQ15 = 0;

  if (fitAddon && xterm && !el.panelOutput.classList.contains('hidden')) {
    try { fitAddon.fit(); } catch (_) {}
  }

  if (canUseSab()) {
    activePtySab = new SharedArrayBuffer(PTY_RING_OFFSET + PTY_RING_SIZE);
    activePtyCtrl = new Int32Array(activePtySab, 0, 16);
    activePtyRing = new Uint8Array(activePtySab, PTY_RING_OFFSET, PTY_RING_SIZE);
    Atomics.store(activePtyCtrl, PTY_RAW_MODE, 0);
    Atomics.store(activePtyCtrl, PTY_ECHO_MODE, 1);
    Atomics.store(activePtyCtrl, PTY_COLS, state.ptyCols || 80);
    Atomics.store(activePtyCtrl, PTY_ROWS, state.ptyRows || 24);
    Atomics.store(activePtyCtrl, PTY_EOF_FLAG, state.stdin ? 1 : 0);

    activeNetSab = new SharedArrayBuffer(NET_RING_OFFSET + NET_RING_SIZE);
    activeNetCtrl = new Int32Array(activeNetSab, 0, 16);
    activeNetRing = new Uint8Array(activeNetSab, NET_RING_OFFSET, NET_RING_SIZE);

    activeFbSab = new SharedArrayBuffer(FB_SAB_BYTES);
    activeFbCtrl = new Int32Array(activeFbSab, 0, 256);
    activeFbKeyDown = new Uint8Array(activeFbSab, FB_KEYDOWN_BYTE_OFFSET, 512);
    Atomics.store(activeFbCtrl, FB_FOCUSED, 1);

    activeAudioSab = new SharedArrayBuffer(AUDIO_SAB_BYTES);
    activeAudioCtrl = new Int32Array(activeAudioSab, 0, 16);
    Atomics.store(activeAudioCtrl, AUDIO_SAMPLE_RATE, 44100);
    if (fbAudioWorkletFailed) {
      Atomics.store(activeAudioCtrl, AUDIO_FALLBACK_MODE, 1);
    }
    ensureFbAudioContext(44100);
    attachAudioSabToWorklet();
  }

  state.fbFramesRendered = 0;
  setBusy('running');
  syncRuntimeStatusUI();
  el.runMetricsLabel.textContent = `Compiled in ${(compileMs / 1000).toFixed(2)}s`;
  if (state.activePanel === 'framebuffer' && el.fbCanvas) {
    el.fbCanvas.focus();
  } else if (xterm) {
    xterm.focus();
  }

  runnerWorker = new Worker('./js/wavellite_runner.worker.js');
  runnerWorker.onmessage = (e) => {
    const msg = e.data || {};
    if (msg.requestId !== state.activeRequestId) return;

    if (msg.type === 'stdout') {
      writeTerminal(msg.text, 'stdout');
    } else if (msg.type === 'stderr') {
      if (msg.text && msg.text.includes('Unhandled exception in spawn:')) {
        state.lastRunHadFiberError = true;
      }
      writeTerminal(msg.text, 'stderr');
    } else if (msg.type === 'pty-mode') {
      state.ptyRaw = Boolean(msg.raw);
      updatePtyModePill();
      syncRuntimeStatusUI();
    } else if (msg.type === 'pty-waiting') {
      state.ptyWaitingInput = Boolean(msg.waiting);
      syncRuntimeStatusUI();
    } else if (msg.type === 'net-port') {
      const key = `${msg.proto}:${msg.port}`;
      if (msg.open) {
        const entry = { key, port: msg.port, proto: msg.proto, open: true };
        const wasEmpty = state.listeningPorts.size === 0;
        state.listeningPorts.set(key, entry);
        state.runPortHistory.set(key, Object.assign({}, entry));
        if (wasEmpty || !state.selectedNetPortKey) {
          selectVirtualPort(entry, false);
        } else {
          renderListeningPorts();
        }
      } else {
        state.listeningPorts.delete(key);
        if (state.runPortHistory.has(key)) {
          state.runPortHistory.get(key).open = false;
        }
        if (state.selectedNetPortKey === key && state.listeningPorts.size > 0) {
          selectVirtualPort(state.listeningPorts.values().next().value, false);
        } else {
          renderListeningPorts();
        }
      }
      syncRuntimeStatusUI();
    } else if (msg.type === 'net-ui-data') {
      handleUiStreamIncoming(msg.connId, msg.proto, new Uint8Array(msg.bytes));
    } else if (msg.type === 'net-ui-close') {
      if (uiHttpSessions.has(msg.connId)) {
        finalizeUiHttpSession(msg.connId);
      } else if (activeUiStreamSession && activeUiStreamSession.connId === msg.connId) {
        appendStreamLog('[Remote closed connection]');
        activeUiStreamSession = null;
        el.btnNetStreamClose.classList.add('hidden');
        if (state.netMode !== 'udp') el.btnNetStreamConnect.classList.remove('hidden');
      }
    } else if (msg.type === 'ext-ws-connect') {
      try {
        const protos = msg.protocols ? msg.protocols.split(',').filter(Boolean) : undefined;
        const ws = protos && protos.length > 0 ? new WebSocket(msg.url, protos) : new WebSocket(msg.url);
        ws.binaryType = 'arraybuffer';
        externalWebSockets.set(msg.wsId, ws);
        ws.onopen = () => {
          try { pushNetPacket(10, msg.wsId, utf8Encoder.encode(ws.protocol || '')); } catch (_) {}
        };
        ws.onmessage = (ev) => {
          try {
            if (typeof ev.data === 'string') {
              pushNetPacket(11, msg.wsId, utf8Encoder.encode(ev.data));
            } else if (ev.data instanceof ArrayBuffer) {
              pushNetPacket(12, msg.wsId, new Uint8Array(ev.data));
            }
          } catch (_) {}
        };
        ws.onerror = () => {
          try { pushNetPacket(14, msg.wsId, utf8Encoder.encode('Browser WebSocket error')); } catch (_) {}
        };
        ws.onclose = (ev) => {
          externalWebSockets.delete(msg.wsId);
          const reasonBytes = utf8Encoder.encode(ev.reason || '');
          const p = new Uint8Array(2 + reasonBytes.length);
          p[0] = ((ev.code || 1000) >> 8) & 0xff;
          p[1] = (ev.code || 1000) & 0xff;
          p.set(reasonBytes, 2);
          try { pushNetPacket(13, msg.wsId, p); } catch (_) {}
        };
      } catch (wsErr) {
        try { pushNetPacket(14, msg.wsId, utf8Encoder.encode(wsErr.message || String(wsErr))); } catch (_) {}
      }
    } else if (msg.type === 'ext-ws-send') {
      const ws = externalWebSockets.get(msg.wsId);
      if (ws && ws.readyState === WebSocket.OPEN) {
        const u8 = new Uint8Array(msg.bytes);
        if (msg.opcode === 1) ws.send(utf8Decoder.decode(u8));
        else ws.send(u8);
      }
    } else if (msg.type === 'ext-ws-close') {
      const ws = externalWebSockets.get(msg.wsId);
      if (ws) {
        externalWebSockets.delete(msg.wsId);
        try { ws.close(); } catch (_) {}
      }
    } else if (msg.type === 'fb-init') {
      state.fbActive = true;
      state.fbWidth = msg.width || 640;
      state.fbHeight = msg.height || 360;
      state.fbTitle = msg.title || 'Wavellite Framebuffer';
      state.fbFps = 0;
      fbFpsWindowStartMs = performance.now();
      fbFpsWindowFrames = 0;
      if (!state.fbPixelatedManual) {
        state.fbPixelated = state.fbWidth <= 400 || state.fbHeight <= 260;
      }
      if (el.fbCanvas) {
        el.fbCanvas.width = state.fbWidth;
        el.fbCanvas.height = state.fbHeight;
      }
      if (el.fbEmptyOverlay) {
        el.fbEmptyOverlay.classList.add('hidden');
      }
      switchOutputPanel('framebuffer', { autoEnableFeature: true });
      applyFramebufferViewportSizing();
      updateFramebufferBadges();
      syncRuntimeStatusUI();
      if (el.fbCanvas) el.fbCanvas.focus();
    } else if (msg.type === 'fb-frame') {
      const fbCtrlRef = activeFbCtrl;
      try {
        if (msg.bitmap && fbCanvasCtx && el.fbCanvas) {
          if (msg.width && msg.height && (el.fbCanvas.width !== msg.width || el.fbCanvas.height !== msg.height)) {
            state.fbWidth = msg.width;
            state.fbHeight = msg.height;
            el.fbCanvas.width = msg.width;
            el.fbCanvas.height = msg.height;
            applyFramebufferViewportSizing();
          }
          fbCanvasCtx.drawImage(msg.bitmap, 0, 0);
          state.fbFramesRendered++;
          const nowFpsMs = performance.now();
          if (fbFpsWindowStartMs <= 0) {
            fbFpsWindowStartMs = nowFpsMs;
            fbFpsWindowFrames = 0;
          } else {
            fbFpsWindowFrames++;
            const elapsedFpsMs = nowFpsMs - fbFpsWindowStartMs;
            if (elapsedFpsMs >= 350) {
              state.fbFps = Math.max(1, Math.min(240, Math.round((fbFpsWindowFrames * 1000) / elapsedFpsMs)));
              fbFpsWindowStartMs = nowFpsMs;
              fbFpsWindowFrames = 0;
            }
          }
          if (state.fbFramesRendered === 1 || state.fbFramesRendered % 15 === 0) {
            updateFramebufferBadges();
            syncRuntimeStatusUI();
          }
        }
      } finally {
        if (msg.bitmap) {
          try { msg.bitmap.close(); } catch (_) {}
        }
        if (fbCtrlRef) {
          setTimeout(() => {
            try {
              Atomics.store(fbCtrlRef, FB_INFLIGHT_FRAMES, 0);
              Atomics.notify(fbCtrlRef, FB_INFLIGHT_FRAMES, 1);
            } catch (_) {}
          }, 0);
        }
      }
    } else if (msg.type === 'fb-title') {
      state.fbTitle = msg.title || state.fbTitle;
      updateFramebufferBadges();
    } else if (msg.type === 'fb-resize') {
      state.fbWidth = msg.width || state.fbWidth;
      state.fbHeight = msg.height || state.fbHeight;
      if (el.fbCanvas) {
        el.fbCanvas.width = state.fbWidth;
        el.fbCanvas.height = state.fbHeight;
      }
      applyFramebufferViewportSizing();
      updateFramebufferBadges();
    } else if (msg.type === 'fb-cursor') {
      state.fbWantsPointerLock = Boolean(msg.locked);
      if (el.fbCanvas) {
        el.fbCanvas.style.cursor = msg.hidden ? 'none' : 'default';
      }
      if (!msg.locked && document.pointerLockElement === el.fbCanvas && document.exitPointerLock) {
        try { document.exitPointerLock(); } catch (_) {}
      }
      updateFramebufferBadges();
    } else if (msg.type === 'fb-close') {
      state.fbActive = false;
      state.fbWantsPointerLock = false;
      if (el.fbCanvas) el.fbCanvas.style.cursor = 'default';
      updateFramebufferBadges();
      syncRuntimeStatusUI();
    } else if (msg.type === 'fb-audio-init') {
      ensureFbAudioContext(msg.sampleRate || 44100);
    } else if (msg.type === 'fb-audio-pcm') {
      handleFbAudioPcm(msg.pcmBuffer, msg.frameCount, msg.sampleRate);
    } else if (msg.type === 'fb-audio-close') {
      fbAudioNextTime = 0;
    } else if (msg.type === 'exit') {
      state.ptyWaitingInput = false;
      resetTerminalModes();
      cleanupRunState({ preservePortHistory: true });
      setBusy(null);
      if (msg.exitCode === 0 && !state.lastRunHadFiberError) {
        setStatus('ready', 'Ready');
        el.runExitBadge.className = 'exit-badge exit-ok';
        el.runExitBadge.textContent = 'Exit 0';
      } else if (msg.exitCode === 0 && state.lastRunHadFiberError) {
        setStatus('error', 'Fiber Exception');
        el.runExitBadge.className = 'exit-badge exit-fail';
        el.runExitBadge.textContent = 'Exit 0 (Fiber Error)';
      } else {
        setStatus('error', `Exited (${msg.exitCode})`);
        el.runExitBadge.className = 'exit-badge exit-fail';
        el.runExitBadge.textContent = `Exit ${msg.exitCode}`;
      }
      el.runMetricsLabel.textContent = `Compile: ${(compileMs / 1000).toFixed(2)}s • Run: ${msg.runtimeMs.toFixed(1)} ms`;
      appendCompilerLog(`Program exited with code ${msg.exitCode} in ${msg.runtimeMs.toFixed(1)} ms.`);
      updateStatsSidebarMetrics();
      if (!state.rawTerminalText && state.fbFramesRendered === 0) {
        writeTerminal('(Program exited with 0 bytes written to STDOUT)\r\n', 'sys');
      }
      try { runnerWorker.terminate(); } catch (_) {}
      runnerWorker = null;
    }
  };

  runnerWorker.onerror = (err) => {
    state.ptyWaitingInput = false;
    resetTerminalModes();
    cleanupRunState({ preservePortHistory: true });
    setBusy(null);
    setStatus('error', 'Runtime Error');
    el.runExitBadge.className = 'exit-badge exit-fail';
    el.runExitBadge.textContent = 'Runtime Error';
    writeTerminal(`\r\n[Worker Error] ${err.message || err}\r\n`, 'stderr');
    try { runnerWorker.terminate(); } catch (_) {}
    runnerWorker = null;
  };

  const mergedRuntimeFiles = Object.assign({}, state.mountedShardFiles, state.mountedAssetFiles, state.files);

  runnerWorker.postMessage(
    {
      cmd: 'run',
      requestId,
      entry: state.entry,
      files: mergedRuntimeFiles,
      stdin: state.stdin,
      argv: parseArgvString(state.argv),
      cols: state.ptyCols,
      rows: state.ptyRows,
      ptySab: activePtySab,
      netSab: activeNetSab,
      fbSab: activeFbSab,
      audioSab: activeAudioSab,
      wasmBytes: wasmArrayBuffer,
    },
    [wasmArrayBuffer]
  );
}

// -----------------------------------------------------------------------------
// User Actions
// -----------------------------------------------------------------------------
async function triggerRun() {
  if (state.busyMode) return true;
  ensureFbAudioContext();
  const reqId = ++state.requestSeq;
  state.activeRequestId = reqId;
  state.diagnostics = [];
  state.stages.clear();
  state.peakHeapMb = 0;
  state.ptyWaitingInput = false;
  state.lastRunHadFiberError = false;
  cleanupRunState({ preservePortHistory: false });
  renderDiagnosticsPanel();
  renderStagesPanel();
  applyDiagnosticsToEditor();
  clearTerminal();
  if (state.features.framebuffer && state.activePanel === 'framebuffer') {
    switchOutputPanel('framebuffer', { autoEnableFeature: false });
  } else if (state.activePanel !== 'network' && state.features.output) {
    switchOutputPanel('output', { autoEnableFeature: false });
  }

  state.stdin = el.stdinTextarea.value;
  state.argv = el.argvInput.value;
  state.release = el.chkRelease.checked;
  saveWorkspaceToLocal();

  // Automatically sync `shard.yml` dependencies if modified
  if ('shard.yml' in state.files) {
    if (state.syncedShardYml !== state.files['shard.yml']) {
      setBusy('shards');
      syncRuntimeStatusUI();
      const ok = await syncWorkspaceShards({ forceRefresh: false });
      if (reqId !== state.activeRequestId) return true;
      if (!ok) {
        setBusy(null);
        setStatus('error', 'Shard Sync Error');
        el.runExitBadge.className = 'exit-badge exit-fail';
        el.runExitBadge.textContent = 'Shards Failed';
        return true;
      }
    }
  } else {
    state.mountedShardFiles = {};
    state.mountedAssetFiles = {};
    state.installedShards = [];
    state.downloadedAssets = [];
    state.syncedShardYml = null;
    renderInstalledShards();
  }

  setBusy('compiling');
  syncRuntimeStatusUI();

  const mergedBuildFiles = Object.assign({}, state.mountedShardFiles, state.files);
  const w = ensureCompilerWorker();
  w.postMessage({
    cmd: 'build',
    requestId: reqId,
    entry: state.entry,
    files: mergedBuildFiles,
    release: state.release,
    asyncify: true,
    cancelBuffer,
  });
  return true;
}

function triggerStop() {
  if (!state.busyMode) return;
  const cancelledId = state.activeRequestId;
  state.activeRequestId = ++state.requestSeq;
  state.ptyWaitingInput = false;

  if (state.busyMode === 'running' && runnerWorker) {
    try { runnerWorker.terminate(); } catch (_) {}
    runnerWorker = null;
    detachAudioWorklet();
    resetTerminalModes();
    cleanupRunState({ preservePortHistory: true });
    setBusy(null);
    setStatus('ready', 'Stopped');
    el.runExitBadge.className = 'exit-badge exit-fail';
    el.runExitBadge.textContent = 'Terminated';
    writeTerminal('\r\n[Execution terminated by user]\r\n', 'sys');
    return;
  }

  if (state.busyMode === 'shards') {
    el.progressStrip.classList.add('hidden');
    setBusy(null);
    setStatus('ready', 'Cancelled');
    el.runExitBadge.className = 'exit-badge exit-fail';
    el.runExitBadge.textContent = 'Cancelled';
    return;
  }

  if (state.busyMode === 'compiling') {
    if (cancelView && cancelledId > 0) {
      Atomics.store(cancelView, 0, cancelledId);
    } else if (compilerWorker) {
      try { compilerWorker.terminate(); } catch (_) {}
      compilerWorker = null;
      state.compilerReady = false;
      ensureCompilerWorker();
    }
    el.progressStrip.classList.add('hidden');
    setBusy(null);
    setStatus('ready', 'Cancelled');
    el.runExitBadge.className = 'exit-badge exit-fail';
    el.runExitBadge.textContent = 'Cancelled';
    writeTerminal('\r\n[Compilation cancelled by user]\r\n', 'sys');
  }
}

function triggerFormat() {
  if (state.busyMode || !state.activeFile.endsWith('.cr')) return true;
  const reqId = ++state.requestSeq;
  state.activeRequestId = reqId;
  setBusy('formatting');
  setStatus('busy', 'Formatting…');
  const w = ensureCompilerWorker();
  w.postMessage({
    cmd: 'format',
    requestId: reqId,
    source: editorView.state.doc.toString(),
  });
  return true;
}

async function triggerShare() {
  state.stdin = el.stdinTextarea.value;
  state.argv = el.argvInput.value;
  state.release = el.chkRelease.checked;
  const hash = await encodeWorkspaceToHash({
    entry: state.entry,
    release: state.release,
    stdin: state.stdin,
    argv: state.argv,
    features: state.features,
    files: state.files,
  });
  window.history.replaceState(null, '', hash);
  const fullUrl = window.location.href;
  try {
    await navigator.clipboard.writeText(fullUrl);
    el.btnShareLabel.textContent = '[ COPIED URL! ]';
  } catch (_) {
    el.btnShareLabel.textContent = '[ URL UPDATED! ]';
  }
  setTimeout(() => {
    el.btnShareLabel.textContent = '[ SHARE ]';
  }, 1800);
}

function abortActiveWorkSilently() {
  const prevBusy = state.busyMode;
  const cancelledId = state.activeRequestId;
  if (prevBusy) {
    state.activeRequestId = ++state.requestSeq;
  }
  if (prevBusy === 'compiling' && cancelView && cancelledId > 0) {
    Atomics.store(cancelView, 0, cancelledId);
  }
  if (runnerWorker) {
    try { runnerWorker.terminate(); } catch (_) {}
    runnerWorker = null;
  }
  state.ptyWaitingInput = false;
  state.lastRunHadFiberError = false;
  state.selectedNetPortKey = null;
  resetTerminalModes();
  cleanupRunState({ preservePortHistory: false });
  if (prevBusy || state.compilerReady) {
    el.progressStrip.classList.add('hidden');
  }
  setBusy(null);
  el.runExitBadge.className = 'exit-badge exit-idle';
  el.runExitBadge.textContent = 'Idle';
  el.runMetricsLabel.textContent = '';
  if (state.compilerReady) {
    setStatus('ready', 'Ready');
  }
}

function syncQuickJumpSelect() {
  if (!el.selExamples) return;
  if (state.currentExampleId && EXAMPLES.some((e) => e.id === state.currentExampleId)) {
    el.selExamples.value = state.currentExampleId;
  } else {
    el.selExamples.selectedIndex = 0;
  }
}

function loadWorkspaceObject(ws) {
  abortActiveWorkSilently();
  state.currentExampleId = ws && ws.id ? ws.id : null;
  state.files = Object.assign({}, ws.files);
  const keys = Object.keys(state.files);
  const defaultCr = keys.find((k) => k.endsWith('.cr')) || keys[0];
  state.entry = ws.entry && ws.entry in state.files ? ws.entry : defaultCr;
  state.activeFile = ws.activeFile && ws.activeFile in state.files ? ws.activeFile : state.entry;
  state.release = Boolean(ws.release);
  state.stdin = ws.stdin || '';
  state.argv = ws.argv || '';
  state.diagnostics = [];
  state.stages.clear();
  state.syncedShardYml = null;
  state.fbPixelatedManual = false;
  state.fbFramesRendered = 0;
  if (el.fbEmptyOverlay) el.fbEmptyOverlay.classList.remove('hidden');
  state.mountedShardFiles = {};
  state.mountedAssetFiles = {};
  state.installedShards = [];
  state.downloadedAssets = [];
  renderInstalledShards();
  state.features = computeInitialFeatures(ws);
  state.activePanel = state.features.framebuffer ? 'framebuffer' : 'output';
  el.chkRelease.checked = state.release;
  el.stdinTextarea.value = state.stdin;
  el.argvInput.value = state.argv;
  syncQuickJumpSelect();
  renderDiagnosticsPanel();
  renderStagesPanel();
  applyProgramFeaturesUI();
  selectFileTab(state.activeFile);
}

// Split Pane Resizer
function initSplitResizer() {
  let dragging = false;
  el.splitGutter.addEventListener('pointerdown', (ev) => {
    dragging = true;
    el.splitGutter.classList.add('dragging');
    el.splitGutter.setPointerCapture(ev.pointerId);
  });
  el.splitGutter.addEventListener('pointermove', (ev) => {
    if (!dragging) return;
    const rect = el.workspaceSplit.getBoundingClientRect();
    const ratio = Math.max(0.22, Math.min(0.78, (ev.clientX - rect.left) / rect.width));
    const leftPct = (ratio * 100).toFixed(2);
    const rightPct = ((1 - ratio) * 100).toFixed(2);
    el.workspaceSplit.style.gridTemplateColumns = `minmax(240px, ${leftPct}fr) 5px minmax(240px, ${rightPct}fr)`;
    if (fitAddon && !el.panelOutput.classList.contains('hidden')) {
      try {
        fitAddon.fit();
        syncTerminalSizeToSab();
      } catch (_) {}
    }
  });
  const stopDrag = () => {
    dragging = false;
    el.splitGutter.classList.remove('dragging');
  };
  el.splitGutter.addEventListener('pointerup', stopDrag);
  el.splitGutter.addEventListener('pointercancel', stopDrag);
}

// Add File Modal
function initFileModal() {
  const close = () => {
    el.fileModal.classList.add('hidden');
    el.fileModalError.classList.add('hidden');
    el.fileModalInput.value = '';
  };

  const confirmAdd = () => {
    const raw = el.fileModalInput.value.trim().replace(/\\/g, '/').replace(/^\/+/, '');
    if (!raw || raw.includes('..') || !/^[a-zA-Z0-9_./-]+$/.test(raw)) {
      el.fileModalError.textContent = 'Enter a valid relative filename (e.g. helper.cr, shard.yml, or data.txt).';
      el.fileModalError.classList.remove('hidden');
      return;
    }
    if (raw in state.files) {
      el.fileModalError.textContent = `File '${raw}' already exists in this workspace.`;
      el.fileModalError.classList.remove('hidden');
      return;
    }
    if (raw === 'shard.yml') {
      state.files[raw] = DEFAULT_SHARD_YML;
    } else {
      state.files[raw] = raw.endsWith('.cr') ? `# ${raw}\n` : '';
    }
    close();
    selectFileTab(raw);
    editorView.focus();
  };

  el.btnAddFile.addEventListener('click', () => {
    el.fileModal.classList.remove('hidden');
    el.fileModalInput.focus();
  });
  el.fileModalCancel.addEventListener('click', close);
  if (el.fileModalCloseX) el.fileModalCloseX.addEventListener('click', close);
  el.fileModalConfirm.addEventListener('click', confirmAdd);
  el.fileModalInput.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter') confirmAdd();
    if (ev.key === 'Escape') close();
  });
  el.fileModal.addEventListener('click', (ev) => {
    if (ev.target === el.fileModal) close();
  });
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Two-Pane Tiered Examples Explorer (Basic / Advanced / Macros & DSLs / Whole Programs + #Tag Cloud)
function initExamplesCatalog() {
  if (el.btnExamplesLabel) {
    el.btnExamplesLabel.textContent = `[ EXAMPLES (${EXAMPLES.length}) ]`;
  }
  if (el.examplesSearchInput) {
    el.examplesSearchInput.placeholder = `Search ${EXAMPLES.length} examples by title, Crystal feature, macro/DSL pattern, stdlib module, or #tag…`;
  }

  const tierById = new Map(EXAMPLE_TIERS.map((t) => [t.id, t]));
  const catById = new Map(EXAMPLE_CATEGORIES.map((c) => [c.id, c]));
  const byCat = new Map();
  const byTier = new Map();
  for (const t of EXAMPLE_TIERS) byTier.set(t.id, []);
  for (const cat of EXAMPLE_CATEGORIES) byCat.set(cat.id, []);

  for (const ex of EXAMPLES) {
    const cid = byCat.has(ex.category) ? ex.category : EXAMPLE_CATEGORIES[0].id;
    byCat.get(cid).push(ex);
    const tid = byTier.has(ex.tier) ? ex.tier : (catById.get(cid)?.tier || EXAMPLE_TIERS[0].id);
    byTier.get(tid).push(ex);
  }

  // 1. Populate <optgroup> quick-jump select grouped clearly by Tier // Category
  for (const cat of EXAMPLE_CATEGORIES) {
    const items = byCat.get(cat.id) || [];
    if (items.length === 0) continue;
    const tierObj = tierById.get(cat.tier);
    const tierPrefix = tierObj ? `${tierObj.code} // ${tierObj.shortLabel} — ` : '';
    const grp = document.createElement('optgroup');
    grp.label = `[ ${tierPrefix}${(cat.shortLabel || cat.label).toUpperCase()} (${items.length}) ]`;
    for (const ex of items) {
      const opt = document.createElement('option');
      opt.value = ex.id;
      opt.textContent = ex.label;
      grp.appendChild(opt);
    }
    el.selExamples.appendChild(grp);
  }

  // 2. Explorer Filter State
  let activeTier = 'all';
  let activeCategory = 'all';
  let searchQuery = '';
  const activeTags = new Set();
  const activeTraits = new Set();

  const TRAIT_DEFS = [
    {
      id: 'framebuffer',
      label: 'FRAMEBUFFER',
      icon: 'sparkles',
      test: (ex) => Boolean(ex.framebuffer || (ex.features && ex.features.framebuffer)),
    },
    {
      id: 'multifile',
      label: 'MULTI-FILE',
      icon: 'file',
      test: (ex) => Object.keys(ex.files || {}).length > 1,
    },
    {
      id: 'interactive',
      label: 'INTERACTIVE',
      icon: 'bolt',
      test: (ex) => Boolean(ex.interactive),
    },
    {
      id: 'shards',
      label: 'SHARD.YML',
      icon: 'box-archive',
      test: (ex) => Boolean(ex.hasShards || ('shard.yml' in (ex.files || {}))),
    },
  ];

  function hasAnyActiveFilter() {
    return (
      activeTier !== 'all' ||
      activeCategory !== 'all' ||
      activeTags.size > 0 ||
      activeTraits.size > 0 ||
      searchQuery.trim().length > 0
    );
  }

  function resetAllFilters() {
    activeTier = 'all';
    activeCategory = 'all';
    activeTags.clear();
    activeTraits.clear();
    searchQuery = '';
    if (el.examplesSearchInput) el.examplesSearchInput.value = '';
    renderCatalog();
  }

  function matchesTraitsAndQuery(ex, { checkTags = true } = {}) {
    for (const tr of TRAIT_DEFS) {
      if (activeTraits.has(tr.id) && !tr.test(ex)) return false;
    }

    if (checkTags && activeTags.size > 0) {
      const exTagsLower = new Set((ex.tags || []).map((t) => t.toLowerCase()));
      for (const reqTag of activeTags) {
        if (!exTagsLower.has(reqTag.toLowerCase())) return false;
      }
    }

    const rawQ = searchQuery.trim().toLowerCase();
    if (!rawQ) return true;

    const terms = rawQ.split(/\s+/).filter(Boolean);
    const tierObj = tierById.get(ex.tier);
    const catObj = catById.get(ex.category);
    const hay = [
      ex.id,
      ex.label,
      ex.summary || '',
      ex.tier || '',
      tierObj ? tierObj.label : '',
      catObj ? catObj.label : '',
      ...(ex.tags || []).map((t) => `#${t} ${t}`),
      ...Object.keys(ex.files || {}),
    ]
      .join(' ')
      .toLowerCase();

    return terms.every((term) => hay.includes(term));
  }

  const closeModal = () => {
    if (el.examplesModalOverlay) el.examplesModalOverlay.classList.add('hidden');
  };

  const openModal = (filterId = null) => {
    if (filterId) {
      if (tierById.has(filterId)) {
        activeTier = filterId;
        activeCategory = 'all';
      } else if (catById.has(filterId)) {
        activeCategory = filterId;
        activeTier = catById.get(filterId).tier || 'all';
      }
    }
    renderCatalog();
    if (el.examplesModalOverlay) {
      el.examplesModalOverlay.classList.remove('hidden');
      if (el.examplesSearchInput) el.examplesSearchInput.focus();
    }
  };

  const selectExampleItem = (ex, { runImmediately = false } = {}) => {
    loadWorkspaceObject(ex);
    const tierObj = tierById.get(ex.tier);
    const catObj = catById.get(ex.category);
    const prefix = [tierObj ? tierObj.shortLabel : '', catObj ? catObj.shortLabel || catObj.label : '']
      .filter(Boolean)
      .join(' // ');
    clearTerminal(
      `Loaded [${prefix}] "${ex.label}". Press [ RUN ] (Ctrl+Enter) to compile and execute.`
    );
    closeModal();
    if (runImmediately) {
      triggerRun();
    }
  };

  function toggleTagFilter(tag) {
    let foundKey = null;
    for (const existing of activeTags) {
      if (existing.toLowerCase() === tag.toLowerCase()) {
        foundKey = existing;
        break;
      }
    }
    if (foundKey) activeTags.delete(foundKey);
    else activeTags.add(tag);
    renderCatalog();
  }

  function createExampleCard(ex) {
    const tierObj = tierById.get(ex.tier) || EXAMPLE_TIERS[0];
    const catObj = catById.get(ex.category);
    const fileKeys = Object.keys(ex.files || {});
    const hasShardYml = Boolean(ex.hasShards || 'shard.yml' in (ex.files || {}));
    const isCurrent = state.currentExampleId === ex.id;

    const metaParts = [];
    if (isCurrent) metaParts.push('LOADED');
    if (fileKeys.length > 1) metaParts.push(`${fileKeys.length} FILES`);
    else metaParts.push('1 FILE');
    if (hasShardYml) metaParts.push('SHARD.YML');
    if (ex.framebuffer || (ex.features && ex.features.framebuffer)) {
      metaParts.push('FRAMEBUFFER');
    } else if (ex.interactive) {
      metaParts.push(ex.category === 'prog_servers' ? 'LIVE SERVER' : 'LIVE TUI');
    } else if (ex.argv) {
      metaParts.push('ARGV');
    } else if (ex.stdin) {
      metaParts.push('STDIN');
    }

    const tierBadgeLabel =
      ex.tier === 'programs'
        ? 'PROGRAM'
        : ex.tier === 'macros_dsl'
          ? 'MACROS & DSL'
          : ex.tier === 'advanced'
            ? 'ADVANCED'
            : 'BASIC';
    const catShort = catObj ? (catObj.shortLabel || catObj.label).toUpperCase() : '';

    const card = document.createElement('article');
    card.className = 'example-card' + (isCurrent ? ' example-card-current' : '');
    card.setAttribute('role', 'button');
    card.setAttribute('tabindex', '0');
    card.dataset.exampleId = ex.id;
    card.dataset.tier = ex.tier || tierObj.id;
    card.dataset.category = ex.category;

    const filesStripHtml =
      fileKeys.length > 1
        ? `<div class="example-card-files" title="${escapeHtml(fileKeys.join(', '))}">FILES: ${fileKeys
            .map(escapeHtml)
            .join(' • ')}</div>`
        : '';

    card.innerHTML = `
      <div>
        <div class="example-card-top">
          <span class="example-tier-pill tier-${escapeHtml(ex.tier || 'basic')}">[ ${tierBadgeLabel}${catShort ? ' // ' + escapeHtml(catShort) : ''} ]</span>
          <span class="example-card-meta">[ ${escapeHtml(metaParts.join(' • '))} ]</span>
        </div>
        <div class="example-card-title">${escapeHtml(ex.label)}</div>
        <p class="example-card-summary">${escapeHtml(ex.summary || '')}</p>
        ${filesStripHtml}
      </div>
      <div class="example-card-bottom">
        <div class="example-card-tags"></div>
        <div class="example-card-actions">
          <button type="button" class="example-card-run-btn" title="Load workspace and immediately compile &amp; run">${uiSvg('play')}<span>[ RUN ]</span></button>
        </div>
      </div>
    `;

    const tagsWrap = card.querySelector('.example-card-tags');
    for (const t of ex.tags || []) {
      const isTagOn = Array.from(activeTags).some((at) => at.toLowerCase() === t.toLowerCase());
      const tagBtn = document.createElement('button');
      tagBtn.type = 'button';
      tagBtn.className = 'example-tag' + (isTagOn ? ' active' : '');
      tagBtn.dataset.tag = t;
      tagBtn.title = `Filter catalog by #${t}`;
      tagBtn.textContent = `#${t}`;
      tagBtn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        toggleTagFilter(t);
      });
      tagsWrap.appendChild(tagBtn);
    }

    const runBtn = card.querySelector('.example-card-run-btn');
    if (runBtn) {
      runBtn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        selectExampleItem(ex, { runImmediately: true });
      });
    }

    card.addEventListener('click', () => selectExampleItem(ex, { runImmediately: false }));
    card.addEventListener('keydown', (ev) => {
      if (ev.target === card && (ev.key === 'Enter' || ev.key === ' ')) {
        ev.preventDefault();
        selectExampleItem(ex, { runImmediately: false });
      }
    });

    return card;
  }

  function renderCatalog() {
    if (!el.examplesCategoryBar || !el.examplesCatalogGrid) return;

    if (el.btnExamplesReset) {
      el.btnExamplesReset.classList.toggle('hidden', !hasAnyActiveFilter());
    }

    // A. Render Top Tier Switcher Tabs
    if (el.examplesTierBar) {
      el.examplesTierBar.innerHTML = '';
      const allTierCount = EXAMPLES.filter((ex) => matchesTraitsAndQuery(ex)).length;
      const allTierBtn = document.createElement('button');
      allTierBtn.type = 'button';
      allTierBtn.className = 'example-tier-tab' + (activeTier === 'all' ? ' active' : '');
      allTierBtn.dataset.tier = 'all';
      allTierBtn.innerHTML = `${uiSvg('list')}<span>[ ALL TRACKS (${allTierCount}) ]</span>`;
      allTierBtn.addEventListener('click', () => {
        activeTier = 'all';
        renderCatalog();
      });
      el.examplesTierBar.appendChild(allTierBtn);

      for (const tier of EXAMPLE_TIERS) {
        const cnt = (byTier.get(tier.id) || []).filter((ex) => matchesTraitsAndQuery(ex)).length;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'example-tier-tab' + (activeTier === tier.id ? ' active' : '');
        btn.dataset.tier = tier.id;
        btn.title = tier.desc;
        btn.innerHTML = `${uiSvg(tier.icon || 'sparkles')}<span>[ ${tier.code} // ${tier.label.toUpperCase()} (${cnt}) ]</span>`;
        btn.addEventListener('click', () => {
          activeTier = tier.id;
          if (activeCategory !== 'all') {
            const c = catById.get(activeCategory);
            if (!c || c.tier !== tier.id) activeCategory = 'all';
          }
          renderCatalog();
        });
        el.examplesTierBar.appendChild(btn);
      }
    }

    // B. Render Trait Filter Buttons ([ MULTI-FILE ], [ INTERACTIVE ], [ SHARD.YML ])
    if (el.examplesTraitBar) {
      el.examplesTraitBar.innerHTML = '';
      for (const tr of TRAIT_DEFS) {
        const isActive = activeTraits.has(tr.id);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'example-trait-btn' + (isActive ? ' active' : '');
        btn.dataset.trait = tr.id;
        btn.innerHTML = `${uiSvg(tr.icon)}<span>[ ${tr.label} ]</span>`;
        btn.addEventListener('click', () => {
          if (activeTraits.has(tr.id)) activeTraits.delete(tr.id);
          else activeTraits.add(tr.id);
          renderCatalog();
        });
        el.examplesTraitBar.appendChild(btn);
      }
    }

    // C. Render Grouped Left Category Sidebar
    el.examplesCategoryBar.innerHTML = '';
    const tierScopedAll = EXAMPLES.filter(
      (ex) => (activeTier === 'all' || ex.tier === activeTier) && matchesTraitsAndQuery(ex)
    ).length;

    const allCatBtn = document.createElement('button');
    allCatBtn.type = 'button';
    allCatBtn.className = 'example-cat-btn' + (activeCategory === 'all' ? ' active' : '');
    allCatBtn.dataset.category = 'all';
    allCatBtn.innerHTML = `
      <span class="example-cat-btn-left">${uiSvg('list')}<span>ALL CATEGORIES</span></span>
      <span class="example-cat-count">${tierScopedAll}</span>
    `;
    allCatBtn.addEventListener('click', () => {
      activeCategory = 'all';
      renderCatalog();
    });
    el.examplesCategoryBar.appendChild(allCatBtn);

    for (const tier of EXAMPLE_TIERS) {
      const groupDiv = document.createElement('div');
      groupDiv.className = 'examples-sidebar-group';

      const hdrBtn = document.createElement('button');
      hdrBtn.type = 'button';
      hdrBtn.className = 'examples-sidebar-group-hdr';
      hdrBtn.title = `View all ${tier.label} examples`;
      const tierCount = (byTier.get(tier.id) || []).filter((ex) => matchesTraitsAndQuery(ex)).length;
      hdrBtn.innerHTML = `<span>${tier.code} // ${tier.shortLabel}</span><span>(${tierCount})</span>`;
      hdrBtn.addEventListener('click', () => {
        activeTier = tier.id;
        activeCategory = 'all';
        renderCatalog();
      });
      groupDiv.appendChild(hdrBtn);

      for (const cat of EXAMPLE_CATEGORIES) {
        if (cat.tier !== tier.id) continue;
        const catMatches = (byCat.get(cat.id) || []).filter((ex) => matchesTraitsAndQuery(ex)).length;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className =
          'example-cat-btn' +
          (activeCategory === cat.id ? ' active' : '') +
          (catMatches === 0 ? ' cat-zero' : '');
        btn.dataset.category = cat.id;
        btn.title = `${cat.label} — ${cat.desc}`;
        btn.innerHTML = `
          <span class="example-cat-btn-left">${uiSvg(cat.icon || 'code')}<span>${escapeHtml(cat.shortLabel || cat.label)}</span></span>
          <span class="example-cat-count">${catMatches}</span>
        `;
        btn.addEventListener('click', () => {
          activeCategory = cat.id;
          if (activeTier !== 'all' && activeTier !== cat.tier) {
            activeTier = cat.tier;
          }
          renderCatalog();
        });
        groupDiv.appendChild(btn);
      }

      el.examplesCategoryBar.appendChild(groupDiv);
    }

    // D. Compute Scope & Render Interactive #Tag Cloud Bar
    const tagPoolExamples = EXAMPLES.filter((ex) => {
      if (activeTier !== 'all' && ex.tier !== activeTier) return false;
      if (activeCategory !== 'all' && ex.category !== activeCategory) return false;
      return matchesTraitsAndQuery(ex, { checkTags: false });
    });

    if (el.examplesTagBar) {
      const tagCounts = new Map();
      const canonicalCase = new Map();
      for (const ex of tagPoolExamples) {
        for (const t of ex.tags || []) {
          const low = t.toLowerCase();
          if (!canonicalCase.has(low)) canonicalCase.set(low, t);
          tagCounts.set(low, (tagCounts.get(low) || 0) + 1);
        }
      }
      for (const activeT of activeTags) {
        const low = activeT.toLowerCase();
        if (!canonicalCase.has(low)) canonicalCase.set(low, activeT);
        if (!tagCounts.has(low)) tagCounts.set(low, 0);
      }

      const sortedTagKeys = Array.from(tagCounts.keys())
        .sort((a, b) => {
          const aOn = Array.from(activeTags).some((t) => t.toLowerCase() === a) ? 1 : 0;
          const bOn = Array.from(activeTags).some((t) => t.toLowerCase() === b) ? 1 : 0;
          if (aOn !== bOn) return bOn - aOn;
          const diff = (tagCounts.get(b) || 0) - (tagCounts.get(a) || 0);
          return diff !== 0 ? diff : a.localeCompare(b);
        })
        .slice(0, 18);

      el.examplesTagBar.innerHTML = '<span class="examples-tag-bar-label">[ FILTER BY #TAG ]:</span>';
      for (const low of sortedTagKeys) {
        const disp = canonicalCase.get(low) || low;
        const cnt = tagCounts.get(low) || 0;
        const isOn = Array.from(activeTags).some((t) => t.toLowerCase() === low);
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'example-tag-chip' + (isOn ? ' active' : '');
        chip.dataset.tag = disp;
        chip.innerHTML = `<span>#${escapeHtml(disp)}</span><span class="example-tag-chip-count">(${cnt})</span>`;
        chip.addEventListener('click', () => toggleTagFilter(disp));
        el.examplesTagBar.appendChild(chip);
      }
    }

    // E. Filter Matching Examples & Render Context Summary Strip
    const filtered = EXAMPLES.filter((ex) => {
      if (activeTier !== 'all' && ex.tier !== activeTier) return false;
      if (activeCategory !== 'all' && ex.category !== activeCategory) return false;
      return matchesTraitsAndQuery(ex, { checkTags: true });
    });

    if (el.examplesCategoryDesc) {
      let scopeDesc = '';
      if (activeCategory !== 'all') {
        const c = catById.get(activeCategory);
        const t = c ? tierById.get(c.tier) : null;
        scopeDesc = c
          ? `<strong>[${t ? t.code + ' // ' + t.shortLabel : 'CATEGORY'}] ${escapeHtml(c.label)}</strong> — ${escapeHtml(c.desc)}`
          : '';
      } else if (activeTier !== 'all') {
        const t = tierById.get(activeTier);
        scopeDesc = t
          ? `<strong>[${t.code} // ${escapeHtml(t.label)}]</strong> — ${escapeHtml(t.desc)}`
          : '';
      } else {
        scopeDesc = `Showing <strong>${filtered.length}</strong> of <strong>${EXAMPLES.length}</strong> verified Crystal WebAssembly workspaces across ${EXAMPLE_TIERS.length} tracks &amp; ${EXAMPLE_CATEGORIES.length} categories.`;
      }

      el.examplesCategoryDesc.innerHTML = '';
      const leftSpan = document.createElement('span');
      leftSpan.innerHTML = scopeDesc;
      el.examplesCategoryDesc.appendChild(leftSpan);

      if (hasAnyActiveFilter()) {
        const rightWrap = document.createElement('div');
        rightWrap.className = 'examples-active-filters';

        const countSpan = document.createElement('span');
        countSpan.style.fontFamily = 'var(--font-mono)';
        countSpan.style.fontSize = '0.72rem';
        countSpan.textContent = `${filtered.length} match${filtered.length === 1 ? '' : 'es'}`;
        rightWrap.appendChild(countSpan);

        const clearBtn = document.createElement('button');
        clearBtn.type = 'button';
        clearBtn.className = 'export-btn mini-btn';
        clearBtn.textContent = `[ SHOW ALL ${EXAMPLES.length} ]`;
        clearBtn.addEventListener('click', resetAllFilters);
        rightWrap.appendChild(clearBtn);
        el.examplesCategoryDesc.appendChild(rightWrap);
      }
    }

    // F. Render Grouped Category Sections + Cards inside #examples-catalog-grid
    el.examplesCatalogGrid.innerHTML = '';
    if (filtered.length === 0) {
      const emptyDiv = document.createElement('div');
      emptyDiv.className = 'empty-state';
      emptyDiv.innerHTML =
        'No Crystal examples match the active filters. <button type="button" class="export-btn mini-btn" id="btn-empty-reset">[ RESET FILTERS ]</button>';
      el.examplesCatalogGrid.appendChild(emptyDiv);
      const emptyReset = emptyDiv.querySelector('#btn-empty-reset');
      if (emptyReset) emptyReset.addEventListener('click', resetAllFilters);
      return;
    }

    if (activeCategory !== 'all') {
      const grid = document.createElement('div');
      grid.className = 'examples-cards-grid';
      for (const ex of filtered) {
        grid.appendChild(createExampleCard(ex));
      }
      el.examplesCatalogGrid.appendChild(grid);
      return;
    }

    // Group visible items by Category (preserving progressive Basic -> Advanced -> Whole Programs order!)
    for (const cat of EXAMPLE_CATEGORIES) {
      const catItems = filtered.filter((ex) => ex.category === cat.id);
      if (catItems.length === 0) continue;
      const tierObj = tierById.get(cat.tier);

      const section = document.createElement('section');
      section.className = 'examples-section-block';
      section.dataset.sectionCategory = cat.id;

      const hdr = document.createElement('div');
      hdr.className = 'examples-section-header';
      hdr.innerHTML = `
        <span class="examples-section-title">[ ${tierObj ? tierObj.code + ' // ' + tierObj.shortLabel : 'TRACK'} ] ${escapeHtml(cat.label.toUpperCase())} (${catItems.length})</span>
        <span class="examples-section-sub">${escapeHtml(cat.desc)}</span>
      `;
      section.appendChild(hdr);

      const grid = document.createElement('div');
      grid.className = 'examples-cards-grid';
      for (const ex of catItems) {
        grid.appendChild(createExampleCard(ex));
      }
      section.appendChild(grid);
      el.examplesCatalogGrid.appendChild(section);
    }
  }

  if (el.btnExamplesModal) {
    el.btnExamplesModal.addEventListener('click', () => openModal());
  }
  if (el.examplesModalClose) {
    el.examplesModalClose.addEventListener('click', closeModal);
  }
  if (el.btnExamplesReset) {
    el.btnExamplesReset.addEventListener('click', resetAllFilters);
  }
  if (el.examplesModalOverlay) {
    el.examplesModalOverlay.addEventListener('click', (ev) => {
      if (ev.target === el.examplesModalOverlay) closeModal();
    });
  }
  if (el.examplesSearchInput) {
    el.examplesSearchInput.addEventListener('input', () => {
      searchQuery = el.examplesSearchInput.value || '';
      renderCatalog();
    });
  }
  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape' && el.examplesModalOverlay && !el.examplesModalOverlay.classList.contains('hidden')) {
      closeModal();
    }
  });

  return { openModal, closeModal, resetAllFilters };
}

// Boot Application
async function boot() {
  if (window.__wavelliteCoiPromise) {
    await window.__wavelliteCoiPromise;
  }

  const examplesCtrl = initExamplesCatalog();

  // Restore Workspace: URL hash > localStorage > default example
  let initialWs = null;
  if (window.location.hash && window.location.hash.length > 3) {
    try {
      initialWs = await decodeWorkspaceFromHash(window.location.hash);
    } catch (err) {
      console.warn('[Wavellite] Failed to decode URL hash:', err);
    }
  }
  if (!initialWs) {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (saved && saved.files && Object.keys(saved.files).length > 0) {
        initialWs = saved;
      }
    } catch (_) {}
  }
  if (!initialWs) {
    initialWs = EXAMPLES[0];
  }

  state.currentExampleId = initialWs.id || null;
  state.files = Object.assign({}, initialWs.files);
  const initKeys = Object.keys(state.files);
  const initCr = initKeys.find((k) => k.endsWith('.cr')) || initKeys[0];
  state.entry = initialWs.entry && initialWs.entry in state.files ? initialWs.entry : initCr;
  state.activeFile = initialWs.activeFile && initialWs.activeFile in state.files ? initialWs.activeFile : state.entry;
  state.release = Boolean(initialWs.release);
  state.stdin = initialWs.stdin || '';
  state.argv = initialWs.argv || '';
  state.features = computeInitialFeatures(initialWs);
  state.activePanel = state.features.framebuffer ? 'framebuffer' : 'output';

  el.chkRelease.checked = state.release;
  el.stdinTextarea.value = state.stdin;
  el.argvInput.value = state.argv;
  syncQuickJumpSelect();

  initXterm();
  initFramebufferPanel();
  initStatsSidebar();
  applyProgramFeaturesUI();
  clearTerminal('Press Run (Ctrl+Enter) to compile and execute Crystal directly in WebAssembly.');

  // Initialize CodeMirror 6
  const startDoc = state.files[state.activeFile] || '';
  const cmState = EditorState.create({
    doc: startDoc,
    extensions: [
      lineNumbers(),
      highlightActiveLineGutter(),
      highlightSpecialChars(),
      history(),
      foldGutter(),
      drawSelection(),
      dropCursor(),
      EditorState.allowMultipleSelections.of(true),
      indentOnInput(),
      bracketMatching(),
      closeBrackets(),
      autocompletion(),
      rectangularSelection(),
      crosshairCursor(),
      highlightActiveLine(),
      highlightSelectionMatches(),
      lintGutter(),
      langCompartment.of(langExtensionForFile(state.activeFile)),
      themeCompartment.of(syntaxHighlighting(solvinHighlightStyle)),
      keymap.of([
        { key: 'Mod-Enter', run: () => { triggerRun(); return true; } },
        { key: 'Shift-Mod-f', run: () => triggerFormat() },
        indentWithTab,
        ...closeBracketsKeymap,
        ...defaultKeymap,
        ...searchKeymap,
        ...historyKeymap,
        ...foldKeymap,
        ...completionKeymap,
      ]),
      EditorView.updateListener.of((update) => {
        if (update.docChanged && !suppressEditorSync) {
          state.files[state.activeFile] = update.state.doc.toString();
          if (state.activeFile === 'shard.yml') {
            state.syncedShardYml = null;
            const parsedCfg = parseShardYmlWavelliteConfig(state.files['shard.yml']);
            if (parsedCfg.hasFeatures) {
              for (const k of ['framebuffer', 'output', 'network', 'input']) {
                if (parsedCfg.features[k] !== undefined) {
                  state.features[k] = Boolean(parsedCfg.features[k]);
                }
              }
              applyProgramFeaturesUI();
            }
          }
          saveWorkspaceToLocal();
        }
        if (update.selectionSet || update.docChanged) {
          const head = update.state.selection.main.head;
          const line = update.state.doc.lineAt(head);
          el.cursorPos.textContent = `Ln ${line.number}, Col ${head - line.from + 1}`;
        }
      }),
    ],
  });

  editorView = new EditorView({
    state: cmState,
    parent: el.editorMount,
  });

  // Expose automation API for browser E2E verification
  window.__wavelliteApp = {
    getCode: () => editorView.state.doc.toString(),
    setCode: (code) => {
      editorView.dispatch({
        changes: { from: 0, to: editorView.state.doc.length, insert: code },
      });
    },
    setWorkspace: (ws) => loadWorkspaceObject(ws),
    selectTab: (name) => selectFileTab(name),
    getState: () => state,
    getTerminalText: () => readActiveXtermBufferText(),
    getRawOutput: () => state.rawTerminalText,
    sendTerminalInput: (str) => pushPtyInputString(str),
    resizeTerminal: (cols, rows) => {
      if (xterm) xterm.resize(cols, rows);
      syncTerminalSizeToSab();
    },
    syncShards: (opts) => syncWorkspaceShards(opts),
    sendHttpRequest: () => sendUiHttpRequest(),
    switchPanel: (name) => switchOutputPanel(name, { autoEnableFeature: true }),
    setProgramFeature: (feat, enabled) => setProgramFeature(feat, enabled, { syncShardYml: true }),
    getProgramFeatures: () => Object.assign({}, state.features),
    toggleStatsSidebar: (open) => setStatsSidebarOpen(open === undefined ? !state.statsSidebarOpen : Boolean(open)),
    isStatsSidebarOpen: () => Boolean(state.statsSidebarOpen),
    sendFramebufferKey: (key, down = true, charCode = 0) => pushFbKeyEvent(key, down, charCode),
    sendFramebufferMouse: (opts) => pushFbMouseState(opts),
    getFramebufferStats: () => ({
      active: state.fbActive,
      width: state.fbWidth,
      height: state.fbHeight,
      fps: state.fbFps,
      framesRendered: state.fbFramesRendered,
      title: state.fbTitle,
      audio: getFbAudioStats(),
    }),
    resumeAudio: () => {
      const ctx = ensureFbAudioContext();
      return ctx && ctx.state === 'suspended' ? ctx.resume() : Promise.resolve();
    },
    openExamplesModal: (filterId) => examplesCtrl.openModal(filterId),
    resetExamplesFilters: () => examplesCtrl.resetAllFilters(),
    getExamplesCatalog: () => ({ tiers: EXAMPLE_TIERS, categories: EXAMPLE_CATEGORIES, examples: EXAMPLES }),
    run: () => triggerRun(),
    stop: () => triggerStop(),
    format: () => triggerFormat(),
  };

  if (window.PaletteEngine) {
    window.PaletteEngine.initDom();
  }
  document.addEventListener('palettechange', (ev) => {
    syncActivePaletteTheme(ev && ev.detail ? ev.detail.colors : null);
  });
  syncActivePaletteTheme();

  if (el.btnPaletteCatalog) {
    el.btnPaletteCatalog.addEventListener('click', () => {
      if (window.PaletteEngine) window.PaletteEngine.openPaletteModal();
    });
  }

  const refitTerminalSoon = () => {
    requestAnimationFrame(() => {
      if (fitAddon && !el.panelOutput.classList.contains('hidden')) {
        try {
          fitAddon.fit();
          syncTerminalSizeToSab();
        } catch (_) {}
      }
    });
  };

  if (el.btnMaxEditor) {
    el.btnMaxEditor.addEventListener('click', () => {
      el.workspaceSplit.classList.remove('max-output');
      el.workspaceSplit.classList.toggle('max-editor');
      refitTerminalSoon();
    });
  }
  if (el.btnMaxOutput) {
    el.btnMaxOutput.addEventListener('click', () => {
      el.workspaceSplit.classList.remove('max-editor');
      el.workspaceSplit.classList.toggle('max-output');
      refitTerminalSoon();
    });
  }

  renderFileTabs();
  initSplitResizer();
  initFileModal();
  initShardsDrawer();
  initNetworkPanel();

  // Wire Toolbar & Tabs
  el.btnRun.addEventListener('click', () => triggerRun());
  el.btnStop.addEventListener('click', () => triggerStop());
  el.btnFormat.addEventListener('click', () => triggerFormat());
  el.btnShare.addEventListener('click', () => triggerShare());
  el.chkRelease.addEventListener('change', () => {
    state.release = el.chkRelease.checked;
    updateHeaderPrompt();
    saveWorkspaceToLocal();
  });
  el.stdinTextarea.addEventListener('input', () => {
    state.stdin = el.stdinTextarea.value;
    saveWorkspaceToLocal();
  });
  el.argvInput.addEventListener('input', () => {
    state.argv = el.argvInput.value;
    saveWorkspaceToLocal();
  });
  el.selExamples.addEventListener('change', () => {
    const ex = EXAMPLES.find((item) => item.id === el.selExamples.value);
    if (ex) {
      loadWorkspaceObject(ex);
      clearTerminal('Loaded example "' + ex.label + '". Press Run (Ctrl+Enter) to compile.');
    }
  });
  for (const tabBtn of el.panelTabs) {
    tabBtn.addEventListener('click', () => switchOutputPanel(tabBtn.dataset.panel));
  }
  el.btnPtyEof.addEventListener('click', () => sendPtyEof());
  el.btnClearOut.addEventListener('click', () => clearTerminal('Terminal cleared.'));
  el.btnCopyOut.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(readActiveXtermBufferText());
      el.btnCopyOut.textContent = '[ COPIED! ]';
      setTimeout(() => { el.btnCopyOut.textContent = '[ COPY ]'; }, 1200);
    } catch (_) {}
  });

  window.addEventListener('keydown', (ev) => {
    if ((ev.ctrlKey || ev.metaKey) && ev.key === 'Enter') {
      ev.preventDefault();
      triggerRun();
    }
  });

  // Warm up WebAssembly compiler worker immediately in the background
  ensureCompilerWorker();
}

boot();
