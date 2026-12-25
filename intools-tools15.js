/* ================= ورشة — صور: دفعة تانية (١٢ أداة) ================= */
(function () {
  'use strict';
  const T = window.WarshaInTools;
  if (!T) return;
  const WH = T.helpers;
  const { bitmap, call } = WH;
  const OUT = [];
  const add = t => { OUT.push(t); return t; };
  const enc = (cv, mime, q) => new Promise(r => cv.toBlob(r, mime, q == null ? 0.92 : q));
  const extOf = m => m === 'image/png' ? 'png' : m === 'image/webp' ? 'webp' : 'jpg';
  const FONT = 'Tajawal, "Segoe UI", Arial, sans-serif';
  function cvOf(w, h) {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h));
    return { c, x: c.getContext('2d', { willReadFrequently: true }) };
  }
  const luma = (d, i) => 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
  const c255 = v => v < 0 ? 0 : v > 255 ? 255 : v;

  /* ١) قص حوالين الشخص */
  add({
    id: 'img-face-crop', cat: 'image', ar: 'قص حوالين الشخص', ico: '🧑',
    d: 'بيلاقي الشخص في الصورة ويقصّ حواليه بكادر مربع أو ٤:٥.',
    hint: 'بيستخدم موديل التفريغ (MODNet) اللي جوّه ورشة يعرف فين الشخص، وبيوسّع الكادر حواليه بنسبة تختارها. الوضع العادي بيديك الكادر من النص لو مش عايز الموديل.',
    modes: ['normal', 'ai'],
    ai: { model: 'bg' },
    inputs: [
      { k: 'file', t: 'image', label: 'الصورة' },
      { k: 'aspect', t: 'select', label: 'شكل الكادر', opts: [['1:1', 'مربع'], ['4:5', '٤:٥'], ['9:16', '٩:١٦']], val: '1:1' },
      { k: 'pad', t: 'range', label: 'هامش حوالين الشخص', min: 0.05, max: 0.6, step: 0.05, val: 0.2 },
    ],
    async run(ctx) {
      const bm = await bitmap(ctx.files.file);
      const [a, b] = (ctx.opts.aspect || '1:1').split(':').map(Number);
      const target = a / b;
      let box = null, how = 'من النص';
      if (ctx.mode === 'ai' && T.AI && T.AI.subjectBox) {
        const sb = await T.AI.subjectBox(bm, ctx.progress);
        if (sb && !sb.empty) { box = sb.box; how = 'الموديل لقى الشخص'; }
      }
      const pad = +ctx.opts.pad || 0.2;
      let cx, cy, cw, ch;
      if (box) {
        cw = Math.min(bm.width, box.w * (1 + pad * 2));
        ch = cw / target;
        if (ch > bm.height) { ch = bm.height; cw = ch * target; }
        cx = Math.max(0, Math.min(bm.width - cw, box.x + box.w / 2 - cw / 2));
        cy = Math.max(0, Math.min(bm.height - ch, box.y + box.h / 2 - ch / 2));
      } else {
        ch = Math.min(bm.height, bm.width / target);
        cw = ch * target;
        cx = (bm.width - cw) / 2; cy = (bm.height - ch) / 2;
      }
      const { c, x } = cvOf(cw, ch);
      x.drawImage(bm, cx, cy, cw, ch, 0, 0, c.width, c.height);
      const blob = await enc(c, 'image/jpeg', 0.92);
      return { blob, name: 'warsha-person.jpg', info: { w: c.width, h: c.height, how, crop: [cx, cy, cw, ch].map(v => Math.round(v)).join(',') } };
    }
  });

  /* ٢) صورة شخصية / هوية */
  add({
    id: 'img-id-photo', cat: 'image', ar: 'صورة شخصية (هوية)', ico: '🪪',
    d: 'بيقص الصورة لكادر ٣:٤ بمقاس الهوية وبخلفية بيضا أو ملوّنة.',
    hint: 'الكادر ٣٥×٤٥ مم بالنسبة اللي كل الجهات بتطلبه. الخلفية بتتحط حوالين الصورة (مش تفريغ) — لو عايز تفريغ كامل استخدم «تفريغ الخلفية» الأول.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'image', label: 'الصورة' },
      { k: 'bg', t: 'color', label: 'لون الخلفية', val: '#ffffff' },
      { k: 'zoom', t: 'range', label: 'تقريب على الوش', min: 1, max: 1.8, step: 0.05, val: 1.15 },
      { k: 'align', t: 'select', label: 'مكان الوش', opts: [['c', 'في النص'], ['t', 'فوق شوية']], val: 't' },
    ],
    async run(ctx) {
      const bm = await bitmap(ctx.files.file);
      const W = 413, H = 531; // ٣٥×٤٥ مم عند ٣٠٠dpi
      const { c, x } = cvOf(W, H);
      x.fillStyle = ctx.opts.bg || '#fff'; x.fillRect(0, 0, W, H);
      const zoom = Math.min(1.8, Math.max(1, +ctx.opts.zoom || 1));
      const s = Math.max(W / bm.width, H / bm.height) * zoom;
      const dw = bm.width * s, dh = bm.height * s;
      const dx = (W - dw) / 2;
      const dy = ctx.opts.align === 't' ? Math.min(0, (H - dh) * 0.35) : (H - dh) / 2;
      x.drawImage(bm, dx, dy, dw, dh);
      const blob = await enc(c, 'image/jpeg', 0.95);
      return { blob, name: 'warsha-id.jpg', info: { w: W, h: H, dpi: 300, mm: '35×45', zoom } };
    }
  });

  /* ٣) مقاس طباعة */
  add({
    id: 'img-print-size', cat: 'image', ar: 'مقاس طباعة', ico: '🖨',
    d: 'بيجهّز الصورة بمقاس طباعة حقيقي (A4 · ١٠×١٥ · ١٣×١٨) بدقة ٣٠٠dpi.',
    hint: 'بيحسب البكسلات من المقاس بالسنتيمتر والدقة اللي تختارها، وبيركّب الصورة جوه المساحة من غير ما يتمطّط (الفراغات بتبقى بيضا).',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'image', label: 'الصورة' },
      { k: 'size', t: 'select', label: 'المقاس', opts: [['10x15', '١٠×١٥ سم'], ['13x18', '١٣×١٨ سم'], ['a4', 'A4 (٢١×٢٩٫٧)'], ['a5', 'A5 (١٤٫٨×٢١)']], val: '10x15' },
      { k: 'dpi', t: 'select', label: 'الدقة', opts: [['300', '٣٠٠dpi (طباعة)'], ['150', '١٥٠dpi (أسرع)']], val: '300' },
      { k: 'fill', t: 'select', label: 'لو الصورة مش بنفس النسبة', opts: [['contain', 'فراغ أبيض'], ['cover', 'قص من الجناب']], val: 'contain' },
    ],
    async run(ctx) {
      const bm = await bitmap(ctx.files.file);
      const SIZES = { '10x15': [10, 15], '13x18': [13, 18], a4: [21, 29.7], a5: [14.8, 21] };
      const [wcm, hcm] = SIZES[ctx.opts.size || '10x15'];
      const dpi = +ctx.opts.dpi || 300;
      const W = Math.round(wcm / 2.54 * dpi), H = Math.round(hcm / 2.54 * dpi);
      const { c, x } = cvOf(W, H);
      x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);
      const cover = ctx.opts.fill === 'cover';
      const s = cover ? Math.max(W / bm.width, H / bm.height) : Math.min(W / bm.width, H / bm.height);
      const dw = bm.width * s, dh = bm.height * s;
      x.drawImage(bm, (W - dw) / 2, (H - dh) / 2, dw, dh);
      const blob = await enc(c, 'image/jpeg', 0.95);
      return { blob, name: 'warsha-print-' + (ctx.opts.size || '10x15') + '.jpg', info: { w: W, h: H, cm: wcm + '×' + hcm, dpi, mode: cover ? 'قص' : 'فراغ' } };
    }
  });

  /* ٤) علامة مائية مكرّرة */
  add({
    id: 'img-watermark-tile', cat: 'image', ar: 'علامة مائية مكرّرة', ico: '▨',
    d: 'بيغطي الصورة كلها بنص مكرّر مايل — صعب حد يشيلها.',
    hint: 'النص بيتكرر على شبكة مايلة بشفافية، مناسب لحماية الصور قبل ما تبعتها لعميل. اكتب النص اللي انت عايزه — مفيش اسم افتراضي.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'image', label: 'الصورة' },
      { k: 'text', t: 'text', label: 'النص', val: '', ph: 'اكتب النص' },
      { k: 'op', t: 'range', label: 'الشفافية', min: 0.05, max: 0.5, step: 0.05, val: 0.15 },
      { k: 'angle', t: 'range', label: 'الميل', min: -60, max: 60, step: 5, val: -30 },
      { k: 'step', t: 'range', label: 'المسافة بينهم', min: 120, max: 400, step: 20, val: 240 },
    ],
    async run(ctx) {
      const text = (ctx.opts.text || '').trim();
      if (!text) throw new Error('اكتب النص اللي عايز يتكرر.');
      const bm = await bitmap(ctx.files.file);
      const { c, x } = cvOf(bm.width, bm.height);
      x.drawImage(bm, 0, 0);
      x.save();
      x.globalAlpha = +ctx.opts.op || 0.15;
      x.fillStyle = '#fff';
      x.strokeStyle = 'rgba(0,0,0,.35)';
      x.lineWidth = 2;
      const size = Math.round(Math.min(c.width, c.height) * 0.055);
      x.font = '700 ' + size + 'px ' + FONT;
      x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.translate(c.width / 2, c.height / 2);
      x.rotate((+ctx.opts.angle || -30) * Math.PI / 180);
      const step = +ctx.opts.step || 240;
      const span = Math.max(c.width, c.height) * 1.2;
      for (let y = -span; y <= span; y += step) {
        for (let xx = -span; xx <= span; xx += step * 1.6) {
          x.fillText(text, xx, y);
          x.strokeText(text, xx, y);
        }
      }
      x.restore();
      const blob = await enc(c, 'image/jpeg', 0.9);
      return { blob, name: 'warsha-tiled.jpg', info: { w: c.width, h: c.height, text: text.slice(0, 20), op: +ctx.opts.op } };
    }
  });

  /* ٥) شيل النقط والخطوط */
  add({
    id: 'img-despeckle', cat: 'image', ar: 'شيل نقط وخطوط السكان', ico: '🧼',
    d: 'بينضّف صور المستندات الممسوحة من النقط السودة والخطوط الرفيعة.',
    hint: 'بيشيل البكسلات الغامقة اللي لوحدها (نقط) والخطوط الرفيعة جدًا، وبيسيب النص. مناسب لصور الفاكس والسكانر.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'image', label: 'الصورة' },
      { k: 'level', t: 'range', label: 'قوة التنضيف', min: 1, max: 3, step: 1, val: 1 },
    ],
    async run(ctx) {
      const bm = await bitmap(ctx.files.file);
      const { c, x } = cvOf(bm.width, bm.height);
      x.drawImage(bm, 0, 0);
      const img = x.getImageData(0, 0, c.width, c.height);
      const d = img.data, W = c.width, H = c.height;
      const src = new Uint8ClampedArray(d);
      const level = +ctx.opts.level || 1;
      for (let y = 1; y < H - 1; y++) {
        for (let xx = 1; xx < W - 1; xx++) {
          const i = (y * W + xx) * 4;
          if (luma(src, i) > 120) continue;
          let dark = 0;
          for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
            if (!dy && !dx) continue;
            if (luma(src, ((y + dy) * W + (xx + dx)) * 4) < 120) dark++;
          }
          if (dark <= level) d[i] = d[i + 1] = d[i + 2] = 255;
        }
      }
      x.putImageData(img, 0, 0);
      const blob = await enc(c, 'image/jpeg', 0.92);
      return { blob, name: 'warsha-clean-scan.jpg', info: { w: W, h: H, level } };
    }
  });

  /* ٦) بولارويد */
  add({
    id: 'img-polaroid', cat: 'image', ar: 'إطار بولارويد', ico: '📷',
    d: 'إطار أبيض بمساحة تحت للكتابة — شكل الصور القديمة.',
    hint: 'بيحط الصورة جوه إطار أبيض بمساحة سفلية أوسع، وتقدر تكتب تحتها. الكتابة اختيارية — مفيش اسم بيتكتب لوحده.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'image', label: 'الصورة' },
      { k: 'text', t: 'text', label: 'كتابة تحت الصورة', val: '', ph: 'اختياري' },
      { k: 'tilt', t: 'range', label: 'ميل بسيط', min: -8, max: 8, step: 1, val: 0 },
    ],
    async run(ctx) {
      const bm = await bitmap(ctx.files.file);
      const pad = Math.round(Math.min(bm.width, bm.height) * 0.06);
      const bottom = Math.round(pad * 2.6);
      const W = bm.width + pad * 2, H = bm.height + pad + bottom;
      const { c, x } = cvOf(W, H);
      x.fillStyle = '#f7f5ef'; x.fillRect(0, 0, W, H);
      x.drawImage(bm, pad, pad, bm.width, bm.height);
      const txt = (ctx.opts.text || '').trim();
      if (txt) {
        x.fillStyle = '#2a2a2a';
        x.font = '500 ' + Math.round(bottom * 0.34) + 'px ' + FONT;
        x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'middle';
        x.fillText(txt, W / 2, pad + bm.height + bottom * 0.5);
      }
      const tilt = +ctx.opts.tilt || 0;
      if (tilt) {
        const { c: rot, x: rx } = cvOf(W, H);
        rx.translate(W / 2, H / 2);
        rx.rotate(tilt * Math.PI / 180);
        rx.drawImage(c, -W / 2, -H / 2);
        const blob = await enc(rot, 'image/jpeg', 0.92);
        return { blob, name: 'warsha-polaroid.jpg', info: { w: W, h: H, tilt } };
      }
      const blob = await enc(c, 'image/jpeg', 0.92);
      return { blob, name: 'warsha-polaroid.jpg', info: { w: W, h: H, tilt: 0 } };
    }
  });

  /* ٧) تدرّج لوني */
  add({
    id: 'img-gradient', cat: 'image', ar: 'تدرّج لوني', ico: '🌈',
    d: 'بيحط تدرّج لونين فوق الصورة أو يخلّيه خلفية ليها.',
    hint: 'التدرّج فوق الصورة بشفافية، أو ورا الصورة لو خلّيت «خلفية». مفيد لأغلفة السوشيال والبوسترات.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'image', label: 'الصورة' },
      { k: 'c1', t: 'color', label: 'اللون الأول', val: '#7c3aed' },
      { k: 'c2', t: 'color', label: 'اللون التاني', val: '#06b6d4' },
      { k: 'dir', t: 'select', label: 'الاتجاه', opts: [['d', 'قطري'], ['h', 'أفقي'], ['v', 'رأسي']], val: 'd' },
      { k: 'mode', t: 'select', label: 'الوضع', opts: [['over', 'فوق الصورة'], ['under', 'خلفية حوالين الصورة']], val: 'over' },
      { k: 'op', t: 'range', label: 'شفافية الطبقة', min: 0.1, max: 1, step: 0.05, val: 0.5 },
    ],
    async run(ctx) {
      const bm = await bitmap(ctx.files.file);
      const { c, x } = cvOf(bm.width, bm.height);
      const dir = ctx.opts.dir || 'd';
      const g = dir === 'h' ? x.createLinearGradient(0, 0, c.width, 0)
        : dir === 'v' ? x.createLinearGradient(0, 0, 0, c.height)
        : x.createLinearGradient(0, 0, c.width, c.height);
      g.addColorStop(0, ctx.opts.c1 || '#7c3aed');
      g.addColorStop(1, ctx.opts.c2 || '#06b6d4');
      const under = ctx.opts.mode === 'under';
      if (under) {
        const pad = Math.round(Math.min(c.width, c.height) * 0.08);
        const { c: o, x: ox } = cvOf(c.width + pad * 2, c.height + pad * 2);
        const g2 = ox.createLinearGradient(0, 0, o.width, o.height);
        g2.addColorStop(0, ctx.opts.c1 || '#7c3aed'); g2.addColorStop(1, ctx.opts.c2 || '#06b6d4');
        ox.fillStyle = g2; ox.fillRect(0, 0, o.width, o.height);
        ox.drawImage(bm, pad, pad);
        const blob = await enc(o, 'image/jpeg', 0.92);
        return { blob, name: 'warsha-gradient.jpg', info: { w: o.width, h: o.height, mode: 'خلفية' } };
      }
      x.drawImage(bm, 0, 0);
      x.globalAlpha = +ctx.opts.op || 0.5;
      x.fillStyle = g; x.fillRect(0, 0, c.width, c.height);
      x.globalAlpha = 1;
      const blob = await enc(c, 'image/jpeg', 0.92);
      return { blob, name: 'warsha-gradient.jpg', info: { w: c.width, h: c.height, mode: 'فوق', op: +ctx.opts.op } };
    }
  });

  /* ٨) ستيكر */
  add({
    id: 'img-sticker', cat: 'image', ar: 'ستيكر بحدود', ico: '🩹',
    d: 'بيحوّل الصورة لستيكر بحدود بيضا وخلفية شفافة.',
    hint: 'لو الصورة PNG فاضي خلفيتها، الحدود بتترسم على الشكل مباشرة. لو خلفيتها مليانة، الوضع التلقائي بيفرّغ الخلفية بموديل MODNet الأول.',
    modes: ['normal', 'ai'],
    ai: { model: 'bg' },
    inputs: [
      { k: 'file', t: 'image', label: 'الصورة' },
      { k: 'border', t: 'range', label: 'سُمك الحدود', min: 4, max: 40, step: 2, val: 14 },
      { k: 'color', t: 'color', label: 'لون الحدود', val: '#ffffff' },
    ],
    async run(ctx) {
      let bm = await bitmap(ctx.files.file);
      if (ctx.mode === 'ai') {
        const r = await call('img.bgcut', { bitmap: bm, tol: 60, feather: 2, mode: 'edge' }, [bm], ctx.progress);
        bm = await createImageBitmap(new Blob([r.buf], { type: r.mime || 'image/png' }));
      }
      const { c, x } = cvOf(bm.width, bm.height);
      x.drawImage(bm, 0, 0);
      const img = x.getImageData(0, 0, c.width, c.height);
      const d = img.data, W = c.width, H = c.height;
      const bw = Math.max(2, +ctx.opts.border || 14);
      const hex = (ctx.opts.color || '#ffffff').replace('#', '');
      const CR = parseInt(hex.slice(0, 2), 16) || 255, CG = parseInt(hex.slice(2, 4), 16) || 255, CB = parseInt(hex.slice(4, 6), 16) || 255;
      const alpha = new Uint8Array(W * H);
      for (let i = 0, p = 0; i < d.length; i += 4, p++) alpha[p] = d[i + 3] > 24 ? 1 : 0;
      // حدود = تمدد الشكل بعدد بكسل
      const grown = new Uint8Array(W * H);
      const R = Math.round(bw);
      for (let y = 0; y < H; y++) {
        for (let xx = 0; xx < W; xx++) {
          if (!alpha[y * W + xx]) continue;
          for (let dy = -R; dy <= R; dy++) {
            const yy = y + dy;
            if (yy < 0 || yy >= H) continue;
            for (let dx = -R; dx <= R; dx++) {
              const xxx = xx + dx;
              if (xxx < 0 || xxx >= W) continue;
              if (dx * dx + dy * dy <= R * R) grown[yy * W + xxx] = 1;
            }
          }
        }
      }
      const outImg = x.createImageData(W, H);
      const od = outImg.data;
      for (let p = 0; p < W * H; p++) {
        const i = p * 4;
        if (alpha[p]) { od[i] = d[i]; od[i + 1] = d[i + 1]; od[i + 2] = d[i + 2]; od[i + 3] = d[i + 3]; }
        else if (grown[p]) { od[i] = CR; od[i + 1] = CG; od[i + 2] = CB; od[i + 3] = 255; }
      }
      x.putImageData(outImg, 0, 0);
      const blob = await enc(c, 'image/png');
      return { blob, name: 'warsha-sticker.png', info: { w: W, h: H, border: bw, mode: ctx.mode } };
    }
  });

  /* ٩) مقارنة صورتين */
  add({
    id: 'img-compare-2', cat: 'image', ar: 'مقارنة صورتين', ico: '⇹',
    d: 'بيحط الصورة الأصلية والمعدّلة جنب بعض بلافتات قبل/بعد.',
    hint: 'كل صورة بتتحط في نص الكادر بنفس الارتفاع عشان المقارنة تبقى عادلة. اللافتات تقدر تشيلها.',
    modes: ['normal'],
    inputs: [
      { k: 'a', t: 'image', label: 'قبل (الأصلية)' },
      { k: 'b', t: 'image', label: 'بعد (المعدّلة)' },
      { k: 'labels', t: 'select', label: 'اللافتات', opts: [['1', 'قبل / بعد'], ['0', 'من غير']], val: '1' },
    ],
    async run(ctx) {
      const A = await bitmap(ctx.files.a), B = await bitmap(ctx.files.b);
      const H = Math.min(1400, Math.max(A.height, B.height));
      const scale = img => ({ w: Math.round(img.width * H / img.height), h: H });
      const sa = scale(A), sb = scale(B);
      const W = sa.w + sb.w + 24;
      const { c, x } = cvOf(W, H);
      x.fillStyle = '#0f1424'; x.fillRect(0, 0, W, H);
      x.drawImage(A, 0, 0, sa.w, sa.h);
      x.drawImage(B, sa.w + 24, 0, sb.w, sb.h);
      if (ctx.opts.labels !== '0') {
        const fs = Math.round(H * 0.035);
        x.font = '700 ' + fs + 'px ' + FONT;
        x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'top';
        const chip = (t, cx) => {
          const w = x.measureText(t).width + fs;
          x.fillStyle = 'rgba(0,0,0,.6)'; x.fillRect(cx - w / 2, fs * 0.4, w, fs * 1.5);
          x.fillStyle = '#fff'; x.fillText(t, cx, fs * 0.6);
        };
        chip('قبل', sa.w / 2);
        chip('بعد', sa.w + 24 + sb.w / 2);
      }
      const blob = await enc(c, 'image/jpeg', 0.92);
      return { blob, name: 'warsha-compare.jpg', info: { w: W, h: H, left: sa.w, right: sb.w } };
    }
  });

  /* ١٠) ضغط لحجم مستهدف */
  add({
    id: 'img-size-target', cat: 'image', ar: 'ضغط لحجم مستهدف', ico: '🎯',
    d: 'بتقول عايز الصورة تحت كام كيلوبايت، والأداة تدوّر على أحسن جودة.',
    hint: 'بتجرّب جودات مختلفة وتنزّل أعلى جودة تحت الحجم المطلوب. لو مش ممكن توصله بأي جودة، بتصغّر المقاس شوية وبتجرّب تاني.',
    modes: ['normal', 'auto'],
    autoWhy: 'الوضع التلقائي بيقيس حجم الصورة ويختار هدف مناسب — مش موديل.',
    inputs: [
      { k: 'file', t: 'image', label: 'الصورة' },
      { k: 'kb', t: 'number', label: 'الحجم المطلوب (كيلوبايت)', val: 200, min: 10, max: 5000, step: 10 },
    ],
    async run(ctx) {
      const bm = await bitmap(ctx.files.file);
      let target = (+ctx.opts.kb || 200) * 1024;
      let auto = '';
      if (ctx.mode === 'auto') {
        const orig = ctx.files.file.size;
        target = Math.max(30 * 1024, Math.round(orig * 0.5));
        auto = 'الأصل ' + Math.round(orig / 1024) + ' ك.ب → الهدف ' + Math.round(target / 1024) + ' ك.ب';
      }
      let scale = 1, best = null;
      for (let attempt = 0; attempt < 3; attempt++) {
        const { c, x } = cvOf(bm.width * scale, bm.height * scale);
        x.drawImage(bm, 0, 0, c.width, c.height);
        let lo = 0.3, hi = 0.95, pick = null;
        for (let i = 0; i < 5; i++) {
          const q = (lo + hi) / 2;
          const b = await enc(c, 'image/jpeg', q);
          ctx.progress((attempt * 5 + i) / 15, 'بيجرّب جودة ' + Math.round(q * 100) + '%');
          if (b.size <= target) { pick = { b, q }; lo = q; } else hi = q;
        }
        if (pick) { best = { b: pick.b, q: pick.q, w: c.width, h: c.height, scale }; break; }
        scale *= 0.8;
      }
      if (!best) {
        const { c, x } = cvOf(bm.width * 0.4, bm.height * 0.4);
        x.drawImage(bm, 0, 0, c.width, c.height);
        best = { b: await enc(c, 'image/jpeg', 0.35), q: 0.35, w: c.width, h: c.height, scale: 0.4 };
      }
      return { blob: best.b, name: 'warsha-small.jpg', info: { bytes: best.b.size, targetKb: Math.round(target / 1024), quality: Math.round(best.q * 100) + '%', w: best.w, h: best.h, scale: +best.scale.toFixed(2), auto } };
    }
  });

  /* ١١) معاينة آمنة للسوشيال */
  add({
    id: 'img-social-safe', cat: 'image', ar: 'معاينة آمنة للسوشيال', ico: '📐',
    d: 'بيحط شبكة التثليث والمساحات اللي الواجهة بتغطيها في إنستجرام وتيك توك.',
    hint: 'خطوط التثليث + المساحة اللي الكابشن والأزرار بيغطوها. عشان تشوف الصورة قبل ما تنزلها زي ما الناس هتشوفها. المخرج صورة للمعاينة.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'image', label: 'الصورة' },
      { k: 'ratio', t: 'select', label: 'الكادر', opts: [['9:16', 'ستوري/ريلز'], ['4:5', 'بوست إنستجرام'], ['1:1', 'مربع']], val: '9:16' },
    ],
    async run(ctx) {
      const bm = await bitmap(ctx.files.file);
      const [a, b] = (ctx.opts.ratio || '9:16').split(':').map(Number);
      const target = a / b;
      const H = Math.min(1600, Math.max(bm.height, 900));
      const W = Math.round(H * target);
      const { c, x } = cvOf(W, H);
      const s = Math.max(W / bm.width, H / bm.height);
      x.drawImage(bm, (W - bm.width * s) / 2, (H - bm.height * s) / 2, bm.width * s, bm.height * s);
      x.save();
      x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = Math.max(2, W / 400);
      for (let i = 1; i < 3; i++) {
        x.beginPath(); x.moveTo(W * i / 3, 0); x.lineTo(W * i / 3, H); x.stroke();
        x.beginPath(); x.moveTo(0, H * i / 3); x.lineTo(W, H * i / 3); x.stroke();
      }
      x.fillStyle = 'rgba(255,60,60,.22)';
      x.fillRect(0, H * 0.88, W, H * 0.12);
      x.fillRect(0, 0, W, H * 0.07);
      x.fillStyle = 'rgba(255,255,255,.9)';
      x.font = '700 ' + Math.round(W * 0.035) + 'px ' + FONT;
      x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillText('الكابشن والأزرار هنا', W / 2, H * 0.94);
      x.fillText('شريط الحالة', W / 2, H * 0.035);
      x.restore();
      const blob = await enc(c, 'image/jpeg', 0.9);
      return { blob, name: 'warsha-safe.jpg', info: { w: W, h: H, ratio: ctx.opts.ratio } };
    }
  });

  /* ١٢) تقسيم صورة طويلة لقصص */
  add({
    id: 'img-split-story', cat: 'image', ar: 'تقسيم صورة لقصص', ico: '✂',
    d: 'بيقسّم صورة طويلة لأجزاء ٩:١٦ تنزل ورا بعض في الستوري.',
    hint: 'كل جزء بيبقى ستوري كامل، والترتيب بالأرقام في أسماء الملفات عشان تنزلهم بالترتيب. المخرج ZIP.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'image', label: 'الصورة الطويلة' },
      { k: 'max', t: 'select', label: 'أقصى عدد أجزاء', opts: [['2', '٢'], ['3', '٣'], ['5', '٥'], ['10', '١٠']], val: '3' },
    ],
    async run(ctx) {
      const bm = await bitmap(ctx.files.file);
      const W = 1080, H = 1920;
      const total = Math.max(1, Math.ceil(bm.height / (bm.width * H / W)));
      const n = Math.min(+ctx.opts.max || 3, Math.max(1, total));
      const partSrcH = Math.ceil(bm.height / n);
      const items = [];
      for (let i = 0; i < n; i++) {
        const sy = i * partSrcH;
        const sh = Math.min(partSrcH, bm.height - sy);
        const { c, x } = cvOf(W, H);
        x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
        const s = W / bm.width;
        x.drawImage(bm, 0, sy, bm.width, sh, 0, 0, W, sh * s);
        const blob = await enc(c, 'image/jpeg', 0.92);
        items.push({ name: 'story-' + String(i + 1).padStart(2, '0') + '.jpg', bytes: new Uint8Array(await blob.arrayBuffer()) });
        ctx.progress(0.1 + 0.8 * ((i + 1) / n), 'جزء ' + (i + 1) + ' من ' + n);
      }
      const z = await call('zip.make', { items }, [], ctx.progress);
      return { blob: new Blob([z.buf], { type: 'application/zip' }), name: 'warsha-stories.zip', info: { parts: n, bytes: z.info.bytes, w: W, h: H } };
    }
  });

  T.TOOLS.push(...OUT);
})();
