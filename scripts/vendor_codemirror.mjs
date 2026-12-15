// Bundles CodeMirror 6 + Crystal syntax mode + Lint diagnostics into a single
// zero-CDN static ES module `web/vendor/codemirror.bundle.js` (~150 KB).

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');
const outFile = path.join(repoRoot, 'web', 'vendor', 'codemirror.bundle.js');

if (fs.existsSync(outFile) && !process.argv.includes('--force')) {
  const kb = (fs.statSync(outFile).size / 1024).toFixed(1);
  console.log(`[VendorCodeMirror] Reusing existing ${outFile} (${kb} KB)`);
  process.exit(0);
}

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wavellite-cm6-'));
try {
  fs.mkdirSync(path.dirname(outFile), { recursive: true });

  const pkgJson = {
    name: 'wavellite-cm6-vendor',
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
      'esbuild': '^0.24.0',
    },
  };
  fs.writeFileSync(path.join(tmpDir, 'package.json'), JSON.stringify(pkgJson, null, 2));

  const entryJs = `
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

export {
  EditorState,
  Compartment,
} from '@codemirror/state';

export {
  defaultKeymap,
  history,
  historyKeymap,
  indentWithTab,
} from '@codemirror/commands';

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
export { setDiagnostics, lintGutter } from '@codemirror/lint';
export { closeBrackets, closeBracketsKeymap, autocompletion, completionKeymap } from '@codemirror/autocomplete';
export { searchKeymap, highlightSelectionMatches } from '@codemirror/search';
`;
  const entryPath = path.join(tmpDir, 'entry.js');
  fs.writeFileSync(entryPath, entryJs);

  const nodeDir = path.dirname(process.execPath);
  const npmCliJs = path.join(nodeDir, 'node_modules', 'npm', 'bin', 'npm-cli.js');
  const childEnv = Object.assign({}, process.env, {
    PATH: nodeDir + path.delimiter + (process.env.PATH || ''),
  });

  console.log('[VendorCodeMirror] Installing CodeMirror 6 packages in temporary workspace...');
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
  execFileSync(process.execPath, [
    esbuildCli,
    entryPath,
    '--bundle',
    '--format=esm',
    '--minify',
    '--target=es2022',
    `--outfile=${outFile}`,
  ], {
    cwd: tmpDir,
    stdio: 'inherit',
  });

  const kb = (fs.statSync(outFile).size / 1024).toFixed(1);
  console.log(`[VendorCodeMirror] Bundled ${outFile} (${kb} KB)`);
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
