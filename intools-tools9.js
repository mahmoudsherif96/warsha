/* ================= ورشة — دفعة ٣ (استكمال ٢٥+ لكل قسم) ================= */
(function () {
  'use strict';
  const T = window.WarshaInTools;
  if (!T) return;
  const WH = T.helpers;
  const { recMime, bitmap, call, decodeAudio } = WH;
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
    id: 'mo-progress', cat: 'motion', ar: 'شريط تقدم', ico: '▬',
    d: 'شريط تقدم بيتحرك من صفر لنسبة تختارها، برقم بيتحدّث — لعرض تحميل أو مرحلة.',
    hint: 'النسبة والنص بيتحدّثوا كل فريم، فالشريط بيقف عند النسبة اللي تحددها مش ١٠٠٪ دايماً.',
    inputs: [
      { k: 'label', t: 'text', label: 'النص', val: 'جاري التحميل' },
      { k: 'pct', t: 'range', label: 'النسبة النهائية %', min: 10, max: 100, val: 100, step: 5 },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1080x1080' },
      { k: 'color', t: 'color', label: 'لون الشريط', val: '#2fd07a' },
      { k: 'dur', t: 'select', label: 'المدة', opts: DURS, val: '5' },
    ],
    async run(ctx) {
      const [W, H] = size(ctx); const dur = +ctx.opts.dur || 5;
      const target = (+ctx.opts.pct || 100) / 100;
      const label = ctx.opts.label || '';
      const r = await rec(ctx, {
        W, H, dur, mime: recMime('webm'), label: 'تقدم',
        draw: (x, t) => {
          x.fillStyle = '#0b1020'; x.fillRect(0, 0, W, H);
          const p = easeInOut(cl(t / (dur * 0.85))) * target;
          const bw = W * 0.72, bx = (W - bw) / 2, by = H * 0.52, bh = H * 0.035;
          x.fillStyle = 'rgba(255,255,255,.12)';
          x.fillRect(bx, by, bw, bh);
          x.fillStyle = ctx.opts.color || '#2fd07a';
          x.fillRect(bx, by, bw * p, bh);
          x.direction = 'rtl'; x.textAlign = 'right'; x.textBaseline = 'middle';
          x.font = `700 ${Math.round(W * 0.045)}px ${FONT}`;
          x.fillStyle = '#fff';
          x.fillText(label, bx + bw, by - H * 0.06);
          x.textAlign = 'left';
          x.fillStyle = ctx.opts.color || '#2fd07a';
          x.fillText(Math.round(p * 100) + '%', bx, by + bh + H * 0.05);
        }
      });
      return { blob: r.blob, name: 'warsha-progress.webm', info: { ...r.info, targetPct: Math.round(target * 100) } };
    }
  });

  add({
    id: 'mo-neon', cat: 'motion', ar: 'نص نيون', ico: '✳',
    d: 'نص بإضاءة نيون بتنور وتطفي — مناسب لاسم أو عنوان ليلي.',
    hint: 'التوهج بيتعمل بظل نص ملوّن متكرر على الكانفس، ومفيش أي فلتر خارجي.',
    inputs: [
      { k: 'text', t: 'text', label: 'النص', val: 'ورشة' },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '720x1280' },
      { k: 'color', t: 'color', label: 'لون النيون', val: '#ff2d95' },
      { k: 'dur', t: 'select', label: 'المدة', opts: DURS, val: '5' },
    ],
    async run(ctx) {
      const [W, H] = size(ctx); const dur = +ctx.opts.dur || 5;
      const text = ctx.opts.text || 'ورشة';
      const r = await rec(ctx, {
        W, H, dur, mime: recMime('webm'), label: 'نيون',
        draw: (x, t) => {
          x.fillStyle = '#06060c'; x.fillRect(0, 0, W, H);
          x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'middle';
          const fs = fit(x, text, W * 0.86, Math.round(W * 0.16), FONT);
          x.font = `900 ${fs}px ${FONT}`;
          const flick = 0.75 + 0.25 * Math.sin(t * 9) * Math.sin(t * 3.1);
          const col = ctx.opts.color || '#ff2d95';
          for (let i = 6; i >= 1; i--) {
            x.shadowColor = col; x.shadowBlur = fs * 0.16 * i * flick;
            x.fillStyle = col;
            x.globalAlpha = 0.16;
            x.fillText(text, W / 2, H / 2);
          }
          x.globalAlpha = 1; x.shadowBlur = fs * 0.08; x.shadowColor = '#fff';
          x.fillStyle = '#fff';
          x.fillText(text, W / 2, H / 2);
          x.shadowBlur = 0;
        }
      });
      return { blob: r.blob, name: 'warsha-neon.webm', info: { ...r.info, text } };
    }
  });

  add({
    id: 'mo-grid', cat: 'motion', ar: 'شبكة متحركة', ico: '▦',
    d: 'خلفية شبكة بتتحرك بالمنظور — تصلح كخلفية لعنوان تقني.',
    hint: 'الخطوط بترسم بإزاحة مستمرة، فالحركة سلسة من غير أي صور.',
    inputs: [
      { k: 'text', t: 'text', label: 'نص فوق الشبكة', val: 'ورشة' },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1280x720' },
      { k: 'color', t: 'color', label: 'لون الشبكة', val: '#6f8cff' },
      { k: 'dur', t: 'select', label: 'المدة', opts: DURS, val: '5' },
    ],
    async run(ctx) {
      const [W, H] = size(ctx); const dur = +ctx.opts.dur || 5;
      const r = await rec(ctx, {
        W, H, dur, mime: recMime('webm'), label: 'شبكة',
        draw: (x, t) => {
          x.fillStyle = '#05070f'; x.fillRect(0, 0, W, H);
          const step = W / 14, off = (t * step * 0.6) % step;
          x.strokeStyle = ctx.opts.color || '#6f8cff';
          x.globalAlpha = 0.22; x.lineWidth = 1.5;
          for (let gx = -step; gx < W + step; gx += step) {
            x.beginPath(); x.moveTo(gx + off, 0); x.lineTo(gx + off, H); x.stroke();
          }
          for (let gy = -step; gy < H + step; gy += step) {
            x.beginPath(); x.moveTo(0, gy + off); x.lineTo(W, gy + off); x.stroke();
          }
          x.globalAlpha = 1;
          x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'middle';
          const fs = fit(x, ctx.opts.text || 'ورشة', W * 0.8, Math.round(W * 0.12), FONT);
          x.font = `900 ${fs}px ${FONT}`;
          x.fillStyle = 'rgba(5,7,15,.75)';
          x.fillRect(W * 0.08, H / 2 - fs * 0.7, W * 0.84, fs * 1.4);
          x.fillStyle = '#fff';
          x.fillText(ctx.opts.text || 'ورشة', W / 2, H / 2);
        }
      });
      return { blob: r.blob, name: 'warsha-grid.webm', info: { ...r.info } };
    }
  });

  add({
    id: 'mo-badge', cat: 'motion', ar: 'شارة متحركة', ico: '◉',
    d: 'دايرة بلون ونص جوّاها بتلف وتظهر — شارة «جديد» أو خصم.',
    hint: 'الدوران والنص بيتحسبوا من مدة الفيديو، فالناتج ثابت كل مرة.',
    inputs: [
      { k: 'text', t: 'text', label: 'نص الشارة', val: 'جديد' },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1080x1080' },
      { k: 'color', t: 'color', label: 'اللون', val: '#ffd54a' },
      { k: 'dur', t: 'select', label: 'المدة', opts: DURS, val: '3' },
    ],
    async run(ctx) {
      const [W, H] = size(ctx); const dur = +ctx.opts.dur || 3;
      const r = await rec(ctx, {
        W, H, dur, mime: recMime('webm'), label: 'شارة',
        draw: (x, t) => {
          x.fillStyle = '#0b1020'; x.fillRect(0, 0, W, H);
          const p = easeOut(cl(t / 0.7));
          const rad = Math.min(W, H) * 0.28 * p;
          x.save(); x.translate(W / 2, H / 2); x.rotate((t / dur) * Math.PI * 0.5);
          x.fillStyle = ctx.opts.color || '#ffd54a';
          x.beginPath(); x.arc(0, 0, rad, 0, 6.283); x.fill();
          x.restore();
          x.save(); x.translate(W / 2, H / 2);
          x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'middle';
          const fs = fit(x, ctx.opts.text || 'جديد', rad * 1.6, Math.round(rad * 0.5), FONT);
          x.font = `900 ${fs}px ${FONT}`;
          x.fillStyle = '#0b1020';
          x.fillText(ctx.opts.text || 'جديد', 0, 0);
          x.restore();
        }
      });
      return { blob: r.blob, name: 'warsha-badge.webm', info: { ...r.info } };
    }
  });

  add({
    id: 'mo-slide-words', cat: 'motion', ar: 'كلمات بتتبدل', ico: '⇄',
    d: 'كلمة بتتبدل بكلمة تانية في نفس الجملة — لعنوان متغير.',
    hint: 'كل كلمة بتظهر بنفس مكانها، فمفيش اهتزاز في الجملة الثابتة.',
    inputs: [
      { k: 'pre', t: 'text', label: 'النص الثابت قبل', val: 'كل حاجة بقت' },
      { k: 'words', t: 'text', label: 'الكلمات (فاصلة)', val: 'أسهل,أسرع,جوّه التطبيق' },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1080x1080' },
      { k: 'color', t: 'color', label: 'لون الكلمة', val: '#2fd07a' },
      { k: 'dur', t: 'select', label: 'المدة', opts: DURS, val: '5' },
    ],
    async run(ctx) {
      const [W, H] = size(ctx); const dur = +ctx.opts.dur || 5;
      const words = String(ctx.opts.words || 'أسهل').split(/[,،]/).map(s => s.trim()).filter(Boolean);
      const per = dur / Math.max(1, words.length);
      const r = await rec(ctx, {
        W, H, dur, mime: recMime('webm'), label: 'كلمات',
        draw: (x, t) => {
          x.fillStyle = '#0b1020'; x.fillRect(0, 0, W, H);
          x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'middle';
          const fs = Math.round(W * 0.08);
          const idx = Math.min(words.length - 1, Math.floor(t / per));
          const p = cl((t - idx * per) / Math.min(0.5, per * 0.5));
          x.font = `800 ${fs}px ${FONT}`;
          x.fillStyle = '#fff';
          x.fillText(ctx.opts.pre || '', W / 2, H / 2 - fs * 0.9);
          x.globalAlpha = p;
          x.fillStyle = ctx.opts.color || '#2fd07a';
          const wf = fit(x, words[idx] || '', W * 0.86, fs, FONT);
          x.font = `900 ${wf}px ${FONT}`;
          x.fillText(words[idx] || '', W / 2, H / 2 + fs * 0.2 + (1 - easeOut(p)) * fs * 0.4);
          x.globalAlpha = 1;
        }
      });
      return { blob: r.blob, name: 'warsha-words.webm', info: { ...r.info, words: words.length } };
    }
  });

  add({
    id: 'mo-testimonial', cat: 'motion', ar: 'كارت رأي عميل', ico: '❝',
    d: 'كارت فيه صورة صغيرة واسم ورأي، بيظهر بالتدريج — لعرض تقييم.',
    hint: 'الصورة بتتقص دايرة تلقائي، والرأي بيتلفّ سطور لو طويل.',
    inputs: [
      { k: 'file', t: 'image', label: 'صورة الشخص' },
      { k: 'name', t: 'text', label: 'الاسم', val: 'عميل' },
      { k: 'text', t: 'textarea', label: 'الرأي', val: 'خلصت شغلي في دقايق من غير ما أفتح أي برنامج.' },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1080x1080' },
      { k: 'dur', t: 'select', label: 'المدة', opts: DURS, val: '5' },
    ],
    async run(ctx) {
      const [W, H] = size(ctx); const dur = +ctx.opts.dur || 5;
      const bm = await bitmap(ctx.files.file);
      const r = await rec(ctx, {
        W, H, dur, mime: recMime('webm'), label: 'رأي',
        draw: (x, t) => {
          x.fillStyle = '#0e1428'; x.fillRect(0, 0, W, H);
          const p = easeOut(cl(t / 1));
          const rad = W * 0.11 * p;
          x.save();
          x.beginPath(); x.arc(W / 2, H * 0.3, rad, 0, 6.283); x.clip();
          const s = Math.max(rad * 2 / bm.width, rad * 2 / bm.height);
          x.drawImage(bm, W / 2 - bm.width * s / 2, H * 0.3 - bm.height * s / 2, bm.width * s, bm.height * s);
          x.restore();
          x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'middle';
          x.globalAlpha = p;
          x.font = `800 ${Math.round(W * 0.045)}px ${FONT}`;
          x.fillStyle = '#2fd07a';
          x.fillText(ctx.opts.name || '', W / 2, H * 0.47);
          const fs = Math.round(W * 0.042);
          x.font = `600 ${fs}px ${FONT}`;
          x.fillStyle = '#eef2ff';
          const words = String(ctx.opts.text || '').split(/\s+/);
          const lines = []; let line = '';
          for (const w of words) {
            const tt = line ? line + ' ' + w : w;
            if (x.measureText(tt).width > W * 0.8 && line) { lines.push(line); line = w; } else line = tt;
          }
          if (line) lines.push(line);
          lines.slice(0, 5).forEach((ln, i) => x.fillText(ln, W / 2, H * 0.58 + i * fs * 1.5));
          x.globalAlpha = 1;
        }
      });
      return { blob: r.blob, name: 'warsha-testimonial.webm', info: { ...r.info } };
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
        const pre = extra.prep ? await extra.prep(ctx) : null;
        const r = await rec(ctx, {
          W, H, dur, mime: recMime('webm'), label: ar,
          draw: (x, t) => extra.draw(x, t, { W, H, dur, bm, pre, ctx, cl, easeInOut, easeOut })
        });
        return { blob: r.blob, name: 'warsha-' + id.replace('an-', '') + '.webm', info: { ...r.info } };
      }
    });
  };

  animBase('an-orbit', 'مسار دائري', 'الصورة بتلف في دايرة حول مركز الكادر.', 'المسار بيتحسب برياضة بسيطة، والحركة كاملة على مدة الفيديو.',
    { ico: '◌',
      draw: (x, t, o) => {
        x.fillStyle = '#0b1020'; x.fillRect(0, 0, o.W, o.H);
        const k = Math.min(o.W / o.bm.width, o.H / o.bm.height) * 0.45;
        const rad = Math.min(o.W, o.H) * 0.2;
        const a = (t / o.dur) * Math.PI * 2;
        x.drawImage(o.bm, o.W / 2 + Math.cos(a) * rad - o.bm.width * k / 2, o.H / 2 + Math.sin(a) * rad - o.bm.height * k / 2, o.bm.width * k, o.bm.height * k);
      } });

  animBase('an-breathe', 'تنفّس', 'الصورة بتكبر وتصغر ببطء مع تغيّر بسيط في الشفافية.', 'الحركة أهدى من النبض — مناسبة لصورة خلفية أو شاشة انتظار.',
    { ico: '◯',
      draw: (x, t, o) => {
        x.fillStyle = '#0b1020'; x.fillRect(0, 0, o.W, o.H);
        const k = Math.min(o.W / o.bm.width, o.H / o.bm.height) * 0.85;
        const s = 1 + Math.sin(t / o.dur * Math.PI * 2) * 0.04;
        x.globalAlpha = 0.9 + 0.1 * Math.cos(t / o.dur * Math.PI * 2);
        x.save(); x.translate(o.W / 2, o.H / 2); x.scale(s, s);
        x.drawImage(o.bm, -o.bm.width * k / 2, -o.bm.height * k / 2, o.bm.width * k, o.bm.height * k);
        x.restore(); x.globalAlpha = 1;
      } });

  animBase('an-split', 'انقسام وتباعد', 'الصورة بتتقسم نصين والاتنين بيبعدوا عن بعض.', 'الانقسام بيحصل بقص الكانفس لنصين، فمفيش أي تشويه في الصورة.',
    { ico: '⫼', inputs: [{ k: 'gap', t: 'range', label: 'المسافة %', min: 4, max: 40, val: 18, step: 2 }],
      draw: (x, t, o) => {
        x.fillStyle = '#0b1020'; x.fillRect(0, 0, o.W, o.H);
        const k = Math.min(o.W / o.bm.width, o.H / o.bm.height) * 0.9;
        const w = o.bm.width * k, h = o.bm.height * k;
        const p = o.easeInOut(o.cl(t / o.dur));
        const gap = o.W * ((+o.ctx.opts.gap || 18) / 100) * p;
        const cx = (o.W - w) / 2, cy = (o.H - h) / 2;
        x.save(); x.beginPath(); x.rect(0, 0, o.W / 2, o.H); x.clip();
        x.drawImage(o.bm, cx - gap, cy, w, h); x.restore();
        x.save(); x.beginPath(); x.rect(o.W / 2, 0, o.W / 2, o.H); x.clip();
        x.drawImage(o.bm, cx + gap, cy, w, h); x.restore();
      } });

  animBase('an-reveal', 'كشف بدائرة', 'الصورة بتتكشف من النص بدايرة بتكبر.', 'القص دايرة متوسّعة على الكانفس، والصورة الأصلية ما بتتغيّرش.',
    { ico: '◉',
      draw: (x, t, o) => {
        x.fillStyle = '#0b1020'; x.fillRect(0, 0, o.W, o.H);
        const k = Math.min(o.W / o.bm.width, o.H / o.bm.height) * 0.9;
        const w = o.bm.width * k, h = o.bm.height * k;
        const p = o.easeOut(o.cl(t / (o.dur * 0.75)));
        x.save();
        x.beginPath(); x.arc(o.W / 2, o.H / 2, Math.max(1, p * Math.hypot(o.W, o.H) / 2), 0, 6.283); x.clip();
        x.drawImage(o.bm, (o.W - w) / 2, (o.H - h) / 2, w, h);
        x.restore();
      } });

  animBase('an-tilt', 'ميل 3D', 'الصورة بتميل كأنها كارت في الفراغ وترجع تعدّل.', 'الميل بيتعمل بتحويل مصفوفة على الكانفس (skew + scale)، مش تأثير جاهز.',
    { ico: '◪',
      draw: (x, t, o) => {
        x.fillStyle = '#0b1020'; x.fillRect(0, 0, o.W, o.H);
        const k = Math.min(o.W / o.bm.width, o.H / o.bm.height) * 0.8;
        const p = Math.sin(o.cl(t / o.dur) * Math.PI);
        x.save(); x.translate(o.W / 2, o.H / 2);
        x.transform(1, p * 0.18, p * -0.14, 1, 0, 0);
        x.drawImage(o.bm, -o.bm.width * k / 2, -o.bm.height * k / 2, o.bm.width * k, o.bm.height * k);
        x.restore();
      } });

  animBase('an-flash', 'وميض', 'وميض أبيض سريع في الأول وبعدها الصورة تثبت.', 'الوميض بيتحسب من زمن الفيديو، وبينتهي تمامًا بعد أول ثانية.',
    { ico: '✷',
      draw: (x, t, o) => {
        x.fillStyle = '#0b1020'; x.fillRect(0, 0, o.W, o.H);
        const k = Math.min(o.W / o.bm.width, o.H / o.bm.height) * 0.9;
        x.drawImage(o.bm, (o.W - o.bm.width * k) / 2, (o.H - o.bm.height * k) / 2, o.bm.width * k, o.bm.height * k);
        const a = Math.max(0, 1 - t / 0.45);
        if (a > 0) { x.fillStyle = `rgba(255,255,255,${a})`; x.fillRect(0, 0, o.W, o.H); }
      } });

  animBase('an-scroll', 'سكرول على صورة طويلة', 'الصورة الطويلة بتتحرك لفوق زي سكرول شاشة.', 'الحركة بتغطي طول الصورة على مدة الفيديو، فمفيش جزء بيتقص.',
    { ico: '↕',
      draw: (x, t, o) => {
        x.fillStyle = '#0b1020'; x.fillRect(0, 0, o.W, o.H);
        const k = o.W / o.bm.width;
        const h = o.bm.height * k;
        const maxShift = Math.max(0, h - o.H);
        const p = o.cl(t / o.dur);
        x.drawImage(o.bm, 0, -maxShift * p, o.W, h);
      } });

  animBase('an-hue', 'تدوير الألوان', 'ألوان الصورة بتلف على عجلة الألوان بالتدريج.', 'التدوير بيتعمل بفلتر hue-rotate على الكانفس — تأثير حقيقي على البكسل.',
    { ico: '◐', inputs: [{ k: 'turns', t: 'range', label: 'عدد اللفّات', min: 1, max: 3, val: 1, step: 1 }],
      draw: (x, t, o) => {
        x.fillStyle = '#0b1020'; x.fillRect(0, 0, o.W, o.H);
        const k = Math.min(o.W / o.bm.width, o.H / o.bm.height) * 0.9;
        x.save();
        x.filter = `hue-rotate(${(t / o.dur) * 360 * (+o.ctx.opts.turns || 1)}deg)`;
        x.drawImage(o.bm, (o.W - o.bm.width * k) / 2, (o.H - o.bm.height * k) / 2, o.bm.width * k, o.bm.height * k);
        x.restore();
      } });

  /* ---------- صوت: استكمال ---------- */
  async function outWav2(channels, sr, name, extra) {
    const r = await call('aud.wav', { channels, sr }, channels.map(c => c.buffer));
    return { blob: new Blob([r.buf], { type: 'audio/wav' }), name, info: { ...r.info, ...(extra || {}) } };
  }
  const peakOf2 = ch => { let p = 0; for (const c of ch) for (let i = 0; i < c.length; i++) { const v = Math.abs(c[i]); if (v > p) p = v; } return p; };
  function rmsOf2(ch) { let s = 0, n = 0; for (const c of ch) for (let i = 0; i < c.length; i++) { s += c[i] * c[i]; n++; } return Math.sqrt(s / Math.max(1, n)); }

  add({
    id: 'aud-gate', cat: 'audio', ar: 'بوابة ضوضاء', ico: '⊘',
    d: 'بيخفّي الضوضاء الخفيفة بين الكلام (بوابة طيفية) — أنضف من الفلتر العادي.',
    hint: 'البوابة بتشتغل على الطيف، فبتشيل الهسيس مع الحفاظ على الكلام — قوة عالية ممكن تشيل تفاصيل خفيفة.',
    inputs: [
      { k: 'file', t: 'audio', label: 'الملف' },
      { k: 'strength', t: 'range', label: 'القوة', min: 10, max: 90, val: 55, step: 5 },
      { k: 'floor', t: 'range', label: 'أقصى خفض dB', min: -80, max: -20, val: -55, step: 5 },
    ],
    async run(ctx) {
      const a = await decodeAudio(ctx.files.file);
      const r = await call('aud.process', {
        channels: a.channels, sr: a.sr,
        ops: { gate: { strength: (+ctx.opts.strength || 55) / 100, floorDb: +ctx.opts.floor || -55 } }
      }, a.channels.map(c => c.buffer), ctx.progress);
      return outWav2((() => {
        const f = new Float32Array(r.buf), per = f.length / (r.info.ch || 1), chs = [];
        for (let c = 0; c < (r.info.ch || 1); c++) chs.push(f.subarray(c * per, (c + 1) * per));
        return chs;
      })(), r.info.sr, 'warsha-gate.wav', { dur: r.info.dur });
    }
  });

  add({
    id: 'aud-loudness', cat: 'audio', ar: 'تقرير جهارة الصوت', ico: '📊',
    d: 'بيقرا الملف ويقول لك أعلى نقطة ومتوسط الجهارة وعدد مرات القص — تقرير نصي.',
    hint: 'القياس على العينات الفعلية (Peak وRMS)؛ ده تقرير مش تعديل — لو عايز تظبط استخدم «تطبيع ورفع الصوت».',
    inputs: [
      { k: 'file', t: 'audio', label: 'الملف' },
    ],
    async run(ctx) {
      const a = await decodeAudio(ctx.files.file);
      const pk = peakOf2(a.channels), rms = rmsOf2(a.channels);
      let clipped = 0;
      for (const c of a.channels) for (let i = 0; i < c.length; i++) if (Math.abs(c[i]) >= 0.999) clipped++;
      const db = v => (20 * Math.log10(Math.max(1e-9, v))).toFixed(1);
      const body = [
        'تقرير جهارة — ورشة',
        'المدة: ' + a.dur.toFixed(2) + ' ث',
        'عدد القنوات: ' + a.channels.length,
        'معدل العينات: ' + a.sr + ' Hz',
        'أعلى نقطة: ' + db(pk) + ' dBFS',
        'متوسط (RMS): ' + db(rms) + ' dBFS',
        'عينات مقصوصة: ' + clipped,
        'الحكم: ' + (pk > 0.999 ? 'فيه قص — يحتاج خفض' : rms < 0.02 ? 'الصوت واطي — يحتاج رفع' : 'المستوى معقول'),
      ].join('\n');
      return { blob: new Blob([body], { type: 'text/plain;charset=utf-8' }), name: 'warsha-loudness.txt', info: { peakDb: +db(pk), rmsDb: +db(rms), clipped } };
    }
  });

  add({
    id: 'aud-stretch', cat: 'audio', ar: 'سرعة بدون تغيير النغمة', ico: '⏩',
    d: 'بيبطّأ أو بيسرّع المدة والنغمة تفضل زي ما هي — عكس تغيير النغمة.',
    hint: 'Time-stretch بطريقة granular overlap-add: المدة تتغير والنغمة ثابتة، مع اهتزاز بسيط في النسب الكبيرة.',
    inputs: [
      { k: 'file', t: 'audio', label: 'الملف' },
      { k: 'speed', t: 'range', label: 'السرعة %', min: 50, max: 200, val: 125, step: 5 },
      { k: 'grain', t: 'range', label: 'حجم الحبيبة (ms)', min: 30, max: 120, val: 60, step: 5 },
    ],
    async run(ctx) {
      const a = await decodeAudio(ctx.files.file);
      const sr = a.sr;
      const speed = (+ctx.opts.speed || 125) / 100;
      const grain = Math.max(256, Math.round((+ctx.opts.grain || 60) / 1000 * sr));
      const hop = Math.round(grain / 2);
      const outLen = Math.max(grain, Math.round(a.channels[0].length / speed));
      const out = a.channels.map(() => new Float32Array(outLen));
      const win = new Float32Array(grain);
      for (let i = 0; i < grain; i++) win[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (grain - 1));
      for (let pos = 0; pos + grain < outLen; pos += hop) {
        const rp = Math.floor(pos * speed);
        for (let c = 0; c < a.channels.length; c++) {
          const src = a.channels[c], dst = out[c];
          for (let i = 0; i < grain; i++) {
            const s = src[rp + i];
            if (s !== undefined) dst[pos + i] += s * win[i];
          }
        }
        if (pos % (hop * 40) === 0) ctx.progress(0.1 + 0.8 * (pos / outLen), 'تمديد');
      }
      const pk = peakOf2(out);
      if (pk > 0.98) for (const c of out) for (let i = 0; i < c.length; i++) c[i] *= 0.98 / pk;
      return outWav2(out, sr, 'warsha-stretch.wav', { speed: Math.round(speed * 100), dur: outLen / sr });
    }
  });

  add({
    id: 'aud-silences', cat: 'audio', ar: 'كشف فترات الصمت', ico: '␣',
    d: 'بيطلّع جدول بفترات الصمت في الملف (من/ل/الطول) عشان تقصّها أو تحطّ عليها عناوين.',
    hint: 'الكشف بعتبة dB تختارها؛ الناتج CSV يفتح في أي جدول.',
    inputs: [
      { k: 'file', t: 'audio', label: 'الملف' },
      { k: 'threshold', t: 'range', label: 'عتبة الصمت dB', min: -60, max: -20, val: -40, step: 1 },
      { k: 'minLen', t: 'range', label: 'أقل طول فترة (ث)', min: 0.2, max: 5, val: 0.5, step: 0.1 },
    ],
    async run(ctx) {
      const a = await decodeAudio(ctx.files.file);
      const sr = a.sr, thr = Math.pow(10, (+ctx.opts.threshold || -40) / 20);
      const minLen = Math.max(0.05, +ctx.opts.minLen || 0.5);
      const n = a.channels[0].length;
      const rows = [['start_sec', 'end_sec', 'length_sec']];
      let start = -1;
      for (let i = 0; i < n; i++) {
        let mx = 0;
        for (const c of a.channels) { const v = Math.abs(c[i]); if (v > mx) mx = v; }
        const quiet = mx <= thr;
        if (quiet && start < 0) start = i;
        if (!quiet && start >= 0) {
          const len = (i - start) / sr;
          if (len >= minLen) rows.push([(start / sr).toFixed(2), (i / sr).toFixed(2), len.toFixed(2)]);
          start = -1;
        }
        if (i % 48000 === 0) ctx.progress(0.1 + 0.8 * (i / n), 'فحص');
      }
      if (start >= 0) {
        const len = (n - start) / sr;
        if (len >= minLen) rows.push([(start / sr).toFixed(2), (n / sr).toFixed(2), len.toFixed(2)]);
      }
      const csv = rows.map(r => r.join(',')).join('\n');
      return { blob: new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }), name: 'warsha-silences.csv', info: { periods: rows.length - 1 } };
    }
  });

  add({
    id: 'aud-spectrum', cat: 'audio', ar: 'صورة الطيف الترددي', ico: '▥',
    d: 'بيرسم طاقة الترددات (باس/وسط/تريبل) كأعمدة — تشوف نوع الصوت بالعين.',
    hint: 'الحساب بيركّز على ٢٤ نطاق ترددي من العينات، والرسم PNG جاهز للاستخدام.',
    inputs: [
      { k: 'file', t: 'audio', label: 'الملف' },
      { k: 'w', t: 'select', label: 'العرض', opts: [['1200', '١٢٠٠px'], ['1920', '١٩٢٠px']], val: '1200' },
    ],
    async run(ctx) {
      const a = await decodeAudio(ctx.files.file);
      const bands = 24, W = +ctx.opts.w || 1200, H = Math.round(W * 0.4);
      const win = 2048;
      const energies = new Float64Array(bands);
      const mono = new Float32Array(a.channels[0].length);
      for (const c of a.channels) for (let i = 0; i < c.length; i++) mono[i] += c[i] / a.channels.length;
      const frames = Math.min(400, Math.floor(mono.length / win));
      for (let f = 0; f < frames; f++) {
        const off = Math.floor(f * (mono.length - win) / Math.max(1, frames - 1));
        for (let b = 0; b < bands; b++) {
          const freq = 60 * Math.pow(18000 / 60, b / (bands - 1));
          const k = 2 * Math.PI * freq / a.sr;
          let re = 0, im = 0;
          for (let i = 0; i < win; i++) {
            const w = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (win - 1));
            const v = mono[off + i] * w;
            re += v * Math.cos(k * i);
            im -= v * Math.sin(k * i);
          }
          energies[b] += Math.sqrt(re * re + im * im);
        }
        if (f % 40 === 0) ctx.progress(0.1 + 0.7 * (f / frames), 'تحليل');
      }
      const maxE = Math.max(...energies) || 1;
      const c = document.createElement('canvas'); c.width = W; c.height = H;
      const x = c.getContext('2d');
      x.fillStyle = '#0b1020'; x.fillRect(0, 0, W, H);
      const bw = W / bands;
      for (let b = 0; b < bands; b++) {
        const h = (energies[b] / maxE) * H * 0.85;
        const g = x.createLinearGradient(0, H - h, 0, H);
        g.addColorStop(0, '#2fd07a'); g.addColorStop(1, '#6f8cff');
        x.fillStyle = g;
        x.fillRect(b * bw + 2, H - h, bw - 4, h);
      }
      x.fillStyle = 'rgba(255,255,255,.5)';
      x.font = `${Math.round(W * 0.014)}px Tajawal, Arial`;
      x.fillText('60Hz', 4, H - 4);
      x.fillText('18kHz', W - 60, H - 4);
      const blob = await new Promise(r => c.toBlob(r, 'image/png'));
      return { blob, name: 'warsha-spectrum.png', info: { w: W, h: H, bands, dur: a.dur } };
    }
  });

  /* نص من PDF رقمي — قراءة طبقة النص (مش OCR) */
  /* نص من PDF رقمي — قراءة طبقة النص (مش OCR) */
  add({
    id: 'pdf-text', cat: 'editing', ar: 'نص من PDF رقمي', ico: 'Ⓣ',
    d: 'بيقرا طبقة النص اللي جوّه PDF رقمي (مش صورة) ويطلّع النص كملف — من غير أي موديل.',
    hint: 'ده مش OCR: بيشتغل على PDF اللي نصه طبقة نص حقيقية (من وورد أو جوجل دوكس أو كروم). PDF اللي جواه صور بس مش هيدّي نص، والأداة بتقول كده. محرّك القراءة pdf.js مستضاف جوّه التطبيق (lib/) وبيتحمّل أول مرة بس، وبعدها بيشتغل أوفلاين. ملاحظة صريحة: في بعض ملفات PDF النقطة أو الفاصلة في آخر السطر ممكن تطلع في نص السطر — النص نفسه مقروء، وده قيد في ترتيب الاتجاه مش في الحروف.',
    inputs: [
      { k: 'file', t: 'file', label: 'ملف PDF' },
      { k: 'sep', t: 'select', label: 'فاصل الصفحات', opts: [['1', 'سطر --- صفحة ---'], ['0', 'من غير فاصل']], val: '1' },
    ],
    async run(ctx) {
      const file = ctx.files.file;
      if (!file) throw new Error('اختار ملف PDF الأول.');
      const buf = new Uint8Array(await file.arrayBuffer());
      if (String.fromCharCode(buf[0], buf[1], buf[2], buf[3], buf[4]) !== '%PDF-') throw new Error('الملف ده مش PDF.');
      const loadEngine = () => new Promise((res, rej) => {
        if (window.pdfjsLib) return res(window.pdfjsLib);
        const sc = document.createElement('script');
        sc.src = 'lib/pdf.min.js?v=1';
        sc.onload = () => {
          if (!window.pdfjsLib) return rej(new Error('محرّك قراءة PDF مفتحش.'));
          try { window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'lib/pdf.worker.min.js?v=1'; } catch (e) {}
          res(window.pdfjsLib);
        };
        sc.onerror = () => rej(new Error('محرّك قراءة PDF مش موجود في التطبيق (lib/pdf.min.js).'));
        document.head.appendChild(sc);
      });
      const pdfjs = await loadEngine();
      ctx.progress(0.1, 'فتح الملف');
      const doc = await pdfjs.getDocument({ data: buf, isEvalSupported: false }).promise;
      const pages = [];
      for (let i = 1; i <= doc.numPages; i++) {
        const page = await doc.getPage(i);
        const tc = await page.getTextContent();
        // pdf.js بيرجّع القطع بترتيب بصري (من الشمال)، وكل قطعة جواها بترتيب منطقي.
        // فالعلاج: نجمع القطع في سطور، ولو السطر عربي نرتب القطع من اليمين للشمال،
        // وبعد كده نطبّع أشكال الحروف التقديمية (U+FE70–U+FEFF) لحروفها الأساسية.
        const lines = new Map();
        for (const it of tc.items) {
          const y = Math.round((it.transform && it.transform[5]) || 0);
          const x = (it.transform && it.transform[4]) || 0;
          if (!lines.has(y)) lines.set(y, []);
          lines.get(y).push({ x, str: it.str || '' });
        }
        const norm = (t) => (t.normalize ? t.normalize('NFKC') : t);
        const pageLines = [];
        for (const [y, items] of lines) {
          items.sort((a, b) => a.x - b.x);
          const joined = items.map(i => i.str).join('');
          const isRtl = /[\u0600-\u06FF\uFE70-\uFEFF]/.test(joined);
          let ordered;
          if (!isRtl) ordered = items.map(i => i.str).join('');
          else {
            const AR = new RegExp('[' + String.fromCharCode(0x600) + '-' + String.fromCharCode(0x6FF) + String.fromCharCode(0xFE70) + '-' + String.fromCharCode(0xFEFF) + ']');
            const AL = /[A-Za-z0-9]/;
            const seq = items.map(i => ({ str: i.str, dir: i.dir || (AR.test(i.str) ? 'rtl' : (AL.test(i.str) ? 'ltr' : 'n')) }));
            const neutral = t2 => !AR.test(t2) && !AL.test(t2);
            const runs = [];
            let i2 = 0;
            while (i2 < seq.length) {
              if (seq[i2].dir === 'rtl') {
                let j = i2;
                while (j < seq.length && (seq[j].dir === 'rtl' || neutral(seq[j].str))) j++;
                runs.push(seq.slice(i2, j).reverse());
                i2 = j;
              } else if (seq[i2].dir === 'ltr') {
                let j = i2;
                while (j < seq.length && (seq[j].dir === 'ltr' || neutral(seq[j].str))) j++;
                runs.push(seq.slice(i2, j));
                i2 = j;
              } else {
                runs.push([seq[i2]]);
                i2++;
              }
            }
            ordered = runs.map(run => run.map(o => o.str).join('')).join('');
            const arChar = '[' + String.fromCharCode(0x600) + '-' + String.fromCharCode(0x6FF) + ']';
            ordered = ordered.replace(new RegExp('(' + arChar + ')([A-Za-z0-9])', 'g'), '$1 $2')
                             .replace(new RegExp('([A-Za-z0-9])(' + arChar + ')', 'g'), '$1 $2');
            const isP = ch => '.,:;!?'.indexOf(ch) >= 0 || ch === String.fromCharCode(0x60C) || ch === String.fromCharCode(0x61B);
            const first = ordered.charAt(0);
            const trimmed = ordered.trimEnd();
            const lastCh = trimmed.charAt(trimmed.length - 1);
            if (isP(first) && !isP(lastCh)) ordered = ordered.slice(1).trimStart() + first;
          }
          let t = norm(ordered).replace(/[\u200e\u200f\u202a-\u202e]/g, '');
          t = t.replace(/\s+/g, ' ').trim();
          if (!isRtl) t = t.replace(/^([.,:;!?]+)\s*/, '') + (t.match(/^([.,:;!?]+)/) ? t.match(/^([.,:;!?]+)/)[1] : '');
          if (t) pageLines.push({ y, t });
        }
        pageLines.sort((a, b) => b.y - a.y);
        const merged = [];
        for (const l of pageLines) {
          const onlyMarks = /^[\u064b-\u0652\u0670\u06d6-\u06ed\s]+$/.test(l.t);
          if (onlyMarks && merged.length) merged[merged.length - 1].t += l.t;
          else if (merged.length && Math.abs(merged[merged.length - 1].y - l.y) <= 3) merged[merged.length - 1].t += ' ' + l.t;
          else merged.push({ y: l.y, t: l.t });
        }
        const clean = merged.map(l => l.t.replace(/[\u064b-\u0652\u0670]/g, '').replace(/\s+/g, ' ').trim()).filter(Boolean).join('\n');
        if (clean) pages.push(clean);
        ctx.progress(0.1 + 0.85 * (i / doc.numPages), 'صفحة ' + i + '/' + doc.numPages);
      }
      if (!pages.length) throw new Error('الملف ده صور مش نص — مفيش فيه طبقة نص، فمحتاج OCR (أداة «استخراج نص بصورة» بموديل) مش قراءة نص.');
      const body = ctx.opts.sep === '1'
        ? pages.map((t, i) => '--- صفحة ' + (i + 1) + ' ---\n' + t).join('\n\n')
        : pages.join('\n\n');
      return {
        blob: new Blob([body], { type: 'text/plain;charset=utf-8' }),
        name: 'warsha-pdf-text.txt',
        info: { pagesWithText: pages.length, totalPages: doc.numPages, chars: body.length }
      };
    }
  });


  T.TOOLS.push(...OUT);

})();
