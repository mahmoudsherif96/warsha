/* ================= ورشة — محرّك الفيديو والأنيميشن المشترك =================
   مساعدات بيستخدمها أكتر من قسم: تسجيل مقاطع، صوت على تايم لاين، فريمات، ورندر أنيميشن على الكانفس.
   بيتحمّل مع الأساس دايمًا عشان أي قسم يلاقيه.
   ========================================================================== */
(function () {
  'use strict';
  const T = window.WarshaInTools;
  if (!T) return;
  const WH = T.helpers || {};
  const { recMime, videoEl, seek, decodeAudio, call } = WH;
  const FIT = WH.drawFit ? WH.drawFit('contain') : (x, v, t, W, H) => x.drawImage(v, 0, 0, W, H);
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


  async function recordFrames(ctx, o) {
    const { W, H, fps = 30, dur, mime, draw, label = 'رندر' } = o;
    if (!W || !H || !isFinite(W) || !isFinite(H)) throw new Error('مقاس الرندر غلط — اختار مقاس من القائمة.');
    let drawErr = null;
    const canvas = document.createElement('canvas');
    canvas.width = W; canvas.height = H;
    const x = canvas.getContext('2d');
    const stream = canvas.captureStream(fps);
    const track = stream.getVideoTracks()[0];
    // كانفس من غير صوت: VP8 أثبت من VP9 في التسجيل اللحظي على الموبايل
    let useMime = 'video/webm;codecs=vp8';
    if (!(window.MediaRecorder && MediaRecorder.isTypeSupported(useMime))) useMime = 'video/webm';
    if (!(window.MediaRecorder && MediaRecorder.isTypeSupported(useMime))) useMime = mime;
    const rec = new MediaRecorder(stream, { mimeType: useMime, videoBitsPerSecond: 4e6 });
    const chunks = [];
    rec.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
    const stopped = new Promise(r => { rec.onstop = r; });
    rec.start(200);
    const fallback = [];
    let lastCap = -1;
    const t0 = performance.now();
    while (true) {
      const t = (performance.now() - t0) / 1000;
      try { draw(x, Math.min(t, dur), t); } catch (e) { if (!drawErr) drawErr = e.message; }
      try { if (track && track.requestFrame) track.requestFrame(); } catch (e) {}
      if (t - lastCap >= 0.1) {
        lastCap = t;
        try {
          const fc = document.createElement('canvas');
          const fw = 480, fh = Math.max(2, Math.round(H * fw / W / 2) * 2);
          fc.width = fw; fc.height = fh;
          fc.getContext('2d').drawImage(canvas, 0, 0, fw, fh);
          fallback.push(await createImageBitmap(fc));
        } catch (e) {}
      }
      ctx.progress(Math.min(0.98, t / dur), label + ' ' + t.toFixed(1) + '/' + dur + 'ث');
      if (t >= dur) break;
      await new Promise(r => setTimeout(r, 33));
    }
    await new Promise(r => setTimeout(r, 180));
    rec.stop();
    await stopped;
    try { track.stop(); } catch (e) {}
    canvas.remove();
    const blob = new Blob(chunks, { type: useMime.split(';')[0] });
    if (!blob.size) {
      if (fallback.length >= 2) {
        ctx.progress(0.9, 'المتصفح مقدرش يسجّل فيديو — بنصدّر GIF');
        const g = await WH.call('img.gif', { bitmaps: fallback, delayMs: 100, width: fallback[0].width }, fallback, ctx.progress);
        return { blob: new Blob([g.buf], { type: 'image/gif' }), info: { dur, w: fallback[0].width, h: fallback[0].height, bytes: g.info.bytes, fps: 10, fallback: 'gif' } };
      }
      throw new Error('الرندر طلع فاضي' + (drawErr ? ' — سبب الرسم: ' + drawErr : ' — المتصفح مسجّلش فريمات من الكانفس.'));
    }
    return { blob, info: { dur, w: W, h: H, bytes: blob.size, fps } };
  }
  
  T.helpers = Object.assign(T.helpers || {}, { recSegs, recFrames, framesOf, pcmWarp, speechRanges, mixCh, loopTo, fitTo, audioOf, fromF32, even, recordFrames });
})();
