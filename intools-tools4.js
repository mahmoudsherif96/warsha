/* ================= ورشة — دفعة تالتة: صور · فيديو · صوت · نص ================= */
(function () {
  'use strict';
  const T = window.WarshaInTools;
  if (!T) return;
  const WH = T.helpers;
  const { bitmap, bitmaps, decodeAudio, videoEl, seek, call, recMime } = WH;
  const OUT = [];
  const add = t => { OUT.push(t); return t; };
  const EXT = m => m === 'image/png' ? 'png' : m === 'image/webp' ? 'webp' : 'jpg';

  /* ---------- صور ---------- */
  add({
    id: 'img-crop-aspect', cat: 'image', ar: 'قص بنسبة جاهزة', ico: '◫',
    d: 'قص من النص بنسبة ١:١ · ٤:٥ · ٩:١٦ · ١٦:٩ — للمنشورات والريلز.',
    hint: 'القص من النص دائمًا (مش بيمطّ الصورة). الوضع الذكي بيوسّط على الوش/العنصر.',
    modes: ['normal', 'ai'],
    ai: { model: 'bg' },
    inputs: [
      { k: 'file', t: 'image', label: 'الصورة' },
      { k: 'ratio', t: 'select', label: 'النسبة', opts: [['1', '١:١ مربع'], ['0.8', '٤:٥ بورتريه'], ['0.5625', '٩:١٦ ريلز'], ['1.7778', '١٦:٩ عريض'], ['0.75', '٣:٤']], val: '1' },
      { k: 'outW', t: 'number', label: 'عرض الناتج (0 = زي القص)', val: 1080, min: 0, max: 4000 },
    ],
    async run(ctx) {
      const bm = await bitmap(ctx.files.file);
      const asp = +ctx.opts.ratio || 1;
      let crop;
      if (ctx.mode === 'ai') {
        const sb = await T.AI.subjectBox(bm, ctx.progress);
        const aN = Math.max(0.05, asp * bm.height / bm.width);
        let cw = Math.min(1, Math.max(sb.box.w, sb.box.h * aN) * 1.08);
        let ch = cw / aN;
        if (ch > 1) { ch = 1; cw = Math.min(1, ch * aN); }
        const cx = sb.empty ? 0.5 : sb.box.x + sb.box.w / 2, cy = sb.empty ? 0.5 : sb.box.y + sb.box.h / 2;
        crop = { x: Math.min(1 - cw, Math.max(0, cx - cw / 2)), y: Math.min(1 - ch, Math.max(0, cy - ch / 2)), w: cw, h: ch };
      } else {
        const aN = Math.max(0.05, asp * bm.height / bm.width);
        let cw = 1, ch = cw / aN;
        if (ch > 1) { ch = 1; cw = Math.min(1, ch * aN); }
        crop = { x: (1 - cw) / 2, y: (1 - ch) / 2, w: cw, h: ch };
      }
      const r = await call('img.transform', { bitmap: bm, crop, outW: +ctx.opts.outW || 0, mime: 'image/jpeg', quality: 0.92 }, [bm], ctx.progress);
      return { blob: new Blob([r.buf], { type: r.mime }), name: 'warsha-crop.jpg', info: { ...r.info, mode: ctx.mode, ratio: asp } };
    }
  });

  add({
    id: 'img-rotate-flip', cat: 'image', ar: 'تدوير وقلب سريع', ico: '⟲',
    d: '٩٠ يمين/شمال · ١٨٠ · قلب أفقي/رأسي — بضغطة.',
    hint: 'مفيش فقد في الجودة (PNG) لأن التدوير ٩٠ بيتنفّذ بدقة البكسل.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'image', label: 'الصورة' },
      { k: 'op', t: 'select', label: 'العملية', opts: [['90', 'تدوير ٩٠°'], ['180', 'تدوير ١٨٠°'], ['270', 'تدوير ٢٧٠°'], ['fliph', 'قلب أفقي'], ['flipv', 'قلب رأسي']], val: '90' },
    ],
    async run(ctx) {
      const bm = await bitmap(ctx.files.file);
      const op = ctx.opts.op;
      const flip = op === 'fliph' || op === 'flipv';
      const W = flip ? bm.width : (op === '180' ? bm.width : bm.height);
      const Hh = flip ? bm.height : (op === '180' ? bm.height : bm.width);
      const c = document.createElement('canvas');
      c.width = W; c.height = Hh;
      const x = c.getContext('2d');
      x.save();
      if (op === '90') { x.translate(W, 0); x.rotate(Math.PI / 2); }
      else if (op === '180') { x.translate(W, Hh); x.rotate(Math.PI); }
      else if (op === '270') { x.translate(0, Hh); x.rotate(-Math.PI / 2); }
      else if (op === 'fliph') { x.translate(W, 0); x.scale(-1, 1); }
      else { x.translate(0, Hh); x.scale(1, -1); }
      x.drawImage(bm, 0, 0);
      x.restore();
      ctx.progress(0.9, 'ترميز');
      const blob = await new Promise(r => c.toBlob(r, 'image/png'));
      return { blob, name: 'warsha-rotated.png', info: { w: W, h: Hh, op, bytes: blob.size } };
    }
  });

  add({
    id: 'img-text', cat: 'image', ar: 'نص على الصورة', ico: 'T',
    d: 'عنوان أو سطر فوق الصورة — بخط كبير ولون وخلفية نص شفافة.',
    hint: 'الخط العربي مضمّن في التطبيق (تجوال). النص بيتحرق في الصورة.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'image', label: 'الصورة' },
      { k: 'text', t: 'text', label: 'النص', val: 'ورشة' },
      { k: 'pos', t: 'select', label: 'المكان', opts: [['bottom', 'تحت'], ['top', 'فوق'], ['center', 'النص']], val: 'bottom' },
      { k: 'size', t: 'range', label: 'حجم الخط (% من العرض)', min: 3, max: 18, val: 7, step: 1 },
      { k: 'color', t: 'color', label: 'لون النص', val: '#ffffff' },
      { k: 'plate', t: 'select', label: 'خلفية النص', opts: [['1', 'شريط غامق'], ['0', 'من غير']], val: '1' },
    ],
    async run(ctx) {
      const bm = await bitmap(ctx.files.file);
      const W = bm.width, Hh = bm.height;
      const c = document.createElement('canvas');
      c.width = W; c.height = Hh;
      const x = c.getContext('2d');
      x.drawImage(bm, 0, 0);
      const size = Math.round(W * (+ctx.opts.size || 7) / 100);
      x.font = `800 ${size}px Tajawal, Arial, sans-serif`;
      x.textAlign = 'center'; x.direction = 'rtl'; x.textBaseline = 'middle';
      const words = String(ctx.opts.text || '').split(/\s+/);
      let line = '', lines = [];
      for (const w of words) {
        const t2 = line ? line + ' ' + w : w;
        if (x.measureText(t2).width > W * 0.86 && line) { lines.push(line); line = w; } else line = t2;
      }
      if (line) lines.push(line);
      const lh = size * 1.25;
      const blockH = lines.length * lh;
      const cy = ctx.opts.pos === 'top' ? blockH / 2 + Hh * 0.06 : ctx.opts.pos === 'center' ? Hh / 2 : Hh - blockH / 2 - Hh * 0.06;
      if (ctx.opts.plate === '1') {
        x.fillStyle = 'rgba(0,0,0,.45)';
        x.fillRect(0, cy - blockH / 2 - size * 0.35, W, blockH + size * 0.7);
      }
      x.fillStyle = ctx.opts.color || '#fff';
      lines.forEach((ln, i) => x.fillText(ln, W / 2, cy - blockH / 2 + lh / 2 + i * lh));
      ctx.progress(0.9, 'ترميز');
      const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.92));
      return { blob, name: 'warsha-text.jpg', info: { w: W, h: Hh, lines: lines.length, size, bytes: blob.size } };
    }
  });

  add({
    id: 'img-meme', cat: 'image', ar: 'ميم (نص فوق وتحت)', ico: '☺',
    d: 'سطر فوق وسطر تحت بخط أبيض عريض بحدود سودا — ستايل الميمز.',
    hint: 'بيشتغل بأي مقاس. لو مفيش سطر تحت، بيتكتب اللي فوق بس.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'image', label: 'الصورة' },
      { k: 'top', t: 'text', label: 'فوق', val: 'لما تلاقي أداة مجانية' },
      { k: 'bottom', t: 'text', label: 'تحت', val: 'تعمل كل حاجة لوحدها' },
    ],
    async run(ctx) {
      const bm = await bitmap(ctx.files.file);
      const W = bm.width, Hh = bm.height;
      const c = document.createElement('canvas');
      c.width = W; c.height = Hh;
      const x = c.getContext('2d');
      x.drawImage(bm, 0, 0);
      const draw = (txt, top) => {
        if (!txt) return;
        let size = Math.round(Hh * 0.09);
        x.font = `900 ${size}px Impact, "Arial Black", Tajawal, sans-serif`;
        const words = String(txt).split(/\s+/);
        let line = '', lines = [];
        for (const w of words) {
          const t2 = line ? line + ' ' + w : w;
          if (x.measureText(t2).width > W * 0.9 && line) { lines.push(line); line = w; } else line = t2;
        }
        if (line) lines.push(line);
        x.textAlign = 'center'; x.textBaseline = 'top'; x.direction = 'rtl';
        x.lineWidth = Math.max(3, size * 0.1); x.strokeStyle = '#000'; x.fillStyle = '#fff'; x.lineJoin = 'round';
        lines.forEach((ln, i) => {
          const y = top ? Hh * 0.02 + i * size * 1.1 : Hh - (lines.length - i) * size * 1.1 - Hh * 0.02;
          x.strokeText(ln, W / 2, y);
          x.fillText(ln, W / 2, y);
        });
      };
      draw(ctx.opts.top, true);
      draw(ctx.opts.bottom, false);
      ctx.progress(0.9, 'ترميز');
      const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.92));
      return { blob, name: 'warsha-meme.jpg', info: { w: W, h: Hh, bytes: blob.size } };
    }
  });

  add({
    id: 'img-thumbs', cat: 'image', ar: 'صور مصغّرة دفعة', ico: '⊞',
    d: 'بيصغّر مجموعة صور لمقاس واحد ويسلّمهم ZIP.',
    hint: 'بيحافظ على النسبة وبيقصّ للمربع لو طلبت. ZIP بدون ضغط.',
    modes: ['normal'],
    inputs: [
      { k: 'files', t: 'images', label: 'الصور' },
      { k: 'size', t: 'select', label: 'المقاس', opts: [['256', '256'], ['512', '512'], ['1080', '1080']], val: '512' },
      { k: 'square', t: 'select', label: 'الشكل', opts: [['1', 'مربع (قص)'], ['0', 'زي النسبة']], val: '1' },
    ],
    async run(ctx) {
      const list = ctx.files.files || [];
      if (!list.length) throw new Error('اختار صور.');
      const S = +ctx.opts.size || 512;
      const items = [];
      for (let i = 0; i < list.length; i++) {
        ctx.progress(0.05 + 0.85 * (i / list.length), `صورة ${i + 1}/${list.length}`);
        const bm = await bitmap(list[i]);
        const sq = ctx.opts.square === '1';
        const W = sq ? S : Math.round(S), Hh = sq ? S : Math.round(bm.height * S / bm.width);
        const c = document.createElement('canvas');
        c.width = W; c.height = Hh;
        const x = c.getContext('2d');
        if (sq) {
          const s = Math.max(W / bm.width, Hh / bm.height);
          x.drawImage(bm, (W - bm.width * s) / 2, (Hh - bm.height * s) / 2, bm.width * s, bm.height * s);
        } else x.drawImage(bm, 0, 0, W, Hh);
        const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.85));
        items.push({ name: (list[i].name || 'img').replace(/\.[^.]+$/, '') + '-' + W + '.jpg', bytes: new Uint8Array(await blob.arrayBuffer()) });
      }
      const z = await call('zip.make', { items }, [], ctx.progress);
      return { blob: new Blob([z.buf], { type: 'application/zip' }), name: 'warsha-thumbs.zip', info: { files: items.length, size: S, bytes: z.info.bytes } };
    }
  });

  /* ---------- فيديو ---------- */
  add({
    id: 'vid-trim', cat: 'video', ar: 'قص مقطع (Trim)', ico: '✂',
    d: 'حدّد من ثانية لثانية وصدّر الجزء ده لوحده.',
    hint: 'إعادة ترميز WebM. التقدّم بيبان لحظة بلحظة.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'video', label: 'الفيديو' },
      { k: 'start', t: 'number', label: 'من (ثانية)', val: 0, min: 0, max: 3600, step: 0.5 },
      { k: 'end', t: 'number', label: 'لـ (ثانية، 0 = الآخر)', val: 0, min: 0, max: 3600, step: 0.5 },
    ],
    async run(ctx) {
      const f = ctx.files.file;
      const v = await videoEl(f);
      const W = v.videoWidth, Hh = v.videoHeight, dur = v.duration;
      URL.revokeObjectURL(v.src);
      const s0 = +ctx.opts.start || 0, e0 = +ctx.opts.end || dur;
      if (e0 <= s0) throw new Error('نهاية القص لازم تكون بعد بدايته.');
      const mime = recMime('webm');
      const r = await WH.reencode(ctx, { file: f, W, H: Hh, fps: 30, mime, vbps: 3000000, tStart: s0, tEnd: Math.min(e0, dur), draw: WH.drawFit('stretch'), label: 'قص' });
      return { blob: r.blob, name: 'warsha-trim.webm', info: { ...r.info, from: s0, to: Math.min(e0, dur) } };
    }
  });

  add({
    id: 'vid-crop', cat: 'video', ar: 'قص أطراف الفيديو', ico: '⬚',
    d: 'بيقص جزء من الصورة (مش بيغيّر النسبة) — زي ما تقص صورة.',
    hint: 'القص بنسب (٠ لـ١). المخرج WebM بنفس معدل الفريمات.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'video', label: 'الفيديو' },
      { k: 'crop', t: 'crop', label: 'المنطقة' },
    ],
    async run(ctx) {
      const f = ctx.files.file;
      const v = await videoEl(f);
      const vw = v.videoWidth, vh = v.videoHeight;
      URL.revokeObjectURL(v.src);
      const cr = ctx.opts.crop || { x: 0.1, y: 0.1, w: 0.8, h: 0.8 };
      const cw = Math.max(0.05, Math.min(1 - cr.x, cr.w)) * vw;
      const chh = Math.max(0.05, Math.min(1 - cr.y, cr.h)) * vh;
      const W = Math.round(cw / 2) * 2, Hh = Math.round(chh / 2) * 2;
      const mime = recMime('webm');
      const draw = (x, vid) => {
        x.drawImage(vid, cr.x * vw, cr.y * vh, cw, chh, 0, 0, W, Hh);
      };
      const r = await WH.reencode(ctx, { file: f, W, H: Hh, fps: 30, mime, vbps: 3000000, draw, label: 'قص أطراف' });
      return { blob: r.blob, name: 'warsha-cropped.webm', info: { ...r.info, crop: cr } };
    }
  });

  add({
    id: 'vid-text', cat: 'video', ar: 'نص على الفيديو', ico: 'T',
    d: 'سطر ثابت فوق الفيديو — عنوان أو حقوق أو اسم.',
    hint: 'بيتحرق في الصورة، فيبان في أي مشغّل. الوضع الذكي بيحط النص في أقل منطقة فيها وش.',
    modes: ['normal', 'ai'],
    ai: { model: 'bg' },
    inputs: [
      { k: 'file', t: 'video', label: 'الفيديو' },
      { k: 'text', t: 'text', label: 'النص', val: 'ورشة' },
      { k: 'pos', t: 'select', label: 'المكان', opts: [['bottom', 'تحت'], ['top', 'فوق']], val: 'bottom' },
      { k: 'size', t: 'range', label: 'حجم الخط (% من الارتفاع)', min: 3, max: 12, val: 6, step: 1 },
    ],
    async run(ctx) {
      const f = ctx.files.file;
      const v = await videoEl(f);
      const vw = v.videoWidth, vh = v.videoHeight;
      URL.revokeObjectURL(v.src);
      let pos = ctx.opts.pos;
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
        const topCov = T.AI.coverageIn(sb.mask, 0, 0, 1, 0.25);
        const botCov = T.AI.coverageIn(sb.mask, 0, 0.75, 1, 0.25);
        pos = topCov <= botCov ? 'top' : 'bottom';
        extra = { placedAt: pos, topCoverage: +(topCov * 100).toFixed(1), bottomCoverage: +(botCov * 100).toFixed(1) };
      }
      const mime = recMime('webm');
      const draw = (x, vid) => {
        x.drawImage(vid, 0, 0, vw, vh);
        WH.drawCaption(x, ctx.opts.text || '', vw, vh, { size: (+ctx.opts.size || 6) / 100 });
      };
      const r = await WH.reencode(ctx, { file: f, W: vw, H: vh, fps: 30, mime, vbps: 3000000, draw, label: 'نص على الفيديو' });
      return { blob: r.blob, name: 'warsha-texted.webm', info: { ...r.info, mode: ctx.mode, ...extra } };
    }
  });

  add({
    id: 'vid-aspect', cat: 'video', ar: 'تغيير نسبة الفيديو', ico: '▭',
    d: '١٦:٩ → ٩:١٦ للريلز، بخلفية معمولة من الفيديو نفسه (blur) بدل الحواف السودا.',
    hint: 'الفيديو الأصلي بيبان كامل في النص، والخلفية نسخة مكبّرة ومعمّاة منه.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'video', label: 'الفيديو' },
      { k: 'to', t: 'select', label: 'إلى', opts: [['9:16', '٩:١٦ ريلز'], ['1:1', 'مربع'], ['16:9', '١٦:٩'], ['4:5', '٤:٥']], val: '9:16' },
    ],
    async run(ctx) {
      const f = ctx.files.file;
      const v = await videoEl(f);
      const vw = v.videoWidth, vh = v.videoHeight;
      URL.revokeObjectURL(v.src);
      const [a, b] = (ctx.opts.to || '9:16').split(':').map(Number);
      const asp = a / b;
      const base = 720;
      const W = asp >= 1 ? base : Math.round(base * asp / 2) * 2;
      const Hh = asp >= 1 ? Math.round(base / asp / 2) * 2 : base;
      const mime = recMime('webm');
      const draw = (x, vid) => {
        // خلفية: نسخة مغطّية + تمويه
        const s = Math.max(W / vw, Hh / vh);
        x.filter = 'blur(18px) brightness(0.6)';
        x.drawImage(vid, (W - vw * s) / 2, (Hh - vh * s) / 2, vw * s, vh * s);
        x.filter = 'none';
        // الفيديو كامل في النص
        const s2 = Math.min(W / vw, Hh / vh);
        x.drawImage(vid, (W - vw * s2) / 2, (Hh - vh * s2) / 2, vw * s2, vh * s2);
      };
      const r = await WH.reencode(ctx, { file: f, W, H: Hh, fps: 30, mime, vbps: 3000000, draw, label: 'نسبة' });
      return { blob: r.blob, name: 'warsha-aspect.webm', info: { ...r.info, to: ctx.opts.to } };
    }
  });

  /* ---------- صوت ---------- */
  async function wavOut(r, name, extra) {
    const sr = r.info.sr, chN = r.info.ch;
    const f32 = new Float32Array(r.buf);
    const per = f32.length / chN;
    const channels = [];
    for (let c = 0; c < chN; c++) channels.push(f32.subarray(c * per, (c + 1) * per));
    const w = await call('aud.wav', { channels, sr }, channels.map(c => c.buffer));
    return { blob: new Blob([w.buf], { type: 'audio/wav' }), name, info: { ...w.info, ...r.info, ...(extra || {}) } };
  }
  add({
    id: 'aud-gain', cat: 'audio', ar: 'فوليوم / خفض صوت', ico: '♫',
    d: 'رفع أو خفض مستوى الصوت بdB، مع ليمتر يمنع التقطيع.',
    hint: 'الزيادة بتتحسب على العينات، والليمتر بيمنع الكليب فوق 0dB.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'audio', label: 'الملف' },
      { k: 'db', t: 'range', label: 'التغيير (dB)', min: -24, max: 18, val: 6, step: 1 },
    ],
    async run(ctx) {
      const a = await decodeAudio(ctx.files.file);
      const r = await call('aud.process', { channels: a.channels, sr: a.sr, ops: { gainDb: +ctx.opts.db || 0, normalize: { mode: 'peak', targetDb: -0.5 } } }, a.channels.map(c => c.buffer), ctx.progress);
      return wavOut(r, 'warsha-gain.wav', { gainDb: +ctx.opts.db });
    }
  });

  add({
    id: 'aud-reverse', cat: 'audio', ar: 'عكس الصوت', ico: '⇄',
    d: 'بيقلب الصوت من آخره لأوله — مؤثر معروف في المونتاج.',
    hint: 'عكس مباشر للعينات — مفيش أي معالجة تانية.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'audio', label: 'الملف' },
    ],
    async run(ctx) {
      const a = await decodeAudio(ctx.files.file);
      const chs = a.channels.map(c => { const o = new Float32Array(c.length); for (let i = 0; i < c.length; i++) o[i] = c[c.length - 1 - i]; return o; });
      const w = await call('aud.wav', { channels: chs, sr: a.sr }, chs.map(c => c.buffer), ctx.progress);
      return { blob: new Blob([w.buf], { type: 'audio/wav' }), name: 'warsha-reversed.wav', info: { ...w.info, srcDur: +a.dur.toFixed(2) } };
    }
  });

  add({
    id: 'aud-silence', cat: 'audio', ar: 'قص السكوت', ico: '◫',
    d: 'بيشيل السكوت من أول وآخر الملف — بيخلي الصوت يبدأ فورًا.',
    hint: 'بيشيل السكوت من الأطراف بس (مش اللي في النص). الحد الافتراضي −45dB.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'audio', label: 'الملف' },
      { k: 'thr', t: 'range', label: 'حد السكوت (dB)', min: -60, max: -20, val: -45, step: 1 },
    ],
    async run(ctx) {
      const a = await decodeAudio(ctx.files.file);
      const ch0 = a.channels[0];
      const thr = Math.pow(10, (+ctx.opts.thr || -45) / 20);
      let s = 0, e = ch0.length - 1;
      while (s < ch0.length && Math.abs(ch0[s]) < thr) s++;
      while (e > s && Math.abs(ch0[e]) < thr) e--;
      if (e - s < 10) throw new Error('الملف كله سكوت أو صوته واطي جدًا — جرّب حد أقل.');
      const pad = Math.round(a.sr * 0.05);
      const s2 = Math.max(0, s - pad), e2 = Math.min(ch0.length, e + pad);
      const chs = a.channels.map(c => c.slice(s2, e2));
      const w = await call('aud.wav', { channels: chs, sr: a.sr }, chs.map(c => c.buffer), ctx.progress);
      return { blob: new Blob([w.buf], { type: 'audio/wav' }), name: 'warsha-trimmed.wav', info: { ...w.info, cutStart: +(s2 / a.sr).toFixed(2), cutEnd: +((ch0.length - e2) / a.sr).toFixed(2) } };
    }
  });

  add({
    id: 'aud-mix', cat: 'audio', ar: 'خلط مقطوعتين', ico: '⊕',
    d: 'بيخلط صوتين (كلام + موسيقى) بمستوى لكل واحد.',
    hint: 'الخلط بيشتغل على نفس معدل العيّنة. المدة = الأطول، والقصير بيكمّل سكوت.',
    modes: ['normal'],
    inputs: [
      { k: 'first', t: 'audio', label: 'الأول (كلام)' },
      { k: 'second', t: 'audio', label: 'التاني (موسيقى)' },
      { k: 'mix', t: 'range', label: 'مستوى التاني (%)', min: 10, max: 100, val: 35, step: 5 },
    ],
    async run(ctx) {
      const A = await decodeAudio(ctx.files.first);
      const B = await decodeAudio(ctx.files.second);
      const sr = A.sr;
      const n = Math.max(A.channels[0].length, Math.round(B.channels[0].length * sr / B.sr));
      const lvl = (+ctx.opts.mix || 35) / 100;
      const out = [];
      const chN = Math.max(A.channels.length, B.channels.length);
      for (let c = 0; c < chN; c++) {
        const o = new Float32Array(n);
        const ca = A.channels[Math.min(c, A.channels.length - 1)];
        const cb = B.channels[Math.min(c, B.channels.length - 1)];
        for (let i = 0; i < n; i++) {
          const va = i < ca.length ? ca[i] : 0;
          const j = Math.floor(i * B.sr / sr);
          const vb = j < cb.length ? cb[j] : 0;
          o[i] = Math.max(-1, Math.min(1, va + vb * lvl));
        }
        out.push(o);
      }
      const w = await call('aud.wav', { channels: out, sr }, out.map(c => c.buffer), ctx.progress);
      return { blob: new Blob([w.buf], { type: 'audio/wav' }), name: 'warsha-mix.wav', info: { ...w.info, level: lvl } };
    }
  });

  /* ---------- نص ---------- */
  const T_ = (k, label, val) => ({ k, t: 'textarea', label, val: val || '' });
  add({
    id: 'txt-case', cat: 'editing', ar: 'حالة الحروف', ico: 'Aa',
    d: 'كبير · صغير · أول حرف كبير · عكس الحالة.',
    hint: 'بيشتغل على العربي والإنجليزي (العربي مالوش حالة، فبيتسيب زي ما هو).',
    modes: ['normal'],
    inputs: [T_('text', 'النص'), { k: 'mode', t: 'select', label: 'الوضع', opts: [['upper', 'ABC'], ['lower', 'abc'], ['title', 'أول حرف كبير'], ['toggle', 'عكس الحالة']], val: 'upper' }],
    async run(ctx) {
      const t = String(ctx.opts.text || '');
      const m = ctx.opts.mode;
      const out = m === 'upper' ? t.toUpperCase() : m === 'lower' ? t.toLowerCase()
        : m === 'title' ? t.replace(/\S+/g, w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
          : t.replace(/[a-zA-Z]/g, c => c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase());
      return { blob: new Blob([out], { type: 'text/plain' }), name: 'warsha-case.txt', text: true, info: { chars: out.length, mode: m } };
    }
  });

  add({
    id: 'txt-replace', cat: 'editing', ar: 'بحث واستبدال', ico: '⇄',
    d: 'استبدال بسيط أو بـRegex، مع عدّ النتايج.',
    hint: 'الـRegex بيفهم الصيغة القياسية (JavaScript). لو الصيغة غلط بيقولك.',
    modes: ['normal'],
    inputs: [T_('text', 'النص'), { k: 'find', t: 'text', label: 'دوّر على', val: '' }, { k: 'with', t: 'text', label: 'بدّل بـ', val: '' }, { k: 'regex', t: 'select', label: 'Regex', opts: [['0', 'بحث عادي'], ['1', 'Regex']], val: '0' }],
    async run(ctx) {
      const t = String(ctx.opts.text || '');
      const find = String(ctx.opts.find || '');
      if (!find) throw new Error('اكتب اللي بتدوّر عليه.');
      let out, count;
      if (ctx.opts.regex === '1') {
        let re;
        try { re = new RegExp(find, 'g'); } catch (e) { throw new Error('Regex غلط: ' + e.message); }
        count = (t.match(re) || []).length;
        out = t.replace(re, String(ctx.opts.with || ''));
      } else {
        count = t.split(find).length - 1;
        out = t.split(find).join(String(ctx.opts.with || ''));
      }
      return { blob: new Blob([out], { type: 'text/plain' }), name: 'warsha-replaced.txt', text: true, info: { matches: count, chars: out.length } };
    }
  });

  add({
    id: 'txt-lines', cat: 'editing', ar: 'تنظيم أسطر', ico: '≡',
    d: 'شيل المكرر · شيل الفراغات · رتّب أبجديًا · اعكس الترتيب.',
    hint: 'كل عملية على حدة. النتيجة نص جاهز للنسخ.',
    modes: ['normal'],
    inputs: [T_('text', 'الأسطر'), { k: 'op', t: 'select', label: 'العملية', opts: [['dedupe', 'شيل المكرر'], ['blank', 'شيل الأسطر الفاضية'], ['sort', 'رتّب أبجديًا'], ['reverse', 'اعكس'], ['trim', 'شيل المسافات الزايدة']], val: 'dedupe' }],
    async run(ctx) {
      let lines = String(ctx.opts.text || '').split(/\r?\n/);
      const before = lines.length;
      if (ctx.opts.op === 'dedupe') lines = [...new Set(lines)];
      else if (ctx.opts.op === 'blank') lines = lines.filter(l => l.trim());
      else if (ctx.opts.op === 'sort') lines = lines.slice().sort((a, b) => a.localeCompare(b, 'ar'));
      else if (ctx.opts.op === 'reverse') lines = lines.slice().reverse();
      else lines = lines.map(l => l.trim());
      const out = lines.join('\n');
      return { blob: new Blob([out], { type: 'text/plain' }), name: 'warsha-lines.txt', text: true, info: { before, after: lines.length, op: ctx.opts.op } };
    }
  });

  add({
    id: 'txt-color', cat: 'editing', ar: 'تحويل ألوان HEX/RGB/HSL', ico: '◕',
    d: 'أي لون بأي صيغة → الصيغ التانية + معاينة.',
    hint: 'HEX · RGB · HSL · CMYK تقريبي. الحسابات قياسية.',
    modes: ['normal'],
    inputs: [{ k: 'hex', t: 'text', label: 'اللون (HEX مثل #2fd07a)', val: '#2fd07a' }],
    async run(ctx) {
      let h = String(ctx.opts.hex || '').trim().replace('#', '');
      if (h.length === 3) h = h.split('').map(c => c + c).join('');
      if (!/^[0-9a-fA-F]{6}$/.test(h)) throw new Error('اكتب لون HEX صحيح (٦ خانات).');
      const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
      const rr = r / 255, gg = g / 255, bb = b / 255;
      const max = Math.max(rr, gg, bb), min = Math.min(rr, gg, bb);
      const l = (max + min) / 2;
      const s = max === min ? 0 : l > 0.5 ? (max - min) / (2 - max - min) : (max - min) / (max + min);
      let hh = 0;
      if (max !== min) {
        if (max === rr) hh = ((gg - bb) / (max - min)) % 6;
        else if (max === gg) hh = (bb - rr) / (max - min) + 2;
        else hh = (rr - gg) / (max - min) + 4;
        hh *= 60; if (hh < 0) hh += 360;
      }
      const k = 1 - Math.max(rr, gg, bb);
      const cmy = k === 1 ? [0, 0, 0, 100] : [(1 - rr - k) / (1 - k) * 100, (1 - gg - k) / (1 - k) * 100, (1 - bb - k) / (1 - k) * 100, k * 100];
      const out = [
        `HEX: #${h.toUpperCase()}`,
        `RGB: rgb(${r}, ${g}, ${b})`,
        `HSL: hsl(${Math.round(hh)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`,
        `CMYK: ${cmy.map(v => Math.round(v) + '%').join(' ')}`
      ].join('\n');
      return { blob: new Blob([out], { type: 'text/plain' }), name: 'warsha-color.txt', text: true, info: { hex: '#' + h, rgb: [r, g, b] } };
    }
  });

  add({
    id: 'txt-units', cat: 'editing', ar: 'مقاسات ووحدات ونِسب', ico: '⇹',
    d: 'px ↔ cm/mm/inch بمقاس DPI، وحساب نسبة الأبعاد.',
    hint: 'المعادلة: px = inch × DPI. الشاشات بتختلف، فـ٩٦ DPI هو الافتراضي.',
    modes: ['normal'],
    inputs: [
      { k: 'value', t: 'number', label: 'القيمة', val: 1080, min: 0, max: 100000, step: 1 },
      { k: 'from', t: 'select', label: 'من', opts: [['px', 'px'], ['cm', 'cm'], ['mm', 'mm'], ['in', 'inch']], val: 'px' },
      { k: 'dpi', t: 'number', label: 'DPI', val: 96, min: 36, max: 1200, step: 1 },
      { k: 'w', t: 'number', label: 'عرض (للنسبة)', val: 1080, min: 0, max: 100000, step: 1 },
      { k: 'h', t: 'number', label: 'ارتفاع (للنسبة)', val: 1920, min: 0, max: 100000, step: 1 },
    ],
    async run(ctx) {
      const v = +ctx.opts.value || 0, dpi = +ctx.opts.dpi || 96;
      const px = ctx.opts.from === 'px' ? v : ctx.opts.from === 'cm' ? v / 2.54 * dpi : ctx.opts.from === 'mm' ? v / 25.4 * dpi : v * dpi;
      const W = +ctx.opts.w || 0, Hh = +ctx.opts.h || 0;
      const g = (a, b) => { const d = (function f(x, y) { return y ? f(y, x % y) : x; })(Math.round(a), Math.round(b)); return d ? `${Math.round(a / d)}:${Math.round(b / d)}` : '—'; };
      const out = [
        `px: ${Math.round(px)}`,
        `cm: ${(px / dpi * 2.54).toFixed(2)}`,
        `mm: ${(px / dpi * 25.4).toFixed(1)}`,
        `inch: ${(px / dpi).toFixed(2)}`,
        `@${dpi} DPI`,
        W && Hh ? `النسبة ${W}×${Hh} = ${g(W, Hh)} (${(W / Hh).toFixed(3)})` : ''
      ].filter(Boolean).join('\n');
      return { blob: new Blob([out], { type: 'text/plain' }), name: 'warsha-units.txt', text: true, info: { px: Math.round(px), dpi, ratio: W && Hh ? g(W, Hh) : null } };
    }
  });

  add({
    id: 'txt-timecode', cat: 'editing', ar: 'تايم كود ↔ ثواني', ico: '⏱',
    d: 'تحويل 00:01:23.500 ↔ 83.5 ثانية، وبيحسب المدة الكلية.',
    hint: 'بياخد صيغتين: تايم كود أو ثواني. النتيجة في الصيغتين.',
    modes: ['normal'],
    inputs: [{ k: 'value', t: 'text', label: 'القيمة (00:01:23.5 أو 83.5)', val: '00:01:23.5' }],
    async run(ctx) {
      const v = String(ctx.opts.value || '').trim();
      let sec;
      if (v.includes(':')) {
        const parts = v.split(':').map(Number);
        if (parts.some(isNaN)) throw new Error('التايم كود مش مفهوم. مثال: 00:01:23.500');
        sec = parts.length === 3 ? parts[0] * 3600 + parts[1] * 60 + parts[2] : parts[0] * 60 + parts[1];
      } else {
        sec = parseFloat(v);
        if (isNaN(sec)) throw new Error('اكتب رقم ثواني أو تايم كود.');
      }
      const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = Math.floor(sec % 60), ms = Math.round((sec - Math.floor(sec)) * 1000);
      const p = (n, l) => String(n).padStart(l, '0');
      const tc = `${p(h, 2)}:${p(m, 2)}:${p(s, 2)}.${p(ms, 3)}`;
      const out = `تايم كود: ${tc}\nثواني: ${sec.toFixed(3)}\nإطارات @30fps: ${Math.round(sec * 30)}\nإطارات @24fps: ${Math.round(sec * 24)}`;
      return { blob: new Blob([out], { type: 'text/plain' }), name: 'warsha-timecode.txt', text: true, info: { seconds: sec, timecode: tc } };
    }
  });

  add({
    id: 'txt-password', cat: 'editing', ar: 'مولّد كلمات سر', ico: '⚿',
    d: 'كلمة سر قوية بعدد حروف ورموز تختارهم — من عشوائية المتصفح الآمنة.',
    hint: 'التوليد بيحصل على جهازك بـcrypto.getRandomValues — مفيش أي إرسال.',
    modes: ['normal'],
    inputs: [
      { k: 'len', t: 'range', label: 'الطول', min: 8, max: 64, val: 20, step: 1 },
      { k: 'symbols', t: 'select', label: 'رموز', opts: [['1', 'مع رموز'], ['0', 'حروف وأرقام بس']], val: '1' },
      { k: 'count', t: 'select', label: 'العدد', opts: [['1', '١'], ['5', '٥'], ['10', '١٠']], val: '1' },
    ],
    async run(ctx) {
      const len = +ctx.opts.len || 20;
      const chars = 'abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789' + (ctx.opts.symbols === '1' ? '!@#$%^&*-_=+?' : '');
      const n = +ctx.opts.count || 1;
      const list = [];
      for (let k = 0; k < n; k++) {
        const buf = new Uint32Array(len);
        crypto.getRandomValues(buf);
        let s = '';
        for (let i = 0; i < len; i++) s += chars[buf[i] % chars.length];
        list.push(s);
      }
      return { blob: new Blob([list.join('\n')], { type: 'text/plain' }), name: 'warsha-passwords.txt', text: true, info: { count: n, length: len } };
    }
  });

  add({
    id: 'txt-urlencode', cat: 'editing', ar: 'ترميز روابط', ico: '%',
    d: 'تحويل نص لصيغة آمنة في اللينك (URL encode) والعكس.',
    hint: 'بيستخدم encodeURIComponent — الصيغة القياسية للينكات.',
    modes: ['normal'],
    inputs: [T_('text', 'النص'), { k: 'mode', t: 'select', label: 'الاتجاه', opts: [['enc', 'ترميز'], ['dec', 'فك الترميز']], val: 'enc' }],
    async run(ctx) {
      const t = String(ctx.opts.text || '');
      if (!t) throw new Error('اكتب النص.');
      let out;
      try { out = ctx.opts.mode === 'dec' ? decodeURIComponent(t) : encodeURIComponent(t); }
      catch (e) { throw new Error('النص مش مرمّز صح.'); }
      return { blob: new Blob([out], { type: 'text/plain' }), name: 'warsha-url.txt', text: true, info: { chars: out.length, mode: ctx.opts.mode } };
    }
  });

  T.TOOLS.push(...OUT);
})();
