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
import { EXAMPLE_CATEGORIES, EXAMPLES } from './examples.js';
import { encodeWorkspaceToHash, decodeWorkspaceFromHash } from './share.js';
import {
  DEFAULT_SHARD_YML,
  QUICK_ADD_SHARDS,
  parseShardYmlDependencies,
  resolveAndFetchShards,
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
  installedShards: [],
  syncedShardYml: null,
  activePanel: 'output',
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
  examplesSearchInput: document.getElementById('examples-search-input'),
  examplesCategoryBar: document.getElementById('examples-category-bar'),
  examplesCategoryDesc: document.getElementById('examples-category-desc'),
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
  shardsStatusLine: document.getElementById('shards-status-line'),
  shardsInstalledList: document.getElementById('shards-installed-list'),
  btnAddFile: document.getElementById('btn-add-file'),
  editorMount: document.getElementById('editor-mount'),
  cursorPos: document.getElementById('cursor-pos'),
  entryIndicator: document.getElementById('entry-indicator'),
  panelTabs: Array.from(document.querySelectorAll('.panel-tab')),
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
  panelOutput: document.getElementById('panel-output'),
  panelNetwork: document.getElementById('panel-network'),
  panelDiagnostics: document.getElementById('panel-diagnostics'),
  panelStages: document.getElementById('panel-stages'),
  panelStdin: document.getElementById('panel-stdin'),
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
    if (portCount > 0) {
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

function switchOutputPanel(panelName) {
  state.activePanel = panelName;
  for (const btn of el.panelTabs) {
    btn.classList.toggle('active', btn.dataset.panel === panelName);
  }
  el.panelOutput.classList.toggle('hidden', panelName !== 'output');
  el.panelNetwork.classList.toggle('hidden', panelName !== 'network');
  el.panelDiagnostics.classList.toggle('hidden', panelName !== 'diagnostics');
  el.panelStages.classList.toggle('hidden', panelName !== 'stages');
  el.panelStdin.classList.toggle('hidden', panelName !== 'stdin');

  if (panelName === 'output' && fitAddon && xterm) {
    requestAnimationFrame(() => {
      try {
        fitAddon.fit();
        syncTerminalSizeToSab();
      } catch (_) {}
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
// Browser Shards Manager (`shard.yml` + IndexedDB)
// -----------------------------------------------------------------------------
function renderInstalledShards() {
  const count = state.installedShards.length;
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
  state.files['shard.yml'] = yml;
  state.syncedShardYml = null;
  selectFileTab('shard.yml');
  saveWorkspaceToLocal();
}

async function syncWorkspaceShards({ forceRefresh = false } = {}) {
  const yml = state.files['shard.yml'];
  if (!yml || !yml.trim()) {
    state.mountedShardFiles = {};
    state.installedShards = [];
    state.syncedShardYml = '';
    renderInstalledShards();
    el.shardsStatusLine.textContent = 'No shard.yml present in workspace.';
    return true;
  }

  let deps = [];
  try {
    deps = parseShardYmlDependencies(yml);
  } catch (err) {
    el.shardsStatusLine.textContent = err.message || String(err);
    writeTerminal(`\n[Shards Error] ${err.message || err}\n`, 'stderr');
    return false;
  }

  if (deps.length === 0) {
    state.mountedShardFiles = {};
    state.installedShards = [];
    state.syncedShardYml = yml;
    renderInstalledShards();
    el.shardsStatusLine.textContent = 'No runtime dependencies declared in shard.yml.';
    return true;
  }

  const prevBusy = state.busyMode;
  if (!prevBusy) setBusy('shards');
  syncRuntimeStatusUI();
  el.progressStrip.classList.remove('hidden');
  el.progressBarFill.style.width = '35%';

  try {
    const res = await resolveAndFetchShards(yml, {
      forceRefresh,
      onProgress: (msg) => {
        el.progressStageLabel.textContent = `[Shards] ${msg}`;
        el.shardsStatusLine.textContent = msg;
      },
    });
    state.mountedShardFiles = res.files;
    state.installedShards = res.installed;
    state.syncedShardYml = yml;
    renderInstalledShards();
    const summary = `Synced ${res.installed.length} shard(s) (${Object.keys(res.files).length} source files mounted in lib/).`;
    el.shardsStatusLine.textContent = summary;
    return true;
  } catch (err) {
    const msg = err && err.message ? err.message : String(err);
    el.shardsStatusLine.textContent = `Error: ${msg}`;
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

  el.btnShards.addEventListener('click', () => {
    el.shardsDrawer.classList.toggle('hidden');
  });
  el.btnCloseShards.addEventListener('click', () => {
    el.shardsDrawer.classList.add('hidden');
  });
  el.btnOpenShardYml.addEventListener('click', () => {
    if (!('shard.yml' in state.files)) {
      state.files['shard.yml'] = DEFAULT_SHARD_YML;
    }
    selectFileTab('shard.yml');
  });
  el.btnSyncShards.addEventListener('click', () => {
    syncWorkspaceShards({ forceRefresh: true });
  });
  el.btnClearShards.addEventListener('click', async () => {
    await clearShardsCache();
    state.mountedShardFiles = {};
    state.installedShards = [];
    state.syncedShardYml = null;
    renderInstalledShards();
    el.shardsStatusLine.textContent = 'Cleared IndexedDB shards cache.';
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

      const prev = state.stages.get(msg.stageIdx);
      state.stages.set(msg.stageIdx, {
        cleanName: baseName,
        elapsedMs: msg.elapsedMs >= 0 ? msg.elapsedMs : prev ? prev.elapsedMs : -1,
        heapMb: msg.heapMb || 0,
      });
      renderStagesPanel();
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
        const kb = (msg.wasmBytes.byteLength / 1024).toFixed(1);
        const shardCount = state.installedShards.length;
        el.stagesSummary.textContent = `Compiled ${Object.keys(state.files).length} workspace file(s)${shardCount ? ` + ${shardCount} shard(s)` : ''} -> ${kb} KB Asyncify WebAssembly side module in ${(compileMs / 1000).toFixed(2)}s.`;
        executeCompiledWasm(msg.requestId, msg.wasmBytes, compileMs);
      } else if (msg.exitCode === 130) {
        setBusy(null);
        setStatus('ready', 'Cancelled');
        el.runExitBadge.className = 'exit-badge exit-fail';
        el.runExitBadge.textContent = 'Cancelled';
        writeTerminal('\r\n[Compilation cancelled]\r\n', 'sys');
      } else {
        setBusy(null);
        setStatus('error', 'Compile Error');
        el.runExitBadge.className = 'exit-badge exit-fail';
        el.runExitBadge.textContent = `Compile Exit ${msg.exitCode}`;
        el.runMetricsLabel.textContent = `Compile failed in ${(compileMs / 1000).toFixed(2)}s`;
        for (const d of state.diagnostics) {
          writeTerminal((d.formatted || d.message) + '\n', 'stderr');
        }
        if (state.diagnostics.length > 0) {
          switchOutputPanel('output');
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
  activePtySab = null;
  activePtyCtrl = null;
  activePtyRing = null;
  activeNetSab = null;
  activeNetCtrl = null;
  activeNetRing = null;
}

function executeCompiledWasm(requestId, wasmArrayBuffer, compileMs) {
  if (runnerWorker) {
    try { runnerWorker.terminate(); } catch (_) {}
    runnerWorker = null;
  }
  state.ptyWaitingInput = false;
  state.lastRunHadFiberError = false;
  cleanupRunState({ preservePortHistory: false });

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
  }

  setBusy('running');
  syncRuntimeStatusUI();
  el.runMetricsLabel.textContent = `Compiled in ${(compileMs / 1000).toFixed(2)}s`;
  if (xterm) xterm.focus();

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
      if (!state.rawTerminalText) {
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

  const mergedRuntimeFiles = Object.assign({}, state.mountedShardFiles, state.files);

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
  const reqId = ++state.requestSeq;
  state.activeRequestId = reqId;
  state.diagnostics = [];
  state.stages.clear();
  state.ptyWaitingInput = false;
  state.lastRunHadFiberError = false;
  cleanupRunState({ preservePortHistory: false });
  renderDiagnosticsPanel();
  renderStagesPanel();
  applyDiagnosticsToEditor();
  clearTerminal();
  if (state.activePanel !== 'network') {
    switchOutputPanel('output');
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
    state.installedShards = [];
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

function loadWorkspaceObject(ws) {
  abortActiveWorkSilently();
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
  if (!('shard.yml' in state.files)) {
    state.mountedShardFiles = {};
    state.installedShards = [];
    renderInstalledShards();
  }
  el.chkRelease.checked = state.release;
  el.stdinTextarea.value = state.stdin;
  el.argvInput.value = state.argv;
  renderDiagnosticsPanel();
  renderStagesPanel();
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

// Categorized Examples Dropdown & SOL.VIN Feature Catalog Modal
function initExamplesCatalog() {
  if (el.btnExamplesLabel) {
    el.btnExamplesLabel.textContent = `[ EXAMPLES (${EXAMPLES.length}) ]`;
  }

  // 1. Populate <optgroup> categorized quick-jump select
  const byCat = new Map();
  for (const cat of EXAMPLE_CATEGORIES) byCat.set(cat.id, []);
  for (const ex of EXAMPLES) {
    const cid = byCat.has(ex.category) ? ex.category : EXAMPLE_CATEGORIES[0].id;
    byCat.get(cid).push(ex);
  }

  for (const cat of EXAMPLE_CATEGORIES) {
    const items = byCat.get(cat.id) || [];
    if (items.length === 0) continue;
    const grp = document.createElement('optgroup');
    grp.label = `[ ${cat.label.toUpperCase()} (${items.length}) ]`;
    for (const ex of items) {
      const opt = document.createElement('option');
      opt.value = ex.id;
      opt.textContent = ex.label;
      grp.appendChild(opt);
    }
    el.selExamples.appendChild(grp);
  }

  // 2. Interactive Catalog Modal
  let activeCategory = 'all';
  let searchQuery = '';

  const closeModal = () => {
    if (el.examplesModalOverlay) el.examplesModalOverlay.classList.add('hidden');
  };

  const openModal = (catId = null) => {
    if (catId) activeCategory = catId;
    renderCatalog();
    if (el.examplesModalOverlay) {
      el.examplesModalOverlay.classList.remove('hidden');
      if (el.examplesSearchInput) el.examplesSearchInput.focus();
    }
  };

  const selectExampleItem = (ex) => {
    loadWorkspaceObject(ex);
    const catObj = EXAMPLE_CATEGORIES.find((c) => c.id === ex.category);
    const catTag = catObj ? `[${catObj.label}] ` : '';
    clearTerminal(`Loaded ${catTag}"${ex.label}". Press [ RUN ] (Ctrl+Enter) to compile and execute.`);
    closeModal();
  };

  function renderCatalog() {
    if (!el.examplesCategoryBar || !el.examplesCatalogGrid) return;
    el.examplesCategoryBar.innerHTML = '';

    const allBtn = document.createElement('button');
    allBtn.type = 'button';
    allBtn.className = 'example-cat-btn' + (activeCategory === 'all' ? ' active' : '');
    allBtn.dataset.category = 'all';
    allBtn.innerHTML = `${uiSvg('list')} <span>[ ALL (${EXAMPLES.length}) ]</span>`;
    allBtn.addEventListener('click', () => {
      activeCategory = 'all';
      renderCatalog();
    });
    el.examplesCategoryBar.appendChild(allBtn);

    for (const cat of EXAMPLE_CATEGORIES) {
      const count = (byCat.get(cat.id) || []).length;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'example-cat-btn' + (activeCategory === cat.id ? ' active' : '');
      btn.dataset.category = cat.id;
      btn.innerHTML = `${uiSvg(cat.icon || 'code')} <span>[ ${cat.label.toUpperCase()} (${count}) ]</span>`;
      btn.addEventListener('click', () => {
        activeCategory = cat.id;
        renderCatalog();
      });
      el.examplesCategoryBar.appendChild(btn);
    }

    if (el.examplesCategoryDesc) {
      if (activeCategory === 'all') {
        el.examplesCategoryDesc.textContent =
          `Showing all ${EXAMPLES.length} verified Crystal WebAssembly workspaces across ${EXAMPLE_CATEGORIES.length} categories.`;
      } else {
        const curCat = EXAMPLE_CATEGORIES.find((c) => c.id === activeCategory);
        el.examplesCategoryDesc.textContent = curCat ? `${curCat.label} — ${curCat.desc}` : '';
      }
    }

    const q = searchQuery.trim().toLowerCase();
    const filtered = EXAMPLES.filter((ex) => {
      if (activeCategory !== 'all' && ex.category !== activeCategory) return false;
      if (!q) return true;
      const hay = [
        ex.label,
        ex.summary || '',
        ex.category || '',
        ...(ex.tags || []),
        ...Object.keys(ex.files || {}),
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });

    el.examplesCatalogGrid.innerHTML = '';
    if (filtered.length === 0) {
      el.examplesCatalogGrid.innerHTML = '<div class="empty-state">No Crystal examples match your filter.</div>';
      return;
    }

    for (const ex of filtered) {
      const catObj = EXAMPLE_CATEGORIES.find((c) => c.id === ex.category);
      const fileKeys = Object.keys(ex.files || {});
      const hasShardYml = 'shard.yml' in (ex.files || {});
      const metaParts = [];
      if (fileKeys.length > 1) metaParts.push(`${fileKeys.length} FILES`);
      if (hasShardYml) metaParts.push('SHARD.YML');
      if (ex.interactive) metaParts.push('INTERACTIVE');

      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'example-card';
      card.dataset.exampleId = ex.id;

      const tagsHtml = (ex.tags || [])
        .map((t) => `<span class="example-tag">${t}</span>`)
        .join('');

      card.innerHTML = `
        <div>
          <div class="example-card-top">
            <span class="example-card-cat">[ ${(catObj ? catObj.label : ex.category || 'CRYSTAL').toUpperCase()} ]</span>
            <span class="example-card-meta">${metaParts.length ? '[ ' + metaParts.join(' • ') + ' ]' : '[ 1 FILE ]'}</span>
          </div>
          <div class="example-card-title">${ex.label}</div>
          <p class="example-card-summary">${ex.summary || ''}</p>
        </div>
        <div class="example-card-tags">${tagsHtml}</div>
      `;
      card.addEventListener('click', () => selectExampleItem(ex));
      el.examplesCatalogGrid.appendChild(card);
    }
  }

  if (el.btnExamplesModal) {
    el.btnExamplesModal.addEventListener('click', () => openModal());
  }
  if (el.examplesModalClose) {
    el.examplesModalClose.addEventListener('click', closeModal);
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

  return { openModal, closeModal };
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

  state.files = Object.assign({}, initialWs.files);
  const initKeys = Object.keys(state.files);
  const initCr = initKeys.find((k) => k.endsWith('.cr')) || initKeys[0];
  state.entry = initialWs.entry && initialWs.entry in state.files ? initialWs.entry : initCr;
  state.activeFile = initialWs.activeFile && initialWs.activeFile in state.files ? initialWs.activeFile : state.entry;
  state.release = Boolean(initialWs.release);
  state.stdin = initialWs.stdin || '';
  state.argv = initialWs.argv || '';

  el.chkRelease.checked = state.release;
  el.stdinTextarea.value = state.stdin;
  el.argvInput.value = state.argv;

  initXterm();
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
    switchPanel: (name) => switchOutputPanel(name),
    openExamplesModal: (catId) => examplesCtrl.openModal(catId),
    getExamplesCatalog: () => ({ categories: EXAMPLE_CATEGORIES, examples: EXAMPLES }),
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
    el.selExamples.selectedIndex = 0;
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
