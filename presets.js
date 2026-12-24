/* ================= فلاتر وانتقالات جاهزة =================
   بيقرا filters.json و transitions.json لو موجودين في نفس المجلد.
   لو الملف مش موجود أو فاضي أو شكله غلط: التطبيق بيكمّل زي ما هو بمحرك الفلاتر
   والانتقالات اللي جوّه app.js. مفيش أي اعتماد على وجودهم. */
(function () {
  const V = '1';
  const arr = (x) => {
    if (Array.isArray(x)) return x;
    if (!x || typeof x !== 'object') return null;
    for (const k of ['items', 'presets', 'list', 'filters', 'transitions', 'data']) {
      if (Array.isArray(x[k])) return x[k];
    }
    return null;
  };
  const str = (o, keys) => {
    for (const k of keys) if (o && typeof o[k] === 'string' && o[k].trim()) return o[k].trim();
    return '';
  };
  const safeCSS = (v) => {
    if (!v || v.length > 400) return '';
    if (!/^[-a-z0-9().,%\s#]+$/i.test(v)) return '';
    return /\(/.test(v) || v === 'none' ? v : '';
  };
  async function load(file) {
    try {
      const r = await fetch(file + '?v=' + V, { cache: 'no-store' });
      if (!r.ok) return null;
      const ct = (r.headers.get('content-type') || '');
      if (ct && !/json/.test(ct)) return null;
      return await r.json();
    } catch (e) { return null; }
  }
  async function filters() {
    const list = arr(await load('filters.json'));
    const LUTS = window.__LUTS;
    if (!list || !LUTS) return 0;
    const seen = new Set(LUTS.map((l) => ((l.f || '') + '|' + l.n).replace(/\s+/g, '')));
    let added = 0;
    list.forEach((it) => {
      const name = str(it, ['name', 'n', 'ar', 'label', 'title']);
      const css = safeCSS(str(it, ['css', 'f', 'filter', 'value', 'cssFilter']));
      if (!name || !css) return;
      const key = (css + '|' + name).replace(/\s+/g, '');
      if (seen.has(key)) return;
      seen.add(key);
      LUTS.push({ n: name.slice(0, 42), f: css });
      added++;
    });
    if (added && window.__rebuildLuts) window.__rebuildLuts();
    return added;
  }
  async function transitions() {
    const list = arr(await load('transitions.json'));
    const sel = document.getElementById('eTrans');
    if (!list || !sel) return 0;
    const REG = (window.__TRANS_REG = window.__TRANS_REG || {});
    const KNOWN = ['cut', 'fade', 'fadein', 'zoom', 'slide', 'wipe', 'blur', 'rotate', 'pulse', 'flash'];
    const have = new Set([].map.call(sel.options, (o) => o.value));
    const frag = document.createDocumentFragment();
    let added = 0;
    list.forEach((it) => {
      const id = str(it, ['id', 'key', 'slug', 'code']) || ('t' + added);
      const name = str(it, ['name', 'n', 'ar', 'label', 'title']) || id;
      if (have.has(id)) return;
      let family = (str(it, ['family', 'type', 'kind']) || '').toLowerCase();
      if (KNOWN.indexOf(family) < 0) {
        const guess = window.__transSpec ? window.__transSpec(id).family : 'fade';
        family = KNOWN.indexOf(guess) >= 0 ? guess : 'fade';
      }
      const p = it.params || it.p || {};
      REG[id] = {
        family: family,
        amount: +(it.amount != null ? it.amount : (p.amount != null ? p.amount : 1)) || 1,
        dur: +(it.dur != null ? it.dur : (p.dur != null ? p.dur : 0)) || 0,
        dir: it.dir || p.dir || 'left',
      };
      have.add(id);
      const o = document.createElement('option');
      o.value = id; o.textContent = name.slice(0, 42);
      frag.appendChild(o); added++;
    });
    sel.appendChild(frag);
    return added;
  }
  window.__presets = { filters: filters, transitions: transitions, reload: function () { return Promise.all([filters(), transitions()]); } };
  const go = () => { filters().catch(() => 0); transitions().catch(() => 0); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go);
  else setTimeout(go, 0);
})();
