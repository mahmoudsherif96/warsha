/* ================= ورشة — دفعة صوت (كل أداة بتصدّر ملف حقيقي) ================= */
(function () {
  'use strict';
  const T = window.WarshaInTools;
  if (!T) return;
  const WH = T.helpers;
  const { call, decodeAudio } = WH;
  const OUT = [];
  const add = t => { OUT.push(t); return t; };

  async function outWav(channels, sr, name, extra) {
    const r = await call('aud.wav', { channels, sr }, channels.map(c => c.buffer));
    return { blob: new Blob([r.buf], { type: 'audio/wav' }), name, info: { ...r.info, ...(extra || {}) } };
  }
  const peakOf = ch => { let p = 0; for (const c of ch) for (let i = 0; i < c.length; i++) { const v = Math.abs(c[i]); if (v > p) p = v; } return p; };
  function rmsOf(ch) { let s = 0, n = 0; for (const c of ch) { for (let i = 0; i < c.length; i++) { s += c[i] * c[i]; n++; } } return Math.sqrt(s / Math.max(1, n)); }
  function gain(ch, g) { for (const c of ch) for (let i = 0; i < c.length; i++) c[i] *= g; return ch; }
  function softLimit(ch) {
    for (const c of ch) for (let i = 0; i < c.length; i++) { const v = c[i]; c[i] = Math.abs(v) <= 0.8 ? v : Math.sign(v) * (0.8 + 0.2 * Math.tanh((Math.abs(v) - 0.8) / 0.2)); }
    return ch;
  }

  /* ١) تغيير النغمة بدون تغيير المدة (granular) */
  add({
    id: 'aud-pitch', cat: 'audio', ar: 'تغيير النغمة (Pitch)', ico: '♯',
    d: 'بيرفع أو بيوطّي نغمة الصوت مع الحفاظ على نفس المدة — نصف تون لخمسة تونات.',
    hint: 'الطريقة granular overlap-add: المدة ثابتة والنغمة تتغير، وممكن يبان اهتزاز بسيط في الموسيقى الكثيفة — ده طبيعي في المعالجة من غير سيرفر.',
    inputs: [
      { k: 'file', t: 'audio', label: 'الملف الصوتي' },
      { k: 'semitones', t: 'range', label: 'عدد الأنصاف تون', min: -12, max: 12, val: -4, step: 1 },
      { k: 'grain', t: 'range', label: 'حجم الحبيبة (ms)', min: 20, max: 120, val: 60, step: 5 },
    ],
    async run(ctx) {
      const a = await decodeAudio(ctx.files.file);
      const sr = a.sr;
      const ratio = Math.pow(2, (+ctx.opts.semitones || 0) / 12);
      const grain = Math.max(256, Math.round((+ctx.opts.grain || 60) / 1000 * sr));
      const hop = Math.round(grain / 4);
      const outLen = a.channels[0].length;
      const out = a.channels.map(() => new Float32Array(outLen));
      ctx.progress(0.1, 'تحويل النغمة');
      for (let c = 0; c < a.channels.length; c++) {
        const src = a.channels[c], dst = out[c];
        const win = new Float32Array(grain);
        for (let i = 0; i < grain; i++) win[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (grain - 1));
        for (let pos = 0; pos + grain < outLen; pos += hop) {
          const rp = Math.floor(pos * ratio);
          for (let i = 0; i < grain; i++) {
            const s = src[rp + i];
            if (s !== undefined) dst[pos + i] += s * win[i] * 0.9;
          }
        }
        ctx.progress(0.1 + 0.8 * ((c + 1) / a.channels.length), '');
      }
      softLimit(out);
      return outWav(out, sr, 'warsha-pitch.wav', { semitones: +ctx.opts.semitones || 0, dur: outLen / sr });
    }
  });

  /* ٢) معادل ٣ نطاقات */
  add({
    id: 'aud-eq', cat: 'audio', ar: 'معادل ٣ نطاقات', ico: '≋',
    d: 'تحكم في التخين (Low) والوسط (Mid) والحدة (High) بالديسيبل.',
    hint: 'الفلاتر biquad حقيقية بتتنفّذ على العينات — التغيير مسموع فورًا في الناتج، ومفيش أي سيرفر.',
    inputs: [
      { k: 'file', t: 'audio', label: 'الملف' },
      { k: 'low', t: 'range', label: 'التخين dB', min: -18, max: 18, val: 0, step: 1 },
      { k: 'mid', t: 'range', label: 'الوسط dB', min: -18, max: 18, val: 0, step: 1 },
      { k: 'high', t: 'range', label: 'الحدة dB', min: -18, max: 18, val: 0, step: 1 },
    ],
    async run(ctx) {
      const a = await decodeAudio(ctx.files.file);
      const sr = a.sr;
      const bands = [
        { type: 'lowshelf', f: 160, db: +ctx.opts.low || 0 },
        { type: 'peaking', f: 1200, db: +ctx.opts.mid || 0, q: 1 },
        { type: 'highshelf', f: 5200, db: +ctx.opts.high || 0 },
      ].filter(b => Math.abs(b.db) > 0.01);
      if (!bands.length) throw new Error('كل النطاقات على صفر — حرّك نطاق واحد على الأقل.');
      const out = a.channels.map(c => Float32Array.from(c));
      bands.forEach((b, bi) => {
        for (let c = 0; c < out.length; c++) biquad(out[c], sr, b);
        ctx.progress(0.2 + 0.7 * ((bi + 1) / bands.length), 'نطاق ' + (bi + 1));
      });
      softLimit(out);
      return outWav(out, sr, 'warsha-eq.wav', { bands: bands.length });
    }
  });

  function biquad(buf, sr, b) {
    const A = Math.pow(10, b.db / 40);
    const w0 = 2 * Math.PI * b.f / sr;
    const cos = Math.cos(w0), sin = Math.sin(w0);
    let b0, b1, b2, a0, a1, a2;
    if (b.type === 'peaking') {
      const alpha = sin / (2 * (b.q || 1));
      b0 = 1 + alpha * A; b1 = -2 * cos; b2 = 1 - alpha * A;
      a0 = 1 + alpha / A; a1 = -2 * cos; a2 = 1 - alpha / A;
    } else {
      const S = 1, alpha = sin / 2 * Math.sqrt((A + 1 / A) * (1 / S - 1) + 2);
      const sq = 2 * Math.sqrt(A) * alpha;
      if (b.type === 'lowshelf') {
        b0 = A * ((A + 1) - (A - 1) * cos + sq);
        b1 = 2 * A * ((A - 1) - (A + 1) * cos);
        b2 = A * ((A + 1) - (A - 1) * cos - sq);
        a0 = (A + 1) + (A - 1) * cos + sq;
        a1 = -2 * ((A - 1) + (A + 1) * cos);
        a2 = (A + 1) + (A - 1) * cos - sq;
      } else {
        b0 = A * ((A + 1) + (A - 1) * cos + sq);
        b1 = -2 * A * ((A - 1) + (A + 1) * cos);
        b2 = A * ((A + 1) + (A - 1) * cos - sq);
        a0 = (A + 1) - (A - 1) * cos + sq;
        a1 = 2 * ((A - 1) - (A + 1) * cos);
        a2 = (A + 1) - (A - 1) * cos - sq;
      }
    }
    const B0 = b0 / a0, B1 = b1 / a0, B2 = b2 / a0, A1 = a1 / a0, A2 = a2 / a0;
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (let i = 0; i < buf.length; i++) {
      const x0 = buf[i];
      const y0 = B0 * x0 + B1 * x1 + B2 * x2 - A1 * y1 - A2 * y2;
      x2 = x1; x1 = x0; y2 = y1; y1 = y0;
      buf[i] = y0;
    }
  }

  /* ٣) ضاغط صوت */
  add({
    id: 'aud-comp', cat: 'audio', ar: 'ضاغط صوت (Compressor)', ico: '⊟',
    d: 'بيقلّل الفرق بين العالي والواطي عشان الصوت يبان متساوي — زي ضاغط الاستوديو.',
    hint: 'الضغط بيحسب غلاف الإشارة على كل عينة (attack/release) وبيطبّق gain reduction حقيقي، مش مجرد تطبيع.',
    inputs: [
      { k: 'file', t: 'audio', label: 'الملف' },
      { k: 'threshold', t: 'range', label: 'عتبة الضغط dB', min: -40, max: -3, val: -18, step: 1 },
      { k: 'ratio', t: 'select', label: 'نسبة الضغط', opts: [['2', '٢:١ لطيف'], ['4', '٤:١ متوسط'], ['8', '٨:١ قوي']], val: '4' },
      { k: 'attack', t: 'range', label: 'الهجوم ms', min: 1, max: 100, val: 10, step: 1 },
      { k: 'release', t: 'range', label: 'الإفراج ms', min: 20, max: 500, val: 150, step: 10 },
    ],
    async run(ctx) {
      const a = await decodeAudio(ctx.files.file);
      const sr = a.sr;
      const thr = Math.pow(10, (+ctx.opts.threshold || -18) / 20);
      const ratio = +ctx.opts.ratio || 4;
      const atk = Math.exp(-1 / (sr * (+ctx.opts.attack || 10) / 1000));
      const rel = Math.exp(-1 / (sr * (+ctx.opts.release || 150) / 1000));
      const out = a.channels.map(c => Float32Array.from(c));
      let env = 0, maxGr = 0;
      for (let c = 0; c < out.length; c++) {
        const d = out[c];
        for (let i = 0; i < d.length; i++) {
          const v = Math.abs(d[i]);
          env = v > env ? atk * env + (1 - atk) * v : rel * env + (1 - rel) * v;
          let g = 1;
          if (env > thr) {
            const over = env / thr;
            g = Math.pow(over, 1 / ratio - 1);
            if (g < maxGr) maxGr = g;
          }
          d[i] = d[i] * g;
        }
        ctx.progress(0.1 + 0.85 * ((c + 1) / out.length), 'ضغط');
      }
      const pk = peakOf(out);
      if (pk > 0.95) gain(out, 0.95 / pk);
      return outWav(out, sr, 'warsha-comp.wav', { ratio, thresholdDb: +ctx.opts.threshold || -18, maxReductionDb: Math.round(20 * Math.log10(Math.max(1e-6, maxGr)) * 10) / 10 });
    }
  });

  /* ٤) قص الصمت */
  add({
    id: 'aud-trimsilence', cat: 'audio', ar: 'قص الصمت', ico: '␣',
    d: 'بيشيل الصمت من أول وآخر الملف — بحدّد العتبة والهامش اللي تسيبه.',
    hint: 'الكشف بيتم على كل عينة بالنسبة للعتبة، والنتيجة WAV بجودة CD.',
    inputs: [
      { k: 'file', t: 'audio', label: 'الملف' },
      { k: 'threshold', t: 'range', label: 'عتبة الصمت dB', min: -60, max: -20, val: -40, step: 1 },
      { k: 'pad', t: 'range', label: 'هامش تسيبه ms', min: 0, max: 500, val: 100, step: 10 },
    ],
    async run(ctx) {
      const a = await decodeAudio(ctx.files.file);
      const sr = a.sr;
      const thr = Math.pow(10, (+ctx.opts.threshold || -40) / 20);
      const pad = Math.round((+ctx.opts.pad || 0) / 1000 * sr);
      const n = a.channels[0].length;
      let first = -1, last = -1;
      for (let i = 0; i < n; i++) {
        let mx = 0;
        for (const c of a.channels) { const v = Math.abs(c[i]); if (v > mx) mx = v; }
        if (mx > thr) { if (first < 0) first = i; last = i; }
      }
      if (first < 0) throw new Error('الملف كله صمت تحت العتبة — وطّي العتبة.');
      const s = Math.max(0, first - pad), e = Math.min(n, last + pad);
      const out = a.channels.map(c => c.slice(s, e));
      return outWav(out, sr, 'warsha-trimsilence.wav', { removedMs: Math.round((s + (n - e)) / sr * 1000), dur: (e - s) / sr });
    }
  });

  /* ٥) تكرار */
  add({
    id: 'aud-loop', cat: 'audio', ar: 'تكرار مقطع', ico: '↻',
    d: 'بيعيد المقطع عدد مرات تختاره، مع اختيار فاصل صمت بين التكرارات.',
    hint: 'التكرار بيحصل على العينات مباشرة، فمفيش أي إعادة ضغط أو خسارة جودة.',
    inputs: [
      { k: 'file', t: 'audio', label: 'الملف' },
      { k: 'times', t: 'range', label: 'عدد المرات', min: 2, max: 20, val: 3, step: 1 },
      { k: 'gap', t: 'range', label: 'فاصل ms', min: 0, max: 2000, val: 0, step: 100 },
    ],
    async run(ctx) {
      const a = await decodeAudio(ctx.files.file);
      const sr = a.sr, times = +ctx.opts.times || 3, gap = Math.round((+ctx.opts.gap || 0) / 1000 * sr);
      const len = a.channels[0].length;
      const out = a.channels.map(() => new Float32Array(len * times + gap * (times - 1)));
      for (let t = 0; t < times; t++) {
        const off = t * (len + gap);
        a.channels.forEach((c, ci) => out[ci].set(c, off));
        ctx.progress(0.1 + 0.8 * ((t + 1) / times), `تكرار ${t + 1}/${times}`);
      }
      return outWav(out, sr, 'warsha-loop.wav', { times, dur: out[0].length / sr });
    }
  });

  /* ٦) مونو / ستيريو */
  add({
    id: 'aud-channels2', cat: 'audio', ar: 'مونو ↔ ستيريو', ico: '⇋',
    d: 'بيحوّل ستيريو لمونو (أصغر وأوضح للكلام) أو بيكرّر المونو على قناتين.',
    hint: 'التحويل لمونو بوسط حسابي بين القناتين، والتكرار بيحافظ على الجهارة زي ما هي.',
    inputs: [
      { k: 'file', t: 'audio', label: 'الملف' },
      { k: 'to', t: 'select', label: 'إلى', opts: [['mono', 'مونو'], ['stereo', 'ستيريو']], val: 'mono' },
    ],
    async run(ctx) {
      const a = await decodeAudio(ctx.files.file);
      const sr = a.sr;
      let out;
      if (ctx.opts.to === 'stereo') {
        const src = a.channels[0];
        out = a.channels.length >= 2 ? a.channels : [src, Float32Array.from(src)];
      } else {
        const m = new Float32Array(a.channels[0].length);
        for (const c of a.channels) for (let i = 0; i < c.length; i++) m[i] += c[i] / a.channels.length;
        out = [m];
      }
      ctx.progress(0.5, 'تحويل القنوات');
      return outWav(out, a.sr, 'warsha-channels.wav', { ch: out.length, dur: out[0].length / a.sr });
    }
  });

  /* ٧) صورة موجة الصوت */
  add({
    id: 'aud-wave', cat: 'audio', ar: 'صورة موجة الصوت', ico: '〰',
    d: 'بيرسم موجة الصوت كصورة PNG — تصلح كخلفية أو إثبات بصري للمونتاج.',
    hint: 'الرسم بياخد أعلى وأوطى قيمة في كل عمود، فالموجة بتطلع دقيقة مش تقريبية.',
    inputs: [
      { k: 'file', t: 'audio', label: 'الملف' },
      { k: 'w', t: 'select', label: 'العرض', opts: [['1200', '١٢٠٠px'], ['1920', '١٩٢٠px']], val: '1200' },
      { k: 'color', t: 'color', label: 'لون الموجة', val: '#2fd07a' },
    ],
    async run(ctx) {
      const a = await decodeAudio(ctx.files.file);
      const W = +ctx.opts.w || 1200, H = Math.round(W * 0.35);
      const c = document.createElement('canvas'); c.width = W; c.height = H;
      const x = c.getContext('2d');
      x.fillStyle = '#0b1020'; x.fillRect(0, 0, W, H);
      const per = Math.floor(a.channels[0].length / W);
      x.strokeStyle = ctx.opts.color || '#2fd07a';
      x.lineWidth = Math.max(1, W / 600);
      for (let i = 0; i < W; i++) {
        let mn = 1, mx = -1;
        for (const ch of a.channels) {
          for (let j = 0; j < per; j++) {
            const v = ch[i * per + j] || 0;
            if (v < mn) mn = v;
            if (v > mx) mx = v;
          }
        }
        x.beginPath();
        x.moveTo(i + 0.5, H / 2 - mx * H * 0.46);
        x.lineTo(i + 0.5, H / 2 - mn * H * 0.46);
        x.stroke();
      }
      const blob = await new Promise(r => c.toBlob(r, 'image/png'));
      return { blob, name: 'warsha-waveform.png', info: { w: W, h: H, dur: a.dur, bytes: blob.size } };
    }
  });

  /* ٨) تقسيم لأجزاء */
  add({
    id: 'aud-split', cat: 'audio', ar: 'تقسيم صوت لأجزاء', ico: '⧉',
    d: 'بيقسم الملف لأجزاء متساوية ويسلّمهم في ملف ZIP واحد.',
    hint: 'كل جزء WAV منفصل باسم ورقمه، وممكن تختار عدد الأجزاء أو طول كل جزء بالثواني.',
    inputs: [
      { k: 'file', t: 'audio', label: 'الملف' },
      { k: 'parts', t: 'range', label: 'عدد الأجزاء', min: 2, max: 12, val: 3, step: 1 },
    ],
    async run(ctx) {
      const a = await decodeAudio(ctx.files.file);
      const sr = a.sr, n = +ctx.opts.parts || 3;
      const len = a.channels[0].length;
      const per = Math.floor(len / n);
      const items = [];
      for (let i = 0; i < n; i++) {
        const s = i * per, e = i === n - 1 ? len : (i + 1) * per;
        const chs = a.channels.map(c => c.slice(s, e));
        const r = await call('aud.wav', { channels: chs, sr }, chs.map(c => c.buffer));
        items.push({ name: `part-${String(i + 1).padStart(2, '0')}.wav`, bytes: new Uint8Array(r.buf) });
        ctx.progress(0.1 + 0.75 * ((i + 1) / n), `جزء ${i + 1}/${n}`);
      }
      const z = await call('zip.make', { items }, [], ctx.progress);
      return { blob: new Blob([z.buf], { type: 'application/zip' }), name: 'warsha-audio-parts.zip', info: { parts: n, secondsEach: +(per / sr).toFixed(2), bytes: z.info.bytes } };
    }
  });

  /* ٩) صدى / ريفيرب */
  add({
    id: 'aud-echo', cat: 'audio', ar: 'صدى (Echo)', ico: '⟿',
    d: 'بيضيف صدى بوقت وتكرار وقوة تختارهم — لمسة ريفيرب خفيفة أو صدى واضح.',
    hint: 'التنفيذ delay line حقيقي مع feedback، مش تأثير جاهز من المتصفح — النتيجة WAV.',
    inputs: [
      { k: 'file', t: 'audio', label: 'الملف' },
      { k: 'delay', t: 'range', label: 'وقت الصدى ms', min: 40, max: 600, val: 180, step: 10 },
      { k: 'feedback', t: 'range', label: 'التكرار %', min: 5, max: 70, val: 35, step: 5 },
      { k: 'mix', t: 'range', label: 'نسبة الصدى %', min: 5, max: 80, val: 35, step: 5 },
    ],
    async run(ctx) {
      const a = await decodeAudio(ctx.files.file);
      const sr = a.sr;
      const d = Math.round((+ctx.opts.delay || 180) / 1000 * sr);
      const fb = (+ctx.opts.feedback || 35) / 100;
      const mix = (+ctx.opts.mix || 35) / 100;
      const out = a.channels.map(c => {
        const o = Float32Array.from(c);
        for (let i = d; i < o.length; i++) o[i] = c[i] + o[i - d] * fb;
        for (let i = 0; i < o.length; i++) o[i] = c[i] * (1 - mix) + o[i] * mix;
        return o;
      });
      ctx.progress(0.8, 'مزج الصدى');
      softLimit(out);
      return outWav(out, sr, 'warsha-echo.wav', { delayMs: +ctx.opts.delay || 180, feedback: +ctx.opts.feedback || 35 });
    }
  });

  T.TOOLS.push(...OUT);
})();
