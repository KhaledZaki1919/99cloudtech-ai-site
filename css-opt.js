// Per-page CSS: keep only the rules this page can use, minify them, and put them in the page itself.
//  - no stylesheet request blocks the first paint, and no unused CSS is downloaded
//  - a rule is dropped only when one of its classes or ids is neither in the page's markup nor added by a script it loads
//    (scripts add classes such as "in", "open", "solid" at run time); pseudo-classes and attributes never drop a rule
'use strict';
const fs = require('fs'), path = require('path');

/* classes and ids a script adds at run time: classList.add/toggle/replace, className =, setAttribute('class'), class="..." / id="..." in its templates */
const jsWords = new Map();
function wordsOf(file) {
  if (jsWords.has(file)) return jsWords.get(file);
  const w = new Set(); let src = '';
  try { src = fs.readFileSync(path.join(__dirname, file), 'utf8'); } catch (e) {}
  const strings = x => { for (const q of x.matchAll(/["'`]([\w -]+)["'`]/g)) for (const t of q[1].split(/\s+/)) if (t) w.add(t); };
  for (const m of src.matchAll(/classList\.(?:add|toggle|replace)\(([^)]*)\)/g)) strings(m[1]);
  for (const m of src.matchAll(/className\s*\+?=\s*([^;]*)/g)) strings(m[1]);
  for (const m of src.matchAll(/setAttribute\(\s*'class'\s*,([^)]*)\)/g)) strings(m[1]);
  for (const m of src.matchAll(/\b(?:class|id)="([^"$]*)/g)) for (const t of m[1].split(/\s+/)) if (t) w.add(t);
  for (const m of src.matchAll(/\.id\s*=\s*["']([\w-]+)/g)) w.add(m[1]);
  jsWords.set(file, w); return w;
}
const ASSET_SRC = {site: 'site.js', loader: 'loader.js', server: 'hero.js', globe: 'globe.js'};

/* every class and id the page can have: its markup, its inline scripts, and the scripts it loads */
function pageWords(html) {
  const w = new Set();
  for (const m of html.matchAll(/\s(?:class|id)="([^"]*)"/g)) for (const t of m[1].split(/\s+/)) if (t) w.add(t);
  for (const m of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)) for (const t of m[1].match(/[A-Za-z_][\w-]*/g) || []) w.add(t);
  for (const m of html.matchAll(/assets\/([a-z]+)\.js/g)) for (const t of wordsOf(ASSET_SRC[m[1]] || m[1] + '.js')) w.add(t);
  for (const m of html.matchAll(/<(?:template|noscript)\b[^>]*>([\s\S]*?)<\/(?:template|noscript)>/g)) for (const t of m[1].match(/[A-Za-z_][\w-]*/g) || []) w.add(t);
  return w;
}

const stripComments = css => css.replace(/\/\*[\s\S]*?\*\//g, '');

/* split css into top-level blocks: [{pre: 'selector or @rule', body: '...'}] or plain statements */
function blocks(css) {
  const out = []; let i = 0, n = css.length;
  while (i < n) {
    let j = i, q = null;
    while (j < n) { const ch = css[j]; if (q) { if (ch === '\\') j++; else if (ch === q) q = null; } else if (ch === '"' || ch === "'") q = ch; else if (ch === '{' || ch === ';') break; j++; }
    if (j >= n) { if (css.slice(i).trim()) out.push({stmt: css.slice(i).trim()}); break; }
    if (css[j] === ';') { out.push({stmt: css.slice(i, j + 1).trim()}); i = j + 1; continue; }
    let depth = 1, k = j + 1; q = null;
    while (k < n && depth) { const ch = css[k]; if (q) { if (ch === '\\') k++; else if (ch === q) q = null; } else if (ch === '"' || ch === "'") q = ch; else if (ch === '{') depth++; else if (ch === '}') depth--; k++; }
    out.push({pre: css.slice(i, j).trim(), body: css.slice(j + 1, k - 1)}); i = k;
  }
  return out;
}

/* can this selector match something on the page? (conservative: unknown parts count as "yes") */
function usable(sel, words) {
  let s = sel; while (/\([^()]*\)/.test(s)) s = s.replace(/\([^()]*\)/g, '');
  s = s.replace(/\[[^\]]*\]/g, '').replace(/::?[\w-]+/g, '');
  for (const m of s.matchAll(/[.#](-?[A-Za-z_][\w-]*)/g)) if (!words.has(m[1])) return false;
  return true;
}

/* split a selector list on its top-level commas only (not inside :is(), :not(), [attr="a,b"]) */
function splitSelectors(list) {
  const out = []; let depth = 0, q = null, start = 0;
  for (let i = 0; i < list.length; i++) {
    const ch = list[i];
    if (q) { if (ch === '\\') i++; else if (ch === q) q = null; continue; }
    if (ch === '"' || ch === "'") q = ch; else if (ch === '(' || ch === '[') depth++; else if (ch === ')' || ch === ']') depth--;
    else if (ch === ',' && !depth) { out.push(list.slice(start, i)); start = i + 1; }
  }
  out.push(list.slice(start)); return out;
}

function prune(css, words) {
  let out = '';
  for (const b of blocks(css)) {
    if (b.stmt) { out += b.stmt; continue; }
    if (b.pre.startsWith('@')) {
      if (/^@(media|supports|layer|container)\b/.test(b.pre)) { const inner = prune(b.body, words); if (inner) out += `${b.pre}{${inner}}`; }
      else out += `${b.pre}{${b.body}}`; // @keyframes, @font-face, @property ... kept as they are
      continue;
    }
    const sels = splitSelectors(b.pre).filter(s => usable(s, words));
    if (sels.length) out += `${sels.join(',')}{${b.body}}`;
  }
  return out;
}

const minify = css => css.replace(/\s+/g, ' ').replace(/\s*([{};])\s*/g, '$1').replace(/,\s+/g, ',').replace(/;}/g, '}').trim();

/* replace the page's links to site.css / ar.css with the rules it uses */
function inline(html, outDir) {
  const words = pageWords(html);
  // url(../x) in the CSS file means assets/../x; once the rules sit in the page they would be read from the page's own
  // folder (/ar/vps-hosting/../fonts = /ar/fonts, a 404), so they are rewritten from the page's depth.
  return html.replace(/<link rel="stylesheet" href="((?:\.\.\/)*)(\/)?assets\/(site|ar)\.css\?v=[0-9a-f]+">/g, (tag, up, abs, name) => {
    let css; try { css = fs.readFileSync(path.join(outDir, 'assets', name + '.css'), 'utf8'); } catch (e) { return tag; }
    const base = abs ? '/' : up || './';
    css = css.replace(/url\((['"]?)\.\.\//g, (m, q) => `url(${q}${base}`);
    return `<style>${minify(prune(stripComments(css), words))}</style>`;
  });
}

module.exports = {inline, prune, minify, stripComments};
