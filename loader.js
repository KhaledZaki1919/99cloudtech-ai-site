/* ================= LOADER: name written by hand ================= */
{
  // The intro on the home page: the company name gets "written" letter by letter, then fades out.
  // The build tweaks two lines of this file so the intro only plays once per visit (see build.js).
  const L = document.getElementById('loader'), root = document.documentElement;
  // when the intro ends, tell site.js to show the hero text
  const done = () => { if (window.__heroIn) window.__heroIn(); };
  if (!root.classList.contains('js')) { L.remove(); done(); }
  else {
    let finished = false;
    const finish = () => {
      if (finished) return; finished = true;
      L.classList.add('out'); root.classList.remove('loading');
      setTimeout(done, 380);
      setTimeout(() => L.remove(), 1100);
    };
    L.addEventListener('click', finish);
    addEventListener('keydown', e => { if (e.key === 'Escape' || e.key === 'Enter') finish(); });
    const fontReady = Promise.race([document.fonts.load('190px "Great Vibes"'), new Promise(r => setTimeout(r, 1800))]);
    // wait for the frame after the font arrives: the browser lays the page out on its own then, so the measuring below
    // reads ready numbers instead of forcing a layout (PageSpeed: forced reflow)
    fontReady.then(() => new Promise(r => requestAnimationFrame(() => setTimeout(r)))).then(() => {
      const svg = document.getElementById('ldSvg'), m = document.getElementById('ldMeasure'), NS = 'http://www.w3.org/2000/svg';
      const txt = m.textContent, chars = [];
      // read every letter's place first, then add the letters: reading after each one makes the browser lay out again
      const pos = [...txt].map((_, i) => m.getStartPositionOfChar(i));
      for (let i = 0; i < txt.length; i++) {
        const p = pos[i], t = document.createElementNS(NS, 'text');
        t.setAttribute('x', p.x.toFixed(2)); t.setAttribute('y', p.y.toFixed(2)); t.setAttribute('class', 'ch');
        t.textContent = txt[i]; svg.insertBefore(t, m); chars.push(t);
      }
      m.remove();
      // pace like a hand: each letter takes a little longer if it is wide, with a tiny pause at the word break
      const EASE = 'cubic-bezier(.55,.08,.35,1)';
      let at = 250; const anims = [];
      const boxes = chars.map(t => t.getBBox());      // all sizes first, before any style is set (same reason)
      chars.forEach((t, i) => {
        const b = boxes[i], w = b.width, dur = 280 + w * 1.7;
        if (i === 7) at += 120;                       // pen lifts between "Cloud" and "Tech"
        const L = Math.round((b.width + b.height) * 2.6); t.style.strokeDasharray = L + ' ' + (L + 50); t.style.strokeDashoffset = L;
        anims.push(t.animate([{strokeDashoffset: L}, {strokeDashoffset: 0}],
          {duration: dur * 1.45, delay: at, easing: EASE, fill: 'forwards'}));
        anims.push(t.animate([{fillOpacity: 0}, {fillOpacity: 1}], {duration: 520, delay: at + dur * .9, easing: 'ease-out', fill: 'forwards'}));
        at += dur * .52;
      });
      const swash = document.getElementById('ldSwash');
      anims.push(swash.animate([{strokeDashoffset: 1}, {strokeDashoffset: 0}], {duration: 700, delay: at + 200, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'forwards'}));
      const total = at + 900, t0 = performance.now(), pct = document.getElementById('ldPct');
      (function tick(now){
        const k = Math.min(1, (now - t0) / total);
        pct.textContent = Math.round(k * 100);
        if (k < 1 && !finished) requestAnimationFrame(tick);
      })(t0);
      setTimeout(finish, total + 450);
    });
    setTimeout(finish, 7000);                         // never trap the visitor
  }
}
