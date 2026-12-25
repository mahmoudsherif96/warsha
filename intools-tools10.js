/* ================= ورشة — مونتاج: دفعة ٢ (انتقالات وكادر وصورة) ================= */
(function () {
  'use strict';
  const T = window.WarshaInTools;
  if (!T) return;
  const WH = T.helpers;
  const { recMime, reencode, videoEl } = WH;
  const OUT = [];
  const add = t => { OUT.push(t); return t; };
  const cl = v => Math.max(0, Math.min(1, v));
  const ease = t => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  const FONT = 'Tajawal, Arial, sans-serif';

  function sizes(ctx) {
    const o = ctx.opts.size || '0';
    return o === '0' ? null : o.split('x').map(Number);
  }
  const SIZE_OPTS = [['0', 'نفس مقاس الفيديو'], ['1080x1920', '٩:١٦ عمودي'], ['1080x1080', 'مربع'], ['1920x1080', '١٦:٩ عريض']];

  function vt(id, ar, ico, d, hint, inputs, drawFn, extra) {
    add({
      id, cat: 'editing', ar, ico, d, hint,
      inputs: [{ k: 'file', t: 'video', label: 'الفيديو' }].concat(inputs || []).concat([{ k: 'size', t: 'select', label: 'المقاس', opts: SIZE_OPTS, val: '0' }]),
      async run(ctx) {
        const f = ctx.files.file;
        const v = await videoEl(f);
        const vw = v.videoWidth, vh = v.videoHeight, dur = v.duration || 0;
        URL.revokeObjectURL(v.src);
        const sz = sizes(ctx);
        const W = sz ? sz[0] : vw, H = sz ? sz[1] : vh;
        const r = await reencode(ctx, {
          file: f, W, H, fps: 30, mime: recMime('webm'), vbps: 3000000, label: ar,
          draw: (x, vid, t) => drawFn(x, vid, t, { W, H, vw, vh, dur, ctx, cl, ease })
        });
        return { blob: r.blob, name: 'warsha-' + id.replace(/^ed-/, '') + '.webm', info: Object.assign({}, r.info, (extra && extra.info) || {}) };
      }
    });
  }

  vt('ed-fade-black', 'تلاشي لأسود', '◐', 'بداية ونهاية بتتلاشى للأسود — انتقال ناعم بين المقاطع.',
    'المدة بتتحسب بالثانية من زمن الفيديو، فبتشتغل مع أي طول. الصوت الأصلي بيتحفظ زي ما هو.',
    [{ k: 'secs', t: 'range', label: 'مدة التلاشي (ث)', min: 0.2, max: 3, val: 0.6, step: 0.1 }],
    (x, vid, t, o) => {
      x.drawImage(vid, 0, 0, o.W, o.H);
      const s = +o.ctx.opts.secs || 0.6;
      let a = 0;
      if (t < s) a = 1 - t / s;
      else if (t > o.dur - s) a = 1 - (o.dur - t) / s;
      if (a > 0) { x.fillStyle = 'rgba(0,0,0,' + cl(a) + ')'; x.fillRect(0, 0, o.W, o.H); }
    });

  vt('ed-zoom-cut', 'انتقال زوم', '⊕', 'المقطع بيبدأ بزوم داخل الصورة وبيرجع لحجمه الطبيعي.',
    'الزوم على الكادر كله مش على النص، فالصورة بتكبر من النص للطرف.',
    [{ k: 'amount', t: 'range', label: 'قوة الزوم %', min: 5, max: 40, val: 15, step: 5 }, { k: 'secs', t: 'range', label: 'مدة الانتقال (ث)', min: 0.3, max: 2, val: 0.8, step: 0.1 }],
    (x, vid, t, o) => {
      const a = (+o.ctx.opts.amount || 15) / 100, s = +o.ctx.opts.secs || 0.8;
      const p = o.ease(cl(t / s));
      const k = 1 + a * (1 - p);
      const w = o.W * k, h = o.H * k;
      x.drawImage(vid, (o.W - w) / 2, (o.H - h) / 2, w, h);
    });

  vt('ed-glitch-cut', 'انتقال جليتش', '⚡', 'شرائح أفقية وإزاحات سريعة في أول ثانية — انتقال عصري.',
    'الجليتش بيرسم نسخ من نفس الكادر بإزاحة، مش مؤثر خارجي، والصوت مش بيتغيّر.',
    [{ k: 'secs', t: 'range', label: 'مدة الجليتش (ث)', min: 0.3, max: 2, val: 0.7, step: 0.1 }, { k: 'power', t: 'range', label: 'القوة %', min: 10, max: 60, val: 30, step: 5 }],
    (x, vid, t, o) => {
      x.drawImage(vid, 0, 0, o.W, o.H);
      const s = +o.ctx.opts.secs || 0.7, pw = (+o.ctx.opts.power || 30) / 100;
      if (t < s) {
        const p = 1 - t / s;
        for (let i = 0; i < 6; i++) {
          const y = ((i * 97 + Math.floor(t * 60) * 37) % 100) / 100 * o.H;
          const h = (8 + (i % 3) * 10) * (o.H / 720) * p;
          const dx = Math.sin(t * 40 + i) * o.W * 0.03 * pw;
          x.drawImage(vid, 0, (y / o.H) * o.vh, o.vw, (h / o.H) * o.vh, dx, y, o.W, h);
        }
      }
    });

  vt('ed-slide-cut', 'انتقال انزلاق', '→', 'الكادر بيزحف من جنب ويستقر — مناسب بين مشهدين.',
    'الانزلاق بيتحرك بالكانفس من برّه الكادر، فمفيش فراغات في الأول.',
    [{ k: 'from', t: 'select', label: 'من ناحية', opts: [['right', 'اليمين'], ['left', 'الشمال'], ['up', 'تحت']], val: 'right' }, { k: 'secs', t: 'range', label: 'مدة الانزلاق (ث)', min: 0.3, max: 2, val: 0.6, step: 0.1 }],
    (x, vid, t, o) => {
      const s = +o.ctx.opts.secs || 0.6;
      const p = t < s ? o.ease(cl(t / s)) : 1;
      const dir = o.ctx.opts.from || 'right';
      let dx = 0, dy = 0;
      if (dir === 'right') dx = (1 - p) * o.W;
      else if (dir === 'left') dx = -(1 - p) * o.W;
      else dy = (1 - p) * o.H;
      x.fillStyle = '#000'; x.fillRect(0, 0, o.W, o.H);
      x.drawImage(vid, dx, dy, o.W, o.H);
    });

  add({
    id: 'ed-freeze', cat: 'editing', ar: 'فريز فريم', ico: '⏸',
    d: 'بيوقف صورة من الفيديو لعدد ثواني تختاره — اللي بيحصل في الريلز عند اللحظة المهمة.',
    hint: 'الفريم بيتاخد من اللحظة اللي تحددها وبيتكرر بالمدة اللي تختارها، والفيديو بيطول بالمدة دي (٢ ثانية + فريز ١.٥ = ٣.٥ ثانية). الصوت بيتوقف مع الفريز وبيكمل بعده في نفس التزامن.',
    inputs: [
      { k: 'file', t: 'video', label: 'الفيديو' },
      { k: 'at', t: 'range', label: 'لحظة الفريز (ث)', min: 0, max: 60, val: 1, step: 0.1 },
      { k: 'hold', t: 'range', label: 'مدة الفريز (ث)', min: 0.5, max: 5, val: 1.5, step: 0.5 },
      { k: 'size', t: 'select', label: 'المقاس', opts: SIZE_OPTS, val: '0' },
    ],
    async run(ctx) {
      const f = ctx.files.file;
      const v = await videoEl(f);
      const vw = v.videoWidth, vh = v.videoHeight;
      const at = Math.min((v.duration || 1) - 0.05, +ctx.opts.at || 0);
      const hold = +ctx.opts.hold || 1.5;
      await WH.seek(v, at);
      const c = document.createElement('canvas');
      c.width = vw; c.height = vh;
      c.getContext('2d').drawImage(v, 0, 0);
      const still = await createImageBitmap(c);
      URL.revokeObjectURL(v.src);
      const sz = sizes(ctx);
      const W = sz ? sz[0] : vw, H = sz ? sz[1] : vh;
      const r = await reencode(ctx, {
        file: f, W, H, fps: 30, mime: recMime('webm'), vbps: 3000000, label: 'فريز',
        holdAt: at, holdSec: hold,
        draw: (x, vid, t) => {
          if (t < at) x.drawImage(vid, 0, 0, W, H);
          else if (t < at + hold) x.drawImage(still, 0, 0, W, H);
          else x.drawImage(vid, 0, 0, W, H);
        }
      });
      return { blob: r.blob, name: 'warsha-freeze.webm', info: Object.assign({}, r.info, { at: +at.toFixed(2), hold: hold, srcDur: +((v.duration || 0)).toFixed(2) }) };
    }
  });

  vt('ed-kenburns', 'كين برنز على فيديو', '▣', 'زوم وبان بطيء على طول المقطع — حركة سينمائية على فيديو ثابت.',
    'الحركة بتتحسب على مدة المقطع كله، والزوم من النص لبرّه شوية.',
    [{ k: 'zoom', t: 'range', label: 'قوة الزوم %', min: 5, max: 40, val: 12, step: 1 }, { k: 'dir', t: 'select', label: 'الاتجاه', opts: [['in', 'زوم داخل'], ['out', 'زوم خارج'], ['lr', 'من شمال ليمين'], ['rl', 'من يمين لشمال']], val: 'in' }],
    (x, vid, t, o) => {
      const z = (+o.ctx.opts.zoom || 12) / 100;
      const p = cl(t / (o.dur || 1));
      const dir = o.ctx.opts.dir || 'in';
      let k = 1, dx = 0;
      if (dir === 'in') k = 1 + z * p;
      else if (dir === 'out') k = 1 + z * (1 - p);
      else if (dir === 'lr') { k = 1 + z; dx = (p - 0.5) * o.W * z * 0.5; }
      else { k = 1 + z; dx = (0.5 - p) * o.W * z * 0.5; }
      const w = o.W * k, h = o.H * k;
      x.drawImage(vid, (o.W - w) / 2 + dx, (o.H - h) / 2, w, h);
    });

  vt('ed-filters', 'فلاتر ألوان', '◑', 'فلاتر جاهزة: سينمائي، دافي، بارد، أبيض وأسود، قديم — بفلتر حقيقي على البكسل.',
    'الفلاتر بتتنفّذ على الكانفس (تشبّع وسيبيا وتباين)، مش صورة فوق الفيديو، والصوت مش بيتغيّر.',
    [{ k: 'look', t: 'select', label: 'الفلتر', opts: [['cinema', 'سينمائي'], ['warm', 'دافي'], ['cool', 'بارد'], ['bw', 'أبيض وأسود'], ['vintage', 'قديم']], val: 'cinema' }],
    (x, vid, t, o) => {
      const look = o.ctx.opts.look || 'cinema';
      const map = {
        cinema: 'contrast(1.12) saturate(1.08) brightness(.98)',
        warm: 'sepia(.18) saturate(1.15) brightness(1.04)',
        cool: 'hue-rotate(-12deg) saturate(1.1) brightness(1.02)',
        bw: 'grayscale(1) contrast(1.15)',
        vintage: 'sepia(.45) contrast(.92) brightness(1.05)'
      };
      x.save();
      x.filter = map[look] || map.cinema;
      x.drawImage(vid, 0, 0, o.W, o.H);
      x.restore();
    });

  vt('ed-sharpen', 'زيادة الحدة', '◈', 'بيوضّح تفاصيل الفيديو (حدة) بمقدار تختاره.',
    'الحدة بتتعمل بمقارنة الكادر بنسخة معالجة — نفس مبدأ الفلاتر الاحترافية، مش مؤثر جاهز.',
    [{ k: 'amount', t: 'range', label: 'القوة', min: 10, max: 100, val: 45, step: 5 }],
    (x, vid, t, o) => {
      x.drawImage(vid, 0, 0, o.W, o.H);
      const a = (+o.ctx.opts.amount || 45) / 100;
      x.save();
      x.globalCompositeOperation = 'overlay';
      x.globalAlpha = a * 0.5;
      x.filter = 'blur(2px) contrast(1.25)';
      x.drawImage(vid, 0, 0, o.W, o.H);
      x.restore();
    });

  vt('ed-progress', 'شريط تقدم على الفيديو', '▬', 'شريط رفيع تحت الفيديو بيوضّح التقدم — مناسب للريلز والفيديوهات الطويلة.',
    'الشريط بيرسم فوق الكادر من غير ما يغيّر الصورة، واللون والسمك تختارهم.',
    [{ k: 'color', t: 'color', label: 'لون الشريط', val: '#2fd07a' }, { k: 'thick', t: 'range', label: 'السمك %', min: 1, max: 5, val: 2, step: 1 }],
    (x, vid, t, o) => {
      x.drawImage(vid, 0, 0, o.W, o.H);
      const th = Math.max(2, o.H * ((+o.ctx.opts.thick || 2) / 100));
      const p = cl(t / (o.dur || 1));
      x.fillStyle = 'rgba(255,255,255,.18)';
      x.fillRect(0, o.H - th, o.W, th);
      x.fillStyle = o.ctx.opts.color || '#2fd07a';
      x.fillRect(0, o.H - th, o.W * p, th);
    });

  vt('ed-endcard', 'كارت نهاية', '❐', 'آخر ثانية بتبقى كارت فيه نص وسطر تحت — لصفحة النهاية في الفيديو.',
    'الكارت بيرسم فوق الفيديو في آخر المدة، والنص بيتظبط حجمه تلقائي.',
    [{ k: 'text', t: 'text', label: 'نص الكارت', val: 'اشترك في ورشة' }, { k: 'sub', t: 'text', label: 'سطر تحت', val: 'أدوات مجانية جوّه التطبيق' }, { k: 'secs', t: 'range', label: 'مدة الكارت (ث)', min: 0.5, max: 3, val: 1.2, step: 0.1 }, { k: 'bg', t: 'color', label: 'لون الكارت', val: '#0b1020' }],
    (x, vid, t, o) => {
      x.drawImage(vid, 0, 0, o.W, o.H);
      const s = +o.ctx.opts.secs || 1.2;
      if (t > o.dur - s) {
        const p = cl((t - (o.dur - s)) / 0.35);
        x.globalAlpha = p;
        x.fillStyle = o.ctx.opts.bg || '#0b1020';
        x.fillRect(0, 0, o.W, o.H);
        x.globalAlpha = 1;
        x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'middle';
        let fs = Math.round(o.W * 0.08);
        x.font = '800 ' + fs + 'px ' + FONT;
        while (x.measureText(o.ctx.opts.text || '').width > o.W * 0.86 && fs > 12) { fs -= 2; x.font = '800 ' + fs + 'px ' + FONT; }
        x.fillStyle = '#fff';
        x.fillText(o.ctx.opts.text || '', o.W / 2, o.H * 0.45);
        x.font = '500 ' + Math.round(fs * 0.42) + 'px ' + FONT;
        x.fillStyle = 'rgba(255,255,255,.72)';
        x.fillText(o.ctx.opts.sub || '', o.W / 2, o.H * 0.45 + fs * 0.9);
      }
    });

  T.TOOLS.push(...OUT);
})();
