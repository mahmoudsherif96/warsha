/* ================= ورشة — موشن جرافيك وأنيميشن (كل حاجة بتتصدّر ملف حقيقي) ================= */
(function () {
  'use strict';
  const T = window.WarshaInTools;
  if (!T) return;
  const WH = T.helpers;
  const { recMime, call, bitmap } = WH;
  const OUT = [];
  const add = t => { OUT.push(t); return t; };

  T.CATS.motion = { ar: 'موشن جرافيك', ico: '◉' };
  T.CATS.anim = { ar: 'أنيميشن', ico: '✦' };

  const SIZES = [['720x1280', '٩:١٦ عمودي'], ['1080x1080', 'مربع'], ['1280x720', '١٦:٩ عريض']];
  const FONTS = [['Tajawal, Arial, sans-serif', 'تجوال'], ['"Cormorant Garamond", serif', 'سيريف'], ['Arial, sans-serif', 'عادي']];
  const easeOut = t => 1 - Math.pow(1 - t, 3);
  const easeInOut = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const clamp01 = v => Math.max(0, Math.min(1, v));

  function rec(ctx, o) { return WH.recordFrames(ctx, o); }
  function fitText(x, text, maxW, size, font) {
    let s = size;
    x.font = `800 ${s}px ${font}`;
    while (x.measureText(text).width > maxW && s > 12) { s -= 2; x.font = `800 ${s}px ${font}`; }
    return s;
  }
  function wrap(x, text, maxW) {
    const words = String(text).split(/\s+/);
    const lines = [];
    let line = '';
    for (const w of words) {
      const t = line ? line + ' ' + w : w;
      if (x.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t;
    }
    if (line) lines.push(line);
    return lines;
  }

  /* ١) نص متحرك — kinetic typography */
  add({
    id: 'mo-text', cat: 'motion', ar: 'نص متحرك (Kinetic)', ico: 'T',
    d: 'عنوان بيدخل ويطلع بحركة، بخط ولون وسرعة تختارهم — تصدير فيديو WebM.',
    hint: 'الرندر بيحصل لحظيًا على الكانفس وبيتسجّل فيديو — مفيش سيرفر. العربية بتتكتب من اليمين لشمال تلقائي.',
    modes: ['normal'],
    inputs: [
      { k: 'text', t: 'text', label: 'النص', val: 'ورشة' },
      { k: 'sub', t: 'text', label: 'سطر تحت (اختياري)', val: '' },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '720x1280' },
      { k: 'anim', t: 'select', label: 'الحركة', opts: [['slide', 'دخول من تحت'], ['scale', 'نبض وتكبير'], ['fade', 'ظهور واختفاء'], ['letters', 'حرف حرف']], val: 'slide' },
      { k: 'color', t: 'color', label: 'لون النص', val: '#ffffff' },
      { k: 'bg', t: 'color', label: 'الخلفية', val: '#0a0e22' },
      { k: 'dur', t: 'select', label: 'المدة', opts: [['3', '٣ث'], ['5', '٥ث'], ['8', '٨ث']], val: '5' },
    ],
    async run(ctx) {
      const [W, Hh] = (ctx.opts.size || '720x1280').split('x').map(Number);
      const dur = +ctx.opts.dur || 5;
      const text = ctx.opts.text || 'ورشة';
      const sub = ctx.opts.sub || '';
      const anim = ctx.opts.anim || 'slide';
      const font = 'Tajawal, Arial, sans-serif';
      const r = await rec(ctx, {
        W, H: Hh, dur, mime: recMime('webm'), label: 'نص متحرك',
        draw: (x, t) => {
          x.fillStyle = ctx.opts.bg || '#0a0e22';
          x.fillRect(0, 0, W, Hh);
          x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl';
          const size = fitText(x, text, W * 0.82, Math.round(Hh * 0.16), font);
          const cy = Hh / 2;
          x.fillStyle = ctx.opts.color || '#fff';
          x.font = `800 ${size}px ${font}`;
          if (anim === 'letters') {
            const chars = [...text];
            const total = chars.length;
            const step = Math.min(0.12, 1.6 / Math.max(1, total));
            let wsum = 0;
            const widths = chars.map(c => x.measureText(c).width);
            const tw = widths.reduce((a, b) => a + b, 0);
            let px = W / 2 + tw / 2;
            chars.forEach((c, i) => {
              const p = clamp01((t - 0.3 - i * step) / 0.35);
              const dy = (1 - easeOut(p)) * Hh * 0.08;
              x.globalAlpha = p;
              px -= widths[i];
              x.fillText(c, px + widths[i] / 2, cy + dy);
              x.globalAlpha = 1;
            });
          } else if (anim === 'scale') {
            const p = easeInOut(clamp01(t / 0.9));
            const pulse = 1 + 0.03 * Math.sin(t * 6);
            x.save();
            x.translate(W / 2, cy);
            x.scale((0.6 + 0.4 * p) * pulse, (0.6 + 0.4 * p) * pulse);
            x.globalAlpha = p;
            x.fillText(text, 0, 0);
            x.restore();
          } else if (anim === 'fade') {
            const p = Math.min(clamp01(t / 0.8), clamp01((dur - t) / 0.8));
            x.globalAlpha = p;
            x.fillText(text, W / 2, cy);
            x.globalAlpha = 1;
          } else {
            const p = easeOut(clamp01(t / 0.8));
            x.globalAlpha = clamp01(t / 0.5);
            x.fillText(text, W / 2, cy + (1 - p) * Hh * 0.12);
            x.globalAlpha = 1;
          }
          if (sub) {
            x.font = `500 ${Math.round(size * 0.34)}px ${font}`;
            x.fillStyle = 'rgba(255,255,255,.72)';
            x.fillText(sub, W / 2, cy + size * 0.95);
          }
          // شريط تقدم رفيع
          x.fillStyle = 'rgba(255,255,255,.25)';
          x.fillRect(W * 0.1, Hh * 0.9, W * 0.8, 3);
          x.fillStyle = '#2fd07a';
          x.fillRect(W * 0.1, Hh * 0.9, W * 0.8 * clamp01(t / dur), 3);
        }
      });
      return { blob: r.blob, name: 'warsha-kinetic.webm', info: { ...r.info, anim, text: text.slice(0, 30) } };
    }
  });

  /* ٢) أنيميشن لوجو */
  add({
    id: 'mo-logo', cat: 'anim', ar: 'أنيميشن لوجو', ico: '◈',
    d: 'لوجو أو نص بيظهر بدوران/نبض/لمعة — تصدير فيديو WebM أو GIF.',
    hint: 'لو رفعت صورة لوجو شفافة PNG هتتحرك زي ما هي. الـGIF بيتعمله ترميز في المتصفح (٢٥٦ لون).',
    modes: ['normal'],
    inputs: [
      { k: 'logo', t: 'image', label: 'اللوجو (PNG شفاف)', optional: true },
      { k: 'text', t: 'text', label: 'أو نص بدل اللوجو', val: 'ورشة' },
      { k: 'anim', t: 'select', label: 'الحركة', opts: [['pop', 'ظهور بنبض'], ['rotate', 'دوران ودخول'], ['shine', 'لمعة'], ['pulse', 'نبض مستمر']], val: 'pop' },
      { k: 'out', t: 'select', label: 'الصيغة', opts: [['webm', 'فيديو WebM'], ['gif', 'GIF متحرك']], val: 'webm' },
      { k: 'bg', t: 'color', label: 'الخلفية', val: '#0a0e22' },
      { k: 'dur', t: 'select', label: 'المدة', opts: [['3', '٣ث'], ['5', '٥ث']], val: '3' },
    ],
    async run(ctx) {
      const W = 720, Hh = 720;
      const dur = +ctx.opts.dur || 3;
      const anim = ctx.opts.anim || 'pop';
      const bm = ctx.files.logo ? await bitmap(ctx.files.logo) : null;
      const text = ctx.opts.text || 'ورشة';
      const frames = [];
      const wantGif = ctx.opts.out === 'gif';
      const drawFn = (x, t) => {
        x.fillStyle = ctx.opts.bg || '#0a0e22';
        x.fillRect(0, 0, W, Hh);
        const p = clamp01(t / Math.min(1.2, dur * 0.4));
        let scale = 1, rot = 0, alpha = 1;
        if (anim === 'pop') { scale = 0.4 + 0.6 * easeOut(p) + 0.06 * Math.sin(t * 8) * (1 - p); alpha = clamp01(t / 0.3); }
        else if (anim === 'rotate') { rot = (1 - easeOut(p)) * -Math.PI / 2; scale = 0.5 + 0.5 * easeOut(p); alpha = clamp01(t / 0.3); }
        else if (anim === 'pulse') { scale = 1 + 0.05 * Math.sin(t * 5); }
        x.save();
        x.translate(W / 2, Hh / 2);
        x.rotate(rot);
        x.scale(scale, scale);
        x.globalAlpha = alpha;
        if (bm) {
          const s = Math.min(W * 0.6 / bm.width, Hh * 0.6 / bm.height);
          x.drawImage(bm, -bm.width * s / 2, -bm.height * s / 2, bm.width * s, bm.height * s);
        } else {
          x.fillStyle = '#fff';
          x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl';
          x.font = `800 ${Math.round(Hh * 0.2)}px Tajawal, Arial, sans-serif`;
          x.fillText(text, 0, 0);
        }
        x.restore();
        if (anim === 'shine') {
          const sp = clamp01((t - 0.4) / 1.2);
          const bandX = -W * 0.4 + sp * W * 1.8;
          const grad = x.createLinearGradient(bandX, 0, bandX + W * 0.25, Hh);
          grad.addColorStop(0, 'rgba(255,255,255,0)');
          grad.addColorStop(0.5, 'rgba(255,255,255,.55)');
          grad.addColorStop(1, 'rgba(255,255,255,0)');
          x.save();
          x.globalCompositeOperation = 'source-atop';
          x.fillStyle = grad;
          x.fillRect(0, 0, W, Hh);
          x.restore();
        }
      };
      if (wantGif) {
        const c = document.createElement('canvas'); c.width = W; c.height = Hh;
        const x = c.getContext('2d');
        const fps = 12, n = Math.round(dur * fps);
        for (let i = 0; i < n; i++) {
          drawFn(x, i / fps);
          ctx.progress(0.1 + 0.6 * (i / n), 'إطار ' + (i + 1));
          frames.push(await createImageBitmap(c));
        }
        const g = await call('img.gif', { bitmaps: frames, delayMs: Math.round(1000 / fps), width: W }, frames, ctx.progress);
        return { blob: new Blob([g.buf], { type: 'image/gif' }), name: 'warsha-logo.gif', info: { ...g.info, anim, out: 'gif' } };
      }
      const r = await rec(ctx, { W, H: Hh, dur, mime: recMime('webm'), label: 'لوجو', draw: drawFn });
      return { blob: r.blob, name: 'warsha-logo.webm', info: { ...r.info, anim, out: 'webm', hasLogo: !!bm } };
    }
  });

  /* ٣) أشكال وأسهم وخطوط */
  add({
    id: 'mo-shapes', cat: 'anim', ar: 'أشكال وأسهم متحركة', ico: '➜',
    d: 'خط بيرسم نفسه، دايرة بتتكمل، سهم بيتحرك — بخلفية شفافة أو لون.',
    hint: 'مفيد كعنصر فوق فيديو تاني (WebM بخلفية سودا) أو كإنترو قصير.',
    modes: ['normal'],
    inputs: [
      { k: 'shape', t: 'select', label: 'الشكل', opts: [['line', 'خط'], ['circle', 'دايرة'], ['arrow', 'سهم'], ['underline', 'خط تحت عنوان']], val: 'line' },
      { k: 'color', t: 'color', label: 'اللون', val: '#2fd07a' },
      { k: 'bg', t: 'color', label: 'الخلفية', val: '#0a0e22' },
      { k: 'dur', t: 'select', label: 'المدة', opts: [['2', '٢ث'], ['3', '٣ث'], ['5', '٥ث']], val: '3' },
    ],
    async run(ctx) {
      const W = 1080, Hh = 1080;
      const dur = +ctx.opts.dur || 3;
      const shape = ctx.opts.shape || 'line';
      const r = await rec(ctx, {
        W, H: Hh, dur, mime: recMime('webm'), label: 'شكل',
        draw: (x, t) => {
          x.fillStyle = ctx.opts.bg || '#0a0e22';
          x.fillRect(0, 0, W, Hh);
          const p = easeInOut(clamp01(t / (dur * 0.6)));
          x.strokeStyle = ctx.opts.color || '#2fd07a';
          x.fillStyle = ctx.opts.color || '#2fd07a';
          x.lineWidth = 14; x.lineCap = 'round'; x.lineJoin = 'round';
          if (shape === 'line') {
            x.beginPath(); x.moveTo(W * 0.15, Hh * 0.5); x.lineTo(W * 0.15 + W * 0.7 * p, Hh * 0.5); x.stroke();
          } else if (shape === 'circle') {
            x.beginPath(); x.arc(W / 2, Hh / 2, W * 0.28, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * p); x.stroke();
          } else if (shape === 'arrow') {
            const x0 = W * 0.15, x1 = W * 0.8;
            const tip = x0 + (x1 - x0) * p;
            x.beginPath(); x.moveTo(x0, Hh / 2); x.lineTo(tip, Hh / 2); x.stroke();
            if (p > 0.9) {
              x.beginPath(); x.moveTo(tip, Hh / 2); x.lineTo(tip - 40, Hh / 2 - 30); x.lineTo(tip - 40, Hh / 2 + 30); x.closePath(); x.fill();
            }
          } else {
            x.beginPath(); x.moveTo(W * 0.2, Hh * 0.6); x.quadraticCurveTo(W / 2, Hh * 0.45, W * 0.2 + W * 0.6 * p, Hh * 0.6); x.stroke();
          }
        }
      });
      return { blob: r.blob, name: 'warsha-shape.webm', info: { ...r.info, shape } };
    }
  });

  /* ٤) عدّاد أرقام */
  add({
    id: 'mo-counter', cat: 'anim', ar: 'عدّاد أرقام (Count-up)', ico: '#',
    d: 'رقم بيعدّ من صفر للرقم اللي تحدده — للأرقام والإحصائيات.',
    hint: 'الحركة بمنحنى تباطؤ طبيعي. مناسب للريلز والتقارير.',
    modes: ['normal'],
    inputs: [
      { k: 'to', t: 'number', label: 'الرقم النهائي', val: 1000, min: 0, max: 100000000, step: 1 },
      { k: 'label', t: 'text', label: 'كلمة تحت الرقم', val: 'مشترك' },
      { k: 'suffix', t: 'text', label: 'لاحقة (+, %, K)', val: '+' },
      { k: 'color', t: 'color', label: 'لون الرقم', val: '#2fd07a' },
      { k: 'bg', t: 'color', label: 'الخلفية', val: '#0a0e22' },
      { k: 'dur', t: 'select', label: 'المدة', opts: [['3', '٣ث'], ['5', '٥ث']], val: '3' },
    ],
    async run(ctx) {
      const W = 1080, Hh = 1080;
      const dur = +ctx.opts.dur || 3;
      const to = +ctx.opts.to || 0;
      const r = await rec(ctx, {
        W, H: Hh, dur, mime: recMime('webm'), label: 'عدّاد',
        draw: (x, t) => {
          x.fillStyle = ctx.opts.bg || '#0a0e22';
          x.fillRect(0, 0, W, Hh);
          const p = easeOut(clamp01(t / (dur * 0.8)));
          const val = Math.round(to * p);
          x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'ltr';
          x.fillStyle = ctx.opts.color || '#2fd07a';
          const txt = val.toLocaleString('en-US') + (ctx.opts.suffix || '');
          const size = fitText(x, txt, W * 0.85, Math.round(Hh * 0.22), 'Tajawal, Arial, sans-serif');
          x.fillText(txt, W / 2, Hh * 0.45);
          if (ctx.opts.label) {
            x.fillStyle = 'rgba(255,255,255,.75)';
            x.font = `500 ${Math.round(size * 0.3)}px Tajawal, Arial, sans-serif`;
            x.direction = 'rtl';
            x.fillText(ctx.opts.label, W / 2, Hh * 0.45 + size * 0.9);
          }
        }
      });
      return { blob: r.blob, name: 'warsha-counter.webm', info: { ...r.info, to } };
    }
  });

  /* ٥) انتقال بين صورتين */
  add({
    id: 'mo-transition', cat: 'motion', ar: 'انتقال بين صورتين', ico: '⇹',
    d: 'زووم · سلايد · وايب · جلو — انتقال جاهز بين صورتين وتصديره فيديو.',
    hint: 'الصورتين بيتملوا الشاشة (cover). بيتحط بين مشهدين في المونتاج.',
    modes: ['normal'],
    inputs: [
      { k: 'first', t: 'image', label: 'الصورة الأولى' },
      { k: 'second', t: 'image', label: 'الصورة التانية' },
      { k: 'type', t: 'select', label: 'الانتقال', opts: [['zoom', 'زووم'], ['slide', 'سلايد'], ['wipe', 'وايب'], ['glow', 'جلو']], val: 'zoom' },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '720x1280' },
      { k: 'dur', t: 'select', label: 'المدة', opts: [['2', '٢ث'], ['3', '٣ث']], val: '2' },
    ],
    async run(ctx) {
      const [W, Hh] = (ctx.opts.size || '720x1280').split('x').map(Number);
      const dur = +ctx.opts.dur || 2;
      const a = await bitmap(ctx.files.first);
      const b = await bitmap(ctx.files.second);
      const type = ctx.opts.type || 'zoom';
      const cover = (x, bm, alpha, scale, dx, clipX) => {
        x.save();
        x.globalAlpha = alpha;
        if (clipX != null) { x.beginPath(); x.rect(0, 0, clipX, Hh); x.clip(); }
        const s = Math.max(W / bm.width, Hh / bm.height) * (scale || 1);
        x.drawImage(bm, (W - bm.width * s) / 2 + (dx || 0), (Hh - bm.height * s) / 2, bm.width * s, bm.height * s);
        x.restore();
      };
      const r = await rec(ctx, {
        W, H: Hh, dur, mime: recMime('webm'), label: 'انتقال',
        draw: (x, t) => {
          x.fillStyle = '#000'; x.fillRect(0, 0, W, Hh);
          const p = clamp01(t / dur);
          const q = easeInOut(clamp01((p - 0.35) / 0.5));
          if (type === 'zoom') {
            cover(x, a, 1, 1 + 0.12 * q, 0);
            cover(x, b, q, 1.2 - 0.2 * q, 0);
          } else if (type === 'slide') {
            cover(x, a, 1, 1, -W * q);
            cover(x, b, 1, 1, W * (1 - q));
          } else if (type === 'wipe') {
            cover(x, a, 1, 1, 0);
            cover(x, b, 1, 1, 0, W * q);
          } else {
            cover(x, a, 1, 1 + 0.05 * q, 0);
            cover(x, b, q, 1, 0);
            if (q > 0 && q < 1) {
              const g = x.createRadialGradient(W / 2, Hh / 2, 0, W / 2, Hh / 2, W * 0.8);
              g.addColorStop(0, 'rgba(255,255,255,' + (0.5 * Math.sin(Math.PI * q)).toFixed(3) + ')');
              g.addColorStop(1, 'rgba(255,255,255,0)');
              x.fillStyle = g; x.fillRect(0, 0, W, Hh);
            }
          }
        }
      });
      return { blob: r.blob, name: 'warsha-transition.webm', info: { ...r.info, type } };
    }
  });

  /* ٦) حركة على صورة (Ken Burns) */
  add({
    id: 'mo-kenburns', cat: 'motion', ar: 'حركة على صورة (Ken Burns)', ico: '▣',
    d: 'زووم أو بان ناعم على صورة ثابتة — يخليها تحس إنها فيديو.',
    hint: 'اتجاه ومدة تختارهم. الصورة بتتملا الشاشة من غير تشويه.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'image', label: 'الصورة' },
      { k: 'move', t: 'select', label: 'الحركة', opts: [['in', 'زووم داخل'], ['out', 'زووم خارج'], ['right', 'بان يمين'], ['up', 'بان لفوق']], val: 'in' },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '720x1280' },
      { k: 'dur', t: 'select', label: 'المدة', opts: [['3', '٣ث'], ['5', '٥ث'], ['8', '٨ث']], val: '5' },
    ],
    async run(ctx) {
      const [W, Hh] = (ctx.opts.size || '720x1280').split('x').map(Number);
      const dur = +ctx.opts.dur || 5;
      const bm = await bitmap(ctx.files.file);
      const mv = ctx.opts.move || 'in';
      const r = await rec(ctx, {
        W, H: Hh, dur, mime: recMime('webm'), label: 'Ken Burns',
        draw: (x, t) => {
          const p = easeInOut(clamp01(t / dur));
          let scale = 1, dx = 0, dy = 0;
          if (mv === 'in') scale = 1.05 + 0.15 * p;
          else if (mv === 'out') scale = 1.2 - 0.15 * p;
          else if (mv === 'right') { scale = 1.15; dx = (p - 0.5) * W * 0.12; }
          else { scale = 1.15; dy = (p - 0.5) * Hh * 0.12; }
          const s = Math.max(W / bm.width, Hh / bm.height) * scale;
          x.fillStyle = '#000'; x.fillRect(0, 0, W, Hh);
          x.drawImage(bm, (W - bm.width * s) / 2 + dx, (Hh - bm.height * s) / 2 + dy, bm.width * s, bm.height * s);
        }
      });
      return { blob: r.blob, name: 'warsha-kenburns.webm', info: { ...r.info, move: mv } };
    }
  });

  /* ٧) تحريك على مسار */
  add({
    id: 'mo-path', cat: 'anim', ar: 'تحريك على مسار', ico: '∿',
    d: 'عنصر (نص أو لوجو) بيتحرك على مسار — دائري أو موجة أو خط.',
    hint: 'بتختار الشكل والسرعة، والعنصر بيلف مع المسار.',
    modes: ['normal'],
    inputs: [
      { k: 'text', t: 'text', label: 'العنصر', val: 'ورشة' },
      { k: 'path', t: 'select', label: 'المسار', opts: [['circle', 'دائري'], ['wave', 'موجة'], ['line', 'خط مستقيم'], ['triangle', 'مثلث']], val: 'circle' },
      { k: 'bg', t: 'color', label: 'الخلفية', val: '#0a0e22' },
      { k: 'dur', t: 'select', label: 'المدة', opts: [['3', '٣ث'], ['5', '٥ث']], val: '3' },
    ],
    async run(ctx) {
      const W = 1080, Hh = 1080;
      const dur = +ctx.opts.dur || 3;
      const path = ctx.opts.path || 'circle';
      const pos = p => {
        if (path === 'circle') { const a = p * Math.PI * 2 - Math.PI / 2; return [W / 2 + Math.cos(a) * W * 0.32, Hh / 2 + Math.sin(a) * Hh * 0.32]; }
        if (path === 'wave') return [W * 0.1 + p * W * 0.8, Hh / 2 + Math.sin(p * Math.PI * 4) * Hh * 0.2];
        if (path === 'triangle') {
          const seg = (p * 3) % 1, k = Math.floor(p * 3) % 3;
          const pts = [[W / 2, Hh * 0.2], [W * 0.85, Hh * 0.8], [W * 0.15, Hh * 0.8]];
          const a = pts[k], b = pts[(k + 1) % 3];
          return [a[0] + (b[0] - a[0]) * seg, a[1] + (b[1] - a[1]) * seg];
        }
        return [W * 0.1 + p * W * 0.8, Hh / 2];
      };
      const r = await rec(ctx, {
        W, H: Hh, dur, mime: recMime('webm'), label: 'مسار',
        draw: (x, t) => {
          x.fillStyle = ctx.opts.bg || '#0a0e22';
          x.fillRect(0, 0, W, Hh);
          // المسار نفسه
          x.strokeStyle = 'rgba(255,255,255,.12)'; x.lineWidth = 3;
          x.beginPath();
          for (let i = 0; i <= 100; i++) { const [px, py] = pos(i / 100); i ? x.lineTo(px, py) : x.moveTo(px, py); }
          x.stroke();
          const [px, py] = pos((t / dur) % 1);
          x.fillStyle = '#2fd07a';
          x.beginPath(); x.arc(px, py, 26, 0, Math.PI * 2); x.fill();
          x.fillStyle = '#fff';
          x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl';
          x.font = `700 ${Math.round(Hh * 0.07)}px Tajawal, Arial, sans-serif`;
          x.fillText(ctx.opts.text || '', px, py - 56);
        }
      });
      return { blob: r.blob, name: 'warsha-path.webm', info: { ...r.info, path } };
    }
  });

  /* ٨) ستوري بورد من سكربت */
  add({
    id: 'mo-storyboard', cat: 'motion', ar: 'ستوري بورد من سكربت', ico: '▤',
    d: 'بيقسّم السكربت لمشاهد ويطلع صورة لكل مشهد في ZIP — جاهزة للتصوير أو المونتاج.',
    hint: 'كل سطر (أو فقرة) = مشهد. الصور بمقاس ٩:١٦ وفيها رقم المشهد والنص.',
    modes: ['normal'],
    inputs: [
      { k: 'text', t: 'textarea', label: 'السكربت (كل سطر مشهد)' },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '720x1280' },
    ],
    async run(ctx) {
      const [W, Hh] = (ctx.opts.size || '720x1280').split('x').map(Number);
      const lines = String(ctx.opts.text || '').split(/\n+/).map(s => s.trim()).filter(Boolean);
      if (!lines.length) throw new Error('اكتب السكربت الأول — كل سطر مشهد.');
      const items = [];
      const c = document.createElement('canvas');
      c.width = W; c.height = Hh;
      const x = c.getContext('2d');
      for (let i = 0; i < lines.length; i++) {
        ctx.progress(0.1 + 0.8 * (i / lines.length), `مشهد ${i + 1}/${lines.length}`);
        x.fillStyle = '#0a0e22'; x.fillRect(0, 0, W, Hh);
        x.fillStyle = '#2fd07a';
        x.font = `800 ${Math.round(Hh * 0.06)}px Tajawal, Arial, sans-serif`;
        x.textAlign = 'right'; x.textBaseline = 'top'; x.direction = 'rtl';
        x.fillText(`مشهد ${i + 1}`, W - W * 0.08, Hh * 0.08);
        x.fillStyle = '#fff';
        x.font = `600 ${Math.round(Hh * 0.045)}px Tajawal, Arial, sans-serif`;
        const ls = wrap(x, lines[i], W * 0.84);
        ls.forEach((ln, k) => x.fillText(ln, W - W * 0.08, Hh * 0.2 + k * Hh * 0.07));
        x.strokeStyle = 'rgba(255,255,255,.15)'; x.lineWidth = 2;
        x.strokeRect(W * 0.06, Hh * 0.12, W * 0.88, Hh * 0.6);
        x.fillStyle = 'rgba(255,255,255,.35)';
        x.font = `400 ${Math.round(Hh * 0.025)}px Tajawal, Arial, sans-serif`;
        x.fillText('ورشة — ستوري بورد', W - W * 0.08, Hh * 0.92);
        const blob = await new Promise(r => c.toBlob(r, 'image/png'));
        items.push({ name: `scene-${String(i + 1).padStart(2, '0')}.png`, bytes: new Uint8Array(await blob.arrayBuffer()) });
      }
      const z = await call('zip.make', { items }, [], ctx.progress);
      return { blob: new Blob([z.buf], { type: 'application/zip' }), name: 'warsha-storyboard.zip', info: { scenes: items.length, bytes: z.info.bytes, size: [W, Hh] } };
    }
  });

  /* ٩) توقيت على الصوت */
  add({
    id: 'mo-beats', cat: 'motion', ar: 'عناصر على دقّات الصوت', ico: '♪',
    d: 'بتحط مقطوعة، والتطبيق بيحسب الدقّات ويطلع كل عنصر (كلمة) بيظهر مع دقّة.',
    hint: 'كشف الدقّات بتحليل الطاقة في الإشارة (onset detection) — مش موديل. المخرج فيديو WebM بالكلمات بقت على الإيقاع.',
    modes: ['normal'],
    inputs: [
      { k: 'audio', t: 'audio', label: 'المقطوعة' },
      { k: 'text', t: 'textarea', label: 'الكلمات (سطر لكل عنصر)' },
      { k: 'bg', t: 'color', label: 'الخلفية', val: '#0a0e22' },
    ],
    async run(ctx) {
      const a = await WH.decodeAudio(ctx.files.audio);
      const mono = a.channels.length > 1 ? (() => {
        const n = a.channels[0].length, m = new Float32Array(n);
        for (const c of a.channels) for (let i = 0; i < n; i++) m[i] += c[i] / a.channels.length;
        return m;
      })() : a.channels[0];
      const words = String(ctx.opts.text || '').split(/\n+/).map(s => s.trim()).filter(Boolean);
      if (!words.length) throw new Error('اكتب الكلمات الأول — كل سطر عنصر.');
      // كشف دقّات: طاقة في نوافذ ٢٠ms + عتبة تفاضلية
      const sr = a.sr, win = Math.round(sr * 0.02);
      const env = [];
      for (let i = 0; i + win < mono.length; i += win) {
        let e = 0;
        for (let j = 0; j < win; j++) e += mono[i + j] * mono[i + j];
        env.push(Math.sqrt(e / win));
      }
      const mean = env.reduce((p, c) => p + c, 0) / env.length;
      const beats = [];
      for (let i = 1; i < env.length; i++) {
        if (env[i] > mean * 1.6 && env[i] > env[i - 1] * 1.4) {
          const t = (i * win) / sr;
          if (!beats.length || t - beats[beats.length - 1] > 0.22) beats.push(t);
        }
      }
      if (beats.length < words.length) {
        // لو الدقّات أقل من الكلمات، نوزّع بالتساوي على المدة
        const step = a.dur / words.length;
        for (let i = 0; i < words.length; i++) beats[i] = i * step;
      }
      const dur = Math.max(2, Math.min(a.dur, beats[words.length - 1] + 1.2));
      const W = 1080, Hh = 1080;
      const r = await rec(ctx, {
        W, H: Hh, dur, mime: recMime('webm'), label: 'على الدقّات',
        draw: (x, t) => {
          x.fillStyle = ctx.opts.bg || '#0a0e22';
          x.fillRect(0, 0, W, Hh);
          let idx = -1;
          for (let i = 0; i < words.length; i++) if (t >= beats[i]) idx = i;
          x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl';
          if (idx >= 0) {
            const since = t - beats[idx];
            const p = clamp01(since / 0.28);
            x.globalAlpha = p;
            x.fillStyle = '#fff';
            const size = fitText(x, words[idx], W * 0.85, Math.round(Hh * 0.14), 'Tajawal, Arial, sans-serif');
            x.save();
            x.translate(W / 2, Hh / 2);
            const s = 0.85 + 0.15 * easeOut(p);
            x.scale(s, s);
            x.fillText(words[idx], 0, 0);
            x.restore();
            x.globalAlpha = 1;
          }
          // مؤشر إيقاع
          const cur = beats.filter(b => b <= t).length;
          x.fillStyle = 'rgba(255,255,255,.2)';
          for (let i = 0; i < words.length; i++) x.fillRect(W * 0.1 + i * (W * 0.8 / words.length), Hh * 0.9, W * 0.8 / words.length - 4, 6);
          x.fillStyle = '#2fd07a';
          for (let i = 0; i < cur; i++) x.fillRect(W * 0.1 + i * (W * 0.8 / words.length), Hh * 0.9, W * 0.8 / words.length - 4, 6);
        }
      });
      return { blob: r.blob, name: 'warsha-beats.webm', info: { ...r.info, beats: beats.length, words: words.length, audioDur: +a.dur.toFixed(2) } };
    }
  });

  T.TOOLS.push(...OUT);
})();
