/* ================= ورشة — مونتاج: تايم لاين وصوت وفيديو ================= */
(function () {
  'use strict';
  const T = window.WarshaInTools;
  if (!T) return;
  const WH = T.helpers;
  const { recMime, videoEl, seek, decodeAudio, call } = WH;
  const OUT = [];
  const add = t => { OUT.push(t); return t; };
  const FIT = WH.drawFit('contain');

  /* ---------- أدوات مشتركة ---------- */
  const even = n => Math.max(2, Math.round(n / 2) * 2);
  const fitTo = (vw, vh, Hmax) => {
    const H = even(Math.min(Hmax || vh, vh));
    return { W: even(H * vw / vh), H };
  };

  // بيعيد بناء الصوت على التايم لاين الجديد (قص/سرعة/عكس)
  function pcmWarp(dec, segs, srOut) {
    const sr = dec.sr, chN = dec.channels.length;
    const lens = segs.map(s => Math.max(1, Math.round(Math.abs(s.to - s.from) / Math.abs(s.rate || 1) * srOut)));
    const total = lens.reduce((a, b) => a + b, 0);
    const out = [];
    for (let c = 0; c < chN; c++) out.push(new Float32Array(total));
    let o = 0;
    for (let k = 0; k < segs.length; k++) {
      const s = segs[k], L = lens[k], rate = s.rate || 1;
      for (let i = 0; i < L; i++) {
        const st = (s.from + (i / srOut) * rate) * sr;
        const i0 = Math.floor(st), fr = st - i0;
        for (let c = 0; c < chN; c++) {
          const d = dec.channels[c] || dec.channels[0];
          const a = d[i0] || 0, b = d[i0 + 1] || 0;
          out[c][o + i] = a + (b - a) * fr;
        }
      }
      o += L;
    }
    return { channels: out, sr: srOut };
  }

  function fromF32(buf, chN) {
    const f = new Float32Array(buf);
    const per = Math.floor(f.length / chN);
    const ch = [];
    for (let c = 0; c < chN; c++) ch.push(f.subarray(c * per, (c + 1) * per));
    return ch;
  }

  // مقاطع الكلام من الصوت
  function speechRanges(dec, opt) {
    const o = opt || {};
    const sr = dec.sr, ch = dec.channels[0], n = ch.length;
    const win = Math.max(1, Math.round(0.03 * sr));
    const tw = win / sr;
    const th = Math.pow(10, (o.db == null ? -35 : o.db) / 20);
    const flags = new Uint8Array(Math.ceil(n / win));
    for (let w = 0; w < flags.length; w++) {
      let sum = 0, c = 0;
      for (let i = w * win; i < Math.min(n, (w + 1) * win); i++) { sum += ch[i] * ch[i]; c++; }
      flags[w] = Math.sqrt(sum / Math.max(1, c)) > th ? 1 : 0;
    }
    const minW = Math.max(1, Math.round((o.minSil || 0.35) / tw));
    const out = [];
    let start = -1, lastLoud = -1;
    for (let w = 0; w < flags.length; w++) {
      if (flags[w]) { if (start < 0) start = w; lastLoud = w; }
      else if (start >= 0 && w - lastLoud > minW) { out.push({ from: start * tw, to: (lastLoud + 1) * tw }); start = -1; }
    }
    if (start >= 0) out.push({ from: start * tw, to: (lastLoud + 1) * tw });
    return out;
  }

  // تسجيل فيديو من مقاطع (قص/سرعة/تكرار) + صوت مبني على نفس التايم لاين
  async function recSegs(ctx, o) {
    const { file, W, H, fps = 30, vbps = 3000000, segs, audio = null, draw = FIT, label = 'مونتاج' } = o;
    const v = await videoEl(file);
    const canvas = document.createElement('canvas');
    canvas.width = even(W); canvas.height = even(H);
    const x = canvas.getContext('2d');
    const stream = canvas.captureStream(fps);
    let ac = null, src = null;
    if (audio && audio.channels && audio.channels.length && audio.channels[0].length) {
      try {
        ac = new (window.AudioContext || window.webkitAudioContext)();
        const buf = ac.createBuffer(audio.channels.length, audio.channels[0].length, audio.sr);
        for (let c = 0; c < audio.channels.length; c++) buf.copyToChannel(audio.channels[c], c);
        src = ac.createBufferSource(); src.buffer = buf;
        const dest = ac.createMediaStreamDestination();
        src.connect(dest);
        for (const tr of dest.stream.getAudioTracks()) stream.addTrack(tr);
        if (ac.state === 'suspended') await ac.resume();
      } catch (e) { ac = null; src = null; }
    }
    const mime = recMime('webm');
    if (!mime) throw new Error('المتصفح ده مش بيدعم تسجيل الفيديو.');
    const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: vbps });
    const chunks = [];
    rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
    const stopped = new Promise(r => { rec.onstop = r; });
    const totalOut = segs.reduce((a, s) => a + Math.abs(s.to - s.from) / Math.abs(s.rate || 1), 0);
    rec.start(200);
    if (src) { try { src.start(); } catch (e) {} }
    let acc = 0;
    for (const s of segs) {
      if (ctx.signal && ctx.signal.aborted) break;
      await seek(v, s.from);
      const rate = Math.abs(s.rate || 1);
      v.playbackRate = rate;
      try { await v.play(); } catch (e) {}
      await new Promise(resolve => {
        const loop = () => {
          if (ctx.signal && ctx.signal.aborted) { try { v.pause(); } catch (e) {} return resolve(); }
          const local = Math.max(0, v.currentTime - Math.min(s.from, s.to));
          const outT = acc + local / rate;
          try { draw(x, v, outT, canvas.width, canvas.height); } catch (e) {}
          ctx.progress(Math.min(0.99, outT / Math.max(0.05, totalOut)), label + ' — ' + outT.toFixed(1) + 's / ' + totalOut.toFixed(1) + 's');
          if (v.currentTime >= s.to - 0.004 || v.ended) { try { v.pause(); } catch (e) {} return resolve(); }
          requestAnimationFrame(loop);
        };
        requestAnimationFrame(loop);
      });
      acc += Math.abs(s.to - s.from) / rate;
    }
    await new Promise(r => setTimeout(r, 240));
    rec.stop();
    await stopped;
    if (ac) { try { ac.close(); } catch (e) {} }
    try { URL.revokeObjectURL(v.src); } catch (e) {}
    const blob = new Blob(chunks, { type: 'video/webm' });
    if (!blob.size) throw new Error('المخرج فاضي — التسجيل فشل على الجهاز ده.');
    const info = { dur: +totalOut.toFixed(2), w: canvas.width, h: canvas.height, bytes: blob.size, segs: segs.length, audio: !!src };
    try {
      const v2 = await videoEl(new File([blob], 'p.webm', { type: 'video/webm' }));
      info.durMeasured = +v2.duration.toFixed(2); URL.revokeObjectURL(v2.src);
    } catch (e) {}
    return { blob, name: 'warsha-edit.webm', info };
  }

  // تسجيل من فريمات جاهزة (للعكس)
  async function recFrames(ctx, o) {
    const { frames, fps = 30, W, H, vbps = 3000000, audio = null, label = 'عكس' } = o;
    const canvas = document.createElement('canvas');
    canvas.width = even(W); canvas.height = even(H);
    const x = canvas.getContext('2d');
    const stream = canvas.captureStream(fps);
    let ac = null, src = null;
    if (audio && audio.channels && audio.channels.length && audio.channels[0].length) {
      try {
        ac = new (window.AudioContext || window.webkitAudioContext)();
        const buf = ac.createBuffer(audio.channels.length, audio.channels[0].length, audio.sr);
        for (let c = 0; c < audio.channels.length; c++) buf.copyToChannel(audio.channels[c], c);
        src = ac.createBufferSource(); src.buffer = buf;
        const dest = ac.createMediaStreamDestination();
        src.connect(dest);
        for (const tr of dest.stream.getAudioTracks()) stream.addTrack(tr);
        if (ac.state === 'suspended') await ac.resume();
      } catch (e) { ac = null; src = null; }
    }
    const mime = recMime('webm');
    const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: vbps });
    const chunks = [];
    rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
    const stopped = new Promise(r => { rec.onstop = r; });
    const dur = frames.length / fps;
    rec.start(200);
    if (src) { try { src.start(); } catch (e) {} }
    const t0 = performance.now();
    await new Promise(resolve => {
      const loop = () => {
        const t = (performance.now() - t0) / 1000;
        const i = Math.min(frames.length - 1, Math.floor(t * fps));
        try { x.drawImage(frames[i], 0, 0, canvas.width, canvas.height); } catch (e) {}
        ctx.progress(Math.min(0.99, t / dur), label + ' — ' + Math.min(t, dur).toFixed(1) + 's / ' + dur.toFixed(1) + 's');
        if (t >= dur) return resolve();
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    });
    await new Promise(r => setTimeout(r, 240));
    rec.stop();
    await stopped;
    if (ac) { try { ac.close(); } catch (e) {} }
    const blob = new Blob(chunks, { type: 'video/webm' });
    if (!blob.size) throw new Error('المخرج فاضي.');
    return { blob, name: 'warsha-reverse.webm', info: { dur: +dur.toFixed(2), w: canvas.width, h: canvas.height, bytes: blob.size, frames: frames.length, fps: +fps.toFixed(1), audio: !!src } };
  }

  async function framesOf(ctx, v, W, H, fps, maxFrames, label) {
    const dur = v.duration || 0;
    let f = fps;
    let count = Math.max(2, Math.round(dur * f));
    if (count > maxFrames) { f = maxFrames / dur; count = maxFrames; }
    const canvas = document.createElement('canvas');
    canvas.width = even(W); canvas.height = even(H);
    const x = canvas.getContext('2d');
    const out = [];
    for (let i = 0; i < count; i++) {
      await seek(v, i / f);
      x.drawImage(v, 0, 0, canvas.width, canvas.height);
      out.push(await createImageBitmap(canvas));
      if (i % 4 === 0) ctx.progress(0.02 + 0.25 * (i / count), (label || 'فريمات') + ' ' + (i + 1) + '/' + count);
    }
    return { frames: out, fps: f };
  }

  async function audioOf(file) {
    try { return await decodeAudio(file); } catch (e) { return null; }
  }

  function mixCh(a, b, gainB, sr) {
    const chN = Math.max(a.length, b.length);
    const n = Math.max(a[0].length, b[0].length);
    const out = [];
    for (let c = 0; c < chN; c++) {
      const A = a[c] || a[0], B = b[c] || b[0];
      const o = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const va = A && i < A.length ? A[i] : 0;
        const vb = B && i < B.length ? (B[i] || 0) * (typeof gainB === 'function' ? gainB(i / sr) : gainB) : 0;
        o[i] = Math.max(-1, Math.min(1, va + vb));
      }
      out.push(o);
    }
    return { channels: out, sr };
  }

  function loopTo(chs, sr, dur) {
    const n = Math.round(dur * sr);
    const out = [];
    for (let c = 0; c < chs.length; c++) {
      const src = chs[c], o = new Float32Array(n);
      if (src.length) for (let i = 0; i < n; i++) o[i] = src[i % src.length];
      out.push(o);
    }
    return { channels: out, sr };
  }

  /* ١) قص بالمشاهد */
  add({
    id: 'ed-scene-split', cat: 'editing', ar: 'قص بالمشاهد', ico: '✂',
    d: 'بيلاقي نقط القطع بين المشاهد ويقسّم الفيديو لمقاطع لوحده.',
    hint: 'بيحلّل فريم كل ٠.٢ ثانية ويقيس الفرق بين كل فريم واللي قبله، فالنقط اللي الفرق فيها كبير تبقى قطع. بيطلع ZIP فيه جدول المقاطع (CSV) + المقاطع نفسها لو مش أكتر من ١٠.',
    modes: ['normal', 'auto'],
    autoWhy: 'الوضع التلقائي بيقيس الفيديو ويختار الإعداد — مش موديل.',
    inputs: [
      { k: 'file', t: 'video', label: 'الفيديو' },
      { k: 'thr', t: 'range', label: 'حساسية القطع', min: 0.03, max: 0.35, step: 0.01, val: 0.12 },
      { k: 'minLen', t: 'range', label: 'أقل طول للمشهد (ث)', min: 0.3, max: 3, step: 0.1, val: 0.7 },
      { k: 'clips', t: 'select', label: 'المقاطع', opts: [['1', 'نزّل المقاطع كمان'], ['0', 'الجدول بس (أسرع)']], val: '1' },
    ],
    async run(ctx) {
      const v = await videoEl(ctx.files.file);
      const dur = v.duration;
      if (!dur || !isFinite(dur)) throw new Error('مدة الفيديو مش معروفة.');
      const cvs = document.createElement('canvas');
      cvs.width = 64; cvs.height = 36;
      const cx = cvs.getContext('2d', { willReadFrequently: true });
      const step = 0.2;
      const diffs = [], times = [];
      let prev = null;
      for (let t = 0; t < dur; t += step) {
        await seek(v, t);
        cx.drawImage(v, 0, 0, 64, 36);
        const d = cx.getImageData(0, 0, 64, 36).data;
        const g = new Float32Array(64 * 36);
        for (let i = 0, j = 0; i < d.length; i += 4, j++) g[j] = d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114;
        if (prev) { let s = 0; for (let i = 0; i < g.length; i++) s += Math.abs(g[i] - prev[i]); diffs.push(s / g.length / 255); times.push(t); }
        prev = g;
        ctx.progress(0.03 + 0.55 * (t / dur), 'تحليل ' + t.toFixed(1) + 's من ' + dur.toFixed(1) + 's');
      }
      let thr = +ctx.opts.thr || 0.12;
      if (ctx.mode === 'auto' && diffs.length > 4) {
        const mean = diffs.reduce((a, b) => a + b, 0) / diffs.length;
        const sd = Math.sqrt(diffs.reduce((a, b) => a + (b - mean) * (b - mean), 0) / diffs.length);
        thr = Math.min(0.35, Math.max(0.05, mean + 3 * sd));
      }
      const minLen = +ctx.opts.minLen || 0.7;
      const cuts = [0];
      for (let i = 0; i < diffs.length; i++) if (diffs[i] > thr && times[i] - cuts[cuts.length - 1] >= minLen) cuts.push(times[i]);
      cuts.push(dur);
      const segs = [];
      for (let i = 0; i < cuts.length - 1; i++) if (cuts[i + 1] - cuts[i] > 0.15) segs.push({ from: +cuts[i].toFixed(2), to: +cuts[i + 1].toFixed(2) });
      let csv = 'index,start,end,seconds\n' + segs.map((s, i) => (i + 1) + ',' + s.from.toFixed(2) + ',' + s.to.toFixed(2) + ',' + (s.to - s.from).toFixed(2)).join('\n') + '\n';
      const items = [{ name: 'scenes.csv', bytes: new TextEncoder().encode(csv) }];
      if (ctx.opts.clips !== '0' && segs.length <= 10) {
        const sz = fitTo(v.videoWidth, v.videoHeight, 720);
        for (let i = 0; i < segs.length; i++) {
          const r = await recSegs(ctx, { file: ctx.files.file, W: sz.W, H: sz.H, fps: 30, segs: [segs[i]], label: 'مقطع ' + (i + 1) + '/' + segs.length });
          items.push({ name: 'scene-' + String(i + 1).padStart(2, '0') + '.webm', bytes: new Uint8Array(await r.blob.arrayBuffer()) });
        }
      }
      const z = await call('zip.make', { items }, [], ctx.progress);
      return { blob: new Blob([z.buf], { type: 'application/zip' }), name: 'warsha-scenes.zip', info: { scenes: segs.length, thr: +thr.toFixed(3), clips: items.length - 1, bytes: z.info.bytes, auto: ctx.mode === 'auto' ? 'حساسية ' + thr.toFixed(2) + ' من قياس الفيديو' : '' } };
    }
  });

  /* ٢) احذف جزء من الفيديو */
  add({
    id: 'ed-cut-range', cat: 'editing', ar: 'احذف جزء من الفيديو', ico: '⛔',
    d: 'بتحدد من كام لكام، والجزء ده بيتشال والفيديو يتلزق على بعضه.',
    hint: 'مثال: من ٤ لـ٧ ثانية → الفيديو بيبقى أقصر ٣ ثواني. الصوت بيتقص مع الفيديو بنفس النقطة.',
    modes: ['normal', 'auto'],
    autoWhy: 'الوضع التلقائي بيقيس الصوت ويلاقي أنسب جزء يتشال (أطول سكوت) — مش موديل.',
    inputs: [
      { k: 'file', t: 'video', label: 'الفيديو' },
      { k: 'from', t: 'number', label: 'من (ثانية)', val: 1, min: 0, max: 3600, step: 0.1 },
      { k: 'to', t: 'number', label: 'لـ (ثانية)', val: 2, min: 0, max: 3600, step: 0.1 },
    ],
    async run(ctx) {
      const v = await videoEl(ctx.files.file);
      const dur = v.duration;
      const dFrom = Math.max(0, Math.min(dur - 0.2, ctx.opts.from != null && ctx.opts.from !== '' ? +ctx.opts.from : dur * 0.25));
      let from = dFrom;
      let to = Math.min(dur, ctx.opts.to != null && ctx.opts.to !== '' ? +ctx.opts.to : Math.min(dur, from + Math.max(0.5, dur * 0.25)));
      let auto = '';
      if (ctx.mode === 'auto') {
        const dec = await audioOf(ctx.files.file);
        if (dec) {
          const sp = speechRanges(dec, { db: -32, minSil: 0.6 });
          let best = null;
          for (let i = 1; i < sp.length; i++) {
            const g = sp[i].from - sp[i - 1].to;
            if (g > 0.6 && (!best || g > best.g)) best = { g, a: sp[i - 1].to, b: sp[i].from };
          }
          if (best) { from = best.a; to = best.b; auto = 'أطول سكوت: ' + from.toFixed(1) + '→' + to.toFixed(1) + ' ث'; }
        }
      }
      if (!(to > from + 0.1)) throw new Error('النهاية لازم تكون بعد البداية بـ٠.١ ثانية على الأقل.');
      const segs = [];
      if (from > 0.05) segs.push({ from: 0, to: from });
      if (to < dur - 0.05) segs.push({ from: to, to: dur });
      if (!segs.length) throw new Error('ده بيسيب الفيديو فاضي — عدّل الوقت.');
      const dec = await audioOf(ctx.files.file);
      const audio = dec ? pcmWarp(dec, segs, dec.sr) : null;
      const sz = fitTo(v.videoWidth, v.videoHeight, 1080);
      const r = await recSegs(ctx, { file: ctx.files.file, W: sz.W, H: sz.H, fps: 30, segs, audio, label: 'قص' });
      return { blob: r.blob, name: 'warsha-cut.webm', info: Object.assign({}, r.info, { removed: +(to - from).toFixed(2), auto }) };
    }
  });

  /* ٣) كرّر جزء */
  add({
    id: 'ed-repeat-range', cat: 'editing', ar: 'كرّر جزء من الفيديو', ico: '⟳',
    d: 'بتختار جزء والجزء ده بيتكرر كام مرة تحب ورا بعضه.',
    hint: 'مفيد للريلز: حركة تتعاد ٣ مرات. الصوت بيتكرر معاها.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'video', label: 'الفيديو' },
      { k: 'from', t: 'number', label: 'من (ثانية)', val: 0.3, min: 0, max: 3600, step: 0.1 },
      { k: 'to', t: 'number', label: 'لـ (ثانية)', val: 1.2, min: 0, max: 3600, step: 0.1 },
      { k: 'times', t: 'select', label: 'يتكرر', opts: [['2', 'مرتين'], ['3', '٣ مرات'], ['4', '٤ مرات'], ['5', '٥ مرات']], val: '3' },
    ],
    async run(ctx) {
      const v = await videoEl(ctx.files.file);
      const dur = v.duration;
      const from = Math.max(0, Math.min(dur - 0.2, ctx.opts.from != null && ctx.opts.from !== '' ? +ctx.opts.from : dur * 0.2));
      const to = Math.min(dur, ctx.opts.to != null && ctx.opts.to !== '' ? +ctx.opts.to : Math.min(dur, from + 1));
      const times = Math.max(2, +ctx.opts.times || 3);
      if (!(to > from + 0.1)) throw new Error('النهاية لازم تكون بعد البداية.');
      const segs = [];
      if (from > 0.05) segs.push({ from: 0, to: from });
      for (let i = 0; i < times; i++) segs.push({ from, to });
      if (to < dur - 0.05) segs.push({ from: to, to: dur });
      const dec = await audioOf(ctx.files.file);
      const audio = dec ? pcmWarp(dec, segs, dec.sr) : null;
      const sz = fitTo(v.videoWidth, v.videoHeight, 1080);
      const r = await recSegs(ctx, { file: ctx.files.file, W: sz.W, H: sz.H, fps: 30, segs, audio, label: 'تكرار' });
      return { blob: r.blob, name: 'warsha-repeat.webm', info: Object.assign({}, r.info, { times, added: +((times - 1) * (to - from)).toFixed(2) }) };
    }
  });

  /* ٤) سرعة الفيديو */
  add({
    id: 'ed-speed', cat: 'editing', ar: 'سرعة الفيديو', ico: '⏩',
    d: 'سرّع الفيديو أو بطّأه — من ٠.٢٥× لـ٤×.',
    hint: 'الصوت بيتغير مع السرعة وبيبان أعمق لو بطّأت وأرفع لو سرّعت (زي الكاسيت). لو عايز الصوت ثابت استخدم أداة سرعة من غير صوت.',
    modes: ['normal', 'auto'],
    autoWhy: 'الوضع التلقائي بيقيس طول الفيديو ويختار السرعة اللي تخلّيه في حدود ٣٠ ثانية — مش موديل.',
    inputs: [
      { k: 'file', t: 'video', label: 'الفيديو' },
      { k: 'speed', t: 'select', label: 'السرعة', opts: [['0.25', '٠.٢٥× (بطيء جدًا)'], ['0.5', '٠.٥×'], ['0.75', '٠.٧٥×'], ['1', 'عادي'], ['1.25', '١.٢٥×'], ['1.5', '١.٥×'], ['2', '٢×'], ['3', '٣×'], ['4', '٤×']], val: '2' },
      { k: 'sound', t: 'select', label: 'الصوت', opts: [['1', 'مع الصوت'], ['0', 'من غير صوت']], val: '1' },
    ],
    async run(ctx) {
      const v = await videoEl(ctx.files.file);
      const dur = v.duration;
      let sp = +ctx.opts.speed || 2;
      let auto = '';
      if (ctx.mode === 'auto' && dur > 30) {
        sp = Math.min(4, Math.max(0.5, +(dur / 30).toFixed(2)));
        auto = 'الفيديو ' + dur.toFixed(0) + ' ث → سرعة ' + sp + '×';
      }
      const segs = [{ from: 0, to: dur, rate: sp }];
      const dec = ctx.opts.sound === '0' ? null : await audioOf(ctx.files.file);
      const audio = dec ? pcmWarp(dec, segs, dec.sr) : null;
      const sz = fitTo(v.videoWidth, v.videoHeight, 1080);
      const r = await recSegs(ctx, { file: ctx.files.file, W: sz.W, H: sz.H, fps: 30, segs, audio, label: 'سرعة ' + sp + '×' });
      return { blob: r.blob, name: 'warsha-speed.webm', info: Object.assign({}, r.info, { speed: sp, auto }) };
    }
  });

  /* ٥) سرعة متدرّجة */
  add({
    id: 'ed-speed-ramp', cat: 'editing', ar: 'سرعة متدرّجة (Speed Ramp)', ico: '📈',
    d: 'الفيديو يبدأ عادي ويبقى أسرع تدريجيًا — أو العكس.',
    hint: 'بيتقسّم الفيديو ٢٤ جزء، كل جزء سرعته مختلفة شوية عن اللي قبله، فالنعومة تبان في النهاية. طول الفيديو بيفضل زي الأصل: السرعات بتتظبط عشان مجموعها يساوي المدة، والسرعة الفعلية بتظهر في النتيجة. الصوت بيتسارع معاه.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'video', label: 'الفيديو' },
      { k: 'dir', t: 'select', label: 'الاتجاه', opts: [['up', 'من عادي لسريع'], ['down', 'من سريع لعادي']], val: 'up' },
      { k: 'to', t: 'select', label: 'السرعة النهائية', opts: [['1.5', '١.٥×'], ['2', '٢×'], ['3', '٣×'], ['4', '٤×']], val: '3' },
      { k: 'steps', t: 'select', label: 'نعومة', opts: [['12', '١٢ خطوة'], ['24', '٢٤ خطوة'], ['48', '٤٨ خطوة (أنعم)']], val: '24' },
    ],
    async run(ctx) {
      const v = await videoEl(ctx.files.file);
      const dur = v.duration;
      const end = +ctx.opts.to || 3;
      const n = Math.max(4, +ctx.opts.steps || 24);
      const segs = [];
      const piece = dur / n;
      for (let i = 0; i < n; i++) {
        const f = (i + 0.5) / n;
        const r0 = ctx.opts.dir === 'down' ? end - (end - 1) * f : 1 + (end - 1) * f;
        segs.push({ from: i * piece, to: (i + 1) * piece, rate: +r0.toFixed(3) });
      }
      // نطبّع السرعات: المخرج لازم يفضل بنفس مدة الأصل (زي محررات الفيديو)
      const natural = segs.reduce((a, s) => a + (s.to - s.from) / s.rate, 0);
      const k = natural > 0 ? natural / dur : 1;
      for (const s of segs) s.rate = Math.max(0.1, Math.min(8, +(s.rate * k).toFixed(4)));
      const rMin = Math.min.apply(null, segs.map(s => s.rate));
      const rMax = Math.max.apply(null, segs.map(s => s.rate));
      const dec = await audioOf(ctx.files.file);
      const audio = dec ? pcmWarp(dec, segs, dec.sr) : null;
      const sz = fitTo(v.videoWidth, v.videoHeight, 1080);
      const r = await recSegs(ctx, { file: ctx.files.file, W: sz.W, H: sz.H, fps: 30, segs, audio, label: 'تدرّج السرعة' });
      return { blob: r.blob, name: 'warsha-speedramp.webm', info: Object.assign({}, r.info, { from: ctx.opts.dir === 'down' ? end : 1, to: ctx.opts.dir === 'down' ? 1 : end, rateFrom: +rMin.toFixed(2), rateTo: +rMax.toFixed(2), srcDur: +dur.toFixed(2) }) };
    }
  });

  /* ٦) عكس الفيديو */
  add({
    id: 'ed-reverse', cat: 'editing', ar: 'عكس الفيديو', ico: '⏪',
    d: 'بيشغّل الفيديو بالمقلوب من الآخر للأول، والصوت كمان.',
    hint: 'بياخد فريمات الفيديو ويعيد تشغيلها بالعكس. أقصى حد ٣٠٠ فريم — لو الفيديو أطول بيقلّل عدد الفريمات في الثانية تلقائيًا عشان يكمّل.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'video', label: 'الفيديو' },
      { k: 'sound', t: 'select', label: 'الصوت', opts: [['1', 'مع الصوت (معكوس)'], ['0', 'من غير صوت']], val: '1' },
      { k: 'height', t: 'select', label: 'الجودة', opts: [['480', '٤٨٠ (أسرع)'], ['720', '٧٢٠'], ['1080', '١٠٨٠ (أبطأ)']], val: '720' },
    ],
    async run(ctx) {
      const v = await videoEl(ctx.files.file);
      const dur = v.duration;
      const sz = fitTo(v.videoWidth, v.videoHeight, +ctx.opts.height || 720);
      const fr = await framesOf(ctx, v, sz.W, sz.H, 30, 300, 'فريمات');
      const rev = fr.frames.slice().reverse();
      let audio = null;
      if (ctx.opts.sound !== '0') {
        const dec = await audioOf(ctx.files.file);
        if (dec) audio = pcmWarp(dec, [{ from: dur, to: 0, rate: -1 }], dec.sr);
      }
      const r = await recFrames(ctx, { frames: rev, fps: fr.fps, W: sz.W, H: sz.H, audio, label: 'عكس' });
      try { URL.revokeObjectURL(v.src); } catch (e) {}
      return { blob: r.blob, name: 'warsha-reverse.webm', info: Object.assign({}, r.info, { srcDur: +dur.toFixed(2) }) };
    }
  });

  /* ٧) حذف السكوت */
  add({
    id: 'ed-silence-cut', cat: 'editing', ar: 'احذف السكوت', ico: '🤫',
    d: 'بيشيل الفراغات والسكوت من الفيديو ويسيب الكلام بس.',
    hint: 'بيقرا الصوت ويشوف الأجزاء اللي مستواها تحت الحد، ولو طولت أكتر من الحد الأدنى بيشيلها. بيقولك شال كام ثانية.',
    modes: ['normal', 'auto'],
    autoWhy: 'الوضع التلقائي بيقيس ضوضاء الخلفية في الملف ويختار الحد المناسب — مش موديل.',
    inputs: [
      { k: 'file', t: 'video', label: 'الفيديو' },
      { k: 'db', t: 'range', label: 'حد السكوت (ديسيبل)', min: -60, max: -20, step: 1, val: -35 },
      { k: 'minSil', t: 'range', label: 'أقل سكوت يتشال (ث)', min: 0.2, max: 2, step: 0.05, val: 0.45 },
    ],
    async run(ctx) {
      const v = await videoEl(ctx.files.file);
      const dur = v.duration;
      const dec = await audioOf(ctx.files.file);
      if (!dec) throw new Error('مش قادر أقرا صوت الفيديو ده — جرّب MP4 فيه صوت.');
      let db = +ctx.opts.db || -35;
      let auto = '';
      if (ctx.mode === 'auto') {
        // مستوى الضوضاء = المئين العاشر
        const ch = dec.channels[0];
        const win = Math.round(0.05 * dec.sr);
        const lv = [];
        for (let i = 0; i + win < ch.length; i += win) {
          let s = 0;
          for (let k = i; k < i + win; k++) s += ch[k] * ch[k];
          lv.push(20 * Math.log10(Math.max(1e-7, Math.sqrt(s / win))));
        }
        lv.sort((a, b) => a - b);
        const p10 = lv[Math.floor(lv.length * 0.1)] || -60;
        db = Math.max(-60, Math.min(-20, Math.round(p10 + 8)));
        auto = 'ضوضاء الخلفية ' + p10.toFixed(0) + ' ديسيبل → الحد ' + db;
      }
      const keep = speechRanges(dec, { db, minSil: +ctx.opts.minSil || 0.45 });
      if (!keep.length) throw new Error('كله سكوت بالحد ده — جرّب تقلّل الحد.');
      const segs = keep.map(s => ({ from: +s.from.toFixed(2), to: Math.min(dur, +s.to.toFixed(2)) })).filter(s => s.to > s.from + 0.05);
      const audio = pcmWarp(dec, segs, dec.sr);
      const sz = fitTo(v.videoWidth, v.videoHeight, 1080);
      const r = await recSegs(ctx, { file: ctx.files.file, W: sz.W, H: sz.H, fps: 30, segs, audio, label: 'حذف السكوت' });
      const removed = +Math.max(0, dur - r.info.dur).toFixed(2);
      return { blob: r.blob, name: 'warsha-nosilence.webm', info: Object.assign({}, r.info, { removed, parts: segs.length, db, auto }) };
    }
  });

  /* ٨) تسوية الصوت */
  add({
    id: 'ed-loudnorm', cat: 'editing', ar: 'تسوية صوت الفيديو', ico: '🔊',
    d: 'بيخلي صوت الفيديو بمستوى واحد ثابت — من غير ما يزعّق ولا يبقى واطي.',
    hint: 'بيقيس مستوى الصوت كله (RMS) ويرفعه أو يوطّيه لمستوى هدف، وبعدها ليمتر ناعم عشان ما يحصلش تكسير. الهدف الافتراضي -١٤ ديسيبل (مستوى السوشيال).',
    modes: ['normal', 'auto'],
    autoWhy: 'الوضع التلقائي بيقيس أعلى قمة في الملف ويختار هدف آمن — مش موديل.',
    inputs: [
      { k: 'file', t: 'video', label: 'الفيديو' },
      { k: 'target', t: 'range', label: 'المستوى الهدف (ديسيبل)', min: -24, max: -6, step: 1, val: -14 },
    ],
    async run(ctx) {
      const v = await videoEl(ctx.files.file);
      const dur = v.duration;
      const dec = await audioOf(ctx.files.file);
      if (!dec) throw new Error('مش قادر أقرا صوت الفيديو ده.');
      let target = +ctx.opts.target || -14;
      let auto = '';
      if (ctx.mode === 'auto') {
        const ch = dec.channels[0];
        let peak = 0;
        for (let i = 0; i < ch.length; i++) { const a = Math.abs(ch[i]); if (a > peak) peak = a; }
        const peakDb = 20 * Math.log10(Math.max(1e-6, peak));
        target = Math.max(-24, Math.min(-6, Math.round(peakDb - 2)));
        auto = 'أعلى قمة ' + peakDb.toFixed(1) + ' ديسيبل → الهدف ' + target;
      }
      const r = await call('aud.process', { channels: dec.channels, sr: dec.sr, ops: { normalize: { mode: 'rms', targetDb: target } } }, dec.channels.map(c => c.buffer), ctx.progress);
      const chs = fromF32(r.buf, r.info.ch);
      const audio = { channels: chs.map(c => c.slice()), sr: r.info.sr };
      const sz = fitTo(v.videoWidth, v.videoHeight, 1080);
      const out = await recSegs(ctx, { file: ctx.files.file, W: sz.W, H: sz.H, fps: 30, segs: [{ from: 0, to: dur }], audio, label: 'تسوية الصوت' });
      return { blob: out.blob, name: 'warsha-loudnorm.webm', info: Object.assign({}, out.info, { targetDb: target, beforePeakDb: +(20 * Math.log10(Math.max(1e-6, r.info.peak || 0))).toFixed(1), auto }) };
    }
  });

  /* ٩) خفض الموسيقى وقت الكلام */
  add({
    id: 'ed-ducking', cat: 'editing', ar: 'خفض الموسيقى وقت الكلام', ico: '🎚',
    d: 'بتحط موسيقى تحت الفيديو، وبتنزل لوحدها وقت الكلام وترجع ترفع في السكوت.',
    hint: 'بيقيس كلام الفيديو ويبني منحنى خفض ناعم (Ducking). الموسيقى بتتكرر لو أقصر من الفيديو وبتتقص لو أطول.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'video', label: 'الفيديو' },
      { k: 'music', t: 'audio', label: 'الموسيقى' },
      { k: 'duck', t: 'range', label: 'الخفض وقت الكلام (ديسيبل)', min: -30, max: -3, step: 1, val: -14 },
      { k: 'musicVol', t: 'range', label: 'مستوى الموسيقى', min: 0.05, max: 1, step: 0.05, val: 0.5 },
    ],
    async run(ctx) {
      const v = await videoEl(ctx.files.file);
      const dur = v.duration;
      const voice = await audioOf(ctx.files.file);
      if (!voice) throw new Error('مش قادر أقرا صوت الفيديو ده.');
      const mus = await decodeAudio(ctx.files.music);
      const sp = speechRanges(voice, { db: -33, minSil: 0.3 });
      const sr = voice.sr;
      const n = Math.round(dur * sr);
      // منحنى الخفض
      const g = new Float32Array(n).fill(1);
      const lowG = Math.pow(10, (+ctx.opts.duck || -14) / 20);
      const ramp = Math.round(0.18 * sr);
      for (const s of sp) {
        const a = Math.max(0, Math.round(s.from * sr)), b = Math.min(n, Math.round(s.to * sr));
        for (let i = a; i < b; i++) g[i] = lowG;
        for (let i = 0; i < ramp; i++) {
          const k = i / ramp;
          if (a - ramp + i >= 0) g[a - ramp + i] = Math.min(g[a - ramp + i], 1 + (lowG - 1) * k);
          if (b + i < n) g[b + i] = Math.min(g[b + i], lowG + (1 - lowG) * k);
        }
      }
      const musLoop = loopTo(mus.channels, mus.sr, dur);
      const mv = +ctx.opts.musicVol || 0.5;
      const mixed = mixCh(voice.channels, musLoop.channels, i => mv * (g[Math.min(n - 1, Math.round(i * sr))] || 1), sr);
      const sz = fitTo(v.videoWidth, v.videoHeight, 1080);
      const r = await recSegs(ctx, { file: ctx.files.file, W: sz.W, H: sz.H, fps: 30, segs: [{ from: 0, to: dur }], audio: mixed, label: 'خفض الموسيقى' });
      return { blob: r.blob, name: 'warsha-ducked.webm', info: Object.assign({}, r.info, { speechParts: sp.length, duckDb: +ctx.opts.duck }) };
    }
  });

  /* ١٠) استبدال صوت الفيديو */
  add({
    id: 'ed-audio-replace', cat: 'editing', ar: 'استبدال صوت الفيديو', ico: '🔁',
    d: 'بيشيل صوت الفيديو الأصلي ويحط مكانه ملف صوتي تختاره.',
    hint: 'لو الصوت الجديد أقصر من الفيديو بيتكرر، ولو أطول بيتقص على طول الفيديو. الفيديو نفسه ما بيتغيرش.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'video', label: 'الفيديو' },
      { k: 'audio', t: 'audio', label: 'الصوت الجديد' },
      { k: 'loop', t: 'select', label: 'لو الصوت أقصر', opts: [['1', 'يتكرر'], ['0', 'يسكت الباقي']], val: '1' },
      { k: 'vol', t: 'range', label: 'مستوى الصوت', min: 0.1, max: 1.5, step: 0.05, val: 1 },
    ],
    async run(ctx) {
      const v = await videoEl(ctx.files.file);
      const dur = v.duration;
      const a = await decodeAudio(ctx.files.audio);
      const sr = a.sr;
      const n = Math.round(dur * sr);
      const chs = [];
      const vol = +ctx.opts.vol || 1;
      for (let c = 0; c < a.channels.length; c++) {
        const src = a.channels[c], o = new Float32Array(n);
        if (ctx.opts.loop !== '0' && src.length) { for (let i = 0; i < n; i++) o[i] = src[i % src.length] * vol; }
        else { for (let i = 0; i < Math.min(n, src.length); i++) o[i] = src[i] * vol; }
        chs.push(o);
      }
      const sz = fitTo(v.videoWidth, v.videoHeight, 1080);
      const r = await recSegs(ctx, { file: ctx.files.file, W: sz.W, H: sz.H, fps: 30, segs: [{ from: 0, to: dur }], audio: { channels: chs, sr }, label: 'استبدال الصوت' });
      return { blob: r.blob, name: 'warsha-newaudio.webm', info: Object.assign({}, r.info, { audioDur: +a.dur.toFixed(2), looped: ctx.opts.loop !== '0' }) };
    }
  });

  // نصدّر المساعدات لأدوات الملفات اللي بعدها
  T.helpers = Object.assign(T.helpers || {}, { recSegs, recFrames, framesOf, pcmWarp, speechRanges, mixCh, loopTo, fitTo, audioOf, fromF32, even });

  T.TOOLS.push(...OUT);
})();
