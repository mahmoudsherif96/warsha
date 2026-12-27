/* ================= ورشة — تحميل الأقسام عند فتحها =================
   الأساس بيتحمّل مع الصفحة: tools.js (المساعدات) + ai + smart + gen + الملف ده.
   باقي الملفات بتتحمّل أول ما القسم يبان في الشاشة أو يتطلب.
   كل مسار هنا متأكد منه بـcheck-sections.html — لو ملف ناقص الفحص بيقوله.
   ================================================================= */
(function () {
  'use strict';
  var T6 = '?v=6', T7 = '?v=7', T1 = '?v=1', T2 = '?v=2', T4 = '?v=4', TA = '?v=11', TB = '?v=7', T13 = '?v=10', TG = '?v=5', T2N = '?v=9', T4N = '?v=7';
  var S = {
    version: 23,
    /* الأساس اللي index.html بيحمّله دايمًا */
    core: ['intools-tools.js' + TA, 'intools-engine.js' + T2, 'intools-ai.js' + T6, 'intools-smart.js' + T6, 'intools-gen.js' + TG],
    total: 368,
    totalTools: 360,
    /* الأدوات اللي بتتعرض بعد دمج المكرر (intools-merge.js) */
    visible: 304,
    /* أدوات بره الست أقسام: ٧ أدوات توليد أونلاين (بتتسجّل من intools-gen.js) */
    extra: [{ cat: 'gen', ar: 'توليد أونلاين', count: 7, file: 'intools-gen.js' + TG }],
    /* أدوات أم بتتقفل فيها الأدوات المكررة (بتتسجّل من intools-merge.js بعد الأقسام) */
    merge: { count: 26, file: 'intools-merge.js?v=5' },
    /* أدوات التوليد الأونلاين اللي بتتحسب على قسمين (كروت الأقسام) */
    gen: { image: 5, audio: 2 },
    sections: {
      image: { ar: 'صور', tools: 60, count: 65, files: ['intools-tools.js' + TA, 'intools-tools2.js' + T2N, 'intools-tools4.js' + T4N, 'intools-tools14.js' + T1, 'intools-tools15.js' + T1] },
      video: { ar: 'فيديو', tools: 60, count: 60, files: ['intools-tools.js' + TA, 'intools-tools2.js' + T2N, 'intools-tools4.js' + T4N, 'intools-tools8.js' + TB, 'intools-tools16.js' + T1, 'intools-tools17.js' + T1] },
      editing: { ar: 'مونتاج', tools: 61, count: 61, files: ['intools-tools.js' + TA, 'intools-tools2.js' + T2N, 'intools-tools4.js' + T4N, 'intools-tools8.js' + TB, 'intools-tools9.js' + T6, 'intools-tools10.js' + T2, 'intools-tools11.js' + T2, 'intools-tools12.js' + T7, 'intools-tools13.js' + T13] },
      motion: { ar: 'موشن جرافيك', tools: 60, count: 60, files: ['intools-tools3.js' + T6, 'intools-tools5.js' + T7, 'intools-tools7.js' + T7, 'intools-tools9.js' + T6, 'intools-tools20.js' + T2, 'intools-tools21.js' + T1] },
      anim: { ar: 'أنيميشن', tools: 60, count: 60, files: ['intools-tools3.js' + T6, 'intools-tools5.js' + T7, 'intools-tools7.js' + T7, 'intools-tools9.js' + T6, 'intools-tools22.js' + T1, 'intools-tools23.js' + T1] },
      audio: { ar: 'صوت', tools: 60, count: 62, files: ['intools-tools.js' + TA, 'intools-tools2.js' + T2N, 'intools-tools4.js' + T4N, 'intools-tools6.js' + T6, 'intools-tools9.js' + T6, 'intools-tools18.js' + T1, 'intools-tools19.js' + T1] }
    },
    _files: {},
    _loaded: {},
    _pending: {},
    isLoaded: function (cat) { return !!this._loaded[cat]; },
    allLoaded: function () { var s = this.sections; for (var k in s) if (!this._loaded[k]) return false; return true; },
    _file: function (src) {
      var self = this;
      if (this._files[src]) return this._files[src];
      // لو السكربت متحمّل أصلًا (ملف أساس) منحاولش نحقنه تاني — كان هيسجّل الأدوات مرتين
      var already = document.querySelector('script[src="' + src + '"]');
      if (already) { this._files[src] = Promise.resolve(src); return this._files[src]; }
      this._files[src] = new Promise(function (res, rej) {
        var sc = document.createElement('script');
        sc.src = src; sc.async = false;
        sc.onload = function () { res(src); };
        sc.onerror = function () { self._files[src] = null; rej(new Error('مش قادر أحمّل ' + src)); };
        document.head.appendChild(sc);
      });
      return this._files[src];
    },
    load: function (cat) {
      var self = this, sec = this.sections[cat];
      if (!sec || this._loaded[cat]) return Promise.resolve();
      if (this._pending[cat]) return this._pending[cat];
      this._pending[cat] = sec.files.reduce(function (p, f) {
        return p.then(function () { return self._file(f); });
      }, Promise.resolve()).then(function () {
        self._loaded[cat] = true;
        try { if (window.WarshaInTools && window.WarshaInTools.onSection) window.WarshaInTools.onSection(cat); } catch (e) {}
      }, function (e) {
        self._pending[cat] = null;
        throw e;
      });
      return this._pending[cat];
    },
    loadAll: function () {
      var self = this, cats = Object.keys(this.sections);
      return cats.reduce(function (p, c) { return p.then(function () { return self.load(c).catch(function () {}); }); }, Promise.resolve());
    }
  };
  window.WarshaSections = S;
})();
