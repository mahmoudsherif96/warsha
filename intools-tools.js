/* ================= ورشة — كتالوج الأدوات اللي بتشتغل جوّه التطبيق =================
   كل أداة هنا بتشتغل بالكامل في المتصفح: مفيش رفع، مفيش حساب، مفيش مفتاح API.
   العمليات التقيلة في intools-worker.js (خيط منفصل + تقدّم حقيقي).
   الشكل: { id, cat, ar, d, hint, inputs[], run(ctx) -> {blob, name, info} }
   ================================================================================= */
(function () {
  'use strict';
  const T = window.WarshaInTools = window.WarshaInTools || {};
  const $ = (s, r) => (r || document).querySelector(s);

  /* ---------------- عميل الـworker ---------------- */
  let wk = null, seq = 0;
  const waiting = new Map();
  function worker() {
    if (wk) return wk;
    wk = new Worker('intools-worker.js?v=6');
    wk.onmessage = e => {
      const m = e.data || {};
      const w = waiting.get(m.id);
      if (!w) return;
      if (m.t === 'p') { if (w.onp) w.onp(m.p, m.note || ''); return; }
      waiting.delete(m.id);
      if (m.t === 'ok') w.resolve(m); else w.reject(new Error(m.msg || 'فشل غير معروف'));
    };
    wk.onerror = e => {
      for (const [, w] of waiting) w.reject(new Error('المحرك وقع: ' + (e.message || 'خطأ')));
      waiting.clear();
    };
    return wk;
  }
  function call(op, args, transfer, onp) {
    return new Promise((resolve, reject) => {
      const id = ++seq;
      waiting.set(id, { resolve, reject, onp });
      worker().postMessage({ id, op, args }, transfer || []);
    });
  }

  /* ---------------- مساعدات ملفات ---------------- */
  const mimeOf = f => (f && f.type) || '';
  async function bitmap(file) {
    try { return await createImageBitmap(file); }
    catch (e) { throw new Error('مش قادر أقرا الصورة دي (' + (file.name || '') + '). جرّب PNG أو JPG.'); }
  }
  async function bitmaps(files) {
    const out = [];
    for (const f of files) out.push(await bitmap(f));
    return out;
  }
  function audioCtx() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) throw new Error('المتصفح ده مش بيدعم معالجة الصوت.');
    return new AC();
  }
  async function decodeAudio(file) {
    const ac = audioCtx();
    let buf;
    try {
      const ab = await file.arrayBuffer();
      buf = await ac.decodeAudioData(ab.slice(0));
    } catch (e) {
      throw new Error('مش قادر أفكّ الصوت من الملف ده. جرّب WAV أو MP3 أو MP4.');
    } finally { try { ac.close(); } catch (e) {} }
    const ch = [];
    for (let c = 0; c < buf.numberOfChannels; c++) ch.push(buf.getChannelData(c).slice());
    return { channels: ch, sr: buf.sampleRate, dur: buf.duration };
  }
  function videoEl(file) {
    return new Promise((resolve, reject) => {
      const v = document.createElement('video');
      v.muted = true; v.playsInline = true; v.preload = 'auto';
      v.src = URL.createObjectURL(file);
      const to = setTimeout(() => reject(new Error('الفيديو مفتحش — جرّب MP4 أو WebM.')), 20000);
      v.onloadedmetadata = () => { clearTimeout(to); resolve(v); };
      v.onerror = () => { clearTimeout(to); reject(new Error('صيغة الفيديو دي مش مدعومة في المتصفح.')); };
    });
  }
  const seek = (v, t) => new Promise(res => {
    const done = () => { v.removeEventListener('seeked', done); res(); };
    v.addEventListener('seeked', done);
    v.currentTime = Math.max(0, Math.min((v.duration || 0) - 0.01, t));
  });
  function recMime(prefer) {
    const list = prefer === 'mp4'
      ? ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4']
      : ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
    for (const m of list) if (window.MediaRecorder && MediaRecorder.isTypeSupported(m)) return m;
    return '';
  }
  const extOf = m => m.indexOf('mp4') >= 0 ? 'mp4' : (m.indexOf('webm') >= 0 ? 'webm' : 'bin');

  /* ---------------- إعادة ترميز فيديو (الخيط الرئيسي: فك الترميز لازم عنصر فيديو) ----------------
     الرسم بيحصل في rAF، والتقدّم حقيقي من زمن التشغيل. */
  async function reencode(ctx, o) {
    const { file, W, H, fps = 30, mime, vbps = 2500000, abps = 128000, draw, tStart = 0, tEnd = 0, rate = 1, withAudio = true, label = 'معالجة', holdAt = null, holdSec = 0 } = o;
    const v = await videoEl(file);
    const dur = v.duration || 0;
    if (!dur || !isFinite(dur)) throw new Error('مدة الفيديو مش معروفة.');
    const end = Math.min(dur, tEnd || dur);
    const span = Math.max(0.05, end - tStart) + Math.max(0, +holdSec || 0);
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(W); canvas.height = Math.round(H);
    const x = canvas.getContext('2d');
    const stream = canvas.captureStream(fps);
    let ac = null;
    /* جسر الصوت: لو المصدر اتربط قبل كده أو الكونtekست اتقفل، منكملش بملف بلا صوت —
       بنكتم العنصر ونرجّع صوت:false في المعلومات عشان الواجهة تقول الحقيقة. */
    let audioOK = false;
    if (withAudio) {
      try {
        ac = audioCtx();
        const src = ac.createMediaElementSource(v);
        const dest = ac.createMediaStreamDestination();
        src.connect(dest);
        src.connect(ac.destination);
        for (const t of dest.stream.getAudioTracks()) stream.addTrack(t);
        if (ac.state === 'suspended') await ac.resume();
        v.volume = 1;
        audioOK = true;
      } catch (e) {
        audioOK = false;
        try { v.muted = true; } catch (ee) {}
        try { if (ac) ac.close(); } catch (ee) {}
        ac = null;
      }
    } else { v.muted = true; }
    if (!mime) throw new Error('المتصفح ده مش بيدعم الترميز المطلوب.');
    const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: vbps, audioBitsPerSecond: abps });
    const chunks = [];
    rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
    const stopped = new Promise(res => { rec.onstop = res; });
    await seek(v, tStart);
    try { v.playbackRate = rate; v.defaultPlaybackRate = rate; } catch (e) {}
    /* فريم أول مضمون قبل التسجيل: كان بيطلع ملف بفريم أو فريمين لو التشغيل اتأخر */
    try { draw(x, v, 0, W, H); } catch (e) {}
    rec.start(200);
    let raf = 0, cancelled = false;
    ctx.signal.addEventListener('abort', () => { cancelled = true; });
    try { await v.play(); } catch (e) { throw new Error('المتصفح رفض يشغّل الفيديو (' + e.message + ').'); }
    let held = false;
    await new Promise(resolve => {
      const loop = () => {
        if (cancelled) { try { v.pause(); } catch (e) {} return resolve(); }
        const t = v.currentTime - tStart;
        // فريز: نوقف التشغيل لمدة محددة ونفضل نرسم نفس الفريم — الفيديو بيطول بالمدة دي
        if (holdAt != null && !held && t >= holdAt - 0.001) {
          held = true;
          const hs = Math.max(0, +holdSec || 0);
          try { v.pause(); } catch (e) {}
          const t0 = performance.now();
          const holdLoop = () => {
            if (cancelled) return resolve();
            try { draw(x, v, holdAt, W, H); } catch (e) {}
            const el = (performance.now() - t0) / 1000;
            ctx.progress(Math.min(0.99, (holdAt + el) / span), label + ' — فريز ' + el.toFixed(1) + 's من ' + hs.toFixed(1) + 's');
            if (el >= hs) { try { v.play(); } catch (e) {} return requestAnimationFrame(loop); }
            requestAnimationFrame(holdLoop);
          };
          return requestAnimationFrame(holdLoop);
        }
        try { draw(x, v, t, W, H); } catch (e) {}
        ctx.progress(Math.min(0.99, t / span), label + ' — ' + t.toFixed(1) + 's من ' + span.toFixed(1) + 's');
        if (v.ended || v.currentTime >= end - 0.001) { try { v.pause(); } catch (e) {} return resolve(); }
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
    });
    cancelAnimationFrame(raf);
    // ندي فرصة لآخر فريم يتسجل
    await new Promise(r => setTimeout(r, 220));
    rec.stop();
    await stopped;
    if (ac) { try { ac.close(); } catch (e) {} }
    try { URL.revokeObjectURL(v.src); } catch (e) {}
    const blob = new Blob(chunks, { type: mime.split(';')[0] });
    if (!blob.size) throw new Error('المخرج فاضي — الترميز فشل على الجهاز ده.');
    if (blob.size < 2000) throw new Error('المخرج صغير أوي (' + blob.size + ' بايت) — التسجيل مكمّلش. جرّب تاني.');
    const out = { blob, mime: mime.split(';')[0], info: { dur: span / rate, w: canvas.width, h: canvas.height, bytes: blob.size, fps, vbps, rate, audio: audioOK } };
    // نقيس المدة الحقيقية للملف الناتج
    try {
      const v2 = await videoEl(new File([blob], 'probe.' + extOf(mime), { type: blob.type }));
      out.info.durMeasured = v2.duration; out.info.wMeasured = v2.videoWidth; out.info.hMeasured = v2.videoHeight;
      URL.revokeObjectURL(v2.src);
    } catch (e) {}
    return out;
  }

  const drawFit = (mode) => (x, v, t, W, H) => {
    x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
    const sw = v.videoWidth || 640, sh = v.videoHeight || 360;
    if (mode === 'contain') {
      const s = Math.min(W / sw, H / sh);
      x.drawImage(v, (W - sw * s) / 2, (H - sh * s) / 2, sw * s, sh * s);
    } else if (mode === 'cover') {
      const s = Math.max(W / sw, H / sh);
      x.drawImage(v, (W - sw * s) / 2, (H - sh * s) / 2, sw * s, sh * s);
    } else {
      /* stretch اتشالت: أي مقاس مختلف عن المصدر بيتحط letterbox بنسبته، مش يتمطّ */
      const s2 = Math.min(W / sw, H / sh);
      x.drawImage(v, (W - sw * s2) / 2, (H - sh * s2) / 2, sw * s2, sh * s2);
    }
  };

  /* ---------------- SRT ---------------- */
  function parseSrt(txt) {
    const out = [];
    const blocks = String(txt || '').replace(/\r/g, '').split(/\n\s*\n/);
    const ts = s => {
      const m = s.match(/(\d+):(\d+):(\d+)[,.](\d+)/);
      return m ? (+m[1]) * 3600 + (+m[2]) * 60 + (+m[3]) + (+m[4]) / 1000 : null;
    };
    for (const b of blocks) {
      const lines = b.split('\n').filter(l => l.trim());
      if (!lines.length) continue;
      let i = 0;
      if (/^\d+$/.test(lines[0].trim())) i = 1;
      const tl = lines[i] || '';
      const m = tl.split('-->');
      if (m.length < 2) continue;
      const a = ts(m[0]), z = ts(m[1]);
      if (a == null || z == null) continue;
      out.push({ start: a, end: z, text: lines.slice(i + 1).join('\n') });
    }
    return out;
  }
  function wrapText(x, text, maxW) {
    const out = [];
    for (const para of String(text).split('\n')) {
      const words = para.split(/\s+/);
      let line = '';
      for (const w of words) {
        const t = line ? line + ' ' + w : w;
        if (x.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t;
      }
      if (line) out.push(line);
    }
    return out;
  }
  function drawCaption(x, text, W, H, opt) {
    if (!text) return;
    let size = Math.round((opt && opt.size ? opt.size : 0.055) * H);
    if (opt && opt.maxPx) size = Math.min(size, opt.maxPx);
    x.font = `700 ${size}px Tajawal, "Segoe UI", Arial, sans-serif`;
    x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    const lines = wrapText(x, text, W * 0.86);
    const lh = size * 1.25;
    const totalH = lines.length * lh;
    const y0 = H - totalH - Math.round(H * 0.05);
    lines.forEach((ln, i) => {
      const y = y0 + i * lh + size * 0.85;
      x.lineWidth = Math.max(2, size * 0.16); x.strokeStyle = 'rgba(0,0,0,.85)'; x.lineJoin = 'round';
      x.strokeText(ln, W / 2, y);
      x.fillStyle = (opt && opt.color) || '#fff';
      x.fillText(ln, W / 2, y);
    });
    x.textAlign = 'start'; x.direction = 'ltr';
  }

  /* قص حوالين الموضوع بنسبة عرض/ارتفاع مطلوبة (بالبكسل) */
  function cropAround(box, W, H, aspectPx) {
    const aN = Math.max(0.05, aspectPx * H / W);
    let cw = Math.min(1, Math.max(box.w, box.h * aN) * 1.1);
    let ch = cw / aN;
    if (ch > 1) { ch = 1; cw = Math.min(1, ch * aN); }
    const cx = box.x + box.w / 2, cy = box.y + box.h / 2;
    return {
      x: Math.min(1 - cw, Math.max(0, cx - cw / 2)),
      y: Math.min(1 - ch, Math.max(0, cy - ch / 2)),
      w: cw, h: ch
    };
  }

  /* ---------------- الأدوات ---------------- */
  const TOOLS = [];
  const add = t => { TOOLS.push(t); return t; };
  const CATS = {
    image: { ar: 'صور', ico: '✦' },
    video: { ar: 'فيديو', ico: '▶' },
    editing: { ar: 'مونتاج', ico: '❝' },
    motion: { ar: 'موشن جرافيك', ico: '◉' },
    anim: { ar: 'أنيميشن', ico: '✦' },
    audio: { ar: 'صوت', ico: '♪' }
  };

  /* ============ صور ============ */
  add({
    id: 'img-compress', cat: 'image', ar: 'ضغط صورة', ico: '⇩',
    d: 'بتقلّل حجم الصورة (JPG/WebP) بجودة تختارها — من غير ما تغيّر مقاسها إلا لو حددت حد أقصى.',
    hint: 'ضغط حقيقي بإعادة ترميز في المتصفح. لو الجودة عالية والمقاس كبير، الحجم ممكن يكبر مش يصغر — الأداة بتقولك الحجم قبل وبعد.',
    inputs: [
      { k: 'file', t: 'image', label: 'الصورة' },
      { k: 'mime', t: 'select', label: 'الصيغة', opts: [['image/jpeg', 'JPG'], ['image/webp', 'WebP'], ['image/png', 'PNG (بدون فقد)']], val: 'image/jpeg' },
      { k: 'quality', t: 'range', label: 'الجودة', min: 30, max: 95, val: 75, step: 5 },
      { k: 'maxW', t: 'number', label: 'أقصى عرض (0 = زي ما هي)', val: 0, min: 0, max: 8000 },
    ],
    async run(ctx) {
      const f = ctx.files.file;
      const bm = await bitmap(f);
      ctx.progress(0.05, 'قراءة');
      const r = await call('img.encode', {
        bitmap: bm, mime: ctx.opts.mime, quality: ctx.opts.quality / 100,
        maxW: +ctx.opts.maxW || 0, maxH: 0
      }, [bm], ctx.progress);
      const blob = new Blob([r.buf], { type: r.mime });
      return {
        blob, name: 'warsha-compressed.' + (r.mime === 'image/webp' ? 'webp' : r.mime === 'image/png' ? 'png' : 'jpg'),
        info: { ...r.info, from: f.size, to: blob.size, ratio: +(100 * (1 - blob.size / f.size)).toFixed(1) }
      };
    }
  });

  add({
    id: 'img-convert', cat: 'image', ar: 'تحويل صيغة صورة', ico: '⇄',
    d: 'PNG ↔ JPG ↔ WebP — تحويل حقيقي جوّه المتصفح.',
    hint: 'JPG مش بيدعم الشفافية، فالأجزاء الشفافة بتطلع بيضاء.',
    inputs: [
      { k: 'file', t: 'image', label: 'الصورة' },
      { k: 'to', t: 'select', label: 'إلى', opts: [['image/png', 'PNG'], ['image/jpeg', 'JPG'], ['image/webp', 'WebP']], val: 'image/png' },
      { k: 'quality', t: 'range', label: 'الجودة (لـJPG/WebP)', min: 40, max: 100, val: 92, step: 2 },
    ],
    async run(ctx) {
      const f = ctx.files.file;
      const bm = await bitmap(f);
      const r = await call('img.encode', { bitmap: bm, mime: ctx.opts.to, quality: ctx.opts.quality / 100 }, [bm], ctx.progress);
      const blob = new Blob([r.buf], { type: r.mime });
      const ext = r.mime === 'image/png' ? 'png' : r.mime === 'image/webp' ? 'webp' : 'jpg';
      return { blob, name: 'warsha-converted.' + ext, info: { ...r.info, from: f.type || '?', to: r.mime, bytes: blob.size } };
    }
  });

  add({
    id: 'img-resize', cat: 'image', ar: 'قص وتدوير وتغيير مقاس', ico: '⤢',
    d: 'تدوير ٩٠/١٨٠/٢٧٠، قص نسبة من الصورة، وتحديد عرض/ارتفاع جديد.',
    hint: 'القص بيتحدد بنسب من الصورة (٠ لـ١). الوضع الذكي بيلاقي الوش/العنصر بموديل MODNet ويقصّ حواليه هوتوماتيك بدل ما تحزر النسب. الذكي بيشتغل من غير تدوير (القص على الصورة الأصلية).',
    modes: ['normal', 'ai'],
    ai: { model: 'bg' },
    inputs: [
      { k: 'file', t: 'image', label: 'الصورة' },
      { k: 'rotate', t: 'select', label: 'تدوير', opts: [['0', 'بدون'], ['90', '٩٠° يمين'], ['180', '١٨٠°'], ['270', '٢٧٠°']], val: '0' },
      { k: 'crop', t: 'crop', label: 'قص (نسب)' },
      { k: 'outW', t: 'number', label: 'عرض الناتج (0 = زي المقصوص)', val: 0, min: 0, max: 8000 },
      { k: 'outH', t: 'number', label: 'ارتفاع الناتج (0 = تلقائي)', val: 0, min: 0, max: 8000 },
      { k: 'mime', t: 'select', label: 'الصيغة', opts: [['same', 'زي الأصل'], ['image/png', 'PNG'], ['image/jpeg', 'JPG'], ['image/webp', 'WebP']], val: 'same' },
    ],
    async run(ctx) {
      const bm = await bitmap(ctx.files.file);
      let crop = ctx.opts.crop || { x: 0, y: 0, w: 1, h: 1 };
      let rot = +ctx.opts.rotate || 0;
      let extra = {};
      if (ctx.mode === 'ai') {
        const sb = await T.AI.subjectBox(bm, ctx.progress);
        if (!sb.empty) {
          const ow = +ctx.opts.outW || 0, oh = +ctx.opts.outH || 0;
          const aspect = (ow && oh) ? ow / oh : 1;
          crop = cropAround(sb.box, bm.width, bm.height, aspect);
          rot = 0;
          extra = { subject: [sb.box.x, sb.box.y, sb.box.w, sb.box.h].map(v => +v.toFixed(3)), coverage: +(sb.coverage * 100).toFixed(1) };
        }
      }
      const inType = (ctx.files.file && ctx.files.file.type) || 'image/png';
      const outMime = (!ctx.opts.mime || ctx.opts.mime === 'same')
        ? (inType === 'image/png' ? 'image/png' : inType === 'image/webp' ? 'image/webp' : 'image/jpeg')
        : ctx.opts.mime;
      const r = await call('img.transform', {
        bitmap: bm, rotate: rot, crop,
        outW: +ctx.opts.outW || 0, outH: +ctx.opts.outH || 0, mime: outMime, quality: 0.92
      }, [bm], ctx.progress);
      const blob = new Blob([r.buf], { type: r.mime });
      const ext = r.mime === 'image/png' ? 'png' : r.mime === 'image/webp' ? 'webp' : 'jpg';
      return { blob, name: 'warsha-resized.' + ext, info: { ...r.info, mode: ctx.mode, ...extra } };
    }
  });

  add({
    id: 'img-watermark', cat: 'image', ar: 'علامة مائية', ico: '©',
    d: 'نص أو لوجو فوق الصورة، في أي ركن، بشفافية وحجم تختارهم.',
    hint: 'بيتحرق في الصورة نفسها (مش طبقة منفصلة). الوضع الذكي بيستخدم MODNet يعرف فين الوش/العنصر ويحط العلامة في أهدى ركن بعيد عنه بدل مكان ثابت.',
    modes: ['normal', 'ai'],
    ai: { model: 'bg' },
    inputs: [
      { k: 'file', t: 'image', label: 'الصورة' },
      { k: 'text', t: 'text', label: 'النص', val: '' },
      { k: 'logo', t: 'image', label: 'لوجو (اختياري)', optional: true },
      { k: 'pos', t: 'select', label: 'المكان', opts: [['br', 'تحت يمين'], ['bl', 'تحت شمال'], ['tr', 'فوق يمين'], ['tl', 'فوق شمال'], ['c', 'النص']], val: 'br' },
      { k: 'scale', t: 'range', label: 'الحجم', min: 2, max: 20, val: 6, step: 1 },
      { k: 'opacity', t: 'range', label: 'الشفافية', min: 10, max: 100, val: 75, step: 5 },
      { k: 'color', t: 'color', label: 'لون النص', val: '#ffffff' },
    ],
    async run(ctx) {
      const bm = await bitmap(ctx.files.file);
      const logo = ctx.files.logo ? await bitmap(ctx.files.logo) : null;
      let pos = ctx.opts.pos;
      let extra = {};
      if (ctx.mode === 'ai') {
        const sb = await T.AI.subjectBox(bm, ctx.progress);
        const sz = 0.34;
        const cands = [
          { k: 'br', x: 1 - sz, y: 1 - sz }, { k: 'bl', x: 0, y: 1 - sz },
          { k: 'tr', x: 1 - sz, y: 0 }, { k: 'tl', x: 0, y: 0 },
          { k: 'c', x: 0.5 - sz / 2, y: 0.5 - sz / 2 }
        ].map(c => ({ k: c.k, cov: +T.AI.coverageIn(sb.mask, c.x, c.y, sz, sz).toFixed(3) }));
        const sorted = cands.slice().sort((a, b) => a.cov - b.cov);
        pos = sorted[0].k;
        extra = { placedAt: pos, emptyArea: +(100 * (1 - sorted[0].cov)).toFixed(1), choices: sorted.map(c => c.k + ':' + Math.round(c.cov * 100) + '%').join(' ') };
      }
      const r = await call('img.watermark', {
        bitmap: bm, logo, text: ctx.opts.text || '', pos, scale: (+ctx.opts.scale || 6) / 100,
        color: ctx.opts.color || '#ffffff', opacity: (+ctx.opts.opacity || 75) / 100, mime: 'image/png'
      }, logo ? [bm, logo] : [bm], ctx.progress);
      return { blob: new Blob([r.buf], { type: r.mime }), name: 'warsha-watermark.png', info: { ...r.info, mode: ctx.mode, ...extra } };
    }
  });

  add({
    id: 'img-unmark', cat: 'image', ar: 'شيل علامة من صورة', ico: '⌫',
    d: 'حدّد مستطيل على العلامة: إما تقصّه برّه، أو تملأ مكانه من اللي حواليه (تعبئة + نسيج + تلاشي حواف)، أو تنعّمه ببلر.',
    hint: 'ده بيشيل علامة من مادتك انت. مش بيعيد بناء تفاصيل مخفية بالذكاء الاصطناعي — بيملا المكان من البكسل اللي حواليه، فلو الخلفية معقّدة (وش، شعر، كتابة) النتيجة ممكن تبان مصنوعة.',
    inputs: [
      { k: 'file', t: 'image', label: 'الصورة' },
      { k: 'rect', t: 'region', label: 'حدّد العلامة (اسحب المربع)' },
      { k: 'mode', t: 'select', label: 'الطريقة', opts: [['patch', 'تعبئة من اللي حواليها'], ['blur', 'تنعيم (بلر)'], ['crop', 'قص الجزء برّه']], val: 'patch' },
      { k: 'strength', t: 'range', label: 'قوة التعبئة/البلر', min: 20, max: 100, val: 70, step: 10 },
    ],
    async run(ctx) {
      const bm = await bitmap(ctx.files.file);
      const rect = ctx.opts.rect || { x: 0.6, y: 0.8, w: 0.3, h: 0.15 };
      const r = await call('img.unmark', {
        bitmap: bm, rect, mode: ctx.opts.mode, strength: 0.25 + ((+ctx.opts.strength || 70) / 100) * 0.45, mime: 'image/png'
      }, [bm], ctx.progress);
      return { blob: new Blob([r.buf], { type: r.mime }), name: 'warsha-unmarked.png', info: r.info };
    }
  });

  add({
    id: 'img-base64', cat: 'image', ar: 'صورة إلى Base64', ico: '≪',
    d: 'بيحوّل الصورة لنص data-URI جاهز تحطه في كود HTML/CSS.',
    hint: 'ملف نصي — الحجم بيكبر ~٣٣٪ عن الصورة الأصلية، وده طبيعي.',
    inputs: [
      { k: 'file', t: 'image', label: 'الصورة' },
      { k: 'mime', t: 'select', label: 'الصيغة', opts: [['image/jpeg', 'JPG'], ['image/png', 'PNG'], ['image/webp', 'WebP']], val: 'image/jpeg' },
      { k: 'quality', t: 'range', label: 'الجودة', min: 40, max: 95, val: 80, step: 5 },
    ],
    async run(ctx) {
      const bm = await bitmap(ctx.files.file);
      const r = await call('img.base64', { bitmap: bm, mime: ctx.opts.mime, quality: ctx.opts.quality / 100 }, [bm], ctx.progress);
      return { blob: new Blob([r.buf], { type: 'text/plain' }), name: 'warsha-base64.txt', info: r.info, text: true };
    }
  });

  add({
    id: 'img-qr', cat: 'image', ar: 'مولّد QR', ico: '▦',
    d: 'كود QR من أي نص أو لينك — PNG بحجم تختاره، بمستوى تصحيح أخطاء.',
    hint: 'بيشتغل أوفلاين (مكتبة QR متضمّنة في التطبيق). مش محتاج أي خدمة برّه.',
    inputs: [
      { k: 'text', t: 'text', label: 'النص أو اللينك', val: '' },
      { k: 'size', t: 'select', label: 'الحجم', opts: [['320', '320'], ['640', '640'], ['1024', '1024']], val: '640' },
      { k: 'ec', t: 'select', label: 'تصحيح الأخطاء', opts: [['L', 'L (أصغر)'], ['M', 'M'], ['Q', 'Q'], ['H', 'H (أقوى)']], val: 'M' },
      { k: 'dark', t: 'color', label: 'لون الكود', val: '#000000' },
    ],
    async run(ctx) {
      const r = await call('img.qr', { text: ctx.opts.text || '', size: +ctx.opts.size || 640, ec: ctx.opts.ec || 'M', dark: ctx.opts.dark || '#000000' }, [], ctx.progress);
      return { blob: new Blob([r.buf], { type: r.mime }), name: 'warsha-qr.png', info: r.info };
    }
  });

  add({
    id: 'img-pdf', cat: 'image', ar: 'PDF من صور', ico: '▤',
    d: 'صورة أو أكتر → ملف PDF حقيقي، كل صورة في صفحة بمقاسها.',
    hint: 'الملف PDF قياسي (1.4) بيفتح في أي قارئ. مفيش ضغط ذكي — الجودة اللي تختارها هي اللي بتتحط.',
    inputs: [
      { k: 'files', t: 'images', label: 'الصور (بالترتيب)' },
      { k: 'quality', t: 'range', label: 'جودة الصفحات', min: 50, max: 95, val: 85, step: 5 },
    ],
    async run(ctx) {
      const list = ctx.files.files || [];
      if (!list.length) throw new Error('اختار صورة واحدة على الأقل.');
      const bms = await bitmaps(list);
      const r = await call('img.pdf', { bitmaps: bms, quality: ctx.opts.quality / 100 }, bms, ctx.progress);
      return { blob: new Blob([r.buf], { type: 'application/pdf' }), name: 'warsha-images.pdf', info: r.info };
    }
  });

  add({
    id: 'img-gif', cat: 'image', ar: 'GIF من صور', ico: '◍',
    d: 'مجموعة صور → GIF متحرك بإيقاع تختاره.',
    hint: 'GIF بحد أقصى ٢٥٦ لون في الإطار (ده حد الصيغة نفسها). للألوان الكاملة استخدم فيديو.',
    inputs: [
      { k: 'files', t: 'images', label: 'الصور (بالترتيب)' },
      { k: 'delayMs', t: 'range', label: 'زمن الإطار (ms)', min: 100, max: 2000, val: 400, step: 50 },
      { k: 'width', t: 'range', label: 'العرض', min: 200, max: 960, val: 480, step: 20 },
    ],
    async run(ctx) {
      const list = ctx.files.files || [];
      if (!list.length) throw new Error('اختار صورة واحدة على الأقل.');
      const bms = await bitmaps(list);
      const r = await call('img.gif', { bitmaps: bms, delayMs: +ctx.opts.delayMs || 400, width: +ctx.opts.width || 480 }, bms, ctx.progress);
      return { blob: new Blob([r.buf], { type: 'image/gif' }), name: 'warsha-images.gif', info: r.info };
    }
  });

  /* ============ فيديو ============ */
  add({
    id: 'vid-compress', cat: 'video', ar: 'ضغط فيديو', ico: '⇩',
    d: 'بيعيد ترميز الفيديو ببِت ريت ومقاس أقل — الحجم بينزل جامد.',
    hint: 'إعادة الترميز بتحصل في المتصفح وبتاخد وقت قريب من مدة الفيديو نفسه (بترميز حقيقي، مش سريع). الصيغة WebM (VP9) — بتتفتح في كل المتصفحات وفي واتساب وتليجرام.',
    inputs: [
      { k: 'file', t: 'video', label: 'الفيديو' },
      { k: 'preset', t: 'select', label: 'الجودة', opts: [['1080', 'عالي — 1080p'], ['720', 'متوسط — 720p'], ['480', 'خفيف — 480p'], ['360', 'أخف — 360p']], val: '720' },
      { k: 'fps', t: 'select', label: 'الإطارات', opts: [['30', '٣٠'], ['24', '٢٤'], ['15', '١٥']], val: '30' },
    ],
    async run(ctx) {
      const f = ctx.files.file;
      const v = await videoEl(f);
      const dur = v.duration, vw = v.videoWidth, vh = v.videoHeight;
      URL.revokeObjectURL(v.src);
      const p = ctx.opts.preset;
      const targetH = +p, targetW = Math.round(targetH * vw / vh / 2) * 2;
      const W = Math.min(targetW, vw), H = Math.round(W * vh / vw / 2) * 2;
      const mime = recMime('webm');
      if (!mime) throw new Error('المتصفح ده مش بيدعم ترميز WebM.');
      const presetBps = { 1080: 3200000, 720: 1800000, 480: 900000, 360: 550000 }[p] || 1800000;
      const srcBps = dur > 0 ? (f.size * 8) / dur : presetBps;
      const vbps = Math.max(250000, Math.round(Math.min(presetBps, srcBps * 0.75)));
      const r = await reencode(ctx, { file: f, W, H, fps: +ctx.opts.fps, mime, vbps, draw: drawFit('contain'), label: 'ضغط' });
      if (r.blob.size >= f.size) {
        return { blob: f, name: f.name || 'warsha-original', info: { ...r.info, from: f.size, to: f.size, ratio: 0, kept: 'الأصل أحسن — الضغط مش هيوفّر هنا', srcDur: dur } };
      }
      return { blob: r.blob, name: 'warsha-compressed.webm', info: { ...r.info, from: f.size, to: r.blob.size, ratio: +(100 * (1 - r.blob.size / f.size)).toFixed(1), srcDur: dur } };
    }
  });

  add({
    id: 'vid-convert', cat: 'video', ar: 'تحويل WebM ↔ MP4', ico: '⇄',
    d: 'بيحوّل الفيديو بين WebM و MP4 والاتنين بيتصدّروا من المتصفح.',
    hint: 'التحويل بإعادة ترميز كاملة (مش مجرد تغيير غلاف). لو جهازك/متصفحك مش بيدعم ترميز MP4 (H.264)، الأداة هتقولك صريح وهتفضل WebM متاح.',
    inputs: [
      { k: 'file', t: 'video', label: 'الفيديو' },
      { k: 'to', t: 'select', label: 'إلى', opts: [['mp4', 'MP4'], ['webm', 'WebM']], val: 'mp4' },
      { k: 'quality', t: 'select', label: 'الجودة', opts: [['high', 'عالية'], ['mid', 'متوسطة']], val: 'high' },
    ],
    async run(ctx) {
      const f = ctx.files.file;
      const v = await videoEl(f);
      const vw = v.videoWidth, vh = v.videoHeight, dur = v.duration;
      URL.revokeObjectURL(v.src);
      const want = ctx.opts.to === 'mp4' ? 'mp4' : 'webm';
      const mime = recMime(want);
      if (!mime) throw new Error(want === 'mp4'
        ? 'المتصفح ده مش بيدعم ترميز MP4 (H.264) محليًا. حوّل لـWebM من نفس الأداة، أو استخدم محوّل على الويب من الكتالوج.'
        : 'المتصفح ده مش بيدعم ترميز WebM.');
      const vbps = ctx.opts.quality === 'high' ? 4000000 : 2000000;
      let r;
      try {
        r = await reencode(ctx, { file: f, W: vw, H: vh, fps: 30, mime, vbps, draw: drawFit('contain'), label: 'تحويل' });
      } catch (e) {
        const msg = String(e && e.message || e);
        if (want === 'mp4' || /mp4|H\.?264|avc/i.test(msg)) {
          throw new Error('المتصفح ده مش قادر يسجّل MP4 مباشرة. حوّل لـWebM من نفس الأداة (شغال ومضمون)، أو استخدم «تصدير MP4 H.264» اللي بيشتغل بمحرّك WebCodecs.');
        }
        throw new Error('التحويل وقف: ' + msg);
      }
      return { blob: r.blob, name: 'warsha-converted.' + extOf(mime), info: { ...r.info, from: f.type || '', to: r.mime, srcDur: dur, srcW: vw, srcH: vh } };
    }
  });

  add({
    id: 'vid-rotate', cat: 'video', ar: 'تدوير وقص فيديو', ico: '⟳',
    d: 'لف الفيديو ٩٠/١٨٠/٢٧٠ أو اقلبه عمودي، مع قص نسبة من الأطراف.',
    hint: 'إعادة ترميز كاملة — الفيديو الناتج WebM. القص بيتحدد بنسب (٠ لـ١) لكل جهة. الوضع الذكي بيكشف الشخص/العنصر في فريم من نص المقطع ويوسّط القص عليه هوتوماتيك.',
    modes: ['normal', 'ai'],
    ai: { model: 'bg' },
    inputs: [
      { k: 'file', t: 'video', label: 'الفيديو' },
      { k: 'rotate', t: 'select', label: 'تدوير', opts: [['0', 'بدون'], ['90', '٩٠°'], ['180', '١٨٠°'], ['270', '٢٧٠°']], val: '90' },
      { k: 'asp', t: 'select', label: 'نسبة القص الذكي', opts: [['1:1', 'مربع ١:١'], ['9:16', 'ريلز ٩:١٦'], ['4:5', 'بورتريه ٤:٥'], ['16:9', 'عريض ١٦:٩'], ['src', 'زي الفيديو']], val: '1:1' },
      { k: 'crop', t: 'crop', label: 'قص يدوي (نسب)' },
    ],
    async run(ctx) {
      const f = ctx.files.file;
      const v = await videoEl(f);
      const vw = v.videoWidth, vh = v.videoHeight;
      URL.revokeObjectURL(v.src);
      const rot = ((+ctx.opts.rotate || 0) % 360 + 360) % 360;
      let cr = ctx.opts.crop || { x: 0, y: 0, w: 1, h: 1 };
      let extra = {};
      if (ctx.mode === 'ai') {
        const vv = await videoEl(f);
        await seek(vv, (vv.duration || 1) * 0.4);
        const cc = document.createElement('canvas');
        cc.width = vv.videoWidth; cc.height = vv.videoHeight;
        cc.getContext('2d').drawImage(vv, 0, 0);
        URL.revokeObjectURL(vv.src);
        const bmF = await createImageBitmap(cc);
        const sb = await T.AI.subjectBox(bmF, ctx.progress);
        if (!sb.empty) {
          const aspMap = { '1:1': 1, '9:16': 9 / 16, '4:5': 4 / 5, '16:9': 16 / 9, src: vw / vh };
          const asp = aspMap[ctx.opts.asp || '1:1'] || 1;
          cr = cropAround(sb.box, vw, vh, asp);
          extra = { subject: [sb.box.x, sb.box.y, sb.box.w, sb.box.h].map(x => +x.toFixed(3)), coverage: +(sb.coverage * 100).toFixed(1), targetAspect: ctx.opts.asp || '1:1' };
        }
      }
      const cw = Math.max(0.05, Math.min(1 - cr.x, cr.w)) * vw;
      const chh = Math.max(0.05, Math.min(1 - cr.y, cr.h)) * vh;
      const swap = rot === 90 || rot === 270;
      const W = Math.round(swap ? chh : cw) & ~1;
      const H = Math.round(swap ? cw : chh) & ~1;
      const mime = recMime('webm');
      const draw = (x, vid, t, w, h) => {
        x.save();
        x.translate(w / 2, h / 2);
        x.rotate(rot * Math.PI / 180);
        if (swap) {
          x.drawImage(vid, cr.x * vw, cr.y * vh, cw, chh, -h / 2, -w / 2, h, w);
        } else {
          x.drawImage(vid, cr.x * vw, cr.y * vh, cw, chh, -w / 2, -h / 2, w, h);
        }
        x.restore();
      };
      const r = await reencode(ctx, { file: f, W, H, fps: 30, mime, vbps: 3000000, draw, label: 'تدوير' });
      return { blob: r.blob, name: 'warsha-rotated.webm', info: { ...r.info, rotate: rot, crop: cr, mode: ctx.mode, ...extra } };
    }
  });

  add({
    id: 'vid-audio', cat: 'video', ar: 'استخراج الصوت من فيديو', ico: '♪',
    d: 'بيطلع الصوت من الفيديو كملف WAV أو MP3.',
    hint: 'بيستخرج المسار الصوتي زي ما هو (مفيش إعادة ترميز للصوت غير الترميز النهائي). لو الفيديو من غير صوت، الأداة هتقولك.',
    inputs: [
      { k: 'file', t: 'video', label: 'الفيديو' },
      { k: 'fmt', t: 'select', label: 'الصيغة', opts: [['wav', 'WAV (بدون فقد)'], ['mp3', 'MP3']], val: 'wav' },
    ],
    async run(ctx) {
      const f = ctx.files.file;
      const a = await decodeAudio(f);
      if (!a.dur) throw new Error('مفيش صوت في الملف ده.');
      if (ctx.opts.fmt === 'mp3') {
        const r = await call('aud.mp3', { channels: a.channels, sr: a.sr, kbps: 192 }, a.channels.map(c => c.buffer), ctx.progress);
        return { blob: new Blob([r.buf], { type: 'audio/mpeg' }), name: 'warsha-audio.mp3', info: r.info };
      }
      const r = await call('aud.wav', { channels: a.channels, sr: a.sr }, a.channels.map(c => c.buffer), ctx.progress);
      return { blob: new Blob([r.buf], { type: 'audio/wav' }), name: 'warsha-audio.wav', info: r.info };
    }
  });

  add({
    id: 'vid-gif', cat: 'video', ar: 'فيديو إلى GIF', ico: '◍',
    d: 'بيحوّل مقطع صغير من الفيديو لـGIF متحرك.',
    hint: 'حد أقصى ٦٠ إطار وعرض ٤٨٠ — ده حد GIF العملي. المقاطع الطويلة اقصّها الأول من استوديو المونتاج.',
    inputs: [
      { k: 'file', t: 'video', label: 'الفيديو' },
      { k: 'start', t: 'number', label: 'من ثانية', val: 0, min: 0, max: 600, step: 0.5 },
      { k: 'dur', t: 'number', label: 'المدة (ثانية)', val: 2, min: 0.5, max: 8, step: 0.5 },
      { k: 'fps', t: 'select', label: 'إطارات/ثانية', opts: [['8', '٨'], ['10', '١٠'], ['12', '١٢']], val: '10' },
      { k: 'width', t: 'select', label: 'العرض', opts: [['320', '320'], ['480', '480'], ['640', '640']], val: '480' },
    ],
    async run(ctx) {
      const f = ctx.files.file;
      const v = await videoEl(f);
      const dur = v.duration;
      const t0 = Math.max(0, Math.min(dur - 0.2, +ctx.opts.start || 0));
      const span = Math.min(+ctx.opts.dur || 2, dur - t0);
      const fps = +ctx.opts.fps || 10;
      const width = +ctx.opts.width || 480;
      const height = Math.round(width * v.videoHeight / v.videoWidth / 2) * 2;
      const canvas = document.createElement('canvas');
      canvas.width = width; canvas.height = height;
      const x = canvas.getContext('2d');
      const n = Math.max(2, Math.min(60, Math.round(span * fps)));
      const frames = [];
      for (let i = 0; i < n; i++) {
        await seek(v, t0 + (i / fps));
        x.drawImage(v, 0, 0, width, height);
        frames.push(await createImageBitmap(canvas));
        ctx.progress(0.05 + 0.55 * (i / n), `إطار ${i + 1}/${n}`);
      }
      URL.revokeObjectURL(v.src);
      const r = await call('img.gif', { bitmaps: frames, delayMs: Math.round(1000 / fps), width }, frames, ctx.progress);
      return { blob: new Blob([r.buf], { type: 'image/gif' }), name: 'warsha-clip.gif', info: { ...r.info, src: f.name, from: t0, span } };
    }
  });

  add({
    id: 'vid-subs', cat: 'video', ar: 'حرق ترجمة على فيديو', ico: '❝',
    d: 'بيلزّق ملف SRT على الفيديو — الترجمة بتبقى جزء من الصورة، بتظهر في أي مشغّل.',
    hint: 'الترجمة العربية بتتكتب من اليمين للشمال وبخلفية سودا حوالين الحروف عشان تبان على أي خلفية. الوضع الذكي بيفرّغ كلام الفيديو بنفسه (Whisper tiny — ٤١ ميجا أول مرة) وبيحرق الناتج من غير ما ترفع SRT.',
    modes: ['normal', 'ai'],
    ai: { model: 'stt' },
    inputs: [
      { k: 'file', t: 'video', label: 'الفيديو' },
      { k: 'srt', t: 'textfile', label: 'ملف SRT (للعادي — الذكي بيعمله لوحده)', optional: true },
      { k: 'lang', t: 'select', label: 'لغة التفريغ (للذكي)', opts: [['ar', 'عربي'], ['en', 'إنجليزي'], ['', 'تلقائي']], val: 'ar' },
      { k: 'size', t: 'range', label: 'حجم الخط (% من الارتفاع — بحد أقصى ٣٦px)', min: 3, max: 10, val: 5, step: 1 },
    ],
    async run(ctx) {
      const f = ctx.files.file;
      let cues = null;
      let src = 'srt';
      if (ctx.mode === 'ai') {
        const a = await decodeAudio(f);
        const mono = mixdown(a.channels);
        const out = await T.AI.transcribe(mono, a.sr, ctx.progress, ctx.opts.lang || undefined);
        cues = (out.chunks || []).filter(c => c.timestamp && c.timestamp[0] != null)
          .map(c => ({ start: c.timestamp[0], end: c.timestamp[1] == null ? c.timestamp[0] + 2 : c.timestamp[1], text: (c.text || '').trim() }))
          .filter(c => c.text);
        if (!cues.length && out.text) cues = [{ start: 0, end: 3, text: out.text.trim() }];
        src = 'whisper';
      } else {
        const srtFile = ctx.files.srt;
        if (!srtFile) throw new Error('ارفع ملف SRT الأول (أو اختار الوضع الذكي وهو بيعمله لوحده).');
        cues = parseSrt(await srtFile.text());
      }
      if (!cues || !cues.length) throw new Error('مفيش ترجمة صالحة — اتأكد من صيغة التوقيت 00:00:01,000 --> 00:00:03,000');
      const v = await videoEl(f);
      const vw = v.videoWidth, vh = v.videoHeight, dur = v.duration;
      URL.revokeObjectURL(v.src);
      const mime = recMime('webm');
      const size = (+ctx.opts.size || 5) / 100;
      const draw = (x, vid, t) => {
        x.drawImage(vid, 0, 0, vw, vh);
        const cue = cues.find(c => t >= c.start && t <= c.end);
        // السقف: ٣٦px لحد ارتفاع ٧٢٠، وبعدها بيكبر بنفس النسبة مع ارتفاع الفيديو
        const capPx = Math.round(36 * Math.max(1, vh / 720));
        if (cue) drawCaption(x, cue.text, vw, vh, { size, maxPx: capPx });
      };
      const r = await reencode(ctx, { file: f, W: vw, H: vh, fps: 30, mime, vbps: 3000000, draw, label: 'حرق الترجمة' });
      return { blob: r.blob, name: 'warsha-subtitled.webm', info: { ...r.info, cues: cues.length, srcDur: dur, mode: ctx.mode, cuesFrom: src } };
    }
  });

  add({
    id: 'vid-unmark', pin: true, cat: 'video', ar: 'شيل علامة من فيديو', ico: '⌫', pin: 1,
    d: 'خمس طرق في أداة واحدة: ترميم مرة واحدة (موصى بها) · ترميم لكل فريم · قص المنطقة · تنعيم · ميديان.',
    hint: 'الترميم مرة واحدة: بيمسح العلامة من فريم واحد ويلزّق النتيجة على كل الفريمات — أسرع وأوضح حل لعلامة ثابتة على خلفية شبه ثابتة. الترميم لكل فريم: نفس الفكرة لكل فريم لو الخلفية ورا العلامة بتتحرك — أدق وأبطأ. القص: أسرع وأضمن بس بيشيل جزء من الصورة. التنعيم: بيطمس العلامة ومش بيرجّع التفاصيل. الميديان: بيشيل العناصر المتحركة من مشهد ثابت — ومش بيشيل علامة ثابتة معتمة، لأنها موجودة في كل العيّنات.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'video', label: 'الفيديو' },
      { k: 'rect', t: 'regionVideo', label: 'حدّد العلامة على الفريم' },
      { k: 'method', t: 'select', label: 'الطريقة', opts: [['static', 'ترميم مرة واحدة (موصى بها)'], ['inpaint', 'ترميم لكل فريم (بطيء)'], ['crop', 'قص المنطقة'], ['blur', 'تنعيم المنطقة'], ['median', 'ميديان على الفريمات (لعناصر متحركة)']], val: 'static' },
      { k: 'samples', t: 'select', label: 'عدد فريمات الميديان', opts: [['8', '٨'], ['12', '١٢'], ['20', '٢٠']], val: '12' },
      { k: 'strength', t: 'range', label: 'قوة الترميم/التنعيم', min: 20, max: 100, val: 70, step: 10 },
    ],
    async run(ctx) {
      const f = ctx.files.file;
      const rect = ctx.opts.rect || { x: 0.7, y: 0.85, w: 0.25, h: 0.12 };
      const method = ctx.opts.method || 'static';
      const v = await videoEl(f);
      const vw = v.videoWidth, vh = v.videoHeight, dur = v.duration || 0;
      URL.revokeObjectURL(v.src);
      const mime = recMime('webm');
      const rx = Math.round(rect.x * vw), ry = Math.round(rect.y * vh);
      const rw = Math.max(4, Math.round(rect.w * vw)), rh = Math.max(4, Math.round(rect.h * vh));
      const t0 = performance.now();

      if (method === 'crop') {
        const opts = [
          { x: 0, y: 0, w: rx, h: vh }, { x: rx + rw, y: 0, w: vw - (rx + rw), h: vh },
          { x: 0, y: 0, w: vw, h: ry }, { x: 0, y: ry + rh, w: vw, h: vh - (ry + rh) }
        ].filter(o => o.w > 16 && o.h > 16);
        if (!opts.length) throw new Error('العلامة واخدة الصورة كلها — مفيش جزء ينفع نقصّه.');
        opts.sort((p2, q) => q.w * q.h - p2.w * p2.h);
        const o = opts[0];
        const W = Math.round(o.w / 2) * 2, Hh = Math.round(o.h / 2) * 2;
        const draw = (x, vid) => x.drawImage(vid, o.x, o.y, o.w, o.h, 0, 0, W, Hh);
        const r = await reencode(ctx, { file: f, W, H: Hh, fps: 30, mime, vbps: 3000000, draw, label: 'قص' });
        return { blob: r.blob, name: 'warsha-unmark-crop.webm', info: { ...r.info, method, crop: o, seconds: +((performance.now() - t0) / 1000).toFixed(1) } };
      }

      if (method === 'static') {
        const patch = await makePatch(f, rect, 'patch', 0.25 + ((+ctx.opts.strength || 70) / 100) * 0.45);
        const draw = (x, vid) => { x.drawImage(vid, 0, 0, vw, vh); x.drawImage(patch.canvas, patch.dx, patch.dy, patch.w, patch.h); };
        const r = await reencode(ctx, { file: f, W: vw, H: vh, fps: 30, mime, vbps: 3000000, draw, label: 'ترميم' });
        return { blob: r.blob, name: 'warsha-unmark.webm', info: { ...r.info, method: 'static', seconds: +((performance.now() - t0) / 1000).toFixed(1) } };
      }

      if (method === 'median') {
        const K = Math.min(30, Math.max(3, +ctx.opts.samples || 12));
        const c = document.createElement('canvas');
        c.width = vw; c.height = vh;
        const x = c.getContext('2d', { willReadFrequently: true });
        const vv = await videoEl(f);
        const stack = [];
        for (let i = 0; i < K; i++) {
          await seek(vv, dur * (i + 0.5) / K);
          x.drawImage(vv, 0, 0);
          ctx.progress(0.05 + 0.35 * (i / K), `عيّنة ${i + 1}/${K}`);
          stack.push(x.getImageData(rx, ry, rw, rh).data.slice());
        }
        URL.revokeObjectURL(vv.src);
        const med = new Uint8ClampedArray(rw * rh * 4);
        const vals = [0, 0, 0];
        for (let p2 = 0; p2 < rw * rh; p2++) {
          for (let ch = 0; ch < 3; ch++) {
            const arr = new Array(K);
            for (let k = 0; k < K; k++) arr[k] = stack[k][p2 * 4 + ch];
            arr.sort((a2, b2) => a2 - b2);
            vals[ch] = arr[K >> 1];
          }
          med[p2 * 4] = vals[0]; med[p2 * 4 + 1] = vals[1]; med[p2 * 4 + 2] = vals[2]; med[p2 * 4 + 3] = 255;
        }
        const patch = document.createElement('canvas');
        patch.width = rw; patch.height = rh;
        patch.getContext('2d').putImageData(new ImageData(med, rw, rh), 0, 0);
        const draw = (x2, vid) => {
          x2.drawImage(vid, 0, 0, vw, vh);
          x2.globalAlpha = 0.94;
          x2.drawImage(patch, rx, ry);
          x2.globalAlpha = 1;
        };
        const r = await reencode(ctx, { file: f, W: vw, H: vh, fps: 30, mime, vbps: 3000000, draw, label: 'ميديان' });
        return { blob: r.blob, name: 'warsha-unmark-median.webm', info: { ...r.info, method, samples: K, seconds: +((performance.now() - t0) / 1000).toFixed(1) } };
      }

      if (method === 'inpaint') {
        const fps = 24;
        const maxFrames = 150;
        const total = Math.min(maxFrames, Math.max(2, Math.round(dur * fps)));
        if (Math.round(dur * fps) > maxFrames) {
          throw new Error(`الترميم لكل فريم بيعالج ${maxFrames} فريم كحد أقصى (${(maxFrames / fps).toFixed(1)} ثانية). قسّم المقطع الأول أو استخدم الميديان.`);
        }
        const vv = await videoEl(f);
        const c = document.createElement('canvas');
        c.width = vw; c.height = vh;
        const x = c.getContext('2d');
        const frames = [];
        for (let i = 0; i < total; i++) {
          await seek(vv, (i / fps) + 0.001);
          x.drawImage(vv, 0, 0);
          const bm = await createImageBitmap(c);
          const r = await call('img.unmark', { bitmap: bm, rect, mode: 'patch', strength: 0.25 + ((+ctx.opts.strength || 70) / 100) * 0.45, mime: 'image/png' }, [bm]);
          const patched = await createImageBitmap(new Blob([r.buf], { type: 'image/png' }));
          frames.push(patched);
          ctx.progress(0.05 + 0.7 * (i / total), `ترميم فريم ${i + 1}/${total}`);
        }
        URL.revokeObjectURL(vv.src);
        const out = await T.helpers.recordFrames(ctx, {
          W: vw, H: vh, dur: total / fps, mime, label: 'تجميع',
          draw: (x2, t) => {
            const idx = Math.min(frames.length - 1, Math.floor(t * fps));
            x2.drawImage(frames[idx], 0, 0);
          }
        });
        return { blob: out.blob, name: 'warsha-unmark-inpaint.webm', info: { ...out.info, method, frames: total, seconds: +((performance.now() - t0) / 1000).toFixed(1) } };
      }

      const patch = await makePatch(f, rect, 'blur', (+ctx.opts.strength || 70) / 100);
      const draw = (x, vid) => { x.drawImage(vid, 0, 0, vw, vh); x.drawImage(patch.canvas, patch.dx, patch.dy, patch.w, patch.h); };
      const r = await reencode(ctx, { file: f, W: vw, H: vh, fps: 30, mime, vbps: 3000000, draw, label: 'تنعيم' });
      return { blob: r.blob, name: 'warsha-unmark-blur.webm', info: { ...r.info, method: 'blur', seconds: +((performance.now() - t0) / 1000).toFixed(1) } };
    }
  });

  /* رقعة معالَجة من فريم واحد، بتتغطى على كل الفريمات */
  async function makePatch(file, rect, mode, strength) {
    const v = await videoEl(file);
    await seek(v, (v.duration || 1) * 0.5);
    const c = document.createElement('canvas');
    c.width = v.videoWidth; c.height = v.videoHeight;
    c.getContext('2d').drawImage(v, 0, 0);
    URL.revokeObjectURL(v.src);
    const bm = await createImageBitmap(c);
    const r = await call('img.unmark', { bitmap: bm, rect, mode, strength, mime: 'image/png' }, [bm]);
    const blob = new Blob([r.buf], { type: 'image/png' });
    const patched = await createImageBitmap(blob);
    const W = c.width, H = c.height;
    const dx = Math.round(rect.x * W), dy = Math.round(rect.y * H);
    const w = Math.round(rect.w * W), h = Math.round(rect.h * H);
    const cut = document.createElement('canvas');
    cut.width = w; cut.height = h;
    cut.getContext('2d').drawImage(patched, dx, dy, w, h, 0, 0, w, h);
    return { canvas: cut, dx, dy, w, h };
  }

  /* ============ صوت ============ */
  add({
    id: 'aud-trim', cat: 'audio', ar: 'قص ودمج صوت', ico: '✂',
    d: 'قص من غير ما تعيد الترميز، ودمج أكتر من ملف بتلاشي ناعم.',
    hint: 'المخرج WAV بجودة CD (16-bit) — يفتح في أي برنامج مونتاج بدون خسارة.',
    inputs: [
      { k: 'files', t: 'audioFiles', label: 'ملفات الصوت (بالترتيب)' },
      { k: 'start', t: 'number', label: 'من ثانية', val: 0, min: 0, max: 3600, step: 0.1 },
      { k: 'end', t: 'number', label: 'لثانية (0 = الآخر)', val: 0, min: 0, max: 3600, step: 0.1 },
      { k: 'xfade', t: 'range', label: 'تلاشي بين الملفات (ms)', min: 0, max: 2000, val: 300, step: 50 },
    ],
    async run(ctx) {
      const list = ctx.files.files || [];
      if (!list.length) throw new Error('ارفع ملف صوت واحد على الأقل.');
      const items = [];
      for (let i = 0; i < list.length; i++) {
        ctx.progress(0.05 + 0.3 * (i / list.length), `فك ${list[i].name}`);
        const a = await decodeAudio(list[i]);
        items.push({ channels: a.channels, sr: a.sr });
      }
      let ch, sr;
      if (items.length === 1) {
        const a = items[0];
        const r = await call('aud.process', {
          channels: a.channels, sr: a.sr,
          ops: { start: +ctx.opts.start || 0, end: +ctx.opts.end || null }
        }, a.channels.map(c => c.buffer), ctx.progress);
        return finishAudio(r, 'warsha-audio-trim.wav');
      }
      const r = await call('aud.merge', { items, crossfadeMs: +ctx.opts.xfade || 0 }, items.flatMap(i => i.channels.map(c => c.buffer)), ctx.progress);
      return finishAudio(r, 'warsha-audio-merged.wav');
    }
  });
  async function finishAudio(r, name) {
    const sr = r.info.sr, chN = r.info.ch;
    const f32 = new Float32Array(r.buf);
    const per = f32.length / chN;
    const channels = [];
    for (let c = 0; c < chN; c++) channels.push(f32.subarray(c * per, (c + 1) * per));
    const w = await call('aud.wav', { channels, sr }, channels.map(c => c.buffer));
    return { blob: new Blob([w.buf], { type: 'audio/wav' }), name, info: { ...w.info, ...r.info } };
  }

  add({
    id: 'aud-convert', cat: 'audio', ar: 'تحويل صيغة صوت', ico: '⇄',
    d: 'أي صوت المتصفح بيفكّه (MP3 · WAV · M4A · OGG · Opus) → WAV أو MP3.',
    hint: 'WAV بدون فقد. MP3 بترميز حقيقي (lame) جوّه التطبيق — ١٢٨ لـ٣٢٠ كيلوبت.',
    inputs: [
      { k: 'file', t: 'audio', label: 'الملف الصوتي' },
      { k: 'fmt', t: 'select', label: 'إلى', opts: [['wav', 'WAV'], ['mp3', 'MP3']], val: 'mp3' },
      { k: 'kbps', t: 'select', label: 'جودة MP3', opts: [['128', '١٢٨'], ['192', '١٩٢'], ['320', '٣٢٠']], val: '192' },
    ],
    async run(ctx) {
      const a = await decodeAudio(ctx.files.file);
      if (ctx.opts.fmt === 'wav') {
        const r = await call('aud.wav', { channels: a.channels, sr: a.sr }, a.channels.map(c => c.buffer), ctx.progress);
        return { blob: new Blob([r.buf], { type: 'audio/wav' }), name: 'warsha-audio.wav', info: r.info };
      }
      const r = await call('aud.mp3', { channels: a.channels, sr: a.sr, kbps: +ctx.opts.kbps || 192 }, a.channels.map(c => c.buffer), ctx.progress);
      return { blob: new Blob([r.buf], { type: 'audio/mpeg' }), name: 'warsha-audio.mp3', info: r.info };
    }
  });

  add({
    id: 'aud-normalize', cat: 'audio', ar: 'تطبيع ورفع الصوت', ico: '⇕',
    d: 'بيوحّد مستوى الصوت (Peak أو RMS) ويضيف ليمتر ناعم عشان مفيش تقطيع.',
    hint: 'ده تطبيع حقيقي بالقياس على العينات، مش مجرد زيادة فوليوم عشوائية. الـRMS أقرب لإحساس الأذن، والـPeak بيحمي من التشويه.',
    inputs: [
      { k: 'file', t: 'audio', label: 'الملف' },
      { k: 'mode', t: 'select', label: 'المعيار', opts: [['peak', 'أعلى نقطة (Peak)'], ['rms', 'متوسط الإحساس (RMS)']], val: 'peak' },
      { k: 'targetDb', t: 'range', label: 'المستوى المستهدف (dB)', min: -24, max: -0.5, val: -1, step: 0.5 },
      { k: 'gainDb', t: 'range', label: 'زيادة إضافية (dB)', min: -12, max: 12, val: 0, step: 1 },
    ],
    async run(ctx) {
      const a = await decodeAudio(ctx.files.file);
      const r = await call('aud.process', {
        channels: a.channels, sr: a.sr,
        ops: { normalize: { mode: ctx.opts.mode, targetDb: +ctx.opts.targetDb }, gainDb: +ctx.opts.gainDb || 0 }
      }, a.channels.map(c => c.buffer), ctx.progress);
      return finishAudio(r, 'warsha-normalized.wav');
    }
  });

  add({
    id: 'aud-denoise', cat: 'audio', ar: 'تنقية ضوضاء (بوابة طيفية)', ico: '◌',
    d: 'بوابة طيفية حقيقية (FFT): بتقدّر أرضية الضوضاء في كل تردد وبتشيلها، مع الحفاظ على الكلام.',
    hint: 'البوابة الطيفية بتشيل الهسهسة والوش المستمر (مروحة، تكييف، هُم). ضوضاء متغيّرة أو كلام فوق كلام محتاجة موديل عزل — موجود في استوديو الصوت و«الجردة».',
    inputs: [
      { k: 'file', t: 'audio', label: 'الملف (صوت أو فيديو)' },
      { k: 'strength', t: 'range', label: 'قوة التنقية', min: 10, max: 100, val: 60, step: 10 },
      { k: 'highpass', t: 'range', label: 'قطع الترددات الواطية (Hz)', min: 0, max: 200, val: 80, step: 10 },
      { k: 'fade', t: 'range', label: 'تلاشي داخل/خارج (ms)', min: 0, max: 1000, val: 0, step: 50 },
    ],
    async run(ctx) {
      const a = await decodeAudio(ctx.files.file);
      const r = await call('aud.process', {
        channels: a.channels, sr: a.sr,
        ops: {
          gate: { strength: (+ctx.opts.strength || 60) / 100, floorDb: -25 },
          highpass: +ctx.opts.highpass || 0,
          fadeInMs: +ctx.opts.fade || 0, fadeOutMs: +ctx.opts.fade || 0
        }
      }, a.channels.map(c => c.buffer), ctx.progress);
      return finishAudio(r, 'warsha-denoised.wav');
    }
  });

  /* ============ صور: تفريغ الخلفية والتكبير (عادي + ذكي) ============ */
  add({
    id: 'img-bg', cat: 'image', ar: 'تفريغ الخلفية', ico: '▣',
    d: 'بتشيل الخلفية من الصورة وتطلّع PNG شفاف.',
    hint: 'العادي: بياخد لون الحواف ويفرّغ المتصل بيه (ممتاز على خلفية سادة/استوديو). الذكي: موديل MODNet بيفصل الشخص/العنصر عن أي خلفية — أول مرة بينزّل ٦.٦ ميجا وبعدها بيشتغل أوفلاين.',
    modes: ['normal', 'ai'],
    ai: { model: 'bg' },
    inputs: [
      { k: 'file', t: 'image', label: 'الصورة' },
      { k: 'tol', t: 'range', label: 'حساسية التفريغ (للعادي)', min: 20, max: 160, val: 60, step: 5 },
      { k: 'feather', t: 'range', label: 'نعومة الحواف', min: 0, max: 4, val: 2, step: 1 },
    ],
    async run(ctx) {
      const bm = await bitmap(ctx.files.file);
      if (ctx.mode === 'ai') {
        const m = await T.AI.bgRemove(bm, ctx.progress);
        const mask = m.data instanceof Uint8ClampedArray ? new Uint8Array(m.data.buffer) : m.data;
        const r = await call('img.applyMask', { bitmap: bm, mask, maskW: m.width, maskH: m.height }, [bm, mask.buffer], ctx.progress);
        return { blob: new Blob([r.buf], { type: 'image/png' }), name: 'warsha-cutout-ai.png', info: { ...r.info, mode: 'ai', model: T.AI.MODELS.bg.id, mask: [m.width, m.height] } };
      }
      const r = await call('img.bgcut', { bitmap: bm, tol: +ctx.opts.tol || 60, feather: +ctx.opts.feather }, [bm], ctx.progress);
      return { blob: new Blob([r.buf], { type: 'image/png' }), name: 'warsha-cutout.png', info: { ...r.info, mode: 'normal' } };
    }
  });

  add({
    id: 'img-upscale', cat: 'image', ar: 'رفع جودة وتكبير', ico: '⤢',
    d: 'تكبير الصورة ×٢ أو ×٤ مع تحسين الحدّة.',
    hint: 'العادي: إعادة عيّنة عالية الجودة + unsharp mask (سريع وفوري). الذكي: موديل Swin2SR بيستعيد تفاصيل حقيقية ×٢ — أول مرة بينزّل ٧.١ ميجا.',
    modes: ['normal', 'ai'],
    ai: { model: 'up' },
    inputs: [
      { k: 'file', t: 'image', label: 'الصورة' },
      { k: 'factor', t: 'select', label: 'التكبير (للعادي)', opts: [['2', '×٢'], ['3', '×٣'], ['4', '×٤']], val: '2' },
      { k: 'sharp', t: 'range', label: 'الحدّة', min: 0, max: 100, val: 45, step: 5 },
    ],
    async run(ctx) {
      const bm = await bitmap(ctx.files.file);
      if (ctx.mode === 'ai') {
        const raw = await T.AI.upscale(bm, ctx.progress);
        const blob = await T.AI.rawToBlob(raw);
        return { blob, name: 'warsha-upscaled-ai.png', info: { mode: 'ai', model: T.AI.MODELS.up.id, w: raw.width, h: raw.height, from: [bm.width, bm.height], bytes: blob.size } };
      }
      const r = await call('img.upscale', { bitmap: bm, factor: +ctx.opts.factor || 2, sharp: (+ctx.opts.sharp || 45) / 100 }, [bm], ctx.progress);
      return { blob: new Blob([r.buf], { type: r.mime }), name: 'warsha-upscaled.png', info: { ...r.info, mode: 'normal' } };
    }
  });

  /* ============ نص وبيانات ============ */
  add({
    id: 'ocr', cat: 'editing', ar: 'قراءة نص من صورة (OCR)', ico: '❝',
    d: 'بيقرا النص من صورة ويطلّعه ملف نصي — عربي وإنجليزي.',
    hint: 'موديل Tesseract بيشتغل جوّه المتصفح. أول مرة بينزّل ~٦ ميجا (الموديل + بيانات اللغة) وبعدها بيتخزن. أفضل نتيجة مع صور نضيفة وإضاءة مستوية؛ الخطوط المزخرفة والأيدي مكتوبة بخط اليد أقل دقة.',
    modes: ['ai'],
    ai: { model: 'ocr' },
    inputs: [
      { k: 'file', t: 'image', label: 'الصورة' },
      { k: 'lang', t: 'select', label: 'اللغة', opts: [['ara+eng', 'عربي + إنجليزي'], ['ara', 'عربي'], ['eng', 'إنجليزي']], val: 'ara+eng' },
    ],
    async run(ctx) {
      const data = await T.AI.ocr(ctx.files.file, ctx.progress, ctx.opts.lang || 'ara+eng');
      const text = (data && data.text) ? data.text.trim() : '';
      if (!text) throw new Error('الموديل مقراش نص في الصورة دي — جرّب صورة أوضح أو قص الجزء اللي فيه الكلام.');
      const blob = new Blob([text], { type: 'text/plain' });
      return { blob, name: 'warsha-ocr.txt', text: true, info: { chars: text.length, words: (text.match(/\S+/g) || []).length, conf: Math.round((data.confidence || 0)), lang: ctx.opts.lang, model: T.AI.MODELS.ocr.id } };
    }
  });

  add({
    id: 'stt', cat: 'editing', ar: 'كلام لنص (تفريغ صوت)', ico: '❝',
    d: 'بيفرّغ الصوت أو الفيديو لنص مكتوب، مع توقيتات تتحول SRT.',
    hint: 'موديل Whisper tiny (٤١ ميجا) بيتحمّل أول مرة وبعدها بيشتغل أوفلاين. دقته معروفة: كويس مع كلام واضح، وأضعف مع لهجة قوية أو ضوضاء عالية — نضّف الصوت الأول لو تقدر.',
    modes: ['ai'],
    ai: { model: 'stt' },
    inputs: [
      { k: 'file', t: 'audio', label: 'الملف (صوت أو فيديو)' },
      { k: 'lang', t: 'select', label: 'اللغة', opts: [['ar', 'عربي'], ['en', 'إنجليزي'], ['', 'تلقائي']], val: 'ar' },
      { k: 'fmt', t: 'select', label: 'الناتج', opts: [['txt', 'نص عادي'], ['srt', 'SRT بتوقيتات']], val: 'txt' },
    ],
    async run(ctx) {
      const a = await decodeAudio(ctx.files.file);
      const mono = mixdown(a.channels);
      const out = await T.AI.transcribe(mono, a.sr, ctx.progress, ctx.opts.lang || undefined);
      const text = (out && out.text) ? out.text.trim() : '';
      if (!text) throw new Error('مفيش كلام اتفرّغ — اتأكد إن الملف فيه صوت واضح.');
      if (ctx.opts.fmt === 'srt') {
        const chunks = (out.chunks || []).filter(c => c.text && c.timestamp && c.timestamp[0] != null);
        const srt = chunks.length ? chunks.map((c, i) => `${i + 1}\n${srtTime(c.timestamp[0])} --> ${srtTime(c.timestamp[1] == null ? c.timestamp[0] + 2 : c.timestamp[1])}\n${c.text.trim()}\n`).join('\n') : `1\n00:00:00,000 --> 00:00:05,000\n${text}\n`;
        return { blob: new Blob([srt], { type: 'text/plain' }), name: 'warsha-transcript.srt', text: true, info: { cues: chunks.length, chars: text.length, model: T.AI.MODELS.stt.id } };
      }
      return { blob: new Blob([text], { type: 'text/plain' }), name: 'warsha-transcript.txt', text: true, info: { chars: text.length, words: (text.match(/\S+/g) || []).length, model: T.AI.MODELS.stt.id } };
    }
  });

  function channelsToF32(chs) {
    let n = 0; for (const c of chs) n += c.length;
    const out = new Float32Array(n); let o = 0;
    for (const c of chs) { out.set(c, o); o += c.length; }
    return out;
  }
  function mixdown(channels) {
    if (channels.length === 1) return channels[0];
    const n = channels[0].length;
    const out = new Float32Array(n);
    for (const c of channels) for (let i = 0; i < n; i++) out[i] += c[i] / channels.length;
    return out;
  }
  function srtTime(t) {
    const h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), s = Math.floor(t % 60), ms = Math.round((t - Math.floor(t)) * 1000);
    const p = (v, n) => String(v).padStart(n, '0');
    return `${p(h, 2)}:${p(m, 2)}:${p(s, 2)},${p(ms, 3)}`;
  }

  /* ليه أداة معيّنة بوضع واحد بس — سطر واحد بيظهر جوّه الأداة نفسها */
  const WHY = {
    'img-compress': 'ضغط = إعادة ترميز بإعدادات جودة؛ مفيش موديل بيختار أحسن منك — اللي بيحسّن التفاصيل هو «رفع الجودة» وله وضع ذكي.',
    'img-convert': 'تحويل صيغة = نفس البكسلات بترميز تاني. موديل هنا مش هيضيف حاجة.',
    'img-unmark': 'الترميم بموديل حقيقي (LaMa) ٢٠٧ ميجا تنزيل — مش معقول على الموبايل. البديل الشغال: تعبئة نسيجية PatchMatch من اللي حوالين العلامة، بدون موديل.',
    'img-base64': 'تحويل نصي بحت (نفس البايتات بترميز base64) — مفيش موديل.',
    'img-qr': 'توليد الكود رياضيات (Reed–Solomon) — الموديل مش هيزوّد حاجة.',
    'img-pdf': 'تجميع صفحات PDF؛ تقويم الميل وإصلاح الإضاءة حسابات هندسية مش موديل، فمفيش زرار ذكي وهمي.',
    'img-gif': 'ترميز GIF واختيار التوقيت قرارك انت، مش قرار موديل.',
    'vid-compress': 'ضغط = إعدادات ترميز (بت ريت/مقاس)؛ مفيش موديل بيختارها أحسن منك.',
    'vid-convert': 'تحويل حاوية وترميز — مفيش موديل بيعمل الحاجة دي.',
    'vid-audio': 'استخراج المسار الصوتي زي ما هو. فصل الغنا عن الكلام (Demucs) مئات الميجا ومش عملي في المتصفح.',
    'vid-gif': 'تحويل إطارات؛ اختيار اللحظة بيفضل بإيدك.',
    'vid-unmark': 'نفس سبب الصورة: موديل الترميم الحقيقي ٢٠٧ ميجا. التعبئة النسيجية بتتطبّق على كل فريم بدون موديل.',
    'aud-trim': 'قص ودمج بعينات — عملية حسابية بحتة، مفيش موديل.',
    'aud-convert': 'تحويل ترميز صوت — مفيش موديل بيعملها.',
    'aud-normalize': 'تطبيع المستوى بالقياس (Peak/RMS) — DSP دقيق، الموديل مش هيضيف دقة.',
    'aud-denoise': 'بوابة طيفية FFT بتشيل الضوضاء المستمرة بدون موديل؛ موديلات عزل الكلام في المتصفح لسه مش عملية على الموبايل.',
    'ocr': 'قراءة نص من صورة لازم موديل (Tesseract) — مفيش محرك بدون موديل بيقرا نص.',
    'stt': 'التفريغ لازم موديل (Whisper tiny). تعرّف الكلام المدمج في المتصفح بيشتغل من المايك لايف مش من ملف مرفوع، فمش بديل حقيقي.'
  };
  TOOLS.forEach(t => {
    if (!t.why) {
      const m = t.modes || ['normal'];
      if (m.length === 1) t.why = WHY[t.id] || 'مفيش موديل حقيقي في المتصفح بيعمل الحاجة دي.';
    }
  });

  T.TOOLS = TOOLS;
  T.CATS = CATS;
  T.helpers = { bitmap, bitmaps, decodeAudio, videoEl, seek, call, recMime, parseSrt, drawCaption, reencode, drawFit, finishAudio, mixdown, cropAround, channelsToF32 };
})();
