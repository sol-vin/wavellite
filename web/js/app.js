// =============================================================================
// Wavellite Main UI Application Orchestrator
// =============================================================================
// Connects CodeMirror 6 (Crystal syntax + diagnostics), multi-file workspace
// state, persistent WebAssembly Compiler Worker, disposable WebAssembly Sandbox
// Runner Worker, `#v1=` URL sharing, and `localStorage` autosave.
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
  setDiagnostics,
  lintGutter,
  closeBrackets,
  closeBracketsKeymap,
  autocompletion,
  completionKeymap,
  searchKeymap,
  highlightSelectionMatches,
} from '../vendor/codemirror.bundle.js';

import { createAnsiConverter } from './ansi.js';
import { EXAMPLES } from './examples.js';
import { encodeWorkspaceToHash, decodeWorkspaceFromHash } from './share.js';

const STORAGE_KEY = 'wavellite_workspace_v1';
const THEME_KEY = 'wavellite_theme_v1';

// Syntax highlight theme tuned for Crystal keywords, symbols, macros, and types
const wavelliteDarkHighlight = HighlightStyle.define([
  { tag: tags.keyword, color: '#34d399', fontWeight: '600' },
  { tag: [tags.controlKeyword, tags.definitionKeyword], color: '#10b981', fontWeight: '600' },
  { tag: [tags.typeName, tags.className, tags.namespace], color: '#38bdf8' },
  { tag: [tags.function(tags.variableName), tags.function(tags.propertyName)], color: '#93c5fd' },
  { tag: [tags.string, tags.special(tags.string)], color: '#fde047' },
  { tag: tags.regexp, color: '#fb923c' },
  { tag: [tags.number, tags.bool, tags.null], color: '#c084fc' },
  { tag: [tags.atom, tags.labelName], color: '#67e8f9' },
  { tag: tags.variableName, color: '#e2e8f0' },
  { tag: tags.propertyName, color: '#cbd5e1' },
  { tag: tags.operator, color: '#5eead4' },
  { tag: tags.comment, color: '#64748b', fontStyle: 'italic' },
  { tag: tags.meta, color: '#f472b6' },
]);

const wavelliteLightHighlight = HighlightStyle.define([
  { tag: tags.keyword, color: '#047857', fontWeight: '600' },
  { tag: [tags.controlKeyword, tags.definitionKeyword], color: '#059669', fontWeight: '600' },
  { tag: [tags.typeName, tags.className, tags.namespace], color: '#0369a1' },
  { tag: [tags.function(tags.variableName), tags.function(tags.propertyName)], color: '#1d4ed8' },
  { tag: [tags.string, tags.special(tags.string)], color: '#b45309' },
  { tag: tags.regexp, color: '#c2410c' },
  { tag: [tags.number, tags.bool, tags.null], color: '#7e22ce' },
  { tag: [tags.atom, tags.labelName], color: '#0e7490' },
  { tag: tags.variableName, color: '#0f172a' },
  { tag: tags.operator, color: '#0f766e' },
  { tag: tags.comment, color: '#64748b', fontStyle: 'italic' },
  { tag: tags.meta, color: '#be185d' },
]);

const crystalLang = StreamLanguage.define(crystal);
const langCompartment = new Compartment();
const themeCompartment = new Compartment();

// Workspace State
const state = {
  files: {},
  activeFile: 'main.cr',
  entry: 'main.cr',
  release: false,
  stdin: '',
  theme: localStorage.getItem(THEME_KEY) || 'dark',
  compilerReady: false,
  busyMode: null, // null | 'compiling' | 'running' | 'formatting'
  requestSeq: 0,
  activeRequestId: 0,
  diagnostics: [],
  stages: new Map(),
  rawTerminalText: '',
};

// DOM Elements
const el = {
  versionLabel: document.getElementById('compiler-version-label'),
  btnRun: document.getElementById('btn-run'),
  btnRunLabel: document.getElementById('btn-run-label'),
  btnStop: document.getElementById('btn-stop'),
  btnFormat: document.getElementById('btn-format'),
  chkRelease: document.getElementById('chk-release'),
  selExamples: document.getElementById('sel-examples'),
  btnShare: document.getElementById('btn-share'),
  btnShareLabel: document.getElementById('btn-share-label'),
  btnTheme: document.getElementById('btn-theme'),
  statusPill: document.getElementById('status-pill'),
  statusText: document.getElementById('status-text'),
  workspaceSplit: document.getElementById('workspace-split'),
  splitGutter: document.getElementById('split-gutter'),
  fileTabs: document.getElementById('file-tabs'),
  btnAddFile: document.getElementById('btn-add-file'),
  editorMount: document.getElementById('editor-mount'),
  cursorPos: document.getElementById('cursor-pos'),
  entryIndicator: document.getElementById('entry-indicator'),
  panelTabs: Array.from(document.querySelectorAll('.panel-tab')),
  diagBadge: document.getElementById('diag-badge'),
  btnCopyOut: document.getElementById('btn-copy-out'),
  btnClearOut: document.getElementById('btn-clear-out'),
  progressStrip: document.getElementById('progress-strip'),
  progressStageLabel: document.getElementById('progress-stage-label'),
  progressHeapLabel: document.getElementById('progress-heap-label'),
  progressBarFill: document.getElementById('progress-bar-fill'),
  panelOutput: document.getElementById('panel-output'),
  panelDiagnostics: document.getElementById('panel-diagnostics'),
  panelStages: document.getElementById('panel-stages'),
  panelStdin: document.getElementById('panel-stdin'),
  terminalOutput: document.getElementById('terminal-output'),
  diagnosticsList: document.getElementById('diagnostics-list'),
  stagesSummary: document.getElementById('stages-summary'),
  stagesList: document.getElementById('stages-list'),
  stdinTextarea: document.getElementById('stdin-textarea'),
  runExitBadge: document.getElementById('run-exit-badge'),
  runMetricsLabel: document.getElementById('run-metrics-label'),
  fileModal: document.getElementById('file-modal'),
  fileModalInput: document.getElementById('file-modal-input'),
  fileModalError: document.getElementById('file-modal-error'),
  fileModalCancel: document.getElementById('file-modal-cancel'),
  fileModalConfirm: document.getElementById('file-modal-confirm'),
};

const ansiOut = createAnsiConverter();
let editorView = null;
let suppressEditorSync = false;

// Worker Management
let compilerWorker = null;
let runnerWorker = null;
let cancelBuffer = null;
let cancelView = null;

if (typeof SharedArrayBuffer !== 'undefined') {
  try {
    cancelBuffer = new SharedArrayBuffer(4);
    cancelView = new Int32Array(cancelBuffer);
  } catch (_) {
    cancelBuffer = null;
    cancelView = null;
  }
}

function setStatus(kind, text) {
  el.statusPill.className = `status-pill status-${kind}`;
  el.statusText.textContent = text;
}

function setBusy(mode) {
  state.busyMode = mode;
  const isBusy = mode !== null;
  el.btnRun.classList.toggle('hidden', isBusy && (mode === 'compiling' || mode === 'running'));
  el.btnStop.classList.toggle('hidden', !(mode === 'compiling' || mode === 'running'));
  el.btnFormat.disabled = isBusy;
}

function switchOutputPanel(panelName) {
  for (const btn of el.panelTabs) {
    btn.classList.toggle('active', btn.dataset.panel === panelName);
  }
  el.panelOutput.classList.toggle('hidden', panelName !== 'output');
  el.panelDiagnostics.classList.toggle('hidden', panelName !== 'diagnostics');
  el.panelStages.classList.toggle('hidden', panelName !== 'stages');
  el.panelStdin.classList.toggle('hidden', panelName !== 'stdin');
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
      })
    );
  } catch (_) {}
}

function applyTheme(theme) {
  state.theme = theme === 'light' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', state.theme);
  localStorage.setItem(THEME_KEY, state.theme);
  if (editorView) {
    editorView.dispatch({
      effects: themeCompartment.reconfigure(
        syntaxHighlighting(state.theme === 'light' ? wavelliteLightHighlight : wavelliteDarkHighlight)
      ),
    });
  }
}

function clearTerminal(placeholder = '') {
  ansiOut.reset();
  state.rawTerminalText = '';
  if (placeholder) {
    el.terminalOutput.innerHTML = `<span class="terminal-placeholder">${placeholder}</span>`;
  } else {
    el.terminalOutput.innerHTML = '';
  }
}

function appendTerminal(text, cls = '') {
  if (!text) return;
  if (el.terminalOutput.querySelector('.terminal-placeholder')) {
    el.terminalOutput.innerHTML = '';
  }
  state.rawTerminalText += text;
  const html = ansiOut.toHtml(text);
  const span = document.createElement('span');
  if (cls) span.className = cls;
  span.innerHTML = html;
  el.terminalOutput.appendChild(span);
  el.panelOutput.scrollTop = el.panelOutput.scrollHeight;
}

function renderFileTabs() {
  el.fileTabs.innerHTML = '';
  const names = Object.keys(state.files);
  for (const name of names) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.role = 'tab';
    btn.className = 'file-tab' + (name === state.activeFile ? ' active' : '');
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
}

function selectFileTab(name) {
  if (!(name in state.files)) return;
  state.activeFile = name;
  renderFileTabs();
  if (editorView) {
    suppressEditorSync = true;
    const isCr = name.endsWith('.cr');
    editorView.dispatch({
      changes: { from: 0, to: editorView.state.doc.length, insert: state.files[name] },
      effects: langCompartment.reconfigure(isCr ? crystalLang : []),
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
    const to = Math.min(lineInfo.to, Math.max(from + (d.size || 1), from === lineInfo.to ? Math.max(lineInfo.from, from - 1) : from + 1));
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

// Compiler Worker Lifecycle
function ensureCompilerWorker() {
  if (compilerWorker) return compilerWorker;
  compilerWorker = new Worker('./js/wavellite_compiler.worker.js');
  state.compilerReady = false;

  compilerWorker.onmessage = (e) => {
    const msg = e.data || {};
    if (msg.type === 'boot-status') {
      setStatus('booting', msg.text);
      el.progressStrip.classList.remove('hidden');
      el.progressStageLabel.textContent = msg.text;
      el.progressHeapLabel.textContent = `${msg.percent || 0}%`;
      el.progressBarFill.style.width = `${msg.percent || 0}%`;
    } else if (msg.type === 'boot-error') {
      setStatus('error', 'Compiler boot failed');
      el.progressStrip.classList.add('hidden');
      appendTerminal(`\n[Compiler Boot Error] ${msg.message}\n`, 'terminal-stderr');
    } else if (msg.type === 'ready') {
      state.compilerReady = true;
      if (msg.versionBanner) {
        el.versionLabel.textContent = msg.versionBanner;
      }
      if (!state.busyMode) {
        el.progressStrip.classList.add('hidden');
        setStatus('ready', msg.fromCache ? 'Ready (Cached WASM)' : 'Ready');
      }
    } else if (msg.type === 'progress') {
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
        elapsedMs: msg.elapsedMs >= 0 ? msg.elapsedMs : (prev ? prev.elapsedMs : -1),
        heapMb: msg.heapMb || 0,
      });
      renderStagesPanel();
    } else if (msg.type === 'diag') {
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
        el.stagesSummary.textContent = `Compiled ${Object.keys(state.files).length} file(s) -> ${kb} KB WebAssembly side module in ${(compileMs / 1000).toFixed(2)}s.`;
        executeCompiledWasm(msg.requestId, msg.wasmBytes, compileMs);
      } else if (msg.exitCode === 130) {
        setBusy(null);
        setStatus('ready', 'Cancelled');
        el.runExitBadge.className = 'exit-badge exit-fail';
        el.runExitBadge.textContent = 'Cancelled';
        appendTerminal('\n[Compilation cancelled]\n', 'terminal-sys');
      } else {
        setBusy(null);
        setStatus('error', 'Compile Error');
        el.runExitBadge.className = 'exit-badge exit-fail';
        el.runExitBadge.textContent = `Compile Exit ${msg.exitCode}`;
        el.runMetricsLabel.textContent = `Compile failed in ${(compileMs / 1000).toFixed(2)}s`;
        for (const d of state.diagnostics) {
          appendTerminal((d.formatted || d.message) + '\n', 'terminal-stderr');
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

function executeCompiledWasm(requestId, wasmArrayBuffer, compileMs) {
  if (runnerWorker) {
    try { runnerWorker.terminate(); } catch (_) {}
    runnerWorker = null;
  }

  setBusy('running');
  setStatus('busy', 'Running WASM…');
  el.runExitBadge.className = 'exit-badge exit-idle';
  el.runExitBadge.textContent = 'Running…';
  el.runMetricsLabel.textContent = `Compiled in ${(compileMs / 1000).toFixed(2)}s`;

  runnerWorker = new Worker('./js/wavellite_runner.worker.js');
  runnerWorker.onmessage = (e) => {
    const msg = e.data || {};
    if (msg.requestId !== state.activeRequestId) return;
    if (msg.type === 'stdout') {
      appendTerminal(msg.text);
    } else if (msg.type === 'stderr') {
      appendTerminal(msg.text, 'terminal-stderr');
    } else if (msg.type === 'exit') {
      setBusy(null);
      setStatus('ready', 'Ready');
      const ok = msg.exitCode === 0;
      el.runExitBadge.className = 'exit-badge ' + (ok ? 'exit-ok' : 'exit-fail');
      el.runExitBadge.textContent = `Exit ${msg.exitCode}`;
      el.runMetricsLabel.textContent = `Compile: ${(compileMs / 1000).toFixed(2)}s • Run: ${msg.runtimeMs.toFixed(1)} ms`;
      if (!state.rawTerminalText) {
        appendTerminal('(Program exited with 0 bytes written to STDOUT)\n', 'terminal-sys');
      }
      try { runnerWorker.terminate(); } catch (_) {}
      runnerWorker = null;
    }
  };

  runnerWorker.onerror = (err) => {
    setBusy(null);
    setStatus('error', 'Runtime Error');
    appendTerminal(`\n[Worker Error] ${err.message || err}\n`, 'terminal-stderr');
    try { runnerWorker.terminate(); } catch (_) {}
    runnerWorker = null;
  };

  runnerWorker.postMessage(
    {
      cmd: 'run',
      requestId,
      entry: state.entry,
      files: state.files,
      stdin: state.stdin,
      wasmBytes: wasmArrayBuffer,
    },
    [wasmArrayBuffer]
  );
}

// User Actions
function triggerRun() {
  if (state.busyMode) return true;
  const reqId = ++state.requestSeq;
  state.activeRequestId = reqId;
  state.diagnostics = [];
  state.stages.clear();
  renderDiagnosticsPanel();
  renderStagesPanel();
  applyDiagnosticsToEditor();
  clearTerminal();
  switchOutputPanel('output');

  state.stdin = el.stdinTextarea.value;
  state.release = el.chkRelease.checked;
  saveWorkspaceToLocal();

  if (cancelView) Atomics.store(cancelView, 0, 0);
  setBusy('compiling');
  setStatus('busy', state.compilerReady ? 'Compiling…' : 'Booting & Compiling…');
  el.runExitBadge.className = 'exit-badge exit-idle';
  el.runExitBadge.textContent = 'Compiling…';

  const w = ensureCompilerWorker();
  w.postMessage({
    cmd: 'build',
    requestId: reqId,
    entry: state.entry,
    files: state.files,
    release: state.release,
    cancelBuffer,
  });
  return true;
}

function triggerStop() {
  if (!state.busyMode) return;
  state.activeRequestId = ++state.requestSeq;

  if (state.busyMode === 'running' && runnerWorker) {
    try { runnerWorker.terminate(); } catch (_) {}
    runnerWorker = null;
    setBusy(null);
    setStatus('ready', 'Stopped');
    el.runExitBadge.className = 'exit-badge exit-fail';
    el.runExitBadge.textContent = 'Terminated';
    appendTerminal('\n[Execution terminated by user]\n', 'terminal-sys');
    return;
  }

  if (state.busyMode === 'compiling') {
    if (cancelView) {
      Atomics.store(cancelView, 0, 1);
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
    appendTerminal('\n[Compilation cancelled by user]\n', 'terminal-sys');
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
    el.btnShareLabel.textContent = 'Copied URL!';
  } catch (_) {
    el.btnShareLabel.textContent = 'URL Updated!';
  }
  setTimeout(() => {
    el.btnShareLabel.textContent = 'Share';
  }, 1800);
}

function loadWorkspaceObject(ws) {
  state.files = Object.assign({}, ws.files);
  state.entry = ws.entry && ws.entry in state.files ? ws.entry : Object.keys(state.files)[0];
  state.activeFile = ws.activeFile && ws.activeFile in state.files ? ws.activeFile : state.entry;
  state.release = Boolean(ws.release);
  state.stdin = ws.stdin || '';
  state.diagnostics = [];
  el.chkRelease.checked = state.release;
  el.stdinTextarea.value = state.stdin;
  renderDiagnosticsPanel();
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
      el.fileModalError.textContent = 'Enter a valid relative filename (e.g. helper.cr or data.txt).';
      el.fileModalError.classList.remove('hidden');
      return;
    }
    if (raw in state.files) {
      el.fileModalError.textContent = `File '${raw}' already exists in this workspace.`;
      el.fileModalError.classList.remove('hidden');
      return;
    }
    state.files[raw] = raw.endsWith('.cr') ? `# ${raw}\n` : '';
    close();
    selectFileTab(raw);
    editorView.focus();
  };

  el.btnAddFile.addEventListener('click', () => {
    el.fileModal.classList.remove('hidden');
    el.fileModalInput.focus();
  });
  el.fileModalCancel.addEventListener('click', close);
  el.fileModalConfirm.addEventListener('click', confirmAdd);
  el.fileModalInput.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter') confirmAdd();
    if (ev.key === 'Escape') close();
  });
  el.fileModal.addEventListener('click', (ev) => {
    if (ev.target === el.fileModal) close();
  });
}

// Boot Application
async function boot() {
  // Populate Examples Dropdown
  for (const ex of EXAMPLES) {
    const opt = document.createElement('option');
    opt.value = ex.id;
    opt.textContent = ex.label;
    el.selExamples.appendChild(opt);
  }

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
  state.entry = initialWs.entry && initialWs.entry in state.files ? initialWs.entry : Object.keys(state.files)[0];
  state.activeFile = initialWs.activeFile && initialWs.activeFile in state.files ? initialWs.activeFile : state.entry;
  state.release = Boolean(initialWs.release);
  state.stdin = initialWs.stdin || '';

  el.chkRelease.checked = state.release;
  el.stdinTextarea.value = state.stdin;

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
      langCompartment.of(state.activeFile.endsWith('.cr') ? crystalLang : []),
      themeCompartment.of(
        syntaxHighlighting(state.theme === 'light' ? wavelliteLightHighlight : wavelliteDarkHighlight)
      ),
      keymap.of([
        { key: 'Mod-Enter', run: () => triggerRun() },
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

  // Expose minimal automation hook for browser E2E verification
  window.__wavelliteApp = {
    getCode: () => editorView.state.doc.toString(),
    setCode: (code) => {
      editorView.dispatch({
        changes: { from: 0, to: editorView.state.doc.length, insert: code },
      });
    },
    getState: () => state,
    run: triggerRun,
    stop: triggerStop,
    format: triggerFormat,
  };

  applyTheme(state.theme);
  renderFileTabs();
  initSplitResizer();
  initFileModal();

  // Wire Toolbar & Tabs
  el.btnRun.addEventListener('click', triggerRun);
  el.btnStop.addEventListener('click', triggerStop);
  el.btnFormat.addEventListener('click', triggerFormat);
  el.btnShare.addEventListener('click', triggerShare);
  el.btnTheme.addEventListener('click', () => applyTheme(state.theme === 'dark' ? 'light' : 'dark'));
  el.chkRelease.addEventListener('change', () => {
    state.release = el.chkRelease.checked;
    saveWorkspaceToLocal();
  });
  el.stdinTextarea.addEventListener('input', () => {
    state.stdin = el.stdinTextarea.value;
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
  el.btnClearOut.addEventListener('click', () => clearTerminal('Output cleared.'));
  el.btnCopyOut.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(state.rawTerminalText);
      el.btnCopyOut.textContent = 'Copied!';
      setTimeout(() => { el.btnCopyOut.textContent = 'Copy'; }, 1200);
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
