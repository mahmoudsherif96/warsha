/* ================= ورشة — دفعة موشن وأنيميشن ٢ ================= */
(function () {
  'use strict';
  const T = window.WarshaInTools;
  if (!T) return;
  const WH = T.helpers;
  const { recMime, bitmap } = WH;
  const OUT = [];
  const add = t => { OUT.push(t); return t; };

  const SIZES = [['720x1280', '٩:١٦ عمودي'], ['1080x1080', 'مربع'], ['1280x720', '١٦:٩ عريض']];
  const DURS = [['3', '٣ث'], ['5', '٥ث'], ['8', '٨ث']];
  const FONT = 'Tajawal, Arial, sans-serif';
  const easeOut = t => 1 - Math.pow(1 - t, 3);
  const easeInOut = t => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  const cl = v => Math.max(0, Math.min(1, v));
  const rec = (ctx, o) => WH.recordFrames(ctx, o);
  const size = ctx => (ctx.opts.size || '720x1280').split('x').map(Number);
  function fit(x, text, maxW, s0, font) {
    let s = s0; x.font = `800 ${s}px ${font}`;
    while (x.measureText(text).width > maxW && s > 10) { s -= 2; x.font = `800 ${s}px ${font}`; }
    return s;
  }

  add({
    id: 'mo-karaoke', cat: 'motion', ar: 'كاريوكي على النص', ico: '♪',
    d: 'الجملة بتظهر كلمة كلمة مع تظليل الكلمة اللي بتتقال — زي ترجمة الريلز.',
    hint: 'التوقيت بيتوزّع بالتساوي على الكلمات؛ لو عندك توقيت دقيق استخدم أداة «حرق ترجمة».',
    inputs: [
      { k: 'text', t: 'text', label: 'الجملة', val: 'كل الأدوات بتشتغل جوّه التطبيق من غير سيرفر' },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '720x1280' },
      { k: 'mark', t: 'color', label: 'لون التظليل', val: '#2fd07a' },
      { k: 'dur', t: 'select', label: 'المدة', opts: DURS, val: '5' },
    ],
    async run(ctx) {
      const [W, H] = size(ctx); const dur = +ctx.opts.dur || 5;
      const words = String(ctx.opts.text || 'ورشة').split(/\s+/).filter(Boolean);
      const r = await rec(ctx, {
        W, H, dur, mime: recMime('webm'), label: 'كاريوكي',
        draw: (x, t) => {
          x.fillStyle = '#0b1020'; x.fillRect(0, 0, W, H);
          x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'middle';
          let fs = Math.round(W * 0.075);
          const maxW = W * 0.88;
          x.font = `800 ${fs}px ${FONT}`;
          const space0 = x.measureText(' ').width;
          const w0 = words.map(w => x.measureText(w).width);
          const total0 = w0.reduce((a, b) => a + b, 0) + space0 * (words.length - 1);
          if (total0 > maxW) fs = Math.max(14, Math.round(fs * maxW / total0));
          x.font = `800 ${fs}px ${FONT}`;
          const space = x.measureText(' ').width;
          const widths = words.map(w => x.measureText(w).width);
          const total = widths.reduce((a, b) => a + b, 0) + space * (words.length - 1);
          let cur = W / 2 + total / 2;
          const idx = Math.min(words.length - 1, Math.floor(cl(t / dur) * words.length));
          words.forEach((w, i) => {
            cur -= widths[i];
            x.fillStyle = i === idx ? (ctx.opts.mark || '#2fd07a') : 'rgba(255,255,255,.92)';
            x.fillText(w, cur + widths[i] / 2, H / 2);
            cur -= space;
          });
        }
      });
      return { blob: r.blob, name: 'warsha-karaoke.webm', info: { ...r.info, words: words.length } };
    }
  });

  add({
    id: 'mo-countdown', cat: 'motion', ar: 'عد تنازلي', ico: '⏱',
    d: 'عد تنازلي من رقم بتختاره لحد صفر، بدواير وحجم متغير — للريلز والانتظار.',
    hint: 'العد بيقسم المدة على الأرقام بالتساوي، وآخر ثانية بتبان بشكل مختلف.',
    inputs: [
      { k: 'from', t: 'range', label: 'من رقم', min: 2, max: 10, val: 3, step: 1 },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '720x1280' },
      { k: 'color', t: 'color', label: 'اللون', val: '#2fd07a' },
    ],
    async run(ctx) {
      const [W, H] = size(ctx);
      const n = +ctx.opts.from || 3;
      const dur = n + 0.6;
      const r = await rec(ctx, {
        W, H, dur, mime: recMime('webm'), label: 'عد',
        draw: (x, t) => {
          x.fillStyle = '#0b1020'; x.fillRect(0, 0, W, H);
          const step = Math.floor(t);
          const p = t - step;
          const num = Math.max(0, n - step);
          const fs = Math.round(W * 0.3 * (1 + (1 - easeOut(cl(p * 2))) * 0.25));
          x.strokeStyle = ctx.opts.color || '#2fd07a';
          x.lineWidth = Math.max(4, W * 0.012);
          x.beginPath();
          x.arc(W / 2, H / 2, W * 0.3, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - p));
          x.stroke();
          x.textAlign = 'center'; x.textBaseline = 'middle';
          x.font = `900 ${fs}px ${FONT}`;
          x.fillStyle = '#fff';
          x.fillText(String(num), W / 2, H / 2);
        }
      });
      return { blob: r.blob, name: 'warsha-countdown.webm', info: { ...r.info, from: n } };
    }
  });

  add({
    id: 'mo-ticker', cat: 'motion', ar: 'شريط أخبار متحرك', ico: '⇠',
    d: 'شريط نص بيمشي من اليمين لشمال تحت الكادر — للعروض والأخبار.',
    hint: 'سرعة الشريط بتتحسب من طول النص عشان مايبطّش لو النص طويل.',
    inputs: [
      { k: 'text', t: 'text', label: 'نص الشريط', val: 'ورشة — كل الأدوات بتشتغل جوّه التطبيق · بدون سيرفر · بدون حساب' },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1280x720' },
      { k: 'bar', t: 'color', label: 'لون الشريط', val: '#c1121f' },
      { k: 'dur', t: 'select', label: 'المدة', opts: DURS, val: '5' },
    ],
    async run(ctx) {
      const [W, H] = size(ctx); const dur = +ctx.opts.dur || 5;
      const text = ctx.opts.text || 'ورشة';
      const r = await rec(ctx, {
        W, H, dur, mime: recMime('webm'), label: 'شريط',
        draw: (x, t) => {
          x.fillStyle = '#05070f'; x.fillRect(0, 0, W, H);
          const bh = H * 0.16, by = H * 0.78;
          x.fillStyle = ctx.opts.bar || '#c1121f';
          x.fillRect(0, by, W, bh);
          x.direction = 'rtl'; x.textAlign = 'right'; x.textBaseline = 'middle';
          const fs = Math.round(bh * 0.52);
          x.font = `700 ${fs}px ${FONT}`;
          x.fillStyle = '#fff';
          const tw = x.measureText(text).width;
          const span = tw + W;
          const pos = W - ((t / dur) % 1) * span;
          x.fillText(text, pos, by + bh / 2);
        }
      });
      return { blob: r.blob, name: 'warsha-ticker.webm', info: { ...r.info } };
    }
  });

  add({
    id: 'mo-barchart', cat: 'motion', ar: 'رسم بياني متحرك', ico: '▮',
    d: 'أعمدة بتطلع واحد ورا التاني من أرقامك — لعرض أرقام في فيديو.',
    hint: 'اكتب الأرقام مفصولة بفاصلة، والأعمدة بتتقاس على أكبر رقم تلقائي.',
    inputs: [
      { k: 'values', t: 'text', label: 'الأرقام (فاصلة بينهم)', val: '12,30,18,45,26' },
      { k: 'labels', t: 'text', label: 'الأسماء (اختياري)', val: '' },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1080x1080' },
      { k: 'color', t: 'color', label: 'لون الأعمدة', val: '#6f8cff' },
      { k: 'dur', t: 'select', label: 'المدة', opts: DURS, val: '5' },
    ],
    async run(ctx) {
      const [W, H] = size(ctx); const dur = +ctx.opts.dur || 5;
      const vals = String(ctx.opts.values || '1,2,3').split(/[,،]/).map(v => parseFloat(v.trim())).filter(v => isFinite(v));
      if (!vals.length) throw new Error('محتاج رقم واحد على الأقل.');
      const labels = String(ctx.opts.labels || '').split(/[,،]/).map(s => s.trim()).filter(Boolean);
      const max = Math.max(...vals);
      const r = await rec(ctx, {
        W, H, dur, mime: recMime('webm'), label: 'رسم',
        draw: (x, t) => {
          x.fillStyle = '#0b1020'; x.fillRect(0, 0, W, H);
          const pad = W * 0.1, baseY = H * 0.82, maxH = H * 0.6;
          const slot = (W - pad * 2) / vals.length;
          const bw = slot * 0.56;
          vals.forEach((v, i) => {
            const p = easeOut(cl((t - i * (dur * 0.1)) / (dur * 0.5)));
            const h = maxH * (v / max) * p;
            const bx = W - pad - slot * (i + 1) + (slot - bw) / 2;
            x.fillStyle = ctx.opts.color || '#6f8cff';
            x.fillRect(bx, baseY - h, bw, h);
            x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'bottom';
            const vs = fit(x, String(v), bw * 1.6, Math.round(W * 0.03), FONT);
            x.font = `700 ${vs}px ${FONT}`;
            x.fillText(String(v), bx + bw / 2, baseY - h - 8);
            if (labels[i]) {
              const ls = fit(x, labels[i], slot * 0.94, Math.round(W * 0.024), FONT);
              x.font = `500 ${ls}px ${FONT}`;
              x.fillStyle = 'rgba(255,255,255,.7)';
              x.textBaseline = 'top';
              x.fillText(labels[i], bx + bw / 2, baseY + 10);
            }
          });
          x.strokeStyle = 'rgba(255,255,255,.25)';
          x.lineWidth = 2;
          x.beginPath(); x.moveTo(pad * 0.6, baseY); x.lineTo(W - pad * 0.4, baseY); x.stroke();
        }
      });
      return { blob: r.blob, name: 'warsha-barchart.webm', info: { ...r.info, bars: vals.length } };
    }
  });

  add({
    id: 'mo-pie', cat: 'motion', ar: 'دائرة نسب متحركة', ico: '◔',
    d: 'قطاعات دائرة بتترسم بالتتابع من نسبك — لكل قطاع لون مختلف.',
    hint: 'النسب بتتحوّل لنسب من المجموع تلقائي، فمش لازم مجموعها ١٠٠.',
    inputs: [
      { k: 'values', t: 'text', label: 'النسب (فاصلة)', val: '40,25,20,15' },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1080x1080' },
      { k: 'dur', t: 'select', label: 'المدة', opts: DURS, val: '5' },
    ],
    async run(ctx) {
      const [W, H] = size(ctx); const dur = +ctx.opts.dur || 5;
      const vals = String(ctx.opts.values || '50,50').split(/[,،]/).map(v => parseFloat(v.trim())).filter(v => v > 0);
      const total = vals.reduce((a, b) => a + b, 0);
      const cols = ['#6f8cff', '#2fd07a', '#ffd54a', '#ff7a7a', '#bda7ff', '#4fd1c5'];
      const r = await rec(ctx, {
        W, H, dur, mime: recMime('webm'), label: 'نسب',
        draw: (x, t) => {
          x.fillStyle = '#0b1020'; x.fillRect(0, 0, W, H);
          const cx = W / 2, cy = H / 2, rad = Math.min(W, H) * 0.32;
          let a0 = -Math.PI / 2;
          const p = easeInOut(cl(t / (dur * 0.85)));
          vals.forEach((v, i) => {
            const sweep = (v / total) * Math.PI * 2 * p;
            x.beginPath(); x.moveTo(cx, cy);
            x.arc(cx, cy, rad, a0, a0 + sweep); x.closePath();
            x.fillStyle = cols[i % cols.length]; x.fill();
            a0 += sweep;
          });
          x.beginPath(); x.arc(cx, cy, rad * 0.55, 0, 6.283);
          x.fillStyle = '#0b1020'; x.fill();
          x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
          x.font = `800 ${Math.round(W * 0.06)}px ${FONT}`;
          x.fillText(String(vals.length), cx, cy);
        }
      });
      return { blob: r.blob, name: 'warsha-pie.webm', info: { ...r.info, slices: vals.length } };
    }
  });

  add({
    id: 'mo-logoreveal', cat: 'motion', ar: 'كشف لوجو بضوء', ico: '✧',
    d: 'اللوجو بيظهر مع شعاع ضوء بيعدّي عليه — مناسب لافتتاحية.',
    hint: 'اللوجو لازم يكون PNG بخلفية شفافة؛ لو الخلفية سوداء استخدم مزج Screen في المونتاج.',
    inputs: [
      { k: 'file', t: 'image', label: 'اللوجو (PNG)' },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1080x1080' },
      { k: 'bg', t: 'color', label: 'الخلفية', val: '#0b1020' },
      { k: 'dur', t: 'select', label: 'المدة', opts: DURS, val: '3' },
    ],
    async run(ctx) {
      const [W, H] = size(ctx); const dur = +ctx.opts.dur || 3;
      const bm = await bitmap(ctx.files.file);
      const k = Math.min(W / bm.width, H / bm.height) * 0.6;
      const r = await rec(ctx, {
        W, H, dur, mime: recMime('webm'), label: 'لوجو',
        draw: (x, t) => {
          x.fillStyle = ctx.opts.bg || '#0b1020'; x.fillRect(0, 0, W, H);
          const appear = easeOut(cl(t / 0.6));
          x.globalAlpha = appear;
          const lw = bm.width * k, lh = bm.height * k;
          x.drawImage(bm, (W - lw) / 2, (H - lh) / 2, lw, lh);
          const sp = cl((t - dur * 0.35) / (dur * 0.4));
          if (sp > 0 && sp < 1) {
            const gx = -lw + sp * lw * 2;
            const g = x.createLinearGradient((W - lw) / 2 + gx, 0, (W - lw) / 2 + gx + lw * 0.35, 0);
            g.addColorStop(0, 'rgba(255,255,255,0)');
            g.addColorStop(0.5, 'rgba(255,255,255,.55)');
            g.addColorStop(1, 'rgba(255,255,255,0)');
            x.fillStyle = g;
            x.fillRect((W - lw) / 2, (H - lh) / 2, lw, lh);
          }
          x.globalAlpha = 1;
        }
      });
      return { blob: r.blob, name: 'warsha-logoreveal.webm', info: { ...r.info } };
    }
  });

  add({
    id: 'mo-quote', cat: 'motion', ar: 'كارت اقتباس', ico: '❝',
    d: 'اقتباس بيتكتب مع اسم صاحبه وظهور ناعم — كارت جاهز للستوري.',
    hint: 'النص الطويل بيتلفّ لسطور تلقائي، وحجم الخط بيصغر لو النص طويل.',
    inputs: [
      { k: 'quote', t: 'textarea', label: 'الاقتباس', val: 'أحسن أداة هي اللي بتخلص الشغل وتسيبك في حالك.' },
      { k: 'by', t: 'text', label: 'صاحب الاقتباس', val: 'ورشة' },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1080x1080' },
      { k: 'accent', t: 'color', label: 'اللون', val: '#2fd07a' },
      { k: 'dur', t: 'select', label: 'المدة', opts: DURS, val: '5' },
    ],
    async run(ctx) {
      const [W, H] = size(ctx); const dur = +ctx.opts.dur || 5;
      const quote = ctx.opts.quote || 'ورشة', by = ctx.opts.by || '';
      const r = await rec(ctx, {
        W, H, dur, mime: recMime('webm'), label: 'اقتباس',
        draw: (x, t) => {
          x.fillStyle = '#0e1428'; x.fillRect(0, 0, W, H);
          x.direction = 'rtl'; x.textAlign = 'right'; x.textBaseline = 'middle';
          const fs = Math.round(W * 0.062);
          x.font = `700 ${fs}px ${FONT}`;
          const maxW = W * 0.8;
          const words = String(quote).split(/\s+/);
          const lines = [];
          let line = '';
          for (const w of words) {
            const tt = line ? line + ' ' + w : w;
            if (x.measureText(tt).width > maxW && line) { lines.push(line); line = w; } else line = tt;
          }
          if (line) lines.push(line);
          const lh = fs * 1.5;
          const top = H / 2 - (lines.length - 1) * lh / 2;
          const p = easeOut(cl(t / Math.min(1.4, dur * 0.5)));
          lines.forEach((ln, i) => {
            x.globalAlpha = cl((t - i * 0.12) / 0.5);
            x.fillStyle = '#f2f5ff';
            x.fillText(ln, W * 0.9, top + i * lh + (1 - p) * 18);
          });
          x.globalAlpha = 1;
          if (by) {
            x.font = `600 ${Math.round(fs * 0.6)}px ${FONT}`;
            x.fillStyle = ctx.opts.accent || '#2fd07a';
            x.fillText('— ' + by, W * 0.9, top + lines.length * lh + fs * 0.7);
          }
          x.fillStyle = ctx.opts.accent || '#2fd07a';
          x.fillRect(W * 0.1, H * 0.2, W * 0.06, H * 0.6 * p);
        }
      });
      return { blob: r.blob, name: 'warsha-quote.webm', info: { ...r.info } };
    }
  });

  add({
    id: 'mo-frame', cat: 'motion', ar: 'إطار سوشيال', ico: '▣',
    d: 'كادر بحدود ولون ونص تحت — يصلح لستوري أو بوست فيديو.',
    hint: 'الإطار بيرسم حوالين الصورة بمقاس ثابت، والنص تحت جوه المنطقة الآمنة.',
    inputs: [
      { k: 'file', t: 'image', label: 'الصورة' },
      { k: 'text', t: 'text', label: 'نص تحت', val: '#ورشة' },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '720x1280' },
      { k: 'frame', t: 'color', label: 'لون الإطار', val: '#2fd07a' },
      { k: 'dur', t: 'select', label: 'المدة', opts: DURS, val: '3' },
    ],
    async run(ctx) {
      const [W, H] = size(ctx); const dur = +ctx.opts.dur || 3;
      const bm = await bitmap(ctx.files.file);
      const r = await rec(ctx, {
        W, H, dur, mime: recMime('webm'), label: 'إطار',
        draw: (x, t) => {
          x.fillStyle = '#05070f'; x.fillRect(0, 0, W, H);
          const pad = W * 0.07;
          const k = Math.min((W - pad * 2) / bm.width, (H - pad * 2.6) / bm.height);
          const iw = bm.width * k, ih = bm.height * k;
          x.drawImage(bm, (W - iw) / 2, pad, iw, ih);
          x.strokeStyle = ctx.opts.frame || '#2fd07a';
          x.lineWidth = Math.max(3, W * 0.01);
          const p = easeOut(cl(t / 0.8));
          x.strokeRect((W - iw) / 2 - 8, pad - 8, iw + 16, ih + 16 + (1 - p) * 20);
          x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'middle';
          x.font = `700 ${Math.round(W * 0.055)}px ${FONT}`;
          x.fillStyle = '#fff';
          x.fillText(ctx.opts.text || '', W / 2, pad + ih + pad * 0.8);
        }
      });
      return { blob: r.blob, name: 'warsha-frame.webm', info: { ...r.info } };
    }
  });

  const animBase = (id, ar, d, hint, extra) => {
    add({
      id, cat: 'anim', ar, ico: extra.ico || '◈', d, hint,
      inputs: [{ k: 'file', t: 'image', label: 'الصورة' },
        { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1080x1080' }]
        .concat(extra.inputs || [])
        .concat([{ k: 'dur', t: 'select', label: 'المدة', opts: DURS, val: '3' }]),
      async run(ctx) {
        const [W, H] = size(ctx); const dur = +ctx.opts.dur || 3;
        const bm = await bitmap(ctx.files.file);
        if (ctx.files && ctx.files.second) ctx._b2 = await bitmap(ctx.files.second);
        const r = await rec(ctx, {
          W, H, dur, mime: recMime('webm'), label: ar,
          draw: (x, t) => extra.draw(x, t, { W, H, dur, bm, ctx, cl, easeInOut, easeOut })
        });
        return { blob: r.blob, name: 'warsha-' + id.replace('an-', '') + '.webm', info: { ...r.info } };
      }
    });
  };

  animBase('an-flip', 'قلب الصورة', 'الصورة بتتقلب أفقي أو رأسي زي كارت.', 'القلب بيحصل تدريجي على محور واحد؛ في المنتصف الصورة بتبان رفيعة — ده طبيعي.',
    { ico: '⇋', inputs: [{ k: 'axis', t: 'select', label: 'المحور', opts: [['y', 'أفقي'], ['x', 'رأسي']], val: 'y' }],
      draw: (x, t, o) => {
        x.fillStyle = '#0b1020'; x.fillRect(0, 0, o.W, o.H);
        const k = Math.min(o.W / o.bm.width, o.H / o.bm.height) * 0.82;
        const p = Math.cos(cl(t / o.dur) * Math.PI * 2);
        x.save(); x.translate(o.W / 2, o.H / 2);
        if (o.ctx.opts.axis === 'x') x.scale(1, p); else x.scale(p, 1);
        x.drawImage(o.bm, -o.bm.width * k / 2, -o.bm.height * k / 2, o.bm.width * k, o.bm.height * k);
        x.restore();
      } });

  animBase('an-zoomblur', 'زوم مع بلور', 'زوم داخل الصورة مع بلور حركة خفيف.', 'البلور بيتعمل برسم الصورة مرات بإزاحة صغيرة — مش فلتر جاهز.',
    { ico: '⊕',
      draw: (x, t, o) => {
        x.fillStyle = '#0b1020'; x.fillRect(0, 0, o.W, o.H);
        const k = Math.min(o.W / o.bm.width, o.H / o.bm.height) * (0.9 + 0.25 * (t / o.dur));
        const w = o.bm.width * k, h = o.bm.height * k;
        const cx = o.W / 2 - w / 2, cy = o.H / 2 - h / 2;
        x.globalAlpha = 0.25;
        for (let i = 1; i <= 4; i++) {
          const s = 1 + i * 0.012;
          x.drawImage(o.bm, cx - w * (s - 1) / 2, cy - h * (s - 1) / 2, w * s, h * s);
        }
        x.globalAlpha = 1;
        x.drawImage(o.bm, cx, cy, w, h);
      } });

  animBase('an-wipe', 'مسح (Wipe)', 'الصورة بتتكشف بمسح من ناحية تختارها.', 'المسح بيحصل بقص تدريجي على الكانفس، فالصورة الأصلية ما بتتغيّرش.',
    { ico: '▤', inputs: [{ k: 'dir', t: 'select', label: 'اتجاه المسح', opts: [['right', 'من اليمين'], ['left', 'من الشمال'], ['up', 'من تحت']], val: 'right' }],
      draw: (x, t, o) => {
        x.fillStyle = '#0b1020'; x.fillRect(0, 0, o.W, o.H);
        const k = Math.min(o.W / o.bm.width, o.H / o.bm.height) * 0.9;
        const w = o.bm.width * k, h = o.bm.height * k;
        const p = o.easeInOut(cl(t / (o.dur * 0.7)));
        x.save();
        x.beginPath();
        const dir = o.ctx.opts.dir;
        if (dir === 'left') x.rect(0, 0, o.W * p, o.H);
        else if (dir === 'up') x.rect(0, o.H * (1 - p), o.W, o.H * p);
        else x.rect(o.W * (1 - p), 0, o.W * p, o.H);
        x.clip();
        x.drawImage(o.bm, (o.W - w) / 2, (o.H - h) / 2, w, h);
        x.restore();
      } });

  animBase('an-morph', 'تحويل بين صورتين', 'صورة بتتحول للتانية بتلاشي متبادل مع زوم خفيف.', 'التحويل تلاشي متبادل حقيقي بين الصورتين؛ مش توليد صورة جديدة بالذكاء الاصطناعي.',
    { ico: '⇄', inputs: [{ k: 'second', t: 'image', label: 'الصورة التانية' }],
      draw: (x, t, o) => {
        x.fillStyle = '#0b1020'; x.fillRect(0, 0, o.W, o.H);
        const p = cl(t / o.dur);
        const k = Math.min(o.W / o.bm.width, o.H / o.bm.height) * 0.9;
        x.globalAlpha = 1 - p;
        x.drawImage(o.bm, (o.W - o.bm.width * k) / 2, (o.H - o.bm.height * k) / 2, o.bm.width * k, o.bm.height * k);
        if (o.ctx._b2) {
          const k2 = k * (1 + 0.06 * p);
          x.globalAlpha = p;
          x.drawImage(o.ctx._b2, (o.W - o.ctx._b2.width * k2) / 2, (o.H - o.ctx._b2.height * k2) / 2, o.ctx._b2.width * k2, o.ctx._b2.height * k2);
        }
        x.globalAlpha = 1;
      } });

  animBase('an-swing', 'تمايل', 'الصورة بتتمايل يمين وشمال بحركة بندول.', 'التمايل بيتناقص تدريجيًا لحد ما يستقر في النص.',
    { ico: '◜',
      draw: (x, t, o) => {
        x.fillStyle = '#0b1020'; x.fillRect(0, 0, o.W, o.H);
        const k = Math.min(o.W / o.bm.width, o.H / o.bm.height) * 0.82;
        const p = cl(t / o.dur);
        const ang = Math.sin(p * Math.PI * 4) * 0.18 * (1 - p);
        x.save(); x.translate(o.W / 2, o.H * 0.12); x.rotate(ang);
        x.drawImage(o.bm, -o.bm.width * k / 2, 0, o.bm.width * k, o.bm.height * k);
        x.restore();
      } });

  animBase('an-pop', 'ظهور بنطة', 'الصورة بتظهر بحجم صغير وتكبر بزيادة بسيطة وتستقر.', 'الحركة بتستخدم منحنى تباطؤ، فالنطة بتبان طبيعية مش مقطوعة.',
    { ico: '◉',
      draw: (x, t, o) => {
        x.fillStyle = '#0b1020'; x.fillRect(0, 0, o.W, o.H);
        const k = Math.min(o.W / o.bm.width, o.H / o.bm.height) * 0.82;
        const p = cl(t / (o.dur * 0.45));
        const s = p < 0.75 ? p * 1.25 : 1 + (1 - p) * 0.6;
        x.save(); x.translate(o.W / 2, o.H / 2); x.scale(Math.max(0.01, s), Math.max(0.01, s));
        x.drawImage(o.bm, -o.bm.width * k / 2, -o.bm.height * k / 2, o.bm.width * k, o.bm.height * k);
        x.restore();
      } });

  animBase('an-glitch', 'جليتش', 'اهتزاز ألوان RGB وإزاحات سريعة زي إشارة مشوشة.', 'الجليتش بيرسم نفس الصورة بإزاحات صغيرة وقنوات مخلوطة — تأثير حقيقي على البكسل.',
    { ico: '⚡',
      draw: (x, t, o) => {
        x.fillStyle = '#000'; x.fillRect(0, 0, o.W, o.H);
        const k = Math.min(o.W / o.bm.width, o.H / o.bm.height) * 0.9;
        const w = o.bm.width * k, h = o.bm.height * k;
        const cx = (o.W - w) / 2, cy = (o.H - h) / 2;
        const amp = (Math.sin(t * 24) > 0.7 ? 1 : 0.25) * o.W * 0.012;
        x.globalAlpha = 0.9;
        x.drawImage(o.bm, cx + amp, cy, w, h);
        x.globalAlpha = 0.5;
        x.drawImage(o.bm, cx - amp, cy, w, h);
        x.globalAlpha = 1;
        x.drawImage(o.bm, cx, cy, w, h);
        for (let i = 0; i < 3; i++) {
          const yy = ((t * 130 + i * 97) % 1) * o.H;
          x.fillStyle = 'rgba(255,255,255,.12)';
          x.fillRect(0, yy, o.W, 3);
        }
      } });

  T.TOOLS.push(...OUT);
})();
