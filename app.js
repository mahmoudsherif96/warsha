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

/* ---------- editor ---------- */
const ed = { clips: [], sel: 0, video: null, dur: 0, speed: 1 };
let blendSrc = null, blendA = 0;          // إطار المقطع السابق وقت الدمج
/* إضافة مقطع من لينك (بيستعملها الفحص الآلي وكمان زر «حوّلها لفيديو» لو حبيت) */
window.__warshaAddClip = (url, name) => {
  ed.clips.push({ name: name || 'clip', url, dur: 0, start: 0, end: 0 });
  renderClips();
  selectClip(ed.clips.length - 1);
};
const eVideo = document.createElement('video');
eVideo.playsInline = true; eVideo.muted = false; eVideo.crossOrigin = 'anonymous';

$('#eFiles').onchange = e => addFiles([...e.target.files]);
$('#drop').addEventListener('dragover', e => { e.preventDefault(); });
$('#drop').addEventListener('drop', e => { e.preventDefault(); addFiles([...e.dataTransfer.files]); });

function addFiles(files) {
  files.filter(f => f.type.startsWith('video/')).forEach(f => {
    ed.clips.push({ name: f.name, url: URL.createObjectURL(f), dur: 0, start: 0, end: 0 });
  });
  renderClips();
  if (ed.clips.length && !ed.video) selectClip(0);
}
function renderClips() {
  const box = $('#clips');
  box.innerHTML = '';
  ed.clips.forEach((c, i) => {
    const d = document.createElement('div');
    d.className = 'clip';
    d.innerHTML = `<span>${esc(c.name)} ${c.dur ? '· ' + c.dur.toFixed(1) + 's' : ''}</span>`;
    const x = document.createElement('button');
    x.textContent = '✕';
    x.onclick = ev => { ev.stopPropagation(); ed.clips.splice(i, 1); renderClips(); if (i === ed.sel) { ed.video = null; } };
    d.onclick = () => selectClip(i);
    d.appendChild(x);
    if (i === ed.sel) d.style.borderColor = 'rgba(201,162,92,.6)';
    box.appendChild(d);
  });
}
async function selectClip(i) {
  ed.sel = i;
  const c = ed.clips[i];
  if (!c) return;
  eVideo.src = c.url;
  await new Promise(r => { eVideo.onloadedmetadata = r; });
  c.dur = eVideo.duration || 1;
  c.start = 0; c.end = c.dur;
  ed.dur = c.dur;
  $('#tStart').value = 0; $('#tEnd').value = 100;
  $('#tStartLbl').textContent = '0.0'; $('#tEndLbl').textContent = c.dur.toFixed(1);
  renderClips();
  drawEditorFrame(0);
}
function clipStart() { const c = ed.clips[ed.sel]; return c ? (+$('#tStart').value / 100) * c.dur : 0; }
function clipEnd() { const c = ed.clips[ed.sel]; return c ? (+$('#tEnd').value / 100) * c.dur : 0; }
$('#tStart').oninput = () => { $('#tStartLbl').textContent = clipStart().toFixed(1); seekPreview(); };
$('#tEnd').oninput = () => { $('#tEndLbl').textContent = clipEnd().toFixed(1); seekPreview(); };
$('#spd').oninput = e => { ed.speed = +e.target.value / 100; $('#spdLbl').textContent = ed.speed.toFixed(2).replace(/0$/, ''); };
['ckOn', 'ckColor', 'ckTol', 'ckBg'].forEach(id => $('#' + id).oninput = seekPreview);

function seekPreview() {
  const t = clipStart();
  if (!ed.clips[ed.sel]) return;
  eVideo.currentTime = t;
  eVideo.onseeked = () => drawEditorFrame(t);
}
const ck = $('#eCanvas');
const BLEND_T = 0.5;                       // مدة الدمج بين مقطعين في التصدير
function applyBlend(t, st) {
  if (!blendSrc) return;
  const p = Math.min(1, Math.max(0, (t - st) / BLEND_T));
  blendA = 1 - p;
  if (p >= 1) { blendSrc = null; blendA = 0; }
}
const cx = ck.getContext('2d', { willReadFrequently: true });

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
if (!ed.lut) ed.lut = 0;
let lutBtns = [];
function syncLuts() { lutBtns.forEach((b, i) => b.classList.toggle('on', i === ed.lut)); }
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
    ed.lut = +b.dataset.i; syncLuts(); drawEditorFrame();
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

/* ---------- محرك المرجع: فلتر بالبكسل + انتقالات canvas ---------- */
let _fOut = null, _fW = 0, _fH = 0;
function applyLutPixels(W, H, params) {
  const R = window.WarshaRender;
  if (!R || !R.applyFilter || !params) return false;
  const img = cx.getImageData(0, 0, W, H);
  if (!_fOut || _fW !== W || _fH !== H) { _fOut = new ImageData(W, H); _fW = W; _fH = H; }
  R.applyFilter(img.data, _fOut.data, W, H, params);
  cx.putImageData(_fOut, 0, 0);
  return true;
}
let _trA = null, _trB = null, _trT1 = null, _trT2 = null, _trClip = -1, _trKey = '';
function trCanvas(c, W, H) {
  if (!c) c = document.createElement('canvas');
  if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
  return c;
}
function drawEditorFrame() {
  const W = ck.width, H = ck.height;
  const _R = window.WarshaRender;
  const _trSpec = (window.__TRANS_REG || {})[($('#eTrans') && $('#eTrans').value) || 'cut'];
  if (_R && _R.drawTrans && _trSpec && _trSpec.type && eVideo.videoWidth) {
    try {
      const st0 = clipStart(), en0 = clipEnd() || eVideo.duration || 0;
      const t0 = eVideo.currentTime;
      const dur = Math.max(0.08, Math.min(2.5, (_trSpec.duration || 800) / 1000));
      /* الـeasing بيتطبق قبل النداء زي المرجع بالظبط: p = EASE[easing](clamp(tt)) */
      const tt = Math.max(0, Math.min(1, (t0 - st0) / dur));
      const ez = (_R.EASE && _R.EASE[_trSpec.easing]) || function (x) { return x; };
      const p = ez(tt);
      _trB = trCanvas(_trB, W, H);
      _trA = trCanvas(_trA, W, H);
      _trT1 = trCanvas(_trT1, W, H);
      _trT2 = trCanvas(_trT2, W, H);
      const bctx = _trB.getContext('2d');
      bctx.setTransform(1, 0, 0, 1, 0, 0); bctx.filter = 'none'; bctx.globalAlpha = 1;
      bctx.clearRect(0, 0, W, H);
      bctx.drawImage(eVideo, 0, 0, W, H);
      const key = (eVideo.currentSrc || '') + '|' + st0.toFixed(2);
      if (_trClip !== key) {
        const actx = _trA.getContext('2d');
        actx.setTransform(1, 0, 0, 1, 0, 0); actx.clearRect(0, 0, W, H);
        actx.drawImage(eVideo, 0, 0, W, H);
        _trClip = key;
      }
      const q = Object.assign({}, _trSpec.params || {}, { type: _trSpec.type });
      cx.setTransform(1, 0, 0, 1, 0, 0);
      _R.drawTrans(ck, _trA, _trB, p, q, W, H, _trT1, _trT2);
      const lut2 = LUTS[ed.lut];
      if (lut2 && lut2.params) { try { applyLutPixels(W, H, lut2.params); } catch (e) {} }
      return;
    } catch (e) { if (window.__warshaErr) window.__warshaErr('TRANS: ' + e.message); }
  }
  cx.filter = 'none';
  cx.fillStyle = $('#ckBg').value;
  cx.fillRect(0, 0, W, H);
  if (!eVideo.videoWidth) return;
  /* الانتقالات بتقرا من مكان المؤشر الحقيقي (قص البداية/النهاية) */
  const tr = ($('#eTrans') && $('#eTrans').value) || 'cut';
  const st = clipStart(), en = clipEnd() || eVideo.duration || 0;
  const t = eVideo.currentTime;
  const F = Math.min(0.45, Math.max(0.12, (en - st) / 4));
  const fx = transFX(tr, t, st, en, F, W, H);
  let a = fx.a, sc = fx.sc;
  cx.save();
  if (fx.clip) { cx.beginPath(); cx.rect(fx.clip[0], fx.clip[1], fx.clip[2], fx.clip[3]); cx.clip(); }
  const _lut = LUTS[ed.lut] || null;
  const _pix = !!(_lut && _lut.params && window.WarshaRender);
  let f = (_pix ? 'none' : ((_lut && _lut.f) || 'none'));
  if (fx.blur > 0.05) f = (f === 'none' ? '' : f + ' ') + 'blur(' + fx.blur.toFixed(2) + 'px)';
  cx.filter = f || 'none';
  const dw = W * sc, dh = H * sc;
  const dx = (W - dw) / 2 + (fx.dx || 0), dy = (H - dh) / 2 + (fx.dy || 0);
  if (fx.rot) {
    cx.translate(W / 2, H / 2); cx.rotate(fx.rot); cx.translate(-W / 2, -H / 2);
  }
  if (sc !== 1 || fx.dx || fx.dy) cx.drawImage(eVideo, dx, dy, dw, dh);
  else cx.drawImage(eVideo, 0, 0, W, H);
  cx.restore();
  /* الفلتر من filters.json: نفس pipeline المرجع بالبكسل */
  if (_pix) { try { applyLutPixels(W, H, _lut.params); } catch (e) {} }
  if (a > 0.001) {
    const c = fx.color || [0, 0, 0];
    cx.fillStyle = `rgba(${c[0]},${c[1]},${c[2]},${Math.min(1, a)})`;
    cx.fillRect(0, 0, W, H);
  }
  /* الدمج بين المقاطع في التصدير */
  if (blendSrc && blendA > 0.001) {
    cx.globalAlpha = Math.min(1, blendA);
    cx.drawImage(blendSrc, 0, 0, W, H);
    cx.globalAlpha = 1;
  }
  if ($('#ckOn').checked) {
    const [kr, kg, kb] = hex2rgb($('#ckColor').value);
    const tol = +$('#ckTol').value;
    const img = cx.getImageData(0, 0, W, H);
    const d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      const dr = d[i] - kr, dg = d[i + 1] - kg, db = d[i + 2] - kb;
      const dist = Math.sqrt(dr * dr + dg * dg + db * db);
      if (dist < tol) d[i + 3] = 0;
      else if (dist < tol * 1.6) d[i + 3] = Math.round(255 * (dist - tol) / (tol * 0.6));
    }
    cx.putImageData(img, 0, 0);
  }
}

$('#eGo').onclick = async () => {
  if (!ed.clips.length) { $('#eStatus').textContent = 'ارفع فيديو الأول.'; return; }
  $('#eGo').disabled = true;
  $('#eStatus').textContent = 'بيصدّر… سيب الصفحة مفتوحة.';
  try {
    const W = ck.width, H = ck.height;
    const stream = ck.captureStream(30);
    let audioCtx = null, dest = null, hasAudio = false;
    try {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      /* resume() بيفضل معلّق لو مفيش تفاعل من المستخدم — مهلة وبعدها نكمّل */
      await Promise.race([audioCtx.resume(), new Promise(r => setTimeout(r, 800))]);
      const srcNode = audioCtx.createMediaElementSource(eVideo);
      dest = audioCtx.createMediaStreamDestination();
      srcNode.connect(dest); srcNode.connect(audioCtx.destination);
      const at = dest.stream.getAudioTracks();
      at.forEach(t => stream.addTrack(t));
      hasAudio = at.length > 0;
    } catch (e) { hasAudio = false; /* فيديو بدون صوت */ }
    /* MP4 الأول: حاوية WebM من MediaRecorder مبتكتبش Duration في الهيدر (المدة بتطلع N/A
       وبرامج المونتاج بتتعب معاها). MP4 من كروم بيكتب المدة صح — ولو مش مدعوم بنرجع لـWebM. */
    const cand = hasAudio
      ? ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp9', 'video/webm']
      : ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
    const mime = cand.find(m => { try { return MediaRecorder.isTypeSupported(m); } catch (e) { return false; } }) || 'video/webm';
    const isMp4 = mime.indexOf('mp4') >= 0;
    const ext = isMp4 ? 'mp4' : 'webm';
    const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 6_000_000 });
    const chunks = [];
    let recErr = null;
    rec.ondataavailable = e => e.data.size && chunks.push(e.data);
    rec.onerror = e => { recErr = (e && e.error && e.error.name) || 'recorder error'; };
    const stopped = new Promise(r => rec.onstop = r);
    drawEditorFrame();
    const recT0 = performance.now();
    rec.start(200);
    /* بنسجّل بس وقت الرسم. لازم نستنى الـrecorder يدخل حالة recording الأول —
       pause() قبل كده بتفشل بصمت والتسجيل بيفضل شغال خلال التحضير كله. */
    await new Promise(r => { const t = performance.now(); (function w() { if (rec.state === 'recording' || performance.now() - t > 600) return r(); setTimeout(w, 20); })(); });
    try { rec.pause(); } catch (e) {}
    await new Promise(r => { const t = performance.now(); (function w() { if (rec.state === 'paused' || performance.now() - t > 600) return r(); setTimeout(w, 20); })(); });
    /* حرس عام: مستحيل التصدير يعلّق أكتر من دقيقتين */
    const watchdog = setTimeout(() => { try { rec.stop(); } catch (e) {} }, 120000);

    const transMode = ($('#eTrans') && $('#eTrans').value) || 'cut';
    blendSrc = null; blendA = 0;
    for (let i = 0; i < ed.clips.length; i++) {
      const c = ed.clips[i];
      if (i === 0 || transMode === 'cut') { blendSrc = null; blendA = 0; }
      $('#eStatus').textContent = `بيصدّر المقطع ${i + 1} من ${ed.clips.length}…`;
      eVideo.src = c.url;
      eVideo.load();
      if (eVideo.readyState < 1) {
        await new Promise(r => { eVideo.onloadedmetadata = r; setTimeout(r, 3000); });
      }
      /* المدة ممكن تطلع Infinity (بلوب من MediaRecorder) — لازم رقم محدود وإلا التصدير يعلّق */
      let dur = (c.dur && isFinite(c.dur) && c.dur > 0) ? c.dur : 0;
      if (!dur) dur = (isFinite(eVideo.duration) && eVideo.duration > 0) ? eVideo.duration : 0;
      if (!dur) dur = 5;
      let st = Math.min(dur, (+$('#tStart').value / 100) * dur || 0);
      let en = Math.min(dur, (+$('#tEnd').value / 100) * dur || dur);
      if (!isFinite(en) || en <= st) en = Math.min(dur, st + 5);
      if (!isFinite(en) || en <= st) { st = 0; en = 5; }
      /* تشغيل حقيقي مُوقَّت: الصوت بيوصل للـrecorder، والمدة بتطابق المقطع المقصوص.
         لو المتصفح رفض التشغيل (autoplay) بنرجع لسحب الفريمات بالـseek (فيديو بدون صوت). */
      eVideo.volume = 1;
      /* تشغيل موثوق: نحاول بصوت، ولو المتصفح رفض (autoplay) نشغّل مكتوم —
         المكتوم مسموح دايماً، والمدة بتفضل صح. لو الاتنين فشلوا بنروح لمسار الـseek. */
      async function tryPlay(muted) {
        eVideo.muted = muted;
        try {
          await Promise.race([eVideo.play(), new Promise((_, rej) => setTimeout(() => rej(new Error('t')), 1500))]);
        } catch (e) {}
        const tp = performance.now();
        while (performance.now() - tp < 1600) {
          if (!eVideo.paused && eVideo.readyState >= 2) return true;
          await new Promise(r => setTimeout(r, 100));
        }
        return false;
      }
      let played = false, mutedPlay = false;
      window.__expDebug = { dur: dur, st: st, en: en, ready0: eVideo.readyState, vdur: String(eVideo.duration) };
      try {
        eVideo.currentTime = st;
        await new Promise(r => { eVideo.onseeked = r; setTimeout(r, 700); });
        played = await tryPlay(false);
        window.__expDebug.afterUnmuted = { played: played, ready: eVideo.readyState, paused: eVideo.paused, err: eVideo.error ? eVideo.error.code : null };
        if (!played) { played = await tryPlay(true); mutedPlay = played; }
        if (played && !mutedPlay) { try { eVideo.muted = false; } catch (e) {} }
      } catch (e) { played = false; window.__expDebug.ex = String(e).slice(0, 60); }
      window.__expDebug.final = { played: played, muted: mutedPlay, ready: eVideo.readyState };
      const fps = 24;
      try { rec.resume(); } catch (e) {}
      await new Promise(r => { const t = performance.now(); (function w() { if (rec.state === 'recording' || performance.now() - t > 600) return r(); setTimeout(w, 20); })(); });
      if (played) {
        /* الدقة: التسجيل بيوقّت بالساعة الحقيقية، فبنقف بساعة الحائط عند المدة المطلوبة
           (ناقص ~٠.١ث هي الفرق بين بداية التسجيل وبداية الحركة) */
        const targetDur = Math.max(0.15, (en - st) / (ed.speed || 1) - 0.015);   /* تعويض امتداد الفريم الأخير */
        const t0 = performance.now();
        while (performance.now() - t0 < targetDur * 1000 && !eVideo.ended) {
          applyBlend(eVideo.currentTime, st);
          drawEditorFrame();
          await new Promise(r => setTimeout(r, 1000 / fps));
        }
        eVideo.pause();
        try { rec.pause(); } catch (e) {}
      } else {
        /* مسار احتياطي سريع: 12 فريم/ثانية، مهلة seek 250ms، وعدّاد ظاهر */
        const ffps = 12;
        const frames = Math.min(30 * 60, Math.max(2, Math.round(((en - st) / (ed.speed || 1)) * ffps)));
        for (let f = 0; f < frames; f++) {
          const tt = st + (en - st) * (f / frames);
          if (f % 4 === 0) $('#eStatus').textContent = `بيصدّر المقطع ${i + 1} من ${ed.clips.length} — فريم ${f + 1} من ${frames}…`;
          eVideo.currentTime = tt;
          await new Promise(r => { let fin = false; const d = () => { if (!fin) { fin = true; r(); } }; eVideo.onseeked = d; setTimeout(d, 250); });
          applyBlend(tt, st);
          drawEditorFrame();
          await new Promise(r => setTimeout(r, 1000 / ffps));
        }
        try { rec.pause(); } catch (e) {}
      }
      const snap = document.createElement('canvas');
      snap.width = W; snap.height = H;
      snap.getContext('2d').drawImage(ck, 0, 0);
      blendSrc = snap; blendA = 0;
    }
    clearTimeout(watchdog);
    rec.stop();
    await stopped;
    let blob = new Blob(chunks, { type: isMp4 ? 'video/mp4' : 'video/webm' });
    if (!blob.size) throw new Error('المتصفح ماسجّلش ولا فريم (recorder: ' + (recErr || mime) + ') — جرّب تقفل التابات التانية وتصدّر تاني');
    /* المدة في الهيدر — عشان الملف يبقى له duration ويتعمله seek */
    /* ملاحظة: باتش كتابة Duration لسه تحت التجربة — مش مفعّل لحد ما يعدّي الاختبار
       (نسخة تحت التجربة كانت بتخرّب الملف، فالأمان إن التصدير يفضل زي ما هو دلوقتي) */
    const url = URL.createObjectURL(blob);
    const name = 'warsha-edit-' + Date.now().toString().slice(-5) + '.' + ext;
    /* النتيجة جوّه تاب المونتاج نفسه — مفيش تحويل لأي تاب تاني */
    const eo = $('#eOut'), ef = $('#eOutFrame'), edl = $('#eDl');
    if (eo) { eo.src = url; ef.hidden = false; eo.play().catch(() => {}); }
    if (edl) { edl.href = url; edl.hidden = false; edl.setAttribute('download', name); }
    const info = $('#eOutInfo');
    if (info) info.textContent = 'ملف ' + ext.toUpperCase() + ' · ' + Math.round(blob.size / 1024) + ' كيلوبايت · ' + mime.replace('video/', '');
    const v = $('#vOut'); if (v) v.src = url;
    $('#eStatus').textContent = 'خلص — ملف ' + ext.toUpperCase() + ' ' + Math.round(blob.size / 1024) +
      ' كيلوبايت. المشغّل تحت الكانفس، وزرار التنزيل تحته.';
    if (audioCtx) audioCtx.close();
  } catch (err) {
    $('#eStatus').textContent = 'حصل خطأ: ' + err.message;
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
