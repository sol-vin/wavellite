// Safe zero-XSS ANSI SGR escape sequence to HTML converter for Crystal terminal output
// (supports `require "colorize"`, 16-color, 256-color, 24-bit RGB, bold, dim, italic, underline).

const ANSI_PALETTE = [
  '#475569', '#ef4444', '#10b981', '#f59e0b',
  '#3b82f6', '#a855f7', '#06b6d4', '#e2e8f0',
  '#64748b', '#f87171', '#34d399', '#fbbf24',
  '#60a5fa', '#c084fc', '#22d3ee', '#f8fafc',
];

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function color256ToCss(n) {
  if (n < 16) return ANSI_PALETTE[n];
  if (n >= 232) {
    const v = 8 + (n - 232) * 10;
    return `rgb(${v},${v},${v})`;
  }
  const idx = n - 16;
  const r = Math.floor(idx / 36);
  const g = Math.floor((idx % 36) / 6);
  const b = idx % 6;
  const map = (c) => (c === 0 ? 0 : 55 + c * 40);
  return `rgb(${map(r)},${map(g)},${map(b)})`;
}

export function createAnsiConverter() {
  let state = {
    fg: null,
    bg: null,
    bold: false,
    dim: false,
    italic: false,
    underline: false,
  };

  function reset() {
    state = { fg: null, bg: null, bold: false, dim: false, italic: false, underline: false };
  }

  function applyCodes(codes) {
    for (let i = 0; i < codes.length; i++) {
      const c = codes[i];
      if (c === 0) reset();
      else if (c === 1) state.bold = true;
      else if (c === 2) state.dim = true;
      else if (c === 3) state.italic = true;
      else if (c === 4) state.underline = true;
      else if (c === 22) { state.bold = false; state.dim = false; }
      else if (c === 23) state.italic = false;
      else if (c === 24) state.underline = false;
      else if (c >= 30 && c <= 37) state.fg = ANSI_PALETTE[c - 30];
      else if (c === 39) state.fg = null;
      else if (c >= 40 && c <= 47) state.bg = ANSI_PALETTE[c - 40];
      else if (c === 49) state.bg = null;
      else if (c >= 90 && c <= 97) state.fg = ANSI_PALETTE[8 + (c - 90)];
      else if (c >= 100 && c <= 107) state.bg = ANSI_PALETTE[8 + (c - 100)];
      else if ((c === 38 || c === 48) && i + 1 < codes.length) {
        const isFg = c === 38;
        const mode = codes[i + 1];
        if (mode === 5 && i + 2 < codes.length) {
          const col = color256ToCss(Math.max(0, Math.min(255, codes[i + 2])));
          if (isFg) state.fg = col; else state.bg = col;
          i += 2;
        } else if (mode === 2 && i + 4 < codes.length) {
          const r = Math.max(0, Math.min(255, codes[i + 2]));
          const g = Math.max(0, Math.min(255, codes[i + 3]));
          const b = Math.max(0, Math.min(255, codes[i + 4]));
          const col = `rgb(${r},${g},${b})`;
          if (isFg) state.fg = col; else state.bg = col;
          i += 4;
        }
      }
    }
  }

  function styleAttr() {
    const parts = [];
    if (state.fg) parts.push(`color:${state.fg}`);
    if (state.bg) parts.push(`background-color:${state.bg}`);
    if (state.bold) parts.push('font-weight:700');
    if (state.dim) parts.push('opacity:0.7');
    if (state.italic) parts.push('font-style:italic');
    if (state.underline) parts.push('text-decoration:underline');
    return parts.join(';');
  }

  return {
    reset,
    toHtml(chunk) {
      if (!chunk) return '';
      const re = /\x1b\[([0-9;]*)m/g;
      let lastIdx = 0;
      let out = '';
      let match;
      while ((match = re.exec(chunk)) !== null) {
        if (match.index > lastIdx) {
          const seg = escapeHtml(chunk.slice(lastIdx, match.index));
          const st = styleAttr();
          out += st ? `<span style="${st}">${seg}</span>` : seg;
        }
        const rawCodes = match[1] ? match[1].split(';').map((s) => parseInt(s || '0', 10)) : [0];
        applyCodes(rawCodes);
        lastIdx = re.lastIndex;
      }
      if (lastIdx < chunk.length) {
        const seg = escapeHtml(chunk.slice(lastIdx));
        const st = styleAttr();
        out += st ? `<span style="${st}">${seg}</span>` : seg;
      }
      return out;
    },
  };
}
