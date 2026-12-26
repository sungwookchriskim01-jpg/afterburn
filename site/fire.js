/* Fire, in the poster's inks. Cut-paper tongues with a bare paper edge, printed in
   flat colour with halftone dots. This is the flame's breath. */
window.Fire = (function () {
  const C = { paper: '#f0e8e2', red: '#e62b28', pink: '#e51886', hot: '#ffd9c2' }, calm = matchMedia('(prefers-reduced-motion: reduce)');
  const rnd = s => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  function tongue(g, x, y, a, s, bend) {
    const c = Math.cos(a) * s, n = Math.sin(a) * s, p = (u, v) => [x + u * c - v * n, y + u * n + v * c], z = (A, B, D) => g.bezierCurveTo(...p(...A), ...p(...B), ...p(...D));
    g.moveTo(...p(1.9, bend)); z([1.1, -.05], [.75, -1], [-.2, -.9]); z([-1.1, -.8], [-1.1, .7], [-.2, .9]); z([.75, 1.05], [.8, .45], [1.9, bend]); g.closePath();
  }
  // four passes, so many tongues read as one piece of fire
  function print(g, list, k = 1) {
    const pass = (ink, scale, grow, back = 0, from = 0) => { g.fillStyle = ink; g.beginPath(); for (const t of list) { if (t.s * scale + grow < 2 || t.core < from) continue; tongue(g, t.x - Math.cos(t.a) * t.s * back, t.y - Math.sin(t.a) * t.s * back, t.a, t.s * scale + grow, t.b); } g.fill(); };
    pass(C.paper, 1, 6 * k); pass(C.red, 1, 0); pass(C.pink, .68, 0, .12); pass(C.hot, .4, 0, .24, .5);
  }
  let dots = {};
  function screen(g, w, h, k = 1) { // halftone over whatever is already on this canvas
    const n = Math.max(3, Math.round(5 * k)); if (!dots[n]) { const c = document.createElement('canvas'); c.width = c.height = n * 2; const q = c.getContext('2d'); q.fillStyle = 'rgba(240,232,226,.42)'; for (const [x, y] of [[n * .5, n * .5], [n * 1.5, n * 1.5]]) { q.beginPath(); q.arc(x, y, n * .24, 0, 7); q.fill(); } dots[n] = c; }
    g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = g.createPattern(dots[n], 'repeat'); g.fillRect(0, 0, w, h); g.restore();
  }
  // A breath of fire from one point. Returns tongues for any moment, so it can be replayed exactly.
  function breath({ x, y, a, reach, size, n = 34, blow = .42, seed = 7 }) {
    const r = rnd(seed), P = []; for (let i = 0; i < n; i++) P.push({ t0: i / n * blow, life: .46 + r() * .3, a: a + (r() - .5) * .62, far: reach * (.62 + r() * .5), s: size * (.6 + r() * .65), b: (r() - .5) * 1.1, up: .14 + r() * .2 });
    return { end: blow + .78, at(t) { const l = []; for (const p of P) { const q = (t - p.t0) / p.life; if (q <= 0 || q >= 1) continue; const go = 1 - Math.pow(1 - q, 2.1), s = p.s * (.22 + .9 * Math.sin(Math.PI * Math.min(1, q * .86 + .1))) * (q > .72 ? (1 - q) / .28 : 1); l.push({ x: x + Math.cos(p.a) * p.far * go, y: y + Math.sin(p.a) * p.far * go - p.up * reach * q * q, a: p.a - q * .5 * (Math.cos(p.a) < 0 ? -1 : 1), s, b: p.b, core: 1 - q }); } return l.sort((m, o) => m.core - o.core); } };
  }
  // A row of flames along a ragged line, for burning a page open
  function wall(w, line, t, size, seed = 3) {
    const r = rnd(seed), l = [], n = Math.ceil(w / (size * .62)) + 2; for (let i = 0; i < n; i++) { const p = r() * 6, x = i * size * .62 - size * .3, s = size * (.72 + .3 * Math.sin(t * 11 + p) + r() * .3); l.push({ x: x + Math.sin(t * 7 + p) * size * .16, y: line(x), a: -Math.PI / 2 + Math.sin(t * 8 + p) * .25, s, b: Math.sin(t * 9 + p) * .7, core: 1 }); } return l;
  }

  // the breath on the page itself: one clear sheet over everything, there only while it burns
  let sheet, id = 0, going = [];
  function spit(o) {
    if (calm.matches) return; if (!sheet) { sheet = document.createElement('canvas'); sheet.className = 'fire'; sheet.setAttribute('aria-hidden', 'true'); }
    const K = Math.min(2, devicePixelRatio || 1), w = innerWidth, h = innerHeight; if (!sheet.isConnected) { document.body.append(sheet); }
    if (sheet.width !== Math.round(w * K) || sheet.height !== Math.round(h * K)) { sheet.width = Math.round(w * K); sheet.height = Math.round(h * K); }
    going.push({ b: breath({ ...o, seed: 1 + Math.floor(Math.random() * 1e6) }), t: performance.now(), y: scrollY }); if (going.length > 4) going.shift();
    const g = sheet.getContext('2d');
    const paint = now => {
      going = going.filter(f => (now - f.t) / 1000 < f.b.end); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, sheet.width, sheet.height);
      if (!going.length) { id = 0; sheet.remove(); return; }
      for (const f of going) { g.setTransform(K, 0, 0, K, 0, (f.y - scrollY) * K); print(g, f.b.at((now - f.t) / 1000)); }
      g.setTransform(1, 0, 0, 1, 0, 0); screen(g, sheet.width, sheet.height, K); id = requestAnimationFrame(paint);
    };
    if (!id) id = requestAnimationFrame(paint);
  }

  // The burn-in, first visit only: big poster flames climb the screen in three inks, roar for a beat,
  // then burn away upward and the poster drops in.
  function burnIn() {
    const H = document.documentElement, K = Math.min(2, devicePixelRatio || 1), w = innerWidth, h = innerHeight;
    const c = document.createElement('canvas'); c.className = 'burn-sheet'; c.setAttribute('aria-hidden', 'true'); c.width = Math.round(w * K); c.height = Math.round(h * K); document.body.append(c);
    const g = c.getContext('2d'), S = Math.max(70, Math.min(170, Math.min(w, h) * .23)), r = rnd(11);
    const RISE = .9, HOLD = .5, CLEAR = 1, END = RISE + HOLD + CLEAR;
    const out = q => 1 - Math.pow(1 - q, 3), inn = q => q * q * (3 - 2 * q), cl = q => Math.max(0, Math.min(1, q));
    // three inks, back to front: red outer fire, pink, hot core. Each is a row of tongues over a filled body.
    const rows = [[C.red, 0, 1.25, 1, 1, 1], [C.pink, 1.35, .95, 2, 1, 1]];                              // ink, drop, size, seed, gap, has a body
    for (let j = 0; 2.7 + j * 1.9 < (h + S * 6) / S; j++) rows.push([j % 2 ? C.hot : C.red, 2.7 + j * 1.9, j % 2 ? .62 : .8, 3 + j, 1.7, 0]);
    const inks = rows.map(([ink, drop, k, seed, gap, body]) => {
      const R = rnd(seed * 97), step = S * k * .62 * gap, n = Math.ceil(w / step) + 3, T = [];
      for (let i = 0; i < n; i++) T.push({ x: (i - 1) * step + (R() - .5) * step * .5 + (seed % 2) * step * .5, s: S * k * (.7 + R() * .55), p: R() * 7, f: 7 + R() * 6 });
      return { ink, drop, T, body };
    });
    const embers = []; for (let i = 0; i < 40; i++) embers.push({ x: r() * w, d: r() * (RISE + HOLD + CLEAR * .6), up: h * (.25 + r() * .45), s: 2 + r() * 5, wob: r() * 6, ink: r() < .5 ? C.pink : C.red });
    let dropped = false, t0 = 0;
    const frame = now => {
      if (!t0) t0 = now; const t = (now - t0) / 1000;
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.setTransform(K, 0, 0, K, 0, 0);
      const roar = Math.sin(cl((t - RISE + .15) / (HOLD + .3)) * Math.PI) * S * .35;               // a surge while it holds
      const top = h + S * 1.6 - out(cl(t / RISE)) * (h + S * 2.1) - roar;                             // the leading edge, climbing
      const bot = h + S * .4 - inn(cl((t - RISE - HOLD) / CLEAR)) * (h + S * 5.6);                     // the burnt edge chasing it up
      const edge = x => bot + Math.sin(x * .019 + t * 8) * S * .14 + Math.sin(x * .043 - t * 12) * S * .07;
      g.save(); g.beginPath(); g.moveTo(-9, -9); g.lineTo(w + 9, -9); for (let x = w + 9; x >= -9; x -= 10) g.lineTo(x, edge(x)); g.closePath(); g.clip();
      for (const [li, L] of inks.entries()) {
        const y0 = top + L.drop * S * (1 - .25 * Math.sin(t * 5 + li)), line = x => y0 + Math.sin(x * .011 + t * 4 + li * 2) * S * .22;
        if (y0 - S * 2 > h || y0 + S * 2 < bot - h - S * 6) continue;
        for (const pass of [0, 1]) {                                                                   // a bare paper edge first, then the ink
          g.fillStyle = pass ? L.ink : C.paper; g.beginPath();
          for (const q of L.T) { const x = q.x + Math.sin(t * 6 + q.p) * S * .12, sz = q.s * (.82 + .2 * Math.sin(t * q.f + q.p)) + (pass ? 0 : 5);
            tongue(g, x, line(x) + S * .1, -Math.PI / 2 + Math.sin(t * 7 + q.p) * .22, sz, Math.sin(t * 9 + q.p) * .6); }
          g.fill(); if (!L.body) continue;
          g.beginPath(); g.moveTo(-9, line(-9) + S * .1 - (pass ? 0 : 3)); for (let x = -9; x <= w + 9; x += 10) g.lineTo(x, line(x) + S * .1 - (pass ? 0 : 3)); g.lineTo(w + 9, h + 9); g.lineTo(-9, h + 9); g.closePath(); g.fill();
        }
      }
      g.restore();
      if (bot < h + S * .3) { g.fillStyle = C.red; g.beginPath(); for (let x = -9; x <= w + 9; x += S * .38) { const s = S * (.24 + .1 * Math.sin(x * .07 + t * 15)); tongue(g, x, edge(x) - s * .3, Math.PI / 2 + Math.sin(x + t * 9) * .3, s, Math.sin(x * .3 + t * 11) * .5); } g.fill(); } // the char line licks down as it lifts
      for (const e of embers) { const q = (t - e.d) / .8; if (q <= 0 || q >= 1) continue; const y = Math.min(top, h) - q * e.up, x = e.x + Math.sin(q * 7 + e.wob) * S * .25;
        g.globalAlpha = 1 - q * q; g.fillStyle = e.ink; g.beginPath(); g.arc(x, y, e.s * (1 - q * .6), 0, 7); g.fill(); }
      g.globalAlpha = 1;
      g.setTransform(1, 0, 0, 1, 0, 0); screen(g, c.width, c.height, K);
      if (!dropped && t > RISE + HOLD + CLEAR * .35) { dropped = true; H.classList.add('burn-drop'); }
      if (t < END) requestAnimationFrame(frame); else { c.remove(); H.classList.remove('burn-in'); setTimeout(() => H.classList.remove('burn-drop'), 800); }
    };
    requestAnimationFrame(frame);
  }
  return { spit, breath, wall, print, screen, burnIn };
})();
if (document.documentElement.classList.contains('burn-in')) Fire.burnIn();
