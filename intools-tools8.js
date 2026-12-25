/* ================= ورشة — دفعة مونتاج (نص وترجمة وتنظيم شغل) ================= */
(function () {
  'use strict';
  const T = window.WarshaInTools;
  if (!T) return;
  const WH = T.helpers;
  const { call, parseSrt } = WH;
  const OUT = [];
  const add = t => { OUT.push(t); return t; };
  const txt = (name, body) => ({ blob: new Blob([body], { type: 'text/plain;charset=utf-8' }), name, info: { bytes: new Blob([body]).size } });
  function fmtTime(ms) {
    if (ms < 0) ms = 0;
    const h = Math.floor(ms / 3600000), m = Math.floor(ms % 3600000 / 60000), s = Math.floor(ms % 60000 / 1000), r = Math.round(ms % 1000);
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')},${String(r).padStart(3, '0')}`;
  }
  const t2ms = s => {
    const m = String(s).trim().match(/(\d+):(\d+):(\d+)[,.](\d+)/);
    if (!m) return 0;
    return (+m[1]) * 3600000 + (+m[2]) * 60000 + (+m[3]) * 1000 + (+m[4]);
  };
  async function readSrt(file) {
    const raw = await file.text();
    let cues = [];
    try { cues = parseSrt ? (parseSrt(raw) || []) : []; } catch (e) { cues = []; }
    if (!cues.length) {
      const blocks = raw.replace(/\r/g, '').split(/\n\n+/);
      for (const b of blocks) {
        const lines = b.split('\n').filter(Boolean);
        const ti = lines.findIndex(l => l.includes('-->'));
        if (ti < 0) continue;
        const [a, z] = lines[ti].split('-->');
        cues.push({ start: t2ms(a) / 1000, end: t2ms(z) / 1000, text: lines.slice(ti + 1).join(' ') });
      }
    }
    return cues.map(c => ({ start: c.start, end: c.end, text: String(c.text || '').replace(/\n/g, ' ') }));
  }
  const toSrt = cues => cues.map((c, i) => `${i + 1}\n${fmtTime(Math.max(0, c.start * 1000))} --> ${fmtTime(Math.max(0, c.end * 1000))}\n${c.text}\n`).join('\n');

  add({
    id: 'ed-srt-shift', cat: 'editing', ar: 'تأخير أو تقديم الترجمة', ico: '⏭',
    d: 'بيزحزح كل توقيتات ملف SRT بمقدار تختاره — ثانية أو نص ثانية أو بالسالب.',
    hint: 'التوقيتات بتتزح كلها بنفس القيمة، والترتيب بيتصلّح تلقائي لو حصل تعارض.',
    inputs: [
      { k: 'file', t: 'file', label: 'ملف SRT' },
      { k: 'ms', t: 'number', label: 'الإزاحة بالمللي ثانية (+ تأخير / − تقديم)', val: 1200, min: -600000, max: 600000, step: 100 },
    ],
    async run(ctx) {
      const cues = await readSrt(ctx.files.file);
      if (!cues.length) throw new Error('مفيش توقيتات في الملف — اتأكد إنه SRT.');
      const d = (+ctx.opts.ms || 0) / 1000;
      const out = cues.map(c => ({ start: Math.max(0, c.start + d), end: Math.max(0.1, c.end + d), text: c.text }))
        .sort((a, b) => a.start - b.start);
      return txt('warsha-shifted.srt', toSrt(out));
    }
  });

  add({
    id: 'ed-srt-txt', cat: 'editing', ar: 'ترجمة إلى نص', ico: '≡',
    d: 'بيحوّل SRT لنص عادي (بأرقام أو من غيرها) — للسكربت أو البحث.',
    hint: 'بيشيل التوقيتات ويحافظ على ترتيب الجمل زي ما هي.',
    inputs: [
      { k: 'file', t: 'file', label: 'ملف SRT' },
      { k: 'nums', t: 'select', label: 'أرقام الجمل', opts: [['1', 'مع أرقام'], ['0', 'بدون أرقام']], val: '0' },
    ],
    async run(ctx) {
      const cues = await readSrt(ctx.files.file);
      if (!cues.length) throw new Error('مفيش جمل في الملف.');
      const body = cues.map((c, i) => (ctx.opts.nums === '1' ? `${i + 1}. ` : '') + c.text).join('\n');
      return txt('warsha-subtitles.txt', body);
    }
  });

  add({
    id: 'ed-srt-merge', cat: 'editing', ar: 'دمج ملفين ترجمة', ico: '⊕',
    d: 'بيجمع ملفين SRT في ملف واحد بترتيب التوقيت، وبيشيل التكرار.',
    hint: 'لو الجملة موجودة في الملفين بنفس التوقيت بتتحسب مرة واحدة.',
    inputs: [
      { k: 'file', t: 'file', label: 'الملف الأول' },
      { k: 'second', t: 'file', label: 'الملف التاني' },
    ],
    async run(ctx) {
      if (!ctx.files.file) throw new Error('ارفع ملف الترجمة الأول.');
      if (!ctx.files.second) throw new Error('ارفع ملف الترجمة التاني كمان — الأداة دي بتدمج ملفين، مش واحد.');
      const a = await readSrt(ctx.files.file), b = await readSrt(ctx.files.second);
      if (!a.length && !b.length) throw new Error('مفيش توقيتات في الملفين — اتأكد إنهم SRT.');
      const all = a.concat(b).sort((p, q) => p.start - q.start);
      const seen = new Set(), out = [];
      for (const c of all) {
        const k = Math.round(c.start * 10) + '|' + c.text.trim();
        if (seen.has(k)) continue;
        seen.add(k); out.push(c);
      }
      return txt('warsha-merged.srt', toSrt(out));
    }
  });

  add({
    id: 'ed-srt-clip', cat: 'editing', ar: 'قص الترجمة بوقت', ico: '✂',
    d: 'بياخد جزء من الترجمة بين ثانيتين ويطلّعه SRT جديد بتوقيت من الصفر.',
    hint: 'التوقيت بيتصفّر من بداية الجزء عشان يطابق المقطع المقصوص.',
    inputs: [
      { k: 'file', t: 'file', label: 'ملف SRT' },
      { k: 'from', t: 'number', label: 'من ثانية', val: 5, min: 0, max: 7200, step: 0.5 },
      { k: 'to', t: 'number', label: 'لثانية', val: 20, min: 0.5, max: 7200, step: 0.5 },
    ],
    async run(ctx) {
      const cues = await readSrt(ctx.files.file);
      const a = +ctx.opts.from || 0, b = +ctx.opts.to || 0;
      const sel = cues.filter(c => c.end > a && c.start < b)
        .map(c => ({ start: Math.max(0, c.start - a), end: Math.max(0.2, Math.min(b, c.end) - a), text: c.text }));
      if (!sel.length) throw new Error('مفيش جمل في المدى ده.');
      return txt('warsha-clip.srt', toSrt(sel));
    }
  });

  add({
    id: 'ed-script-split', cat: 'editing', ar: 'تقسيم سكربت لمشاهد', ico: '⧉',
    d: 'بيقسّم سكربت طويل لمشاهد حسب عدد كلمات أو عدد مشاهد، ويسلّم CSV.',
    hint: 'التقسيم بيحصل عند نهاية الجملة، فمفيش جملة بتتقص نصين.',
    inputs: [
      { k: 'file', t: 'file', label: 'السكربت (txt)' },
      { k: 'scenes', t: 'range', label: 'عدد المشاهد', min: 2, max: 20, val: 5, step: 1 },
    ],
    async run(ctx) {
      const raw = (await ctx.files.file.text()).replace(/\r/g, '');
      const sentences = raw.split(/(?<=[.!?؟])\s+|\n+/).map(s => s.trim()).filter(Boolean);
      if (!sentences.length) throw new Error('السكربت فاضي.');
      const n = Math.min(+ctx.opts.scenes || 5, sentences.length);
      const per = Math.ceil(sentences.length / n);
      const rows = [['scene', 'words', 'seconds_est', 'text']];
      for (let i = 0; i < n; i++) {
        const chunk = sentences.slice(i * per, (i + 1) * per).join(' ');
        if (!chunk) continue;
        const words = chunk.split(/\s+/).length;
        rows.push([String(rows.length), String(words), String(Math.max(2, Math.round(words / 2.5))), chunk.replace(/"/g, '""')]);
      }
      const csv = rows.map(r => r.map(v => /[",\n]/.test(v) ? `"${v}"` : v).join(',')).join('\n');
      return { blob: new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }), name: 'warsha-scenes.csv', info: { scenes: rows.length - 1 } };
    }
  });

  add({
    id: 'ed-shotlist', cat: 'editing', ar: 'شوت ليست من سكربت', ico: '▤',
    d: 'بيحوّل السكربت لجدول لقطات: رقم اللقطة، نوعها، ومدة تقديرية.',
    hint: 'المدة التقديرية على أساس ٢.٥ كلمة في الثانية (سرعة تعليق عادية).',
    inputs: [
      { k: 'file', t: 'file', label: 'السكربت (txt)' },
    ],
    async run(ctx) {
      const raw = (await ctx.files.file.text()).replace(/\r/g, '');
      const lines = raw.split(/\n+/).map(s => s.trim()).filter(Boolean);
      if (!lines.length) throw new Error('السكربت فاضي.');
      const types = ['wide', 'medium', 'close-up', 'b-roll', 'screen'];
      const rows = [['shot', 'type', 'words', 'seconds_est', 'line']];
      lines.forEach((ln, i) => {
        const w = ln.split(/\s+/).length;
        rows.push([String(i + 1), types[i % types.length], String(w), String(Math.max(2, Math.round(w / 2.5))), ln.replace(/"/g, '""')]);
      });
      const csv = rows.map(r => r.map(v => /[",\n]/.test(v) ? `"${v}"` : v).join(',')).join('\n');
      return { blob: new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }), name: 'warsha-shotlist.csv', info: { shots: rows.length - 1 } };
    }
  });

  add({
    id: 'ed-hashtags', cat: 'editing', ar: 'هاشتاجات من نص', ico: '#',
    d: 'بيطلع أنسب الهاشتاجات من نصك بعد ما يشيل كلمات الحشو.',
    hint: 'بيرتّب الكلمات حسب التكرار ويشيل أدوات الربط — مش توليد بالذكاء الاصطناعي.',
    inputs: [
      { k: 'file', t: 'file', label: 'النص (txt)' },
      { k: 'count', t: 'range', label: 'عدد الهاشتاجات', min: 5, max: 30, val: 12, step: 1 },
    ],
    async run(ctx) {
      const raw = (await ctx.files.file.text()).toLowerCase();
      const stop = new Set('في من على عن الى إلى مع هذا هذه ذلك التي الذي كل بعض غير لكن ثم قد كان كانت هو هي ان أن إن ما لا لم لن او أو و يا ده دي ازاي إزاي عشان كمان برضو'.split(/\s+/));
      const words = raw.replace(/[^\p{L}\p{N}\s#]/gu, ' ').split(/\s+/).filter(w => w.length > 2 && !stop.has(w) && !/^\d+$/.test(w));
      const freq = new Map();
      for (const w of words) freq.set(w, (freq.get(w) || 0) + 1);
      const top = [...freq.entries()].sort((a, b) => b[1] - a[1]).slice(0, +ctx.opts.count || 12);
      const body = top.map(([w, n]) => `#${w.replace(/\s+/g, '_')}  (${n})`).join('\n');
      return txt('warsha-hashtags.txt', body);
    }
  });

  add({
    id: 'ed-caption', cat: 'editing', ar: 'كابشن سوشيال', ico: '❞',
    d: 'بيحوّل نصك لكابشن منظّم: سطر خطّاف، نقاط، وهاشتاجات في الآخر.',
    hint: 'التنسيق بيتعمل بقواعد ثابتة (مش توليد) — بياخد أول جملة كخطّاف ويحوّل الباقي لنقاط.',
    inputs: [
      { k: 'file', t: 'file', label: 'النص (txt)' },
      { k: 'tags', t: 'text', label: 'هاشتاجات (مسافة بينهم)', val: '#ورشة #مونتاج #فيديو' },
    ],
    async run(ctx) {
      const raw = (await ctx.files.file.text()).replace(/\r/g, '').trim();
      const sentences = raw.split(/(?<=[.!?؟])\s+/).map(s => s.trim()).filter(Boolean);
      const hook = sentences.shift() || raw.slice(0, 80);
      const body = '• ' + sentences.slice(0, 6).join('\n• ');
      const out = `${hook}\n\n${body}\n\n${(ctx.opts.tags || '').trim()}`.trim();
      return txt('warsha-caption.txt', out);
    }
  });

  add({
    id: 'ed-bulk-rename', cat: 'editing', ar: 'إعادة تسمية دفعة ملفات', ico: '⇄',
    d: 'بيسمّي الملفات بترتيب وتاريخ وبادئة تختارها، ويسلّمهم ZIP.',
    hint: 'الملفات بتتحفظ بنفس بياناتها الأصلية، والتغيير على الاسم بس.',
    inputs: [
      { k: 'files', t: 'files', label: 'الملفات' },
      { k: 'prefix', t: 'text', label: 'البادئة', val: '', ph: 'اختياري' },
      { k: 'order', t: 'select', label: 'الترتيب', opts: [['name', 'بالاسم'], ['size', 'بالحجم']], val: 'name' },
    ],
    async run(ctx) {
      const list = (ctx.files.files || []).slice();
      if (!list.length) throw new Error('اختار ملف واحد على الأقل.');
      if (ctx.opts.order === 'size') list.sort((a, b) => a.size - b.size); else list.sort((a, b) => a.name.localeCompare(b.name));
      const prefix = (ctx.opts.prefix || 'warsha').replace(/[^\w\-]/g, '');
      const items = [];
      for (let i = 0; i < list.length; i++) {
        const ext = (list[i].name.match(/\.[^.]+$/) || [''])[0];
        items.push({ name: `${prefix}-${String(i + 1).padStart(3, '0')}${ext}`, bytes: new Uint8Array(await list[i].arrayBuffer()) });
        ctx.progress(0.05 + 0.8 * ((i + 1) / list.length), `ملف ${i + 1}/${list.length}`);
      }
      const z = await call('zip.make', { items }, [], ctx.progress);
      return { blob: new Blob([z.buf], { type: 'application/zip' }), name: 'warsha-renamed.zip', info: { files: items.length, bytes: z.info.bytes } };
    }
  });

  const vidTool = (id, ar, d, hint, extra) => {
    add({
      id, cat: 'video', ar, ico: extra.ico || '▷', d, hint,
      inputs: [{ k: 'file', t: 'video', label: 'الفيديو' }]
        .concat(extra.inputs || [])
        .concat([{ k: 'size', t: 'select', label: 'المقاس', opts: [['0', 'نفس مقاس الفيديو'], ['720x1280', '٩:١٦ عمودي'], ['1080x1080', 'مربع']], val: '0' }]),
      async run(ctx) {
        const f = ctx.files.file;
        const v = await WH.videoEl(f);
        const vw = v.videoWidth, vh = v.videoHeight, dur = v.duration || 0;
        URL.revokeObjectURL(v.src);
        let W = vw, H = vh;
        if (ctx.opts.size && ctx.opts.size !== '0') { const p = ctx.opts.size.split('x').map(Number); W = p[0]; H = p[1]; }
        const pre = extra.prep ? await extra.prep(ctx) : null;
        const r = await WH.reencode(ctx, {
          file: f, W, H, fps: 30, mime: WH.recMime('webm'), vbps: 3000000,
          label: ar,
          draw: (x, vid) => extra.draw(x, vid, { W, H, vw, vh, dur, t: vid.currentTime || 0, ctx, pre })
        });
        return { blob: r.blob, name: 'warsha-' + id.replace('vid-', '') + '.webm', info: { ...r.info, seconds: +((dur)).toFixed(1) } };
      }
    });
  };

  vidTool('vid-blurbg', 'خلفية مموهة لمقاس', 'بيحوّل الفيديو لمقاس رأسي أو مربع مع خلفية مموهة من نفس الفيديو.', 'الفيديو الأصلي بيتحط كامل في النص، والخلفية نسخة مكبّرة ومموهة — من غير أشرطة سوداء.', {
    ico: '▨', inputs: [{ k: 'blur', t: 'range', label: 'قوة البلور', min: 4, max: 40, val: 18, step: 2 }],
    draw: (x, vid, o) => {
      const b = +o.ctx.opts.blur || 18;
      x.save();
      x.filter = `blur(${b}px)`;
      const s = Math.max(o.W / o.vw, o.H / o.vh) * 1.1;
      x.drawImage(vid, (o.W - o.vw * s) / 2, (o.H - o.vh * s) / 2, o.vw * s, o.vh * s);
      x.restore();
      const k = Math.min(o.W / o.vw, o.H / o.vh);
      x.drawImage(vid, (o.W - o.vw * k) / 2, (o.H - o.vh * k) / 2, o.vw * k, o.vh * k);
    }
  });

  vidTool('vid-mirror', 'مرايا', 'بيقلب الفيديو أفقي أو رأسي — زي كاميرا السيلفي.', 'القلب بيحصل على الكانفس، والصوت الأصلي بيتحفظ زي ما هو.', {
    ico: '⇋', inputs: [{ k: 'axis', t: 'select', label: 'الاتجاه', opts: [['h', 'أفقي'], ['v', 'رأسي']], val: 'h' }],
    draw: (x, vid, o) => {
      x.save();
      if (o.ctx.opts.axis === 'v') { x.translate(0, o.H); x.scale(1, -1); }
      else { x.translate(o.W, 0); x.scale(-1, 1); }
      x.drawImage(vid, 0, 0, o.W, o.H);
      x.restore();
    }
  });

  vidTool('vid-grain', 'حبيبات فيلم', 'بيضيف حبيبات خفيفة زي الفيلم القديم — قوة تختارها.', 'الحبيبات بتترسم كل فريم عشوائي، فبتبان حقيقية مش صورة ثابتة.', {
    ico: '⁙', inputs: [{ k: 'amount', t: 'range', label: 'القوة', min: 4, max: 40, val: 14, step: 2 }],
    draw: (x, vid, o) => {
      x.drawImage(vid, 0, 0, o.W, o.H);
      const a = (+o.ctx.opts.amount || 14) / 100;
      const step = Math.max(2, Math.round(o.W / 400));
      x.fillStyle = `rgba(255,255,255,${a})`;
      for (let i = 0; i < o.W * o.H / (step * step) * 0.06; i++) {
        x.fillRect(Math.random() * o.W, Math.random() * o.H, step, step);
      }
    }
  });

  vidTool('vid-vignette', 'إضاءة محيطية (Vignette)', 'بيغمّق الأطراف ويخلّي النص مضيء — لمسة سينمائية.', 'التغميق متدرّج من الحواف للنص، ومفيش أي تغيير في الألوان الأساسية.', {
    ico: '◍', inputs: [{ k: 'strength', t: 'range', label: 'القوة', min: 10, max: 90, val: 45, step: 5 }],
    draw: (x, vid, o) => {
      x.drawImage(vid, 0, 0, o.W, o.H);
      const s = (+o.ctx.opts.strength || 45) / 100;
      const g = x.createRadialGradient(o.W / 2, o.H / 2, Math.min(o.W, o.H) * 0.25, o.W / 2, o.H / 2, Math.max(o.W, o.H) * 0.72);
      g.addColorStop(0, 'rgba(0,0,0,0)');
      g.addColorStop(1, `rgba(0,0,0,${s})`);
      x.fillStyle = g; x.fillRect(0, 0, o.W, o.H);
    }
  });

  vidTool('vid-border', 'إطار ملون للفيديو', 'بيرسم إطار بسمك ولون تختارهم حوالين الفيديو.', 'الإطار بيتقص من مساحة الفيديو نفسه، فمفيش تمدد أو تشويه.', {
    ico: '▣', inputs: [
      { k: 'color', t: 'color', label: 'لون الإطار', val: '#2fd07a' },
      { k: 'thickness', t: 'range', label: 'السمك %', min: 1, max: 10, val: 3, step: 1 }],
    draw: (x, vid, o) => {
      x.fillStyle = o.ctx.opts.color || '#2fd07a';
      x.fillRect(0, 0, o.W, o.H);
      const t = Math.round(o.W * ((+o.ctx.opts.thickness || 3) / 100));
      x.drawImage(vid, t, t, o.W - t * 2, o.H - t * 2);
    }
  });

  vidTool('vid-fade', 'ظهور واختفاء للفيديو', 'بيبدأ من أسود ويرجع لأسود في الآخر — انتقال ناعم بين المقاطع.', 'المدة بتتحسب من زمن تشغيل الفيديو نفسه، فبتشتغل مع أي طول.', {
    ico: '◐', inputs: [{ k: 'secs', t: 'range', label: 'مدة التلاشي (ث)', min: 0.3, max: 3, val: 0.8, step: 0.1 }],
    draw: (x, vid, o) => {
      x.drawImage(vid, 0, 0, o.W, o.H);
      const s = +o.ctx.opts.secs || 0.8;
      const t = o.t;
      let a = 0;
      if (t < s) a = 1 - t / s;
      else if (o.dur && t > o.dur - s) a = 1 - (o.dur - t) / s;
      if (a > 0) { x.fillStyle = `rgba(0,0,0,${Math.max(0, Math.min(1, a))})`; x.fillRect(0, 0, o.W, o.H); }
    }
  });

  vidTool('vid-pip', 'صورة داخل صورة', 'بيحط صورة صغيرة فوق الفيديو في الركن اللي تختاره.', 'الصورة بتتحفظ بنسبها الأصلية، وممكن تظبط حجمها ومكانها.', {
    ico: '❐', inputs: [
      { k: 'overlay', t: 'image', label: 'الصورة الصغيرة' },
      { k: 'corner', t: 'select', label: 'المكان', opts: [['tr', 'فوق يمين'], ['tl', 'فوق شمال'], ['br', 'تحت يمين'], ['bl', 'تحت شمال']], val: 'tr' },
      { k: 'scale', t: 'range', label: 'الحجم %', min: 10, max: 50, val: 26, step: 2 }],
    prep: async ctx => await WH.bitmap(ctx.files.overlay),
    draw: (x, vid, o) => {
      x.drawImage(vid, 0, 0, o.W, o.H);
      const bm = o.pre;
      if (!bm) return;
      const w = o.W * ((+o.ctx.opts.scale || 26) / 100);
      const h = bm.height * (w / bm.width);
      const pad = o.W * 0.03;
      const corner = o.ctx.opts.corner || 'tr';
      const px = corner.endsWith('r') ? o.W - w - pad : pad;
      const py = corner.startsWith('t') ? pad : o.H - h - pad;
      x.drawImage(bm, px, py, w, h);
    }
  });

  vidTool('vid-shadow', 'ظل ناعم حوالين الفيديو', 'بيحط الفيديو على خلفية لون مع ظل ناعم — شكل بوست جاهز.', 'الظل بيتعمل بتدرّج شفاف ورا الكادر، من غير أي صورة خارجية.', {
    ico: '◧', inputs: [
      { k: 'bg', t: 'color', label: 'الخلفية', val: '#0b1020' },
      { k: 'pad', t: 'range', label: 'الهامش %', min: 2, max: 15, val: 6, step: 1 }],
    draw: (x, vid, o) => {
      x.fillStyle = o.ctx.opts.bg || '#0b1020';
      x.fillRect(0, 0, o.W, o.H);
      const p = o.W * ((+o.ctx.opts.pad || 6) / 100);
      const k = Math.min((o.W - p * 2) / o.vw, (o.H - p * 2) / o.vh);
      const w = o.vw * k, h = o.vh * k;
      const cx = (o.W - w) / 2, cy = (o.H - h) / 2;
      x.save();
      x.shadowColor = 'rgba(0,0,0,.55)';
      x.shadowBlur = p * 1.4;
      x.shadowOffsetY = p * 0.35;
      x.drawImage(vid, cx, cy, w, h);
      x.restore();
    }
  });

  T.TOOLS.push(...OUT);
})();
