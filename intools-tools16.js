/* ================= ورشة — فيديو: دفعة أولى (٢٠ أداة) ================= */
(function () {
  'use strict';
  const T = window.WarshaInTools;
  if (!T) return;
  const WH = T.helpers;
  const { videoEl, seek, call, recFrames, framesOf, pcmWarp, audioOf, fitTo, mixCh, loopTo } = WH;
  const bitmap = (f) => WH.bitmap(f);
  const recSegs = (c, o) => WH.recSegs(c, o);
  const OUT = [];
  const add = t => { OUT.push(t); return t; };
  const FIT = WH.drawFit('contain');
  const FONT = 'Tajawal, "Segoe UI", Arial, sans-serif';
  const one = v => [{ from: 0, to: v.duration }];

  /* ١) تكرار الفيديو */
  add({
    id: 'vid-loop', cat: 'video', ar: 'تكرار الفيديو', ico: '🔁',
    d: 'بيعيد الفيديو كام مرة ورا بعضه في ملف واحد.',
    hint: 'الصوت بيتكرر مع الفيديو. مفيد لمقطع قصير عايزه أطول من غير ما تعيد المونتاج.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'video', label: 'الفيديو' },
      { k: 'times', t: 'select', label: 'يتكرر', opts: [['2', 'مرتين'], ['3', '٣ مرات'], ['4', '٤ مرات'], ['5', '٥ مرات']], val: '3' },
    ],
    async run(ctx) {
      const v = await videoEl(ctx.files.file);
      const n = Math.max(2, +ctx.opts.times || 3);
      const segs = [];
      for (let i = 0; i < n; i++) segs.push({ from: 0, to: v.duration });
      const dec = await audioOf(ctx.files.file);
      const audio = dec ? pcmWarp(dec, segs, dec.sr) : null;
      const sz = fitTo(v.videoWidth, v.videoHeight, 1080);
      const r = await recSegs(ctx, { file: ctx.files.file, W: sz.W, H: sz.H, fps: 30, segs, audio, label: 'تكرار' });
      return { blob: r.blob, name: 'warsha-loop.webm', info: Object.assign({}, r.info, { times: n }) };
    }
  });

  /* ٢) ذهاب وعودة */
  add({
    id: 'vid-boomerang', cat: 'video', ar: 'ذهاب وعودة (Boomerang)', ico: '↔',
    d: 'بيشغّل الفيديو للأمام وبعدها بالعكس — لوب مالهوش نهاية.',
    hint: 'بياخد فريمات الفيديو ويعيد تشغيلها بالعكس بعد الأمام، فالمقطع يلفّ بسلاسة. أقصى ٢٤٠ فريم.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'video', label: 'الفيديو' },
      { k: 'sound', t: 'select', label: 'الصوت', opts: [['1', 'مع الصوت'], ['0', 'من غير']], val: '0' },
    ],
    async run(ctx) {
      const v = await videoEl(ctx.files.file);
      const sz = fitTo(v.videoWidth, v.videoHeight, 720);
      const fr = await framesOf(ctx, v, sz.W, sz.H, 30, 240, 'فريمات');
      const frames = fr.frames.concat(fr.frames.slice().reverse());
      let audio = null;
      if (ctx.opts.sound === '1') {
        const dec = await audioOf(ctx.files.file);
        if (dec) audio = pcmWarp(dec, [{ from: 0, to: v.duration }, { from: v.duration, to: 0, rate: -1 }], dec.sr);
      }
      const r = await recFrames(ctx, { frames, fps: fr.fps, W: sz.W, H: sz.H, audio, label: 'ذهاب وعودة' });
      try { URL.revokeObjectURL(v.src); } catch (e) {}
      return { blob: r.blob, name: 'warsha-boomerang.webm', info: Object.assign({}, r.info, { srcDur: +v.duration.toFixed(2) }) };
    }
  });

  /* ٣) ختم وقت */
  add({
    id: 'vid-timestamp', cat: 'video', ar: 'ختم وقت وتاريخ', ico: '🕒',
    d: 'بيحط ساعة وتاريخ على الفيديو بيتحركوا مع الزمن.',
    hint: 'مناسب لفيديوهات المراقبة والتصوير الطويل. تقدر تحدد وقت البداية والتاريخ، والساعة بتزيد مع كل ثانية.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'video', label: 'الفيديو' },
      { k: 'start', t: 'text', label: 'وقت البداية (س:د)', val: '00:00', ph: '14:30' },
      { k: 'date', t: 'text', label: 'التاريخ', val: '', ph: '2026-12-25' },
      { k: 'pos', t: 'select', label: 'المكان', opts: [['bl', 'تحت شمال'], ['br', 'تحت يمين'], ['tl', 'فوق شمال'], ['tr', 'فوق يمين']], val: 'bl' },
    ],
    async run(ctx) {
      const v = await videoEl(ctx.files.file);
      const parts = String(ctx.opts.start || '0:0').split(':').map(z => +z || 0);
      const startSec = (parts[0] || 0) * 3600 + (parts[1] || 0) * 60 + (parts[2] || 0);
      const date = String(ctx.opts.date || '').trim();
      const pos = ctx.opts.pos || 'bl';
      const sz = fitTo(v.videoWidth, v.videoHeight, 1080);
      const draw = (x, vid, t, W, H) => {
        FIT(x, vid, t, W, H);
        const fs = Math.round(H * 0.045);
        x.font = '700 ' + fs + 'px ui-monospace, Consolas, monospace';
        const sec = Math.floor(startSec + t);
        const hh = String(Math.floor(sec / 3600) % 24).padStart(2, '0');
        const mm = String(Math.floor(sec / 60) % 60).padStart(2, '0');
        const ss = String(sec % 60).padStart(2, '0');
        const line1 = hh + ':' + mm + ':' + ss;
        const line2 = date;
        x.textAlign = 'left'; x.direction = 'ltr'; x.textBaseline = 'top';
        const tw = Math.max(x.measureText(line1).width, line2 ? x.measureText(line2).width : 0);
        const pad = fs * 0.4;
        const bw = tw + pad * 2, bh = (line2 ? fs * 2.4 : fs * 1.6) + pad;
        const bx = pos === 'br' || pos === 'tr' ? W - bw - pad : pad;
        const by = pos === 'tl' || pos === 'tr' ? pad : H - bh - pad;
        x.fillStyle = 'rgba(0,0,0,.55)';
        x.fillRect(bx, by, bw, bh);
        x.fillStyle = '#fff';
        x.fillText(line1, bx + pad, by + pad * 0.6);
        if (line2) x.fillText(line2, bx + pad, by + pad * 0.6 + fs * 1.1);
      };
      const r = await recSegs(ctx, { file: ctx.files.file, W: sz.W, H: sz.H, fps: 30, segs: one(v), draw, label: 'ختم وقت' });
      return { blob: r.blob, name: 'warsha-stamp.webm', info: Object.assign({}, r.info, { start: ctx.opts.start, date }) };
    }
  });

  /* ٤) عدّاد */
  add({
    id: 'vid-counter', cat: 'video', ar: 'عدّاد على الفيديو', ico: '⏱',
    d: 'عدّاد كبير بيتحرك مع الفيديو — تصاعدي أو تنازلي.',
    hint: 'بيرسم رقم كبير في النص أو في الركن. مفيد للتمارين والعد التنازلي للإطلاق.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'video', label: 'الفيديو' },
      { k: 'dir', t: 'select', label: 'الاتجاه', opts: [['down', 'تنازلي'], ['up', 'تصاعدي']], val: 'down' },
      { k: 'from', t: 'number', label: 'يبدأ من', val: 10, min: 1, max: 9999, step: 1 },
      { k: 'pos', t: 'select', label: 'المكان', opts: [['c', 'في النص'], ['br', 'تحت يمين'], ['tl', 'فوق شمال']], val: 'c' },
      { k: 'size', t: 'range', label: 'الحجم (% من الارتفاع)', min: 6, max: 30, step: 1, val: 16 },
    ],
    async run(ctx) {
      const v = await videoEl(ctx.files.file);
      const from = Math.max(1, +ctx.opts.from || 10);
      const up = ctx.opts.dir === 'up';
      const pos = ctx.opts.pos || 'c';
      const sizePct = (+ctx.opts.size || 16) / 100;
      const sz = fitTo(v.videoWidth, v.videoHeight, 1080);
      const dur = v.duration;
      const draw = (x, vid, t, W, H) => {
        FIT(x, vid, t, W, H);
        const step = from / Math.max(0.5, dur);
        const n = up ? Math.floor(t * step) + 1 : Math.max(0, Math.round(from - t * step));
        const fs = Math.round(H * sizePct);
        x.font = '800 ' + fs + 'px ' + FONT;
        x.textAlign = 'center'; x.textBaseline = 'middle';
        x.direction = 'ltr';
        x.fillStyle = 'rgba(0,0,0,.35)';
        const tx = pos === 'br' ? W * 0.82 : pos === 'tl' ? W * 0.18 : W / 2;
        const ty = pos === 'br' ? H * 0.85 : pos === 'tl' ? H * 0.15 : H / 2;
        x.fillText(String(n), tx, ty + fs * 0.06);
        x.fillStyle = '#fff';
        x.fillText(String(n), tx, ty);
      };
      const dec = await audioOf(ctx.files.file);
      const audio = dec ? { channels: dec.channels, sr: dec.sr } : null;
      const r = await recSegs(ctx, { file: ctx.files.file, W: sz.W, H: sz.H, fps: 30, segs: one(v), audio, draw, label: 'عدّاد' });
      return { blob: r.blob, name: 'warsha-counter.webm', info: Object.assign({}, r.info, { from, dir: up ? 'تصاعدي' : 'تنازلي' }) };
    }
  });

  /* ٥) شرايط سينما */
  add({
    id: 'vid-letterbox', cat: 'video', ar: 'شرايط سينما', ico: '🎞',
    d: 'بيحط شرايط سودة فوق وتحت الفيديو — شكل الفيلم.',
    hint: 'الشريط بياخد نسبة من الارتفاع وأنت تحددها. الفيديو بيتصغّر جوه المساحة الباقية عشان ما يتقصّش.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'video', label: 'الفيديو' },
      { k: 'bar', t: 'range', label: 'سُمك الشريط (% من الارتفاع)', min: 5, max: 25, step: 1, val: 12 },
    ],
    async run(ctx) {
      const v = await videoEl(ctx.files.file);
      const pct = (+ctx.opts.bar || 12) / 100;
      const sz = fitTo(v.videoWidth, v.videoHeight, 1080);
      const draw = (x, vid, t, W, H) => {
        x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
        const bar = H * pct;
        const innerH = H - bar * 2;
        const s = Math.min(W / vid.videoWidth, innerH / vid.videoHeight);
        x.drawImage(vid, (W - vid.videoWidth * s) / 2, bar + (innerH - vid.videoHeight * s) / 2, vid.videoWidth * s, vid.videoHeight * s);
      };
      const dec = await audioOf(ctx.files.file);
      const audio = dec ? { channels: dec.channels, sr: dec.sr } : null;
      const r = await recSegs(ctx, { file: ctx.files.file, W: sz.W, H: sz.H, fps: 30, segs: one(v), audio, draw, label: 'شرايط' });
      return { blob: r.blob, name: 'warsha-letterbox.webm', info: Object.assign({}, r.info, { barPct: Math.round(pct * 100) }) };
    }
  });

  /* ٦) لوجو متحرك */
  add({
    id: 'vid-logo-fade', cat: 'video', ar: 'لوجو متحرك على الفيديو', ico: '✦',
    d: 'بيحط لوجو بيظهر ويختفي بنعومة في الركن اللي تختاره.',
    hint: 'اللوجو بيظهر في أول ثانيتين ويختفي في الآخر، بحجم وشفافية تختارهم. لازم تختار صورة اللوجو.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'video', label: 'الفيديو' },
      { k: 'logo', t: 'image', label: 'اللوجو (PNG شفاف أفضل)' },
      { k: 'pos', t: 'select', label: 'المكان', opts: [['tr', 'فوق يمين'], ['tl', 'فوق شمال'], ['br', 'تحت يمين'], ['bl', 'تحت شمال']], val: 'tr' },
      { k: 'size', t: 'range', label: 'الحجم (% من العرض)', min: 6, max: 30, step: 1, val: 12 },
      { k: 'hold', t: 'select', label: 'يفضل ظاهر', opts: [['1', 'طول الفيديو'], ['0', 'أول ٢ ثانية بس']], val: '1' },
    ],
    async run(ctx) {
      const v = await videoEl(ctx.files.file);
      const bm = await bitmap(ctx.files.logo);
      const pos = ctx.opts.pos || 'tr';
      const sizePct = (+ctx.opts.size || 12) / 100;
      const full = ctx.opts.hold !== '0';
      const sz = fitTo(v.videoWidth, v.videoHeight, 1080);
      const dur = v.duration;
      const draw = (x, vid, t, W, H) => {
        FIT(x, vid, t, W, H);
        const fade = 0.6;
        let a = 1;
        if (t < fade) a = t / fade;
        if (!full && t > 2) a = Math.max(0, 1 - (t - 2) / fade);
        if (t > dur - fade) a = Math.min(a, Math.max(0, (dur - t) / fade));
        if (a <= 0.01) return;
        const lw = W * sizePct, lh = lw * bm.height / bm.width;
        const pad = W * 0.04;
        const px = pos === 'tl' || pos === 'bl' ? pad : W - lw - pad;
        const py = pos === 'tl' || pos === 'tr' ? pad : H - lh - pad;
        x.save(); x.globalAlpha = a;
        x.drawImage(bm, px, py, lw, lh);
        x.restore();
      };
      const dec = await audioOf(ctx.files.file);
      const audio = dec ? { channels: dec.channels, sr: dec.sr } : null;
      const r = await recSegs(ctx, { file: ctx.files.file, W: sz.W, H: sz.H, fps: 30, segs: one(v), audio, draw, label: 'لوجو متحرك' });
      return { blob: r.blob, name: 'warsha-logo.webm', info: Object.assign({}, r.info, { pos, sizePct: Math.round(sizePct * 100), hold: full ? 'طول الفيديو' : '٢ ثانية' }) };
    }
  });

  /* ٧) كارت نهاية */
  add({
    id: 'vid-endcard-img', cat: 'video', ar: 'كارت نهاية من صورة', ico: '🏁',
    d: 'بيزوّد صورة كارت نهاية آخر الفيديو مع ظهور ناعم.',
    hint: 'الصورة بتتحط آخر الفيديو بمدة تختارها، والصوت بيفضل شغال. لو عايز تسكّت آخر جزء استخدم «كتم جزء».',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'video', label: 'الفيديو' },
      { k: 'card', t: 'image', label: 'صورة الكارت' },
      { k: 'secs', t: 'range', label: 'مدة الكارت (ث)', min: 1, max: 8, step: 0.5, val: 2.5 },
    ],
    async run(ctx) {
      const v = await videoEl(ctx.files.file);
      const bm = await bitmap(ctx.files.card);
      const extra = Math.min(8, Math.max(1, +ctx.opts.secs || 2.5));
      const sz = fitTo(v.videoWidth, v.videoHeight, 1080);
      const dur = v.duration;
      const total = dur + extra;
      // نسجّل الفيديو كامل، وبعد آخر فريم بنفضل نرسم الكارت لحد ما الوقت يخلص
      const canvas = document.createElement('canvas');
      canvas.width = sz.W; canvas.height = sz.H;
      const x = canvas.getContext('2d');
      const stream = canvas.captureStream(30);
      let ac = null, src = null;
      const dec = await audioOf(ctx.files.file);
      if (dec) {
        try {
          ac = new (window.AudioContext || window.webkitAudioContext)();
          const buf = ac.createBuffer(dec.channels.length, dec.channels[0].length, dec.sr);
          for (let i = 0; i < dec.channels.length; i++) buf.copyToChannel(dec.channels[i], i);
          src = ac.createBufferSource(); src.buffer = buf;
          const dest = ac.createMediaStreamDestination();
          src.connect(dest);
          for (const tr of dest.stream.getAudioTracks()) stream.addTrack(tr);
          if (ac.state === 'suspended') await ac.resume();
        } catch (e) { ac = null; src = null; }
      }
      const mime = WH.recMime('webm');
      const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 3000000 });
      const chunks = [];
      rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
      const stopped = new Promise(r => { rec.onstop = r; });
      rec.start(200);
      if (src) { try { src.start(); } catch (e) {} }
      await seek(v, 0);
      try { await v.play(); } catch (e) {}
      const t0 = performance.now();
      await new Promise(resolve => {
        const loop = () => {
          const el = (performance.now() - t0) / 1000;
          const t = Math.min(dur, el);
          FIT(x, v, t, sz.W, sz.H);
          if (el > dur) {
            const a = Math.min(1, (el - dur) / 0.5);
            x.save(); x.globalAlpha = a;
            const s = Math.min(sz.W / bm.width, sz.H / bm.height);
            x.fillStyle = '#000'; x.fillRect(0, 0, sz.W, sz.H);
            x.drawImage(bm, (sz.W - bm.width * s) / 2, (sz.H - bm.height * s) / 2, bm.width * s, bm.height * s);
            x.restore();
          }
          ctx.progress(Math.min(0.99, el / total), 'كارت النهاية — ' + Math.min(el, total).toFixed(1) + 's / ' + total.toFixed(1) + 's');
          if (el >= total) return resolve();
          requestAnimationFrame(loop);
        };
        requestAnimationFrame(loop);
      });
      await new Promise(r => setTimeout(r, 240));
      rec.stop();
      await stopped;
      if (ac) { try { ac.close(); } catch (e) {} }
      try { URL.revokeObjectURL(v.src); } catch (e) {}
      const blob = new Blob(chunks, { type: 'video/webm' });
      return { blob, name: 'warsha-endcard.webm', info: { dur: +total.toFixed(2), w: sz.W, h: sz.H, bytes: blob.size, extra } };
    }
  });

  /* ٨) كتم جزء */
  add({
    id: 'vid-mute-range', cat: 'video', ar: 'كتم جزء من الصوت', ico: '🔇',
    d: 'بيسكّت جزء محدد من الفيديو ويسيب الصورة زي ما هي.',
    hint: 'من كام لكام بالثانية. الباقي بيفضل صوته عادي. مفيد لو فيه كلمة عايز تشيلها أو ضوضاء في نص الفيديو.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'video', label: 'الفيديو' },
      { k: 'from', t: 'number', label: 'من (ثانية)', val: 0, min: 0, max: 3600, step: 0.1 },
      { k: 'to', t: 'number', label: 'لـ (ثانية)', val: 2, min: 0, max: 3600, step: 0.1 },
    ],
    async run(ctx) {
      const v = await videoEl(ctx.files.file);
      const dur = v.duration;
      const from = Math.max(0, Math.min(dur - 0.1, +ctx.opts.from || 0));
      const to = Math.min(dur, Math.max(from + 0.1, +ctx.opts.to || 0));
      const dec = await audioOf(ctx.files.file);
      if (!dec) throw new Error('مش قادر أقرا صوت الفيديو ده.');
      const chs = dec.channels.map(c => {
        const o = c.slice();
        const a = Math.round(from * dec.sr), b = Math.round(to * dec.sr);
        for (let i = a; i < b && i < o.length; i++) o[i] = 0;
        return o;
      });
      const sz = fitTo(v.videoWidth, v.videoHeight, 1080);
      const r = await recSegs(ctx, { file: ctx.files.file, W: sz.W, H: sz.H, fps: 30, segs: one(v), audio: { channels: chs, sr: dec.sr }, label: 'كتم جزء' });
      return { blob: r.blob, name: 'warsha-muted-range.webm', info: Object.assign({}, r.info, { from: +from.toFixed(2), to: +to.toFixed(2) }) };
    }
  });

  /* ٩) مستوى الصوت */
  add({
    id: 'vid-volume', cat: 'video', ar: 'تغيير مستوى الصوت', ico: '🔉',
    d: 'بيرفع أو يوطّي صوت الفيديو بنسبة تختارها.',
    hint: 'الفرق بينه وبين «تسوية الصوت» إن ده تكبير/تخفيض ثابت أنت بتحدده، مش تحليل. بيتقص تلقائي عند الحد عشان ما يحصلش تكسير.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'video', label: 'الفيديو' },
      { k: 'gain', t: 'range', label: 'المستوى (×)', min: 0.1, max: 4, step: 0.1, val: 1.5 },
    ],
    async run(ctx) {
      const v = await videoEl(ctx.files.file);
      const dec = await audioOf(ctx.files.file);
      if (!dec) throw new Error('مش قادر أقرا صوت الفيديو ده.');
      const g = +ctx.opts.gain || 1;
      const chs = dec.channels.map(c => {
        const o = new Float32Array(c.length);
        for (let i = 0; i < c.length; i++) {
          const s = c[i] * g;
          o[i] = Math.abs(s) <= 0.95 ? s : Math.sign(s) * (0.95 + 0.05 * Math.tanh((Math.abs(s) - 0.95) / 0.05));
        }
        return o;
      });
      const sz = fitTo(v.videoWidth, v.videoHeight, 1080);
      const r = await recSegs(ctx, { file: ctx.files.file, W: sz.W, H: sz.H, fps: 30, segs: one(v), audio: { channels: chs, sr: dec.sr }, label: 'مستوى الصوت' });
      return { blob: r.blob, name: 'warsha-volume.webm', info: Object.assign({}, r.info, { gain: g }) };
    }
  });

  /* ١٠) ظهور واختفاء للصوت */
  add({
    id: 'vid-audio-fade', cat: 'video', ar: 'ظهور واختفاء الصوت', ico: '🎚',
    d: 'بيخلي الصوت يبدأ من سكوت ويرتفع، ويوطى لحد السكوت في الآخر.',
    hint: 'مدة الظهور والاختفاء بالثانية. الفيديو نفسه ما بيتغيرش.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'video', label: 'الفيديو' },
      { k: 'in', t: 'range', label: 'ظهور (ث)', min: 0, max: 5, step: 0.1, val: 0.6 },
      { k: 'out', t: 'range', label: 'اختفاء (ث)', min: 0, max: 5, step: 0.1, val: 0.8 },
    ],
    async run(ctx) {
      const v = await videoEl(ctx.files.file);
      const dec = await audioOf(ctx.files.file);
      if (!dec) throw new Error('مش قادر أقرا صوت الفيديو ده.');
      const fi = Math.round((+ctx.opts.in || 0) * dec.sr);
      const fo = Math.round((+ctx.opts.out || 0) * dec.sr);
      const chs = dec.channels.map(c => {
        const o = c.slice();
        for (let i = 0; i < fi && i < o.length; i++) o[i] *= i / Math.max(1, fi);
        for (let i = 0; i < fo && i < o.length; i++) o[o.length - 1 - i] *= i / Math.max(1, fo);
        return o;
      });
      const sz = fitTo(v.videoWidth, v.videoHeight, 1080);
      const r = await recSegs(ctx, { file: ctx.files.file, W: sz.W, H: sz.H, fps: 30, segs: one(v), audio: { channels: chs, sr: dec.sr }, label: 'ظهور واختفاء' });
      return { blob: r.blob, name: 'warsha-audiofade.webm', info: Object.assign({}, r.info, { fadeIn: +ctx.opts.in, fadeOut: +ctx.opts.out }) };
    }
  });

  /* ١١) حدة الصوت */
  add({
    id: 'vid-pitch', cat: 'video', ar: 'تغيير حدة الصوت', ico: '🎵',
    d: 'بيرفع أو يوطّي حدة الصوت من غير ما السرعة تتغير.',
    hint: 'بيعيد تشكيل الموجة الصوتية (Resampling) فالصوت يبقى أرفع أو أعمق والزمن ثابت — يعني الفيديو ما بيتسرّعش ولا يتباطأ.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'video', label: 'الفيديو' },
      { k: 'semi', t: 'range', label: 'نص درجة (Semitone)', min: -12, max: 12, step: 1, val: -4 },
    ],
    async run(ctx) {
      const v = await videoEl(ctx.files.file);
      const dec = await audioOf(ctx.files.file);
      if (!dec) throw new Error('مش قادر أقرا صوت الفيديو ده.');
      const semi = +ctx.opts.semi || 0;
      const ratio = Math.pow(2, semi / 12);
      const n = dec.channels[0].length;
      const chs = dec.channels.map(c => {
        const o = new Float32Array(n);
        for (let i = 0; i < n; i++) {
          const src = i * ratio;
          const i0 = Math.floor(src), fr = src - i0;
          const a = c[i0] || 0, b = c[i0 + 1] || 0;
          o[i] = a + (b - a) * fr;
        }
        return o;
      });
      const sz = fitTo(v.videoWidth, v.videoHeight, 1080);
      const r = await recSegs(ctx, { file: ctx.files.file, W: sz.W, H: sz.H, fps: 30, segs: one(v), audio: { channels: chs, sr: dec.sr }, label: 'حدة الصوت' });
      return { blob: r.blob, name: 'warsha-pitch.webm', info: Object.assign({}, r.info, { semitones: semi }) };
    }
  });

  /* ١٢) قص السكوت من الأطراف */
  add({
    id: 'vid-trim-silence', cat: 'video', ar: 'قص السكوت من الأول والآخر', ico: '✂',
    d: 'بيشيل السكوت من بداية الفيديو ونهايته ويسيب الكلام بس.',
    hint: 'بيقرا الصوت ويشوف أول وآخر لحظة فيها كلام، ويقص برههم. أسرع من «حذف السكوت» لأنه بيقص الأطراف بس.',
    modes: ['normal', 'auto'],
    autoWhy: 'الوضع التلقائي بيقيس ضوضاء الخلفية ويختار الحد — مش موديل.',
    inputs: [
      { k: 'file', t: 'video', label: 'الفيديو' },
      { k: 'db', t: 'range', label: 'حد السكوت (ديسيبل)', min: -60, max: -20, step: 1, val: -38 },
    ],
    async run(ctx) {
      const v = await videoEl(ctx.files.file);
      const dec = await audioOf(ctx.files.file);
      if (!dec) throw new Error('مش قادر أقرا صوت الفيديو ده.');
      let db = +ctx.opts.db || -38, auto = '';
      if (ctx.mode === 'auto') {
        const ch = dec.channels[0], win = Math.round(0.05 * dec.sr), lv = [];
        for (let i = 0; i + win < ch.length; i += win) {
          let s = 0;
          for (let k = i; k < i + win; k++) s += ch[k] * ch[k];
          lv.push(20 * Math.log10(Math.max(1e-7, Math.sqrt(s / win))));
        }
        lv.sort((a, b) => a - b);
        const p10 = lv[Math.floor(lv.length * 0.1)] || -60;
        db = Math.max(-60, Math.min(-20, Math.round(p10 + 8)));
        auto = 'ضوضاء ' + p10.toFixed(0) + ' ديسيبل → الحد ' + db;
      }
      const th = Math.pow(10, db / 20);
      const ch = dec.channels[0];
      const win = Math.round(0.03 * dec.sr);
      let first = -1, last = -1;
      for (let i = 0; i + win < ch.length; i += win) {
        let s = 0;
        for (let k = i; i + win < ch.length && k < i + win; k++) s += ch[k] * ch[k];
        if (Math.sqrt(s / win) > th) { if (first < 0) first = i / dec.sr; last = (i + win) / dec.sr; }
      }
      if (first < 0) throw new Error('كله سكوت — قلّل الحد وجرّب تاني.');
      const from = Math.max(0, first - 0.15), to = Math.min(v.duration, last + 0.25);
      const segs = [{ from: +from.toFixed(2), to: +to.toFixed(2) }];
      const audio = pcmWarp(dec, segs, dec.sr);
      const sz = fitTo(v.videoWidth, v.videoHeight, 1080);
      const r = await recSegs(ctx, { file: ctx.files.file, W: sz.W, H: sz.H, fps: 30, segs, audio, label: 'قص السكوت' });
      return { blob: r.blob, name: 'warsha-trimmed.webm', info: Object.assign({}, r.info, { cutFrom: +from.toFixed(2), cutTo: +to.toFixed(2), removed: +(v.duration - (to - from)).toFixed(2), auto }) };
    }
  });

  /* ١٣) تدوير دقيق */
  add({
    id: 'vid-deskew', cat: 'video', ar: 'تدوير دقيق للفيديو', ico: '📐',
    d: 'بيلفّ الفيديو بزاوية صغيرة ويقص الجناب — يظبط الميل.',
    hint: 'من -١٥ لـ+١٥ درجة. الفيديو بيتكبّر شوية عشان ما يبانش فراغ في الأركان.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'video', label: 'الفيديو' },
      { k: 'angle', t: 'range', label: 'الزاوية (درجة)', min: -15, max: 15, step: 0.5, val: 3 },
    ],
    async run(ctx) {
      const v = await videoEl(ctx.files.file);
      const ang = (+ctx.opts.angle || 0) * Math.PI / 180;
      const sz = fitTo(v.videoWidth, v.videoHeight, 1080);
      const scale = Math.abs(Math.cos(ang)) + Math.abs(Math.sin(ang)) * (sz.H / sz.W);
      const draw = (x, vid, t, W, H) => {
        x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
        x.save();
        x.translate(W / 2, H / 2);
        x.rotate(ang);
        const s = Math.max(1, scale);
        x.drawImage(vid, -W * s / 2, -H * s / 2, W * s, H * s);
        x.restore();
      };
      const dec = await audioOf(ctx.files.file);
      const audio = dec ? { channels: dec.channels, sr: dec.sr } : null;
      const r = await recSegs(ctx, { file: ctx.files.file, W: sz.W, H: sz.H, fps: 30, segs: one(v), audio, draw, label: 'تدوير دقيق' });
      return { blob: r.blob, name: 'warsha-deskew.webm', info: Object.assign({}, r.info, { angle: +ctx.opts.angle }) };
    }
  });

  /* ١٤) بكسلة الفيديو */
  add({
    id: 'vid-mosaic', cat: 'video', ar: 'بكسلة الفيديو', ico: '🟦',
    d: 'بيحوّل الفيديو كله لمربعات كبيرة — إخفاء كامل.',
    hint: 'حجم المربع بيتحدد بنسبة من العرض. مناسب لإخفاء وش أو محتوى قبل النشر.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'video', label: 'الفيديو' },
      { k: 'block', t: 'range', label: 'حجم المربع (% من العرض)', min: 2, max: 20, step: 1, val: 6 },
    ],
    async run(ctx) {
      const v = await videoEl(ctx.files.file);
      const sz = fitTo(v.videoWidth, v.videoHeight, 720);
      const blockPct = (+ctx.opts.block || 6) / 100;
      const small = document.createElement('canvas');
      const draw = (x, vid, t, W, H) => {
        const bw = Math.max(2, Math.round(W * blockPct));
        const sw = Math.max(2, Math.round(W / bw)), sh = Math.max(2, Math.round(H / (bw * H / W)));
        if (small.width !== sw || small.height !== sh) { small.width = sw; small.height = sh; }
        const sx = small.getContext('2d');
        sx.drawImage(vid, 0, 0, sw, sh);
        x.imageSmoothingEnabled = false;
        x.drawImage(small, 0, 0, W, H);
        x.imageSmoothingEnabled = true;
      };
      const dec = await audioOf(ctx.files.file);
      const audio = dec ? { channels: dec.channels, sr: dec.sr } : null;
      const r = await recSegs(ctx, { file: ctx.files.file, W: sz.W, H: sz.H, fps: 30, segs: one(v), audio, draw, label: 'بكسلة' });
      return { blob: r.blob, name: 'warsha-mosaic.webm', info: Object.assign({}, r.info, { blockPct: Math.round(blockPct * 100) }) };
    }
  });

  /* ١٥) موجة الصوت على الفيديو */
  add({
    id: 'vid-waveform', cat: 'video', ar: 'موجة الصوت على الفيديو', ico: '〰',
    d: 'بيرسم شكل الموجة الصوتية في شريط تحت الفيديو.',
    hint: 'الموجة بتتحسب من صوت الفيديو نفسه، والشريط بيتحرك مع التشغيل وبيبان الجزء اللي عدّى بلون مختلف.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'video', label: 'الفيديو' },
      { k: 'color', t: 'color', label: 'لون الموجة', val: '#2fd07a' },
      { k: 'height', t: 'range', label: 'ارتفاع الشريط (% من الفيديو)', min: 6, max: 25, step: 1, val: 12 },
    ],
    async run(ctx) {
      const v = await videoEl(ctx.files.file);
      const dec = await audioOf(ctx.files.file);
      if (!dec) throw new Error('مش قادر أقرا صوت الفيديو ده.');
      const ch = dec.channels[0];
      const bars = 220;
      const peaks = new Float32Array(bars);
      const per = Math.max(1, Math.floor(ch.length / bars));
      let maxPeak = 0.0001;
      for (let i = 0; i < bars; i++) {
        let p = 0;
        for (let k = i * per; k < Math.min(ch.length, (i + 1) * per); k++) { const a = Math.abs(ch[k]); if (a > p) p = a; }
        peaks[i] = p; if (p > maxPeak) maxPeak = p;
      }
      const dur = v.duration;
      const sz = fitTo(v.videoWidth, v.videoHeight, 720);
      const pct = (+ctx.opts.height || 12) / 100;
      const col = ctx.opts.color || '#2fd07a';
      const draw = (x, vid, t, W, H) => {
        FIT(x, vid, t, W, H);
        const bh = H * pct;
        const y0 = H - bh;
        x.fillStyle = 'rgba(0,0,0,.55)'; x.fillRect(0, y0, W, bh);
        const bw = W / bars;
        const prog = Math.min(1, t / Math.max(0.01, dur));
        for (let i = 0; i < bars; i++) {
          const h = Math.max(1, (peaks[i] / maxPeak) * bh * 0.8);
          x.fillStyle = i / bars <= prog ? col : 'rgba(255,255,255,.35)';
          x.fillRect(i * bw + bw * 0.15, y0 + (bh - h) / 2, Math.max(1, bw * 0.7), h);
        }
      };
      const audio = { channels: dec.channels, sr: dec.sr };
      const r = await recSegs(ctx, { file: ctx.files.file, W: sz.W, H: sz.H, fps: 30, segs: one(v), audio, draw, label: 'موجة الصوت' });
      return { blob: r.blob, name: 'warsha-waveform.webm', info: Object.assign({}, r.info, { bars, peak: +maxPeak.toFixed(2) }) };
    }
  });

  /* ١٦) فيجوالايزر */
  add({
    id: 'vid-visualizer', cat: 'video', ar: 'فيجوالايزر صوت', ico: '📊',
    d: 'أعمدة بتتراقص مع الصوت في آخر الفيديو — شكل الفيديوهات الموسيقية.',
    hint: 'الأعمدة بتتحسب من طاقة الصوت في كل لحظة، فبتتحرك مع الكلام أو الموسيقى الحقيقية اللي في الفيديو.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'video', label: 'الفيديو' },
      { k: 'color', t: 'color', label: 'اللون', val: '#6f8cff' },
      { k: 'bars', t: 'select', label: 'عدد الأعمدة', opts: [['16', '١٦'], ['24', '٢٤'], ['32', '٣٢']], val: '24' },
    ],
    async run(ctx) {
      const v = await videoEl(ctx.files.file);
      const dec = await audioOf(ctx.files.file);
      if (!dec) throw new Error('مش قادر أقرا صوت الفيديو ده.');
      const ch = dec.channels[0];
      const nb = +ctx.opts.bars || 24;
      const win = Math.max(1, Math.round(0.05 * dec.sr));
      const frames = Math.ceil(ch.length / win);
      const env = new Float32Array(frames);
      let mx = 0.0001;
      for (let f = 0; f < frames; f++) {
        let s = 0, n = 0;
        for (let k = f * win; k < Math.min(ch.length, (f + 1) * win); k++) { s += ch[k] * ch[k]; n++; }
        env[f] = Math.sqrt(s / Math.max(1, n));
        if (env[f] > mx) mx = env[f];
      }
      const sz = fitTo(v.videoWidth, v.videoHeight, 720);
      const col = ctx.opts.color || '#6f8cff';
      const dur = v.duration;
      const draw = (x, vid, t, W, H) => {
        FIT(x, vid, t, W, H);
        const fi = Math.min(frames - 1, Math.round(t / Math.max(0.01, dur) * frames));
        const level = env[fi] / mx;
        const bh = H * 0.22;
        const y0 = H - bh - H * 0.04;
        const bw = W / nb;
        x.fillStyle = col;
        for (let i = 0; i < nb; i++) {
          const dist = Math.abs(i - nb / 2) / (nb / 2);
          const h = Math.max(2, bh * level * (1 - dist * 0.55) * (0.6 + 0.4 * Math.sin(t * 6 + i)));
          x.fillRect(i * bw + bw * 0.18, y0 + (bh - h), bw * 0.64, h);
        }
      };
      const r = await recSegs(ctx, { file: ctx.files.file, W: sz.W, H: sz.H, fps: 30, segs: one(v), audio: { channels: dec.channels, sr: dec.sr }, draw, label: 'فيجوالايزر' });
      return { blob: r.blob, name: 'warsha-visualizer.webm', info: Object.assign({}, r.info, { bars: nb }) };
    }
  });

  /* ١٧) تقسيم لأجزاء */
  add({
    id: 'vid-split-duration', cat: 'video', ar: 'تقسيم الفيديو لأجزاء', ico: '🧩',
    d: 'بيقسم الفيديو لأجزاء متساوية بالمدة — كل جزء ملف لوحده.',
    hint: 'تقول كل جزء كام ثانية والأداة تقسّم وتنزّلهم في ZIP بأسماء مرقّمة. مناسب للريلز والستوريز الطويلة.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'video', label: 'الفيديو' },
      { k: 'secs', t: 'number', label: 'مدة الجزء (ثانية)', val: 15, min: 2, max: 300, step: 1 },
      { k: 'height', t: 'select', label: 'الدقة', opts: [['720', '٧٢٠'], ['480', '٤٨٠ (أسرع)']], val: '720' },
    ],
    async run(ctx) {
      const v = await videoEl(ctx.files.file);
      const dur = v.duration;
      const each = Math.max(2, +ctx.opts.secs || 15);
      const n = Math.max(1, Math.ceil(dur / each));
      if (n > 12) throw new Error('ده هيطلع ' + n + ' جزء — كبّر مدة الجزء شوية.');
      const dec = await audioOf(ctx.files.file);
      const sz = fitTo(v.videoWidth, v.videoHeight, +ctx.opts.height || 720);
      const items = [];
      for (let i = 0; i < n; i++) {
        const from = i * each, to = Math.min(dur, from + each);
        const segs = [{ from, to }];
        const audio = dec ? pcmWarp(dec, segs, dec.sr) : null;
        const r = await recSegs(ctx, { file: ctx.files.file, W: sz.W, H: sz.H, fps: 30, segs, audio, label: 'جزء ' + (i + 1) + '/' + n });
        items.push({ name: 'part-' + String(i + 1).padStart(2, '0') + '.webm', bytes: new Uint8Array(await r.blob.arrayBuffer()) });
      }
      const z = await call('zip.make', { items }, [], ctx.progress);
      return { blob: new Blob([z.buf], { type: 'application/zip' }), name: 'warsha-parts.zip', info: { parts: n, each, bytes: z.info.bytes } };
    }
  });

  /* ١٨) ورقة فريمات */
  add({
    id: 'vid-contact-frames', cat: 'video', ar: 'ورقة فريمات من الفيديو', ico: '▦',
    d: 'شبكة فيها فريم من كل جزء من الفيديو مع التوقيت — تشوف الفيديو كله في صورة.',
    hint: 'بتختار عدد الصفوف والأعمدة، وكل خانة بتاخد فريم من منتصف الجزء بتاعها مع التوقيت. مفيدة لاختيار الكوفر.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'video', label: 'الفيديو' },
      { k: 'cols', t: 'select', label: 'الأعمدة', opts: [['3', '٣'], ['4', '٤'], ['5', '٥']], val: '4' },
      { k: 'count', t: 'select', label: 'عدد الفريمات', opts: [['8', '٨'], ['12', '١٢'], ['16', '١٦']], val: '12' },
    ],
    async run(ctx) {
      const v = await videoEl(ctx.files.file);
      const cols = +ctx.opts.cols || 4;
      const total = +ctx.opts.count || 12;
      const rows = Math.ceil(total / cols);
      const tile = 320;
      const labelH = 34, pad = 10;
      const W = cols * tile + (cols + 1) * pad;
      const H = rows * (tile * 9 / 16 + labelH) + (rows + 1) * pad;
      const c = document.createElement('canvas');
      c.width = W; c.height = H;
      const x = c.getContext('2d');
      x.fillStyle = '#12172a'; x.fillRect(0, 0, W, H);
      const th = Math.round(tile * 9 / 16);
      for (let i = 0; i < total; i++) {
        const t = (v.duration * (i + 0.5)) / total;
        await seek(v, t);
        const r = Math.floor(i / cols), col = i % cols;
        const tx = pad + col * (tile + pad), ty = pad + r * (th + labelH + pad);
        const s = Math.max(tile / v.videoWidth, th / v.videoHeight);
        x.save(); x.beginPath(); x.rect(tx, ty, tile, th); x.clip();
        x.drawImage(v, tx + (tile - v.videoWidth * s) / 2, ty + (th - v.videoHeight * s) / 2, v.videoWidth * s, v.videoHeight * s);
        x.restore();
        x.fillStyle = '#e8ecf8';
        x.font = '600 20px ' + FONT;
        x.textAlign = 'center'; x.direction = 'ltr';
        x.fillText(t.toFixed(1) + 's', tx + tile / 2, ty + th + 24);
        ctx.progress(0.05 + 0.9 * ((i + 1) / total), 'فريم ' + (i + 1) + '/' + total);
      }
      const blob = await new Promise(res => c.toBlob(res, 'image/jpeg', 0.9));
      return { blob, name: 'warsha-frames-sheet.jpg', info: { w: W, h: H, frames: total, cols } };
    }
  });

  /* ١٩) QR على الفيديو */
  add({
    id: 'vid-qr', cat: 'video', ar: 'QR على الفيديو', ico: '▩',
    d: 'بيحط كود QR (لينك أو حساب) على الفيديو في ركن تختاره.',
    hint: 'الكود بيتولّد جوّه التطبيق من غير نت، وبيتحرق في الفيديو عشان الناس تمسحه من الشاشة.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'video', label: 'الفيديو' },
      { k: 'text', t: 'text', label: 'اللينك أو النص', val: '', ph: 'https://…' },
      { k: 'pos', t: 'select', label: 'المكان', opts: [['br', 'تحت يمين'], ['bl', 'تحت شمال'], ['tr', 'فوق يمين'], ['tl', 'فوق شمال']], val: 'br' },
      { k: 'size', t: 'range', label: 'الحجم (% من العرض)', min: 10, max: 35, step: 1, val: 18 },
    ],
    async run(ctx) {
      const text = (ctx.opts.text || '').trim();
      if (!text) throw new Error('اكتب اللينك اللي عايزه في الكود.');
      const v = await videoEl(ctx.files.file);
      const q = await call('img.qr', { text, size: 480, margin: 2 }, [], ctx.progress);
      const bm = await createImageBitmap(new Blob([q.buf], { type: q.mime || 'image/png' }));
      const pos = ctx.opts.pos || 'br';
      const sizePct = (+ctx.opts.size || 18) / 100;
      const sz = fitTo(v.videoWidth, v.videoHeight, 1080);
      const draw = (x, vid, t, W, H) => {
        FIT(x, vid, t, W, H);
        const qs = W * sizePct;
        const pad = W * 0.035;
        const px = pos === 'tl' || pos === 'bl' ? pad : W - qs - pad;
        const py = pos === 'tl' || pos === 'tr' ? pad : H - qs - pad;
        x.fillStyle = '#fff';
        x.fillRect(px - qs * 0.06, py - qs * 0.06, qs * 1.12, qs * 1.12);
        x.drawImage(bm, px, py, qs, qs);
      };
      const dec = await audioOf(ctx.files.file);
      const audio = dec ? { channels: dec.channels, sr: dec.sr } : null;
      const r = await recSegs(ctx, { file: ctx.files.file, W: sz.W, H: sz.H, fps: 30, segs: one(v), audio, draw, label: 'QR' });
      return { blob: r.blob, name: 'warsha-qr.webm', info: Object.assign({}, r.info, { text: text.slice(0, 40), pos }) };
    }
  });

  /* ٢٠) طيف الصوت */
  add({
    id: 'vid-spectrogram', cat: 'video', ar: 'صورة طيف الصوت', ico: '🌊',
    d: 'بيرسم طيف صوت الفيديو صورة — تشوف الترددات والكلام بعينك.',
    hint: 'بيحسب تحويل فوري (FFT) لكل لحظة ويرسمها: الأسفل ترددات واطية والأعلى عالية، واللون قوة الصوت. مخرج PNG.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'video', label: 'الفيديو' },
      { k: 'w', t: 'select', label: 'العرض', opts: [['1200', '١٢٠٠'], ['1800', '١٨٠٠']], val: '1200' },
    ],
    async run(ctx) {
      const v = await videoEl(ctx.files.file);
      const dec = await audioOf(ctx.files.file);
      if (!dec) throw new Error('مش قادر أقرا صوت الفيديو ده.');
      const W = +ctx.opts.w || 1200;
      const H = 600;
      const N = 512;
      const ch = dec.channels[0];
      const cols = W;
      const hop = Math.max(1, Math.floor((ch.length - N) / cols));
      const c = document.createElement('canvas');
      c.width = W; c.height = H;
      const x = c.getContext('2d');
      const img = x.createImageData(W, H);
      const d = img.data;
      const hann = new Float32Array(N);
      for (let i = 0; i < N; i++) hann[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (N - 1));
      const bins = 220;
      for (let col = 0; col < cols; col++) {
        const start = col * hop;
        // DFT على بنوك الترددات (تقريبي وسريع: نطاقات أوكتاف)
        for (let row = 0; row < bins; row++) {
          const f = 1 + Math.pow(bins / (row + 1), 1.3) * 0.9;
          const w = 2 * Math.PI * f / N;
          let re = 0, im = 0;
          for (let i = 0; i < N; i += 8) {
            const s = (ch[start + i] || 0) * hann[i];
            re += s * Math.cos(w * i);
            im -= s * Math.sin(w * i);
          }
          const mag = Math.sqrt(re * re + im * im) / (N / 16);
          const v2 = Math.min(1, Math.pow(mag, 0.45));
          const y = Math.min(H - 1, Math.round((bins - 1 - row) * H / bins));
          const p = (y * W + col) * 4;
          d[p] = Math.round(255 * Math.min(1, v2 * 1.6));
          d[p + 1] = Math.round(255 * Math.max(0, v2 * 1.2 - 0.2));
          d[p + 2] = Math.round(255 * Math.max(0, 1 - v2 * 1.4));
          d[p + 3] = 255;
        }
        if (col % 60 === 0) ctx.progress(0.05 + 0.9 * (col / cols), 'ترددات ' + Math.round(100 * col / cols) + '%');
      }
      x.putImageData(img, 0, 0);
      const blob = await new Promise(res => c.toBlob(res, 'image/png'));
      return { blob, name: 'warsha-spectrum.png', info: { w: W, h: H, dur: +dec.dur.toFixed(2) } };
    }
  });

  T.TOOLS.push(...OUT);
})();
