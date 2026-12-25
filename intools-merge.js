/* ================= ورشة — دمج المكرر =================
   الأدوات المكررة بتفضل شغالة زي ما هي، بس الكروت بتتقفل في أداة واحدة لكل عائلة.
   الأداة الأم بتاخد نمط (style) وتمرر باقي الإعدادات للأداة الأصلية،
   وأي إعداد مش موجود في الأم بيروح للأصل بقيمته الافتراضية — يعني مفيش قدرة بتضيع.
   القايمة دي بيتقراها واجهة الأدوات (intools-ui.js) عشان تخفي الكروت المكررة.
*/
(function () {
  'use strict';

  var TEXT = ['mo-text', 'mo-typewriter', 'mo-titlestack', 'mo-highlight', 'mo-neon', 'mo-slide-words',
    'mo-title-3d', 'mo-wave-text', 'mo-blur-reveal', 'mo-mask-text', 'mo-split-text', 'mo-glitch-text',
    'mo-rotate-words', 'mo-letter-fall', 'mo-underline', 'mo-spotlight', 'mo-liquid-text', 'mo-text-on-path',
    'mo-shine-text', 'mo-outline-draw', 'mo-3d-stack', 'mo-word-pop', 'mo-scramble', 'mo-dot-matrix',
    'mo-flip-words', 'mo-scan-sweep', 'an-underline-swipe', 'an-fade-lines'];

  var PHOTO = ['an-fade', 'an-shake', 'an-spin', 'an-bounce', 'an-pulse', 'an-slide', 'an-flip', 'an-zoomblur',
    'an-wipe', 'an-swing', 'an-pop', 'an-glitch', 'an-orbit', 'an-breathe', 'an-split', 'an-reveal', 'an-tilt',
    'an-flash', 'an-scroll', 'an-hue', 'an-float', 'an-zoomloop', 'an-trail', 'an-shine-photo', 'an-vignette',
    'an-color-pop', 'an-pendulum', 'an-bounce-in', 'an-blur-slide', 'an-draw-circle', 'an-pin-drop',
    'an-marquee-frame', 'an-ring-pulse', 'an-highlight-box', 'an-spotlight-move', 'an-cursor-click', 'an-zoom-punch'];

  /* عائلات صغيرة: كلها من نفس القسم ونفس نوع الملفات */
  var CLUSTERS = [
    { hub: 'mo-chart-style', cat: 'motion', ar: 'رسم بياني متحرك', ico: '📊', ids: ['mo-barchart', 'mo-pie', 'mo-donut', 'mo-compare-bars', 'mo-bar-race'] },
    { hub: 'mo-counter-style', cat: 'motion', ar: 'عدّاد أرقام', ico: '🔢', ids: ['mo-counter', 'mo-odometer', 'mo-split-flap', 'vid-counter'] },
    { hub: 'mo-countdown-style', cat: 'motion', ar: 'عد تنازلي', ico: '⏱', ids: ['mo-countdown', 'mo-countdown-ring', 'vid-countdown-intro'] },
    { hub: 'img-frame-style', cat: 'image', ar: 'إطار للصورة', ico: '🖼', ids: ['img-round', 'img-polaroid', 'img-sticker'] },
    { hub: 'img-wm-style', cat: 'image', ar: 'علامة مائية على صور', ico: '©', ids: ['img-watermark', 'img-batch-watermark', 'img-watermark-tile'] },
    { hub: 'img-region-style', cat: 'image', ar: 'إخفاء منطقة في صورة', ico: '◍', ids: ['img-unmark', 'img-pixelate'] },
    { hub: 'img-text-style', cat: 'image', ar: 'نص على الصورة', ico: 'T', ids: ['img-text', 'img-meme'] },
    { hub: 'ed-cut-style', cat: 'editing', ar: 'انتقال دخول/خروج', ico: '⇄', ids: ['ed-zoom-cut', 'ed-glitch-cut', 'ed-slide-cut', 'ed-whip-pan'] },
    { hub: 'vid-region-style', cat: 'video', ar: 'إخفاء منطقة في فيديو', ico: '◍', ids: ['vid-unmark', 'vid-mosaic'] },
    { hub: 'vid-thumb-style', cat: 'video', ar: 'صورة مصغّرة من فيديو', ico: '▤', ids: ['vid-thumb', 'vid-thumbs-3'] },
    { hub: 'vid-ratio-style', cat: 'video', ar: 'تغيير نسبة الفيديو', ico: '⬚', ids: ['vid-aspect', 'vid-letterbox'] },
    { hub: 'aud-ch-style', cat: 'audio', ar: 'قنوات الصوت', ico: '◐', ids: ['aud-channels', 'aud-channels2'] },
    { hub: 'aud-pitch-style', cat: 'audio', ar: 'تغيير حدة الصوت', ico: '♪', ids: ['aud-pitch', 'aud-voice-changer'] },
    { hub: 'aud-speed-style', cat: 'audio', ar: 'سرعة الصوت', ico: '⏩', ids: ['aud-speed', 'aud-stretch'] },
    { hub: 'aud-mix-style', cat: 'audio', ar: 'دمج مقطوعتين', ico: '⊕', ids: ['aud-mix', 'aud-crossfade'] },
    { hub: 'aud-level-style', cat: 'audio', ar: 'تسوية مستوى الصوت', ico: '📶', ids: ['aud-normalize', 'aud-match-level'] },
    { hub: 'aud-clean-style', cat: 'audio', ar: 'تنقية الصوت', ico: '🧹', ids: ['aud-denoise', 'aud-podcast-clean'] },
    { hub: 'aud-trim-style', cat: 'audio', ar: 'قص الصوت', ico: '✂', ids: ['aud-trim', 'aud-trim-length'] },
    { hub: 'aud-silence-style', cat: 'audio', ar: 'قص السكوت', ico: '🤫', ids: ['aud-silence', 'aud-trimsilence'] },
    { hub: 'aud-space-style', cat: 'audio', ar: 'صدى ومساحة', ico: '◎', ids: ['aud-echo', 'aud-reverb', 'aud-reverse-reverb'] },
    { hub: 'aud-mod-style', cat: 'audio', ar: 'تعديل موجي', ico: '〰', ids: ['aud-chorus', 'aud-flanger', 'aud-tremolo'] },
    { hub: 'aud-fx-style', cat: 'audio', ar: 'تأثيرات صوت جاهزة', ico: '📞', ids: ['aud-telephone', 'aud-radio', 'aud-underwater', 'aud-robot'] },
    { hub: 'aud-drive-style', cat: 'audio', ar: 'تشويه الصوت', ico: '🔥', ids: ['aud-distortion', 'aud-bitcrush'] },
    { hub: 'aud-tone-style', cat: 'audio', ar: 'مولّد نغمات', ico: '🎵', ids: ['aud-tone-gen', 'aud-sweep', 'aud-binaural'] }
  ];

  window.WARSHA_MERGED = {
    text: { ids: TEXT, hub: 'mo-text-style', ar: 'نص متحرك' },
    photo: { ids: PHOTO, hub: 'an-photo-style', ar: 'حركة على صورة' }
  };
  CLUSTERS.forEach(function (c) { window.WARSHA_MERGED[c.hub] = { ids: c.ids, hub: c.hub, ar: c.ar }; });

  var T = window.WarshaInTools;
  if (!T || window.__warshaMergeLoaded) return;
  window.__warshaMergeLoaded = 1;

  var OUT = [];
  var add = function (t) { OUT.push(t); return t; };
  var HIDDEN = {};
  TEXT.concat(PHOTO).forEach(function (id) { HIDDEN[id] = 1; });
  CLUSTERS.forEach(function (c) { c.ids.forEach(function (id) { HIDDEN[id] = 1; }); });

  function toolById(id) {
    for (var i = 0; i < T.TOOLS.length; i++) if (T.TOOLS[i].id === id) return T.TOOLS[i];
    return null;
  }
  function labelOf(id) {
    var t = toolById(id);
    return t ? (t.ar || id) : id;
  }
  function opts(ids) { return ids.map(function (id) { return [id, labelOf(id)]; }); }

  /* القيم اللي بنمررها للأصل: بس اللي المستخدم غيّرها فعلاً، والباقي بيفضل زي ما الأداة الأصلية عاملة */
  var INTENSITY = { amp: 1, amount: 1, strength: 1, deg: 1, turns: 1, dot: 1, layers: 1, ghosts: 1, gap: 1, curve: 1, speed: 1, w: 1, x: 1, y: 1 };
  function passThrough(tool, hub) {
    var o = {};
    var map = {
      text: ['text', 'lines', 'words', 'pre', 'sub'],
      size: ['size'],
      dur: ['dur'],
      fg: ['fg', 'color', 'c1'],
      bg: ['bg'],
      mark: ['mark', 'shine', 'line', 'c2']
    };
    (tool.inputs || []).forEach(function (inp) {
      if (inp.t === 'image' || inp.t === 'images') return;
      var val;
      if (inp.k in map) {
        for (var i = 0; i < map[inp.k].length; i++) {
          var src = map[inp.k][i];
          if (hub[src] !== undefined && hub[src] !== '') { val = hub[src]; break; }
        }
        if (inp.k === 'text' && (val === undefined || val === '') && hub.text) val = hub.text;
      } else if (INTENSITY[inp.k] && +hub.power && Math.abs(+hub.power - 1) > 0.001 && typeof inp.val === 'number') {
        var v = inp.val * (+hub.power);
        if (inp.min != null) v = Math.max(inp.min, v);
        if (inp.max != null) v = Math.min(inp.max, v);
        val = Math.round(v * 1000) / 1000;
      }
      if (val !== undefined && val !== null && val !== '') o[inp.k] = val;
    });
    return o;
  }

  function makeHub(o) {
    return {
      id: o.id, cat: o.cat, ar: o.ar, ico: o.ico,
      d: o.d, hint: o.hint, modes: ['normal'],
      inputs: o.inputs,
      async run(ctx) {
        var id = ctx.opts.style;
        var tool = toolById(id);
        if (!tool && window.WarshaSections && window.WarshaSections.loadAll) {
          // النمط ده في قسم لسه ما تحمّلش — نحمّله ونحاول تاني
          try { await window.WarshaSections.loadAll(); } catch (e) {}
          tool = toolById(id);
        }
        if (!tool) throw new Error('النمط مش موجود: ' + id);
        var files = {};
        var needImg = (tool.inputs || []).some(function (i) { return i.t === 'image' || i.t === 'images'; });
        if (needImg) {
          var img = ctx.files.img || ctx.files.file;
          if (!img) throw new Error('النمط ده محتاج صورة.');
          files.file = img; files.img = img;
        }
        if ((tool.inputs || []).some(function (i) { return i.k === 'second' || i.k === 'a' || i.k === 'b'; })) {
          throw new Error('النمط ده محتاج صورتين — استخدم الأدوات المنفصلة بتاعته.');
        }
        var res = await T.run(id, { files: files, opts: passThrough(tool, ctx.opts), mode: 'normal', onProgress: ctx.progress });
        res.info = Object.assign({}, res.info, { style: labelOf(id) });
        return res;
      }
    };
  }

  add(makeHub({
    id: 'mo-text-style', cat: 'motion', ar: 'نص متحرك (كل الأنماط)', ico: '🅰',
    d: 'نص واحد بأي نمط حركة: كاتب حرف حرف، متموّج، نيون، جليتش، طبقات، على مسار، ولمعة — كله من أداة واحدة.',
    hint: 'اختار النمط من القايمة. الحجم واللون والخلفية والمدة بيتطبقوا على كل الأنماط، و«شدة الحركة» بتظبط قوة النمط. أي إعداد خاص بنمط معيّن بيفضل بقيمته الأصلية لو ما لمستهاش.',
    inputs: [
      { k: 'style', t: 'select', label: 'النمط', get opts() { return opts(TEXT); }, val: 'mo-text' },
      { k: 'text', t: 'textarea', label: 'النص', val: '', ph: 'اكتب النص — مفيش نص افتراضي' },
      { k: 'size', t: 'select', label: 'المقاس', opts: [['1080x1920', '٩:١٦ ريلز'], ['1080x1080', '١:١ مربع'], ['1920x1080', '١٦:٩'], ['720x1280', '٧٢٠×١٢٨٠ (أسرع)']], val: '1080x1920' },
      { k: 'fg', t: 'color', label: 'لون النص', val: '#ffffff' },
      { k: 'bg', t: 'color', label: 'الخلفية', val: '#0b0b12' },
      { k: 'mark', t: 'color', label: 'لون التمييز (لو النمط بيستخدمه)', val: '#ffd479' },
      { k: 'power', t: 'range', label: 'شدة الحركة', min: 0.25, max: 3, step: 0.25, val: 1 },
      { k: 'dur', t: 'range', label: 'المدة (ث)', min: 1, max: 10, step: 0.5, val: 3 },
      { k: 'img', t: 'image', label: 'صورة (لو النمط محتاجها)', optional: true }
    ]
  }));

  add(makeHub({
    id: 'an-photo-style', cat: 'anim', ar: 'حركة على صورة (كل الأنماط)', ico: '🎞',
    d: 'صورة واحدة بتتحرك بأي نمط: ظهور، اهتزاز، دوران، ارتداد، وميض، جليتش، كشف، لمعان — كله من أداة واحدة.',
    hint: 'اختار النمط، والمقاس والمدة والخلفية بيتطبقوا على الكل. «شدة الحركة» بتظبط قوة الحركة في الأنماط اللي ليها شدة.',
    inputs: [
      { k: 'style', t: 'select', label: 'النمط', get opts() { return opts(PHOTO); }, val: 'an-fade' },
      { k: 'file', t: 'image', label: 'الصورة' },
      { k: 'size', t: 'select', label: 'المقاس', opts: [['1080x1920', '٩:١٦ ريلز'], ['1080x1080', '١:١ مربع'], ['1920x1080', '١٦:٩'], ['720x1280', '٧٢٠×١٢٨٠ (أسرع)']], val: '1080x1920' },
      { k: 'bg', t: 'color', label: 'الخلفية', val: '#0b0b12' },
      { k: 'fg', t: 'color', label: 'لون العنصر (للأنماط اللي بترسم)', val: '#ffffff' },
      { k: 'power', t: 'range', label: 'شدة الحركة', min: 0.25, max: 3, step: 0.25, val: 1 },
      { k: 'dur', t: 'range', label: 'المدة (ث)', min: 1, max: 10, step: 0.5, val: 3 }
    ]
  }));

  /* ---------- هاب عام للعائلات الصغيرة ----------
     الكارت بيوري كل المدخلات اللي أي أداة في العيلة بتقبلها، وبس اللي المستخدم يغيّره بيتبعت للأصل. */
  function unionInputs(ids) {
    var seen = {}, out = [];
    ids.forEach(function (id) {
      var t = toolById(id);
      if (!t) return;
      (t.inputs || []).forEach(function (inp) {
        if (inp.k === 'style' || seen[inp.k]) return;
        seen[inp.k] = 1;
        out.push(inp);
      });
    });
    return [{ k: 'style', t: 'select', label: 'النمط', get opts() { return opts(ids); }, val: ids[0] }].concat(out);
  }
  function hubDefaults(ids) {
    var d = {};
    ids.forEach(function (id) {
      var t = toolById(id);
      if (!t) return;
      (t.inputs || []).forEach(function (inp) {
        if (inp.k === 'style') return;
        if (d[inp.k] === undefined) d[inp.k] = inp.val;
      });
    });
    return d;
  }
  function makeClusterHub(c) {
    var defs = hubDefaults(c.ids);
    return {
      id: c.hub, cat: c.cat, ar: c.ar, ico: c.ico,
      d: 'كل أنماط ' + c.ar + ' في أداة واحدة — اختار النمط من القايمة.',
      hint: 'الاختيار بيحدد النمط، وباقي الحقول بتتبعت للأداة الأصلية زي ما هي. أي حقل مش لمسته بيفضل بقيمة الأداة الأصلية نفسها.',
      modes: ['normal'],
      get inputs() { return unionInputs(c.ids); },
      async run(ctx) {
        var id = ctx.opts.style;
        var tool = toolById(id);
        if (!tool && window.WarshaSections && window.WarshaSections.loadAll) {
          try { await window.WarshaSections.loadAll(); } catch (e) {}
          tool = toolById(id);
        }
        if (!tool) throw new Error('النمط مش موجود: ' + id);
        var files = {};
        for (var k in ctx.files) files[k] = ctx.files[k];
        (tool.inputs || []).forEach(function (inp) {
          if (inp.t === 'images' && files[inp.k] && !Array.isArray(files[inp.k])) files[inp.k] = [files[inp.k]];
          if ((inp.t === 'image' || inp.t === 'video' || inp.t === 'audio') && Array.isArray(files[inp.k])) files[inp.k] = files[inp.k][0];
        });
        var o = {};
        (tool.inputs || []).forEach(function (inp) {
          if (inp.k === 'style') return;
          var v = ctx.opts[inp.k];
          if (v === undefined || v === null || v === '') return;
          if (defs[inp.k] !== undefined && String(v) === String(defs[inp.k])) return; // ما اتغيرش → سيب افتراضي الأصل
          o[inp.k] = v;
        });
        var res = await T.run(id, { files: files, opts: o, mode: 'normal', onProgress: ctx.progress });
        res.info = Object.assign({}, res.info, { style: labelOf(id) });
        return res;
      }
    };
  }
  CLUSTERS.forEach(function (c) { add(makeClusterHub(c)); });

  T.TOOLS.push.apply(T.TOOLS, OUT);
})();
