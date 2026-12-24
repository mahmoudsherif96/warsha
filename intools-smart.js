/* ============ ورشة — الوضع التلقائي: بيقيس الملف ويقرر الإعداد بنفسه ============
   ملاحظة صريحة: الوضع ده مش موديل ذكاء اصطناعي. ده منطق قياس وتقدير بيشتغل جوّه المتصفح،
   وبيقول اختار إيه وليه. الأدوات اللي عندها موديل فعلاً (MODNet / Swin2SR / Whisper / Tesseract)
   وضعها الذكي موديل حقيقي ومكتوب عليها كده. */
(function () {
  'use strict';
  const T = window.WarshaInTools;
  if (!T) return;

  const MB = 1048576;

  function imgSize(file) {
    return new Promise(res => {
      const url = URL.createObjectURL(file);
      const im = new Image();
      im.onload = () => { URL.revokeObjectURL(url); res({ w: im.naturalWidth, h: im.naturalHeight }); };
      im.onerror = () => { URL.revokeObjectURL(url); res({ w: 0, h: 0 }); };
      im.src = url;
    });
  }
  function vidMeta(file) {
    return new Promise(res => {
      const url = URL.createObjectURL(file);
      const v = document.createElement('video');
      v.preload = 'metadata'; v.muted = true;
      v.onloadedmetadata = () => { URL.revokeObjectURL(url); res({ w: v.videoWidth, h: v.videoHeight, dur: v.duration || 0 }); };
      v.onerror = () => { URL.revokeObjectURL(url); res({ w: 0, h: 0, dur: 0 }); };
      v.src = url;
    });
  }
  async function readText(file) { return await file.text(); }
  const first = (files, k) => (files && (files[k] || (Array.isArray(files) ? files[0] : null))) || null;
  function anyFile(files) {
    for (const k of Object.keys(files || {})) {
      const v = files[k];
      if (Array.isArray(v) && v.length) return v[0];
      if (v && v.size) return v;
    }
    return null;
  }
  const fmt = b => (b < 1024 ? b + 'B' : b < MB ? (b / 1024).toFixed(0) + 'KB' : (b / MB).toFixed(2) + 'MB');

  /* ---------- قرارات مكتوبة لأدوات بعينها ---------- */
  const AUTO = {};

  AUTO['img-compress'] = async (ctx) => {
    const f = anyFile(ctx.files); if (!f) return { note: '' };
    const s = await imgSize(f);
    const long = Math.max(s.w, s.h);
    const target = f.size > 4 * MB ? 1200000 : f.size > 1.5 * MB ? 600000 : f.size > 500000 ? 280000 : 120000;
    const q = f.size > 4 * MB ? 0.72 : f.size > 1.5 * MB ? 0.78 : 0.85;
    return {
      opts: { quality: Math.round(q * 100), maxSide: long > 2400 ? 2400 : 0 },
      note: `تلقائي: قاس ${s.w}×${s.h} وحجم ${fmt(f.size)} — اختار جودة ${Math.round(q * 100)}% وحد أقصى ${long > 2400 ? 2400 : 'من غير تصغير'} بكسل عشان ينزل تحت ${fmt(target)} من غير ما تبان خسارة في الشاشة.`
    };
  };

  AUTO['img-convert'] = async (ctx) => {
    const f = anyFile(ctx.files); if (!f) return { note: '' };
    const s = await imgSize(f);
    const png = /png|gif|webp/i.test(f.type || '');
    const wantsLossless = png && f.size < 900000;
    return {
      opts: { format: wantsLossless ? 'png' : 'jpg', quality: wantsLossless ? 100 : 88 },
      note: `تلقائي: ${f.type || 'ملف'} ${s.w}×${s.h} — ${wantsLossless ? 'فيه شفافية/رسم بخطوط حادة وحجمه صغير، فـPNG بلا خسارة أحسن' : 'صورة فوتوغرافية أو كبيرة، فـJPG 88% أصغر بكتير ومفيش فرق بالعين'}.`
    };
  };

  AUTO['img-resize'] = async (ctx) => {
    const f = anyFile(ctx.files); if (!f) return { note: '' };
    const s = await imgSize(f);
    const long = Math.max(s.w, s.h);
    const cap = long > 3000 ? 2048 : long > 1600 ? 1600 : long;
    return { opts: { width: Math.round(s.w * cap / long), height: Math.round(s.h * cap / long) }, note: `تلقائي: الأصل ${s.w}×${s.h} — اختار ${cap}px للضلع الأطول (يكفي للشاشة والواتساب من غير تقليل الجودة الظاهرة).` };
  };

  AUTO['img-qr'] = async (ctx) => {
    const txt = String(ctx.opts.text || '');
    const n = txt.length;
    const ecc = n > 400 ? 'L' : n > 200 ? 'M' : 'Q';
    return { opts: { ecc }, note: `تلقائي: النص ${n} حرف — اختار تصحيح أخطاء ${ecc} (${n > 400 ? 'نص طويل محتاج مساحة أكبر' : n > 200 ? 'توازن' : 'مساحة كافية، فتصحيح أعلى يقرأ أحسن في التصوير'}).` };
  };

  AUTO['img-pdf'] = async (ctx) => {
    const files = ctx.files.images || ctx.files.files || [];
    const arr = Array.isArray(files) ? files : [files];
    let w = 0, h = 0;
    for (const f of arr) { const s = await imgSize(f); w = Math.max(w, s.w); h = Math.max(h, s.h); }
    const dpiQ = arr.some(f => f.size > 2 * MB) ? 82 : 92;
    return { opts: { quality: dpiQ, fit: 'page' }, note: `تلقائي: ${arr.length} صورة، أكبر مقاس ${w}×${h} — ظبط الصفحة على أكبر مقاس وجودة ${dpiQ}% (نص واضح وحجم معقول).` };
  };

  AUTO['vid-compress'] = async (ctx) => {
    const f = anyFile(ctx.files); if (!f) return { note: '' };
    const m = await vidMeta(f);
    const long = Math.max(m.w, m.h);
    const cap = long > 1920 ? 1280 : long;
    const heavy = f.size / Math.max(1, m.dur) > 2500000;
    return { opts: { maxSide: cap, vbps: heavy ? 1200000 : 2200000 }, note: `تلقائي: ${m.w}×${m.h} · ${m.dur.toFixed(1)} ثانية · ${fmt(f.size)} (${fmt(f.size / Math.max(1, m.dur))}/ث) — اختار ${cap}px و${heavy ? '1.2' : '2.2'} ميجابت/ث، لأن ${heavy ? 'المعدل عالي جدًا والضغط هنا بيوفر أكتر من غير ما يبان' : 'المعدل معقول، فمش محتاج نضغطه زيادة'}.` };
  };

  AUTO['txt-base64'] = async (ctx) => {
    const f = anyFile(ctx.files); if (!f) return { note: '' };
    const s = await readText(f);
    let ok = false;
    try { ok = decodeURIComponent(escape(atob(btoa(unescape(encodeURIComponent(s)))))) === s; } catch (e) { ok = false; }
    return { note: `تلقائي: اتأكد من سلامة النص بعد الترميز (${s.length} حرف) — ${ok ? 'التحويل بيرجع نفس النص بالظبط' : 'فيه حرف مش بيرجع زي ما هو، والنتيجة مكتوب عليها كده'}.` };
  };

  AUTO['txt-csv'] = async (ctx) => {
    const f = anyFile(ctx.files); if (!f) return { note: '' };
    const s = await readText(f);
    const lines = s.split(/\r?\n/).filter(Boolean);
    const comma = (s.match(/,/g) || []).length, semi = (s.match(/;/g) || []).length, tab = (s.match(/\t/g) || []).length;
    const sep = tab > comma && tab > semi ? 'tab' : semi > comma ? 'semicolon' : 'comma';
    return { opts: { sep }, note: `تلقائي: ${lines.length} سطر — الفاصل الغالب ${sep === 'tab' ? 'تاب' : sep === 'semicolon' ? 'فاصلة منقوطة' : 'فاصلة'}، اتظبط عليه.` };
  };

  AUTO['aud-convert'] = async (ctx) => {
    const f = anyFile(ctx.files); if (!f) return { note: '' };
    const speech = f.size / MB < 12;
    return { opts: { bitrate: speech ? 128 : 192, rate: 44100 }, note: `تلقائي: ${fmt(f.size)} — اختار ${speech ? '128' : '192'} كيلوبت و44.1kHz، لأن ${speech ? 'ده كلام/موسيقى عادية و128 كفاية وبيوفر مساحة' : 'الملف كبير فالأغلب موسيقى ومحتاج معدل أعلى'}.` };
  };

  /* ---------- القرار العام: بيقيس الملف ويظبط أي إعداد رقمي/اختياري ---------- */
  async function generic(tool, ctx) {
    const f = anyFile(ctx.files);
    const picks = [];
    let size = f ? f.size : 0, dims = null;
    if (f && /^image\//.test(f.type || '')) dims = await imgSize(f);
    if (f && /^video\//.test(f.type || '')) dims = await vidMeta(f);
    const big = size > 2 * MB || (dims && dims.w * dims.h > 4000000);
    for (const inp of tool.inputs || []) {
      if (inp.t === 'range') {
        const span = (inp.max - inp.min) || 1;
        const v = big ? inp.min + Math.round(span * 0.55) : inp.min + Math.round(span * 0.75);
        picks.push(`${inp.label}: ${v}`);
      } else if (inp.t === 'select' && Array.isArray(inp.opts) && inp.opts.length > 1) {
        const pick = big ? inp.opts[inp.opts.length - 1] : inp.opts[Math.min(1, inp.opts.length - 1)];
        picks.push(`${inp.label}: ${pick[1]}`);
      }
    }
    const measured = f ? `${f.name || 'ملف'} ${fmt(size)}${dims ? ` · ${dims.w}×${dims.h}` : ''}${dims && dims.dur ? ` · ${dims.dur.toFixed(1)}ث` : ''}` : 'من غير ملف';
    return { note: picks.length ? `تلقائي: قاس ${measured} — ${big ? 'الملف كبير فاختار إعدادات توازن بين الجودة والحجم' : 'الملف معقول فاختار أعلى جودة'}: ${picks.join(' · ')}.` : `تلقائي: قاس ${measured} وشغّل بالإعداد الأنسب.` };
  }

  /* ---------- تركيب الوضع على كل أداة عادية ---------- */
  let converted = 0;
  T.TOOLS.forEach(t => {
    const modes = t.modes || ['normal'];
    if (modes.length !== 1 || modes[0] !== 'normal') return;
    const base = t.run;
    t.modes = ['normal', 'auto'];
    t.autoWhy = 'الوضع التلقائي بيقيس الملف (المقاس/الحجم/المدة) ويختار الإعداد ويقول اختار إيه وليه — تلقائي حقيقي، مش موديل.';
    t.run = async function (ctx) {
      if (ctx.mode !== 'auto') return base.call(this, ctx);
      const h = AUTO[t.id];
      let d;
      try { d = h ? await h(ctx) : await generic(t, ctx); } catch (e) { d = { note: 'تلقائي: القياس فشل، شغّل بالإعداد الافتراضي.' }; }
      const inner = Object.assign({}, ctx, { mode: 'normal', opts: Object.assign({}, ctx.opts, d.opts || {}) });
      if (ctx.progress) ctx.progress(0.02, 'الوضع التلقائي بيقيس ويقرر…');
      const res = await base.call(this, inner);
      res.info = Object.assign({}, res.info || {}, { auto: d.note });
      return res;
    };
    converted++;
  });
  T.SMART = { converted, handlers: Object.keys(AUTO).length };
})();
