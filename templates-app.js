/* ============ ورشة — واجهة مكتبة القوالب ============ */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const ARN = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);

const ASPECTS = { '16:9': [1280, 720], '9:16': [720, 1280], '1:1': [1080, 1080] };
const DEF_ASPECT = { tiktok: '9:16', story: '9:16', lowerthird: '16:9' };

const store = {
  get(id) { try { return JSON.parse(localStorage.getItem('warsha.tpl.' + id) || '{}'); } catch (e) { return {}; } },
  set(id, v) { try { localStorage.setItem('warsha.tpl.' + id, JSON.stringify(v)); } catch (e) {} }
};
function opts(tpl) {
  const o = {};
  tpl.fields.forEach(f => o[f.k] = f.def);
  return Object.assign(o, store.get(tpl.id));
}

/* ---------- gallery ---------- */
let curCat = 'الكل';
function renderTabs() {
  const tabs = $('#tabs');
  tabs.innerHTML = '';
  CATS.forEach(c => {
    const b = document.createElement('button');
    b.className = 'tab' + (c === curCat ? ' on' : '');
    b.textContent = c === 'الكل' ? 'كل القوالب (' + ARN(TPL.length) + ')' : c;
    b.onclick = () => { curCat = c; renderTabs(); renderGrid(); };
    tabs.appendChild(b);
  });
}

let cards = [];
function renderGrid() {
  const grid = $('#grid');
  grid.innerHTML = '';
  cards = [];
  TPL.filter(t => curCat === 'الكل' || t.cat === curCat).forEach(tpl => {
    const card = document.createElement('div');
    card.className = 'card';
    const cv = document.createElement('canvas');
    cv.width = 480; cv.height = 270;
    const meta = document.createElement('div');
    meta.className = 'meta';
    meta.innerHTML = `<b>${tpl.name}</b><span>${tpl.ar}</span><i class="dur">${ARN(tpl.dur)} ثانية</i>`;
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
      drawFrame(c.ctx, el.width, el.height, c.tpl, p, c.o);
    });
  }
  requestAnimationFrame(loop);
}

/* ---------- editor ---------- */
const ed = { tpl: null, o: null, aspect: '16:9', playing: true, t0: 0, raf: 0, fixedP: null };
function openEditor(tpl) {
  ed.tpl = tpl; ed.o = opts(tpl);
  ed.aspect = DEF_ASPECT[tpl.id] || '16:9';
  ed.playing = true; ed.t0 = performance.now(); ed.fixedP = null;
  $('#ed').classList.add('on');
  $('#edTitle').textContent = tpl.name;
  $('#edDur').textContent = ARN(tpl.dur) + ' ثانية · ' + tpl.cat;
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
      if (!ed.playing) { drawFrame($('#edCanvas').getContext('2d'), $('#edCanvas').width, $('#edCanvas').height, ed.tpl, ed.fixedP ?? .7, ed.o); }
    };
    box.appendChild(inp);
  });
}
function edLoop() {
  const cv = $('#edCanvas'), ctx = cv.getContext('2d');
  if (ed.playing) {
    const p = ((performance.now() - ed.t0) / 1000 % ed.tpl.dur) / ed.tpl.dur;
    ed.fixedP = null;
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
  renderTabs();
  renderGrid();
  requestAnimationFrame(loop);
  const q = new URLSearchParams(location.search).get('t') || (location.hash.startsWith('#t=') ? location.hash.slice(3) : '');
  if (q) { const tpl = tplById(q); if (tpl) setTimeout(() => openEditor(tpl), 120); }
});
