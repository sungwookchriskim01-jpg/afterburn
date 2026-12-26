/* Music. On by default: it starts with the tap on the door (or the first tap anywhere),
   because phones and browsers never let a page make sound before that.
   It plays through a plain <audio> player, the same way a music app does, so an iPhone on
   silent still plays it. The song is fetched whole while the door is up and played from that copy.
   Where a page frame refuses that player, the same tap has already woken a second way
   in (Web Audio), and the song switches to it.
   Stopping it is remembered on that phone. The song is set in content.js. */
window.Sound = (function () {
  const M = AFTERBURN.music, LOOP = M.loop || [];
  let tell = () => {}, want, el = null, raf = 0;
  let x = null, gain = null, src = null, buf = null, mode = 'el';   // 'wa' once the plain player is refused
  // on unless they stopped it before, or their phone is saving data
  try { const v = localStorage.getItem('afterburn-music'); want = v ? v === 'on' : !(navigator.connection && navigator.connection.saveData); } catch (e) { want = true; }
  const save = () => { try { localStorage.setItem('afterburn-music', want ? 'on' : 'off'); } catch (e) {} };
  const sounding = () => mode === 'wa' ? !!(x && src && x.state === 'running') : !!(el && !el.paused);
  const state = () => !want ? 'off' : sounding() ? 'on' : 'armed';
  const say = () => tell(state());

  /* the whole song comes down once and plays from the phone's own memory. The site's host sends
     the file only whole, never in pieces, and an iPhone streaming it that way keeps dropping out.
     A tap that comes before the song is down plays a breath of silence, which is enough for the
     browser to count the tap; the song follows the moment it arrives, from the top */
  const QUIET = 'data:audio/wav;base64,UklGRkQDAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YSADAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA==';
  let copy = null, getting = null;
  function fetchSong() {
    if (!getting) getting = fetch(M.file).then(r => { if (!r.ok) throw new Error('song ' + r.status); return r.blob(); })
      .then(b => { copy = URL.createObjectURL(b); if (el) moveToCopy(); else if (want) player().play().then(() => fade(M.volume, .9), () => {}); })
      .catch(e => { console.error(e); getting = null; if (el && el.src === QUIET && !el.paused) { el.src = M.file; el.play().catch(say); } });   // last resort: straight from the host
    return getting;
  }
  function moveToCopy() {
    if (!el || el.src === copy) return;
    const going = !el.paused;
    el.src = copy;
    if (going) { try { el.volume = 0; } catch (e) {} el.play().then(() => fade(M.volume, .9), say); }
  }
  /* the plain player */
  function player() {
    if (el) return el;
    el = new Audio(); el.preload = 'auto'; el.loop = !LOOP.length; el.src = copy || QUIET; el.volume = M.volume;
    el.setAttribute('playsinline', '');
    ['playing', 'pause', 'ended'].forEach(n => el.addEventListener(n, say));
    // a part of the song to repeat, when content.js names one
    if (LOOP.length) el.addEventListener('timeupdate', () => { if (el.currentTime >= LOOP[1]) el.currentTime = LOOP[0]; });
    el.addEventListener('ended', () => { if (want && LOOP.length) { el.currentTime = LOOP[0]; el.play().catch(() => {}); } });
    // the file cannot be played here at all: go the other way, if a tap has opened it
    el.addEventListener('error', () => { if (want && x) other(); });
    return el;
  }
  // a short fade in or out; phones that ignore volume (iPhone) just start or stop
  function fade(to, s, then) {
    cancelAnimationFrame(raf); const from = el.volume, t0 = performance.now();
    const step = t => { const k = Math.min(1, (t - t0) / (s * 1000)); try { el.volume = from + (to - from) * k; } catch (e) {} if (k < 1) raf = requestAnimationFrame(step); else if (then) then(); };
    raf = requestAnimationFrame(step);
  }

  /* the second way in: Web Audio, woken inside the same tap */
  function wake() {
    if (!x) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; try { x = new A(); gain = x.createGain(); gain.gain.value = 0; gain.connect(x.destination); x.onstatechange = say; } catch (e) { x = null; return; } }
    if (x.state !== 'running') x.resume().catch(() => {});
  }
  async function other() {
    if (!x) return; mode = 'wa'; cancelAnimationFrame(raf); if (el) el.pause();
    if (x.state !== 'running') x.resume().catch(() => {});
    try {
      if (!buf) buf = await fetch(M.file).then(r => { if (!r.ok) throw new Error('song ' + r.status); return r.arrayBuffer(); }).then(b => new Promise((y, n) => x.decodeAudioData(b, y, n)));
      if (!want || src) return;
      src = x.createBufferSource(); src.buffer = buf; src.loop = true; if (LOOP.length) { src.loopStart = LOOP[0]; src.loopEnd = LOOP[1]; }
      src.connect(gain); src.start(); gain.gain.cancelScheduledValues(x.currentTime); gain.gain.setValueAtTime(0, x.currentTime); gain.gain.linearRampToValueAtTime(M.volume, x.currentTime + .9);
    } catch (e) { console.error(e); }
    say();
  }

  // must run inside the tap itself, so the browser counts it as the guest's choice
  function play() {
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    wake();
    if (mode === 'wa') { other(); return say(); }
    fetchSong();
    const a = player(); if (!a.paused) return fade(M.volume, .3);   // still fading out from a stop: bring it back
    try { a.volume = 0; } catch (e) {}
    const p = a.play();
    if (p && p.then) p.then(() => { fade(M.volume, .9); if (x && mode === 'el') x.suspend().catch(() => {}); }, e => { if (!e || e.name !== 'AbortError') other(); else say(); });
    else fade(M.volume, .9);
    say();
  }
  function hush() {
    if (mode === 'wa') { if (x && src) { const s = src; src = null; gain.gain.linearRampToValueAtTime(0, x.currentTime + .25); setTimeout(() => { try { s.stop(); } catch (e) {} if (!want) x.suspend().catch(() => {}); say(); }, 300); } }
    else if (el && !el.paused) fade(0, .25, () => el.pause());
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { if (el) el.pause(); if (x && mode === 'wa') x.suspend().catch(() => {}); }
    else if (want) { if (mode === 'wa') { if (x) x.resume().catch(() => {}); } else if (el) el.play().catch(say); }
  });
  // the door's tap, and after it the first tap anywhere, start it; a tap on the deck itself is left to the deck
  const first = e => { if (!want || (e.target.closest && e.target.closest('#sound'))) return; if (!sounding()) play(); };
  ['pointerup', 'touchend', 'keydown', 'click'].forEach(n => addEventListener(n, first, true));
  function start() { want = true; save(); play(); say(); }
  function stop() { want = false; save(); hush(); say(); }
  // after the poster is up, start bringing the song down so it is ready by the time they tap
  if (want) addEventListener('load', () => setTimeout(() => { if (want) fetchSong(); }, 400));
  // the door is a yes to the music, even from someone who stopped it last time
  return { start, enter: start, toggle() { state() === 'on' ? stop() : start(); }, state, playing: () => state() === 'on', changed(f) { tell = f; f(state()); } };
})();
