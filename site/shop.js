/* The shop. Price tags stay locked until a pass is printed, then the flame burns
   each one down as it comes into view. robots.txt keeps search engines out of here. */
window.Shop = (function () {
  const A = window.AFTERBURN, W = A.words, box = document.getElementById('shop'), calm = matchMedia('(prefers-reduced-motion: reduce)');
  const C = { paper: '#f0e8e2', cobalt: '#35378c', pink: '#e51886' }, TW = 164, TH = 112, K = 2;
  let lang = 'en', open = false, counter = null, tags = [], watcher = null, built = false;
  const num = n => n.toLocaleString('en-US'), t = k => W[k][lang];
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

  function build() {
    box.textContent = ''; tags = []; if (watcher) watcher.disconnect();
    const head = el('div', 'shop-head'), h = el('h2', '', t(open ? 'shopTitle' : 'shopTitleLocked')); head.append(h, el('p', '', t(open ? 'shopOpen' : 'shopLocked')));
    if (open) { const c = el('div', 'code'); c.dataset.code = ''; head.append(c); }
    const list = el('ul', 'rail');
    A.shop.items.forEach((p, i) => {
      const li = el('li', 'item'); li.style.setProperty('--ink', 'var(--' + p.ink + ')');
      const pic = el(p.photos[1] ? 'button' : 'div', 'pic'); if (p.photos[1]) { pic.type = 'button'; pic.setAttribute('aria-label', t('turn') + ': ' + p.name); }
      const im = el('img'); im.src = 'img/shop/' + p.photos[0] + '.webp'; im.alt = p.name + ', ' + p.colour[lang]; im.loading = 'lazy'; im.decoding = 'async';
      const size = /^cap/.test(p.photos[0]) ? [520, 538] : /^jog/.test(p.photos[0]) ? [640, 1179] : /^hood/.test(p.photos[0]) ? [640, 926] : [640, 662]; im.width = size[0]; im.height = size[1];
      pic.append(el('i', 'blob'), im); if (p.photos[1]) pic.append(el('span', 'flip', t('flip'))); let side = 0;
      if (p.photos[1]) {
        // both sides are kept as ready-drawn pictures, so the turn never waits for a download or a redraw
        const faces = [im, null], back = () => faces[1] || (faces[1] = (() => { const b = el('img'); b.alt = im.alt; b.width = im.width; b.height = im.height; b.src = 'img/shop/' + p.photos[1] + '.webp'; return (b.decode ? b.decode() : Promise.resolve()).catch(() => {}).then(() => b); })());
        pic.ready = () => { back(); }; pic.addEventListener('pointerenter', pic.ready); pic.addEventListener('touchstart', pic.ready, { passive: true }); pic.addEventListener('focus', pic.ready);
        let turning = false;
        pic.onclick = async () => {
          if (turning) return; turning = true; const cur = faces[side], wait = calm.matches ? 0 : 130;
          cur.classList.add('turning');
          const [next] = await Promise.all([side ? faces[0] : back(), new Promise(r => setTimeout(r, wait))]);
          if (!side && faces[1] instanceof Promise) faces[1] = next;
          next.classList.add('turning'); cur.replaceWith(next); cur.classList.remove('turning'); side = 1 - side;
          requestAnimationFrame(() => requestAnimationFrame(() => { next.classList.remove('turning'); turning = false; }));
        };
      }
      const txt = el('div', 'txt'), tag = makeTag(p, i); txt.append(tag.node, el('h3', '', p.name), el('p', 'colour', p.colour[lang]));
      if (open) { const a = el('a', 'buy', t('buy')); a.href = p.link; a.target = '_blank'; a.rel = 'noopener'; a.setAttribute('aria-label', t('buy') + ': ' + p.name + ', ' + p.colour[lang]); txt.append(a); }
      li.append(pic, txt); list.append(li); tags.push(tag);
    });
    if (counter) box.append(counter); box.append(head, list, window.followLine('followShop'));
    box.hidden = false; code();
    if (open) {
      if (calm.matches || !('IntersectionObserver' in window)) tags.forEach(x => x.done());
      else { watcher = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { const x = tags.find(q => q.node === e.target); watcher.unobserve(e.target); setTimeout(() => x && x.burn(), 250); } }), { threshold: .9 }); tags.forEach(x => watcher.observe(x.node)); }
    }
    // fetch the backs of the clothes as the shop comes into view
    if ('IntersectionObserver' in window) { const near = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { near.unobserve(e.target); e.target.ready && e.target.ready(); } }), { rootMargin: '400px 0px' }); box.querySelectorAll('button.pic').forEach(b => near.observe(b)); }
    built = true;
  }

  // One tag: the old price on top, flames behind it, the party price underneath.
  function makeTag(p, i) {
    const node = el(open ? 'div' : 'button', 'tag' + (open ? '' : ' locked')); node.style.setProperty('--tilt', [-5, 4, -3, 6, -4, 3][i % 6] + 'deg');
    const under = el('div', 'under'), was = el('s', '', num(p.was)), now = el('b', '', num(p.now)), unit = el('small', '', t('won'));
    const top = el('canvas'); top.width = TW * K; top.height = TH * K; top.setAttribute('aria-hidden', 'true');
    if (open) { under.append(was, now, unit); node.append(under); } else { node.type = 'button'; node.setAttribute('aria-label', p.name + ': ' + num(p.was) + ' ' + t('won') + ', ' + num(p.now) + ' ' + t('won') + ' ' + t('tagLocked')); node.onclick = () => { node.classList.remove('no'); void node.offsetWidth; node.classList.add('no'); nudge = true; face(); clearTimeout(node.t); node.t = setTimeout(() => { nudge = false; face(); }, 1700); }; }
    const wicks = open ? [0, 1, 2].map(k => { const w = el('img', 'wick w' + k); w.src = 'img/wick.webp'; w.alt = ''; node.append(w); return w; }) : [];
    node.append(top); const g = top.getContext('2d', { willReadFrequently: true });
    let gone = false, nudge = false;
    const face = () => {
      g.setTransform(K, 0, 0, K, 0, 0); g.clearRect(0, 0, TW, TH); shape(g, 2); g.fillStyle = C.paper; g.fill(); g.lineWidth = 3.5; g.strokeStyle = C.cobalt; g.stroke();
      g.fillStyle = C.cobalt; g.textAlign = 'center'; const F = lang === 'ko' ? '"Bagel Fat One", Caprasimo, serif' : 'Caprasimo, "Bagel Fat One", serif';
      if (open) { g.font = '34px Caprasimo, serif'; g.fillText(num(p.was), TW / 2, 70); }
      else { // both prices, so nobody thinks the first one is theirs
        g.font = '700 16px Hahmlet, serif'; g.fillText(num(p.was), TW / 2, 39); const s = g.measureText(num(p.was)).width / 2 + 3; g.fillRect(TW / 2 - s, 33, s * 2, 2);
        g.fillStyle = '#e62b28'; g.font = '34px Caprasimo, serif'; g.fillText(num(p.now), TW / 2, 68); g.fillStyle = C.cobalt; } g.font = '15px ' + F; if (open) g.fillText(t('won'), TW / 2, 91);
      else { g.fillStyle = nudge ? '#e51886' : C.cobalt; g.fillRect(3, 74, TW - 6, 25); g.fillStyle = C.paper; g.font = '16px ' + F; g.fillText(t(nudge ? 'tagNudge' : 'tagLocked'), TW / 2, 92); g.strokeStyle = C.cobalt; }
      g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(TW / 2, 15, 5, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over'; g.beginPath(); g.arc(TW / 2, 15, 6, 0, 7); g.lineWidth = 2.5; g.stroke();
    };
    face(); if (document.fonts) document.fonts.load('34px Caprasimo', '0').then(() => document.fonts.load('15px "Bagel Fat One"', t('tagLocked') + t('won'))).then(() => { if (!gone && !burning) face(); }).catch(() => {});
    let burning = false;
    function done() { gone = true; top.remove(); wicks.forEach(w => w.remove()); now.textContent = num(p.now); node.classList.add('burnt'); }
    function burn() {
      if (burning || gone) return; burning = true; face(); node.classList.add('burning');
      const w = top.width, h = top.height, src = g.getImageData(0, 0, w, h), o = g.createImageData(w, h), f = new Float32Array(w * h), ph = i * 1.7;
      // a ragged front: three slow waves and some grit
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) f[y * w + x] = y / h + .06 * Math.sin(x * .031 + ph) + .035 * Math.sin(x * .085 + y * .03 + ph * 2) + .02 * Math.sin(x * .23 + y * .17) + Math.random() * .018;
      const T = 1700, t0 = performance.now();
      (function tick(n) {
        const q = Math.min(1, (n - t0) / T), line = -.14 + q * 1.3, s = src.data, d = o.data;
        for (let k = 0; k < f.length; k++) { const j = k * 4, v = f[k] - line; let a = s[j + 3]; if (v < 0) a = 0; else if (a && v < .035) { s[j] = 53; s[j + 1] = 55; s[j + 2] = 140; } d[j] = s[j]; d[j + 1] = s[j + 1]; d[j + 2] = s[j + 2]; if (a && v >= .035 && v < .075) { d[j] = 229; d[j + 1] = 24; d[j + 2] = 134; } d[j + 3] = a; }
        g.putImageData(o, 0, 0);
        now.textContent = num(Math.round((p.was + (p.now - p.was) * Math.min(1, q * 1.15)) / 100) * 100);
        const grow = Math.max(0, Math.min(1, q * 5, (.92 - line) * 3.5));
        wicks.forEach((e, k) => { const y = line * TH + 16, jig = Math.sin(n * .02 + k * 2); e.style.transform = `translate(${[4, 50, 94][k] + jig * 3}px, ${y - 64}px) scale(${grow * [.85, 1.05, .75][k]}, ${grow * ([.9, 1.15, .8][k] + jig * .14)})`; });
        if (q < 1) requestAnimationFrame(tick); else { node.classList.remove('burning'); done(); node.classList.add('pop'); }
      })(t0);
    }
    return { node, burn, done };
  }
  function shape(g, i) { g.beginPath(); g.moveTo(34, i); g.lineTo(TW - 34, i); g.lineTo(TW - i, 26); g.lineTo(TW - i, TH - i); g.lineTo(i, TH - i); g.lineTo(i, 26); g.closePath(); }

  // The coupon strip, under the pass and at the top of the shop.
  function code() {
    document.querySelectorAll('[data-code]').forEach(b => {
      b.textContent = ''; b.classList.toggle('soon', !A.shop.couponCode);
      if (!open) return; // the code only exists on the page once a ticket has printed
      if (!A.shop.couponCode) { b.append(el('p', '', t('codeSoon'))); return; }
      const k = el('button'), m = el('em', '', t('codeCopy')); k.type = 'button'; m.setAttribute('aria-live', 'polite'); k.append(el('span', '', t('codeLabel')), el('strong', '', A.shop.couponCode), m);
      k.onclick = async () => { if (await window.copyText(A.shop.couponCode)) { m.textContent = t('codeCopied'); setTimeout(() => m.textContent = t('codeCopy'), 1800); } }; b.append(k, el('small', '', t('codeUntil')));
    });
  }
  return { set(l, on, node) { counter = node || counter; if (built && l === lang && on === open) return; lang = l; open = on; build(); } };
})();
