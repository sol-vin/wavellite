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

export const DEFAULT_SHARD_YML = `name: wavellite_app
version: 0.1.0

crystal: ">= 1.14.0"

dependencies:
  opal:
    github: sol-vin/opal
    branch: main
`;

export const QUICK_ADD_SHARDS = [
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
  if (byteSize && byteSize > 524288) return false;
  if (clean === 'shard.yml' || clean === 'LICENSE' || clean === 'LICENSE.md') return true;
  if (clean.startsWith('src/')) return true;
  return false;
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

  // 1. Try jsDelivr flat tree API (zero rate limits, CORS + CORP cross-origin)
  for (const ref of candidateRefs) {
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
            return { resolvedRef: ref, paths };
          }
        }
      }
    } catch (_) {}
  }

  // 2. Fallback to GitHub Git Trees API (for unindexed commits/branches)
  const ghHeaders = { Accept: 'application/vnd.github+json' };
  if (githubToken) {
    ghHeaders.Authorization = `Bearer ${githubToken}`;
  }
  for (const ref of candidateRefs) {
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
            return { resolvedRef: ref, paths };
          }
        }
      }
    } catch (_) {}
  }

  throw new Error(
    `Unable to resolve shard '${dep.name}' (${owner}/${repo}) for [${candidateRefs.join(', ')}]. Verify the repository name and branch/version in shard.yml.`
  );
}

async function fetchSingleShardFile(owner, repo, resolvedRef, relPath) {
  const rawUrl = `https://raw.githubusercontent.com/${owner}/${repo}/${encodeURIComponent(resolvedRef)}/${relPath}`;
  try {
    const r = await fetch(rawUrl);
    if (r.ok) return await r.text();
  } catch (_) {}

  const cdnUrl = `https://cdn.jsdelivr.net/gh/${owner}/${repo}@${encodeURIComponent(resolvedRef)}/${relPath}`;
  const r2 = await fetch(cdnUrl);
  if (!r2.ok) {
    throw new Error(`HTTP ${r2.status} downloading ${owner}/${repo}@${resolvedRef}/${relPath}`);
  }
  return await r2.text();
}

async function fetchShardPackage(dep, { forceRefresh = false, githubToken = '', onProgress = null } = {}) {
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
  const { resolvedRef, paths } = await resolveTargetRefAndTree(dep, githubToken);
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
      const content = await fetchSingleShardFile(owner, repo, resolvedRef, rel);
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
