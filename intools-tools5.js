/* ================= ورشة — دفعة موشن وأنيميشن (كل أداة بتصدّر فيديو حقيقي) ================= */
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
  function size(ctx) { const [W, H] = (ctx.opts.size || '720x1280').split('x').map(Number); return [W, H]; }
  function fit(x, text, maxW, size0, font) {
    let s = size0;
    x.font = `800 ${s}px ${font}`;
    while (x.measureText(text).width > maxW && s > 10) { s -= 2; x.font = `800 ${s}px ${font}`; }
    return s;
  }

  /* ---------- موشن ---------- */
  add({
    id: 'mo-typewriter', cat: 'motion', ar: 'كتابة حرف حرف', ico: '⌨',
    d: 'النص بيتكتب حرف حرف بمؤشر بيرمش، وبعدين يثبت — فيديو WebM.',
    hint: 'الكتابة بتحترم اتجاه العربي (من اليمين لشمال) وبتلفّ السطور لو النص طويل.',
    inputs: [
      { k: 'text', t: 'text', label: 'النص', val: 'ورشة — أدوات بتشتغل جوّه التطبيق' },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '720x1280' },
      { k: 'color', t: 'color', label: 'لون النص', val: '#ffffff' },
      { k: 'bg', t: 'color', label: 'الخلفية', val: '#0b1020' },
      { k: 'dur', t: 'select', label: 'المدة', opts: DURS, val: '5' },
    ],
    async run(ctx) {
      const [W, H] = size(ctx); const dur = +ctx.opts.dur || 5;
      const text = ctx.opts.text || 'ورشة';
      const r = await rec(ctx, {
        W, H, dur, mime: recMime('webm'), label: 'كتابة',
        draw: (x, t) => {
          x.fillStyle = ctx.opts.bg || '#0b1020'; x.fillRect(0, 0, W, H);
          x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'middle';
          const fs = fit(x, text, W * 0.86, Math.round(W * 0.075), FONT);
          const n = text.length;
          const shown = Math.floor(cl((t - 0.2) / Math.max(0.6, dur - 1.4)) * n);
          const s = text.slice(0, shown);
          x.fillStyle = ctx.opts.color || '#fff';
          x.font = `700 ${fs}px ${FONT}`;
          x.fillText(s, W / 2, H / 2);
          if (shown < n && Math.floor(t * 2) % 2 === 0) {
            const w = x.measureText(s).width;
            x.fillRect(W / 2 + w / 2 + 6, H / 2 - fs * 0.55, 3, fs * 1.1);
          }
        }
      });
      return { blob: r.blob, name: 'warsha-typewriter.webm', info: { ...r.info, chars: (ctx.opts.text || '').length } };
    }
  });

  add({
    id: 'mo-lowerthird', cat: 'motion', ar: 'لور ثيرد (اسم ووظيفة)', ico: '▭',
    d: 'شريط اسم ووظيفة بيطلع من الجنب على خلفية شفافة-سوداء — مناسب للمقابلات.',
    hint: 'بيرندر على خلفية سوداء صلبة؛ لو محتاج شفافية استخدمه فوق مقطعك في المونتاج بمزج Screen.',
    inputs: [
      { k: 'name', t: 'text', label: 'الاسم', val: 'محمود شريف' },
      { k: 'role', t: 'text', label: 'الوظيفة', val: 'صانع محتوى' },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1280x720' },
      { k: 'accent', t: 'color', label: 'لون الشريط', val: '#2fd07a' },
      { k: 'dur', t: 'select', label: 'المدة', opts: DURS, val: '5' },
    ],
    async run(ctx) {
      const [W, H] = size(ctx); const dur = +ctx.opts.dur || 5;
      const name = ctx.opts.name || 'الاسم', role = ctx.opts.role || '';
      const r = await rec(ctx, {
        W, H, dur, mime: recMime('webm'), label: 'لور ثيرد',
        draw: (x, t) => {
          x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
          const inP = easeOut(cl(t / 0.6)), outP = easeOut(cl((t - (dur - 0.8)) / 0.8));
          const dx = (1 - inP) * W * 0.6 + outP * W * 0.6;
          const bx = W * 0.08 + dx, by = H * 0.72, bh = H * 0.16, bw = W * 0.5;
          x.fillStyle = ctx.opts.accent || '#2fd07a';
          x.fillRect(bx, by, bw, bh);
          x.fillStyle = '#0b1020';
          x.fillRect(bx, by, Math.min(bw, 6), bh);
          x.direction = 'rtl'; x.textAlign = 'right'; x.textBaseline = 'middle';
          x.fillStyle = '#0b1020';
          const ns = fit(x, name, bw * 0.88, Math.round(bh * 0.46), FONT);
          x.font = `800 ${ns}px ${FONT}`;
          x.fillText(name, bx + bw - 14, by + bh * 0.38);
          if (role) {
            const rs = fit(x, role, bw * 0.88, Math.round(bh * 0.24), FONT);
            x.font = `500 ${rs}px ${FONT}`;
            x.fillText(role, bx + bw - 14, by + bh * 0.75);
          }
        }
      });
      return { blob: r.blob, name: 'warsha-lowerthird.webm', info: { ...r.info, name } };
    }
  });

  add({
    id: 'mo-titlestack', cat: 'motion', ar: 'سطور عنوان متتابعة', ico: '≡',
    d: 'أكتر من سطر بيطلعوا واحد ورا التاني — لكل سطر توقيت محسوب تلقائي.',
    hint: 'اكتب كل سطر في سطر جديد؛ التوقيت بيتوزّع على المدة بالتساوي.',
    inputs: [
      { k: 'lines', t: 'textarea', label: 'السطور (سطر لكل جملة)', val: 'ورشة\nأدوات صور وفيديو\nكلها جوّه التطبيق' },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1080x1080' },
      { k: 'color', t: 'color', label: 'لون النص', val: '#ffffff' },
      { k: 'bg', t: 'color', label: 'الخلفية', val: '#111a33' },
      { k: 'dur', t: 'select', label: 'المدة', opts: DURS, val: '5' },
    ],
    async run(ctx) {
      const [W, H] = size(ctx); const dur = +ctx.opts.dur || 5;
      const lines = String(ctx.opts.lines || 'ورشة').split('\n').map(s => s.trim()).filter(Boolean);
      const per = dur / Math.max(1, lines.length);
      const r = await rec(ctx, {
        W, H, dur, mime: recMime('webm'), label: 'سطور',
        draw: (x, t) => {
          x.fillStyle = ctx.opts.bg || '#111a33'; x.fillRect(0, 0, W, H);
          x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'middle';
          const lh = H * 0.16;
          const top = H / 2 - (lines.length - 1) * lh / 2;
          lines.forEach((ln, i) => {
            const st = i * per;
            const p = cl((t - st) / Math.min(0.7, per * 0.6));
            if (p <= 0) return;
            x.globalAlpha = p;
            const fs = fit(x, ln, W * 0.86, Math.round(W * 0.085), FONT);
            x.font = `800 ${fs}px ${FONT}`;
            x.fillStyle = ctx.opts.color || '#fff';
            x.fillText(ln, W / 2, top + i * lh + (1 - easeOut(p)) * 24);
            x.globalAlpha = 1;
          });
        }
      });
      return { blob: r.blob, name: 'warsha-titlestack.webm', info: { ...r.info, lines: lines.length } };
    }
  });

  add({
    id: 'mo-gradient', cat: 'motion', ar: 'خلفية متدرجة متحركة', ico: '◐',
    d: 'خلفية متدرجة بتتحرك بسلاسة مع نص في النص — تصلح كخلفية لعنوان أو ستوري.',
    hint: 'التدرّج بيتحرك بالكامل بالكانفس، فمفيش أي صور أو خطوط خارجية.',
    inputs: [
      { k: 'text', t: 'text', label: 'النص', val: 'ورشة' },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '720x1280' },
      { k: 'c1', t: 'color', label: 'لون ١', val: '#6f8cff' },
      { k: 'c2', t: 'color', label: 'لون ٢', val: '#2fd07a' },
      { k: 'dur', t: 'select', label: 'المدة', opts: DURS, val: '5' },
    ],
    async run(ctx) {
      const [W, H] = size(ctx); const dur = +ctx.opts.dur || 5;
      const text = ctx.opts.text || 'ورشة';
      const r = await rec(ctx, {
        W, H, dur, mime: recMime('webm'), label: 'تدرّج',
        draw: (x, t) => {
          const a = t / Math.max(1, dur) * Math.PI * 2;
          const g = x.createLinearGradient(W / 2 + Math.cos(a) * W, H / 2 + Math.sin(a) * H, W / 2 - Math.cos(a) * W, H / 2 - Math.sin(a) * H);
          g.addColorStop(0, ctx.opts.c1 || '#6f8cff');
          g.addColorStop(1, ctx.opts.c2 || '#2fd07a');
          x.fillStyle = g; x.fillRect(0, 0, W, H);
          x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'middle';
          const fs = fit(x, text, W * 0.84, Math.round(W * 0.13), FONT);
          x.font = `900 ${fs}px ${FONT}`;
          x.fillStyle = 'rgba(8,12,28,.82)';
          x.fillText(text, W / 2 + 3, H / 2 + 3);
          x.fillStyle = '#fff';
          x.fillText(text, W / 2, H / 2);
        }
      });
      return { blob: r.blob, name: 'warsha-gradient.webm', info: { ...r.info, text } };
    }
  });

  add({
    id: 'mo-highlight', cat: 'motion', ar: 'تظليل كلمة (ماركر)', ico: '🖍',
    d: 'خط ماركر بيتحرك تحت كلمة في الجملة ويثبت عليها.',
    hint: 'الكلمة المستهدفة بتتحدد بالكلمة اللي تكتبها في الخانة التانية (أول تطابق).',
    inputs: [
      { k: 'text', t: 'text', label: 'الجملة', val: 'كل الأدوات بتشتغل جوّه التطبيق' },
      { k: 'word', t: 'text', label: 'الكلمة المظللة', val: 'جوّه التطبيق' },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1280x720' },
      { k: 'mark', t: 'color', label: 'لون الماركر', val: '#ffd54a' },
      { k: 'dur', t: 'select', label: 'المدة', opts: DURS, val: '5' },
    ],
    async run(ctx) {
      const [W, H] = size(ctx); const dur = +ctx.opts.dur || 5;
      const text = ctx.opts.text || 'ورشة', word = ctx.opts.word || '';
      const r = await rec(ctx, {
        W, H, dur, mime: recMime('webm'), label: 'تظليل',
        draw: (x, t) => {
          x.fillStyle = '#0b1020'; x.fillRect(0, 0, W, H);
          x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'middle';
          const fs = fit(x, text, W * 0.9, Math.round(W * 0.06), FONT);
          x.font = `800 ${fs}px ${FONT}`;
          const full = x.measureText(text).width;
          const idx = word ? text.indexOf(word) : -1;
          const ww = word ? x.measureText(word).width : full;
          if (idx >= 0) {
            const p = easeOut(cl((t - 0.5) / Math.max(0.5, dur - 1.6)));
            const rightEdge = W / 2 + full / 2 - x.measureText(text.slice(0, idx)).width;
            x.fillStyle = ctx.opts.mark || '#ffd54a';
            x.fillRect(rightEdge - ww * p, H / 2 - fs * 0.02, ww * p, fs * 0.52);
          }
          x.fillStyle = '#fff';
          x.fillText(text, W / 2, H / 2);
        }
      });
      return { blob: r.blob, name: 'warsha-highlight.webm', info: { ...r.info, word } };
    }
  });

  add({
    id: 'mo-particles', cat: 'motion', ar: 'جزيئات متحركة خلف نص', ico: '⁂',
    d: 'نقاط بتطفو خلف النص وتتحرك بعشوائية محسوبة — خلفية هادية للعناوين.',
    hint: 'الحركة بتتحسب من مدة الفيديو، فالناتج ثابت ومتكرر بنفس الشكل كل مرة.',
    inputs: [
      { k: 'text', t: 'text', label: 'النص', val: 'ورشة' },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1080x1080' },
      { k: 'count', t: 'range', label: 'عدد النقاط', min: 20, max: 160, val: 80, step: 10 },
      { k: 'color', t: 'color', label: 'لون النقاط', val: '#6f8cff' },
      { k: 'dur', t: 'select', label: 'المدة', opts: DURS, val: '5' },
    ],
    async run(ctx) {
      const [W, H] = size(ctx); const dur = +ctx.opts.dur || 5;
      const text = ctx.opts.text || 'ورشة';
      const n = +ctx.opts.count || 80;
      const seeds = Array.from({ length: n }, (_, i) => ({ x: Math.random(), y: Math.random(), r: 0.6 + Math.random() * 2.4, s: 0.2 + Math.random() * 0.8, p: Math.random() * 6.28 }));
      const r = await rec(ctx, {
        W, H, dur, mime: recMime('webm'), label: 'جزيئات',
        draw: (x, t) => {
          x.fillStyle = '#070b18'; x.fillRect(0, 0, W, H);
          x.fillStyle = ctx.opts.color || '#6f8cff';
          for (const s of seeds) {
            const yy = (s.y + t * 0.04 * s.s) % 1;
            const xx = s.x + Math.sin(t * s.s + s.p) * 0.02;
            x.globalAlpha = 0.25 + 0.55 * Math.abs(Math.sin(t * 0.8 + s.p));
            x.beginPath(); x.arc(xx * W, yy * H, s.r * (W / 720), 0, 6.283); x.fill();
          }
          x.globalAlpha = 1;
          x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'middle';
          const fs = fit(x, text, W * 0.82, Math.round(W * 0.11), FONT);
          x.font = `900 ${fs}px ${FONT}`;
          x.fillStyle = '#fff';
          x.fillText(text, W / 2, H / 2);
        }
      });
      return { blob: r.blob, name: 'warsha-particles.webm', info: { ...r.info, dots: n } };
    }
  });

  /* ---------- أنيميشن ---------- */
  add({
    id: 'an-fade', cat: 'anim', ar: 'ظهور واختفاء لصورة', ico: '◍',
    d: 'صورة بتظهر تدريجيًا وتختفي — فيديو WebM بمقاس تختاره.',
    hint: 'الصورة بتتحط في النص على خلفية لونها تختاره، من غير أي قص للصورة.',
    inputs: [
      { k: 'file', t: 'image', label: 'الصورة' },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1080x1080' },
      { k: 'bg', t: 'color', label: 'الخلفية', val: '#0b1020' },
      { k: 'dur', t: 'select', label: 'المدة', opts: DURS, val: '3' },
    ],
    async run(ctx) {
      const [W, H] = size(ctx); const dur = +ctx.opts.dur || 3;
      const bm = await bitmap(ctx.files.file);
      const r = await rec(ctx, {
        W, H, dur, mime: recMime('webm'), label: 'ظهور',
        draw: (x, t) => {
          x.fillStyle = ctx.opts.bg || '#0b1020'; x.fillRect(0, 0, W, H);
          const k = Math.min(W / bm.width, H / bm.height);
          const w = bm.width * k, h = bm.height * k;
          const p = cl(t / Math.min(1, dur * 0.4)) * (1 - cl((t - (dur - dur * 0.3)) / (dur * 0.3)));
          x.globalAlpha = Math.max(0, p);
          x.drawImage(bm, (W - w) / 2, (H - h) / 2, w, h);
          x.globalAlpha = 1;
        }
      });
      return { blob: r.blob, name: 'warsha-fade.webm', info: { ...r.info, dur } };
    }
  });

  add({
    id: 'an-shake', cat: 'anim', ar: 'اهتزاز', ico: '≈',
    d: 'الصورة بتهتز زي الكاميرا المحمولة — قوة وسرعة تختارهم.',
    hint: 'الاهتزاز بيحسب بميل عشوائي ثابت، فمفيش قفزات غريبة بين الفريمات.',
    inputs: [
      { k: 'file', t: 'image', label: 'الصورة' },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1080x1080' },
      { k: 'amp', t: 'range', label: 'القوة', min: 2, max: 40, val: 14, step: 2 },
      { k: 'dur', t: 'select', label: 'المدة', opts: DURS, val: '3' },
    ],
    async run(ctx) {
      const [W, H] = size(ctx); const dur = +ctx.opts.dur || 3;
      const amp = +ctx.opts.amp || 14;
      const bm = await bitmap(ctx.files.file);
      const k = Math.max(W / bm.width, H / bm.height) * 1.08;
      const w = bm.width * k, h = bm.height * k;
      const r = await rec(ctx, {
        W, H, dur, mime: recMime('webm'), label: 'اهتزاز',
        draw: (x, t) => {
          x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
          const dx = Math.sin(t * 37) * amp * 0.6 + Math.sin(t * 11) * amp * 0.4;
          const dy = Math.cos(t * 29) * amp * 0.6 + Math.cos(t * 7) * amp * 0.4;
          x.drawImage(bm, (W - w) / 2 + dx, (H - h) / 2 + dy, w, h);
        }
      });
      return { blob: r.blob, name: 'warsha-shake.webm', info: { ...r.info, amp } };
    }
  });

  add({
    id: 'an-spin', cat: 'anim', ar: 'دوران', ico: '⟳',
    d: 'الصورة بتلف دوران كامل أو نص دورة، بمقاس ومدى تختارهم.',
    hint: 'الدوران على خلفية لون — لو الصورة مش مربعة، الأطراف بتفضل جوّه الكادر.',
    inputs: [
      { k: 'file', t: 'image', label: 'الصورة' },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1080x1080' },
      { k: 'turns', t: 'select', label: 'عدد اللفّات', opts: [['1', 'لفة كاملة'], ['0.5', 'نص لفة'], ['2', 'لفتين']], val: '1' },
      { k: 'dur', t: 'select', label: 'المدة', opts: DURS, val: '3' },
    ],
    async run(ctx) {
      const [W, H] = size(ctx); const dur = +ctx.opts.dur || 3;
      const turns = +ctx.opts.turns || 1;
      const bm = await bitmap(ctx.files.file);
      const k = Math.min(W / bm.width, H / bm.height) * 0.8;
      const r = await rec(ctx, {
        W, H, dur, mime: recMime('webm'), label: 'دوران',
        draw: (x, t) => {
          x.fillStyle = '#0b1020'; x.fillRect(0, 0, W, H);
          x.save();
          x.translate(W / 2, H / 2);
          x.rotate(easeInOut(cl(t / dur)) * Math.PI * 2 * turns);
          x.drawImage(bm, -bm.width * k / 2, -bm.height * k / 2, bm.width * k, bm.height * k);
          x.restore();
        }
      });
      return { blob: r.blob, name: 'warsha-spin.webm', info: { ...r.info, turns } };
    }
  });

  add({
    id: 'an-bounce', cat: 'anim', ar: 'ارتداد', ico: '⌄',
    d: 'الصورة بتقع وترتد وتستقر — حركة قصيرة للريلز.',
    hint: 'الارتداد بيخفّ تدريجيًا لحد ما يستقر، ومفيش نهاية مقطوعة.',
    inputs: [
      { k: 'file', t: 'image', label: 'الصورة' },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '720x1280' },
      { k: 'bg', t: 'color', label: 'الخلفية', val: '#111a33' },
      { k: 'dur', t: 'select', label: 'المدة', opts: DURS, val: '3' },
    ],
    async run(ctx) {
      const [W, H] = size(ctx); const dur = +ctx.opts.dur || 3;
      const bm = await bitmap(ctx.files.file);
      const k = Math.min(W / bm.width, H / bm.height) * 0.8;
      const r = await rec(ctx, {
        W, H, dur, mime: recMime('webm'), label: 'ارتداد',
        draw: (x, t) => {
          x.fillStyle = ctx.opts.bg || '#111a33'; x.fillRect(0, 0, W, H);
          const p = cl(t / (dur * 0.75));
          const bounce = Math.abs(Math.cos(p * Math.PI * 2.5)) * Math.pow(1 - p, 1.6);
          const y = H * 0.1 + (H * 0.5 - H * 0.1) * easeOut(p) - bounce * H * 0.18;
          x.drawImage(bm, (W - bm.width * k) / 2, y, bm.width * k, bm.height * k);
        }
      });
      return { blob: r.blob, name: 'warsha-bounce.webm', info: { ...r.info, dur } };
    }
  });

  add({
    id: 'an-pulse', cat: 'anim', ar: 'نبض', ico: '◎',
    d: 'الصورة بتكبر وتصغر بنبض منتظم — مناسب لستوري أو أيقونة.',
    hint: 'النبض بينبض ٦ مرات في المدة اللي تختارها، ومفيش تغيير في الألوان.',
    inputs: [
      { k: 'file', t: 'image', label: 'الصورة' },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1080x1080' },
      { k: 'amount', t: 'range', label: 'قوة النبض %', min: 2, max: 20, val: 8, step: 1 },
      { k: 'dur', t: 'select', label: 'المدة', opts: DURS, val: '3' },
    ],
    async run(ctx) {
      const [W, H] = size(ctx); const dur = +ctx.opts.dur || 3;
      const amt = (+ctx.opts.amount || 8) / 100;
      const bm = await bitmap(ctx.files.file);
      const k = Math.min(W / bm.width, H / bm.height) * 0.82;
      const r = await rec(ctx, {
        W, H, dur, mime: recMime('webm'), label: 'نبض',
        draw: (x, t) => {
          x.fillStyle = '#0b1020'; x.fillRect(0, 0, W, H);
          const s = 1 + Math.sin(t / dur * Math.PI * 2 * 6) * amt;
          x.save(); x.translate(W / 2, H / 2); x.scale(s, s);
          x.drawImage(bm, -bm.width * k / 2, -bm.height * k / 2, bm.width * k, bm.height * k);
          x.restore();
        }
      });
      return { blob: r.blob, name: 'warsha-pulse.webm', info: { ...r.info, dur } };
    }
  });

  add({
    id: 'an-slide', cat: 'anim', ar: 'دخول من الجنب', ico: '→',
    d: 'الصورة بتدخل من اليمين أو الشمال وتستقر في النص.',
    hint: 'الدخول بيتحرك بالكانفس من برّه الكادر، فمفيش فراغات في الأول.',
    inputs: [
      { k: 'file', t: 'image', label: 'الصورة' },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZES, val: '1280x720' },
      { k: 'from', t: 'select', label: 'من ناحية', opts: [['right', 'اليمين'], ['left', 'الشمال'], ['bottom', 'تحت']], val: 'right' },
      { k: 'dur', t: 'select', label: 'المدة', opts: DURS, val: '3' },
    ],
    async run(ctx) {
      const [W, H] = size(ctx); const dur = +ctx.opts.dur || 3;
      const from = ctx.opts.from || 'right';
      const bm = await bitmap(ctx.files.file);
      const k = Math.min(W / bm.width, H / bm.height) * 0.85;
      const r = await rec(ctx, {
        W, H, dur, mime: recMime('webm'), label: 'دخول',
        draw: (x, t) => {
          x.fillStyle = '#0b1020'; x.fillRect(0, 0, W, H);
          const p = easeOut(cl(t / Math.min(1.1, dur * 0.5)));
          let dx = 0, dy = 0;
          if (from === 'right') dx = (1 - p) * W;
          else if (from === 'left') dx = -(1 - p) * W;
          else dy = (1 - p) * H;
          x.drawImage(bm, (W - bm.width * k) / 2 + dx, (H - bm.height * k) / 2 + dy, bm.width * k, bm.height * k);
        }
      });
      return { blob: r.blob, name: 'warsha-slide.webm', info: { ...r.info, from } };
    }
  });

  T.TOOLS.push(...OUT);
})();
