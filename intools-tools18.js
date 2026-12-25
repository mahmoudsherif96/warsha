/* ================= ورشة — صوت: دفعة أولى (٢٠ أداة) ================= */
(function () {
  'use strict';
  const T = window.WarshaInTools;
  if (!T) return;
  const WH = T.helpers;
  const { decodeAudio, call } = WH;
  const OUT = [];
  const add = t => { OUT.push(t); return t; };
  const clone = chs => chs.map(c => c.slice());

  /* ---------- مساعدات ---------- */
  async function wavOut(ctx, chs, sr, name) {
    const r = await call('aud.wav', { channels: chs, sr, bits: 16 }, chs.map(c => c.buffer.slice(0)), ctx.progress);
    const peak = (() => { let p = 0; for (const c of chs) for (let i = 0; i < c.length; i++) { const a = Math.abs(c[i]); if (a > p) p = a; } return p; })();
    return { blob: new Blob([r.buf], { type: 'audio/wav' }), name, info: Object.assign({}, r.info, { peak: +peak.toFixed(3), peakDb: +(20 * Math.log10(Math.max(1e-6, peak))).toFixed(1) }) };
  }
  const mono = chs => chs.length > 1 ? [chs[0].map((v, i) => (chs[0][i] + chs[1][i]) / 2)] : [chs[0]];
  const lim = v => v > 1 ? 1 : v < -1 ? -1 : v;

  function biquad(type, f0, Q, sr, gainDb) {
    const w = 2 * Math.PI * f0 / sr, cw = Math.cos(w), sw = Math.sin(w), al = sw / (2 * Q);
    let b0, b1, b2, a0, a1, a2;
    if (type === 'lp') { b0 = (1 - cw) / 2; b1 = 1 - cw; b2 = (1 - cw) / 2; a0 = 1 + al; a1 = -2 * cw; a2 = 1 - al; }
    else if (type === 'hp') { b0 = (1 + cw) / 2; b1 = -(1 + cw); b2 = (1 + cw) / 2; a0 = 1 + al; a1 = -2 * cw; a2 = 1 - al; }
    else if (type === 'notch') { b0 = 1; b1 = -2 * cw; b2 = 1; a0 = 1 + al; a1 = -2 * cw; a2 = 1 - al; }
    else if (type === 'peak') { const A = Math.pow(10, (gainDb || 0) / 40); b0 = 1 + al * A; b1 = -2 * cw; b2 = 1 - al * A; a0 = 1 + al / A; a1 = -2 * cw; a2 = 1 - al / A; }
    else if (type === 'bp') { b0 = al; b1 = 0; b2 = -al; a0 = 1 + al; a1 = -2 * cw; a2 = 1 - al; }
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

  /* ١) شيل طنين الكهرباء */
  add({
    id: 'aud-dehum', cat: 'audio', ar: 'شيل طنين الكهرباء', ico: '🔌',
    d: 'بيشيل طنين ٥٠ أو ٦٠ هرتز اللي بيطلع من الإضاءة والأجهزة.',
    hint: 'بيحط فلتر ضيّق عند التردد ده ومعاه التوافقيات (١٠٠/١٥٠…)، فالطنين يختفي والكلام يفضل زي ما هو. لو الطنين لسه فيه جرّب التردد التاني.',
    modes: ['normal', 'auto'],
    autoWhy: 'الوضع التلقائي بيقيس أي تردد طنين أقوى — مش موديل.',
    inputs: [
      { k: 'file', t: 'audio', label: 'الملف الصوتي' },
      { k: 'hz', t: 'select', label: 'تردد الكهرباء', opts: [['50', '٥٠ هرتز (مصر/أوروبا)'], ['60', '٦٠ هرتز (أمريكا)']], val: '50' },
      { k: 'depth', t: 'range', label: 'قوة الشيل %', min: 30, max: 100, step: 5, val: 85 },
    ],
    async run(ctx) {
      const a = await decodeAudio(ctx.files.file);
      let hz = +ctx.opts.hz || 50, auto = '';
      if (ctx.mode === 'auto') {
        const c = a.channels[0], sr = a.sr;
        const energy = f => {
          const co = biquad('bp', f, 30, sr);
          const o = runBiquad(c, co);
          let s = 0; for (let i = 0; i < o.length; i += 7) s += o[i] * o[i];
          return s;
        };
        hz = energy(50) >= energy(60) ? 50 : 60;
        auto = 'الطنين الأقوى عند ' + hz + ' هرتز';
      }
      const depth = (+ctx.opts.depth || 85) / 100;
      let chs = clone(a.channels);
      for (let h = 1; h <= 4; h++) {
        const f = hz * h;
        if (f > a.sr / 2 - 100) break;
        const co = biquad('notch', f, 12, a.sr);
        chs = chs.map(c => {
          const f2 = runBiquad(c, co);
          const o = new Float32Array(c.length);
          for (let i = 0; i < c.length; i++) o[i] = c[i] * (1 - depth) + f2[i] * depth;
          return o;
        });
        ctx.progress(0.2 + 0.6 * (h / 4), 'شيل التوافقية ' + h);
      }
      return wavOut(ctx, chs, a.sr, 'warsha-dehum.wav');
    }
  });

  /* ٢) شيل الطقطقة */
  add({
    id: 'aud-declick', cat: 'audio', ar: 'شيل الطقطقة', ico: '💥',
    d: 'بيشيل الطقطات والفرقعات من التسجيلات القديمة والفينيل.',
    hint: 'بيلاقي القفزات المفاجئة في الموجة (اللي أعلى بكتير من اللي حواليها) ويستبدلها بتقدير من الجيران. مناسب للتسجيلات القديمة.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'audio', label: 'الملف الصوتي' },
      { k: 'sens', t: 'range', label: 'الحساسية', min: 2, max: 10, step: 1, val: 5 },
    ],
    async run(ctx) {
      const a = await decodeAudio(ctx.files.file);
      const sens = +ctx.opts.sens || 5;
      const chs = a.channels.map(c => {
        const o = c.slice();
        const W = 8;
        let fixed = 0;
        for (let i = W; i < c.length - W; i++) {
          let mean = 0;
          for (let k = -W; k <= W; k++) mean += c[i + k];
          mean /= (W * 2 + 1);
          const dev = Math.abs(c[i] - mean);
          let local = 0;
          for (let k = -W; k <= W; k++) local += Math.abs(c[i + k] - mean);
          local /= (W * 2 + 1);
          if (dev > local * sens && dev > 0.02) {
            o[i] = (c[i - 1] + c[i + 1]) / 2;
            fixed++;
          }
        }
        o.__fixed = fixed;
        return o;
      });
      const fixed = chs[0].__fixed || 0;
      chs.forEach(c => { delete c.__fixed; });
      const out = await wavOut(ctx, chs, a.sr, 'warsha-declick.wav');
      out.info.clicks = fixed;
      return out;
    }
  });

  /* ٣) تقليل صفير السين */
  add({
    id: 'aud-deesser', cat: 'audio', ar: 'تقليل صفير السين', ico: '🐍',
    d: 'بيخفّف صفير حرف السين والشين اللي بيوجع الودان.',
    hint: 'بيقيس الطاقة في نطاق ٥-٨ كيلو هرتز، ولما تزيد بيخفّضها لحظيًا من غير ما يبان في الصوت كله.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'audio', label: 'الملف الصوتي' },
      { k: 'amount', t: 'range', label: 'القوة %', min: 20, max: 90, step: 5, val: 55 },
    ],
    async run(ctx) {
      const a = await decodeAudio(ctx.files.file);
      const amt = (+ctx.opts.amount || 55) / 100;
      const chs = a.channels.map(c => {
        const hi = runBiquad(c, biquad('bp', 6500, 1.2, a.sr));
        const o = new Float32Array(c.length);
        const win = Math.round(0.005 * a.sr);
        for (let i = 0; i < c.length; i += win) {
          let e = 0;
          for (let k = i; k < Math.min(c.length, i + win); k++) e += hi[k] * hi[k];
          const rms = Math.sqrt(e / win);
          const duck = Math.min(amt, Math.max(0, (rms - 0.05) * 4) * amt);
          for (let k = i; k < Math.min(c.length, i + win); k++) o[k] = c[k] - hi[k] * duck;
        }
        return o;
      });
      return wavOut(ctx, chs, a.sr, 'warsha-deessed.wav');
    }
  });

  /* ٤) توسيع الستيريو */
  add({
    id: 'aud-stereo-widen', cat: 'audio', ar: 'توسيع الستيريو', ico: '↔',
    d: 'بيوسّع الصوت في السماعات — إحساس إن الحاجة حواليك.',
    hint: 'بيشتغل على فرق القناتين (Mid/Side) ويكبّره. لو الملف مونو، بيحوّله ستيريو الأول. الزيادة الكتير بتخلي الصوت مطنطن.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'audio', label: 'الملف الصوتي' },
      { k: 'width', t: 'range', label: 'العرض %', min: 100, max: 250, step: 10, val: 150 },
    ],
    async run(ctx) {
      const a = await decodeAudio(ctx.files.file);
      let chs = clone(a.channels);
      if (chs.length < 2) chs = [chs[0].slice(), chs[0].slice()];
      const w = (+ctx.opts.width || 150) / 100;
      const n = chs[0].length;
      const L = new Float32Array(n), R = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const m = (chs[0][i] + chs[1][i]) / 2;
        const s = (chs[0][i] - chs[1][i]) / 2 * w;
        L[i] = lim(m + s); R[i] = lim(m - s);
      }
      return wavOut(ctx, [L, R], a.sr, 'warsha-wide.wav');
    }
  });

  /* ٥) صوت دائري */
  add({
    id: 'aud-8d', cat: 'audio', ar: 'صوت دائري (8D)', ico: '🌀',
    d: 'الصوت بيلفّ حوالين دماغك يمين وشمال.',
    hint: 'بيقسم الصوت بين القناتين بدورة بطيئة مع تأخير بسيط في القناة البعيدة، فتحس إنه بيلف. محتاج تسمعه بسماعات.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'audio', label: 'الملف الصوتي' },
      { k: 'secs', t: 'range', label: 'دورة كاملة كل كام ثانية', min: 3, max: 15, step: 1, val: 8 },
    ],
    async run(ctx) {
      const a = await decodeAudio(ctx.files.file);
      const src = mono(clone(a.channels))[0];
      const n = src.length, sr = a.sr;
      const period = +ctx.opts.secs || 8;
      const L = new Float32Array(n), R = new Float32Array(n);
      const delay = Math.round(0.012 * sr);
      for (let i = 0; i < n; i++) {
        const ph = 2 * Math.PI * (i / sr) / period;
        const pan = (Math.sin(ph) + 1) / 2;
        const dIdx = i - delay;
        const far = dIdx >= 0 ? src[dIdx] : 0;
        L[i] = lim(src[i] * (0.35 + 0.65 * (1 - pan)) + far * 0.25 * (1 - pan));
        R[i] = lim(src[i] * (0.35 + 0.65 * pan) + far * 0.25 * pan);
      }
      return wavOut(ctx, [L, R], sr, 'warsha-8d.wav');
    }
  });

  /* ٦) تأثير تليفون */
  add({
    id: 'aud-telephone', cat: 'audio', ar: 'تأثير تليفون', ico: '☎',
    d: 'بيخلّي الصوت زي مكالمة تليفون أو رسالة فويس قديمة.',
    hint: 'بيقص الترددات الواطية والعالية ويسيب النطاق اللي التليفون بينقله (٣٠٠–٣٤٠٠ هرتز). مناسب للمشاهد التمثيلية.',
    modes: ['normal'],
    inputs: [{ k: 'file', t: 'audio', label: 'الملف الصوتي' }],
    async run(ctx) {
      const a = await decodeAudio(ctx.files.file);
      const chs = a.channels.map(c => {
        let o = runBiquad(c, biquad('hp', 300, 0.8, a.sr));
        o = runBiquad(o, biquad('lp', 3400, 0.8, a.sr));
        return runBiquad(o, biquad('peak', 1800, 1.2, a.sr, 5));
      });
      return wavOut(ctx, chs, a.sr, 'warsha-phone.wav');
    }
  });

  /* ٧) تأثير راديو */
  add({
    id: 'aud-radio', cat: 'audio', ar: 'تأثير راديو', ico: '📻',
    d: 'صوت راديو قديم بنطاق ضيّق وضوضاء خفيفة.',
    hint: 'نطاق ترددي ضيّق + تشبّع خفيف + طبقة نويز واطية. الشكل النهائي زي بث قديم.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'audio', label: 'الملف الصوتي' },
      { k: 'noise', t: 'range', label: 'الضوضاء %', min: 0, max: 30, step: 2, val: 8 },
    ],
    async run(ctx) {
      const a = await decodeAudio(ctx.files.file);
      const nz = (+ctx.opts.noise || 8) / 100;
      const chs = a.channels.map(c => {
        let o = runBiquad(c, biquad('hp', 500, 0.9, a.sr));
        o = runBiquad(o, biquad('lp', 2800, 0.9, a.sr));
        const out = new Float32Array(o.length);
        for (let i = 0; i < o.length; i++) {
          const sat = Math.tanh(o[i] * 2.2) * 0.8;
          out[i] = lim(sat + (Math.random() * 2 - 1) * nz * 0.3);
        }
        return out;
      });
      return wavOut(ctx, chs, a.sr, 'warsha-radio.wav');
    }
  });

  /* ٨) تحت الماء */
  add({
    id: 'aud-underwater', cat: 'audio', ar: 'صوت تحت الماء', ico: '🌊',
    d: 'بيخلي الصوت مكتوم ومتمايل زي تحت المية.',
    hint: 'بيقص العالي ويحرّك الترددات الواطية ببطء. مناسب للمشاهد الحلمية أو الفلاش باك.',
    modes: ['normal'],
    inputs: [{ k: 'file', t: 'audio', label: 'الملف الصوتي' }],
    async run(ctx) {
      const a = await decodeAudio(ctx.files.file);
      const chs = a.channels.map(c => {
        let o = runBiquad(c, biquad('lp', 700, 0.9, a.sr));
        const out = new Float32Array(o.length);
        for (let i = 0; i < o.length; i++) {
          const mod = 0.75 + 0.25 * Math.sin(2 * Math.PI * 0.7 * i / a.sr);
          out[i] = lim(o[i] * mod * 1.1);
        }
        return out;
      });
      return wavOut(ctx, chs, a.sr, 'warsha-underwater.wav');
    }
  });

  /* ٩) روبوت */
  add({
    id: 'aud-robot', cat: 'audio', ar: 'صوت روبوت', ico: '🤖',
    d: 'صوت ميكانيكي معدني — روبوت أو كمبيوتر.',
    hint: 'بيخلط الصوت بموجة نغمة ثابتة (Ring Modulation) عشان يطلع الطابع المعدني. جرّب ترددات من ٣٠ لـ٨٠ هرتز.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'audio', label: 'الملف الصوتي' },
      { k: 'hz', t: 'range', label: 'تردد النغمة (هرتز)', min: 20, max: 120, step: 5, val: 45 },
    ],
    async run(ctx) {
      const a = await decodeAudio(ctx.files.file);
      const hz = +ctx.opts.hz || 45;
      const chs = a.channels.map(c => {
        const o = new Float32Array(c.length);
        for (let i = 0; i < c.length; i++) o[i] = lim(c[i] * Math.sin(2 * Math.PI * hz * i / a.sr) * 1.4);
        return o;
      });
      return wavOut(ctx, chs, a.sr, 'warsha-robot.wav');
    }
  });

  /* ١٠) كورس */
  add({
    id: 'aud-chorus', cat: 'audio', ar: 'كورس (Chorus)', ico: '🎼',
    d: 'بيضاعف الصوت بنسخ متأخرة شوية — صوت أوسع وأدفأ.',
    hint: '٣ نسخ بتأخير متغيّر، بيتخلطوا مع الأصل. مناسب للجيتار والصوت الغنائي.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'audio', label: 'الملف الصوتي' },
      { k: 'depth', t: 'range', label: 'القوة %', min: 20, max: 80, step: 5, val: 45 },
    ],
    async run(ctx) {
      const a = await decodeAudio(ctx.files.file);
      const d = (+ctx.opts.depth || 45) / 100;
      const chs = a.channels.map(c => {
        const o = new Float32Array(c.length);
        const taps = [0.018, 0.027, 0.041];
        for (let i = 0; i < c.length; i++) {
          let s = c[i] * (1 - d * 0.4);
          for (let k = 0; k < taps.length; k++) {
            const del = Math.round((taps[k] + 0.004 * Math.sin(2 * Math.PI * (0.3 + k * 0.2) * i / a.sr)) * a.sr);
            const idx = i - del;
            if (idx >= 0) s += c[idx] * d / taps.length;
          }
          o[i] = lim(s);
        }
        return o;
      });
      return wavOut(ctx, chs, a.sr, 'warsha-chorus.wav');
    }
  });

  /* ١١) فلانجر */
  add({
    id: 'aud-flanger', cat: 'audio', ar: 'فلانجر (Flanger)', ico: '✈',
    d: 'تأثير الطيران — الصوت بيكتسب رعشة معدنية بتلف.',
    hint: 'تأخير قصير جدًا بيتغيّر بسرعة وبيتخلط بالصوت الأصلي. جرّب القوة العالية على الموسيقى.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'audio', label: 'الملف الصوتي' },
      { k: 'rate', t: 'range', label: 'سرعة اللفة (هرتز)', min: 0.1, max: 2, step: 0.1, val: 0.4 },
      { k: 'depth', t: 'range', label: 'القوة %', min: 20, max: 90, step: 5, val: 60 },
    ],
    async run(ctx) {
      const a = await decodeAudio(ctx.files.file);
      const rate = +ctx.opts.rate || 0.4, d = (+ctx.opts.depth || 60) / 100;
      const chs = a.channels.map(c => {
        const o = new Float32Array(c.length);
        for (let i = 0; i < c.length; i++) {
          const del = Math.round((0.002 + 0.003 * (0.5 + 0.5 * Math.sin(2 * Math.PI * rate * i / a.sr))) * a.sr);
          const idx = i - del;
          o[i] = lim(c[i] * 0.7 + (idx >= 0 ? c[idx] : 0) * d);
        }
        return o;
      });
      return wavOut(ctx, chs, a.sr, 'warsha-flanger.wav');
    }
  });

  /* ١٢) أوفر درايف */
  add({
    id: 'aud-distortion', cat: 'audio', ar: 'تشويه (Overdrive)', ico: '🔥',
    d: 'بيخلّي الصوت خشن ومتشبّع — جيتار كهربا أو تأثير قوي.',
    hint: 'تشبّع ناعم مع فلتر بعد التشويه عشان ما يطلعش صرير. الدرايف بيحدد الخشونة.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'audio', label: 'الملف الصوتي' },
      { k: 'drive', t: 'range', label: 'الخشونة', min: 2, max: 30, step: 1, val: 8 },
    ],
    async run(ctx) {
      const a = await decodeAudio(ctx.files.file);
      const dr = +ctx.opts.drive || 8;
      const chs = a.channels.map(c => {
        const o = new Float32Array(c.length);
        for (let i = 0; i < c.length; i++) o[i] = Math.tanh(c[i] * dr) * 0.85;
        return runBiquad(o, biquad('lp', 6000, 0.8, a.sr));
      });
      return wavOut(ctx, chs, a.sr, 'warsha-dist.wav');
    }
  });

  /* ١٣) لو-فاي ٨ بت */
  add({
    id: 'aud-bitcrush', cat: 'audio', ar: 'لو-فاي ٨ بت', ico: '🕹',
    d: 'صوت ألعاب قديمة — تقليل دقة الصوت وتخفيض الترددات.',
    hint: 'بيقلّل عدد مستويات الصوت (Bit depth) ويقلّل معدل العينات (Sample rate) — الشكل اللي كل ألعاب التسعينات كانت بيه.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'audio', label: 'الملف الصوتي' },
      { k: 'bits', t: 'select', label: 'الدقة', opts: [['4', '٤ بت'], ['6', '٦ بت'], ['8', '٨ بت']], val: '6' },
      { k: 'down', t: 'select', label: 'تخفيض العينات', opts: [['1', 'بدون'], ['2', 'نص'], ['4', 'ربع'], ['8', 'ثُمن']], val: '2' },
    ],
    async run(ctx) {
      const a = await decodeAudio(ctx.files.file);
      const bits = +ctx.opts.bits || 6;
      const down = Math.max(1, +ctx.opts.down || 2);
      const levels = Math.pow(2, bits);
      const chs = a.channels.map(c => {
        const o = new Float32Array(c.length);
        let hold = 0;
        for (let i = 0; i < c.length; i++) {
          if (i % down === 0) hold = Math.round(c[i] * levels) / levels;
          o[i] = lim(hold);
        }
        return o;
      });
      return wavOut(ctx, chs, a.sr, 'warsha-lofi.wav');
    }
  });

  /* ١٤) تريمولو */
  add({
    id: 'aud-tremolo', cat: 'audio', ar: 'تريمولو (رعشة)', ico: '📶',
    d: 'بيخلي مستوى الصوت يعلّي ويوطى بسرعة — رعشة إيقاعية.',
    hint: 'السرعة بالهرتز (٢-١٠) والعمق بيحدد قد إيه بيوطى. مفيد على الجيتار أو الباد.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'audio', label: 'الملف الصوتي' },
      { k: 'hz', t: 'range', label: 'السرعة (هرتز)', min: 1, max: 12, step: 0.5, val: 5 },
      { k: 'depth', t: 'range', label: 'العمق %', min: 10, max: 90, step: 5, val: 50 },
    ],
    async run(ctx) {
      const a = await decodeAudio(ctx.files.file);
      const hz = +ctx.opts.hz || 5, d = (+ctx.opts.depth || 50) / 100;
      const chs = a.channels.map(c => {
        const o = new Float32Array(c.length);
        for (let i = 0; i < c.length; i++) {
          const m = 1 - d * (0.5 + 0.5 * Math.sin(2 * Math.PI * hz * i / a.sr));
          o[i] = lim(c[i] * m);
        }
        return o;
      });
      return wavOut(ctx, chs, a.sr, 'warsha-tremolo.wav');
    }
  });

  /* ١٥) ريفيرب معكوس */
  add({
    id: 'aud-reverse-reverb', cat: 'audio', ar: 'ريفيرب معكوس', ico: '🌫',
    d: 'الصوت بيكبر ويقرب منك بدل ما يختفي — تأثير سينمائي.',
    hint: 'بيعكس الصوت، يضيف صدى، وبعدها يعكسه تاني فالنتيجة إن الصدى بيسبق الصوت. كلاسيك في المونتاج.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'audio', label: 'الملف الصوتي' },
      { k: 'amount', t: 'range', label: 'قوة الصدى %', min: 10, max: 70, step: 5, val: 35 },
    ],
    async run(ctx) {
      const a = await decodeAudio(ctx.files.file);
      const amt = (+ctx.opts.amount || 35) / 100;
      const chs = a.channels.map(c => {
        const n = c.length;
        const rev = new Float32Array(n);
        for (let i = 0; i < n; i++) rev[i] = c[n - 1 - i];
        // صدى: تأخيرات متعددة متناقصة
        const wet = new Float32Array(n);
        const taps = [0.08, 0.17, 0.29, 0.41];
        for (let i = 0; i < n; i++) {
          let s = rev[i];
          for (let k = 0; k < taps.length; k++) {
            const idx = i - Math.round(taps[k] * a.sr);
            if (idx >= 0) s += rev[idx] * amt / (k + 1.5);
          }
          wet[i] = s;
        }
        const o = new Float32Array(n);
        for (let i = 0; i < n; i++) o[i] = lim(wet[n - 1 - i] * 0.8);
        return o;
      });
      return wavOut(ctx, chs, a.sr, 'warsha-revreb.wav');
    }
  });

  /* ١٦) ستَتر */
  add({
    id: 'aud-stutter', cat: 'audio', ar: 'ستَتر (تكرار سريع)', ico: '⚡',
    d: 'بيقطّع الصوت ويكرر أجزاء صغيرة بسرعة — تأثير إلكتروني.',
    hint: 'بياخد أجزاء قصيرة (٠.٠٥–٠.٢ ث) ويكررها ٢-٤ مرات. مناسب للنقلات والانتقالات.',
    modes: ['normal'],
    inputs: [
      { k: 'file', t: 'audio', label: 'الملف الصوتي' },
      { k: 'slice', t: 'range', label: 'طول الجزء (مللي ثانية)', min: 50, max: 200, step: 10, val: 90 },
      { k: 'times', t: 'select', label: 'يتكرر', opts: [['2', 'مرتين'], ['3', '٣ مرات'], ['4', '٤ مرات']], val: '3' },
    ],
    async run(ctx) {
      const a = await decodeAudio(ctx.files.file);
      const sl = Math.round((+ctx.opts.slice || 90) / 1000 * a.sr);
      const times = Math.max(2, +ctx.opts.times || 3);
      const chs = a.channels.map(c => {
        const blocks = Math.floor(c.length / sl);
        const out = new Float32Array(blocks * sl * times);
        let o = 0;
        for (let b = 0; b < blocks; b++) {
          for (let t = 0; t < times; t++) {
            for (let i = 0; i < sl; i++) out[o + i] = c[b * sl + i];
            o += sl;
          }
        }
        return out;
      });
      return wavOut(ctx, chs, a.sr, 'warsha-stutter.wav');
    }
  });

  /* ١٧) كشف الإيقاع */
  add({
    id: 'aud-bpm', cat: 'audio', ar: 'كشف الإيقاع (BPM)', ico: '🥁',
    d: 'بيقولك سرعة الإيقاع في الأغنية (BPM) وعدد الضربات.',
    hint: 'بيحسب طاقة الصوت في نطاق الطبلة، ويلاقي الضربات، ويستنتج الـBPM من المسافة بينهم. المخرج تقرير نصي.',
    modes: ['normal'],
    inputs: [{ k: 'file', t: 'audio', label: 'الملف الصوتي' }],
    async run(ctx) {
      const a = await decodeAudio(ctx.files.file);
      const c = mono(clone(a.channels))[0];
      const low = runBiquad(c, biquad('lp', 200, 0.8, a.sr));
      const win = Math.round(0.01 * a.sr);
      const env = [];
      for (let i = 0; i + win < low.length; i += win) {
        let s = 0;
        for (let k = i; k < i + win; k++) s += low[k] * low[k];
        env.push(Math.sqrt(s / win));
      }
      const mean = env.reduce((x, y) => x + y, 0) / Math.max(1, env.length);
      const peaks = [];
      for (let i = 1; i < env.length - 1; i++) {
        if (env[i] > mean * 1.5 && env[i] >= env[i - 1] && env[i] > env[i + 1]) {
          if (!peaks.length || i - peaks[peaks.length - 1] > 12) peaks.push(i);
        }
      }
      if (peaks.length < 4) throw new Error('مش لاقي إيقاع واضح في الملف ده.');
      const gaps = [];
      for (let i = 1; i < peaks.length; i++) gaps.push((peaks[i] - peaks[i - 1]) * win / a.sr);
      gaps.sort((x, y) => x - y);
      const med = gaps[Math.floor(gaps.length / 2)];
      let bpm = 60 / med;
      while (bpm < 70) bpm *= 2;
      while (bpm > 180) bpm /= 2;
      const txt = 'الملف: ' + (ctx.files.file.name || '') + '\nالمدة: ' + a.dur.toFixed(2) + ' ث\nعدد الضربات المكتشفة: ' + peaks.length + '\nمتوسط المسافة بين الضربات: ' + (med * 1000).toFixed(0) + ' مللي\nالإيقاع: ' + Math.round(bpm) + ' BPM\n';
      return { blob: new Blob([txt], { type: 'text/plain;charset=utf-8' }), name: 'warsha-bpm.txt', info: { bpm: Math.round(bpm), beats: peaks.length, gapMs: Math.round(med * 1000) } };
    }
  });

  /* ١٨) مترونوم */
  add({
    id: 'aud-metronome', cat: 'audio', ar: 'مترونوم', ico: '🎯',
    d: 'بيولّد ملف مترونوم بنبضة على كل ضربة — للتمرين والتسجيل.',
    hint: 'بتحدد السرعة (BPM) والمدة، والأول في كل ٤ ضربات بيبقى أعلى عشان تعرف بداية البار. المخرج WAV.',
    modes: ['normal'],
    inputs: [
      { k: 'bpm', t: 'number', label: 'السرعة (BPM)', val: 100, min: 40, max: 240, step: 1 },
      { k: 'secs', t: 'number', label: 'المدة (ثانية)', val: 30, min: 5, max: 600, step: 5 },
    ],
    async run(ctx) {
      const bpm = Math.max(40, Math.min(240, +ctx.opts.bpm || 100));
      const secs = Math.max(5, Math.min(600, +ctx.opts.secs || 30));
      const sr = 44100;
      const n = Math.round(secs * sr);
      const out = new Float32Array(n);
      const per = 60 / bpm;
      let beat = 0;
      for (let t = 0; t < secs; t += per) {
        const start = Math.round(t * sr);
        const strong = beat % 4 === 0;
        const len = Math.round(0.05 * sr);
        const f = strong ? 1600 : 1000;
        for (let i = 0; i < len && start + i < n; i++) {
          const env = Math.exp(-i / (0.008 * sr));
          out[start + i] += Math.sin(2 * Math.PI * f * i / sr) * env * (strong ? 0.6 : 0.35);
        }
        beat++;
        if (beat % 40 === 0) ctx.progress(0.2 + 0.7 * (t / secs), 'ضربة ' + beat);
      }
      return wavOut(ctx, [out], sr, 'warsha-metronome.wav');
    }
  });

  /* ١٩) نغمات بينورال */
  add({
    id: 'aud-binaural', cat: 'audio', ar: 'نغمات بينورال', ico: '🧠',
    d: 'نغمتين بفرق بسيط في اليمين والشمال — للتركيز أو الاسترخاء.',
    hint: 'كل نغمة بتردد مختلف شوية، والفرق بينهم هو «النبضة». محتاج سماعات (مش سبيكر) عشان تسمعها. مفيش أي ادعاء طبي.',
    modes: ['normal'],
    inputs: [
      { k: 'base', t: 'select', label: 'النغمة الأساسية', opts: [['200', '٢٠٠ هرتز'], ['300', '٣٠٠'], ['440', '٤٤٠']], val: '300' },
      { k: 'beat', t: 'select', label: 'الفرق (نبضة)', opts: [['6', '٦ هرتز'], ['10', '١٠ هرتز'], ['14', '١٤ هرتز']], val: '10' },
      { k: 'secs', t: 'number', label: 'المدة (ثانية)', val: 120, min: 10, max: 900, step: 10 },
    ],
    async run(ctx) {
      const base = +ctx.opts.base || 300;
      const beat = +ctx.opts.beat || 10;
      const secs = Math.max(10, Math.min(900, +ctx.opts.secs || 120));
      const sr = 44100;
      const n = Math.round(secs * sr);
      const L = new Float32Array(n), R = new Float32Array(n);
      const fade = Math.round(1.5 * sr);
      for (let i = 0; i < n; i++) {
        const env = Math.min(1, i / fade) * Math.min(1, (n - i) / fade);
        L[i] = Math.sin(2 * Math.PI * base * i / sr) * 0.3 * env;
        R[i] = Math.sin(2 * Math.PI * (base + beat) * i / sr) * 0.3 * env;
        if (i % (sr * 10) === 0) ctx.progress(0.1 + 0.85 * (i / n), 'توليد ' + Math.round(100 * i / n) + '%');
      }
      return wavOut(ctx, [L, R], sr, 'warsha-binaural.wav');
    }
  });

  /* ٢٠) مولّد ضوضاء */
  add({
    id: 'aud-noise', cat: 'audio', ar: 'مولّد ضوضاء', ico: '🌪',
    d: 'ضوضاء بيضا أو وردية أو بنية — للتركيز أو تغطية الأصوات.',
    hint: 'البيضا كلها ترددات متساوية، الوردية أنعم (زي المطر)، البنية أعمق (زي الموج). بتختار المدة والمستوى.',
    modes: ['normal'],
    inputs: [
      { k: 'kind', t: 'select', label: 'النوع', opts: [['white', 'بيضا'], ['pink', 'وردية (زي المطر)'], ['brown', 'بنية (زي الموج)']], val: 'pink' },
      { k: 'secs', t: 'number', label: 'المدة (ثانية)', val: 60, min: 5, max: 600, step: 5 },
      { k: 'vol', t: 'range', label: 'المستوى %', min: 10, max: 100, step: 5, val: 45 },
    ],
    async run(ctx) {
      const kind = ctx.opts.kind || 'pink';
      const secs = Math.max(5, Math.min(600, +ctx.opts.secs || 60));
      const vol = (+ctx.opts.vol || 45) / 100;
      const sr = 44100;
      const n = Math.round(secs * sr);
      const L = new Float32Array(n), R = new Float32Array(n);
      let b0 = 0, b1 = 0, b2 = 0, br = 0;
      const fade = Math.round(0.5 * sr);
      for (let i = 0; i < n; i++) {
        const w = Math.random() * 2 - 1;
        let v;
        if (kind === 'white') v = w;
        else if (kind === 'pink') {
          b0 = 0.99765 * b0 + w * 0.0990460;
          b1 = 0.96300 * b1 + w * 0.2965164;
          b2 = 0.57000 * b2 + w * 1.0526913;
          v = (b0 + b1 + b2 + w * 0.1848) * 0.2;
        } else {
          br = (br + 0.02 * w) / 1.02;
          v = br * 3.5;
        }
        const env = Math.min(1, i / fade) * Math.min(1, (n - i) / fade);
        L[i] = lim(v * vol * env);
        R[i] = lim((kind === 'white' ? (Math.random() * 2 - 1) : v) * vol * env);
        if (i % (sr * 10) === 0) ctx.progress(0.1 + 0.85 * (i / n), 'توليد ' + Math.round(100 * i / n) + '%');
      }
      return wavOut(ctx, [L, R], sr, 'warsha-noise.wav');
    }
  });

  T.TOOLS.push(...OUT);
})();
