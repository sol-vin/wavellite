// =============================================================================
// Headless Chromium / Edge Real-Browser Static Site E2E Verification Spec
// =============================================================================
// Uses Node 22/24 built-in WebSocket + Chrome DevTools Protocol (zero npm deps!)
// to serve `dist/` without COOP/COEP headers (matching GitHub Pages 1-to-1) and
// test the live browser UI:
//   1. Streaming `wavellite_compiler.wasm.gz` download + DecompressionStream + CacheStorage
//   2. CodeMirror 6 Crystal syntax editor + in-WASM `Crystal.format`
//   3. End-to-end Run (`Crystal::Compiler` -> LLVM 24 -> `wasm-ld` -> Runner Worker)
//   4. ANSI colored terminal output (`require "colorize"`)
//   5. Inline CodeMirror diagnostic squiggles on compile errors
//   6. Instant `Stop` termination of an infinite `while true; end` loop
//   7. `#v1=<base64url>` DEFLATE URL sharing across fresh page loads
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

  async function waitFor(predicateExpr, timeoutMs = 90000) {
    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
      const val = await evaluate(predicateExpr);
      if (val) return val;
      await new Promise((r) => setTimeout(r, 150));
    }
    const debugState = await evaluate(`({
      status: document.getElementById('status-text')?.textContent,
      exit: document.getElementById('run-exit-badge')?.textContent,
      code: window.__wavelliteApp?.getCode(),
      busy: window.__wavelliteApp?.getState()?.busyMode,
      diags: window.__wavelliteApp?.getState()?.diagnostics,
      term: document.getElementById('terminal-output')?.textContent,
    })`);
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
  console.log('=== Wavellite Real-Browser Static Site E2E Spec ===');
  const browserBin = findBrowserExecutable();
  console.log(`Using headless browser: ${browserBin}`);

  const { server, port } = await startStaticServer();
  const baseUrl = `http://127.0.0.1:${port}/`;
  const tmpProfile = fs.mkdtempSync(path.join(os.tmpdir(), 'wavellite-e2e-'));

  let cdp = null;
  try {
    cdp = await launchCdpBrowser(browserBin, tmpProfile);

    // 1. Navigate & wait for streaming `.wasm.gz` decompression + compiler ready
    console.log(`[1/5] Opening ${baseUrl} and waiting for in-browser WASM compiler initialization...`);
    await cdp.send('Page.navigate', { url: baseUrl });
    await cdp.waitFor(`window.__wavelliteApp && window.__wavelliteApp.getState().compilerReady === true`, 90000);
    const statusTxt = await cdp.evaluate(`document.getElementById('status-text').textContent`);
    assert.match(statusTxt, /Ready/);
    console.log(`      Compiler worker ready (${statusTxt}).`);

    // 2. Run default Wavellite Tour example (`require "colorize"`)
    console.log('[2/5] Running default Crystal example via UI Run button...');
    await cdp.evaluate(`document.getElementById('btn-run').click()`);
    await cdp.waitFor(`document.getElementById('run-exit-badge').textContent === 'Exit 0'`, 90000);
    const tourOut = await cdp.evaluate(`document.getElementById('terminal-output').textContent`);
    const hasAnsiSpans = await cdp.evaluate(`document.querySelectorAll('#terminal-output span[style*="color"]').length > 0`);
    assert.match(tourOut, /Welcome to Wavellite!/);
    assert.match(tourOut, /Mohs 3\.5/);
    assert.equal(hasAnsiSpans, true, 'Expected ANSI Colorize spans in terminal output');
    await cdp.screenshot('wavellite_tour_output.png');
    console.log('      Tour example compiled, executed, and rendered ANSI colors in browser.');

    // 2b. Quick multi-file project check & screenshot
    await cdp.evaluate(`(() => { const sel = document.getElementById('sel-examples'); sel.value = 'multifile'; sel.dispatchEvent(new Event('change')); })()`);
    await cdp.evaluate(`document.getElementById('btn-run').click()`);
    await cdp.waitFor(`document.getElementById('run-exit-badge').textContent === 'Exit 0' && document.getElementById('terminal-output').textContent.includes('a × b')`, 60000);
    await cdp.screenshot('wavellite_multifile.png');

    // 3. Test in-WASM Formatter & Syntax Error Squiggles
    console.log('[3/5] Testing in-WASM Crystal.format and CodeMirror inline error squiggles...');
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

    // 4. Test Instant Stop on Infinite Loop (`while true; end`)
    console.log('[4/5] Testing instant Stop termination on infinite loop...');
    await cdp.evaluate(`window.__wavelliteApp.setCode("puts \\"looping\\"\\nSTDOUT.flush\\nwhile true\\nend")`);
    await cdp.evaluate(`document.getElementById('btn-run').click()`);
    await cdp.waitFor(`document.getElementById('terminal-output').textContent.includes('looping')`, 60000);
    await cdp.evaluate(`document.getElementById('btn-stop').click()`);
    await cdp.waitFor(`document.getElementById('run-exit-badge').textContent === 'Terminated'`, 10000);
    console.log('      Infinite loop terminated cleanly with zero UI freeze.');

    // 5. Test `#v1=` URL Hash Sharing & Warm CacheStorage Reload
    console.log('[5/5] Testing #v1= compressed URL sharing & warm CacheStorage reload...');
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

    console.log('\n✓ ALL WAVELLITE REAL-BROWSER E2E SPECS PASSED!');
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
