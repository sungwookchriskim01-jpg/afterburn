/* The lion and the flame.
   The poster artwork is printed onto a fine mesh and the mesh is bent, so every
   dot you see is the original drawing. Nothing is redrawn. */

window.Hosts = (function () {
  const FW = 1123, FH = 1080;                       // artwork size
  const PAD = { l: 50, t: 110, r: 50, b: 20 };      // room to hop and flicker
  const VW = FW + PAD.l + PAD.r, VH = FH + PAD.t + PAD.b;
  const AW = 512, AH = 512;                         // eye sheet
  // where each eye piece sits: x, y, w, h on the artwork, then x, y on the sheet
  const E = {
    fl: [221, 258, 96, 133, 2, 2], fr: [372, 252, 129, 162, 101, 2],
    lr: [686, 263, 121, 139, 233, 2], ll: [550, 264, 75, 104, 357, 2],
    pr: [692, 270, 111, 131, 2, 167], pl: [550, 272, 72, 101, 116, 167],
    mr: [692, 270, 111, 131, 191, 167], ml: [550, 272, 72, 101, 305, 167],
  };

  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const S = {
    t: 0, gaze: { x: 0, y: 0 }, aim: null, aimUntil: 0, night: 0, nightTo: 0,
    flame: host(), lion: host(), poke: { x: 0, y: 0, a: 0, v: 0 }, jump: { hop: 0, hv: 0, sq: 0, sv: 0 }, ink: 0, inkTo: 0,
    ft: 0, heat: 0, heatTo: 0, held: false, pull: { on: false, x: 0, y: 0, dx: 0, dy: 0, vx: 0, vy: 0, tx: 0, ty: 0 },
  };
  function host() { return { dim: 0, dimTo: 0, blink: 1, next: 1.5 + Math.random() * 2, shut: 0, wave: 0, closed: 0 }; }

  let canvas, gl, img = {}, prog, loc, bufs = {}, tex = {}, hit, raf = 0, last = 0, visible = true, flat = null;

  const VS = `
  attribute vec2 a; attribute vec2 uv; attribute vec2 muv;
  uniform float layer, t, ft, heat, breath, hop, sq, night, wave, live; uniform vec4 pull;
  uniform vec2 off, eyeC, eyeS; uniform float blink; uniform vec3 poke;
  varying vec2 v, m;
  void main(){
    vec2 p = eyeC + (a - eyeC) * vec2(1., blink) + eyeS;
    float ground = 1040., cx = layer < .5 ? 300. : 760.;
    float h = clamp((ground - p.y) / 1000., 0., 1.);
    if (layer < .5) {
      float w = pow(clamp((200. - p.y) / 190., 0., 1.), 1.4) * live;
      p.x += w * (1. + heat * .35) * (sin(ft * 5.6 + p.y * .035) * 15. + sin(ft * 9.1 + p.y * .02) * 7.);
      p.y -= w * (sin(ft * 7.3) * 7. + 2. + heat * 38.);
      vec2 q = p - vec2(215., 470.); float r = smoothstep(230., 60., distance(p, vec2(130., 300.)));
      float an = r * wave * .16; p += vec2(-q.y, q.x) * an;
    } else {
      float w = smoothstep(1030., 1062., p.x) * smoothstep(722., 600., p.y) * smoothstep(500., 570., p.y) * live;
      p.x += w * (sin(t * 6.4 - p.y * .05) * 12. + sin(t * 10.3) * 5.);
      p.y -= w * (3. + sin(t * 8.2) * 6.);
      vec2 q = p - vec2(880., 285.); float r = smoothstep(150., 40., distance(p, vec2(950., 200.)));
      p += vec2(-q.y, q.x) * r * wave * .12;
      float mn = smoothstep(940., 1060., p.x) * smoothstep(250., 430., p.y) * smoothstep(520., 440., p.y) * live;
      p.x += mn * sin(t * 1.7) * 7.;
    }
    p.y -= breath * 9. * h; p.x += (p.x - cx) * breath * .007 * h;
    p.y = ground - (ground - p.y) * (1. + sq); p.x = cx + (p.x - cx) * (1. - sq * .55);
    p.y -= hop;
    vec2 k = p - pull.xy; p += pull.zw * exp(-dot(k, k) / 34000.);
    vec2 d = p - poke.xy; p += d * poke.z * exp(-dot(d, d) / 26000.);
    p += off;
    vec2 s = (p + vec2(${PAD.l}., ${PAD.t}.)) / vec2(${VW}., ${VH}.);
    gl_Position = vec4(s.x * 2. - 1., 1. - s.y * 2., 0., 1.); v = uv; m = muv;
  }`;
  const FS = `
  precision highp float; varying vec2 v, m;
  uniform sampler2D tx; uniform float masked, dim, night, layer, ink; uniform vec2 gaze;
  void main(){
    vec4 c = texture2D(tx, v - gaze, -.6);
    if (masked > .5) { c *= texture2D(tx, m).a; }
    vec3 glow = c.rgb * (layer < .5 ? vec3(1.15, .62, .95) : vec3(.62, 1.1, 1.15));
    c.rgb = mix(c.rgb, glow, night);
    vec3 ghost = mix(vec3(.941, .91, .886), vec3(.17, .17, .47), night) * c.a;
    c.rgb = mix(c.rgb, ghost, dim);
    gl_FragColor = c * ink;
  }`;

  const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });

  async function start(el) {
    canvas = el;
    [img.flame, img.lion, img.eyes] = await Promise.all(['flame', 'lion', 'eyes'].map(n => load('img/' + n + '.webp')));
    // small copy of each shape, to know who was touched
    hit = ['lion', 'flame'].map(n => { const c = document.createElement('canvas'); c.width = FW >> 3; c.height = FH >> 3; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img[n], 0, 0, c.width, c.height); return [n, g.getImageData(0, 0, c.width, c.height)]; });
    setup();
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); cancelAnimationFrame(raf); raf = 0; });
    canvas.addEventListener('webglcontextrestored', () => { setup(); wake(); });
    if ('IntersectionObserver' in window) new IntersectionObserver(r => { visible = r[r.length - 1].isIntersecting; wake(); }).observe(canvas);
    document.addEventListener('visibilitychange', wake);
    addEventListener('resize', wake);
    const look = e => { S.aim = { x: e.clientX, y: e.clientY }; S.aimUntil = performance.now() + 3500; wake(); };
    addEventListener('pointermove', look, { passive: true });
    addEventListener('pointerdown', look, { passive: true });
    addEventListener('touchmove', e => look(e.touches[0]), { passive: true });
    wake();
  }

  function setup() {
    const o = { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' };
    if (!gl && !flat) gl = canvas.getContext('webgl2', o) || canvas.getContext('webgl', o);
    if (!gl) { flat = canvas.getContext('2d'); return; }
    const two = typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext;
    const sh = (k, s) => { const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && !gl.isContextLost()) console.error(gl.getShaderInfoLog(x)); return x; };
    prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
    ['a', 'uv', 'muv'].forEach((n, i) => gl.bindAttribLocation(prog, i, n)); gl.linkProgram(prog); gl.useProgram(prog);
    loc = {}; 'layer t ft heat pull breath hop sq night wave live off eyeC eyeS blink poke tx masked dim ink gaze'.split(' ').forEach(n => loc[n] = gl.getUniformLocation(prog, n));
    for (const n of ['flame', 'lion', 'eyes']) {
      const x = tex[n] = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img[n]);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      if (two) gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, two ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    }
    bufs.sheet = mesh([0, 0, FW, FH], [0, 0, 1, 1], null, 72);
    for (const n of ['fl', 'fr', 'lr', 'll', 'pr', 'pl']) {
      const r = E[n], k = E[n.replace('p', 'm')], at = q => [q[4] / AW, q[5] / AH, (q[4] + q[2]) / AW, (q[5] + q[3]) / AH];
      bufs[n] = mesh([r[0], r[1], r[0] + r[2], r[1] + r[3]], at(r), n[0] === 'p' ? at(k) : null, 8);
    }
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }

  function mesh(p, u, m, n) {
    const d = [], ix = []; m = m || u;
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const s = i / n, t = j / n, f = q => [q[0] + (q[2] - q[0]) * s, q[1] + (q[3] - q[1]) * t]; d.push(...f(p), ...f(u), ...f(m)); }
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); }
    const v = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, v); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW);
    const e = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, e); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW);
    return { v, e, n: ix.length };
  }

  function wake() { if (!raf && canvas && visible && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } }

  function frame(now) {
    raf = 0;
    if (!visible || document.hidden || (gl && gl.isContextLost())) return;
    const dt = Math.min(.033, (now - last) / 1000) || .016; last = now;
    step(dt, now); draw();
    const busy = !still.matches || Math.abs(S.ink - S.inkTo) > .01 || Math.abs(S.night - S.nightTo) > .01 || Math.abs(S.lion.dim - S.lion.dimTo) > .01 || Math.abs(S.flame.dim - S.flame.dimTo) > .01 || now < S.aimUntil;
    if (busy) raf = requestAnimationFrame(frame);
  }

  function step(dt, now) {
    const calm = still.matches, ease = k => calm ? 1 : 1 - Math.exp(-dt * k);
    S.heat += ((S.held ? 1 : S.heatTo) - S.heat) * ease(S.held ? 3 : 5);
    if (!calm) { S.t += dt; S.ft += dt * (1 + S.heat * 1.3); }
    S.ink += (S.inkTo - S.ink) * ease(6); S.night += (S.nightTo - S.night) * ease(7);
    const j = S.jump; // arms round each other, so they jump as one
    if (calm) j.hop = j.sq = 0;
    else {
      if (j.hop > 0 || j.hv > 0) { j.hv -= 2600 * dt; j.hop += j.hv * dt; if (j.hop <= 0) { j.sv -= Math.min(2.4, Math.abs(j.hv) / 300); j.hop = 0; j.hv = 0; } }
      j.sv += (-(j.sq - (S.held ? -.06 : 0)) * 420 - j.sv * 13) * dt; j.sq += j.sv * dt;
    }
    for (const n of ['lion', 'flame']) {
      const h = S[n]; h.dim += (h.dimTo - h.dim) * ease(8);
      if (calm) { h.wave = 0; h.blink = now < h.closed ? .08 : 1; continue; }
      h.wave = h.waveT > 0 ? Math.sin((h.waveT -= dt) * 16) * Math.min(1, h.waveT * 2) : 0;
      h.next -= dt; if (h.next < 0) { h.shut = .17; h.next = Math.random() < .2 ? .25 : 2.2 + Math.random() * 3.2; }
      h.shut = Math.max(0, h.shut - dt); h.blink = h.shut ? Math.max(.07, Math.abs(h.shut / .085 - 1)) : 1;
      if (now < h.closed) h.blink = .08;
    }
    const p = S.poke; p.v += (-p.a * 520 - p.v * 11) * dt; p.a += p.v * dt; if (calm) p.a = p.v = 0;
    // pulled like rubber while a finger drags, then springs back
    const q = S.pull;
    if (calm) q.dx = q.dy = 0;
    else if (q.on) { q.dx += (q.tx - q.dx) * ease(22); q.dy += (q.ty - q.dy) * ease(22); q.vx = q.vy = 0; }
    else { q.vx += (-q.dx * 420 - q.vx * 9) * dt; q.vy += (-q.dy * 420 - q.vy * 9) * dt; q.dx += q.vx * dt; q.dy += q.vy * dt; }
    // where to look: the finger if there is one, otherwise a slow wander
    let gx, gy; const r = canvas.getBoundingClientRect();
    if (S.aim && now < S.aimUntil && r.width) {
      const ex = r.left + r.width * .62, ey = r.top + r.height * .36, dx = S.aim.x - ex, dy = S.aim.y - ey, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / (r.width * .4));
      gx = dx / d * k; gy = dy / d * k;
    } else if (calm) { gx = gy = 0; }
    else { gx = Math.round(Math.sin(S.t * .43) * 1.4) * .55; gy = Math.round(Math.sin(S.t * .31 + 1)) * .3; }
    S.gaze.x += (gx - S.gaze.x) * ease(14); S.gaze.y += (gy - S.gaze.y) * ease(14);
  }

  function size() {
    const r = Math.min(devicePixelRatio || 1, 3), w = Math.min(VW, Math.round(canvas.clientWidth * r)), h = Math.round(w * VH / VW);
    if (w && (canvas.width !== w || canvas.height !== h)) { canvas.width = w; canvas.height = h; }
  }

  function draw() {
    size(); if (flat) return drawFlat();
    gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    const calm = still.matches, u = (n, ...v) => gl['uniform' + v.length + 'f'](loc[n], ...v);
    u('t', S.t); u('night', S.night); u('live', calm ? 0 : 1); u('poke', S.poke.x, S.poke.y, S.poke.a); u('ft', S.ft); u('heat', calm ? 0 : S.heat); u('pull', S.pull.x, S.pull.y, S.pull.dx, S.pull.dy); gl.uniform1i(loc.tx, 0);
    const go = (b, t, o = {}) => {
      gl.bindTexture(gl.TEXTURE_2D, tex[t]); u('masked', o.mask ? 1 : 0); u('gaze', ...(o.gaze || [0, 0])); u('blink', o.blink || 1); u('eyeC', ...(o.c || [0, 0])); u('eyeS', ...(o.s || [0, 0]));
      const m = bufs[b]; gl.bindBuffer(gl.ARRAY_BUFFER, m.v); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.e);
      for (let i = 0; i < 3; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 2, gl.FLOAT, false, 24, i * 8); }
      gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0);
    };
    const mid = r => [r[0] + r[2] / 2, r[1] + r[3] * .56], g = S.gaze, away = 1 - S.ink;
    const set = (n, l, b, ox, oy) => { const h = S[n]; u('layer', l); u('breath', calm ? 0 : b); u('hop', S.jump.hop); u('sq', S.jump.sq); u('wave', h.wave); u('dim', h.dim * .8); u('ink', Math.min(1, S.ink * 1.6)); u('off', ox * away, oy * away); };
    set('flame', 0, Math.sin(S.t * 2.1), -46, 18); go('sheet', 'flame');
    for (const n of ['fl', 'fr']) go(n, 'eyes', { blink: S.flame.blink, c: mid(E[n]), s: [g.x * 6, g.y * 5] });
    set('lion', 1, Math.sin(S.t * 2.1 - .45), 46, -14); go('sheet', 'lion');
    for (const s of ['r', 'l']) {
      const c = mid(E['l' + s]), k = s === 'l' ? .72 : 1;
      const shut = S.lion.closed > performance.now(); // shut on purpose: a dark line, not a pale one
      go('l' + s, 'eyes', { blink: shut ? .02 : S.lion.blink, c });
      go('p' + s, 'eyes', { blink: shut ? .11 : S.lion.blink, c, mask: true, gaze: shut ? [0, 0] : [(g.x < 0 ? 13 : 9) * k * g.x / AW, 8 * k * g.y / AH] });
    }
  }

  // Old phones without WebGL get the same artwork, standing still.
  function drawFlat() {
    const g = flat, k = canvas.width / VW; g.setTransform(k, 0, 0, k, PAD.l * k, PAD.t * k); g.clearRect(-PAD.l, -PAD.t, VW, VH); g.globalAlpha = S.ink;
    art(g, S.flame.dim * .7, S.lion.dim * .7);
  }
  // Draw the hosts at rest on any 2D canvas. Also used for the printed pass.
  function art(g, dimF = 0, dimL = 0, who) {
    const eye = n => { const r = E[n]; g.drawImage(img.eyes, r[4], r[5], r[2], r[3], r[0], r[1], r[2], r[3]); }, a = g.globalAlpha;
    if (!who || who === 'flame') { g.globalAlpha = a * (1 - dimF); g.drawImage(img.flame, 0, 0); eye('fl'); eye('fr'); }
    if (who !== 'flame') {
      g.globalAlpha = a * (1 - dimL);
      // on its own, the lion's far paw has nothing to hold, so leave it out
      if (who === 'lion') { g.drawImage(img.lion, 360, 0, FW - 360, FH, 360, 0, FW - 360, FH); g.drawImage(img.lion, 0, 660, 360, FH - 660, 0, 660, 360, FH - 660); } else g.drawImage(img.lion, 0, 0);
      for (const s of ['r', 'l']) {
        eye('l' + s); const p = E['p' + s], m = E['m' + s], c = document.createElement('canvas'); c.width = p[2]; c.height = p[3]; const q = c.getContext('2d');
        q.drawImage(img.eyes, m[4], m[5], m[2], m[3], 0, 0, m[2], m[3]); q.globalCompositeOperation = 'source-in'; q.drawImage(img.eyes, p[4], p[5], p[2], p[3], 0, 0, p[2], p[3]); g.drawImage(c, p[0], p[1]);
      }
    }
    g.globalAlpha = a;
  }

  /* One host leaning in further down the page. Same artwork, same eyes.
     The flame's far side is hidden behind the lion in the original, so it only ever leans in from the edge of the screen. */
  const EDGE = 476;
  function peek(c, who, o = {}) {
    const g = c.getContext('2d'), lion = who === 'lion', k = o.k || (lion ? 1.05 : 1.3), ox = lion ? c.width - 1090 * k : c.width - EDGE * k, oy = o.oy != null ? o.oy : lion ? 30 : 96;
    const make = (w, hh) => { const x = document.createElement('canvas'); x.width = w; x.height = hh; return x; };
    const base = make(c.width, c.height), b = base.getContext('2d');
    if (lion) { // a paper edge all round, as if cut out and pasted on
      const m = make(c.width, c.height), q = m.getContext('2d'); q.translate(ox, oy); q.scale(k, k); body(q);
      for (let i = 0; i < 28; i++) b.drawImage(m, Math.cos(i / 28 * 6.2832) * 14, Math.sin(i / 28 * 6.2832) * 14);
      b.globalCompositeOperation = 'source-in'; b.fillStyle = '#f0e8e2'; b.fillRect(0, 0, c.width, c.height); b.globalCompositeOperation = 'source-over'; b.drawImage(m, 0, 0);
    }
    const me = { gx: 0, gy: 0, next: 2, shut: 0, closed: 0, heat: 0 }; let on = false, id = 0, was = 0, T = 0;
    const eye = (n, blink, dx, dy) => { const r = E[n], cy = r[1] + r[3] * .56; g.save(); g.translate(0, cy); g.scale(1, blink); g.translate(0, -cy); g.drawImage(img.eyes, r[4], r[5], r[2], r[3], r[0] + dx, r[1] + dy, r[2], r[3]); g.restore(); };
    function paint(now) {
      id = 0; if (now - was < 30 && was) { if (on) id = requestAnimationFrame(paint); return; }
      const dt = Math.min(.05, (now - was) / 1000 || .03), calm = still.matches, r = c.getBoundingClientRect(); was = now; T += dt * (1 + me.heat);
      let x = 0, y = 0;
      if (S.aim && now < S.aimUntil) { const ax = S.aim.x - r.left - r.width * .55, ay = S.aim.y - r.top - r.height * .4, d = Math.hypot(ax, ay) || 1, m = Math.min(1, d / 120); x = ax / d * m; y = ay / d * m; }
      else if (!calm) { x = Math.round(Math.sin(T * .5) * 1.4) * .6 - .25; y = Math.round(Math.sin(T * .37 + 1)) * .3; }
      const e = calm ? 1 : .32; me.gx += (x - me.gx) * e; me.gy += (y - me.gy) * e; me.heat *= .97;
      me.next -= dt; if (me.next < 0) { me.shut = .17; me.next = 2.4 + Math.random() * 3; } me.shut = Math.max(0, me.shut - dt);
      const blink = now < me.closed || (!calm && me.shut > .04 && me.shut < .13) ? .08 : 1;
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height);
      if (lion) g.drawImage(base, 0, 0); g.translate(ox, oy); g.scale(k, k);
      if (lion) for (const s of ['r', 'l']) {
        eye('l' + s, blink, 0, 0); const p = E['p' + s], m = E['m' + s], t = make(p[2], p[3]), q = t.getContext('2d'), z = s === 'l' ? .72 : 1, cy = p[1] + p[3] * .56;
        q.drawImage(img.eyes, m[4], m[5], m[2], m[3], 0, 0, m[2], m[3]); q.globalCompositeOperation = 'source-in'; q.drawImage(img.eyes, p[4], p[5], p[2], p[3], me.gx * (me.gx < 0 ? 13 : 9) * z, me.gy * 8 * z, p[2], p[3]);
        g.save(); g.translate(0, cy); g.scale(1, blink); g.translate(0, -cy); g.drawImage(t, p[0], p[1]); g.restore();
      } else { // only the tip flickers, in thin strips of the original
        const step = 5; for (let v = 0; v < 220; v += step) { const w = calm ? 0 : Math.pow(Math.max(0, (200 - v) / 190), 1.4) * (1 + me.heat); g.drawImage(img.flame, 0, v, FW, step + 1, w * (Math.sin(T * 5.6 + v * .035) * 15 + Math.sin(T * 9.1 + v * .02) * 7), v - w * me.heat * 22, FW, step + 1.6); }
        g.drawImage(img.flame, 0, 220, FW, FH - 220, 0, 220, FW, FH - 220); eye('fl', blink, me.gx * 6, me.gy * 5); eye('fr', blink, me.gx * 6, me.gy * 5);
      }
      if (on && !calm) id = requestAnimationFrame(paint);
    }
    const kick = () => { if (!id) { was = 0; id = requestAnimationFrame(paint); } };
    if ('IntersectionObserver' in window) new IntersectionObserver(r => { on = r[r.length - 1].isIntersecting; if (on) kick(); }).observe(c); else on = true;
    kick(); return { poke() { me.heat = 1.4; me.shut = .13; kick(); }, purr(ms) { me.closed = performance.now() + ms; kick(); setTimeout(kick, ms + 30); } };
  }
  function body(g) { g.drawImage(img.lion, 360, 0, FW - 360, FH, 360, 0, FW - 360, FH); g.drawImage(img.lion, 0, 660, 360, FH - 660, 0, 660, 360, FH - 660); }

  // Screen position to artwork position, and who lives there.
  function at(x, y) {
    const r = canvas.getBoundingClientRect(), px = (x - r.left) / r.width * VW - PAD.l, py = (y - r.top) / r.height * VH - PAD.t;
    if (px > 1000 && py > 520 && py < 740) return { who: 'tail', x: px, y: py };
    const i = px >> 3, j = py >> 3;
    for (const [n, d] of hit || []) if (i >= 0 && j >= 0 && i < d.width && j < d.height && d.data[(j * d.width + i) * 4 + 3] > 60) return { who: n, x: px, y: py };
    return { who: null, x: px, y: py };
  }

  return {
    start, at, art, peek, wake, FW, FH,
    show() { S.inkTo = 1; wake(); },
    hop(n, v = 620) { const h = S[n]; if (S.jump.hop <= 0) S.jump.hv = Math.min(v, Math.sqrt(5200 * (106 - S.heat * 44))); h.waveT = 1; h.next = .5; wake(); },
    poke(x, y, who) { S.poke.x = x; S.poke.y = y; S.poke.v = -9; const h = S[who]; if (h) { h.shut = .17; S.jump.sv += .9; h.waveT = .7; } wake(); },
    // artwork position to screen position
    point(px, py) { const r = canvas.getBoundingClientRect(); return { x: r.left + (px + PAD.l) / VW * r.width, y: r.top + (py + PAD.t - S.jump.hop) / VH * r.height }; },
    // leaning back as the fire comes out
    recoil(p = 1) { S.heat = 1; const q = S.pull; q.on = false; q.x = 300; q.y = 300; q.vx = 620 * p; q.vy = -260 * p; wake(); },
    // 0 to 1: how hard the flame burns. It rises as the ticket gets filled in.
    heat(v) { S.heatTo = v; wake(); },
    // hold the flame down and it winds up, let go and it jumps
    hold(on) { S.held = on; wake(); },
    grab(x, y) { const q = S.pull; q.on = true; q.x = x; q.y = y; q.dx = q.dy = q.tx = q.ty = 0; wake(); },
    drag(x, y) { const q = S.pull, f = d => 105 * Math.tanh(d / 150); q.tx = f(x - q.x); q.ty = f(y - q.y); wake(); },
    release() { S.pull.on = false; wake(); },
    shake(n) { const q = S.pull; q.on = false; q.x = n === 'lion' ? 700 : 300; q.y = 300; q.dx = q.dy = 0; q.vx = 1100; q.vy = 0; wake(); },
    close(n, ms) { S[n].closed = performance.now() + ms; wake(); setTimeout(wake, ms + 30); },
    open() { S.lion.closed = S.flame.closed = 0; wake(); },
    dim(n, v) { S[n].dimTo = v; wake(); },
    night(on) { S.nightTo = on ? 1 : 0; wake(); },
    lookAt(x, y, ms = 3500) { S.aim = { x, y }; S.aimUntil = performance.now() + ms; wake(); },
  };
})();
