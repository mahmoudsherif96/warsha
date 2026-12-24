/* ================= فلاتر وانتقالات جاهزة =================
   بيقرا filters.json و transitions.json لو موجودين في نفس المجلد.
   لو الملف مش موجود أو فاضي أو شكله غلط: التطبيق بيكمّل زي ما هو بمحرك الفلاتر
   والانتقالات اللي جوّه app.js. مفيش أي اعتماد على وجودهم. */
(function () {
  const V = '2';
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
    const data = await load('filters.json');
    if (!data) return 0;
    const list = Array.isArray(data) ? data : (Array.isArray(data.presets) ? data.presets : arr(data));
    const LUTS = window.__LUTS;
    if (!list || !LUTS) return 0;
    const seen = new Set(LUTS.map(function (l) { return l.id || (l.n + '|' + (l.f || '')); }));
    let added = 0;
    list.forEach(function (it) {
      if (!it) return;
      const id = it.id || ('f' + added);
      if (seen.has(id)) return;
      const name = it.name || it.label || id;
      if (it.params && typeof it.params === 'object') {
        seen.add(id);
        LUTS.push({ n: String(name).slice(0, 42), id: id, params: it.params, fam: it.family || '' });
        added++;
      } else {
        const css = safeCSS(it.css || it.filter || '');
        if (!css) return;
        seen.add(id);
        LUTS.push({ n: String(name).slice(0, 42), id: id, f: css });
        added++;
      }
    });
    if (added && window.__rebuildLuts) window.__rebuildLuts();
    return added;
  }
  async function transitions() {
    const data = await load('transitions.json');
    if (!data) return 0;
    const list = Array.isArray(data) ? data : (Array.isArray(data.presets) ? data.presets : arr(data));
    const sel = document.getElementById('eTrans');
    if (!list || !sel) return 0;
    const REG = (window.__TRANS_REG = window.__TRANS_REG || {});
    const have = new Set([].map.call(sel.options, function (o) { return o.value; }));
    const frag = document.createDocumentFragment();
    let added = 0;
    list.forEach(function (it) {
      if (!it || !it.type) return;
      const id = it.id || ('t' + added);
      if (have.has(id)) return;
      REG[id] = { type: it.type, easing: it.easing || 'linear', duration: it.duration || 800, params: it.params || {} };
      have.add(id);
      const o = document.createElement('option');
      o.value = id;
      o.textContent = String(it.name || id).slice(0, 42);
      frag.appendChild(o); added++;
    });
    sel.appendChild(frag);
    return added;
  }
  window.__presets = { filters: filters, transitions: transitions, counts: function () { return { filters: window.__LUTS ? window.__LUTS.length : 0, transitions: document.getElementById('eTrans') ? document.getElementById('eTrans').options.length : 0 }; }, reload: function () { return Promise.all([filters(), transitions()]); } };
  const go = () => { filters().catch(() => 0); transitions().catch(() => 0); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go);
  else setTimeout(go, 0);
})();
