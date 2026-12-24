/* ============ ورشة — واجهة مكتبة القوالب ============
   جاليري بترقيم صفحات (٣٠ في الصفحة) + رسم كسول للصور المصغّرة (IntersectionObserver)
   الصور المصغّرة ثابتة — مفيش أي حركة مستمرة على الصفحة.
   المحرر: إطار ثابت، ومعاينة متحركة بس لما تضغط «معاينة»، وتصدير WebM + PNG من المتصفح.
*/
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const ARN = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);

const ASPECTS = { '16:9': [1280, 720], '9:16': [720, 1280], '1:1': [1080, 1080] };
const PAGE = 30;

/* دمج أسماء الأقسام القديمة في الجديدة */
const CATMAP = { 'افتتاحيات': 'إنترو', 'نهاية': 'أوترو', 'لوغو': 'لوجو', 'سبليت': 'عناوين' };
const ORDER = ['إنترو', 'أوترو', 'عناوين', 'ريلز', 'ستوري', 'سكوير', 'سوشيال', 'يوتيوب', 'ثامبنيل',
  'نص', 'كابشن', 'عدّاد', 'بيانات', 'أسعار', 'عروض', 'تعليمي', 'اقتباسات', 'أخبار', 'شهادة', 'بانر',
  'خريطة', 'لوجو', 'انتقالات'];
const catOf = t => CATMAP[t.cat] || t.cat;

const store = {
  get(id) { try { return JSON.parse(localStorage.getItem('warsha.tpl.' + id) || '{}'); } catch (e) { return {}; } },
  set(id, v) { try { localStorage.setItem('warsha.tpl.' + id, JSON.stringify(v)); } catch (e) {} }
};
function opts(tpl) {
  const o = {};
  tpl.fields.forEach(f => o[f.k] = f.def);
  return Object.assign(o, store.get(tpl.id));
}

/* ---------- الأقسام ---------- */
function allCats() {
  const seen = new Set(TPL.map(catOf));
  const out = ORDER.filter(c => seen.has(c));
  [...seen].forEach(c => { if (out.indexOf(c) < 0) out.push(c); });
  return out;
}
let curCat = 'الكل', curQ = '';

function renderTabs() {
  const tabs = $('#tabs');
  tabs.innerHTML = '';
  const mk = (label, val, n) => {
    const b = document.createElement('button');
    b.className = 'tab' + (val === curCat ? ' on' : '');
    b.textContent = label + ' ' + ARN(n);
    b.onclick = () => { curCat = val; curPage = 0; renderTabs(); renderGrid(true); window.scrollTo({ top: 0, behavior: 'instant' }); };
    tabs.appendChild(b);
  };
  mk('كل القوالب', 'الكل', TPL.length);
  allCats().forEach(c => mk(c, c, TPL.filter(t => catOf(t) === c).length));
}

/* ---------- الجاليري ---------- */
let filtered = [], curPage = 0, drawn = 0;
const io = ('IntersectionObserver' in window) ? new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (en.isIntersecting) { io.unobserve(en.target); paint(en.target); }
  });
}, { rootMargin: '300px' }) : null;

function paint(cv) {
  if (cv.dataset.done) return;
  const tpl = tplById(cv.dataset.id);
  if (!tpl) return;
  cv.dataset.done = '1';
  const ctx = cv.getContext('2d');
  try { drawFrame(ctx, cv.width, cv.height, tpl, posterP(tpl), opts(tpl)); } catch (e) {}
}

function cardFor(tpl) {
  const card = document.createElement('div');
  card.className = 'card';
  const cv = document.createElement('canvas');
  const asp = tpl.asp || '16:9';
  if (asp === '9:16') { cv.width = 252; cv.height = 448; card.classList.add('v'); }
  else if (asp === '1:1') { cv.width = 320; cv.height = 320; card.classList.add('sq'); }
  else { cv.width = 448; cv.height = 252; }
  cv.dataset.id = tpl.id;
  const meta = document.createElement('div');
  meta.className = 'meta';
  const n = document.createElement('b'); n.textContent = tpl.name;
  const s = document.createElement('span'); s.textContent = tpl.ar || '';
  const d = document.createElement('i'); d.className = 'dur'; d.textContent = catOf(tpl) + ' · ' + ARN(Math.round(tpl.dur)) + ' ث';
  meta.appendChild(n); meta.appendChild(s); meta.appendChild(d);
  card.appendChild(cv); card.appendChild(meta);
  card.onclick = () => openEditor(tpl);
  return card;
}

function renderGrid(reset) {
  const grid = $('#grid');
  if (reset) { grid.innerHTML = ''; curPage = 0; }
  const q = curQ.trim();
  if (reset || !filtered.length) {
    filtered = TPL.filter(t => {
      if (curCat !== 'الكل' && catOf(t) !== curCat) return false;
      if (q && (t.name + ' ' + (t.ar || '') + ' ' + catOf(t)).indexOf(q) < 0) return false;
      return true;
    });
  }
  if (!filtered.length) {
    grid.innerHTML = '<p class="empty">مفيش قالب بالاسم ده. جرّب كلمة تانية.</p>';
    $('#more').style.display = 'none';
    $('#shown').textContent = '';
    return;
  }
  const start = curPage * PAGE, slice = filtered.slice(start, start + PAGE);
  const frag = document.createDocumentFragment();
  slice.forEach(t => {
    const c = cardFor(t);
    frag.appendChild(c);
    const cv = c.querySelector('canvas');
    if (io) io.observe(cv); else paint(cv);
  });
  grid.appendChild(frag);
  curPage++;
  drawn = Math.min(filtered.length, curPage * PAGE);
  $('#shown').textContent = ARN(drawn) + ' من ' + ARN(filtered.length);
  $('#more').style.display = drawn < filtered.length ? '' : 'none';
  if (drawn < filtered.length) $('#more').textContent = 'اعرض ' + ARN(Math.min(PAGE, filtered.length - drawn)) + ' كمان';
  /* الكروت اللي برّه الشاشة بتترسم بعد ما الصفحة تهدا — عشان تفضل سريعة وأول ما توصلها تكون جاهزة */
  const paintRest = () => $$('.card canvas:not([data-done])').forEach(paint);
  if (window.requestIdleCallback) requestIdleCallback(paintRest, { timeout: 1200 });
  else setTimeout(paintRest, 300);
}

/* ---------- المحرر ---------- */
const ed = { tpl: null, o: null, aspect: '16:9', playing: false, t0: 0, raf: 0, p: 0 };
function openEditor(tpl) {
  ed.tpl = tpl; ed.o = opts(tpl);
  ed.aspect = tpl.asp || '16:9';
  ed.playing = false; ed.p = posterP(tpl);
  $('#ed').classList.add('on');
  $('#edTitle').textContent = tpl.name;
  $('#edDur').textContent = catOf(tpl) + ' · ' + ARN(Math.round(tpl.dur)) + ' ثانية · ' + ed.aspect;
  $('#edDesc').textContent = tpl.ar || '';
  $$('#edAspect button').forEach(b => b.classList.toggle('on', b.dataset.a === ed.aspect));
  buildFields();
  sizeCanvas();
  paintEd();
  $('#edStat').textContent = '';
  $('#edPlay').textContent = 'معاينة';
  document.body.style.overflow = 'hidden';
  try { history.replaceState(null, '', '?t=' + encodeURIComponent(tpl.id)); } catch (e) {}
}
function closeEditor() {
  $('#ed').classList.remove('on');
  cancelAnimationFrame(ed.raf);
  ed.playing = false;
  document.body.style.overflow = '';
  try { history.replaceState(null, '', location.pathname); } catch (e) {}
}
function sizeCanvas() {
  const [w, h] = ASPECTS[ed.aspect] || ASPECTS['16:9'];
  const cv = $('#edCanvas');
  cv.width = w; cv.height = h;
}
function paintEd() {
  const cv = $('#edCanvas');
  drawFrame(cv.getContext('2d'), cv.width, cv.height, ed.tpl, ed.p, ed.o);
}
function buildFields() {
  const box = $('#edFields');
  box.innerHTML = '';
  if (!ed.tpl.fields.length) {
    box.innerHTML = '<p class="note">القالب ده انتقال — مفيش نصوص تتعدّل فيه، تقدر تغيّر نسبة الأبعاد وتصدّر على طول.</p>';
    return;
  }
  ed.tpl.fields.forEach(f => {
    const l = document.createElement('label');
    l.textContent = f.label;
    box.appendChild(l);
    let inp;
    if (f.type === 'color') { inp = document.createElement('input'); inp.type = 'color'; }
    else if (String(f.def).length > 26) { inp = document.createElement('textarea'); inp.rows = 2; }
    else { inp = document.createElement('input'); inp.type = 'text'; }
    inp.value = ed.o[f.k];
    inp.oninput = () => {
      ed.o[f.k] = inp.value;
      store.set(ed.tpl.id, ed.o);
      if (!ed.playing) paintEd();
    };
    box.appendChild(inp);
  });
}
function playLoop() {
  const cv = $('#edCanvas');
  const dur = ed.tpl.dur || 4;
  const t0 = performance.now() - ed.p * dur * 1000;
  const step = () => {
    if (!ed.playing) return;
    ed.p = (((performance.now() - t0) / 1000) % dur) / dur;
    drawFrame(cv.getContext('2d'), cv.width, cv.height, ed.tpl, ed.p, ed.o);
    ed.raf = requestAnimationFrame(step);
  };
  ed.raf = requestAnimationFrame(step);
}

/* ---------- التصدير ---------- */
function exportVideo() {
  const [W, H] = ASPECTS[ed.aspect] || ASPECTS['16:9'];
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d');
  if (typeof MediaRecorder === 'undefined' || !cv.captureStream) { $('#edStat').textContent = 'المتصفح ده مش بيدعم التسجيل — جرّب Chrome.'; return; }
  const stream = cv.captureStream(30);
  const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9') ? 'video/webm;codecs=vp9' : 'video/webm';
  let rec;
  try { rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 8_000_000 }); }
  catch (e) { $('#edStat').textContent = 'المتصفح مش بيدعم التسجيل — جرّب Chrome.'; return; }
  const chunks = [];
  rec.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
  const done = new Promise(r => rec.onstop = r);
  $('#edRec').disabled = true;
  $('#edStat').textContent = 'بيصدّر… سيب الصفحة مفتوحة.';
  const dur = ed.tpl.dur || 4, t0 = performance.now();
  ed.playing = false;
  cancelAnimationFrame(ed.raf);
  rec.start(100);
  (function frame() {
    const t = (performance.now() - t0) / 1000;
    const p = Math.min(1, t / dur);
    drawFrame(ctx, W, H, ed.tpl, p, ed.o);
    $('#edStat').textContent = 'بيصدّر… ' + ARN(Math.round(p * 100)) + '٪';
    if (p < 1) requestAnimationFrame(frame);
    else setTimeout(() => rec.stop(), 220);
  })();
  done.then(() => {
    const blob = new Blob(chunks, { type: 'video/webm' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'warsha-' + ed.tpl.id + '.webm';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
    $('#edStat').textContent = 'تم — الفيديو اتنزّل (' + ARN(Math.round(dur)) + ' ثانية، ' + ARN(Math.round(blob.size / 1024)) + ' كيلوبايت).';
    $('#edRec').disabled = false;
    window.__lastExport = { kind: 'video', bytes: blob.size, dur, w: W, h: H, id: ed.tpl.id };
  });
}
function exportPng() {
  const cv = $('#edCanvas');
  const url = cv.toDataURL('image/png');
  const a = document.createElement('a');
  a.href = url; a.download = 'warsha-' + ed.tpl.id + '.png';
  document.body.appendChild(a); a.click(); a.remove();
  $('#edStat').textContent = 'الصورة اتنزلت PNG (' + ARN(cv.width) + '×' + ARN(cv.height) + ').';
  window.__lastExport = { kind: 'png', bytes: Math.round(url.length * .75), w: cv.width, h: cv.height, id: ed.tpl.id };
}

/* ---------- التوصيلات ---------- */
$('#edX').onclick = closeEditor;
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeEditor(); });
$('#edPlay').onclick = () => {
  ed.playing = !ed.playing;
  $('#edPlay').textContent = ed.playing ? 'وقّف' : 'معاينة';
  if (ed.playing) playLoop();
  else { cancelAnimationFrame(ed.raf); paintEd(); }
};
$('#edRec').onclick = exportVideo;
$('#edPng').onclick = exportPng;
$$('#edAspect button').forEach(b => b.onclick = () => {
  ed.aspect = b.dataset.a;
  $$('#edAspect button').forEach(x => x.classList.toggle('on', x === b));
  sizeCanvas();
  if (!ed.playing) paintEd();
});
$('#more').onclick = () => renderGrid(false);
$('#q').oninput = e => { curQ = e.target.value; renderGrid(true); };

/* تحميل تلقائي لما توصل لآخر الصفحة */
if ('IntersectionObserver' in window) {
  new IntersectionObserver(en => { if (en[0].isIntersecting && $('#more').style.display !== 'none') renderGrid(false); },
    { rootMargin: '400px' }).observe($('#more'));
}

/* ---------- بداية ---------- */
document.fonts.ready.then(() => {
  const cEl = $('#tplCount'); if (cEl) cEl.textContent = ARN(TPL.length);
  renderTabs();
  renderGrid(true);
  const q = new URLSearchParams(location.search).get('t') || (location.hash.startsWith('#t=') ? location.hash.slice(3) : '');
  if (q) { const tpl = tplById(q); if (tpl) setTimeout(() => openEditor(tpl), 80); }
});
