// Bundles all zero-CDN static frontend vendor modules for Wavellite:
//   1. `web/vendor/codemirror.bundle.js` (CodeMirror 6 + Crystal + YAML + Lint)
//   2. `web/vendor/xterm.bundle.js` + `web/vendor/xterm.css` (xterm.js + Fit + WebLinks)
//   3. `web/vendor/binaryen.js` (Binaryen WASM optimizer for --spill-pointers & --asyncify)

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');
const vendorDir = path.join(repoRoot, 'web', 'vendor');
const cmOut = path.join(vendorDir, 'codemirror.bundle.js');
const xtermOut = path.join(vendorDir, 'xterm.bundle.js');
const xtermCssOut = path.join(vendorDir, 'xterm.css');
const binaryenOut = path.join(vendorDir, 'binaryen.js');

const force = process.argv.includes('--force');
if (!force && [cmOut, xtermOut, xtermCssOut, binaryenOut].every((p) => fs.existsSync(p))) {
  console.log('[VendorFrontend] All vendor bundles already present in web/vendor/.');
  process.exit(0);
}

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wavellite-vendor-'));
try {
  fs.mkdirSync(vendorDir, { recursive: true });

  const pkgJson = {
    name: 'wavellite-frontend-vendor',
    private: true,
    type: 'module',
    dependencies: {
      '@codemirror/autocomplete': '^6.18.0',
      '@codemirror/commands': '^6.7.0',
      '@codemirror/language': '^6.10.0',
      '@codemirror/legacy-modes': '^6.4.0',
      '@codemirror/lint': '^6.8.0',
      '@codemirror/search': '^6.5.0',
      '@codemirror/state': '^6.4.0',
      '@codemirror/view': '^6.34.0',
      '@lezer/highlight': '^1.2.0',
      '@xterm/addon-fit': '^0.10.0',
      '@xterm/addon-web-links': '^0.11.0',
      '@xterm/xterm': '^5.5.0',
      'binaryen': '^132.0.0',
      'esbuild': '^0.24.0',
    },
  };
  fs.writeFileSync(path.join(tmpDir, 'package.json'), JSON.stringify(pkgJson, null, 2));

  const cmEntryPath = path.join(tmpDir, 'cm_entry.js');
  fs.writeFileSync(
    cmEntryPath,
    `
export {
  EditorView,
  keymap,
  lineNumbers,
  highlightActiveLineGutter,
  highlightSpecialChars,
  drawSelection,
  dropCursor,
  rectangularSelection,
  crosshairCursor,
  highlightActiveLine,
} from '@codemirror/view';

export { EditorState, Compartment } from '@codemirror/state';
export { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
export {
  indentOnInput,
  syntaxHighlighting,
  defaultHighlightStyle,
  bracketMatching,
  foldGutter,
  foldKeymap,
  StreamLanguage,
  HighlightStyle,
} from '@codemirror/language';
export { tags } from '@lezer/highlight';
export { crystal } from '@codemirror/legacy-modes/mode/crystal';
export { yaml } from '@codemirror/legacy-modes/mode/yaml';
export { setDiagnostics, lintGutter } from '@codemirror/lint';
export { closeBrackets, closeBracketsKeymap, autocompletion, completionKeymap } from '@codemirror/autocomplete';
export { searchKeymap, highlightSelectionMatches } from '@codemirror/search';
`
  );

  const xtermEntryPath = path.join(tmpDir, 'xterm_entry.js');
  fs.writeFileSync(
    xtermEntryPath,
    `
export { Terminal } from '@xterm/xterm';
export { FitAddon } from '@xterm/addon-fit';
export { WebLinksAddon } from '@xterm/addon-web-links';
`
  );

  const nodeDir = path.dirname(process.execPath);
  const npmCliJs = path.join(nodeDir, 'node_modules', 'npm', 'bin', 'npm-cli.js');
  const childEnv = Object.assign({}, process.env, {
    PATH: nodeDir + path.delimiter + (process.env.PATH || ''),
  });

  console.log('[VendorFrontend] Installing CodeMirror 6, xterm.js, and Binaryen packages...');
  if (fs.existsSync(npmCliJs)) {
    execFileSync(process.execPath, [npmCliJs, 'install', '--no-audit', '--no-fund'], {
      cwd: tmpDir,
      stdio: 'inherit',
      env: childEnv,
    });
  } else {
    execFileSync('npm', ['install', '--no-audit', '--no-fund'], {
      cwd: tmpDir,
      stdio: 'inherit',
      shell: process.platform === 'win32',
      env: childEnv,
    });
  }

  const esbuildCli = path.join(tmpDir, 'node_modules', 'esbuild', 'bin', 'esbuild');

  if (force || !fs.existsSync(cmOut)) {
    execFileSync(process.execPath, [
      esbuildCli,
      cmEntryPath,
      '--bundle',
      '--format=esm',
      '--minify',
      '--target=es2022',
      `--outfile=${cmOut}`,
    ], { cwd: tmpDir, stdio: 'inherit' });
  }

  if (force || !fs.existsSync(xtermOut)) {
    execFileSync(process.execPath, [
      esbuildCli,
      xtermEntryPath,
      '--bundle',
      '--format=esm',
      '--minify',
      '--target=es2022',
      `--outfile=${xtermOut}`,
    ], { cwd: tmpDir, stdio: 'inherit' });
  }

  if (force || !fs.existsSync(xtermCssOut)) {
    fs.copyFileSync(path.join(tmpDir, 'node_modules', '@xterm', 'xterm', 'css', 'xterm.css'), xtermCssOut);
  }

  // `binaryen/index.js` is already a self-contained Emscripten single-file ES module (`export default binaryen`)
  if (force || !fs.existsSync(binaryenOut)) {
    fs.copyFileSync(path.join(tmpDir, 'node_modules', 'binaryen', 'index.js'), binaryenOut);
  }

  for (const f of [cmOut, xtermOut, xtermCssOut, binaryenOut]) {
    const kb = (fs.statSync(f).size / 1024).toFixed(1);
    console.log(`[VendorFrontend] Staged ${path.basename(f)} (${kb} KB)`);
  }
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
