/* ورشة — ٤ استوديوهات: الصور، الفيديو، المونتاج، الصوت */
(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => [...(r || document).querySelectorAll(s)];

  const STUDIOS = {
    image: { name: 'استوديو الصور', ico: '✦', tools: [
      { id: 'image', t: 'توليد صور' }, { id: 'bg', t: 'تفريغ الخلفية' },
      { id: 'upscale', t: 'رفع الجودة' }, { id: 'inpaint', t: 'تعديل عنصر' } ] },
    video: { name: 'استوديو الفيديو', ico: '▶', tools: [
      { id: 'video', t: 'صورة لفيديو' }, { id: 't2v', t: 'صورة متحركة من نص' },
      { id: 'ltx', t: 'توليد فيديو AI (Hugging Face)' }, { id: 'social', t: 'فيديو سوشيال' } ] },
    edit: { name: 'استوديو المونتاج', ico: '✂', tools: [
      { id: 'edit', t: 'قص ودمج' }, { id: 'caption', t: 'ترجمة تلقائية' },
      { id: 'lut', t: 'فلاتر وLUT' }, { id: 'trans', t: 'انتقالات' } ] },
    audio: { name: 'استوديو الصوت', ico: '♪', tools: [
      { id: 'tts', t: 'نص لصوت' }, { id: 'denoise', t: 'عزل ضوضاء' }, { id: 'sfx', t: 'مؤثرات' } ] }
  };

  let current = 'image';

  function chipRow(studio) {
    const s = STUDIOS[studio];
    $('#studioName').textContent = s.name;
    $('#studioIco').textContent = s.ico;
    $('#studioTools').innerHTML = s.tools.map((t, i) =>
      `<button class="st-chip${i === 0 ? ' active' : ''}" data-tool="${t.id}">${t.t}</button>`).join('');
    $$('#studioTools .st-chip').forEach(b => b.onclick = () => showTool(b.dataset.tool));
  }

  function showTool(id) {
    $$('#studioTools .st-chip').forEach(x => x.classList.toggle('active', x.dataset.tool === id));
    let paneId = id;
    if (id === 'lut' || id === 'trans') paneId = 'edit';
    if (id === 'ltx') paneId = 'ltx';
    $$('.pane').forEach(p => p.classList.toggle('active', p.id === 'pane-' + paneId));
    if (id === 'lut') { const l = $('#luts'); if (l) { l.scrollIntoView({ block: 'center', behavior: 'smooth' }); l.classList.add('flash'); setTimeout(() => l.classList.remove('flash'), 1200); } }
    if (id === 'trans') { const s = $('#eTrans'); if (s) { s.scrollIntoView({ block: 'center', behavior: 'smooth' }); s.classList.add('flash'); setTimeout(() => s.classList.remove('flash'), 1200); } }
  }

  function openStudio(key) {
    current = key;
    chipRow(key);
    const p = $('#panel');
    if (p) { p.classList.add('on'); p.setAttribute('aria-hidden', 'false'); }
    const bar = $('#studios');
    if (bar) bar.classList.add('hide');
    showTool(STUDIOS[key].tools[0].id);
  }

  window.WarshaStudios = { open: openStudio, showTool };

  function init() {
    const bar = $('#studios');
    if (!bar) return;
    $$('#studios .st-btn').forEach(b => {
      if (b.dataset.group) {
        b.onclick = () => {
          const bar = $('#studios'); if (bar) bar.classList.add('hide');
          try { window.Warsha.onGroup(b.dataset.group); } catch (e) {}
        };
      } else {
        b.onclick = () => openStudio(b.dataset.studio);
      }
    });
    const px = $('#panelX');
    if (px) px.addEventListener('click', () => { const bar2 = $('#studios'); if (bar2) bar2.classList.remove('hide'); });

    /* ---------- تفريغ الخلفية ---------- */
    let bgSrc = null;
    $('#bgFile').onchange = e => {
      const f = e.target.files[0]; if (!f) return;
      const img = new Image();
      img.onload = () => { bgSrc = img; $('#bgStatus').textContent = `الصورة: ${img.width}×${img.height} — اضغط «شيل الخلفية».`; };
      img.src = URL.createObjectURL(f);
    };
    $('#bgGo').onclick = () => {
      if (!bgSrc) { $('#bgStatus').textContent = 'ارفع صورة الأول.'; return; }
      const tol = +$('#bgTol').value;
      const w = bgSrc.width, h = bgSrc.height;
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const x = c.getContext('2d', { willReadFrequently: true });
      x.drawImage(bgSrc, 0, 0);
      const d = x.getImageData(0, 0, w, h), a = d.data;
      // نجمع لون الخلفية من الأركان
      const corners = [[0, 0], [w - 1, 0], [0, h - 1], [w - 1, h - 1]];
      const base = corners.map(([cx, cy]) => { const i = (cy * w + cx) * 4; return [a[i], a[i + 1], a[i + 2]]; });
      const dist = (i, col) => Math.sqrt((a[i] - col[0]) ** 2 + (a[i + 1] - col[1]) ** 2 + (a[i + 2] - col[2]) ** 2);
      const near = i => base.some(col => dist(i, col) < tol);
      // فلود فيل من الحدود
      const seen = new Uint8Array(w * h), stack = [];
      for (let X = 0; X < w; X++) { stack.push([X, 0], [X, h - 1]); }
      for (let Y = 0; Y < h; Y++) { stack.push([0, Y], [w - 1, Y]); }
      while (stack.length) {
        const [X, Y] = stack.pop();
        if (X < 0 || Y < 0 || X >= w || Y >= h) continue;
        const p = Y * w + X;
        if (seen[p]) continue;
        if (!near(p * 4)) continue;
        seen[p] = 1; a[p * 4 + 3] = 0;
        stack.push([X + 1, Y], [X - 1, Y], [X, Y + 1], [X, Y - 1]);
      }
      x.putImageData(d, 0, 0);
      const out = $('#bgOut'); out.width = w; out.height = h;
      out.getContext('2d').drawImage(c, 0, 0);
      $('#bgFrame').classList.add('checker');
      $('#bgDl').href = c.toDataURL('image/png');
      $('#bgDl').hidden = false;
      $('#bgStatus').textContent = 'اتشالت — نزّل PNG بخلفية شفافة. لو فيه بقايا، زوّد الحساسية وجرّب تاني.';
    };

    /* ---------- رفع الجودة ---------- */
    let upSrc = null;
    $('#upFile').onchange = e => {
      const f = e.target.files[0]; if (!f) return;
      const img = new Image();
      img.onload = () => { upSrc = img; $('#upStatus').textContent = `الصورة: ${img.width}×${img.height}`; };
      img.src = URL.createObjectURL(f);
    };
    $('#upGo').onclick = () => {
      if (!upSrc) { $('#upStatus').textContent = 'ارفع صورة الأول.'; return; }
      const k = +$('#upFactor').value, sharp = +$('#upSharp').value / 100;
      const w = Math.round(upSrc.width * k), h = Math.round(upSrc.height * k);
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const x = c.getContext('2d');
      x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
      x.drawImage(upSrc, 0, 0, w, h);
      if (sharp > 0) {
        const src = x.getImageData(0, 0, w, h), out = x.createImageData(w, h);
        const s = src.data, o = out.data;
        const kernel = [0, -1, 0, -1, 5, -1, 0, -1, 0];
        for (let y = 0; y < h; y++) for (let X = 0; X < w; X++) {
          const i = (y * w + X) * 4;
          for (let ch = 0; ch < 3; ch++) {
            let v = 0;
            for (let ky = -1; ky <= 1; ky++) for (let kx = -1; kx <= 1; kx++) {
              const yy = Math.min(h - 1, Math.max(0, y + ky)), xx = Math.min(w - 1, Math.max(0, X + kx));
              v += s[(yy * w + xx) * 4 + ch] * kernel[(ky + 1) * 3 + (kx + 1)];
            }
            o[i + ch] = Math.max(0, Math.min(255, s[i + ch] * (1 - sharp) + v * sharp));
          }
          o[i + 3] = s[i + 3];
        }
        x.putImageData(out, 0, 0);
      }
      const out = $('#upOut'); out.width = w; out.height = h;
      out.getContext('2d').drawImage(c, 0, 0);
      $('#upDl').href = c.toDataURL('image/png');
      $('#upDl').hidden = false;
      $('#upStatus').textContent = `بقت ${w}×${h}. الحِدّة بتتظبط من السلايدر.`;
    };

    /* ---------- نص لصوت ---------- */
    let voices = [];
    function loadVoices() {
      voices = (window.speechSynthesis ? speechSynthesis.getVoices() : []).filter(v => /^ar/i.test(v.lang));
      const sel = $('#ttsVoice');
      if (!sel) return;
      if (!voices.length) { sel.innerHTML = '<option value="">مفيش صوت عربي على الجهاز</option>'; return; }
      sel.innerHTML = voices.map((v, i) => `<option value="${i}">${v.name} — ${v.lang}</option>`).join('');
    }
    if (window.speechSynthesis) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
    $('#ttsGo').onclick = () => {
      const txt = $('#ttsText').value.trim();
      if (!txt) { $('#ttsStatus').textContent = 'اكتب النص الأول.'; return; }
      if (!window.speechSynthesis) { $('#ttsStatus').textContent = 'المتصفح ده مش بيدعم النطق.'; return; }
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(txt);
      const v = voices[+$('#ttsVoice').value];
      if (v) u.voice = v;
      u.lang = v ? v.lang : 'ar-EG';
      u.rate = +$('#ttsRate').value; u.pitch = +$('#ttsPitch').value;
      u.onend = () => $('#ttsStatus').textContent = 'خلص.';
      speechSynthesis.speak(u);
      $('#ttsStatus').textContent = 'بيتكلم…';
    };
    $('#ttsStop').onclick = () => { if (window.speechSynthesis) speechSynthesis.cancel(); $('#ttsStatus').textContent = 'وقفت.'; };

    /* ملف MP3 للمونتاج: خدمة نطق جوجل المجانية عن طريق وسيط عام (CORS) — من غير حساب */
    function ttsChunks(txt, max = 170) {
      const out = []; let cur = '';
      for (const w of txt.split(/\s+/)) {
        if ((cur + ' ' + w).trim().length > max) { if (cur) out.push(cur); cur = w; }
        else cur = (cur + ' ' + w).trim();
      }
      if (cur) out.push(cur);
      return out;
    }
    async function ttsPart(part) {
      const target = 'https://translate.google.com/translate_tts?ie=UTF-8&q=' +
        encodeURIComponent(part) + '&tl=ar&client=tw-ob&ttsspeed=1';
      const url = 'https://api.allorigins.win/raw?url=' + encodeURIComponent(target);
      let last = 'فشل';
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const ac = new AbortController();
          const to = setTimeout(() => ac.abort(), 12000);
          const r = await fetch(url, { cache: 'no-store', signal: ac.signal });
          clearTimeout(to);
          if (!r.ok) { last = 'HTTP ' + r.status; continue; }
          const b = new Uint8Array(await r.arrayBuffer());
          if (b.length < 900) { last = 'ملف فاضي'; continue; }
          return b;
        } catch (e) { last = e.name === 'AbortError' ? 'المهلة خلصت' : e.message; }
      }
      throw new Error(last);
    }
    async function ttsFetch(text) {
      const parts = ttsChunks(text), bufs = [];
      for (let i = 0; i < parts.length; i += 2) {
        const group = await Promise.all(parts.slice(i, i + 2).map(ttsPart));
        bufs.push(...group);
      }
      const total = bufs.reduce((n, b) => n + b.length, 0);
      const all = new Uint8Array(total); let o = 0;
      for (const b of bufs) { all.set(b, o); o += b.length; }
      return { blob: new Blob([all], { type: 'audio/mpeg' }), parts: parts.length };
    }
    $('#ttsMp3').onclick = async () => {
      const txt = $('#ttsText').value.trim();
      const st = $('#ttsFileStatus'), btn = $('#ttsMp3');
      if (!txt) { st.textContent = 'اكتب النص الأول فوق.'; return; }
      btn.disabled = true;
      st.textContent = 'بيتولّد الملف… ثواني (لو النص طويل بيتقسم لمقاطع).';
      try {
        const { blob, parts } = await ttsFetch(txt);
        const url = URL.createObjectURL(blob);
        const a = $('#ttsDl');
        a.href = url; a.hidden = false;
        a.setAttribute('download', 'warsha-voice-' + Date.now().toString().slice(-5) + '.mp3');
        const au = $('#ttsAudio');
        au.src = url; au.hidden = false;
        const em = $('#ttsEmpty'); if (em) em.style.display = 'none';
        st.textContent = `جاهز — MP3 بحجم ${Math.round(blob.size / 1024)} كيلوبايت في ${parts} مقطع. اضغط «تنزيل MP3» وحطه في المونتاج.`;
      } catch (e) {
        st.textContent = 'الوسيط المجاني مردّش دلوقتي (' + e.message + '). استخدم «اتكلم» واسمع الصوت، أو نزّل من TTSMaker من اللينك تحت — مجاني برضه.';
      }
      btn.disabled = false;
    };

    /* ---------- عزل ضوضاء ---------- */
    let dnBuf = null, dnName = 'warsha-clean.wav';
    $('#dnFile').onchange = async e => {
      const f = e.target.files[0]; if (!f) return;
      dnName = f.name.replace(/\.[^.]+$/, '') + '-clean.wav';
      const ab = await f.arrayBuffer();
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      try { dnBuf = await ctx.decodeAudioData(ab); $('#dnStatus').textContent = `المدة ${dnBuf.duration.toFixed(1)} ثانية — اضغط «نضّف».`; }
      catch (err) { $('#dnStatus').textContent = 'الملف ده مش صوت مفهوم للمتصفح.'; }
      ctx.close();
    };
    $('#dnGo').onclick = async () => {
      if (!dnBuf) { $('#dnStatus').textContent = 'ارفع ملف صوت أو فيديو الأول.'; return; }
      const hp = +$('#dnHigh').value, gate = +$('#dnGate').value / 100;
      const off = new OfflineAudioContext(1, dnBuf.length, dnBuf.sampleRate);
      const src = off.createBufferSource(); src.buffer = dnBuf;
      const filter = off.createBiquadFilter(); filter.type = 'highpass'; filter.frequency.value = hp;
      const comp = off.createDynamicsCompressor();
      comp.threshold.value = -50 + gate * 40; comp.knee.value = 12; comp.ratio.value = 12; comp.attack.value = 0.003; comp.release.value = 0.25;
      src.connect(filter); filter.connect(comp); comp.connect(off.destination); src.start();
      const rendered = await off.startRendering();
      const wav = toWav(rendered);
      const url = URL.createObjectURL(new Blob([wav], { type: 'audio/wav' }));
      $('#dnDl').href = url; $('#dnDl').setAttribute('download', dnName); $('#dnDl').hidden = false;
      $('#dnStatus').textContent = 'اتنضّف — نزّل الـWAV.';
    };
    function toWav(buf) {
      const n = buf.length, ch = buf.numberOfChannels, sr = buf.sampleRate;
      const data = buf.getChannelData(0);
      const out = new ArrayBuffer(44 + n * 2), v = new DataView(out);
      const wr = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
      wr(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); wr(8, 'WAVEfmt ');
      v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
      v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
      wr(36, 'data'); v.setUint32(40, n * 2, true);
      let o = 44;
      for (let i = 0; i < n; i++) { const s = Math.max(-1, Math.min(1, data[i])); v.setInt16(o, s < 0 ? s * 0x8000 : s * 0x7fff, true); o += 2; }
      return out;
    }



    window.__recordClip = recordClip;

    /* ---------- فيديو سوشيال ---------- */
    let soSize = { w: 1080, h: 1920 }, soImg = null;
    $$('#soSize .chip').forEach(c => c.onclick = () => {
      $$('#soSize .chip').forEach(x => x.classList.remove('active'));
      c.classList.add('active'); soSize = { w: +c.dataset.w, h: +c.dataset.h };
    });
    $('#soFile').onchange = e => {
      const f = e.target.files[0]; if (!f) return;
      const im = new Image();
      im.onload = () => { soImg = im; $('#soStatus').textContent = 'الصورة اتحمّلت.'; };
      im.src = URL.createObjectURL(f);
    };
    $('#soGo').onclick = async () => {
      const img = soImg || (window.__lastImage ? await loadImg(window.__lastImage) : null);
      if (!img) { $('#soStatus').textContent = 'ولّد صورة أو ارفع واحدة الأول.'; return; }
      const dur = +$('#soDur').value, txt = $('#soText').value.trim();
      $('#soGo').disabled = true;
      const W = soSize.w, H = soSize.h;
      const blob = await recordClip(img, dur, 'zoomIn', W, H, p => { $('#soProg').textContent = `بيسجّل ${Math.round(p * 100)}%`; }, txt);
      const u = URL.createObjectURL(blob);
      const v = $('#soOut'); v.src = u; v.hidden = false; v.play().catch(() => {});
      $('#soFrame').querySelector('.frame-empty').style.display = 'none';
      const dl = $('#soDl'); dl.href = u; dl.hidden = false;
      $('#soProg').textContent = 'جاهز — نزّله وانشره.';
      $('#soGo').disabled = false;
    };
    function loadImg(src) { return new Promise(res => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => res(i); i.onerror = () => res(null); i.src = src; }); }

    /* ---------- متابعة آخر صورة مولّدة ---------- */
    const imgOut = $('#imgOut');
    if (imgOut) {
      const sync = () => { if (imgOut.src && imgOut.src.startsWith('http')) window.__lastImage = imgOut.src; };
      new MutationObserver(sync).observe(imgOut, { attributes: true, attributeFilter: ['src'] });
      imgOut.addEventListener('load', sync);
    }

    /* ---------- المشاريع (IndexedDB) ---------- */
    const DB = (() => {
      let p = null;
      const open = () => p || (p = new Promise((res, rej) => {
        const r = indexedDB.open('warsha', 1);
        r.onupgradeneeded = () => { if (!r.result.objectStoreNames.contains('projects')) r.result.createObjectStore('projects', { keyPath: 'id' }); };
        r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
      }));
      const tx = async (mode, fn) => {
        const db = await open();
        return new Promise((res, rej) => {
          const t = db.transaction('projects', mode), st = t.objectStore('projects');
          const req = fn(st);
          t.oncomplete = () => res(req && req.result); t.onerror = () => rej(t.error);
        });
      };
      return {
        put: (o) => tx('readwrite', st => st.put(o)),
        all: () => tx('readonly', st => st.getAll()),
        del: (id) => tx('readwrite', st => st.delete(id))
      };
    })();

    function snapshot() {
      return {
        prompt: $('#imgPrompt') ? $('#imgPrompt').value : '',
        size: window.__imgSize || null,
        style: window.__imgStyle || '',
        lastImage: window.__lastImage || '',
        socialText: $('#soText') ? $('#soText').value : '',
        editor: { speed: $('#spd') ? +$('#spd').value : 100, lut: (document.querySelector('#luts .lut.on') || {}).dataset || null },
        captions: $('#capText') ? $('#capText').value : ''
      };
    }
    async function renderProjects() {
      const list = $('#projList'); if (!list) return;
      const items = (await DB.all().catch(() => [])).sort((a, b) => b.at - a.at);
      list.innerHTML = items.length ? items.map(p => `<div class="proj-item"><div><b>${p.name}</b><span>${new Date(p.at).toLocaleString('ar-EG')}</span></div><div><button data-open="${p.id}">افتح</button> <button data-del="${p.id}">امسح</button></div></div>`).join('')
        : '<div class="hint">مفيش مشاريع محفوظة لسه.</div>';
      list.querySelectorAll('[data-open]').forEach(b => b.onclick = async () => {
        const p = items.find(x => x.id === b.dataset.open);
        if (!p) return;
        const d = p.data;
        if ($('#imgPrompt')) $('#imgPrompt').value = d.prompt || '';
        if (d.lastImage) { window.__lastImage = d.lastImage; const im = $('#imgOut'); if (im) { im.src = d.lastImage; im.style.display = 'block'; } }
        if ($('#capText')) $('#capText').value = d.captions || '';
        if ($('#soText')) $('#soText').value = d.socialText || '';
        $('#projStatus').textContent = 'اتفتح: ' + p.name;
        $('#projModal').hidden = true;
      });
      list.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => { await DB.del(b.dataset.del); renderProjects(); });
    }
    if ($('#projBtn')) $('#projBtn').onclick = () => { $('#projModal').hidden = false; renderProjects(); };
    if ($('#projX')) $('#projX').onclick = () => { $('#projModal').hidden = true; };
    if ($('#projSave')) $('#projSave').onclick = async () => {
      const name = 'مشروع ' + new Date().toLocaleString('ar-EG', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
      await DB.put({ id: 'p' + Date.now(), name, at: Date.now(), data: snapshot() });
      $('#projStatus').textContent = 'اتحفظ على جهازك.';
      renderProjects();
    };
    if ($('#projExport')) $('#projExport').onclick = () => {
      const blob = new Blob([JSON.stringify(snapshot(), null, 1)], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
      a.download = 'warsha-project.json'; a.click();
    };
    if ($('#projImport')) $('#projImport').onchange = async e => {
      const f = e.target.files[0]; if (!f) return;
      try {
        const d = JSON.parse(await f.text());
        if ($('#imgPrompt')) $('#imgPrompt').value = d.prompt || '';
        if (d.lastImage) { window.__lastImage = d.lastImage; const im = $('#imgOut'); if (im) { im.src = d.lastImage; im.style.display = 'block'; } }
        if ($('#capText')) $('#capText').value = d.captions || '';
        $('#projStatus').textContent = 'اتفتح من الملف.';
      } catch (err) { $('#projStatus').textContent = 'الملف مش JSON صالح.'; }
    };

    /* ---------- نص لفيديو (توليد صورة + حركة كاميرا) ---------- */
    async function recordClip(imgEl, dur, motion, W, H, onTick, caption) {
      const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
      const cx = cv.getContext('2d');
      const stream = cv.captureStream(30);
      const rec = new MediaRecorder(stream, { mimeType: MediaRecorder.isTypeSupported('video/webm;codecs=vp9') ? 'video/webm;codecs=vp9' : 'video/webm' });
      const chunks = [];
      rec.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
      const done = new Promise(r => rec.onstop = r);
      rec.start();
      const t0 = performance.now();
      await new Promise(res => {
        function frame() {
          const p = Math.min(1, (performance.now() - t0) / (dur * 1000));
          const iw = imgEl.naturalWidth || imgEl.width, ih = imgEl.naturalHeight || imgEl.height;
          const base = Math.max(W / iw, H / ih);
          const z = motion === 'zoomOut' ? 1.22 - 0.22 * p : 1 + 0.22 * p;
          const dw = iw * base * z, dh = ih * base * z;
          let dx = (W - dw) / 2, dy = (H - dh) / 2;
          if (motion === 'panRight') dx = (W - dw) * p;
          if (motion === 'panUp') dy = (H - dh) * (1 - p);
          cx.fillStyle = '#05060f'; cx.fillRect(0, 0, W, H);
          cx.drawImage(imgEl, dx, dy, dw, dh);
          if (caption) {
            const fs = Math.round(W * 0.055);
            cx.font = `800 ${fs}px Tajawal, sans-serif`;
            cx.textAlign = 'center'; cx.direction = 'rtl';
            cx.shadowColor = 'rgba(0,0,0,.85)'; cx.shadowBlur = fs * 0.6;
            cx.fillStyle = '#fff';
            cx.fillText(caption, W / 2, H * 0.86, W * 0.9);
            cx.shadowBlur = 0;
          }
          if (onTick) onTick(p);
          if (p < 1) requestAnimationFrame(frame); else res();
        }
        frame();
      });
      await new Promise(r => setTimeout(r, 120));
      rec.stop(); await done;
      return new Blob(chunks, { type: 'video/webm' });
    }

    $('#t2vGo').onclick = async () => {
      const prompt = $('#t2vPrompt').value.trim();
      if (!prompt) { $('#t2vStatus').textContent = 'اكتب وصف الأول.'; return; }
      const dur = +$('#t2vDur').value;
      $('#t2vGo').disabled = true;
      $('#t2vProg').textContent = '١/٢ بنولّد الصورة…';
      const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt + ', cinematic, high detail')}?width=1024&height=576&seed=${Math.floor(Math.random() * 1e6)}&nologo=true&model=flux`;
      const img = new Image(); img.crossOrigin = 'anonymous';
      await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = url; }).catch(() => {
        $('#t2vStatus').textContent = 'السيرفر المجاني رفض — جرّب تاني بعد لحظة.';
        $('#t2vGo').disabled = false;
      });
      if (!img.naturalWidth) return;
      $('#t2vProg').textContent = '٢/٢ بنسجّل الحركة…';
      const blob = await recordClip(img, dur, 'zoomIn', 1024, 576, p => { $('#t2vProg').textContent = `بيسجّل ${Math.round(p * 100)}%`; });
      const u = URL.createObjectURL(blob);
      const v = $('#t2vOut'); v.src = u; v.hidden = false; v.play();
      $('#t2vFrame').querySelector('.frame-empty').style.display = 'none';
      const dl = $('#t2vDl'); dl.href = u; dl.hidden = false;
      $('#t2vProg').textContent = 'جاهز — نزّله.';
      $('#t2vStatus').textContent = 'اتعمل من وصفك بالكامل جوّه المتصفح.';
      $('#t2vGo').disabled = false;
    };

    /* ---------- كابشن ---------- */
    $('#capSrt').onclick = () => {
      const txt = $('#capText').value.trim();
      if (!txt) { $('#capStatus').textContent = 'مفيش كلام — اكتب سطر أو اسمع من المايك.'; return; }
      const blob = new Blob([txt], { type: 'text/plain;charset=utf-8' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = 'warsha-captions.srt'; a.click();
      $('#capStatus').textContent = 'اتنزّل SRT.';
    };
    $('#capMic').onclick = async () => {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      const st = $('#capStatus');
      if (!SR) { st.textContent = 'المتصفح ده مش بيدعم تعرّف الكلام — استخدم كروم على الكمبيوتر.'; return; }
      const btn = $('#capMic');
      btn.disabled = true;
      st.textContent = 'بنطلب إذن المايك…';
      /* إذن صريح الأول: من غير إذن مفيش تسجيل ومفيش رسالة نجاح */
      let stream = null;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch (err) {
        const n = err.name || 'NotAllowedError';
        st.textContent =
          (n === 'NotFoundError' || n === 'OverconstrainedError') ? 'مفيش مايك على الجهاز ده — التعرّف على الكلام محتاج مايك. اكتب السطر بإيدك أو وصّل مايك وجرّب تاني.' :
          (n === 'NotReadableError') ? 'المايك مشغول في برنامج تاني — اقفله وجرّب تاني.' :
          'مفيش إذن مايك — المتصفح رفض (' + n + '). اسمح بالمايك من أيقونة القفل جنب العنوان وجرّب تاني.';
        btn.disabled = false;
        return;
      }
      /* نقيس مستوى الصوت: لو المايك شغال بس مفيش كلام مسموع نقولها صريح */
      let ac = null, peak = 0, timer = null;
      try {
        ac = new (window.AudioContext || window.webkitAudioContext)();
        const an = ac.createAnalyser(); an.fftSize = 512;
        ac.createMediaStreamSource(stream).connect(an);
        const data = new Uint8Array(an.frequencyBinCount);
        timer = setInterval(() => {
          an.getByteFrequencyData(data);
          const m = data.reduce((a, b) => (b > a ? b : a), 0);
          if (m > peak) peak = m;
        }, 100);
      } catch (e) { /* لو التحليل مش متاح، منعتمدش عليه */ }
      const finish = msg => {
        if (timer) clearInterval(timer);
        if (stream) stream.getTracks().forEach(t => t.stop());
        if (ac) ac.close().catch(() => {});
        st.textContent = msg;
        btn.disabled = false;
      };
      const r = new SR();
      r.lang = 'ar-EG'; r.continuous = true; r.interimResults = true;
      const t0 = Date.now();
      const fmt = ms => { const s = Math.floor(ms / 1000); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0') + ',' + String(ms % 1000).padStart(3, '0'); };
      let start = Date.now(), finals = 0, heard = 0, failed = null;
      r.onresult = e => {
        for (let i = e.resultIndex; i < e.results.length; i++) {
          heard++;
          if (e.results[i].isFinal) {
            const now = Date.now();
            const txt = e.results[i][0].transcript.trim();
            if (!txt) continue;
            finals++;
            const line = `${fmt(start - t0)} --> ${fmt(now - t0)}\n${txt}\n`;
            $('#capText').value += ($('#capText').value ? '\n' : '') + line;
            start = now;
          }
        }
      };
      r.onerror = ev => {
        const c = ev.error || '';
        failed = c;
        if (c === 'not-allowed' || c === 'service-not-allowed') finish('مفيش إذن مايك — التعرّف محتاج إذن من المتصفح.');
        else if (c === 'no-speech') finish('مفيش صوت مسموع — مسمعناش كلام. قرّب من المايك وجرّب تاني.');
        else if (c === 'audio-capture') finish('مفيش مايك متاح على الجهاز ده.');
        else if (c === 'network') finish('التعرّف على الكلام محتاج نت — النت قطع.');
      };
      r.onend = () => {
        if (failed) return;
        if (finals > 0) finish('خلص — اتسجل ' + finals + ' سطر. راجع التوقيتات ونزّل SRT.');
        else if (peak < 8) finish('مفيش صوت مسموع — المايك مفتوح بس مسمعناش حاجة. اتأكد إن المايك مش مكتوم وجرّب تاني.');
        else finish('سمعنا صوت بس مفهمناش كلام عربي واضح — قرّب من المايك واتكلم أهدى، أو اكتب السطر بإيدك.');
      };
      try {
        r.start();
        st.textContent = 'بيسمع… اتكلم (بيتسجل من المايك بس).';
      } catch (e) {
        finish('مش قادر أبدأ التسجيل — جرّب تقفل الصفحة وتفتحها تاني.');
      }
    };

    /* ---------- مؤثرات صوتية مولّدة ---------- */
    function sfxWhoosh() {
      const off = new OfflineAudioContext(1, 44100 * 1.4, 44100);
      const buf = off.createBuffer(1, 44100 * 1.4, 44100), d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2.2);
      const src = off.createBufferSource(); src.buffer = buf;
      const bp = off.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.2;
      bp.frequency.setValueAtTime(300, 0); bp.frequency.exponentialRampToValueAtTime(4200, 1.2);
      const g = off.createGain(); g.gain.setValueAtTime(0.0, 0); g.gain.linearRampToValueAtTime(0.9, 0.15); g.gain.exponentialRampToValueAtTime(0.001, 1.35);
      src.connect(bp); bp.connect(g); g.connect(off.destination); src.start();
      return off.startRendering();
    }
    function sfxImpact() {
      const off = new OfflineAudioContext(1, 44100 * 1.6, 44100);
      const osc = off.createOscillator(); osc.type = 'sine';
      osc.frequency.setValueAtTime(120, 0); osc.frequency.exponentialRampToValueAtTime(38, 0.9);
      const g = off.createGain(); g.gain.setValueAtTime(0.95, 0); g.gain.exponentialRampToValueAtTime(0.001, 1.5);
      osc.connect(g); g.connect(off.destination); osc.start();
      return off.startRendering();
    }
    $$('#sfxList .sfx-btn').forEach(b => b.onclick = async () => {
      $('#sfxStatus').textContent = 'بيتولّد…';
      const buf = b.dataset.kind === 'impact' ? await sfxImpact() : await sfxWhoosh();
      const wav = toWav(buf);
      const url = URL.createObjectURL(new Blob([wav], { type: 'audio/wav' }));
      $('#sfxDl').href = url; $('#sfxDl').setAttribute('download', 'warsha-' + b.dataset.kind + '.wav'); $('#sfxDl').hidden = false;
      const a = new Audio(url); a.play().catch(()=>{});
      $('#sfxStatus').textContent = 'جاهز — نزّله واستخدمه في المونتاج.';
    });
  }

  const boot = () => {
    try { init(); } catch (e) { if (window.__warshaErr) window.__warshaErr('studios: ' + e.message); }
  };
  if (document.readyState !== 'loading') boot(); else document.addEventListener('DOMContentLoaded', boot);
})();
