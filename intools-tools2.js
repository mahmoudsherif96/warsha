/* ================= ورشة — دفعة توسيع الأدوات (صور · فيديو · صوت · نص) ================= */
(function () {
  'use strict';
  const T = window.WarshaInTools;
  if (!T) return;
  const WH = T.helpers;
  const { bitmap, bitmaps, decodeAudio, videoEl, seek, call, recMime } = WH;
  const EXT = m => m === 'image/png' ? 'png' : m === 'image/webp' ? 'webp' : m === 'image/jpeg' ? 'jpg' : 'bin';
  const OUT = [];
  const add = t => { OUT.push(t); return t; };

  /* ============ صور ============ */
  add({
    id: 'img-adjust', cat: 'image', ar: 'ضبط سطوع وتباين وألوان', ico: '◐',
    d: 'سطوع · تباين · تشبّع · حرارة · جاما · حدة — كلهم في أداة واحدة.',
    hint: 'معالجة بكسل بكسل في المتصفح. القيم الافتراضية = الصورة زي ما هي.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'image', label: 'الصورة' },
      { k: 'brightness', t: 'range', label: 'السطوع', min: -60, max: 60, val: 0, step: 5 },
      { k: 'contrast', t: 'range', label: 'التباين', min: -60, max: 80, val: 0, step: 5 },
      { k: 'saturation', t: 'range', label: 'التشبّع', min: -100, max: 100, val: 0, step: 5 },
      { k: 'warmth', t: 'range', label: 'الحرارة', min: -100, max: 100, val: 0, step: 10 },
      { k: 'gamma', t: 'range', label: 'جاما', min: 50, max: 200, val: 100, step: 5 },
      { k: 'sharpness', t: 'range', label: 'الحدّة', min: 0, max: 100, val: 0, step: 10 },
      { k: 'mime', t: 'select', label: 'الصيغة', opts: [['image/png', 'PNG'], ['image/jpeg', 'JPG']], val: 'image/png' },
    ],
    async run(ctx) {
      const bm = await bitmap(ctx.files.file);
      const r = await call('img.adjust', {
        bitmap: bm, brightness: +ctx.opts.brightness, contrast: +ctx.opts.contrast, saturation: +ctx.opts.saturation,
        warmth: +ctx.opts.warmth, gamma: (+ctx.opts.gamma || 100) / 100, sharpness: +ctx.opts.sharpness, mime: ctx.opts.mime
      }, [bm], ctx.progress);
      return { blob: new Blob([r.buf], { type: r.mime }), name: 'warsha-adjusted.' + EXT(r.mime), info: r.info };
    }
  });

  add({
    id: 'img-colormode', cat: 'image', ar: 'رمادي · سيبيا · عكسي', ico: '◑',
    d: 'أوضاع لون جاهزة بضغطة.',
    hint: 'تحويل لوني مباشر على البكسلات — بدون موديل.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'image', label: 'الصورة' },
      { k: 'mode', t: 'select', label: 'الوضع', opts: [['gray', 'رمادي'], ['sepia', 'سيبيا'], ['invert', 'عكسي (نيجاتيف)']], val: 'gray' },
      { k: 'mime', t: 'select', label: 'الصيغة', opts: [['image/png', 'PNG'], ['image/jpeg', 'JPG']], val: 'image/png' },
    ],
    async run(ctx) {
      const bm = await bitmap(ctx.files.file);
      const r = await call('img.adjust', { bitmap: bm, mode: ctx.opts.mode, mime: ctx.opts.mime }, [bm], ctx.progress);
      return { blob: new Blob([r.buf], { type: r.mime }), name: 'warsha-' + ctx.opts.mode + '.' + EXT(r.mime), info: r.info };
    }
  });

  add({
    id: 'img-blur', cat: 'image', ar: 'تمويه كامل أو خلفية ضبابية', ico: '◌',
    d: 'تمويه للصورة كلها، أو تمويه الخلفية وسيبان المركز واضح.',
    hint: 'تمويه بمربع متوسط (box blur) متكرر — مش جاوسي حقيقي بس الفرق مش باين.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'image', label: 'الصورة' },
      { k: 'mode', t: 'select', label: 'النوع', opts: [['full', 'تمويه كامل'], ['radial', 'الخلفية بس (المركز واضح)']], val: 'full' },
      { k: 'radius', t: 'range', label: 'القوة', min: 1, max: 40, val: 8, step: 1 },
    ],
    async run(ctx) {
      const bm = await bitmap(ctx.files.file);
      const r = await call('img.blur', { bitmap: bm, radius: +ctx.opts.radius, mode: ctx.opts.mode }, [bm], ctx.progress);
      return { blob: new Blob([r.buf], { type: r.mime }), name: 'warsha-blur.png', info: r.info };
    }
  });

  add({
    id: 'img-merge', cat: 'image', ar: 'دمج صورتين', ico: '⇋',
    d: 'جنب بعض، فوق بعض، أو صورة فوق التانية بشفافية.',
    hint: 'لو المقاسات مختلفة، الدمج بيحافظ على مقاس أكبر صورة.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'image', label: 'الصورة الأولى' },
      { k: 'second', t: 'image', label: 'الصورة التانية' },
      { k: 'mode', t: 'select', label: 'الطريقة', opts: [['side', 'جنب بعض'], ['stack', 'فوق بعض'], ['overlay', 'فوقها بشفافية']], val: 'side' },
      { k: 'opacity', t: 'range', label: 'الشفافية (للفوق)', min: 10, max: 100, val: 60, step: 5 },
      { k: 'gap', t: 'range', label: 'مسافة بينهم (px)', min: 0, max: 80, val: 0, step: 4 },
    ],
    async run(ctx) {
      const a = await bitmap(ctx.files.file);
      const b = await bitmap(ctx.files.second);
      const r = await call('img.merge', { a, b, mode: ctx.opts.mode, opacity: (+ctx.opts.opacity || 60) / 100, gap: +ctx.opts.gap || 0, mime: 'image/png' }, [a, b], ctx.progress);
      return { blob: new Blob([r.buf], { type: r.mime }), name: 'warsha-merged.png', info: r.info };
    }
  });

  add({
    id: 'img-round', cat: 'image', ar: 'زوايا مدورة وإطار', ico: '▢',
    d: 'زوايا مدورة بدرجة تختارها، وإطار بلون وحجم.',
    hint: 'PNG بيحفظ الشفافية؛ JPG بيطلع أبيض حوالين الزوايا.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'image', label: 'الصورة' },
      { k: 'radiusPct', t: 'range', label: 'دوران الزوايا (%)', min: 0, max: 50, val: 12, step: 2 },
      { k: 'border', t: 'range', label: 'سمك الإطار (px)', min: 0, max: 60, val: 0, step: 4 },
      { k: 'borderColor', t: 'color', label: 'لون الإطار', val: '#ffffff' },
      { k: 'mime', t: 'select', label: 'الصيغة', opts: [['image/png', 'PNG (شفاف)'], ['image/jpeg', 'JPG']], val: 'image/png' },
    ],
    async run(ctx) {
      const bm = await bitmap(ctx.files.file);
      const r = await call('img.round', { bitmap: bm, radiusPct: (isFinite(+ctx.opts.radiusPct) ? +ctx.opts.radiusPct : 12), border: (isFinite(+ctx.opts.border) ? +ctx.opts.border : 0), borderColor: ctx.opts.borderColor || '#ffffff', mime: ctx.opts.mime || 'image/png' }, [bm], ctx.progress);
      return { blob: new Blob([r.buf], { type: r.mime }), name: 'warsha-rounded.' + EXT(r.mime), info: r.info };
    }
  });

  add({
    id: 'img-pixelate', cat: 'image', ar: 'بكسلة منطقة (إخفاء)', ico: '▩',
    d: 'حدّد مستطيل على وش أو رقم أو بيانات واخفيه ببكسلة.',
    hint: 'البكسلة بتحرق في الصورة — مفيش رجوع، فاحفظ الأصل.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'image', label: 'الصورة' },
      { k: 'rect', t: 'region', label: 'حدّد المنطقة' },
      { k: 'size', t: 'range', label: 'حجم البلوك', min: 4, max: 40, val: 14, step: 2 },
    ],
    async run(ctx) {
      const bm = await bitmap(ctx.files.file);
      const r = await call('img.pixelate', { bitmap: bm, rect: ctx.opts.rect || { x: 0.3, y: 0.3, w: 0.3, h: 0.2 }, size: +ctx.opts.size }, [bm], ctx.progress);
      return { blob: new Blob([r.buf], { type: r.mime }), name: 'warsha-pixelated.png', info: r.info };
    }
  });

  add({
    id: 'img-collage', cat: 'image', ar: 'كولاج صور', ico: '▦',
    d: 'مجموعة صور في شبكة واحدة بمقاس ثابت.',
    hint: 'الصور بتتقص من النص عشان تملا الخلية (مش بتتمطّ).',
    modes: ['normal'],
    inputs: [
      { k: 'files', t: 'images', label: 'الصور' },
      { k: 'cols', t: 'select', label: 'الأعمدة', opts: [['2', '٢'], ['3', '٣'], ['4', '٤']], val: '2' },
      { k: 'cell', t: 'select', label: 'مقاس الخلية', opts: [['400', '400'], ['600', '600'], ['800', '800']], val: '600' },
      { k: 'gap', t: 'range', label: 'المسافة', min: 0, max: 40, val: 8, step: 4 },
    ],
    async run(ctx) {
      const list = ctx.files.files || [];
      if (!list.length) throw new Error('اختار صورتين على الأقل.');
      const bms = await bitmaps(list);
      const r = await call('img.collage', { bitmaps: bms, cols: +ctx.opts.cols, cell: +ctx.opts.cell, gap: +ctx.opts.gap }, bms, ctx.progress);
      return { blob: new Blob([r.buf], { type: r.mime }), name: 'warsha-collage.jpg', info: r.info };
    }
  });

  add({
    id: 'img-sprite', cat: 'image', ar: 'شريط sprite', ico: '▤',
    d: 'بيحط مجموعة صور في شريط واحد (أفقي أو رأسي) جاهز للأنيميشن في الويب.',
    hint: 'كل الصور بتتحاذى على أكبر مقاس، وملف نصي بيقولك الإحداثيات.',
    modes: ['normal'],
    inputs: [
      { k: 'files', t: 'images', label: 'الإطارات' },
      { k: 'vertical', t: 'select', label: 'الاتجاه', opts: [['0', 'أفقي'], ['1', 'رأسي']], val: '0' },
    ],
    async run(ctx) {
      const list = ctx.files.files || [];
      if (!list.length) throw new Error('اختار صورة واحدة على الأقل.');
      const bms = await bitmaps(list);
      const r = await call('img.sprite', { bitmaps: bms, vertical: ctx.opts.vertical === '1' }, bms, ctx.progress);
      return { blob: new Blob([r.buf], { type: r.mime }), name: 'warsha-sprite.png', info: r.info };
    }
  });

  add({
    id: 'img-ico', cat: 'image', ar: 'أيقونة ICO / فافيكون', ico: '◈',
    d: 'من صورة مربعة لملف .ico بمقاسات ١٦ لـ٢٥٦ جوّاه.',
    hint: 'الأفضل صورة مربعة ٢٥٦×٢٥٦ على الأقل. الملف بيتحط في جذر الموقع باسم favicon.ico.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'image', label: 'الصورة' },
    ],
    async run(ctx) {
      const bm = await bitmap(ctx.files.file);
      const r = await call('img.ico', { bitmap: bm }, [bm], ctx.progress);
      return { blob: new Blob([r.buf], { type: 'image/x-icon' }), name: 'favicon.ico', info: r.info };
    }
  });

  add({
    id: 'img-tiles', cat: 'image', ar: 'تقسيم صورة لشبكة', ico: '▦',
    d: 'بتقسّم الصورة لشبكة (٣×٣ مثلًا) وتنزّل كل قطعة في ZIP.',
    hint: 'مفيد لبازل أو بوستات إنستجرام مقسّمة. ZIP بدون ضغط — الملفات زي ما هي.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'image', label: 'الصورة' },
      { k: 'grid', t: 'select', label: 'الشبكة', opts: [['2', '٢×٢'], ['3', '٣×٣'], ['4', '٤×٤']], val: '3' },
      { k: 'mime', t: 'select', label: 'الصيغة', opts: [['image/png', 'PNG'], ['image/jpeg', 'JPG']], val: 'image/png' },
    ],
    async run(ctx) {
      const bm = await bitmap(ctx.files.file);
      const n = +ctx.opts.grid || 3;
      const r = await call('img.tiles', { bitmap: bm, cols: n, rows: n, mime: ctx.opts.mime }, [bm], ctx.progress);
      return { blob: new Blob([r.buf], { type: 'application/zip' }), name: 'warsha-tiles.zip', info: r.info };
    }
  });

  add({
    id: 'img-palette', cat: 'image', ar: 'ألوان الصورة (Palette)', ico: '◔',
    d: 'بيطلع أكتر ٦ ألوان في الصورة بأكواد HEX ونسبهم.',
    hint: 'تجميع لوني تقريبي — كويس لاختيار بالِت، مش مطابقة لون دقيقة.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'image', label: 'الصورة' },
      { k: 'count', t: 'select', label: 'عدد الألوان', opts: [['4', '٤'], ['6', '٦'], ['10', '١٠']], val: '6' },
    ],
    async run(ctx) {
      const bm = await bitmap(ctx.files.file);
      const r = await call('img.palette', { bitmap: bm, count: +ctx.opts.count }, [bm], ctx.progress);
      return { blob: new Blob([r.buf], { type: 'text/plain' }), name: 'warsha-palette.txt', text: true, info: r.info };
    }
  });

  add({
    id: 'img-batch', cat: 'image', ar: 'تحويل دفعة صور', ico: '⇶',
    d: 'ارمي عشرين صورة، اختار الصيغة والمقاس، ونزّلهم كلهم في ZIP واحد.',
    hint: 'كل صورة بتتحول لوحدها في المتصفح — مفيش رفع. ZIP بدون ضغط.',
    modes: ['normal'],
    inputs: [
      { k: 'files', t: 'images', label: 'الصور' },
      { k: 'mime', t: 'select', label: 'إلى', opts: [['image/jpeg', 'JPG'], ['image/webp', 'WebP'], ['image/png', 'PNG']], val: 'image/jpeg' },
      { k: 'quality', t: 'range', label: 'الجودة', min: 40, max: 95, val: 80, step: 5 },
      { k: 'maxW', t: 'number', label: 'أقصى عرض (0 = زي ما هي)', val: 0, min: 0, max: 8000 },
    ],
    async run(ctx) {
      const list = ctx.files.files || [];
      if (!list.length) throw new Error('اختار صورة واحدة على الأقل.');
      const items = [];
      for (let i = 0; i < list.length; i++) {
        ctx.progress(0.05 + 0.85 * (i / list.length), `صورة ${i + 1}/${list.length}`);
        const bm = await bitmap(list[i]);
        const r = await call('img.encode', { bitmap: bm, mime: ctx.opts.mime, quality: (+ctx.opts.quality || 80) / 100, maxW: +ctx.opts.maxW || 0 }, [bm]);
        items.push({ name: (list[i].name || 'image').replace(/\.[^.]+$/, '') + '.' + EXT(ctx.opts.mime), bytes: new Uint8Array(r.buf) });
      }
      const z = await call('zip.make', { items }, [], ctx.progress);
      return { blob: new Blob([z.buf], { type: 'application/zip' }), name: 'warsha-batch.zip', info: { files: items.length, bytes: z.info.bytes, format: ctx.opts.mime } };
    }
  });

  /* ============ فيديو ============ */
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
  T.helpers.recordFrames = recordFrames;

  add({
    id: 'vid-speed', cat: 'video', ar: 'سرعة الفيديو', ico: '»',
    d: 'تسريع أو تبطيء المقطع بإعادة ترميز حقيقية.',
    hint: 'الصوت بيتسرّع معاه (مع الحفاظ على النغمة في كروم). الترميز WebM وبياخد وقت المدة الجديدة.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'video', label: 'الفيديو' },
      { k: 'rate', t: 'select', label: 'السرعة', opts: [['0.5', '٠.٥× (بطيء)'], ['1.5', '١.٥×'], ['2', '٢×'], ['4', '٤×']], val: '2' },
    ],
    async run(ctx) {
      const f = ctx.files.file;
      const v = await videoEl(f);
      const W = v.videoWidth, H = v.videoHeight;
      URL.revokeObjectURL(v.src);
      const rate = +ctx.opts.rate || 2;
      const mime = recMime('webm');
      const r = await WH.reencode(ctx, { file: f, W, H, fps: 30, mime, vbps: 3000000, rate, draw: WH.drawFit('stretch'), label: 'سرعة' });
      return { blob: r.blob, name: 'warsha-speed.webm', info: { ...r.info, rate } };
    }
  });

  add({
    id: 'vid-mute', cat: 'video', ar: 'فيديو بدون صوت', ico: '⨯',
    d: 'بيشيل المسار الصوتي تمامًا (مش كتم — الملف بيطلع من غير صوت).',
    hint: 'إعادة ترميز للصورة بس — الملف الناتج أخف.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'video', label: 'الفيديو' },
    ],
    async run(ctx) {
      const f = ctx.files.file;
      const v = await videoEl(f);
      const W = v.videoWidth, H = v.videoHeight;
      URL.revokeObjectURL(v.src);
      const mime = recMime('webm');
      const r = await WH.reencode(ctx, { file: f, W, H, fps: 30, mime, vbps: 3000000, withAudio: false, draw: WH.drawFit('stretch'), label: 'بدون صوت' });
      return { blob: r.blob, name: 'warsha-mute.webm', info: { ...r.info, audio: false } };
    }
  });

  add({
    id: 'vid-thumb', cat: 'video', ar: 'صورة من الفيديو', ico: '▣',
    d: 'بيطلّع فريم من أي ثانية كصورة PNG.',
    hint: 'الفريم بيتسحب من الفيديو نفسه بجودة الأصل.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'video', label: 'الفيديو' },
      { k: 'at', t: 'number', label: 'عند الثانية', val: 1, min: 0, max: 3600, step: 0.5 },
    ],
    async run(ctx) {
      const v = await videoEl(ctx.files.file);
      await seek(v, +ctx.opts.at || 0);
      const c = document.createElement('canvas');
      c.width = v.videoWidth; c.height = v.videoHeight;
      c.getContext('2d').drawImage(v, 0, 0);
      URL.revokeObjectURL(v.src);
      ctx.progress(0.9, 'ترميز');
      const blob = await new Promise(r => c.toBlob(r, 'image/png'));
      return { blob, name: 'warsha-frame.png', info: { w: c.width, h: c.height, at: +ctx.opts.at || 0, bytes: blob.size } };
    }
  });

  add({
    id: 'vid-frames', cat: 'video', ar: 'استخراج إطارات', ico: '⧉',
    d: 'بيطلّع عدد إطارات محدد من الفيديو (كل ثانية/كل ٥ ثواني) في ZIP.',
    hint: 'حد أقصى ٤٠ إطار عشان المتصفح ميعلقش. الإطارات PNG بجودة الأصل.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'video', label: 'الفيديو' },
      { k: 'every', t: 'select', label: 'كل', opts: [['0.5', 'نص ثانية'], ['1', 'ثانية'], ['2', 'ثانيتين'], ['5', '٥ ثواني']], val: '1' },
      { k: 'max', t: 'select', label: 'أقصى عدد', opts: [['8', '٨'], ['16', '١٦'], ['40', '٤٠']], val: '16' },
    ],
    async run(ctx) {
      const v = await videoEl(ctx.files.file);
      const W = v.videoWidth, H = v.videoHeight, dur = v.duration || 0;
      const step = +ctx.opts.every || 1, max = +ctx.opts.max || 16;
      const c = document.createElement('canvas');
      c.width = W; c.height = H;
      const x = c.getContext('2d');
      const items = [];
      let n = 0;
      for (let t = 0; t < dur && n < max; t += step, n++) {
        await seek(v, t);
        x.drawImage(v, 0, 0);
        ctx.progress(0.05 + 0.85 * (n / max), `إطار ${n + 1}`);
        const blob = await new Promise(r => c.toBlob(r, 'image/png'));
        items.push({ name: `frame-${String(n + 1).padStart(2, '0')}-${t.toFixed(1)}s.png`, bytes: new Uint8Array(await blob.arrayBuffer()) });
      }
      URL.revokeObjectURL(v.src);
      const z = await call('zip.make', { items }, [], ctx.progress);
      return { blob: new Blob([z.buf], { type: 'application/zip' }), name: 'warsha-frames.zip', info: { frames: items.length, srcDur: dur, bytes: z.info.bytes } };
    }
  });

  add({
    id: 'vid-merge', cat: 'video', ar: 'دمج مقاطع فيديو', ico: '⊞',
    d: 'بيشغّل المقاطع ورا بعض في فيديو واحد.',
    hint: 'المقاس بياخد مقاس أول مقطع، وكل مقطع بيتحط كامل في النص (letterbox) — مش بيتقص ولا يتمطّط. الترميز حقيقي وبياخد وقت مجموع مدد المقاطع.',
    modes: ['normal'],
    inputs: [
      { k: 'files', t: 'videos', label: 'المقاطع (بالترتيب)' },
    ],
    async run(ctx) {
      const list = ctx.files.files || [];
      if (!list.length) throw new Error('اختار مقطع واحد على الأقل.');
      const metas = [];
      let W = 0, Hh = 0, total = 0;
      for (const f of list) {
        const v = await videoEl(f);
        metas.push({ f, dur: v.duration || 0, w: v.videoWidth, h: v.videoHeight });
        if (!W || !Hh) { W = v.videoWidth; Hh = v.videoHeight; }   // مقاس المخرج من أول مقطع
        total += v.duration || 0;
        URL.revokeObjectURL(v.src);
      }
      W = Math.round(W / 2) * 2; Hh = Math.round(Hh / 2) * 2;
      const mime = recMime('webm');
      const canvas = document.createElement('canvas');
      canvas.width = W; canvas.height = Hh;
      const x = canvas.getContext('2d');
      const stream = canvas.captureStream(30);
      let ac = null, dest = null;
      try {
        ac = new (window.AudioContext || window.webkitAudioContext)();
        dest = ac.createMediaStreamDestination();
        for (const t of dest.stream.getAudioTracks()) stream.addTrack(t);
        if (ac.state === 'suspended') await ac.resume();
      } catch (e) { ac = null; }
      const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 4000000 });
      const chunks = [];
      rec.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
      const stopped = new Promise(r => { rec.onstop = r; });
      rec.start(200);
      let done = 0;
      for (const m of metas) {
        const v = await videoEl(m.f);
        if (ac) { const src = ac.createMediaElementSource(v); src.connect(dest); }
        else v.muted = true;
        await new Promise(res => {
          const loop = () => {
            const t = v.currentTime;
            x.fillStyle = '#000'; x.fillRect(0, 0, W, Hh);
            // contain: المقطع كامل جوه الكادر بنسبته، والباقي أسود
            const sc = Math.min(W / m.w, Hh / m.h);
            const dw = m.w * sc, dh = m.h * sc;
            x.drawImage(v, (W - dw) / 2, (Hh - dh) / 2, dw, dh);
            ctx.progress(Math.min(0.98, (done + t) / Math.max(0.1, total)), `مقطع ${metas.indexOf(m) + 1}/${metas.length}`);
            if (v.ended) return res();
            requestAnimationFrame(loop);
          };
          v.play().then(loop).catch(res);
        });
        done += m.dur;
        URL.revokeObjectURL(v.src);
      }
      await new Promise(r => setTimeout(r, 200));
      rec.stop();
      await stopped;
      if (ac) { try { ac.close(); } catch (e) {} }
      const blob = new Blob(chunks, { type: mime.split(';')[0] });
      return { blob, name: 'warsha-merged.webm', info: { clips: metas.length, w: W, h: Hh, srcDur: +total.toFixed(2), bytes: blob.size } };
    }
  });

  add({
    id: 'vid-from-images', cat: 'video', ar: 'صور إلى فيديو', ico: '▷',
    d: 'سلسلة صور بعرض شرائح (slideshow) بمدة لكل صورة وحركة زووم خفيفة.',
    hint: 'بيطلع WebM — يفتح في كل حاجة وفي واتساب.',
    modes: ['normal'],
    inputs: [
      { k: 'files', t: 'images', label: 'الصور (بالترتيب)' },
      { k: 'per', t: 'select', label: 'مدة كل صورة', opts: [['2', '٢ث'], ['3', '٣ث'], ['5', '٥ث']], val: '2' },
      { k: 'size', t: 'select', label: 'المقاس', opts: [['720x1280', '٩:١٦ عمودي'], ['1280x720', '١٦:٩ عريض'], ['1080x1080', 'مربع']], val: '720x1280' },
      { k: 'ken', t: 'select', label: 'حركة', opts: [['1', 'زووم خفيف'], ['0', 'ثابتة']], val: '1' },
    ],
    async run(ctx) {
      const list = ctx.files.files || [];
      if (!list.length) throw new Error('اختار صورة واحدة على الأقل.');
      const [W, Hh] = (ctx.opts.size || '720x1280').split('x').map(Number);
      const per = +ctx.opts.per || 2;
      const bms = await bitmaps(list);
      const mime = recMime('webm');
      const dur = per * bms.length;
      const r = await recordFrames(ctx, {
        W, H: Hh, dur, mime, label: 'فيديو من صور',
        draw: (x, t) => {
          const idx = Math.min(bms.length - 1, Math.floor(t / per));
          const local = (t - idx * per) / per;
          const bm = bms[idx];
          const s = Math.max(W / bm.width, Hh / bm.height) * (ctx.opts.ken === '1' ? 1 + 0.06 * local : 1);
          x.fillStyle = '#000'; x.fillRect(0, 0, W, Hh);
          x.drawImage(bm, (W - bm.width * s) / 2, (Hh - bm.height * s) / 2, bm.width * s, bm.height * s);
        }
      });
      return { blob: r.blob, name: 'warsha-slideshow.webm', info: { ...r.info, images: bms.length, per } };
    }
  });

  /* ============ صوت ============ */
  add({
    id: 'aud-fade', cat: 'audio', ar: 'تلاشي صوت (Fade)', ico: '◗',
    d: 'تلاشي داخلي وخارجي بمدة تختارها — ناعم أو حاد.',
    hint: 'منحنى خطي بسيط — كفاية للمونتاج.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'audio', label: 'الملف' },
      { k: 'fadeIn', t: 'number', label: 'تلاشي داخل (ثانية)', val: 1, min: 0, max: 30, step: 0.5 },
      { k: 'fadeOut', t: 'number', label: 'تلاشي خارج (ثانية)', val: 1, min: 0, max: 30, step: 0.5 },
    ],
    async run(ctx) {
      const a = await decodeAudio(ctx.files.file);
      const r = await call('aud.process', {
        channels: a.channels, sr: a.sr,
        ops: { fadeInMs: (+ctx.opts.fadeIn || 0) * 1000, fadeOutMs: (+ctx.opts.fadeOut || 0) * 1000 }
      }, a.channels.map(c => c.buffer), ctx.progress);
      return WH.finishAudio ? WH.finishAudio(r, 'warsha-fade.wav') : fallbackWav(r, 'warsha-fade.wav');
    }
  });
  async function fallbackWav(r, name) {
    const sr = r.info.sr, chN = r.info.ch;
    const f32 = new Float32Array(r.buf);
    const per = f32.length / chN;
    const channels = [];
    for (let c = 0; c < chN; c++) channels.push(f32.subarray(c * per, (c + 1) * per));
    const w = await call('aud.wav', { channels, sr }, channels.map(c => c.buffer));
    return { blob: new Blob([w.buf], { type: 'audio/wav' }), name, info: { ...w.info, ...r.info } };
  }

  add({
    id: 'aud-speed', cat: 'audio', ar: 'سرعة الصوت', ico: '»',
    d: 'تسريع أو تبطيء الصوت. بيغيّر النغمة كمان (زي شريط الكاسيت).',
    hint: 'ده إعادة عيّنة (resample) — بيغيّر السرعة والنغمة مع بعض. لو عايز سرعة من غير تغيير نغمة، ده محتاج معالجة متقدمة (Rubber Band) مش في المتصفح.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'audio', label: 'الملف' },
      { k: 'rate', t: 'select', label: 'السرعة', opts: [['0.75', '٠.٧٥×'], ['1.25', '١.٢٥×'], ['1.5', '١.٥×'], ['2', '٢×']], val: '1.5' },
    ],
    async run(ctx) {
      const a = await decodeAudio(ctx.files.file);
      const rate = +ctx.opts.rate || 1.5;
      // resample: نعيد عيّنة بمعدل جديد ونعلن معدل العيّنة الأصلي → سرعة مختلفة
      const newSr = Math.round(a.sr * rate);
      const out = [];
      for (const ch of a.channels) {
        const n = Math.max(1, Math.round(ch.length / rate));
        const o = new Float32Array(n);
        for (let i = 0; i < n; i++) {
          const p = i * rate, i0 = Math.floor(p), i1 = Math.min(ch.length - 1, i0 + 1), f = p - i0;
          o[i] = ch[i0] * (1 - f) + ch[i1] * f;
        }
        out.push(o);
      }
      const w = await call('aud.wav', { channels: out, sr: a.sr }, out.map(c => c.buffer), ctx.progress);
      return { blob: new Blob([w.buf], { type: 'audio/wav' }), name: 'warsha-speed.wav', info: { ...w.info, rate, srcDur: +a.dur.toFixed(2) } };
    }
  });

  add({
    id: 'aud-channels', cat: 'audio', ar: 'ستيريو ↔ مونو', ico: '⇄',
    d: 'تحويل ستيريو لمونو أو العكس، أو تبديل القناتين.',
    hint: 'التحويل لمونو بيجمع القناتين بنص النص (مش بيرمي قناة).',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'audio', label: 'الملف' },
      { k: 'mode', t: 'select', label: 'الوضع', opts: [['mono', 'مونو'], ['swap', 'تبديل يمين/شمال'], ['stereo', 'ستيريو (نسخ المونو للقناتين)']], val: 'mono' },
    ],
    async run(ctx) {
      const a = await decodeAudio(ctx.files.file);
      let chs = a.channels.map(c => c.slice());
      if (ctx.opts.mode === 'mono') {
        const n = chs[0].length;
        const m = new Float32Array(n);
        for (const c of chs) for (let i = 0; i < n; i++) m[i] += c[i] / chs.length;
        chs = [m];
      } else if (ctx.opts.mode === 'swap') {
        if (chs.length < 2) throw new Error('الملف مونو — مفيش قناتين تتبدل.');
        chs = [chs[1], chs[0]];
      } else if (chs.length === 1) {
        chs = [chs[0], chs[0].slice()];
      }
      const w = await call('aud.wav', { channels: chs, sr: a.sr }, chs.map(c => c.buffer), ctx.progress);
      return { blob: new Blob([w.buf], { type: 'audio/wav' }), name: 'warsha-' + ctx.opts.mode + '.wav', info: { ...w.info, mode: ctx.opts.mode } };
    }
  });

  /* ============ نص وبيانات ============ */
  add({
    id: 'txt-count', cat: 'editing', ar: 'عدّ كلمات وحروف', ico: '❡',
    d: 'كلمات · حروف · أسطر · وقت القراءة التقريبي.',
    hint: 'وقت القراءة على أساس ١٨٠ كلمة/دقيقة.',
    modes: ['normal'],
    inputs: [
      { k: 'text', t: 'textarea', label: 'النص', val: '' },
    ],
    async run(ctx) {
      const t = String(ctx.opts.text || '');
      const words = (t.match(/[^\s]+/g) || []).length;
      const chars = t.length;
      const lines = t ? t.split(/\n/).length : 0;
      const mins = words / 180;
      const out = `كلمات: ${words}\nحروف: ${chars}\nحروف بدون مسافات: ${t.replace(/\s/g, '').length}\nأسطر: ${lines}\nوقت القراءة: ${mins < 1 ? Math.round(mins * 60) + ' ثانية' : mins.toFixed(1) + ' دقيقة'}`;
      return { blob: new Blob([out], { type: 'text/plain' }), name: 'warsha-count.txt', text: true, info: { words, chars, lines, readMin: +mins.toFixed(2) } };
    }
  });

  add({
    id: 'txt-json', cat: 'editing', ar: 'تنسيق JSON', ico: '{}',
    d: 'بيصلّح ويجمّل JSON وبيقولك مكان الخطأ لو فيه غلط.',
    hint: 'شغال على JSON قياسي بس (مش JSON5 ولا تعليقات).',
    modes: ['normal'],
    inputs: [
      { k: 'text', t: 'textarea', label: 'JSON', val: '' },
      { k: 'indent', t: 'select', label: 'المسافات', opts: [['2', '٢'], ['4', '٤'], ['0', 'من غير']], val: '2' },
    ],
    async run(ctx) {
      const raw = String(ctx.opts.text || '').trim();
      if (!raw) throw new Error('الصق JSON الأول.');
      let obj;
      try { obj = JSON.parse(raw); }
      catch (e) { throw new Error('JSON فيه غلط: ' + e.message); }
      const out = JSON.stringify(obj, null, +ctx.opts.indent || 2);
      return { blob: new Blob([out], { type: 'application/json' }), name: 'warsha.json', text: true, info: { bytes: out.length, keys: obj && typeof obj === 'object' ? Object.keys(obj).length : 0 } };
    }
  });

  add({
    id: 'txt-csv', cat: 'editing', ar: 'CSV إلى JSON', ico: '⇄',
    d: 'بيحوّل جدول CSV لـJSON (مصفوفة كائنات) مع كشف العنوان.',
    hint: 'بيفهم الفاصلة والفاصلة المنقوطة والتاب. الحقول اللي فيها فاصلة بين علامات تنصيص بتتفهم صح.',
    modes: ['normal'],
    inputs: [
      { k: 'text', t: 'textarea', label: 'CSV', val: '' },
      { k: 'delim', t: 'select', label: 'الفاصل', opts: [[',', 'فاصلة ,'], [';', 'فاصلة منقوطة ;'], ['\t', 'تاب']], val: ',' },
    ],
    async run(ctx) {
      const txt = String(ctx.opts.text || '').trim();
      if (!txt) throw new Error('الصق CSV الأول.');
      const d = ctx.opts.delim || ',';
      const rows = [];
      let cur = [], field = '', q = false;
      for (let i = 0; i < txt.length; i++) {
        const ch = txt[i];
        if (q) {
          if (ch === '"' && txt[i + 1] === '"') { field += '"'; i++; }
          else if (ch === '"') q = false;
          else field += ch;
        } else if (ch === '"') q = true;
        else if (ch === d) { cur.push(field); field = ''; }
        else if (ch === '\n') { cur.push(field); rows.push(cur); cur = []; field = ''; }
        else if (ch !== '\r') field += ch;
      }
      if (field || cur.length) { cur.push(field); rows.push(cur); }
      if (!rows.length) throw new Error('مفيش صفوف.');
      const head = rows[0].map(h => h.trim());
      const data = rows.slice(1).filter(r => r.some(x => x !== '')).map(r => {
        const o = {};
        head.forEach((h, i) => { o[h || ('col' + i)] = r[i] == null ? '' : r[i]; });
        return o;
      });
      const out = JSON.stringify(data, null, 2);
      return { blob: new Blob([out], { type: 'application/json' }), name: 'warsha-csv.json', text: true, info: { rows: data.length, cols: head.length } };
    }
  });

  add({
    id: 'txt-base64', cat: 'editing', ar: 'نص ↔ Base64', ico: '≪',
    d: 'ترميز نص لـBase64 وفك الترميز (UTF-8 صح، عربي مش بيتلخبط).',
    hint: 'تحويل نصي بحت — مفيش موديل.',
    modes: ['normal'],
    inputs: [
      { k: 'text', t: 'textarea', label: 'النص' },
      { k: 'mode', t: 'select', label: 'الاتجاه', opts: [['enc', 'نص → Base64'], ['dec', 'Base64 → نص']], val: 'enc' },
    ],
    async run(ctx) {
      const t = String(ctx.opts.text || '');
      if (!t) throw new Error('اكتب النص الأول.');
      let out;
      if (ctx.opts.mode === 'dec') {
        try { out = new TextDecoder().decode(Uint8Array.from(atob(t.replace(/\s/g, '')), c => c.charCodeAt(0))); }
        catch (e) { throw new Error('ده مش Base64 صالح.'); }
      } else {
        const bytes = new TextEncoder().encode(t);
        let bin = '';
        for (const b of bytes) bin += String.fromCharCode(b);
        out = btoa(bin);
      }
      return { blob: new Blob([out], { type: 'text/plain' }), name: 'warsha-base64.txt', text: true, info: { chars: out.length, mode: ctx.opts.mode } };
    }
  });

  add({
    id: 'txt-hash', cat: 'editing', ar: 'بصمة SHA-256', ico: '#',
    d: 'بصمة تشفير للنص أو الملف — للتحقق إن الملف ما اتغيرش.',
    hint: 'بيستخدم WebCrypto في المتصفح. مفيش أي بيانات بتطلع من جهازك.',
    modes: ['normal'],
    inputs: [
      { k: 'text', t: 'textarea', label: 'نص (أو ارفع ملف تحت)', val: '' },
      { k: 'file', t: 'textfile', label: 'ملف (اختياري)', optional: true },
    ],
    async run(ctx) {
      let bytes;
      if (ctx.files.file) bytes = new Uint8Array(await ctx.files.file.arrayBuffer());
      else bytes = new TextEncoder().encode(String(ctx.opts.text || ''));
      if (!bytes.length) throw new Error('اكتب نص أو ارفع ملف.');
      const dg = await crypto.subtle.digest('SHA-256', bytes);
      const hex = [...new Uint8Array(dg)].map(b => b.toString(16).padStart(2, '0')).join('');
      return { blob: new Blob([hex], { type: 'text/plain' }), name: 'warsha-sha256.txt', text: true, info: { bytes: bytes.length, algo: 'SHA-256', hash: hex.slice(0, 24) + '…' } };
    }
  });

  add({
    id: 'txt-uuid', cat: 'editing', ar: 'مولّد UUID', ico: '⚿',
    d: 'بيولّد معرفات فريدة (UUID v4) — واحد أو دفعة.',
    hint: 'توليد عشوائي آمن من المتصفح (crypto.randomUUID).',
    modes: ['normal'],
    inputs: [
      { k: 'count', t: 'select', label: 'العدد', opts: [['1', '١'], ['5', '٥'], ['20', '٢٠'], ['100', '١٠٠']], val: '5' },
    ],
    async run(ctx) {
      const n = +ctx.opts.count || 1;
      const ids = [];
      for (let i = 0; i < n; i++) {
        ids.push(crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
          const r = Math.random() * 16 | 0;
          return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
        }));
      }
      return { blob: new Blob([ids.join('\n')], { type: 'text/plain' }), name: 'warsha-uuids.txt', text: true, info: { count: ids.length } };
    }
  });

  /* نسجّلهم في الكتالوج العام */
  T.TOOLS.push(...OUT);
  T.EXT2 = EXT;
})();
