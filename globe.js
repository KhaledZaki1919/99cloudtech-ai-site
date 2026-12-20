/* ================= HOME: network globe — real POP locations linked to Cairo ================= */
{
  // The spinning globe on the home page with lines from Cairo to every data center. You can drag it.
  const cv = document.getElementById('globe');
  if (cv) {
    const ctx = cv.getContext('2d'), RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const D = Math.PI / 180;
    // [name, lat, lon, label?]
    // Cairo - where all the lines start from
    const HUB = [30.04, 31.24];
    // Our locations: [name, latitude, longitude, label]. last value: 1 = line from Cairo + name tag, 2 = line only, nothing = just a dot.
    // Removed or added a data center? Update it here and in REGIONS in pages-c.js.
    const PTS = [
      ['Cairo', 30.04, 31.24, 1], ['Giza', 30.01, 31.21], ['New Cairo', 30.03, 31.47], ['El Shorouk', 30.12, 31.6],
      ['Nuremberg', 49.45, 11.08, 2], ['Falkenstein', 50.48, 12.37], ['Paris', 48.86, 2.35, 1], ['Helsinki', 60.17, 24.94, 1],
      ['Amsterdam', 52.37, 4.9, 2], ['Virginia', 39.04, -77.49, 1], ['Oregon', 45.52, -122.99, 1],
      ['Missouri', 38.57, -92.17, 2], ['Quebec', 46.81, -71.21, 2], ['Singapore', 1.35, 103.82, 1]
    ];
    const AR = document.documentElement.lang === 'ar';
    // Arabic names for the labels on the globe
    const NAME_AR = {'Cairo · HQ': 'القاهرة · المقر', Paris: 'باريس', Helsinki: 'هلسنكي', Virginia: 'فيرجينيا', Oregon: 'أوريغون', Singapore: 'سنغافورة'};
    const label = n => AR ? (NAME_AR[n] || n) : n;
    const FONT = AR ? '700 13px Dubai,"Plus Jakarta Sans",system-ui,sans-serif' : '600 11.5px "Plus Jakarta Sans",system-ui,sans-serif';
    // only labelled places get a line from Cairo
    const ARCS = PTS.filter(p => p[3] && p[0] !== 'Cairo');
    // evenly spread surface dots (Fibonacci sphere) for texture
    const N = 1100, SURF = [];
    for (let i = 0; i < N; i++) { const y = 1 - (i + .5) / N * 2, r = Math.sqrt(1 - y * y), th = i * 2.399963; SURF.push([Math.asin(y) / D, Math.atan2(Math.sin(th) * r, Math.cos(th) * r) / D]); }

    let W = 0, H = 0, R = 0, cx = 0, cy = 0, dpr = 1;
    // starting angle (Egypt facing you), tilt, and spin speed
    let rot = -HUB[1] - 8, tilt = 22, vel = .05, drag = null, visible = true, last = 0;
    /* "x-ray" lens: the real Earth (NASA Blue Marble) shows through a circle that follows the pointer */
    const LR = 92;                       // lens radius in CSS px
    let tex = null, TW = 0, TH = 0, lens = {x: 0, y: 0, on: false, r: 0};
    const lcv = document.createElement('canvas'), lctx = lcv.getContext('2d');
    const loadTex = () => {
      const im = new Image(); im.decoding = 'async';
      im.onload = () => {
        const c = document.createElement('canvas'); c.width = TW = im.naturalWidth; c.height = TH = im.naturalHeight;
        const x = c.getContext('2d', {willReadFrequently: true}); x.drawImage(im, 0, 0); tex = x.getImageData(0, 0, TW, TH).data;
      };
      im.src = cv.dataset.tex;
    };
    if (cv.dataset.tex) (document.readyState === 'complete' ? setTimeout(loadTex, 300) : addEventListener('load', () => setTimeout(loadTex, 300)));
    const drawLens = () => {
      const lr = lens.r; if (!tex || lr < 2) return;
      const S = Math.ceil(lr * 2 * dpr); if (lcv.width !== S) { lcv.width = S; lcv.height = S; }
      const img = lctx.createImageData(S, S), o = img.data, x0 = lens.x - lr, y0 = lens.y - lr;
      const ct = Math.cos(tilt * D), st = Math.sin(tilt * D), edge = 3 * dpr, rr = lr * dpr;
      for (let py = 0; py < S; py++) {
        const sy = y0 + py / dpr, dy = -(sy - cy) / R, ly = py - rr;
        for (let px = 0; px < S; px++) {
          const lx = px - rr, ld = Math.sqrt(lx * lx + ly * ly); if (ld > rr) continue;
          const dx = (x0 + px / dpr - cx) / R, q = dx * dx + dy * dy; if (q >= 1) continue;
          const z = Math.sqrt(1 - q), Y = dy * ct + z * st, Z = -dy * st + z * ct;
          const lat = Math.asin(Y), lon = Math.atan2(dx, Z) / D - rot;
          let u = ((lon + 180) / 360) % 1; if (u < 0) u += 1;
          const ti = ((Math.min(TH - 1, ((.5 - lat / Math.PI) * TH) | 0)) * TW + ((u * TW) | 0)) * 4;
          const sh = .5 + .5 * z, a = Math.min(1, (rr - ld) / edge, (1 - q) * 40), i = (py * S + px) * 4;
          o[i] = tex[ti] * sh; o[i + 1] = tex[ti + 1] * sh; o[i + 2] = tex[ti + 2] * sh; o[i + 3] = 255 * a;
        }
      }
      lctx.putImageData(img, 0, 0);
      ctx.drawImage(lcv, x0, y0, lr * 2, lr * 2);
      // glass rim
      ctx.save(); ctx.beginPath(); ctx.arc(lens.x, lens.y, lr, 0, Math.PI * 2);
      ctx.shadowColor = 'rgba(14,50,130,.35)'; ctx.shadowBlur = 18; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.stroke();
      ctx.shadowBlur = 0; ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(26,107,222,.45)'; ctx.beginPath(); ctx.arc(lens.x, lens.y, lr + 2.5, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    };
    const size = () => {
      const b = cv.getBoundingClientRect(); dpr = Math.min(devicePixelRatio || 1, 1.5);
      W = b.width; H = b.height; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      R = Math.min(W, H) * .42; cx = W / 2; cy = H / 2;
    };
    const P = (lat, lon, alt = 1) => {
      const f = lat * D, l = (lon + rot) * D, t = tilt * D;
      const X = Math.cos(f) * Math.sin(l), Y = Math.sin(f), Z = Math.cos(f) * Math.cos(l);
      const y2 = Y * Math.cos(t) - Z * Math.sin(t), z2 = Y * Math.sin(t) + Z * Math.cos(t);
      return [cx + X * R * alt, cy - y2 * R * alt, z2];
    };
    const v3 = (lat, lon) => [Math.cos(lat * D) * Math.cos(lon * D), Math.sin(lat * D), Math.cos(lat * D) * Math.sin(lon * D)];
    const ll = v => [Math.asin(Math.max(-1, Math.min(1, v[1]))) / D, Math.atan2(v[2], v[0]) / D];
    const arcPts = (a, b) => {
      const A = v3(a[0], a[1]), B = v3(b[0], b[1]);
      const ang = Math.acos(Math.max(-1, Math.min(1, A[0] * B[0] + A[1] * B[1] + A[2] * B[2]))), s = Math.sin(ang), out = [];
      for (let i = 0; i <= 40; i++) {
        const t = i / 40, k1 = Math.sin((1 - t) * ang) / s, k2 = Math.sin(t * ang) / s;
        const [la, lo] = ll([A[0] * k1 + B[0] * k2, A[1] * k1 + B[1] * k2, A[2] * k1 + B[2] * k2]);
        out.push([la, lo, 1 + Math.sin(Math.PI * t) * Math.min(ang, 1.3) * .14]);
      }
      return out;
    };
    const ARC = ARCS.map(p => ({p, pts: arcPts(HUB, [p[1], p[2]]), off: Math.random()}));

    const draw = now => {
      ctx.clearRect(0, 0, W, H);
      // sphere body
      const g = ctx.createRadialGradient(cx - R * .35, cy - R * .4, R * .1, cx, cy, R);
      g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(.55, 'rgba(226,238,255,.9)'); g.addColorStop(1, 'rgba(160,198,255,.85)');
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
      ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.stroke();
      // graticule
      ctx.lineWidth = .8; ctx.strokeStyle = 'rgba(26,107,222,.13)';
      const line = (fn) => { ctx.beginPath(); let on = false; for (let i = 0; i <= 72; i++) { const [x, y, z] = fn(i / 72); if (z > 0) { on ? ctx.lineTo(x, y) : ctx.moveTo(x, y); on = true; } else on = false; } ctx.stroke(); };
      for (let la = -60; la <= 60; la += 30) line(t => P(la, -180 + t * 360));
      for (let lo = -180; lo < 180; lo += 30) line(t => P(-90 + t * 180, lo));
      // texture dots
      for (const [la, lo] of SURF) { const [x, y, z] = P(la, lo); if (z > 0) { ctx.fillStyle = `rgba(26,107,222,${.08 + z * .22})`; ctx.fillRect(x - .8, y - .8, 1.6, 1.6); } }
      drawLens();
      // arcs + travelling pulses
      for (const a of ARC) {
        const sp = a.pts.map(([la, lo, al]) => P(la, lo, al));
        ctx.beginPath(); let on = false;
        for (const [x, y, z] of sp) { if (z > 0 || Math.hypot(x - cx, y - cy) > R) { on ? ctx.lineTo(x, y) : ctx.moveTo(x, y); on = true; } else on = false; }
        ctx.strokeStyle = 'rgba(26,107,222,.55)'; ctx.lineWidth = 1.4; ctx.stroke();
        const k = RM ? .6 : ((now / 2600 + a.off) % 1), q = sp[Math.round(k * (sp.length - 1))];
        if (q[2] > 0 || Math.hypot(q[0] - cx, q[1] - cy) > R) { ctx.beginPath(); ctx.arc(q[0], q[1], 2.6, 0, Math.PI * 2); ctx.fillStyle = '#1A6BDE'; ctx.shadowColor = 'rgba(61,139,255,.9)'; ctx.shadowBlur = 10; ctx.fill(); ctx.shadowBlur = 0; }
      }
      // locations
      ctx.font = FONT; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.direction = 'ltr';
      for (const [n, la, lo, lab] of PTS) {
        const [x, y, z] = P(la, lo); if (z <= 0) continue;
        const hub = n === 'Cairo', pr = hub ? 6 : 3.6;
        if (!RM) { const pulse = (now / 1600 + la) % 1; ctx.beginPath(); ctx.arc(x, y, pr + pulse * (hub ? 16 : 9), 0, Math.PI * 2); ctx.strokeStyle = `rgba(26,107,222,${(1 - pulse) * .5})`; ctx.lineWidth = 1.2; ctx.stroke(); }
        ctx.beginPath(); ctx.arc(x, y, pr, 0, Math.PI * 2); ctx.fillStyle = hub ? '#0B3F94' : '#1A6BDE'; ctx.fill();
        ctx.lineWidth = 2; ctx.strokeStyle = '#fff'; ctx.stroke();
        if (lab === 1 && z > .25) {
          const t = label(hub ? 'Cairo · HQ' : n), w = ctx.measureText(t).width + 14, lx = x + 9, ly = y - 13;
          ctx.globalAlpha = Math.min(1, (z - .25) * 3);
          ctx.fillStyle = hub ? '#0B3F94' : 'rgba(255,255,255,.95)'; ctx.beginPath(); ctx.roundRect(lx, ly - 10, w, 20, 10); ctx.fill();
          ctx.fillStyle = hub ? '#fff' : '#0E1A3A'; ctx.fillText(t, lx + 7, ly + .5); ctx.globalAlpha = 1;
        }
      }
    };
    const frame = now => {
      if (!visible) { last = 0; return; }
      requestAnimationFrame(frame);
      if (now - last < 33) return; last = now;
      if (!drag) rot += lens.on ? vel * .25 : vel;
      lens.r += ((lens.on ? LR : 0) - lens.r) * .25; if (!lens.on && lens.r < 1) lens.r = 0;
      draw(now);
    };
    size(); draw(0);
    new ResizeObserver(() => { size(); draw(performance.now()); }).observe(cv);
    const track = e => {
      const b = cv.getBoundingClientRect(); lens.x = e.clientX - b.left; lens.y = e.clientY - b.top;
      lens.on = Math.hypot(lens.x - cx, lens.y - cy) < R + LR * .4;
      if (RM) { lens.r = lens.on ? LR : 0; draw(performance.now()); }
    };
    const leave = () => { lens.on = false; if (RM) { lens.r = 0; draw(performance.now()); } };
    cv.addEventListener('pointermove', e => {
      track(e);
      if (drag) { rot = drag.r + (e.clientX - drag.x) * .35; tilt = Math.max(-10, Math.min(45, drag.t + (e.clientY - drag.y) * .2)); if (RM) draw(performance.now()); }
    });
    cv.addEventListener('pointerleave', leave);
    cv.addEventListener('pointerdown', e => { track(e); drag = {x: e.clientX, y: e.clientY, r: rot, t: tilt}; cv.setPointerCapture(e.pointerId); });
    const up = e => { drag = null; if (e.pointerType !== 'mouse') leave(); };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    if (!RM) new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) requestAnimationFrame(frame); }).observe(cv);
  }
}
