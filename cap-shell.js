/* ================= ورشة — هيكل زي كاب كات: أربع مناطق =================
   ١) الوسائط (مكتبة + تابّات: وسائط · صوت · نص · كابشن · مؤثرات · انتقالات · فلاتر · ستيكرز)
   ٢) الشاشة (معاينة + تشغيل + تايم كود + نسبة + زوم/ملاءمة + ملء الشاشة)
   ٣) المفتش (بيظهر لما تختار مقطع: فيديو · صوت · تحويل · ضبط — ومن غير تحديد: إعدادات المشروع)
   ٤) التايم لاين متعدد المسارات (مسار تراكب + مسار أساسي + مسار صوت بموجة)
   التصدير فوق على اليمين. البيت: مشاريعك الأخيرة + القوالب.
   ====================================================================== */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); };
  var fmt = function (n) { return (Math.round((+n || 0) * 10) / 10).toFixed(1); };
  var fmtA = function (n) { return fmt(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); };
  var tcode = function (t) {
    t = Math.max(0, +t || 0);
    var m = Math.floor(t / 60), s = Math.floor(t % 60), f = Math.floor((t % 1) * 30);
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s + ':' + (f < 10 ? '0' : '') + f;
  };


  /* ---------- أيقونات: عائلة واحدة، وزن واحد ---------- */
  var ICONS = {
    back: '<path d="M15 6l-6 6 6 6"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    export: '<path d="M12 4v10m0 0l-3.5-3.5M12 14l3.5-3.5M5 18h14"/>',
    play: '<path d="M8 5v14l11-7z" fill="currentColor" stroke="none"/>',
    pause: '<path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor" stroke="none"/>',
    split: '<path d="M6 5l12 12M18 5L6 17"/><circle cx="5" cy="19" r="1.6"/><circle cx="19" cy="19" r="1.6"/>',
    magnet: '<path d="M6 4v7a6 6 0 0012 0V4h-4v7a2 2 0 01-4 0V4z"/>',
    snap: '<path d="M4 4v16M20 4v16M8 12h8"/>',
    grid: '<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>',
    sliders: '<path d="M6 5v14M12 5v14M18 5v14"/><circle cx="6" cy="9" r="1.8"/><circle cx="12" cy="15" r="1.8"/><circle cx="18" cy="10" r="1.8"/>',
    layers: '<path d="M12 3l9 5-9 5-9-5 9-5zM3 13l9 5 9-5"/>',
    home: '<path d="M4 11l8-7 8 7v9H4z"/>',
    folder: '<path d="M4 6h6l2 2h8v10H4z"/>',
    trash: '<path d="M5 7h14M9 7V5h6v2M7 7l1 12h8l1-12"/>',
    audio: '<path d="M4 12v2M8 8v8M12 5v14M16 9v6M20 11v2"/>',
    text: '<path d="M5 6h14M12 6v13"/>',
    captions: '<path d="M4 6h16v12H4zM8 11h3M13 11h3"/>',
    effects: '<path d="M12 4l1.8 5.2L19 11l-5.2 1.8L12 18l-1.8-5.2L5 11l5.2-1.8z"/>',
    transitions: '<path d="M4 12h6M14 12h6M10 8l-3 4 3 4M14 8l3 4-3 4"/>',
    filters: '<circle cx="12" cy="12" r="9"/><path d="M12 3v18"/>',
    stickers: '<circle cx="12" cy="12" r="9"/><path d="M8.5 10h.01M15.5 10h.01M8 14c1.2 1.6 2.6 2.4 4 2.4s2.8-.8 4-2.4"/>',
    image: '<path d="M4 5h16v14H4zM4 15l4-4 4 4 3-3 5 5"/>',
    fit: '<path d="M4 9V4h5M20 15v5h-5M20 9V4h-5M4 15v5h5"/>',
    full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    ratio: '<path d="M6 4h12v16H6zM6 9h12"/>',
    chev: '<path d="M14 6l-6 6 6 6"/>',
    tools: '<path d="M4 4h6.5v6.5H4zM13.5 4H20v6.5h-6.5zM4 13.5h6.5V20H4zM16.75 13.5v6.5M13.5 16.75H20"/>',
    scissors: '<circle cx="6.5" cy="6.5" r="2.5"/><circle cx="6.5" cy="17.5" r="2.5"/><path d="M8.6 7.6L20 17.5M8.6 16.4L20 6.5"/>'
  };
  function icon(n, cls) { return '<svg class="ic ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[n] || '') + '</svg>'; }
  var ARD = '٠١٢٣٤٥٦٧٨٩';
  /* الإجمالي المُعلن (أقسام + أدوات أم) — العدد الجزئي وقت التحميل مبيتعرضش */
  function totalTools() {
    var S = window.WarshaSections;
    var base = (S && S.total) ? S.total + ((S.merge && S.merge.count) || 0) : 394;
    return Math.max(base, T ? T.TOOLS.length : 0);
  }
  function arn(v) { return String(v == null ? '' : v).replace(/[0-9]/g, function (d) { return ARD[+d]; }); }

  var T = null, WE = null;
  var proj = { id: null, name: 'مشروع جديد' };

  /* ---------- مكتبة الوسائط: تابّات بنفس ترتيب كاب كات ---------- */
  var BIN = [
    { k: 'media', ar: 'الوسائط', ico: 'grid' },
    { k: 'audio', ar: 'صوت', ico: 'audio' },
    { k: 'text', ar: 'نص', ico: 'text' },
    { k: 'captions', ar: 'كابشن', ico: 'captions' },
    { k: 'effects', ar: 'مؤثرات', ico: 'effects' },
    { k: 'transitions', ar: 'انتقالات', ico: 'transitions' },
    { k: 'filters', ar: 'فلاتر', ico: 'filters' },
    { k: 'stickers', ar: 'ستيكرز', ico: 'stickers' }
  ];
  /* عائلات الأدوات اللي بتظهر جوه كل تاب */
  var BIN_CARDS = {
    media: [], audio: ['audio'], text: ['text'], captions: ['text'],
    effects: ['effects'], transitions: ['effects'], filters: ['filters'], stickers: ['overlay']
  };
  var MORE = ['txt-count', 'txt-json', 'txt-csv', 'txt-hash', 'txt-uuid', 'txt-case', 'txt-replace', 'txt-lines',
    'txt-units', 'txt-timecode', 'txt-urlencode', 'txt-base64', 'txt-password', 'txt-color', 'ed-script-split',
    'ed-shotlist', 'ed-bulk-rename', 'ed-hashtags', 'ed-caption', 'img-base64', 'img-qr', 'img-ico', 'img-palette',
    'img-exif', 'img-strip-meta', 'img-pdf', 'pdf-text'];
  var OVR = {
    'gen-tts': 'audio', 'gen-image': 'overlay', 'gen-rmbg': 'overlay', 'gen-inpaint': 'overlay', 'gen-restore': 'adjust',
    'aud-pan': 'audio', 'an-morph': 'effects', 'ed-thumbnail': 'export', 'img-despeckle': 'adjust',
    'mo-timeline': 'effects', 'mo-particles': 'effects', 'an-draw-line': 'effects',
    'img-text-style': 'text', 'an-text-over-image': 'text', 'mo-text-style': 'text', 'vid-text': 'text',
    'ed-text-anim': 'text', 'vid-title-card': 'text', 'an-caption-cycle': 'text', 'mo-karaoke': 'text',
    'ed-lut': 'filters', 'ed-filters': 'filters'
  };
  var RX = {
    exp: /compress|convert|gif|thumb|batch|size-target|social-safe|export|publish/,
    adj: /upscale|enhance|denoise|despeckle|grade|color|colour|sharpen|bright|clarity|hdr|restore|white-balance|saturat/,
    txt: /sub|srt|caption|title|text|ocr|stt|transcri|karaoke|hashtag|pdf/,
    ovl: /watermark|logo|sticker|frame|mask|mosaic|unmark|region|rmbg|inpaint/
  };
  function tabOf(t) {
    var id = String(t.id || '').toLowerCase(), cat = t.cat;
    if (MORE.indexOf(id) >= 0) return 'more';
    if (OVR[id]) return OVR[id];
    if (RX.exp.test(id)) return 'export';
    if (RX.adj.test(id)) return 'adjust';
    if (RX.txt.test(id)) return 'text';
    if (RX.ovl.test(id)) return 'overlay';
    if (cat === 'audio') return 'audio';
    if (cat === 'image') return 'overlay';
    if (cat === 'motion' || cat === 'anim') return 'effects';
    if (cat === 'video' || cat === 'editing') return 'edit';
    return 'more';
  }
  function isMerged(id) {
    var M = window.WARSHA_MERGED;
    if (!M) return false;
    for (var k in M) if (M[k] && M[k].ids && M[k].ids.indexOf(id) >= 0) return true;
    return false;
  }
  function cardsAll() { return T ? T.TOOLS.filter(function (t) { return !t.hidden && !isMerged(t.id); }) : []; }
  function cardsOf(tab) { return cardsAll().filter(function (t) { return tabOf(t) === tab; }); }

  /* ---------- المسودات ---------- */
  var DB = null;
  function db() {
    if (DB) return DB;
    DB = new Promise(function (res, rej) {
      var r = indexedDB.open('warsha-projects', 1);
      r.onupgradeneeded = function () { r.result.createObjectStore('projects', { keyPath: 'id' }); };
      r.onsuccess = function () { res(r.result); };
      r.onerror = function () { rej(r.error); };
    });
    return DB;
  }
  function tx(mode, fn) {
    return db().then(function (d) {
      return new Promise(function (res, rej) {
        var t = d.transaction('projects', mode), st = t.objectStore('projects'), out = fn(st);
        t.oncomplete = function () { res(out && out.result !== undefined ? out.result : out); };
        t.onerror = function () { rej(t.error); };
      });
    });
  }
  function saveProject() {
    if (!WE || !WE.ED.clips.length) return Promise.resolve();
    var grab = WE.ED.clips.map(function (c) {
      if (c.file) return Promise.resolve(c.file);
      if (!c.url) return Promise.resolve(null);
      return fetch(c.url).then(function (r) { return r.blob(); })
        .then(function (b) { return new File([b], (c.name || 'clip') + '.mp4', { type: b.type || 'video/mp4' }); })
        .catch(function () { return null; });
    });
    return Promise.all(grab).then(function (arr) {
      var files = arr.filter(Boolean);
      if (!files.length) return null;
      if (!proj.id) proj.id = 'p' + Date.now().toString(36);
      var cv = $('#eCanvas'), thumb = '';
      try { if (cv && cv.width) thumb = cv.toDataURL('image/jpeg', 0.45); } catch (e) {}
      var rec = { id: proj.id, name: proj.name, updated: Date.now(), thumb: thumb, dur: (WE.timeline() || {}).total || 0, n: WE.ED.clips.length, files: files };
      return tx('readwrite', function (st) { st.put(rec); }).catch(function () {});
    });
  }
  function listProjects() { return tx('readonly', function (st) { return st.getAll(); }).then(function (r) { return r || []; }).catch(function () { return []; }); }
  function delProject(id) { return tx('readwrite', function (st) { st.delete(id); }).catch(function () {}); }
  var saveTimer = null;
  function scheduleSave() { clearTimeout(saveTimer); saveTimer = setTimeout(function () { saveProject(); }, 900); }

  /* ================= البيت ================= */
  /* ================= رسومات الأدوات — أشكال مليانة مش رموز خطية ================= */
  var ILLU = {
    photos: function () {
      return '<svg viewBox="0 0 40 40" fill="none" aria-hidden="true">' +
        '<rect x="9" y="6.5" width="26" height="21" rx="3" fill="#EFF3F5"/>' +
        '<rect x="4.5" y="11" width="26" height="21.5" rx="3" fill="#FFFFFF" stroke="#E3E8EA"/>' +
        '<rect x="7" y="13.5" width="21" height="16.5" rx="2" fill="#D7F4F9"/>' +
        '<circle cx="12.6" cy="18.6" r="2.3" fill="#E67626"/>' +
        '<path d="M7 28.4 L13.8 21.6 L18.4 26 L21.8 22.8 L28 28.4 Z" fill="#32BB9B"/>' +
        '</svg>';
    },
    video: function () {
      return '<svg viewBox="0 0 40 40" fill="none" aria-hidden="true">' +
        '<rect x="3.5" y="8.5" width="33" height="23" rx="4" fill="#121218"/>' +
        '<rect x="3.5" y="8.5" width="6" height="23" rx="4" fill="#3B3C40"/>' +
        '<rect x="5.2" y="12" width="2.6" height="2.6" rx="0.8" fill="#8A8F98"/>' +
        '<rect x="5.2" y="18.7" width="2.6" height="2.6" rx="0.8" fill="#8A8F98"/>' +
        '<rect x="5.2" y="25.4" width="2.6" height="2.6" rx="0.8" fill="#8A8F98"/>' +
        '<circle cx="22" cy="20" r="6.4" fill="#00CAE0"/>' +
        '<path d="M20.2 17.1 L25.2 20 L20.2 22.9 Z" fill="#FFFFFF"/>' +
        '</svg>';
    },
    editing: function () {
      return '<svg viewBox="0 0 40 40" fill="none" aria-hidden="true">' +
        '<rect x="3.5" y="9" width="33" height="7" rx="2.4" fill="#00CAE0"/>' +
        '<rect x="3.5" y="18" width="18" height="7" rx="2.4" fill="#32BB9B"/>' +
        '<rect x="23.5" y="18" width="13" height="7" rx="2.4" fill="#E67626"/>' +
        '<rect x="3.5" y="27" width="26" height="5" rx="2.5" fill="#EFF3F5"/>' +
        '<path d="M17 5 V33.5" stroke="#121218" stroke-width="1.6"/>' +
        '<circle cx="17" cy="5" r="2.3" fill="#121218"/>' +
        '</svg>';
    },
    motion: function () {
      return '<svg viewBox="0 0 40 40" fill="none" aria-hidden="true">' +
        '<path d="M18.5 5 L21.2 15 L31 17.8 L21.2 20.6 L18.5 30.6 L15.8 20.6 L6 17.8 L15.8 15 Z" fill="#32BB9B"/>' +
        '<path d="M30 6.5 L31 9.8 L34.4 10.8 L31 11.8 L30 15.1 L29 11.8 L25.6 10.8 L29 9.8 Z" fill="#00CAE0"/>' +
        '<circle cx="31" cy="28" r="2.6" fill="#E67626"/>' +
        '<path d="M24 33.5 C 27 33.5, 29.5 31.6, 30.6 29.6" stroke="#8A8F98" stroke-width="1.4" stroke-dasharray="2.4 2.2" fill="none"/>' +
        '</svg>';
    },
    anim: function () {
      return '<svg viewBox="0 0 40 40" fill="none" aria-hidden="true">' +
        '<path d="M5.5 30.5 C 11 30.5, 14.5 12, 21 12 C 27.5 12, 29.5 30.5, 35 30.5" stroke="#32BB9B" stroke-width="1.5" stroke-dasharray="2.8 2.6" fill="none"/>' +
        '<circle cx="21" cy="12.4" r="4.4" fill="#E67626"/>' +
        '<ellipse cx="34" cy="30.6" rx="4.6" ry="2" fill="#00CAE0"/>' +
        '<circle cx="5.6" cy="30.4" r="2.2" fill="#00CAE0"/>' +
        '</svg>';
    },
    audio: function () {
      return '<svg viewBox="0 0 40 40" fill="none" aria-hidden="true">' +
        '<rect x="4" y="8.5" width="32" height="23" rx="4.5" fill="#DDF2EC"/>' +
        '<rect x="9" y="16.6" width="2.6" height="6.8" rx="1.3" fill="#32BB9B"/>' +
        '<rect x="14.4" y="13.4" width="2.6" height="13.2" rx="1.3" fill="#32BB9B"/>' +
        '<rect x="19.8" y="10.4" width="2.6" height="19.2" rx="1.3" fill="#1E8F76"/>' +
        '<rect x="25.2" y="13.9" width="2.6" height="12.2" rx="1.3" fill="#32BB9B"/>' +
        '<rect x="30.6" y="17.2" width="2.6" height="5.6" rx="1.3" fill="#32BB9B"/>' +
        '</svg>';
    },
    tools: function () {
      return '<svg viewBox="0 0 40 40" fill="none" aria-hidden="true">' +
        '<rect x="4.5" y="4.5" width="14" height="14" rx="4" fill="#00CAE0"/>' +
        '<rect x="21.5" y="4.5" width="14" height="14" rx="4" fill="#32BB9B"/>' +
        '<rect x="4.5" y="21.5" width="14" height="14" rx="4" fill="#E67626"/>' +
        '<rect x="21.5" y="21.5" width="14" height="14" rx="4" fill="#EFF3F5"/>' +
        '<path d="M28.5 24.4 V32.6 M24.4 28.5 H32.6" stroke="#8A8F98" stroke-width="1.8" stroke-linecap="round"/>' +
        '</svg>';
    },
    templates: function () {
      return '<svg viewBox="0 0 40 40" fill="none" aria-hidden="true">' +
        '<rect x="8.5" y="5.5" width="24" height="28" rx="3" fill="#D7F4F9"/>' +
        '<rect x="4.5" y="8.5" width="24" height="26" rx="3" fill="#FFFFFF" stroke="#E3E8EA"/>' +
        '<rect x="7.5" y="11.5" width="18" height="5.2" rx="1.8" fill="#00CAE0"/>' +
        '<rect x="7.5" y="18.6" width="8" height="6.4" rx="1.8" fill="#D7F4F9"/>' +
        '<rect x="17.5" y="18.6" width="8" height="6.4" rx="1.8" fill="#FBE7D9"/>' +
        '<rect x="7.5" y="26.9" width="18" height="3.4" rx="1.7" fill="#EFF3F5"/>' +
        '</svg>';
    },
    newvid: function () {
      return '<svg viewBox="0 0 40 40" fill="none" aria-hidden="true">' +
        '<rect x="3.5" y="9" width="33" height="22" rx="4" fill="#121218"/>' +
        '<circle cx="19" cy="20" r="6.2" fill="#00CAE0"/>' +
        '<path d="M17.3 17.2 L22 20 L17.3 22.8 Z" fill="#FFFFFF"/>' +
        '<circle cx="33" cy="30.5" r="5.4" fill="#FFFFFF"/>' +
        '<circle cx="33" cy="30.5" r="4.4" fill="#32BB9B"/>' +
        '<path d="M33 28.4 V32.6 M30.9 30.5 H35.1" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round"/>' +
        '</svg>';
    },
    imgedit: function () {
      return '<svg viewBox="0 0 40 40" fill="none" aria-hidden="true">' +
        '<rect x="4.5" y="6" width="31" height="23" rx="3.5" fill="#FFFFFF" stroke="#E3E8EA"/>' +
        '<rect x="7" y="8.5" width="26" height="18" rx="2.4" fill="#D7F4F9"/>' +
        '<circle cx="13.4" cy="14" r="2.6" fill="#E67626"/>' +
        '<path d="M7 26.5 L14.6 19 L19.6 23.8 L23.4 20.2 L33 26.5 Z" fill="#32BB9B"/>' +
        '<rect x="9" y="29.5" width="22" height="5" rx="2.5" fill="#EFF3F5"/>' +
        '<circle cx="24.5" cy="32" r="3.2" fill="#00CAE0"/>' +
        '</svg>';
    },
    mine: function () {
      return '<svg viewBox="0 0 40 40" fill="none" aria-hidden="true">' +
        '<path d="M3.5 12.5 A3.2 3.2 0 0 1 6.7 9.3 H14 L17.2 12.5 H33.3 A3.2 3.2 0 0 1 36.5 15.7 V29.5 A3.2 3.2 0 0 1 33.3 32.7 H6.7 A3.2 3.2 0 0 1 3.5 29.5 Z" fill="#00CAE0"/>' +
        '<rect x="11" y="14.6" width="18" height="12" rx="2.2" fill="#FFFFFF"/>' +
        '<rect x="13" y="16.6" width="14" height="8" rx="1.6" fill="#D7F4F9"/>' +
        '<circle cx="17" cy="19.4" r="1.5" fill="#E67626"/>' +
        '<path d="M13 24.6 L17.4 21.4 L20.6 23.4 L22.8 21.8 L27 24.6 Z" fill="#32BB9B"/>' +
        '</svg>';
    }
  };
  function illu(k) { return (ILLU[k] || ILLU.tools)(); }

  var home = document.createElement('div');
  home.id = 'capHome';
  home.innerHTML =
    '<div class="cp-h-scroll">' +
      '<section class="cp-hero" id="cpHero">' +
        '<div class="cp-hero-media" id="cpHeroMedia"></div>' +
        '<div class="cp-hero-top"><div class="cp-brand"><i>\u0648</i><b>\u0648\u0631\u0634\u0629</b></div>' +
          '<button class="cp-ico-btn" id="cpLibBtn" title="\u0643\u0644 \u0627\u0644\u0623\u062f\u0648\u0627\u062a">' + icon('tools') + '</button></div>' +
        '<div class="cp-hero-foot"><div class="cp-hero-mark" id="cpHeroMark">\u0648</div><div class="cp-hero-txt"><b id="cpHeroTitle">\u0648\u0631\u0634\u0629</b><span id="cpHeroSub">\u0645\u0648\u0646\u062a\u0627\u062c \u0643\u0627\u0645\u0644 \u0639\u0644\u0649 \u062a\u0644\u064a\u0641\u0648\u0646\u0643</span></div>' +
          '<button class="cp-hero-cta" id="cpHeroCta" hidden>\u0643\u0645\u0651\u0644</button></div>' +
      '</section>' +
      '<div class="cp-blob b1"></div><div class="cp-blob b2"></div><div class="cp-blob b3"></div>' +
      '<div class="cp-duo">' +
        '<button class="cp-duo-card" id="cpNew" style="--i:0"><i>' + illu('newvid') + '</i><b>\u0641\u064a\u062f\u064a\u0648 \u062c\u062f\u064a\u062f</b></button>' +
        '<button class="cp-duo-card" id="cpImgNew" style="--i:1"><i>' + illu('imgedit') + '</i><b>\u062a\u0639\u062f\u064a\u0644 \u0627\u0644\u0635\u0648\u0631\u0629</b></button>' +
      '</div>' +
      '<div class="cp-sec-h"><b>\u0645\u0634\u0627\u0631\u064a\u0639\u0643 \u0627\u0644\u0623\u062e\u064a\u0631\u0629</b><span id="cpDraftCount"></span></div>' +
      '<div class="cp-recents" id="cpDrafts"></div>' +
      '<div class="cp-sec-h"><b>\u0627\u0644\u0623\u062f\u0648\u0627\u062a</b><span id="cpToolCount"></span></div>' +
      '<div class="cp-grid" id="cpGrid"></div>' +
    '</div>' +
    '<nav class="cp-tabbar">' +
      '<button data-h="edit">' + icon('scissors') + '\u062a\u0639\u062f\u064a\u0644</button>' +
      '<button class="on" data-h="home">' + icon('home') + '\u0627\u0644\u0631\u0626\u064a\u0633\u064a\u0629</button>' +
      '<button data-h="tools">' + icon('grid') + '\u0627\u0644\u0623\u062f\u0648\u0627\u062a</button>' +
      '<button data-h="templates">' + icon('layers') + '\u0642\u0648\u0627\u0644\u0628</button>' +
      '<button data-h="mine">' + icon('folder') + '\u0645\u0634\u0627\u0631\u064a\u0639\u064a</button>' +
    '</nav>';
  document.body.appendChild(home);

  /* ================= المحرر ================= */
  var ed = document.createElement('div');
  ed.id = 'capEd';
  ed.innerHTML =
    '<header class="cp-top">' +
      '<button class="cp-back" id="cpBack">' + icon('back') + '</button>' +
      '<div class="cp-title"><b id="cpName">مشروع جديد</b><span id="cpMeta">—</span></div>' +
      '<button class="cp-ico-btn" id="cpEdBin" title="الوسائط">' + icon('grid') + '</button>' +
      '<button class="cp-ico-btn" id="cpEdInspect" title="المفتش">' + icon('sliders') + '</button>' +
      '<button class="cp-ico-btn" id="cpEdTools" title="كل الأدوات">' + icon('tools') + '</button>' +
      '<button class="cp-exp" id="cpExport">تصدير</button>' +
    '</header>' +

    '<section class="cp-player" id="cpPlayer">' +
      '<div class="cp-stage" id="cpStage"></div>' +
      '<div class="cp-strip" id="cpStrip"></div>' +
      '<div class="cp-pbar">' +
        '<button class="cp-play" id="cpPlay" aria-label="تشغيل">' + icon('play') + '</button>' +
        '<span class="cp-tc" id="cpTc">00:00:00</span>' +
        '<span class="cp-tsep">/</span><span class="cp-tc dim" id="cpTcTotal">00:00:00</span>' +
        '<span class="cp-grow"></span>' +
        '<button class="cp-chip" id="cpRatio">' + icon('ratio') + ' نفس المقطع</button>' +
        '<button class="cp-chip" id="cpFit" title="ملاءمة">' + icon('fit') + '</button>' +
        '<button class="cp-chip" id="cpFull" title="ملء الشاشة">' + icon('full') + '</button>' +
      '</div>' +
    '</section>' +

    '<div class="cp-tlbar">' +
      '<button class="cp-tool" id="cpSplit">' + icon('split') + 'تقسيم</button>' +
      '<button class="cp-tool on" id="cpMagnet">' + icon('magnet') + 'مغناطيس</button>' +
      '<button class="cp-tool on" id="cpSnap">' + icon('snap') + 'التصاق</button>' +
      '<span class="cp-grow"></span>' +
      '<button class="cp-tool zoom" id="cpZoomOut">' + icon('minus') + '</button>' +
      '<button class="cp-tool zoom" id="cpZoomIn">' + icon('plus') + '</button>' +
    '</div>' +

    '<section class="cp-tlwrap"><canvas id="cpTl"></canvas></section>' +

    '<section class="cp-sheet" id="cpSheet">' +
      '<div class="cp-grab"><i></i></div>' +
      '<div class="cp-sheet-head"><b id="cpSheetTitle">الوسائط</b><button id="cpSheetX">' + icon('close') + '</button></div>' +
      '<div class="cp-sheet-body" id="cpSheetBody"></div>' +
    '</section>';
  document.body.appendChild(ed);

  /* العناصر الأصلية بتتنقل مكانها — نفس المعالجات بتفضل شغالة */
  var moved = false;
  function moveNodes() {
    if (moved) return;
    moved = true;
    var frame = $('#eCanvas') && $('#eCanvas').closest('.frame');
    if (frame) { frame.style.width = '100%'; $('#cpStage').appendChild(frame); }
    var seekRow = $('#eSeek') && $('#eSeek').closest('.row');
    if (seekRow) { seekRow.style.display = 'none'; }
    var playRow = $('#ePlay') && $('#ePlay').closest('.row');
    if (playRow) playRow.style.display = 'none';
    if ($('#eTime')) $('#eTime').style.display = 'none';
    if ($('#eTl')) $('#eTl').style.display = 'none';
  }

  /* ---------- أوراق (شيتس) ---------- */
  var hostEl = null;
  function host() {
    if (!hostEl) {
      hostEl = document.createElement('div');
      hostEl.id = 'cpHost';
      hostEl.style.display = 'none';
      document.body.appendChild(hostEl);
    }
    return hostEl;
  }
  var PANES = {};
  function pane(k) {
    if (!PANES[k]) {
      var d = document.createElement('div');
      d.dataset.pane = k;
      PANES[k] = d;
      host().appendChild(d);
    }
    return PANES[k];
  }
  function grp(title, sub) {
    var d = document.createElement('div');
    d.className = 'cp-grp';
    d.innerHTML = '<div class="cp-grp-h"><b>' + esc(title) + '</b>' + (sub ? '<span>' + esc(sub) + '</span>' : '') + '</div>';
    return d;
  }

  function showBin(k) {
    var body = $('#cpBinBody');
    if (!body) return;
    body.innerHTML = '';
    body.appendChild(pane('bin-' + k));
    renderBin(k);
    var box = pane('bin-tabs');
    $$('[data-bin]', box).forEach(function (x) { x.classList.toggle('on', x.dataset.bin === k); });
  }

  /* ---------- وسائط ---------- */
  function renderBin(k) {
    var box = pane('bin-' + k);
    if (!box) return;
    if (k === 'media') {
      var clips = WE ? WE.ED.clips : [];
      box.innerHTML = '';
      var g1 = grp('استيراد', 'فيديو من الموبايل');
      var b1 = document.createElement('button');
      b1.className = 'cp-big-btn';
      b1.textContent = '+ استورد فيديو أو صورة';
      b1.onclick = function () { var f = $('#eFiles'); if (f) f.click(); };
      g1.appendChild(b1);
      box.appendChild(g1);
      var g2 = grp('في المشروع', arn(clips.length) + ' مقطع');
      if (!clips.length) {
        var e = document.createElement('div'); e.className = 'cp-empty'; e.textContent = 'لسه مفيش وسائط — استورد فيديو وابدأ.';
        g2.appendChild(e);
      } else {
        var list = document.createElement('div'); list.className = 'cp-medialist';
        clips.forEach(function (c, i) {
          var row = document.createElement('button');
          row.className = 'cp-mediaitem' + (WE.ED.sel === i ? ' on' : '');
          row.innerHTML = icon(c.lane ? 'layers' : 'image') + '<b>' + esc(c.name) + '</b><span>' + fmtA(c.dur) + ' ث</span>';
          row.onclick = function () { WE.select(i); syncAll(); closeSheet(); };
          list.appendChild(row);
        });
        g2.appendChild(list);
      }
      box.appendChild(g2);
      return;
    }
    if (k === 'audio') {
      box.innerHTML = '';
      var ga = grp('أضف صوت', 'موسيقى أو تعليق');
      var ba = document.createElement('button');
      ba.className = 'cp-big-btn';
      ba.textContent = '+ استورد ملف صوت';
      ba.onclick = function () { var f = $('#auFile'); if (f) f.click(); };
      ga.appendChild(ba);
      var auIn = document.createElement('input');
      auIn.type = 'file'; auIn.accept = 'audio/*'; auIn.multiple = true; auIn.id = 'auFile'; auIn.hidden = true;
      auIn.onchange = async function () {
        var files = Array.prototype.slice.call(auIn.files || []); auIn.value = '';
        for (var i = 0; i < files.length; i++) {
          try { await WE.addAudioFile(files[i]); } catch (e) { alert(e.message || 'ملف مش مقروء'); }
        }
        renderBin('audio'); drawTimeline(); scheduleSave();
      };
      ga.appendChild(auIn);
      box.appendChild(ga);
      var gl = grp('مسارات الصوت', arn((WE.audioList() || []).length) + ' مسار');
      var wrap = document.createElement('div');
      wrap.id = 'cpAuList';
      gl.appendChild(wrap);
      box.appendChild(gl);
      renderAudioRows(wrap);
      return;
    }
    /* بقية التابّات: كروت أدوات العائلة + أدوات التحكم الحقيقية */
    box.innerHTML = '';
    if (k === 'transitions') {
      var gt = grp('انتقال بين المقاطع');
      var tr = $('#eTrans') && $('#eTrans').closest('.ctl');
      if (tr) gt.appendChild(tr);
      box.appendChild(gt);
    }
    if (k === 'filters') {
      var gf = grp('فلاتر جاهزة (LUT)');
      var lut = $('#luts') && $('#luts').closest('.ctl');
      if (lut) gf.appendChild(lut);
      box.appendChild(gf);
    }
    if (k === 'effects') {
      var ge = grp('تأثير على المقطع');
      var fx = document.getElementById('fxPanelHost');
      if (!fx) { fx = document.createElement('div'); fx.id = 'fxPanelHost'; }
      ge.appendChild(fx);
      box.appendChild(ge);
    }
    var tabs = BIN_CARDS[k] || [];
    tabs.forEach(function (tb) {
      var g = grp('أدوات ' + ({ audio: 'صوت', text: 'نص وكابشن', effects: 'مؤثرات وحركة', filters: 'فلاتر', overlay: 'ستيكرز وتراكب' }[tb] || tb));
      var grid = document.createElement('div');
      grid.className = 'cp-cards';
      g.appendChild(grid);
      box.appendChild(g);
      fillCards(grid, tb);
    });
  }

  function fillCards(grid, tb) {
    var list = cardsOf(tb);
    if (!list.length && T && window.WarshaSections && !window.WarshaSections.allLoaded()) {
      grid.innerHTML = '<div class="cp-empty" style="grid-column:1/-1">بيحمّل الأدوات…</div>';
      window.WarshaSections.loadAll().then(function () { fillCards(grid, tb); }, function () { fillCards(grid, tb); });
      return;
    }
    grid.innerHTML = list.map(function (t) {
      return '<button class="cp-card" data-t="' + esc(t.id) + '"><i>' + esc(t.ico || '•') + '</i><b>' + esc(t.ar) + '</b></button>';
    }).join('') || '<div class="cp-empty" style="grid-column:1/-1">مفيش أدوات هنا.</div>';
    $$('.cp-card', grid).forEach(function (b) {
      b.onclick = function () { if (T && T.openTool) T.openTool(b.dataset.t); };
    });
  }

  /* ---------- مسارات الصوت (صفوف) ---------- */
  function renderAudioRows(box) {
    if (!box || !WE) return;
    var list = WE.audioList() || [];
    if (!list.length) { box.innerHTML = '<div class="cp-empty">مفيش مسار صوت — ضيف موسيقى أو تعليق.</div>'; return; }
    box.innerHTML = list.map(function (t, i) {
      return '<div class="cp-aurow">' +
        '<div class="cp-auname"><b>' + esc(t.name) + '</b><span>' + fmtA(t.dur) + ' ث</span></div>' +
        '<div class="cp-vol"><input type="range" data-au-vol="' + i + '" min="0" max="1.5" step="0.01" value="' + t.vol + '"><b>' + Math.round(t.vol * 100) + '%</b></div>' +
        '<label class="cp-check"><input type="checkbox" data-au-duck="' + i + '"' + (t.duck ? ' checked' : '') + '> يوطى تحت الكلام</label>' +
        '<button class="cp-del" data-au-del="' + i + '">' + icon('close') + '</button></div>';
    }).join('');
    $$('[data-au-vol]', box).forEach(function (el) {
      el.oninput = function () {
        WE.setAudio(+el.dataset.auVol, { vol: +el.value });
        var b = el.parentNode.querySelector('b'); if (b) b.textContent = Math.round(+el.value * 100) + '%';
        drawTimeline(); scheduleSave();
      };
    });
    $$('[data-au-duck]', box).forEach(function (el) {
      el.onchange = function () { WE.setAudio(+el.dataset.auDuck, { duck: el.checked }); scheduleSave(); };
    });
    $$('[data-au-del]', box).forEach(function (el) {
      el.onclick = function () { WE.removeAudio(+el.dataset.auDel); renderAudioRows(box); drawTimeline(); scheduleSave(); };
    });
  }

  /* ---------- التصدير ---------- */
  function renderExport() {
    var box = pane('export');
    if (box.dataset.built) return;
    box.dataset.built = '1';
    var g1 = grp('إعدادات التصدير');
    var outCtl = $('#eOutMode') && $('#eOutMode').closest('.ctl');
    if (outCtl) g1.appendChild(outCtl);
    var fpsCtl = $('#eFps') && $('#eFps').closest('.ctl');
    if (fpsCtl) g1.appendChild(fpsCtl);
    box.appendChild(g1);
    var g2 = grp('صدّر');
    var plan = document.createElement('div');
    plan.className = 'cp-hint';
    plan.id = 'cpExpPlan';
    plan.textContent = 'بنجهّز التصدير…';
    g2.appendChild(plan);
    if (WE && WE.exportPlan) WE.exportPlan().then(function (p) { plan.textContent = p.line; }).catch(function () { plan.textContent = ''; });
    var go = $('#eGo');
    if (go) g2.appendChild(go);
    var st = $('#eStatus');
    if (st) g2.appendChild(st);
    box.appendChild(g2);
    var g3 = grp('الملف');
    var of = $('#eOutFrame');
    if (of) g3.appendChild(of);
    var dl = $('#eDl') && $('#eDl').closest('.row');
    if (dl) g3.appendChild(dl);
    box.appendChild(g3);
  }

  /* ---------- المفتش ---------- */
  function renderInspector() {
    var box = pane('inspect');
    box.innerHTML = '';
    var c = WE && WE.clip();
    var sel = c && WE.ED.sel >= 0 && WE.ED.clips.length;
    var head = grp(sel ? 'المقطع المختار' : 'إعدادات المشروع', sel ? c.name : 'من غير تحديد');
    var sub = document.createElement('div');
    sub.className = 'cp-hint';
    sub.textContent = sel ? ('مسار ' + ((c.lane || 0) === 0 ? 'أساسي' : 'تراكب') + ' · ' + fmtA(c.dur) + ' ث') : 'اختار مقطع من التايم لاين عشان تظهر خصائصه.';
    head.appendChild(sub);
    box.appendChild(head);
    if (!sel) {
      var g0 = grp('المشروع');
      var outCtl = $('#eOutMode') && $('#eOutMode').closest('.ctl');
      var fpsCtl = $('#eFps') && $('#eFps').closest('.ctl');
      var tot = grp('المدة', fmtA((WE.timeline() || {}).total || 0) + ' ث');
      g0.appendChild(tot);
      if (outCtl) g0.appendChild(outCtl);
      if (fpsCtl) g0.appendChild(fpsCtl);
      var trCtl = $('#eTrans') && $('#eTrans').closest('.ctl');
      if (trCtl) g0.appendChild(trCtl);
      box.appendChild(g0);
      return;
    }
    /* فيديو */
    var gv = grp('فيديو');
    var cv = $('#eSt') && $('#eSt').closest('.ctl');
    if (cv) gv.appendChild(cv);
    var laneBtn = document.createElement('div');
    laneBtn.className = 'cp-row2';
    laneBtn.innerHTML = '<button class="cp-mini' + (!c.lane ? ' on' : '') + '" data-lane="0">مسار أساسي</button>' +
      '<button class="cp-mini' + (c.lane ? ' on' : '') + '" data-lane="1">مسار تراكب</button>';
    gv.appendChild(laneBtn);
    box.appendChild(gv);
    $$('[data-lane]', laneBtn).forEach(function (b) {
      b.onclick = function () {
        WE.setClip(WE.ED.sel, { lane: +b.dataset.lane, at: +b.dataset.lane ? (WE.lastT ? WE.lastT() : 0) : 0 });
        syncAll(); drawTimeline();
      };
    });
    /* صوت */
    var ga = grp('صوت المقطع');
    var volWrap = document.createElement('div');
    volWrap.className = 'cp-vol';
    var cur = (WE.kf.list(WE.ED.sel, 'vol')[0] || { v: 1 }).v;
    volWrap.innerHTML = '<input type="range" id="cpClipVol" min="0" max="1" step="0.02" value="' + cur + '"><b id="cpClipVolV">' + arn(Math.round(cur * 100)) + '%</b>';
    ga.appendChild(volWrap);
    box.appendChild(ga);
    volWrap.querySelector('input').oninput = function () {
      var v = +this.value, i = WE.ED.sel;
      while (WE.kf.list(i, 'vol').length) WE.kf.remove(i, 'vol', 0);
      if (v < 0.995) WE.kf.add(i, 'vol', 0, v);
      volWrap.querySelector('b').textContent = Math.round(v * 100) + '%';
      redraw(); scheduleSave();
    };
    /* تحويل */
    var gt = grp('تحويل', 'مقاس · مكان · شفافية');
    var kf = $('#eKfProp') && $('#eKfProp').closest('.ctl');
    if (kf) gt.appendChild(kf);
    box.appendChild(gt);
    /* ضبط */
    var gd = grp('ضبط', 'لون · ماسك · تأثير');
    var grade = $('#eGradeFields') && $('#eGradeFields').closest('.ctl');
    if (grade) gd.appendChild(grade);
    var mask = $('#mOn') && $('#mOn').closest('.ctl');
    if (mask) gd.appendChild(mask);
    box.appendChild(gd);
    arabizeAll(box);
  }

  /* ---------- شريط المقاطع تحت الشاشة ---------- */
  var thumbCache = {}, thumbBusy = {};
  function thumbFor(c, i) {
    var key = c.name + '#' + i + '#' + (c.url || '');
    if (thumbCache[key]) return thumbCache[key];
    if (thumbBusy[key] || !c.url) return '';
    thumbBusy[key] = 1;
    /* نعمل الصورة من ملف المقطع نفسه (مش من الكانفس) عشان كل مقطع يبان */
    var v = document.createElement('video');
    v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = c.url;
    var tries = 0;
    var done = function () {
      var ok = v.readyState >= 2 && v.videoWidth > 0;
      if (ok) {
        try {
          var cv = document.createElement('canvas');
          cv.width = 96; cv.height = 54;
          var x = cv.getContext('2d');
          x.drawImage(v, 0, 0, 96, 54);
          thumbCache[key] = cv.toDataURL('image/jpeg', 0.5);
        } catch (e) { ok = false; }
      }
      thumbBusy[key] = 0;
      try { v.removeAttribute('src'); v.load(); } catch (e) {}
      var box = $('#cpStrip');
      if (box) { box.dataset.sig = ''; renderStrip(); }
      /* لو الفريم لسه مش جاهز: نعيد المحاولة بدل ما نحفظ صورة سودة */
      if (!ok && tries < 3) { tries++; setTimeout(function () { var b2 = $('#cpStrip'); if (b2) { b2.dataset.sig = ''; renderStrip(); } }, 900); }
    };
    v.onloadeddata = function () {
      try { v.currentTime = Math.min((c.st || 0) + 0.1, Math.max(0.01, (c.dur || 1) - 0.05)); } catch (e) { done(); }
    };
    v.onseeked = done;
    setTimeout(done, 4000);
    return '';
  }
  function renderStrip(force) {
    var box = $('#cpStrip');
    if (!box || !WE) return;
    var clips = WE.ED.clips;
    if (!clips.length) { box.innerHTML = ''; return; }
    var sig = clips.map(function (c, i) { return c.name + ':' + (WE.ED.sel === i ? 1 : 0) + ':' + (thumbFor(c, i) ? 1 : 0); }).join('|');
    if (!force && box.dataset.sig === sig) return;
    box.dataset.sig = sig;
    box.innerHTML = clips.map(function (c, i) {
      var th = thumbFor(c, i);
      var on = WE.ED.sel === i;
      return '<button class="cp-thumb' + (on ? ' on' : '') + '" data-i="' + i + '"' +
        ' style="flex-grow:' + Math.max(0.15, c.dur) + ';' + (th ? 'background-image:url(' + th + ');' : '') + '">' +

        (c.lane ? '<span class="lane">' + icon('layers') + '</span>' : '') +
        '</button>';
    }).join('');
    if (!box.querySelector('.cp-ph')) {
      var ph = document.createElement('i');
      ph.className = 'cp-ph'; ph.id = 'cpStripPh';
      box.appendChild(ph);
    }
    $$('.cp-thumb', box).forEach(function (b) {
      b.onclick = function () {
        var i = +b.dataset.i;
        WE.select(i);
        var list = WE.timeline().list, it = list.filter(function (l) { return l.i === i; })[0];
        if (it) seek(it.start);
        syncAll(); redraw();
      };
    });
    paintStripPh();
  }

  function paintStripPh() {
    var box = $('#cpStrip'), ph = $('#cpStripPh');
    if (!box || !ph || !WE) return;
    var tot = (WE.timeline() || {}).total || 0;
    if (!tot) { ph.style.display = 'none'; return; }
    ph.style.display = 'block';
    var sk = $('#eSeek');
    var cur = sk ? (+sk.value || 0) : (WE.lastT ? WE.lastT() : 0);
    var t = Math.min(tot, Math.max(0, cur));
    ph.style.insetInlineStart = 'calc(' + (t / tot * 100) + '% - 1px)';
  }

  /* ---------- التايم لاين ---------- */
  var ZOOM = 1;
  var tlCv = null, tlCtx = null, tlH = 0;
  var MAGNET = true, SNAP = true;
  var dragMode = null, dragClip = -1, dragT0 = 0, dragAt0 = 0;
  var peaksCache = {};

  function lanes() {
    var over = WE ? WE.overlays() : [];
    var audio = (WE && WE.audioList) ? WE.audioList() : [];
    return { over: over, audio: audio };
  }
  function totalT() { return Math.max(0.1, (WE.timeline() || {}).total || 0); }
  function tlGeometry() {
    var cv = $('#cpTl');
    if (!cv) return null;
    var w = cv.clientWidth || 390;
    var gutter = 46;
    var trackW = w - gutter - 10;
    var lanesN = 1 + Math.max(1, (WE ? WE.overlays().length ? 1 : 1 : 1)) + Math.max(1, ((WE && WE.audioList()) ? Math.min(2, Math.max(1, WE.audioList().length)) : 1));
    return { w: w, gutter: gutter, trackW: trackW, total: totalT(), zoom: ZOOM };
  }
  function timeToX(t, g) { return g.gutter + (t / g.total) * g.trackW * g.zoom; }
  function xToTime(x, g) { return Math.max(0, ((x - g.gutter) / (g.trackW * g.zoom)) * g.total); }

  function drawTimeline() {
    var cv = $('#cpTl');
    if (!cv || !WE) return;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var w = cv.clientWidth || 390, h = cv.clientHeight || 150;
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    }
    var x = cv.getContext('2d');
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    x.clearRect(0, 0, w, h);
    var g = tlGeometry(); if (!g) return;
    var rows = { over: [4, Math.round(h * 0.44)], audio: [Math.round(h * 0.48), h - 14] };
    /* خلفية المسارات */
    x.fillStyle = 'rgba(18,18,24,.035)';
    x.fillRect(0, rows.over[0], w, rows.over[1] - rows.over[0]);
    x.fillStyle = 'rgba(18,18,24,.035)';
    x.fillRect(0, rows.audio[0], w, rows.audio[1] - rows.audio[0]);
    /* لافتات المسارات: أيقونة + اسم مقروء */
    var laneDef = [
      ['over', 'تراكب', rows.over],
      ['audio', 'صوت', rows.audio]
    ];
    laneDef.forEach(function (d) {
      var cy = (d[2][0] + d[2][1]) / 2;
      x.fillStyle = '#8A8F98';
      x.font = '600 11px Tajawal, sans-serif';
      x.textAlign = 'center';
      x.fillText(d[1], 23, cy + 12);
      x.strokeStyle = '#B4BCC2';
      x.lineWidth = 1.3;
      x.beginPath();
      if (d[0] === 'over') { x.moveTo(15, cy - 3); x.lineTo(23, cy - 9); x.lineTo(31, cy - 3); x.moveTo(15, cy + 1); x.lineTo(23, cy - 5); x.lineTo(31, cy + 1); }
      else if (d[0] === 'main') { x.rect(15, cy - 8, 16, 9); }
      else { x.moveTo(15, cy - 2); x.lineTo(18, cy - 7); x.lineTo(21, cy - 2); x.lineTo(24, cy - 7); x.lineTo(27, cy - 2); x.lineTo(30, cy - 7); }
      x.stroke();
    });

    /* مسار التراكب */
    WE.overlays().forEach(function (o) {
      var x0 = timeToX(o.start, g), x1 = timeToX(o.start + o.len, g);
      var bw = Math.max(12, x1 - x0);
      var on = WE.ED.sel === o.i;
      x.fillStyle = '#E67626';
      roundRect(x, x0, rows.over[0] + 2, bw, rows.over[1] - rows.over[0] - 4, 4); x.fill();
      x.strokeStyle = on ? '#C9530F' : 'rgba(0,0,0,.12)'; x.lineWidth = on ? 2 : 1; x.stroke();
      x.fillStyle = '#FFFFFF'; x.font = '10px Tajawal, sans-serif'; x.textAlign = 'right';
      x.save(); x.beginPath(); x.rect(x0 + 2, rows.over[0], bw - 4, rows.over[1] - rows.over[0]); x.clip();
      x.fillText(o.c.name, x0 + bw - 4, rows.over[0] + 16);
      x.restore();
    });
    /* مسار الصوت + الموجة */
    var au = WE.audioList ? WE.audioList() : [];
    var tracks = WE.ED.audio || [];
    var laneH = rows.audio[1] - rows.audio[0];
    var perLane = Math.max(1, Math.min(2, au.length || 1));
    var lh = Math.floor(laneH / perLane);
    tracks.slice(0, perLane).forEach(function (t, ti) {
      var y0 = rows.audio[0] + ti * lh, y1 = y0 + lh - 2;
      var x0 = timeToX(t.start || 0, g), x1 = timeToX((t.start || 0) + (t.dur || t.buffer.duration), g);
      var bw = Math.max(10, x1 - x0);
      x.fillStyle = '#E1F4EE';
      roundRect(x, x0, y0 + 1, bw, y1 - y0 - 2, 4); x.fill();
      x.strokeStyle = '#B9E2D3'; x.lineWidth = 1; x.stroke();
      /* الموجة من الـAudioBuffer */
      var pk = peaksCache[t.id];
      if (!pk && t.buffer) {
        var data = t.buffer.getChannelData(0);
        var N = 480, step = Math.max(1, Math.floor(data.length / N)), arr = [];
        for (var i = 0; i < N; i++) {
          var s0 = i * step, e0 = Math.min(data.length, s0 + step), m = 0;
          for (var k = s0; k < e0; k += 4) { var v = Math.abs(data[k]); if (v > m) m = v; }
          arr.push(m);
        }
        pk = peaksCache[t.id] = arr;
      }
      if (pk) {
        /* عمود كل ~٥.٤px زي كاب كات — البكسل الواحد بيندمج فيبان شريط مصمت */
        var bars = Math.max(8, Math.min(480, Math.round(bw / 5.4)));
        var per = pk.length / bars;
        var mid = (y0 + y1) / 2, amp = (y1 - y0) / 2 - 2;
        x.strokeStyle = '#32BB9B';
        x.lineWidth = 1.6;
        x.beginPath();
        for (var j = 0; j < bars; j++) {
          var a0 = Math.floor(j * per), a1 = Math.max(a0 + 1, Math.floor((j + 1) * per)), m = 0;
          for (var q = a0; q < a1 && q < pk.length; q++) { if (pk[q] > m) m = pk[q]; }
          var px = x0 + (j + 0.5) * (bw / bars);
          var hh = Math.max(0.8, m * amp);
          x.moveTo(px, mid - hh); x.lineTo(px, mid + hh);
        }
        x.stroke();
      }
      x.fillStyle = '#1F6E58'; x.font = '10px Tajawal, sans-serif'; x.textAlign = 'right';
      x.save(); x.beginPath(); x.rect(x0, y0, bw - 2, y1 - y0); x.clip();
      x.fillText(t.name, x0 + bw - 3, y0 + 10);
      x.restore();
    });
    /* البلاي هيد */
    var ph = timeToX(seekT(), g);
    x.strokeStyle = '#121218'; x.lineWidth = 1.5;
    x.beginPath(); x.moveTo(ph, 2); x.lineTo(ph, h - 2); x.stroke();
    x.fillStyle = '#121218';
    x.beginPath(); x.arc(ph, 5, 4, 0, Math.PI * 2); x.fill();
    /* مقياس الزمن */
    x.fillStyle = '#8A8F98'; x.font = '600 10px Tajawal, sans-serif'; x.textAlign = 'left';
    x.fillText(tcode(0), g.gutter, h - 10);
    x.textAlign = 'right';
    x.fillText(tcode(g.total), w - 10, h - 10);
  }
  function roundRect(ctx, x, y, w, h, r) {
    r = Math.min(r, h / 2, w / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function seekT() { var s = $('#eSeek'); return s ? (+s.value || 0) : 0; }
  function seek(t) {
    var s = $('#eSeek');
    if (!s) return;
    t = Math.max(0, Math.min(+s.max || totalT(), t));
    if (MAGNET) {
      var edges = [0];
      WE.timeline().list.forEach(function (l) { edges.push(l.start, l.start + l.len); });
      WE.overlays().forEach(function (o) { edges.push(o.start, o.start + o.len); });
      for (var i = 0; i < edges.length; i++) {
        if (Math.abs(edges[i] - t) < 0.09) { t = edges[i]; break; }
      }
    }
    s.value = t;
    s.dispatchEvent(new Event('input'));
    drawTimeline();
    paintStripPh();
  }

  function tlPoint(ev) {
    var cv = $('#cpTl'), r = cv.getBoundingClientRect();
    return { x: ev.clientX - r.left, y: ev.clientY - r.top };
  }
  function hitClip(x, y) {
    var g = tlGeometry(); if (!g) return null;
    var rows = { over: [4, Math.round(h * 0.44)] };
    if (y >= rows.over[0] && y <= rows.over[1]) {
      var ov = WE.overlays();
      for (var j = ov.length - 1; j >= 0; j--) {
        var o = ov[j], a0 = timeToX(o.start, g), a1 = timeToX(o.start + o.len, g);
        if (x >= a0 && x <= a1) return { i: o.i, lane: 1 };
      }
    }
    return null;
  }
  function wireTimeline() {
    var cv = $('#cpTl');
    if (!cv) return;
    cv.addEventListener('pointerdown', function (ev) {
      var p = tlPoint(ev);
      var hit = hitClip(p.x, p.y);
      var g = tlGeometry();
      if (hit) {
        WE.select(hit.i);
        syncAll();
        if (hit.lane === 1 && SNAP) {
          dragMode = 'move'; dragClip = hit.i; dragT0 = xToTime(p.x, g); dragAt0 = WE.ED.clips[hit.i].at || 0;
          cv.setPointerCapture(ev.pointerId);
        }
        return;
      }
      dragMode = 'scrub';
      cv.setPointerCapture(ev.pointerId);
      seek(xToTime(p.x, g));
    });
    cv.addEventListener('pointermove', function (ev) {
      if (!dragMode) return;
      var p = tlPoint(ev), g = tlGeometry();
      if (dragMode === 'scrub') { seek(xToTime(p.x, g)); return; }
      if (dragMode === 'move') {
        var t = dragAt0 + (xToTime(p.x, g) - dragT0);
        t = Math.max(0, t);
        if (SNAP) {
          var edges = [0].concat(WE.timeline().list.map(function (l) { return l.start; }));
          for (var i = 0; i < edges.length; i++) if (Math.abs(edges[i] - t) < 0.1) { t = edges[i]; break; }
        }
        WE.setClip(dragClip, { at: t });
        drawTimeline();
      }
    });
    ['pointerup', 'pointercancel'].forEach(function (e) {
      cv.addEventListener(e, function () { dragMode = null; scheduleSave(); });
    });
    window.addEventListener('resize', function () { drawTimeline(); });
  }

  /* ---------- حقول الأرقام بالأرقام العربية ---------- */
  var AR_D = '٠١٢٣٤٥٦٧٨٩';
  function toLatin(s) { return String(s == null ? '' : s).replace(/[٠-٩]/g, function (d) { return AR_D.indexOf(d); }); }
  function toAr(s) { return String(s == null ? '' : s).replace(/[0-9]/g, function (d) { return AR_D[+d]; }); }
  function arabize(el) {
    if (!el || el.dataset.an) return;
    el.dataset.an = '1';
    var orig = el.oninput;
    el.type = 'text';
    el.setAttribute('inputmode', 'decimal');
    el.dir = 'ltr';
    el.oninput = function (ev) {
      var shown = el.value, lat = toLatin(shown);
      if (orig) {
        el.value = lat;
        try { orig.call(el, ev); } finally { el.value = toAr(lat); }
      } else {
        el.value = toAr(lat);
      }
    };
    el.addEventListener('blur', function () { el.value = toAr(toLatin(el.value)); });
    el.value = toAr(toLatin(el.value));
  }
  function arabizeAll(root) {
    $$('input[type=number]', root || document).forEach(arabize);
    $$('input[data-an]', root || document).forEach(function (el) {
      if (el !== document.activeElement) {
        var a = toAr(toLatin(el.value));
        if (a !== el.value) el.value = a;
      }
    });
  }

  /* ---------- إعادة الرسم الموحّد ---------- */
  function redraw() {
    try { if (WE) WE.drawAt(WE.lastT ? WE.lastT() : 0); } catch (e) {}
    drawTimeline();
    paintStripPh();
  }
  function syncAll() {
    var n = WE ? WE.ED.clips.length : 0;
    var tot = WE ? ((WE.timeline() || {}).total || 0) : 0;
    $('#cpName').textContent = proj.name || 'مشروع جديد';
    $('#cpMeta').textContent = n ? (arn(n) + ' مقطع · ' + fmtA(tot) + ' ث') : 'لسه مفيش مقاطع';
    $('#cpTcTotal').textContent = tcode(tot);
    syncPlayIcon();
    renderStrip();
    paintStripPh();
    drawTimeline();
  }

  function syncPlayIcon() {
    var p = $('#ePlay'), b = $('#cpPlay');
    if (!p || !b) return;
    var playing = !!p.hidden;
    b.innerHTML = icon(playing ? 'pause' : 'play');
  }

  /* ---------- الورقة ---------- */
  var openKey = null;
  function openSheet(key, title) {
    var sheet = $('#cpSheet'), body = $('#cpSheetBody');
    if (openKey === key) { closeSheet(); return; }
    closeSheet();
    openKey = key;
    body.innerHTML = '';
    body.appendChild(pane(key));
    $('#cpSheetTitle').textContent = title || '';
    sheet.classList.add('on');
    if (key === 'inspect') renderInspector();
    else if (key === 'export') renderExport();
    else if (key === 'bin-tabs') { buildBinTabs(); showBin('media'); }
  }
  function closeSheet() {
    var body = $('#cpSheetBody');
    if (body) while (body.firstChild) host().appendChild(body.firstChild);
    openKey = null;
    $('#cpSheet').classList.remove('on');
    $$('.cp-dock button').forEach(function (b) { b.classList.remove('on'); });
  }

  /* ---------- تابّات الوسائط ---------- */
  function buildBinTabs() {
    var box = pane('bin-tabs');
    if (box.dataset.built) return;
    box.dataset.built = '1';
    box.innerHTML = '<div class="cp-bintabs">' + BIN.map(function (b, i) {
      return '<button data-bin="' + b.k + '"' + (i === 0 ? ' class="on"' : '') + '>' + icon(b.ico) + esc(b.ar) + '</button>';
    }).join('') + '</div><div id="cpBinBody"></div>';
    $$('[data-bin]', box).forEach(function (b) {
      b.onclick = function () {
        $$('[data-bin]', box).forEach(function (x) { x.classList.toggle('on', x === b); });
        showBin(b.dataset.bin);
      };
    });
  }

  /* ---------- تشغيل ---------- */
  function wire() {
    $('#cpNew').onclick = function () { proj.id = null; proj.name = 'مشروع جديد'; var f = $('#eFiles'); if (f) f.click(); };
    $('#cpBack').onclick = function () { saveProject().then(showHome); };
    $('#cpExport').onclick = function () { openSheet('export', 'تصدير'); };
    $('#cpPlay').onclick = function () {
      var p = $('#ePlay'), s = $('#eStop');
      if (!p || !s) return;
      if (!p.hidden) p.click(); else s.click();
      setTimeout(syncPlayIcon, 60);
    };
    $('#cpRatio').onclick = function () {
      var modes = ['auto', '9:16', '1:1', '16:9', '4:5'];
      var sel = $('#eOutMode'); if (!sel) return;
      var i = modes.indexOf(sel.value); i = (i + 1) % modes.length;
      sel.value = modes[i]; sel.dispatchEvent(new Event('change'));
      this.innerHTML = icon('ratio') + ' ' + ({ auto: 'نفس المقطع', '9:16': '٩:١٦', '1:1': '١:١', '16:9': '١٦:٩', '4:5': '٤:٥' })[modes[i]];
      try { WE.resize(); redraw(); } catch (e) {}
    };
    $('#cpFit').onclick = function () { try { WE.resize(); redraw(); } catch (e) {} };
    $('#cpFull').onclick = function () {
      var el = $('#capEd');
      if (!document.fullscreenElement) { if (el.requestFullscreen) el.requestFullscreen().catch(function () {}); }
      else document.exitFullscreen();
    };
    $('#cpSplit').onclick = function () {
      var i = WE.splitAt(seekT());
      if (i >= 0) { WE.select(i); syncAll(); redraw(); scheduleSave(); }
    };
    $('#cpMagnet').onclick = function () { MAGNET = !MAGNET; this.classList.toggle('on', MAGNET); };
    $('#cpSnap').onclick = function () { SNAP = !SNAP; this.classList.toggle('on', SNAP); };
    $('#cpZoomIn').onclick = function () { ZOOM = Math.min(4, ZOOM * 1.4); drawTimeline(); };
    $('#cpZoomOut').onclick = function () { ZOOM = Math.max(1, ZOOM / 1.4); drawTimeline(); };
    var edBin = $('#cpEdBin'), edIns = $('#cpEdInspect');
    if (edBin) edBin.onclick = function () { openSheet('bin-tabs', 'الوسائط'); };
    if (edIns) edIns.onclick = function () { openSheet('inspect', 'المفتش'); };
    $('#cpSheetX').onclick = closeSheet;
    $('#cpLibBtn').onclick = function () { if (T && T.open) T.open(); };
    var imgNew = $('#cpImgNew');
    if (imgNew) imgNew.onclick = function () { openLibAt('image'); };
    buildGrid();
    var edTools = $('#cpEdTools');
    if (edTools) edTools.onclick = function () { if (T && T.open) T.open(); };
    $$('.cp-tabbar button').forEach(function (b) {
      b.onclick = function () {
        $$('.cp-tabbar button').forEach(function (x) { x.classList.toggle('on', x === b); });
        if (b.dataset.h === 'tools') { if (T && T.open) T.open(); return; }
        if (b.dataset.h === 'edit') {
          /* «تعديل» بيفتح المحرر: اللي في الذاكرة، وإلا آخر مشروع محفوظ، وإلا اختيار فيديو */
          if (WE && WE.ED.clips.length) { openEditor(); return; }
          listProjects().then(function (list) {
            list.sort(function (a, b2) { return (b2.updated || 0) - (a.updated || 0); });
            if (list.length) { openDraft(list[0].id, list); return; }
            proj.id = null; proj.name = '\u0645\u0634\u0631\u0648\u0639 \u062c\u062f\u064a\u062f';
            var fi = $('#eFiles'); if (fi) fi.click();
          }).catch(function () {
            proj.id = null; proj.name = '\u0645\u0634\u0631\u0648\u0639 \u062c\u062f\u064a\u062f';
            var fi2 = $('#eFiles'); if (fi2) fi2.click();
          });
          return;
        }
        if (b.dataset.h === 'templates') { location.href = 'templates.html'; return; }
        if (b.dataset.h === 'mine') { var d = $('#cpDrafts'); if (d) d.scrollIntoView({ block: 'center' }); return; }
        window.scrollTo(0, 0);
      };
    });
    $$('.cp-quick button').forEach(function (b) {
      b.onclick = function () {
        if (b.dataset.q === 'tools') { if (T && T.open) T.open(); return; }
        if (b.dataset.q === 'templates') location.href = 'templates.html';
      };
    });
    window.__capClipsChanged = function () {
      dedupeNames();
      syncAll();
      if (!ed.classList.contains('on') && WE && WE.ED.clips.length) openEditor();
      scheduleSave();
    };
    setInterval(function () {
      var s = $('#eSeek');
      if (s) {
        /* مصدر واحد للمدة: آخر نقطة في أي مسار */
        var tt = (WE && WE.timeline) ? (WE.timeline().total || 0) : 0;
        var nn = WE ? WE.ED.clips.length : 0;
        $('#cpTc').textContent = tcode(+s.value || 0);
        $('#cpTcTotal').textContent = tcode(tt);
        $('#cpMeta').textContent = nn ? (arn(nn) + ' مقطع · ' + fmtA(tt) + ' ث') : 'لسه مفيش مقاطع';
        if (Math.abs((+s.max || 0) - tt) > 0.02) s.max = tt.toFixed(2);
        if (openKey === null || true) { /* التايم لاين بيتحدّث مع الحركة */ }
        if (WE && WE.isPlaying && WE.isPlaying()) drawTimeline();
      }
      syncPlayIcon();
      if (window.__warshaSyncClipInfo) { try { window.__warshaSyncClipInfo(); } catch (e) {} }
      arabizeAll($('#cpSheet'));
      if (openKey !== 'bin-tabs') renderStrip();
    }, 250);
  }

  function dedupeNames() {
    if (!WE) return;
    var AR = ['١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩', '١٠', '١١', '١٢', '١٣', '١٤', '١٥'];
    var used = {};
    WE.ED.clips.forEach(function (c) {
      var base = String(c.name || 'مقطع').replace(/\.[a-z0-9]{2,5}$/i, '').trim() || 'مقطع';
      var m = /^(.*?)\s*([٠-٩0-9]+)$/.exec(base);
      var stem = m ? m[1].trim() : base;
      if (!m) {
        used[stem] = (used[stem] || 0) + 1;
        c.name = stem + ' ' + AR[used[stem] - 1];
      } else {
        var n = +m[2].replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); });
        used[stem] = Math.max(used[stem] || 0, n);
        c.name = stem + ' ' + (AR[n - 1] || n);
      }
    });
  }

  /* ---------- البيت ---------- */
  function animateHome() {
    if (!home) return;
    home.classList.remove('cp-anim');
    void home.offsetWidth;
    home.classList.add('cp-anim');
  }
  function showHome() {
    var lw = document.getElementById('itwWrap');
    if (lw && lw.classList.contains('on')) { lw.classList.remove('on'); document.body.style.overflow = ''; }
    home.classList.add('on'); ed.classList.remove('on'); closeSheet(); renderDrafts(); animateHome();
  }
  function openEditor() {
    home.classList.remove('on');
    ed.classList.add('on');
    var pe = $('#pane-edit');
    if (pe && !pe.classList.contains('active')) {
      $$('#panel .pane').forEach(function (p) { p.classList.remove('active'); });
      pe.classList.add('active');
      try { $('#panel').setAttribute('aria-hidden', 'false'); } catch (e) {}
    }
    setTimeout(function () {
      try { WE.resize(); redraw(); } catch (e) {}
      drawTimeline();
      syncAll();
    }, 80);
  }

  var GRID = [
    ['image', '\u0635\u0648\u0631', 'photos'], ['video', '\u0641\u064a\u062f\u064a\u0648', 'video'], ['editing', '\u0645\u0648\u0646\u062a\u0627\u062c', 'editing'],
    ['motion', '\u0645\u0648\u0634\u0646 \u062c\u0631\u0627\u0641\u064a\u0643', 'motion'], ['anim', '\u0623\u0646\u064a\u0645\u064a\u0634\u0646', 'anim'], ['audio', '\u0635\u0648\u062a', 'audio'],
    ['tools', '\u0643\u0644 \u0627\u0644\u0623\u062f\u0648\u0627\u062a', 'tools'], ['templates', '\u0627\u0644\u0642\u0648\u0627\u0644\u0628', 'templates'], ['mine', '\u0645\u0634\u0627\u0631\u064a\u0639\u064a', 'mine']
  ];
  function buildGrid() {
    var g = $('#cpGrid'); if (!g) return;
    g.innerHTML = GRID.map(function (t, i) {
      return '<button data-g="' + t[0] + '" style="--i:' + (2 + i) + '"><i>' + illu(t[2]) + '</i><b>' + t[1] + '</b></button>';
    }).join('');
    $$('[data-g]', g).forEach(function (b) { b.onclick = function () { gridTap(b.dataset.g); }; });
  }
  function openLibAt(sec) {
    if (!T || !T.open) return;
    T.open();
    setTimeout(function () {
      var el = document.querySelector('.itw-cat[data-sec="' + sec + '"]');
      if (el && el.scrollIntoView) el.scrollIntoView({ block: 'start' });
    }, 500);
  }
  function gridTap(k) {
    if (k === 'tools') { if (T && T.open) T.open(); return; }
    if (k === 'templates') { location.href = 'templates.html'; return; }
    if (k === 'mine') { var d = $('#cpDrafts'); if (d && d.scrollIntoView) d.scrollIntoView({ block: 'center' }); return; }
    openLibAt(k);
  }
  function paintHome() {
    listProjects().then(function (list) {
      list.sort(function (a, b) { return (b.updated || 0) - (a.updated || 0); });
      /* الهيرو: آخر مشروع حقيقي. لو مفيش مشاريع، السطح الباهت بيقول التطبيق بيعمل إيه — مفيش إعلان مفتعل */
      var hero = $('#cpHero'), media = $('#cpHeroMedia'), t = $('#cpHeroTitle'), sub = $('#cpHeroSub'), cta = $('#cpHeroCta');
      var p = list[0];
      if (hero) {
        if (p && p.thumb) { media.style.backgroundImage = "url('" + p.thumb + "')"; hero.classList.add('has'); }
        else { media.style.backgroundImage = ''; hero.classList.remove('has'); }
      }
      if (t) {
        if (p) {
          t.textContent = p.name || '\u0645\u0634\u0631\u0648\u0639';
          sub.innerHTML = '<span class="dur">' + fmtA(p.dur) + ' \u062b</span>';
          cta.hidden = false; cta.innerHTML = icon('play'); cta.setAttribute('aria-label', '\u0643\u0645\u0651\u0644'); cta.title = '\u0643\u0645\u0651\u0644';
          cta.onclick = function () { openDraft(p.id, list); };
        } else {
          t.textContent = '\u0648\u0631\u0634\u0629';
          sub.textContent = '\u0645\u0648\u0646\u062a\u0627\u062c \u0643\u0627\u0645\u0644 \u0639\u0644\u0649 \u062a\u0644\u064a\u0641\u0648\u0646\u0643 \u00b7 ' + arn(totalTools()) + ' \u0623\u062f\u0627\u0629';
          cta.hidden = false; cta.textContent = '\u0627\u0628\u062f\u0623 \u0641\u064a\u062f\u064a\u0648'; cta.removeAttribute('aria-label');
          cta.onclick = function () { proj.id = null; proj.name = '\u0645\u0634\u0631\u0648\u0639 \u062c\u062f\u064a\u062f'; var f = $('#eFiles'); if (f) f.click(); };
        }
      }
      var box = $('#cpDrafts');
      var cnt = $('#cpDraftCount');
      if (cnt) cnt.textContent = list.length ? arn(list.length) + ' \u0645\u0634\u0631\u0648\u0639' : '';
      if (!box) return;
      if (!list.length) {
        box.innerHTML = '<div class="cp-empty-state">' +
          '<i>' + icon('folder') + '</i>' +
          '<div class="tx"><b>\u0645\u0641\u064a\u0634 \u0645\u0634\u0627\u0631\u064a\u0639 \u0644\u0633\u0647</b>' +
          '<span>\u0623\u0648\u0644 \u0641\u064a\u062f\u064a\u0648 \u062a\u0641\u062a\u062d\u0647 \u0628\u064a\u062a\u062d\u0641\u0638 \u0647\u0646\u0627 \u0644\u0648\u062d\u062f\u0647\u060c \u0645\u0646 \u063a\u064a\u0631 \u0631\u0641\u0639 \u0648\u0644\u0627 \u062d\u0633\u0627\u0628.</span></div>' +
          '<button id="cpEmptyNew">\u0627\u0633\u062a\u0648\u0631\u062f \u0641\u064a\u062f\u064a\u0648 \u0645\u0646 \u062c\u0647\u0627\u0632\u0643</button></div>';
        var en = $('#cpEmptyNew');
        if (en) en.onclick = function () { proj.id = null; proj.name = '\u0645\u0634\u0631\u0648\u0639 \u062c\u062f\u064a\u062f'; var ff = $('#eFiles'); if (ff) ff.click(); };
        return;
      }
      box.innerHTML = list.map(function (q, i) {
        var d = new Date(q.updated || Date.now());
        var when = d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' });
        return '<div class="cp-rec" data-p="' + esc(q.id) + '" style="--i:' + i + '">' +
          '<span class="thumb' + (q.thumb ? '' : ' poster') + '" style="' + (q.thumb ? "background-image:url('" + q.thumb + "')" : '') + '">' + (q.thumb ? '<span class="dur">' + fmtA(q.dur) + ' \u062b</span>' : '<i></i><i></i>') + '</span>' +
          '<span class="nm">' + esc(q.name || 'مشروع') + '</span>' +
          '<span class="when">' + when + '</span>' +
          '<button class="del" data-del="' + esc(q.id) + '">\u2715</button></div>';
      }).join('');
      $$('.cp-rec', box).forEach(function (c) {
        c.onclick = function (ev) { if (ev.target.dataset.del) return; openDraft(c.dataset.p, list); };
      });
      $$('[data-del]', box).forEach(function (b) {
        b.onclick = function (ev) {
          ev.stopPropagation();
          if (!confirm('\u062a\u062d\u0630\u0641 \u0627\u0644\u0645\u0634\u0631\u0648\u0639 \u062f\u0647\u061f')) return;
          delProject(b.dataset.del).then(paintHome);
        };
      });
    });
  }
  var renderDrafts = paintHome;
  function openDraft(id, list) {
    var p = (list || []).filter(function (x) { return x.id === id; })[0];
    if (!p || !p.files || !p.files.length) { alert('المسودة دي مالهاش ملفات محفوظة.'); return; }
    proj.id = p.id; proj.name = p.name || 'مشروع';
    WE.ED.clips.length = 0;
    WE.addFiles(p.files).then(function () {
      try { WE.select(0); } catch (e) {}
      if (window.__capClipsChanged) window.__capClipsChanged();
      openEditor();
    });
  }

  /* ---------- العدّادات ---------- */
  window.__capCounts = function () {
    var cards = cardsAll(), per = {};
    BIN.forEach(function (b) { per[b.k] = 0; });
    var ids = {};
    cards.forEach(function (c) { ids[c.id] = tabOf(c); });
    Object.keys(ids).forEach(function (id) {
      var fam = ids[id];
      var bins = Object.keys(BIN_CARDS).filter(function (k) { return BIN_CARDS[k].indexOf(fam) >= 0; });
      bins.forEach(function (b) { per[b] = (per[b] || 0) + 1; });
    });
    return { registered: T ? T.TOOLS.length : 0, cards: cards.length, families: per, perFamily: ids };
  };

  /* ---------- بدء ---------- */
  function start() {
    T = window.WarshaInTools || T;
    WE = window.WarshaEdit || WE;
    if (!T || !WE) { setTimeout(start, 200); return; }
    moveNodes();
    buildBinTabs();
    wire();
    wireTimeline();
    $('#cpToolCount').textContent = arn(totalTools()) + ' أداة';
    showHome();
    var _add = WE.addFiles;
    WE.addFiles = function (files) {
      return _add.call(WE, files).then(function (n) {
        if (n && window.__capClipsChanged) window.__capClipsChanged();
        return n;
      });
    };
    var _addUrl = WE.addUrl;
    WE.addUrl = function (url, name) {
      return _addUrl.call(WE, url, name).then(function (c) {
        if (window.__capClipsChanged) window.__capClipsChanged();
        return c;
      });
    };
    var _rm = WE.remove;
    WE.remove = function (i) { _rm.call(WE, i); if (window.__capClipsChanged) window.__capClipsChanged(); };
    window.__capOpenEditor = openEditor;
    window.__capOpenSheet = openSheet;
    window.__capCloseSheet = closeSheet;
    window.__capDraw = redraw;
    window.__capSeek = function (t) { seek(t); syncAll(); };
  }
  function waitBoot() {
    var boot = $('#boot'), t0 = Date.now();
    (function poll() {
      if (!boot || boot.classList.contains('gone') || Date.now() - t0 > 12000) { start(); return; }
      setTimeout(poll, 220);
    })();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', waitBoot);
  else waitBoot();
})();
