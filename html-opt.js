// Image tags in the finished HTML of each page:
//  - use the .webp copy of a .jpg/.png when one sits next to it (made once with a converter; the build never converts)
//  - add width/height read from the file, so the browser reserves the space before the image loads
//  - lazy-load images below the first section of the page; the first image of an article loads first instead
'use strict';
const fs = require('fs'), path = require('path');

/* intrinsic size of an image file, or null */
const sizes = new Map();
function size(file) {
  if (sizes.has(file)) return sizes.get(file);
  let r = null;
  try {
    const b = fs.readFileSync(file);
    if (b.length > 24 && b.readUInt32BE(0) === 0x89504e47) r = [b.readUInt32BE(16), b.readUInt32BE(20)];
    else if (b.length > 10 && b.toString('ascii', 0, 3) === 'GIF') r = [b.readUInt16LE(6), b.readUInt16LE(8)];
    else if (b.length > 30 && b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') {
      const t = b.toString('ascii', 12, 16);
      if (t === 'VP8 ') r = [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
      else if (t === 'VP8L') { const n = b.readUInt32LE(21); r = [(n & 0x3fff) + 1, ((n >> 14) & 0x3fff) + 1]; }
      else if (t === 'VP8X') r = [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
    } else if (b[0] === 0xff && b[1] === 0xd8) {
      for (let i = 2; i < b.length - 9;) {
        if (b[i] !== 0xff) { i++; continue; }
        const m = b[i + 1];
        if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) { r = [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; break; }
        i += 2 + b.readUInt16BE(i + 2);
      }
    } else if (/\.svg$/i.test(file)) {
      const s = b.toString('utf8', 0, 2000), tag = (s.match(/<svg\b[^>]*>/) || [''])[0];
      const w = (tag.match(/\swidth="([\d.]+)(px)?"/) || [])[1], h = (tag.match(/\sheight="([\d.]+)(px)?"/) || [])[1];
      const vb = (tag.match(/viewBox="[\d.\-]+[\s,]+[\d.\-]+[\s,]+([\d.]+)[\s,]+([\d.]+)"/) || []);
      r = w && h ? [Math.round(w), Math.round(h)] : vb[1] ? [Math.round(vb[1]), Math.round(vb[2])] : null;
    }
  } catch (e) { r = null; }
  if (r && !(r[0] > 0 && r[1] > 0)) r = null;
  sizes.set(file, r); return r;
}

/* outDir: the site folder; rel: this page's path in it, e.g. "ar/vps-hosting/index.html" */
function images(html, outDir, rel) {
  const pageDir = path.dirname(path.join(outDir, rel));
  const main = html.indexOf('<main'), firstEnd = main < 0 ? -1 : html.indexOf('</section>', main);
  const prose = html.indexOf('<div class="prose">');
  const hasPriority = /fetchpriority=/.test(html);
  let first = true;
  return html.replace(/<img\b[^>]*>/g, (tag, at) => {
    const src = (tag.match(/\ssrc="([^"]+)"/) || [])[1];
    if (!src || /^(https?:|data:|\/\/)/.test(src)) return tag;
    const file = src.startsWith('/') ? path.join(outDir, src) : path.resolve(pageDir, src);
    let t = tag;
    const webp = file.replace(/\.(jpe?g|png)$/i, '.webp');
    if (webp !== file && fs.existsSync(webp)) t = t.replace(src, src.replace(/\.(jpe?g|png)$/i, '.webp'));
    if (!/\swidth=/.test(t) && !/\sheight=/.test(t)) { const s = size(file); if (s) t = t.replace(/^<img/, `<img width="${s[0]}" height="${s[1]}" data-wh`); }
    if (main < 0 || at < main) return t; // header images: keep as they are
    /* an article's opening picture is the largest thing on screen: load it first */
    if (first && !hasPriority && prose > 0 && at > prose && at - prose < 400) { first = false; return t.replace(/\sloading="lazy"/, '').replace(/^<img/, '<img fetchpriority="high"'); }
    first = false;
    if (at > firstEnd && !/\s(loading|fetchpriority)=/.test(t)) t = t.replace(/^<img/, '<img loading="lazy" decoding="async"');
    return t;
  });
}

module.exports = {images, size};
