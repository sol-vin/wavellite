// =============================================================================
// Headless Chromium / Edge Real-Browser Static Site E2E Verification Spec
// =============================================================================
// Uses Node 22/24 built-in WebSocket + Chrome DevTools Protocol (CDP
// `--remote-debugging-port=0`, zero npm deps!) to serve `dist/` WITHOUT
// COOP/COEP headers (matching GitHub Pages 1-to-1) and verify:
//   1. `coi-serviceworker.js` activates `window.crossOriginIsolated === true`
//      + streaming `wavellite_compiler.wasm.gz` decompression & CacheStorage
//   2. SOL.VIN PaletteEngine (100+ palettes, modal, live swap) & Categorized
//      Examples Catalog modal (8 categories, 40 Crystal feature workspaces)
//   3. Complete real-browser compilation & execution of ALL 40 EXAMPLES:
//      - All 37 deterministic examples (stdlib, macros, YAML, C ABI, VFS,
//        loopback TCP/UDP, full-stack HTTP+WS, `icyleaf/markd` shard, etc.)
//      - All 3 interactive examples (`opal_tui`, `http_ws_server`,
//        `dual_tcp_udp_interactive`)
//   4. Virtual Port Listening GUI (`#terminal-ports-strip`, `#net-badge`,
//      `#net-ports-list` live & closed-port history, HTTP/WS/TCP/UDP traffic)
//   5. `[ STOP ]` / `[ RUN ]` button & status state machine across compile,
//      run, listening ports, raw TUI, waiting-for-STDIN, mid-compile cancel +
//      immediate re-run, infinite-loop termination, and example switching!
//   6. CodeMirror 6 in-WASM `Crystal.format`, diagnostics, and `#v1=` sharing
// =============================================================================

import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { EXAMPLE_TIERS, EXAMPLE_CATEGORIES, EXAMPLES } from '../web/js/examples.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');
const distRoot = path.join(repoRoot, 'dist');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.wasm': 'application/wasm',
  '.gz': 'application/gzip',
  '.zip': 'application/zip',
  '.svg': 'image/svg+xml',
};

function findBrowserExecutable() {
  if (process.env.CHROME_BIN && fs.existsSync(process.env.CHROME_BIN)) {
    return process.env.CHROME_BIN;
  }
  const candidates = process.platform === 'win32'
    ? [
        'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
        'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
        'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
        'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
      ]
    : [
        '/usr/bin/google-chrome',
        '/usr/bin/google-chrome-stable',
        '/usr/bin/chromium-browser',
        '/usr/bin/chromium',
      ];
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  throw new Error('No headless Chromium/Chrome/Edge binary found for E2E browser spec.');
}

function startStaticServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const u = new URL(req.url || '/', 'http://127.0.0.1');
      let rel = decodeURIComponent(u.pathname);
      if (rel.endsWith('/')) rel += 'index.html';
      const full = path.resolve(distRoot, '.' + rel);
      if (!full.startsWith(distRoot) || !fs.existsSync(full) || !fs.statSync(full).isFile()) {
        res.writeHead(404);
        res.end('Not Found');
        return;
      }
      const ext = path.extname(full).toLowerCase();
      res.writeHead(200, {
        'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
        'Content-Length': fs.statSync(full).size,
      });
      fs.createReadStream(full).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      resolve({ server, port: server.address().port });
    });
  });
}

async function launchCdpBrowser(browserBin, userDataDir) {
  const proc = spawn(
    browserBin,
    [
      '--headless=new',
      '--no-sandbox',
      '--enable-webgl',
      '--ignore-gpu-blocklist',
      '--use-gl=angle',
      '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader',
      '--disable-dev-shm-usage',
      '--no-first-run',
      '--no-default-browser-check',
      '--remote-debugging-port=0',
      `--user-data-dir=${userDataDir}`,
      'about:blank',
    ],
    { stdio: ['ignore', 'pipe', 'pipe'] }
  );

  const wsEndpoint = await new Promise((resolve, reject) => {
    let stderrAcc = '';
    const timer = setTimeout(() => reject(new Error('Timed out waiting for DevTools WS URL:\n' + stderrAcc)), 20000);
    proc.stderr.on('data', (chunk) => {
      stderrAcc += chunk.toString('utf8');
      const m = /DevTools listening on (ws:\/\/[^\s]+)/.exec(stderrAcc);
      if (m) {
        clearTimeout(timer);
        resolve(m[1]);
      }
    });
    proc.on('exit', (code) => {
      clearTimeout(timer);
      reject(new Error(`Browser exited early (${code}):\n${stderrAcc}`));
    });
  });

  const baseHttp = wsEndpoint.replace(/^ws:/, 'http:').replace(/\/devtools\/browser\/.*$/, '');
  const targets = await (await fetch(`${baseHttp}/json/list`)).json();
  const pageTarget = targets.find((t) => t.type === 'page');
  assert.ok(pageTarget, 'No page target found in headless browser');

  const ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
  await new Promise((res, rej) => {
    ws.addEventListener('open', res, { once: true });
    ws.addEventListener('error', rej, { once: true });
  });

  let seq = 0;
  const pending = new Map();
  const uncaughtPageExceptions = [];

  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(typeof ev.data === 'string' ? ev.data : ev.data.toString());
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(msg.error.message));
      else resolve(msg.result);
    } else if (msg.method === 'Runtime.exceptionThrown') {
      const details = msg.params && msg.params.exceptionDetails;
      const text = (details && (details.exception?.description || details.text)) || 'Unknown Runtime exception';
      uncaughtPageExceptions.push(text);
    }
  });

  function send(method, params = {}, callTimeoutMs = 25000) {
    const id = ++seq;
    ws.send(JSON.stringify({ id, method, params }));
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        if (pending.has(id)) {
          pending.delete(id);
          reject(new Error(`CDP ${method} timed out after ${callTimeoutMs}ms`));
        }
      }, callTimeoutMs);
      pending.set(id, {
        resolve: (v) => { clearTimeout(timer); resolve(v); },
        reject: (e) => { clearTimeout(timer); reject(e); },
      });
    });
  }

  async function evaluate(expression) {
    const res = await send('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (res.exceptionDetails) {
      throw new Error('Page JS Exception: ' + JSON.stringify(res.exceptionDetails));
    }
    return res.result ? res.result.value : undefined;
  }

  async function evaluateWithTimeout(expression, perCallMs = 15000) {
    return await Promise.race([
      evaluate(expression),
      new Promise((_, rej) => setTimeout(() => rej(new Error('CDP Runtime.evaluate timed out after ' + perCallMs + 'ms')), perCallMs)),
    ]);
  }

  async function waitFor(predicateExpr, timeoutMs = 120000) {
    const start = Date.now();
    let lastEvalErr = null;
    while (Date.now() - start < timeoutMs) {
      try {
        const val = await evaluateWithTimeout(predicateExpr, 12000);
        if (val) return val;
      } catch (err) {
        lastEvalErr = err && err.message ? err.message : String(err);
      }
      await new Promise((r) => setTimeout(r, 120));
    }
    let debugState = null;
    try {
      debugState = await evaluateWithTimeout(`({
        coi: window.crossOriginIsolated,
        status: document.getElementById('status-text')?.textContent,
        statusClass: document.getElementById('status-pill')?.className,
        exit: document.getElementById('run-exit-badge')?.textContent,
        btnRunHidden: document.getElementById('btn-run')?.classList.contains('hidden'),
        btnStopHidden: document.getElementById('btn-stop')?.classList.contains('hidden'),
        busy: window.__wavelliteApp?.getState()?.busyMode,
        ptyRaw: window.__wavelliteApp?.getState()?.ptyRaw,
        ptyWaiting: window.__wavelliteApp?.getState()?.ptyWaitingInput,
        ports: Array.from(window.__wavelliteApp?.getState()?.listeningPorts?.keys() || []),
        portHistory: Array.from(window.__wavelliteApp?.getState()?.runPortHistory?.keys() || []),
        shards: window.__wavelliteApp?.getState()?.installedShards,
        diags: window.__wavelliteApp?.getState()?.diagnostics,
        fb: window.__wavelliteApp?.getFramebufferStats?.(),
        features: window.__wavelliteApp?.getProgramFeatures?.(),
        term: window.__wavelliteApp?.getTerminalText(),
      })`, 8000);
    } catch (_) {}
    throw new Error(`Timed out waiting for (${predicateExpr}) [lastEvalErr=${lastEvalErr}]. Current UI state: ${JSON.stringify(debugState)}`);
  }

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Log.enable');
  await send('Emulation.setDeviceMetricsOverride', {
    width: 1440,
    height: 900,
    deviceScaleFactor: 2,
    mobile: false,
  });

  async function screenshot(filename) {
    const dir = process.env.WAVELLITE_SCREENSHOT_DIR;
    if (!dir) return;
    fs.mkdirSync(dir, { recursive: true });
    const snap = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(dir, filename), Buffer.from(snap.data, 'base64'));
  }

  async function clickSelector(selector) {
    const pt = await evaluate(`(() => {
      const el = document.querySelector(${JSON.stringify(selector)});
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };
    })()`);
    assert.ok(pt, `clickSelector: element not found for ${selector}`);
    await send('Input.dispatchMouseEvent', {
      type: 'mousePressed',
      x: pt.x,
      y: pt.y,
      button: 'left',
      clickCount: 1,
    });
    await send('Input.dispatchMouseEvent', {
      type: 'mouseReleased',
      x: pt.x,
      y: pt.y,
      button: 'left',
      clickCount: 1,
    });
  }

  return { proc, ws, send, evaluate, waitFor, screenshot, clickSelector, uncaughtPageExceptions };
}

const EXPECTED_OUTPUT_SNIPPETS = {
  tour: /Welcome to Wavellite!/,
  control_loops_truthiness: /Collatz\(19\)/,
  unicode_strings_graphemes: /Graphemes :/,
  blocks_yield_dsl: /Built HTML: <section id="hero">/,
  procs_closures_callbacks: /Captured Math\.sqrt:/,
  guard_clauses_tuples: /Parsed config:/,
  arrays_hashes_sets: /fib\[35\]=9227465/,
  enumerable_transforms: /Horner\(x=4\) : 2\(4³\) - 3\(4\) \+ 7 = 123/,
  sorting_grouping_tally: /RLE Chunk  : AAABBBCCCCAAADDDDE -> 3A3B4C3A4D1E/,
  classes_inheritance_props: /Total created: 2/,
  enums_and_mixins: /ID-0002 -> web_link_kit\.zip/,
  basic_files_json: /Hardest sample : Corundum \(Mohs 9\.0\)/,
  delegation_visibility_hooks: /Transferred 2 frames/,
  phantom_units_overloads: /Speed = 12\.0 m\/s/,
  macro_hygiene_splats_ast: /Hygienic Gensym : nested=40 \| outer acc=9999/,
  macro_hooks_method_missing: /sol-vin-wavellite-crystal-1-20/,
  macro_finished_command_registry: /Al3\(PO4\)2\(OH,F\)3\.5H2O/,
  lapis_nested_export_groups: /@thr_ab_boost_ratio : Float64/,
  lapis_class_rewriter_node: /shots_fired=4, energy=74\.0/,
  nested_http_router_dsl: /Stored assay wavellite\[slot=A3\] body=mohs=3\.5/,
  recursive_bitfield_packet_macro: /urgent=true encrypted=false v=4 ch=19 seq=2741 crc=0x2A7/,
  macro_memoize_decorator: /Grid Lattice Paths \(12x12\)\s+= 2704156/,
  compile_time_dimensional_units_dsl: /Power \(P=W\/t\): 450\.0 W/,
  lapis_match_destructuring: /CRITICAL_BOSS\(ObsidianWarden, sev=9\)/,
  lapis_typed_signals_operators: /Wavellite Colossus shattered!/,
  lapis_signal_bus_singleton: /POD: Extraction beacon armed \(450g payload\)/,
  lapis_onready_pool_dsl: /DisposedNodeError: 'Muzzle'/,
  lapis_frame_arena_dsl: /frames=3 \| final_offset=0B/,
  lapis_tween_await_dsl: /Final Airlock : locked=false, pressure=0\.0 kPa, openness=1\.0/,
  lapis_unified_fsm: /Final Drone : mode=vent/,
  hierarchical_hfsm_guards_dsl: /ENTER :scram_lockout \(CONTROL RODS DROPPED\)/,
  lapis_celestine_builders: /Encounter : spire_gate_ambush \[layer=3/,
  hierarchical_ui_tree_builder: /WAVELLITE \/\/ DECLARATIVE UI TREE BUILDER/,
  fluent_sql_query_builder_dsl: /SELECT minerals\.name, minerals\.system, minerals\.mohs FROM minerals WHERE/,
  lapis_tactical_encounter_sim: /VICTORY \(Boss Shattered\)/,
  actor_pipeline_channels: /Actor Pipeline Totals \(sum=780\)/,
  pubsub_rwlock_fibers: /Subscriber\(metrics\) processed 4 events/,
  json_yaml_serializable: /Roundtrip equality check: true/,
  ini_prettyprint_path: /LinkWasm\(/,
  html_mime_bsearch: /bsearch >= 300 : value=500 at index=3/,
  semver_levenshtein_humanize: /did you mean 'format'\? \(distance=2\)/,
  bitfields_wrapping_intrinsics: /caught OverflowError on 255_u8 \+ 1_u8/,
  boxed_closures_ring_buffer: /Drained FastRing\(4\) : \[10, 20, 30, 40\]/,
  multifile: /Lambertian Raycast Sphere/,
  pratt_bytecode_vm: /Final Top-of-Stack : 120\.0/,
  mini_query_engine: /QUERY 2: GROUP BY system/,
  dag_task_scheduler: /All 8 DAG tasks succeeded cleanly! Final target: binaryen_asyncify/,
  ansi_mandelbrot_explorer: /24-Bit TrueColor Mandelbrot Set/,
  shard_markd_markdown: /<h1>Wavellite Browser Shards<\/h1>/,
  http_fullstack_roundtrip: /WS  \/events -> ACK\(PING-FROM-CLIENT, count=2\)/,
  tcp_udp_loopback: /\[UDP\] UDP_PONG:MINERAL-TELEMETRY-OK/,
  ansi_game_of_life: /Toroidal Conway's Game of Life/,
  repl_script_calculator: /= 1\.0/,
};

async function main() {
  console.log('=== Wavellite Real-Browser Static Site E2E Spec (CDP 86-Example + Raylib WebGL2 Framebuffer + DOO-CR Verification) ===');
  assert.equal(EXAMPLE_TIERS.length, 4, 'Expected 4 example tiers');
  assert.equal(EXAMPLE_CATEGORIES.length, 16, 'Expected 16 example categories');
  assert.equal(EXAMPLES.length, 86, `Expected 86 examples in catalog, got ${EXAMPLES.length}`);

  const browserBin = findBrowserExecutable();
  console.log(`Using headless browser (CDP): ${browserBin}`);

  const { server, port } = await startStaticServer();
  const baseUrl = `http://127.0.0.1:${port}/`;
  const tmpProfile = fs.mkdtempSync(path.join(os.tmpdir(), 'wavellite-e2e-'));

  let cdp = null;
  try {
    cdp = await launchCdpBrowser(browserBin, tmpProfile);

    // -------------------------------------------------------------------------
    // 1. Navigate & verify coi-serviceworker cross-origin isolation + compiler boot
    // -------------------------------------------------------------------------
    console.log(`[1/9] Opening ${baseUrl} and verifying coi-serviceworker + WASM compiler boot...`);
    await cdp.send('Page.navigate', { url: baseUrl });
    await cdp.waitFor(
      `window.crossOriginIsolated === true && window.__wavelliteApp && (window.__wavelliteApp.getState().compilerReady === true || document.getElementById('status-text')?.textContent === 'Compiler boot failed')`,
      120000
    );
    const bootReady = await cdp.evaluate(`window.__wavelliteApp.getState().compilerReady`);
    assert.equal(bootReady, true, 'Compiler failed to boot: ' + (await cdp.evaluate(`window.__wavelliteApp.getTerminalText()`)));
    const ciGhToken = process.env.GH_TOKEN || process.env.GITHUB_TOKEN || '';
    if (ciGhToken) {
      await cdp.evaluate(`localStorage.setItem('wavellite_github_token', ${JSON.stringify(ciGhToken)})`);
    }
    const bootUi = await cdp.evaluate(`({
      coi: window.crossOriginIsolated,
      sab: typeof SharedArrayBuffer === 'function',
      status: document.getElementById('status-text').textContent,
      exitBadge: document.getElementById('run-exit-badge').textContent,
      runHidden: document.getElementById('btn-run').classList.contains('hidden'),
      stopHidden: document.getElementById('btn-stop').classList.contains('hidden'),
      stripHidden: document.getElementById('terminal-ports-strip').classList.contains('hidden'),
      examplesBtn: document.getElementById('btn-examples-label').textContent,
    })`);
    assert.equal(bootUi.coi, true, 'Expected coi-serviceworker.js to activate window.crossOriginIsolated');
    assert.equal(bootUi.sab, true, 'Expected SharedArrayBuffer to be enabled');
    assert.match(bootUi.status, /Ready/);
    assert.equal(bootUi.exitBadge, 'Idle');
    assert.equal(bootUi.runHidden, false, 'Expected [ RUN ] visible at idle');
    assert.equal(bootUi.stopHidden, true, 'Expected [ STOP ] hidden at idle');
    assert.equal(bootUi.stripHidden, true, 'Expected #terminal-ports-strip hidden when no ports open');
    assert.equal(bootUi.examplesBtn, '[ EXAMPLES (86) ]');
    console.log(`      Cross-Origin Isolated (${bootUi.coi}), Compiler ready (${bootUi.status}), Catalog=${bootUi.examplesBtn}.`);

    // -------------------------------------------------------------------------
    // 2. SOL.VIN PaletteEngine & Two-Pane Tiered Examples Explorer (4 tracks, 16 categories, 86 examples + #tag system)
    // -------------------------------------------------------------------------
    console.log('[2/10] Testing SOL.VIN PaletteEngine & Two-Pane Examples Explorer (4 tracks, 16 categories, 86 cards, #tags)...');
    const palInit = await cdp.evaluate(`({
      count: window.PaletteEngine?.palettes?.length || 0,
      id: document.documentElement.getAttribute('data-palette'),
      cubeLines: document.querySelectorAll('#header-cube-app .cube-edge').length,
    })`);
    assert.ok(palInit.count >= 100, `Expected >= 100 SOL.VIN palettes, got ${palInit.count}`);
    assert.equal(palInit.id, 'warm_paper');
    assert.equal(palInit.cubeLines, 12, 'Expected 12 wireframe SVG edges in #header-cube-app');

    await cdp.evaluate(`document.getElementById('btn-palette-catalog').click()`);
    await cdp.waitFor(`document.querySelectorAll('#palette-picker-grid .palette-grid-item-btn').length >= 100`, 10000);
    await cdp.screenshot('wavellite_palette_catalog.png');

    await cdp.evaluate(`document.querySelector('#palette-picker-grid [data-palette-id="catppuccin_mocha"]').click()`);
    const palAfter = await cdp.evaluate(`({
      id: document.documentElement.getAttribute('data-palette'),
      bgVar: document.documentElement.style.getPropertyValue('--bg-color').trim(),
      label: document.getElementById('palette-name-label')?.textContent,
    })`);
    assert.equal(palAfter.id, 'catppuccin_mocha');
    assert.equal(palAfter.bgVar.toLowerCase(), '#1e1e2e');

    await cdp.evaluate(`document.getElementById('btn-examples-modal').click()`);
    await cdp.waitFor(
      `!document.getElementById('examples-modal-overlay').classList.contains('hidden') && document.querySelectorAll('#examples-catalog-grid .example-card').length === 86`,
      10000
    );
    const modalStats = await cdp.evaluate(`({
      tierTabs: document.querySelectorAll('#examples-tier-bar .example-tier-tab').length,
      traitBtns: document.querySelectorAll('#examples-trait-bar .example-trait-btn').length,
      catBtns: document.querySelectorAll('#examples-category-bar .example-cat-btn').length,
      sections: document.querySelectorAll('#examples-catalog-grid .examples-section-block').length,
      tagChips: document.querySelectorAll('#examples-tag-bar .example-tag-chip').length,
      cards: document.querySelectorAll('#examples-catalog-grid .example-card').length,
    })`);
    assert.equal(modalStats.tierTabs, 5, 'Expected [ ALL TRACKS ] + 4 progressive tier tabs');
    assert.equal(modalStats.traitBtns, 4, 'Expected 4 trait filter toggles (FRAMEBUFFER, MULTI-FILE, INTERACTIVE, SHARD.YML)');
    assert.equal(modalStats.catBtns, 17, 'Expected [ ALL CATEGORIES ] + 16 category buttons in sidebar');
    assert.equal(modalStats.sections, 16, 'Expected 16 grouped category section headers in main pane');
    assert.ok(modalStats.tagChips >= 10, `Expected >= 10 interactive #tag chips, got ${modalStats.tagChips}`);
    assert.equal(modalStats.cards, 86, 'Expected 86 example cards in modal');
    await cdp.screenshot('wavellite_examples_catalog.png');

    // Verify progressive Tier tabs cleanly isolate Basic (16), Advanced (25), Macros & DSLs (24), and Whole Programs (21)
    await cdp.evaluate(`document.querySelector('#examples-tier-bar [data-tier="basic"]').click()`);
    const basicCount = await cdp.evaluate(`document.querySelectorAll('#examples-catalog-grid .example-card').length`);
    assert.equal(basicCount, 16, 'Expected 16 cards in 01 // Basic & Fundamentals track');

    await cdp.evaluate(`document.querySelector('#examples-tier-bar [data-tier="advanced"]').click()`);
    const advCount = await cdp.evaluate(`document.querySelectorAll('#examples-catalog-grid .example-card').length`);
    assert.equal(advCount, 25, 'Expected 25 cards in 02 // Advanced & Stdlib track');

    await cdp.evaluate(`document.querySelector('#examples-tier-bar [data-tier="macros_dsl"]').click()`);
    const dslCount = await cdp.evaluate(`document.querySelectorAll('#examples-catalog-grid .example-card').length`);
    assert.equal(dslCount, 24, 'Expected 24 cards in 03 // Macros & DSLs track');
    await cdp.screenshot('wavellite_examples_macros_dsl.png');

    await cdp.evaluate(`document.querySelector('#examples-tier-bar [data-tier="programs"]').click()`);
    const progCount = await cdp.evaluate(`document.querySelectorAll('#examples-catalog-grid .example-card').length`);
    assert.equal(progCount, 21, 'Expected 21 cards in 04 // Whole Programs & Apps track');
    await cdp.screenshot('wavellite_examples_programs.png');

    // Verify [ FRAMEBUFFER ] trait filter isolates the 6 Raylib / DOOM framebuffer workspaces
    await cdp.evaluate(`document.querySelector('#examples-tier-bar [data-tier="all"]').click()`);
    await cdp.evaluate(`document.querySelector('#examples-trait-bar .example-trait-btn[data-trait="framebuffer"]').click()`);
    const fbTraitIds = await cdp.evaluate(
      `Array.from(document.querySelectorAll('#examples-catalog-grid .example-card')).map((c) => c.dataset.exampleId)`
    );
    assert.equal(fbTraitIds.length, 6, `Expected 6 cards under [ FRAMEBUFFER ] trait filter, got ${fbTraitIds}`);
    assert.ok(fbTraitIds.includes('raylib_drawing_zoo') && fbTraitIds.includes('doom_doo_cr'));
    await cdp.evaluate(`document.querySelector('#examples-trait-bar .example-trait-btn[data-trait="framebuffer"]').click()`);

    // Test interactive #lapis tag filtering + [ MULTI-FILE ] trait toggle + 1-click card [ RUN ]!
    await cdp.evaluate(`document.querySelector('#examples-tier-bar [data-tier="all"]').click()`);
    await cdp.evaluate(`document.querySelector('#examples-tag-bar .example-tag-chip[data-tag="lapis"]').click()`);
    await cdp.evaluate(`document.querySelector('#examples-trait-bar .example-trait-btn[data-trait="multifile"]').click()`);
    const tagFilteredIds = await cdp.evaluate(
      `Array.from(document.querySelectorAll('#examples-catalog-grid .example-card')).map((c) => c.dataset.exampleId)`
    );
    assert.ok(tagFilteredIds.includes('lapis_unified_fsm'), `Expected lapis_unified_fsm in #lapis + MULTI-FILE filter, got ${tagFilteredIds}`);

    // Click the 1-click [ RUN ] button directly on the lapis_unified_fsm card!
    await cdp.evaluate(`document.querySelector('#examples-catalog-grid [data-example-id="lapis_unified_fsm"] .example-card-run-btn').click()`);
    await cdp.waitFor(
      `document.getElementById('examples-modal-overlay').classList.contains('hidden') && window.__wavelliteApp.getState().busyMode === null && document.getElementById('run-exit-badge').textContent === 'Exit 0'`,
      75000
    );
    const fsmQuickRunOut = await cdp.evaluate(`window.__wavelliteApp.getRawOutput()`);
    assert.match(fsmQuickRunOut, /Final Drone : mode=vent/);

    // Reset explorer filters back to full 80-card catalog
    await cdp.evaluate(`window.__wavelliteApp.resetExamplesFilters()`);
    console.log(`      PaletteEngine (${palInit.count} palettes) & Two-Pane Tiered Examples Explorer (16 Basic / 25 Advanced / 24 Macros & DSLs / 15 Programs + #tags + 1-click RUN) OK.`);

    // -------------------------------------------------------------------------
    // 3. Run ALL 77 Deterministic Examples End-to-End Through Browser UI!
    // -------------------------------------------------------------------------
    const onlyFilter = process.env.WAVELLITE_ONLY_EXAMPLES
      ? new Set(process.env.WAVELLITE_ONLY_EXAMPLES.split(',').map((s) => s.trim()).filter(Boolean))
      : null;
    const allDeterministic = EXAMPLES.filter((ex) => !ex.interactive);
    assert.equal(allDeterministic.length, 77, `Expected 77 deterministic examples, got ${allDeterministic.length}`);
    const deterministicExamples = onlyFilter
      ? allDeterministic.filter((ex) => onlyFilter.has(ex.id))
      : allDeterministic;
    console.log(`[3/9] Compiling & running ${deterministicExamples.length} deterministic examples via browser UI...`);

    for (let i = 0; i < deterministicExamples.length; i++) {
      const ex = deterministicExamples[i];
      await cdp.evaluate(
        `(() => { const sel = document.getElementById('sel-examples'); sel.value = ${JSON.stringify(ex.id)}; sel.dispatchEvent(new Event('change')); })()`
      );

      // Verify clean pre-run button & status state after selecting example
      const preState = await cdp.evaluate(`({
        runHidden: document.getElementById('btn-run').classList.contains('hidden'),
        stopHidden: document.getElementById('btn-stop').classList.contains('hidden'),
        netBadgeHidden: document.getElementById('net-badge').classList.contains('hidden'),
        stripHidden: document.getElementById('terminal-ports-strip').classList.contains('hidden'),
        exitBadge: document.getElementById('run-exit-badge').textContent,
        statusText: document.getElementById('status-text').textContent,
      })`);
      assert.equal(preState.runHidden, false, `[${ex.id}] Expected #btn-run visible before run`);
      assert.equal(preState.stopHidden, true, `[${ex.id}] Expected #btn-stop hidden before run`);
      assert.equal(preState.netBadgeHidden, true, `[${ex.id}] Expected #net-badge hidden before run`);
      assert.equal(preState.stripHidden, true, `[${ex.id}] Expected #terminal-ports-strip hidden before run`);
      assert.equal(preState.exitBadge, 'Idle', `[${ex.id}] Expected Idle badge before run`);
      assert.equal(preState.statusText, 'Ready', `[${ex.id}] Expected Ready status before run`);

      // Click [ RUN ] and assert immediate busy transition ([ STOP ] visible, [ RUN ] hidden)
      const duringClick = await cdp.evaluate(`(() => {
        document.getElementById('btn-run').click();
        return {
          busyMode: window.__wavelliteApp.getState().busyMode,
          runHidden: document.getElementById('btn-run').classList.contains('hidden'),
          stopHidden: document.getElementById('btn-stop').classList.contains('hidden'),
          statusClass: document.getElementById('status-pill').className,
        };
      })()`);
      assert.ok(duringClick.busyMode !== null, `[${ex.id}] Expected busyMode set immediately on click`);
      assert.equal(duringClick.runHidden, true, `[${ex.id}] Expected #btn-run hidden while busy`);
      assert.equal(duringClick.stopHidden, false, `[${ex.id}] Expected #btn-stop visible while busy`);
      assert.match(duringClick.statusClass, /status-busy/, `[${ex.id}] Expected status-busy while running`);

      const timeoutMs = 150000;
      await cdp.waitFor(`window.__wavelliteApp.getState().busyMode === null`, timeoutMs);
      await new Promise((r) => setTimeout(r, 60));

      const postState = await cdp.evaluate(`({
        runHidden: document.getElementById('btn-run').classList.contains('hidden'),
        stopHidden: document.getElementById('btn-stop').classList.contains('hidden'),
        netBadgeHidden: document.getElementById('net-badge').classList.contains('hidden'),
        stripHidden: document.getElementById('terminal-ports-strip').classList.contains('hidden'),
        statusText: document.getElementById('status-text').textContent,
        statusClass: document.getElementById('status-pill').className,
        exitBadge: document.getElementById('run-exit-badge').textContent,
        netPortsTitle: document.getElementById('net-ports-title').textContent,
        netPortsText: document.getElementById('net-ports-list').textContent,
        term: window.__wavelliteApp.getTerminalText(),
        raw: window.__wavelliteApp.getRawOutput(),
      })`);

      assert.equal(postState.runHidden, false, `[${ex.id}] Expected #btn-run visible after completion`);
      assert.equal(postState.stopHidden, true, `[${ex.id}] Expected #btn-stop hidden after completion`);
      assert.equal(postState.netBadgeHidden, true, `[${ex.id}] Expected #net-badge hidden after completion`);
      assert.equal(postState.stripHidden, true, `[${ex.id}] Expected #terminal-ports-strip hidden after completion`);
      assert.equal(postState.exitBadge, 'Exit 0', `[${ex.id}] Expected 'Exit 0', got '${postState.exitBadge}' (output: ${postState.raw})`);
      assert.equal(postState.statusText, 'Ready', `[${ex.id}] Expected status 'Ready', got '${postState.statusText}'`);
      assert.match(postState.statusClass, /status-ready/, `[${ex.id}] Expected status-ready pill`);
      assert.ok(postState.term.trim().length > 0, `[${ex.id}] Expected non-empty xterm output`);
      assert.ok(!postState.raw.includes('Unhandled exception'), `[${ex.id}] Unexpected unhandled exception: ${postState.raw}`);

      if (EXPECTED_OUTPUT_SNIPPETS[ex.id]) {
        assert.match(postState.raw, EXPECTED_OUTPUT_SNIPPETS[ex.id], `[${ex.id}] Output mismatch:\n${postState.raw}`);
      }

      if (ex.id === 'tour') {
        await cdp.screenshot('wavellite_tour_output.png');
      } else if (ex.id === 'ansi_mandelbrot_explorer') {
        await cdp.screenshot('wavellite_mandelbrot.png');
      } else if (ex.id === 'shard_markd_markdown') {
        await cdp.screenshot('wavellite_multifile.png');
      } else if (ex.id === 'tcp_udp_loopback') {
        assert.match(postState.raw, /asyncify -> TCP_ACK\(yficnysa\)/);
        assert.match(postState.raw, /crystal -> TCP_ACK\(latsyrc\)/);
        assert.match(postState.raw, /wavellite -> TCP_ACK\(etillevaw\)/);
        assert.match(postState.netPortsTitle, /2 BOUND IN LAST RUN/);
        assert.match(postState.netPortsText, /TCP 127\.0\.0\.1:9001 \(CLOSED\)/);
        assert.match(postState.netPortsText, /UDP 127\.0\.0\.1:9002 \(CLOSED\)/);
      } else if (ex.id === 'http_fullstack_roundtrip') {
        assert.match(postState.netPortsTitle, /1 BOUND IN LAST RUN/);
        assert.match(postState.netPortsText, /TCP 127\.0\.0\.1:8192 \(CLOSED\)/);
      }

      console.log(`      ✓ (${i + 1}/${deterministicExamples.length}) [${ex.category}] ${ex.id}`);
    }

    // -------------------------------------------------------------------------
    // 4. Interactive Example #58: `opal_tui` (`sol-vin/opal` + Raw PTY Status)
    // -------------------------------------------------------------------------
    if (!onlyFilter || onlyFilter.has('opal_tui')) {
    console.log('[4/10] Testing interactive example #58: opal_tui (sol-vin/opal shard + Raw PTY TUI)...');
    await cdp.evaluate(`(() => { const sel = document.getElementById('sel-examples'); sel.value = 'opal_tui'; sel.dispatchEvent(new Event('change')); })()`);
    await cdp.evaluate(`document.getElementById('btn-run').click()`);

    await cdp.waitFor(
      `window.__wavelliteApp.getState().ptyRaw === true && window.__wavelliteApp.getTerminalText().includes('Opal TEA TUI inside Wavellite WebAssembly')`,
      120000
    );
    const tuiUi = await cdp.evaluate(`({
      statusText: document.getElementById('status-text').textContent,
      exitBadge: document.getElementById('run-exit-badge').textContent,
      stopHidden: document.getElementById('btn-stop').classList.contains('hidden'),
      shards: window.__wavelliteApp.getState().installedShards,
    })`);
    assert.equal(tuiUi.statusText, 'Interactive TUI (Raw PTY)');
    assert.equal(tuiUi.exitBadge, 'Running TUI');
    assert.equal(tuiUi.stopHidden, false, 'Expected [ STOP ] visible while Opal TUI is running');
    assert.ok(Array.isArray(tuiUi.shards) && tuiUi.shards.some((s) => s.name === 'opal'));

    await cdp.evaluate(`window.__wavelliteApp.resizeTerminal(104, 28)`);
    await cdp.evaluate(`window.__wavelliteApp.sendTerminalInput('j+')`);
    await cdp.waitFor(
      `window.__wavelliteApp.getTerminalText().includes('104x28') && window.__wavelliteApp.getTerminalText().includes('70%') && window.__wavelliteApp.getTerminalText().includes('(Na,Ca)8(AlSiO4)6(S,SO4)2')`,
      15000
    );
    await cdp.screenshot('wavellite_opal_tui.png');

    await cdp.evaluate(`window.__wavelliteApp.sendTerminalInput('q')`);
    await cdp.waitFor(`document.getElementById('run-exit-badge').textContent === 'Exit 0'`, 15000);
    await new Promise((r) => setTimeout(r, 100));
    const afterOpal = await cdp.evaluate(`({
      status: document.getElementById('status-text').textContent,
      runHidden: document.getElementById('btn-run').classList.contains('hidden'),
      stopHidden: document.getElementById('btn-stop').classList.contains('hidden'),
      term: window.__wavelliteApp.getTerminalText(),
    })`);
    assert.equal(afterOpal.status, 'Ready');
    assert.equal(afterOpal.runHidden, false);
    assert.equal(afterOpal.stopHidden, true);
    assert.match(afterOpal.term, /Exited Opal TUI cleanly! Final selection: Lapis Lazuli \(Energy 70%\)/);
    console.log('      ✓ (78/86) [prog_tui] opal_tui verified (Raw PTY status, resize, keyboard, clean Exit 0).');
    }

    // -------------------------------------------------------------------------
    // 5. Interactive Example #59: `http_ws_server` (Port Strip + HTTP + WS + Stop)
    // -------------------------------------------------------------------------
    if (!onlyFilter || onlyFilter.has('http_ws_server')) {
    console.log('[5/10] Testing interactive example #59: http_ws_server (Virtual Port GUI + HTTP + WebSocket)...');
    await cdp.evaluate(`(() => { const sel = document.getElementById('sel-examples'); sel.value = 'http_ws_server'; sel.dispatchEvent(new Event('change')); })()`);
    await cdp.evaluate(`document.getElementById('btn-run').click()`);
    await cdp.waitFor(`document.getElementById('net-badge').textContent === '1'`, 90000);

    const httpListenUi = await cdp.evaluate(`({
      status: document.getElementById('status-text').textContent,
      exitBadge: document.getElementById('run-exit-badge').textContent,
      stripHidden: document.getElementById('terminal-ports-strip').classList.contains('hidden'),
      stripText: document.getElementById('terminal-ports-strip').textContent,
      stopHidden: document.getElementById('btn-stop').classList.contains('hidden'),
    })`);
    assert.equal(httpListenUi.status, 'Listening (TCP :8080)');
    assert.equal(httpListenUi.exitBadge, 'Listening (1)');
    assert.equal(httpListenUi.stripHidden, false, 'Expected #terminal-ports-strip visible when server listens');
    assert.match(httpListenUi.stripText, /TCP 127\.0\.0\.1:8080/);
    assert.equal(httpListenUi.stopHidden, false);

    // Click the port chip directly in #terminal-ports-strip to jump to [ NETWORK ]
    await cdp.evaluate(`document.querySelector('#terminal-ports-list .net-port-chip').click()`);
    const jumpedToNetwork = await cdp.evaluate(`!document.getElementById('panel-network').classList.contains('hidden') && document.getElementById('net-http-port').value === '8080'`);
    assert.equal(jumpedToNetwork, true, 'Expected clicking terminal port chip to jump to Network tab on port 8080');

    await cdp.evaluate(`document.getElementById('net-http-path').value = '/api/status'`);
    const netResp = await cdp.evaluate(`window.__wavelliteApp.sendHttpRequest()`);
    assert.ok(netResp && netResp.statusCode === 200, 'Expected HTTP 200 from in-WASM Crystal HTTP::Server');
    const parsedApi = JSON.parse(netResp.bodyText);
    assert.equal(parsedApi.server, 'Wavellite Crystal HTTP::Server');
    assert.equal(parsedApi.wasm, true);
    await new Promise((r) => setTimeout(r, 120));
    await cdp.screenshot('wavellite_network_server.png');

    // Test 1-click WebSocket send (queues frame until 101 Switching Protocols completes!)
    await cdp.evaluate(`(() => {
      document.querySelector('.net-mode-btn[data-net-mode="ws"]').click();
      document.getElementById('net-stream-port').value = '8080';
      document.getElementById('net-stream-path').value = '/ws';
      document.getElementById('net-stream-payload').value = 'hello-crystal-ws';
      document.getElementById('btn-net-stream-send').click();
    })()`);
    await cdp.waitFor(
      `document.getElementById('net-stream-log').textContent.includes('101 Switching Protocols') && document.getElementById('net-stream-log').textContent.includes('← [WS] Crystal WASM echo: HELLO-CRYSTAL-WS')`,
      15000
    );

    // Click [ STOP ] and assert clean termination + closed port history preserved
    await cdp.evaluate(`document.getElementById('btn-stop').click()`);
    await cdp.waitFor(`document.getElementById('run-exit-badge').textContent === 'Terminated'`, 10000);
    const afterHttpStop = await cdp.evaluate(`({
      status: document.getElementById('status-text').textContent,
      runHidden: document.getElementById('btn-run').classList.contains('hidden'),
      stopHidden: document.getElementById('btn-stop').classList.contains('hidden'),
      netBadgeHidden: document.getElementById('net-badge').classList.contains('hidden'),
      stripHidden: document.getElementById('terminal-ports-strip').classList.contains('hidden'),
      netPortsText: document.getElementById('net-ports-list').textContent,
    })`);
    assert.equal(afterHttpStop.status, 'Stopped');
    assert.equal(afterHttpStop.runHidden, false);
    assert.equal(afterHttpStop.stopHidden, true);
    assert.equal(afterHttpStop.netBadgeHidden, true);
    assert.equal(afterHttpStop.stripHidden, true);
    assert.match(afterHttpStop.netPortsText, /TCP 127\.0\.0\.1:8080 \(CLOSED\)/);
    console.log('      ✓ (79/86) [prog_servers] http_ws_server verified (Port Strip, HTTP 200, WS echo, Stop).');
    }

    // -------------------------------------------------------------------------
    // 6. Interactive Example #60: `dual_tcp_udp_interactive` (:9090 + :9091 + Switch While Running!)
    // -------------------------------------------------------------------------
    if (!onlyFilter || onlyFilter.has('dual_tcp_udp_interactive')) {
    console.log('[6/10] Testing interactive example #60: dual_tcp_udp_interactive (:9090 TCP + :9091 UDP + live example switch)...');
    await cdp.evaluate(`window.__wavelliteApp.switchPanel('output')`);
    await cdp.evaluate(`(() => { const sel = document.getElementById('sel-examples'); sel.value = 'dual_tcp_udp_interactive'; sel.dispatchEvent(new Event('change')); })()`);
    await cdp.evaluate(`document.getElementById('btn-run').click()`);
    await cdp.waitFor(`document.getElementById('net-badge').textContent === '2'`, 90000);

    const dualUi = await cdp.evaluate(`({
      status: document.getElementById('status-text').textContent,
      exitBadge: document.getElementById('run-exit-badge').textContent,
      stripChips: document.querySelectorAll('#terminal-ports-list .net-port-chip').length,
      netChips: document.querySelectorAll('#net-ports-list .net-port-chip').length,
    })`);
    assert.equal(dualUi.status, 'Listening (TCP :9090, UDP :9091)');
    assert.equal(dualUi.exitBadge, 'Listening (2)');
    assert.equal(dualUi.stripChips, 2);
    assert.equal(dualUi.netChips, 2);
    await cdp.screenshot('wavellite_dual_ports.png');

    // Test Raw TCP KV session on :9090
    await cdp.evaluate(`(() => {
      window.__wavelliteApp.switchPanel('network');
      document.querySelector('.net-mode-btn[data-net-mode="tcp"]').click();
      document.getElementById('net-stream-port').value = '9090';
      document.getElementById('net-stream-payload').value = 'GET mineral';
      document.getElementById('btn-net-stream-send').click();
    })()`);
    await cdp.waitFor(
      `document.getElementById('net-stream-log').textContent.includes('← [TCP] VALUE mineral=Wavellite')`,
      15000
    );
    await cdp.evaluate(`document.getElementById('btn-net-stream-close').click()`);

    // Click the UDP :9091 port chip -> verify auto-switch to UDP mode + port 9091, then send STATS datagram
    await cdp.evaluate(`(() => {
      const chips = Array.from(document.querySelectorAll('#net-ports-list .net-port-chip'));
      const udpChip = chips.find((c) => c.textContent.includes('UDP 127.0.0.1:9091'));
      if (udpChip) udpChip.click();
    })()`);
    const udpChipSelected = await cdp.evaluate(`({
      mode: window.__wavelliteApp.getState().netMode,
      port: document.getElementById('net-stream-port').value,
    })`);
    assert.equal(udpChipSelected.mode, 'udp');
    assert.equal(udpChipSelected.port, '9091');

    await cdp.evaluate(`(() => {
      document.getElementById('net-stream-payload').value = 'STATS';
      document.getElementById('btn-net-stream-send').click();
    })()`);
    await cdp.waitFor(
      `document.getElementById('net-stream-log').textContent.includes('← [UDP] UDP_STATS keys=3 ops=2')`,
      15000
    );

    // Switch example WHILE dual_tcp_udp_interactive is actively listening -> assert clean reset!
    await cdp.evaluate(`(() => { const sel = document.getElementById('sel-examples'); sel.value = 'stdin_stats'; sel.dispatchEvent(new Event('change')); })()`);
    const afterSwitchWhileRunning = await cdp.evaluate(`({
      busy: window.__wavelliteApp.getState().busyMode,
      status: document.getElementById('status-text').textContent,
      exitBadge: document.getElementById('run-exit-badge').textContent,
      runHidden: document.getElementById('btn-run').classList.contains('hidden'),
      stopHidden: document.getElementById('btn-stop').classList.contains('hidden'),
      netBadgeHidden: document.getElementById('net-badge').classList.contains('hidden'),
      stripHidden: document.getElementById('terminal-ports-strip').classList.contains('hidden'),
    })`);
    assert.equal(afterSwitchWhileRunning.busy, null);
    assert.equal(afterSwitchWhileRunning.status, 'Ready');
    assert.equal(afterSwitchWhileRunning.exitBadge, 'Idle');
    assert.equal(afterSwitchWhileRunning.runHidden, false, 'Switching example while running must restore [ RUN ]');
    assert.equal(afterSwitchWhileRunning.stopHidden, true, 'Switching example while running must hide [ STOP ]');
    assert.equal(afterSwitchWhileRunning.netBadgeHidden, true, 'Switching example while running must clear #net-badge');
    assert.equal(afterSwitchWhileRunning.stripHidden, true, 'Switching example while running must hide #terminal-ports-strip');
    console.log('      ✓ (80/86) [prog_servers] dual_tcp_udp_interactive verified (:9090 TCP, :9091 UDP, clean reset on example switch).');
    }

    // -------------------------------------------------------------------------
    // 7. Interactive Cooked STDIN (`Waiting for STDIN…`) & Mid-Compile Stop -> Immediate Run
    // -------------------------------------------------------------------------
    console.log('[7/10] Testing live cooked STDIN (Waiting for STDIN…) & mid-compile [ STOP ] -> immediate [ RUN ]...');
    await cdp.evaluate(`(() => { const sel = document.getElementById('sel-examples'); sel.value = 'stdin_stats'; sel.dispatchEvent(new Event('change')); })()`);
    await cdp.evaluate(`(() => {
      window.__wavelliteApp.switchPanel('output');
      const ta = document.getElementById('stdin-textarea');
      ta.value = '';
      ta.dispatchEvent(new Event('input'));
      document.getElementById('btn-run').click();
    })()`);
    await cdp.waitFor(
      `document.getElementById('status-text').textContent === 'Waiting for STDIN…' && document.getElementById('run-exit-badge').textContent === 'Awaiting STDIN'`,
      60000
    );
    await cdp.evaluate(`window.__wavelliteApp.sendTerminalInput('10\\n20\\n30\\n')`);
    await new Promise((r) => setTimeout(r, 100));
    await cdp.evaluate(`document.getElementById('btn-pty-eof').click()`);
    await cdp.waitFor(
      `document.getElementById('run-exit-badge').textContent === 'Exit 0' && window.__wavelliteApp.getTerminalText().includes('Mean   : 20.0')`,
      15000
    );

    // Mid-compile [ STOP ] followed immediately by [ RUN ]
    await cdp.evaluate(`window.__wavelliteApp.setCode("puts \\"cancel_then_rerun_#{21 * 2}\\"")`);
    await cdp.evaluate(`(() => {
      document.getElementById('btn-run').click();
      document.getElementById('btn-stop').click();
    })()`);
    const afterMidCompileStop = await cdp.evaluate(`({
      status: document.getElementById('status-text').textContent,
      exitBadge: document.getElementById('run-exit-badge').textContent,
      runHidden: document.getElementById('btn-run').classList.contains('hidden'),
      stopHidden: document.getElementById('btn-stop').classList.contains('hidden'),
    })`);
    assert.equal(afterMidCompileStop.status, 'Cancelled');
    assert.equal(afterMidCompileStop.exitBadge, 'Cancelled');
    assert.equal(afterMidCompileStop.runHidden, false);
    assert.equal(afterMidCompileStop.stopHidden, true);

    await cdp.evaluate(`document.getElementById('btn-run').click()`);
    await cdp.waitFor(
      `document.getElementById('run-exit-badge').textContent === 'Exit 0' && window.__wavelliteApp.getTerminalText().includes('cancel_then_rerun_42')`,
      75000
    );
    console.log('      Live cooked STDIN & mid-compile [ STOP ] -> immediate [ RUN ] verified.');

    // -------------------------------------------------------------------------
    // 8. In-WASM Formatter, Right-Edge Pop-Out Stats & Compiler Sidebar & Infinite-Loop [ STOP ]
    // -------------------------------------------------------------------------
    console.log('[8/10] Testing in-WASM Crystal.format, Right-Edge Pop-Out Stats & Compiler Sidebar, and infinite-loop [ STOP ]...');
    await cdp.evaluate(`window.__wavelliteApp.selectTab('main.cr')`);
    await cdp.evaluate(`window.__wavelliteApp.setCode("def add(a,b)\\na+b\\nend\\nputs add(2,3)")`);
    await cdp.evaluate(`document.getElementById('btn-format').click()`);
    await cdp.waitFor(`window.__wavelliteApp.getCode().includes("def add(a, b)\\n  a + b\\nend")`, 15000);

    // Verify non-output panels (Diagnostics & Compiler Stages) are NOT tabs inside #sandbox-panel-tabs
    const outputTabPanels = await cdp.evaluate(
      `Array.from(document.querySelectorAll('#sandbox-panel-tabs .panel-tab')).map((b) => b.dataset.panel)`
    );
    assert.ok(!outputTabPanels.includes('diagnostics') && !outputTabPanels.includes('stages'), `Expected diagnostics/stages moved out of #output-window tabs, got ${outputTabPanels}`);

    await cdp.evaluate(`window.__wavelliteApp.setCode("def broken(x : Int32) : String\\n  x + 1\\nend\\nbroken(5)\\n")`);
    await cdp.evaluate(`document.getElementById('btn-run').click()`);
    await cdp.waitFor(`document.getElementById('status-text').textContent === 'Compile Error'`, 30000);
    const diagCount = await cdp.evaluate(`document.getElementById('diag-badge').textContent`);
    assert.equal(diagCount, '1');

    // Click the fixed right-edge #stats-sidebar-tab handle to slide open #stats-sidebar
    assert.equal(await cdp.evaluate(`window.__wavelliteApp.isStatsSidebarOpen()`), false);
    await cdp.evaluate(`document.getElementById('stats-sidebar-tab').click()`);
    await cdp.waitFor(`window.__wavelliteApp.isStatsSidebarOpen() === true`, 5000);
    const sidebarInfo = await cdp.evaluate(`({
      diagCards: document.querySelectorAll('#diagnostics-list .diag-card').length,
      stageRows: document.querySelectorAll('#stages-list .stage-row').length,
      compileMs: document.getElementById('stat-compile-ms')?.textContent?.trim(),
      peakHeap: document.getElementById('stat-peak-heap')?.textContent?.trim(),
      wasmKb: document.getElementById('stat-wasm-kb')?.textContent?.trim(),
      compilerLog: document.getElementById('compiler-log-output')?.textContent?.trim(),
    })`);
    assert.ok(sidebarInfo.diagCards >= 1, 'Expected diagnostic card inside #stats-sidebar');
    assert.ok(sidebarInfo.stageRows >= 1, 'Expected 14-stage compiler rows inside #stats-sidebar');
    assert.ok(sidebarInfo.compileMs && sidebarInfo.compileMs !== '—', `Expected populated #stat-compile-ms, got ${sidebarInfo.compileMs}`);
    assert.ok(sidebarInfo.peakHeap && sidebarInfo.peakHeap.endsWith('MB'), `Expected populated #stat-peak-heap, got ${sidebarInfo.peakHeap}`);
    assert.ok(sidebarInfo.wasmKb && sidebarInfo.wasmKb.endsWith('KB'), `Expected populated #stat-wasm-kb, got ${sidebarInfo.wasmKb}`);
    assert.ok(sidebarInfo.compilerLog && sidebarInfo.compilerLog.length > 0, 'Expected live compiler log inside #stats-sidebar');
    await cdp.evaluate(`document.querySelector('#diagnostics-list .diag-loc-btn')?.click()`);
    await new Promise((r) => setTimeout(r, 150));
    await cdp.screenshot('wavellite_stats_sidebar.png');
    await cdp.evaluate(`window.__wavelliteApp.toggleStatsSidebar(false)`);
    assert.equal(await cdp.evaluate(`window.__wavelliteApp.isStatsSidebarOpen()`), false);

    await cdp.evaluate(`window.__wavelliteApp.setCode("puts \\"looping\\"\\nSTDOUT.flush\\nwhile true\\nend")`);
    await cdp.evaluate(`document.getElementById('btn-run').click()`);
    await cdp.waitFor(`window.__wavelliteApp.getRawOutput().includes('looping')`, 60000);
    await cdp.evaluate(`document.getElementById('btn-stop').click()`);
    await cdp.waitFor(`document.getElementById('run-exit-badge').textContent === 'Terminated'`, 10000);
    console.log('      Formatter, Right-Edge Pop-Out Stats & Compiler Sidebar, and infinite-loop termination OK.');

    // -------------------------------------------------------------------------
    // 9. Shards Program Feature Switches + Raylib WebGL2 Framebuffer Examples + Playable DOO-CR!
    // -------------------------------------------------------------------------
    console.log('[9/10] Testing Shards [ PROGRAM FEATURES ] switches, Raylib 6.0 WebGL2 Framebuffer examples, and unforked D-Shwagginz/doo-cr...');
    await cdp.evaluate(`(() => { const sel = document.getElementById('sel-examples'); sel.value = 'raylib_drawing_zoo'; sel.dispatchEvent(new Event('change')); })()`);

    // Verify shard.yml wavellite.features hides Network and Input tabs and activates Framebuffer tab!
    const zooFeaturesInit = await cdp.evaluate(`({
      features: window.__wavelliteApp.getProgramFeatures(),
      fbTabHidden: document.querySelector('#sandbox-panel-tabs [data-feature="framebuffer"]').classList.contains('hidden'),
      outTabHidden: document.querySelector('#sandbox-panel-tabs [data-feature="output"]').classList.contains('hidden'),
      netTabHidden: document.querySelector('#sandbox-panel-tabs [data-feature="network"]').classList.contains('hidden'),
      inTabHidden: document.querySelector('#sandbox-panel-tabs [data-feature="input"]').classList.contains('hidden'),
      fbPanelVisible: !document.getElementById('panel-framebuffer').classList.contains('hidden'),
    })`);
    assert.deepEqual(zooFeaturesInit.features, { framebuffer: true, output: true, network: false, input: false });
    assert.equal(zooFeaturesInit.fbTabHidden, false);
    assert.equal(zooFeaturesInit.outTabHidden, false);
    assert.equal(zooFeaturesInit.netTabHidden, true, 'Expected [ NETWORK ] tab hidden when features.network=false');
    assert.equal(zooFeaturesInit.inTabHidden, true, 'Expected [ INPUT / ARGV ] tab hidden when features.input=false');
    assert.equal(zooFeaturesInit.fbPanelVisible, true, 'Expected [ FRAMEBUFFER ] panel active automatically');

    // Open Shards Manager drawer, flip [ NETWORK ] ON -> verify two-way sync into shard.yml, then flip back OFF
    await cdp.evaluate(`document.getElementById('btn-shards').click()`);
    await cdp.evaluate(`window.__wavelliteApp.setProgramFeature('network', true)`);
    const afterNetFlipOn = await cdp.evaluate(`({
      netTabHidden: document.querySelector('#sandbox-panel-tabs [data-feature="network"]').classList.contains('hidden'),
      shardYml: window.__wavelliteApp.getState().files['shard.yml'],
    })`);
    assert.equal(afterNetFlipOn.netTabHidden, false, 'Flipping network feature ON must reveal [ NETWORK ] tab');
    assert.match(afterNetFlipOn.shardYml, /network:\s*true/, 'Flipping feature switch must two-way sync shard.yml');
    await cdp.screenshot('wavellite_shards_features.png');
    await cdp.evaluate(`window.__wavelliteApp.setProgramFeature('network', false)`);
    await cdp.evaluate(`document.getElementById('btn-close-shards').click()`);

    async function probeCanvasNonBlack() {
      return await cdp.evaluate(`(() => {
        const cv = document.getElementById('framebuffer-canvas');
        if (!cv || cv.width <= 0 || cv.height <= 0) return { ok: false, nonBlack: 0, width: 0, height: 0 };
        const ctx = cv.getContext('2d');
        const img = ctx.getImageData(0, 0, cv.width, cv.height).data;
        let nonBlack = 0;
        let distinctSum = 0;
        for (let i = 0; i < img.length; i += 64) {
          const r = img[i], g = img[i + 1], b = img[i + 2];
          if (r > 18 || g > 24 || b > 30) {
            nonBlack++;
            distinctSum += (r + g + b);
          }
        }
        return { ok: nonBlack > 25, nonBlack, distinctSum, width: cv.width, height: cv.height };
      })()`);
    }

    const fbExamplesToVerify = [
      { id: 'raylib_drawing_zoo', keys: ['Digit2', 'Digit3', 'Digit5', 'Digit1'], shot: 'wavellite_raylib_zoo.png' },
      { id: 'raylib_camera_particles', keys: ['KeyD', 'KeyW'], shot: null },
      { id: 'raylib_3d_orbital_scene', keys: ['ArrowRight'], shot: 'wavellite_raylib_3d.png' },
      { id: 'raylib_raygui_workbench', keys: ['Digit1', 'Digit3'], shot: 'wavellite_raygui_workbench.png', checkAudio: true },
      { id: 'raylib_shader_canvas', keys: ['Digit2'], shot: 'wavellite_raylib_shader.png' },
    ];

    for (const item of fbExamplesToVerify) {
      if (!onlyFilter || onlyFilter.has(item.id)) {
        console.log(`      -> Compiling & launching ${item.id}...`);
        await cdp.evaluate(
          `(() => { const sel = document.getElementById('sel-examples'); sel.value = ${JSON.stringify(item.id)}; sel.dispatchEvent(new Event('change')); })()`
        );
        await cdp.evaluate(`document.getElementById('btn-run').click()`);
        await cdp.waitFor(`window.__wavelliteApp.getFramebufferStats().framesRendered >= 10`, 150000);
        console.log(`         ${item.id}: >= 10 frames rendered, sending input & probing pixels...`);
        if (item.checkAudio) {
          await cdp.clickSelector('#framebuffer-canvas');
        }
        await cdp.evaluate(`window.__wavelliteApp.sendFramebufferMouse({ x: 380, y: 220, buttons: 0 })`);
        for (const code of item.keys) {
          await cdp.evaluate(`window.__wavelliteApp.sendFramebufferKey(${JSON.stringify(code)}, true)`);
          await new Promise((r) => setTimeout(r, 70));
          await cdp.evaluate(`window.__wavelliteApp.sendFramebufferKey(${JSON.stringify(code)}, false)`);
          await new Promise((r) => setTimeout(r, 90));
        }
        if (item.checkAudio) {
          await cdp.waitFor(
            `(() => {
              const a = window.__wavelliteApp.getFramebufferStats().audio;
              return a && a.ctxState === 'running' && a.pushedFrames >= 4096 && a.pushedPeak > 0.05 && a.consumedFrames > 0 && a.outputPeak > 0.05;
            })()`,
            10000
          );
          const audioSnap = await cdp.evaluate(`window.__wavelliteApp.getFramebufferStats().audio`);
          console.log(
            `         ${item.id} WebAudio verified: state=${audioSnap.ctxState}, worklet=${audioSnap.workletActive}, pushed=${audioSnap.pushedFrames} (peak=${audioSnap.pushedPeak.toFixed(3)}), consumed=${audioSnap.consumedFrames} (outPeak=${audioSnap.outputPeak.toFixed(3)})`
          );
        }
        const pix = await probeCanvasNonBlack();
        assert.equal(pix.width, 800, `[${item.id}] Expected 800px framebuffer width`);
        assert.equal(pix.height, 480, `[${item.id}] Expected 480px framebuffer height`);
        assert.equal(pix.ok, true, `[${item.id}] Expected rendered non-blank WebGL2 pixels, got ${JSON.stringify(pix)}`);
        if (item.shot) {
          await cdp.screenshot(item.shot);
        }
        // Send [Q] to exit cleanly and verify Exit 0!
        await cdp.evaluate(`window.__wavelliteApp.sendFramebufferKey('KeyQ', true)`);
        await new Promise((r) => setTimeout(r, 80));
        await cdp.evaluate(`window.__wavelliteApp.sendFramebufferKey('KeyQ', false)`);
        await cdp.waitFor(`document.getElementById('run-exit-badge').textContent === 'Exit 0'`, 15000);
        console.log(`      ✓ [prog_framebuffer] ${item.id} verified (800x480 WebGL2 OffscreenCanvas, ${pix.nonBlack} lit samples, clean Exit 0).`);
      }
    }

    // Verify unforked D-Shwagginz/doo-cr + shareware DOOM1.WAD asset!
    if (!onlyFilter || onlyFilter.has('doom_doo_cr')) {
      console.log('      -> Compiling & launching doom_doo_cr (unforked D-Shwagginz/doo-cr + DOOM1.WAD)...');
      await cdp.evaluate(`(() => { const sel = document.getElementById('sel-examples'); sel.value = 'doom_doo_cr'; sel.dispatchEvent(new Event('change')); })()`);
      await cdp.evaluate(`document.getElementById('btn-run').click()`);
      await cdp.waitFor(`window.__wavelliteApp.getFramebufferStats().framesRendered >= 20`, 240000);

      const doomMeta = await cdp.evaluate(`({
        fb: window.__wavelliteApp.getFramebufferStats(),
        shards: window.__wavelliteApp.getState().installedShards.map((s) => s.name),
        assets: window.__wavelliteApp.getState().downloadedAssets.map((a) => a.path),
        raw: window.__wavelliteApp.getRawOutput(),
      })`);
      assert.ok(doomMeta.shards.includes('raylib-cr') && doomMeta.shards.includes('doo-cr'), `Expected raylib-cr & doo-cr shards, got ${doomMeta.shards}`);
      assert.ok(doomMeta.assets.includes('DOOM1.WAD'), `Expected DOOM1.WAD binary asset mounted, got ${doomMeta.assets}`);
      assert.equal(doomMeta.fb.width, 1024);
      assert.equal(doomMeta.fb.height, 768);
      const doomTitlePix = await probeCanvasNonBlack();
      assert.equal(doomTitlePix.ok, true, `Expected rendered DOOM TITLEPIC pixels on canvas, got ${JSON.stringify(doomTitlePix)}`);
      await cdp.screenshot('wavellite_doom_title.png');

      // Trusted canvas click to unlock WebAudio, then press Enter 5 times through DOOM menu into E1M1 Hangar!
      await cdp.clickSelector('#framebuffer-canvas');
      for (let step = 0; step < 5; step++) {
        await cdp.evaluate(`window.__wavelliteApp.sendFramebufferKey('Enter', true)`);
        await new Promise((r) => setTimeout(r, 90));
        await cdp.evaluate(`window.__wavelliteApp.sendFramebufferKey('Enter', false)`);
        await new Promise((r) => setTimeout(r, 280));
      }
      await new Promise((r) => setTimeout(r, 1400));
      const doomGamePix = await probeCanvasNonBlack();
      assert.equal(doomGamePix.ok, true, `Expected rendered DOOM E1M1 gameplay pixels on canvas, got ${JSON.stringify(doomGamePix)}`);
      await cdp.waitFor(
        `(() => {
          const a = window.__wavelliteApp.getFramebufferStats().audio;
          return a && a.ctxState === 'running' && a.pushedFrames >= 8192 && a.pushedPeak > 0.05 && a.consumedFrames >= 2048 && a.outputPeak > 0.05;
        })()`,
        12000
      );
      const doomAudio = await cdp.evaluate(`window.__wavelliteApp.getFramebufferStats().audio`);
      console.log(
        `         doom_doo_cr WebAudio verified: state=${doomAudio.ctxState}, worklet=${doomAudio.workletActive}, pushed=${doomAudio.pushedFrames} (peak=${doomAudio.pushedPeak.toFixed(3)}), consumed=${doomAudio.consumedFrames} (outPeak=${doomAudio.outputPeak.toFixed(3)})`
      );
      await cdp.screenshot('wavellite_doom_gameplay.png');

      await cdp.evaluate(`document.getElementById('btn-stop').click()`);
      await cdp.waitFor(`document.getElementById('run-exit-badge').textContent === 'Terminated'`, 15000);
      console.log(`      ✓ [prog_framebuffer] doom_doo_cr (unforked D-Shwagginz/doo-cr + DOOM1.WAD) verified (1024x768 TITLEPIC + E1M1 Hangar)!`);
    }

    // -------------------------------------------------------------------------
    // 10. `#v1=` URL Hash Sharing & Warm CacheStorage Reload + Zero Uncaught JS Errors
    // -------------------------------------------------------------------------
    console.log('[10/10] Testing #v1= compressed URL sharing & warm CacheStorage reload...');
    await cdp.evaluate(`window.__wavelliteApp.setCode("puts \\"shared_from_url_#{21 * 2}\\"")`);
    await cdp.evaluate(`document.getElementById('btn-share').click()`);
    const sharedUrl = await cdp.waitFor(`window.location.hash.startsWith('#v1=') ? window.location.href : null`, 10000);

    await cdp.send('Page.navigate', { url: 'about:blank' });
    await new Promise((r) => setTimeout(r, 200));
    await cdp.send('Page.navigate', { url: sharedUrl });
    await cdp.waitFor(`window.__wavelliteApp && window.__wavelliteApp.getState().compilerReady === true`, 30000);
    const warmStatus = await cdp.evaluate(`document.getElementById('status-text').textContent`);
    const restoredCode = await cdp.evaluate(`window.__wavelliteApp.getCode()`);
    assert.match(restoredCode, /shared_from_url_#\{21 \* 2\}/);
    assert.match(warmStatus, /Cached WASM|Ready/);
    assert.equal(
      cdp.uncaughtPageExceptions.length,
      0,
      `Expected 0 uncaught page JS exceptions, got: ${cdp.uncaughtPageExceptions.join(' | ')}`
    );
    console.log(`      URL share restored cleanly (warm boot status: "${warmStatus}", 0 uncaught page exceptions).`);

    console.log('\n✓ ALL 86 CRYSTAL EXAMPLES + RAYLIB WEBGL2 FRAMEBUFFER + PLAYABLE DOO-CR + STATS SIDEBAR + FEATURE SWITCHES SPECS PASSED VIA CDP!');
  } finally {
    if (cdp) {
      try { cdp.ws.close(); } catch (_) {}
      try { cdp.proc.kill(); } catch (_) {}
    }
    server.close();
    setTimeout(() => {
      try { fs.rmSync(tmpProfile, { recursive: true, force: true }); } catch (_) {}
    }, 500);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
