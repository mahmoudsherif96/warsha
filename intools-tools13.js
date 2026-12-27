/* ================= ورشة — مونتاج: شكل وكادر وإضافات ================= */
(function () {
  'use strict';
  const T = window.WarshaInTools;
  if (!T) return;
  const WH = T.helpers;
  const { videoEl, seek, call, recSegs, framesOf, fitTo, even } = WH;
  const OUT = [];
  const add = t => { OUT.push(t); return t; };
  const FIT = WH.drawFit('contain');
  const one = v => [{ from: 0, to: v.duration }];

  /* ---------- LUT ---------- */
  function parseCube(txt) {
    const lines = String(txt).split(/\r?\n/);
    let size = 0;
    const vals = [];
    for (const ln of lines) {
      const l = ln.trim();
      if (!l || l.charAt(0) === '#') continue;
      if (/^TITLE/i.test(l)) continue;
      if (/^LUT_3D_SIZE/i.test(l)) { size = parseInt(l.split(/\s+/)[1], 10); continue; }
      if (/^LUT_1D_SIZE/i.test(l)) throw new Error('الملف LUT أحادي البعد (1D) — محتاج 3D LUT.');
      if (/^DOMAIN_(MIN|MAX)/i.test(l)) continue;
      const p = l.split(/\s+/).map(Number);
      if (p.length >= 3 && isFinite(p[0]) && isFinite(p[1]) && isFinite(p[2])) vals.push(p[0], p[1], p[2]);
    }
    if (!size || size < 2) throw new Error('الملف مش LUT 3D صالح (.cube).');
    if (vals.length < size * size * size * 3) throw new Error('الملف ناقص — عدد الصفوف مش مطابق للحجم ' + size + '.');
    return { size, v: new Float32Array(vals) };
  }

  function lutPixels(d, lut, strength) {
    const n = lut.size, v = lut.v, m = n - 1, sc = m / 255;
    for (let i = 0; i < d.length; i += 4) {
      const fr = d[i] * sc, fg = d[i + 1] * sc, fb = d[i + 2] * sc;
      const r0 = fr | 0, g0 = fg | 0, b0 = fb | 0;
      const r1 = Math.min(m, r0 + 1), g1 = Math.min(m, g0 + 1), b1 = Math.min(m, b0 + 1);
      const tr = fr - r0, tg = fg - g0, tb = fb - b0;
      let R = 0, G = 0, B = 0;
      for (let k = 0; k < 8; k++) {
        const r = k & 1 ? r1 : r0, g = k & 2 ? g1 : g0, b = k & 4 ? b1 : b0;
        const w = (k & 1 ? tr : 1 - tr) * (k & 2 ? tg : 1 - tg) * (k & 4 ? tb : 1 - tb);
        if (!w) continue;
        const o = ((b * n + g) * n + r) * 3;
        R += v[o] * w; G += v[o + 1] * w; B += v[o + 2] * w;
      }
      d[i] = d[i] + (R * 255 - d[i]) * strength;
      d[i + 1] = d[i + 1] + (G * 255 - d[i + 1]) * strength;
      d[i + 2] = d[i + 2] + (B * 255 - d[i + 2]) * strength;
    }
  }

  function presetPixels(d, kind, strength) {
    for (let i = 0; i < d.length; i += 4) {
      let r = d[i], g = d[i + 1], b = d[i + 2];
      let R = r, G = g, B = b;
      if (kind === 'warm') { R = r * 1.1 + 6; G = g * 1.01; B = b * 0.9; }
      else if (kind === 'cool') { R = r * 0.92; G = g * 1.0; B = b * 1.12 + 4; }
      else if (kind === 'bw') { const l = 0.299 * r + 0.587 * g + 0.114 * b; R = G = B = l; }
      else if (kind === 'film') { const l = 0.299 * r + 0.587 * g + 0.114 * b; R = l * 1.06 + 14; G = l * 0.98 + 8; B = l * 0.88 + 6; }
      else if (kind === 'teal') {
        const l = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
        const sh = 1 - l, hi = l;
        R = r + 40 * hi - 18 * sh; G = g + 8 * hi + 6 * sh; B = b + 34 * sh - 26 * hi;
      }
      d[i] = r + (R - r) * strength;
      d[i + 1] = g + (G - g) * strength;
      d[i + 2] = b + (B - b) * strength;
    }
  }

  /* ١١) LUT */
  add({
    id: 'ed-lut', cat: 'editing', ar: 'تطبيق LUT على الفيديو', ico: '🎨',
    d: 'بيحمّل LUT بصيغة .cube وبيحطه على الفيديو — أو لوك جاهز من غير ملف.',
    hint: 'الـLUT بيتطبّق بكسل بكسل بثلاثي الأبعاد (trilinear). عشان يشتغل سريع على الموبايل المخرج بيتحدّد أقصى ٤٨٠p. لو مفيش ملف، اختار لوك جاهز.',
    modes: ['normal', 'auto'],
    autoWhy: 'الوضع التلقائي بيقيس ألوان الفيديو ويختار اللوك المناسب — مش موديل.',
    inputs: [
      { k: 'file', t: 'video', label: 'الفيديو' },
      { k: 'cube', t: 'file', label: 'ملف LUT (.cube) — اختياري', accept: '.cube,.txt,text/plain', optional: true },
      { k: 'preset', t: 'select', label: 'لوك جاهز (لو مفيش ملف)', opts: [['warm', 'دافي'], ['cool', 'بارد'], ['teal', 'تيل وأورنج'], ['film', 'فيلم'], ['bw', 'أبيض وأسود']], val: 'warm' },
      { k: 'strength', t: 'range', label: 'القوة', min: 0.1, max: 1, step: 0.05, val: 1 },
      { k: 'height', t: 'select', label: 'الدقة', opts: [['360', '٣٦٠ (أسرع)'], ['480', '٤٨٠'], ['720', '٧٢٠']], val: '480' },
    ],
    async run(ctx) {
      const v = await videoEl(ctx.files.file);
      let lut = null, kind = ctx.opts.preset || 'warm';
      if (ctx.files.cube) lut = parseCube(await ctx.files.cube.text());
      if (ctx.mode === 'auto' && !lut) {
        // نقيس درجة حرارة الألوان: متوسط R مقابل B
        const c = document.createElement('canvas');
        c.width = 32; c.height = 18;
        const cx = c.getContext('2d', { willReadFrequently: true });
        await seek(v, Math.min(0.5, v.duration / 2));
        cx.drawImage(v, 0, 0, 32, 18);
        const d = cx.getImageData(0, 0, 32, 18).data;
        let sr = 0, sb = 0, n = 0;
        for (let i = 0; i < d.length; i += 4) { sr += d[i]; sb += d[i + 2]; n++; }
        const cast = (sr - sb) / n;
        kind = cast > 12 ? 'cool' : cast < -12 ? 'warm' : 'teal';
      }
      let sz = fitTo(v.videoWidth, v.videoHeight, +ctx.opts.height || 480);
      const cap = 300000;
      if (sz.W * sz.H > cap) {
        const k = Math.sqrt(cap / (sz.W * sz.H));
        sz = { W: even(sz.W * k), H: even(sz.H * k) };
      }
      const strength = Math.min(1, Math.max(0.05, +ctx.opts.strength || 1));
      const tmp = document.createElement('canvas');
      tmp.width = sz.W; tmp.height = sz.H;
      const tx = tmp.getContext('2d', { willReadFrequently: true });
      const draw = (x, vid, t, W, H) => {
        FIT(tx, vid, t, W, H);
        const img = tx.getImageData(0, 0, W, H);
        if (lut) lutPixels(img.data, lut, strength); else presetPixels(img.data, kind, strength);
        tx.putImageData(img, 0, 0);
        x.drawImage(tmp, 0, 0);
      };
      const dec = await WH.audioOf(ctx.files.file);
      const audio = dec ? { channels: dec.channels, sr: dec.sr } : null;
      const r = await recSegs(ctx, { file: ctx.files.file, W: sz.W, H: sz.H, fps: 30, segs: one(v), audio, draw, label: 'LUT' });
      return { blob: r.blob, name: 'warsha-lut.webm', info: Object.assign({}, r.info, { source: lut ? 'ملف .cube (' + lut.size + '³)' : 'لوك ' + kind, strength, auto: ctx.mode === 'auto' && !lut ? 'لوك ' + kind + ' من قياس ألوان الفيديو' : '' }) };
    }
  });

  /* ١٢) تقليل ضوضاء الفيديو */
  add({
    id: 'ed-denoise', cat: 'editing', ar: 'تقليل ضوضاء الفيديو', ico: '🧽',
    d: 'بينعّم الحبيبات والضوضاء في الفيديو بدمج كل فريم باللي قبله.',
    hint: 'بيشتغل على الزمن (Temporal): كل فريم بيتخلط بالفريم اللي قبله بنسبة تختارها، فالضوضاء العشوائية بتقل والحركة بتفضل. مناسب لفيديوهات الليل والموبايل.',
    modes: ['normal', 'auto'],
    autoWhy: 'الوضع التلقائي بيقيس نسبة الضوضاء في الفيديو ويختار القوة — مش موديل.',
    inputs: [
      { k: 'file', t: 'video', label: 'الفيديو' },
      { k: 'strength', t: 'range', label: 'القوة', min: 0.1, max: 0.8, step: 0.05, val: 0.35 },
    ],
    async run(ctx) {
      const v = await videoEl(ctx.files.file);
      let strength = +ctx.opts.strength || 0.35;
      let auto = '';
      if (ctx.mode === 'auto') {
        // ضوضاء = طاقة التفاصيل الدقيقة بين فريمين متتاليين
        const c = document.createElement('canvas');
        c.width = 160; c.height = 90;
        const cx = c.getContext('2d', { willReadFrequently: true });
        const grab = async t => { await seek(v, t); cx.drawImage(v, 0, 0, 160, 90); return cx.getImageData(0, 0, 160, 90).data; };
        const a = await grab(Math.min(1, v.duration * 0.3)), b = await grab(Math.min(1.05, v.duration * 0.3 + 1 / 30));
        let diff = 0;
        for (let i = 0; i < a.length; i += 4) diff += Math.abs(a[i] - b[i]);
        const noise = diff / (a.length / 4) / 255;
        strength = Math.min(0.7, Math.max(0.15, +(noise * 6).toFixed(2)));
        auto = 'ضوضاء ' + (noise * 100).toFixed(1) + '% → قوة ' + strength;
      }
      const sz = fitTo(v.videoWidth, v.videoHeight, 720);
      const prev = document.createElement('canvas');
      prev.width = sz.W; prev.height = sz.H;
      const px = prev.getContext('2d');
      const cur = document.createElement('canvas');
      cur.width = sz.W; cur.height = sz.H;
      const cx2 = cur.getContext('2d');
      let has = false;
      const draw = (x, vid, t, W, H) => {
        FIT(cx2, vid, t, W, H);
        x.drawImage(cur, 0, 0);
        if (has) { x.globalAlpha = strength; x.drawImage(prev, 0, 0, W, H); x.globalAlpha = 1; }
        px.drawImage(x.canvas, 0, 0, W, H);
        has = true;
      };
      const dec = await WH.audioOf(ctx.files.file);
      const audio = dec ? { channels: dec.channels, sr: dec.sr } : null;
      const r = await recSegs(ctx, { file: ctx.files.file, W: sz.W, H: sz.H, fps: 30, segs: one(v), audio, draw, label: 'تقليل ضوضاء' });
      return { blob: r.blob, name: 'warsha-denoise.webm', info: Object.assign({}, r.info, { strength, auto }) };
    }
  });

  /* ١٣) صورة داخل الفيديو */
  add({
    id: 'ed-pip', cat: 'editing', ar: 'صورة داخل الفيديو (PiP)', ico: '🖼',
    d: 'بيحط صورة أو فيديو صغير فوق الفيديو في المكان اللي تختاره.',
    hint: 'الصورة/الفيديو الصغير بيتحط فوق بخلفية وإطار. لو حطيت فيديو بيتشغّل من الأول مع الفيديو الأساسي.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'video', label: 'الفيديو الأساسي' },
      { k: 'over', t: 'file', label: 'الصورة أو الفيديو الصغير', accept: 'image/*,video/*' },
      { k: 'pos', t: 'select', label: 'المكان', opts: [['br', 'تحت يمين'], ['bl', 'تحت شمال'], ['tr', 'فوق يمين'], ['tl', 'فوق شمال'], ['c', 'في النص']], val: 'br' },
      { k: 'size', t: 'range', label: 'الحجم (% من العرض)', min: 15, max: 60, step: 5, val: 32 },
      { k: 'pad', t: 'range', label: 'المسافة من الحرف (% )', min: 0, max: 10, step: 1, val: 3 },
    ],
    async run(ctx) {
      const v = await videoEl(ctx.files.file);
      const of = ctx.files.over;
      const isVid = /^video\//.test(of.type || '') || /\.(mp4|webm|mov|m4v)$/i.test(of.name || '');
      let ov = null, bm = null;
      if (isVid) { ov = await videoEl(of); ov.loop = true; ov.muted = true; }
      else bm = await createImageBitmap(of);
      const sz = fitTo(v.videoWidth, v.videoHeight, 1080);
      const pos = ctx.opts.pos || 'br';
      const sizePct = (+ctx.opts.size || 32) / 100;
      const padPct = (+ctx.opts.pad || 3) / 100;
      const draw = (x, vid, t, W, H) => {
        FIT(x, vid, t, W, H);
        if (ov && ov.paused) { ov.currentTime = 0; ov.play().catch(() => {}); }
        const sw = W * sizePct;
        const sh = bm ? sw * bm.height / bm.width : sw * (ov.videoHeight || 9) / (ov.videoWidth || 16);
        const pad = W * padPct;
        let px = W - sw - pad, py = H - sh - pad;
        if (pos === 'bl') px = pad;
        else if (pos === 'tr') { px = W - sw - pad; py = pad; }
        else if (pos === 'tl') { px = pad; py = pad; }
        else if (pos === 'c') { px = (W - sw) / 2; py = (H - sh) / 2; }
        x.save();
        x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = W * 0.012;
        x.fillStyle = '#fff';
        x.fillRect(px - W * 0.006, py - W * 0.006, sw + W * 0.012, sh + W * 0.012);
        x.restore();
        try { if (bm) x.drawImage(bm, px, py, sw, sh); else if (ov.readyState >= 2) x.drawImage(ov, px, py, sw, sh); } catch (e) {}
      };
      const dec = await WH.audioOf(ctx.files.file);
      const audio = dec ? { channels: dec.channels, sr: dec.sr } : null;
      const r = await recSegs(ctx, { file: ctx.files.file, W: sz.W, H: sz.H, fps: 30, segs: one(v), audio, draw, label: 'صورة داخل الفيديو' });
      if (ov) { try { ov.pause(); URL.revokeObjectURL(ov.src); } catch (e) {} }
      return { blob: r.blob, name: 'warsha-pip.webm', info: Object.assign({}, r.info, { pos, sizePct: Math.round(sizePct * 100), over: isVid ? 'فيديو' : 'صورة' }) };
    }
  });

  /* ١٤) صورة مصغّرة */
  add({
    id: 'ed-thumbnail', cat: 'editing', ar: 'صورة مصغّرة بعنوان', ico: '🏷',
    d: 'بيطلّع صورة غلاف من الفيديو مع عنوان كبير عليها.',
    hint: 'الوضع التلقائي بيختار أنضف فريم في الفيديو (أعلى تفاصيل) بدل ما تحدد الوقت بنفسك. بيطلع PNG أو JPG بجودة كاملة.',
    modes: ['normal', 'auto'],
    autoWhy: 'الوضع التلقائي بيقيس حِدّة الفريمات ويختار الأنضف — مش موديل.',
    inputs: [
      { k: 'file', t: 'video', label: 'الفيديو' },
      { k: 'time', t: 'number', label: 'الثانية', val: 1, min: 0, max: 3600, step: 0.1 },
      { k: 'title', t: 'text', label: 'العنوان', val: '' },
      { k: 'style', t: 'select', label: 'شكل العنوان', opts: [['bar', 'شريط تحت'], ['big', 'نص كبير في النص'], ['top', 'شريط فوق']], val: 'bar' },
      { k: 'width', t: 'select', label: 'العرض', opts: [['720', '٧٢٠'], ['1080', '١٠٨٠'], ['1280', '١٢٨٠']], val: '1080' },
      { k: 'fmt', t: 'select', label: 'الصيغة', opts: [['image/jpeg', 'JPG'], ['image/png', 'PNG']], val: 'image/jpeg' },
    ],
    async run(ctx) {
      const v = await videoEl(ctx.files.file);
      let t = Math.max(0, Math.min(v.duration - 0.05, +ctx.opts.time || 0));
      let auto = '';
      if (ctx.mode === 'auto') {
        const c = document.createElement('canvas');
        c.width = 160; c.height = 90;
        const cx = c.getContext('2d', { willReadFrequently: true });
        let best = { s: -1, t: 0 };
        for (let i = 1; i <= 8; i++) {
          const tt = (v.duration * i) / 9;
          await seek(v, tt);
          cx.drawImage(v, 0, 0, 160, 90);
          const d = cx.getImageData(0, 0, 160, 90).data;
          let s = 0;
          for (let k = 0; k < d.length - 4; k += 4) s += Math.abs(d[k] - d[k + 4]) + Math.abs(d[k + 1] - d[k + 5]);
          if (s > best.s) best = { s, t: tt };
          ctx.progress(0.05 + 0.5 * (i / 8), 'بيدوّر على أنضف فريم ' + i + '/8');
        }
        t = best.t;
        auto = 'أنضف فريم عند ' + t.toFixed(2) + ' ث';
      }
      const W = +ctx.opts.width || 1080;
      const H = even(W * v.videoHeight / v.videoWidth);
      const c = document.createElement('canvas');
      c.width = W; c.height = H;
      const x = c.getContext('2d');
      await seek(v, t);
      x.drawImage(v, 0, 0, W, H);
      const title = (ctx.opts.title || '').trim();
      if (title) {
        const size = Math.round(H * 0.075);
        x.font = '700 ' + size + 'px Tajawal, "Segoe UI", Arial, sans-serif';
        x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'middle';
        const words = title.split(/\s+/);
        const lines = [];
        let line = '';
        for (const w of words) {
          const tt = line ? line + ' ' + w : w;
          if (x.measureText(tt).width > W * 0.86 && line) { lines.push(line); line = w; } else line = tt;
        }
        if (line) lines.push(line);
        const lh = size * 1.25;
        const style = ctx.opts.style || 'bar';
        if (style === 'big') {
          x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(0, 0, W, H);
          x.fillStyle = '#fff';
          lines.forEach((l, i) => x.fillText(l, W / 2, H / 2 + (i - (lines.length - 1) / 2) * lh));
        } else {
          const bh = lh * lines.length + size * 0.9;
          const by = style === 'top' ? 0 : H - bh;
          const gr = x.createLinearGradient(0, by, 0, by + bh);
          gr.addColorStop(0, style === 'top' ? 'rgba(0,0,0,.75)' : 'rgba(0,0,0,0)');
          gr.addColorStop(style === 'top' ? 1 : 0.35, 'rgba(0,0,0,.75)');
          gr.addColorStop(1, 'rgba(0,0,0,.85)');
          x.fillStyle = gr; x.fillRect(0, by, W, bh);
          x.fillStyle = '#fff';
          lines.forEach((l, i) => x.fillText(l, W / 2, by + bh / 2 + (i - (lines.length - 1) / 2) * lh));
        }
      }
      const mime = ctx.opts.fmt || 'image/jpeg';
      const blob = await new Promise(res => c.toBlob(res, mime, 0.92));
      return { blob, name: 'warsha-thumb.' + (mime === 'image/png' ? 'png' : 'jpg'), info: { w: W, h: H, at: +t.toFixed(2), bytes: blob.size, auto } };
    }
  });

  /* ١٥) GIF من الفيديو */
  add({
    id: 'ed-gif', cat: 'editing', ar: 'GIF من الفيديو', ico: '◍',
    d: 'بيحوّل جزء من الفيديو لصورة GIF متحركة.',
    hint: 'GIF مالوش صوت وبيبقى حجمه أكبر من الفيديو، فالأفضل مقاطع قصيرة (٢-٥ ث). الوضع التلقائي بيظبط عدد الفريمات والعرض على طول المقطع.',
    modes: ['normal', 'auto'],
    autoWhy: 'الوضع التلقائي بيقيس طول المقطع ويظبط الفريمات والعرض — مش موديل.',
    inputs: [
      { k: 'file', t: 'video', label: 'الفيديو' },
      { k: 'from', t: 'number', label: 'من (ثانية)', val: 0, min: 0, max: 3600, step: 0.1 },
      { k: 'to', t: 'number', label: 'لـ (ثانية)', val: 3, min: 0, max: 3600, step: 0.1 },
      { k: 'fps', t: 'select', label: 'فريم/ثانية', opts: [['8', '٨'], ['10', '١٠'], ['12', '١٢'], ['15', '١٥']], val: '12' },
      { k: 'width', t: 'select', label: 'العرض', opts: [['320', '٣٢٠'], ['480', '٤٨٠'], ['640', '٦٤٠']], val: '480' },
    ],
    async run(ctx) {
      const v = await videoEl(ctx.files.file);
      const dur = v.duration;
      const from = Math.max(0, Math.min(dur - 0.2, +ctx.opts.from || 0));
      const to = Math.min(dur, Math.max(from + 0.3, +ctx.opts.to || dur));
      let fps = +ctx.opts.fps || 12;
      let width = +ctx.opts.width || 480;
      let auto = '';
      if (ctx.mode === 'auto') {
        const len = to - from;
        if (len > 6) { fps = 8; width = 320; }
        else if (len > 3) { fps = 10; width = 480; }
        auto = 'مقطع ' + len.toFixed(1) + ' ث → ' + fps + ' فريم/ث · عرض ' + width;
      }
      const H = even(width * v.videoHeight / v.videoWidth);
      const n = Math.max(2, Math.round((to - from) * fps));
      const c = document.createElement('canvas');
      c.width = width; c.height = H;
      const x = c.getContext('2d');
      const frames = [];
      for (let i = 0; i < n; i++) {
        await seek(v, from + i / fps);
        FIT(x, v, 0, width, H);
        frames.push(await createImageBitmap(c));
        if (i % 3 === 0) ctx.progress(0.05 + 0.6 * (i / n), 'إطار ' + (i + 1) + '/' + n);
      }
      const g = await call('img.gif', { bitmaps: frames, delayMs: Math.round(1000 / fps), width, loop: 0 }, frames, ctx.progress);
      return { blob: new Blob([g.buf], { type: 'image/gif' }), name: 'warsha-clip.gif', info: Object.assign({}, g.info, { from: +from.toFixed(2), to: +to.toFixed(2), fps, auto }) };
    }
  });

  /* ١٦) تغيير فريم ريت */
  add({
    id: 'ed-fps', cat: 'editing', ar: 'تغيير فريم ريت', ico: '🎞',
    d: 'بيحوّل الفيديو لـ٢٤ أو ٣٠ أو ٦٠ فريم في الثانية.',
    hint: 'بيستخدم تسجيل الكانفس بالمعدل الجديد، فالفيديو يطلع بمعدل ثابت يناسب السوشيال. الصوت بيفضل زي ما هو.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'video', label: 'الفيديو' },
      { k: 'fps', t: 'select', label: 'المعدل', opts: [['24', '٢٤ (سينما)'], ['25', '٢٥ (تلفزيون)'], ['30', '٣٠'], ['60', '٦٠ (ناعم)']], val: '30' },
    ],
    async run(ctx) {
      const v = await videoEl(ctx.files.file);
      const fps = +ctx.opts.fps || 30;
      const dec = await WH.audioOf(ctx.files.file);
      const audio = dec ? { channels: dec.channels, sr: dec.sr } : null;
      const sz = fitTo(v.videoWidth, v.videoHeight, 1080);
      const r = await recSegs(ctx, { file: ctx.files.file, W: sz.W, H: sz.H, fps, segs: one(v), audio, label: fps + ' فريم/ث' });
      return { blob: r.blob, name: 'warsha-' + fps + 'fps.webm', info: Object.assign({}, r.info, { fps }) };
    }
  });

  /* ١٧) قبل وبعد */
  add({
    id: 'ed-compare', cat: 'editing', ar: 'مقارنة قبل وبعد', ico: '⇹',
    d: 'بيحط الفيديو الأصلي جنب النسخة المعدّلة في فيديو واحد بلافتات.',
    hint: 'الاتنين بيتشغّلوا مع بعض، والشمال للأصلي واليمين للتاني (أو فوق وتحت لو الفيديو طولي).',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'video', label: 'قبل (الأصلي)' },
      { k: 'over', t: 'file', label: 'بعد (المعدّل)', accept: 'video/*,image/*' },
      { k: 'layout', t: 'select', label: 'التقسيم', opts: [['lr', 'جنب بعض'], ['tb', 'فوق بعض']], val: 'lr' },
      { k: 'labels', t: 'select', label: 'اللافتات', opts: [['1', 'قبل / بعد'], ['0', 'من غير']], val: '1' },
    ],
    async run(ctx) {
      const v = await videoEl(ctx.files.file);
      const of = ctx.files.over;
      const isVid = /^video\//.test(of.type || '') || /\.(mp4|webm|mov|m4v)$/i.test(of.name || '');
      let ov = null, bm = null;
      if (isVid) { ov = await videoEl(of); ov.muted = true; } else bm = await createImageBitmap(of);
      const lr = (ctx.opts.layout || 'lr') === 'lr';
      // مقاس المخرج = دقة المصدر: كل نصيب بياخد مقاس الفيديو الأصلي، مفيش تكبير من غير طلب
      const sw = v.videoWidth || 640, sh = v.videoHeight || 360;
      const H = even(lr ? sh : sh * 2);
      const W = even(lr ? sw * 2 : sw);
      const dec = await WH.audioOf(ctx.files.file);
      const audio = dec ? { channels: dec.channels, sr: dec.sr } : null;
      const fit = (x, src, sw0, sh0, X, Y, W2, H2) => {
        const s = Math.min(W2 / sw0, H2 / sh0);
        x.drawImage(src, X + (W2 - sw0 * s) / 2, Y + (H2 - sh0 * s) / 2, sw0 * s, sh0 * s);
      };
      // مستطيل الصورة جوه النصيب — عشان اللافتات تتحط جوه الصورة نفسها مش في الفراغ الأسود
      const rectOf = (sw0, sh0, X, Y, W2, H2) => {
        const s = Math.min(W2 / sw0, H2 / sh0);
        const w = sw0 * s, h = sh0 * s;
        return { x: X + (W2 - w) / 2, y: Y + (H2 - h) / 2, w: w, h: h };
      };
      const draw = (x, vid, t, WW, HH) => {
        x.fillStyle = '#000'; x.fillRect(0, 0, WW, HH);
        if (ov && ov.paused) ov.play().catch(() => {});
        // مزامنة النسخة التانية مع زمن الأصل لو فارقت أكتر من ٠.٢ ثانية
        if (ov && ov.readyState >= 2 && Math.abs((ov.currentTime || 0) - t) > 0.2) { try { ov.currentTime = t; } catch (e) {} }
        const half = lr ? [WW / 2, HH] : [WW, HH / 2];
        const rA = rectOf(vid.videoWidth || 1, vid.videoHeight || 1, 0, 0, half[0], half[1]);
        fit(x, vid, vid.videoWidth, vid.videoHeight, 0, 0, half[0], half[1]);
        const ox = lr ? WW / 2 : 0, oy = lr ? 0 : HH / 2;
        let rB = rA;
        try {
          if (bm) { rB = rectOf(bm.width, bm.height, ox, oy, half[0], half[1]); fit(x, bm, bm.width, bm.height, ox, oy, half[0], half[1]); }
          else if (ov.readyState >= 2) { rB = rectOf(ov.videoWidth || 1, ov.videoHeight || 1, ox, oy, half[0], half[1]); fit(x, ov, ov.videoWidth, ov.videoHeight, ox, oy, half[0], half[1]); }
        } catch (e) {}
        if (ctx.opts.labels !== '0') {
          const fs = Math.max(12, Math.round(Math.min(WW, HH) * 0.045));
          x.font = '700 ' + fs + 'px Tajawal, Arial, sans-serif';
          x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'top';
          const chip = (txt, cx2, cy) => {
            const w = x.measureText(txt).width + fs;
            x.fillStyle = 'rgba(0,0,0,.6)';
            x.fillRect(cx2 - w / 2, cy, w, fs * 1.5);
            x.fillStyle = '#fff';
            x.fillText(txt, cx2, cy + fs * 0.25);
          };
          const inset = Math.round(fs * 0.5);
          chip('قبل', rA.x + rA.w / 2, rA.y + inset);
          chip('بعد', rB.x + rB.w / 2, rB.y + inset);
        }
      };
      const r = await recSegs(ctx, { file: ctx.files.file, W, H, fps: 30, segs: one(v), audio, draw, label: 'مقارنة' });
      if (ov) { try { ov.pause(); URL.revokeObjectURL(ov.src); } catch (e) {} }
      return { blob: r.blob, name: 'warsha-compare.webm', info: Object.assign({}, r.info, { layout: lr ? 'جنب بعض' : 'فوق بعض', src: sw + '×' + sh }) };
    }
  });

  /* ١٨) علامة مائية على الفيديو */
  add({
    id: 'ed-wm-video', cat: 'editing', ar: 'علامة مائية على الفيديو', ico: '©',
    d: 'نص أو لوجو ثابت فوق الفيديو في الركن اللي تختاره.',
    hint: 'بيتحرق في الفيديو نفسه. الحجم نسبة من عرض الفيديو (٧٪ يعني ٧٪ من العرض)، واللوجو بيتحط جوه الكادر بهامش عشان ما يتقطعش.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'video', label: 'الفيديو' },
      { k: 'text', t: 'text', label: 'النص', val: '', ph: 'اكتب اللي انت عايزه — مفيش اسم افتراضي' },
      { k: 'logo', t: 'file', label: 'لوجو (اختياري)', accept: 'image/*', optional: true },
      { k: 'pos', t: 'select', label: 'المكان', opts: [['br', 'تحت يمين'], ['bl', 'تحت شمال'], ['tr', 'فوق يمين'], ['tl', 'فوق شمال'], ['c', 'في النص']], val: 'br' },
      { k: 'op', t: 'range', label: 'الشفافية', min: 0.1, max: 1, step: 0.05, val: 0.7 },
      { k: 'size', t: 'range', label: 'الحجم (% من العرض)', min: 3, max: 20, step: 1, val: 7 },
    ],
    async run(ctx) {
      const v = await videoEl(ctx.files.file);
      const bm = ctx.files.logo ? await createImageBitmap(ctx.files.logo) : null;
      const sz = fitTo(v.videoWidth, v.videoHeight, 1080);
      const pos = ctx.opts.pos || 'br';
      const op = Math.min(1, Math.max(0.05, +ctx.opts.op || 0.7));
      const sizePct = (+ctx.opts.size || 7) / 100;
      const draw = (x, vid, t, W, H) => {
        FIT(x, vid, t, W, H);
        x.save();
        x.globalAlpha = op;
        if (bm) {
          // الحجم = نسبة من عرض الفيديو زي ما مكتوب، ومحسوب كده إن اللوجو يفضل جوه الكادر بهامش
          const pad = W * 0.035;
          let lw = W * sizePct;
          let lh = lw * bm.height / bm.width;
          // لو اللوجو طويل وأطول من الكادر المتاح، نصغّره عشان ما يتقطعش (بس بيفضل جوه الكادر)
          const maxH = Math.max(8, H - 2 * pad);
          if (lh > maxH) { lh = maxH; lw = lh * bm.width / bm.height; }
          let px = W - lw - pad, py = H - lh - pad;
          if (pos === 'bl') px = pad;
          else if (pos === 'tr') { px = W - lw - pad; py = pad; }
          else if (pos === 'tl') { px = pad; py = pad; }
          else if (pos === 'c') { px = (W - lw) / 2; py = (H - lh) / 2; }
          x.drawImage(bm, px, py, lw, lh);
        } else {
          const fs = Math.round(W * sizePct);
          x.font = '700 ' + fs + 'px Tajawal, Arial, sans-serif';
          x.direction = 'rtl'; x.textAlign = 'right'; x.textBaseline = 'alphabetic';
          const tw = x.measureText(ctx.opts.text || '').width;
          const pad = W * 0.035;
          let px = W - pad, py = H - pad;
          if (pos === 'bl') { px = pad + tw; x.textAlign = 'left'; }
          else if (pos === 'tr') { py = pad + fs; }
          else if (pos === 'tl') { px = pad + tw; py = pad + fs; x.textAlign = 'left'; }
          else if (pos === 'c') { px = W / 2 + tw / 2; py = H / 2 + fs / 2; }
          x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = fs * 0.25;
          x.fillStyle = '#fff';
          x.fillText(ctx.opts.text || '', px, py);
        }
        x.restore();
      };
      const dec = await WH.audioOf(ctx.files.file);
      const audio = dec ? { channels: dec.channels, sr: dec.sr } : null;
      const r = await recSegs(ctx, { file: ctx.files.file, W: sz.W, H: sz.H, fps: 30, segs: one(v), audio, draw, label: 'علامة مائية' });
      return { blob: r.blob, name: 'warsha-watermark.webm', info: Object.assign({}, r.info, { kind: bm ? 'لوجو' : 'نص', pos, op, sizePct: +((+ctx.opts.size || 7)).toFixed(0) + '%' }) };
    }
  });

  /* ١٩) قص نسبة للفيديو */
  add({
    id: 'ed-crop-aspect', cat: 'editing', ar: 'قص نسبة الفيديو', ico: '⬚',
    d: 'بيحوّل الفيديو ٩:١٦ للريلز أو ١:١ أو ٤:٥ من غير ما يتمطّط.',
    hint: 'بيقص من الجناب أو من فوق وتحت حسب النسبة، وتقدر تقرّب (Zoom) وتختار تحط الكادر فوق ولا في النص ولا تحت.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'video', label: 'الفيديو' },
      { k: 'aspect', t: 'select', label: 'النسبة', opts: [['9:16', '٩:١٦ (ريلز/تيك توك)'], ['1:1', '١:١ (مربع)'], ['4:5', '٤:٥ (إنستجرام)'], ['16:9', '١٦:٩'], ['4:3', '٤:٣']], val: '9:16' },
      { k: 'zoom', t: 'range', label: 'تقريب', min: 1, max: 2, step: 0.05, val: 1 },
      { k: 'anchor', t: 'select', label: 'مكان الكادر', opts: [['c', 'في النص'], ['t', 'فوق'], ['b', 'تحت'], ['l', 'شمال'], ['r', 'يمين']], val: 'c' },
    ],
    async run(ctx) {
      const v = await videoEl(ctx.files.file);
      const ar = (ctx.opts.aspect || '9:16').split(':').map(Number);
      const target = ar[0] / ar[1];
      const sw = v.videoWidth, sh = v.videoHeight;
      let cw = sw, chh = sw / target;
      if (chh > sh) { chh = sh; cw = sh * target; }
      const zoom = Math.min(2, Math.max(1, +ctx.opts.zoom || 1));
      cw /= zoom; chh /= zoom;
      const anchor = ctx.opts.anchor || 'c';
      let cx = (sw - cw) / 2, cy = (sh - chh) / 2;
      if (anchor === 't') cy = 0;
      else if (anchor === 'b') cy = sh - chh;
      else if (anchor === 'l') cx = 0;
      else if (anchor === 'r') cx = sw - cw;
      const H = even(Math.min(1280, sh));
      const W = even(H * target);
      const draw = (x, vid, t, WW, HH) => {
        x.fillStyle = '#000'; x.fillRect(0, 0, WW, HH);
        x.drawImage(vid, cx, cy, cw, chh, 0, 0, WW, HH);
      };
      const dec = await WH.audioOf(ctx.files.file);
      const audio = dec ? { channels: dec.channels, sr: dec.sr } : null;
      const r = await recSegs(ctx, { file: ctx.files.file, W, H, fps: 30, segs: one(v), audio, draw, label: 'قص النسبة' });
      return { blob: r.blob, name: 'warsha-' + (ctx.opts.aspect || '9x16').replace(':', 'x') + '.webm', info: Object.assign({}, r.info, { aspect: ctx.opts.aspect, zoom, anchor }) };
    }
  });

  /* ٢٠) خلفية ضبابية */
  add({
    id: 'ed-blur-bg', cat: 'editing', ar: 'خلفية ضبابية للريلز', ico: '🌫',
    d: 'بيحوّل الفيديو الأفقي لـ٩:١٦ بخلفية ضبابية من نفس الفيديو — من غير قص.',
    hint: 'الفيديو الأصلي بيبان كامل في النص، والخلفية نسخة مكبّرة ومضبّبة منه عشان الأطراف ما تبقاش سودة. ده اللي كل الريلز بتستخدمه.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'video', label: 'الفيديو' },
      { k: 'aspect', t: 'select', label: 'النسبة', opts: [['9:16', '٩:١٦ (ريلز)'], ['1:1', '١:١'], ['4:5', '٤:٥']], val: '9:16' },
      { k: 'blur', t: 'range', label: 'قوة الضبابية', min: 4, max: 60, step: 2, val: 24 },
      { k: 'dark', t: 'range', label: 'تغميق الخلفية', min: 0, max: 0.8, step: 0.05, val: 0.25 },
    ],
    async run(ctx) {
      const v = await videoEl(ctx.files.file);
      const ar = (ctx.opts.aspect || '9:16').split(':').map(Number);
      const target = ar[0] / ar[1];
      const H = even(Math.min(1280, Math.max(v.videoHeight, Math.round(v.videoWidth / target))));
      const W = even(H * target);
      const blur = +ctx.opts.blur || 24;
      const dark = +ctx.opts.dark || 0;
      const bg = document.createElement('canvas');
      bg.width = Math.max(2, Math.round(W / 4)); bg.height = Math.max(2, Math.round(H / 4));
      const bx = bg.getContext('2d');
      const draw = (x, vid, t, WW, HH) => {
        const sw = vid.videoWidth, sh = vid.videoHeight;
        // الخلفية: نسخة صغيرة مموّهة مرة واحدة وبعدين بتتكبّر — أسرع بكتير من بلور على الكادر الكامل
        const s = Math.max(bg.width / sw, bg.height / sh);
        bx.save();
        try { bx.filter = 'blur(' + Math.max(1, Math.round(blur / 4)) + 'px)'; } catch (e) {}
        bx.drawImage(vid, (bg.width - sw * s) / 2, (bg.height - sh * s) / 2, sw * s, sh * s);
        bx.restore();
        x.drawImage(bg, 0, 0, WW, HH);
        if (dark > 0) { x.fillStyle = 'rgba(0,0,0,' + dark + ')'; x.fillRect(0, 0, WW, HH); }
        const fs = Math.min(WW / sw, HH / sh);
        x.drawImage(vid, (WW - sw * fs) / 2, (HH - sh * fs) / 2, sw * fs, sh * fs);
      };
      const dec = await WH.audioOf(ctx.files.file);
      const audio = dec ? { channels: dec.channels, sr: dec.sr } : null;
      const r = await recSegs(ctx, { file: ctx.files.file, W, H, fps: 30, segs: one(v), audio, draw, label: 'خلفية ضبابية' });
      return { blob: r.blob, name: 'warsha-blurbg.webm', info: Object.assign({}, r.info, { aspect: ctx.opts.aspect, blur }) };
    }
  });


  /* ---------- تسجيل الشاشة ---------- */
  add({
    id: 'vid-screen-rec', cat: 'editing', ico: '⏺',
    ar: 'تسجيل الشاشة', d: 'سجّل شاشتك أو نافذة → ملف فيديو جوّه المتصفح',
    inputs: [], modes: ['normal'],
    run: async (ctx) => {
      const opt = ctx.opts || {};
      const secs = Math.max(1, Math.min(1800, +(opt.seconds || 60)));
      let stream = opt.testStream || null;
      if (!stream) {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) throw new Error('المتصفح ده مش بيدعم تسجيل الشاشة.');
        stream = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 30 }, audio: true });
      }
      const mimes = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
      let mime = '';
      if (window.MediaRecorder) mime = mimes.find(m => MediaRecorder.isTypeSupported(m)) || '';
      const rec = new MediaRecorder(stream, mime ? { mimeType: mime, videoBitsPerSecond: 4000000 } : undefined);
      const chunks = [];
      rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
      const stopped = new Promise(res => { rec.onstop = res; });
      rec.start(500);
      const t0 = performance.now();
      await new Promise(res => {
        let done = false;
        const stop = () => { if (done) return; done = true; clearInterval(tick); try { if (rec.state !== 'inactive') rec.stop(); } catch (e) {} res(); };
        const tick = setInterval(() => {
          const el = (performance.now() - t0) / 1000;
          try { ctx.progress(Math.min(1, el / secs), 'بيسجّل… ' + el.toFixed(1) + ' ث'); } catch (e) {}
          if (el >= secs) stop();
        }, 200);
        if (ctx.signal) ctx.signal.addEventListener('abort', stop, { once: true });
        stream.getVideoTracks().forEach(tr => tr.addEventListener('ended', stop, { once: true }));
      });
      await stopped;
      stream.getTracks().forEach(t => { try { t.stop(); } catch (e) {} });
      const blob = new Blob(chunks, { type: (chunks[0] && chunks[0].type) || 'video/webm' });
      if (!blob.size) throw new Error('التسجيل طلع فاضي — جرّب تختار الشاشة تاني.');
      const url = URL.createObjectURL(blob);
      let w = 0, h = 0, dur = 0;
      try {
        const v = await WH.videoEl(url);
        if (!v.videoWidth) await new Promise(res => { v.onloadedmetadata = res; setTimeout(res, 1500); });
        w = v.videoWidth; h = v.videoHeight; dur = v.duration || 0;
      } catch (e) {}
      return { blob, name: 'warsha-screen.webm', info: { seconds: secs, w, h, dur: Math.round(dur * 100) / 100, size: blob.size } };
    }
  });

  T.TOOLS.push(...OUT);
})();
