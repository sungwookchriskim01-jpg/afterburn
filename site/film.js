/* Turns the Story scene into a short MP4, on the guest's own phone. Nothing is uploaded anywhere.
   The phone's built-in video encoder makes the pictures; the code below only wraps them in an MP4 file.
   Phones without that encoder get the still picture instead. */
window.Film = (function () {
  const FPS = 30, BITRATE = 7e6;
  const ok = typeof VideoEncoder === 'function' && typeof VideoFrame === 'function';
  // a breath between pictures. Not a timer: phones slow timers right down when the page is covered
  const line = typeof MessageChannel === 'function' ? new MessageChannel() : null, waiting = []; if (line) line.port1.onmessage = () => { const r = waiting.shift(); if (r) r(); };
  const nap = () => new Promise(r => { if (line) { waiting.push(r); line.port2.postMessage(0); } else setTimeout(r, 0); });

  // best first: High, Main, Baseline
  async function pick(width, height) {
    for (const codec of ['avc1.640028', 'avc1.4d0028', 'avc1.42e028']) {
      const c = { codec, width, height, bitrate: BITRATE, framerate: FPS, avc: { format: 'avc' } };
      try { if ((await VideoEncoder.isConfigSupported(c)).supported) return c; } catch (e) {}
    }
    throw new Error('no H.264 encoder');
  }

  // scene: from Pass.scene(). tell(0 to 1) reports progress. stopped() lets the caller give up on it.
  // Some phones say yes to full size and then fail, so there is a second go at a smaller one.
  async function make(scene, tell, stopped) {
    try { return await take(scene, 1, tell, stopped); } catch (e) { if (/too long/.test(e.message)) throw e; console.warn('trying the film smaller', e); return take(scene, 2 / 3, tell, stopped); }
  }
  async function take(scene, k, tell, stopped) {
    const { seconds } = scene, width = Math.round(scene.width * k), height = Math.round(scene.height * k), config = await pick(width, height), total = Math.round(seconds * FPS);
    const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { alpha: false })]; };
    const [c, g] = sheet(width, height), [big, bg] = k === 1 ? [c, g] : sheet(scene.width, scene.height);
    const draw = (x, s) => { scene.draw(bg, s); if (big !== c) g.drawImage(big, 0, 0, width, height); };
    const got = []; let about = null, broke = null;
    const enc = new VideoEncoder({
      output: (k, m) => { if (m && m.decoderConfig && m.decoderConfig.description) about = m.decoderConfig; const d = new Uint8Array(k.byteLength); k.copyTo(d); got.push({ d, t: k.timestamp, key: k.type === 'key' }); },
      error: e => { broke = e; },
    });
    try {
      enc.configure(config);
      for (let i = 0; i < total; i++) {
        if (broke) throw broke; if (stopped && stopped()) return null;
        draw(g, i === total - 1 ? seconds : i / FPS);
        const f = new VideoFrame(c, { timestamp: Math.round(i * 1e6 / FPS), duration: Math.round(1e6 / FPS) });
        enc.encode(f, { keyFrame: i % 60 === 0 }); f.close(); if (tell) tell((i + 1) / total);
        do await nap(); while (enc.encodeQueueSize > 3 && !broke); // lets the page breathe, and keeps memory low
      }
      await enc.flush(); if (broke) throw broke;
    } finally { if (enc.state !== 'closed') enc.close(); }
    if (!about || !got.length) throw new Error('the encoder gave nothing back');
    for (let i = 1; i < got.length; i++) if (got[i].t <= got[i - 1].t) throw new Error('frames out of order');
    return new Blob(mp4(got, about, width, height, total), { type: 'video/mp4' });
  }

  /* ---------- the MP4 wrapper ---------- */
  const u16 = n => [n >> 8 & 255, n & 255], u32 = n => [n >>> 24 & 255, n >>> 16 & 255, n >>> 8 & 255, n & 255], str = s => [...s].map(x => x.charCodeAt(0)), zero = n => new Array(n).fill(0);
  const box = (name, ...parts) => { const b = parts.flat(); return [...u32(b.length + 8), ...str(name), ...b]; };
  function mp4(got, about, w, h, total) {
    const SCALE = 30000, tick = t => Math.round(t * SCALE / 1e6), end = Math.round(total * SCALE / FPS);
    const avcC = [...new Uint8Array(about.description.buffer ? about.description.buffer.slice(about.description.byteOffset, about.description.byteOffset + about.description.byteLength) : about.description)];
    const matrix = [1, 0, 0, 0, 1, 0, 0, 0, 0x4000].map((v, i) => u32(i === 8 ? 0x40000000 : v * 0x10000)).flat();
    // how long each picture stays up, neighbours with the same time written once
    const runs = []; got.forEach((f, i) => { const d = (i + 1 < got.length ? tick(got[i + 1].t) : end) - tick(f.t), l = runs[runs.length - 1]; if (l && l[1] === d) l[0]++; else runs.push([1, d]); });
    const keys = got.map((f, i) => f.key ? i + 1 : 0).filter(Boolean);
    const cs = about.colorSpace || {}, prim = { bt709: 1, bt470bg: 5, smpte170m: 6 }[cs.primaries] || 1, tran = { bt709: 1, smpte170m: 6, 'iec61966-2-1': 13 }[cs.transfer] || 1, mat = { bt709: 1, bt470bg: 5, smpte170m: 6 }[cs.matrix] || 1;
    const colr = box('colr', str('nclx'), u16(prim), u16(tran), u16(mat), [cs.fullRange ? 128 : 0]);
    const avc1 = box('avc1', zero(6), u16(1), zero(16), u16(w), u16(h), u32(0x480000), u32(0x480000), zero(4), u16(1), zero(32), u16(24), [255, 255], box('avcC', avcC), colr);
    const moov = at => box('moov',
      box('mvhd', zero(12), u32(SCALE), u32(end), u32(0x10000), u16(0x100), zero(10), matrix, zero(24), u32(2)),
      box('trak',
        box('tkhd', [0, 0, 0, 3], zero(8), u32(1), zero(4), u32(end), zero(16), matrix, u32(w * 0x10000), u32(h * 0x10000)),
        box('mdia',
          box('mdhd', zero(12), u32(SCALE), u32(end), u16(0x55c4), zero(2)),
          box('hdlr', zero(8), str('vide'), zero(12), str('Video'), [0]),
          box('minf', box('vmhd', [0, 0, 0, 1], zero(8)), box('dinf', box('dref', zero(4), u32(1), box('url ', [0, 0, 0, 1]))),
            box('stbl', box('stsd', zero(4), u32(1), avc1),
              box('stts', zero(4), u32(runs.length), runs.map(r => [...u32(r[0]), ...u32(r[1])]).flat()),
              box('stss', zero(4), u32(keys.length), keys.map(u32).flat()),
              box('stsc', zero(4), u32(1), u32(1), u32(got.length), u32(1)),
              box('stsz', zero(8), u32(got.length), got.map(f => u32(f.d.length)).flat()),
              box('stco', zero(4), u32(1), u32(at)))))));
    const ftyp = box('ftyp', str('isom'), u32(0x200), str('isomiso2avc1mp41')), size = got.reduce((n, f) => n + f.d.length, 0);
    const head = ftyp.length + moov(0).length + 8;
    return [new Uint8Array([...ftyp, ...moov(head), ...u32(size + 8), ...str('mdat')]), ...got.map(f => f.d)];
  }

  return { ok, make };
})();
