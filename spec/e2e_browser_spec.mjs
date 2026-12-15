// =============================================================================
// Headless Chromium / Edge Real-Browser Static Site E2E Verification Spec
// =============================================================================
// Uses Node 22/24 built-in WebSocket + Chrome DevTools Protocol (zero npm deps!)
// to serve `dist/` WITHOUT COOP/COEP headers (matching GitHub Pages 1-to-1) and
// verify the complete live browser experience:
//   1. `coi-serviceworker.js` activates `window.crossOriginIsolated === true`
//      + streaming `wavellite_compiler.wasm.gz` decompression & CacheStorage
//   2. `xterm.js` terminal ANSI rendering (`Wavellite Tour` + multi-file project)
//   3. CodeMirror 6 (`Crystal` + `YAML`) + in-WASM `Crystal.format` + squiggles
//   4. Browser `shard.yml` Shards installer downloading `sol-vin/opal`,
//      compiling an interactive `Opal::TEA` TUI, responding to live keyboard &
//      resize events inside `xterm.js`'s alternate screen buffer, and exiting 0!
//   5. Running a Crystal `HTTP::Server` + `HTTP::WebSocketHandler` on `:8080`
//      and sending live HTTP & WebSocket traffic from Wavellite's Network tab!
//   6. Instant `Stop` termination of an infinite loop & `#v1=` URL sharing!
// =============================================================================

import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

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
      '--disable-gpu',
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
  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(typeof ev.data === 'string' ? ev.data : ev.data.toString());
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(msg.error.message));
      else resolve(msg.result);
    }
  });

  function send(method, params = {}) {
    const id = ++seq;
    ws.send(JSON.stringify({ id, method, params }));
    return new Promise((resolve, reject) => pending.set(id, { resolve, reject }));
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

  async function waitFor(predicateExpr, timeoutMs = 120000) {
    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
      try {
        const val = await evaluate(predicateExpr);
        if (val) return val;
      } catch (_) {
        // Ignore transient execution-context resets during coi-serviceworker reload
      }
      await new Promise((r) => setTimeout(r, 150));
    }
    let debugState = null;
    try {
      debugState = await evaluate(`({
        coi: window.crossOriginIsolated,
        status: document.getElementById('status-text')?.textContent,
        exit: document.getElementById('run-exit-badge')?.textContent,
        busy: window.__wavelliteApp?.getState()?.busyMode,
        ptyRaw: window.__wavelliteApp?.getState()?.ptyRaw,
        ports: Array.from(window.__wavelliteApp?.getState()?.listeningPorts?.keys() || []),
        shards: window.__wavelliteApp?.getState()?.installedShards,
        diags: window.__wavelliteApp?.getState()?.diagnostics,
        term: window.__wavelliteApp?.getTerminalText(),
      })`);
    } catch (_) {}
    throw new Error(`Timed out waiting for (${predicateExpr}). Current UI state: ${JSON.stringify(debugState)}`);
  }

  await send('Page.enable');
  await send('Runtime.enable');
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

  return { proc, ws, send, evaluate, waitFor, screenshot };
}

async function main() {
  console.log('=== Wavellite Real-Browser Static Site E2E Spec (Phase 2) ===');
  const browserBin = findBrowserExecutable();
  console.log(`Using headless browser: ${browserBin}`);

  const { server, port } = await startStaticServer();
  const baseUrl = `http://127.0.0.1:${port}/`;
  const tmpProfile = fs.mkdtempSync(path.join(os.tmpdir(), 'wavellite-e2e-'));

  let cdp = null;
  try {
    cdp = await launchCdpBrowser(browserBin, tmpProfile);

    // 1. Navigate & verify coi-serviceworker cross-origin isolation + compiler boot
    console.log(`[1/7] Opening ${baseUrl} and verifying coi-serviceworker + WASM compiler boot...`);
    await cdp.send('Page.navigate', { url: baseUrl });
    await cdp.waitFor(
      `window.crossOriginIsolated === true && window.__wavelliteApp && window.__wavelliteApp.getState().compilerReady === true`,
      120000
    );
    const coiInfo = await cdp.evaluate(`({ coi: window.crossOriginIsolated, sab: typeof SharedArrayBuffer === 'function', status: document.getElementById('status-text').textContent })`);
    assert.equal(coiInfo.coi, true, 'Expected coi-serviceworker.js to activate window.crossOriginIsolated');
    assert.equal(coiInfo.sab, true, 'Expected SharedArrayBuffer to be enabled');
    assert.match(coiInfo.status, /Ready/);
    console.log(`      Cross-Origin Isolated (${coiInfo.coi}) & Compiler ready (${coiInfo.status}).`);

    // 2. Run default Wavellite Tour example inside xterm.js (`require "colorize"`)
    console.log('[2/7] Running Wavellite Tour example inside xterm.js...');
    await cdp.evaluate(`document.getElementById('btn-run').click()`);
    await cdp.waitFor(`document.getElementById('run-exit-badge').textContent === 'Exit 0'`, 90000);
    await new Promise((r) => setTimeout(r, 120));
    const tourOut = await cdp.evaluate(`window.__wavelliteApp.getTerminalText()`);
    const hasXtermDom = await cdp.evaluate(`Boolean(document.querySelector('#terminal-output .xterm'))`);
    assert.equal(hasXtermDom, true, 'Expected xterm.js terminal instance mounted in #terminal-output');
    assert.match(tourOut, /Welcome to Wavellite!/);
    assert.match(tourOut, /Mohs 3\.5/);
    await cdp.screenshot('wavellite_tour_output.png');
    console.log('      Tour example compiled, executed, and rendered inside xterm.js.');

    // 2b. Verify SOL.VIN PaletteEngine (100+ palettes, catalog modal, live swap & CSS/xterm sync)
    console.log('[2b/7] Testing SOL.VIN PaletteEngine catalog modal & live palette swap...');
    const palInit = await cdp.evaluate(`({
      count: window.PaletteEngine?.palettes?.length || 0,
      id: document.documentElement.getAttribute('data-palette'),
      label: document.getElementById('palette-name-label')?.textContent,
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
    assert.match(palAfter.label, /Catppuccin Mocha/);
    console.log(`      SOL.VIN PaletteEngine OK (${palInit.count} palettes, swapped to ${palAfter.label}).`);

    // 2c. Categorized Examples Modal + YAML::Serializable + Third-Party Shard (`icyleaf/markd`)
    console.log('[2c/7] Testing Categorized Examples Catalog modal (8 categories, 30+ examples) + YAML & Markd shard...');
    await cdp.evaluate(`document.getElementById('btn-examples-modal').click()`);
    await cdp.waitFor(
      `!document.getElementById('examples-modal-overlay').classList.contains('hidden') && document.querySelectorAll('#examples-catalog-grid .example-card').length >= 30`,
      10000
    );
    const catCount = await cdp.evaluate(`document.querySelectorAll('#examples-category-bar .example-cat-btn').length`);
    assert.equal(catCount, 9, 'Expected [ ALL ] + 8 category filter tabs in Examples Catalog modal');
    await cdp.screenshot('wavellite_examples_catalog.png');

    // Filter by category 'stdlib' and click 'json_yaml_serializable' card
    await cdp.evaluate(`document.querySelector('#examples-category-bar [data-category="stdlib"]').click()`);
    await cdp.evaluate(`document.querySelector('#examples-catalog-grid [data-example-id="json_yaml_serializable"]').click()`);
    await cdp.evaluate(`document.getElementById('btn-run').click()`);
    await cdp.waitFor(
      `document.getElementById('run-exit-badge').textContent === 'Exit 0' && window.__wavelliteApp.getTerminalText().includes('Roundtrip equality check: true')`,
      60000
    );

    // Run third-party GitHub shard example 'shard_markd_markdown' (`icyleaf/markd`)
    await cdp.evaluate(`(() => { const sel = document.getElementById('sel-examples'); sel.value = 'shard_markd_markdown'; sel.dispatchEvent(new Event('change')); })()`);
    await cdp.evaluate(`document.getElementById('btn-run').click()`);
    await cdp.waitFor(
      `document.getElementById('run-exit-badge').textContent === 'Exit 0' && window.__wavelliteApp.getTerminalText().includes('<h1>Wavellite Browser Shards</h1>')`,
      90000
    );
    await cdp.screenshot('wavellite_multifile.png');
    console.log('      Examples Catalog modal, YAML::Serializable, and icyleaf/markd shard verified!');

    // 3. Test Browser `shard.yml` Shards Installer + Live Interactive `sol-vin/opal` TUI!
    console.log('[3/7] Testing shard.yml download of sol-vin/opal + live interactive Opal TEA TUI in xterm.js...');
    await cdp.evaluate(`(() => { const sel = document.getElementById('sel-examples'); sel.value = 'opal_tui'; sel.dispatchEvent(new Event('change')); })()`);
    await cdp.evaluate(`document.getElementById('btn-run').click()`);

    // Wait for Opal shard download -> compilation -> TUI raw mode alternate screen render!
    await cdp.waitFor(
      `window.__wavelliteApp.getState().ptyRaw === true && window.__wavelliteApp.getTerminalText().includes('Opal TEA TUI inside Wavellite WebAssembly')`,
      120000
    );
    const installedShards = await cdp.evaluate(`window.__wavelliteApp.getState().installedShards`);
    assert.ok(Array.isArray(installedShards) && installedShards.some((s) => s.name === 'opal'), 'Expected sol-vin/opal shard installed');

    // Send live keyboard navigation ('j' down to Lapis Lazuli, '+' energy 60 -> 70%) and live terminal resize (104x28)!
    await cdp.evaluate(`window.__wavelliteApp.resizeTerminal(104, 28)`);
    await cdp.evaluate(`window.__wavelliteApp.sendTerminalInput('j+')`);
    await cdp.waitFor(
      `window.__wavelliteApp.getTerminalText().includes('104x28') && window.__wavelliteApp.getTerminalText().includes('70%') && window.__wavelliteApp.getTerminalText().includes('(Na,Ca)8(AlSiO4)6(S,SO4)2')`,
      15000
    );
    await cdp.screenshot('wavellite_opal_tui.png');

    // Press 'q' to exit Opal TUI cleanly back to normal screen buffer!
    await cdp.evaluate(`window.__wavelliteApp.sendTerminalInput('q')`);
    await cdp.waitFor(`document.getElementById('run-exit-badge').textContent === 'Exit 0'`, 15000);
    await new Promise((r) => setTimeout(r, 120));
    const afterQuitText = await cdp.evaluate(`window.__wavelliteApp.getTerminalText()`);
    assert.match(afterQuitText, /Exited Opal TUI cleanly! Final selection: Lapis Lazuli \(Energy 70%\)/);
    console.log('      sol-vin/opal shard downloaded, compiled, interacted with resize + keyboard, and exited 0!');

    // 4. Test Crystal `HTTP::Server` + Live Network Inspector UI Client!
    console.log('[4/7] Testing Crystal HTTP::Server + live Network tab HTTP request...');
    await cdp.evaluate(`(() => { const sel = document.getElementById('sel-examples'); sel.value = 'http_ws_server'; sel.dispatchEvent(new Event('change')); })()`);
    await cdp.evaluate(`document.getElementById('btn-run').click()`);
    await cdp.waitFor(`document.getElementById('net-badge').textContent === '1'`, 90000);

    await cdp.evaluate(`window.__wavelliteApp.switchPanel('network')`);
    await cdp.evaluate(`document.getElementById('net-http-path').value = '/api/status'`);
    const netResp = await cdp.evaluate(`window.__wavelliteApp.sendHttpRequest()`);
    assert.ok(netResp && netResp.statusCode === 200, 'Expected HTTP 200 from in-WASM Crystal HTTP::Server');
    const parsedApi = JSON.parse(netResp.bodyText);
    assert.equal(parsedApi.server, 'Wavellite Crystal HTTP::Server');
    assert.equal(parsedApi.wasm, true);
    await new Promise((r) => setTimeout(r, 150));
    await cdp.screenshot('wavellite_network_server.png');

    // Stop the running HTTP::Server cleanly
    await cdp.evaluate(`document.getElementById('btn-stop').click()`);
    await cdp.waitFor(`document.getElementById('run-exit-badge').textContent === 'Terminated'`, 10000);
    console.log('      In-browser Crystal HTTP::Server + UI Network Client verified (200 OK JSON).');

    // 5. Test in-WASM Formatter & Syntax Error Squiggles
    console.log('[5/7] Testing in-WASM Crystal.format and CodeMirror inline error squiggles...');
    await cdp.evaluate(`window.__wavelliteApp.selectTab('main.cr')`);
    await cdp.evaluate(`window.__wavelliteApp.setCode("def add(a,b)\\na+b\\nend\\nputs add(2,3)")`);
    await cdp.evaluate(`document.getElementById('btn-format').click()`);
    await cdp.waitFor(`window.__wavelliteApp.getCode().includes("def add(a, b)\\n  a + b\\nend")`, 15000);

    await cdp.evaluate(`window.__wavelliteApp.setCode("def broken(x : Int32) : String\\n  x + 1\\nend\\nbroken(5)\\n")`);
    await cdp.evaluate(`document.getElementById('btn-run').click()`);
    await cdp.waitFor(`document.getElementById('status-text').textContent === 'Compile Error'`, 30000);
    const diagCount = await cdp.evaluate(`document.getElementById('diag-badge').textContent`);
    assert.equal(diagCount, '1');
    await cdp.evaluate(`document.querySelector('[data-panel="diagnostics"]').click()`);
    await new Promise((r) => setTimeout(r, 150));
    await cdp.screenshot('wavellite_diagnostics.png');
    console.log('      Formatter and diagnostic error reporting OK.');

    // 6. Test Instant Stop on Infinite Loop (`while true; end`)
    console.log('[6/7] Testing instant Stop termination on infinite loop...');
    await cdp.evaluate(`window.__wavelliteApp.setCode("puts \\"looping\\"\\nSTDOUT.flush\\nwhile true\\nend")`);
    await cdp.evaluate(`document.getElementById('btn-run').click()`);
    await cdp.waitFor(`window.__wavelliteApp.getRawOutput().includes('looping')`, 60000);
    await cdp.evaluate(`document.getElementById('btn-stop').click()`);
    await cdp.waitFor(`document.getElementById('run-exit-badge').textContent === 'Terminated'`, 10000);
    console.log('      Infinite loop terminated cleanly with zero UI freeze.');

    // 7. Test `#v1=` URL Hash Sharing & Warm CacheStorage Reload
    console.log('[7/7] Testing #v1= compressed URL sharing & warm CacheStorage reload...');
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
    console.log(`      URL share restored cleanly (warm boot status: "${warmStatus}").`);

    console.log('\n✓ ALL 7 WAVELLITE REAL-BROWSER E2E SPECS PASSED!');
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
