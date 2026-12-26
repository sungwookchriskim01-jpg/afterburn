/* The flow: arrive, pick a host, sign the ticket, print the pass. */
(function () {
  const A = window.AFTERBURN, W = A.words, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const body = document.body, calm = matchMedia('(prefers-reduced-motion: reduce)');
  const KEY = 'afterburn-pass', TEST = !A.signupAddress;
  const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }, del(k) { try { localStorage.removeItem(k); } catch (e) {} } };
  let lang = store.get('afterburn-lang') || (/^ko/i.test(navigator.language || '') ? 'ko' : 'en');
  let host = null, pass = store.get(KEY), signedAt = 0, ticketBlob = null, storyBlob = null, film = null, filmRun = 0, passURL = '', busy = false;

  const t = (k, v = {}) => W[k][lang].replace(/\{(\w+)\}/g, (m, n) => v[n] != null ? v[n] : m);

  /* ---------- language ---------- */
  function speak() {
    document.documentElement.lang = lang;
    $$('[data-t]').forEach(e => e.textContent = t(e.dataset.t)); const gbl = $('#goodie'); if (gbl) gbl.setAttribute('aria-label', t('bagShake')); $$('[data-aria]').forEach(e => e.setAttribute('aria-label', t(e.dataset.aria))); $$('[data-p]').forEach(e => e.textContent = A.party[e.dataset.p][lang]);
    $('#lang').lang = lang === 'ko' ? 'en' : 'ko';
    const n = $('#notice'), bits = t('agreeText', { deleteBy: A.privacy.deleteBy[lang] }).split('{contact}'), a = document.createElement('a');
    a.href = A.privacy.contactLink; a.target = '_blank'; a.rel = 'noopener'; a.style.color = 'inherit'; a.textContent = A.privacy.contact; n.textContent = ''; n.append(bits[0], a, bits[1] || '');
    $$('.test').forEach(e => e.hidden = !TEST);
    $$('.err').forEach(e => { if (e.dataset.k) e.textContent = t(e.dataset.k); });
    $$('[data-l]').forEach(e => e.href = A[e.dataset.l]); $('#ko-addr').textContent = A.party.address.ko;
    const ad = $('.addr'); ad.textContent = ''; A.party.address[lang].split(', ').forEach((x, i, l) => { const s = document.createElement('span'); s.textContent = x + (i < l.length - 1 ? ',' : ''); ad.append(s, ' '); }); // breaks between parts, never inside one
    $$('[data-f]').forEach(e => { const n = followLine(e.dataset.f); e.textContent = ''; e.append(...n.childNodes); }); stickWords(); soundWords();
    if (pass && body.dataset.step === 'pass') passWords();
    shop();
  }
  // a sentence with {ig} in it, with the handle as a link
  window.followLine = k => { const p = document.createElement('p'), a = document.createElement('a'), [x, y] = t(k).split('{ig}'); p.className = 'follow'; a.href = A.brandInstagram; a.target = '_blank'; a.rel = 'noopener'; a.textContent = '@burnscorp'; p.append(x, a, y || ''); return p; };
  const shop = () => { if (!body.classList.contains('hosted')) return; const sg = blaze.box.querySelector('.tag-sign span'); if (sg) sg.textContent = t('signOff'); if (window.Shop) Shop.set(lang, !!pass, blaze.box); if (window.Board) Board.set(lang, pass); };
  window.copyText = async s => { try { await navigator.clipboard.writeText(s); return true; } catch (e) { const a = document.createElement('textarea'); a.value = s; a.style.cssText = 'position:fixed;opacity:0'; document.body.append(a); a.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (x) {} a.remove(); return ok; } };
  $('#copy-addr').onclick = async e => { const b = e.currentTarget; if (await copyText(A.party.address.ko)) { b.textContent = t('codeCopied'); setTimeout(() => b.textContent = t('copy'), 1800); } };
  $$('a.down').forEach(a => a.onclick = e => { e.preventDefault(); const to = $(a.getAttribute('href')); to.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' }); });
  const join = () => { scrollTo(0, 0); $('#go').click(); };
  document.addEventListener('afterburn:join', join); $('#stick button').onclick = join;
  const stick = () => { const r = $('#go').getBoundingClientRect(), on = body.dataset.step === 'arrive' && r.bottom < 0; $('#stick').classList.toggle('on', on); $('#stick').inert = !on; stickWords(); };
  function stickWords() { const s = $('#shop').getBoundingClientRect(), w = t(s.height && s.top < innerHeight * .75 && s.bottom > innerHeight * .4 ? 'stickShop' : 'getOnList'), e = $('#stick span'); if (e.textContent !== w) e.textContent = w; }
  addEventListener('scroll', stick, { passive: true }); addEventListener('resize', stick);

  /* ---------- line-up, in the poster's own lettering ---------- */
  const names = () => A.lineup.forEach(p => { const li = document.createElement('li'), s = document.createElement('span'); if (p.art) { s.className = 'art'; s.setAttribute('role', 'img'); s.setAttribute('aria-label', p.name); const i = new Image(); i.onload = () => { s.style.setProperty('--w', i.naturalWidth); s.style.setProperty('--h', i.naturalHeight); s.style.setProperty('--pic', `url(${new URL(i.src).href})`); s.classList.add('in'); }; i.src = 'img/' + p.art + '.webp'; } else s.textContent = p.name; li.append(s); $('#names').append(li); });
  $('#lang').onclick = async () => { lang = lang === 'ko' ? 'en' : 'ko'; store.set('afterburn-lang', lang); speak(); if (body.dataset.step === 'pass') await press(); };

  /* ---------- moving between steps ---------- */
  function go(step, o = {}) {
    body.dataset.step = step; $$('.panel').forEach(p => p.hidden = !p.classList.contains(step));
    if (!o.back) { try { history[o.replace ? 'replaceState' : 'pushState']({ step }, ''); } catch (e) {} }
    Hosts.dim('flame', (step === 'sign' || step === 'pass') && host === 'lion' ? 1 : 0); Hosts.dim('lion', (step === 'sign' || step === 'pass') && host === 'flame' ? 1 : 0);
    if (step === 'arrive' || step === 'pick') delete body.dataset.host;
    clearTimeout(chat); hush(); Hosts.open(); Hosts.heat(step === 'sign' ? filled() / 4 : 0); stick(); if (step === 'pick') banter(); if (step === 'sign') greeted = false;
    if (step === 'arrive' || step === 'pass') shop();
    if (!o.first) { scrollTo(0, 0); const h = $$('.panel.' + step + ' h2').find(x => x.offsetParent); if (h) h.focus({ preventScroll: true }); }
  }
  addEventListener('popstate', e => { const s = e.state && e.state.step; if (pass) return go('pass', { back: true }); if (s === 'sign' && host) { body.dataset.host = host; go('sign', { back: true }); } else go(s === 'pick' ? 'pick' : 'arrive', { back: true }); });

  /* ---------- hosts talking back ---------- */
  const tick = p => { if (!calm.matches && navigator.vibrate) try { navigator.vibrate(p); } catch (e) {} }; // a small tap you can feel, on Android
  // a bubble can also be tapped, when it asks for something
  const bubble = (e, text, fx, fy, act) => { if (!act && text.includes('@burnscorp')) act = () => window.open(A.brandInstagram, '_blank', 'noopener'); e.onclick = act ? () => { e.classList.remove('on'); act(); } : null; e.classList.toggle('link', !!act); e.textContent = text; if (fx != null) { e.style.left = fx * 100 + '%'; e.style.top = fy * 100 + '%'; } e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); clearTimeout(e.t); e.t = setTimeout(() => e.classList.remove('on'), act ? 4200 : 1650); };
  const say = (text, fx, fy, act) => bubble($('#say'), text, fx, fy, act), hush = () => $('#say').classList.remove('on');
  const mouth = { flame: [.27, .13], lion: [.66, .13] }, turn = { flame: 0, lion: 0 };
  let chat = 0, tail = 0, tailT, met = false, lastTouch = 0, greeted = false;
  const lines = (k, n) => { const l = W[k][lang]; return l[n % l.length]; };

  // three quick pokes to the tail flame
  function tailPoke(q) {
    Hosts.poke(q.x, q.y, 'lion'); clearTimeout(tailT); tailT = setTimeout(() => tail = 0, 1600);
    if (++tail < 3) return; tail = 0; const on = body.classList.toggle('night');
    Hosts.night(on); Hosts.hop('lion', 760); Hosts.hop('flame', 560); say(t(on ? 'lightsOut' : 'lightsOn'), .5, .16); $('meta[name=theme-color]').content = on ? '#2c2c78' : '#F0E8E2';
  }
  // the flame breathes fire from its own face, out over the page
  function spit(p = 1) {
    const m = Hosts.point(285, 440), w = $('#stage').clientWidth; Hosts.recoil(p); Hosts.close('lion', 420 + p * 260);
    window.Fire && Fire.spit({ x: m.x, y: m.y, a: innerWidth < 900 ? Math.PI * .58 : Math.PI * .93, reach: w * (innerWidth < 900 ? .7 : .66) * (p > 1 ? 1.25 : 1), size: w * .088 * (p > 1 ? 1.3 : 1), n: p > 1 ? 54 : 36, blow: p > 1 ? .75 : .46 });
    // on phones it lands on the button
    const b = $('#go'); if (innerWidth < 900 && body.dataset.step === 'arrive' && b.animate && !calm.matches) b.animate([{ transform: 'none' }, { transform: 'rotate(-1.6deg) scale(1.03)' }, { transform: 'rotate(1.2deg)' }, { transform: 'none' }], { duration: 360, delay: 260 });
  }
  let asked = false;
  function tapHost(q) {
    if (q.who === 'tail') return tailPoke(q);
    if (q.who === 'flame') { spit(); return say(lines('flameSays', turn.flame++), ...mouth.flame); }
    if (turn.lion === 2 && !asked && Sound.state() === 'off') { asked = true; Hosts.poke(q.x, q.y, 'lion'); Hosts.hop('lion'); return say(t('askMusic'), ...mouth.lion, Sound.start); }
    Hosts.poke(q.x, q.y, q.who); if (turn[q.who] % 3 === 2) Hosts.hop(q.who); say(lines(q.who + 'Says', turn[q.who]++), ...mouth[q.who]);
  }
  // the poster's own stars, thrown
  function sparks(fx, fy, n = 9) {
    if (calm.matches || !$('#hosts').animate) return; const box = $('#hosts'), w = box.clientWidth;
    for (let i = 0; i < n; i++) {
      const s = new Image(), a = -Math.PI * (.08 + .84 * i / (n - 1)), d = w * (.2 + Math.random() * .16), k = .5 + Math.random() * .7; s.src = 'img/star.webp'; s.alt = ''; s.className = 'spark'; s.style.left = fx * 100 + '%'; s.style.top = fy * 100 + '%'; box.append(s);
      s.animate([{ transform: 'translate(-50%,-50%) scale(.2)' }, { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d}px)) scale(${k})`, offset: .6 }, { transform: `translate(calc(-50% + ${Math.cos(a) * d * 1.1}px), calc(-50% + ${Math.sin(a) * d * .9}px)) scale(0)` }], { duration: 620 + Math.random() * 220, easing: 'cubic-bezier(.1,.7,.3,1)' }).onfinish = () => s.remove();
    }
  }

  // One finger, four things: tap to poke, drag to stretch, stroke the lion, hold the flame.
  const stage = $('#stage'); let g = null;
  stage.addEventListener('contextmenu', e => e.preventDefault());
  stage.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button) return; const q = Hosts.at(e.clientX, e.clientY); if (!q.who) return; met = true;
    g = { q, x: e.clientX, y: e.clientY, px: e.clientX, dir: 0, rubs: 0, moved: 0 }; Hosts.grab(q.x, q.y); if (e.pointerType === 'mouse') stage.setPointerCapture(e.pointerId);
    if (q.who === 'flame') g.hold = setTimeout(() => { if (g && g.moved < 12) { g.wound = true; Hosts.hold(true); say(t('flameWind'), ...mouth.flame); tick(10); } }, 380);
  });
  stage.addEventListener('pointermove', e => {
    if (!g) { if (e.pointerType === 'mouse') stage.style.cursor = Hosts.at(e.clientX, e.clientY).who ? 'grab' : 'default'; return; }
    const q = Hosts.at(e.clientX, e.clientY), dx = e.clientX - g.px; g.moved = Math.max(g.moved, Math.hypot(e.clientX - g.x, e.clientY - g.y)); if (!g.wound) Hosts.drag(q.x, q.y);
    if (g.q.who === 'lion' && Math.abs(dx) > 14) { const d = Math.sign(dx); if (g.dir && d !== g.dir) g.rubs++; g.dir = d; g.px = e.clientX; if (g.rubs >= 3) { g.rubs = -2; g.purr = true; Hosts.close('lion', 1900); say(t('lionPurr'), ...mouth.lion); tick([12, 60, 12, 60, 12]); } }
    else if (Math.sign(dx) === g.dir) g.px = e.clientX;
  });
  const drop = ok => {
    if (!g) return; const s = g; g = null; clearTimeout(s.hold); Hosts.release(); Hosts.hold(false);
    if (s.wound) { if (ok) { Hosts.hop('flame', 820); spit(1.6); say(t('flameGo'), ...mouth.flame); tick(24); } } else if (ok && s.moved < 12) { tick(8); tapHost(s.q); }
  };
  stage.addEventListener('pointerup', () => drop(true)); stage.addEventListener('pointercancel', () => drop(false));

  // Left alone, they ask for attention, then look at the button. People look where faces look.
  ['pointerdown', 'pointermove', 'keydown', 'touchmove'].forEach(n => addEventListener(n, () => lastTouch = performance.now(), { passive: true }));
  const glance = (e, ms) => { if (e) { const r = e.getBoundingClientRect(); Hosts.lookAt(r.left + r.width / 2, r.top + r.height / 2, ms); } };
  function invite() { if (!met && body.dataset.step === 'arrive' && scrollY < 80) { Hosts.hop('lion', 420); say(t('pokeUs'), ...mouth.lion); } }
  setInterval(() => { if (calm.matches || document.hidden || scrollY > 200 || performance.now() - lastTouch < 4000) return; const s = body.dataset.step; if (s === 'arrive') glance($('#go'), 1500); else if (s === 'pass') glance($('#cal'), 1500); }, 6500);

  // While you choose, each one makes a case
  function banter() { if (calm.matches) return; chat = setTimeout(() => { Hosts.hop('lion', 380); say(t('lionMe'), ...mouth.lion); chat = setTimeout(() => { Hosts.hop('flame', 380); say(t('flameMe'), ...mouth.flame); }, 1500); }, 1100); }

  // The same two, leaning in further down the page
  function friend(box, who, k, at, o) {
    const c = box.querySelector('canvas'), e = box.querySelector('.say'); let p = null, n = 0;
    c.addEventListener('click', () => { if (!p) return; p.poke(); tick(8);
      if (who === 'flame') { const r = c.getBoundingClientRect(), m = (o && o.mouth) || [.634, .9]; window.Fire && Fire.spit({ x: r.left + r.width * m[0], y: r.top + r.height * m[1], a: Math.PI + .16, reach: Math.min(innerWidth * .62, 620), size: r.width * .13, n: 40 }); }
      const l = lines(k(), n++); clearTimeout(e.w); if (who === 'flame' && !calm.matches) { e.classList.remove('on'); e.w = setTimeout(() => bubble(e, l, ...at), 780); } else bubble(e, l, ...at); if (!calm.matches && c.animate) (c.closest('.fw') || c).animate([{ transform: 'none' }, { transform: 'scale(1.05,.92)' }, { transform: 'scale(.97,1.06)' }, { transform: 'scale(1.015,.985)' }, { transform: 'none' }], { duration: 420, easing: 'ease-out' }); });
    if ('IntersectionObserver' in window) new IntersectionObserver((r, o) => { if (r[r.length - 1].isIntersecting) { box.classList.add('up'); o.disconnect(); setTimeout(() => { if (!n) bubble(e, lines(k(), n++), ...at); }, 750); } }, { threshold: .35 }).observe(box); else box.classList.add('up');
    return { box, wake() { p = Hosts.peek(c, who, o); } };
  }
  // the goodie bag: things pop out once it's in view, and again whenever it's tapped
  const gb = $('#goodie'); if (gb) {
    const open = () => gb.classList.add('open');
    if ('IntersectionObserver' in window) new IntersectionObserver((r, o) => { if (r[r.length - 1].isIntersecting) { open(); o.disconnect(); } }, { threshold: .4 }).observe(gb); else open();
    // a tap lifts everything halfway out, so you can see roughly what's inside; another tap drops it back in
    gb.setAttribute('aria-pressed', 'false');
    gb.onclick = () => { tick(8); const up = !gb.classList.contains('lift'); gb.classList.remove('shake'); void gb.offsetWidth; gb.classList.add('shake', 'open'); gb.classList.toggle('lift', up); gb.setAttribute('aria-pressed', up); };
  }
  // the Instagram badge says its piece once, then tucks into a little tag
  const ig = $('#ig'); if (ig) { const tuck = () => ig.classList.remove('pop'); let t0;
    // after the door and the fire, never behind them
    const H = document.documentElement, pop = () => { if (H.classList.contains('door')) return setTimeout(pop, 500); if (H.classList.contains('burn-in')) return setTimeout(pop, 1800); if (body.dataset.step === 'arrive' && scrollY < 80) { ig.classList.add('pop'); t0 = setTimeout(tuck, 7000); } };
    setTimeout(pop, 1500);
    addEventListener('scroll', () => { if (scrollY > 80) tuck(); }, { passive: true }); }
  const bagLion = friend($('#bag-lion'), 'lion', () => 'lionBag', [.3, .3]);
  const counter = document.createElement('div'); counter.className = 'friend counter'; counter.innerHTML = '<i class="c-ground" aria-hidden="true"></i><div class="fw"><canvas width="480" height="1050" aria-hidden="true"></canvas><p class="tag-sign" aria-hidden="true"><b>40%</b><span></span></p></div><p class="say" aria-hidden="true"></p>';
  const blaze = friend(counter, 'flame', () => pass ? 'blazeOpen' : 'blazeLocked', [.5, .1], { k: 1, oy: 6, mouth: [.6, .42] });

  $('#go').onclick = () => { go('pick'); Hosts.hop('lion', 520); setTimeout(() => Hosts.hop('flame', 520), 130); };
  $$('.host').forEach(b => b.onclick = () => {
    if (busy) return; busy = true; clearTimeout(chat); host = b.dataset.host; body.dataset.host = host; tick(14); if (host === 'flame') spit();
    Hosts.hop(host, 820); Hosts.dim(host === 'lion' ? 'flame' : 'lion', 1); say(t(host + 'Picked'), ...mouth[host]);
    setTimeout(() => { busy = false; signedAt = Date.now(); go('sign'); }, calm.matches ? 700 : 1050);
  });
  // try one on before you choose: the other steps back
  $$('.host').forEach(b => { const o = b.dataset.host === 'lion' ? 'flame' : 'lion', on = v => () => { if (!busy && body.dataset.step === 'pick') Hosts.dim(o, v); }; ['pointerenter', 'focus'].forEach(n => b.addEventListener(n, on(.55))); ['pointerleave', 'blur'].forEach(n => b.addEventListener(n, on(0))); });
  $('#swap').onclick = () => go('pick'); $('#back').onclick = () => go('arrive');

  /* ---------- the ticket ---------- */
  const form = $('#form'), F = { name: $('#f-name'), phone: $('#f-phone'), email: $('#f-email'), ig: $('#f-ig') };
  // "@name", "name" or a pasted profile link all become "name"; anything else becomes nothing
  const handle = v => { const h = v.trim().replace(/^(https?:\/\/)?(www\.|m\.)?instagram\.com\//i, '').replace(/[/?#].*$/, '').replace(/^@+/, '').toLowerCase(); return /^[a-z0-9._]{1,30}$/.test(h) && !/^\.|\.$|\.\./.test(h) ? h : ''; };
  // a Korean mobile number has to be complete (010 and eight more); numbers from abroad only need a sensible length
  const fullPhone = v => { const d = v.replace(/\D/g, '').replace(/^82(?=1\d)/, '0').replace(/^820/, '0'); return /^01/.test(d) ? (/^010/.test(d) ? d.length === 11 : d.length === 10 || d.length === 11) : d.length >= 9 && d.length <= 15; };
  const good = { name: v => !!v.trim(), phone: fullPhone, email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()), ig: v => !!handle(v) }, need = { name: 'needName', phone: 'needPhone', email: 'needEmail', ig: 'needIg' };
  const filled = () => Object.keys(F).filter(k => good[k](F[k].value)).length + ($('#f-agree').checked ? 1 : 0);
  // the flame burns harder with every line you finish
  let full = false;
  function progress() { for (const k in F) F[k].closest('.line').classList.toggle('ok', good[k](F[k].value)); const n = filled(); Hosts.heat(n / 5); if (n === 5 && !full) { Hosts.hop(host, 520); say(t('ready'), ...mouth[host]); glance($('#print'), 2500); } full = n === 5; }
  // the hosts read over your shoulder, except for your phone number
  const watch = e => { const r = e.target.getBoundingClientRect(), n = Math.min(1, (e.target.value || '').length / 18); Hosts.lookAt(r.left + r.width * n, r.top + 60, 6000); };
  const order = [F.name, F.phone, F.email, F.ig]; let peeked = false, greetAt = -1e4;
  order.forEach((i, n) => {
    const k = i.id.slice(2);
    i.addEventListener('focus', e => { if (k !== 'phone') return watch(e); clearTimeout(chat); chat = setTimeout(() => { Hosts.close('lion', 6e4); Hosts.close('flame', 6e4); if (!peeked) { peeked = true; say(t('notLooking'), ...mouth[host]); } }, performance.now() - greetAt < 400 ? 1350 : 60); });
    i.addEventListener('input', e => { if (k !== 'phone') watch(e); if (good[k](i.value)) err(k); progress(); });
    i.addEventListener('blur', () => { if (k === 'phone') { clearTimeout(chat); Hosts.open(); } if (i.value.trim() && !good[k](i.value)) err(k, need[k]); if (k === 'name' && good.name(i.value) && !greeted) { greeted = true; greetAt = performance.now(); const w = i.value.trim(), f = /[가-힣]/.test(w) ? w : w.split(/\s+/)[0]; say(f.length > 9 ? t('niceLong') : t('niceName', { name: f }), ...mouth[host]); } });
    // the keyboard's Next key moves down the ticket
    i.addEventListener('keydown', e => { if (e.key === 'Enter' && n < order.length - 1) { e.preventDefault(); order[n + 1].focus(); } });
  });
  F.phone.addEventListener('input', () => { const d = F.phone.value.replace(/\D/g, ''); if (/^01\d/.test(d) && !F.phone.value.trim().startsWith('+') && F.phone.selectionStart === F.phone.value.length) F.phone.value = d.slice(0, 3) + (d.length > 3 ? '-' + d.slice(3, d.length > 10 ? 7 : d.length > 7 ? (d.length === 10 ? 6 : 7) : 7) : '') + (d.length > 7 ? '-' + d.slice(d.length === 10 ? 6 : 7, 11) : ''); });
  $('#f-agree').addEventListener('change', () => { err('agree'); tick(8); progress(); });
  $('#more').onclick = () => { const n = $('#notice'); n.hidden = !n.hidden; $('#more').setAttribute('aria-expanded', !n.hidden); };

  function err(k, word) {
    const e = $('#e-' + k), box = k === 'agree' ? $('.agree') : F[k] && F[k].closest('.line'); if (!e) return;
    e.dataset.k = word || ''; e.textContent = word ? t(word) : ''; if (F[k]) F[k].setAttribute('aria-invalid', !!word);
    if (box) { box.classList.remove('bad'); if (word) { void box.offsetWidth; box.classList.add('bad'); } }
  }

  form.addEventListener('submit', async e => {
    e.preventDefault(); if (busy) return; err('form');
    const v = { name: F.name.value.replace(/\s+/g, ' ').trim(), phone: F.phone.value.trim(), email: F.email.value.trim(), ig: handle(F.ig.value) };
    const bad = [];
    err('name', v.name ? '' : (bad.push(F.name), 'needName')); err('phone', fullPhone(v.phone) ? '' : (bad.push(F.phone), 'needPhone'));
    err('email', /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email) ? '' : (bad.push(F.email), 'needEmail')); err('ig', v.ig ? '' : (bad.push(F.ig), 'needIg')); err('agree', $('#f-agree').checked ? '' : (bad.push($('#f-agree')), 'needAgree'));
    if (bad.length) { Hosts.open(); Hosts.shake(host); tick([20, 50, 20]); bad[0].focus(); return; }
    busy = true; hush(); form.setAttribute('aria-busy', 'true'); $('#print span').textContent = t('printing');
    if (document.activeElement) document.activeElement.blur();
    try {
      const no = await signUp({ ...v, host, lang, agreed: true, show: true, trap: $('#f-trap').value, took: Date.now() - signedAt });
      pass = { name: v.name, no, host, show: true, ig: v.ig }; store.set(KEY, pass); await press(); go('pass', { replace: true }); feed();
      form.reset(); full = peeked = false; progress();
    } catch (x) { console.error(x); pass = null; err('form', 'jam'); }
    busy = false; form.removeAttribute('aria-busy'); $('#print span').textContent = t('print');
  });

  // Sends the sign-up to the Google Sheet. Tries three times: party wifi happens.
  // Sending twice is safe, the sheet gives the same guest the same number.
  async function signUp(data) {
    if (TEST) { await new Promise(r => setTimeout(r, 900)); return 27; }
    for (let i = 0; ; i++) {
      const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 20000);
      try {
        const r = await fetch(A.signupAddress, { method: 'POST', body: JSON.stringify(data), signal: stop.signal }), j = await r.json();
        if (j && j.ok && j.no) return j.no; throw new Error((j && j.why) || 'no number');
      } catch (x) { if (i >= 2) throw x; await new Promise(r => setTimeout(r, 900 * (i + 1))); } finally { clearTimeout(timer); }
    }
  }

  /* ---------- the pass ---------- */
  function passWords(again) {
    if (again != null) passWords.again = again;
    $('#pass-title').textContent = t(passWords.again ? 'passAgain' : 'passTitle', { name: pass.name });
    const p = A.party, f = new URLSearchParams({ action: 'TEMPLATE', text: 'After Burn', dates: p.calendarStart + '/' + p.calendarEnd, ctz: 'Asia/Seoul', location: p.venue[lang] + ', ' + p.address[lang] });
    $('#cal-g').href = 'https://calendar.google.com/calendar/render?' + f;
    $('#pass-img').alt = [t('admit'), pass.name, 'No. ' + pass.no, p.date[lang], p.hours[lang], p.venue[lang], p.address[lang]].join(', ');
  }
  async function press() {
    host = pass.host; const d = { ...pass, lang }, tk = await Pass.ticket(d), b = await Pass.blob(tk);
    ticketBlob = b; if (passURL) URL.revokeObjectURL(passURL);
    passURL = URL.createObjectURL(b); const i = $('#pass-img'); i.src = passURL; try { await i.decode(); } catch (e) {}
    // the Story picture is ready before anyone taps, because phones only open the share sheet straight from a tap
    storyBlob = null; const mine = ++filmRun; film = null; closeFilm();
    setTimeout(async () => { try { const b = await Pass.blob(await Pass.story(d, tk)); if (mine === filmRun) storyBlob = b; } catch (e) { console.error(e); } }, 300);
    // phones start on the film once the ticket has finished printing, so it is usually ready by the time they tap
    if (filmWay !== 'still' && touch.matches) setTimeout(() => { if (mine === filmRun) shoot(); }, 3200);
  }
  function feed() { body.dataset.host = host; passWords(false); body.classList.add('printing'); Hosts.lookAt(innerWidth * .5, innerHeight, 2300); tick([30, 40, 30, 40, 30, 190, 30, 40, 30, 40, 30]); setTimeout(() => { Hosts.hop(host, 760); sparks(.5, .34, 13); body.classList.remove('printing'); }, calm.matches ? 0 : 2450); }

  const inApp = /Instagram|KAKAOTALK|FBAN|FBAV|FB_IAB|Line\/|NAVER|Threads|TikTok|; wv\)/i.test(navigator.userAgent);
  /* ---------- saving the ticket ---------- */
  const touch = matchMedia('(pointer: coarse)');
  // What this browser can do with a video: hand it to the share sheet, download it, or neither (then it's the still picture).
  // iPhones can share from inside Instagram and KakaoTalk too. Android's in-app browsers can do neither.
  const canShare = type => { try { return !!navigator.canShare && typeof File === 'function' && navigator.canShare({ files: [new File([new Uint8Array(1)], 'a.' + type.split('/')[1], { type })] }); } catch (e) { return false; } };
  const filmWay = !window.Film || !Film.ok ? 'still' : touch.matches && canShare('video/mp4') ? 'share' : inApp ? 'still' : 'save';
  // Phone browsers open the share sheet, computers download, in-app browsers show the picture to press and hold
  async function send(blob, name, story) {
    if (touch.matches && !inApp && navigator.canShare && typeof File === 'function') {
      const f = new File([blob], name, { type: blob.type }); if (navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    }
    if (!inApp && !touch.matches) { const a = document.createElement('a'), u = URL.createObjectURL(blob); a.href = u; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 9000); return; }
    // in-app browsers: a data address survives press and hold where others fail
    const r = new FileReader(); r.onload = () => { $('#hold-say').textContent = t(story ? 'storyHold' : 'hold'); $('#hold-ig').hidden = !story; $('#hold-img').src = r.result; $('#hold').hidden = false; $('#hold-close').focus({ preventScroll: true }); }; r.readAsDataURL(blob);
  }
  /* ---------- the Story film: the ticket printing itself, made on the phone ---------- */
  function shoot() {
    if (film) return film;
    const mine = filmRun, d = { ...pass, lang }, late = performance.now() + 60000;
    const job = film = { blob: null, n: 0, tell: null, done: null };
    job.done = (async () => {
      const sc = await Pass.scene(d, await Pass.ticket(d));
      job.blob = await Film.make(sc, n => { job.n = n; if (job.tell) job.tell(n); }, () => { if (performance.now() > late) throw new Error('film took too long'); return mine !== filmRun; });
    })().catch(e => { console.error(e); job.failed = true; });
    return job;
  }
  const picture = async () => storyBlob || (storyBlob = await Pass.blob(await Pass.story({ ...pass, lang }, await Pass.ticket({ ...pass, lang }))));
  const still = async () => { const b = await picture(); if (b) send(b, 'after-burn-story.png', true); };
  let filmURLs = [];
  function closeFilm() { const f = $('#film'); if (f.hidden) return; f.hidden = true; const v = $('#film-video'); v.pause(); v.removeAttribute('src'); v.load(); v.hidden = true; $('#film-img').hidden = false; filmURLs.forEach(u => URL.revokeObjectURL(u)); filmURLs = []; if (film) film.tell = null; $('#story').focus({ preventScroll: true }); }
  async function openFilm() {
    const mine = filmRun, job = shoot(), go = $('#film-go'), word = x => { go.firstElementChild.textContent = x; }, open = () => mine === filmRun && !$('#film').hidden;
    const url = b => { const u = URL.createObjectURL(b); filmURLs.push(u); return u; };
    $('#film').hidden = false; $('#film-say').textContent = t(filmWay === 'share' ? 'storyPick' : 'storyMove'); $('#film-close').focus({ preventScroll: true });
    const ig = $('#film-ig'); ig.hidden = filmWay === 'share'; /* the share button already leads there */ if (touch.matches) { ig.href = 'instagram://story-camera'; ig.removeAttribute('target'); } else { ig.href = 'https://www.instagram.com/'; ig.target = '_blank'; ig.rel = 'noopener'; }
    go.disabled = true; job.tell = n => word(t('storyWait', { n: Math.floor(n * 100) })); job.tell(job.n);
    picture().then(b => { if (open()) $('#film-img').src = url(b); }).catch(() => {}); // something to look at while it's being made
    await job.done; if (!open()) return;
    if (!job.blob) { closeFilm(); still(); return; }
    const v = $('#film-video'); v.muted = true; v.src = url(job.blob); v.onloadeddata = () => { v.hidden = false; $('#film-img').hidden = true; }; v.load(); const p = v.play(); if (p) p.catch(() => {});
    go.disabled = false; word(t(filmWay === 'share' ? 'storyShare' : 'storySave'));
    go.onclick = async () => {
      if (filmWay === 'save') { const a = document.createElement('a'); a.href = v.src; a.download = 'after-burn-story.mp4'; a.click(); return; }
      try { await navigator.share({ files: [new File([job.blob], 'after-burn-story.mp4', { type: 'video/mp4' })] }); } catch (e) { if (e.name !== 'AbortError') { console.error(e); closeFilm(); still(); } }
    };
  }
  $('#film-close').onclick = closeFilm; addEventListener('keydown', e => { if (e.key === 'Escape') closeFilm(); });
  $('#save-ticket').onclick = () => ticketBlob && send(ticketBlob, 'after-burn-ticket.png');
  // On a phone the share sheet offers Instagram, then Story. Inside Instagram's own browser: save it, then open the Story camera.
  // On a computer it downloads the Story picture.
  $('#story').onclick = () => { if (pass) filmWay === 'still' ? still() : openFilm(); };
  const shut = () => { if (!$('#hold').hidden) { $('#hold').hidden = true; $('#save-ticket').focus({ preventScroll: true }); } };
  $('#hold-close').onclick = shut; addEventListener('keydown', e => { if (e.key === 'Escape') shut(); });
  $('#cal').onclick = () => { const l = $('#cal-list'); l.hidden = !l.hidden; $('#cal').setAttribute('aria-expanded', !l.hidden); };
  $('#reset').onclick = () => { filmRun++; film = null; storyBlob = null; closeFilm(); store.del(KEY); pass = null; host = null; go('arrive', { replace: true }); };

  /* ---------- the room: a strip of photos you swipe, which turns by itself until you touch it ---------- */
  const reel = $('#reel');
  if (reel) {
    const shots = [...reel.children], dots = $('#reel-dots');
    const at = () => { const mid = reel.scrollLeft + reel.clientWidth / 2; let best = 0, d = 1e9; shots.forEach((f, i) => { const e = Math.abs(f.offsetLeft + f.offsetWidth / 2 - mid); if (e < d) { d = e; best = i; } }); return best; };
    const show = i => { const f = shots[(i + shots.length) % shots.length]; reel.scrollTo({ left: f.offsetLeft + f.offsetWidth / 2 - reel.clientWidth / 2, behavior: calm.matches ? 'auto' : 'smooth' }); };
    let auto = null, held = false;
    const stop = () => { held = true; clearInterval(auto); auto = null; };
    shots.forEach((f, i) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', (i + 1) + ' / ' + shots.length); b.onclick = () => { stop(); show(i); }; dots.append(b); });
    let last = -1; const mark = () => { const i = at(); if (i === last) return; last = i; [...dots.children].forEach((b, k) => b.classList.toggle('on', k === i)); };
    reel.addEventListener('scroll', () => requestAnimationFrame(mark), { passive: true }); mark();
    ['pointerdown', 'wheel', 'keydown'].forEach(e => reel.addEventListener(e, stop, { passive: true }));
    $('#reel-prev').onclick = () => { stop(); show(at() - 1); };
    $('#reel-next').onclick = () => { stop(); show(at() + 1); };
    // with a mouse there is no swipe, so let it drag the strip like a finger would
    let drag = null;
    reel.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button) return; drag = { x: e.clientX, left: reel.scrollLeft, from: at(), moved: false }; });
    addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x; if (!drag.moved && Math.abs(dx) < 4) return; if (!drag.moved) { drag.moved = true; reel.classList.add('dragging'); } reel.scrollLeft = drag.left - dx; });
    addEventListener('pointerup', () => { if (!drag) return; const { moved, from, left } = drag, dx = reel.scrollLeft - left; drag = null; if (!moved) return; reel.classList.remove('dragging'); let i = at(); if (i === from && Math.abs(dx) > 50) i += dx > 0 ? 1 : -1; show(Math.max(0, Math.min(i, shots.length - 1))); });
    reel.addEventListener('dragstart', e => e.preventDefault());
    reel.addEventListener('keydown', e => { if (e.key === 'ArrowRight') show(at() + 1); if (e.key === 'ArrowLeft') show(at() - 1); });
    if (!calm.matches && 'IntersectionObserver' in window) new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting && !held && !auto) auto = setInterval(() => { if (!document.hidden) show(at() + 1); }, 3800);
      else if (!e.isIntersecting && auto) { clearInterval(auto); auto = null; }
    }), { threshold: .5 }).observe(reel);
  }

  /* ---------- sound ---------- */
  // off, waiting for the first tap (phones only allow sound after one), or playing
  function soundWords() { const s = Sound.state(), b = $('#sound'), w = t(s === 'on' ? 'musicOff' : 'musicOn'); b.querySelector('.deck-word').textContent = w; b.setAttribute('aria-label', t(s === 'on' ? 'musicStop' : 'musicPlay')); b.classList.toggle('on', s === 'on'); b.classList.toggle('wait', s === 'armed'); }
  $('#sound').onclick = () => Sound.toggle(); Sound.changed(soundWords);

  /* ---------- open the doors ---------- */
  speak(); go('arrive', { replace: true, first: true });
  // order on slow data: title and button, then the artwork, then everything further down
  const title = $('.title'), drawn = title.decode ? title.decode().catch(() => {}) : Promise.resolve();
  const ready = (pass ? Promise.resolve() : drawn).then(() => { $('.ground').src = $('.ground').dataset.src; return Hosts.start($('#stage')); });
  if (!pass) drawn.then(() => body.classList.add('inked'));
  (async () => {
    try { await ready; bagLion.wake(); blaze.wake(); } catch (e) { console.error(e); }
    if (pass && pass.name && pass.no) { try { await press(); go('pass', { replace: true, first: true }); body.dataset.host = host; passWords(true); } catch (e) { console.error(e); } }
    await drawn; body.classList.add('inked', 'hosted'); Hosts.show(); shop(); names(); if (window.Board) try { Board.start(); } catch (e) { console.error(e); } setTimeout(invite, 1700); setTimeout(invite, 11000);
  })();
})();
