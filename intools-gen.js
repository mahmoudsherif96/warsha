/* ================= ورشة — قسم التوليد: خدمات AI مجانية من غير مفتاح =================
   كل أداة هنا بتنده خدمة مجانية على النت مباشرة من المتصفح (CORS مفتوح، بدون مفتاح
   وبدون حساب). مفيش سيرفر بتاعنا، ومفيش توكنات، ومفيش فلوس.
   الأدوات المحلية الـ24 في intools-tools.js زي ما هي — الملف ده بيضيف بس.
   ================================================================================= */
(function () {
  'use strict';
  const T = window.WarshaInTools;
  if (!T || !T.TOOLS) return;

  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const net = 'خدمة مجانية على النت — من غير مفتاح ومن غير حساب. محتاجة نت.';

  /* القسم بيظهر الأول في القايمة */
  T.CATS = Object.assign({ gen: { ar: 'توليد وذكاء (أونلاين)', ico: '✨' } }, T.CATS);

  const POL_IMG = 'https://image.pollinations.ai/prompt/';
  const POL_TXT = 'https://text.pollinations.ai/';
  const TTS_API = 'https://freeapi.pro/api';
  const CU = 'https://cleverutils.com/api/v1';

  const add = t => { if (!T.TOOLS.some(x => x.id === t.id)) T.TOOLS.push(t); return t; };
  const kb = b => b < 1024 ? b + ' بايت' : b < 1048576 ? (b / 1024).toFixed(1) + ' كيلو' : (b / 1048576).toFixed(2) + ' ميجا';

  /* ---------------- Pollinations: نص → صورة ---------------- */
  function polUrl(prompt, w, h, seed) {
    return POL_IMG + encodeURIComponent(prompt) + '?width=' + w + '&height=' + h + '&seed=' + seed + '&nologo=true';
  }
  async function netFetch(url, opts) {
    try { return await fetch(url, opts); }
    catch (e) {
      // شبكة متقطعة أو رد محجوب: محاولة تانية بعد ثانيتين
      await sleep(2000);
      try { return await fetch(url, opts); }
      catch (e2) { throw new Error('مفيش اتصال بالخدمة — اتأكد من النت وجرّب تاني.'); }
    }
  }
  async function polImage(prompt, w, h, seed, onp) {
    const url = polUrl(prompt, w, h, seed);
    let r = await netFetch(url);
    if (r.status === 402) {
      const wait = Math.max(5, Math.min(120, +(r.headers.get('retry-after') || 45)));
      onp(0.25, 'الحد المجاني: صورة كل ~٤٥ ثانية. هستنى ' + wait + ' ث وبعيد المحاولة…');
      await sleep((wait + 1) * 1000);
      r = await netFetch(url);
    }
    if (!r.ok) {
      let extra = '';
      try { const j = await r.json(); extra = (j && (j.message || j.error || j.code)) || ''; } catch (e) {}
      if (r.status === 402) throw new Error('الحد المجاني للصور مستهلك دلوقتي — استنى شوية (٤٥ ثانية تقريبًا) وجرّب تاني.');
      throw new Error('خدمة التوليد رجّعت خطأ ' + r.status + (extra ? ' — ' + extra : '') + '. جرّب تاني بعد شوية.');
    }
    const ct = r.headers.get('content-type') || '';
    if (ct.indexOf('image/') !== 0) throw new Error('الرد مش صورة (' + ct + ') — الخدمة غالبًا مشغولة. جرّب تاني.');
    return await r.blob();
  }
  async function enhancePrompt(idea, onp) {
    const sys = 'You write one vivid English prompt for an AI image generator. Reply with the prompt only: no quotes, no explanation, no preamble, maximum 55 words.';
    const u = POL_TXT + encodeURIComponent(idea) + '?system=' + encodeURIComponent(sys);
    onp(0.1, 'بنكتب وصف إنجليزي أدق…');
    const r = await fetch(u);
    if (!r.ok) throw new Error('خدمة تحسين الوصف رجّعت خطأ ' + r.status + ' — اقدر تشيل خيار التحسين وتولّد بوصفك زي ما هو.');
    const t = (await r.text()).trim().replace(/^["'“”]+|["'“”]+$/g, '').replace(/\s+/g, ' ');
    if (!t) throw new Error('التحسين رجع فاضي — جرّب وصف أوضح.');
    return t;
  }

  /* قص شريط لوجو الخدمة اللي بيتطبع في الركن تحت يمين */
  async function stripLogo(blob) {
    const bm = await createImageBitmap(blob);
    const band = Math.min(Math.round(bm.height * 0.12), Math.max(34, Math.round(bm.height * 0.055)));
    const h2 = bm.height - band;
    const c = document.createElement('canvas');
    c.width = bm.width; c.height = h2;
    c.getContext('2d').drawImage(bm, 0, 0, bm.width, h2, 0, 0, bm.width, h2);
    const out = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.95));
    return { blob: out, w: c.width, h: h2, band: band };
  }
  async function upscaleBlob(blob, scale, onp) {
    const fd = new FormData();
    fd.append('file', blob, 'gen.jpg');
    fd.append('scale', String(scale));
    const data = await cuRun('upscale-image', fd, onp, 'التكبير');
    return await cuBlob(data);
  }

  add({
    id: 'gen-image', cat: 'gen', ar: 'نص → صورة', ico: '✨',
    d: 'اكتب وصف بأي لغة، والتطبيق يولّد صورة وينزّلها JPG — كله جوّه ورشة.',
    hint: 'التوليد على خدمة Pollinations المجانية: من غير مفتاح ومن غير حساب. حدودها: صورة واحدة كل ~٤٥ ثانية، وأكبر مقاس ~٧٦٨ بكسل في الاتجاهين (ده سقف الخدمة المجانية — مفيش خدمة مجانية بدون مفتاح بتطلع أكبر). التطبيق بيقص شريط لوجو الخدمة أوتوماتيك، ولو عايز دقة أعلى اختار «×٢» أو «×٤» — بيتكبّر بموديل Real-ESRGAN مجاني بعد التوليد.',
    why: 'موديل توليد صور — مفيش نسخة «عادية» في المتصفح بتولّد صورة من نص. الخدمة مجانية ومفتوحة للمتصفح.',
    modes: ['ai'],
    inputs: [
      { k: 'prompt', t: 'textarea', rows: 3, label: 'وصف الصورة', ph: 'مثال: صورة سينمائية لقطة مصرية بتشرب قهوة على سطح بيت قديم، إضاءة دافئة، تفاصيل عالية' },
      { k: 'size', t: 'select', label: 'المقاس', val: '768x1024', opts: [['768x768', 'مربع ١:١'], ['768x1024', 'طولي ٣:٤'], ['576x1024', 'ستوري ٩:١٦'], ['1024x576', 'عرضي ١٦:٩'], ['1024x768', 'أفقي ٤:٣']] },
      { k: 'style', t: 'select', label: 'الستايل', val: '', opts: [['', 'زي ما هو'], ['cinematic photo, shallow depth of field, warm lighting, high detail', 'سينمائي'], ['clean studio product photo, soft shadows, seamless background', 'استوديو'], ['3d render, soft clay materials, pastel colors', 'ثري دي'], ['flat vector illustration, bold shapes, limited palette', 'فيكتور'], ['oil painting, visible brush strokes, rich texture', 'لوحة زيتية']] },
      { k: 'enhance', t: 'select', label: 'تحسين الوصف بالذكاء قبل التوليد', val: '0', opts: [['0', 'لأ — استخدم كلامي زي ما هو'], ['1', 'أيوه — الموديل يكتب وصف إنجليزي أدق']] },
      { k: 'seed', t: 'number', label: 'Seed (٠ = عشوائي كل مرة)', val: 0, min: 0, max: 999999 },
      { k: 'quality', t: 'select', label: 'الدقة النهائية', val: '1', opts: [['1', 'عادي — أسرع'], ['2', 'أعلى ×٢ (تكبير بالذكاء)'], ['4', 'أعلى ×٤ (تكبير بالذكاء)']] }
    ],
    async run(ctx) {
      const idea = String(ctx.opts.prompt || '').trim();
      if (!idea) throw new Error('اكتب وصف الصورة الأول.');
      const wh = String(ctx.opts.size || '768x768').split('x');
      const w = +wh[0] || 768, h = +wh[1] || 768;
      const seed = +ctx.opts.seed || Math.floor(Math.random() * 999999);
      let used = idea;
      ctx.progress(0.05, 'بنجهّز الوصف…');
      if (ctx.opts.enhance === '1') used = await enhancePrompt(idea, ctx.progress);
      if (ctx.opts.style) used = used + ', ' + ctx.opts.style;
      ctx.progress(0.25, 'بنولّد الصورة… (٤–١٥ ث)');
      const raw = await polImage(used, w, h, seed, ctx.progress);
      ctx.progress(0.7, 'بنشيل لوجو الخدمة…');
      let cut;
      try { cut = await stripLogo(raw); } catch (e) { cut = { blob: raw, w: 0, h: 0, band: 0 }; }
      let out = cut.blob, dims = cut.w + '×' + cut.h, up = 'بدون';
      const q = +(ctx.opts.quality || 1);
      if (q > 1) {
        try {
          ctx.progress(0.78, 'بنكبّر بدقة ×' + q + '… (٥–٢٥ ث)');
          const big = await upscaleBlob(out, q, ctx.progress);
          const bm2 = await createImageBitmap(big);
          out = big; dims = bm2.width + '×' + bm2.height; up = '×' + q;
        } catch (e) { up = 'فشل التكبير — سايب الصورة زي ما هي'; }
      }
      return {
        blob: out, name: 'warsha-ai-' + seed + '.jpg',
        info: { 'المقاس': dims, 'الحجم': kb(out.size), 'seed': seed, 'التكبير': up, 'الوصف المستخدم': used.slice(0, 140) }
      };
    }
  });

  /* ---------------- كلام → صوت (أصوات Edge العصبية) ---------------- */
  const VOICES = [
    ['ar-EG-SalmaNeural', 'سلمى — مصرية'],
    ['ar-EG-ShakirNeural', 'شاكر — مصري'],
    ['ar-SA-ZariyahNeural', 'زارية — سعودية'],
    ['ar-SA-HamedNeural', 'حامد — سعودي'],
    ['ar-AE-FatimaNeural', 'فاطمة — إماراتية'],
    ['ar-MA-MounaNeural', 'مونة — مغربية'],
    ['ar-SY-AmanyNeural', 'أماني — سورية'],
    ['ar-LB-LaylaNeural', 'ليلى — لبنانية'],
    ['ar-JO-SanaNeural', 'سناء — أردنية'],
    ['ar-IQ-RanaNeural', 'رنا — عراقية'],
    ['ar-KW-NouraNeural', 'نورة — كويتية'],
    ['ar-TN-ReemNeural', 'ريم — تونسية']
  ];
  const VOICE_INDEX = { 'ar-EG-SalmaNeural': 139, 'ar-EG-ShakirNeural': 140, 'ar-SA-ZariyahNeural': 158, 'ar-SA-HamedNeural': 157, 'ar-AE-FatimaNeural': 133, 'ar-MA-MounaNeural': 152, 'ar-SY-AmanyNeural': 159, 'ar-LB-LaylaNeural': 147, 'ar-JO-SanaNeural': 143, 'ar-IQ-RanaNeural': 142, 'ar-KW-NouraNeural': 146, 'ar-TN-ReemNeural': 162 };

  async function voiceIndex(edge) {
    try {
      const KEY = 'warsha.tts.voices.v1';
      let cache = null;
      try { cache = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
      if (!cache || !cache.v || (Date.now() - cache.t) > 7 * 864e5) {
        const r = await fetch(TTS_API + '/voices');
        if (!r.ok) throw new Error('voices ' + r.status);
        const j = await r.json();
        cache = { t: Date.now(), v: (j.voices || []).map(x => ({ i: x.index, e: x.edgeVoice })) };
        try { localStorage.setItem(KEY, JSON.stringify(cache)); } catch (e) {}
      }
      const hit = cache.v.find(x => x.e === edge);
      if (hit) return hit.i;
    } catch (e) {}
    return VOICE_INDEX[edge] || 139;
  }
  function chunks(text, max) {
    const parts = [];
    let rest = text.replace(/\r/g, '').trim();
    while (rest.length > max) {
      let cut = -1;
      const slice = rest.slice(0, max);
      const m = slice.match(/[.!؟?،\n]\s*[^.!؟?،\n]*$/);
      if (m && m.index > max * 0.4) cut = m.index + 1; else cut = slice.lastIndexOf(' ');
      if (cut < max * 0.4) cut = max;
      parts.push(rest.slice(0, cut).trim());
      rest = rest.slice(cut).trim();
    }
    if (rest) parts.push(rest);
    return parts.filter(Boolean);
  }
  async function ttsChunk(text, idx, rate, tries) {
    const body = JSON.stringify({ text: text, voiceIndex: idx, rate: rate, pitch: 0 });
    const post = () => fetch(TTS_API + '/tts', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: body });
    let r;
    try { r = await post(); }
    catch (e) {
      await sleep(1500);
      try { r = await post(); } catch (e2) { throw new Error('مفيش اتصال بخدمة الصوت — اتأكد من النت وجرّب تاني.'); }
    }
    if (!r.ok && tries > 0 && (r.status === 502 || r.status === 503 || r.status === 500)) {
      await sleep(1200);
      return ttsChunk(text, idx, rate, tries - 1);
    }
    if (!r.ok) {
      let msg = '';
      try { msg = (await r.text()).slice(0, 120); } catch (e) {}
      throw new Error('خدمة الصوت رجّعت خطأ ' + r.status + (msg ? ' — ' + msg : '') + '. جرّب صوت تاني أو استنى شوية.');
    }
    const ct = r.headers.get('content-type') || '';
    if (ct.indexOf('audio/') !== 0) throw new Error('الرد مش صوت (' + ct + ') — جرّب تاني.');
    return await r.blob();
  }

  add({
    id: 'gen-tts', cat: 'gen', ar: 'كلام → صوت (MP3)', ico: '🎙',
    d: 'حوّل أي نص مكتوب لصوت طبيعي بصوت مصري أو عربي، ونزّل MP3.',
    hint: 'أصوات Microsoft Edge العصبية عن طريق خدمة مجانية مفتوحة للمتصفح: ' + net + ' النص الطويل بيتقسّم تلقائيًا وبيتلزّق في ملف واحد. الصق النص بعلامات ترقيم عشان النطق يبقى مظبوط.',
    why: 'موديل نطق — مفيش نطق طبيعي من غير موديل. الخدمة مجانية ومفتوحة، ومحتاجة نت.',
    modes: ['ai'],
    inputs: [
      { k: 'text', t: 'textarea', rows: 6, label: 'النص اللي يتقال', ph: 'الصق النص هنا… (يفضّل بعلامات ترقيم)' },
      { k: 'voice', t: 'select', label: 'الصوت', val: 'ar-EG-SalmaNeural', opts: VOICES },
      { k: 'rate', t: 'select', label: 'السرعة', val: '0', opts: [['-15', 'أبطأ شوية'], ['0', 'عادي'], ['15', 'أسرع شوية'], ['30', 'سريع']] }
    ],
    async run(ctx) {
      const text = String(ctx.opts.text || '').trim();
      if (!text) throw new Error('اكتب أو الصق النص الأول.');
      if (text.length > 6000) throw new Error('النص طويل أوي (' + text.length + ' حرف) — أقصى حاجة ٦٠٠٠ حرف في المرة.');
      const edge = ctx.opts.voice || 'ar-EG-SalmaNeural';
      const label = (VOICES.find(v => v[0] === edge) || [edge, edge])[1];
      ctx.progress(0.05, 'بنجهّز الصوت…');
      let idx = await voiceIndex(edge);
      const parts = chunks(text, 600);
      const blobs = [];
      for (let i = 0; i < parts.length; i++) {
        ctx.progress(0.1 + 0.85 * (i / parts.length), 'بنطق الجزء ' + (i + 1) + ' من ' + parts.length + '…');
        try { blobs.push(await ttsChunk(parts[i], idx, +ctx.opts.rate || 0, 1)); }
        catch (e) {
          if (idx !== 139) { idx = 139; blobs.push(await ttsChunk(parts[i], idx, +ctx.opts.rate || 0, 1)); }
          else throw e;
        }
      }
      const blob = new Blob(blobs, { type: 'audio/mpeg' });
      return {
        blob, name: 'warsha-voice.mp3',
        info: { 'الصوت': label, 'الحجم': kb(blob.size), 'الأجزاء': parts.length, 'الحروف': text.length }
      };
    }
  });

  /* ---------------- CleverUtils: أدوات AI مجانية ---------------- */
  async function cuRun(slug, form, onp, label) {
    const ac = new AbortController();
    const killer = setTimeout(() => { try { ac.abort(); } catch (e) {} }, 95000);
    const go = async () => {
      try { return await fetch(CU + '/tools/' + slug, { method: 'POST', body: form, signal: ac.signal }); }
      catch (e) {
        if (e && e.name === 'AbortError') throw new Error('الخدمة اتأخرت أكتر من ٩٥ ثانية — جرّب تاني أو جرّب مقاس أصغر.');
        await sleep(1500);
        try { return await fetch(CU + '/tools/' + slug, { method: 'POST', body: form, signal: ac.signal }); }
        catch (e2) {
          if (e2 && e2.name === 'AbortError') throw new Error('الخدمة اتأخرت أكتر من ٩٥ ثانية — جرّب تاني.');
          throw new Error('مفيش اتصال بالخدمة — اتأكد من النت وجرّب تاني.');
        }
      }
    };
    let r = await go();
    if (r.status === 429) {
      let wait = 2;
      try { const j = await r.json(); wait = Math.max(1, Math.min(20, (j.error && j.error.details && j.error.details.retry_after) || 2)); } catch (e) {}
      onp(0.2, 'الخدمة بتقول استنى ' + wait + ' ث…');
      await sleep((wait + 1) * 1000);
      r = await go();
    }
    let j = null;
    try { j = await r.json(); } catch (e) {}
    clearTimeout(killer);
    if (!r.ok || !j || !j.data) {
      const msg = (j && j.error && j.error.message) || ('HTTP ' + r.status);
      throw new Error(label + ' فشلت: ' + msg);
    }
    return j.data;
  }
  async function cuBlob(data) {
    const url = (data.output && data.output.url) || data.url;
    if (!url) throw new Error('مفيش ملف ناتج في رد الخدمة.');
    const ac = new AbortController();
    const killer = setTimeout(() => { try { ac.abort(); } catch (e) {} }, 80000);
    try {
      const r = await fetch(url, { signal: ac.signal });
      if (!r.ok) throw new Error('مش قادر أنزّل الناتج (HTTP ' + r.status + ').');
      return await r.blob();
    } catch (e) {
      if (e && e.name === 'AbortError') throw new Error('تنزيل الناتج اتأخر أكتر من 80 ثانية — جرّب تاني.');
      throw e;
    } finally { clearTimeout(killer); }
  }

  add({
    id: 'gen-upscale', cat: 'gen', ar: 'رفع جودة بالذكاء', ico: '⤢',
    d: 'تكبير الصورة ٢× أو ٣× أو ٤× بموديل Real-ESRGAN — تفاصيل حقيقية مش تكبير عادي.',
    hint: 'موديل Real-ESRGAN على خدمة مجانية مفتوحة للمتصفح: ' + net + ' الصورة بتترفع للخدمة وترجع مكبّرة — لو مش عايز ترفعها، استخدم «رفع جودة وتكبير» المحلي في قسم الصور.',
    why: 'موديل تكبير حقيقي على سيرفر مجاني — الموديل المحلي في المتصفح مش بنفس الجودة.',
    modes: ['ai'],
    inputs: [
      { k: 'file', t: 'image', label: 'الصورة' },
      { k: 'scale', t: 'select', label: 'التكبير', val: '2', opts: [['2', '٢×'], ['3', '٣×'], ['4', '٤×']] }
    ],
    async run(ctx) {
      const f = ctx.files.file;
      if (!f) throw new Error('اختار صورة الأول.');
      const fd = new FormData();
      fd.append('file', f, f.name || 'image.png');
      fd.append('scale', ctx.opts.scale || '2');
      ctx.progress(0.15, 'بنرفع الصورة للخدمة…');
      const data = await cuRun('upscale-image', fd, ctx.progress, 'رفع الجودة');
      ctx.progress(0.85, 'بننزّل الناتج…');
      const blob = await cuBlob(data);
      const ex = data.extra || {};
      return {
        blob, name: 'warsha-upscaled-' + (ctx.opts.scale || 2) + 'x.png',
        info: {
          'من': (ex.original_width || '?') + '×' + (ex.original_height || '?'),
          'إلى': (ex.width || '?') + '×' + (ex.height || '?'),
          'الحجم': kb(blob.size)
        }
      };
    }
  });

  add({
    id: 'gen-rmbg', cat: 'gen', ar: 'شيل الخلفية بالذكاء', ico: '▣',
    d: 'تفريغ خلفية بدقة أعلى (rembg على السيرفر) — الناتج PNG بخلفية شفافة.',
    hint: 'موديل rembg على خدمة مجانية مفتوحة: ' + net + ' للصور المعقدة (شعر، حواف) بيدي نتيجة أنضف من الموديل المحلي. للشغل الأوفلاين استخدم «تفريغ الخلفية» المحلي.',
    why: 'موديل فصل خلفية أدق على سيرفر مجاني — البديل المحلي شغال بس أقل دقة في الشعر.',
    modes: ['ai'],
    inputs: [{ k: 'file', t: 'image', label: 'الصورة' }],
    async run(ctx) {
      const f = ctx.files.file;
      if (!f) throw new Error('اختار صورة الأول.');
      const fd = new FormData();
      fd.append('file', f, f.name || 'image.jpg');
      ctx.progress(0.15, 'بنرفع الصورة…');
      const data = await cuRun('remove-background', fd, ctx.progress, 'تفريغ الخلفية');
      ctx.progress(0.85, 'بننزّل الناتج…');
      const blob = await cuBlob(data);
      return { blob, name: 'warsha-nobg.png', info: { 'الحجم': kb(blob.size), 'النوع': 'PNG بخلفية شفافة' } };
    }
  });

  add({
    id: 'gen-inpaint', cat: 'gen', ar: 'شيل علامة مائية — AI (صورة)', ico: '⌫',
    d: 'اسحب مربع على العلامة المائية أو أي حاجة عايز تشيلها، وموديل LaMa يمسحها ويرمّم مكانها.',
    hint: 'دي النسخة الـAI: موديل ترميم LaMa على خدمة مجانية مفتوحة (' + net + ') — اسحب المربع على العلامة بالظبط، والمربع الأكبر شوية بيدي نتيجة أنضف. للشغل بدون موديل فيه أداة «شيل علامة من صورة» المحلية في قسم الصور.',
    why: 'موديل ترميم حقيقي (LaMa) — نسخة المتصفح ٢٠٧ ميجا ومش عملية على الموبايل، فالبديل هنا سيرفر مجاني.',
    modes: ['ai'],
    inputs: [
      { k: 'file', t: 'image', label: 'الصورة' },
      { k: 'region', t: 'region', label: 'المنطقة اللي تتشال' }
    ],
    async run(ctx) {
      const f = ctx.files.file;
      if (!f) throw new Error('اختار صورة الأول.');
      const r = ctx.opts.region || { x: 0.6, y: 0.8, w: 0.3, h: 0.15 };
      if (r.w < 0.01 || r.h < 0.01) throw new Error('اسحب مربع على المنطقة اللي تتشال.');
      const bm = await createImageBitmap(f);
      const c = document.createElement('canvas');
      c.width = bm.width; c.height = bm.height;
      const g = c.getContext('2d');
      g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height);
      g.fillStyle = '#fff';
      g.fillRect(Math.round(r.x * c.width), Math.round(r.y * c.height), Math.max(2, Math.round(r.w * c.width)), Math.max(2, Math.round(r.h * c.height)));
      const mask = await new Promise(res => c.toBlob(res, 'image/png'));
      const fd = new FormData();
      fd.append('file', f, f.name || 'image.jpg');
      fd.append('mask', mask, 'mask.png');
      ctx.progress(0.15, 'بنرفع الصورة والقناع…');
      const data = await cuRun('remove-object', fd, ctx.progress, 'الترميم');
      ctx.progress(0.85, 'بننزّل الناتج…');
      const blob = await cuBlob(data);
      return { blob, name: 'warsha-cleaned.jpg', info: { 'المنطقة': Math.round(r.w * 100) + '% × ' + Math.round(r.h * 100) + '%', 'الحجم': kb(blob.size) } };
    }
  });

  add({
    id: 'gen-denoise', cat: 'gen', ar: 'تنقية صوت بالذكاء', ico: '◌',
    d: 'تشيل ضوضاء الخلفية من تسجيل صوتي أو من صوت فيديو بموديل DeepFilterNet.',
    hint: 'موديل DeepFilterNet3 على خدمة مجانية مفتوحة: ' + net + ' بيشتغل على الملف الصوتي أو الفيديو ويرجّع MP3 نضيف. الناتج MP3 دايمًا.',
    why: 'موديل تنقية صوت حقيقي على سيرفر مجاني — البوابة الطيفية المحلية أضعف في ضوضاء المكيف والشارع.',
    modes: ['ai'],
    inputs: [{ k: 'file', t: 'audio', label: 'الصوت أو الفيديو' }],
    async run(ctx) {
      const f = ctx.files.file;
      if (!f) throw new Error('اختار ملف صوت أو فيديو الأول.');
      const fd = new FormData();
      fd.append('file', f, f.name || 'audio.mp3');
      ctx.progress(0.15, 'بنرفع الملف…');
      const data = await cuRun('noise-reduction', fd, ctx.progress, 'تنقية الصوت');
      ctx.progress(0.85, 'بننزّل الناتج…');
      const blob = await cuBlob(data);
      return { blob, name: 'warsha-clean-audio.mp3', info: { 'الحجم': kb(blob.size), 'من': kb(f.size) } };
    }
  });

  add({
    id: 'gen-restore', cat: 'gen', ar: 'ترميم صورة قديمة', ico: '❖',
    d: 'ترميم وتنقية الصور القديمة أو التالفة بموديل، وإرجاع تفاصيلها.',
    hint: 'موديل ترميم على خدمة مجانية مفتوحة: ' + net + ' الناتج PNG بحجم أكبر من الأصل. الصور الصغيرة جدًا ممكن تطلع ناعمة.',
    why: 'موديل ترميم صور على سيرفر مجاني — مفيش موديل ترميم عملي في المتصفح للموبايل.',
    modes: ['ai'],
    inputs: [{ k: 'file', t: 'image', label: 'الصورة القديمة' }],
    async run(ctx) {
      const f = ctx.files.file;
      if (!f) throw new Error('اختار صورة الأول.');
      const fd = new FormData();
      fd.append('file', f, f.name || 'photo.jpg');
      ctx.progress(0.15, 'بنرفع الصورة…');
      const data = await cuRun('restore-old-photo', fd, ctx.progress, 'الترميم');
      ctx.progress(0.85, 'بننزّل الناتج…');
      const blob = await cuBlob(data);
      return { blob, name: 'warsha-restored.png', info: { 'الحجم': kb(blob.size), 'من': kb(f.size) } };
    }
  });

  /* ---------------- لمسات الواجهة: عدّاد صح + شارة صادقة للأدوات الأونلاين ---------------- */
  function patch() {
    try {
      /* الإجمالي المُعلن في intools-sections (٣٦٨ + ٢٦ أداة أم) — مش العدّاد الجزئي وقت التحميل */
      /* الأرضية المُعلنة: ٣٦٨ أداة في الأقسام + ٢٦ أداة أم (intools-sections.js v19) = ٣٩٤.
         index.html بيحمّل كل ملفات الأدوات، فالسجل بيوصل ٣٩٤ — بس لو الكود ده اشتغل قبل ما آخر ملف يخلص،
         T.TOOLS.length بيبقى ناقص (٣٧٨ مرة). عشان كده بناخد الأكبر، مش السجل لوحده. */
      const S = window.WarshaSections;
      const manifest = (S && S.total) ? S.total + ((S.merge && S.merge.count) || 0) : 394;
      const declared = Math.max(manifest, T.TOOLS.length);
      const nav = document.querySelector('#itwNav b');
      if (nav) nav.textContent = declared.toLocaleString('ar-EG');
      const fl = document.querySelector('.itw-float b');
      if (fl) fl.textContent = declared.toLocaleString('ar-EG');
      const sub = document.querySelector('#itwWrap .itw-top h2 span');
      if (sub) sub.textContent = (declared - 7).toLocaleString('ar-EG') + ' أداة محلية بدون رفع، و٧ أدوات توليد بتنده خدمات مجانية على النت';
      const grid = document.getElementById('itwGrid');
      if (grid) {
        const fix = () => {
          const cards = grid.querySelectorAll('.itw-card');
          for (const c of cards) {
            const id = c.getAttribute('data-t');
            const tag = c.querySelector('.itw-tag');
            if (tag && id && id.indexOf('gen-') === 0 && tag.textContent.indexOf('أونلاين') < 0) {
              tag.textContent = 'أونلاين · مجاني';
              tag.className = 'itw-tag ai';
            }
          }
        };
        fix();
        new MutationObserver(fix).observe(grid, { childList: true });
      }
    } catch (e) {}
  }
  T.patchGen = patch;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(patch, 0));
  else setTimeout(patch, 0);
})();
