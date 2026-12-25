/* ================= ورشة — صور: دفعة أولى (٢٠ أداة) ================= */
(function () {
  'use strict';
  const T = window.WarshaInTools;
  if (!T) return;
  const WH = T.helpers;
  const { bitmap, call } = WH;
  const OUT = [];
  const add = t => { OUT.push(t); return t; };
  const enc = (cv, mime, q) => new Promise(r => cv.toBlob(r, mime, q == null ? 0.92 : q));
  const even = n => Math.max(2, Math.round(n / 2) * 2);
  const extOf = m => m === 'image/png' ? 'png' : m === 'image/webp' ? 'webp' : 'jpg';
  const FONT = 'Tajawal, "Segoe UI", Arial, sans-serif';

  function cvOf(w, h) {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h));
    return { c, x: c.getContext('2d', { willReadFrequently: true }) };
  }
  function luma(d, i) { return 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]; }
  function clamp255(v) { return v < 0 ? 0 : v > 255 ? 255 : v; }

  // قص أكبر مستطيل داخلي بعد التدوير بزاوية
  function innerRect(w, h, deg) {
    const a = Math.abs(deg * Math.PI / 180);
    const s = Math.sin(a), c = Math.cos(a);
    const W = w * c + h * s, H = w * s + h * c;
    const scale = Math.min(W / (w * c + h * s), H / (w * s + h * c));
    return { W: Math.round(w * scale), H: Math.round(h * scale) };
  }

  /* ١) مسح مستند */
  add({
    id: 'img-scan-doc', cat: 'image', ar: 'مسح مستند (تبييض)', ico: '📄',
    d: 'بيحوّل صورة ورقة لمسح نضيف: أبيض وأسود نظيف والنص باين.',
    hint: 'بيقيس سطوع الورقة ويظبط التباين والتبييض على أساسه، فالصورة اللي إضاءتها مش متساوية تطلع مقروءة. لو الورقة ملوّنة اختار «ملوّن».',
    modes: ['normal', 'auto'],
    autoWhy: 'الوضع التلقائي بيقيس إضاءة الصورة ويختار الإعداد — مش موديل.',
    inputs: [
      { k: 'file', t: 'image', label: 'صورة الورقة' },
      { k: 'mode', t: 'select', label: 'النوع', opts: [['bw', 'أبيض وأسود (نص)'], ['gray', 'رمادي ناعم'], ['color', 'ملوّن']], val: 'bw' },
      { k: 'boost', t: 'range', label: 'قوة التبييض', min: 0.5, max: 2.5, step: 0.1, val: 1.2 },
      { k: 'fmt', t: 'select', label: 'الصيغة', opts: [['image/jpeg', 'JPG'], ['image/png', 'PNG']], val: 'image/jpeg' },
    ],
    async run(ctx) {
      const bm = await bitmap(ctx.files.file);
      const { c, x } = cvOf(bm.width, bm.height);
      x.drawImage(bm, 0, 0);
      const img = x.getImageData(0, 0, c.width, c.height);
      const d = img.data;
      // نطاق السطوع
      const hist = new Uint32Array(256);
      for (let i = 0; i < d.length; i += 4) hist[Math.round(luma(d, i))]++;
      let lo = 0, hi = 255, acc = 0, total = d.length / 4;
      for (let v = 0; v < 256; v++) { acc += hist[v]; if (acc > total * 0.02) { lo = v; break; } }
      acc = 0;
      for (let v = 255; v >= 0; v--) { acc += hist[v]; if (acc > total * 0.02) { hi = v; break; } }
      let boost = +ctx.opts.boost || 1.2;
      let auto = '';
      if (ctx.mode === 'auto') {
        const span = hi - lo;
        boost = span > 200 ? 1 : Math.min(2.4, +(1 + (200 - span) / 120).toFixed(2));
        auto = 'سطوع ' + lo + '→' + hi + ' → قوة ' + boost;
      }
      const mode = ctx.opts.mode || 'bw';
      const range = Math.max(1, hi - lo);
      for (let i = 0; i < d.length; i += 4) {
        let v = (luma(d, i) - lo) / range * 255 * boost;
        v = clamp255(v);
        if (mode === 'bw') v = v > 150 ? 255 : v < 95 ? 0 : clamp255((v - 95) * 255 / 55);
        if (mode === 'color') {
          const k = clamp255((luma(d, i) - lo) / range * 255 * boost) / Math.max(1, luma(d, i));
          d[i] = clamp255(d[i] * k); d[i + 1] = clamp255(d[i + 1] * k); d[i + 2] = clamp255(d[i + 2] * k);
          continue;
        }
        d[i] = d[i + 1] = d[i + 2] = v;
      }
      x.putImageData(img, 0, 0);
      const mime = ctx.opts.fmt || 'image/jpeg';
      const blob = await enc(c, mime, 0.9);
      return { blob, name: 'warsha-scan.' + extOf(mime), info: { w: c.width, h: c.height, range: lo + '→' + hi, boost, auto } };
    }
  });

  /* ٢) تقويم الصورة المايلة */
  add({
    id: 'img-deskew', cat: 'image', ar: 'تقويم صورة مايلة', ico: '📐',
    d: 'بيلفّ الصورة بزاوية صغيرة ويقص الجناب الزايدة عشان تطلع مستقيمة.',
    hint: 'مناسب لصور الأوراق والفواتير اللي متصوّرة بإيد. الزاوية بالسالب تلف في الاتجاه التاني.',
    modes: ['normal', 'auto'],
    autoWhy: 'الوضع التلقائي بيقيس ميل الخطوط ويختار الزاوية — مش موديل.',
    inputs: [
      { k: 'file', t: 'image', label: 'الصورة' },
      { k: 'angle', t: 'range', label: 'الزاوية (درجة)', min: -20, max: 20, step: 0.5, val: 0 },
      { k: 'fmt', t: 'select', label: 'الصيغة', opts: [['image/jpeg', 'JPG'], ['image/png', 'PNG']], val: 'image/jpeg' },
    ],
    async run(ctx) {
      const bm = await bitmap(ctx.files.file);
      let ang = +ctx.opts.angle || 0;
      let auto = '';
      if (ctx.mode === 'auto') {
        // نمشي على زوايا صغيرة ونختار اللي خطوطها أكتر رأسية (تباين أعلى في الإسقاط الأفقي)
        const s = 120 / Math.max(bm.width, bm.height);
        const { c: small, x: sx } = cvOf(bm.width * s, bm.height * s);
        let best = { a: 0, v: -1 };
        for (let a = -8; a <= 8; a += 1) {
          sx.save();
          sx.translate(small.width / 2, small.height / 2);
          sx.rotate(a * Math.PI / 180);
          sx.drawImage(bm, -small.width / 2, -small.height / 2, small.width, small.height);
          sx.restore();
          const d = sx.getImageData(0, 0, small.width, small.height).data;
          const cols = new Float32Array(small.width);
          for (let y = 0; y < small.height; y += 2) for (let xx = 0; xx < small.width; xx++) cols[xx] += luma(d, (y * small.width + xx) * 4);
          let v = 0;
          for (let xx = 1; xx < cols.length; xx++) v += Math.abs(cols[xx] - cols[xx - 1]);
          if (v > best.v) best = { a, v };
          ctx.progress(0.05 + 0.5 * ((a + 8) / 16), 'بيجرّب زاوية ' + a + '°');
        }
        ang = best.a;
        auto = 'أحسن زاوية ' + ang + '°';
      }
      const r = innerRect(bm.width, bm.height, ang);
      const { c, x } = cvOf(r.W, r.H);
      x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
      x.translate(c.width / 2, c.height / 2);
      x.rotate(ang * Math.PI / 180);
      x.drawImage(bm, -bm.width / 2, -bm.height / 2);
      const mime = ctx.opts.fmt || 'image/jpeg';
      const blob = await enc(c, mime, 0.92);
      return { blob, name: 'warsha-deskew.' + extOf(mime), info: { w: c.width, h: c.height, angle: ang, auto } };
    }
  });

  /* ٣) شيل بيانات الصورة */
  add({
    id: 'img-strip-meta', cat: 'image', ar: 'شيل بيانات الصورة (EXIF)', ico: '🧹',
    d: 'بيشيل الموقع والتاريخ وبيانات الكاميرا المخزّنة جوّه الصورة.',
    hint: 'بيعيد بناء الصورة من البكسلات، فأي بيانات مخفية (GPS · موديل الكاميرا · تاريخ) بتختفي. بيقولك كان فيها إيه قبل الحذف.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'image', label: 'الصورة' },
      { k: 'fmt', t: 'select', label: 'الصيغة', opts: [['image/jpeg', 'JPG'], ['image/png', 'PNG'], ['image/webp', 'WebP']], val: 'image/jpeg' },
    ],
    async run(ctx) {
      const f = ctx.files.file;
      const buf = new Uint8Array(await f.arrayBuffer());
      let had = [];
      if (buf[0] === 0xFF && buf[1] === 0xD8) {
        let i = 2;
        while (i < buf.length - 1) {
          if (buf[i] !== 0xFF) { i++; continue; }
          const m = buf[i + 1];
          if (m === 0xE1) had.push('EXIF');
          if (m === 0xE2) had.push('ICC');
          if (m === 0xED) had.push('Photoshop');
          if (m === 0xEE) had.push('Adobe');
          if (m === 0xDA) break;
          const len = (buf[i + 2] << 8) + buf[i + 3];
          if (len < 2) break;
          i += 2 + len;
        }
      } else if (buf[0] === 0x89 && buf[1] === 0x50) {
        if (String.fromCharCode.apply(null, buf.slice(12, 16)) === 'eXIf') had.push('EXIF');
      }
      const bm = await bitmap(f);
      const { c, x } = cvOf(bm.width, bm.height);
      x.drawImage(bm, 0, 0);
      const mime = ctx.opts.fmt || 'image/jpeg';
      const blob = await enc(c, mime, 0.92);
      const out = new Uint8Array(await blob.arrayBuffer());
      let stillHas = false;
      if (mime === 'image/jpeg') { for (let i = 2; i < Math.min(out.length, 4000); i++) if (out[i] === 0xFF && out[i + 1] === 0xE1) { stillHas = true; break; } }
      return { blob, name: 'warsha-nometa.' + extOf(mime), info: { w: c.width, h: c.height, was: had.length ? had.join(' · ') : 'مفيش بيانات', after: stillHas ? 'لسه فيه' : 'نضيف', before: f.size, afterBytes: blob.size } };
    }
  });

  /* ٤) اقرأ بيانات الصورة */
  add({
    id: 'img-exif', cat: 'image', ar: 'اقرأ بيانات الصورة', ico: '🔍',
    d: 'بيطلّع تقرير نصي بكل حاجة مخزّنة في الصورة: الكاميرا، التاريخ، الموقع، الإعدادات.',
    hint: 'بيقرا EXIF من JPG وHEIC المدعومة. لو مفيش بيانات بيقولك كده بصراحة. المخرج ملف نصي.',
    modes: ['normal'],
    inputs: [{ k: 'file', t: 'image', label: 'الصورة' }],
    async run(ctx) {
      const f = ctx.files.file;
      const buf = new Uint8Array(await f.arrayBuffer());
      const bm = await bitmap(f);
      const rows = [];
      rows.push('الملف: ' + (f.name || ''));
      rows.push('المقاس: ' + bm.width + '×' + bm.height);
      rows.push('الحجم: ' + f.size + ' بايت');
      rows.push('النوع: ' + (f.type || 'غير معروف'));
      let found = 0;
      if (buf[0] === 0xFF && buf[1] === 0xD8) {
        let i = 2;
        while (i < buf.length - 1) {
          if (buf[i] !== 0xFF) { i++; continue; }
          const m = buf[i + 1];
          if (m === 0xDA) break;
          const len = (buf[i + 2] << 8) + buf[i + 3];
          if (len < 2) break;
          if (m === 0xE1 && String.fromCharCode.apply(null, buf.slice(i + 4, i + 10)) === 'Exif\0\0') {
            const tags = readExif(buf, i + 10, len - 8);
            for (const k of Object.keys(tags)) { rows.push(k + ': ' + tags[k]); found++; }
          }
          i += 2 + len;
        }
      }
      if (!found) rows.push('مفيش بيانات EXIF في الصورة دي (غالبًا اتمسحت أو الصيغة مش JPG).');
      const txt = rows.join('\n');
      return { blob: new Blob([txt], { type: 'text/plain;charset=utf-8' }), name: 'warsha-exif.txt', info: { tags: found, w: bm.width, h: bm.height, chars: txt.length } };
    }
  });

  function readExif(buf, start, len) {
    const out = {};
    const dv = new DataView(buf.buffer, buf.byteOffset + start, len);
    if (dv.getUint16(0) !== 0x4949 && dv.getUint16(0) !== 0x4D4D) return out;
    const le = dv.getUint16(0) === 0x4949;
    const g16 = o => dv.getUint16(o, le), g32 = o => dv.getUint32(o, le);
    const NAMES = {
      0x010F: 'الصانع', 0x0110: 'الكاميرا', 0x0112: 'اتجاه', 0x0132: 'تاريخ التعديل',
      0x8769: 'IFD', 0x8825: 'GPS', 0x829A: 'سرعة الغالق', 0x829D: 'فتحة العدسة',
      0x8827: 'ISO', 0x920A: 'البعد البؤري', 0xA002: 'عرض', 0xA003: 'ارتفاع',
      0x9003: 'تاريخ التصوير', 0x0001: 'GPSLatitudeRef', 0x0002: 'GPSLatitude',
      0x0003: 'GPSLongitudeRef', 0x0004: 'GPSLongitude'
    };
    const readIfd = (off, depth) => {
      const n = g16(off);
      for (let i = 0; i < n; i++) {
        const e = off + 2 + i * 12;
        const tag = g16(e), type = g16(e + 2), count = g32(e + 4);
        const valOff = g32(e + 8);
        const name = NAMES[tag];
        if (type === 2 && name) {
          const p = count > 4 ? valOff : e + 8;
          let s = '';
          for (let k = 0; k < count && p + k < len; k++) { const ch = dv.getUint8(p + k); if (!ch) break; s += String.fromCharCode(ch); }
          if (s.trim()) out[name] = s.trim();
        } else if (type === 3 && name && count === 1) {
          out[name] = g16(e + 8);
        } else if (type === 5 && name && count === 2) {
          const p = valOff;
          const a = g32(p) / Math.max(1, g32(p + 4));
          out[name] = a.toFixed(2);
        } else if (type === 5 && name && count === 3) {
          const p = valOff, v = [];
          for (let k = 0; k < 3; k++) v.push(g32(p + k * 8) / Math.max(1, g32(p + k * 8 + 4)));
          out[name] = v.map(z => z.toFixed(4)).join(', ');
        } else if (type === 10 && name) {
          const p = valOff;
          const s1 = g32(p), s2 = g32(p + 4);
          out[name] = (s1 / Math.max(1, s2)).toFixed(2);
        }
        if ((tag === 0x8769 || tag === 0x8825) && depth < 2) readIfd(valOff, depth + 1);
      }
    };
    try { readIfd(g32(4), 0); } catch (e) {}
    return out;
  }

  /* ٥) لونين */
  add({
    id: 'img-duotone', cat: 'image', ar: 'لونين (Duotone)', ico: '🎭',
    d: 'بيحوّل الصورة لدرجتين لون بس — شكل بوستر جاهز.',
    hint: 'الظل بلون والضوء بلون تاني، وكل الدرجات بينهم. اختار لونين متضادين يبان الشكل أحسن.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'image', label: 'الصورة' },
      { k: 'dark', t: 'color', label: 'لون الظل', val: '#0b1e3a' },
      { k: 'light', t: 'color', label: 'لون الضوء', val: '#ffd166' },
      { k: 'mix', t: 'range', label: 'قوة اللون', min: 0.2, max: 1, step: 0.05, val: 1 },
    ],
    async run(ctx) {
      const bm = await bitmap(ctx.files.file);
      const { c, x } = cvOf(bm.width, bm.height);
      x.drawImage(bm, 0, 0);
      const img = x.getImageData(0, 0, c.width, c.height), d = img.data;
      const hex = h => { h = (h || '#000').replace('#', ''); return [parseInt(h.slice(0, 2), 16) || 0, parseInt(h.slice(2, 4), 16) || 0, parseInt(h.slice(4, 6), 16) || 0]; };
      const A = hex(ctx.opts.dark || '#0b1e3a'), B = hex(ctx.opts.light || '#ffd166');
      const mix = +ctx.opts.mix || 1;
      for (let i = 0; i < d.length; i += 4) {
        const t = luma(d, i) / 255;
        for (let k = 0; k < 3; k++) d[i + k] = clamp255(d[i + k] + ((A[k] + (B[k] - A[k]) * t) - d[i + k]) * mix);
      }
      x.putImageData(img, 0, 0);
      const blob = await enc(c, 'image/jpeg', 0.92);
      return { blob, name: 'warsha-duotone.jpg', info: { w: c.width, h: c.height, dark: ctx.opts.dark, light: ctx.opts.light } };
    }
  });

  /* ٦) إضاءة الحواف */
  add({
    id: 'img-vignette', cat: 'image', ar: 'إضاءة الحواف (Vignette)', ico: '🌘',
    d: 'بيغمّق أو يفتّح الحواف ويخلّي العين على النص.',
    hint: 'الدرجة بالسالب بتغمّق الحواف، والموجبة بتفتّحها. الحجم بيحدد الكورة اللي في النص.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'image', label: 'الصورة' },
      { k: 'amount', t: 'range', label: 'القوة', min: -0.9, max: 0.9, step: 0.05, val: -0.5 },
      { k: 'size', t: 'range', label: 'حجم الدايرة', min: 0.3, max: 1.2, step: 0.05, val: 0.85 },
    ],
    async run(ctx) {
      const bm = await bitmap(ctx.files.file);
      const { c, x } = cvOf(bm.width, bm.height);
      x.drawImage(bm, 0, 0);
      const amt = +ctx.opts.amount || -0.5, size = +ctx.opts.size || 0.85;
      const g = x.createRadialGradient(c.width / 2, c.height / 2, Math.min(c.width, c.height) * size * 0.35, c.width / 2, c.height / 2, Math.max(c.width, c.height) * 0.75);
      const col = amt < 0 ? '0,0,0' : '255,255,255';
      g.addColorStop(0, 'rgba(' + col + ',0)');
      g.addColorStop(1, 'rgba(' + col + ',' + Math.abs(amt) + ')');
      x.fillStyle = g; x.fillRect(0, 0, c.width, c.height);
      const blob = await enc(c, 'image/jpeg', 0.92);
      return { blob, name: 'warsha-vignette.jpg', info: { w: c.width, h: c.height, amount: amt, size } };
    }
  });

  /* ٧) حبيبات فيلم */
  add({
    id: 'img-grain', cat: 'image', ar: 'حبيبات فيلم (Grain)', ico: '🌾',
    d: 'بيحط حبيبات خفيفة على الصورة تديها شكل الفيلم القديم.',
    hint: 'الحبيبات عشوائية فكل صورة تطلع مختلفة. مع «أبيض وأسود» بيطلع شكل فيلم كلاسيك.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'image', label: 'الصورة' },
      { k: 'amount', t: 'range', label: 'كثافة الحبيبات', min: 5, max: 60, step: 5, val: 20 },
      { k: 'mono', t: 'select', label: 'اللون', opts: [['0', 'زي الأصل'], ['1', 'أبيض وأسود']], val: '0' },
    ],
    async run(ctx) {
      const bm = await bitmap(ctx.files.file);
      const { c, x } = cvOf(bm.width, bm.height);
      x.drawImage(bm, 0, 0);
      const img = x.getImageData(0, 0, c.width, c.height), d = img.data;
      const amt = +ctx.opts.amount || 20;
      const mono = ctx.opts.mono === '1';
      for (let i = 0; i < d.length; i += 4) {
        const n = (Math.random() - 0.5) * amt;
        if (mono) { const v = clamp255(luma(d, i) + n); d[i] = d[i + 1] = d[i + 2] = v; }
        else { d[i] = clamp255(d[i] + n); d[i + 1] = clamp255(d[i + 1] + n); d[i + 2] = clamp255(d[i + 2] + n); }
      }
      x.putImageData(img, 0, 0);
      const blob = await enc(c, 'image/jpeg', 0.92);
      return { blob, name: 'warsha-grain.jpg', info: { w: c.width, h: c.height, amount: amt, mono } };
    }
  });

  /* ٨) ظل وحواف */
  add({
    id: 'img-shadow', cat: 'image', ar: 'ظل وحواف للصورة', ico: '🖼',
    d: 'بيحط الصورة على خلفية مع ظل ناعم وحواف مدورة — شكل كارت جاهز للنشر.',
    hint: 'الخلفية تقدر تخليها شفافة (PNG) عشان تحطها فوق أي حاجة، أو لون تختاره.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'image', label: 'الصورة' },
      { k: 'pad', t: 'range', label: 'المسافة حوالين (%)', min: 2, max: 20, step: 1, val: 8 },
      { k: 'radius', t: 'range', label: 'الزوايا', min: 0, max: 80, step: 2, val: 24 },
      { k: 'shadow', t: 'range', label: 'الظل', min: 0, max: 60, step: 2, val: 28 },
      { k: 'bg', t: 'select', label: 'الخلفية', opts: [['transparent', 'شفافة (PNG)'], ['#ffffff', 'أبيض'], ['#0f1424', 'غامق']], val: 'transparent' },
    ],
    async run(ctx) {
      const bm = await bitmap(ctx.files.file);
      const pad = Math.round(Math.min(bm.width, bm.height) * ((+ctx.opts.pad || 8) / 100));
      const { c, x } = cvOf(bm.width + pad * 2, bm.height + pad * 2);
      const bg = ctx.opts.bg || 'transparent';
      if (bg !== 'transparent') { x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height); }
      const r = Math.min(+ctx.opts.radius || 24, Math.min(bm.width, bm.height) / 2);
      const sh = +ctx.opts.shadow || 0;
      if (sh) { x.save(); x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = sh; x.shadowOffsetY = Math.round(sh / 3); }
      x.beginPath();
      if (x.roundRect) x.roundRect(pad, pad, bm.width, bm.height, r);
      else x.rect(pad, pad, bm.width, bm.height);
      x.fillStyle = '#fff'; x.fill();
      if (sh) x.restore();
      x.save();
      x.beginPath();
      if (x.roundRect) x.roundRect(pad, pad, bm.width, bm.height, r); else x.rect(pad, pad, bm.width, bm.height);
      x.clip();
      x.drawImage(bm, pad, pad);
      x.restore();
      const mime = bg === 'transparent' ? 'image/png' : 'image/jpeg';
      const blob = await enc(c, mime, 0.92);
      return { blob, name: 'warsha-card.' + extOf(mime), info: { w: c.width, h: c.height, radius: r, shadow: sh, bg } };
    }
  });

  /* ٩) لصق صور للستوري */
  add({
    id: 'img-story-stitch', cat: 'image', ar: 'لصق صور للستوري', ico: '📱',
    d: 'بيحط صورتين أو تلاتة فوق بعض في كادر ٩:١٦ جاهز للستوري.',
    hint: 'كل صورة بتتقص من النص عشان تملا المساحة من غير ما تتمطّط. الترتيب زي ترتيب اختيارك.',
    modes: ['normal'],
    inputs: [
      { k: 'files', t: 'images', label: 'الصور (٢ لـ٤)' },
      { k: 'gap', t: 'range', label: 'الفاصل بينهم', min: 0, max: 40, step: 2, val: 10 },
      { k: 'bg', t: 'color', label: 'لون الخلفية', val: '#000000' },
    ],
    async run(ctx) {
      const list = (ctx.files.files || []).slice(0, 4);
      if (list.length < 2) throw new Error('اختار صورتين على الأقل.');
      const bms = [];
      for (const f of list) bms.push(await bitmap(f));
      const W = 1080, H = 1920;
      const { c, x } = cvOf(W, H);
      x.fillStyle = ctx.opts.bg || '#000'; x.fillRect(0, 0, W, H);
      const gap = +ctx.opts.gap || 0;
      const eachH = Math.floor((H - gap * (bms.length - 1)) / bms.length);
      bms.forEach((bm, i) => {
        const y = i * (eachH + gap);
        const s = Math.max(W / bm.width, eachH / bm.height);
        const dw = bm.width * s, dh = bm.height * s;
        x.save(); x.beginPath(); x.rect(0, y, W, eachH); x.clip();
        x.drawImage(bm, (W - dw) / 2, y + (eachH - dh) / 2, dw, dh);
        x.restore();
      });
      const blob = await enc(c, 'image/jpeg', 0.92);
      return { blob, name: 'warsha-story.jpg', info: { w: W, h: H, images: bms.length, eachH, gap } };
    }
  });

  /* ١٠) كارت اقتباس */
  add({
    id: 'img-quote-card', cat: 'image', ar: 'كارت اقتباس عربي', ico: '❝',
    d: 'كارت فيه جملة كبيرة وخلفية ولون — جاهز للنشر في ثانية.',
    hint: 'بيقسّم النص لأسطر لوحده ويناسب حجم الخط مع طول الكلام. الكارت مربع ١٠٨٠. خانة المصدر اختيارية وفاضية — مفيش اسم بيتكتب لوحده.',
    modes: ['normal'],
    inputs: [
      { k: 'text', t: 'textarea', label: 'الجملة', val: 'اللي بيتعب مرة، بيرتاح كل مرة.' },
      { k: 'author', t: 'text', label: 'الاسم (اختياري)', val: '' },
      { k: 'bg', t: 'color', label: 'الخلفية', val: '#101828' },
      { k: 'fg', t: 'color', label: 'لون النص', val: '#ffffff' },
      { k: 'accent', t: 'color', label: 'لون الخط الجانبي', val: '#2fd07a' },
    ],
    async run(ctx) {
      const W = 1080, H = 1080;
      const { c, x } = cvOf(W, H);
      x.fillStyle = ctx.opts.bg || '#101828'; x.fillRect(0, 0, W, H);
      const text = (ctx.opts.text || '').trim();
      if (!text) throw new Error('اكتب الجملة الأول.');
      let size = 78;
      x.direction = 'rtl'; x.textAlign = 'right'; x.textBaseline = 'middle';
      const maxW = W * 0.76;
      const wrap = s => {
        x.font = '700 ' + s + 'px ' + FONT;
        const lines = [];
        let line = '';
        for (const w of text.split(/\s+/)) {
          const t = line ? line + ' ' + w : w;
          if (x.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t;
        }
        if (line) lines.push(line);
        return lines;
      };
      let lines = wrap(size);
      while (lines.length * size * 1.35 > H * 0.6 && size > 34) { size -= 4; lines = wrap(size); }
      x.fillStyle = ctx.opts.accent || '#2fd07a';
      x.fillRect(W * 0.12, H * 0.30, 8, lines.length * size * 1.35);
      x.fillStyle = ctx.opts.fg || '#fff';
      const lh = size * 1.35;
      const y0 = H / 2 - (lines.length * lh) / 2 + lh / 2;
      lines.forEach((l, i) => x.fillText(l, W - W * 0.12, y0 + i * lh));
      if ((ctx.opts.author || '').trim()) {
        x.font = '500 40px ' + FONT;
        x.fillStyle = ctx.opts.accent || '#2fd07a';
        x.fillText('— ' + ctx.opts.author.trim(), W - W * 0.12, y0 + lines.length * lh + 20);
      }
      const blob = await enc(c, 'image/jpeg', 0.94);
      return { blob, name: 'warsha-quote.jpg', info: { w: W, h: H, size, lines: lines.length } };
    }
  });

  /* ١١) غلاف يوتيوب */
  add({
    id: 'img-yt-thumb', cat: 'image', ar: 'غلاف يوتيوب', ico: '▶',
    d: 'غلاف ١٢٨٠×٧٢٠ بعنوان كبير على الصورة، مضبوط على مقاسات يوتيوب.',
    hint: 'العنوان بيتحط على شريط متدرّج عشان يبان على أي صورة، والحجم بيتظبط لوحده لو الكلام طويل.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'image', label: 'الصورة' },
      { k: 'title', t: 'text', label: 'العنوان', val: '' },
      { k: 'pos', t: 'select', label: 'مكان العنوان', opts: [['b', 'تحت'], ['t', 'فوق'], ['c', 'في النص']], val: 'b' },
    ],
    async run(ctx) {
      const bm = await bitmap(ctx.files.file);
      const W = 1280, H = 720;
      const { c, x } = cvOf(W, H);
      const s = Math.max(W / bm.width, H / bm.height);
      x.drawImage(bm, (W - bm.width * s) / 2, (H - bm.height * s) / 2, bm.width * s, bm.height * s);
      const title = (ctx.opts.title || '').trim();
      if (title) {
        let size = 96;
        x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'middle';
        const wrap = sz => {
          x.font = '800 ' + sz + 'px ' + FONT;
          const out = []; let line = '';
          for (const w of title.split(/\s+/)) {
            const t = line ? line + ' ' + w : w;
            if (x.measureText(t).width > W * 0.86 && line) { out.push(line); line = w; } else line = t;
          }
          if (line) out.push(line);
          return out;
        };
        let lines = wrap(size);
        while (lines.length * size * 1.2 > H * 0.55 && size > 40) { size -= 6; lines = wrap(size); }
        const bh = lines.length * size * 1.2 + size * 0.8;
        const pos = ctx.opts.pos || 'b';
        const by = pos === 't' ? 0 : pos === 'c' ? (H - bh) / 2 : H - bh;
        const g = x.createLinearGradient(0, by, 0, by + bh);
        if (pos === 'c') { g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(1, 'rgba(0,0,0,.55)'); }
        else { g.addColorStop(0, pos === 't' ? 'rgba(0,0,0,.85)' : 'rgba(0,0,0,0)'); g.addColorStop(1, pos === 't' ? 'rgba(0,0,0,.1)' : 'rgba(0,0,0,.88)'); }
        x.fillStyle = g; x.fillRect(0, by, W, bh);
        x.fillStyle = '#fff';
        x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 12;
        lines.forEach((l, i) => x.fillText(l, W / 2, by + bh / 2 + (i - (lines.length - 1) / 2) * size * 1.2));
      }
      const blob = await enc(c, 'image/jpeg', 0.92);
      return { blob, name: 'warsha-yt.jpg', info: { w: W, h: H, title: title.slice(0, 30) } };
    }
  });

  /* ١٢) قطارة ألوان */
  add({
    id: 'img-color-pick', cat: 'image', ar: 'ألوان الصورة (قطارة)', ico: '🎯',
    d: 'بيطلّع أكتر ٦ ألوان في الصورة بأكوادها، مع شريط ألوان جاهز.',
    hint: 'بيجمّع الألوان المتقاربة ويطلع الأسامي HEX — مناسب تاخد باليتة من صورة أو لوجو. المخرج PNG فيه الشريط والأكواد.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'image', label: 'الصورة' },
      { k: 'count', t: 'select', label: 'عدد الألوان', opts: [['4', '٤'], ['6', '٦'], ['8', '٨']], val: '6' },
    ],
    async run(ctx) {
      const bm = await bitmap(ctx.files.file);
      const { c, x } = cvOf(120, 120);
      x.drawImage(bm, 0, 0, 120, 120);
      const d = x.getImageData(0, 0, 120, 120).data;
      const bins = new Map();
      for (let i = 0; i < d.length; i += 4) {
        const key = ((d[i] >> 4) << 8) | ((d[i + 1] >> 4) << 4) | (d[i + 2] >> 4);
        const b = bins.get(key) || { n: 0, r: 0, g: 0, b: 0 };
        b.n++; b.r += d[i]; b.g += d[i + 1]; b.b += d[i + 2];
        bins.set(key, b);
      }
      const n = +ctx.opts.count || 6;
      const top = [...bins.values()].sort((a, b) => b.n - a.n).slice(0, n)
        .map(b => [Math.round(b.r / b.n), Math.round(b.g / b.n), Math.round(b.b / b.n)]);
      const hex = v => '#' + v.map(z => z.toString(16).padStart(2, '0')).join('');
      const W = 1080, sw = Math.floor(W / top.length), H = 560;
      const { c: out, x: ox } = cvOf(W, H);
      ox.fillStyle = '#0f1424'; ox.fillRect(0, 0, W, H);
      top.forEach((col, i) => {
        ox.fillStyle = hex(col);
        ox.fillRect(i * sw, 0, sw, 380);
        ox.fillStyle = '#fff';
        ox.font = '700 34px ' + FONT;
        ox.textAlign = 'center'; ox.direction = 'ltr';
        ox.fillText(hex(col).toUpperCase(), i * sw + sw / 2, 440);
        ox.font = '500 24px ' + FONT;
        ox.fillStyle = 'rgba(255,255,255,.7)';
        ox.fillText('RGB ' + col.join(' · '), i * sw + sw / 2, 490);
      });
      const blob = await enc(out, 'image/png');
      return { blob, name: 'warsha-palette.png', info: { colors: top.length, hex: top.map(hex).join(' '), w: W, h: H } };
    }
  });

  /* ١٣) موك أب */
  add({
    id: 'img-mockup', cat: 'image', ar: 'موك أب موبايل', ico: '📲',
    d: 'بيحط الصورة جوه شاشة موبايل على خلفية متدرّجة — شكل عرض جاهز.',
    hint: 'الإطار مرسوم (مش صورة) فبيطلع نضيف بأي مقاس. مناسب لعرض تصميم أو سكرين شوت.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'image', label: 'الصورة (سكرين شوت)' },
      { k: 'c1', t: 'color', label: 'لون الخلفية ١', val: '#1b2a4a' },
      { k: 'c2', t: 'color', label: 'لون الخلفية ٢', val: '#0b1020' },
    ],
    async run(ctx) {
      const bm = await bitmap(ctx.files.file);
      const W = 1080, H = 1350;
      const { c, x } = cvOf(W, H);
      const g = x.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, ctx.opts.c1 || '#1b2a4a');
      g.addColorStop(1, ctx.opts.c2 || '#0b1020');
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      const pw = 560, ph = Math.round(pw * 2.05);
      const px = (W - pw) / 2, py = (H - ph) / 2;
      x.save();
      x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 60; x.shadowOffsetY = 24;
      x.fillStyle = '#0a0a0f';
      x.beginPath();
      if (x.roundRect) x.roundRect(px, py, pw, ph, 64); else x.rect(px, py, pw, ph);
      x.fill();
      x.restore();
      const inset = 16;
      x.save();
      x.beginPath();
      if (x.roundRect) x.roundRect(px + inset, py + inset, pw - inset * 2, ph - inset * 2, 50);
      else x.rect(px + inset, py + inset, pw - inset * 2, ph - inset * 2);
      x.clip();
      const s = Math.max((pw - inset * 2) / bm.width, (ph - inset * 2) / bm.height);
      x.drawImage(bm, px + inset + ((pw - inset * 2) - bm.width * s) / 2, py + inset + ((ph - inset * 2) - bm.height * s) / 2, bm.width * s, bm.height * s);
      x.restore();
      x.fillStyle = '#0a0a0f';
      x.beginPath();
      if (x.roundRect) x.roundRect(px + pw / 2 - 60, py + 22, 120, 22, 11); else x.rect(px + pw / 2 - 60, py + 22, 120, 22);
      x.fill();
      const blob = await enc(c, 'image/png');
      return { blob, name: 'warsha-mockup.png', info: { w: W, h: H, phone: [pw, ph] } };
    }
  });

  /* ١٤) تقليل ضوضاء صورة */
  add({
    id: 'img-denoise', cat: 'image', ar: 'تقليل ضوضاء صورة', ico: '🧽',
    d: 'بينضّف الحبيبات والتشويش من الصور اللي إضاءتها واطية.',
    hint: 'بيلغي كل بكسل وياخد الوسيط بتاع اللي حواليه — الضوضاء بتقل والتفاصيل الحادة بتفضل. قوة أعلى = تنعيم أكتر.',
    modes: ['normal', 'auto'],
    autoWhy: 'الوضع التلقائي بيقيس نسبة الضوضاء ويختار القوة — مش موديل.',
    inputs: [
      { k: 'file', t: 'image', label: 'الصورة' },
      { k: 'passes', t: 'range', label: 'عدد المرات', min: 1, max: 3, step: 1, val: 1 },
    ],
    async run(ctx) {
      const bm = await bitmap(ctx.files.file);
      const { c, x } = cvOf(bm.width, bm.height);
      x.drawImage(bm, 0, 0);
      let passes = +ctx.opts.passes || 1, auto = '';
      if (ctx.mode === 'auto') {
        const img0 = x.getImageData(0, 0, c.width, c.height).data;
        let diff = 0, cnt = 0;
        for (let y = 1; y < Math.min(c.height, 120); y += 2) for (let xx = 1; xx < Math.min(c.width, 120); xx += 2) {
          const i = (y * c.width + xx) * 4;
          diff += Math.abs(luma(img0, i) - luma(img0, i + 4)); cnt++;
        }
        const noise = diff / Math.max(1, cnt) / 255;
        passes = noise > 0.09 ? 3 : noise > 0.05 ? 2 : 1;
        auto = 'ضوضاء ' + (noise * 100).toFixed(1) + '% → ' + passes + ' مرة';
      }
      for (let p = 0; p < passes; p++) {
        const img = x.getImageData(0, 0, c.width, c.height);
        const src = new Uint8ClampedArray(img.data);
        const d = img.data, W = c.width, H = c.height;
        for (let y = 1; y < H - 1; y++) {
          for (let xx = 1; xx < W - 1; xx++) {
            const i = (y * W + xx) * 4;
            const r = [], g = [], b = [];
            for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
              const j = ((y + dy) * W + (xx + dx)) * 4;
              r.push(src[j]); g.push(src[j + 1]); b.push(src[j + 2]);
            }
            r.sort((a, z) => a - z); g.sort((a, z) => a - z); b.sort((a, z) => a - z);
            d[i] = r[4]; d[i + 1] = g[4]; d[i + 2] = b[4];
          }
        }
        x.putImageData(img, 0, 0);
        ctx.progress(0.2 + 0.7 * ((p + 1) / passes), 'تنعيم مرة ' + (p + 1));
      }
      const blob = await enc(c, 'image/jpeg', 0.92);
      return { blob, name: 'warsha-clean.jpg', info: { w: c.width, h: c.height, passes, auto } };
    }
  });

  /* ١٥) حدة الصورة */
  add({
    id: 'img-sharpen', cat: 'image', ar: 'زيادة حِدّة الصورة', ico: '◈',
    d: 'بيخلّي التفاصيل والخطوط أوضح من غير ما يزوّد الضوضاء.',
    hint: 'بيشتغل بـUnsharp Mask: بيشيل نسخة ناعمة من الأصل ويرجّع الفرق، فالخطوط بتحدّد. القوة فوق ٦٠% بتزوّد الحبيبات.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'image', label: 'الصورة' },
      { k: 'amount', t: 'range', label: 'القوة %', min: 10, max: 120, step: 5, val: 50 },
      { k: 'radius', t: 'range', label: 'نعومة الحواف', min: 1, max: 4, step: 1, val: 2 },
    ],
    async run(ctx) {
      const bm = await bitmap(ctx.files.file);
      const W = bm.width, H = bm.height;
      const { c, x } = cvOf(W, H);
      x.drawImage(bm, 0, 0);
      const base = x.getImageData(0, 0, W, H);
      const blurred = new Uint8ClampedArray(base.data);
      const rad = +ctx.opts.radius || 2;
      // متوسط متحرك بسيط (box blur) للنسخة الناعمة
      for (let y = 0; y < H; y++) {
        for (let xx = 0; xx < W; xx++) {
          let r = 0, g = 0, b = 0, n = 0;
          for (let dy = -rad; dy <= rad; dy++) {
            const yy = Math.min(H - 1, Math.max(0, y + dy));
            for (let dx = -rad; dx <= rad; dx++) {
              const xxx = Math.min(W - 1, Math.max(0, xx + dx));
              const j = (yy * W + xxx) * 4;
              r += base.data[j]; g += base.data[j + 1]; b += base.data[j + 2]; n++;
            }
          }
          const i = (y * W + xx) * 4;
          blurred[i] = r / n; blurred[i + 1] = g / n; blurred[i + 2] = b / n;
        }
        if (y % 200 === 0) ctx.progress(0.1 + 0.5 * (y / H), 'تنعيم ' + Math.round(100 * y / H) + '%');
      }
      const amt = (+ctx.opts.amount || 50) / 100;
      const d = base.data;
      for (let i = 0; i < d.length; i += 4) {
        d[i] = clamp255(d[i] + (d[i] - blurred[i]) * amt);
        d[i + 1] = clamp255(d[i + 1] + (d[i + 1] - blurred[i + 1]) * amt);
        d[i + 2] = clamp255(d[i + 2] + (d[i + 2] - blurred[i + 2]) * amt);
      }
      x.putImageData(base, 0, 0);
      const blob = await enc(c, 'image/jpeg', 0.94);
      return { blob, name: 'warsha-sharp.jpg', info: { w: W, h: H, amount: +ctx.opts.amount, radius: rad } };
    }
  });

  /* ١٦) توازن أبيض */
  add({
    id: 'img-white-balance', cat: 'image', ar: 'توازن الأبيض', ico: '⚖',
    d: 'بيصلّح الصور اللي فيها صفرة أو زرقة من إضاءة المكان.',
    hint: 'بيقيس متوسط ألوان الصورة ويفترض إنها المفروض تكون رمادي محايد، وبعدها يعدّل كل قناة. مناسب لصور الموبايل جوه البيت.',
    modes: ['normal', 'auto'],
    autoWhy: 'الوضع التلقائي بيقيس انحياز اللون ويطبّقه كامل — مش موديل.',
    inputs: [
      { k: 'file', t: 'image', label: 'الصورة' },
      { k: 'strength', t: 'range', label: 'القوة %', min: 0, max: 100, step: 5, val: 100 },
    ],
    async run(ctx) {
      const bm = await bitmap(ctx.files.file);
      const { c, x } = cvOf(bm.width, bm.height);
      x.drawImage(bm, 0, 0);
      const img = x.getImageData(0, 0, c.width, c.height), d = img.data;
      let sr = 0, sg = 0, sb = 0, n = 0;
      for (let i = 0; i < d.length; i += 16) { sr += d[i]; sg += d[i + 1]; sb += d[i + 2]; n++; }
      sr /= n; sg /= n; sb /= n;
      const avg = (sr + sg + sb) / 3;
      const st = (ctx.mode === 'auto' ? 100 : (+ctx.opts.strength || 0)) / 100;
      const kr = 1 + (avg / Math.max(1, sr) - 1) * st;
      const kg = 1 + (avg / Math.max(1, sg) - 1) * st;
      const kb = 1 + (avg / Math.max(1, sb) - 1) * st;
      for (let i = 0; i < d.length; i += 4) {
        d[i] = clamp255(d[i] * kr); d[i + 1] = clamp255(d[i + 1] * kg); d[i + 2] = clamp255(d[i + 2] * kb);
      }
      x.putImageData(img, 0, 0);
      const blob = await enc(c, 'image/jpeg', 0.92);
      return { blob, name: 'warsha-wb.jpg', info: { w: c.width, h: c.height, gains: [kr.toFixed(2), kg.toFixed(2), kb.toFixed(2)].join(' · ') } };
    }
  });

  /* ١٧) ظلال وإضاءة */
  add({
    id: 'img-hdr', cat: 'image', ar: 'إبراز الظلال والإضاءة', ico: '🌗',
    d: 'بيفتّح الظلال ويظبط الإضاءة الزايدة — تفاصيل أكتر في الصورة.',
    hint: 'معالجة تون محلية بسيطة: الظلال بتترفع من غير ما الإضاءة تحترق، والتباين بيترجع في النهاية. مش HDR حقيقي من كذا صورة.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'image', label: 'الصورة' },
      { k: 'shadows', t: 'range', label: 'رفع الظلال', min: 0, max: 100, step: 5, val: 45 },
      { k: 'highlights', t: 'range', label: 'تخفيف الإضاءة', min: 0, max: 100, step: 5, val: 30 },
    ],
    async run(ctx) {
      const bm = await bitmap(ctx.files.file);
      const { c, x } = cvOf(bm.width, bm.height);
      x.drawImage(bm, 0, 0);
      const img = x.getImageData(0, 0, c.width, c.height), d = img.data;
      const sh = (+ctx.opts.shadows || 0) / 100, hi = (+ctx.opts.highlights || 0) / 100;
      for (let i = 0; i < d.length; i += 4) {
        for (let k = 0; k < 3; k++) {
          const v = d[i + k] / 255;
          const lift = sh * (1 - v) * (1 - v);
          const cut = hi * v * v;
          d[i + k] = clamp255((v + lift - cut * 0.6) * 255);
        }
      }
      x.putImageData(img, 0, 0);
      const blob = await enc(c, 'image/jpeg', 0.92);
      return { blob, name: 'warsha-hdr.jpg', info: { w: c.width, h: c.height, shadows: ctx.opts.shadows, highlights: ctx.opts.highlights } };
    }
  });

  /* ١٨) قص بانوراما سينمائي */
  add({
    id: 'img-cinema', cat: 'image', ar: 'قص سينمائي (بانوراما)', ico: '🎬',
    d: 'بيق قص عريض ٢١:٩ أو ٢:١ مع شرايط سودة فوق وتحت.',
    hint: 'بيقص من النص ويحط الشرايط، فالصورة تبقى شكل مشهد فيلم. ينفع للبوسترات وأغلفة السوشيال.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'image', label: 'الصورة' },
      { k: 'ratio', t: 'select', label: 'النسبة', opts: [['21:9', '٢١:٩ سينما'], ['2:1', '٢:١'], ['2.39:1', '٢.٣٩:١ أنامورفيك']], val: '21:9' },
      { k: 'bars', t: 'select', label: 'الشرايط', opts: [['1', 'سودة'], ['0', 'من غير']], val: '1' },
    ],
    async run(ctx) {
      const bm = await bitmap(ctx.files.file);
      const [a, b] = (ctx.opts.ratio || '21:9').split(':').map(Number);
      const target = a / b;
      const W = bm.width;
      const ch = Math.round(W / target);
      const withBars = ctx.opts.bars !== '0';
      const H = withBars ? Math.round(ch * 1.35) : ch;
      const { c, x } = cvOf(W, H);
      x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
      const cropH = Math.min(bm.height, ch);
      const s = W / bm.width;
      const srcH = cropH / s;
      x.drawImage(bm, 0, (bm.height - srcH) / 2, bm.width, srcH, 0, (H - ch) / 2, W, ch);
      const blob = await enc(c, 'image/jpeg', 0.92);
      return { blob, name: 'warsha-cinema.jpg', info: { w: W, h: H, ratio: ctx.opts.ratio, bars: withBars } };
    }
  });

  /* ١٩) علامة مائية دفعة */
  add({
    id: 'img-batch-watermark', cat: 'image', ar: 'علامة مائية لدفعة صور', ico: '©',
    d: 'بيحط نفس العلامة على كل الصور اللي تختارها وينزلهم في ZIP.',
    hint: 'نفس النص أو اللوجو على كل صورة، وكل صورة بتحافظ على مقاسها. المخرج ZIP فيه الصور جاهزة.',
    modes: ['normal'],
    inputs: [
      { k: 'files', t: 'images', label: 'الصور' },
      { k: 'text', t: 'text', label: 'نص العلامة', val: '', ph: 'اكتب اللي انت عايزه — مفيش اسم افتراضي' },
      { k: 'logo', t: 'image', label: 'لوجو (اختياري)', optional: true },
      { k: 'pos', t: 'select', label: 'المكان', opts: [['br', 'تحت يمين'], ['bl', 'تحت شمال'], ['c', 'في النص']], val: 'br' },
      { k: 'op', t: 'range', label: 'الشفافية', min: 0.15, max: 1, step: 0.05, val: 0.6 },
    ],
    async run(ctx) {
      const files = ctx.files.files || [];
      if (!files.length) throw new Error('اختار صور الأول.');
      const bmLogo = ctx.files.logo ? await bitmap(ctx.files.logo) : null;
      const items = [];
      for (let i = 0; i < files.length; i++) {
        const bm = await bitmap(files[i]);
        const { c, x } = cvOf(bm.width, bm.height);
        x.drawImage(bm, 0, 0);
        x.save();
        x.globalAlpha = +ctx.opts.op || 0.6;
        const pos = ctx.opts.pos || 'br';
        const pad = Math.round(Math.min(c.width, c.height) * 0.035);
        if (bmLogo) {
          const lw = Math.round(c.width * 0.22);
          const lh = Math.round(lw * bmLogo.height / bmLogo.width);
          const px = pos === 'bl' ? pad : pos === 'c' ? (c.width - lw) / 2 : c.width - lw - pad;
          const py = pos === 'c' ? (c.height - lh) / 2 : c.height - lh - pad;
          x.drawImage(bmLogo, px, py, lw, lh);
        } else {
          const fs = Math.round(c.width * 0.055);
          x.font = '700 ' + fs + 'px ' + FONT;
          x.direction = 'rtl'; x.textAlign = 'right'; x.textBaseline = 'alphabetic';
          const tw = x.measureText(ctx.opts.text || '').width;
          const px = pos === 'bl' ? pad + tw : pos === 'c' ? c.width / 2 + tw / 2 : c.width - pad;
          const py = pos === 'c' ? c.height / 2 : c.height - pad;
          x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = fs * 0.3;
          x.fillStyle = '#fff';
          x.fillText(ctx.opts.text || '', px, py);
        }
        x.restore();
        const blob = await enc(c, 'image/jpeg', 0.9);
        items.push({ name: 'wm-' + String(i + 1).padStart(2, '0') + '.jpg', bytes: new Uint8Array(await blob.arrayBuffer()) });
        ctx.progress(0.1 + 0.8 * ((i + 1) / files.length), 'صورة ' + (i + 1) + ' من ' + files.length);
      }
      const z = await call('zip.make', { items }, [], ctx.progress);
      return { blob: new Blob([z.buf], { type: 'application/zip' }), name: 'warsha-watermarked.zip', info: { images: items.length, bytes: z.info.bytes } };
    }
  });

  /* ٢٠) ورقة تواصل */
  add({
    id: 'img-contact-sheet', cat: 'image', ar: 'ورقة تواصل بكل الصور', ico: '▦',
    d: 'بيحط كل صورك في شبكة واحدة بأسمائها — تشوفهم كله مرة واحدة.',
    hint: 'كل صورة بتتقص مربع من النص، والاسم بيتكتب تحت. مناسب لمراجعة صور شغل أو عميل.',
    modes: ['normal'],
    inputs: [
      { k: 'files', t: 'images', label: 'الصور' },
      { k: 'cols', t: 'select', label: 'عدد الأعمدة', opts: [['3', '٣'], ['4', '٤'], ['5', '٥']], val: '4' },
      { k: 'tile', t: 'number', label: 'مقاس المربع (بكسل)', val: 300, min: 120, max: 600, step: 20 },
    ],
    async run(ctx) {
      const files = ctx.files.files || [];
      if (!files.length) throw new Error('اختار صور الأول.');
      const cols = Math.max(2, Math.min(6, +ctx.opts.cols || 4));
      const tile = Math.max(120, +ctx.opts.tile || 300);
      const rows = Math.ceil(files.length / cols);
      const labelH = Math.round(tile * 0.16);
      const pad = Math.round(tile * 0.06);
      const W = cols * tile + (cols + 1) * pad;
      const H = rows * (tile + labelH) + (rows + 1) * pad;
      const { c, x } = cvOf(W, H);
      x.fillStyle = '#12172a'; x.fillRect(0, 0, W, H);
      for (let i = 0; i < files.length; i++) {
        const bm = await bitmap(files[i]);
        const r = Math.floor(i / cols), col = i % cols;
        const tx = pad + col * (tile + pad), ty = pad + r * (tile + labelH + pad);
        const s = Math.max(tile / bm.width, tile / bm.height);
        x.save(); x.beginPath(); x.rect(tx, ty, tile, tile); x.clip();
        x.drawImage(bm, tx + (tile - bm.width * s) / 2, ty + (tile - bm.height * s) / 2, bm.width * s, bm.height * s);
        x.restore();
        x.fillStyle = '#e8ecf8';
        x.font = '500 ' + Math.round(tile * 0.085) + 'px ' + FONT;
        x.textAlign = 'center'; x.direction = 'ltr';
        const nm = (files[i].name || '').slice(0, 18);
        x.fillText(nm, tx + tile / 2, ty + tile + labelH * 0.7);
        ctx.progress(0.05 + 0.85 * ((i + 1) / files.length), 'صورة ' + (i + 1) + ' من ' + files.length);
      }
      const blob = await enc(c, 'image/jpeg', 0.9);
      return { blob, name: 'warsha-contact.jpg', info: { w: W, h: H, images: files.length, cols, rows } };
    }
  });

  T.TOOLS.push(...OUT);
})();
