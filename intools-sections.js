/* ================= ورشة — تحميل الأقسام عند فتحها =================
   كل قسم ملفات مستقلة بتتحمّل أول ما القسم يبان في الشاشة أو يتطلب.
   الأساس (intools-tools.js) فيه المساعدات ومحمّل مع الصفحة دايمًا.
   ================================================================= */
(function () {
  'use strict';
  var V = '?v=6', V1 = '?v=1';
  var S = {
    total: 188,
    sections: {
      image: { ar: 'صور', count: 28, files: ['intools-tools.js' + V, 'intools-tools2.js' + V, 'intools-tools4.js' + V] },
      video: { ar: 'فيديو', count: 25, files: ['intools-tools.js' + V, 'intools-tools2.js' + V, 'intools-tools4.js' + V, 'intools-tools8.js' + V] },
      editing: { ar: 'مونتاج', count: 60, files: ['intools-tools.js' + V, 'intools-tools2.js' + V, 'intools-tools4.js' + V, 'intools-tools8.js' + V, 'intools-tools9.js' + V, 'intools-tools10.js' + V, 'intools-tools11.js' + V, 'intools-tools12.js' + V1, 'intools-tools13.js' + V1] },
      motion: { ar: 'موشن جرافيك', count: 25, files: ['intools-tools3.js' + V, 'intools-tools5.js' + V, 'intools-tools7.js' + V, 'intools-tools9.js' + V] },
      anim: { ar: 'أنيميشن', count: 25, files: ['intools-tools3.js' + V, 'intools-tools5.js' + V, 'intools-tools7.js' + V, 'intools-tools9.js' + V] },
      audio: { ar: 'صوت', count: 25, files: ['intools-tools.js' + V, 'intools-tools2.js' + V, 'intools-tools4.js' + V, 'intools-tools6.js' + V, 'intools-tools9.js' + V] }
    },
    _files: {},
    _loaded: {},
    _pending: {},
    isLoaded: function (cat) { return !!this._loaded[cat]; },
    allLoaded: function () { var s = this.sections; for (var k in s) if (!this._loaded[k]) return false; return true; },
    _file: function (src) {
      var self = this;
      if (this._files[src]) return this._files[src];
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
