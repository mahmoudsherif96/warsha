/* ================= ورشة — واجهة الأدوات اللي بتشتغل جوّه التطبيق ================= */
(function () {
  'use strict';
  const T = window.WarshaInTools;
  if (!T) return;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const nf = n => (typeof n === 'number' ? n.toLocaleString('ar-EG') : n);
  const bytes = b => {
    if (!b && b !== 0) return '—';
    if (b < 1024) return b + ' بايت';
    if (b < 1024 * 1024) return (b / 1024).toFixed(1) + ' كيلو';
    return (b / 1048576).toFixed(2) + ' ميجا';
  };

  /* ---------------- تشغيل أداة (نفس المسار اللي الواجهة بتستخدمه) ---------------- */
  T.run = async function (id, input) {
    let tool = T.TOOLS.find(t => t.id === id);
    if (!tool && window.WarshaSections) {
      try { await window.WarshaSections.loadAll(); } catch (e) {}
      tool = T.TOOLS.find(t => t.id === id);
    }
    if (!tool) throw new Error('أداة مش موجودة: ' + id);
    const mode = input.mode || (tool.modes && tool.modes.length === 1 ? tool.modes[0] : 'normal');
    const ac = new AbortController();
    const t0 = performance.now();
    const ctx = {
      files: input.files || {},
      opts: input.opts || {},
      mode,
      signal: ac.signal,
      progress: (p, note) => { if (input.onProgress) input.onProgress(Math.max(0, Math.min(1, p || 0)), note || ''); },
      log: () => {}
    };
    let res = await tool.run(ctx);
    res = await fixWebmDuration(res, ctx);
    res.ms = Math.round(performance.now() - t0);
    res.tool = tool.id;
    res.mode = mode;
    return res;
  };

  /* ---------------- تصحيح مدة WebM ----------------
     MediaRecorder بيكتب مدة Infinity في هيدر WebM. بنستخدم fix-webm-duration
     (مستضافة في lib/ وبتتحمّل أول مرة بس) عشان الملف يبقى فيه مدة حقيقية. */
  let fwdLoading = null;
  function loadFixWebm() {
    if (window.ysFixWebmDuration) return Promise.resolve(window.ysFixWebmDuration);
    if (fwdLoading) return fwdLoading;
    fwdLoading = new Promise((res, rej) => {
      const sc = document.createElement('script');
      sc.src = 'lib/fix-webm-duration.min.js?v=1';
      sc.onload = () => (window.ysFixWebmDuration ? res(window.ysFixWebmDuration) : rej(new Error('no lib')));
      sc.onerror = () => rej(new Error('no lib'));
      document.head.appendChild(sc);
    }).catch(() => null);
    return fwdLoading;
  }
  async function fixWebmDuration(res, ctx) {
    try {
      if (!res || !res.blob) return res;
      const type = res.blob.type || '';
      if (type.indexOf('webm') < 0) return res;
      let durSec = res.info && (res.info.dur || res.info.srcDur || res.info.seconds);
      if (!durSec || !isFinite(durSec) || durSec <= 0) {
        // الأدوات اللي مش بترجّع مدة: بنقيسها من الملف نفسه قبل ما نكتب الهيدر
        try {
          const v = document.createElement('video');
          v.preload = 'metadata'; v.muted = true;
          v.src = URL.createObjectURL(res.blob);
          durSec = await new Promise(ok => {
            let done = false;
            const f = () => { if (!done) { done = true; ok(v.duration); } };
            v.onloadedmetadata = f; v.onerror = f; setTimeout(f, 4000);
          });
          if (!isFinite(durSec) || !durSec) {
            await new Promise(ok => { let d = false; const f = () => { if (!d) { d = true; ok(); } }; v.onended = f; try { v.currentTime = 1e6; } catch (e) { f(); } setTimeout(f, 4000); });
            durSec = isFinite(v.duration) && v.duration ? v.duration : v.currentTime;
          }
          URL.revokeObjectURL(v.src);
        } catch (e) { durSec = 0; }
      }
      if (!durSec || !isFinite(durSec) || durSec <= 0) return res;
      const fn = await loadFixWebm();
      if (!fn) return res;
      const fixed = await fn(res.blob, Math.round(durSec * 1000), { logger: false });
      if (fixed && fixed.size) {
        res.blob = fixed;
        res.info = Object.assign({}, res.info, { dur: +durSec.toFixed(3), durationFixed: true });
      }
      return res;
    } catch (e) { return res; }
  }

  /* ---------------- ستايل ---------------- */
  const CSS = `
  .itw-btn{border:1px solid var(--line,#2a3358);background:linear-gradient(180deg,rgba(120,160,255,.14),rgba(120,160,255,.04));color:inherit;font:inherit;padding:7px 12px;border-radius:12px;cursor:pointer;display:inline-flex;gap:6px;align-items:center}
  .itw-btn b{font-size:.72em;background:#2fd07a22;color:#2fd07a;border:1px solid #2fd07a55;border-radius:99px;padding:1px 6px}
  .itw-wrap{position:fixed;inset:0;z-index:9999;display:none;background:rgba(4,6,16,.86);backdrop-filter:blur(14px);overflow:auto;color:var(--fg,#eef2ff)}
  .itw-wrap.on{display:block}
  .itw-in{max-width:1080px;margin:0 auto;padding:16px 14px 90px}
  .itw-top{display:flex;gap:10px;align-items:center;position:sticky;top:0;padding:10px 0;background:linear-gradient(180deg,rgba(4,6,16,.96),rgba(4,6,16,.6));z-index:3}
  .itw-top h2{font-size:1.05rem;margin:0;flex:1}
  .itw-x{border:1px solid var(--line,#2a3358);background:transparent;color:inherit;border-radius:10px;width:36px;height:36px;font-size:1rem;cursor:pointer}
  .itw-search{width:100%;padding:10px 12px;border-radius:12px;border:1px solid var(--line,#2a3358);background:rgba(255,255,255,.04);color:inherit;font:inherit;margin-bottom:12px}
  .itw-cat{font-size:.78rem;opacity:.7;margin:16px 2px 8px;letter-spacing:.5px}
  .itw-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(168px,1fr));gap:10px}
  .itw-card{border:1px solid var(--line,#2a3358);border-radius:14px;padding:11px 12px;background:rgba(255,255,255,.03);cursor:pointer;text-align:start;color:inherit;font:inherit;position:relative;transition:transform .15s,border-color .15s}
  .itw-card:hover{transform:translateY(-2px);border-color:#6f8cff88}
  .itw-card i{font-style:normal;font-size:1.1rem;opacity:.85}
  .itw-card b{display:block;margin:6px 0 3px;font-size:.92rem}
  .itw-card span{display:block;font-size:.72rem;opacity:.62;line-height:1.45;max-height:2.9em;overflow:hidden}
  .itw-tag{position:absolute;top:8px;inset-inline-end:8px;font-size:.6rem;border-radius:99px;padding:2px 6px;border:1px solid #2fd07a55;color:#2fd07a;background:#2fd07a14}
  .itw-tag.ai{border-color:#9b7bff88;color:#bda7ff;background:#9b7bff14}
  .itw-tool{display:none}
  .itw-tool.on{display:block}
  .itw-back{margin:6px 0 14px;background:none;border:0;color:#8fa8ff;font:inherit;cursor:pointer;padding:4px 0}
  .itw-hd{display:flex;gap:10px;align-items:flex-start;margin-bottom:6px}
  .itw-hd h3{margin:0;font-size:1.15rem}
  .itw-d{opacity:.8;font-size:.86rem;line-height:1.6;margin:4px 0 10px}
  .itw-hint{font-size:.76rem;opacity:.66;line-height:1.6;border-inline-start:2px solid #6f8cff66;padding:6px 10px;margin:10px 0;background:rgba(111,140,255,.06);border-radius:0 8px 8px 0}
  .itw-modes{display:flex;gap:8px;margin:12px 0}
  .itw-skel{opacity:.35;font-size:1.1rem;padding:14px 4px;letter-spacing:4px}
  .itw-mode{flex:1;border:1px solid var(--line,#2a3358);border-radius:12px;padding:9px 10px;background:transparent;color:inherit;font:inherit;cursor:pointer;text-align:start}
  .itw-mode.on{border-color:#8fa8ff;background:rgba(143,168,255,.12)}
  .itw-mode b{display:block;font-size:.85rem}
  .itw-mode span{font-size:.68rem;opacity:.65}
  .itw-note{font-size:.72rem;opacity:.7;margin:6px 0 0}
  .itw-field{margin:10px 0}
  .itw-field label{display:block;font-size:.76rem;opacity:.75;margin-bottom:5px}
  .itw-field input[type=text],.itw-field input[type=number],.itw-field select{width:100%;padding:9px 10px;border-radius:10px;border:1px solid var(--line,#2a3358);background:rgba(255,255,255,.04);color:inherit;font:inherit}
  .itw-field input[type=range]{width:100%}
  .itw-field input[type=color]{width:52px;height:34px;border:1px solid var(--line,#2a3358);border-radius:8px;background:none}
  .itw-drop{display:block;border:1px dashed #4b5a8c;border-radius:12px;padding:14px;text-align:center;font-size:.8rem;opacity:.85;cursor:pointer}
  .itw-drop.has{border-style:solid;border-color:#2fd07a77;opacity:1}
  .itw-run{width:100%;margin-top:14px;padding:13px;border-radius:13px;border:0;background:linear-gradient(180deg,#6f8cff,#4a63d8);color:#fff;font:inherit;font-weight:700;cursor:pointer}
  .itw-run[disabled]{opacity:.5;cursor:default}
  .itw-prog{height:8px;border-radius:99px;background:rgba(255,255,255,.08);overflow:hidden;margin:12px 0 6px;display:none}
  .itw-prog.on{display:block}
  .itw-prog i{display:block;height:100%;width:0;background:linear-gradient(90deg,#2fd07a,#8fa8ff);transition:width .2s}
  .itw-pnote{font-size:.74rem;opacity:.7;min-height:1.2em}
  .itw-err{border:1px solid #ff6b6b66;background:#ff6b6b12;color:#ffb3b3;padding:10px 12px;border-radius:12px;font-size:.8rem;line-height:1.6;margin-top:12px;display:none}
  .itw-err.on{display:block}
  .itw-out{margin-top:14px;display:none}
  .itw-out.on{display:block}
  .itw-out .box{border:1px solid var(--line,#2a3358);border-radius:14px;padding:10px;background:rgba(0,0,0,.25);text-align:center}
  .itw-out img,.itw-out video{max-width:100%;max-height:52vh;border-radius:10px}
  .itw-out audio{width:100%}
  .itw-out pre{text-align:start;white-space:pre-wrap;word-break:break-word;max-height:38vh;overflow:auto;font-size:.74rem;line-height:1.6;margin:0;direction:ltr}
  .itw-dl{display:inline-block;margin-top:10px;padding:11px 16px;border-radius:12px;background:linear-gradient(180deg,#2fd07a,#1da85f);color:#04150c;font-weight:800;text-decoration:none}
  .itw-info{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:10px;font-size:.72rem}
  .itw-info div{background:rgba(255,255,255,.04);border-radius:8px;padding:6px 8px;display:flex;justify-content:space-between;gap:8px}
  .itw-info b{font-weight:600;opacity:.75}
  .itw-region{position:relative;display:inline-block;max-width:100%;touch-action:none;user-select:none}
  .itw-region canvas{max-width:100%;border-radius:10px;display:block}
  .itw-region .sel{position:absolute;border:2px solid #2fd07a;background:rgba(47,208,122,.18);pointer-events:none;border-radius:2px}
  .itw-region .sel::after{content:'';position:absolute;inset:auto 0 0 0}
  /* شارة الأدوات الخارجية: بتفتح على موقعها مش جوّه ورشة */
  a.tool::after{content:'يفتح على موقعه ↗';position:absolute;top:8px;inset-inline-start:8px;font-size:.58rem;padding:2px 6px;border-radius:99px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.16);opacity:.75;pointer-events:none}
  a.tool{position:relative}
  /* زر الأدوات = عنصر عادي في صف الهيدر (مش عايم) — صفر تقاطع بالتعريف */
  #itwNav{display:inline-flex;align-items:center;gap:6px;font-weight:700;color:#fff;border:1px solid #6f8cff66;background:linear-gradient(180deg,rgba(111,140,255,.95),rgba(74,99,216,.95));box-shadow:0 6px 18px -8px rgba(74,99,216,.9)}
  #itwNav:hover{filter:brightness(1.06)}
  #itwNav b{background:#04150c;color:#2fd07a;border-radius:99px;padding:1px 6px;font-size:.72em;border:1px solid #2fd07a55;margin-inline-start:2px}
  @media (max-width:479px){#itwNav .itw-lbl{display:none}#itwNav{padding:6px 9px}}
  @media (max-width:520px){.itw-grid{grid-template-columns:1fr 1fr}.itw-info{grid-template-columns:1fr}}
  `;

  function injectCSS() {
    const s = document.createElement('style');
    s.id = 'itwCss';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  /* ---------------- الحالة ---------------- */
  const state = { tool: null, mode: 'normal', files: {}, opts: {}, rect: null, out: null, regionImg: null };

  function toolModes(t) {
    const m = t.modes || ['normal'];
    return m;
  }

  /* ---------------- بناء الواجهة ---------------- */
  let wrap, grid, searchInput, toolView;

  function build() {
    injectCSS();
    wrap = document.createElement('div');
    wrap.className = 'itw-wrap';
    wrap.id = 'itwWrap';
    wrap.setAttribute('dir', 'rtl');
    wrap.innerHTML = `
      <div class="itw-in">
        <div class="itw-top">
          <h2>أدوات شغالة جوّه ورشة <span style="opacity:.6;font-size:.72rem">— مفيش رفع، مفيش حساب</span></h2>
          <button class="itw-x" id="itwX">✕</button>
        </div>
        <div id="itwList">
          <input class="itw-search" id="itwSearch" type="search" placeholder="دوّر على أداة جوّه ورشة… (ضغط، تفريغ، شيل علامة، OCR)">
          <div id="itwGrid"></div>
        </div>
        <div class="itw-tool" id="itwTool"></div>
      </div>`;
    document.body.appendChild(wrap);
    grid = $('#itwGrid', wrap);
    searchInput = $('#itwSearch', wrap);
    toolView = $('#itwTool', wrap);
    $('#itwX', wrap).onclick = close;
    searchInput.oninput = () => {
      const q = (searchInput.value || '').trim();
      const S = window.WarshaSections;
      if (q && S && !S.allLoaded()) S.loadAll().then(renderGrid).catch(() => renderGrid());
      renderGrid();
    };
    wrap.addEventListener('click', e => { if (e.target === wrap) close(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && wrap.classList.contains('on')) close(); });

  

  /* زر في الهيدر */
    const nav = document.querySelector('.topnav');
    if (nav) {
      const b = document.createElement('button');
      b.className = 'ghost';
      b.id = 'itwNav';
      b.innerHTML = `<span class="itw-ico">⚡</span><span class="itw-lbl">أدوات جوّه</span><b>${nf(TOTAL())}</b>`;
      b.title = 'أدوات جوّه ورشة';
      b.onclick = open;
      nav.insertBefore(b, nav.firstChild);
    }
    /* ملاحظة صريحة في درج الأداة الخارجية */
    const drawer = document.getElementById('drawer');
    if (drawer) {
      const mo = new MutationObserver(() => {
        if (!drawer.classList.contains('on')) return;
        const lim = document.getElementById('dLimit');
        const link = document.getElementById('dLink');
        if (link && link.textContent.indexOf('موقعه') < 0) link.textContent = 'افتح الأداة على موقعها ↗';
        if (lim && lim.dataset.external !== '1') {
          lim.dataset.external = '1';
          lim.textContent = 'دي أداة خارجية — بتفتح على موقعها في تاب جديد، مش جوّه ورشة. ' + lim.textContent;
        }
      });
      mo.observe(drawer, { attributes: true, attributeFilter: ['class'] });
    }
    renderGrid();
    paintCounts();
    setTimeout(paintCounts, 0);
  }

  /* كلمات مفتاحية إضافية: البحث بيطابق العربي والإنجليزي والـid والصيغ */
  const SYN = {
    image: 'صورة صور jpg jpeg png webp صوره',
    video: 'فيديو mp4 webm',
    audio: 'صوت mp3 wav m4a ogg',
    editing: 'مونتاج نص ترجمة srt csv pdf zip كابشن سكربت',
    motion: 'موشن جرافيك نص متحرك',
    anim: 'أنيميشن حركة صورة متحركة'
  };
  function hay(t) {
    const c = T.CATS[t.cat] || {};
    return (t.ar + ' ' + t.d + ' ' + t.id + ' ' + (t.hint || '') + ' ' + (c.ar || '') + ' ' + (SYN[t.cat] || '')).toLowerCase();
  }

  /* عدد الأدوات الكلي من خريطة الأقسام (من غير ما نحمّل كل الملفات) */
  function TOTAL() {
    const S = window.WarshaSections;
    if (S && S.total) return S.total;
    if (S && S.sections) {
      let n = 0;
      for (const k of Object.keys(S.sections)) n += (S.sections[k].count || 0);
      (S.extra || []).forEach(x => { n += x.count || 0; });
      return n;
    }
    return T.TOOLS.length;
  }
  /* العدّادين بيترسموا وقت الـinit — لازم يتحدّثوا بعد كده وإلا يفضلوا عدد الأدوات المحمّلة بس */
  function paintCounts() {
    const n = nf(TOTAL());
    const nav = document.getElementById('itwNav');
    if (nav) { const b = nav.querySelector('b'); if (b) b.textContent = n; }
  }
  T.paintCounts = paintCounts;
  function secOf(key) {
    const S = window.WarshaSections;
    return S && S.sections ? S.sections[key] : null;
  }
  function secLoaded(key) {
    const S = window.WarshaSections;
    if (!S) return true;
    if (!S.sections[key]) return true;
    return S.isLoaded(key) || S.allLoaded();
  }

  /* مراقب واحد بس — بنضيف عليه العناصر الجديدة ومش بنعيد إنشاءه جوه الرسم
     (إعادة إنشائه كل رسم كانت بتعمل حلقة: عنصر جديد → مراقب جديد → load → رسم → عنصر جديد) */
  let secObs = null;
  const secSeen = new WeakSet();
  const secBusy = {};
  function watchSections() {
    const S = window.WarshaSections;
    if (!S || typeof IntersectionObserver !== 'function') return;
    if (!secObs) {
      secObs = new IntersectionObserver(entries => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const key = e.target.dataset.sec;
          if (!key || secLoaded(key) || secBusy[key]) continue;
          secBusy[key] = 1;
          try { secObs.unobserve(e.target); } catch (err) {}
          S.load(key).catch(() => {}).then(() => { secBusy[key] = 0; scheduleRender(); });
        }
      }, { root: null, rootMargin: '400px 0px' });
    }
    $$('[data-sec]', grid).forEach(el => {
      if (secSeen.has(el)) return;
      secSeen.add(el);
      secObs.observe(el);
    });
  }

  /* رسم مجمّع: أي تغيير كتير في نفس اللحظة بيتنفّذ مرة واحدة */
  let renderQueued = false;
  function scheduleRender() {
    if (renderQueued) return;
    renderQueued = true;
    setTimeout(() => { renderQueued = false; try { renderGrid(); } catch (e) {} }, 0);
  }

  T.onSection = () => { scheduleRender(); };

  let inRender = false;
  function renderGrid() {
    if (inRender) return;
    inRender = true;
    try { return renderGridInner(); } finally { inRender = false; }
  }
  /* الأدوات اللي اتقفلت في أداة أم (intools-merge.js) مش بتتعرض ككارت لوحدها */
  function isMerged(id) {
    const M = window.WARSHA_MERGED;
    if (!M) return false;
    for (const k in M) { if (M[k] && M[k].ids && M[k].ids.indexOf(id) >= 0) return true; }
    return false;
  }

  function renderGridInner() {
    const q = (searchInput && searchInput.value || '').trim().toLowerCase();
    const cats = T.CATS;
    const S = window.WarshaSections;
    let html = '';
    for (const key of Object.keys(cats)) {
      const meta = secOf(key);
      const loaded = secLoaded(key);
      const all = T.TOOLS.filter(t => t.cat === key && !t.hidden && !isMerged(t.id));
      const items = all.filter(t => !q || hay(t).includes(q)).sort((a, b) => (a.pin ? 0 : 1) - (b.pin ? 0 : 1));
      const count = loaded || !meta ? items.length : meta.count;
      if (!loaded && !q) {
        html += `<div class="itw-cat" data-sec="${esc(key)}">${esc(cats[key].ico)} ${esc(cats[key].ar)} — ${nf(count)} <span style="opacity:.55;font-size:.7rem">· بيتحمّل لمّا توصل له</span></div>` +
          `<div class="itw-grid" data-skel="${esc(key)}"><div class="itw-skel">…</div></div>`;
        continue;
      }
      if (!items.length) continue;
      html += `<div class="itw-cat">${esc(cats[key].ico)} ${esc(cats[key].ar)} — ${nf(items.length)}</div><div class="itw-grid">`;
      for (const t of items) {
        const modes = toolModes(t);
        const online = isOnline(t);
        const tag = modes.length > 1 ? `<span class="itw-tag ai">${modes.includes('ai') ? 'عادي + ذكي' : 'عادي + تلقائي'}</span>` : (modes[0] === 'ai' ? (online ? '<span class="itw-tag ai">بيشتغل أونلاين</span>' : '<span class="itw-tag ai">محتاج موديل AI</span>') : '<span class="itw-tag">جوّه ورشة</span>');
        html += `<button class="itw-card" data-t="${t.id}"><i>${esc(t.ico || '•')}</i>${tag}<b>${esc(t.ar)}</b><span>${esc(t.d)}</span></button>`;
      }
      html += '</div>';
    }
    if (!html) html = '<p style="opacity:.6;font-size:.85rem">مفيش أداة بالاسم ده.</p>';
    // نحافظ على مكان السكرول — إعادة الرسم كانت بترجّعه لفوق فما بتحمّلش الأقسام اللي تحت
    const listEl = document.getElementById('itwList');
    const keepTop = listEl ? listEl.scrollTop : 0;
    const wrapTop = wrap ? wrap.scrollTop : 0;
    grid.innerHTML = html;
    if (listEl && keepTop) listEl.scrollTop = keepTop;
    if (wrap && wrapTop) wrap.scrollTop = wrapTop;
    $$('.itw-card', grid).forEach(b => b.onclick = () => openTool(b.dataset.t));
    paintCounts();
    watchSections();
  }

  /* الأدوات اللي بتشتغل على خدمة مجانية أونلاين — مش موديل بيتنزّل */
  function isOnline(t) {
    return !!(t && (t.online === true || t.cat === 'gen'));
  }

  function open() {
    if (!wrap) build();
    wrap.classList.add('on');
    document.body.style.overflow = 'hidden';
    if (toolView) { toolView.classList.remove('on'); $('#itwList', wrap).style.display = ''; }
  }
  function close() {
    if (!wrap) return;
    wrap.classList.remove('on');
    document.body.style.overflow = '';
  }

  /* ---------------- صفحة الأداة ---------------- */
  function openTool(id) {
    const t = T.TOOLS.find(x => x.id === id);
    if (!t) return;
    state.tool = t; state.files = {}; state.opts = {}; state.rect = null; state.out = null;
    state.mode = (t.modes && t.modes[0]) || 'normal';
    (t.inputs || []).forEach(i => { if (i.val != null) state.opts[i.k] = i.val; });
    $('#itwList', wrap).style.display = 'none';
    toolView.classList.add('on');
    renderTool();
    wrap.scrollTop = 0;
  }

  function renderTool() {
    const t = state.tool;
    const modes = toolModes(t);
    let html = `<button class="itw-back" id="itwBack">‹ كل الأدوات</button>
      <div class="itw-hd"><h3>${esc(t.ico || '')} ${esc(t.ar)}</h3></div>
      <div class="itw-d">${esc(t.d)}</div>`;

    if (modes.length > 1) {
      html += `<div class="itw-modes">` + modes.map(m => `
        <button class="itw-mode${state.mode === m ? ' on' : ''}" data-mode="${m}">
          <b>${m === 'ai' ? 'ذكي (موديل)' : m === 'auto' ? 'تلقائي (بيقرر لوحده)' : 'عادي (يدوي)'}</b>
          <span>${m === 'ai' ? 'أدق — أول مرة بينزّل الموديل' : m === 'auto' ? 'بيقيس الملف ويختار الإعداد — مش موديل' : 'إنت اللي بتظبط كل إعداد'}</span>
        </button>`).join('') + `</div>`;
      if (state.mode === 'auto' && t.autoWhy) html += `<div class="itw-note">${esc(t.autoWhy)}</div>`;
    } else if (modes[0] === 'ai') {
      if (isOnline(t)) {
        html += `<div class="itw-note"><b>بيشتغل أونلاين</b> — خدمة مجانية على النت، محتاجة اتصال بس: مفيش تحميل، مفيش حساب، ومفيش مفتاح. بيشتغل من أول مرة. لما الخدمة تكون مزحومة ممكن ياخد من ثواني لعشرات الثواني، والتوليد الثقيل (زي الترميم) ممكن يوصل دقيقتين.</div>`;
      } else {
        html += `<div class="itw-note"><b>محتاج موديل AI</b> — بيشتغل لما الموديل يبقى متاح (أول مرة بينزّله وبعدها بيشتغل أوفلاين). ${esc(t.why || 'مفيش نسخة بدون موديل بتعمل نفس الشغل بجد.')}</div>`;
      }
    } else {
      html += `<div class="itw-note">وضع عادي بس — ${esc(t.why || 'مفيش موديل في المتصفح بيعمل الحاجة دي بجد، فمفيش زرار ذكي وهمي.')}</div>`;
    }

    if (state.mode === 'ai' && t.ai && T.AI && T.AI.MODELS[t.ai.model]) {
      const m = T.AI.MODELS[t.ai.model];
      html += `<div class="itw-note">الموديل: <b>${esc(m.name)}</b> · الحجم <b>${esc(m.ar)}</b> · أول مرة بس بينزّل، وبعدها بيتخزن ويشتغل أوفلاين.</div>`;
    }
    if (t.hint) html += `<div class="itw-hint">${esc(t.hint)}</div>`;

    html += `<div id="itwFields"></div>
      <button class="itw-run" id="itwRun">شغّل الأداة</button>
      <div class="itw-prog" id="itwProg"><i></i></div>
      <div class="itw-pnote" id="itwPNote"></div>
      <div class="itw-err" id="itwErr"></div>
      <div class="itw-out" id="itwOut"></div>`;
    toolView.innerHTML = html;
    $('#itwBack', toolView).onclick = () => { toolView.classList.remove('on'); $('#itwList', wrap).style.display = ''; };
    $$('.itw-mode', toolView).forEach(b => b.onclick = () => { state.mode = b.dataset.mode; renderTool(); });
    $('#itwRun', toolView).onclick = doRun;
    renderFields();
  }

  /* سطر ملاحظة جوه الكارت: بيقول الحقيقة عن الإعداد قبل ما تشغّل (مثلاً: المصدر أصغر من المقاس المطلوب) */
  async function refreshNotes() {
    const t = state.tool;
    if (!t) return;
    for (const inp of (t.inputs || [])) {
      if (inp.t !== 'note' || typeof inp.dyn !== 'function') continue;
      const el = document.getElementById('itwNote_' + inp.k);
      if (!el) continue;
      try {
        const txt = await inp.dyn(state.files, state.opts);
        if (txt != null) el.innerHTML = txt;
      } catch (e) {}
    }
  }

  function renderFields() {
    const t = state.tool;
    const box = $('#itwFields', toolView);
    box.innerHTML = '';
    for (const inp of (t.inputs || [])) {
      const f = document.createElement('div');
      f.className = 'itw-field';
      const lab = `<label>${esc(inp.label || inp.k)}</label>`;
      if (inp.t === 'note') {
        f.innerHTML = `<div class="itw-note" id="itwNote_${esc(inp.k)}">${esc(inp.text || '')}</div>`;
        box.appendChild(f);
        continue;
      }
      if (inp.t === 'textarea') {
        f.innerHTML = lab + `<textarea rows="7" placeholder="${esc(inp.ph || '')}" style="width:100%;padding:9px 10px;border-radius:10px;border:1px solid var(--line,#2a3358);background:rgba(255,255,255,.04);color:inherit;font:inherit">${esc(state.opts[inp.k] || '')}</textarea>`;
        const el = f.querySelector('textarea');
        el.oninput = () => { state.opts[inp.k] = el.value; };
        box.appendChild(f);
        continue;
      }
      if (inp.t === 'image' || inp.t === 'video' || inp.t === 'audio' || inp.t === 'images' || inp.t === 'audioFiles' || inp.t === 'videos' || inp.t === 'textfile' || inp.t === 'file') {
        const multi = inp.t === 'images' || inp.t === 'audioFiles' || inp.t === 'videos';
        const acc = inp.t === 'image' || inp.t === 'images' ? 'image/*' : inp.t === 'video' || inp.t === 'videos' ? 'video/*' : inp.t === 'audio' || inp.t === 'audioFiles' ? 'audio/*,video/*' : inp.t === 'file' ? (inp.accept || 'application/pdf,.pdf') : '.srt,text/plain,application/json,.csv,.txt';
        const cur = state.files[inp.k];
        const label = cur ? (multi ? cur.map(x => x.name).join(' · ') : cur.name) : 'اختار ملف' + (multi ? ' (تقدر تختار أكتر من واحد)' : '');
        f.innerHTML = lab + `<label class="itw-drop${cur ? ' has' : ''}"><input type="file" hidden ${multi ? 'multiple' : ''} accept="${acc}"><span>${esc(label)}</span></label>`;
        const fi = f.querySelector('input');
        fi.onchange = async () => {
          const files = [...fi.files];
          if (!files.length) return;
          state.files[inp.k] = multi ? files : files[0];
          renderFields();
          if (inp.t === 'image' && t.inputs.some(x => x.t === 'region')) await prepareRegion(state.files[inp.k]);
          if (inp.t === 'video' && t.inputs.some(x => x.t === 'regionVideo')) await prepareRegionVideo(state.files[inp.k]);
        };
      } else if (inp.t === 'select') {
        f.innerHTML = lab + `<select>${(inp.opts || []).map(([v, l]) => `<option value="${esc(v)}"${String(state.opts[inp.k]) === String(v) ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
        f.querySelector('select').onchange = e => { state.opts[inp.k] = e.target.value; refreshNotes(); };
      } else if (inp.t === 'range') {
        f.innerHTML = lab.replace('</label>', ` — <b>${esc(state.opts[inp.k] != null ? state.opts[inp.k] : inp.val)}</b></label>`) +
          `<input type="range" min="${inp.min}" max="${inp.max}" step="${inp.step || 1}" value="${state.opts[inp.k] != null ? state.opts[inp.k] : inp.val}">`;
        const r = f.querySelector('input');
        r.oninput = () => { state.opts[inp.k] = r.value; const b = f.querySelector('b'); if (b) b.textContent = r.value; };
      } else if (inp.t === 'number') {
        f.innerHTML = lab + `<input type="number" min="${inp.min != null ? inp.min : ''}" max="${inp.max != null ? inp.max : ''}" step="${inp.step || 1}" value="${state.opts[inp.k] != null ? state.opts[inp.k] : (inp.val != null ? inp.val : 0)}">`;
        const el = f.querySelector('input');
        el.oninput = () => { state.opts[inp.k] = el.value; };
      } else if (inp.t === 'text') {
        f.innerHTML = lab + `<input type="text" value="${esc(state.opts[inp.k] || '')}" placeholder="${esc(inp.ph || '')}">`;
        const el = f.querySelector('input');
        el.oninput = () => { state.opts[inp.k] = el.value; };
      } else if (inp.t === 'color') {
        f.innerHTML = lab + `<input type="color" value="${esc(state.opts[inp.k] || inp.val || '#ffffff')}">`;
        const el = f.querySelector('input');
        el.oninput = () => { state.opts[inp.k] = el.value; };
      } else if (inp.t === 'crop') {
        const c = state.opts[inp.k] || { x: 0, y: 0, w: 1, h: 1 };
        f.innerHTML = lab + `<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">
          <input type="number" step="0.01" min="0" max="1" value="${c.x}" data-k="x" title="من الشمال">
          <input type="number" step="0.01" min="0" max="1" value="${c.y}" data-k="y" title="من فوق">
          <input type="number" step="0.01" min="0" max="1" value="${c.w}" data-k="w" title="العرض">
          <input type="number" step="0.01" min="0" max="1" value="${c.h}" data-k="h" title="الارتفاع">
        </div><div style="font-size:.66rem;opacity:.55;margin-top:4px">من الشمال · من فوق · العرض · الارتفاع (٠ لـ١)</div>`;
        state.opts[inp.k] = c;
        $$('input', f).forEach(el => el.oninput = () => {
          state.opts[inp.k] = state.opts[inp.k] || { x: 0, y: 0, w: 1, h: 1 };
          state.opts[inp.k][el.dataset.k] = +el.value;
        });
      } else if (inp.t === 'region' || inp.t === 'regionVideo') {
        f.innerHTML = lab + `<div class="itw-region" id="itwRegion"><canvas id="itwRegionCanvas" width="320" height="180"></canvas><div class="sel" style="display:none"></div></div>
          <div style="font-size:.68rem;opacity:.6;margin-top:5px" id="itwRegionInfo">ارفع الملف الأول، وبعدين اسحب مربع على العلامة.</div>`;
        f.dataset.region = inp.k;
      }
      box.appendChild(f);
    }
    // أداة شيل العلامة: نجهّز منطقة السحب لو فيه ملف
    const regionField = box.querySelector('[data-region]');
    if (regionField) {
      const src = state.regionImg;
      const cv = $('#itwRegionCanvas', regionField);
      const sel = $('.sel', regionField);
      if (src && cv) {
        const maxW = Math.min(720, wrap.clientWidth - 60);
        const s = Math.min(1, maxW / src.width);
        cv.width = Math.round(src.width * s);
        cv.height = Math.round(src.height * s);
        cv.getContext('2d').drawImage(src, 0, 0, cv.width, cv.height);
        drawSel(cv, sel);
        attachDrag(cv, sel, regionField.dataset.region);
      }
    }
    refreshNotes();
  }

  function drawSel(cv, sel) {
    const r = state.rect || { x: 0.6, y: 0.8, w: 0.3, h: 0.15 };
    sel.style.display = 'block';
    sel.style.left = (r.x * cv.width) + 'px';
    sel.style.top = (r.y * cv.height) + 'px';
    sel.style.width = (r.w * cv.width) + 'px';
    sel.style.height = (r.h * cv.height) + 'px';
    const info = document.getElementById('itwRegionInfo');
    if (info) info.textContent = `المنطقة: ${(r.w * 100).toFixed(0)}% × ${(r.h * 100).toFixed(0)}% عند (${(r.x * 100).toFixed(0)}%, ${(r.y * 100).toFixed(0)}%) — اسحب تاني عشان تغيّرها.`;
  }

  function attachDrag(cv, sel, key) {
    let start = null;
    const pos = e => {
      const rect = cv.getBoundingClientRect();
      const px = (e.touches ? e.touches[0].clientX : e.clientX) - rect.left;
      const py = (e.touches ? e.touches[0].clientY : e.clientY) - rect.top;
      return { x: Math.max(0, Math.min(1, px / rect.width)), y: Math.max(0, Math.min(1, py / rect.height)) };
    };
    const down = e => { e.preventDefault(); start = pos(e); };
    const move = e => {
      if (!start) return;
      e.preventDefault();
      const p = pos(e);
      const r = { x: Math.min(start.x, p.x), y: Math.min(start.y, p.y), w: Math.abs(p.x - start.x), h: Math.abs(p.y - start.y) };
      if (r.w < 0.01 || r.h < 0.01) return;
      state.rect = r; state.opts[key] = r;
      drawSel(cv, sel);
    };
    const up = e => { if (start) { start = null; } };
    cv.addEventListener('mousedown', down); cv.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
    cv.addEventListener('touchstart', down, { passive: false });
    cv.addEventListener('touchmove', move, { passive: false });
    cv.addEventListener('touchend', up);
  }

  async function prepareRegion(file) {
    try {
      const bm = await createImageBitmap(file);
      const c = document.createElement('canvas');
      c.width = bm.width; c.height = bm.height;
      c.getContext('2d').drawImage(bm, 0, 0);
      state.regionImg = c;
      state.rect = state.rect || { x: 0.6, y: 0.8, w: 0.3, h: 0.15 };
      renderFields();
    } catch (e) {}
  }
  async function prepareRegionVideo(file) {
    try {
      const v = await T.helpers.videoEl(file);
      await T.helpers.seek(v, Math.min(0.5, (v.duration || 1) * 0.2));
      const c = document.createElement('canvas');
      c.width = v.videoWidth; c.height = v.videoHeight;
      c.getContext('2d').drawImage(v, 0, 0);
      URL.revokeObjectURL(v.src);
      state.regionImg = c;
      state.rect = state.rect || { x: 0.7, y: 0.85, w: 0.25, h: 0.12 };
      renderFields();
    } catch (e) {}
  }

  async function doRun() {
    const t = state.tool;
    const btn = $('#itwRun', toolView);
    const prog = $('#itwProg', toolView);
    const bar = prog.querySelector('i');
    const note = $('#itwPNote', toolView);
    const err = $('#itwErr', toolView);
    const out = $('#itwOut', toolView);
    err.classList.remove('on'); out.classList.remove('on'); out.innerHTML = '';
    // تحقق من الملفات المطلوبة
    for (const inp of (t.inputs || [])) {
      const isFile = ['image', 'video', 'audio', 'images', 'audioFiles', 'videos', 'textfile'].includes(inp.t);
      if (isFile && !inp.optional && !state.files[inp.k]) {
        err.textContent = 'ناقص: ' + (inp.label || inp.k);
        err.classList.add('on');
        return;
      }
    }
    if (t.inputs.some(i => i.t === 'region' || i.t === 'regionVideo')) {
      const rk = t.inputs.find(i => i.t === 'region' || i.t === 'regionVideo').k;
      if (!state.opts[rk]) state.opts[rk] = state.rect || { x: 0.6, y: 0.8, w: 0.3, h: 0.15 };
      else state.opts[rk] = state.rect || state.opts[rk];
    }
    btn.disabled = true;
    prog.classList.add('on');
    bar.style.width = '2%';
    note.textContent = 'بدأنا…';
    try {
      const res = await T.run(t.id, {
        files: state.files, opts: state.opts, mode: state.mode,
        onProgress: (p, n) => { bar.style.width = Math.round(p * 100) + '%'; note.textContent = n || ''; }
      });
      bar.style.width = '100%';
      note.textContent = 'خلص — ' + (res.ms / 1000).toFixed(1) + ' ثانية';
      state.out = res;
      showOut(res);
    } catch (e) {
      bar.style.width = '0';
      note.textContent = '';
      err.textContent = 'مش عارف أكمّلها: ' + (e && e.message ? e.message : e);
      err.classList.add('on');
    } finally {
      btn.disabled = false;
    }
  }

  function showOut(res) {
    const out = $('#itwOut', toolView);
    const url = URL.createObjectURL(res.blob);
    const type = res.blob.type || '';
    let body = '';
    if (type.startsWith('image/')) body = `<div class="box"><img src="${url}" alt=""></div>`;
    else if (type.startsWith('video/')) body = `<div class="box"><video src="${url}" controls playsinline></video></div>`;
    else if (type.startsWith('audio/')) body = `<div class="box"><audio src="${url}" controls></audio></div>`;
    else if (type.startsWith('text/')) {
      body = `<div class="box"><pre id="itwText">جاري التحميل…</pre></div>`;
    } else body = `<div class="box" style="padding:16px">ملف جاهز: ${esc(res.name)}</div>`;
    const info = res.info || {};
    const rows = Object.keys(info).filter(k => info[k] != null && typeof info[k] !== 'object').map(k => {
      let v = info[k];
      if (/bytes|size/i.test(k) && typeof v === 'number') v = bytes(v);
      if (/dur/i.test(k) && typeof v === 'number') v = v.toFixed(2) + ' ث';
      if (typeof v === 'number') v = Math.round(v * 100) / 100;
      return `<div><b>${esc(k)}</b><span>${esc(v)}</span></div>`;
    }).join('');
    out.innerHTML = body + `<div style="text-align:center"><a class="itw-dl" href="${url}" download="${esc(res.name)}">نزّل الملف — ${bytes(res.blob.size)}</a></div>
      <div class="itw-info">${rows}<div><b>الوضع</b><span>${res.mode === 'ai' ? 'ذكي (موديل)' : res.mode === 'auto' ? 'تلقائي' : 'عادي'}</span></div>${info.auto ? `<div style="grid-column:1/-1"><b>قرار الوضع التلقائي</b><span>${esc(info.auto)}</span></div>` : ''}<div><b>الوقت</b><span>${(res.ms / 1000).toFixed(1)} ث</span></div></div>`;
    out.classList.add('on');
    if (type.startsWith('text/')) {
      res.blob.text().then(txt => { const el = $('#itwText', out); if (el) el.textContent = txt.slice(0, 20000); });
    }
    out.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  T.open = open;
  T.close = close;
  T.openTool = id => { open(); openTool(id); };
  T.counts = () => ({
    tools: T.TOOLS.filter(t => !t.hidden && !isMerged(t.id)).length,
    allRegistered: T.TOOLS.length,
    twoModes: T.TOOLS.filter(t => (t.modes || []).length > 1).length,
    aiOnly: T.TOOLS.filter(t => (t.modes || []).length === 1 && t.modes[0] === 'ai').length,
    normalOnly: T.TOOLS.filter(t => (t.modes || ['normal']).length === 1 && (t.modes || ['normal'])[0] === 'normal').length
  });

  const boot = () => { try { build(); } catch (e) { if (window.__warshaErr) window.__warshaErr('intools ui: ' + e.message); } };
  if (document.readyState !== 'loading') boot(); else document.addEventListener('DOMContentLoaded', boot);
})();
