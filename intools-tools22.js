/* ================= ورشة — أنيميشن: دفعة أولى (٢٠ أداة) ================= */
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
  const easeOut = t => 1 - Math.pow(1 - t, 3);
  const clamp01 = v => Math.max(0, Math.min(1, v));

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
  const fitFont = (x, text, maxW, size, weight) => fitLines(x, text, maxW, size, weight).size;
  /* الصورة بتغطي الكادر مع الحفاظ على النسبة */
  function cover(x, bm, W, H, s) {
    const k = Math.max(W / bm.width, H / bm.height) * (s || 1);
    x.drawImage(bm, (W - bm.width * k) / 2, (H - bm.height * k) / 2, bm.width * k, bm.height * k);
  }
  const IMG = { k: 'img', t: 'image', label: 'الصورة' };

  /* ١) طفو */
  add({
    id: 'an-float', cat: 'anim', ar: 'طفو', ico: '🎈',
    d: 'الصورة بتطفو فوق وتحت بهدوء — حركة مستمرة.',
    hint: 'بتتحرك بموجة بطيئة مع ميل بسيط. مناسبة لصورة منتج أو لوجو على خلفية.',
    inputs: [IMG,
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1080x1920' },
      { k: 'amp', t: 'range', label: 'مقدار الطفو', min: 1, max: 12, step: 1, val: 4 },
      { k: 'bg', t: 'color', label: 'الخلفية', val: '#0b1020' },
      { k: 'dur', t: 'range', label: 'المدة (ث)', min: 2, max: 10, step: 0.5, val: 4 }],
    async run(ctx) {
      const [W, H] = dim(ctx.opts.size); const dur = +ctx.opts.dur || 4;
      const amp = (+ctx.opts.amp || 4) / 100;
      const bm = await WH.bitmap(ctx.files.img);
      const draw = (x, t) => {
        x.fillStyle = ctx.opts.bg || '#0b1020'; x.fillRect(0, 0, W, H);
        const dy = Math.sin(t * 2) * H * amp * 0.3;
        const s = Math.min(W * 0.8 / bm.width, H * 0.7 / bm.height);
        x.save(); x.translate(W / 2, H / 2 + dy); x.rotate(Math.sin(t * 1.3) * 0.02);
        x.drawImage(bm, -bm.width * s / 2, -bm.height * s / 2, bm.width * s, bm.height * s);
        x.restore();
      };
      const r = await rec(ctx, { W, H, dur, fps: 30, mime: 'video/webm;codecs=vp9', label: 'طفو', draw });
      return { blob: r.blob, name: 'warsha-float.webm', info: Object.assign({}, r.info, {}) };
    }
  });

  /* ٢) بارالاكس */
  add({
    id: 'an-parallax', cat: 'anim', ar: 'بارالاكس', ico: '🏔',
    d: 'صورتين بيتحركوا بسرعات مختلفة — عمق.',
    hint: 'الصورة التانية بتتحرك أقل من الأولى فبيبان عمق. حط صورة قدام وصورة خلفية.',
    inputs: [{ k: 'back', t: 'image', label: 'الخلفية' }, { k: 'front', t: 'image', label: 'القدام' },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1080x1920' },
      { k: 'dur', t: 'range', label: 'المدة (ث)', min: 2, max: 10, step: 0.5, val: 4 }],
    async run(ctx) {
      const [W, H] = dim(ctx.opts.size); const dur = +ctx.opts.dur || 4;
      const back = await WH.bitmap(ctx.files.back), front = await WH.bitmap(ctx.files.front);
      const draw = (x, t) => {
        const p = clamp01(t / dur);
        const bs = Math.max(W / back.width, H / back.height) * 1.15;
        x.drawImage(back, (W - back.width * bs) / 2 - (p - 0.5) * W * 0.08, (H - back.height * bs) / 2, back.width * bs, back.height * bs);
        const fs2 = Math.min(W / front.width, H * 0.75 / front.height);
        x.drawImage(front, (W - front.width * fs2) / 2 + (p - 0.5) * W * 0.16, (H - front.height * fs2) / 2, front.width * fs2, front.height * fs2);
      };
      const r = await rec(ctx, { W, H, dur, fps: 30, mime: 'video/webm;codecs=vp9', label: 'بارالاكس', draw });
      return { blob: r.blob, name: 'warsha-parallax.webm', info: Object.assign({}, r.info, {}) };
    }
  });

  /* ٣) تكبير وتراجع */
  add({
    id: 'an-zoomloop', cat: 'anim', ar: 'تكبير وتراجع', ico: '🔍',
    d: 'الصورة بتكبر وتصغّر في حلقة مستمرة.',
    hint: 'حركة تنفّس بصري للصور الثابتة. جرب نسبة كبيرة مع صورة فيها تفاصيل.',
    inputs: [IMG,
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1080x1920' },
      { k: 'amount', t: 'range', label: 'نسبة التكبير %', min: 2, max: 40, step: 2, val: 12 },
      { k: 'dur', t: 'range', label: 'المدة (ث)', min: 2, max: 10, step: 0.5, val: 4 }],
    async run(ctx) {
      const [W, H] = dim(ctx.opts.size); const dur = +ctx.opts.dur || 4;
      const amt = (+ctx.opts.amount || 12) / 100;
      const bm = await WH.bitmap(ctx.files.img);
      const draw = (x, t) => {
        const k = 1 + amt * (0.5 + 0.5 * Math.sin(t * 2));
        cover(x, bm, W, H, k);
      };
      const r = await rec(ctx, { W, H, dur, fps: 30, mime: 'video/webm;codecs=vp9', label: 'تكبير', draw });
      return { blob: r.blob, name: 'warsha-zoomloop.webm', info: Object.assign({}, r.info, {}) };
    }
  });

  /* ٤) أثر حركة */
  add({
    id: 'an-trail', cat: 'anim', ar: 'أثر حركة', ico: '💫',
    d: 'الصورة بتتحرك وبتسيب أثر وراها.',
    hint: 'الأثر بيتحسب من الحركة نفسها — كل ما تزود عدد النسخ يبان أطول.',
    inputs: [IMG,
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1080x1920' },
      { k: 'ghosts', t: 'range', label: 'عدد الآثار', min: 2, max: 12, step: 1, val: 6 },
      { k: 'bg', t: 'color', label: 'الخلفية', val: '#07070c' },
      { k: 'dur', t: 'range', label: 'المدة (ث)', min: 2, max: 8, step: 0.5, val: 3 }],
    async run(ctx) {
      const [W, H] = dim(ctx.opts.size); const dur = +ctx.opts.dur || 3;
      const n = +ctx.opts.ghosts || 6;
      const bm = await WH.bitmap(ctx.files.img);
      const draw = (x, t) => {
        x.fillStyle = ctx.opts.bg || '#07070c'; x.fillRect(0, 0, W, H);
        const s = Math.min(W * 0.6 / bm.width, H * 0.6 / bm.height);
        const p = clamp01(t / (dur * 0.75));
        const baseX = W / 2 + (ease(p) - 0.5) * W * 0.5;
        for (let i = n; i >= 1; i--) {
          const lag = i / n * 0.06;
          const xx = W / 2 + (ease(clamp01(p - lag)) - 0.5) * W * 0.5;
          x.globalAlpha = 0.5 * (1 - i / (n + 1));
          x.drawImage(bm, xx - bm.width * s / 2, H / 2 - bm.height * s / 2, bm.width * s, bm.height * s);
        }
        x.globalAlpha = 1;
        x.drawImage(bm, baseX - bm.width * s / 2, H / 2 - bm.height * s / 2, bm.width * s, bm.height * s);
      };
      const r = await rec(ctx, { W, H, dur, fps: 30, mime: 'video/webm;codecs=vp9', label: 'أثر', draw });
      return { blob: r.blob, name: 'warsha-trail.webm', info: Object.assign({}, r.info, {}) };
    }
  });

  /* ٥) لمعة على الصورة */
  add({
    id: 'an-shine-photo', cat: 'anim', ar: 'لمعة على الصورة', ico: '🌟',
    d: 'لمعة ضوء بتعدّي على الصورة من جنب لجنب.',
    hint: 'اللمعة بتتقصّ على الصورة نفسها بس، مش على الخلفية.',
    inputs: [IMG,
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1080x1920' },
      { k: 'bg', t: 'color', label: 'الخلفية', val: '#000000' },
      { k: 'dur', t: 'range', label: 'المدة (ث)', min: 1.5, max: 6, step: 0.5, val: 3 }],
    async run(ctx) {
      const [W, H] = dim(ctx.opts.size); const dur = +ctx.opts.dur || 3;
      const bm = await WH.bitmap(ctx.files.img);
      const draw = (x, t) => {
        x.fillStyle = ctx.opts.bg || '#000'; x.fillRect(0, 0, W, H);
        const s = Math.min(W / bm.width, H * 0.85 / bm.height);
        const w = bm.width * s, h = bm.height * s;
        const ox = (W - w) / 2, oy = (H - h) / 2;
        x.drawImage(bm, ox, oy, w, h);
        const p = (t / dur) % 1;
        const sx = ox - w * 0.4 + p * (w * 1.8);
        x.save();
        x.beginPath(); x.rect(ox, oy, w, h); x.clip();
        x.globalCompositeOperation = 'lighter';
        const g = x.createLinearGradient(sx - w * 0.12, 0, sx + w * 0.12, 0);
        g.addColorStop(0, 'rgba(255,255,255,0)');
        g.addColorStop(0.5, 'rgba(255,255,255,.55)');
        g.addColorStop(1, 'rgba(255,255,255,0)');
        x.fillStyle = g; x.fillRect(sx - w * 0.12, oy, w * 0.24, h);
        x.restore();
      };
      const r = await rec(ctx, { W, H, dur, fps: 30, mime: 'video/webm;codecs=vp9', label: 'لمعة', draw });
      return { blob: r.blob, name: 'warsha-shine-photo.webm', info: Object.assign({}, r.info, {}) };
    }
  });

  /* ٦) ظل حواف */
  add({
    id: 'an-vignette', cat: 'anim', ar: 'ظل حواف', ico: '🌑',
    d: 'ظل بيتلم على حواف الصورة ويزداد — تركيز على النص.',
    hint: 'بيدخل تدريجي مع ثبات الصورة. بيخلي العين على المركز.',
    inputs: [IMG,
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1080x1920' },
      { k: 'strength', t: 'range', label: 'قوة الظل %', min: 10, max: 95, step: 5, val: 60 },
      { k: 'dur', t: 'range', label: 'المدة (ث)', min: 1.5, max: 6, step: 0.5, val: 3 }],
    async run(ctx) {
      const [W, H] = dim(ctx.opts.size); const dur = +ctx.opts.dur || 3;
      const st = (+ctx.opts.strength || 60) / 100;
      const bm = await WH.bitmap(ctx.files.img);
      const draw = (x, t) => {
        cover(x, bm, W, H);
        const p = ease(clamp01(t / (dur * 0.7)));
        const g = x.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.22, W / 2, H / 2, Math.max(W, H) * 0.72);
        g.addColorStop(0, 'rgba(0,0,0,0)');
        g.addColorStop(1, 'rgba(0,0,0,' + (st * p).toFixed(3) + ')');
        x.fillStyle = g; x.fillRect(0, 0, W, H);
      };
      const r = await rec(ctx, { W, H, dur, fps: 30, mime: 'video/webm;codecs=vp9', label: 'ظل حواف', draw });
      return { blob: r.blob, name: 'warsha-vignette.webm', info: Object.assign({}, r.info, {}) };
    }
  });

  /* ٧) لون على رمادي */
  add({
    id: 'an-color-pop', cat: 'anim', ar: 'لون على رمادي', ico: '🎨',
    d: 'الصورة رمادية واللون بيرجع بالتدريج — أو العكس.',
    hint: 'بيستخدم فلتر رمادي متحرك. مناسب لإبراز لحظة أو منتج.',
    inputs: [IMG,
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1080x1920' },
      { k: 'dir', t: 'select', label: 'الاتجاه', opts: [['in', 'لون بيرجع'], ['out', 'لون بيروح']], val: 'in' },
      { k: 'dur', t: 'range', label: 'المدة (ث)', min: 2, max: 8, step: 0.5, val: 3 }],
    async run(ctx) {
      const [W, H] = dim(ctx.opts.size); const dur = +ctx.opts.dur || 3;
      const bm = await WH.bitmap(ctx.files.img);
      const dirIn = (ctx.opts.dir || 'in') === 'in';
      const draw = (x, t) => {
        const p = ease(clamp01(t / (dur * 0.8)));
        const gray = dirIn ? 1 - p : p;
        x.save();
        try { x.filter = 'grayscale(' + (gray * 100).toFixed(1) + '%)'; } catch (e) {}
        cover(x, bm, W, H);
        x.restore();
      };
      const r = await rec(ctx, { W, H, dur, fps: 30, mime: 'video/webm;codecs=vp9', label: 'لون', draw });
      return { blob: r.blob, name: 'warsha-color-pop.webm', info: Object.assign({}, r.info, { dir: dirIn ? 'in' : 'out' }) };
    }
  });

  /* ٨) بندول */
  add({
    id: 'an-pendulum', cat: 'anim', ar: 'بندول', ico: '⏳',
    d: 'الصورة بتتمايل حوالين نقطة تعليق زي البندول.',
    hint: 'المحور فوق الصورة، والتمايل بيقل تدريجيًا. ينفع لعلامة أو كارت معلّق.',
    inputs: [IMG,
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1080x1920' },
      { k: 'deg', t: 'range', label: 'زاوية التمايل', min: 2, max: 25, step: 1, val: 10 },
      { k: 'bg', t: 'color', label: 'الخلفية', val: '#101418' },
      { k: 'dur', t: 'range', label: 'المدة (ث)', min: 2, max: 10, step: 0.5, val: 4 }],
    async run(ctx) {
      const [W, H] = dim(ctx.opts.size); const dur = +ctx.opts.dur || 4;
      const deg = (+ctx.opts.deg || 10) * Math.PI / 180;
      const bm = await WH.bitmap(ctx.files.img);
      const draw = (x, t) => {
        x.fillStyle = ctx.opts.bg || '#101418'; x.fillRect(0, 0, W, H);
        const s = Math.min(W * 0.8 / bm.width, H * 0.55 / bm.height);
        const damp = 1 - 0.6 * clamp01(t / dur);
        const a = Math.sin(t * 2.6) * deg * damp;
        x.save(); x.translate(W / 2, H * 0.22); x.rotate(a);
        x.drawImage(bm, -bm.width * s / 2, 0, bm.width * s, bm.height * s);
        x.restore();
        x.strokeStyle = 'rgba(255,255,255,.25)'; x.lineWidth = Math.max(1.5, W * 0.003);
        x.beginPath(); x.moveTo(W / 2, 0); x.lineTo(W / 2, H * 0.22); x.stroke();
      };
      const r = await rec(ctx, { W, H, dur, fps: 30, mime: 'video/webm;codecs=vp9', label: 'بندول', draw });
      return { blob: r.blob, name: 'warsha-pendulum.webm', info: Object.assign({}, r.info, {}) };
    }
  });

  /* ٩) دخول بارتداد */
  add({
    id: 'an-bounce-in', cat: 'anim', ar: 'دخول بارتداد', ico: '⬇',
    d: 'الصورة بتنزل من فوق وترتد لما توصل.',
    hint: 'ارتداد مرتين وبعدها بتستقر. بيستخدم منحنى ارتداد حقيقي.',
    inputs: [IMG,
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1080x1920' },
      { k: 'bg', t: 'color', label: 'الخلفية', val: '#0b1020' },
      { k: 'dur', t: 'range', label: 'المدة (ث)', min: 1.5, max: 6, step: 0.5, val: 3 }],
    async run(ctx) {
      const [W, H] = dim(ctx.opts.size); const dur = +ctx.opts.dur || 3;
      const bm = await WH.bitmap(ctx.files.img);
      const bounceOut = p => { const n = 7.5625, d = 2.75;
        if (p < 1 / d) return n * p * p;
        if (p < 2 / d) { p -= 1.5 / d; return n * p * p + 0.75; }
        if (p < 2.5 / d) { p -= 2.25 / d; return n * p * p + 0.9375; }
        p -= 2.625 / d; return n * p * p + 0.984375; };
      const draw = (x, t) => {
        x.fillStyle = ctx.opts.bg || '#0b1020'; x.fillRect(0, 0, W, H);
        const p = clamp01(t / (dur * 0.7));
        const y = (1 - bounceOut(p)) * -H * 0.6;
        const s = Math.min(W * 0.8 / bm.width, H * 0.7 / bm.height);
        x.drawImage(bm, (W - bm.width * s) / 2, (H - bm.height * s) / 2 + y, bm.width * s, bm.height * s);
      };
      const r = await rec(ctx, { W, H, dur, fps: 30, mime: 'video/webm;codecs=vp9', label: 'ارتداد', draw });
      return { blob: r.blob, name: 'warsha-bounce-in.webm', info: Object.assign({}, r.info, {}) };
    }
  });

  /* ١٠) دخول ببلور */
  add({
    id: 'an-blur-slide', cat: 'anim', ar: 'دخول ببلور', ico: '🌫',
    d: 'الصورة بتطلع من تحت ببلور وبعدها بتوضح.',
    hint: 'بلور + حركة مع بعض. انتقال ناعم لأي صورة.',
    inputs: [IMG,
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1080x1920' },
      { k: 'bg', t: 'color', label: 'الخلفية', val: '#0a0f18' },
      { k: 'dur', t: 'range', label: 'المدة (ث)', min: 1.5, max: 6, step: 0.5, val: 3 }],
    async run(ctx) {
      const [W, H] = dim(ctx.opts.size); const dur = +ctx.opts.dur || 3;
      const bm = await WH.bitmap(ctx.files.img);
      const draw = (x, t) => {
        x.fillStyle = ctx.opts.bg || '#0a0f18'; x.fillRect(0, 0, W, H);
        const p = ease(clamp01(t / (dur * 0.75)));
        const s = Math.min(W * 0.8 / bm.width, H * 0.75 / bm.height);
        x.save();
        try { x.filter = 'blur(' + ((1 - p) * 26).toFixed(1) + 'px)'; } catch (e) {}
        x.globalAlpha = p;
        x.drawImage(bm, (W - bm.width * s) / 2, (H - bm.height * s) / 2 + (1 - p) * H * 0.18, bm.width * s, bm.height * s);
        x.restore();
      };
      const r = await rec(ctx, { W, H, dur, fps: 30, mime: 'video/webm;codecs=vp9', label: 'بلور', draw });
      return { blob: r.blob, name: 'warsha-blur-slide.webm', info: Object.assign({}, r.info, {}) };
    }
  });

  /* ١١) كارت بيتقلب 3D */
  add({
    id: 'an-flipcard', cat: 'anim', ar: 'كارت بيتقلب', ico: '🃏',
    d: 'كارت بيتقلب على محوره ويبان وشّه التاني.',
    hint: 'الصورة الأولى وش الكارت والتانية ظهره. القلبة بتكمل في نص المدة.',
    inputs: [{ k: 'a', t: 'image', label: 'الوش' }, { k: 'b', t: 'image', label: 'الظهر' },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1080x1920' },
      { k: 'bg', t: 'color', label: 'الخلفية', val: '#0d1117' },
      { k: 'dur', t: 'range', label: 'المدة (ث)', min: 2, max: 8, step: 0.5, val: 4 }],
    async run(ctx) {
      const [W, H] = dim(ctx.opts.size); const dur = +ctx.opts.dur || 4;
      const A = await WH.bitmap(ctx.files.a), B = await WH.bitmap(ctx.files.b);
      const draw = (x, t) => {
        x.fillStyle = ctx.opts.bg || '#0d1117'; x.fillRect(0, 0, W, H);
        const p = clamp01(t / (dur * 0.85));
        const a = Math.cos(p * Math.PI);
        const bm = a >= 0 ? A : B;
        const s = Math.min(W * 0.8 / bm.width, H * 0.6 / bm.height);
        x.save(); x.translate(W / 2, H / 2); x.scale(Math.abs(a) * 0.98 + 0.02, 1);
        x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = W * 0.02;
        x.drawImage(bm, -bm.width * s / 2, -bm.height * s / 2, bm.width * s, bm.height * s);
        x.restore();
      };
      const r = await rec(ctx, { W, H, dur, fps: 30, mime: 'video/webm;codecs=vp9', label: 'قلب كارت', draw });
      return { blob: r.blob, name: 'warsha-flipcard.webm', info: Object.assign({}, r.info, {}) };
    }
  });

  /* ١٢) خط بيترسم */
  add({
    id: 'an-draw-line', cat: 'anim', ar: 'خط بيترسم', ico: '📏',
    d: 'خط بيتسحب تدريجيًا — فاصل أو مسار.',
    hint: 'بيترسم من اليمين للشمال (اتجاه عربي). تتحكم في تخانته ولونه.',
    inputs: [
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1080x1920' },
      { k: 'w', t: 'range', label: 'التخانة', min: 1, max: 30, step: 1, val: 8 },
      { k: 'fg', t: 'color', label: 'اللون', val: '#6f8cff' },
      { k: 'bg', t: 'color', label: 'الخلفية', val: '#0b1020' },
      { k: 'dur', t: 'range', label: 'المدة (ث)', min: 1, max: 5, step: 0.5, val: 2 }],
    async run(ctx) {
      const [W, H] = dim(ctx.opts.size); const dur = +ctx.opts.dur || 2;
      const draw = (x, t) => {
        x.fillStyle = ctx.opts.bg || '#0b1020'; x.fillRect(0, 0, W, H);
        const p = ease(clamp01(t / (dur * 0.8)));
        const len = W * 0.8 * p;
        x.strokeStyle = ctx.opts.fg || '#6f8cff';
        x.lineWidth = +ctx.opts.w || 8; x.lineCap = 'round';
        x.beginPath(); x.moveTo(W * 0.9, H / 2); x.lineTo(W * 0.9 - len, H / 2); x.stroke();
      };
      const r = await rec(ctx, { W, H, dur, fps: 30, mime: 'video/webm;codecs=vp9', label: 'خط', draw });
      return { blob: r.blob, name: 'warsha-draw-line.webm', info: Object.assign({}, r.info, {}) };
    }
  });

  /* ١٣) دايرة بتترسم */
  add({
    id: 'an-draw-circle', cat: 'anim', ar: 'دايرة بتترسم', ico: '⭕',
    d: 'دايرة بتترسم حوالين نقطة أو عنصر — تركيز.',
    hint: 'بتترسم بالتدريج وبعدها تثبت. حطها فوق صورة للفت النظر لحتة معينة.',
    inputs: [IMG,
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1080x1920' },
      { k: 'fg', t: 'color', label: 'لون الدايرة', val: '#ff3b30' },
      { k: 'dur', t: 'range', label: 'المدة (ث)', min: 1.5, max: 6, step: 0.5, val: 3 }],
    async run(ctx) {
      const [W, H] = dim(ctx.opts.size); const dur = +ctx.opts.dur || 3;
      const bm = await WH.bitmap(ctx.files.img);
      const draw = (x, t) => {
        cover(x, bm, W, H);
        const p = ease(clamp01(t / (dur * 0.65)));
        const R = Math.min(W, H) * 0.24;
        x.strokeStyle = ctx.opts.fg || '#ff3b30';
        x.lineWidth = Math.max(3, R * 0.08); x.lineCap = 'round';
        x.beginPath(); x.arc(W / 2, H / 2, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * p); x.stroke();
      };
      const r = await rec(ctx, { W, H, dur, fps: 30, mime: 'video/webm;codecs=vp9', label: 'دايرة', draw });
      return { blob: r.blob, name: 'warsha-draw-circle.webm', info: Object.assign({}, r.info, {}) };
    }
  });

  /* ١٤) خط تحت النص */
  add({
    id: 'an-underline-swipe', cat: 'anim', ar: 'خط بيتسحب تحت نص', ico: '✍',
    d: 'خط بيتسحب تحت النص بعد ما يظهر.',
    hint: 'النص بيظهر الأول وبعدها الخط بيتسحب تحته — تأكيد على جملة.',
    inputs: [
      { k: 'text', t: 'text', label: 'النص', val: 'ورشة' },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1080x1920' },
      { k: 'fg', t: 'color', label: 'لون الخط', val: '#ffd166' },
      { k: 'bg', t: 'color', label: 'الخلفية', val: '#0f1424' },
      { k: 'dur', t: 'range', label: 'المدة (ث)', min: 1.5, max: 6, step: 0.5, val: 3 }],
    async run(ctx) {
      const [W, H] = dim(ctx.opts.size); const dur = +ctx.opts.dur || 3;
      const text = ctx.opts.text || 'ورشة';
      const draw = (x, t) => {
        x.fillStyle = ctx.opts.bg || '#0f1424'; x.fillRect(0, 0, W, H);
        const size = fitFont(x, text, W * 0.8, Math.round(H * 0.13), 900);
        x.font = '900 ' + size + 'px ' + FONT;
        x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl';
        x.fillStyle = '#fff';
        const ap = clamp01(t / (dur * 0.3));
        x.globalAlpha = ap;
        x.fillText(text, W / 2, H / 2);
        x.globalAlpha = 1;
        const tw = x.measureText(text).width;
        const p = ease(clamp01((t - dur * 0.35) / (dur * 0.35)));
        x.strokeStyle = ctx.opts.fg || '#ffd166';
        x.lineWidth = Math.max(3, size * 0.09); x.lineCap = 'round';
        x.beginPath();
        x.moveTo(W / 2 + tw / 2, H / 2 + size * 0.62);
        x.lineTo(W / 2 + tw / 2 - tw * p, H / 2 + size * 0.62);
        x.stroke();
      };
      const r = await rec(ctx, { W, H, dur, fps: 30, mime: 'video/webm;codecs=vp9', label: 'خط تحت النص', draw });
      return { blob: r.blob, name: 'warsha-underline-swipe.webm', info: Object.assign({}, r.info, {}) };
    }
  });

  /* ١٥) دبوس بينزل */
  add({
    id: 'an-pin-drop', cat: 'anim', ar: 'دبوس بينزل', ico: '📍',
    d: 'دبوس بينزل على نقطة ويثبت — خريطة أو صورة.',
    hint: 'بيتحرك مع الصورة اللي تحته. تتحكم في مكان النقطة بنسبة من الكادر.',
    inputs: [IMG,
      { k: 'x', t: 'range', label: 'مكان النقطة أفقي %', min: 5, max: 95, step: 5, val: 50 },
      { k: 'y', t: 'range', label: 'مكان النقطة رأسي %', min: 5, max: 95, step: 5, val: 50 },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1080x1920' },
      { k: 'dur', t: 'range', label: 'المدة (ث)', min: 1.5, max: 6, step: 0.5, val: 3 }],
    async run(ctx) {
      const [W, H] = dim(ctx.opts.size); const dur = +ctx.opts.dur || 3;
      const tx = W * (+ctx.opts.x || 50) / 100, ty = H * (+ctx.opts.y || 50) / 100;
      const bm = await WH.bitmap(ctx.files.img);
      const draw = (x, t) => {
        cover(x, bm, W, H);
        const p = clamp01(t / (dur * 0.45));
        const e = easeOut(p);
        const drop = (1 - e) * -H * 0.35;
        const sz = Math.min(W, H) * 0.09;
        x.save(); x.translate(tx, ty + drop);
        x.fillStyle = '#ff3b30';
        x.beginPath(); x.arc(0, -sz, sz, Math.PI * 0.15, Math.PI * 0.85, true); x.lineTo(0, 0); x.closePath(); x.fill();
        x.fillStyle = '#fff'; x.beginPath(); x.arc(0, -sz, sz * 0.35, 0, Math.PI * 2); x.fill();
        x.restore();
        if (p > 0.9) {
          const q = clamp01((t - dur * 0.45) / (dur * 0.25));
          x.strokeStyle = 'rgba(255,59,48,' + (0.7 * (1 - q)).toFixed(2) + ')';
          x.lineWidth = Math.max(2, W * 0.006);
          x.beginPath(); x.arc(tx, ty, sz * (1 + q * 2.2), 0, Math.PI * 2); x.stroke();
        }
      };
      const r = await rec(ctx, { W, H, dur, fps: 30, mime: 'video/webm;codecs=vp9', label: 'دبوس', draw });
      return { blob: r.blob, name: 'warsha-pin-drop.webm', info: Object.assign({}, r.info, {}) };
    }
  });

  /* ١٦) إطار بيتحرك */
  add({
    id: 'an-marquee-frame', cat: 'anim', ar: 'إطار بيتحرك', ico: '🔲',
    d: 'إطار بيتحرك حوالين حواف الصورة — تحديد.',
    hint: 'بيتحرك بمسار مستمر حوالين الصورة، مناسب لقطة منتج أو شاشة.',
    inputs: [IMG,
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1080x1920' },
      { k: 'fg', t: 'color', label: 'لون الإطار', val: '#2fd07a' },
      { k: 'dur', t: 'range', label: 'المدة (ث)', min: 2, max: 10, step: 0.5, val: 4 }],
    async run(ctx) {
      const [W, H] = dim(ctx.opts.size); const dur = +ctx.opts.dur || 4;
      const bm = await WH.bitmap(ctx.files.img);
      const draw = (x, t) => {
        cover(x, bm, W, H);
        const m = Math.min(W, H) * 0.06;
        const p = (t / dur) % 1;
        const lw = Math.max(3, W * 0.012);
        const per = 2 * ((W - 2 * m) + (H - 2 * m));
        let d = per * p, px, py;
        if (d < W - 2 * m) { px = W - m - d; py = m; }
        else if ((d -= W - 2 * m) < H - 2 * m) { px = m; py = m + d; }
        else if ((d -= H - 2 * m) < W - 2 * m) { px = m + d; py = H - m; }
        else { d -= W - 2 * m; px = W - m; py = H - m - d; }
        x.fillStyle = ctx.opts.fg || '#2fd07a';
        x.fillRect(px - lw / 2, py - lw / 2, lw, lw);
        x.strokeStyle = 'rgba(255,255,255,.25)'; x.lineWidth = lw * 0.5;
        x.strokeRect(m, m, W - 2 * m, H - 2 * m);
      };
      const r = await rec(ctx, { W, H, dur, fps: 30, mime: 'video/webm;codecs=vp9', label: 'إطار', draw });
      return { blob: r.blob, name: 'warsha-marquee-frame.webm', info: Object.assign({}, r.info, {}) };
    }
  });

  /* ١٧) قبل وبعد */
  add({
    id: 'an-before-after', cat: 'anim', ar: 'قبل وبعد', ico: '↔',
    d: 'خط بيمشي على الصورة ويكشف «بعد» بدل «قبل».',
    hint: 'الصورة الأولى قبل والتانية بعد. الخط بيتحرك لوحده من اليمين للشمال وبيرجع.',
    inputs: [{ k: 'a', t: 'image', label: 'قبل' }, { k: 'b', t: 'image', label: 'بعد' },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1080x1920' },
      { k: 'dur', t: 'range', label: 'المدة (ث)', min: 2, max: 8, step: 0.5, val: 4 }],
    async run(ctx) {
      const [W, H] = dim(ctx.opts.size); const dur = +ctx.opts.dur || 4;
      const A = await WH.bitmap(ctx.files.a), B = await WH.bitmap(ctx.files.b);
      const draw = (x, t) => {
        cover(x, A, W, H);
        const p = 0.15 + 0.7 * (0.5 - 0.5 * Math.cos(t / dur * Math.PI * 2));
        const edge = W * (1 - p);
        x.save(); x.beginPath(); x.rect(0, 0, edge, H); x.clip(); cover(x, B, W, H); x.restore();
        x.fillStyle = '#fff'; x.fillRect(edge - W * 0.004, 0, W * 0.008, H);
        x.beginPath(); x.arc(edge, H / 2, Math.min(W, H) * 0.045, 0, Math.PI * 2); x.fill();
        x.fillStyle = '#111';
        x.font = '900 ' + Math.round(Math.min(W, H) * 0.05) + 'px ' + FONT;
        x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'ltr';
        x.fillText('↔', edge, H / 2);
      };
      const r = await rec(ctx, { W, H, dur, fps: 30, mime: 'video/webm;codecs=vp9', label: 'قبل وبعد', draw });
      return { blob: r.blob, name: 'warsha-before-after.webm', info: Object.assign({}, r.info, {}) };
    }
  });

  /* ١٨) صورتين جنب بعض */
  add({
    id: 'an-split-screen', cat: 'anim', ar: 'صورتين جنب بعض', ico: '◫',
    d: 'صورتين بيدخلوا من الجناب ويقفوا جنب بعض.',
    hint: 'لو الكادر رأسي بيقفوا فوق بعض. الدخول من برّه الكادر مع سكون.',
    inputs: [{ k: 'a', t: 'image', label: 'الصورة الأولى' }, { k: 'b', t: 'image', label: 'الصورة التانية' },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1080x1920' },
      { k: 'bg', t: 'color', label: 'الخلفية', val: '#0b1020' },
      { k: 'dur', t: 'range', label: 'المدة (ث)', min: 2, max: 6, step: 0.5, val: 3 }],
    async run(ctx) {
      const [W, H] = dim(ctx.opts.size); const dur = +ctx.opts.dur || 3;
      const A = await WH.bitmap(ctx.files.a), B = await WH.bitmap(ctx.files.b);
      const draw = (x, t) => {
        x.fillStyle = ctx.opts.bg || '#0b1020'; x.fillRect(0, 0, W, H);
        const p = ease(clamp01(t / (dur * 0.6)));
        const vert = H >= W;
        const gap = Math.min(W, H) * 0.02;
        const cw = vert ? W * 0.86 : (W - gap) / 2 - W * 0.05;
        const chh = vert ? (H - gap) / 2 - H * 0.05 : H * 0.7;
        const cells = vert ? [[W / 2, H * 0.28], [W / 2, H * 0.72]] : [[W * 0.26, H / 2], [W * 0.74, H / 2]];
        [[A, 0], [B, 1]].forEach(([bm, i]) => {
          const [cx, cy] = cells[i];
          const dir = i === 0 ? -1 : 1;
          const off = (1 - p) * (vert ? dir * H * 0.4 : dir * W * 0.6);
          const s = Math.min(cw / bm.width, chh / bm.height);
          x.save();
          x.beginPath(); x.rect(cx - cw / 2, cy - chh / 2, cw, chh); x.clip();
          x.drawImage(bm, cx - bm.width * s / 2 + (vert ? 0 : off), cy - bm.height * s / 2 + (vert ? off : 0), bm.width * s, bm.height * s);
          x.restore();
        });
      };
      const r = await rec(ctx, { W, H, dur, fps: 30, mime: 'video/webm;codecs=vp9', label: 'جنب بعض', draw });
      return { blob: r.blob, name: 'warsha-split-screen.webm', info: Object.assign({}, r.info, {}) };
    }
  });

  /* ١٩) كروت بتتراكم */
  add({
    id: 'an-stacked-cards', cat: 'anim', ar: 'كروت بتتراكم', ico: '🗂',
    d: 'كروت بتطلع واحدة ورا التانية وتتراكم فوق بعض.',
    hint: 'كل كارت بيتحط بزاوية بسيطة — مناسب لعرض صور متتابعة أو خطوات.',
    inputs: [{ k: 'files', t: 'images', label: 'الصور' },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1080x1920' },
      { k: 'bg', t: 'color', label: 'الخلفية', val: '#0b1020' },
      { k: 'dur', t: 'range', label: 'المدة (ث)', min: 2, max: 10, step: 0.5, val: 4 }],
    async run(ctx) {
      const [W, H] = dim(ctx.opts.size); const dur = +ctx.opts.dur || 4;
      const list = (ctx.files.files || []).slice(0, 6);
      if (!list.length) throw new Error('محتاج صورة واحدة على الأقل.');
      const bms = [];
      for (const f of list) bms.push(await WH.bitmap(f));
      const draw = (x, t) => {
        x.fillStyle = ctx.opts.bg || '#0b1020'; x.fillRect(0, 0, W, H);
        const per = (dur * 0.75) / bms.length;
        bms.forEach((bm, i) => {
          const p = ease(clamp01((t - i * per) / Math.min(0.5, per)));
          if (p <= 0) return;
          const s = Math.min(W * 0.62 / bm.width, H * 0.42 / bm.height);
          const cx = W / 2 + (i - (bms.length - 1) / 2) * W * 0.06;
          const cy = H / 2 + (i - (bms.length - 1) / 2) * H * 0.03 + (1 - p) * H * 0.2;
          x.save(); x.globalAlpha = p;
          x.translate(cx, cy); x.rotate((i - (bms.length - 1) / 2) * 0.05);
          x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = W * 0.02;
          x.drawImage(bm, -bm.width * s / 2, -bm.height * s / 2, bm.width * s, bm.height * s);
          x.restore();
        });
      };
      const r = await rec(ctx, { W, H, dur, fps: 30, mime: 'video/webm;codecs=vp9', label: 'كروت', draw });
      return { blob: r.blob, name: 'warsha-stacked-cards.webm', info: Object.assign({}, r.info, { n: bms.length }) };
    }
  });

  /* ٢٠) نص فوق صورة */
  add({
    id: 'an-text-over-image', cat: 'anim', ar: 'نص فوق صورة', ico: '🖼',
    d: 'صورة بتثبت ونص بيطلع فوقها بشريط غامق.',
    hint: 'بيحسب موضع الشريط من مقاس الكادر، والنص بيتقاس عشان ما يخرجش برّه.',
    inputs: [IMG,
      { k: 'text', t: 'text', label: 'النص', val: '' },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1080x1920' },
      { k: 'dur', t: 'range', label: 'المدة (ث)', min: 2, max: 8, step: 0.5, val: 3 }],
    async run(ctx) {
      const [W, H] = dim(ctx.opts.size); const dur = +ctx.opts.dur || 3;
      const bm = await WH.bitmap(ctx.files.img);
      const text = (ctx.opts.text || '').trim();
      const draw = (x, t) => {
        const k = 1 + 0.06 * clamp01(t / dur);
        cover(x, bm, W, H, k);
        if (!text) return;
        const p = ease(clamp01((t - dur * 0.15) / (dur * 0.45)));
        const fl = fitLines(x, text, W * 0.8, Math.round(H * 0.06), 800);
        const bh = fl.size * (fl.lines.length + 0.9);
        const by = H * 0.76 - bh / 2;
        x.fillStyle = 'rgba(0,0,0,.62)';
        x.fillRect(0, by, W, bh * p);
        x.font = '800 ' + fl.size + 'px ' + FONT;
        x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl';
        x.fillStyle = '#fff'; x.globalAlpha = p;
        fl.lines.forEach((l, i) => x.fillText(l, W / 2, by + bh * 0.5 + (i - (fl.lines.length - 1) / 2) * fl.size * 1.15));
        x.globalAlpha = 1;
      };
      const r = await rec(ctx, { W, H, dur, fps: 30, mime: 'video/webm;codecs=vp9', label: 'نص فوق صورة', draw });
      return { blob: r.blob, name: 'warsha-text-over-image.webm', info: Object.assign({}, r.info, {}) };
    }
  });

  T.TOOLS.push(...OUT);
})();
