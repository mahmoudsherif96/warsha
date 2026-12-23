/* ============ ورشة — واجهة مكتبة القوالب ============ */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const ARN = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);

const ASPECTS = { '16:9': [1280, 720], '9:16': [720, 1280], '1:1': [1080, 1080] };
const DEF_ASPECT = { tiktok: '9:16', story: '9:16', 's-hook': '9:16', 's-poll': '9:16', 's-count': '9:16', 'v-story-q': '9:16', 'v-reel-steps': '9:16', 'c-side': '9:16' };

const store = {
  get(id) { try { return JSON.parse(localStorage.getItem('warsha.tpl.' + id) || '{}'); } catch (e) { return {}; } },
  set(id, v) { try { localStorage.setItem('warsha.tpl.' + id, JSON.stringify(v)); } catch (e) {} }
};
function opts(tpl) {
  const o = {};
  tpl.fields.forEach(f => o[f.k] = f.def);
  return Object.assign(o, store.get(tpl.id));
}

/* ---------- thumbnails: skip text too small to read at card size ---------- */
let __origText = null;
function setThumbMode(on) {
  if (on) {
    if (!__origText) __origText = text;
    const orig = __origText;
    window.text = function (ctx, str, x, y, o) {
      const opt = o || {};
      const size = opt.size || 64;
      const m = Math.min(ctx.canvas.width, ctx.canvas.height);
      if (size < m * 0.055) return;
      return orig(ctx, str, x, y, opt);
    };
  } else if (__origText) {
    window.text = __origText;
  }
}

/* ---------- gallery ---------- */
const CATMAP = { 'افتتاحيات': 'إنترو', 'نهاية': 'أوترو', 'عناوين': 'كارت عنوان', 'لوغو': 'لوجو' };
const ORDER = ['إنترو', 'أوترو', 'كارت عنوان', 'ريلز', 'ستوري', 'سكوير', 'سوشيال', 'يوتيوب', 'ثامبنيل',
  'سبليت', 'نص', 'عدّاد', 'خريطة', 'شهادة', 'بانر', 'أسعار', 'لوغو', 'كابشن', 'انتقالات', 'عروض',
  'تعليمي', 'اقتباسات', 'أخبار', 'بيانات'];
function catOf(t) { return CATMAP[t.cat] || t.cat; }
function aspectOf(t) {
  const tag = t.tag || '';
  if (tag.indexOf('٩:١٦') > -1) return '9:16';
  if (tag.indexOf('١:١') > -1) return '1:1';
  if (tag.indexOf('١٦:٩') > -1) return '16:9';
  return DEF_ASPECT[t.id] || '16:9';
}
function allCats() {
  const seen = new Set(TPL.map(catOf));
  const out = ORDER.filter(c => seen.has(c));
  [...seen].forEach(c => { if (out.indexOf(c) < 0) out.push(c); });
  return out;
}
let curCat = 'الكل';
function renderTabs() {
  const tabs = $('#tabs');
  tabs.innerHTML = '';
  const cats = allCats();
  const total = TPL.length;
  const b0 = document.createElement('button');
  b0.className = 'tab' + (curCat === 'الكل' ? ' on' : '');
  b0.textContent = 'كل القوالب (' + ARN(total) + ')';
  b0.onclick = () => { curCat = 'الكل'; renderTabs(); renderGrid(); };
  tabs.appendChild(b0);
  cats.forEach(c => {
    const n = TPL.filter(t => catOf(t) === c).length;
    const b = document.createElement('button');
    b.className = 'tab' + (c === curCat ? ' on' : '');
    b.textContent = c + ' ' + ARN(n);
    b.onclick = () => { curCat = c; renderTabs(); renderGrid(); };
    tabs.appendChild(b);
  });
}

let cards = [];
function renderGrid() {
  const grid = $('#grid');
  grid.innerHTML = '';
  cards = [];
  const q = ($('#q') && $('#q').value || '').trim();
  const list = TPL.filter(t => {
    if (curCat !== 'الكل' && catOf(t) !== curCat) return false;
    if (q && (t.name + ' ' + t.ar + ' ' + (t.tag || '')).indexOf(q) < 0) return false;
    return true;
  });
  if (!list.length) grid.innerHTML = '<p style="color:#9aa3b2;font-size:13px">مفيش قالب بالاسم ده.</p>';
  list.forEach(tpl => {
    const card = document.createElement('div');
    card.className = 'card';
    const cv = document.createElement('canvas');
    const asp = aspectOf(tpl);
    if (asp === '9:16') { cv.width = 360; cv.height = 640; card.classList.add('v'); }
    else if (asp === '1:1') { cv.width = 480; cv.height = 480; card.classList.add('sq'); }
    else { cv.width = 640; cv.height = 360; }
    const meta = document.createElement('div');
    meta.className = 'meta';
    meta.innerHTML = `<b>${tpl.name}</b><span>${tpl.ar}</span><i class="dur">${tpl.tag ? tpl.tag + ' · ' : ''}${ARN(tpl.dur)} ثانية</i>`;
    card.appendChild(cv);
    card.appendChild(meta);
    card.onclick = () => openEditor(tpl);
    grid.appendChild(card);
    cards.push({ tpl, cv, ctx: cv.getContext('2d'), o: opts(tpl), t0: performance.now() - tpl.dur * 300 });
  });
}

let last = 0;
function loop(now) {
  const fps = 1000 / 12;
  if (now - last > fps) {
    last = now;
    cards.forEach(c => {
      const el = c.cv;
      const r = el.getBoundingClientRect();
      if (r.bottom < -80 || r.top > innerHeight + 80) return;
      const p = ((now - c.t0) / 1000 % c.tpl.dur) / c.tpl.dur;
      setThumbMode(true);
      drawFrame(c.ctx, el.width, el.height, c.tpl, p, c.o);
      setThumbMode(false);
    });
  }
  requestAnimationFrame(loop);
}

/* ---------- editor ---------- */
const ed = { tpl: null, o: null, aspect: '16:9', playing: true, t0: 0, raf: 0, fixedP: null };
function openEditor(tpl) {
  ed.tpl = tpl; ed.o = opts(tpl);
  ed.aspect = aspectOf(tpl);
  ed.playing = true; ed.t0 = performance.now(); ed.fixedP = null;
  $('#ed').classList.add('on');
  $('#edTitle').textContent = tpl.name;
  $('#edDur').textContent = ARN(tpl.dur) + ' ثانية · ' + catOf(tpl);
  $('#edDesc').textContent = tpl.ar;
  $$('#edAspect button').forEach(b => b.classList.toggle('on', b.dataset.a === ed.aspect));
  buildFields();
  sizeCanvas();
  $('#edStat').textContent = '';
  cancelAnimationFrame(ed.raf);
  edLoop();
  document.body.style.overflow = 'hidden';
}
function closeEditor() {
  $('#ed').classList.remove('on');
  cancelAnimationFrame(ed.raf);
  document.body.style.overflow = '';
}
function sizeCanvas() {
  const [w, h] = ASPECTS[ed.aspect];
  const cv = $('#edCanvas');
  cv.width = w; cv.height = h;
  cv.style.maxHeight = '70vh';
}
function buildFields() {
  const box = $('#edFields');
  box.innerHTML = '';
  ed.tpl.fields.forEach(f => {
    const l = document.createElement('label');
    l.textContent = f.label;
    box.appendChild(l);
    let inp;
    if (f.type === 'color') { inp = document.createElement('input'); inp.type = 'color'; }
    else if (String(f.def).length > 26) { inp = document.createElement('textarea'); inp.rows = 2; inp.type = 'text'; }
    else { inp = document.createElement('input'); inp.type = 'text'; }
    inp.value = ed.o[f.k];
    inp.oninput = () => {
      ed.o[f.k] = inp.value;
      store.set(ed.tpl.id, ed.o);
      if (!ed.playing) { setThumbMode(false); drawFrame($('#edCanvas').getContext('2d'), $('#edCanvas').width, $('#edCanvas').height, ed.tpl, ed.fixedP ?? .7, ed.o); }
    };
    box.appendChild(inp);
  });
}
function edLoop() {
  const cv = $('#edCanvas'), ctx = cv.getContext('2d');
  if (ed.playing) {
    const p = ((performance.now() - ed.t0) / 1000 % ed.tpl.dur) / ed.tpl.dur;
    ed.fixedP = null;
    setThumbMode(false);
    drawFrame(ctx, cv.width, cv.height, ed.tpl, p, ed.o);
  }
  ed.raf = requestAnimationFrame(edLoop);
}

/* ---------- export ---------- */
function exportVideo() {
  const [W, H] = ASPECTS[ed.aspect];
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d');
  const stream = cv.captureStream(30);
  const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9') ? 'video/webm;codecs=vp9' : 'video/webm';
  let rec;
  try { rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 8_000_000 }); }
  catch (e) { $('#edStat').textContent = 'المتصفح مش بيدعم التسجيل — جرّب Chrome.'; return; }
  const chunks = [];
  rec.ondataavailable = e => e.data.size && chunks.push(e.data);
  const done = new Promise(r => rec.onstop = r);
  $('#edRec').disabled = true;
  $('#edStat').textContent = 'بيصدّر… سيب الصفحة مفتوحة.';
  const dur = ed.tpl.dur;
  const t0 = performance.now();
  rec.start(100);
  (function frame() {
    const t = (performance.now() - t0) / 1000;
    const p = Math.min(1, t / dur);
    drawFrame(ctx, W, H, ed.tpl, p, ed.o);
    $('#edStat').textContent = 'بيصدّر… ' + ARN(Math.round(p * 100)) + '٪';
    if (p < 1) requestAnimationFrame(frame);
    else {
      setTimeout(() => rec.stop(), 260);
    }
  })();
  done.then(() => {
    const blob = new Blob(chunks, { type: 'video/webm' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'warsha-' + ed.tpl.id + '.webm';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
    $('#edStat').textContent = 'تم التصدير — الفيديو اتنزّل (' + ARN(dur) + ' ثانية).';
    $('#edRec').disabled = false;
  });
}
function exportPng() {
  const cv = $('#edCanvas');
  const a = document.createElement('a');
  a.href = cv.toDataURL('image/png');
  a.download = 'warsha-' + ed.tpl.id + '.png';
  document.body.appendChild(a); a.click(); a.remove();
  $('#edStat').textContent = 'الصورة اتنزلت PNG.';
}

/* ---------- wires ---------- */
$('#edX').onclick = closeEditor;
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeEditor(); });
$('#edPlay').onclick = () => {
  ed.playing = !ed.playing;
  $('#edPlay').textContent = ed.playing ? 'معاينة' : 'كمّل';
  if (ed.playing) ed.t0 = performance.now() - (ed.fixedP || 0) * ed.tpl.dur * 1000;
  else ed.fixedP = ed.fixedP ?? ((performance.now() - ed.t0) / 1000 % ed.tpl.dur) / ed.tpl.dur;
};
$('#edRec').onclick = exportVideo;
$('#edPng').onclick = exportPng;
$$('#edAspect button').forEach(b => b.onclick = () => {
  ed.aspect = b.dataset.a;
  $$('#edAspect button').forEach(x => x.classList.toggle('on', x === b));
  sizeCanvas();
});

/* ---------- start ---------- */
document.fonts.ready.then(() => {
  const cEl = $('#tplCount'); if (cEl) cEl.textContent = ARN(TPL.length);
  const qEl = $('#q'); if (qEl) qEl.oninput = () => renderGrid();
  renderTabs();
  renderGrid();
  requestAnimationFrame(loop);
  const q = new URLSearchParams(location.search).get('t') || (location.hash.startsWith('#t=') ? location.hash.slice(3) : '');
  if (q) { const tpl = tplById(q); if (tpl) setTimeout(() => openEditor(tpl), 120); }
});
