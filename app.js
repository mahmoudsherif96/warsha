/* ============ ورشة — app ============ */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* أي خطأ حقيقي بيظهر في شريط فوق — عشان الفحص يبان فيه كل حاجة بدل ما يختفي في الكونسول */
const errBar = document.getElementById('errBar');
window.__warshaErr = function (msg) {
  if (!errBar || /ResizeObserver|Script error/i.test(msg)) return;
  errBar.classList.add('on');
  errBar.textContent = '⚠ ' + msg;
  errBar.dataset.count = (+errBar.dataset.count || 0) + 1;
};
if (errBar) errBar.onclick = () => { errBar.classList.remove('on'); errBar.textContent = ''; };
window.addEventListener('error', e => window.__warshaErr((e.message || 'خطأ') + '  @' + String(e.filename || '').split('/').pop() + ':' + (e.lineno || 0)));
window.addEventListener('unhandledrejection', e => {
  const r = e.reason || {};
  window.__warshaErr('promise: ' + (r.message || r || 'مرفوض'));
});

const SECS = [
  { id: 'image-gen', ar: 'توليد صور', ico: '✦', d: 'موديلات بتعمل صورة من وصف نصي' },
  { id: 'video-gen', ar: 'توليد فيديو', ico: '▶', d: 'فيديو من نص أو من صورة' },
  { id: 'video-edit', ar: 'مونتاج', ico: '✂', d: 'قص، دمج، كابشن، تصدير' },
  { id: 'chroma', ar: 'كروما وخلفية', ico: '▣', d: 'إزالة الخلفية والكروما الخضرا' },
  { id: 'image-edit', ar: 'تعديل صور', ico: '◐', d: 'إزالة خلفية، تنظيف، تعديل' },
  { id: 'upscale', ar: 'رفع جودة', ico: '⤢', d: 'تكبير وتحسين الدقة' },
  { id: 'audio', ar: 'صوت', ico: '♪', d: 'تعليق صوتي، موسيقى، فصل مسارات' },
  { id: 'transcribe', ar: 'تفريغ وكابشن', ico: '❝', d: 'كلام لنص، كابشن عربي، ترجمة' },
  { id: 'design', ar: 'تصميم', ico: '◈', d: 'قوالب، فيكتور، هوية، سوشيال' },
  { id: 'animation', ar: 'أنيميشن', ico: '◉', d: 'أفاتار، موشن، ثري دي' },
  { id: 'stock', ar: 'صور وفيديو مجانية', ico: '▦', d: 'مكتبات مجانية جاهزة' },
  { id: 'script', ar: 'كتابة وسكربت', ico: '✎', d: 'سكربت وأفكار ومحتوى' },
  { id: 'social', ar: 'سوشيال', ico: '◎', d: 'جدولة ونشر وبوستات' },
  { id: '3d', ar: 'ثري دي', ico: '⬢', d: 'موديلات ومشاهد ثلاثية الأبعاد' },
  { id: 'avatar', ar: 'أفاتار', ico: '☺', d: 'شخصيات رقمية ناطقة' },
];

const ROOM_SECS = SECS.map(s => s.id);

const SYN = {
  'صور': 'image photo picture', 'صورة': 'image photo', 'فيديو': 'video', 'مونتاج': 'edit editing editor cut',
  'قص': 'trim cut editing', 'دمج': 'merge join concat', 'صوت': 'audio sound voice music', 'تعليق': 'voice tts speech',
  'موسيقى': 'music song audio', 'خلفية': 'background remove bg', 'ازالة': 'remove remov cleanup', 'إزالة': 'remove remov cleanup',
  'جودة': 'upscal enhance resolution quality', 'رفع': 'upscal enhance', 'تصميم': 'design graphic ui', 'أنيميشن': 'animation animat motion',
  'انيميشن': 'animation animat motion', 'كروما': 'chroma green screen key', 'كابشن': 'caption subtitle transcript',
  'ترجمة': 'translat subtitle', 'ضغط': 'compress', 'تحويل': 'convert format', 'قالب': 'template', 'قوالب': 'template',
  'فلتر': 'filter preset lut', 'فلاتر': 'filter preset', 'تنقل': 'transition', 'تنقلات': 'transition', 'ايفكت': 'effect',
  'إيفكت': 'effect effects', 'أفاتار': 'avatar talking head', 'افاتار': 'avatar', 'ثري': '3d', 'ثلاثي': '3d',
  'ستيكر': 'sticker', 'نص': 'text title caption', 'هوية': 'brand logo identity', 'لوجو': 'logo', 'شعار': 'logo',
  'فيكتور': 'vector svg', 'ايقونات': 'icon icons', 'أيقونات': 'icon icons', 'خطوط': 'font typography',
  'مجاني': 'free open', 'توليد': 'generat', 'ذكاء': 'ai', 'ازالة خلفية': 'background remove',
  'تفريغ': 'transcribe transcript whisper subtitle', 'خضرا': 'green screen chroma', 'خضراء': 'green screen chroma',
  'سبتايتل': 'subtitle caption srt', 'سابتايتل': 'subtitle caption', 'كلام': 'speech transcript voice',
};

let CAT = [], FEATS = [], curSec = null, lastImage = null;
function pushCounts() {
  if (!window.WarshaRoom || !window.WarshaRoom.setCounts) return;
  const m = {};
  SECS.forEach(s => { m[s.id] = CAT.filter(t => t.sec === s.id).length; });
  window.WarshaRoom.setCounts(m);
}

/* ---------- boot ---------- */
(function dust() {
  const box = $('#bootDust');
  for (let i = 0; i < 34; i++) {
    const s = document.createElement('i');
    s.style.left = Math.random() * 100 + '%';
    s.style.bottom = -10 + Math.random() * 40 + '%';
    s.style.animationDuration = 12 + Math.random() * 16 + 's';
    s.style.animationDelay = -Math.random() * 20 + 's';
    s.style.opacity = 0.2 + Math.random() * 0.6;
    box.appendChild(s);
  }
})();

const INTRO_SEEN = (() => { try { return sessionStorage.getItem('warsha.intro.v1') === '1'; } catch (e) { return false; } })();
const enter = (fast) => {
  $('#boot').classList.add('gone');
  $('#app').classList.add('on');
  $('#app').setAttribute('aria-hidden', 'false');
  if (window.WarshaRoom && window.WarshaRoom.ok) window.WarshaRoom.enter(fast === true);
  try { sessionStorage.setItem('warsha.intro.v1', '1'); } catch (e) {}
  setTimeout(() => { $('#boot').style.display = 'none'; }, 1200);
};
$('#enterBtn').addEventListener('click', () => enter(true));
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && !$('#boot').classList.contains('gone')) enter(true);
  if (e.key === '/' && document.activeElement !== $('#search')) { e.preventDefault(); $('#search').focus(); }
  if (e.key === 'Escape') { closeDrawer(); closePanel(); closeFeats(); }
});

/* دخول فوري: الشبكة المسطحة هي أول حاجة بتترسم. مفيش مشهد ولا انتظار ولا حركة. */
try { renderFallback(); } catch (e) {}
try { enter(true); } catch (e) {}

document.addEventListener('mousemove', e => {
  document.documentElement.style.setProperty('--mx', e.clientX + 'px');
  document.documentElement.style.setProperty('--my', e.clientY + 'px');
});

/* ---------- الثيم: أبيض / أسود ---------- */
(function theme() {
  const KEY = 'warsha.theme.v1';
  const root = document.documentElement;
  const btn = document.getElementById('themeBtn');
  const meta = document.querySelector('meta[name="theme-color"]');
  function paint(t) {
    root.setAttribute('data-theme', t);
    if (meta) meta.setAttribute('content', t === 'dark' ? '#0a0e22' : '#FBFBF9');
    try { window.dispatchEvent(new CustomEvent('warsha:theme', { detail: t })); } catch (e) {}
    if (btn) {
      btn.setAttribute('aria-pressed', t === 'dark' ? 'true' : 'false');
      btn.innerHTML = t === 'dark' ? '<i>☾</i><span>أسود</span>' : '<i>☀</i><span>أبيض</span>';
      btn.title = t === 'dark' ? 'بدّل للفاتح' : 'بدّل للغامق';
    }
  }
  paint(root.getAttribute('data-theme') === 'light' ? 'light' : 'dark');
  if (btn) btn.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    paint(next);
    try { localStorage.setItem(KEY, next); } catch (e) {}
  });
  if (window.matchMedia) {
    try {
      matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
        let saved = null;
        try { saved = localStorage.getItem(KEY); } catch (err) {}
        if (!saved) paint(e.matches ? 'dark' : 'light');
      });
    } catch (e) {}
  }
})();

/* ---------- load ---------- */
async function loadData() {
  try {
    /* no-store: من غير كاش المتصفح، عشان الكتالوج الجديد يوصل فورًا */
    CAT = await (await fetch('catalog.json?v=21', { cache: 'no-store' })).json();
  } catch (e) { CAT = []; }
  pushCounts();
  try {
    const r = await fetch('features.json?v=18', { cache: 'no-store' });
    FEATS = r.ok ? await r.json() : [];
  } catch (e) { FEATS = []; }
  CAT = CAT.filter(t => t && t.name && t.url && !/[|\u201c\u201d"]/.test(t.name));
  $('#bootCount').textContent = CAT.length.toLocaleString('ar-EG');
  renderStats();
  if (!FEATS.length) $('#featBtn').style.display = 'none';
  renderRail();
  renderHome();
}

/* ---------- عدّادات الهيدر (من الملف نفسه) ---------- */
function renderStats() {
  const box = $('#stats');
  if (!box) return;
  const n = x => x.toLocaleString('ar-EG');
  const total = CAT.length;
  const noAcct = CAT.filter(t => t.acct === 'none').length;
  const open = CAT.filter(t => t.mode === 'open').length;
  const quota = CAT.filter(t => t.mode === 'quota').length;
  box.innerHTML =
    `<span class="stat"><b>${n(total)}</b><i>أداة</i></span>` +
    `<span class="stat"><b>${n(noAcct)}</b><i>بدون حساب</i></span>` +
    `<span class="stat"><b>${n(open)}</b><i>بلا حدود</i></span>` +
    `<span class="stat"><b>${n(quota)}</b><i>برصيد مجاني</i></span>`;
}

/* ---------- rail ---------- */
function renderRail() {
  const rail = $('#rail');
  rail.innerHTML = '';
  const home = document.createElement('button');
  home.className = 'on';
  home.innerHTML = '<span>الورشة</span><small>الكل</small>';
  home.onclick = () => { setActive(home); curSec = null; renderHome(); };
  rail.appendChild(home);
  SECS.forEach(s => {
    const n = CAT.filter(t => t.sec === s.id).length;
    const b = document.createElement('button');
    b.innerHTML = `<span>${s.ar}</span><small>${n}</small>`;
    b.onclick = () => pickSection(s, b);
    rail.appendChild(b);
  });
  const tpl = document.createElement('button');
  tpl.innerHTML = '<span>قوالب فيديو</span><small>▤</small>';
  tpl.style.cssText = 'margin-top:10px;border:1px solid rgba(201,162,92,.45);background:linear-gradient(180deg,rgba(201,162,92,.16),rgba(201,162,92,.03));color:#f2dfb4';
  tpl.onclick = () => { location.href = 'templates.html'; };
  rail.appendChild(tpl);
}
function setActive(btn) {
  $$('#rail button').forEach(b => b.classList.remove('on'));
  btn.classList.add('on');
}

/* ---------- wall ---------- */
function pickSection(s, btn) {
  if (btn) setActive(btn);
  curSec = s.id;
  $('#secPanel').classList.remove('on');
  if (window.WarshaRoom && window.WarshaRoom.ok && ROOM_SECS.includes(s.id)) {
    window.WarshaRoom.select(s.id);
    setTimeout(() => { if (curSec === s.id && !$('#secPanel').classList.contains('on')) openSection(s); }, 1700);
  } else { openSection(s); }
}

function openSection(s, list, inapp) {
  $('#secTitle').textContent = s.ar;
  const items = list || CAT.filter(t => t.sec === s.id);
  const extra = inapp || [];
  $('#secCount').textContent = (items.length + extra.length) + ' أداة';
  renderSec(s, items, extra);
  $('#secPanel').classList.add('on');
  $('#secPanel').setAttribute('aria-hidden', 'false');
}

window.Warsha = {
  onSection(id) { const s = SECS.find(x => x.id === id); if (s) openSection(s); },
  onGroup(id) { const g = GROUPS.find(x => x.id === id); if (g) openGroup(g); },
  onBack() { closeSection(); }
};

function closeSection() {
  $('#secPanel').classList.remove('on');
  $('#secPanel').setAttribute('aria-hidden', 'true');
  curSec = null;
  setActive($$('#rail button')[0]);
}

/* كروت HTML عادية لو الـ3D/الـCDN مش متاح — الورشة بتفضل شغالة بأي حال */

/* ================= الأقسام الستة في الرئيسية =================
   كارت واحد لكل قسم، وكل كارت بيفتح أدواته هو بس. القوالب ليها مدخلها لوحدها.
   الأدوات الداخلية (جوّه ورشة) بتيجي الأول، وبعدها اللي بتفتح موقع برّه. */
const GROUPS = [
  { id: 'image', ar: 'صور', ico: '✦', secs: ['image-gen', 'image-edit', 'upscale', 'chroma', 'avatar', 'stock'],
    inapp: ['image'], inappIds: ['gen-image', 'gen-upscale', 'gen-rmbg', 'gen-inpaint', 'gen-restore'],
    d: 'توليد · تعديل · تفريغ · رفع جودة · كروما · أفاتار' },
  { id: 'video', ar: 'فيديو', ico: '▶', secs: ['video-gen'], inapp: ['video'],
    d: 'توليد فيديو من نص أو صورة · ضغط وتحويل' },
  { id: 'edit', ar: 'مونتاج', ico: '✂', secs: ['video-edit', 'transcribe', 'script'], inapp: ['text', 'editing'],
    d: 'قص ودمج · كابشن وتفريغ · سكربت' },
  { id: 'motion', ar: 'موشن جرافيك', ico: '◈', secs: ['design', 'animation', 'social'],
    inapp: ['motion'], d: 'تصميم · موشن · سوشيال' },
  { id: 'anim', ar: 'أنيميشن', ico: '◉', secs: ['3d'], inapp: ['anim'],
    d: 'ثري دي · رندر ومشاهد' },
  { id: 'audio', ar: 'صوت', ico: '♪', secs: ['audio'], inapp: ['audio'], inappIds: ['gen-tts', 'gen-denoise'],
    d: 'نطق · تنقية · مؤثرات · موسيقى' }
];
/* قسم الرئيسية ← مفتاح خريطة الأقسام (التحميل الكسول) */
const SECKEY = { image: 'image', video: 'video', edit: 'editing', motion: 'motion', anim: 'anim', audio: 'audio' };
function secMap(key) {
  const S = window.WarshaSections;
  return (S && S.sections && S.sections[key]) ? S : null;
}
function groupTools(g) {
  const ext = CAT.filter(t => g.secs.indexOf(t.sec) >= 0);
  const ids = g.inappIds || [];
  const inapp = (window.WarshaInTools && window.WarshaInTools.TOOLS)
    ? window.WarshaInTools.TOOLS.filter(t => g.inapp.indexOf(t.cat) >= 0 || ids.indexOf(t.id) >= 0).sort((a, b) => (a.pin ? 0 : 1) - (b.pin ? 0 : 1)) : [];
  /* لو القسم لسه ماتحمّلش، العدد من الخريطة — عشان الكارت يبان صح من أول فتحة */
  const S = secMap(SECKEY[g.id]);
  const inappCount = (S && !S.isLoaded(SECKEY[g.id])) ? S.sections[SECKEY[g.id]].count : inapp.length;
  return { ext: ext, inapp: inapp, inappCount: inappCount, total: ext.length + inappCount };
}
function openGroup(g) {
  const S = secMap(SECKEY[g.id]);
  if (S && !S.isLoaded(SECKEY[g.id])) {
    /* القسم بيتحمّل أول ما يتفتح — بنعرض حالة تحميل بدل ما نعرضه ناقص */
    $('#secTitle').textContent = g.ar;
    $('#secCount').textContent = 'بيحمّل…';
    $('#secPanel').classList.add('on');
    $('#secPanel').setAttribute('aria-hidden', 'false');
    $('#wall').innerHTML = '<p class="hint">بيحمّل أدوات القسم…</p>';
    S.load(SECKEY[g.id]).then(() => openGroup(g)).catch(() => {
      $('#wall').innerHTML = '<p class="hint">مش قادر أحمّل أدوات القسم. اتأكد من النت وجرّب تحديث الصفحة.</p>';
      $('#secCount').textContent = '—';
    });
    return;
  }
  const { ext, inapp } = groupTools(g);
  $('#secTitle').textContent = g.ar;
  $('#secCount').textContent = (ext.length + inapp.length) + ' أداة';
  const wall = $('#wall');
  wall.innerHTML = '';
  /* الأول: الأدوات اللي شغالة جوّه */
  inapp.forEach(t => {
    const el = document.createElement('button');
    el.className = 'tool inapp';
    el.type = 'button';
    el.innerHTML = `<span class="goext in">⚡ جوّه ورشة</span><b>${esc(t.ar || t.name)}</b><span>${esc(t.d || '')}</span>`;
    el.onclick = () => { try { window.WarshaInTools.openTool(t.id); } catch (e) {} };
    wall.appendChild(el);
  });
  /* بعدها: اللي بتفتح موقع برّه */
  ext.forEach(t => {
    const el = document.createElement('a');
    el.className = 'tool';
    el.href = t.url; el.target = '_blank'; el.rel = 'noopener';
    el.innerHTML = `<span class="goext" aria-label="بيفتح موقع برّه">↗ بيفتح موقع برّه</span>
      <b>${esc(t.ar || t.name)}</b><span>${esc(t.ar || '')}</span>
      ${(t.tags && t.tags.length) ? `<div class="tags">${t.tags.map(x => `<span class="tag">${esc(x)}</span>`).join('')}</div>` : ''}
      <div class="badges">${modeBadge(t)}</div>
      <button class="tinfo" type="button" aria-label="تفاصيل الحد المجاني">؟</button>`;
    const info = el.querySelector('.tinfo');
    if (info) info.onclick = ev => { ev.preventDefault(); ev.stopPropagation(); openDrawer(t); };
    wall.appendChild(el);
  });
  $('#secPanel').classList.add('on');
  $('#secPanel').setAttribute('aria-hidden', 'false');
}

function renderFallback() {
  const box = $('#fallbackWall');
  if (!box) return;
  const n = x => x.toLocaleString('ar-EG');
  box.hidden = false;
  box.innerHTML = `<div class="fb-note">ستة أقسام — كل كارت بيفتح أدواته هو بس. القوالب ليها مدخلها لوحدها.</div>` +
    GROUPS.map(g => {
      const t = groupTools(g);
      const inN = t.inappCount;
      return `<button class="fb-card" data-group="${g.id}"><i>${g.ico}</i><b>${g.ar}</b>` +
        `<span>${n(t.total)} أداة${inN ? ' · ' + n(inN) + ' جوّه ورشة' : ''}</span><em>${g.d}</em></button>`;
    }).join('') +
    `<button class="fb-card tpl" data-tpl="1"><i>▤</i><b>القوالب</b><span>١٬٤٧٠ قالب جاهز</span><em>قسم مستقل — مش جوه أي قسم</em></button>`;
  box.querySelectorAll('[data-group]').forEach(b => b.onclick = () => {
    const g = GROUPS.find(x => x.id === b.dataset.group);
    if (g) openGroup(g);
  });
  const tpl = box.querySelector('[data-tpl]');
  if (tpl) tpl.onclick = () => { location.href = 'templates.html'; };
}
function hideFallback() {
  const box = $('#fallbackWall');
  if (box) { box.hidden = true; box.innerHTML = ''; }
}
window.addEventListener('warsha:ready', () => { hideFallback(); if (CAT.length) pushCounts(); });

function renderHome() {
  closeSection();
  if (window.WarshaRoom && window.WarshaRoom.ok) { hideFallback(); window.WarshaRoom.reset(); return; }
  renderFallback();
  return;
  const wall = $('#wall');
  wall.innerHTML = '';
  SECS.forEach((s, i) => {
    const n = CAT.filter(t => t.sec === s.id).length;
    const el = document.createElement('div');
    el.className = 'plaque';
    el.style.animationDelay = (i * 55) + 'ms';
    el.innerHTML = `<div class="p-num">${String(i + 1).padStart(2, '0')}</div>
      <div class="p-ico">${s.ico}</div><h3>${s.ar}</h3><p>${s.d}</p>
      <div class="badges"><span class="badge">${n} أداة</span></div>`;
    el.onclick = () => pickSection(s, $$('#rail button')[i + 1]);
    wall.appendChild(el);
  });
}

function freeBadge(f) {
  if (f === 'open') return '<span class="badge open">مفتوح المصدر</span>';
  if (f === 'free') return '<span class="badge free">مجاني</span>';
  if (f === 'freemium') return '<span class="badge free">خطة مجانية</span>';
  return '<span class="badge unk">محتاج تأكيد</span>';
}

function modeBadge(t) {
  const acct = t.acct === 'none'
    ? '<span class="badge acct">بدون حساب</span>'
    : '<span class="badge acct2">حساب مجاني</span>';
  const main = t.mode === 'open'
    ? '<span class="badge ok">مفتوح · بلا حدود</span>'
    : `<span class="badge free">رصيد مجاني · ${esc(t.lim || '')}</span>`;
  return main + acct;
}

function renderSec(s, list, inapp) {
  const wall = $('#wall');
  const items = list || CAT.filter(t => t.sec === s.id);
  const extra = inapp || [];
  wall.innerHTML = '';
  if (!items.length && !extra.length) {
    wall.innerHTML = '<p class="hint">مفيش نتايج.</p>';
    return;
  }
  extra.forEach((t, i) => {
    const el = document.createElement('button');
    el.className = 'tool inapp';
    el.type = 'button';
    el.style.animationDelay = Math.min(i * 18, 500) + 'ms';
    el.innerHTML = `<span class="goext in">⚡ جوّه ورشة</span><b>${esc(t.ar || t.name)}</b><span>${esc(t.d || '')}</span>`;
    el.onclick = () => { try { window.WarshaInTools.openTool(t.id); } catch (e) {} };
    wall.appendChild(el);
  });
  items.slice(0, 220).forEach((t, i) => {
    /* الكارت بقى لينك حقيقي: دوسة واحدة بتفتح الأداة في تاب جديد (تاتش أو ماوس) */
    const el = document.createElement('a');
    el.className = 'tool';
    el.href = t.url;
    el.target = '_blank';
    el.rel = 'noopener';
    el.style.animationDelay = Math.min(i * 18, 500) + 'ms';
    el.innerHTML = `<span class="goext" aria-label="بيفتح موقع برّه">↗ بيفتح موقع برّه</span>
      <b>${esc(t.ar || t.name)}</b><span>${esc(t.ar || '')}</span>
      ${(t.tags && t.tags.length) ? `<div class="tags">${t.tags.map(x => `<span class="tag">${esc(x)}</span>`).join('')}</div>` : ''}
      <div class="badges">${modeBadge(t)}</div>
      <button class="tinfo" type="button" aria-label="تفاصيل الحد المجاني">؟</button>`;
    const info = el.querySelector('.tinfo');
    if (info) info.onclick = ev => { ev.preventDefault(); ev.stopPropagation(); openDrawer(t); };
    wall.appendChild(el);
  });
  if (items.length > 220) {
    const more = document.createElement('div');
    more.className = 'tool';
    more.innerHTML = `<b>+${items.length - 220} أداة</b><span>ضيّق البحث تشوفهم</span>`;
    wall.appendChild(more);
  }
}

/* ---------- search ---------- */
/* توحيد الحروف العربي: إزالة/ازالة، خلفية/خلفيه … عشان البحث ميلفّش */
function normAr(x) {
  return String(x || '').toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
    .replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
    .replace(/[^\w\u0600-\u06FF]+/g, ' ').trim();
}
/* ترتيب بالأهمية: الجملة كاملة الأول، وبعدين الكلمات، وبعدين الجزئي */
function searchCat(q) {
  const phrase = normAr(q);
  if (!phrase) return [];
  const words = phrase.split(' ').filter(Boolean);
  const extra = words.map(w => SYN[w] || '').join(' ');
  const terms = [...new Set((phrase + ' ' + normAr(extra)).split(' ').filter(Boolean))];
  const out = [];
  for (const t of CAT) {
    const name = normAr(t.name), ar = normAr(t.ar), kw = normAr(t.kw);
    const tg = normAr((t.tags || []).join(' ')), sec = normAr(t.sec);
    const all = name + ' ' + ar + ' ' + kw + ' ' + tg + ' ' + sec;
    let s = 0, hit = 0;
    if (name === phrase) s += 1000;
    else if (name.includes(phrase)) s += 420;
    if (ar.includes(phrase)) s += 240;
    if (tg.includes(phrase)) s += 170;
    if (kw.includes(phrase)) s += 130;
    for (const term of terms) {
      let h = 0;
      if (name.includes(term)) h += 45 + (name.startsWith(term) ? 30 : 0);
      if (tg.includes(term)) h += 24;
      if (ar.includes(term)) h += 20;
      if (kw.includes(term)) h += 11;
      if (sec.includes(term)) h += 3;
      if (h) { hit++; s += h; }
    }
    if (!hit) continue;
    if (terms.every(term => all.includes(term))) s += 160;   // كل كلمات البحث موجودة
    s += hit * 9;
    s -= Math.min(26, name.length / 5);
    out.push([s, t, all]);
  }
  out.sort((a, b) => b[0] - a[0]);
  const strict = out.filter(x => strictMatch(x[2], terms)).map(x => x[1]);
  return { strict: strict, all: out.map(x => x[1]) };
}
/* مطابقة على حدود الكلمة: «ocr» ما تطابقش جوه «audiocraft» */
function tokensOf(x) { return String(x || '').split(' ').filter(Boolean); }
function strictMatch(all, terms) {
  const tk = tokensOf(all);
  return terms.every(term => tk.some(tok => tok === term || tok.startsWith(term)));
}

/* بحث الأدوات اللي جوّه ورشة: عربي وإنجليزي والـid نفسه (uuid · OCR · JSON · Base64 · GIF · MP4) */
function searchInapp(q) {
  const T = (window.WarshaInTools && window.WarshaInTools.TOOLS) || [];
  const phrase = normAr(q);
  if (!phrase || !T.length) return [];
  const terms = phrase.split(' ').filter(Boolean);
  const out = [];
  for (const t of T) {
    const ar = normAr(t.ar), d = normAr(t.d), id = normAr(t.id),
          hint = normAr(t.hint), cat = normAr(t.cat), ico = normAr(t.ico);
    const all = ar + ' ' + d + ' ' + id + ' ' + hint + ' ' + cat + ' ' + ico;
    if (!terms.every(w => all.includes(w))) continue;
    let sc = 0;
    if (id === phrase) sc += 900;
    else if (id.includes(phrase)) sc += 320;
    if (ar === phrase) sc += 700;
    else if (ar.includes(phrase)) sc += 260;
    if (d.includes(phrase)) sc += 90;
    if (hint.includes(phrase)) sc += 40;
    if (cat.includes(phrase)) sc += 15;
    if (t.pin) sc += 25;
    out.push([sc, t, all]);
  }
  out.sort((a, b) => b[0] - a[0]);
  const strict = out.filter(x => strictMatch(x[2], terms)).map(x => x[1]);
  return { strict: strict, all: out.map(x => x[1]) };
}

let sTimer;
$('#search').addEventListener('input', e => {
  clearTimeout(sTimer);
  sTimer = setTimeout(() => {
    const q = e.target.value.trim();
    if (!q) { curSec = null; setActive($$('#rail button')[0]); renderHome(); return; }
    const A = searchCat(q), B = searchInapp(q);
    /* لو فيه أي نتيجة بمطابقة كاملة على حدود الكلمة، منعرضش المطابقة جوه الكلمة خالص */
    const anyStrict = A.strict.length + B.strict.length > 0;
    const hits = anyStrict ? A.strict : A.all;
    const inapp = anyStrict ? B.strict : B.all;
    const sec = { id: 'search', ar: 'نتايج البحث' };
    openSection(sec, hits, inapp);
  }, 180);
});

$('#secBack').onclick = () => {
  if (window.WarshaRoom) window.WarshaRoom.reset(); else closeSection();
};

/* ---------- drawer ---------- */
function openDrawer(t) {
  const sec = SECS.find(s => s.id === t.sec) || { ar: t.sec };
  $('#dSec').textContent = sec.ar;
  $('#dName').textContent = t.name;
  $('#dDesc').textContent = t.ar || t.kw || '—';
  $('#dBadges').innerHTML = (t.mode === 'open' ? '<span class="badge ok">مفتوح — بلا حدود</span>' : '<span class="badge free">رصيد مجاني</span>')
    + (t.acct === 'none' ? '<span class="badge acct">بدون حساب</span>' : '<span class="badge acct2">حساب مجاني</span>')
    + (t.free === 'open' ? '<span class="badge open">مفتوح المصدر</span>' : '')
    + ((t.tags || []).map(x => `<span class="badge">${esc(x)}</span>`).join(''));
  const notes = {
    open: 'مفتوح المصدر ومجاني بالكامل — تقدر تستخدمه من غير ما تدفع.',
    free: 'مجاني بالكامل حسب المصدر.',
    freemium: 'فيه خطة مجانية بحدود يومية أو شهرية. الحدود بتتغير من وقت للتاني — اتأكد من صفحة الأداة قبل ما تعتمد عليها.',
    unverified: 'الأداة مذكورة في قائمة مجانية، بس حدّها المجاني مش موثّق. اتأكد من صفحتها الأول.',
  };
  $('#dLimit').textContent = (t.mode === 'open' ? 'مفتوح بلا حدود — ' : 'رصيد مجاني — ') + (t.lim || '') +
    (t.mode === 'open' ? '. مش محتاج كارت ولا اشتراك.' : '. الحدود بتتغير من وقت للتاني — اتأكد من صفحة الأداة.');
  /* علامة صريحة: المدخل ده بيفتح موقع تاني مش أداة جوّه ورشة */
  /* كل مدخل في الكتالوج هو برنامج/خدمة برّه — مفيش ولا واحد بيشتغل جوّه ورشة.
     اللي بنقوله كمان: هل نفس الوظيفة موجودة جوّه التطبيق؟ */
  $('#dBadges').insertAdjacentHTML('afterbegin', '<span class="badge ext">بيفتح موقع تاني ↗</span>');
  if (t.impl === 'in-app') {
    $('#dBadges').insertAdjacentHTML('beforeend', '<span class="badge ok">نفس الوظيفة موجودة جوّه ورشة</span>');
  }
  $('#dLink').textContent = 'افتح الموقع في تاب جديد ↗';
  $('#dLink').href = t.url;
  $('#drawer').classList.add('on');
  $('#drawer').setAttribute('aria-hidden', 'false');
}
function closeDrawer() {
  $('#drawer').classList.remove('on');
  $('#drawer').setAttribute('aria-hidden', 'true');
}
$('#drawerX').onclick = closeDrawer;
$('.drawer-bg').onclick = closeDrawer;

/* ---------- panel ---------- */
function openPanel(which) {
  $('#panel').classList.add('on');
  $('#panel').setAttribute('aria-hidden', 'false');
  if (which) switchPane(which);
}
function closePanel() {
  $('#panel').classList.remove('on');
  $('#panel').setAttribute('aria-hidden', 'true');
}
$('#panelX').onclick = closePanel;
$$('.pt').forEach(b => b.onclick = () => switchPane(b.dataset.panel));
$$('.bench-tool').forEach(b => b.onclick = () => openPanel(b.dataset.tool));
function switchPane(id) {
  $$('.pt').forEach(x => x.classList.toggle('active', x.dataset.panel === id));
  $$('.pane').forEach(x => x.classList.toggle('active', x.id === 'pane-' + id));
}

/* ---------- image generation ---------- */
let imgSize = { w: 1024, h: 1024 }, imgStyle = '';
$$('#imgSize .chip').forEach(c => c.onclick = () => {
  $$('#imgSize .chip').forEach(x => x.classList.remove('active'));
  c.classList.add('active'); imgSize = { w: +c.dataset.w, h: +c.dataset.h };
});
$$('#imgStyle .chip').forEach(c => c.onclick = () => {
  $$('#imgStyle .chip').forEach(x => x.classList.remove('active'));
  c.classList.add('active'); imgStyle = c.dataset.v;
});

$('#imgGo').onclick = async () => {
  const p = $('#imgPrompt').value.trim();
  if (!p) { $('#imgHint').textContent = 'اكتب وصف الأول.'; return; }
  const seed = Math.floor(Math.random() * 999999);
  const full = imgStyle ? `${p}, ${imgStyle}` : p;
  const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(full)}?width=${imgSize.w}&height=${imgSize.h}&seed=${seed}&nologo=true&model=flux`;
  $('#imgHint').textContent = 'بيتولّد… ثواني.';
  $('#imgGo').disabled = true;
  const im = $('#imgOut');
  im.style.display = 'none';
  const frame = $('#imgFrame');
  frame.querySelector('.frame-empty').textContent = 'بيتولّد…';
  im.onload = () => {
    frame.querySelector('.frame-empty').style.display = 'none';
    im.style.display = 'block';
    lastImage = im.src;
    $('#imgDl').href = im.src;
    $('#imgDl').setAttribute('download', 'warsha-' + seed + '.jpg');
    $('#imgHint').textContent = 'جاهزة. تقدر تنزّلها أو تحوّلها فيديو.';
    $('#imgGo').disabled = false;
  };
  im.onerror = () => {
    frame.querySelector('.frame-empty').textContent = 'حصل خطأ — جرّب تاني.';
    $('#imgHint').textContent = 'السيرفر المجاني بيرفض أحيانًا — استنى لحظة وجرّب تاني.';
    $('#imgGo').disabled = false;
  };
  im.src = url;
};

$('#imgToVideo').onclick = () => {
  if (!lastImage) { switchPane('video'); $('#vStatus').textContent = 'ولّد صورة الأول.'; return; }
  switchPane('video');
  $('#vStatus').textContent = 'الصورة جاهزة — اختار الحركة والمدة.';
};

/* ---------- video (ken burns) ---------- */
let vMotion = 'zoomIn', vImgSrc = null;
$$('#vMotion .chip').forEach(c => c.onclick = () => {
  $$('#vMotion .chip').forEach(x => x.classList.remove('active'));
  c.classList.add('active'); vMotion = c.dataset.m;
});
$('#vDur').oninput = e => $('#vDurLbl').textContent = e.target.value;
$('#vFile').onchange = e => {
  const f = e.target.files[0];
  if (!f) return;
  vImgSrc = URL.createObjectURL(f);
  $('#vStatus').textContent = 'الصورة اتحمّلت.';
};

$('#vGo').onclick = async () => {
  const src = vImgSrc || lastImage;
  if (!src) { $('#vStatus').textContent = 'محتاج صورة: ولّد صورة أو ارفع واحدة.'; return; }
  const dur = +$('#vDur').value;
  $('#vStatus').textContent = 'بيسجّل… سيب الصفحة مفتوحة.';
  $('#vGo').disabled = true;
  try {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = src; });
    const W = 1280, H = 720;
    const cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    const ctx = cv.getContext('2d');
    const stream = cv.captureStream(30);
    const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9') ? 'video/webm;codecs=vp9' : 'video/webm';
    const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 6_000_000 });
    const chunks = [];
    rec.ondataavailable = e => e.data.size && chunks.push(e.data);
    const done = new Promise(r => rec.onstop = r);
    rec.start(200);
    const t0 = performance.now();
    await new Promise(resolve => {
      const frame = now => {
        const p = Math.min(1, (now - t0) / (dur * 1000));
        const z = vMotion === 'zoomOut' ? 1.18 - 0.18 * p : 1 + 0.18 * p;
        const sc = Math.max(W / img.width, H / img.height) * z;
        const dw = img.width * sc, dh = img.height * sc;
        let dx = (W - dw) / 2, dy = (H - dh) / 2;
        if (vMotion === 'panRight') dx = (W - dw) * (1 - p);
        if (vMotion === 'panUp') dy = (H - dh) * p;
        ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
        ctx.drawImage(img, dx, dy, dw, dh);
        if (p < 1) requestAnimationFrame(frame); else resolve();
      };
      requestAnimationFrame(frame);
    });
    rec.stop();
    await done;
    const blob = new Blob(chunks, { type: 'video/webm' });
    const url = URL.createObjectURL(blob);
    const v = $('#vOut');
    v.src = url;
    $('#vDl').href = url;
    $('#vStatus').textContent = 'الفيديو جاهز — ' + dur + ' ثانية.';
  } catch (err) {
    $('#vStatus').textContent = 'حصل خطأ في التسجيل: ' + err.message;
  }
  $('#vGo').disabled = false;
};

/* ---------- editor (المحرك الجديد في ed-engine.js) ---------- */
const WE = window.WarshaEdit;
const ed = (window.WarshaEdit && window.WarshaEdit.ED) || { clips: [], sel: 0, trans: { type: "cut", dur: 0.6 }, out: { mode: "auto", fps: 30 } };                       // الحالة الحقيقية: مقاطع + انتقال + مقاس مخرج
let blendSrc = null, blendA = 0;        // للتوافق مع الكود القديم اللي بيشاور عليهم

/* إضافة مقطع من لينك (بيستعملها الفحص الآلي وكمان زر «حوّلها لفيديو» لو حبيت) */
window.__warshaAddClip = async (url, name) => {
  await WE.addUrl(url, name || 'clip');
  WE.select(ed.clips.length - 1);
  renderClips();
  syncClipFields();
  drawNow();
  return ed.clips.length;
};
window.__warshaClips = () => ed.clips.map(c => ({ name: c.name, dur: c.dur, st: c.st, en: c.en, speed: c.speed, w: c.w, h: c.h }));
window.__warshaExport = () => WE.export();
window.__warshaCat = () => CAT;
window.__openDrawer = (t) => openDrawer(t);

$('#eFiles').onchange = e => addFiles([...e.target.files]);
$('#drop').addEventListener('dragover', e => { e.preventDefault(); });
$('#drop').addEventListener('drop', e => { e.preventDefault(); addFiles([...e.dataTransfer.files]); });

async function addFiles(files) {
  const n = await WE.addFiles(files);
  if (!n) return;
  WE.select(ed.clips.length - n);
  renderClips();
  syncClipFields();
  drawNow();
}
function fmtT(v) { return (Math.round(v * 10) / 10).toFixed(1); }
function renderClips() {
  const box = $('#clips');
  box.innerHTML = '';
  ed.clips.forEach((c, i) => {
    const d = document.createElement('div');
    d.className = 'clip';
    const cut = (c.st > 0.01 || c.en < c.dur - 0.01) ? ' · قص ' + fmtT(c.st) + '→' + fmtT(c.en) : '';
    const sp = Math.abs((c.speed || 1) - 1) > 0.001 ? ' · ' + (c.speed) + '×' : '';
    d.innerHTML = `<span>${esc(c.name)} ${c.dur ? '· ' + fmtT(c.dur) + 's' : ''}${cut}${sp}</span>`;
    const x = document.createElement('button');
    x.textContent = '✕';
    x.onclick = ev => {
      ev.stopPropagation();
      WE.remove(i); renderClips(); syncClipFields(); drawNow();
    };
    d.onclick = () => { WE.select(i); renderClips(); syncClipFields(); drawNow(); };
    if (i === ed.sel) d.style.borderColor = 'rgba(201,162,92,.6)';
    box.appendChild(d);
  });
}
function syncClipFields() {
  const c = WE.clip();
  const has = !!c;
  ['eSt', 'eEn', 'eSpd'].forEach(id => { const el = $('#' + id); if (el) el.disabled = !has; });
  $('#eSelName').textContent = has ? c.name : '—';
  if (!has) { $('#eClipInfo').textContent = 'ارفع فيديو الأول.'; return; }
  $('#eSt').max = fmtT(c.dur); $('#eEn').max = fmtT(c.dur);
  /* الحقل type=number بيرفض الأرقام العربية ويفضى — فبنكتب لاتيني لغاية ما cap-shell يحوّله لنص عربي */
  const setNum = (el, v) => {
    if (!el) return;
    const s = String(v);
    el.value = el.type === 'number'
      ? s.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
      : s.replace(/[0-9]/g, d => '٠١٢٣٤٥٦٧٨٩'[+d]);
  };
  setNum($('#eSt'), fmtT(c.st)); setNum($('#eEn'), fmtT(c.en)); setNum($('#eSpd'), c.speed);
  const tot = WE.timeline().total || 0;
  const sk = $('#eSeek');
  if (sk) { sk.max = tot.toFixed(2); if (+sk.value > tot) sk.value = tot.toFixed(2); }
  renderTimeline();
  syncGradeFields();
  syncMaskFields();
  const outLen = (c.en - c.st) / (c.speed || 1);
  syncClipInfo();
}
/* سطر معلومات المقطع: بيقرا المدة من نفس المصدر الواحد (آخر نقطة في أي مسار)
   وبيتعرض بأرقام عربية زي باقي الواجهة. */
function clipInfoText() {
  const c = WE.clip();
  if (!c) return 'ارفع فيديو الأول.';
  const ar = s => String(s).replace(/[0-9]/g, d => '٠١٢٣٤٥٦٧٨٩'[+d]);
  const outLen = Math.max(0.05, (c.en - c.st) / (c.speed || 1));
  const tot = (WE.timeline() || {}).total || 0;
  const os = WE.outSize();
  return 'طول المقطع في الفيلم: ' + ar(fmtT(outLen)) + ' ث (' + ar(fmtT(c.st)) + '→' + ar(fmtT(c.en)) +
    ' من ' + ar(fmtT(c.dur)) + ' ث) · إجمالي الفيلم: ' + ar(fmtT(tot)) + ' ث · مقاس المخرج ' + ar(os.W) + '×' + ar(os.H);
}
function syncClipInfo() {
  const el = $('#eClipInfo');
  if (el) el.textContent = clipInfoText();
}
window.__warshaSyncClipInfo = syncClipInfo;
['eSt', 'eEn'].forEach(id => {
  $('#' + id).oninput = e => {
    const c = WE.clip(); if (!c) return;
    const v = +e.target.value;
    if (id === 'eSt') WE.setClip(ed.sel, { st: v }); else WE.setClip(ed.sel, { en: v });
    renderClips(); syncClipFields(); drawNow();
  };
});
$('#eSpd').oninput = e => {
  WE.setClip(ed.sel, { speed: +e.target.value || 1 });
  renderClips(); syncClipFields(); drawNow();
};
$('#eTrans').onchange = e => { ed.trans.type = e.target.value; renderClips(); syncClipFields(); drawNow(); };
$('#eTransDur').oninput = e => { ed.trans.dur = Math.max(0.1, Math.min(2, +e.target.value || 0.6)); syncClipFields(); drawNow(); };
$('#eOutMode').onchange = e => { ed.out.mode = e.target.value; WE.resize(); syncClipFields(); drawNow(); };
$('#eFps').onchange = e => { ed.out.fps = +e.target.value || 30; syncClipFields(); };
setTimeout(() => { try { $('#eSeek').max = (WE.timeline().total || 0).toFixed(2); renderKf(); buildGradeFields(); syncGradeFields(); buildMaskFields(); syncMaskFields(); drawHist(); } catch (e) {} }, 0);
['ckOn', 'ckColor', 'ckTol', 'ckBg'].forEach(id => $('#' + id).oninput = () => { syncChroma(); drawNow(); });
function syncChroma() {
  ed.chroma = { on: $('#ckOn').checked, color: $('#ckColor').value, tol: +$('#ckTol').value, bg: $('#ckBg').value };
}
function drawNow() {
  if (!ed.clips.length) return;
  const list = WE.timeline().list;
  const s = list[Math.min(ed.sel, list.length - 1)];
  Promise.resolve(WE.drawAt(s ? s.start : 0)).then(() => drawHist());
}

function hex2rgb(h) {
  return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
}
const LUTS = [
  { n: 'أصلي', f: 'none' },
  { n: 'سينمائي دافئ', f: 'contrast(1.12) saturate(1.15) sepia(.18) brightness(1.03)' },
  { n: 'بارد أزرق', f: 'contrast(1.1) saturate(.9) hue-rotate(-12deg) brightness(1.02)' },
  { n: 'تباين عالي', f: 'contrast(1.35) saturate(1.1)' },
  { n: 'فينتاج', f: 'sepia(.35) contrast(.95) saturate(.8) brightness(1.06)' },
  { n: 'أبيض وأسود', f: 'grayscale(1) contrast(1.15)' },
  { n: 'تيل وأورنج', f: 'contrast(1.18) saturate(1.25) hue-rotate(8deg)' },
  { n: 'ليلي بنفسجي', f: 'hue-rotate(28deg) saturate(1.2) brightness(.95) contrast(1.1)' },
  { n: 'فيلم قديم', f: 'sepia(.5) contrast(.9) saturate(.7) brightness(1.08)' },
  { n: 'حلم ناعم', f: 'brightness(1.1) saturate(1.05) blur(.4px)' },
];
let lutIdx = 0;
let lutBtns = [];
function syncLuts() { lutBtns.forEach((b, i) => b.classList.toggle('on', i === lutIdx)); }
function buildLuts() {
  const box = $('#luts'); if (!box) return;
  box.innerHTML = ''; lutBtns = [];
  const frag = document.createDocumentFragment();
  LUTS.forEach((l, i) => {
    const b = document.createElement('button');
    b.className = 'lut'; b.textContent = l.n; b.dataset.i = i;
    b.style.contentVisibility = 'auto'; b.style.containIntrinsicSize = 'auto 30px';
    frag.appendChild(b); lutBtns.push(b);
  });
  box.appendChild(frag);
  syncLuts();
  /* مربع بحث للفلاتر — بيظهر بس لما الفلاتر تبقى كتير */
  const q = $('#lutQ');
  if (q) {
    q.hidden = LUTS.length <= 40;
    if (!q.dataset.wired) {
      q.dataset.wired = '1';
      q.addEventListener('input', () => {
        const v = q.value.trim().toLowerCase();
        lutBtns.forEach((b, i) => {
          const hit = !v || (LUTS[i].n || '').toLowerCase().includes(v);
          b.style.display = hit ? '' : 'none';
        });
      });
    }
  }
}
(function wireLutBox() {
  const box = $('#luts'); if (!box) return;
  box.addEventListener('click', (e) => {
    const b = e.target.closest('.lut'); if (!b) return;
    lutIdx = +b.dataset.i;
    const L = LUTS[lutIdx] || null;
    WE.ED.lut = (L && L.params) ? { params: L.params } : (L && L.f ? { f: L.f } : null);
    syncLuts(); drawNow();
  });
})();
window.__LUTS = LUTS; window.__rebuildLuts = buildLuts;
/* لازم بعد تعريف LUTS — قبل كده كان بيضرب ReferenceError ويتخفي في try/catch */
/* الفلاتر بتتبني لما استوديو المونتاج يتفتح — مش على أول تحميل.
   1,010 زرار على جهاز بطيء = ثانية كاملة ضايعة قبل ما يشوف حاجة. */
(function lazyEdit() {
  const hook = (e) => {
    const b = e.target && e.target.closest && e.target.closest('.st-btn[data-studio="edit"]');
    if (!b) return;
    if (!lutBtns.length) { try { buildLuts(); } catch (err) { window.__warshaErr('LUT: ' + err.message); } }
    if (window.__presets && !window.__presetsLoaded) {
      window.__presetsLoaded = 1;
      try { window.__presets.reload(); } catch (err) {}
    }
  };
  document.addEventListener('click', hook, true);
})();

/* ---------- محرك الانتقالات: عائلات مدعومة + سجل جاي من transitions.json ---------- */
function transSpec(id) {
  const R = (window.__TRANS_REG && window.__TRANS_REG[id]) || null;
  if (R && R.family) return R;
  const s = String(id || 'cut').toLowerCase();
  if (/fade[\s_-]?in|ظهور/.test(s)) return { family: 'fadein' };
  if (/fade|تلاش/.test(s)) return { family: 'fade' };
  if (/zoom|زوم|زووم|تقريب/.test(s)) return { family: 'zoom' };
  if (/slide|push|سحب|انزلاق|زحف/.test(s)) return { family: 'slide' };
  if (/wipe|مسح|كنس/.test(s)) return { family: 'wipe' };
  if (/blur|ضباب|تغبيش/.test(s)) return { family: 'blur' };
  if (/rot|spin|دوران|لف/.test(s)) return { family: 'rotate' };
  if (/pulse|نبض/.test(s)) return { family: 'pulse' };
  if (/flash|وميض|أبيض|ابيض/.test(s)) return { family: 'flash' };
  return { family: 'cut' };
}
function transFX(id, t, st, en, F, W, H) {
  const spec = transSpec(id);
  const fam = spec.family || 'cut';
  const amt = typeof spec.amount === 'number' ? Math.max(0.05, Math.min(3, spec.amount)) : 1;
  const dur = Math.max(0.06, Math.min(F, (typeof spec.dur === 'number' ? spec.dur : F)));
  const span = Math.max(0.001, en - st);
  const p = Math.min(1, Math.max(0, (t - st) / span));
  const inE = t - st < dur ? 1 - (t - st) / dur : 0;
  const outE = en - t < dur ? 1 - (en - t) / dur : 0;
  const e = Math.max(inE, outE);
  const out = { a: 0, sc: 1, dx: 0, dy: 0, rot: 0, blur: 0, clip: null, color: null };
  const dir = spec.dir || 'left';
  switch (fam) {
    case 'fade': out.a = e * amt; break;
    case 'fadein': out.a = inE * amt; break;
    case 'zoom': out.sc = 1 + 0.08 * amt * (1 - p); break;
    case 'slide': {
      const off = e * amt * 0.4 * W;
      if (dir === 'right') out.dx = -off; else if (dir === 'up') out.dy = off;
      else if (dir === 'down') out.dy = -off; else out.dx = off;
      break;
    }
    case 'wipe': {
      const frac = 1 - Math.min(1, e * amt);
      if (frac <= 0.001) out.clip = null;
      else if (dir === 'right') out.clip = [0, 0, W * frac, H];
      else if (dir === 'up') out.clip = [0, H * (1 - frac), W, H * frac];
      else if (dir === 'down') out.clip = [0, 0, W, H * frac];
      else out.clip = [W * (1 - frac), 0, W * frac, H];
      break;
    }
    case 'blur': out.blur = e * amt * 9; break;
    case 'rotate': out.rot = e * amt * 0.10; out.sc = 1 + 0.06 * e * amt; break;
    case 'pulse': out.sc = 1 + 0.05 * amt * Math.sin(p * Math.PI * 6); break;
    case 'flash': out.a = e * amt; out.color = [255, 255, 255]; break;
    default: break;
  }
  return out;
}
window.__transSpec = transSpec;

/* ---------- المعاينة والتصدير (المحرك في ed-engine.js) ---------- */
WE.init({
  canvas: $('#eCanvas'),
  status: t => { $('#eStatus').textContent = t; },
  progress: (p, t) => { $('#eStatus').textContent = t ? t : 'بيصدّر…'; },
  frame: (T, total) => { $('#eTime').textContent = fmtT(T) + ' / ' + fmtT(total) + ' ث'; },
  done: () => { $('#ePlay').hidden = false; $('#eStop').hidden = true; $('#eTime').textContent = '0.0 / ' + fmtT(WE.timeline().total) + ' ث'; }
});
syncChroma();

/* أول ما تاب المونتاج يفتح: نرسم الفريم الحالي (الكادر كان فاضي قبل كده) */
let _editActive = false;
document.addEventListener('click', () => {
  setTimeout(() => {
    const on = !!($('#pane-edit') && $('#pane-edit').classList.contains('active'));
    if (on && !_editActive && ed.clips.length) { WE.resize(); drawNow(); syncClipFields(); }
    _editActive = on;
  }, 60);
}, true);



/* ---------- الماسك ---------- */
const MASK_FIELDS = [['x', 'المكان الأفقي', 0, 1, 0.01], ['y', 'المكان الرأسي', 0, 1, 0.01], ['w', 'العرض', 0.05, 1, 0.01], ['h', 'الارتفاع', 0.05, 1, 0.01], ['feather', 'نعومة الحافة', 0, 1, 0.02]];
function maskOfSel() {
  const c = WE.clip();
  if (!c) return null;
  if (!c.mask) c.mask = WE.maskDefault();
  return c.mask;
}
function buildMaskFields() {
  const box = $('#eMaskFields');
  if (!box) return;
  box.innerHTML = MASK_FIELDS.map(([k, ar, mn, mx, st]) =>
    `<label style="font-size:.64rem">${ar}<input type="range" id="m_${k}" min="${mn}" max="${mx}" step="${st}" value="0" style="width:100%"></label>`).join('');
  MASK_FIELDS.forEach(([k]) => {
    const el = $('#m_' + k);
    if (el) el.oninput = () => { const m = maskOfSel(); if (!m) return; m[k] = +el.value; m.on = true; $('#mOn').checked = true; drawNow(); };
  });
  $('#mOn').onchange = () => { const m = maskOfSel(); if (!m) return; m.on = $('#mOn').checked; drawNow(); };
  $('#mShape').onchange = () => { const m = maskOfSel(); if (!m) return; m.shape = $('#mShape').value; drawNow(); };
  $('#mInvert').onchange = () => { const m = maskOfSel(); if (!m) return; m.invert = $('#mInvert').checked; drawNow(); };
  $('#mTrack').onchange = () => { const m = maskOfSel(); if (!m) return; m.track = $('#mTrack').checked; drawNow(); };
}
function syncMaskFields() {
  const m = maskOfSel();
  if (!m) return;
  MASK_FIELDS.forEach(([k]) => { const el = $('#m_' + k); if (el) el.value = m[k]; });
  if ($('#mOn')) $('#mOn').checked = !!m.on;
  if ($('#mShape')) $('#mShape').value = m.shape || 'ellipse';
  if ($('#mInvert')) $('#mInvert').checked = !!m.invert;
  if ($('#mTrack')) $('#mTrack').checked = m.track !== false;
}

/* ---------- ضبط الألوان ---------- */
const GRADE_FIELDS = [
  ['exposure', 'التعريض', -2, 2, 0.05],
  ['contrast', 'التباين', 0.4, 2.2, 0.05],
  ['temp', 'الحرارة', -1, 1, 0.05],
  ['tint', 'الصبغة', -1, 1, 0.05],
  ['shadows', 'الظلال', -1, 1, 0.05],
  ['highlights', 'الإضاءة العالية', -1, 1, 0.05],
  ['sat', 'التشبّع', 0, 2, 0.05]
];
function gradeOfSel() {
  const c = WE.clip();
  if (!c) return null;
  if (!c.grade) c.grade = WE.gradeDefault();
  return c.grade;
}
function buildGradeFields() {
  const box = $('#eGradeFields');
  if (!box) return;
  box.innerHTML = GRADE_FIELDS.map(([k, ar, mn, mx, st]) =>
    `<label style="font-size:.64rem">${ar}<input type="range" id="g_${k}" min="${mn}" max="${mx}" step="${st}" value="0" style="width:100%"></label>`).join('') +
    `<label style="font-size:.64rem;grid-column:1/-1">HSL — المدى
      <select id="g_hslRange" style="width:100%"><option value="all">الكل</option><option value="red">أحمر</option><option value="orange">برتقالي</option><option value="yellow">أصفر</option><option value="green">أخضر</option><option value="cyan">سماوي</option><option value="blue">أزرق</option><option value="purple">بنفسجي</option></select></label>
     <label style="font-size:.64rem">إزاحة اللون<input type="range" id="g_hslShift" min="-0.5" max="0.5" step="0.02" value="0" style="width:100%"></label>
     <label style="font-size:.64rem">تشبّع المدى<input type="range" id="g_hslSat" min="0" max="2" step="0.05" value="1" style="width:100%"></label>
     <label style="font-size:.64rem;grid-column:1/-1"><input type="checkbox" id="g_hslOn"> تشغيل HSL على المدى</label>`;
  GRADE_FIELDS.forEach(([k]) => {
    const el = $('#g_' + k);
    if (el) el.oninput = () => { const g = gradeOfSel(); if (!g) return; g[k] = +el.value; drawNow(); };
  });
  $('#g_hslOn').onchange = () => { const g = gradeOfSel(); if (!g) return; g.hsl.on = $('#g_hslOn').checked; drawNow(); };
  $('#g_hslRange').onchange = () => { const g = gradeOfSel(); if (!g) return; g.hsl.range = $('#g_hslRange').value; drawNow(); };
  $('#g_hslShift').oninput = () => { const g = gradeOfSel(); if (!g) return; g.hsl.shift = +$('#g_hslShift').value; drawNow(); };
  $('#g_hslSat').oninput = () => { const g = gradeOfSel(); if (!g) return; g.hsl.sat = +$('#g_hslSat').value; drawNow(); };
}
function syncGradeFields() {
  const g = gradeOfSel();
  if (!g) return;
  GRADE_FIELDS.forEach(([k]) => { const el = $('#g_' + k); if (el) el.value = g[k]; });
  if ($('#g_hslOn')) $('#g_hslOn').checked = !!(g.hsl && g.hsl.on);
  if ($('#g_hslRange')) $('#g_hslRange').value = (g.hsl && g.hsl.range) || 'all';
  if ($('#g_hslShift')) $('#g_hslShift').value = (g.hsl && g.hsl.shift) || 0;
  if ($('#g_hslSat')) $('#g_hslSat').value = (g.hsl && g.hsl.sat != null) ? g.hsl.sat : 1;
  drawCurve();
}
/* منحنى الألوان */
const curveCv = () => $('#eCurve');
function drawCurve() {
  const cv = curveCv(); if (!cv) return;
  const x = cv.getContext('2d'), W = cv.width, H = cv.height;
  x.clearRect(0, 0, W, H);
  x.strokeStyle = 'rgba(255,255,255,.14)'; x.lineWidth = 1;
  for (let i = 1; i < 4; i++) { x.beginPath(); x.moveTo(i * W / 4, 0); x.lineTo(i * W / 4, H); x.stroke(); x.beginPath(); x.moveTo(0, i * H / 4); x.lineTo(W, i * H / 4); x.stroke(); }
  const g = gradeOfSel(); if (!g) return;
  const pts = (g.curve || []).slice().sort((a, b) => a.x - b.x);
  x.strokeStyle = '#7fd1ff'; x.lineWidth = 2; x.beginPath();
  pts.forEach((p, i) => { const px = p.x * W, py = H - p.y * H; i ? x.lineTo(px, py) : x.moveTo(px, py); });
  x.stroke();
  pts.forEach(p => { x.fillStyle = '#ffd479'; x.beginPath(); x.arc(p.x * W, H - p.y * H, 4.5, 0, 7); x.fill(); });
}
function curvePoint(e) {
  const cv = curveCv(); const r = cv.getBoundingClientRect();
  const cx2 = (e.touches ? e.touches[0].clientX : e.clientX) - r.left;
  const cy2 = (e.touches ? e.touches[0].clientY : e.clientY) - r.top;
  return { x: Math.max(0, Math.min(1, cx2 / r.width)), y: Math.max(0, Math.min(1, 1 - cy2 / r.height)) };
}
(function wireCurve() {
  const cv = curveCv(); if (!cv) return;
  let drag = -1;
  const start = e => {
    const g = gradeOfSel(); if (!g) return;
    const p = curvePoint(e);
    let best = -1, bd = 1e9;
    (g.curve || []).forEach((q, i) => { const d = Math.hypot(q.x - p.x, q.y - p.y); if (d < bd) { bd = d; best = i; } });
    if (bd > 0.08) { g.curve.push({ x: p.x, y: p.y }); drag = g.curve.length - 1; }
    else drag = best;
    drawCurve(); drawNow(); e.preventDefault();
  };
  const move = e => {
    if (drag < 0) return;
    const g = gradeOfSel(); if (!g || !g.curve[drag]) return;
    const p = curvePoint(e);
    const isEnd = (drag === 0 && g.curve[drag].x <= 0.001) || (g.curve[drag].x >= 0.999);
    g.curve[drag].x = isEnd ? g.curve[drag].x : Math.max(0.02, Math.min(0.98, p.x));
    g.curve[drag].y = p.y;
    drawCurve(); drawNow(); e.preventDefault();
  };
  const end = () => { drag = -1; };
  cv.addEventListener('mousedown', start); cv.addEventListener('mousemove', move); window.addEventListener('mouseup', end);
  cv.addEventListener('touchstart', start, { passive: false }); cv.addEventListener('touchmove', move, { passive: false }); cv.addEventListener('touchend', end);
})();
$('#eGradeReset').onclick = () => {
  const c = WE.clip(); if (!c) return;
  c.grade = WE.gradeDefault();
  syncGradeFields(); drawNow();
};
/* هيستوجرام للفريم الحالي */
function drawHist() {
  const cv = $('#eHist'); const src = $('#eCanvas');
  if (!cv || !src || !src.width) return;
  const x = cv.getContext('2d');
  const W = cv.width, H = cv.height;
  x.clearRect(0, 0, W, H);
  const tmp = document.createElement('canvas'); tmp.width = 160; tmp.height = Math.max(1, Math.round(160 * src.height / src.width));
  const tx = tmp.getContext('2d', { willReadFrequently: true });
  /* لو في ماسك شغال: نعيد تركيب الفريم من غيره عشان الهيستوجرام يبان على الصورة الحقيقية */
  const sel = WE.clip();
  const hid = !!(sel && sel.mask && sel.mask.on);
  if (hid) { try { WE.noMask(true); WE.compose(WE.lastT(), WE.activeAt(WE.lastT())); } catch (e) {} }
  let d;
  try {
    tx.drawImage(src, 0, 0, tmp.width, tmp.height);
    d = tx.getImageData(0, 0, tmp.width, tmp.height).data;
  } catch (e) { d = null; }
  if (hid) { try { WE.noMask(false); WE.compose(WE.lastT(), WE.activeAt(WE.lastT())); } catch (e) {} }
  if (!d) return;
  const R = new Array(64).fill(0), G = new Array(64).fill(0), B = new Array(64).fill(0), L = new Array(64).fill(0);
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i], g = d[i + 1], b = d[i + 2];
    R[r >> 2]++; G[g >> 2]++; B[b >> 2]++;
    L[Math.round((0.299 * r + 0.587 * g + 0.114 * b) / 4)]++;
  }
  let mx = 1; for (let i = 0; i < 64; i++) mx = Math.max(mx, R[i], G[i], B[i]);
  const line = (arr, col, fill) => {
    x.beginPath();
    arr.forEach((v, i) => { const px = i / 63 * W, py = H - (v / mx) * (H - 2); i ? x.lineTo(px, py) : x.moveTo(px, py); });
    if (fill) { x.lineTo(W, H); x.lineTo(0, H); x.closePath(); x.fillStyle = fill; x.fill(); }
    x.strokeStyle = col; x.lineWidth = 1.2; x.stroke();
  };
  line(L, 'rgba(255,255,255,.55)', 'rgba(255,255,255,.07)');
  line(R, 'rgba(255,90,90,.9)'); line(G, 'rgba(90,255,140,.9)'); line(B, 'rgba(110,150,255,.9)');
}

/* ---------- التايم لاين المرئي ---------- */
function renderTimeline() {
  const box = $('#eTl');
  if (!box) return;
  const { list, total } = WE.timeline();
  if (!total || !list.length) { box.innerHTML = '<div class="hint" style="padding:6px 2px">ارفع فيديو عشان يظهر التايم لاين.</div>'; return; }
  const avail = Math.max(160, (box.clientWidth || 340) - 8);
  const btn = 'background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.18);color:inherit;border-radius:6px;font-size:10px;line-height:1;padding:3px 5px;cursor:pointer';
  let bars = '';
  list.forEach((s, i) => {
    const w = Math.max(34, (s.len / total) * (avail - 4 * (list.length - 1)));
    let marks = '';
    WE.kf.props.forEach(p => WE.kf.list(i, p).forEach(k => {
      const x = Math.max(0, Math.min(w - 2, (k.t / Math.max(0.01, s.len)) * w));
      marks += `<i style="position:absolute;left:${x}px;top:0;width:2px;height:100%;background:#ffd479;opacity:.85;pointer-events:none"></i>`;
    }));
    const sel = i === ed.sel;
    bars += `<div class="tlbar" data-i="${i}" style="position:relative;flex:0 0 ${Math.round(w)}px;height:48px;border:1px solid ${sel ? '#c9a25c' : 'rgba(255,255,255,.15)'};border-radius:8px;background:linear-gradient(180deg,rgba(120,160,255,.20),rgba(120,160,255,.05));overflow:hidden;cursor:pointer">
      <div dir="rtl" style="font-size:9px;padding:3px 4px 0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;opacity:.95">${esc(s.c.name)}</div>
      <div style="font-size:9px;opacity:.65;padding:0 4px">${fmtT(s.len)}s${(s.c.speed || 1) !== 1 ? ' · ' + s.c.speed + '×' : ''}</div>
      ${marks}
      <div style="position:absolute;right:2px;bottom:2px;display:flex;gap:2px">
        <button data-mv="-1" data-i="${i}" style="${btn}">◀</button>
        <button data-mv="1" data-i="${i}" style="${btn}">▶</button>
      </div>
    </div>`;
  });
  const ph = (seekT() / total) * 100;
  box.innerHTML = `<div style="position:relative;display:flex;gap:4px;align-items:stretch;padding:2px 2px 12px;direction:ltr">
    ${bars}
    <div id="ePh" style="position:absolute;left:${Math.max(0, Math.min(100, ph)).toFixed(2)}%;top:0;bottom:12px;width:2px;background:#ff6b6b;pointer-events:none"></div>
  </div>
  <div style="font-size:9px;opacity:.6;display:flex;justify-content:space-between;padding:0 2px;direction:ltr"><span>0</span><span>${fmtT(total)}s</span></div>`;
  box.querySelectorAll('.tlbar').forEach(b => {
    b.onclick = ev => {
      const mv = ev.target.closest('[data-mv]');
      const i = +b.dataset.i;
      if (mv) {
        ev.stopPropagation();
        WE.move(i, +mv.dataset.mv);
        renderClips(); syncClipFields(); seekTo(WE.timeline().list[WE.ED.sel].start); return;
      }
      WE.select(i); renderClips(); syncClipFields(); seekTo(WE.timeline().list[i].start);
    };
  });
}

/* ---------- المؤشر (seek) + كي فريمز ---------- */
function seekT() { return +($('#eSeek').value || 0); }
function seekTo(T) {
  const tot = WE.timeline().total || 0;
  const t = Math.max(0, Math.min(tot, T));
  const el = $('#eSeek'); if (el) { el.max = tot.toFixed(2); el.value = t.toFixed(2); }
  $('#eTime').textContent = fmtT(t) + ' / ' + fmtT(tot) + ' ث';
  if (ed.clips.length) WE.drawAt(t).then(() => drawHist());
  const tl = $('#eTl');
  if (tl && tl.querySelector('.tlbar')) {
    const bars = tl.querySelectorAll('.tlbar');
    const { list, total } = WE.timeline();
    const line = tl.querySelector('#ePh');
    if (line && total) line.style.left = (Math.max(0, Math.min(1, t / total)) * 100).toFixed(2) + '%';
  }
  return t;
}
$('#eSeek').oninput = () => seekTo(+$('#eSeek').value);
function localTForSel() {
  const list = WE.timeline().list;
  const s = list[ed.sel];
  return s ? Math.max(0, Math.min(s.len, seekT() - s.start)) : 0;
}
function renderKf() {
  const box = $('#eKfList');
  if (!box) return;
  const names = { scale: 'مقاس', x: 'أفقي', y: 'رأسي', op: 'شفافية', vol: 'صوت' };
  let html = '';
  WE.kf.props.forEach(p => {
    const l = WE.kf.list(ed.sel, p);
    if (!l.length) return;
    html += '<div><b>' + names[p] + '</b>: ' + l.map((k, i) =>
      `<span style="display:inline-block;margin:2px 4px;padding:1px 6px;border:1px solid rgba(255,255,255,.18);border-radius:8px">${fmtT(k.t)}s = ${k.v}` +
      ` <a href="#" data-kfp="${p}" data-kfi="${i}" style="color:#ff9a9a;text-decoration:none">✕</a></span>`).join('') + '</div>';
  });
  box.innerHTML = html || 'مفيش كي فريمز — حرّك المؤشر وحدد القيمة واضغط إضافة.';
  box.querySelectorAll('a[data-kfp]').forEach(a => a.onclick = ev => {
    ev.preventDefault();
    WE.kf.remove(ed.sel, a.dataset.kfp, +a.dataset.kfi);
    renderKf(); seekTo(seekT());
  });
}
$('#eKfAdd').onclick = () => {
  if (!ed.clips.length) return;
  WE.kf.add(ed.sel, $('#eKfProp').value, localTForSel(), +$('#eKfVal').value);
  renderKf(); renderTimeline(); seekTo(seekT());
};

$('#ePlay').onclick = async () => {
  if (!ed.clips.length) { $('#eStatus').textContent = 'ارفع فيديو الأول.'; return; }
  $('#ePlay').hidden = true; $('#eStop').hidden = false;
  renderKf();
  try { await WE.preview(); }
  catch (e) { $('#ePlay').hidden = false; $('#eStop').hidden = true; $('#eStatus').textContent = 'المعاينة وقفت: ' + e.message; }
};
$('#eStop').onclick = () => { WE.stopPreview(); $('#ePlay').hidden = false; $('#eStop').hidden = true; };

$('#eGo').onclick = async () => {
  if (!ed.clips.length) { $('#eStatus').textContent = 'ارفع فيديو الأول.'; return; }
  WE.stopPreview(); $('#ePlay').hidden = false; $('#eStop').hidden = true;
  $('#eGo').disabled = true;
  $('#eStatus').textContent = 'بيصدّر… سيب الصفحة مفتوحة.';
  try {
    const r = await WE.export();
    const url = URL.createObjectURL(r.blob);
    const eo = $('#eOut'), ef = $('#eOutFrame'), edl = $('#eDl');
    if (eo) { eo.src = url; ef.hidden = false; eo.play().catch(() => {}); }
    if (edl) { edl.href = url; edl.hidden = false; edl.setAttribute('download', r.name); }
    const info = $('#eOutInfo');
    if (info) info.textContent = r.name + ' · ' + Math.round(r.blob.size / 1024) + ' كيلوبايت';
    const v = $('#vOut'); if (v) v.src = url;
    const i = r.info || {};
    $('#eStatus').textContent = 'خلص — ' + (i.codec || '') + ' · ' + (i.w || '') + '×' + (i.h || '') + ' · ' +
      (i.fps || '') + ' إطار/ث · ' + fmtT(i.dur || 0) + ' ث · ' + Math.round(r.blob.size / 1024) + ' كيلوبايت' +
      (i.audio ? ' · ' + i.audio : '') +
      (i.path ? ' · المسار: ' + (i.path === 'aac' ? 'AAC' : 'ZIP') : '');
  } catch (err) {
    $('#eStatus').textContent = 'حصل خطأ: ' + (err && err.message ? err.message : err);
  }
  $('#eGo').disabled = false;
};

/* ---------- features ---------- */
function openFeats() {
  if (!FEATS.length) return;
  $('#features').classList.add('on');
  renderFeats('');
}
function closeFeats() { $('#features').classList.remove('on'); }
$('#featBtn').onclick = openFeats;
$('#featX').onclick = closeFeats;
$('#featSearch').oninput = e => renderFeats(e.target.value);

function renderFeats(q) {
  const body = $('#featBody');
  const groups = {};
  FEATS.filter(f => !q || (f.feature + ' ' + (f.apps || []).join(' ') + ' ' + (f.free || []).map(x => x.name).join(' ')).toLowerCase().includes(q.toLowerCase()))
    .forEach(f => { (groups[f.group] = groups[f.group] || []).push(f); });
  body.innerHTML = Object.keys(groups).map(g => `<div class="fgroup"><h3>${esc(g)}</h3>` +
    groups[g].map(f => `<div class="frow">
      <div><b>${esc(f.feature)}</b><div class="apps">${esc((f.apps || []).join(' · '))}</div></div>
      <div class="free">${(f.free || []).map(x => `<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.name)}</a>`).join(' · ') || '<span style="color:#ff9d9d">مفيش بديل مجاني</span>'}</div>
      <div class="apps">${esc(f.note || '')}</div>
      <div><span class="verdict ${f.verdict}">${f.verdict === 'ok' ? 'بديل مجاني' : f.verdict === 'partial' ? 'بديل أقل جودة' : 'مفيش بديل مجاني'}</span></div>
    </div>`).join('') + '</div>').join('');
}

/* ---------- WebM: كتابة المدة في الهيدر ---------- */
/* MediaRecorder بيقفل الـWebM من غير Duration → المشغّلات بتقول 0:00 ومبتعرفش تعمل seek.
   بنضيف عنصر Duration (0x4489) جوه Info ونظبط حجم Info والـSegment. أي فشل = الملف الأصلي زي ما هو. */
function webmWithDuration(blob, ms) {
  return blob.arrayBuffer().then(ab => {
    const b = new Uint8Array(ab);
    const SEG = [0x18, 0x53, 0x80, 0x67], INFO = [0x15, 0x49, 0xA9, 0x66], DUR = [0x44, 0x89];
    const find4 = (sig, from) => {
      for (let i = from; i <= b.length - 4; i++)
        if (b[i] === sig[0] && b[i + 1] === sig[1] && b[i + 2] === sig[2] && b[i + 3] === sig[3]) return i;
      return -1;
    };
    const rd = o => {
      const f = b[o]; if (!f) return null;
      let w = 1, m = 0x80;
      while (w <= 8 && !(f & m)) { m >>= 1; w++; }
      if (w > 8) return null;
      let v = f & (m - 1);
      for (let i = 1; i < w; i++) v = v * 256 + b[o + i];
      return { w, v, end: o + w, unknown: v === Math.pow(2, 7 * w) - 1 };
    };
    const seg = find4(SEG, 0); if (seg < 0) return blob;
    const segSz = rd(seg + 4); if (!segSz) return blob;
    const info = find4(INFO, segSz.end); if (info < 0) return blob;
    const infoSz = rd(info + 4); if (!infoSz) return blob;
    const pStart = infoSz.end, pLen = infoSz.v;
    const dAt = find4(DUR, pStart);
    if (dAt >= 0 && dAt < pStart + pLen) {                       // موجود بالفعل: نكتب القيمة
      const sz = rd(dAt + 2);
      if (sz && (sz.v === 8 || sz.v === 4)) {          // حجم العنصر ٨ بايت float64 أو ٤ float32
        const out = new Uint8Array(b);
        const dv = new DataView(out.buffer);
        if (sz.v === 8) dv.setFloat64(sz.end, ms, false); else dv.setFloat32(sz.end, ms, false);
        return new Blob([out], { type: 'video/webm' });
      }
    }
    const el = new Uint8Array(11);
    el[0] = 0x44; el[1] = 0x89; el[2] = 0x88;
    new DataView(el.buffer).setFloat64(3, ms, false);
    const newLen = pLen + 11;
    let w = infoSz.w;
    if (newLen > Math.pow(2, 7 * w) - 2) w = 8;
    const szField = new Uint8Array(w);
    let v = newLen;
    for (let i = w - 1; i >= 0; i--) { szField[i] = v & 0xff; v = Math.floor(v / 256); }
    szField[0] |= (0x80 >> (w - 1));
    const between = b.subarray(segSz.end, info);
    const tail = b.subarray(pStart + pLen);
    const newSegLen = between.length + 4 + w + 11 + pLen + tail.length;
    const sw = segSz.unknown ? 8 : segSz.w;
    const segField = new Uint8Array(sw);
    let sv = newSegLen;
    for (let i = sw - 1; i >= 0; i--) { segField[i] = sv & 0xff; sv = Math.floor(sv / 256); }
    segField[0] |= (0x80 >> (sw - 1));
    return new Blob([b.subarray(0, seg), b.subarray(seg, seg + 4), segField, between,
      b.subarray(info, info + 4), szField, el, b.subarray(pStart, pStart + pLen), tail],
      { type: 'video/webm' });
  }).catch(() => blob);
}

/* ---------- utils ---------- */
function esc(s) { return String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

loadData();
