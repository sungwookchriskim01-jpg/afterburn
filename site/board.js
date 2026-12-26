/* The team board: who's coming, Team Fire against Team Lion. The host a guest picks is their team.
   Everyone counts towards the score. Guests who signed up before the board existed were never told about it, so they are counted but not named.
   It stays hidden until the guest list answers and enough people have signed up (board.showFrom in content.js). */
window.Board = (function () {
  const A = window.AFTERBURN, W = A.words, box = document.getElementById('board'), $ = s => box.querySelector(s);
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), TEST = !A.signupAddress, SHOWN = 8;
  // Made-up guests, only ever seen in test mode
  const SAMPLE = { ok: true, flame: 23, lion: 26, names: { flame: ['이바다', '한여름', 'Mina', '정하루', '오로라', '서우주', '차가을', '문별', '도하늘', 'Leo', '은하수'], lion: ['박노을', '최새벽', 'Jay', '강산', '윤슬', '임겨울', '조이', '신나라', '백두산', 'Hana', '구름'] } };
  for (const k in SAMPLE.names) SAMPLE.names[k] = SAMPLE.names[k].map(n => ({ n }));
  let lang = 'ko', me = null, data = null, seen = false, timer = 0, cheers = { flame: 0, lion: 0 };
  const t = (k, v = {}) => W[k][lang].replace(/\{(\w+)\}/g, (m, n) => v[n] != null ? v[n] : m);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

  async function load() {
    try {
      let d;
      if (TEST) { d = JSON.parse(JSON.stringify(SAMPLE)); if (me) d[me.host]++; }
      else { const r = await fetch(A.signupAddress + '?board=1'); d = await r.json(); }
      if (!d || !d.ok || !(d.flame + d.lion >= A.board.showFrom)) return;
      data = d; paint();
    } catch (e) { /* no board is better than a broken one */ }
  }

  // the little Instagram badge after a team leader's name: a tap opens their profile. Guests never get one
  const badge = (name, ig) => {
    const a = el('a', 'ig-link'); a.href = 'https://www.instagram.com/' + ig; a.target = '_blank'; a.rel = 'noopener'; a.setAttribute('aria-label', name + ' Instagram'); a.append(document.querySelector('.ig-mark svg').cloneNode(true)); return a;
  };
  const isHandle = v => /^[a-z0-9._]{1,30}$/i.test(v || '');
  function lead(team) {
    const p = $('.lead.' + team), l = A.board.leaders[team], name = l.name[lang]; p.textContent = '';
    p.append(el('small', '', t('boardLead')), el('b', '', name)); if (isHandle(l.instagram)) p.append(badge(name, l.instagram));
  }
  // In the order they signed up: the first guest is at the top and new ones join at the bottom. (The list arrives newest first.)
  function tags(team) {
    const ul = $('.tags.' + team), low = v => (v || '').toLowerCase(), list = (data.names && data.names[team] || []).slice().reverse(); let at = -1;
    if (me && me.show && me.host === team) { at = list.findIndex(p => low(p.n) === low(me.name)); if (at < 0) at = list.push({ n: me.name }) - 1; }
    // the short list is the first few, and always the guest's own name
    const shown = list.map((p, k) => [p, k]).filter(([, k]) => all || k < SHOWN || k === at);
    ul.textContent = ''; shown.forEach(([p, k]) => { const li = el('li', k === at ? 'me' : ''), b = el('b', '', p.n); if (k === at) b.append(el('i', '', t('boardMe'))); li.append(b); ul.append(li); });
    const rest = data[team] - shown.length; if (rest > 0) ul.append(el('li', 'rest', t('boardMore', { n: rest })));
    return list.length;
  }
  function score() {
    const { flame, lion } = data, share = flame + lion ? flame / (flame + lion) : .5;
    $('.arena').style.setProperty('--at', (seen ? Math.min(68, Math.max(32, share * 100)) : 50) + '%');
    [['flame', flame], ['lion', lion]].forEach(([k, n]) => {
      const e = $('.score.' + k + ' b'), from = +e.textContent || 0; if (!seen) return; cancelAnimationFrame(e.f);
      if (calm.matches || from === n) { e.textContent = n; return; }
      const t0 = performance.now(), step = now => { const p = Math.min(1, (now - t0) / 900); e.textContent = Math.round(from + (n - from) * (1 - Math.pow(1 - p, 3))); if (p < 1) e.f = requestAnimationFrame(step); }; e.f = requestAnimationFrame(step);
    });
  }
  let drawn = '', all = false; // the list is only written again when something changed
  $('#board-all').onclick = () => { all = !all; paint(); if (!all) $('.rosters').scrollIntoView({ block: 'nearest' }); };
  function paint() {
    if (!data) return; box.hidden = false; score();
    const now = JSON.stringify([lang, all, data.names, data.flame, data.lion, me && me.show && [me.name, me.host]]); if (now === drawn) return; drawn = now;
    lead('flame'); lead('lion'); const most = Math.max(tags('flame'), tags('lion')), b = $('#board-all'); b.hidden = most <= SHOWN; b.textContent = t(all ? 'boardLess' : 'boardOpen'); b.setAttribute('aria-expanded', all);
  }

  // the two of them, cut from the same artwork as the ticket, with the poster's band of bare paper round them
  function draw() {
    [['flame', 20], ['lion', -424]].forEach(([who, x]) => {
      const c = $('.side.' + who + ' canvas'), [cut, k] = [document.createElement('canvas')].map(q => { q.width = c.width; q.height = c.height; return [q, q.getContext('2d')]; })[0], g = c.getContext('2d');
      k.translate(x, 24); Hosts.art(k, 0, 0, who); g.clearRect(0, 0, c.width, c.height);
      for (let i = 0; i < 24; i++) g.drawImage(cut, Math.cos(i / 24 * 6.2832) * 11, Math.sin(i / 24 * 6.2832) * 11);
      g.globalCompositeOperation = 'source-in'; g.fillStyle = '#f0e8e2'; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'source-over'; g.drawImage(cut, 0, 0);
    });
  }

  // tap a side to cheer for it: it shoves the other one back for a moment
  box.querySelectorAll('.side').forEach(b => b.onclick = () => {
    const who = b.classList.contains('flame') ? 'flame' : 'lion', s = $('.say.' + who), l = W[who + 'Cheer'][lang]; s.textContent = l[cheers[who]++ % l.length];
    s.classList.remove('on'); void s.offsetWidth; s.classList.add('on'); clearTimeout(s.w); s.w = setTimeout(() => s.classList.remove('on'), 1900);
    if (calm.matches) return; if (navigator.vibrate) try { navigator.vibrate(12); } catch (e) {}
    const c = b.querySelector('canvas'), d = who === 'flame' ? 1 : -1; if (c.animate) c.animate([{ transform: 'none' }, { transform: `translateX(${d * 9}%) rotate(${d * 5}deg) scale(1.06, .96)` }, { transform: `translateX(${d * -2}%) scale(.98, 1.04)` }, { transform: 'none' }], { duration: 460, easing: 'ease-out' });
    const a = $('.arena'); a.style.setProperty('--push', d * 5 + '%'); clearTimeout(a.w); a.w = setTimeout(() => a.style.setProperty('--push', '0%'), 260);
  });

  function start() {
    draw(); load();
    if ('IntersectionObserver' in window) new IntersectionObserver(r => {
      const on = r[r.length - 1].isIntersecting; clearInterval(timer);
      if (on) { if (!seen) { seen = true; if (data) score(); } timer = setInterval(() => { if (!document.hidden) load(); }, 60000); }
    }, { threshold: .35 }).observe($('.arena')); else { seen = true; }
  }
  // told about the language and the guest's own ticket, whenever either changes
  function set(l, pass) { const was = me && me.no; lang = l; me = pass; if (data && was !== (me && me.no)) load(); paint(); }
  return { start, set };
})();
