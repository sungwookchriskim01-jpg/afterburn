/* Draws the printed ticket. */
window.Pass = (function () {
  const C = { paper: '#f0e8e2', red: '#e62b28', cobalt: '#35378c', pink: '#e51886', cyan: '#0da5d0' };
  const W = 1000, H = 1180, CUT = 660;
  const pic = {}, load = n => pic[n] || (pic[n] = new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = 'img/' + n + '.webp'; }));
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
  const fat = l => l === 'ko' ? '"Bagel Fat One", Caprasimo, serif' : 'Caprasimo, "Bagel Fat One", serif';

  async function ticket(p) {
    const A = window.AFTERBURN, w = A.words, L = p.lang, F = fat(L), NF = fat('en');
    const [title, grain, paper, logos] = await Promise.all(['title', 'grain', 'paper', 'logos'].map(load));
    const all = p.name + p.no + w.admit[L] + A.party.date[L] + A.party.hours[L] + A.party.venue[L] + A.party.address[L] + 'No.' + w.storyLine[L] + A.party.posterDate[L] + '@burnscorp';
    if (document.fonts) await Promise.race([Promise.all([document.fonts.load('90px Caprasimo', all), document.fonts.load('90px "Bagel Fat One"', all), document.fonts.load('700 30px Hahmlet', all)]), new Promise(r => setTimeout(r, 3000))]).catch(() => {});
    const [c, g] = canvas(W, H), ink = p.host === 'flame' ? (p.fire ? C.red : C.pink) : C.cyan, B = 11;

    // outline with a bite at the perforation
    const shape = i => { g.beginPath(); g.moveTo(i, i); g.lineTo(W - i, i); const R = 30 + i * .6, a = Math.acos(-i / R), b = Math.acos(i / R); g.arc(W, CUT, R, -a, a, true); g.lineTo(W - i, H - i); g.lineTo(i, H - i); g.arc(0, CUT, R, b, -b, true); g.closePath(); };
    shape(0); g.fillStyle = C.cobalt; g.fill(); g.save(); shape(B); g.clip();
    g.fillStyle = C.paper; g.fillRect(0, 0, W, H); g.fillStyle = g.createPattern(paper, 'repeat'); g.fillRect(0, 0, W, H);

    // flooded top half: solid ink falling away into halftone
    g.save(); g.beginPath(); g.rect(0, 0, W, CUT); g.clip(); g.fillStyle = ink;
    const st = 11; for (let y = 0, r = 0; y < CUT + st; y += st * .5, r++) for (let x = (r % 2) * st / 2; x < W + st; x += st) { const k = Math.min(1, Math.max(0, (x * .55 + (CUT - y) * .75) / 900 + .14)); g.beginPath(); g.arc(x, y, 2 + k * 5.4, 0, 7); g.fill(); }
    // the chosen host, running off the edge of the ticket
    // with the same band of bare paper the poster leaves around them
    const s = 1.06, [x0, y0] = p.host === 'flame' ? [W - 706 * s, CUT - 596 * s] : [W - 1088 * s, CUT - 606 * s];
    const [cut, k] = canvas(W, CUT); k.translate(x0, y0); k.scale(s, s);
    const [far, q] = canvas(W, CUT); q.translate(x0, y0); q.scale(s, s);
    if (p.host === 'flame') { // the lion photobombs as a faint print
      Hosts.art(q, 0, 0, 'lion with paw'); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-atop'; q.globalAlpha = .74; q.fillStyle = C.paper; q.fillRect(0, 0, W, CUT);
      Hosts.art(k, 0, 0, 'flame'); k.setTransform(1, 0, 0, 1, 0, 0); k.drawImage(far, 0, 0);
    } else Hosts.art(k, 0, 0, 'lion');
    const [halo, o] = canvas(W, CUT); for (let i = 0; i < 28; i++) o.drawImage(cut, Math.cos(i / 28 * 6.2832) * 13, Math.sin(i / 28 * 6.2832) * 13);
    o.globalCompositeOperation = 'source-in'; o.fillStyle = C.paper; o.fillRect(0, 0, W, CUT);
    const grit = g.createPattern(grain, 'repeat'); g.globalAlpha = .55; g.fillStyle = grit; g.fillRect(0, 0, W, CUT); g.globalAlpha = 1;
    g.drawImage(halo, 0, 0); g.drawImage(cut, 0, 0); g.restore();

    // guest number, two plates a little out of line
    const plate = (t, x, y, a, b, d) => { g.fillStyle = a; g.fillText(t, x + d, y + d); g.fillStyle = b; g.fillText(t, x, y); };
    g.textBaseline = 'alphabetic'; g.font = '70px ' + NF; plate('No.', 52, 118, C.cobalt, C.paper, 5);
    const no = String(p.no); g.font = ([210, 210, 210, 160, 130][no.length] || 100) + 'px ' + NF; plate(no, 44, no.length > 2 ? 262 : 300, C.cobalt, C.paper, 9);

    // perforation
    g.fillStyle = C.cobalt; g.fillRect(0, CUT - 5, W, 10); g.fillStyle = C.paper; for (let x = 44; x < W - 40; x += 24) { g.beginPath(); g.arc(x, CUT, 6.5, 0, 7); g.fill(); }

    // the stub
    g.fillStyle = C.cobalt; g.font = '36px ' + F; g.fillText(w.admit[L], 52, CUT + 76);
    let fs = 138; do { g.font = fs + 'px ' + F; fs -= 4; } while (g.measureText(p.name).width > W - 110 && fs > 44);
    g.fillStyle = C.red; g.fillText(p.name, 48, CUT + 168 + fs * .35);
    const y = CUT + 290; g.fillStyle = C.cobalt; g.fillRect(52, y - 34, W - 104, 6);
    g.font = '44px ' + F; g.fillText(A.party.date[L], 52, y + 36); g.fillText(A.party.hours[L], 52, y + 88);
    g.font = '34px ' + F; g.fillText(A.party.venue[L], 52, y + 140); g.font = '700 23px Hahmlet, serif'; g.fillText(A.party.address[L], 52, y + 178);
    g.drawImage(title, 640, y - 10, 308, 308 * title.height / title.width);
    g.restore(); return c;
  }

  // How long each part of the Story film takes, in seconds: a beat before it starts, the printing, everything landing, then time to read it
  const T = { start: .5, feed: 4.6, settle: 1.1, hold: 1.8 }, LINES = 13;

  // The ticket on a full Instagram Story, 1080 by 1920.
  // Instagram covers the top 250 and bottom 300 or so with its own buttons, so the words sit inside that.
  // scene() sets it all up and hands back draw(context, seconds). The still picture is simply the last moment of the film.
  async function scene(p, tk) {
    const A = window.AFTERBURN, w = A.words, L = p.lang, F = fat(L), SW = 1080, SH = 1920;
    if (p.host === 'flame') tk = await ticket({ ...p, fire: true }); // on the Story the flame's ticket burns red, to match
    const [grain, paper, logos] = await Promise.all(['grain', 'paper', 'logos'].map(load));
    const [c, g] = canvas(SW, SH), ink = p.host === 'flame' ? C.red : C.cyan;
    g.fillStyle = C.paper; g.fillRect(0, 0, SW, SH); g.fillStyle = g.createPattern(paper, 'repeat'); g.fillRect(0, 0, SW, SH);
    // the host's colour floods down from the top and breaks up into dots
    g.fillStyle = ink; const st = 16;
    for (let y = 0, r = 0; y < 1500; y += st * .5, r++) for (let x = (r % 2) * st / 2; x < SW + st; x += st) { const k = Math.min(1, Math.max(0, (1150 - y) / 900 + (x - 540) * .00018)); if (k > .05) { g.beginPath(); g.arc(x, y, Math.min(st * .62, 1 + k * st * .62), 0, 7); g.fill(); } }
    g.globalAlpha = .5; g.fillStyle = g.createPattern(grain, 'repeat'); g.fillRect(0, 0, SW, SH); g.globalAlpha = 1;
    // the two names
    const lw = 520, lh = lw * logos.height / logos.width; g.drawImage(logos, (SW - lw) / 2, 290, lw, lh);
    // one line, said by the guest
    g.textAlign = 'center'; g.textBaseline = 'alphabetic'; const say = w.storyLine[L];
    // one line if it fits big, otherwise two
    const size = ls => { let s = 104; do { g.font = s + 'px ' + F; s -= 4; } while (ls.some(x => g.measureText(x).width > 900) && s > 56); return s + 4; };
    let lines = [say], fs = size(lines);
    if (fs < 80 && /, /.test(say)) { const i = say.indexOf(', ') + 1; lines = [say.slice(0, i), say.slice(i + 1)]; fs = size(lines); }
    else if (fs < 80 && say.includes(' ')) { const w2 = say.split(' '); let best = null; for (let i = 1; i < w2.length; i++) { const two = [w2.slice(0, i).join(' '), w2.slice(i).join(' ')], s = size(two); if (!best || s > best[1]) best = [two, s]; } [lines, fs] = best; }
    g.font = fs + 'px ' + F; const lead = fs * 1.05; let ty = 290 + lh + 56 + fs * .8;
    lines.forEach((x, i) => { const y = ty + i * lead; g.fillStyle = C.cobalt; g.fillText(x, SW / 2 + 6, y + 6); g.fillStyle = C.paper; g.fillText(x, SW / 2, y); }); ty += (lines.length - 1) * lead;
    // the ticket itself, a little crooked, with a cobalt shadow like a riso misprint
    const [tote, glove, sock, tee, star] = await Promise.all(['goodie/tote', 'goodie/glove', 'goodie/sock', 'goodie/pals-tee', 'star'].map(n => load(n).catch(() => null)));
    const tw = lines.length > 1 ? 600 : 640, th = tw * tk.height / tk.width, [sh, s] = canvas(tk.width, tk.height), cy = ty + 110 + th / 2;
    s.drawImage(tk, 0, 0); s.globalCompositeOperation = 'source-in'; s.fillStyle = C.cobalt; s.fillRect(0, 0, tk.width, tk.height);
    const top = cy - th / 2, by = cy + th / 2 + 118;
    const pop = x => { x = Math.min(1, Math.max(0, x)) - 1; return 1 + 2.4 * x * x * x + 1.4 * x * x; }; // out, a touch too far, and back
    // the paper comes down a line at a time: a pull, a breath, a pull
    const fed = x => { x = Math.min(1, Math.max(0, x)) * LINES; const n = Math.floor(x), k = Math.min(1, (x - n) / .72); return Math.min(1, (n + k * k * (3 - 2 * k)) / LINES); };
    function draw(o, s) {
      const feed = fed((s - T.start) / T.feed), out = s - T.start - T.feed, land = pop(out / .5), done = out >= T.settle;
      const at = d => done ? 1 : out <= d ? 0 : pop((out - d) / .45);
      const put = (im, x, y, w, r, k) => { if (!im || k <= 0) return; const h = w * im.height / im.width; o.save(); o.translate(SW / 2 + (x - SW / 2) * (.55 + .45 * k), y); o.rotate(r * k); o.scale(k, k); o.drawImage(im, -w / 2, -h / 2, w, h); o.restore(); };
      const down = top - (th + 24) * (1 - feed); // the shadow starts hidden inside the printer too
      o.setTransform(1, 0, 0, 1, 0, 0); o.drawImage(c, 0, 0);
      // the goodie-bag goods peek out from behind it, like stickers on a flyer
      put(tee, 165, cy - th * .3, 240, .16, at(.08)); put(tote, 175, cy + th * .2, 310, -.14, at(.2));
      put(glove, 915, cy - th * .22, 200, .22, at(.14)); put(sock, 910, cy + th * .26, 210, -.1, at(.26));
      o.save();
      if (out < 0) { o.beginPath(); o.rect(0, top, SW, SH); o.clip(); o.drawImage(sh, SW / 2 - tw / 2 + 18, down + 18, tw, th); o.drawImage(tk, SW / 2 - tw / 2, down, tw, th); }
      else { o.translate(SW / 2, cy + (done ? 0 : Math.sin(Math.min(1, out / .4) * Math.PI) * 22)); o.rotate(-.035 * (done ? 1 : land)); o.drawImage(sh, -tw / 2 + 18, -th / 2 + 18, tw, th); o.drawImage(tk, -tw / 2, -th / 2, tw, th); }
      o.restore();
      // the printer slot, the same bar the ticket comes out of on the site
      const w = (tw + 96) * (out < 0 ? 1 : 1 - Math.min(1, out / .28));
      if (w > 1) { const jog = out < 0 && feed > 0 && feed < 1 ? Math.sin(s * 70) * 1.5 : 0; o.fillStyle = C.cobalt; o.beginPath(); o.rect(SW / 2 - w / 2, top - 26 + jog, w, 30); o.fill(); }
      put(star, 80, cy - th * .5, 44, .2, at(.34)); put(star, 1000, cy - th * .5 + 30, 34, -.3, at(.42)); put(star, 1010, cy + th * .52, 40, .1, at(.5));
      // under it: where, and who to tag
      o.textAlign = 'center'; o.textBaseline = 'alphabetic';
      o.fillStyle = C.cobalt; o.font = '44px ' + F; o.fillText(A.party.posterDate[L] + ' · ' + A.party.venue[L], SW / 2, by);
      o.fillStyle = C.red; o.font = '52px ' + fat('en'); o.fillText('@burnscorp', SW / 2, by + 72);
    }
    return { draw, width: SW, height: SH, seconds: T.start + T.feed + T.settle + T.hold };
  }
  async function story(p, tk) { const sc = await scene(p, tk), [c, g] = canvas(sc.width, sc.height); sc.draw(g, sc.seconds); return c; }

  const url = c => new Promise(r => c.toBlob(b => r(b), 'image/png'));
  return { ticket, story, scene, blob: url };
})();
