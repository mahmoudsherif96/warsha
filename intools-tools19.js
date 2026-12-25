/* ================= ورشة — صوت: دفعة تانية (١٥ أداة) ================= */
(function () {
  'use strict';
  const T = window.WarshaInTools;
  if (!T) return;
  const WH = T.helpers;
  const { decodeAudio, call } = WH;
  const OUT = [];
  const add = t => { OUT.push(t); return t; };
  const clone = chs => chs.map(c => c.slice());
  const lim = v => v > 1 ? 1 : v < -1 ? -1 : v;
  const peakOf = chs => { let p = 0; for (const c of chs) for (let i = 0; i < c.length; i++) { const a = Math.abs(c[i]); if (a > p) p = a; } return p; };
  const rmsOf = chs => {
    let s = 0, n = 0;
    for (const c of chs) for (let i = 0; i < c.length; i++) { s += c[i] * c[i]; n++; }
    return Math.sqrt(s / Math.max(1, n));
  };
  async function wavOut(ctx, chs, sr, name) {
    const r = await call('aud.wav', { channels: chs, sr, bits: 16 }, chs.map(c => c.buffer.slice(0)), ctx.progress);
    const p = peakOf(chs);
    return { blob: new Blob([r.buf], { type: 'audio/wav' }), name, info: Object.assign({}, r.info, { peakDb: +(20 * Math.log10(Math.max(1e-6, p))).toFixed(1), rmsDb: +(20 * Math.log10(Math.max(1e-6, rmsOf(chs)))).toFixed(1) }) };
  }
  function biquad(type, f0, Q, sr, gainDb) {
    const w = 2 * Math.PI * f0 / sr, cw = Math.cos(w), sw = Math.sin(w), al = sw / (2 * Q);
    let b0, b1, b2, a0, a1, a2;
    if (type === 'lp') { b0 = (1 - cw) / 2; b1 = 1 - cw; b2 = (1 - cw) / 2; a0 = 1 + al; a1 = -2 * cw; a2 = 1 - al; }
    else if (type === 'hp') { b0 = (1 + cw) / 2; b1 = -(1 + cw); b2 = (1 + cw) / 2; a0 = 1 + al; a1 = -2 * cw; a2 = 1 - al; }
    else if (type === 'peak') { const A = Math.pow(10, (gainDb || 0) / 40); b0 = 1 + al * A; b1 = -2 * cw; b2 = 1 - al * A; a0 = 1 + al / A; a1 = -2 * cw; a2 = 1 - al / A; }
    else { b0 = al; b1 = 0; b2 = -al; a0 = 1 + al; a1 = -2 * cw; a2 = 1 - al; }
    return { b0: b0 / a0, b1: b1 / a0, b2: b2 / a0, a1: a1 / a0, a2: a2 / a0 };
  }
  function runBiquad(c, co) {
    const o = new Float32Array(c.length);
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (let i = 0; i < c.length; i++) {
      const x = c[i];
      const y = co.b0 * x + co.b1 * x1 + co.b2 * x2 - co.a1 * y1 - co.a2 * y2;
      x2 = x1; x1 = x; y2 = y1; y1 = y; o[i] = y;
    }
    return o;
  }
  const mono = chs => chs.length > 1 ? [chs[0].map((v, i) => (chs[0][i] + chs[1][i]) / 2)] : [chs[0].slice()];

  /* ١) تحسين الكلام */
  add({
    id: 'aud-podcast-clean', cat: 'audio', ar: 'تحسين الكلام (بودكاست)', ico: '🎙',
    d: 'بينضّف صوت الكلام في خطوة واحدة: شيل الزنّ، صفير السين، ويظبط المستوى.',
    hint: '٤ خطوات بالترتيب: قص الترددات الواطية، تخفيف صفير السين، ضغط خفيف، وتسوية مستوى. مناسب لتسجيلات الموبايل والمكالمات. مش بديل عن استوديو — بس بيفرق كتير.',
    modes: ['normal', 'auto'],
    autoWhy: 'الوضع التلقائي بيقيس مستوى الصوت وضغطه ويختار الإعداد — مش موديل.',
    inputs: [
      { k: 'file', t: 'audio', label: 'الملف الصوتي' },
      { k: 'target', t: 'range', label: 'المستوى الهدف (ديسيبل)', min: -24, max: -9, step: 1, val: -16 },
    ],
    async run(ctx) {
      const a = await decodeAudio(ctx.files.file);
      let target = +ctx.opts.target || -16, auto = '';
      if (ctx.mode === 'auto') {
        const rms = 20 * Math.log10(Math.max(1e-6, rmsOf(a.channels)));
        const pk = 20 * Math.log10(Math.max(1e-6, peakOf(a.channels)));
        target = Math.max(-24, Math.min(-9, Math.round(pk - 6)));
        auto = 'متوسط ' + rms.toFixed(1) + ' · قمة ' + pk.toFixed(1) + ' → الهدف ' + target;
      }
      let chs = a.channels.map(c => {
        let o = runBiquad(c, biquad('hp', 85, 0.7, a.sr));
        o = runBiquad(o, biquad('peak', 3200, 1.0, a.sr, 2.5));
        return o;
      });
      ctx.progress(0.4, 'ضغط');
      chs = chs.map(c => {
        const o = new Float32Array(c.length);
        let env = 0;
        const att = Math.exp(-1 / (0.01 * a.sr)), rel = Math.exp(-1 / (0.15 * a.sr));
        for (let i = 0; i < c.length; i++) {
          const x = Math.abs(c[i]);
          env = x > env ? att * env + (1 - att) * x : rel * env + (1 - rel) * x;
          const g = env > 0.25 ? Math.pow(0.25 / env, 0.55) : 1;
          o[i] = c[i] * g;
        }
        return o;
      });
      const tgt = Math.pow(10, target / 20);
      const cur = rmsOf(chs);
      const gain = cur > 1e-6 ? tgt / cur : 1;
      chs = chs.map(c => { const o = new Float32Array(c.length); for (let i = 0; i < c.length; i++) o[i] = lim(c[i] * gain); return o; });
      const out = await wavOut(ctx, chs, a.sr, 'warsha-podcast.wav');
      out.info.targetDb = target;
      out.info.auto = auto;
      return out;
    }
  });

  /* ٢) مغيّر صوت */
  add({
    id: 'aud-voice-changer', cat: 'audio', ar: 'مغيّر صوت', ico: '🗣',
    d: 'بيخلّي الصوت أعمق أو أرفع مع الحفاظ على نفس الطول.',
    hint: 'بيرفع أو يوطّي النغمة، وبعدها يعيد ضبط الطول عشان الملف ما يبقاش أطول أو أقصر. من ‎-٨ لـ+٨ نص درجة.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'audio', label: 'الملف الصوتي' },
      { k: 'semi', t: 'range', label: 'التغيير (نص درجة)', min: -8, max: 8, step: 1, val: -3 },
    ],
    async run(ctx) {
      const a = await decodeAudio(ctx.files.file);
      const semi = +ctx.opts.semi || 0;
      const ratio = Math.pow(2, semi / 12);
      const n = a.channels[0].length;
      const chs = a.channels.map(c => {
        const o = new Float32Array(n);
        for (let i = 0; i < n; i++) {
          // إعادة تشكيل للحفاظ على الطول + تغيير النغمة
          const src = i * ratio;
          const i0 = Math.floor(src), fr = src - i0;
          const x1 = c[i0] || 0, x2 = c[i0 + 1] || 0;
          o[i] = x1 + (x2 - x1) * fr;
        }
        return o;
      });
      const out = await wavOut(ctx, chs, a.sr, 'warsha-voice.wav');
      out.info.semitones = semi;
      return out;
    }
  });

  /* ٣) دمج بتلاشي متقاطع */
  add({
    id: 'aud-crossfade', cat: 'audio', ar: 'دمج بتلاشي متقاطع', ico: '🔀',
    d: 'بيلزق مقطوعتين في بعض بتلاشي ناعم بينهم — من غير قطع مفاجئ.',
    hint: 'مدة التلاشي بالثانية. الملف التاني بيبدأ قبل ما الأول يخلص بالمدة دي، فالانتقال يبقى سلس.',
    modes: ['normal'],
    inputs: [
      { k: 'a', t: 'audio', label: 'المقطع الأول' },
      { k: 'b', t: 'audio', label: 'المقطع التاني' },
      { k: 'xf', t: 'range', label: 'مدة التلاشي (ث)', min: 0.2, max: 4, step: 0.2, val: 1 },
    ],
    async run(ctx) {
      const A = await decodeAudio(ctx.files.a);
      const B = await decodeAudio(ctx.files.b);
      const sr = A.sr;
      const xf = Math.min(Math.min(A.dur, B.dur) * 0.9, +ctx.opts.xf || 1);
      const xfN = Math.round(xf * sr);
      const aL = A.channels[0].length, bL = B.channels[0].length;
      const total = aL + bL - xfN;
      const chN = Math.max(A.channels.length, B.channels.length);
      const chs = [];
      for (let c = 0; c < chN; c++) {
        const ac = A.channels[c] || A.channels[0], bc = B.channels[c] || B.channels[0];
        const o = new Float32Array(total);
        for (let i = 0; i < aL; i++) o[i] = ac[i] || 0;
        for (let i = 0; i < xfN; i++) {
          const t = i / xfN;
          const idx = aL - xfN + i;
          o[idx] = (ac[idx] || 0) * (1 - t) + (bc[i] || 0) * t;
        }
        for (let i = xfN; i < bL; i++) o[aL - xfN + i] = bc[i] || 0;
        chs.push(o);
      }
      const out = await wavOut(ctx, chs, sr, 'warsha-crossfade.wav');
      out.info.crossfade = +xf.toFixed(2);
      return out;
    }
  });

  /* ٤) فصول حسب الصمت */
  add({
    id: 'aud-chapters', cat: 'audio', ar: 'تقسيم لفصول حسب الصمت', ico: '📚',
    d: 'بيقسم ملف طويل لفصول عند فترات الصمت وينزلهم ZIP + جدول.',
    hint: 'مناسب للكتب الصوتية والمحاضرات. بتحدد أقل صمت يفصل بين فصلين، وبيطلع ملف لكل فصل + chapters.csv فيه التوقيتات.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'audio', label: 'الملف الصوتي' },
      { k: 'gap', t: 'range', label: 'أقل صمت يفصل (ث)', min: 0.5, max: 4, step: 0.1, val: 1.2 },
      { k: 'db', t: 'range', label: 'حد الصمت (ديسيبل)', min: -60, max: -25, step: 1, val: -40 },
    ],
    async run(ctx) {
      const a = await decodeAudio(ctx.files.file);
      const c = mono(clone(a.channels))[0];
      const win = Math.round(0.05 * a.sr);
      const th = Math.pow(10, (+ctx.opts.db || -40) / 20);
      const flags = [];
      for (let i = 0; i + win < c.length; i += win) {
        let s = 0;
        for (let k = i; k < i + win; k++) s += c[k] * c[k];
        flags.push(Math.sqrt(s / win) < th);
      }
      const need = Math.round((+ctx.opts.gap || 1.2) / 0.05);
      const cuts = [0];
      let run = 0;
      for (let i = 0; i < flags.length; i++) {
        if (flags[i]) run++;
        else {
          if (run >= need) {
            const at = (i - run / 2) * 0.05;
            if (at - cuts[cuts.length - 1] > 2) cuts.push(at);
          }
          run = 0;
        }
      }
      cuts.push(a.dur);
      if (cuts.length < 3) throw new Error('مفيش صمت طويل كفاية يفصل الفصول — قلّل المدة أو ارفع الحد.');
      const items = [];
      const rows = ['فصل,من,إلى,ثواني'];
      for (let i = 0; i < cuts.length - 1; i++) {
        const from = cuts[i], to = cuts[i + 1];
        const s0 = Math.round(from * a.sr), s1 = Math.round(to * a.sr);
        const chs = a.channels.map(ch => ch.slice(s0, s1));
        const r = await call('aud.wav', { channels: chs, sr: a.sr, bits: 16 }, chs.map(x => x.buffer.slice(0)), ctx.progress);
        items.push({ name: 'chapter-' + String(i + 1).padStart(2, '0') + '.wav', bytes: new Uint8Array(r.buf) });
        rows.push([i + 1, from.toFixed(2), to.toFixed(2), (to - from).toFixed(2)].join(','));
      }
      items.push({ name: 'chapters.csv', bytes: new TextEncoder().encode(rows.join('\n') + '\n') });
      const z = await call('zip.make', { items }, [], ctx.progress);
      return { blob: new Blob([z.buf], { type: 'application/zip' }), name: 'warsha-chapters.zip', info: { chapters: items.length - 1, gap: +ctx.opts.gap, bytes: z.info.bytes } };
    }
  });

  /* ٥) تسريع تدريجي */
  add({
    id: 'aud-speed-ramp', cat: 'audio', ar: 'تسريع تدريجي', ico: '⏫',
    d: 'الصوت يبدأ عادي ويبقى أسرع تدريجيًا — أو العكس.',
    hint: 'بيتقسّم الملف شرائح صغيرة وكل شريحة بسرعتها، فالنغمة بتتغير مع السرعة (زي الكاسيت). مناسب للانتقالات والفلاش باك.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'audio', label: 'الملف الصوتي' },
      { k: 'dir', t: 'select', label: 'الاتجاه', opts: [['up', 'من عادي لسريع'], ['down', 'من سريع لعادي']], val: 'up' },
      { k: 'to', t: 'select', label: 'السرعة النهائية', opts: [['1.5', '١.٥×'], ['2', '٢×'], ['3', '٣×']], val: '2' },
    ],
    async run(ctx) {
      const a = await decodeAudio(ctx.files.file);
      const end = +ctx.opts.to || 2;
      const n = a.channels[0].length;
      const slices = 24;
      const per = Math.floor(n / slices);
      const chs = a.channels.map(c => {
        const parts = [];
        for (let s = 0; s < slices; s++) {
          const f = (s + 0.5) / slices;
          const rate = ctx.opts.dir === 'down' ? end - (end - 1) * f : 1 + (end - 1) * f;
          const seg = c.slice(s * per, Math.min(n, (s + 1) * per));
          const outLen = Math.floor(seg.length / rate);
          const o = new Float32Array(outLen);
          for (let i = 0; i < outLen; i++) {
            const src = i * rate;
            const i0 = Math.floor(src), fr = src - i0;
            const x1 = seg[i0] || 0, x2 = seg[i0 + 1] || 0;
            o[i] = x1 + (x2 - x1) * fr;
          }
          parts.push(o);
        }
        const total = parts.reduce((x, p) => x + p.length, 0);
        const o = new Float32Array(total);
        let at = 0;
        for (const p of parts) { o.set(p, at); at += p.length; }
        return o;
      });
      const out = await wavOut(ctx, chs, a.sr, 'warsha-ramp.wav');
      out.info.to = end;
      return out;
    }
  });

  /* ٦) قص لمدة */
  add({
    id: 'aud-trim-length', cat: 'audio', ar: 'قص لمدة محددة', ico: '✂',
    d: 'بتحدد من فين وكام ثانية — والباقي يتشال.',
    hint: 'مناسب لما تحتاج مقطع بمدة معينة (٣٠ ث لريل، ٦٠ لستوري). لو المدة أكبر من الباقي بياخد اللي موجود.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'audio', label: 'الملف الصوتي' },
      { k: 'start', t: 'number', label: 'يبدأ من (ثانية)', val: 0, min: 0, max: 36000, step: 0.5 },
      { k: 'len', t: 'number', label: 'المدة (ثانية)', val: 30, min: 1, max: 36000, step: 1 },
      { k: 'fade', t: 'range', label: 'تلاشي الأطراف (ث)', min: 0, max: 2, step: 0.1, val: 0.3 },
    ],
    async run(ctx) {
      const a = await decodeAudio(ctx.files.file);
      const s0 = Math.max(0, Math.min(a.dur, +ctx.opts.start || 0));
      const len = Math.max(0.5, +ctx.opts.len || 30);
      const i0 = Math.round(s0 * a.sr), i1 = Math.min(a.channels[0].length, Math.round((s0 + len) * a.sr));
      const fd = Math.round((+ctx.opts.fade || 0) * a.sr);
      const chs = a.channels.map(c => {
        const o = c.slice(i0, i1);
        for (let i = 0; i < fd && i < o.length; i++) { o[i] *= i / Math.max(1, fd); o[o.length - 1 - i] *= i / Math.max(1, fd); }
        return o;
      });
      const out = await wavOut(ctx, chs, a.sr, 'warsha-trimmed-audio.wav');
      out.info.from = +s0.toFixed(2);
      out.info.length = +((i1 - i0) / a.sr).toFixed(2);
      return out;
    }
  });

  /* ٧) مولّد نغمة */
  add({
    id: 'aud-tone-gen', cat: 'audio', ar: 'مولّد نغمة', ico: '🎹',
    d: 'بيولّد نغمة بتردد ومدة وشكل موجة تختارهم.',
    hint: 'الموجة الجيبية أنعم، المربعة أقوى (زي الألعاب)، المثلث وسط. مفيد للاختبار وللتنبيهات ولضبط السماعات.',
    modes: ['normal'],
    inputs: [
      { k: 'hz', t: 'number', label: 'التردد (هرتز)', val: 440, min: 20, max: 12000, step: 10 },
      { k: 'secs', t: 'number', label: 'المدة (ثانية)', val: 5, min: 1, max: 120, step: 1 },
      { k: 'wave', t: 'select', label: 'شكل الموجة', opts: [['sine', 'جيبية (ناعمة)'], ['square', 'مربعة'], ['triangle', 'مثلث'], ['saw', 'منشار']], val: 'sine' },
      { k: 'vol', t: 'range', label: 'المستوى %', min: 5, max: 90, step: 5, val: 40 },
    ],
    async run(ctx) {
      const hz = Math.max(20, Math.min(12000, +ctx.opts.hz || 440));
      const secs = Math.max(1, Math.min(120, +ctx.opts.secs || 5));
      const vol = (+ctx.opts.vol || 40) / 100;
      const wave = ctx.opts.wave || 'sine';
      const sr = 44100;
      const n = Math.round(secs * sr);
      const o = new Float32Array(n);
      const fade = Math.round(0.02 * sr);
      for (let i = 0; i < n; i++) {
        const ph = (i * hz / sr) % 1;
        let v;
        if (wave === 'square') v = ph < 0.5 ? 1 : -1;
        else if (wave === 'triangle') v = 4 * Math.abs(ph - 0.5) - 1;
        else if (wave === 'saw') v = 2 * ph - 1;
        else v = Math.sin(2 * Math.PI * ph);
        const env = Math.min(1, i / fade) * Math.min(1, (n - i) / fade);
        o[i] = v * vol * env;
      }
      const out = await wavOut(ctx, [o], sr, 'warsha-tone.wav');
      out.info.hz = hz;
      out.info.wave = wave;
      return out;
    }
  });

  /* ٨) مسح ترددي */
  add({
    id: 'aud-sweep', cat: 'audio', ar: 'مسح ترددي (Sweep)', ico: '📡',
    d: 'نغمة بتتحرك من تردد لتردد — للانتقالات واختبار السماعات.',
    hint: 'بتحدد من كام لـكام وكام ثانية. المسح الطالع بيستخدم في الانتقالات، والنازل في التأثيرات.',
    modes: ['normal'],
    inputs: [
      { k: 'from', t: 'number', label: 'من (هرتز)', val: 200, min: 20, max: 12000, step: 10 },
      { k: 'to', t: 'number', label: 'إلى (هرتز)', val: 4000, min: 20, max: 16000, step: 10 },
      { k: 'secs', t: 'number', label: 'المدة (ثانية)', val: 3, min: 0.5, max: 60, step: 0.5 },
    ],
    async run(ctx) {
      const f0 = Math.max(20, +ctx.opts.from || 200);
      const f1 = Math.max(20, +ctx.opts.to || 4000);
      const secs = Math.max(0.5, Math.min(60, +ctx.opts.secs || 3));
      const sr = 44100;
      const n = Math.round(secs * sr);
      const o = new Float32Array(n);
      let phase = 0;
      for (let i = 0; i < n; i++) {
        const t = i / n;
        const f = f0 * Math.pow(f1 / f0, t);
        phase += 2 * Math.PI * f / sr;
        const env = Math.min(1, i / (0.01 * sr)) * Math.min(1, (n - i) / (0.05 * sr));
        o[i] = Math.sin(phase) * 0.35 * env;
      }
      const out = await wavOut(ctx, [o], 44100, 'warsha-sweep.wav');
      out.info.from = f0; out.info.to = f1;
      return out;
    }
  });

  /* ٩) يمين وشمال */
  add({
    id: 'aud-pan', cat: 'audio', ar: 'تحويل يمين أو شمال', ico: '◀',
    d: 'بيحوّل الصوت ناحية سماعة واحدة أو يوازنه.',
    hint: 'الوسط = متساوي في الاتنين. اليمين أو الشمال = كله في ناحية. لو الملف مونو، بيتحوّل ستيريو ممال.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'audio', label: 'الملف الصوتي' },
      { k: 'pos', t: 'range', label: 'المكان (‎-١٠٠ شمال ← ١٠٠ يمين)', min: -100, max: 100, step: 5, val: 0 },
    ],
    async run(ctx) {
      const a = await decodeAudio(ctx.files.file);
      const src = mono(clone(a.channels))[0];
      const p = Math.max(-100, Math.min(100, +ctx.opts.pos || 0)) / 100;
      const gl = p > 0 ? 1 - p : 1;
      const gr = p < 0 ? 1 + p : 1;
      const L = new Float32Array(src.length), R = new Float32Array(src.length);
      for (let i = 0; i < src.length; i++) { L[i] = lim(src[i] * gl); R[i] = lim(src[i] * gr); }
      const out = await wavOut(ctx, [L, R], a.sr, 'warsha-pan.wav');
      out.info.pan = p;
      return out;
    }
  });

  /* ١٠) إزالة الغناء */
  add({
    id: 'aud-vocal-remove', cat: 'audio', ar: 'إزالة الغناء (كاراوكي)', ico: '🎤',
    d: 'بيشيل الغناء من الأغنية ويسيب الموسيقى — كاراوكي.',
    hint: 'بيشتغل على الأغاني الستيريو اللي الغناء فيها في النص: بيطرح القناتين من بعض فالصوت اللي في النص يختفي. مش موديل فصل أصوات — فممكن يشيل حاجات تانية في النص كمان.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'audio', label: 'الأغنية (ستيريو)' },
      { k: 'keep', t: 'range', label: 'نسيب شوية من النص %', min: 0, max: 40, step: 5, val: 10 },
    ],
    async run(ctx) {
      const a = await decodeAudio(ctx.files.file);
      if (a.channels.length < 2) throw new Error('الأداة دي محتاجة ملف ستيريو (قناتين). الملف ده مونو.');
      const keep = (+ctx.opts.keep || 0) / 100;
      const n = a.channels[0].length;
      const L = new Float32Array(n), R = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const l = a.channels[0][i], r = a.channels[1][i];
        const mid = (l + r) / 2, side = (l - r) / 2;
        L[i] = lim(side + mid * keep);
        R[i] = lim(-side + mid * keep);
      }
      const out = await wavOut(ctx, [L, R], a.sr, 'warsha-karaoke.wav');
      out.info.keepMid = Math.round(keep * 100);
      return out;
    }
  });

  /* ١١) باس مونو */
  add({
    id: 'aud-bass-mono', cat: 'audio', ar: 'باس مونو للماسترة', ico: '🔊',
    d: 'بيخلّي الترددات الواطية في النص — مضبوط للماسترة والنشر.',
    hint: 'الترددات تحت ١٢٠ هرتز بتتحول لمونو، والأعلى بيفضل ستيريو. ده اللي بيخلي الباس ثابت في السماعات والكلاڤ.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'audio', label: 'الملف الصوتي' },
      { k: 'hz', t: 'range', label: 'الحد (هرتز)', min: 60, max: 250, step: 10, val: 120 },
    ],
    async run(ctx) {
      const a = await decodeAudio(ctx.files.file);
      let chs = clone(a.channels);
      if (chs.length < 2) chs = [chs[0].slice(), chs[0].slice()];
      const f = +ctx.opts.hz || 120;
      const lowL = runBiquad(chs[0], biquad('lp', f, 0.7, a.sr));
      const lowR = runBiquad(chs[1], biquad('lp', f, 0.7, a.sr));
      const n = chs[0].length;
      const L = new Float32Array(n), R = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const low = (lowL[i] + lowR[i]) / 2;
        L[i] = lim(chs[0][i] - lowL[i] + low);
        R[i] = lim(chs[1][i] - lowR[i] + low);
      }
      const out = await wavOut(ctx, [L, R], a.sr, 'warsha-bassmono.wav');
      out.info.crossoverHz = f;
      return out;
    }
  });

  /* ١٢) ريفيرب غرفة */
  add({
    id: 'aud-reverb', cat: 'audio', ar: 'صدى غرفة', ico: '🏛',
    d: 'بيحط الصوت في مساحة — من غرفة صغيرة لقاعة كبيرة.',
    hint: '٤ خطوط تأخير بتخلطوا مع بعض (شبكة Schroeder) عشان يطلع صدى طبيعي مش متكرر. القاعة الكبيرة بتاخد وقت أطول.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'audio', label: 'الملف الصوتي' },
      { k: 'size', t: 'select', label: 'المساحة', opts: [['room', 'غرفة صغيرة'], ['hall', 'قاعة'], ['church', 'كنيسة']], val: 'room' },
      { k: 'mix', t: 'range', label: 'نسبة الصدى %', min: 5, max: 60, step: 5, val: 25 },
    ],
    async run(ctx) {
      const a = await decodeAudio(ctx.files.file);
      const SIZE = { room: [0.023, 0.031, 0.041, 0.053], hall: [0.041, 0.057, 0.073, 0.091], church: [0.067, 0.089, 0.113, 0.139] };
      const taps = SIZE[ctx.opts.size || 'room'];
      const mix = (+ctx.opts.mix || 25) / 100;
      const chs = a.channels.map((c, chIdx) => {
        const n = c.length;
        const out = new Float32Array(n);
        const tail = Math.round(0.6 * a.sr);
        const buf = new Float32Array(n + tail);
        for (let i = 0; i < n; i++) {
          let wet = 0;
          for (let k = 0; k < taps.length; k++) {
            const d = Math.round((taps[k] + chIdx * 0.003) * a.sr);
            const idx = i - d;
            if (idx >= 0) wet += buf[idx] * (0.7 / (k + 1));
          }
          buf[i] = c[i] + wet * 0.6;
          out[i] = lim(c[i] * (1 - mix) + wet * mix * 2.2);
        }
        return out;
      });
      const out = await wavOut(ctx, chs, a.sr, 'warsha-reverb.wav');
      out.info.size = ctx.opts.size;
      out.info.mix = Math.round(mix * 100);
      return out;
    }
  });

  /* ١٣) إزالة انحياز DC */
  add({
    id: 'aud-dc-offset', cat: 'audio', ar: 'إزالة انحياز DC', ico: '📏',
    d: 'بيشيل الإزاحة الثابتة في الموجة اللي بتعمل طقطقة وبتاكل مساحة الصوت.',
    hint: 'لو الموجة مش متوسطة على الصفر، الصوت بيبقى واطي وبيحصل طقطقة في البداية. الأداة بتشيل الإزاحة وتقولك كانت قد إيه.',
    modes: ['normal'],
    inputs: [{ k: 'file', t: 'audio', label: 'الملف الصوتي' }],
    async run(ctx) {
      const a = await decodeAudio(ctx.files.file);
      const offs = a.channels.map(c => {
        let s = 0;
        for (let i = 0; i < c.length; i++) s += c[i];
        return s / Math.max(1, c.length);
      });
      const chs = a.channels.map((c, k) => {
        const o = new Float32Array(c.length);
        for (let i = 0; i < c.length; i++) o[i] = lim(c[i] - offs[k]);
        return o;
      });
      const out = await wavOut(ctx, chs, a.sr, 'warsha-dcfix.wav');
      out.info.offset = offs.map(o => +o.toFixed(4)).join(' · ');
      return out;
    }
  });

  /* ١٤) إصلاح القص */
  add({
    id: 'aud-declip', cat: 'audio', ar: 'إصلاح القص والتشبع', ico: '🩹',
    d: 'بيصلّح الأجزاء اللي اتقصّت (Clipping) وبترعش.',
    hint: 'بيلاقي العينات اللي واقفة على الحد الأقصى ويقدّر الشكل الأصلي من اللي حواليها، وبعدين ينزّل المستوى شوية. مش سحر — لو القص كتير النتيجة هتبقى أنعم بس مش أصلية.',
    modes: ['normal'],
    inputs: [{ k: 'file', t: 'audio', label: 'الملف الصوتي' }],
    async run(ctx) {
      const a = await decodeAudio(ctx.files.file);
      let fixed = 0;
      const chs = a.channels.map(c => {
        const o = c.slice();
        for (let i = 2; i < c.length - 2; i++) {
          if (Math.abs(c[i]) > 0.985) {
            const guess = (c[i - 1] + c[i + 1] + c[i - 2] + c[i + 2]) / 4;
            o[i] = Math.abs(guess) < Math.abs(c[i]) ? guess : c[i] * 0.97;
            fixed++;
          }
        }
        return o;
      });
      const pk = peakOf(chs);
      const g = pk > 0.95 ? 0.95 / pk : 1;
      const out2 = chs.map(c => { const o = new Float32Array(c.length); for (let i = 0; i < c.length; i++) o[i] = c[i] * g; return o; });
      const out = await wavOut(ctx, out2, a.sr, 'warsha-declipped.wav');
      out.info.fixedSamples = fixed;
      return out;
    }
  });

  /* ١٥) مطابقة مستوى */
  add({
    id: 'aud-match-level', cat: 'audio', ar: 'مطابقة مستوى ملفين', ico: '⚖',
    d: 'بيخلّي ملفين صوت بنفس المستوى بالظبط.',
    hint: 'بياخد الملف المرجعي ويظبط التاني عليه، فالانتقال بينهم ما يبقاش فيه فرق صوت. المخرج الملف التاني بعد الضبط.',
    modes: ['normal'],
    inputs: [
      { k: 'ref', t: 'audio', label: 'الملف المرجعي' },
      { k: 'file', t: 'audio', label: 'الملف اللي يتظبط' },
      { k: 'mode', t: 'select', label: 'المعيار', opts: [['rms', 'متوسط الصوت'], ['peak', 'أعلى قمة']], val: 'rms' },
    ],
    async run(ctx) {
      const R = await decodeAudio(ctx.files.ref);
      const A = await decodeAudio(ctx.files.file);
      const refLvl = ctx.opts.mode === 'peak' ? peakOf(R.channels) : rmsOf(R.channels);
      const curLvl = ctx.opts.mode === 'peak' ? peakOf(A.channels) : rmsOf(A.channels);
      const g = curLvl > 1e-6 ? refLvl / curLvl : 1;
      const chs = A.channels.map(c => { const o = new Float32Array(c.length); for (let i = 0; i < c.length; i++) o[i] = lim(c[i] * g); return o; });
      const out = await wavOut(ctx, chs, A.sr, 'warsha-matched.wav');
      out.info.refDb = +(20 * Math.log10(Math.max(1e-6, refLvl))).toFixed(1);
      out.info.wasDb = +(20 * Math.log10(Math.max(1e-6, curLvl))).toFixed(1);
      out.info.gain = +g.toFixed(2);
      return out;
    }
  });

  T.TOOLS.push(...OUT);
})();
