/* ================= ورشة — أنيميشن: دفعة تانية (١٥ أداة) ================= */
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
  function cover(x, bm, W, H, s) {
    const k = Math.max(W / bm.width, H / bm.height) * (s || 1);
    x.drawImage(bm, (W - bm.width * k) / 2, (H - bm.height * k) / 2, bm.width * k, bm.height * k);
  }
  const IMG = { k: 'img', t: 'image', label: 'الصورة' };
  const SZ = { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1080x1920' };

  /* ١) كابشن بيتغير */
  add({
    id: 'an-caption-cycle', cat: 'anim', ar: 'كابشن بيتغير', ico: '💬',
    d: 'سطور نص بتتبدّل تحت بعض في نفس المكان.',
    hint: 'اكتب كل سطر في سطر جديد. كل سطر بياخد وقت متساوي مع ظهور واختفاء ناعم.',
    inputs: [{ k: 'lines', t: 'textarea', label: 'السطور', val: 'أول سطر\nتاني سطر\nتالت سطر' }, SZ,
      { k: 'bg', t: 'color', label: 'الخلفية', val: '#0b1020' },
      { k: 'fg', t: 'color', label: 'لون النص', val: '#ffffff' },
      { k: 'dur', t: 'range', label: 'المدة (ث)', min: 2, max: 12, step: 0.5, val: 6 }],
    async run(ctx) {
      const [W, H] = dim(ctx.opts.size); const dur = +ctx.opts.dur || 6;
      const lines = String(ctx.opts.lines || '').split('\n').map(s => s.trim()).filter(Boolean);
      if (!lines.length) throw new Error('محتاج سطر واحد على الأقل.');
      const draw = (x, t) => {
        x.fillStyle = ctx.opts.bg || '#0b1020'; x.fillRect(0, 0, W, H);
        const per = dur / lines.length;
        const i = Math.min(lines.length - 1, Math.floor(t / per));
        const local = (t - i * per) / per;
        const a = local < 0.2 ? local / 0.2 : local > 0.8 ? (1 - local) / 0.2 : 1;
        const fl = fitLines(x, lines[i], W * 0.82, Math.round(H * 0.075), 800);
        x.font = '800 ' + fl.size + 'px ' + FONT;
        x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl';
        x.globalAlpha = clamp01(a);
        x.fillStyle = ctx.opts.fg || '#fff';
        const lh = fl.size * 1.2;
        fl.lines.forEach((l, k) => x.fillText(l, W / 2, H / 2 + (k - (fl.lines.length - 1) / 2) * lh));
        x.globalAlpha = 1;
      };
      const r = await rec(ctx, { W, H, dur, fps: 30, mime: 'video/webm;codecs=vp9', label: 'كابشن', draw });
      return { blob: r.blob, name: 'warsha-caption-cycle.webm', info: Object.assign({}, r.info, { n: lines.length }) };
    }
  });

  /* ٢) مسار تقدّم */
  add({
    id: 'an-progress-track', cat: 'anim', ar: 'مسار تقدّم', ico: '🛤',
    d: 'مسار بينمو ونقاط بتتعلّم عليها بالترتيب.',
    hint: 'اكتب المراحل بفاصلة. المسار بيمتد والنقاط بتظهر واحدة ورا التانية.',
    inputs: [{ k: 'steps', t: 'text', label: 'المراحل (بفاصلة)', val: 'بداية,شغل,مراجعة,تسليم' }, SZ,
      { k: 'bg', t: 'color', label: 'الخلفية', val: '#0f1424' },
      { k: 'fg', t: 'color', label: 'اللون', val: '#2fd07a' },
      { k: 'dur', t: 'range', label: 'المدة (ث)', min: 2, max: 10, step: 0.5, val: 5 }],
    async run(ctx) {
      const [W, H] = dim(ctx.opts.size); const dur = +ctx.opts.dur || 5;
      const steps = String(ctx.opts.steps || '').split(',').map(s => s.trim()).filter(Boolean);
      if (!steps.length) throw new Error('محتاج مرحلة واحدة على الأقل.');
      const draw = (x, t) => {
        x.fillStyle = ctx.opts.bg || '#0f1424'; x.fillRect(0, 0, W, H);
        const n = steps.length;
        const y = H * 0.5;
        const x0 = W * 0.1, x1 = W * 0.9;
        const p = ease(clamp01(t / (dur * 0.7)));
        x.strokeStyle = 'rgba(255,255,255,.18)'; x.lineWidth = Math.max(3, W * 0.006);
        x.beginPath(); x.moveTo(x1, y); x.lineTo(x0, y); x.stroke();
        x.strokeStyle = ctx.opts.fg || '#2fd07a';
        x.beginPath(); x.moveTo(x1, y); x.lineTo(x1 - (x1 - x0) * p, y); x.stroke();
        const fs = fitFont(x, steps.reduce((a, b) => a.length > b.length ? a : b), (x1 - x0) / n * 0.92, Math.round(H * 0.028), 700);
        x.font = '700 ' + fs + 'px ' + FONT;
        x.textAlign = 'center'; x.textBaseline = 'top'; x.direction = 'rtl';
        steps.forEach((s, i) => {
          const sx = x1 - (x1 - x0) * (i / (n - 1 || 1));
          const on = p * (n - 1) >= i - 0.001;
          x.fillStyle = on ? (ctx.opts.fg || '#2fd07a') : 'rgba(255,255,255,.25)';
          x.beginPath(); x.arc(sx, y, Math.max(6, W * 0.012), 0, Math.PI * 2); x.fill();
          x.fillStyle = on ? '#fff' : 'rgba(255,255,255,.45)';
          x.fillText(s, sx, y + Math.max(10, W * 0.026));
        });
      };
      const r = await rec(ctx, { W, H, dur, fps: 30, mime: 'video/webm;codecs=vp9', label: 'مسار', draw });
      return { blob: r.blob, name: 'warsha-progress-track.webm', info: Object.assign({}, r.info, { n: steps.length }) };
    }
  });

  /* ٣) بادج بنطة */
  add({
    id: 'an-icon-pop', cat: 'anim', ar: 'بادج بنطة', ico: '💡',
    d: 'بادج دائري فيه كلمة أو حرف بيدخل بنطة ويثبت بنبضة.',
    hint: 'اكتب حرف أو كلمة قصيرة أو إيموجي — بيتقاس جوه البادج. البادج نفسه بيتولد بالألوان اللي تختارها.',
    inputs: [{ k: 'icon', t: 'text', label: 'نص البادج', val: 'ورشة' }, SZ,
      { k: 'fg', t: 'color', label: 'لون البادج', val: '#6f8cff' },
      { k: 'bg', t: 'color', label: 'الخلفية', val: '#0b1020' },
      { k: 'dur', t: 'range', label: 'المدة (ث)', min: 1.5, max: 6, step: 0.5, val: 3 }],
    async run(ctx) {
      const [W, H] = dim(ctx.opts.size); const dur = +ctx.opts.dur || 3;
      const icon = (ctx.opts.icon || 'ورشة').trim().slice(0, 14);
      const draw = (x, t) => {
        x.fillStyle = ctx.opts.bg || '#0b1020'; x.fillRect(0, 0, W, H);
        const p = easeOut(clamp01(t / (dur * 0.45)));
        const beat = t > dur * 0.45 ? 1 + Math.max(0, Math.sin((t - dur * 0.45) * 6)) * 0.05 : 1;
        const R = Math.min(W, H) * 0.24 * (0.4 + 0.6 * p) * beat;
        const g = x.createLinearGradient(W / 2 - R, H / 2 - R, W / 2 + R, H / 2 + R);
        g.addColorStop(0, ctx.opts.fg || '#6f8cff');
        g.addColorStop(1, 'rgba(255,255,255,.85)');
        x.fillStyle = g;
        x.beginPath(); x.arc(W / 2, H / 2, R, 0, Math.PI * 2); x.fill();
        const tsz = fitFont(x, icon, R * 1.4, Math.round(R * 0.75), 900);
        x.font = '900 ' + tsz + 'px ' + FONT;
        x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl';
        x.fillStyle = '#0b1020';
        x.fillText(icon, W / 2, H / 2);
      };
      const r = await rec(ctx, { W, H, dur, fps: 30, mime: 'video/webm;codecs=vp9', label: 'بادج', draw });
      return { blob: r.blob, name: 'warsha-icon-pop.webm', info: Object.assign({}, r.info, { icon }) };
    }
  });

  /* ٤) حلقات بتنبع */
  add({
    id: 'an-ring-pulse', cat: 'anim', ar: 'حلقات بتنبع', ico: '◎',
    d: 'حلقات بتطلع من نقطة وتكبر وتختفي — تركيز.',
    hint: 'بتنفع فوق صورة أو خلفية غامقة للفت النظر لنقطة معينة.',
    inputs: [IMG,
      { k: 'x', t: 'range', label: 'مكان النقطة أفقي %', min: 5, max: 95, step: 5, val: 50 },
      { k: 'y', t: 'range', label: 'مكان النقطة رأسي %', min: 5, max: 95, step: 5, val: 50 },
      { k: 'fg', t: 'color', label: 'لون الحلقات', val: '#2fd07a' }, SZ,
      { k: 'dur', t: 'range', label: 'المدة (ث)', min: 2, max: 8, step: 0.5, val: 3 }],
    async run(ctx) {
      const [W, H] = dim(ctx.opts.size); const dur = +ctx.opts.dur || 3;
      const tx = W * (+ctx.opts.x || 50) / 100, ty = H * (+ctx.opts.y || 50) / 100;
      const bm = await WH.bitmap(ctx.files.img);
      const draw = (x, t) => {
        cover(x, bm, W, H);
        const base = Math.min(W, H) * 0.05;
        for (let k = 0; k < 3; k++) {
          const p = ((t / dur) * 2 + k / 3) % 1;
          x.strokeStyle = 'rgba(47,208,122,' + (0.7 * (1 - p)).toFixed(2) + ')';
          x.lineWidth = Math.max(2, base * 0.25);
          x.beginPath(); x.arc(tx, ty, base * (1 + p * 5), 0, Math.PI * 2); x.stroke();
        }
        x.fillStyle = ctx.opts.fg || '#2fd07a';
        x.beginPath(); x.arc(tx, ty, base * 0.7, 0, Math.PI * 2); x.fill();
      };
      const r = await rec(ctx, { W, H, dur, fps: 30, mime: 'video/webm;codecs=vp9', label: 'حلقات', draw });
      return { blob: r.blob, name: 'warsha-ring-pulse.webm', info: Object.assign({}, r.info, {}) };
    }
  });

  /* ٥) علامة صح بتترسم */
  add({
    id: 'an-draw-check', cat: 'anim', ar: 'علامة صح بتترسم', ico: '✅',
    d: 'علامة صح بتترسم خطوة خطوة — تأكيد.',
    hint: 'بتترسم من غير صور. لونها وحجمها بيتحكموا من الخانات.',
    inputs: [SZ,
      { k: 'fg', t: 'color', label: 'اللون', val: '#2fd07a' },
      { k: 'bg', t: 'color', label: 'الخلفية', val: '#0b1020' },
      { k: 'dur', t: 'range', label: 'المدة (ث)', min: 1, max: 5, step: 0.5, val: 2 }],
    async run(ctx) {
      const [W, H] = dim(ctx.opts.size); const dur = +ctx.opts.dur || 2;
      const draw = (x, t) => {
        x.fillStyle = ctx.opts.bg || '#0b1020'; x.fillRect(0, 0, W, H);
        const p = ease(clamp01(t / (dur * 0.8)));
        const s = Math.min(W, H) * 0.22;
        const cx = W / 2, cy = H / 2;
        const pts = [[cx + s * 0.55, cy - s * 0.05], [cx + s * 0.1, cy + s * 0.5], [cx - s * 0.6, cy - s * 0.45]];
        x.strokeStyle = ctx.opts.fg || '#2fd07a';
        x.lineWidth = Math.max(4, s * 0.16); x.lineCap = 'round'; x.lineJoin = 'round';
        x.beginPath();
        x.moveTo(pts[0][0], pts[0][1]);
        const seg1 = 0.45, seg2 = 0.55;
        if (p <= seg1) {
          const q = p / seg1;
          x.lineTo(pts[0][0] + (pts[1][0] - pts[0][0]) * q, pts[0][1] + (pts[1][1] - pts[0][1]) * q);
        } else {
          x.lineTo(pts[1][0], pts[1][1]);
          const q = (p - seg1) / seg2;
          x.lineTo(pts[1][0] + (pts[2][0] - pts[1][0]) * q, pts[1][1] + (pts[2][1] - pts[1][1]) * q);
        }
        x.stroke();
      };
      const r = await rec(ctx, { W, H, dur, fps: 30, mime: 'video/webm;codecs=vp9', label: 'صح', draw });
      return { blob: r.blob, name: 'warsha-draw-check.webm', info: Object.assign({}, r.info, {}) };
    }
  });

  /* ٦) ختم */
  add({
    id: 'an-stamp', cat: 'anim', ar: 'ختم', ico: '🔖',
    d: 'ختم بينزل بحجم كبير ويثبت بحركة ارتداد صغيرة.',
    hint: 'النص بيتقاس جوه الختم. مناسب لكلمة «معتمد» أو «جديد» أو اسم علامة يكتبه المستخدم.',
    inputs: [{ k: 'text', t: 'text', label: 'نص الختم', val: '' }, SZ,
      { k: 'fg', t: 'color', label: 'لون الختم', val: '#ff3b30' },
      { k: 'bg', t: 'color', label: 'الخلفية', val: '#0b1020' },
      { k: 'dur', t: 'range', label: 'المدة (ث)', min: 1.5, max: 6, step: 0.5, val: 3 }],
    async run(ctx) {
      const [W, H] = dim(ctx.opts.size); const dur = +ctx.opts.dur || 3;
      const text = (ctx.opts.text || '').trim();
      const draw = (x, t) => {
        x.fillStyle = ctx.opts.bg || '#0b1020'; x.fillRect(0, 0, W, H);
        if (!text) return;
        const p = clamp01(t / (dur * 0.4));
        const e = easeOut(p);
        const scale = 1.6 - 0.6 * e;
        const bw = Math.min(W * 0.72, H * 0.6), bh = bw * 0.42;
        x.save();
        x.translate(W / 2, H / 2);
        x.rotate(-0.08);
        x.scale(scale, scale);
        x.globalAlpha = clamp01(p * 2);
        x.strokeStyle = ctx.opts.fg || '#ff3b30';
        x.lineWidth = Math.max(4, bw * 0.035);
        x.strokeRect(-bw / 2, -bh / 2, bw, bh);
        const fl = fitLines(x, text, bw * 0.84, Math.round(bh * 0.46), 900);
        x.font = '900 ' + fl.size + 'px ' + FONT;
        x.fillStyle = ctx.opts.fg || '#ff3b30';
        x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl';
        fl.lines.forEach((l, i) => x.fillText(l, 0, (i - (fl.lines.length - 1) / 2) * fl.size * 1.15));
        x.restore();
      };
      const r = await rec(ctx, { W, H, dur, fps: 30, mime: 'video/webm;codecs=vp9', label: 'ختم', draw });
      return { blob: r.blob, name: 'warsha-stamp.webm', info: Object.assign({}, r.info, {}) };
    }
  });

  /* ٧) مربع تظليل */
  add({
    id: 'an-highlight-box', cat: 'anim', ar: 'مربع تظليل', ico: '🔳',
    d: 'مربع بيتحرك حوالين منطقة على الصورة — تظليل.',
    hint: 'بيتحرك من نقطة لنقطة وبعدها يثبت. تتحكم في مكانه بنسبة من الكادر.',
    inputs: [IMG,
      { k: 'x', t: 'range', label: 'مكان المربع أفقي %', min: 10, max: 90, step: 5, val: 50 },
      { k: 'y', t: 'range', label: 'مكان المربع رأسي %', min: 10, max: 90, step: 5, val: 50 },
      { k: 'fg', t: 'color', label: 'لون الإطار', val: '#ffd166' }, SZ,
      { k: 'dur', t: 'range', label: 'المدة (ث)', min: 1.5, max: 6, step: 0.5, val: 3 }],
    async run(ctx) {
      const [W, H] = dim(ctx.opts.size); const dur = +ctx.opts.dur || 3;
      const tx = W * (+ctx.opts.x || 50) / 100, ty = H * (+ctx.opts.y || 50) / 100;
      const bm = await WH.bitmap(ctx.files.img);
      const draw = (x, t) => {
        cover(x, bm, W, H);
        const bw = Math.min(W, H) * 0.42, bh = bw * 0.7;
        const p = ease(clamp01(t / (dur * 0.5)));
        const sx = tx - bw / 2 + (1 - p) * W * 0.3, sy = ty - bh / 2 + (1 - p) * -H * 0.2;
        x.strokeStyle = ctx.opts.fg || '#ffd166';
        x.lineWidth = Math.max(3, W * 0.008);
        x.strokeRect(sx, sy, bw, bh);
      };
      const r = await rec(ctx, { W, H, dur, fps: 30, mime: 'video/webm;codecs=vp9', label: 'تظليل', draw });
      return { blob: r.blob, name: 'warsha-highlight-box.webm', info: Object.assign({}, r.info, {}) };
    }
  });

  /* ٨) سهم على مسار */
  add({
    id: 'an-arrow-path', cat: 'anim', ar: 'سهم على مسار', ico: '➜',
    d: 'سهم بيمشي على مسار منحني ويلف مع المنحنى.',
    hint: 'المسار محسوب من مقاس الكادر. مناسب لشرح خطوة أو اتجاه.',
    inputs: [SZ,
      { k: 'fg', t: 'color', label: 'لون السهم', val: '#6f8cff' },
      { k: 'bg', t: 'color', label: 'الخلفية', val: '#0b1020' },
      { k: 'dur', t: 'range', label: 'المدة (ث)', min: 1.5, max: 6, step: 0.5, val: 3 }],
    async run(ctx) {
      const [W, H] = dim(ctx.opts.size); const dur = +ctx.opts.dur || 3;
      const draw = (x, t) => {
        x.fillStyle = ctx.opts.bg || '#0b1020'; x.fillRect(0, 0, W, H);
        const p = ease(clamp01(t / (dur * 0.85)));
        const x0 = W * 0.15, x1 = W * 0.85, yc = H * 0.5, amp = H * 0.16;
        const path = (u) => [x0 + (x1 - x0) * u, yc + Math.sin(u * Math.PI * 2) * amp];
        x.strokeStyle = 'rgba(255,255,255,.18)'; x.lineWidth = Math.max(2, W * 0.005);
        x.beginPath();
        for (let u = 0; u <= 1; u += 0.02) { const [px, py] = path(u); u === 0 ? x.moveTo(px, py) : x.lineTo(px, py); }
        x.stroke();
        x.strokeStyle = ctx.opts.fg || '#6f8cff'; x.lineWidth = Math.max(3, W * 0.008);
        x.beginPath();
        for (let u = 0; u <= p; u += 0.02) { const [px, py] = path(u); u === 0 ? x.moveTo(px, py) : x.lineTo(px, py); }
        x.stroke();
        const [hx, hy] = path(p);
        const [ax, ay] = path(Math.min(1, p + 0.02));
        const ang = Math.atan2(ay - hy, ax - hx);
        const sz = Math.min(W, H) * 0.045;
        x.save(); x.translate(hx, hy); x.rotate(ang);
        x.fillStyle = ctx.opts.fg || '#6f8cff';
        x.beginPath(); x.moveTo(sz, 0); x.lineTo(-sz * 0.7, sz * 0.6); x.lineTo(-sz * 0.7, -sz * 0.6); x.closePath(); x.fill();
        x.restore();
      };
      const r = await rec(ctx, { W, H, dur, fps: 30, mime: 'video/webm;codecs=vp9', label: 'سهم', draw });
      return { blob: r.blob, name: 'warsha-arrow-path.webm', info: Object.assign({}, r.info, {}) };
    }
  });

  /* ٩) بقعة ضوء بتلف */
  add({
    id: 'an-spotlight-move', cat: 'anim', ar: 'بقعة ضوء بتلف', ico: '🔦',
    d: 'بقعة ضوء بتحرك على الصورة والباقي غامق.',
    hint: 'الغامق بيتقفل على البقعة. بيشتغل أحسن مع صور فيها تفاصيل.',
    inputs: [IMG, SZ,
      { k: 'r', t: 'range', label: 'حجم البقعة %', min: 10, max: 45, step: 5, val: 24 },
      { k: 'dur', t: 'range', label: 'المدة (ث)', min: 2, max: 10, step: 0.5, val: 4 }],
    async run(ctx) {
      const [W, H] = dim(ctx.opts.size); const dur = +ctx.opts.dur || 4;
      const rr = (+ctx.opts.r || 24) / 100;
      const bm = await WH.bitmap(ctx.files.img);
      const draw = (x, t) => {
        cover(x, bm, W, H);
        const R = Math.min(W, H) * rr;
        const cx = W / 2 + Math.cos(t * 1.4) * W * 0.22;
        const cy = H / 2 + Math.sin(t * 1.1) * H * 0.16;
        x.fillStyle = 'rgba(0,0,0,.72)';
        x.beginPath();
        x.rect(0, 0, W, H);
        x.arc(cx, cy, R, 0, Math.PI * 2, true);
        x.fill();
      };
      const r = await rec(ctx, { W, H, dur, fps: 30, mime: 'video/webm;codecs=vp9', label: 'بقعة', draw });
      return { blob: r.blob, name: 'warsha-spotlight-move.webm', info: Object.assign({}, r.info, {}) };
    }
  });

  /* ١٠) مؤشر بيضغط */
  add({
    id: 'an-cursor-click', cat: 'anim', ar: 'مؤشر بيضغط', ico: '🖱',
    d: 'مؤشر بيمشي على نقطة ويضغط — شرح واجهة.',
    hint: 'بيتحرك من مكان لمكان وبعدها بيعمل دايرة ضغط. مناسب لشرح تطبيق أو موقع.',
    inputs: [IMG,
      { k: 'x', t: 'range', label: 'مكان الضغط أفقي %', min: 10, max: 90, step: 5, val: 60 },
      { k: 'y', t: 'range', label: 'مكان الضغط رأسي %', min: 10, max: 90, step: 5, val: 45 }, SZ,
      { k: 'dur', t: 'range', label: 'المدة (ث)', min: 2, max: 6, step: 0.5, val: 3 }],
    async run(ctx) {
      const [W, H] = dim(ctx.opts.size); const dur = +ctx.opts.dur || 3;
      const tx = W * (+ctx.opts.x || 60) / 100, ty = H * (+ctx.opts.y || 45) / 100;
      const bm = await WH.bitmap(ctx.files.img);
      const draw = (x, t) => {
        cover(x, bm, W, H);
        const move = clamp01(t / (dur * 0.55));
        const e = ease(move);
        const sx = W * 0.25, sy = H * 0.75;
        const cx = sx + (tx - sx) * e, cy = sy + (ty - sy) * e;
        const sz = Math.min(W, H) * 0.07;
        x.save(); x.translate(cx, cy);
        x.fillStyle = '#fff'; x.strokeStyle = '#111'; x.lineWidth = Math.max(1.5, sz * 0.06);
        x.beginPath();
        x.moveTo(0, 0); x.lineTo(0, sz); x.lineTo(sz * 0.28, sz * 0.74); x.lineTo(sz * 0.56, sz * 0.72);
        x.lineTo(sz * 0.6, sz * 0.58); x.lineTo(sz * 0.32, sz * 0.6); x.lineTo(sz * 0.52, sz * 0.34);
        x.closePath(); x.fill(); x.stroke();
        x.restore();
        if (move >= 1) {
          const q = clamp01((t - dur * 0.55) / (dur * 0.3));
          x.strokeStyle = 'rgba(111,140,255,' + (0.85 * (1 - q)).toFixed(2) + ')';
          x.lineWidth = Math.max(2, W * 0.006);
          x.beginPath(); x.arc(tx, ty, sz * (0.3 + q * 1.6), 0, Math.PI * 2); x.stroke();
        }
      };
      const r = await rec(ctx, { W, H, dur, fps: 30, mime: 'video/webm;codecs=vp9', label: 'مؤشر', draw });
      return { blob: r.blob, name: 'warsha-cursor-click.webm', info: Object.assign({}, r.info, {}) };
    }
  });

  /* ١١) كروت بتتزحلق */
  add({
    id: 'an-slide-cards', cat: 'anim', ar: 'كروت بتتزحلق', ico: '🎞',
    d: 'كروت بتعدّي أفقيًا واحدة ورا التانية.',
    hint: 'كل كارت بيدخل من جنب ويخرج من التاني. تتحكم في عدد الكروت من الصور.',
    inputs: [{ k: 'files', t: 'images', label: 'الصور' }, SZ,
      { k: 'bg', t: 'color', label: 'الخلفية', val: '#0b1020' },
      { k: 'dur', t: 'range', label: 'المدة (ث)', min: 2, max: 10, step: 0.5, val: 4 }],
    async run(ctx) {
      const [W, H] = dim(ctx.opts.size); const dur = +ctx.opts.dur || 4;
      const list = (ctx.files.files || []).slice(0, 8);
      if (!list.length) throw new Error('محتاج صورة واحدة على الأقل.');
      const bms = [];
      for (const f of list) bms.push(await WH.bitmap(f));
      const draw = (x, t) => {
        x.fillStyle = ctx.opts.bg || '#0b1020'; x.fillRect(0, 0, W, H);
        const per = dur / bms.length;
        const idx = Math.min(bms.length - 1, Math.floor(t / per));
        const local = (t - idx * per) / per;
        const bm = bms[idx];
        const s = Math.min(W * 0.72 / bm.width, H * 0.5 / bm.height);
        const off = (1 - easeOut(clamp01(local / 0.35))) * W * 0.9;
        x.save();
        x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = W * 0.02;
        x.drawImage(bm, W / 2 - bm.width * s / 2 - off, H / 2 - bm.height * s / 2, bm.width * s, bm.height * s);
        x.restore();
      };
      const r = await rec(ctx, { W, H, dur, fps: 30, mime: 'video/webm;codecs=vp9', label: 'كروت', draw });
      return { blob: r.blob, name: 'warsha-slide-cards.webm', info: Object.assign({}, r.info, { n: bms.length }) };
    }
  });

  /* ١٢) مسح مائل */
  add({
    id: 'an-diagonal-wipe', cat: 'anim', ar: 'مسح مائل', ico: '◩',
    d: 'مسح مايل بيكشف الصورة التانية بزاوية.',
    hint: 'اتجاه المسح من فوق لتحت. مناسب للانتقال بين صورتين.',
    inputs: [{ k: 'a', t: 'image', label: 'الصورة الأولى' }, { k: 'b', t: 'image', label: 'الصورة التانية' }, SZ,
      { k: 'dur', t: 'range', label: 'المدة (ث)', min: 2, max: 6, step: 0.5, val: 3 }],
    async run(ctx) {
      const [W, H] = dim(ctx.opts.size); const dur = +ctx.opts.dur || 3;
      const A = await WH.bitmap(ctx.files.a), B = await WH.bitmap(ctx.files.b);
      const draw = (x, t) => {
        cover(x, A, W, H);
        const p = ease(clamp01(t / (dur * 0.7)));
        const skew = H * 0.35;
        x.save();
        x.beginPath();
        x.moveTo(0, 0);
        x.lineTo(W * p + skew * p, 0);
        x.lineTo(W * p - skew * (1 - p), H);
        x.lineTo(0, H);
        x.closePath(); x.clip();
        cover(x, B, W, H);
        x.restore();
      };
      const r = await rec(ctx, { W, H, dur, fps: 30, mime: 'video/webm;codecs=vp9', label: 'مسح مائل', draw });
      return { blob: r.blob, name: 'warsha-diagonal-wipe.webm', info: Object.assign({}, r.info, {}) };
    }
  });

  /* ١٣) زوم مفاجئ */
  add({
    id: 'an-zoom-punch', cat: 'anim', ar: 'زوم مفاجئ', ico: '💥',
    d: 'زوم سريع مفاجئ مع رجّة خفيفة — تأثير قوي.',
    hint: 'الزوم بيحصل في أول ثانية وبعدها بيثبت مع رجّة صغيرة.',
    inputs: [IMG, SZ,
      { k: 'amount', t: 'range', label: 'قوة الزوم %', min: 5, max: 45, step: 5, val: 20 },
      { k: 'dur', t: 'range', label: 'المدة (ث)', min: 1, max: 5, step: 0.5, val: 2 }],
    async run(ctx) {
      const [W, H] = dim(ctx.opts.size); const dur = +ctx.opts.dur || 2;
      const amt = (+ctx.opts.amount || 20) / 100;
      const bm = await WH.bitmap(ctx.files.img);
      const draw = (x, t) => {
        const p = clamp01(t / (dur * 0.3));
        const k = 1 + amt * (1 - easeOut(p));
        const sh = Math.max(0, 1 - p) * Math.min(W, H) * 0.02;
        const jx = Math.sin(t * 60) * sh, jy = Math.cos(t * 47) * sh;
        x.save();
        x.translate(W / 2 + jx, H / 2 + jy);
        x.scale(k, k);
        x.drawImage(bm, -bm.width * Math.max(W / bm.width, H / bm.height) / 2, -bm.height * Math.max(W / bm.width, H / bm.height) / 2, bm.width * Math.max(W / bm.width, H / bm.height), bm.height * Math.max(W / bm.width, H / bm.height));
        x.restore();
      };
      const r = await rec(ctx, { W, H, dur, fps: 30, mime: 'video/webm;codecs=vp9', label: 'زوم', draw });
      return { blob: r.blob, name: 'warsha-zoom-punch.webm', info: Object.assign({}, r.info, {}) };
    }
  });

  /* ١٤) حروف بالتتابع */
  add({
    id: 'an-stagger-icons', cat: 'anim', ar: 'حروف بالتتابع', ico: '⭐',
    d: 'حروف الكلمة بتظهر واحد ورا التاني في صف.',
    hint: 'النص بيتقاس على عرض الكادر قبل التقسيم، فمفيش حرف يخرج برّه. الترتيب من اليمين للشمال.',
    inputs: [{ k: 'icons', t: 'text', label: 'الكلمة', val: 'ورشة' }, SZ,
      { k: 'fg', t: 'color', label: 'لون الحروف', val: '#6f8cff' },
      { k: 'bg', t: 'color', label: 'الخلفية', val: '#0b1020' },
      { k: 'dur', t: 'range', label: 'المدة (ث)', min: 1.5, max: 6, step: 0.5, val: 3 }],
    async run(ctx) {
      const [W, H] = dim(ctx.opts.size); const dur = +ctx.opts.dur || 3;
      const word = (ctx.opts.icons || 'ورشة').trim();
      const chars = [...word].slice(0, 12);
      const draw = (x, t) => {
        x.fillStyle = ctx.opts.bg || '#0b1020'; x.fillRect(0, 0, W, H);
        const base = Math.round(H * 0.14);
        const size = fitFont(x, word, W * 0.8, base, 900);
        x.font = '900 ' + size + 'px ' + FONT;
        x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl';
        const ws = chars.map(c => x.measureText(c).width);
        const sum = ws.reduce((a, b) => a + b, 0) || 1;
        const total = x.measureText(word).width;
        const unit = Math.min(1, total / sum);
        let cx = W / 2 + total / 2;
        x.fillStyle = ctx.opts.fg || '#6f8cff';
        chars.forEach((c, i) => {
          const w = ws[i] * unit;
          const st = (i / chars.length) * dur * 0.55;
          const p = easeOut(clamp01((t - st) / (dur * 0.22)));
          if (p > 0) {
            x.save();
            x.globalAlpha = p;
            x.translate(cx - w / 2, H / 2 + (1 - p) * size * 0.35);
            x.scale(0.6 + 0.4 * p, 0.6 + 0.4 * p);
            x.fillText(c, 0, 0);
            x.restore();
          }
          cx -= w;
        });
        x.globalAlpha = 1;
      };
      const r = await rec(ctx, { W, H, dur, fps: 30, mime: 'video/webm;codecs=vp9', label: 'حروف', draw });
      return { blob: r.blob, name: 'warsha-stagger-icons.webm', info: Object.assign({}, r.info, { n: chars.length }) };
    }
  });

  /* ١٥) سطور بتظهر بالتتابع */
  add({
    id: 'an-fade-lines', cat: 'anim', ar: 'سطور بالتتابع', ico: '📄',
    d: 'سطور النص بتظهر واحد ورا التاني من فوق لتحت.',
    hint: 'كل سطر في خانة. النص بيتقاس عشان ما يخرجش برّه الكادر.',
    inputs: [{ k: 'lines', t: 'textarea', label: 'السطور', val: 'ورشة\nأدوات كتير\nمن غير حساب' }, SZ,
      { k: 'bg', t: 'color', label: 'الخلفية', val: '#0a0f1c' },
      { k: 'fg', t: 'color', label: 'لون النص', val: '#ffffff' },
      { k: 'dur', t: 'range', label: 'المدة (ث)', min: 2, max: 10, step: 0.5, val: 4 }],
    async run(ctx) {
      const [W, H] = dim(ctx.opts.size); const dur = +ctx.opts.dur || 4;
      const lines = String(ctx.opts.lines || '').split('\n').map(s => s.trim()).filter(Boolean);
      if (!lines.length) throw new Error('محتاج سطر واحد على الأقل.');
      const draw = (x, t) => {
        x.fillStyle = ctx.opts.bg || '#0a0f1c'; x.fillRect(0, 0, W, H);
        const base = Math.round(H * 0.07);
        let fs = base;
        for (const l of lines) fs = Math.min(fs, fitFont(x, l, W * 0.82, base, 800));
        x.font = '800 ' + fs + 'px ' + FONT;
        x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl';
        const lh = fs * 1.5;
        const top = H / 2 - ((lines.length - 1) * lh) / 2;
        const per = (dur * 0.75) / lines.length;
        lines.forEach((l, i) => {
          const p = easeOut(clamp01((t - i * per) / Math.min(0.5, per)));
          if (p <= 0) return;
          x.globalAlpha = p;
          x.fillStyle = ctx.opts.fg || '#fff';
          x.fillText(l, W / 2, top + i * lh + (1 - p) * fs * 0.4);
          x.globalAlpha = 1;
        });
      };
      const r = await rec(ctx, { W, H, dur, fps: 30, mime: 'video/webm;codecs=vp9', label: 'سطور', draw });
      return { blob: r.blob, name: 'warsha-fade-lines.webm', info: Object.assign({}, r.info, {}) };
    }
  });

  T.TOOLS.push(...OUT);
})();
