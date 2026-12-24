// =============================================================================
// Wavellite Browser-Native Crystal Shards Resolver & IndexedDB Cache
// =============================================================================
// Parses `shard.yml` `dependencies:`, resolves GitHub tags / semver constraints
// (`~>`, `>=`, exact) or branches/commits via CORS + COEP-compatible
// `data.jsdelivr.com`, `raw.githubusercontent.com`, and `api.github.com`,
// recursively resolves transitive `dependencies:`, caches shard file trees in
// IndexedDB (`wavellite_shards_v1`), and mounts `/work/project/lib/<shard>/...`
// directly into the in-browser Crystal `CRYSTAL_PATH`.
// =============================================================================

const DB_NAME = 'wavellite_shards_v1';
const STORE_NAME = 'packages';
const memFallbackCache = new Map();

const BUILTIN_CRYMBLE_UI_WASM_SHIM_FILES = Object.freeze({
  'shard.yml': `name: crymble-ui
version: 1.11.0
crystal: ">= 1.14.0"
`,
  'src/crymble-ui.cr': `# Wavellite WebAssembly Compatibility Shim for wolfgang371/crymbleui
fun sfClipboard_setString(text : LibC::Char*) : Void
end

module CrymbleUI
  record EmbeddedImage, path : String

  class Widget
  end

  class TextInputEvent
    getter? submit : Bool

    def initialize(@submit : Bool = false)
    end
  end

  abstract class App
    macro embed_image(path)
      ::CrymbleUI::EmbeddedImage.new({{path}})
    end

    macro state(decl)
      {% if decl.is_a?(TypeDeclaration) %}
        property {{decl.var.id}} : {{decl.type}} = {{decl.value}}
      {% elsif decl.is_a?(Assign) %}
        property {{decl.target.id}} = {{decl.value}}
      {% else %}
        property {{decl}}
      {% end %}
    end

    abstract def build : Widget

    def play
    end

    def quit : Nil
    end

    def window(title : String, width : Number, height : Number, **_opts, &) : Widget
      yield
      Widget.new
    end

    def vstack(**_opts, &) : Widget
      yield
      Widget.new
    end

    def hstack(**_opts, &) : Widget
      yield
      Widget.new
    end

    def flow(**_opts, &) : Widget
      yield
      Widget.new
    end

    def expanded(flex : Number = 1, **_opts, &) : Widget
      yield
      Widget.new
    end

    def tabs(**_opts, &) : Widget
      yield
      Widget.new
    end

    def tab(label : String, **_opts, &) : Widget
      yield
      Widget.new
    end

    def scroll_view(**_opts, &) : Widget
      yield
      Widget.new
    end

    def spacer(**_opts) : Widget
      Widget.new
    end

    def image(src, width : Number? = nil, height : Number? = nil, **_opts) : Widget
      Widget.new
    end

    def text(content : String, **_opts) : Widget
      Widget.new
    end

    def text_input(value : String = "", placeholder : String = "", on_event : Proc(String, TextInputEvent, Nil)? = nil, **_opts) : Widget
      Widget.new
    end

    def text_input(value : String = "", placeholder : String = "", on_event : Proc(String, TextInputEvent, Nil)? = nil, **_opts, &block : String ->) : Widget
      Widget.new
    end

    def checkbox(label : String, checked : Bool = false, **_opts) : Widget
      Widget.new
    end

    def checkbox(label : String, checked : Bool = false, **_opts, &block : Bool ->) : Widget
      Widget.new
    end

    def combo_box(items : Array(String), selected : Int32 = 0, **_opts) : Widget
      Widget.new
    end

    def combo_box(items : Array(String), selected : Int32 = 0, **_opts, &block : Int32, String ->) : Widget
      Widget.new
    end

    def button(label : String, id : String? = nil, **_opts, &block : ->) : Widget
      Widget.new
    end
  end

  def self.run_gui(app : App) : Nil
    if false
      app.build
    end
    app.play
  end

  def self.run(app : App) : Nil
    run_gui(app)
  end
end
`,
});

export const DEFAULT_SHARD_YML = `name: wavellite_app
version: 0.1.0

crystal: ">= 1.14.0"

dependencies:
  opal:
    github: sol-vin/opal
    branch: main
`;

export const DEFAULT_PROGRAM_FEATURES = Object.freeze({
  framebuffer: false,
  output: true,
  network: false,
  input: false,
});

export const QUICK_ADD_SHARDS = [
  {
    name: 'raylib-cr',
    github: 'sol-vin/raylib-cr',
    branch: 'wasm',
    desc: 'Raylib 6.0 + Raygui 5.0 + RLGL + Raymath + RAudio WebAssembly 2D/3D graphics & audio bindings',
  },
  {
    name: 'opal',
    github: 'sol-vin/opal',
    branch: 'main',
    desc: 'Interactive TEA TUI & CLI DSL framework (Bubbletea / Ink / Blessed for Crystal)',
  },
  {
    name: 'markd',
    github: 'icyleaf/markd',
    version: '~> 0.6.0',
    desc: 'CommonMark-compliant Markdown parser and HTML renderer in pure Crystal',
  },
  {
    name: 'sanitize',
    github: 'straight-shoota/sanitize',
    branch: 'master',
    desc: 'HTML & XML sanitizer and allowlist processor in pure Crystal',
  },
];

function stripInlineComment(line) {
  let inSingle = false;
  let inDouble = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === "'" && !inDouble) inSingle = !inSingle;
    else if (ch === '"' && !inSingle) inDouble = !inDouble;
    else if (ch === '#' && !inSingle && !inDouble) {
      if (i === 0 || /\s/.test(line[i - 1])) {
        return line.slice(0, i);
      }
    }
  }
  return line;
}

function unquoteYamlScalar(raw) {
  const s = (raw || '').trim();
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    return s.slice(1, -1).trim();
  }
  return s;
}

/**
 * Parses top-level `dependencies:` from a Crystal `shard.yml` string.
 * Deliberately ignores `development_dependencies:` so dev linters/release tools
 * are not pulled into user WebAssembly builds.
 */
export function parseShardYmlDependencies(yamlText) {
  if (!yamlText || typeof yamlText !== 'string') return [];
  const lines = yamlText.split(/\r?\n/);
  const depsMap = new Map();

  let inDeps = false;
  let depsIndent = 0;
  let currentShard = null;
  let shardIndent = -1;

  for (const rawLine of lines) {
    const cleaned = stripInlineComment(rawLine);
    if (!cleaned.trim()) continue;
    const indent = cleaned.match(/^ */)[0].length;
    const trimmed = cleaned.trim();

    if (!inDeps) {
      if (indent === 0 && /^dependencies\s*:\s*$/.test(trimmed)) {
        inDeps = true;
        depsIndent = 0;
        currentShard = null;
        shardIndent = -1;
      }
      continue;
    }

    // Exited top-level `dependencies:` block
    if (indent <= depsIndent && !trimmed.startsWith('-')) {
      inDeps = false;
      currentShard = null;
      if (indent === 0 && /^dependencies\s*:\s*$/.test(trimmed)) {
        inDeps = true;
      }
      continue;
    }

    // Direct child of `dependencies:` -> shard name
    if (shardIndent < 0 || indent === shardIndent) {
      const m = trimmed.match(/^([A-Za-z0-9_.-]+)\s*:\s*(.*)$/);
      if (!m) continue;
      shardIndent = indent;
      const name = m[1];
      const inlineVal = unquoteYamlScalar(m[2]);
      currentShard = {
        name,
        github: '',
        git: '',
        version: '',
        branch: '',
        tag: '',
        commit: '',
      };
      if (inlineVal && inlineVal.includes('/')) {
        currentShard.github = inlineVal;
      }
      depsMap.set(name, currentShard);
      continue;
    }

    // Properties inside `dependencies.<shard>:`
    if (currentShard && indent > shardIndent) {
      const kv = trimmed.match(/^([A-Za-z0-9_.-]+)\s*:\s*(.+)$/);
      if (!kv) continue;
      const key = kv[1].toLowerCase();
      const val = unquoteYamlScalar(kv[2]);
      if (key === 'github') currentShard.github = val;
      else if (key === 'git') currentShard.git = val;
      else if (key === 'version') currentShard.version = val;
      else if (key === 'branch') currentShard.branch = val;
      else if (key === 'tag') currentShard.tag = val;
      else if (key === 'commit') currentShard.commit = val;
    }
  }

  const out = [];
  for (const dep of depsMap.values()) {
    let owner = '';
    let repo = '';
    if (dep.github) {
      const parts = dep.github.replace(/^https?:\/\/github\.com\//i, '').replace(/\.git$/i, '').split('/').filter(Boolean);
      if (parts.length >= 2) {
        owner = parts[0];
        repo = parts[1];
      }
    } else if (dep.git) {
      const m = dep.git.match(/github\.com[:/]([^/]+)\/([^/.]+)(?:\.git)?/i);
      if (m) {
        owner = m[1];
        repo = m[2];
      }
    }
    if (!owner || !repo) {
      throw new Error(`Shard '${dep.name}' in shard.yml must specify 'github: owner/repo' (or a GitHub 'git:' URL).`);
    }
    out.push({
      name: dep.name,
      owner,
      repo,
      version: dep.version,
      branch: dep.branch,
      tag: dep.tag,
      commit: dep.commit,
    });
  }
  return out;
}

function parseSemver(v) {
  const clean = String(v || '').trim().replace(/^v/i, '');
  const m = clean.match(/^(\d+)\.(\d+)(?:\.(\d+))?(?:-([0-9A-Za-z.-]+))?/);
  if (!m) return null;
  return {
    raw: String(v),
    major: parseInt(m[1], 10),
    minor: parseInt(m[2], 10),
    patch: m[3] !== undefined ? parseInt(m[3], 10) : 0,
    prerelease: m[4] || '',
  };
}

function compareSemverDesc(a, b) {
  if (a.major !== b.major) return b.major - a.major;
  if (a.minor !== b.minor) return b.minor - a.minor;
  if (a.patch !== b.patch) return b.patch - a.patch;
  if (!a.prerelease && b.prerelease) return -1;
  if (a.prerelease && !b.prerelease) return 1;
  return b.raw.localeCompare(a.raw);
}

function matchesVersionConstraint(verObj, constraintStr) {
  if (!constraintStr || constraintStr === '*') return !verObj.prerelease;
  const clauses = constraintStr.split(',').map((c) => c.trim()).filter(Boolean);
  for (const clause of clauses) {
    if (clause.startsWith('~>')) {
      const rawTarget = clause.slice(2).trim().replace(/^v/i, '');
      const parts = rawTarget.split('.').map((x) => parseInt(x, 10));
      if (parts.some(Number.isNaN)) continue;
      if (verObj.prerelease) return false;
      if (parts.length <= 2) {
        // `~> 1.2` means >= 1.2.0 and < 2.0.0
        const maj = parts[0] || 0;
        const min = parts[1] || 0;
        if (verObj.major !== maj || verObj.minor < min) return false;
      } else {
        // `~> 0.6.0` means >= 0.6.0 and < 0.7.0
        const [maj, min, pat] = parts;
        if (verObj.major !== maj || verObj.minor !== min || verObj.patch < pat) return false;
      }
    } else if (clause.startsWith('>=')) {
      const t = parseSemver(clause.slice(2));
      if (t && compareSemverDesc(verObj, t) > 0) return false;
    } else if (clause.startsWith('<=')) {
      const t = parseSemver(clause.slice(2));
      if (t && compareSemverDesc(verObj, t) < 0) return false;
    } else if (clause.startsWith('>')) {
      const t = parseSemver(clause.slice(1));
      if (t && compareSemverDesc(verObj, t) >= 0) return false;
    } else if (clause.startsWith('<')) {
      const t = parseSemver(clause.slice(1));
      if (t && compareSemverDesc(verObj, t) <= 0) return false;
    } else {
      const exact = parseSemver(clause.replace(/^=\s*/, ''));
      if (exact && (verObj.major !== exact.major || verObj.minor !== exact.minor || verObj.patch !== exact.patch)) {
        return false;
      }
    }
  }
  return true;
}

function openIdb() {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'cacheKey' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch (_) {
      resolve(null);
    }
  });
}

async function idbGet(cacheKey) {
  if (memFallbackCache.has(cacheKey)) return memFallbackCache.get(cacheKey);
  const db = await openIdb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(cacheKey);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    } catch (_) {
      resolve(null);
    }
  });
}

async function idbPut(entry) {
  memFallbackCache.set(entry.cacheKey, entry);
  const db = await openIdb();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(entry);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch (_) {
      resolve();
    }
  });
}

export async function clearShardsCache() {
  memFallbackCache.clear();
  const db = await openIdb();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch (_) {
      resolve();
    }
  });
}

function shouldIncludeShardFile(relPath, byteSize) {
  const clean = relPath.replace(/^\/+/, '');
  if (!clean || clean.includes('..')) return false;
  if (byteSize && byteSize > 2097152) return false;
  if (clean === 'shard.yml' || clean === 'LICENSE' || clean === 'LICENSE.md') return true;
  if (clean.startsWith('src/')) return true;
  return false;
}

function isImmutableGitRef(ref, dep) {
  if (!ref) return false;
  if (dep && (dep.commit || dep.tag)) return true;
  if (/^[0-9a-f]{40}$/i.test(ref)) return true;
  if (/^v?\d+\.\d+(?:\.\d+)?(?:-[0-9A-Za-z.-]+)?$/.test(ref)) return true;
  return false;
}

async function tryFetchJsDelivrTree(owner, repo, ref) {
  try {
    const flatUrl = `https://data.jsdelivr.com/v1/package/gh/${owner}/${repo}@${encodeURIComponent(ref)}/flat`;
    const resp = await fetch(flatUrl);
    if (resp.ok) {
      const json = await resp.json();
      if (Array.isArray(json.files) && json.files.length > 0) {
        const paths = json.files
          .filter((f) => f && f.name && shouldIncludeShardFile(f.name, f.size || 0))
          .map((f) => f.name.replace(/^\/+/, ''));
        if (paths.length > 0) {
          return { resolvedRef: ref, paths, source: 'jsdelivr' };
        }
      }
    }
  } catch (_) {}
  return null;
}

async function tryFetchGitHubTree(owner, repo, ref, ghHeaders) {
  try {
    const treeUrl = `https://api.github.com/repos/${owner}/${repo}/git/trees/${encodeURIComponent(ref)}?recursive=1`;
    const resp = await fetch(treeUrl, { headers: ghHeaders });
    if (resp.ok) {
      const json = await resp.json();
      if (Array.isArray(json.tree)) {
        const paths = json.tree
          .filter((item) => item.type === 'blob' && shouldIncludeShardFile(item.path, item.size || 0))
          .map((item) => item.path);
        if (paths.length > 0) {
          return { resolvedRef: ref, paths, source: 'github' };
        }
      }
    }
  } catch (_) {}
  return null;
}

async function resolveTargetRefAndTree(dep, githubToken) {
  const { owner, repo } = dep;
  const candidateRefs = [];

  if (dep.commit) {
    candidateRefs.push(dep.commit);
  } else if (dep.tag) {
    candidateRefs.push(dep.tag);
    if (!dep.tag.startsWith('v')) candidateRefs.push('v' + dep.tag);
  } else if (dep.branch) {
    candidateRefs.push(dep.branch);
  } else {
    // Query jsDelivr package metadata for published versions
    try {
      const metaResp = await fetch(`https://data.jsdelivr.com/v1/package/gh/${owner}/${repo}`);
      if (metaResp.ok) {
        const meta = await metaResp.json();
        const rawVersions = Array.isArray(meta.versions) ? meta.versions : [];
        const parsed = rawVersions.map(parseSemver).filter(Boolean).sort(compareSemverDesc);
        const matched = parsed.find((v) => matchesVersionConstraint(v, dep.version));
        if (matched) {
          candidateRefs.push('v' + matched.raw.replace(/^v/i, ''));
          candidateRefs.push(matched.raw);
        } else if (parsed.length > 0 && !dep.version) {
          candidateRefs.push('v' + parsed[0].raw.replace(/^v/i, ''));
          candidateRefs.push(parsed[0].raw);
        }
      }
    } catch (_) {}
    candidateRefs.push('main', 'master');
  }

  let effectiveToken = githubToken || '';
  if (!effectiveToken) {
    try {
      effectiveToken = (typeof localStorage !== 'undefined' && localStorage.getItem('wavellite_github_token')) || '';
    } catch (_) {}
  }
  const ghHeaders = { Accept: 'application/vnd.github+json' };
  if (effectiveToken) {
    ghHeaders.Authorization = `Bearer ${effectiveToken}`;
  }

  // For immutable tags/commits, prefer jsDelivr's zero-rate-limit CDN index first.
  // For mutable branches (`main`, `master`, `wasm`), query GitHub's live Git Trees API first
  // so branch tree listings never lag behind `raw.githubusercontent.com` file contents,
  // and pair any jsDelivr fallback tree with `cdn.jsdelivr.net` file fetches for snapshot consistency.
  for (const ref of candidateRefs) {
    if (isImmutableGitRef(ref, dep)) {
      const jsd = await tryFetchJsDelivrTree(owner, repo, ref);
      if (jsd) return jsd;
      const gh = await tryFetchGitHubTree(owner, repo, ref, ghHeaders);
      if (gh) return gh;
    } else {
      const gh = await tryFetchGitHubTree(owner, repo, ref, ghHeaders);
      if (gh) return gh;
      const jsd = await tryFetchJsDelivrTree(owner, repo, ref);
      if (jsd) return jsd;
    }
  }

  throw new Error(
    `Unable to resolve shard '${dep.name}' (${owner}/${repo}) for [${candidateRefs.join(', ')}]. Verify the repository name and branch/version in shard.yml.`
  );
}

async function fetchSingleShardFile(owner, repo, resolvedRef, relPath, source = 'github') {
  const rawUrl = `https://raw.githubusercontent.com/${owner}/${repo}/${encodeURIComponent(resolvedRef)}/${relPath}`;
  const cdnUrl = `https://cdn.jsdelivr.net/gh/${owner}/${repo}@${encodeURIComponent(resolvedRef)}/${relPath}`;
  const primaryUrl = source === 'jsdelivr' ? cdnUrl : rawUrl;
  const fallbackUrl = source === 'jsdelivr' ? rawUrl : cdnUrl;

  try {
    const r = await fetch(primaryUrl);
    if (r.ok) return await r.text();
  } catch (_) {}

  const r2 = await fetch(fallbackUrl);
  if (!r2.ok) {
    throw new Error(`HTTP ${r2.status} downloading ${owner}/${repo}@${resolvedRef}/${relPath}`);
  }
  return await r2.text();
}

async function fetchShardPackage(dep, { forceRefresh = false, githubToken = '', onProgress = null } = {}) {
  const repoSlug = `${dep.owner}/${dep.repo}`.toLowerCase();

  // Built-in WebAssembly compatibility shim for desktop-only CSFML3 `wolfgang371/crymbleui`
  // (required by `D-Shwagginz/doo-cr` v0.2.0+ launcher `src/crymble.cr`), enabling unforked
  // `doo-cr` to type-check `Doocr::LaunchApp < CrymbleUI::App` and boot straight into the
  // Raylib WebGL2 Framebuffer without downloading 100 MB of native desktop SFML3 libraries.
  if (dep.name === 'crymble-ui' || repoSlug === 'wolfgang371/crymbleui') {
    return {
      name: dep.name || 'crymble-ui',
      repo: `${dep.owner}/${dep.repo}`,
      ref: 'wasm-shim-1.11.0',
      files: BUILTIN_CRYMBLE_UI_WASM_SHIM_FILES,
      fromCache: true,
    };
  }

  // Transparently upgrade non-Wasm transitive `raylib-cr` dependencies (e.g. `d-shwagginz/raylib-cr`
  // or `ianrash/raylib-cr`) to `sol-vin/raylib-cr@wasm` so shards depending on `raylib-cr` work
  // out-of-the-box in WebAssembly even if not manually overridden in the root `shard.yml`.
  if (
    dep.name === 'raylib-cr' &&
    (repoSlug === 'd-shwagginz/raylib-cr' || repoSlug === 'ianrash/raylib-cr')
  ) {
    dep = {
      ...dep,
      owner: 'sol-vin',
      repo: 'raylib-cr',
      branch: 'wasm',
      version: '',
      tag: '',
      commit: '',
    };
  }

  const { owner, repo, name } = dep;
  const specHint = dep.commit || dep.tag || dep.branch || dep.version || 'latest';
  const hintKey = `${owner}/${repo}@${specHint}`;

  if (!forceRefresh) {
    const cachedHint = await idbGet(hintKey);
    if (cachedHint && cachedHint.files && Object.keys(cachedHint.files).length > 0) {
      return {
        name,
        repo: `${owner}/${repo}`,
        ref: cachedHint.resolvedRef || specHint,
        files: cachedHint.files,
        fromCache: true,
      };
    }
  }

  if (onProgress) onProgress(`Resolving ${owner}/${repo} (${specHint})…`);
  const { resolvedRef, paths, source } = await resolveTargetRefAndTree(dep, githubToken);
  const exactKey = `${owner}/${repo}@${resolvedRef}`;

  if (!forceRefresh) {
    const cachedExact = await idbGet(exactKey);
    if (cachedExact && cachedExact.files && Object.keys(cachedExact.files).length > 0) {
      if (hintKey !== exactKey) {
        await idbPut({ cacheKey: hintKey, resolvedRef, files: cachedExact.files, cachedAt: Date.now() });
      }
      return {
        name,
        repo: `${owner}/${repo}`,
        ref: resolvedRef,
        files: cachedExact.files,
        fromCache: true,
      };
    }
  }

  const files = {};
  let completed = 0;
  const concurrency = 8;
  let cursor = 0;

  async function worker() {
    while (cursor < paths.length) {
      const idx = cursor++;
      const rel = paths[idx];
      const content = await fetchSingleShardFile(owner, repo, resolvedRef, rel, source);
      files[rel] = content;
      completed++;
      if (onProgress && (completed === paths.length || completed % 8 === 0)) {
        onProgress(`Downloading ${name} (${completed}/${paths.length} files)…`);
      }
    }
  }

  const workers = [];
  for (let i = 0; i < Math.min(concurrency, paths.length); i++) {
    workers.push(worker());
  }
  await Promise.all(workers);

  const record = {
    cacheKey: exactKey,
    resolvedRef,
    files,
    cachedAt: Date.now(),
  };
  await idbPut(record);
  if (hintKey !== exactKey) {
    await idbPut({
      cacheKey: hintKey,
      resolvedRef,
      files,
      cachedAt: Date.now(),
    });
  }

  return {
    name,
    repo: `${owner}/${repo}`,
    ref: resolvedRef,
    files,
    fromCache: false,
  };
}

/**
 * Resolves and downloads all shards (and transitive `dependencies:`) from `shard.yml`,
 * returning `{ files: { 'lib/<shard>/...': content }, installed: [...] }`.
 */
export async function resolveAndFetchShards(yamlText, options = {}) {
  const rootDeps = parseShardYmlDependencies(yamlText);
  if (rootDeps.length === 0) {
    return { files: {}, installed: [] };
  }

  const queue = [...rootDeps];
  const visited = new Set();
  const mountedFiles = {};
  const installed = [];

  while (queue.length > 0) {
    const dep = queue.shift();
    if (visited.has(dep.name)) continue;
    visited.add(dep.name);

    const pkg = await fetchShardPackage(dep, options);
    const fileNames = Object.keys(pkg.files);
    for (const rel of fileNames) {
      mountedFiles[`lib/${dep.name}/${rel}`] = pkg.files[rel];
    }

    installed.push({
      name: dep.name,
      repo: pkg.repo,
      ref: pkg.ref,
      fileCount: fileNames.length,
      fromCache: pkg.fromCache,
    });

    // Inspect downloaded shard's `shard.yml` for transitive runtime `dependencies:`
    if (pkg.files['shard.yml']) {
      try {
        const subDeps = parseShardYmlDependencies(pkg.files['shard.yml']);
        for (const sub of subDeps) {
          if (!visited.has(sub.name)) {
            queue.push(sub);
          }
        }
      } catch (_) {}
    }
  }

  return { files: mountedFiles, installed };
}

/**
 * Parses optional top-level `wavellite:` configuration from `shard.yml`:
 *   wavellite:
 *     features:
 *       framebuffer: true
 *       output: true
 *       network: false
 *       input: false
 *     assets:
 *       - path: DOOM1.WAD
 *         url: https://raw.githubusercontent.com/...
 */
export function parseShardYmlWavelliteConfig(yamlText) {
  const result = {
    hasWavelliteBlock: false,
    hasFeatures: false,
    features: {},
    assets: [],
  };
  if (!yamlText || typeof yamlText !== 'string') return result;

  const lines = yamlText.split(/\r?\n/);
  let inWavellite = false;
  let section = '';
  let sectionIndent = -1;
  let currentAsset = null;

  for (const rawLine of lines) {
    const cleaned = stripInlineComment(rawLine);
    if (!cleaned.trim()) continue;
    const indent = cleaned.match(/^ */)[0].length;
    const trimmed = cleaned.trim();

    if (!inWavellite) {
      if (indent === 0 && /^wavellite\s*:\s*$/.test(trimmed)) {
        inWavellite = true;
        result.hasWavelliteBlock = true;
        section = '';
        sectionIndent = -1;
        currentAsset = null;
      }
      continue;
    }

    if (indent === 0 && !trimmed.startsWith('-')) {
      inWavellite = false;
      currentAsset = null;
      if (/^wavellite\s*:\s*$/.test(trimmed)) {
        inWavellite = true;
      }
      continue;
    }

    if (sectionIndent < 0 || indent <= sectionIndent) {
      const secMatch = trimmed.match(/^([A-Za-z0-9_.-]+)\s*:\s*$/);
      if (secMatch && (secMatch[1] === 'features' || secMatch[1] === 'assets')) {
        section = secMatch[1];
        sectionIndent = indent;
        currentAsset = null;
        if (section === 'features') result.hasFeatures = true;
        continue;
      }
    }

    if (section === 'features' && indent > sectionIndent) {
      const kv = trimmed.match(/^([A-Za-z0-9_.-]+)\s*:\s*(.+)$/);
      if (!kv) continue;
      const key = kv[1].toLowerCase();
      const rawVal = unquoteYamlScalar(kv[2]).toLowerCase();
      const boolVal = rawVal === 'true' || rawVal === 'yes' || rawVal === 'on' || rawVal === '1';
      if (key === 'framebuffer' || key === 'output' || key === 'network' || key === 'input') {
        result.features[key] = boolVal;
      } else if (key === 'terminal') {
        result.features.output = boolVal;
      } else if (key === 'stdin' || key === 'argv') {
        result.features.input = boolVal;
      }
    } else if (section === 'assets' && indent >= sectionIndent) {
      if (trimmed.startsWith('-')) {
        currentAsset = { path: '', url: '' };
        result.assets.push(currentAsset);
        const rest = trimmed.slice(1).trim();
        const inlineKv = rest.match(/^([A-Za-z0-9_.-]+)\s*:\s*(.+)$/);
        if (inlineKv) {
          const k = inlineKv[1].toLowerCase();
          const v = unquoteYamlScalar(inlineKv[2]);
          if (k === 'path') currentAsset.path = v;
          else if (k === 'url') currentAsset.url = v;
        }
      } else if (currentAsset) {
        const kv = trimmed.match(/^([A-Za-z0-9_.-]+)\s*:\s*(.+)$/);
        if (kv) {
          const k = kv[1].toLowerCase();
          const v = unquoteYamlScalar(kv[2]);
          if (k === 'path') currentAsset.path = v;
          else if (k === 'url') currentAsset.url = v;
        }
      }
    }
  }

  result.assets = result.assets.filter((a) => a.path && a.url);
  return result;
}

/**
 * Updates (or appends) `wavellite.features:` inside `shard.yml` while preserving
 * all dependencies and any `wavellite.assets:` list.
 */
export function updateShardYmlWavelliteFeatures(yamlText, features) {
  const norm = {
    framebuffer: Boolean(features && features.framebuffer),
    output: features && features.output !== undefined ? Boolean(features.output) : true,
    network: Boolean(features && features.network),
    input: Boolean(features && features.input),
  };
  const featuresLines = [
    '  features:',
    `    framebuffer: ${norm.framebuffer}`,
    `    output: ${norm.output}`,
    `    network: ${norm.network}`,
    `    input: ${norm.input}`,
  ];

  const base = (yamlText && typeof yamlText === 'string' && yamlText.trim())
    ? yamlText
    : 'name: wavellite_app\nversion: 0.1.0\n';
  const lines = base.split(/\r?\n/);

  let wvStart = -1;
  let wvEnd = lines.length;
  for (let i = 0; i < lines.length; i++) {
    const cleaned = stripInlineComment(lines[i]);
    const trimmed = cleaned.trim();
    if (!trimmed) continue;
    const indent = cleaned.match(/^ */)[0].length;
    if (wvStart < 0) {
      if (indent === 0 && /^wavellite\s*:\s*$/.test(trimmed)) {
        wvStart = i;
      }
    } else if (indent === 0 && !trimmed.startsWith('-')) {
      wvEnd = i;
      break;
    }
  }

  if (wvStart < 0) {
    const trimmedBase = base.replace(/\s*$/, '');
    return `${trimmedBase}\n\nwavellite:\n${featuresLines.join('\n')}\n`;
  }

  // Locate `features:` sub-block inside `wavellite:` if already present
  let featStart = -1;
  let featEnd = wvEnd;
  let featIndent = -1;
  for (let i = wvStart + 1; i < wvEnd; i++) {
    const cleaned = stripInlineComment(lines[i]);
    const trimmed = cleaned.trim();
    if (!trimmed) continue;
    const indent = cleaned.match(/^ */)[0].length;
    if (featStart < 0) {
      if (/^features\s*:\s*$/.test(trimmed)) {
        featStart = i;
        featIndent = indent;
      }
    } else if (indent <= featIndent) {
      featEnd = i;
      break;
    }
  }

  if (featStart >= 0) {
    const updated = [
      ...lines.slice(0, featStart),
      ...featuresLines,
      ...lines.slice(featEnd),
    ];
    return updated.join('\n').replace(/\s*$/, '\n');
  }

  const updated = [
    ...lines.slice(0, wvStart + 1),
    ...featuresLines,
    ...lines.slice(wvStart + 1),
  ];
  return updated.join('\n').replace(/\s*$/, '\n');
}

async function fetchBinaryAssetWithProgress(url, label, onProgress) {
  const resp = await fetch(url);
  if (!resp.ok) {
    throw new Error(`HTTP ${resp.status} downloading asset ${label} (${url})`);
  }
  const total = parseInt(resp.headers.get('content-length') || '0', 10) || 0;
  if (!resp.body || typeof onProgress !== 'function') {
    const ab = await resp.arrayBuffer();
    return new Uint8Array(ab);
  }
  const reader = resp.body.getReader();
  const chunks = [];
  let loaded = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    loaded += value.byteLength;
    const mb = (loaded / (1024 * 1024)).toFixed(2);
    const totStr = total > 0 ? ` / ${(total / (1024 * 1024)).toFixed(2)} MB` : ' MB';
    onProgress(`Downloading asset ${label} (${mb}${totStr})…`);
  }
  const out = new Uint8Array(loaded);
  let off = 0;
  for (const c of chunks) {
    out.set(c, off);
    off += c.byteLength;
  }
  return out;
}

/**
 * Resolves and caches binary workspace assets declared under `wavellite.assets:` in `shard.yml`.
 */
export async function resolveAndFetchWorkspaceAssets(assets, { forceRefresh = false, onProgress = null } = {}) {
  if (!Array.isArray(assets) || assets.length === 0) {
    return { files: {}, downloaded: [] };
  }
  const files = {};
  const downloaded = [];

  for (const item of assets) {
    const cleanPath = String(item.path || '').replace(/\\/g, '/').replace(/^\/+/, '');
    const url = String(item.url || '').trim();
    if (!cleanPath || cleanPath.includes('..') || !url) continue;

    const cacheKey = `asset:${url}`;
    if (!forceRefresh) {
      const hit = await idbGet(cacheKey);
      if (hit && hit.bytes && hit.bytes.byteLength > 0) {
        const u8 = hit.bytes instanceof Uint8Array ? hit.bytes : new Uint8Array(hit.bytes);
        files[cleanPath] = u8;
        downloaded.push({ path: cleanPath, url, byteLength: u8.byteLength, fromCache: true });
        continue;
      }
    }

    if (onProgress) onProgress(`Fetching binary asset ${cleanPath}…`);
    const bytes = await fetchBinaryAssetWithProgress(url, cleanPath, onProgress);
    await idbPut({
      cacheKey,
      bytes,
      cachedAt: Date.now(),
    });
    files[cleanPath] = bytes;
    downloaded.push({ path: cleanPath, url, byteLength: bytes.byteLength, fromCache: false });
  }

  return { files, downloaded };
}
