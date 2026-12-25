/* ================= ورشة — موشن جرافيك: دفعة تانية (١٥ أداة) ================= */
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

  /* نفس مساعد القياس اللي في الدفعة الأولى — النص بيتقاس بعد ما الخط يتحط */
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
  function fitFont(x, text, maxW, size, weight) { return fitLines(x, text, maxW, size, weight).size; }

  /* ١) نص سائل — تشويه موجي على صفوف النص */
  add({
    id: 'mo-liquid-text', cat: 'motion', ar: 'نص سائل', ico: '💧',
    d: 'النص بيتمايل كأنه سائل — كل شريحة أفقية بتتحرك بفرق توقيت.',
    hint: 'بيتقصّ النص لشرائح أفقية رفيعة وكل شريحة بتتزحزح بموجة — بيبان زي تموّج مية. جرب سرعة عالية مع نص كبير.',
    inputs: [
      { k: 'text', t: 'text', label: 'النص', val: 'ورشة' },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1080x1920' },
      { k: 'amp', t: 'range', label: 'شدة التموّج', min: 4, max: 60, step: 2, val: 18 },
      { k: 'speed', t: 'range', label: 'السرعة', min: 0.5, max: 4, step: 0.5, val: 1.5 },
      { k: 'bg', t: 'color', label: 'الخلفية', val: '#08131f' },
      { k: 'fg', t: 'color', label: 'لون النص', val: '#7fe3ff' },
      { k: 'dur', t: 'range', label: 'المدة (ث)', min: 2, max: 8, step: 0.5, val: 3 },
    ],
    async run(ctx) {
      const [W, H] = dim(ctx.opts.size);
      const dur = +ctx.opts.dur || 3, amp = +ctx.opts.amp || 18, sp = +ctx.opts.speed || 1.5;
      const text = ctx.opts.text || 'ورشة';
      const draw = (x, t) => {
        x.fillStyle = ctx.opts.bg || '#08131f'; x.fillRect(0, 0, W, H);
        const size = fitFont(x, text, W * 0.8, Math.round(H * 0.14), 900);
        x.font = '900 ' + size + 'px ' + FONT;
        x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl';
        x.fillStyle = ctx.opts.fg || '#7fe3ff';
        const slice = Math.max(3, Math.round(size / 22));
        const top = H / 2 - size * 0.75;
        for (let y = 0; y < size * 1.5; y += slice) {
          const dy = Math.sin(t * sp * 3 + y / size * 6) * amp;
          x.save();
          x.beginPath(); x.rect(0, top + y, W, slice + 0.6); x.clip();
          x.fillText(text, W / 2 + dy, H / 2);
          x.restore();
        }
      };
      const r = await rec(ctx, { W, H, dur, fps: 30, mime: 'video/webm;codecs=vp9', label: 'نص سائل', draw });
      return { blob: r.blob, name: 'warsha-liquid-text.webm', info: Object.assign({}, r.info, {}) };
    }
  });

  /* ٢) نص على مسار */
  add({
    id: 'mo-text-on-path', cat: 'motion', ar: 'نص على مسار', ico: '〰',
    d: 'الحروف بتمشي على قوس — موج أو منحنى.',
    hint: 'كل حرف بيتحط على نقطة على القوس وبيلف معاه. القوس بيمتد من نص الكادر للطرفين.',
    inputs: [
      { k: 'text', t: 'text', label: 'النص', val: 'ورشة' },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1080x1920' },
      { k: 'curve', t: 'range', label: 'انحناء القوس', min: -100, max: 100, step: 5, val: 55 },
      { k: 'bg', t: 'color', label: 'الخلفية', val: '#120a24' },
      { k: 'fg', t: 'color', label: 'لون النص', val: '#ffd166' },
      { k: 'dur', t: 'range', label: 'المدة (ث)', min: 2, max: 8, step: 0.5, val: 3 },
    ],
    async run(ctx) {
      const [W, H] = dim(ctx.opts.size);
      const dur = +ctx.opts.dur || 3, curve = (+ctx.opts.curve || 55) / 100;
      const text = (ctx.opts.text || 'ورشة');
      const draw = (x, t) => {
        x.fillStyle = ctx.opts.bg || '#120a24'; x.fillRect(0, 0, W, H);
        const size = fitFont(x, text, W * 0.72, Math.round(H * 0.11), 800);
        x.font = '800 ' + size + 'px ' + FONT;
        x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl';
        x.fillStyle = ctx.opts.fg || '#ffd166';
        const chars = [...text];
        const ws = chars.map(c => x.measureText(c).width);
        const total = ws.reduce((a, b) => a + b, 0);
        const R = Math.max(W * 0.5, total * 0.9);
        const arc = total / R;
        const dir = curve >= 0 ? 1 : -1;
        let a = -arc / 2;
        const cx = W / 2, cy = H / 2 + R * 0.9 * Math.abs(curve) * dir * -1;
        const pop = clamp01(t / 0.5);
        chars.forEach((ch, i) => {
          const step = ws[i] / R;
          const ang = a + step / 2;
          const px = cx + Math.sin(ang) * R, py = cy + Math.cos(ang) * R * dir;
          x.save();
          x.translate(px, py); x.rotate(-ang * dir);
          x.globalAlpha = pop;
          x.fillText(ch, 0, 0);
          x.restore();
          a += step;
        });
      };
      const r = await rec(ctx, { W, H, dur, fps: 30, mime: 'video/webm;codecs=vp9', label: 'نص على مسار', draw });
      return { blob: r.blob, name: 'warsha-text-path.webm', info: Object.assign({}, r.info, {}) };
    }
  });

  /* ٣) لمعة على النص */
  add({
    id: 'mo-shine-text', cat: 'motion', ar: 'لمعة على النص', ico: '✨',
    d: 'لمعة معدنية بتعدّي على النص من جنب لجنب.',
    hint: 'النص نفسه ثابت، اللمعة بس بتتحرك. بيبان قوي مع نص فاتح وخلفية غامقة.',
    inputs: [
      { k: 'text', t: 'text', label: 'النص', val: 'ورشة' },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1080x1920' },
      { k: 'bg', t: 'color', label: 'الخلفية', val: '#0b0b0f' },
      { k: 'fg', t: 'color', label: 'لون النص', val: '#d9d9e3' },
      { k: 'shine', t: 'color', label: 'لون اللمعة', val: '#ffffff' },
      { k: 'dur', t: 'range', label: 'المدة (ث)', min: 2, max: 6, step: 0.5, val: 3 },
    ],
    async run(ctx) {
      const [W, H] = dim(ctx.opts.size);
      const dur = +ctx.opts.dur || 3;
      const text = ctx.opts.text || 'ورشة';
      const draw = (x, t) => {
        x.fillStyle = ctx.opts.bg || '#0b0b0f'; x.fillRect(0, 0, W, H);
        const size = fitFont(x, text, W * 0.8, Math.round(H * 0.15), 900);
        x.font = '900 ' + size + 'px ' + FONT;
        x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl';
        x.fillStyle = ctx.opts.fg || '#d9d9e3';
        x.fillText(text, W / 2, H / 2);
        const tw = x.measureText(text).width;
        const p = (t / dur) % 1;
        const sx = W / 2 + tw / 2 - p * (tw + W * 0.5);
        x.save();
        x.globalCompositeOperation = 'source-atop';
        const g = x.createLinearGradient(sx - size * 0.5, 0, sx + size * 0.5, 0);
        g.addColorStop(0, 'rgba(255,255,255,0)');
        g.addColorStop(0.5, ctx.opts.shine || '#ffffff');
        g.addColorStop(1, 'rgba(255,255,255,0)');
        x.fillStyle = g;
        x.fillRect(0, 0, W, H);
        x.restore();
        x.fillStyle = ctx.opts.bg || '#0b0b0f';
        x.fillRect(0, 0, W, H * 0.5 - size * 0.9);
        x.fillRect(0, H * 0.5 + size * 0.9, W, H);
        x.fillStyle = ctx.opts.fg || '#d9d9e3';
        x.font = '900 ' + size + 'px ' + FONT;
        x.fillText(text, W / 2, H / 2);
      };
      const r = await rec(ctx, { W, H, dur, fps: 30, mime: 'video/webm;codecs=vp9', label: 'لمعة', draw });
      return { blob: r.blob, name: 'warsha-shine-text.webm', info: Object.assign({}, r.info, {}) };
    }
  });

  /* ٤) نص بيترسم (إطار) */
  add({
    id: 'mo-outline-draw', cat: 'motion', ar: 'نص بيترسم', ico: '✒',
    d: 'إطار النص بيترسم الأول وبعدها النص بيتلوّن.',
    hint: 'بيستخدم حدود الحروف نفسها؛ مناسب للعناوين الهادية والإنترو.',
    inputs: [
      { k: 'text', t: 'text', label: 'النص', val: 'ورشة' },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1080x1920' },
      { k: 'bg', t: 'color', label: 'الخلفية', val: '#0f1424' },
      { k: 'fg', t: 'color', label: 'لون النص', val: '#ffffff' },
      { k: 'line', t: 'color', label: 'لون الرسم', val: '#6f8cff' },
      { k: 'dur', t: 'range', label: 'المدة (ث)', min: 2, max: 8, step: 0.5, val: 3 },
    ],
    async run(ctx) {
      const [W, H] = dim(ctx.opts.size);
      const dur = +ctx.opts.dur || 3;
      const text = ctx.opts.text || 'ورشة';
      const draw = (x, t) => {
        x.fillStyle = ctx.opts.bg || '#0f1424'; x.fillRect(0, 0, W, H);
        const size = fitFont(x, text, W * 0.8, Math.round(H * 0.15), 900);
        x.font = '900 ' + size + 'px ' + FONT;
        x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl';
        const p = clamp01(t / (dur * 0.65));
        x.lineWidth = Math.max(2, size * 0.035);
        x.strokeStyle = ctx.opts.line || '#6f8cff';
        x.globalAlpha = 0.35 + 0.65 * p;
        x.strokeText(text, W / 2, H / 2);
        const q = clamp01((t - dur * 0.55) / (dur * 0.4));
        x.globalAlpha = q;
        x.fillStyle = ctx.opts.fg || '#fff';
        x.fillText(text, W / 2, H / 2);
        x.globalAlpha = 1;
      };
      const r = await rec(ctx, { W, H, dur, fps: 30, mime: 'video/webm;codecs=vp9', label: 'ترسيم', draw });
      return { blob: r.blob, name: 'warsha-outline-draw.webm', info: Object.assign({}, r.info, {}) };
    }
  });

  /* ٥) طبقات عمق */
  add({
    id: 'mo-3d-stack', cat: 'motion', ar: 'طبقات عمق', ico: '🧊',
    d: 'النص بيتكرر ورا نفسه طبقات بعمق — شكل ثلاثي الأبعاد.',
    hint: 'كل طبقة بتزحزح بكسلات قليلة وبتغمق — بيطلع شكل صلب. بيشتغل مع أي نص عربي.',
    inputs: [
      { k: 'text', t: 'text', label: 'النص', val: 'ورشة' },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1080x1920' },
      { k: 'layers', t: 'range', label: 'عدد الطبقات', min: 2, max: 20, step: 1, val: 10 },
      { k: 'bg', t: 'color', label: 'الخلفية', val: '#141021' },
      { k: 'fg', t: 'color', label: 'لون النص', val: '#ff6b6b' },
      { k: 'dur', t: 'range', label: 'المدة (ث)', min: 2, max: 6, step: 0.5, val: 3 },
    ],
    async run(ctx) {
      const [W, H] = dim(ctx.opts.size);
      const dur = +ctx.opts.dur || 3, n = +ctx.opts.layers || 10;
      const text = ctx.opts.text || 'ورشة';
      const draw = (x, t) => {
        x.fillStyle = ctx.opts.bg || '#141021'; x.fillRect(0, 0, W, H);
        const size = fitFont(x, text, W * 0.74, Math.round(H * 0.14), 900);
        x.font = '900 ' + size + 'px ' + FONT;
        x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl';
        const step = Math.max(2, size * 0.02);
        const spread = 0.5 + 0.5 * ease(clamp01(t / (dur * 0.6)));
        for (let i = n; i >= 1; i--) {
          x.globalAlpha = 0.18 + 0.5 * (i / n);
          x.fillStyle = '#000';
          x.fillText(text, W / 2 + i * step * spread, H / 2 + i * step * spread);
        }
        x.globalAlpha = 1;
        x.fillStyle = ctx.opts.fg || '#ff6b6b';
        x.fillText(text, W / 2, H / 2);
      };
      const r = await rec(ctx, { W, H, dur, fps: 30, mime: 'video/webm;codecs=vp9', label: 'طبقات', draw });
      return { blob: r.blob, name: 'warsha-3d-stack.webm', info: Object.assign({}, r.info, {}) };
    }
  });

  /* ٦) كشف بشرائح */
  add({
    id: 'mo-blinds-reveal', cat: 'motion', ar: 'كشف بشرائح', ico: '▤',
    d: 'شرائح أفقية بتفتح واحدة ورا التانية وتكشف النص.',
    hint: 'كل شريحة بتظهر النص اللي تحتها — انتقال نظيف للعناوين والشعارات.',
    inputs: [
      { k: 'text', t: 'text', label: 'النص', val: 'ورشة' },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1080x1920' },
      { k: 'rows', t: 'range', label: 'عدد الشرائح', min: 4, max: 24, step: 2, val: 10 },
      { k: 'bg', t: 'color', label: 'الخلفية', val: '#0b1020' },
      { k: 'fg', t: 'color', label: 'لون النص', val: '#ffffff' },
      { k: 'dur', t: 'range', label: 'المدة (ث)', min: 2, max: 6, step: 0.5, val: 3 },
    ],
    async run(ctx) {
      const [W, H] = dim(ctx.opts.size);
      const dur = +ctx.opts.dur || 3, rows = +ctx.opts.rows || 10;
      const text = ctx.opts.text || 'ورشة';
      const draw = (x, t) => {
        x.fillStyle = ctx.opts.bg || '#0b1020'; x.fillRect(0, 0, W, H);
        const size = fitFont(x, text, W * 0.8, Math.round(H * 0.15), 900);
        x.font = '900 ' + size + 'px ' + FONT;
        x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl';
        x.fillStyle = ctx.opts.fg || '#fff';
        const bh = H / rows;
        for (let i = 0; i < rows; i++) {
          const st = (i / rows) * dur * 0.55;
          const p = ease(clamp01((t - st) / (dur * 0.25)));
          if (p <= 0) continue;
          x.save();
          x.beginPath(); x.rect(0, i * bh, W, bh * p); x.clip();
          x.fillText(text, W / 2, H / 2);
          x.restore();
        }
      };
      const r = await rec(ctx, { W, H, dur, fps: 30, mime: 'video/webm;codecs=vp9', label: 'شرائح', draw });
      return { blob: r.blob, name: 'warsha-blinds-reveal.webm', info: Object.assign({}, r.info, {}) };
    }
  });

  /* ٧) جملة بتتكوّن كلمة كلمة */
  add({
    id: 'mo-word-pop', cat: 'motion', ar: 'جملة كلمة كلمة', ico: '🫧',
    d: 'كل كلمة بتظهر بحجم أكبر شوية وبتستقر في مكانها.',
    hint: 'الترتيب من أول كلمة لآخر كلمة. مناسب للجمل القصيرة (٤–٦ كلمات) عشان كل كلمة تاخد وقتها.',
    inputs: [
      { k: 'text', t: 'text', label: 'الجملة', val: 'أدوات كتير في مكان واحد' },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1080x1920' },
      { k: 'bg', t: 'color', label: 'الخلفية', val: '#0a0f1c' },
      { k: 'fg', t: 'color', label: 'لون النص', val: '#9be564' },
      { k: 'dur', t: 'range', label: 'المدة (ث)', min: 2, max: 8, step: 0.5, val: 4 },
    ],
    async run(ctx) {
      const [W, H] = dim(ctx.opts.size);
      const dur = +ctx.opts.dur || 4;
      const words = String(ctx.opts.text || 'ورشة').split(/\s+/).filter(Boolean);
      const draw = (x, t) => {
        x.fillStyle = ctx.opts.bg || '#0a0f1c'; x.fillRect(0, 0, W, H);
        const per = (dur * 0.7) / Math.max(1, words.length);
        let y = H / 2 - ((words.length - 1) * H * 0.1) / 2;
        x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'middle';
        words.forEach((w, i) => {
          const st = i * per;
          const p = ease(clamp01((t - st) / Math.min(0.45, per)));
          if (p > 0) {
            const size = fitFont(x, w, W * 0.82, Math.round(H * 0.085), 900);
            x.font = '900 ' + Math.round(size * (1.18 - 0.18 * p)) + 'px ' + FONT;
            x.globalAlpha = p;
            x.fillStyle = ctx.opts.fg || '#9be564';
            x.fillText(w, W / 2, y);
            x.globalAlpha = 1;
          }
          y += H * 0.1;
        });
      };
      const r = await rec(ctx, { W, H, dur, fps: 30, mime: 'video/webm;codecs=vp9', label: 'كلمة كلمة', draw });
      return { blob: r.blob, name: 'warsha-word-pop.webm', info: Object.assign({}, r.info, {}) };
    }
  });

  /* ٨) حروف بتتبدّل لحد ما تستقر */
  add({
    id: 'mo-scramble', cat: 'motion', ar: 'حروف بتتبدّل', ico: '🔀',
    d: 'الحروف بتتبدّل بحروف عشوائية وبعدها تستقر على النص الأصلي.',
    hint: 'كل حرف بيثبت في وقته — الأول أسرع والآخر أبطأ. الحركة متولّدة من مدة الفيديو فهي ثابتة.',
    inputs: [
      { k: 'text', t: 'text', label: 'النص', val: 'ورشة' },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1080x1920' },
      { k: 'bg', t: 'color', label: 'الخلفية', val: '#0d1117' },
      { k: 'fg', t: 'color', label: 'لون النص', val: '#58a6ff' },
      { k: 'dur', t: 'range', label: 'المدة (ث)', min: 1.5, max: 6, step: 0.5, val: 3 },
    ],
    async run(ctx) {
      const [W, H] = dim(ctx.opts.size);
      const dur = +ctx.opts.dur || 3;
      const text = (ctx.opts.text || 'ورشة');
      const pool = 'ابتثجحخدذرزسشصضطظعغفقكلمنهوي0123456789';
      const draw = (x, t) => {
        x.fillStyle = ctx.opts.bg || '#0d1117'; x.fillRect(0, 0, W, H);
        const size = fitFont(x, text, W * 0.8, Math.round(H * 0.15), 900);
        x.font = '900 ' + size + 'px ' + FONT;
        x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl';
        x.fillStyle = ctx.opts.fg || '#58a6ff';
        const chars = [...text];
        const total = x.measureText(text).width;
        // الحروف المفردة أعرض من الكلمة المتصلة — بنسوّي التقدّم على العرض المقيس
        const ws = chars.map(c => x.measureText(c).width);
        const sum = ws.reduce((a, b) => a + b, 0) || 1;
        const unit = Math.min(1, total / sum);
        let cx = W / 2 + total / 2;
        const frame = Math.floor(t * 12);
        chars.forEach((ch, i) => {
          const w = ws[i] * unit;
          const lockAt = (i + 1) / chars.length * dur * 0.8;
          const done = t >= lockAt;
          const c = done || ch === ' ' ? ch : pool[(i * 7 + frame * 5) % pool.length];
          x.fillText(c, cx - w / 2, H / 2);
          cx -= w;
        });
      };
      const r = await rec(ctx, { W, H, dur, fps: 30, mime: 'video/webm;codecs=vp9', label: 'تبديل حروف', draw });
      return { blob: r.blob, name: 'warsha-scramble.webm', info: Object.assign({}, r.info, {}) };
    }
  });

  /* ٩) نص نقطي */
  add({
    id: 'mo-dot-matrix', cat: 'motion', ar: 'نص نقطي', ico: '⣿',
    d: 'النص بيتبني من نقط — شكل شاشة قديمة.',
    hint: 'بيتقصّ النص شبكة نقط وبترسم بالتتابع. كل ما النص أكبر النقط أوضح.',
    inputs: [
      { k: 'text', t: 'text', label: 'النص', val: 'ورشة' },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1080x1920' },
      { k: 'dot', t: 'range', label: 'حجم النقطة', min: 2, max: 14, step: 1, val: 6 },
      { k: 'bg', t: 'color', label: 'الخلفية', val: '#05070d' },
      { k: 'fg', t: 'color', label: 'لون النقط', val: '#2fd07a' },
      { k: 'dur', t: 'range', label: 'المدة (ث)', min: 2, max: 6, step: 0.5, val: 3 },
    ],
    async run(ctx) {
      const [W, H] = dim(ctx.opts.size);
      const dur = +ctx.opts.dur || 3, dot = +ctx.opts.dot || 6;
      const text = ctx.opts.text || 'ورشة';
      const draw = (x, t) => {
        x.fillStyle = ctx.opts.bg || '#05070d'; x.fillRect(0, 0, W, H);
        const size = fitFont(x, text, W * 0.78, Math.round(H * 0.15), 900);
        const cw = Math.max(40, Math.round(size * 4.2)), ch = Math.max(24, Math.round(size * 1.6));
        const cv = document.createElement('canvas'); cv.width = cw; cv.height = ch;
        const cx2 = cv.getContext('2d');
        cx2.fillStyle = '#000'; cx2.fillRect(0, 0, cw, ch);
        cx2.fillStyle = '#fff'; cx2.font = '900 ' + size + 'px ' + FONT;
        cx2.textAlign = 'center'; cx2.textBaseline = 'middle'; cx2.direction = 'rtl';
        cx2.fillText(text, cw / 2, ch / 2);
        const d = cx2.getImageData(0, 0, cw, ch).data;
        const step = Math.max(4, Math.round(size / 9));
        const ox = W / 2 - cw / 2, oy = H / 2 - ch / 2;
        const p = clamp01(t / (dur * 0.8));
        x.fillStyle = ctx.opts.fg || '#2fd07a';
        for (let yy = 0; yy < ch; yy += step) {
          for (let xx = 0; xx < cw; xx += step) {
            const i = ((yy | 0) * cw + (xx | 0)) * 4;
            if (d[i] < 110) continue;
            const order = ((xx / cw) + (yy / ch)) / 2;
            if (order > p * 1.35) continue;
            x.beginPath(); x.arc(ox + xx, oy + yy, dot / 2, 0, Math.PI * 2); x.fill();
          }
        }
      };
      const r = await rec(ctx, { W, H, dur, fps: 30, mime: 'video/webm;codecs=vp9', label: 'نقط', draw });
      return { blob: r.blob, name: 'warsha-dot-matrix.webm', info: Object.assign({}, r.info, {}) };
    }
  });

  /* ١٠) كروت بتتقلب (رقم) */
  add({
    id: 'mo-split-flap', cat: 'motion', ar: 'كروت بتتقلب', ico: '🔢',
    d: 'رقم بيتكوّن من كروت بتتقلب لحد ما توصل للقيمة.',
    hint: 'كل خانة بتقلب لوحدها. مناسب للأرقام الكبيرة أو العدّ التنازلي.',
    inputs: [
      { k: 'to', t: 'number', label: 'الرقم', val: 12500, min: 0, max: 100000000, step: 1 },
      { k: 'label', t: 'text', label: 'كلمة تحت (اختياري)', val: '' },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1080x1920' },
      { k: 'bg', t: 'color', label: 'الخلفية', val: '#111318' },
      { k: 'fg', t: 'color', label: 'لون الرقم', val: '#ffffff' },
      { k: 'dur', t: 'range', label: 'المدة (ث)', min: 2, max: 8, step: 0.5, val: 3 },
    ],
    async run(ctx) {
      const [W, H] = dim(ctx.opts.size);
      const dur = +ctx.opts.dur || 3;
      const to = Math.max(0, Math.round(+ctx.opts.to || 0));
      const draw = (x, t) => {
        x.fillStyle = ctx.opts.bg || '#111318'; x.fillRect(0, 0, W, H);
        const p = ease(clamp01(t / (dur * 0.85)));
        const str = String(Math.round(to * p));
        const full = String(to);
        const digits = full.length;
        const cw = Math.min(W * 0.8 / digits, H * 0.16);
        const chh = cw * 1.35;
        const gap = cw * 0.06;
        const totalW = digits * cw + (digits - 1) * gap;
        let left = W / 2 - totalW / 2;
        const top = H / 2 - chh / 2;
        const pad = full.padStart(digits, '0');
        for (let i = 0; i < digits; i++) {
          const shown = String(Math.round(to * p)).padStart(digits, '0')[i];
          x.fillStyle = 'rgba(255,255,255,.08)';
          x.fillRect(left, top, cw, chh);
          x.fillStyle = ctx.opts.fg || '#fff';
          const fs = Math.round(chh * 0.6);
          x.font = '900 ' + fs + 'px ui-monospace, Consolas, monospace';
          x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'ltr';
          const flip = 0.5 + 0.5 * Math.abs(Math.cos((t * 6 + i) % Math.PI));
          x.save();
          x.translate(left + cw / 2, top + chh / 2);
          x.scale(1, 0.55 + 0.45 * flip);
          x.fillText(shown, 0, 0);
          x.restore();
          x.strokeStyle = 'rgba(255,255,255,.18)'; x.lineWidth = Math.max(1, cw * 0.02);
          x.strokeRect(left, top, cw, chh);
          left += cw + gap;
        }
        if ((ctx.opts.label || '').trim()) {
          const lf = fitFont(x, ctx.opts.label.trim(), W * 0.8, Math.round(H * 0.035), 600);
          x.font = '600 ' + lf + 'px ' + FONT;
          x.direction = 'rtl'; x.fillStyle = 'rgba(255,255,255,.7)';
          x.fillText(ctx.opts.label.trim(), W / 2, top + chh + lf * 1.6);
        }
      };
      const r = await rec(ctx, { W, H, dur, fps: 30, mime: 'video/webm;codecs=vp9', label: 'كروت', draw });
      return { blob: r.blob, name: 'warsha-split-flap.webm', info: Object.assign({}, r.info, { to }) };
    }
  });

  /* ١١) عدّاد دائري للوقت */
  add({
    id: 'mo-countdown-ring', cat: 'motion', ar: 'عدّاد دائري', ico: '⏱',
    d: 'حلقة بتقصر مع الوقت ورقم بيتناقص — عدّ تنازلي.',
    hint: 'الثواني بتظهر في النص، والحلقة بتقصر بنفس النسبة. بينفع لفيديو قصير أو عرض سعر.',
    inputs: [
      { k: 'secs', t: 'number', label: 'عدد الثواني', val: 10, min: 1, max: 120, step: 1 },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1080x1920' },
      { k: 'fg', t: 'color', label: 'لون الحلقة', val: '#ff7a45' },
      { k: 'bg', t: 'color', label: 'الخلفية', val: '#0b1020' },
      { k: 'dur', t: 'range', label: 'المدة (ث)', min: 2, max: 12, step: 0.5, val: 6 },
    ],
    async run(ctx) {
      const [W, H] = dim(ctx.opts.size);
      const dur = +ctx.opts.dur || 6;
      const secs = Math.max(1, Math.round(+ctx.opts.secs || 10));
      const draw = (x, t) => {
        x.fillStyle = ctx.opts.bg || '#0b1020'; x.fillRect(0, 0, W, H);
        const R = Math.min(W, H) * 0.28;
        const lw = R * 0.16;
        const p = clamp01(t / dur);
        x.lineWidth = lw; x.lineCap = 'round';
        x.strokeStyle = 'rgba(255,255,255,.1)';
        x.beginPath(); x.arc(W / 2, H / 2, R, 0, Math.PI * 2); x.stroke();
        x.strokeStyle = ctx.opts.fg || '#ff7a45';
        x.beginPath(); x.arc(W / 2, H / 2, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - p)); x.stroke();
        const left = Math.ceil(secs * (1 - p));
        const fs = Math.round(R * 0.62);
        x.font = '900 ' + fs + 'px ' + FONT;
        x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'ltr';
        x.fillStyle = '#fff';
        x.fillText(String(left), W / 2, H / 2);
      };
      const r = await rec(ctx, { W, H, dur, fps: 30, mime: 'video/webm;codecs=vp9', label: 'عد تنازلي', draw });
      return { blob: r.blob, name: 'warsha-countdown-ring.webm', info: Object.assign({}, r.info, { secs }) };
    }
  });

  /* ١٢) كلمات بتتقلب */
  add({
    id: 'mo-flip-words', cat: 'motion', ar: 'كلمات بتتقلب', ico: '🔄',
    d: 'الكلمة بتتقلب على محورها الأفقي وتطلع الكلمة اللي بعدها.',
    hint: 'اكتب الكلمات بفاصلة. كل كلمة بتاخد وقت متساوي والقلبة في النص بينهم.',
    inputs: [
      { k: 'words', t: 'text', label: 'الكلمات (بفاصلة)', val: 'سريع,دقيق,مجاني' },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1080x1920' },
      { k: 'bg', t: 'color', label: 'الخلفية', val: '#101426' },
      { k: 'fg', t: 'color', label: 'لون النص', val: '#ffffff' },
      { k: 'dur', t: 'range', label: 'المدة (ث)', min: 2, max: 10, step: 0.5, val: 4 },
    ],
    async run(ctx) {
      const [W, H] = dim(ctx.opts.size);
      const dur = +ctx.opts.dur || 4;
      const words = String(ctx.opts.words || 'ورشة').split(/[,،]/).map(s => s.trim()).filter(Boolean);
      const draw = (x, t) => {
        x.fillStyle = ctx.opts.bg || '#101426'; x.fillRect(0, 0, W, H);
        const per = dur / Math.max(1, words.length);
        const idx = Math.min(words.length - 1, Math.floor(t / per));
        const local = (t % per) / per;
        const flip = Math.abs(Math.cos(local * Math.PI));
        const w = words[idx] || 'ورشة';
        const size = fitFont(x, w, W * 0.8, Math.round(H * 0.14), 900);
        x.font = '900 ' + size + 'px ' + FONT;
        x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl';
        x.fillStyle = ctx.opts.fg || '#fff';
        x.save();
        x.translate(W / 2, H / 2);
        x.scale(1, Math.max(0.06, flip));
        x.fillText(w, 0, 0);
        x.restore();
      };
      const r = await rec(ctx, { W, H, dur, fps: 30, mime: 'video/webm;codecs=vp9', label: 'قلب كلمات', draw });
      return { blob: r.blob, name: 'warsha-flip-words.webm', info: Object.assign({}, r.info, { n: words.length }) };
    }
  });

  /* ١٣) خط ماسح */
  add({
    id: 'mo-scan-sweep', cat: 'motion', ar: 'خط ماسح', ico: '📡',
    d: 'خط ضوء بيعدّي على النص ويكشفه وراه.',
    hint: 'النص مخفي والخط بيكشفه جزء جزء. الشكل تقني — مناسب للعناوين التقنية.',
    inputs: [
      { k: 'text', t: 'text', label: 'النص', val: 'ورشة' },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1080x1920' },
      { k: 'bg', t: 'color', label: 'الخلفية', val: '#04070a' },
      { k: 'fg', t: 'color', label: 'لون النص', val: '#00ffa3' },
      { k: 'dur', t: 'range', label: 'المدة (ث)', min: 1.5, max: 6, step: 0.5, val: 3 },
    ],
    async run(ctx) {
      const [W, H] = dim(ctx.opts.size);
      const dur = +ctx.opts.dur || 3;
      const text = ctx.opts.text || 'ورشة';
      const draw = (x, t) => {
        x.fillStyle = ctx.opts.bg || '#04070a'; x.fillRect(0, 0, W, H);
        const size = fitFont(x, text, W * 0.8, Math.round(H * 0.15), 900);
        x.font = '900 ' + size + 'px ' + FONT;
        x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl';
        const tw = x.measureText(text).width;
        const left = W / 2 - tw / 2, right = W / 2 + tw / 2;
        const p = clamp01(t / (dur * 0.8));
        const edge = right - tw * p;
        x.save();
        x.beginPath(); x.rect(edge, 0, right - edge, H); x.clip();
        x.fillStyle = ctx.opts.fg || '#00ffa3';
        x.fillText(text, W / 2, H / 2);
        x.restore();
        const g = x.createLinearGradient(edge - size * 0.2, 0, edge + size * 0.05, 0);
        g.addColorStop(0, 'rgba(0,0,0,0)');
        g.addColorStop(1, 'rgba(0,255,163,.9)');
        x.fillStyle = g;
        x.fillRect(edge - size * 0.2, H / 2 - size * 0.7, size * 0.2, size * 1.4);
      };
      const r = await rec(ctx, { W, H, dur, fps: 30, mime: 'video/webm;codecs=vp9', label: 'ماسح', draw });
      return { blob: r.blob, name: 'warsha-scan-sweep.webm', info: Object.assign({}, r.info, {}) };
    }
  });

  /* ١٤) كارت زجاجي */
  add({
    id: 'mo-glass-card', cat: 'motion', ar: 'كارت زجاجي', ico: '🪟',
    d: 'نص جوّه كارت شفاف بيطلع من تحت — شكل حديث.',
    hint: 'بيستخدم تدرّج شفاف يحاكي الزجاج. بيشتغل أحسن فوق خلفية ملونة.',
    inputs: [
      { k: 'text', t: 'text', label: 'النص', val: 'ورشة' },
      { k: 'sub', t: 'text', label: 'سطر تحت (اختياري)', val: '' },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1080x1920' },
      { k: 'bg', t: 'color', label: 'الخلفية', val: '#1b2a4a' },
      { k: 'fg', t: 'color', label: 'لون النص', val: '#ffffff' },
      { k: 'dur', t: 'range', label: 'المدة (ث)', min: 2, max: 6, step: 0.5, val: 3 },
    ],
    async run(ctx) {
      const [W, H] = dim(ctx.opts.size);
      const dur = +ctx.opts.dur || 3;
      const text = ctx.opts.text || 'ورشة';
      const draw = (x, t) => {
        const g0 = x.createLinearGradient(0, 0, W, H);
        g0.addColorStop(0, ctx.opts.bg || '#1b2a4a');
        g0.addColorStop(1, '#0a1120');
        x.fillStyle = g0; x.fillRect(0, 0, W, H);
        const p = ease(clamp01(t / (dur * 0.55)));
        const cw = W * 0.76, chh = H * 0.26;
        const cx = W / 2, cy = H / 2 + (1 - p) * H * 0.12;
        x.globalAlpha = p;
        const r = Math.min(cw, chh) * 0.12;
        x.beginPath();
        x.moveTo(cx - cw / 2 + r, cy - chh / 2);
        x.arcTo(cx + cw / 2, cy - chh / 2, cx + cw / 2, cy + chh / 2, r);
        x.arcTo(cx + cw / 2, cy + chh / 2, cx - cw / 2, cy + chh / 2, r);
        x.arcTo(cx - cw / 2, cy + chh / 2, cx - cw / 2, cy - chh / 2, r);
        x.arcTo(cx - cw / 2, cy - chh / 2, cx + cw / 2, cy - chh / 2, r);
        x.closePath();
        x.fillStyle = 'rgba(255,255,255,.12)';
        x.fill();
        x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = Math.max(1.5, W * 0.003); x.stroke();
        const fl = fitLines(x, text, cw * 0.86, Math.round(chh * 0.34), 900);
        x.font = '900 ' + fl.size + 'px ' + FONT;
        x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl';
        x.fillStyle = ctx.opts.fg || '#fff';
        const lh = fl.size * 1.25;
        const cyTxt = cy - ((fl.lines.length - 1) * lh) / 2 - (ctx.opts.sub ? chh * 0.08 : 0);
        fl.lines.forEach((l, i) => x.fillText(l, cx, cyTxt + i * lh));
        if ((ctx.opts.sub || '').trim()) {
          const sf = fitFont(x, ctx.opts.sub.trim(), cw * 0.8, Math.round(chh * 0.14), 500);
          x.font = '500 ' + sf + 'px ' + FONT;
          x.fillStyle = 'rgba(255,255,255,.75)';
          x.fillText(ctx.opts.sub.trim(), cx, cyTxt + fl.lines.length * lh * 0.6 + chh * 0.12);
        }
        x.globalAlpha = 1;
      };
      const r = await rec(ctx, { W, H, dur, fps: 30, mime: 'video/webm;codecs=vp9', label: 'كارت زجاجي', draw });
      return { blob: r.blob, name: 'warsha-glass-card.webm', info: Object.assign({}, r.info, {}) };
    }
  });

  /* ١٥) أعمدة صوت متحركة */
  add({
    id: 'mo-equalizer-bars', cat: 'motion', ar: 'أعمدة صوت', ico: '📶',
    d: 'أعمدة بتتحرك زي مؤشر صوت تحت النص.',
    hint: 'الحركة محسوبة من مدة الفيديو — نفس الشكل كل مرة، من غير ملف صوت.',
    inputs: [
      { k: 'text', t: 'text', label: 'النص', val: 'ورشة' },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1080x1920' },
      { k: 'bars', t: 'range', label: 'عدد الأعمدة', min: 8, max: 64, step: 4, val: 24 },
      { k: 'bg', t: 'color', label: 'الخلفية', val: '#0a0e18' },
      { k: 'fg', t: 'color', label: 'لون الأعمدة', val: '#6f8cff' },
      { k: 'dur', t: 'range', label: 'المدة (ث)', min: 2, max: 8, step: 0.5, val: 3 },
    ],
    async run(ctx) {
      const [W, H] = dim(ctx.opts.size);
      const dur = +ctx.opts.dur || 3, n = +ctx.opts.bars || 24;
      const text = ctx.opts.text || 'ورشة';
      const draw = (x, t) => {
        x.fillStyle = ctx.opts.bg || '#0a0e18'; x.fillRect(0, 0, W, H);
        const size = fitFont(x, text, W * 0.8, Math.round(H * 0.13), 900);
        x.font = '900 ' + size + 'px ' + FONT;
        x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl';
        x.fillStyle = '#fff';
        x.fillText(text, W / 2, H * 0.42);
        const bw = (W * 0.8) / (n * 1.6);
        const baseY = H * 0.66, maxH = H * 0.14;
        x.fillStyle = ctx.opts.fg || '#6f8cff';
        for (let i = 0; i < n; i++) {
          const v = 0.25 + 0.75 * Math.abs(Math.sin(t * 3 + i * 0.45) * Math.cos(t * 1.7 + i * 0.2));
          const h = maxH * v;
          const bx = W / 2 - (n * bw * 1.6) / 2 + i * bw * 1.6;
          x.fillRect(bx, baseY - h / 2, bw, h);
        }
      };
      const r = await rec(ctx, { W, H, dur, fps: 30, mime: 'video/webm;codecs=vp9', label: 'أعمدة صوت', draw });
      return { blob: r.blob, name: 'warsha-equalizer-bars.webm', info: Object.assign({}, r.info, {}) };
    }
  });

  T.TOOLS.push(...OUT);
})();
