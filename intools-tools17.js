/* ================= ورشة — فيديو: دفعة تانية (١٥ أداة) ================= */
(function () {
  'use strict';
  const T = window.WarshaInTools;
  if (!T) return;
  const WH = T.helpers;
  const { videoEl, seek, call, framesOf, pcmWarp, mixCh } = WH;
  const bitmap = f => WH.bitmap(f);
  const recSegs = (c, o) => WH.recSegs(c, o);
  const audioOf = f => WH.audioOf(f);
  const fitTo = (w, h, m) => WH.fitTo(w, h, m);
  const FIT = WH.drawFit('contain');
  const OUT = [];
  const add = t => { OUT.push(t); return t; };
  const FONT = 'Tajawal, "Segoe UI", Arial, sans-serif';
  const one = v => [{ from: 0, to: v.duration }];
  const clone = ch => ch.map(c => c.slice());

  /* ١) تثبيت الفيديو */
  add({
    id: 'vid-stabilize', cat: 'video', ar: 'تثبيت الفيديو', ico: '🎯',
    d: 'بيقلّل رعشة الإيد في الفيديو بتزحيك الفريمات في الاتجاه العكسي.',
    hint: 'بيحسب إزاحة كل فريم عن اللي قبله (بمقارنة صور صغيرة) ويمشيها بالنعومة، وبعدها بيزوّم شوية عشان ما تبانش حواف فاضية. مش تثبيت سينمائي زي Gimbal، بس بيفرق كتير في فيديو الموبايل.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'video', label: 'الفيديو' },
      { k: 'strength', t: 'range', label: 'قوة التثبيت %', min: 20, max: 100, step: 5, val: 70 },
    ],
    async run(ctx) {
      const v = await videoEl(ctx.files.file);
      const dur = v.duration;
      const strength = (+ctx.opts.strength || 70) / 100;
      // نقيس الإزاحة على نسخة صغيرة
      const sw = 96, sh = Math.max(2, Math.round(96 * v.videoHeight / v.videoWidth));
      const small = document.createElement('canvas');
      small.width = sw; small.height = sh;
      const sx = small.getContext('2d', { willReadFrequently: true });
      const step = 1 / 15;
      const offs = [];
      let prev = null;
      for (let t = 0; t < dur; t += step) {
        await seek(v, t);
        sx.drawImage(v, 0, 0, sw, sh);
        const d = sx.getImageData(0, 0, sw, sh).data;
        const g = new Float32Array(sw * sh);
        for (let i = 0, j = 0; i < d.length; i += 4, j++) g[j] = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
        if (prev) {
          let best = { dx: 0, dy: 0, cost: Infinity };
          for (let dy = -3; dy <= 3; dy++) {
            for (let dx = -3; dx <= 3; dx++) {
              let cost = 0, n = 0;
              for (let y = 4; y < sh - 4; y += 2) {
                for (let x = 4; x < sw - 4; x += 2) {
                  const a = g[y * sw + x], b = prev[(y + dy) * sw + (x + dx)];
                  cost += Math.abs(a - b); n++;
                }
              }
              cost /= n;
              if (cost < best.cost) best = { dx, dy, cost };
            }
          }
          offs.push({ dx: best.dx * v.videoWidth / sw, dy: best.dy * v.videoHeight / sh });
        }
        prev = g;
        if (Math.round(t * 2) % 4 === 0) ctx.progress(0.02 + 0.3 * (t / dur), 'بيحسب الرعشة ' + Math.round(100 * t / dur) + '%');
      }
      // نعومة: متوسط متحرك
      const smooth = offs.map((o, i) => {
        let sx2 = 0, sy2 = 0, n = 0;
        for (let k = Math.max(0, i - 6); k <= Math.min(offs.length - 1, i + 6); k++) { sx2 += offs[k].dx; sy2 += offs[k].dy; n++; }
        return { dx: sx2 / n, dy: sy2 / n };
      });
      const sz = fitTo(v.videoWidth, v.videoHeight, 1080);
      const zoom = 1.08;
      const draw = (x, vid, t, W, H) => {
        x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
        const idx = Math.max(0, Math.min(smooth.length - 1, Math.round(t / step) - 1));
        const o = smooth[idx] || { dx: 0, dy: 0 };
        const ox = o.dx * strength * (W / v.videoWidth);
        const oy = o.dy * strength * (H / v.videoHeight);
        x.save();
        x.translate(W / 2 - ox, H / 2 - oy);
        x.scale(zoom, zoom);
        x.drawImage(vid, -W / 2, -H / 2, W, H);
        x.restore();
      };
      const dec = await audioOf(ctx.files.file);
      const audio = dec ? { channels: dec.channels, sr: dec.sr } : null;
      const r = await recSegs(ctx, { file: ctx.files.file, W: sz.W, H: sz.H, fps: 30, segs: one(v), audio, draw, label: 'تثبيت' });
      const shake = smooth.reduce((a, o) => a + Math.hypot(o.dx, o.dy), 0) / Math.max(1, smooth.length);
      return { blob: r.blob, name: 'warsha-stable.webm', info: Object.assign({}, r.info, { strength: Math.round(strength * 100), shakePx: +shake.toFixed(2) }) };
    }
  });

  /* ٢) إزاحة الصوت */
  add({
    id: 'vid-sync-audio', cat: 'video', ar: 'إزاحة الصوت (Sync)', ico: '⏲',
    d: 'بيقدّم أو يأخّر الصوت عن الصورة بالملي ثانية.',
    hint: 'لو الصوت طالع قبل الصورة أو بعدها (مشكلة شائعة في التسجيل الخارجي)، حرّك الصوت بالرقم اللي يظبطه. بالموجب = الصوت يتأخر.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'video', label: 'الفيديو' },
      { k: 'ms', t: 'range', label: 'الإزاحة (مللي ثانية)', min: -1000, max: 1000, step: 10, val: 200 },
    ],
    async run(ctx) {
      const v = await videoEl(ctx.files.file);
      const dec = await audioOf(ctx.files.file);
      if (!dec) throw new Error('مش قادر أقرا صوت الفيديو ده.');
      const ms = +ctx.opts.ms || 0;
      const shift = Math.round(ms / 1000 * dec.sr);
      const n = dec.channels[0].length;
      const chs = dec.channels.map(c => {
        const o = new Float32Array(n);
        for (let i = 0; i < n; i++) {
          const src = i - shift;
          o[i] = src >= 0 && src < n ? c[src] : 0;
        }
        return o;
      });
      const sz = fitTo(v.videoWidth, v.videoHeight, 1080);
      const r = await recSegs(ctx, { file: ctx.files.file, W: sz.W, H: sz.H, fps: 30, segs: one(v), audio: { channels: chs, sr: dec.sr }, label: 'إزاحة الصوت' });
      return { blob: r.blob, name: 'warsha-sync.webm', info: Object.assign({}, r.info, { ms }) };
    }
  });

  /* ٣) عكس الصوت */
  add({
    id: 'vid-audio-reverse', cat: 'video', ar: 'عكس الصوت', ico: '⏪',
    d: 'بيعكس الصوت بس — الصورة بتفضل ماشية عادي.',
    hint: 'مفيد لتأثيرات صوتية أو لو عايز تسمع مقطع بالمقلوب. الصورة ما بتتغيرش خالص.',
    modes: ['normal'],
    inputs: [{ k: 'file', t: 'video', label: 'الفيديو' }],
    async run(ctx) {
      const v = await videoEl(ctx.files.file);
      const dec = await audioOf(ctx.files.file);
      if (!dec) throw new Error('مش قادر أقرا صوت الفيديو ده.');
      const chs = dec.channels.map(c => {
        const o = new Float32Array(c.length);
        for (let i = 0; i < c.length; i++) o[i] = c[c.length - 1 - i];
        return o;
      });
      const sz = fitTo(v.videoWidth, v.videoHeight, 1080);
      const r = await recSegs(ctx, { file: ctx.files.file, W: sz.W, H: sz.H, fps: 30, segs: one(v), audio: { channels: chs, sr: dec.sr }, label: 'عكس الصوت' });
      return { blob: r.blob, name: 'warsha-audiorev.webm', info: Object.assign({}, r.info, {}) };
    }
  });

  /* ٤) سرعة الصوت */
  add({
    id: 'vid-audio-speed', cat: 'video', ar: 'سرعة الصوت لوحده', ico: '🎛',
    d: 'بيبطّأ أو يسرّع الصوت والفيديو بيفضل بنفس سرعته.',
    hint: 'الصوت بيتقص أو بيتكرر عشان يملا نفس مدة الفيديو. لو عايز الاتنين مع بعض استخدم «سرعة الفيديو».',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'video', label: 'الفيديو' },
      { k: 'speed', t: 'select', label: 'سرعة الصوت', opts: [['0.5', '٠.٥× (أبطأ)'], ['0.75', '٠.٧٥×'], ['1.25', '١.٢٥×'], ['1.5', '١.٥×'], ['2', '٢×']], val: '1.5' },
    ],
    async run(ctx) {
      const v = await videoEl(ctx.files.file);
      const dec = await audioOf(ctx.files.file);
      if (!dec) throw new Error('مش قادر أقرا صوت الفيديو ده.');
      const sp = +ctx.opts.speed || 1.5;
      const need = Math.round(v.duration * dec.sr);
      const chs = dec.channels.map(c => {
        const o = new Float32Array(need);
        for (let i = 0; i < need; i++) {
          const src = i * sp;
          const i0 = Math.floor(src), fr = src - i0;
          const a = c[i0] || 0, b = c[i0 + 1] || 0;
          o[i] = a + (b - a) * fr;
        }
        return o;
      });
      const sz = fitTo(v.videoWidth, v.videoHeight, 1080);
      const r = await recSegs(ctx, { file: ctx.files.file, W: sz.W, H: sz.H, fps: 30, segs: one(v), audio: { channels: chs, sr: dec.sr }, label: 'سرعة الصوت' });
      return { blob: r.blob, name: 'warsha-audiospeed.webm', info: Object.assign({}, r.info, { speed: sp }) };
    }
  });

  /* ٥) أحادي أو ستيريو */
  add({
    id: 'vid-audio-channels', cat: 'video', ar: 'أحادي أو ستيريو', ico: '🎧',
    d: 'بيحوّل صوت الفيديو لمونو أو ستيريو.',
    hint: 'المونو بيصغّر الحجم وبيخلّي الصوت واحد في السماعتين. الستيريو بياخد القناة الواحدة ويحطها في الاتنين لو الأصل مونو.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'video', label: 'الفيديو' },
      { k: 'to', t: 'select', label: 'إلى', opts: [['mono', 'مونو (قناة واحدة)'], ['stereo', 'ستيريو (قناتين)']], val: 'mono' },
    ],
    async run(ctx) {
      const v = await videoEl(ctx.files.file);
      const dec = await audioOf(ctx.files.file);
      if (!dec) throw new Error('مش قادر أقرا صوت الفيديو ده.');
      let chs;
      if (ctx.opts.to === 'stereo') {
        if (dec.channels.length >= 2) chs = clone(dec.channels).slice(0, 2);
        else chs = [dec.channels[0].slice(), dec.channels[0].slice()];
      } else {
        const n = dec.channels[0].length;
        const m = new Float32Array(n);
        for (const c of dec.channels) for (let i = 0; i < n; i++) m[i] += c[i] / dec.channels.length;
        chs = [m];
      }
      const sz = fitTo(v.videoWidth, v.videoHeight, 1080);
      const r = await recSegs(ctx, { file: ctx.files.file, W: sz.W, H: sz.H, fps: 30, segs: one(v), audio: { channels: chs, sr: dec.sr }, label: 'قنوات الصوت' });
      return { blob: r.blob, name: 'warsha-channels.webm', info: Object.assign({}, r.info, { channels: chs.length, to: ctx.opts.to }) };
    }
  });

  /* ٦) فصل الصوت عن الفيديو */
  add({
    id: 'vid-split-audio', cat: 'video', ar: 'فصل الصوت عن الفيديو', ico: '✂',
    d: 'بيطلّع الصوت ملف MP3 والفيديو ملف من غير صوت، الاتنين في ZIP.',
    hint: 'مفيد لو عايز تظبط الصوت في برنامج تاني أو تعيد استخدامه. المخرج ZIP فيه الملفين.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'video', label: 'الفيديو' },
      { k: 'fmt', t: 'select', label: 'صيغة الصوت', opts: [['mp3', 'MP3'], ['wav', 'WAV (بدون فقد)']], val: 'mp3' },
    ],
    async run(ctx) {
      const v = await videoEl(ctx.files.file);
      const dec = await audioOf(ctx.files.file);
      if (!dec) throw new Error('الفيديو ده مفيش فيه صوت.');
      const items = [];
      if (ctx.opts.fmt === 'wav') {
        const w = await call('aud.wav', { channels: dec.channels, sr: dec.sr }, dec.channels.map(c => c.slice().buffer), ctx.progress);
        items.push({ name: 'audio.wav', bytes: new Uint8Array(w.buf) });
      } else {
        const m = await call('aud.mp3', { channels: dec.channels, sr: dec.sr, kbps: 192 }, dec.channels.map(c => c.slice().buffer), ctx.progress);
        items.push({ name: 'audio.mp3', bytes: new Uint8Array(m.buf) });
      }
      const sz = fitTo(v.videoWidth, v.videoHeight, 720);
      const r = await recSegs(ctx, { file: ctx.files.file, W: sz.W, H: sz.H, fps: 30, segs: one(v), audio: null, label: 'فيديو بدون صوت' });
      items.push({ name: 'video-silent.webm', bytes: new Uint8Array(await r.blob.arrayBuffer()) });
      const z = await call('zip.make', { items }, [], ctx.progress);
      return { blob: new Blob([z.buf], { type: 'application/zip' }), name: 'warsha-split.zip', info: { files: items.length, audio: ctx.opts.fmt, bytes: z.info.bytes } };
    }
  });

  /* ٧) دمج صوتين */
  add({
    id: 'vid-dual-audio', cat: 'video', ar: 'دمج صوتين على الفيديو', ico: '🎚',
    d: 'بيحط صوت تاني (تعليق أو موسيقى) فوق صوت الفيديو بمستويين تختارهم.',
    hint: 'المستوى لكل واحد لوحده، والصوت التاني بيتكرر لو أقصر من الفيديو. غير «خفض الموسيقى وقت الكلام» اللي بيشتغل تلقائي — ده تحكم يدوي كامل.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'video', label: 'الفيديو' },
      { k: 'extra', t: 'audio', label: 'الصوت التاني' },
      { k: 'v1', t: 'range', label: 'مستوى صوت الفيديو', min: 0, max: 1.5, step: 0.05, val: 1 },
      { k: 'v2', t: 'range', label: 'مستوى الصوت التاني', min: 0, max: 1.5, step: 0.05, val: 0.6 },
    ],
    async run(ctx) {
      const v = await videoEl(ctx.files.file);
      const dec = await audioOf(ctx.files.file);
      const ex = await audioOf(ctx.files.extra);
      if (!ex) throw new Error('مش قادر أقرا الصوت التاني.');
      const dur = v.duration;
      const sr = dec ? dec.sr : ex.sr;
      const n = Math.round(dur * sr);
      const looped = WH.loopTo(ex.channels, ex.sr, dur);
      const base = dec ? dec.channels : [new Float32Array(n)];
      const v1 = +ctx.opts.v1, v2 = +ctx.opts.v2;
      const mixed = mixCh(base.map(c => { const o = new Float32Array(n); for (let i = 0; i < Math.min(n, c.length); i++) o[i] = c[i]; return o; }), looped.channels, v2, sr);
      for (const c of mixed.channels) for (let i = 0; i < c.length; i++) c[i] = Math.max(-1, Math.min(1, c[i] * (c === mixed.channels[0] ? 1 : 1)));
      const finalCh = mixed.channels.map(c => { const o = new Float32Array(c.length); for (let i = 0; i < c.length; i++) o[i] = Math.max(-1, Math.min(1, c[i] * v1)); return o; });
      const sz = fitTo(v.videoWidth, v.videoHeight, 1080);
      const r = await recSegs(ctx, { file: ctx.files.file, W: sz.W, H: sz.H, fps: 30, segs: one(v), audio: { channels: finalCh, sr }, label: 'دمج صوتين' });
      return { blob: r.blob, name: 'warsha-dualaudio.webm', info: Object.assign({}, r.info, { v1, v2, extraDur: +ex.dur.toFixed(2) }) };
    }
  });

  /* ٨) كارت بداية بعنوان */
  add({
    id: 'vid-title-card', cat: 'video', ar: 'كارت بداية بعنوان', ico: '🎬',
    d: 'بيحط كارت عنوان قصير أول الفيديو — زي إنترو بسيط.',
    hint: 'خلفية بلون وعنوان كبير، بيتحرك بنعومة قبل الفيديو. مدة الكارت والخط واللون تحت إيدك، ومفيش اسم بيتكتب لوحده.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'video', label: 'الفيديو' },
      { k: 'title', t: 'text', label: 'العنوان', val: '', ph: 'اكتب العنوان' },
      { k: 'secs', t: 'range', label: 'مدة الكارت (ث)', min: 0.8, max: 5, step: 0.2, val: 1.6 },
      { k: 'bg', t: 'color', label: 'الخلفية', val: '#0f1424' },
      { k: 'fg', t: 'color', label: 'لون النص', val: '#ffffff' },
    ],
    async run(ctx) {
      const v = await videoEl(ctx.files.file);
      const title = (ctx.opts.title || '').trim();
      if (!title) throw new Error('اكتب عنوان الكارت.');
      const card = Math.min(5, Math.max(0.8, +ctx.opts.secs || 1.6));
      const dur = v.duration, total = dur + card;
      const sz = fitTo(v.videoWidth, v.videoHeight, 1080);
      const canvas = document.createElement('canvas');
      canvas.width = sz.W; canvas.height = sz.H;
      const x = canvas.getContext('2d');
      const stream = canvas.captureStream(30);
      const mime = WH.recMime('webm');
      const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 3000000 });
      const chunks = [];
      rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
      const stopped = new Promise(r => { rec.onstop = r; });
      rec.start(200);
      await seek(v, 0);
      try { await v.play(); } catch (e) {}
      const t0 = performance.now();
      await new Promise(resolve => {
        const loop = () => {
          const el = (performance.now() - t0) / 1000;
          if (el < card) {
            x.fillStyle = ctx.opts.bg || '#0f1424';
            x.fillRect(0, 0, sz.W, sz.H);
            const a = Math.min(1, el / 0.4) * Math.min(1, (card - el) / 0.3);
            x.save(); x.globalAlpha = Math.max(0, a);
            const fs = Math.round(sz.H * 0.085);
            x.font = '800 ' + fs + 'px ' + FONT;
            x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'middle';
            const lines = [];
            let line = '';
            for (const w of title.split(/\s+/)) {
              const tt = line ? line + ' ' + w : w;
              if (x.measureText(tt).width > sz.W * 0.86 && line) { lines.push(line); line = w; } else line = tt;
            }
            if (line) lines.push(line);
            x.fillStyle = ctx.opts.fg || '#fff';
            lines.forEach((l, i) => x.fillText(l, sz.W / 2, sz.H / 2 + (i - (lines.length - 1) / 2) * fs * 1.25));
            x.restore();
          } else {
            FIT(x, v, Math.min(dur, el - card), sz.W, sz.H);
          }
          ctx.progress(Math.min(0.99, el / total), 'كارت البداية — ' + Math.min(el, total).toFixed(1) + 's / ' + total.toFixed(1) + 's');
          if (el >= total) return resolve();
          requestAnimationFrame(loop);
        };
        requestAnimationFrame(loop);
      });
      await new Promise(r => setTimeout(r, 240));
      rec.stop();
      await stopped;
      try { URL.revokeObjectURL(v.src); } catch (e) {}
      const blob = new Blob(chunks, { type: 'video/webm' });
      return { blob, name: 'warsha-titlecard.webm', info: { dur: +total.toFixed(2), w: sz.W, h: sz.H, bytes: blob.size, card } };
    }
  });

  /* ٩) عد تنازلي قبل الفيديو */
  add({
    id: 'vid-countdown-intro', cat: 'video', ar: 'عد تنازلي قبل الفيديو', ico: '⏳',
    d: 'بيحط عد تنازلي ٣ أو ٥ ثواني قبل ما الفيديو يبدأ.',
    hint: 'العد بياخد من مدة الفيديو نفسه (مش بيطوّله)، فمش بيتأثر بالمدة. مناسب للفيديوهات التعليمية.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'video', label: 'الفيديو' },
      { k: 'from', t: 'select', label: 'يبدأ من', opts: [['3', '٣'], ['5', '٥'], ['10', '١٠']], val: '3' },
      { k: 'color', t: 'color', label: 'لون الرقم', val: '#ffffff' },
    ],
    async run(ctx) {
      const v = await videoEl(ctx.files.file);
      const from = +ctx.opts.from || 3;
      const dur = v.duration;
      const sz = fitTo(v.videoWidth, v.videoHeight, 1080);
      const col = ctx.opts.color || '#ffffff';
      const draw = (x, vid, t, W, H) => {
        FIT(x, vid, t, W, H);
        if (t < from) {
          x.fillStyle = 'rgba(0,0,0,.72)';
          x.fillRect(0, 0, W, H);
          const n = Math.ceil(from - t);
          const fs = Math.round(H * 0.28);
          x.font = '800 ' + fs + 'px ' + FONT;
          x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'ltr';
          const frac = 1 - ((from - t) % 1);
          x.globalAlpha = 0.35 + 0.65 * frac;
          x.fillStyle = col;
          x.fillText(String(n), W / 2, H / 2);
          x.globalAlpha = 1;
        }
      };
      const dec = await audioOf(ctx.files.file);
      const audio = dec ? { channels: dec.channels, sr: dec.sr } : null;
      const r = await recSegs(ctx, { file: ctx.files.file, W: sz.W, H: sz.H, fps: 30, segs: one(v), audio, draw, label: 'عد تنازلي' });
      return { blob: r.blob, name: 'warsha-countdown.webm', info: Object.assign({}, r.info, { from }) };
    }
  });

  /* ١٠) إزالة وميض الإضاءة */
  add({
    id: 'vid-flicker-fix', cat: 'video', ar: 'إزالة وميض الإضاءة', ico: '💡',
    d: 'بيظبط الفريمات اللي إضاءتها بتقل وتزيد (وميض النيون والفلورسنت).',
    hint: 'بيقيس سطوع كل فريم ويسوّيه على المتوسط، فالوميض يختفي من غير ما الصورة تبقى باهتة. تلقائي بالكامل.',
    modes: ['normal', 'auto'],
    autoWhy: 'الوضع التلقائي بيقيس شدة الوميض ويختار القوة — مش موديل.',
    inputs: [
      { k: 'file', t: 'video', label: 'الفيديو' },
      { k: 'strength', t: 'range', label: 'القوة %', min: 20, max: 100, step: 5, val: 80 },
    ],
    async run(ctx) {
      const v = await videoEl(ctx.files.file);
      const dur = v.duration;
      // نقيس متوسط سطوع كل ٠.١ ث
      const small = document.createElement('canvas');
      small.width = 64; small.height = 36;
      const sx = small.getContext('2d', { willReadFrequently: true });
      const stepT = 0.1;
      const lums = [];
      for (let t = 0; t < dur; t += stepT) {
        await seek(v, t);
        sx.drawImage(v, 0, 0, 64, 36);
        const d = sx.getImageData(0, 0, 64, 36).data;
        let s = 0;
        for (let i = 0; i < d.length; i += 4) s += 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
        lums.push(s / (d.length / 4));
      }
      const avg = lums.reduce((a, b) => a + b, 0) / Math.max(1, lums.length);
      let strength = (+ctx.opts.strength || 80) / 100;
      let auto = '';
      if (ctx.mode === 'auto') {
        const dev = Math.sqrt(lums.reduce((a, b) => a + (b - avg) * (b - avg), 0) / Math.max(1, lums.length)) / Math.max(1, avg);
        strength = Math.min(1, Math.max(0.3, dev * 8));
        auto = 'تذبذب ' + (dev * 100).toFixed(1) + '% → قوة ' + Math.round(strength * 100) + '%';
      }
      const sz = fitTo(v.videoWidth, v.videoHeight, 1080);
      const draw = (x, vid, t, W, H) => {
        FIT(x, vid, t, W, H);
        const idx = Math.max(0, Math.min(lums.length - 1, Math.round(t / stepT)));
        const target = avg;
        const gain = 1 + (target / Math.max(1, lums[idx]) - 1) * strength;
        if (Math.abs(gain - 1) > 0.02) {
          x.save();
          x.globalCompositeOperation = gain < 1 ? 'multiply' : 'lighter';
          x.globalAlpha = Math.min(0.6, Math.abs(gain - 1));
          x.fillStyle = gain < 1 ? '#000' : '#fff';
          x.fillRect(0, 0, W, H);
          x.restore();
        }
      };
      const dec = await audioOf(ctx.files.file);
      const audio = dec ? { channels: dec.channels, sr: dec.sr } : null;
      const r = await recSegs(ctx, { file: ctx.files.file, W: sz.W, H: sz.H, fps: 30, segs: one(v), audio, draw, label: 'إزالة وميض' });
      return { blob: r.blob, name: 'warsha-noflicker.webm', info: Object.assign({}, r.info, { strength: Math.round(strength * 100), avgLum: Math.round(avg), auto }) };
    }
  });

  /* ١١) كشف الفريمات السودة */
  add({
    id: 'vid-black-detect', cat: 'video', ar: 'كشف الفريمات السودة', ico: '⬛',
    d: 'بيلاقي الأجزاء السودة في الفيديو ويقصّها لو عايز.',
    hint: 'بيقس سطوع كل فريم، ولو الجزء السود أطول من نصف ثانية بيقولك مكانه ويقصّه. مناسب للفيديوهات اللي بدايتها أو نهايتها سودة.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'video', label: 'الفيديو' },
      { k: 'thr', t: 'range', label: 'حد السواد', min: 4, max: 40, step: 2, val: 14 },
      { k: 'mode', t: 'select', label: 'بعد الكشف', opts: [['cut', 'قص الأجزاء السودة'], ['report', 'تقرير بس']], val: 'cut' },
    ],
    async run(ctx) {
      const v = await videoEl(ctx.files.file);
      const dur = v.duration;
      const thr = +ctx.opts.thr || 14;
      const small = document.createElement('canvas');
      small.width = 64; small.height = 36;
      const sx = small.getContext('2d', { willReadFrequently: true });
      const stepT = 0.1;
      const flags = [];
      for (let t = 0; t < dur; t += stepT) {
        await seek(v, t);
        sx.drawImage(v, 0, 0, 64, 36);
        const d = sx.getImageData(0, 0, 64, 36).data;
        let s = 0;
        for (let i = 0; i < d.length; i += 4) s += 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
        flags.push(s / (d.length / 4) < thr);
      }
      const ranges = [];
      let start = -1;
      for (let i = 0; i < flags.length; i++) {
        if (flags[i] && start < 0) start = i;
        if ((!flags[i] || i === flags.length - 1) && start >= 0) {
          const a = start * stepT, b = (i + (flags[i] ? 1 : 0)) * stepT;
          if (b - a >= 0.5) ranges.push({ from: +a.toFixed(2), to: +b.toFixed(2) });
          start = -1;
        }
      }
      if (ctx.opts.mode === 'report') {
        const txt = 'بداية,نهاية,ثواني\n' + ranges.map(r => r.from + ',' + r.to + ',' + (r.to - r.from).toFixed(2)).join('\n') + '\n';
        return { blob: new Blob([txt], { type: 'text/csv;charset=utf-8' }), name: 'warsha-black-report.csv', info: { ranges: ranges.length, dur: +dur.toFixed(2) } };
      }
      const keep = [];
      let cursor = 0;
      for (const r of ranges) { if (r.from > cursor) keep.push({ from: cursor, to: r.from }); cursor = Math.max(cursor, r.to); }
      if (cursor < dur) keep.push({ from: cursor, to: dur });
      if (!keep.length) throw new Error('كل الفيديو سود بالحد ده — قلّل الحد.');
      const dec = await audioOf(ctx.files.file);
      const audio = dec ? pcmWarp(dec, keep, dec.sr) : null;
      const sz = fitTo(v.videoWidth, v.videoHeight, 1080);
      const r = await recSegs(ctx, { file: ctx.files.file, W: sz.W, H: sz.H, fps: 30, segs: keep, audio, label: 'قص السواد' });
      return { blob: r.blob, name: 'warsha-noblack.webm', info: Object.assign({}, r.info, { found: ranges.length, removed: +(dur - keep.reduce((a, s) => a + (s.to - s.from), 0)).toFixed(2) }) };
    }
  });

  /* ١٢) تقرير مستوى الصوت */
  add({
    id: 'vid-loudness-report', cat: 'video', ar: 'تقرير مستوى الصوت', ico: '📈',
    d: 'بيطلع جدول بمستوى الصوت كل ثانية — تعرف فين الصوت واطي وفين بيزعّق.',
    hint: 'لكل ثانية: أعلى قمة ومتوسط الصوت بالديسيبل. المخرج CSV يفتح في إكسل. مناسب قبل ما تسلّم فيديو لحد.',
    modes: ['normal'],
    inputs: [{ k: 'file', t: 'video', label: 'الفيديو' }],
    async run(ctx) {
      await videoEl(ctx.files.file);
      const dec = await audioOf(ctx.files.file);
      if (!dec) throw new Error('الفيديو ده مفيش فيه صوت.');
      const ch = dec.channels[0], sr = dec.sr;
      const per = sr;
      const rows = ['الثانية,أعلى قمة (ديسيبل),المتوسط (ديسيبل)'];
      let globalPeak = 0, quiet = 0;
      for (let s = 0; s * per < ch.length; s++) {
        let peak = 0, sum = 0, n = 0;
        for (let i = s * per; i < Math.min(ch.length, (s + 1) * per); i++) {
          const a = Math.abs(ch[i]);
          if (a > peak) peak = a;
          sum += ch[i] * ch[i]; n++;
        }
        const rms = Math.sqrt(sum / Math.max(1, n));
        globalPeak = Math.max(globalPeak, peak);
        if (peak < 0.02) quiet++;
        rows.push([s + 1, (20 * Math.log10(Math.max(1e-6, peak))).toFixed(1), (20 * Math.log10(Math.max(1e-6, rms))).toFixed(1)].join(','));
        if (s % 5 === 0) ctx.progress(0.1 + 0.8 * (s * per / ch.length), 'ثانية ' + (s + 1));
      }
      const txt = rows.join('\n') + '\n';
      return { blob: new Blob([txt], { type: 'text/csv;charset=utf-8' }), name: 'warsha-loudness.csv', info: { seconds: rows.length - 1, peakDb: +(20 * Math.log10(Math.max(1e-6, globalPeak))).toFixed(1), quietSeconds: quiet } };
    }
  });

  /* ١٣) صورة موجة الصوت */
  add({
    id: 'vid-waveform-image', cat: 'video', ar: 'صورة موجة الصوت', ico: '📉',
    d: 'بيرسم موجة صوت الفيديو صورة PNG تنفع كخلفية أو غلاف.',
    hint: 'الموجة بتتحسب من الصوت الحقيقي، والشكل بيبان زي برامج المونتاج. المخرج PNG بخلفية شفافة.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'video', label: 'الفيديو' },
      { k: 'color', t: 'color', label: 'لون الموجة', val: '#2fd07a' },
      { k: 'h', t: 'select', label: 'الارتفاع', opts: [['300', '٣٠٠'], ['600', '٦٠٠']], val: '300' },
    ],
    async run(ctx) {
      await videoEl(ctx.files.file);
      const dec = await audioOf(ctx.files.file);
      if (!dec) throw new Error('الفيديو ده مفيش فيه صوت.');
      const W = 1600, H = +ctx.opts.h || 300;
      const c = document.createElement('canvas');
      c.width = W; c.height = H;
      const x = c.getContext('2d');
      const ch = dec.channels[0];
      const per = Math.max(1, Math.floor(ch.length / W));
      let mx = 0.0001;
      const peaks = new Float32Array(W);
      for (let i = 0; i < W; i++) {
        let p = 0;
        for (let k = i * per; k < Math.min(ch.length, (i + 1) * per); k++) { const a = Math.abs(ch[k]); if (a > p) p = a; }
        peaks[i] = p; if (p > mx) mx = p;
      }
      x.fillStyle = ctx.opts.color || '#2fd07a';
      for (let i = 0; i < W; i++) {
        const h = Math.max(1, peaks[i] / mx * H * 0.92);
        x.fillRect(i, (H - h) / 2, 1, h);
      }
      const blob = await new Promise(r => c.toBlob(r, 'image/png'));
      return { blob, name: 'warsha-wave.png', info: { w: W, h: H, dur: +dec.dur.toFixed(2), peak: +mx.toFixed(2) } };
    }
  });

  /* ١٤) ٣ صور مصغّرة مقترحة */
  add({
    id: 'vid-thumbs-3', cat: 'video', ar: '٣ صور مصغّرة مقترحة', ico: '🖼',
    d: 'بيختار أحسن ٣ فريمات في الفيديو وينزلهم ZIP — تختار منهم الكوفر.',
    hint: 'بيقس حِدّة وتفاصيل كل فريم وياخد الأنضف، مع تفريق بينهم في الزمن عشان ما يبقوش نفس اللقطة.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'video', label: 'الفيديو' },
      { k: 'w', t: 'select', label: 'العرض', opts: [['1080', '١٠٨٠'], ['720', '٧٢٠']], val: '1080' },
    ],
    async run(ctx) {
      const v = await videoEl(ctx.files.file);
      const W = +ctx.opts.w || 1080;
      const H = Math.round(W * v.videoHeight / v.videoWidth);
      const c = document.createElement('canvas');
      c.width = 160; c.height = Math.max(2, Math.round(160 * v.videoHeight / v.videoWidth));
      const sx = c.getContext('2d', { willReadFrequently: true });
      const dur = v.duration;
      const cands = [];
      for (let i = 1; i <= 16; i++) {
        const t = dur * i / 17;
        await seek(v, t);
        sx.drawImage(v, 0, 0, c.width, c.height);
        const d = sx.getImageData(0, 0, c.width, c.height).data;
        let sharp = 0, lum = 0;
        for (let k = 0; k < d.length - 4; k += 4) {
          sharp += Math.abs(d[k] - d[k + 4]) + Math.abs(d[k + 1] - d[k + 5]);
          lum += 0.299 * d[k] + 0.587 * d[k + 1] + 0.114 * d[k + 2];
        }
        const n = d.length / 4;
        cands.push({ t, score: sharp / n * Math.min(1, (lum / n) / 90) });
      }
      cands.sort((a, b) => b.score - a.score);
      const picks = [];
      for (const cd of cands) {
        if (picks.length >= 3) break;
        if (picks.every(p => Math.abs(p.t - cd.t) > dur * 0.12)) picks.push(cd);
      }
      while (picks.length < 3 && cands.length > picks.length) picks.push(cands[picks.length]);
      picks.sort((a, b) => a.t - b.t);
      const out = document.createElement('canvas');
      out.width = W; out.height = H;
      const ox = out.getContext('2d');
      const items = [];
      for (let i = 0; i < picks.length; i++) {
        await seek(v, picks[i].t);
        ox.drawImage(v, 0, 0, W, H);
        const blob = await new Promise(r => out.toBlob(r, 'image/jpeg', 0.93));
        items.push({ name: 'cover-' + (i + 1) + '-' + picks[i].t.toFixed(1) + 's.jpg', bytes: new Uint8Array(await blob.arrayBuffer()) });
        ctx.progress(0.5 + 0.45 * ((i + 1) / picks.length), 'كوفر ' + (i + 1));
      }
      const z = await call('zip.make', { items }, [], ctx.progress);
      return { blob: new Blob([z.buf], { type: 'application/zip' }), name: 'warsha-covers.zip', info: { picks: picks.map(p => +p.t.toFixed(2)), w: W, h: H, bytes: z.info.bytes } };
    }
  });

  /* ١٥) تمويه حركي */
  add({
    id: 'vid-motion-blur', cat: 'video', ar: 'تمويه حركي', ico: '💫',
    d: 'بيضيف إحساس الحركة السريعة بخلط الفريم بسرعة الحركة.',
    hint: 'بيخلط كل فريم باللي قبله بنسبة تختارها، فالنقلات السريعة تبان أطبع. مش تمويه حقيقي من الكاميرا — تأثير مونتاج.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'video', label: 'الفيديو' },
      { k: 'amount', t: 'range', label: 'القوة %', min: 10, max: 70, step: 5, val: 35 },
    ],
    async run(ctx) {
      const v = await videoEl(ctx.files.file);
      const sz = fitTo(v.videoWidth, v.videoHeight, 720);
      const amt = (+ctx.opts.amount || 35) / 100;
      const prev = document.createElement('canvas');
      prev.width = sz.W; prev.height = sz.H;
      const px = prev.getContext('2d');
      const cur = document.createElement('canvas');
      cur.width = sz.W; cur.height = sz.H;
      const cx2 = cur.getContext('2d');
      let has = false;
      const draw = (x, vid, t, W, H) => {
        FIT(cx2, vid, t, W, H);
        x.drawImage(cur, 0, 0);
        if (has) { x.globalAlpha = amt; x.drawImage(prev, 0, 0, W, H); x.globalAlpha = 1; }
        px.drawImage(x.canvas, 0, 0, W, H);
        has = true;
      };
      const dec = await audioOf(ctx.files.file);
      const audio = dec ? { channels: dec.channels, sr: dec.sr } : null;
      const r = await recSegs(ctx, { file: ctx.files.file, W: sz.W, H: sz.H, fps: 30, segs: one(v), audio, draw, label: 'تمويه حركي' });
      return { blob: r.blob, name: 'warsha-motionblur.webm', info: Object.assign({}, r.info, { amount: Math.round(amt * 100) }) };
    }
  });

  T.TOOLS.push(...OUT);
})();
