/* ================= ورشة — موشن جرافيك: دفعة أولى (٢٠ أداة) ================= */
(function () {
  'use strict';
  const T = window.WarshaInTools;
  if (!T) return;
  const WH = T.helpers;
  const OUT = [];
  const add = t => { OUT.push(t); return t; };
  const rec = (ctx, o) => WH.recordFrames(ctx, o);
  const FONT = 'Tajawal, "Segoe UI", Arial, sans-serif';
  const SIZES = [['1080x1920', '٩:١٦ ريلز'], ['1080x1080', '١:١ مربع'], ['1920x1080', '١٦:٩'], ['720x1280', '٧٢٠×١٢٨٠ (أسرع)']];
  const dim = s => (s || '1080x1920').split('x').map(Number);
  const ease = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const clamp01 = v => Math.max(0, Math.min(1, v));

  function wrapText(x, text, maxW) {
    const out = [];
    for (const para of String(text).split('\n')) {
      let line = '';
      for (const w of para.split(/\s+/)) {
        const t = line ? line + ' ' + w : w;
        if (x.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t;
      }
      if (line) out.push(line);
    }
    return out;
  }
  /* بيصغّر الخط لحد ما النص يدخل، ولو لسه طويل بيلفّه على سطرين */
  function fitLines(x, text, maxW, size, weight) {
    const w = weight || 800;
    let s = size;
    x.font = w + ' ' + s + 'px ' + FONT;
    while (x.measureText(text).width > maxW && s > 16) { s -= 2; x.font = w + ' ' + s + 'px ' + FONT; }
    if (x.measureText(text).width <= maxW) return { size: s, lines: [text] };
    const words = String(text).split(/\s+/).filter(Boolean);
    if (words.length > 1) {
      let best = null;
      for (let k = 1; k < words.length; k++) {
        const a = words.slice(0, k).join(' '), b = words.slice(k).join(' ');
        const need = Math.max(x.measureText(a).width, x.measureText(b).width);
        if (!best || need < best.need) best = { a, b, need };
      }
      let s2 = s;
      x.font = w + ' ' + s2 + 'px ' + FONT;
      while (Math.max(x.measureText(best.a).width, x.measureText(best.b).width) > maxW && s2 > 16) { s2 -= 2; x.font = w + ' ' + s2 + 'px ' + FONT; }
      return { size: s2, lines: [best.a, best.b] };
    }
    return { size: s, lines: [text] };
  }
  function fitFont(x, text, maxW, size, weight) {
    let s = size;
    x.font = (weight || 800) + ' ' + s + 'px ' + FONT;
    while (x.measureText(text).width > maxW && s > 12) { s -= 2; x.font = (weight || 800) + ' ' + s + 'px ' + FONT; }
    return s;
  }

  /* ١) عنوان ثلاثي الأبعاد */
  add({
    id: 'mo-title-3d', cat: 'motion', ar: 'عنوان ثلاثي الأبعاد', ico: '🧊',
    d: 'عنوان بيلف في مساحة ثلاثية الأبعاد ويثبت في النص.',
    hint: 'بيستخدم تحويل منظوري (Perspective) على الكانفس — النص بيدخل مايل ويثبت. خلفية متدرجة وحركة ناعمة.',
    modes: ['normal'],
    inputs: [
      { k: 'text', t: 'text', label: 'العنوان', val: 'ورشة' },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1080x1920' },
      { k: 'c1', t: 'color', label: 'لون الخلفية ١', val: '#101828' },
      { k: 'c2', t: 'color', label: 'لون الخلفية ٢', val: '#1e3a8a' },
      { k: 'fg', t: 'color', label: 'لون النص', val: '#ffffff' },
      { k: 'dur', t: 'range', label: 'المدة (ث)', min: 2, max: 8, step: 0.5, val: 3.5 },
    ],
    async run(ctx) {
      const [W, H] = dim(ctx.opts.size);
      const dur = +ctx.opts.dur || 3.5;
      const text = (ctx.opts.text || '').trim() || 'ورشة';
      const draw = (x, t) => {
        const g = x.createLinearGradient(0, 0, W, H);
        g.addColorStop(0, ctx.opts.c1 || '#101828'); g.addColorStop(1, ctx.opts.c2 || '#1e3a8a');
        x.fillStyle = g; x.fillRect(0, 0, W, H);
        const p = clamp01(t / (dur * 0.55));
        const e = ease(p);
        const rotY = (1 - e) * 1.2;
        const fl = fitLines(x, text, W * 0.8, Math.round(H * 0.13), 800);
        const size = fl.size;
        const lh = size * 1.2;
        x.save();
        x.translate(W / 2, H / 2);
        // النص بيلف حوالين محوره — بنحسب أوسع عرض بعد التحويل عشان ما يطلعش برّه
        const shrink = Math.abs(Math.cos(rotY)) || 0.35;
        x.scale(Math.max(0.35, shrink), 1);
        x.transform(1, 0, 0, 1, 0, 0);
        x.globalAlpha = clamp01(p * 1.6);
        x.font = '800 ' + size + 'px ' + FONT;
        x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl';
        x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = size * 0.4;
        x.fillStyle = ctx.opts.fg || '#fff';
        fl.lines.forEach((l, i) => x.fillText(l, 0, (i - (fl.lines.length - 1) / 2) * lh));
        x.restore();
      };
      const r = await rec(ctx, { W, H, dur, fps: 30, mime: 'video/webm;codecs=vp9', label: 'عنوان 3D', draw });
      return { blob: r.blob, name: 'warsha-title3d.webm', info: Object.assign({}, r.info, { text: text.slice(0, 20) }) };
    }
  });

  /* ٢) نص متموج */
  add({
    id: 'mo-wave-text', cat: 'motion', ar: 'نص متموج', ico: '🌊',
    d: 'حروف النص بتموج زي الموج — حركة خفيفة وأنيقة.',
    hint: 'كل حرف بيتحرك بفرق بسيط في التوقيت، فالموجة بتمشي على الكلمة. تتحكم في السرعة والارتفاع.',
    modes: ['normal'],
    inputs: [
      { k: 'text', t: 'text', label: 'النص', val: 'ورشة' },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1080x1920' },
      { k: 'amp', t: 'range', label: 'ارتفاع الموجة', min: 4, max: 60, step: 2, val: 22 },
      { k: 'speed', t: 'range', label: 'السرعة', min: 0.5, max: 4, step: 0.5, val: 1.5 },
      { k: 'bg', t: 'color', label: 'الخلفية', val: '#0f1424' },
      { k: 'fg', t: 'color', label: 'لون النص', val: '#ffffff' },
      { k: 'dur', t: 'range', label: 'المدة (ث)', min: 2, max: 8, step: 0.5, val: 3 },
    ],
    async run(ctx) {
      const [W, H] = dim(ctx.opts.size);
      const dur = +ctx.opts.dur || 3;
      const amp = +ctx.opts.amp || 22, sp = +ctx.opts.speed || 1.5;
      const text = (ctx.opts.text || 'ورشة');
      const draw = (x, t) => {
        x.fillStyle = ctx.opts.bg || '#0f1424'; x.fillRect(0, 0, W, H);
        const size = fitLines(x, text, W * 0.84, Math.round(H * 0.12), 800).size;
        x.font = '800 ' + size + 'px ' + FONT;
        x.textBaseline = 'middle'; x.textAlign = 'center'; x.direction = 'rtl';
        x.fillStyle = ctx.opts.fg || '#fff';
        const chars = [...text];
        const totalW = x.measureText(text).width;
        // الحروف المنفصلة أعرض من الكلمة المتصلة — بنسوّي التقدّم على العرض المقيس
        const ws = chars.map(ch => x.measureText(ch).width);
        const sum = ws.reduce((a, b) => a + b, 0) || 1;
        const unit = Math.min(1, totalW / sum);
        let cx = W / 2 + totalW / 2;
        chars.forEach((ch, i) => {
          const w = ws[i] * unit;
          const y = H / 2 + Math.sin(t * sp * 3 + i * 0.6) * amp;
          x.fillText(ch, cx - w / 2, y);
          cx -= w;
        });
      };
      const r = await rec(ctx, { W, H, dur, fps: 30, mime: 'video/webm;codecs=vp9', label: 'نص متموج', draw });
      return { blob: r.blob, name: 'warsha-wave-text.webm', info: Object.assign({}, r.info, {}) };
    }
  });

  /* ٣) كشف بالضبابية */
  add({
    id: 'mo-blur-reveal', cat: 'motion', ar: 'كشف بالضبابية', ico: '🌫',
    d: 'النص أو الصورة بيبانوا من ضبابية لوضوح — انتقال ناعم.',
    hint: 'بيدخل من ضبابية عالية لصفر مع تكبير بسيط. ينفع كإنترو هادي أو عنوان في نهاية فيديو.',
    modes: ['normal'],
    inputs: [
      { k: 'text', t: 'text', label: 'النص', val: 'ورشة' },
      { k: 'img', t: 'image', label: 'صورة (اختياري)', optional: true },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1080x1920' },
      { k: 'bg', t: 'color', label: 'الخلفية', val: '#0b1020' },
      { k: 'fg', t: 'color', label: 'لون النص', val: '#ffffff' },
      { k: 'dur', t: 'range', label: 'المدة (ث)', min: 2, max: 8, step: 0.5, val: 3 },
    ],
    async run(ctx) {
      const [W, H] = dim(ctx.opts.size);
      const dur = +ctx.opts.dur || 3;
      const bm = ctx.files.img ? await WH.bitmap(ctx.files.img) : null;
      const draw = (x, t) => {
        x.fillStyle = ctx.opts.bg || '#0b1020'; x.fillRect(0, 0, W, H);
        const p = clamp01(t / (dur * 0.7));
        const blur = (1 - ease(p)) * 40;
        const scale = 1.15 - 0.15 * ease(p);
        x.save();
        x.globalAlpha = clamp01(p * 1.4);
        try { x.filter = 'blur(' + blur.toFixed(1) + 'px)'; } catch (e) {}
        if (bm) {
          const s = Math.min(W / bm.width, H * 0.8 / bm.height) * scale;
          x.drawImage(bm, (W - bm.width * s) / 2, (H - bm.height * s) / 2, bm.width * s, bm.height * s);
        } else {
          const base = fitFont(x, ctx.opts.text || 'ورشة', W * 0.72, Math.round(H * 0.12), 800);
          const size = Math.round(base * scale);
          x.font = '800 ' + size + 'px ' + FONT;
          x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl';
          x.fillStyle = ctx.opts.fg || '#fff';
          x.fillText(ctx.opts.text || 'ورشة', W / 2, H / 2);
        }
        x.restore();
      };
      const r = await rec(ctx, { W, H, dur, fps: 30, mime: 'video/webm;codecs=vp9', label: 'كشف بالضبابية', draw });
      return { blob: r.blob, name: 'warsha-blur-reveal.webm', info: Object.assign({}, r.info, { img: !!bm }) };
    }
  });

  /* ٤) نص بخلفية صورة */
  add({
    id: 'mo-mask-text', cat: 'motion', ar: 'نص بخلفية صورة', ico: '🅰',
    d: 'الصورة بتبان جوه حروف النص — عنوان سينمائي.',
    hint: 'بيتقصّ النص كقناع على الصورة. جرّب خط عريض وصورة فيها تفاصيل عشان الشكل يبان.',
    modes: ['normal'],
    inputs: [
      { k: 'img', t: 'image', label: 'الصورة' },
      { k: 'text', t: 'text', label: 'النص', val: 'ورشة' },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1080x1920' },
      { k: 'bg', t: 'color', label: 'الخلفية', val: '#000000' },
      { k: 'dur', t: 'range', label: 'المدة (ث)', min: 2, max: 8, step: 0.5, val: 3 },
    ],
    async run(ctx) {
      const [W, H] = dim(ctx.opts.size);
      const dur = +ctx.opts.dur || 3;
      const bm = await WH.bitmap(ctx.files.img);
      const draw = (x, t) => {
        x.fillStyle = ctx.opts.bg || '#000'; x.fillRect(0, 0, W, H);
        const p = clamp01(t / (dur * 0.6));
        const s = Math.max(W / bm.width, H / bm.height) * (1.05 + 0.05 * p);
        const ox = (W - bm.width * s) / 2, oy = (H - bm.height * s) / 2;
        const text = ctx.opts.text || 'ورشة';
        const size = fitFont(x, text, W * 0.82, Math.round(H * 0.28), 900);
        x.save();
        x.font = '900 ' + size + 'px ' + FONT;
        x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl';
        // نقنّع الصورة بالحروف
        const m = document.createElement('canvas');
        m.width = W; m.height = H;
        const mx = m.getContext('2d');
        mx.fillStyle = '#fff';
        mx.font = '900 ' + size + 'px ' + FONT;
        mx.textAlign = 'center'; mx.textBaseline = 'middle'; mx.direction = 'rtl';
        mx.fillText(text, W / 2, H / 2);
        x.globalCompositeOperation = 'source-over';
        const tmp = document.createElement('canvas');
        tmp.width = W; tmp.height = H;
        const tx = tmp.getContext('2d');
        tx.drawImage(bm, ox, oy, bm.width * s, bm.height * s);
        tx.globalCompositeOperation = 'destination-in';
        tx.drawImage(m, 0, 0);
        x.globalAlpha = clamp01(p * 1.5);
        x.drawImage(tmp, 0, 0);
        x.restore();
      };
      const r = await rec(ctx, { W, H, dur, fps: 30, mime: 'video/webm;codecs=vp9', label: 'نص بخلفية صورة', draw });
      return { blob: r.blob, name: 'warsha-masktext.webm', info: Object.assign({}, r.info, {}) };
    }
  });

  /* ٥) نص بينشق */
  add({
    id: 'mo-split-text', cat: 'motion', ar: 'نص بينشق نصين', ico: '↔',
    d: 'النص بينشق نصين ويتحركوا بعيد وبعدها يرجعوا.',
    hint: 'نصين متطابقين بيتحركوا في اتجاهين متعاكسين مع فراغ في النص — انتقال قوي للعناوين.',
    modes: ['normal'],
    inputs: [
      { k: 'text', t: 'text', label: 'النص', val: 'ورشة' },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1080x1920' },
      { k: 'bg', t: 'color', label: 'الخلفية', val: '#111827' },
      { k: 'fg', t: 'color', label: 'لون النص', val: '#f9fafb' },
      { k: 'dur', t: 'range', label: 'المدة (ث)', min: 2, max: 8, step: 0.5, val: 3 },
    ],
    async run(ctx) {
      const [W, H] = dim(ctx.opts.size);
      const dur = +ctx.opts.dur || 3;
      const text = ctx.opts.text || 'ورشة';
      const draw = (x, t) => {
        x.fillStyle = ctx.opts.bg || '#111827'; x.fillRect(0, 0, W, H);
        const size = fitFont(x, text, W * 0.72, Math.round(H * 0.16), 900);
        const cyc = (t % (dur / 2)) / (dur / 2);
        const off = Math.sin(cyc * Math.PI) * W * 0.08;
        x.font = '900 ' + size + 'px ' + FONT;
        x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl';
        x.fillStyle = ctx.opts.fg || '#f9fafb';
        x.save();
        x.beginPath(); x.rect(0, 0, W / 2 + off / 2, H); x.clip();
        x.fillText(text, W / 2 - off, H / 2);
        x.restore();
        x.save();
        x.beginPath(); x.rect(W / 2 - off / 2, 0, W, H); x.clip();
        x.fillText(text, W / 2 + off, H / 2);
        x.restore();
      };
      const r = await rec(ctx, { W, H, dur, fps: 30, mime: 'video/webm;codecs=vp9', label: 'نص بينشق', draw });
      return { blob: r.blob, name: 'warsha-splittext.webm', info: Object.assign({}, r.info, {}) };
    }
  });

  /* ٦) نص جليتش */
  add({
    id: 'mo-glitch-text', cat: 'motion', ar: 'نص جليتش', ico: '📺',
    d: 'نص بيتقطّع بألوان وإزاحات — شكل إشارة تالفة.',
    hint: 'إزاحات أفقية عشوائية + قنوات ألوان منفصلة. الحركة عشوائية فكل تصدير يطلع مختلف.',
    modes: ['normal'],
    inputs: [
      { k: 'text', t: 'text', label: 'النص', val: 'ورشة' },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1080x1920' },
      { k: 'amount', t: 'range', label: 'شدة الجليتش', min: 4, max: 40, step: 2, val: 16 },
      { k: 'bg', t: 'color', label: 'الخلفية', val: '#000000' },
      { k: 'dur', t: 'range', label: 'المدة (ث)', min: 1, max: 6, step: 0.5, val: 2 },
    ],
    async run(ctx) {
      const [W, H] = dim(ctx.opts.size);
      const dur = +ctx.opts.dur || 2;
      const amt = +ctx.opts.amount || 16;
      const text = ctx.opts.text || 'ورشة';
      const draw = (x, t) => {
        x.fillStyle = ctx.opts.bg || '#000'; x.fillRect(0, 0, W, H);
        const size = fitFont(x, text, W * 0.74, Math.round(H * 0.15), 900);
        x.font = '900 ' + size + 'px ' + FONT;
        x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl';
        const jitter = () => (Math.random() - 0.5) * amt * 2;
        x.globalCompositeOperation = 'lighter';
        x.fillStyle = '#ff0044'; x.fillText(text, W / 2 + jitter(), H / 2 + jitter());
        x.fillStyle = '#00ffe0'; x.fillText(text, W / 2 + jitter(), H / 2 + jitter());
        x.globalCompositeOperation = 'source-over';
        x.fillStyle = '#fff'; x.fillText(text, W / 2 + jitter() * 0.3, H / 2);
        for (let i = 0; i < 6; i++) {
          const y = Math.random() * H;
          x.fillStyle = 'rgba(255,255,255,.08)';
          x.fillRect(0, y, W, Math.random() * 6 + 1);
        }
      };
      const r = await rec(ctx, { W, H, dur, fps: 30, mime: 'video/webm;codecs=vp9', label: 'جليتش', draw });
      return { blob: r.blob, name: 'warsha-glitch-text.webm', info: Object.assign({}, r.info, {}) };
    }
  });

  /* ٧) كلمات بتلف */
  add({
    id: 'mo-rotate-words', cat: 'motion', ar: 'كلمات بتلف', ico: '🔄',
    d: 'كلمة بتطلع وكلمة تانية بتيجي مكانها بدوران — سلسلة كلمات.',
    hint: 'اكتب الكلمات مفصولة بفاصلة. كل كلمة بتدخل بدوران وتطلع، واللي بعدها بياخد مكانها.',
    modes: ['normal'],
    inputs: [
      { k: 'words', t: 'text', label: 'الكلمات (بفاصلة)', val: 'سريع,أسهل,مجاني' },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1080x1920' },
      { k: 'bg', t: 'color', label: 'الخلفية', val: '#0f172a' },
      { k: 'fg', t: 'color', label: 'لون الكلمة', val: '#fbbf24' },
      { k: 'dur', t: 'range', label: 'مدة الكلمة (ث)', min: 0.6, max: 2.5, step: 0.1, val: 1.2 },
    ],
    async run(ctx) {
      const [W, H] = dim(ctx.opts.size);
      const words = String(ctx.opts.words || 'ورشة').split(',').map(s => s.trim()).filter(Boolean);
      const per = +ctx.opts.dur || 1.2;
      const dur = per * words.length;
      const draw = (x, t) => {
        x.fillStyle = ctx.opts.bg || '#0f172a'; x.fillRect(0, 0, W, H);
        const idx = Math.min(words.length - 1, Math.floor(t / per));
        const local = (t % per) / per;
        const w = words[idx];
        const size = fitFont(x, w, W * 0.8, Math.round(H * 0.16), 900);
        const rot = (local < 0.25 ? (1 - local / 0.25) * -0.5 : local > 0.85 ? (local - 0.85) / 0.15 * 0.5 : 0);
        const alpha = local < 0.2 ? local / 0.2 : local > 0.85 ? (1 - local) / 0.15 : 1;
        x.save();
        x.translate(W / 2, H / 2);
        x.rotate(rot);
        x.globalAlpha = clamp01(alpha);
        x.font = '900 ' + size + 'px ' + FONT;
        x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl';
        x.fillStyle = ctx.opts.fg || '#fbbf24';
        x.fillText(w, 0, 0);
        x.restore();
      };
      const r = await rec(ctx, { W, H, dur, fps: 30, mime: 'video/webm;codecs=vp9', label: 'كلمات بتلف', draw });
      return { blob: r.blob, name: 'warsha-rotate-words.webm', info: Object.assign({}, r.info, { words: words.length }) };
    }
  });

  /* ٨) حروف بتقع */
  add({
    id: 'mo-letter-fall', cat: 'motion', ar: 'حروف بتقع', ico: '🔤',
    d: 'حروف النص بتقع من فوق وتركّب الكلمة.',
    hint: 'كل حرف بيقع بجاذبية وارتداد بسيط على السطر. الترتيب عشوائي شوية عشان يبان طبيعي.',
    modes: ['normal'],
    inputs: [
      { k: 'text', t: 'text', label: 'النص', val: 'ورشة' },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1080x1920' },
      { k: 'bg', t: 'color', label: 'الخلفية', val: '#111827' },
      { k: 'fg', t: 'color', label: 'لون النص', val: '#ffffff' },
      { k: 'dur', t: 'range', label: 'المدة (ث)', min: 1.5, max: 6, step: 0.5, val: 2.5 },
    ],
    async run(ctx) {
      const [W, H] = dim(ctx.opts.size);
      const dur = +ctx.opts.dur || 2.5;
      const text = ctx.opts.text || 'ورشة';
      const chars = [...text];
      const delays = chars.map((_, i) => 0.06 * i + Math.random() * 0.05);
      const draw = (x, t) => {
        x.fillStyle = ctx.opts.bg || '#111827'; x.fillRect(0, 0, W, H);
        const size = fitFont(x, text, W * 0.84, Math.round(H * 0.16), 900);
        x.font = '900 ' + size + 'px ' + FONT;
        x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl';
        x.fillStyle = ctx.opts.fg || '#fff';
        const totalW = x.measureText(text).width;
        let cx = W / 2 + totalW / 2;
        chars.forEach((ch, i) => {
          const w = x.measureText(ch).width;
          const p = clamp01((t - delays[i]) / 0.6);
          const e = 1 - Math.pow(1 - p, 3);
          const y = H / 2 - (1 - e) * H * 0.9 + Math.sin(p * Math.PI) * (1 - e) * 0;
          x.globalAlpha = clamp01(p * 2);
          x.fillText(ch, cx - w / 2, y);
          cx -= w;
        });
        x.globalAlpha = 1;
      };
      const r = await rec(ctx, { W, H, dur, fps: 30, mime: 'video/webm;codecs=vp9', label: 'حروف بتقع', draw });
      return { blob: r.blob, name: 'warsha-letterfall.webm', info: Object.assign({}, r.info, {}) };
    }
  });

  /* ٩) عدّاد أرقام بيلف */
  add({
    id: 'mo-odometer', cat: 'motion', ar: 'عدّاد أرقام بيلف', ico: '🔢',
    d: 'رقم بيكبر والأرقام بتلف زي عدّاد المسافة.',
    hint: 'كل خانة بتلف للأرقام اللي بعدها. مناسب للأرقام الكبيرة (متابعين، مبيعات، إنجاز).',
    modes: ['normal'],
    inputs: [
      { k: 'from', t: 'number', label: 'من', val: 0, min: 0, max: 1000000, step: 1 },
      { k: 'to', t: 'number', label: 'إلى', val: 12500, min: 1, max: 100000000, step: 1 },
      { k: 'label', t: 'text', label: 'كلمة تحت (اختياري)', val: '' },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1080x1920' },
      { k: 'bg', t: 'color', label: 'الخلفية', val: '#0b1020' },
      { k: 'fg', t: 'color', label: 'لون الرقم', val: '#2fd07a' },
      { k: 'dur', t: 'range', label: 'المدة (ث)', min: 1.5, max: 6, step: 0.5, val: 3 },
    ],
    async run(ctx) {
      const [W, H] = dim(ctx.opts.size);
      const dur = +ctx.opts.dur || 3;
      const from = +ctx.opts.from || 0, to = Math.max(from + 1, +ctx.opts.to || 100);
      const draw = (x, t) => {
        x.fillStyle = ctx.opts.bg || '#0b1020'; x.fillRect(0, 0, W, H);
        const p = ease(clamp01(t / (dur * 0.8)));
        const val = Math.round(from + (to - from) * p);
        const str = val.toLocaleString('en-US');
        const widest = Math.max(from, to).toLocaleString('en-US');
        let size = Math.round(H * 0.14);
        x.font = '900 ' + size + 'px ui-monospace, Consolas, monospace';
        while (x.measureText(widest).width > W * 0.82 && size > 18) { size -= 2; x.font = '900 ' + size + 'px ui-monospace, Consolas, monospace'; }
        x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'ltr';
        x.fillStyle = ctx.opts.fg || '#2fd07a';
        const w = x.measureText(str).width;
        let cx = W / 2 - w / 2;
        [...str].forEach(ch => {
          const cw = x.measureText(ch).width;
          x.fillText(ch, cx + cw / 2, H / 2);
          cx += cw;
        });
        if ((ctx.opts.label || '').trim()) {
          const lf = fitFont(x, ctx.opts.label.trim(), W * 0.8, Math.round(H * 0.035), 600);
          x.font = '600 ' + lf + 'px ' + FONT;
          x.direction = 'rtl';
          x.fillStyle = 'rgba(255,255,255,.7)';
          x.fillText(ctx.opts.label.trim(), W / 2, H / 2 + size * 0.85);
        }
      };
      const r = await rec(ctx, { W, H, dur, fps: 30, mime: 'video/webm;codecs=vp9', label: 'عدّاد بيلف', draw });
      return { blob: r.blob, name: 'warsha-odometer.webm', info: Object.assign({}, r.info, { from, to }) };
    }
  });

  /* ١٠) خط زمني متحرك */
  add({
    id: 'mo-timeline', cat: 'motion', ar: 'خط زمني متحرك', ico: '📅',
    d: 'خط بيمتد وبتظهر عليه نقاط بترتيب — مراحل أو أحداث.',
    hint: 'اكتب النقاط مفصولة بفاصلة. الخط بيرسم الأول وبعدها النقاط بتظهر واحدة ورا التانية بنبضة.',
    modes: ['normal'],
    inputs: [
      { k: 'points', t: 'text', label: 'النقاط (بفاصلة)', val: 'فكرة,تصميم,تنفيذ,نشر' },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1080x1920' },
      { k: 'bg', t: 'color', label: 'الخلفية', val: '#0f1424' },
      { k: 'fg', t: 'color', label: 'اللون', val: '#6f8cff' },
      { k: 'dur', t: 'range', label: 'المدة (ث)', min: 2, max: 8, step: 0.5, val: 4 },
    ],
    async run(ctx) {
      const [W, H] = dim(ctx.opts.size);
      const dur = +ctx.opts.dur || 4;
      const pts = String(ctx.opts.points || '١,٢,٣').split(',').map(s => s.trim()).filter(Boolean);
      const draw = (x, t) => {
        x.fillStyle = ctx.opts.bg || '#0f1424'; x.fillRect(0, 0, W, H);
        const col = ctx.opts.fg || '#6f8cff';
        const y = H / 2;
        const x0 = W * 0.12, x1 = W * 0.88;
        const p = clamp01(t / (dur * 0.35));
        x.strokeStyle = col; x.lineWidth = Math.max(3, W * 0.008);
        x.beginPath(); x.moveTo(x0, y); x.lineTo(x0 + (x1 - x0) * ease(p), y); x.stroke();
        const slot = (x1 - x0) / pts.length;
        let fs = Math.round(H * 0.03);
        for (const pt of pts) fs = Math.min(fs, fitFont(x, pt, slot * 0.92, Math.round(H * 0.03), 700));
        x.font = '700 ' + fs + 'px ' + FONT;
        x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl';
        pts.forEach((pt, i) => {
          const px = x0 + (x1 - x0) * (pts.length - 1 - i + 0.5) / pts.length; // الأول على اليمين (عربي)
          const pp = clamp01((t - dur * 0.3 - i * 0.18) / 0.3);
          if (pp <= 0) return;
          const r = Math.max(4, W * 0.012) * (1 + Math.sin(pp * Math.PI) * 0.6);
          x.fillStyle = col;
          x.beginPath(); x.arc(px, y, r, 0, Math.PI * 2); x.fill();
          x.fillStyle = '#fff';
          x.globalAlpha = pp;
          x.fillText(pt, px, y - fs * 1.6);
          x.globalAlpha = 1;
        });
      };
      const r = await rec(ctx, { W, H, dur, fps: 30, mime: 'video/webm;codecs=vp9', label: 'خط زمني', draw });
      return { blob: r.blob, name: 'warsha-timeline.webm', info: Object.assign({}, r.info, { points: pts.length }) };
    }
  });

  /* ١١) مقارنة بشريطين */
  add({
    id: 'mo-compare-bars', cat: 'motion', ar: 'مقارنة بشريطين', ico: '📊',
    d: 'شريطين بيتملوا لحد رقمين — مقارنة واضحة في فيديو.',
    hint: 'اكتب اسم ورقم لكل شريط. الأشرطة بتتملا بنسبة بعض، والأرقام بتعدّ مع الحركة.',
    modes: ['normal'],
    inputs: [
      { k: 'a', t: 'text', label: 'الأول (اسم: رقم)', val: 'قبل: 120' },
      { k: 'b', t: 'text', label: 'التاني (اسم: رقم)', val: 'بعد: 340' },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1080x1920' },
      { k: 'c1', t: 'color', label: 'لون الأول', val: '#6f8cff' },
      { k: 'c2', t: 'color', label: 'لون التاني', val: '#2fd07a' },
      { k: 'bg', t: 'color', label: 'الخلفية', val: '#0f1424' },
      { k: 'dur', t: 'range', label: 'المدة (ث)', min: 1.5, max: 6, step: 0.5, val: 3 },
    ],
    async run(ctx) {
      const [W, H] = dim(ctx.opts.size);
      const dur = +ctx.opts.dur || 3;
      const parse = s => {
        const parts = String(s || '').split(':');
        return { name: (parts[0] || '').trim(), val: Math.max(0, parseFloat(parts[1]) || 0) };
      };
      const A = parse(ctx.opts.a), B = parse(ctx.opts.b);
      const max = Math.max(A.val, B.val, 1);
      const draw = (x, t) => {
        x.fillStyle = ctx.opts.bg || '#0f1424'; x.fillRect(0, 0, W, H);
        const p = ease(clamp01(t / (dur * 0.7)));
        const barH = H * 0.06, gap = H * 0.18;
        const maxW = W * 0.72;
        const rows = [{ d: A, c: ctx.opts.c1 || '#6f8cff', y: H / 2 - gap / 2 }, { d: B, c: ctx.opts.c2 || '#2fd07a', y: H / 2 + gap / 2 }];
        rows.forEach(r => {
          const w = maxW * (r.d.val / max) * p;
          x.fillStyle = 'rgba(255,255,255,.08)';
          x.fillRect(W * 0.14, r.y, maxW, barH);
          x.fillStyle = r.c;
          x.fillRect(W * 0.14, r.y, w, barH);
          const fs = Math.round(H * 0.032);
          const nfs = fitFont(x, r.d.name, maxW * 0.9, fs, 700);
          x.font = '700 ' + nfs + 'px ' + FONT;
          x.direction = 'rtl'; x.textAlign = 'right'; x.textBaseline = 'middle';
          x.fillStyle = '#fff';
          x.fillText(r.d.name, W * 0.86, r.y - fs * 0.9);
          x.textAlign = 'left';
          x.fillText(Math.round(r.d.val * p).toLocaleString('en-US'), W * 0.14 + w + fs * 0.3, r.y + barH / 2);
        });
      };
      const r = await rec(ctx, { W, H, dur, fps: 30, mime: 'video/webm;codecs=vp9', label: 'مقارنة', draw });
      return { blob: r.blob, name: 'warsha-compare-bars.webm', info: Object.assign({}, r.info, { a: A.val, b: B.val }) };
    }
  });

  /* ١٢) دونات تقدم */
  add({
    id: 'mo-donut', cat: 'motion', ar: 'دونات نسبة', ico: '◕',
    d: 'دايرة بتتكمل لحد نسبة معيّنة مع رقم في النص.',
    hint: 'النسبة بتتحرك من صفر للرقم اللي تحدده، والدايرة بتتملا معاها. مناسب للإنجاز أو التقدم.',
    modes: ['normal'],
    inputs: [
      { k: 'pct', t: 'range', label: 'النسبة %', min: 1, max: 100, step: 1, val: 78 },
      { k: 'label', t: 'text', label: 'كلمة تحت', val: '' },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1080x1920' },
      { k: 'fg', t: 'color', label: 'لون الدايرة', val: '#2fd07a' },
      { k: 'bg', t: 'color', label: 'الخلفية', val: '#0b1020' },
      { k: 'dur', t: 'range', label: 'المدة (ث)', min: 1.5, max: 6, step: 0.5, val: 3 },
    ],
    async run(ctx) {
      const [W, H] = dim(ctx.opts.size);
      const dur = +ctx.opts.dur || 3;
      const pct = +ctx.opts.pct || 78;
      const draw = (x, t) => {
        x.fillStyle = ctx.opts.bg || '#0b1020'; x.fillRect(0, 0, W, H);
        const p = ease(clamp01(t / (dur * 0.75)));
        const R = Math.min(W, H) * 0.3;
        const lw = R * 0.22;
        x.lineWidth = lw; x.lineCap = 'round';
        x.strokeStyle = 'rgba(255,255,255,.1)';
        x.beginPath(); x.arc(W / 2, H / 2, R, 0, Math.PI * 2); x.stroke();
        x.strokeStyle = ctx.opts.fg || '#2fd07a';
        x.beginPath(); x.arc(W / 2, H / 2, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (pct / 100) * p); x.stroke();
        const fs = Math.round(R * 0.5);
        x.font = '900 ' + fs + 'px ' + FONT;
        x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'ltr';
        x.fillStyle = '#fff';
        x.fillText(Math.round(pct * p) + '%', W / 2, H / 2);
        if ((ctx.opts.label || '').trim()) {
          const lf = fitFont(x, ctx.opts.label.trim(), W * 0.8, Math.round(H * 0.03), 600);
          x.font = '600 ' + lf + 'px ' + FONT;
          x.direction = 'rtl';
          x.fillStyle = 'rgba(255,255,255,.75)';
          x.fillText(ctx.opts.label.trim(), W / 2, H / 2 + R + lw * 0.7 + lf * 1.1);
        }
      };
      const r = await rec(ctx, { W, H, dur, fps: 30, mime: 'video/webm;codecs=vp9', label: 'دونات', draw });
      return { blob: r.blob, name: 'warsha-donut.webm', info: Object.assign({}, r.info, { pct }) };
    }
  });

  /* ١٣) عدّاد سرعة */
  add({
    id: 'mo-gauge', cat: 'motion', ar: 'عدّاد سرعة', ico: '🏎',
    d: 'مؤشر بيلف على قوس لحد قيمة — سرعة أو نتيجة.',
    hint: 'قوس نصف دايرة مع مؤشر ورقم بيتحرك. تتحكم في أقصى قيمة والوحدة.',
    modes: ['normal'],
    inputs: [
      { k: 'val', t: 'number', label: 'القيمة', val: 87, min: 0, max: 1000, step: 1 },
      { k: 'max', t: 'number', label: 'أقصى قيمة', val: 100, min: 1, max: 1000, step: 1 },
      { k: 'unit', t: 'text', label: 'الوحدة', val: '' },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1080x1920' },
      { k: 'fg', t: 'color', label: 'اللون', val: '#f59e0b' },
      { k: 'bg', t: 'color', label: 'الخلفية', val: '#111827' },
      { k: 'dur', t: 'range', label: 'المدة (ث)', min: 1.5, max: 6, step: 0.5, val: 3 },
    ],
    async run(ctx) {
      const [W, H] = dim(ctx.opts.size);
      const dur = +ctx.opts.dur || 3;
      const val = +ctx.opts.val || 0, mx = Math.max(1, +ctx.opts.max || 100);
      const draw = (x, t) => {
        x.fillStyle = ctx.opts.bg || '#111827'; x.fillRect(0, 0, W, H);
        const p = ease(clamp01(t / (dur * 0.75)));
        const R = Math.min(W, H) * 0.3;
        const cx = W / 2, cy = H / 2 + R * 0.35;
        x.lineWidth = R * 0.16; x.lineCap = 'round';
        x.strokeStyle = 'rgba(255,255,255,.1)';
        x.beginPath(); x.arc(cx, cy, R, Math.PI, Math.PI * 2); x.stroke();
        const frac = Math.min(1, (val / mx)) * p;
        x.strokeStyle = ctx.opts.fg || '#f59e0b';
        x.beginPath(); x.arc(cx, cy, R, Math.PI, Math.PI + Math.PI * frac); x.stroke();
        const fs = Math.round(R * 0.42);
        x.font = '900 ' + fs + 'px ' + FONT;
        x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'ltr';
        x.fillStyle = '#fff';
        x.fillText(Math.round(val * p).toString(), cx, cy - fs * 0.2);
        if ((ctx.opts.unit || '').trim()) {
          const uf = fitFont(x, ctx.opts.unit.trim(), R * 1.7, Math.round(fs * 0.4), 600);
          x.font = '600 ' + uf + 'px ' + FONT;
          x.fillStyle = 'rgba(255,255,255,.7)';
          x.fillText(ctx.opts.unit.trim(), cx, cy + fs * 0.5);
        }
      };
      const r = await rec(ctx, { W, H, dur, fps: 30, mime: 'video/webm;codecs=vp9', label: 'عدّاد سرعة', draw });
      return { blob: r.blob, name: 'warsha-gauge.webm', info: Object.assign({}, r.info, { val, max: mx }) };
    }
  });

  /* ١٤) كول أوت */
  add({
    id: 'mo-callout', cat: 'motion', ar: 'كول أوت وسهم', ico: '➤',
    d: 'سهم بيرسم نفسه ويشاور على نقطة مع كارت نص.',
    hint: 'بتحدد مكان النقطة (نسب من الصورة) والسهم بيرسم تدريجيًا والكارت بيطلع بعدها. مناسب لشرح صورة أو منتج.',
    modes: ['normal'],
    inputs: [
      { k: 'img', t: 'image', label: 'الصورة' },
      { k: 'text', t: 'text', label: 'نص الكارت', val: '' },
      { k: 'x', t: 'range', label: 'مكان النقطة (أفقي %)', min: 5, max: 95, step: 5, val: 60 },
      { k: 'y', t: 'range', label: 'مكان النقطة (رأسي %)', min: 5, max: 95, step: 5, val: 40 },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1080x1920' },
      { k: 'dur', t: 'range', label: 'المدة (ث)', min: 2, max: 8, step: 0.5, val: 3.5 },
    ],
    async run(ctx) {
      const [W, H] = dim(ctx.opts.size);
      const dur = +ctx.opts.dur || 3.5;
      const bm = await WH.bitmap(ctx.files.img);
      const tx = W * (+ctx.opts.x || 60) / 100, ty = H * (+ctx.opts.y || 40) / 100;
      const draw = (x, t) => {
        const s = Math.max(W / bm.width, H / bm.height);
        x.drawImage(bm, (W - bm.width * s) / 2, (H - bm.height * s) / 2, bm.width * s, bm.height * s);
        const p1 = clamp01(t / (dur * 0.35));
        const p2 = clamp01((t - dur * 0.3) / (dur * 0.3));
        // نقطة
        x.fillStyle = 'rgba(255,255,255,.95)';
        x.beginPath(); x.arc(tx, ty, Math.max(6, W * 0.014) * (1 + Math.sin(t * 6) * 0.15), 0, Math.PI * 2); x.fill();
        x.strokeStyle = '#ff3b30'; x.lineWidth = Math.max(3, W * 0.008);
        x.beginPath(); x.arc(tx, ty, Math.max(12, W * 0.03) * (0.6 + 0.4 * p1), 0, Math.PI * 2 * p1); x.stroke();
        // سهم للكارت — الكارت بيتثبّت جوه الكادر
        const hasTxt = !!(ctx.opts.text || '').trim();
        const fs = Math.round(H * 0.028);
        let lines = [], bw = 0, bh = 0;
        if (hasTxt) {
          x.font = '700 ' + fs + 'px ' + FONT;
          x.direction = 'rtl';
          lines = wrapText(x, ctx.opts.text.trim(), W * 0.34);
          bw = Math.min(W * 0.5, Math.max(...lines.map(l => x.measureText(l).width)) + fs * 1.6);
          bh = lines.length * fs * 1.4 + fs;
        }
        const mgx = bw / 2 + W * 0.03, mgy = bh / 2 + H * 0.02;
        const cardX = Math.min(W - mgx, Math.max(mgx, tx > W / 2 ? W * 0.2 : W * 0.8));
        const cardY = Math.min(H - mgy, Math.max(mgy, ty > H / 2 ? H * 0.16 : H * 0.84));
        x.strokeStyle = '#fff'; x.lineWidth = Math.max(3, W * 0.006);
        x.beginPath();
        x.moveTo(tx, ty);
        x.lineTo(tx + (cardX - tx) * ease(p1), ty + (cardY - ty) * ease(p1));
        x.stroke();
        if (p2 > 0 && hasTxt) {
          x.font = '700 ' + fs + 'px ' + FONT;
          x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'middle';
          x.globalAlpha = p2;
          x.fillStyle = 'rgba(0,0,0,.72)';
          x.fillRect(cardX - bw / 2, cardY - bh / 2, bw, bh);
          x.fillStyle = '#fff';
          lines.forEach((l, i) => x.fillText(l, cardX, cardY - bh / 2 + fs * 0.9 + i * fs * 1.4));
          x.globalAlpha = 1;
        }
      };
      const r = await rec(ctx, { W, H, dur, fps: 30, mime: 'video/webm;codecs=vp9', label: 'كول أوت', draw });
      return { blob: r.blob, name: 'warsha-callout.webm', info: Object.assign({}, r.info, { at: [+ctx.opts.x, +ctx.opts.y] }) };
    }
  });

  /* ١٥) خط تحت الكلام */
  add({
    id: 'mo-underline', cat: 'motion', ar: 'خط تحت الكلام', ico: '✏',
    d: 'خط بيتحط تحت الكلمة ويتحرك زي القلم — توكيد سريع.',
    hint: 'الخط بيرسم من اليمين للشمال (زي الكتابة العربية) مع ميل بسيط زي الماركر. مناسب لتأكيد كلمة في فيديو تعليمي.',
    modes: ['normal'],
    inputs: [
      { k: 'text', t: 'text', label: 'النص', val: 'أهم نقطة' },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1080x1920' },
      { k: 'bg', t: 'color', label: 'الخلفية', val: '#ffffff' },
      { k: 'fg', t: 'color', label: 'لون النص', val: '#111111' },
      { k: 'mark', t: 'color', label: 'لون الخط', val: '#f59e0b' },
      { k: 'dur', t: 'range', label: 'المدة (ث)', min: 1.5, max: 5, step: 0.5, val: 2.5 },
    ],
    async run(ctx) {
      const [W, H] = dim(ctx.opts.size);
      const dur = +ctx.opts.dur || 2.5;
      const draw = (x, t) => {
        x.fillStyle = ctx.opts.bg || '#fff'; x.fillRect(0, 0, W, H);
        const text = ctx.opts.text || 'أهم نقطة';
        const size = fitFont(x, text, W * 0.82, Math.round(H * 0.11));
        x.font = '800 ' + size + 'px ' + FONT;
        x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl';
        x.fillStyle = ctx.opts.fg || '#111';
        const tw = x.measureText(text).width;
        x.fillText(text, W / 2, H / 2);
        const p = ease(clamp01((t - dur * 0.25) / (dur * 0.5)));
        if (p > 0) {
          x.strokeStyle = ctx.opts.mark || '#f59e0b';
          x.lineWidth = size * 0.12; x.lineCap = 'round';
          x.beginPath();
          x.moveTo(W / 2 + tw / 2, H / 2 + size * 0.6);
          x.lineTo(W / 2 + tw / 2 - tw * p, H / 2 + size * 0.6 - tw * p * 0.04);
          x.stroke();
        }
      };
      const r = await rec(ctx, { W, H, dur, fps: 30, mime: 'video/webm;codecs=vp9', label: 'خط تحت الكلام', draw });
      return { blob: r.blob, name: 'warsha-underline.webm', info: Object.assign({}, r.info, {}) };
    }
  });

  /* ١٦) شريط أخبار رأسي */
  add({
    id: 'mo-ticker-vertical', cat: 'motion', ar: 'شريط أخبار رأسي', ico: '⬍',
    d: 'قايمة بتطلع لفوق في شريط جانبي — أخبار أو مميزات.',
    hint: 'اكتب العناصر مفصولة بفاصلة. الشريط بيلف ويعيد من الأول لما يخلص. مناسب للمميزات والأسعار.',
    modes: ['normal'],
    inputs: [
      { k: 'items', t: 'text', label: 'العناصر (بفاصلة)', val: 'مجاني,بدون حساب,يعمل أوفلاين' },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1080x1920' },
      { k: 'bg', t: 'color', label: 'الخلفية', val: '#0b1020' },
      { k: 'fg', t: 'color', label: 'اللون', val: '#2fd07a' },
      { k: 'speed', t: 'range', label: 'السرعة', min: 20, max: 160, step: 10, val: 60 },
      { k: 'dur', t: 'range', label: 'المدة (ث)', min: 2, max: 8, step: 0.5, val: 4 },
    ],
    async run(ctx) {
      const [W, H] = dim(ctx.opts.size);
      const dur = +ctx.opts.dur || 4;
      const items = String(ctx.opts.items || '').split(',').map(s => s.trim()).filter(Boolean);
      const sp = +ctx.opts.speed || 60;
      const draw = (x, t) => {
        x.fillStyle = ctx.opts.bg || '#0b1020'; x.fillRect(0, 0, W, H);
        const fs0 = Math.round(H * 0.045);
        let fs = fs0;
        for (const it of items) fs = Math.min(fs, fitFont(x, it, W * 0.88, fs0, 700));
        x.font = '700 ' + fs + 'px ' + FONT;
        x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'middle';
        const gap = fs * 2.2;
        const totalH = items.length * gap;
        const off = (t * sp) % (totalH + H);
        items.forEach((it, i) => {
          const y = H + gap * i - off;
          if (y < -gap || y > H + gap) return;
          x.fillStyle = ctx.opts.fg || '#2fd07a';
          x.fillText(it, W / 2, y);
        });
      };
      const r = await rec(ctx, { W, H, dur, fps: 30, mime: 'video/webm;codecs=vp9', label: 'شريط رأسي', draw });
      return { blob: r.blob, name: 'warsha-vticker.webm', info: Object.assign({}, r.info, { items: items.length }) };
    }
  });

  /* ١٧) ضوء بيكشف النص */
  add({
    id: 'mo-spotlight', cat: 'motion', ar: 'ضوء بيكشف النص', ico: '🔦',
    d: 'بقعة ضوء بتتحرك على النص في الظلام وتكشفه.',
    hint: 'النص مطفي والبقعة اللي بتعدي عليه بتنوّره. حركة البقعة من اليمين للشمال مع نبض خفيف.',
    modes: ['normal'],
    inputs: [
      { k: 'text', t: 'text', label: 'النص', val: 'ورشة' },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1080x1920' },
      { k: 'bg', t: 'color', label: 'الخلفية', val: '#05070f' },
      { k: 'fg', t: 'color', label: 'لون النص', val: '#ffffff' },
      { k: 'dur', t: 'range', label: 'المدة (ث)', min: 2, max: 8, step: 0.5, val: 4 },
    ],
    async run(ctx) {
      const [W, H] = dim(ctx.opts.size);
      const dur = +ctx.opts.dur || 4;
      const text = ctx.opts.text || 'ورشة';
      const draw = (x, t) => {
        x.fillStyle = ctx.opts.bg || '#05070f'; x.fillRect(0, 0, W, H);
        const size = fitFont(x, text, W * 0.76, Math.round(H * 0.14), 900);
        const p = (Math.sin((t / dur) * Math.PI * 2 - Math.PI / 2) + 1) / 2;
        const cx = W * 0.15 + W * 0.7 * p;
        const R = Math.min(W, H) * 0.28;
        x.save();
        x.font = '900 ' + size + 'px ' + FONT;
        x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl';
        x.fillStyle = 'rgba(255,255,255,.09)';
        x.fillText(text, W / 2, H / 2);
        x.beginPath(); x.arc(cx, H / 2, R, 0, Math.PI * 2); x.clip();
        const g = x.createRadialGradient(cx, H / 2, 0, cx, H / 2, R);
        g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(255,255,255,.15)');
        x.fillStyle = g;
        x.font = '900 ' + size + 'px ' + FONT;
        x.fillText(text, W / 2, H / 2);
        x.restore();
      };
      const r = await rec(ctx, { W, H, dur, fps: 30, mime: 'video/webm;codecs=vp9', label: 'بقعة ضوء', draw });
      return { blob: r.blob, name: 'warsha-spotlight.webm', info: Object.assign({}, r.info, {}) };
    }
  });

  /* ١٨) كريدتس */
  add({
    id: 'mo-credits', cat: 'motion', ar: 'كريدتس بتطلع', ico: '📜',
    d: 'أسماء أو شكر بيطلعوا لفوق زي آخر الفيلم.',
    hint: 'كل سطر بيتكتب لوحده، والكل بيطلع لفوق بسرعة ثابتة. مناسب لنهاية الفيديوهات والشكر.',
    modes: ['normal'],
    inputs: [
      { k: 'lines', t: 'textarea', label: 'السطور (سطر لكل واحد)', val: 'شكرًا للمشاهدة\nإعداد وتنفيذ\nورشة' },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1080x1920' },
      { k: 'bg', t: 'color', label: 'الخلفية', val: '#000000' },
      { k: 'fg', t: 'color', label: 'لون النص', val: '#ffffff' },
      { k: 'dur', t: 'range', label: 'المدة (ث)', min: 3, max: 15, step: 1, val: 6 },
    ],
    async run(ctx) {
      const [W, H] = dim(ctx.opts.size);
      const dur = +ctx.opts.dur || 6;
      const lines = String(ctx.opts.lines || '').split('\n').map(s => s.trim()).filter(Boolean);
      const draw = (x, t) => {
        x.fillStyle = ctx.opts.bg || '#000'; x.fillRect(0, 0, W, H);
        const fs0 = Math.round(H * 0.045);
        let fs = fs0;
        for (const l of lines) fs = Math.min(fs, fitFont(x, l, W * 0.86, fs0, 600));
        x.font = '600 ' + fs + 'px ' + FONT;
        x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl';
        const gap = fs * 2;
        const totalH = lines.length * gap;
        const p = t / dur;
        const startY = H + fs;
        const endY = -totalH - fs;
        const base = startY + (endY - startY) * p;
        lines.forEach((l, i) => {
          const y = base + i * gap;
          if (y < -gap || y > H + gap) return;
          x.fillStyle = i === 0 ? '#ffffff' : ctx.opts.fg || '#fff';
          x.globalAlpha = i === 0 ? 1 : 0.8;
          x.fillText(l, W / 2, y);
          x.globalAlpha = 1;
        });
      };
      const r = await rec(ctx, { W, H, dur, fps: 30, mime: 'video/webm;codecs=vp9', label: 'كريدتس', draw });
      return { blob: r.blob, name: 'warsha-credits.webm', info: Object.assign({}, r.info, { lines: lines.length }) };
    }
  });

  /* ١٩) عرض صور متحرك */
  add({
    id: 'mo-slideshow', cat: 'motion', ar: 'عرض صور متحرك', ico: '🎞',
    d: 'صور بتبدّل مع حركة زوم وانتقال ناعم — سلايد شو جاهز.',
    hint: 'كل صورة بتاخد مدة، وفيه زوم بطيء + انتقال تلاشي بينهم. مناسب لعرض شغل أو منتجات.',
    modes: ['normal'],
    inputs: [
      { k: 'files', t: 'images', label: 'الصور' },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1080x1920' },
      { k: 'per', t: 'range', label: 'مدة الصورة (ث)', min: 1, max: 5, step: 0.5, val: 2 },
      { k: 'bg', t: 'color', label: 'الخلفية', val: '#000000' },
    ],
    async run(ctx) {
      const [W, H] = dim(ctx.opts.size);
      const list = ctx.files.files || [];
      if (!list.length) throw new Error('اختار صورة واحدة على الأقل.');
      const bms = [];
      for (const f of list) bms.push(await WH.bitmap(f));
      const per = +ctx.opts.per || 2;
      const dur = per * bms.length;
      const draw = (x, t) => {
        x.fillStyle = ctx.opts.bg || '#000'; x.fillRect(0, 0, W, H);
        const idx = Math.min(bms.length - 1, Math.floor(t / per));
        const local = (t % per) / per;
        const bm = bms[idx];
        const s = Math.max(W / bm.width, H / bm.height) * (1 + 0.06 * local);
        x.save();
        x.globalAlpha = local > 0.85 ? (1 - local) / 0.15 : Math.min(1, local / 0.12 + 0.2);
        x.drawImage(bm, (W - bm.width * s) / 2, (H - bm.height * s) / 2, bm.width * s, bm.height * s);
        x.restore();
      };
      const r = await rec(ctx, { W, H, dur, fps: 30, mime: 'video/webm;codecs=vp9', label: 'سلايد شو', draw });
      return { blob: r.blob, name: 'warsha-slideshow.webm', info: Object.assign({}, r.info, { images: bms.length, per }) };
    }
  });

  /* ٢٠) سباق أعمدة */
  add({
    id: 'mo-bar-race', cat: 'motion', ar: 'سباق أعمدة', ico: '🏁',
    d: 'أعمدة بتتسابق لحد أرقامها — مقارنة أكتر من عنصر.',
    hint: 'اكتب كل عنصر «اسم: رقم» في سطر. الأعمدة بتكبر بنفس الوقت والأرقام بتعد معاها.',
    modes: ['normal'],
    inputs: [
      { k: 'rows', t: 'textarea', label: 'العناصر (سطر لكل واحد)', val: 'أ: 40\nب: 75\nج: 120\nد: 95' },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1080x1920' },
      { k: 'bg', t: 'color', label: 'الخلفية', val: '#0f1424' },
      { k: 'fg', t: 'color', label: 'لون الأعمدة', val: '#6f8cff' },
      { k: 'dur', t: 'range', label: 'المدة (ث)', min: 2, max: 8, step: 0.5, val: 3.5 },
    ],
    async run(ctx) {
      const [W, H] = dim(ctx.opts.size);
      const dur = +ctx.opts.dur || 3.5;
      const rows = String(ctx.opts.rows || '').split('\n').map(l => {
        const p = l.split(':');
        return { name: (p[0] || '').trim(), val: Math.max(0, parseFloat(p[1]) || 0) };
      }).filter(r => r.name).slice(0, 8);
      if (!rows.length) throw new Error('اكتب عنصر واحد على الأقل بالشكل «اسم: رقم».');
      const max = Math.max(...rows.map(r => r.val), 1);
      const draw = (x, t) => {
        x.fillStyle = ctx.opts.bg || '#0f1424'; x.fillRect(0, 0, W, H);
        const p = ease(clamp01(t / (dur * 0.75)));
        const top = H * 0.2, bottom = H * 0.8;
        const bw = (W * 0.8) / rows.length;
        const fs = Math.round(H * 0.028);
        rows.forEach((r, i) => {
          const bx = W * 0.1 + (rows.length - 1 - i) * bw + bw * 0.15; // الأول على اليمين
          const hgt = (bottom - top) * (r.val / max) * p;
          x.fillStyle = ctx.opts.fg || '#6f8cff';
          x.fillRect(bx, bottom - hgt, bw * 0.7, hgt);
          x.fillStyle = '#fff';
          const nfs = fitFont(x, r.name, bw * 0.9, fs, 700);
          x.font = '700 ' + nfs + 'px ' + FONT;
          x.textAlign = 'center'; x.textBaseline = 'bottom'; x.direction = 'rtl';
          x.fillText(r.name, bx + bw * 0.35, bottom + fs * 1.4);
          x.direction = 'ltr';
          x.fillText(String(Math.round(r.val * p)), bx + bw * 0.35, bottom - hgt - fs * 0.4);
        });
      };
      const r = await rec(ctx, { W, H, dur, fps: 30, mime: 'video/webm;codecs=vp9', label: 'سباق أعمدة', draw });
      return { blob: r.blob, name: 'warsha-barrace.webm', info: Object.assign({}, r.info, { bars: rows.length }) };
    }
  });

  T.TOOLS.push(...OUT);
})();
