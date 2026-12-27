/* ================= ورشة — محرك المونتاج =================
   محرك جديد بيبني المونتاج من موديل تايم لاين حقيقي:
   - كل مقطع له قص (من/إلى بالثواني) وسرعته لوحده.
   - السرعة بتتحسب بتحويل الزمن (نفس محتوى المقطع كامل) — مفيش قطع.
   - الانتقالات بين المقطعين (تداخل حقيقي) — صورة وصوت مع بعض.
   - التصدير فريم بفريم بـWebCodecs: H.264 + AAC، دقة من المصدر، توقيتات تصاعدية.
   - المعاينة بتشغيل حقيقي للصوت والصورة قبل التصدير.
   - مفيش MediaElementAudioSourceNode خالص، فالتصدير التاني والتالت شغالين.
*/
(function () {
  'use strict';
  const M = {};
  window.WarshaEdit = M;

  /* ---------- الحالة ---------- */
  const ED = {
    clips: [],        // { name, url, dur, w, h, st, en, speed, file }
    sel: 0,
    trans: { type: 'cut', dur: 0.6 },
    out: { mode: 'auto', fps: 30 },
    lut: null,        // { f: 'css filter' } أو { params: {...} }
    chroma: null      // { color:'#00b140', tol:60, bg:'#101015', on:false }
  };
  M.ED = ED;

  let ck = null, cx = null;
  let hooks = { status: () => {}, progress: () => {}, done: () => {}, error: () => {}, frame: () => {} };
  M.init = (o) => {
    ck = o.canvas;
    cx = ck.getContext('2d', { willReadFrequently: true });
    hooks = Object.assign(hooks, o);
    resizeCanvas();
  };
  M.hooks = (o) => Object.assign(hooks, o);

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const even = v => Math.max(2, Math.round(v / 2) * 2);
  const say = (t) => { try { hooks.status(t); } catch (e) {} };
  const prog = (p, t) => { try { hooks.progress(clamp(p, 0, 1), t); } catch (e) {} };

  /* ---------- عناصر الفيديو ---------- */
  function el(c) {
    if (!c._v) {
      const v = document.createElement('video');
      v.src = c.url;
      v.playsInline = true;
      v.muted = true;              // الصوت دايماً من البافر — مش من العنصر
      v.preload = 'auto';
      v.crossOrigin = 'anonymous';
      // العنصر لازم يبقى في الصفحة (مخفي) عشان المتصفح يرسم الفريم الجديد بعد الـseek
      v.style.cssText = 'position:fixed;left:-4px;top:-4px;width:2px;height:2px;opacity:0.01;pointer-events:none;z-index:-1';
      document.body.appendChild(v);
      c._v = v;
    }
    return c._v;
  }

  async function meta(v) {
    if (v.readyState >= 1 && v.videoWidth) return;
    await new Promise(ok => {
      let done = false;
      const f = () => { if (!done) { done = true; ok(); } };
      v.onloadedmetadata = f; v.onerror = f; setTimeout(f, 8000);
      try { v.load(); } catch (e) {}
    });
  }

  /* مدة حقيقية: WebM من غير Duration بيرجّع Infinity — بنقيسها بالتشغيل */
  async function realDur(v) {
    let d = v.duration;
    if (isFinite(d) && d > 0) return d;
    await new Promise(ok => {
      let done = false;
      const f = () => { if (!done) { done = true; ok(); } };
      v.onended = f;
      try { v.currentTime = 1e6; } catch (e) { f(); }
      setTimeout(f, 12000);
    });
    d = isFinite(v.duration) && v.duration > 0 ? v.duration : v.currentTime;
    return isFinite(d) && d > 0 ? d : 0;
  }

  M.addUrl = async (url, name) => {
    const c = { name: name || 'clip', url, dur: 0, w: 0, h: 0, st: 0, en: 0, speed: 1 };
    const v = el(c);
    await meta(v);
    c.w = v.videoWidth || 1280;
    c.h = v.videoHeight || 720;
    c.dur = await realDur(v);
    if (!c.dur) c.dur = 5;
    c.st = 0; c.en = c.dur;
    ED.clips.push(c);
    resizeCanvas();
    return c;
  };
  M.addFiles = async (files) => {
    const vids = [...files].filter(f => /^video\//.test(f.type || '') || /\.(mp4|webm|mov|m4v)$/i.test(f.name || ''));
    for (const f of vids) {
      const c = await M.addUrl(URL.createObjectURL(f), f.name);
      c.file = f;
    }
    return vids.length;
  };
  M.remove = (i) => {
    const c = ED.clips[i];
    if (c && c._v) { try { c._v.pause(); URL.revokeObjectURL(c._v.src); } catch (e) {} }
    ED.clips.splice(i, 1);
    if (ED.sel >= ED.clips.length) ED.sel = Math.max(0, ED.clips.length - 1);
    resizeCanvas();
  };
  M.select = (i) => { ED.sel = clamp(i, 0, Math.max(0, ED.clips.length - 1)); };
  M.move = (i, dir) => {
    const j = i + dir;
    if (j < 0 || j >= ED.clips.length) return false;
    const a = ED.clips;
    const tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    ED.sel = j;
    return true;
  };
  M.clip = () => ED.clips[ED.sel] || null;
  /* ---------- كي فريمز ----------
     كل مقطع عنده kf = { scale:[{t,v}], x:[], y:[], op:[], vol:[] }
     t بالثواني من بداية المقطع في الفيلم (0 = أول فريم بيظهر). */
  const KF_PROPS = ['scale', 'x', 'y', 'op', 'vol'];
  function kfList(c, p) {
    if (!c.kf) c.kf = {};
    if (!c.kf[p]) c.kf[p] = [];
    return c.kf[p];
  }
  function kfValue(c, p, localT, dflt) {
    const l = c.kf && c.kf[p];
    if (!l || !l.length) return dflt;
    if (l.length === 1) return l[0].v;
    const sorted = l.slice().sort((a, b) => a.t - b.t);
    if (localT <= sorted[0].t) return sorted[0].v;
    if (localT >= sorted[sorted.length - 1].t) return sorted[sorted.length - 1].v;
    for (let i = 0; i < sorted.length - 1; i++) {
      const a = sorted[i], b = sorted[i + 1];
      if (localT >= a.t && localT <= b.t) {
        const p2 = (localT - a.t) / Math.max(1e-6, b.t - a.t);
        return a.v + (b.v - a.v) * p2;
      }
    }
    return sorted[sorted.length - 1].v;
  }
  M.kf = {
    props: KF_PROPS,
    add: (i, p, localT, v) => {
      const c = ED.clips[i]; if (!c || KF_PROPS.indexOf(p) < 0) return;
      const l = kfList(c, p);
      const t = Math.max(0, +localT);
      const ex = l.find(k => Math.abs(k.t - t) < 0.02);
      if (ex) ex.v = +v; else l.push({ t: t, v: +v });
      l.sort((a, b) => a.t - b.t);
    },
    remove: (i, p, idx) => { const c = ED.clips[i]; if (c && c.kf && c.kf[p]) c.kf[p].splice(idx, 1); },
    list: (i, p) => { const c = ED.clips[i]; return (c && c.kf && c.kf[p]) ? c.kf[p].slice().sort((a, b) => a.t - b.t) : []; },
    has: (i) => { const c = ED.clips[i]; return !!(c && c.kf && KF_PROPS.some(p => (c.kf[p] || []).length)); },
    value: (c, p, localT, dflt) => kfValue(c, p, localT, dflt)
  };

  M.setClip = (i, o) => {
    const c = ED.clips[i]; if (!c) return;
    if (o.st != null) c.st = clamp(+o.st, 0, Math.max(0, c.en - 0.05));
    if (o.en != null) c.en = clamp(+o.en, c.st + 0.05, c.dur);
    if (o.speed != null) c.speed = clamp(+o.speed, 0.25, 4);
    if (o.lane != null) c.lane = Math.max(0, Math.min(2, +o.lane | 0));
    if (o.at != null) c.at = Math.max(0, +o.at);
  };
  /* مسار التراكب: مقاطع فوق المسار الأساسي بوقت بداية خاص بيها */
  M.overlays = () => {
    const out = [];
    ED.clips.forEach((c, i) => {
      if (!c.lane) return;
      const len = Math.max(0.05, (c.en - c.st) / (c.speed || 1));
      out.push({ c, i, start: Math.max(0, c.at || 0), len });
    });
    return out;
  };
  M.splitAt = (T) => {
    const { list } = M.timeline();
    for (const s of list) {
      if (T > s.start + 0.08 && T < s.start + s.len - 0.08) {
        const c = s.c, idx = s.i;
        const local = T - s.start;
        const srcCut = c.st + local * (c.speed || 1);
        const second = Object.assign({}, c, {
          st: srcCut, en: c.en, lane: c.lane || 0, at: (c.at || 0) + local,
          kf: c.kf ? JSON.parse(JSON.stringify(c.kf)) : undefined,
          _v: null, _bm: null, _audio: c._audio
        });
        c.en = srcCut;
        c._v = c._v;
        ED.clips.splice(idx + 1, 0, second);
        return idx + 1;
      }
    }
    return -1;
  };

  /* ---------- التايم لاين ---------- */
  M.timeline = () => {
    const list = [];
    let t = 0;
    ED.clips.forEach((c, i) => {
      if (c.lane) return;                       /* مقاطع التراكب ليها مسارها ووقتها */
      const len = Math.max(0.05, (c.en - c.st) / (c.speed || 1));
      let ov = 0;
      const prev = list[list.length - 1];
      if (prev && ED.trans.type !== 'cut') ov = Math.min(ED.trans.dur, len * 0.5, prev.len * 0.5);
      const start = list.length === 0 ? 0 : t - ov;
      list.push({ c, i, start, len, ov });
      t = start + len;
    });
    /* المدة الحقيقية = آخر نقطة في أي مسار (أساسي/تراكب/صوت) */
    let end = t;
    (ED.clips || []).forEach((c) => {
      if (!c.lane) return;
      const len = Math.max(0.05, (c.en - c.st) / (c.speed || 1));
      end = Math.max(end, Math.max(0, c.at || 0) + len);
    });
    (ED.audio || []).forEach((a) => {
      const d = a.dur || (a.buffer ? a.buffer.duration : 0) || 0;
      end = Math.max(end, Math.max(0, a.start || 0) + d);
    });
    return { list, total: end, mainEnd: t };
  };

  /* ---------- مقاس المخرج ---------- */
  M.outSize = () => {
    const first = ED.clips[0];
    const bw = (first && first.w) || 1280, bh = (first && first.h) || 720;
    const ratios = { '9:16': 9 / 16, '1:1': 1, '16:9': 16 / 9, '4:5': 4 / 5, '4:3': 4 / 3 };
    const r = ratios[ED.out.mode];
    let W, H;
    if (!r) { W = bw; H = bh; }
    else if (bw / bh > r) { H = bh; W = Math.round(bh * r); }
    else { W = bw; H = Math.round(bw / r); }
    return { W: even(W), H: even(H) };
  };
  function resizeCanvas() {
    if (!ck) return;
    const { W, H } = M.outSize();
    if (ck.width !== W || ck.height !== H) { ck.width = W; ck.height = H; }
  }
  M.resize = resizeCanvas;

  /* ---------- تركيب فريم ---------- */
  function drawClipLetterbox(ctx, v, W, H, alpha, scale, dx, dy) {
    const sw = v.videoWidth || v.width || W, sh = v.videoHeight || v.height || H;
    if (!sw || !sh) return;
    const s = Math.min(W / sw, H / sh) * (scale || 1);
    const w = sw * s, h = sh * s;
    ctx.globalAlpha = alpha == null ? 1 : alpha;
    ctx.drawImage(v, (W - w) / 2 + (dx || 0), (H - h) / 2 + (dy || 0), w, h);
    ctx.globalAlpha = 1;
  }

  /* تحويلات المقطع من الكي فريمز عند زمن محلي معيّن */
  function clipXform(s, localT) {
    const c = s.c;
    const sc = kfValue(c, 'scale', localT, 1);
    const kx = kfValue(c, 'x', localT, 0);
    const ky = kfValue(c, 'y', localT, 0);
    const op = kfValue(c, 'op', localT, 1);
    return { scale: Math.max(0.05, sc), dx: kx, dy: ky, op: Math.max(0, Math.min(1, op)) };
  }

  function applyStyle() {
    // الفلتر (CSS) + الـLUT بالبكسل + الكروما
    const W = ck.width, H = ck.height;
    const lut = ED.lut;
    let pix = false;
    if (lut && lut.params && window.WarshaRender && window.WarshaRender.applyFilter) {
      try {
        const img = cx.getImageData(0, 0, W, H);
        const out = new ImageData(W, H);
        window.WarshaRender.applyFilter(img.data, out.data, W, H, lut.params);
        cx.putImageData(out, 0, 0);
        pix = true;
      } catch (e) {}
    }
    const ch = ED.chroma;
    if (ch && ch.on) {
      try {
        const hex = (ch.color || '#00b140').replace('#', '');
        const kr = parseInt(hex.slice(0, 2), 16), kg = parseInt(hex.slice(2, 4), 16), kb = parseInt(hex.slice(4, 6), 16);
        const tol = +ch.tol || 60;
        const img = cx.getImageData(0, 0, W, H);
        const d = img.data;
        for (let i = 0; i < d.length; i += 4) {
          const dr = d[i] - kr, dg = d[i + 1] - kg, db = d[i + 2] - kb;
          const dist = Math.sqrt(dr * dr + dg * dg + db * db);
          if (dist < tol) d[i + 3] = 0;
          else if (dist < tol * 1.6) d[i + 3] = Math.round(255 * (dist - tol) / (tol * 0.6));
        }
        cx.putImageData(img, 0, 0);
        // خلفية تحت المناطق الشفافة
        const bg = ch.bg || '#101015';
        cx.globalCompositeOperation = 'destination-over';
        cx.fillStyle = bg; cx.fillRect(0, 0, W, H);
        cx.globalCompositeOperation = 'source-over';
      } catch (e) {}
    }
    return pix;
  }


  /* ---------- ضبط الألوان (per clip) ----------
     الدرجة بتتطبق على فريم المقطع قبل التركيب، في المعاينة وفي التصدير بنفس الكود.
     الألوان الرمادية/الإضاءة بتتحسب في LUT 256 لكل قناة، وHSL بيتحسب لكل بكسل لو اتظبط. */
  const GRADE_DEFAULT = {
    exposure: 0, contrast: 1, temp: 0, tint: 0, shadows: 0, highlights: 0, sat: 1,
    curve: [{ x: 0, y: 0 }, { x: 1, y: 1 }],
    hsl: { on: false, range: 'all', shift: 0, sat: 1 }
  };
  M.gradeDefault = () => JSON.parse(JSON.stringify(GRADE_DEFAULT));
  function gradeActive(g) {
    if (!g) return false;
    if (g.exposure || g.temp || g.tint || g.shadows || g.highlights) return true;
    if (Math.abs((g.contrast == null ? 1 : g.contrast) - 1) > 0.001) return true;
    if (Math.abs((g.sat == null ? 1 : g.sat) - 1) > 0.001) return true;
    if (g.curve && g.curve.length > 2) return true;
    if (g.hsl && g.hsl.on && (g.hsl.shift || Math.abs((g.hsl.sat == null ? 1 : g.hsl.sat) - 1) > 0.001)) return true;
    return false;
  }
  M.gradeActive = gradeActive;

  function curveLUT(points) {
    const pts = (points && points.length >= 2 ? points : [{ x: 0, y: 0 }, { x: 1, y: 1 }])
      .slice().sort((a, b) => a.x - b.x);
    const out = new Float32Array(256);
    for (let i = 0; i < 256; i++) {
      const v = i / 255;
      let y = v;
      for (let k = 0; k < pts.length - 1; k++) {
        const a = pts[k], b = pts[k + 1];
        if (v >= a.x && v <= b.x) {
          const t = (v - a.x) / Math.max(1e-6, b.x - a.x);
          y = a.y + (b.y - a.y) * t;
          break;
        }
      }
      if (v < pts[0].x) y = pts[0].y;
      if (v > pts[pts.length - 1].x) y = pts[pts.length - 1].y;
      out[i] = Math.max(0, Math.min(1, y));
    }
    return out;
  }
  M.curveLUT = curveLUT;

  function buildGrade(g) {
    const cv = curveLUT(g.curve);
    const r = new Uint8Array(256), gg = new Uint8Array(256), b = new Uint8Array(256);
    const ex = Math.pow(2, +g.exposure || 0);
    const ct = g.contrast == null ? 1 : +g.contrast;
    const tp = +g.temp || 0, tn = +g.tint || 0;
    const sh = +g.shadows || 0, hi = +g.highlights || 0;
    for (let i = 0; i < 256; i++) {
      for (let ch = 0; ch < 3; ch++) {
        let v = (i / 255) * ex;
        if (ch === 0) v *= (1 + tp * 0.30) * (1 + tn * 0.10);
        else if (ch === 2) v *= (1 - tp * 0.30) * (1 - tn * 0.10);
        else v *= (1 + Math.abs(tn) * 0.05);
        // ظلال: ترفع/تنزل النغمات الغامقة أكتر
        v += sh * 0.45 * Math.pow(1 - Math.min(1, v), 2);
        // إضاءة: ترفع/تنزل النغمات الفاتحة
        v -= hi * 0.45 * Math.pow(Math.min(1, Math.max(0, v)), 2);
        v = (v - 0.5) * ct + 0.5;
        v = Math.max(0, Math.min(1, v));
        const o = Math.round(cv[Math.round(v * 255)] * 255);
        if (ch === 0) r[i] = o; else if (ch === 1) gg[i] = o; else b[i] = o;
      }
    }
    return { r, g: gg, b, sat: g.sat == null ? 1 : +g.sat, hsl: g.hsl || null };
  }
  function gradeOf(c) {
    const key = JSON.stringify(c.grade || null);
    if (!c._grade || c._gradeKey !== key) { c._grade = c.grade ? buildGrade(c.grade) : null; c._gradeKey = key; }
    return c._grade;
  }

  function rgb2hsl(r, g, b) {
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    let h = 0, s = 0; const l = (mx + mn) / 2;
    const d = mx - mn;
    if (d) {
      s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
      if (mx === r) h = ((g - b) / d + (g < b ? 6 : 0));
      else if (mx === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h /= 6;
    }
    return [h, s, l];
  }
  function hsl2rgb(h, s, l) {
    if (!s) return [l, l, l];
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p2 = 2 * l - q;
    const f = t => {
      if (t < 0) t += 1; if (t > 1) t -= 1;
      if (t < 1 / 6) return p2 + (q - p2) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p2 + (q - p2) * (2 / 3 - t) * 6;
      return p2;
    };
    return [f(h + 1 / 3), f(h), f(h - 1 / 3)];
  }
  const HUE_RANGES = { all: [0, 1], red: [0.92, 0.08], orange: [0.05, 0.14], yellow: [0.12, 0.20], green: [0.25, 0.42], cyan: [0.45, 0.55], blue: [0.55, 0.70], purple: [0.70, 0.83] };
  function inRange(h, rg) {
    const a = rg[0], b = rg[1];
    if (rg === HUE_RANGES.all) return true;
    if (a <= b) return h >= a && h <= b;
    return h >= a || h <= b;
  }
  function gradePixels(d, G) {
    const R = G.r, Gc = G.g, B = G.b;
    const hsl = G.hsl && G.hsl.on ? G.hsl : null;
    const rg = hsl ? (HUE_RANGES[hsl.range] || HUE_RANGES.all) : null;
    for (let i = 0; i < d.length; i += 4) {
      let r = R[d[i]] / 255, g = Gc[d[i + 1]] / 255, b = B[d[i + 2]] / 255;
      if (G.sat !== 1) {
        const l = 0.299 * r + 0.587 * g + 0.114 * b;
        r = l + (r - l) * G.sat; g = l + (g - l) * G.sat; b = l + (b - l) * G.sat;
      }
      if (hsl) {
        const a = rgb2hsl(Math.max(0, Math.min(1, r)), Math.max(0, Math.min(1, g)), Math.max(0, Math.min(1, b)));
        if (inRange(a[0], rg)) {
          const nh = (a[0] + (+hsl.shift || 0)) % 1;
          const ns = Math.max(0, Math.min(1, a[1] * (hsl.sat == null ? 1 : hsl.sat)));
          const c2 = hsl2rgb(nh < 0 ? nh + 1 : nh, ns, a[2]);
          r = c2[0]; g = c2[1]; b = c2[2];
        }
      }
      d[i] = Math.max(0, Math.min(255, Math.round(r * 255)));
      d[i + 1] = Math.max(0, Math.min(255, Math.round(g * 255)));
      d[i + 2] = Math.max(0, Math.min(255, Math.round(b * 255)));
    }
  }


  /* ---------- ماسكات (per clip) ----------
     الماسك بيحدد فين صورة المقطع تبان. الشكل + feather + عكس + إن الماسك يتبع حركة المقطع. */
  M.maskDefault = () => ({ on: false, shape: 'ellipse', x: 0.5, y: 0.5, w: 0.45, h: 0.45, feather: 0.12, invert: false, track: true });
  const _mCan = document.createElement('canvas');
  function buildMask(W, H, m, dx, dy) {
    if (_mCan.width !== W || _mCan.height !== H) { _mCan.width = W; _mCan.height = H; }
    const x = _mCan.getContext('2d', { willReadFrequently: true });
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.clearRect(0, 0, W, H);
    x.globalCompositeOperation = 'source-over';
    x.fillStyle = '#fff';
    const cx = (m.x + (dx || 0)) * W, cy = (m.y + (dy || 0)) * H;
    const rx = Math.max(2, m.w * W), ry = Math.max(2, m.h * H);
    if (m.feather > 0) { try { x.filter = 'blur(' + Math.round(m.feather * Math.min(W, H) * 0.08) + 'px)'; } catch (e) {} }
    if (m.shape === 'rect') {
      x.fillRect(cx - rx / 2, cy - ry / 2, rx, ry);
    } else if (m.shape === 'triangle') {
      x.beginPath();
      x.moveTo(cx, cy - ry / 2);
      x.lineTo(cx + rx / 2, cy + ry / 2);
      x.lineTo(cx - rx / 2, cy + ry / 2);
      x.closePath(); x.fill();
    } else {
      x.beginPath();
      x.ellipse(cx, cy, rx / 2, ry / 2, 0, 0, Math.PI * 2);
      x.fill();
    }
    try { x.filter = 'none'; } catch (e) {}
    if (m.invert) {
      // نعكس: نمسك الشكل ونشيله من كادر كامل
      x.globalCompositeOperation = 'xor';
      x.fillRect(0, 0, W, H);
      x.globalCompositeOperation = 'source-over';
    }
    return _mCan;
  }
  function applyMask(canvas, ctx, W, H, m, dx, dy) {
    const mk = buildMask(W, H, m, dx, dy);
    ctx.save();
    ctx.globalCompositeOperation = 'destination-in';
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(mk, 0, 0);
    ctx.restore();
  }
  M.applyMask = applyMask;
  M.elOf = (c) => el(c);

  const _gCan = document.createElement('canvas');

  /* ---------- مكتبة التأثيرات (بتتطبق على المقطع نفسه، في المعاينة والتصدير) ---------- */
  const FX_LIST = [
    { k: 'blur', ar: 'تمويه', d: 'ضبابية ناعمة' },
    { k: 'sharpen', ar: 'زيادة حدة', d: 'تفاصيل أوضح' },
    { k: 'glow', ar: 'توهج', d: 'إضاءة بتفوح' },
    { k: 'rgb', ar: 'انفصال الألوان', d: 'RGB split' },
    { k: 'posterize', ar: 'تقليل الألوان', d: 'Posterize' },
    { k: 'threshold', ar: 'أبيض وأسود حاد', d: 'Threshold' },
    { k: 'duotone', ar: 'لونين', d: 'Duotone' },
    { k: 'pixel', ar: 'تبكسل', d: 'Pixelate' },
    { k: 'scan', ar: 'خطوط تلفزيون', d: 'Scanlines' },
    { k: 'grain', ar: 'حبيبات فيلم', d: 'Grain' },
    { k: 'vignette', ar: 'إضاءة محيطية', d: 'Vignette' },
    { k: 'mirror', ar: 'مرايا', d: 'Mirror' },
    { k: 'edges', ar: 'حواف', d: 'Edge detect' },
    { k: 'tilt', ar: 'عمق الميدان', d: 'Tilt-shift' }
  ];
  M.fxList = FX_LIST;
  M.fxDefault = () => ({ on: false, k: 'blur', amt: 0.6 });
  const _fxCan = document.createElement('canvas');
  const _fxCan2 = document.createElement('canvas');
  function fxCtx(cv, W, H) {
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    const c = cv.getContext('2d', { willReadFrequently: true });
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalAlpha = 1; c.filter = 'none'; c.globalCompositeOperation = 'source-over';
    c.clearRect(0, 0, W, H);
    return c;
  }
  function blurCopy(src, W, H, px) {
    const c = fxCtx(_fxCan2, W, H);
    c.filter = 'blur(' + px.toFixed(2) + 'px)';
    c.drawImage(src, 0, 0, W, H);
    c.filter = 'none';
    return _fxCan2;
  }
  function convolve(d, W, H, kern, mix) {
    const src = new Uint8ClampedArray(d);
    for (let y = 1; y < H - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        const i = (y * W + x) * 4;
        for (let ch = 0; ch < 3; ch++) {
          let v = 0;
          for (let ky = -1; ky <= 1; ky++) {
            for (let kx = -1; kx <= 1; kx++) {
              v += src[((y + ky) * W + (x + kx)) * 4 + ch] * kern[(ky + 1) * 3 + (kx + 1)];
            }
          }
          d[i + ch] = src[i + ch] * (1 - mix) + Math.max(0, Math.min(255, v)) * mix;
        }
      }
    }
  }
  function applyFx(canvas, ctx, W, H, fx) {
    const k = fx.k, a = Math.max(0, Math.min(1, +fx.amt || 0));
    if (!a) return;
    if (k === 'blur') {
      const b = blurCopy(canvas, W, H, 1 + a * 11);
      ctx.clearRect(0, 0, W, H);
      ctx.drawImage(b, 0, 0);
      return;
    }
    if (k === 'glow') {
      const b = blurCopy(canvas, W, H, 2 + a * 16);
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = Math.min(1, 0.35 + a * 0.65);
      ctx.drawImage(b, 0, 0);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      return;
    }
    if (k === 'pixel') {
      const block = Math.max(2, Math.round(2 + a * 26));
      const small = fxCtx(_fxCan2, Math.max(1, Math.round(W / block)), Math.max(1, Math.round(H / block)));
      small.imageSmoothingEnabled = true;
      small.drawImage(canvas, 0, 0, small.canvas.width, small.canvas.height);
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, W, H);
      ctx.drawImage(small.canvas, 0, 0, small.canvas.width, small.canvas.height, 0, 0, W, H);
      ctx.imageSmoothingEnabled = true;
      return;
    }
    if (k === 'scan') {
      ctx.fillStyle = 'rgba(0,0,0,' + (0.15 + a * 0.5).toFixed(3) + ')';
      const step = Math.max(2, Math.round(4 - a * 2));
      for (let y = 0; y < H; y += step) ctx.fillRect(0, y, W, 1);
      return;
    }
    if (k === 'vignette') {
      const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * (0.5 - a * 0.18), W / 2, H / 2, Math.max(W, H) * 0.72);
      g.addColorStop(0, 'rgba(0,0,0,0)');
      g.addColorStop(1, 'rgba(0,0,0,' + (0.25 + a * 0.7).toFixed(3) + ')');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      return;
    }
    if (k === 'mirror') {
      const half = Math.round(W / 2);
      const tmp = fxCtx(_fxCan2, half, H);
      tmp.drawImage(canvas, 0, 0, half, H, 0, 0, half, H);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.translate(W, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(_fxCan2, 0, 0, half, H, 0, 0, half, H);
      ctx.restore();
      return;
    }
    if (k === 'tilt') {
      const band = Math.round(H * (0.14 + a * 0.16));
      const b = blurCopy(canvas, W, H, 4 + a * 14);
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, W, band);
      ctx.rect(0, H - band, W, band);
      ctx.clip();
      ctx.drawImage(b, 0, 0);
      ctx.restore();
      return;
    }
    /* تأثيرات بالبكسل */
    const img = ctx.getImageData(0, 0, W, H), d = img.data;
    if (k === 'sharpen') { convolve(d, W, H, [-1, -1, -1, -1, 9, -1, -1, -1, -1], 0.2 + a * 0.6); }
    else if (k === 'edges') {
      const src = new Uint8ClampedArray(d);
      for (let y = 1; y < H - 1; y++) {
        for (let x = 1; x < W - 1; x++) {
          const i = (y * W + x) * 4;
          const gx = -src[i - 4] + src[i + 4] - 2 * src[i - 4 - W * 4] + 2 * src[i + 4 - W * 4] - src[i - 4 + W * 4] + src[i + 4 + W * 4];
          const gy = -src[i - W * 4] + src[i + W * 4] - 2 * src[i - W * 4 - 4] + 2 * src[i + W * 4 - 4] - src[i - W * 4 + 4] + src[i + W * 4 + 4];
          const m = Math.min(255, Math.hypot(gx, gy));
          d[i] = src[i] * (1 - a) + m * a;
          d[i + 1] = src[i + 1] * (1 - a) + m * a;
          d[i + 2] = src[i + 2] * (1 - a) + m * a;
        }
      }
    } else if (k === 'posterize') {
      const L = Math.max(2, Math.round(16 - a * 14));
      const q = 255 / (L - 1);
      for (let i = 0; i < d.length; i += 4) {
        d[i] = Math.round(d[i] / q) * q; d[i + 1] = Math.round(d[i + 1] / q) * q; d[i + 2] = Math.round(d[i + 2] / q) * q;
      }
    } else if (k === 'threshold') {
      const t = 40 + a * 150;
      for (let i = 0; i < d.length; i += 4) {
        const l = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
        const v = l >= t ? 255 : 0;
        d[i] = v; d[i + 1] = v; d[i + 2] = v;
      }
    } else if (k === 'duotone') {
      for (let i = 0; i < d.length; i += 4) {
        const l = (0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) / 255;
        const r = 27 + l * (245 - 27), g = 42 + l * (199 - 42), b2 = 94 + l * (106 - 94);
        d[i] = d[i] * (1 - a) + r * a;
        d[i + 1] = d[i + 1] * (1 - a) + g * a;
        d[i + 2] = d[i + 2] * (1 - a) + b2 * a;
      }
    } else if (k === 'grain') {
      const amt = a * 70;
      for (let i = 0; i < d.length; i += 4) {
        const n = (Math.random() - 0.5) * 2 * amt;
        d[i] += n; d[i + 1] += n; d[i + 2] += n;
      }
    } else if (k === 'rgb') {
      const off = Math.max(1, Math.round(1 + a * 14));
      const src = new Uint8ClampedArray(d);
      for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
          const i = (y * W + x) * 4;
          const xr = Math.min(W - 1, Math.max(0, x - off));
          const xb = Math.min(W - 1, Math.max(0, x + off));
          d[i] = src[(y * W + xr) * 4];
          d[i + 2] = src[(y * W + xb) * 4 + 2];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  M.applyFx = applyFx;

  let _noMask = false;
  function drawGraded(ctx, s, W, H, alpha, scale, dx, dy) {
    const G = s.c.grade ? gradeOf(s.c) : null;
    const m = (!_noMask && s.c.mask && s.c.mask.on) ? s.c.mask : null;
    const F = (!_noMask && s.c.fx && s.c.fx.on && s.c.fx.amt > 0) ? s.c.fx : null;
    if (!G && !m && !F) { drawClipLetterbox(ctx, s._bm || el(s.c), W, H, alpha, scale, dx, dy); return; }
    if (!G && m && !F) {
      // ماسك من غير درجة: نرسم في كانفس مؤقت ونقصّ
      if (_gCan.width !== W || _gCan.height !== H) { _gCan.width = W; _gCan.height = H; }
      const mx = _gCan.getContext('2d', { willReadFrequently: true });
      mx.setTransform(1, 0, 0, 1, 0, 0);
      mx.clearRect(0, 0, W, H);
      drawClipLetterbox(mx, s._bm || el(s.c), W, H, 1, scale, dx, dy);
      applyMask(_gCan, mx, W, H, m, m.track ? (dx || 0) / W : 0, m.track ? (dy || 0) / H : 0);
      ctx.globalAlpha = alpha == null ? 1 : alpha;
      ctx.drawImage(_gCan, 0, 0);
      ctx.globalAlpha = 1;
      return;
    }
    if (_gCan.width !== W || _gCan.height !== H) { _gCan.width = W; _gCan.height = H; }
    const gx = _gCan.getContext('2d', { willReadFrequently: true });
    gx.setTransform(1, 0, 0, 1, 0, 0);
    gx.clearRect(0, 0, W, H);
    drawClipLetterbox(gx, s._bm || el(s.c), W, H, 1, scale, dx, dy);
    if (G) {
      const img = gx.getImageData(0, 0, W, H);
      gradePixels(img.data, G);
      gx.putImageData(img, 0, 0);
    }
    if (F) applyFx(_gCan, gx, W, H, F);
    if (m) applyMask(_gCan, gx, W, H, m, m.track ? (dx || 0) / W : 0, m.track ? (dy || 0) / H : 0);
    ctx.globalAlpha = alpha == null ? 1 : alpha;
    ctx.drawImage(_gCan, 0, 0);
    ctx.globalAlpha = 1;
  }
  M.drawGraded = drawGraded;
  /* الهيستوجرام بيقرا الفريم من غير الماسك: الماسك اختيار تكوين مش تصحيح لون */
  M.noMask = (v) => { _noMask = !!v; };
  M.lastT = () => _T;
  M.gradePixels = gradePixels;

  /* المقطعين النشطين عند زمن T */
  function activeAt(T, list) {
    const out = [];
    for (const s of list) {
      if (T >= s.start - 1e-6 && T < s.start + s.len + 1e-6) out.push(s);
    }
    return out;
  }
  M.activeAt = (T) => activeAt(T, M.timeline().list);

  /* تركيب الفريم من العناصر اللي اتظبط زمنها */
  function compose(T, act) {
    const W = ck.width, H = ck.height;
    cx.setTransform(1, 0, 0, 1, 0, 0);
    cx.globalAlpha = 1; cx.filter = 'none'; cx.globalCompositeOperation = 'source-over';
    cx.fillStyle = '#000';
    cx.fillRect(0, 0, W, H);
    if (!act.length && !M.overlays().some(o => T >= o.start - 1e-6 && T < o.start + o.len + 1e-6)) { applyStyle(); return; }
    const tr = ED.trans.type;
    const S = (s) => s._bm || el(s.c);
    /* التراكبات بتترسم بعد المسار الأساسي */
    const drawOverlays = () => {
      M.overlays().forEach(o => {
        if (T < o.start - 1e-6 || T >= o.start + o.len + 1e-6) return;
        const local = clamp(T - o.start, 0, o.len);
        const sc = kfValue(o.c, 'scale', local, 1);
        const ox = kfValue(o.c, 'x', local, 0);
        const oy = kfValue(o.c, 'y', local, 0);
        const op = kfValue(o.c, 'op', local, 1);
        drawGraded(cx, o, W, H, op, sc, ox, oy);
      });
    };
    const X = (s) => clipXform(s, clamp(T - s.start, 0, s.len));
    if (act.length === 1) {
      const xf = X(act[0]);
      drawGraded(cx, act[0], W, H, xf.op, xf.scale, xf.dx, xf.dy);
    } else {
      const a = act[0], b = act[1];
      const ovStart = b.start;
      const ov = Math.max(0.001, (a.start + a.len) - ovStart);
      const p = clamp((T - ovStart) / ov, 0, 1);
      if (tr === 'cross') {
        const xa = X(a), xb = X(b);
        drawGraded(cx, a, W, H, xa.op, xa.scale, xa.dx, xa.dy);
        drawGraded(cx, b, W, H, p * xb.op, xb.scale, xb.dx, xb.dy);
      } else if (tr === 'dip') {
        if (p < 0.5) {
          const xa = X(a);
          drawGraded(cx, a, W, H, xa.op, xa.scale, xa.dx, xa.dy);
          cx.fillStyle = 'rgba(0,0,0,' + (p * 2).toFixed(3) + ')';
          cx.fillRect(0, 0, W, H);
        } else {
          const xb = X(b);
          drawGraded(cx, b, W, H, xb.op, xb.scale, xb.dx, xb.dy);
          cx.fillStyle = 'rgba(0,0,0,' + ((1 - p) * 2).toFixed(3) + ')';
          cx.fillRect(0, 0, W, H);
        }
      } else if (tr === 'dipwhite') {
        if (p < 0.5) {
          const xa = X(a);
          drawGraded(cx, a, W, H, xa.op, xa.scale, xa.dx, xa.dy);
          cx.fillStyle = 'rgba(255,255,255,' + (p * 2).toFixed(3) + ')';
          cx.fillRect(0, 0, W, H);
        } else {
          const xb = X(b);
          drawGraded(cx, b, W, H, xb.op, xb.scale, xb.dx, xb.dy);
          cx.fillStyle = 'rgba(255,255,255,' + ((1 - p) * 2).toFixed(3) + ')';
          cx.fillRect(0, 0, W, H);
        }
      } else if (tr === 'zoom') {
        const xa = X(a), xb = X(b);
        drawGraded(cx, a, W, H, xa.op, xa.scale * (1 + 0.12 * p), xa.dx, xa.dy);
        drawGraded(cx, b, W, H, p * xb.op, xb.scale * (1.12 - 0.12 * p), xb.dx, xb.dy);
      } else { /* cut */
        const xb = X(b);
        drawGraded(cx, b, W, H, xb.op, xb.scale, xb.dx, xb.dy);
      }
    }
    drawOverlays();
    applyStyle();
  }
  M.compose = compose;

  /* ---------- سيك فريم ---------- */
  function readyData(v) {
    if (v.readyState >= 2) return Promise.resolve();
    return new Promise(ok => {
      let done = false;
      const f = () => { if (!done) { done = true; ok(); } };
      v.onloadeddata = f; v.oncanplay = f; v.oncanplaythrough = f;
      setTimeout(f, 4000);
    });
  }
  async function seekTo(v, t) {
    await readyData(v);
    return new Promise(ok => {
      const target = clamp(t, 0, Math.max(0, (v.duration || t) - 0.001));
      if (v.readyState >= 2 && Math.abs(v.currentTime - target) < 0.002) return ok();
      let done = false;
      const f = () => { if (!done) { done = true; ok(); } };
      v.onseeked = f;
      try { v.currentTime = target; } catch (e) { f(); }
      setTimeout(f, 900);
    });
  }
  async function seekAll(act) {
    for (const s of act) {
      const v = el(s.c);
      const srcT = s.c.st + clamp(T_local(s), 0, s.len) * (s.c.speed || 1);
      await seekTo(v, srcT);
    }
  }
  let _T = 0;
  function T_local(s) { return _T - s.start; }

  M.drawAt = async (T) => {
    _T = T;
    const { list } = M.timeline();
    const act = activeAt(T, list);
    for (const s of act) {
      const v = el(s.c);
      const srcT = s.c.st + clamp(T - s.start, 0, s.len) * (s.c.speed || 1);
      await seekTo(v, srcT);
    }
    for (const o of M.overlays()) {
      if (T < o.start - 1e-6 || T >= o.start + o.len + 1e-6) continue;
      const v = el(o.c);
      const srcT = o.c.st + clamp(T - o.start, 0, o.len) * (o.c.speed || 1);
      await seekTo(v, srcT);
    }
    compose(T, act);
    return act;
  };

  /* عناصر جديدة تماماً لكل تصدير/معاينة: مفيش حالة قديمة بتتوارث بين التصديرات */
  function resetEls() {
    ED.clips.forEach(c => {
      if (c._v) {
        try { c._v.pause(); } catch (e) {}
        try { c._v.removeAttribute('src'); c._v.load(); } catch (e) {}
        c._v = null;
      }
    });
  }
  M.resetEls = resetEls;

  /* ---------- الصوت ---------- */
  /* مسارات صوت مستقلة: موسيقى/تعليق فوق صوت المقاطع، بمستوى وبداية لكل مسار */
  ED.audio = ED.audio || [];
  M.audioList = () => ED.audio.map(t => ({ name: t.name, start: t.start, dur: t.dur, vol: t.vol, fadeIn: t.fadeIn, fadeOut: t.fadeOut, offset: t.offset, duck: !!t.duck }));
  M.addAudioFile = async (file) => {
    const buf = await file.arrayBuffer();
    const AC = window.AudioContext || window.webkitAudioContext;
    const ac = new AC();
    let ab = null;
    try { ab = await ac.decodeAudioData(buf); } catch (e) { ab = null; }
    try { ac.close(); } catch (e) {}
    if (!ab) throw new Error('الملف ده مش صوت مقروء: ' + (file.name || ''));
    const t = { id: 'a' + Date.now().toString(36), name: file.name || 'صوت', buffer: ab, start: 0, offset: 0, dur: ab.duration, vol: 1, fadeIn: 0, fadeOut: 0, file: file };
    ED.audio.push(t);
    return t;
  };
  M.removeAudio = (i) => { if (ED.audio[i]) ED.audio.splice(i, 1); };
  M.setAudio = (i, o) => {
    const t = ED.audio[i];
    if (!t) return;
    if (o.vol != null) t.vol = clamp(+o.vol, 0, 2);
    if (o.start != null) t.start = Math.max(0, +o.start);
    if (o.offset != null) t.offset = Math.max(0, +o.offset);
    if (o.dur != null) t.dur = Math.max(0.05, +o.dur);
    if (o.fadeIn != null) t.fadeIn = Math.max(0, +o.fadeIn);
    if (o.fadeOut != null) t.fadeOut = Math.max(0, +o.fadeOut);
    if (o.duck != null) t.duck = !!o.duck;
  };
  async function clipAudio(c) {
    if (c._audio !== undefined) return c._audio;
    try {
      const buf = await (await fetch(c.url)).arrayBuffer();
      const AC = window.AudioContext || window.webkitAudioContext;
      const ac = new AC();
      const ab = await ac.decodeAudioData(buf);
      try { ac.close(); } catch (e) {}
      c._audio = ab;
    } catch (e) { c._audio = null; }
    return c._audio;
  }
  async function loadAllAudio(list) {
    for (const s of list) await clipAudio(s.c);
  }

  /* بناء صوت المونتاج كله: قص + سرعة + تداخل الانتقالات */
  function buildAudio(list, total, sr) {
    sr = sr || 48000;
    const n = Math.max(1, Math.ceil(total * sr));
    const L = new Float32Array(n), R = new Float32Array(n);
    let any = false;
    const tr = ED.trans.type;
    for (const s of list) {
      const ab = s.c._audio;
      if (!ab || !ab.length) continue;
      any = true;
      const c0 = ab.getChannelData(0);
      const c1 = ab.numberOfChannels > 1 ? ab.getChannelData(1) : c0;
      const rate = ab.sampleRate, sp = s.c.speed || 1;
      const startOut = Math.round(s.start * sr);
      const lenOut = Math.round(s.len * sr);
      const next = list[s.i + 1];
      const fadeIn = Math.round(s.ov * sr);
      const fadeOut = next && next.ov ? Math.round(next.ov * sr) : 0;
      for (let i = 0; i < lenOut; i++) {
        const o = startOut + i;
        if (o < 0 || o >= n) continue;
        const si = (s.c.st + (i / sr) * sp) * rate;
        const i0 = Math.floor(si);
        if (i0 < 0 || i0 >= c0.length - 1) continue;
        const fr = si - i0;
        let g = 1;
        const volKf = kfValue(s.c, 'vol', i / sr, 1);
        g *= Math.max(0, volKf);
        if (fadeIn > 0 && i < fadeIn) g = Math.min(g, i / fadeIn);
        if (fadeOut > 0 && i > lenOut - fadeOut) g = Math.min(g, (lenOut - i) / fadeOut);
        // تداخل ناعم (جذر) للانتقالات الناعمة، خطّي للـdip
        if (tr === 'cross' || tr === 'zoom') g = Math.sqrt(Math.max(0, g));
        const a0 = c0[i0] * (1 - fr) + c0[i0 + 1] * fr;
        const a1 = c1[i0] * (1 - fr) + c1[i0 + 1] * fr;
        L[o] += a0 * g; R[o] += a1 * g;
      }
    }
    /* صوت مقاطع التراكب */
    for (const o of M.overlays()) {
      const ab = o.c._audio;
      if (!ab || !ab.length) continue;
      any = true;
      const c0 = ab.getChannelData(0);
      const c1 = ab.numberOfChannels > 1 ? ab.getChannelData(1) : c0;
      const rate = ab.sampleRate, sp = o.c.speed || 1;
      const startOut = Math.round(o.start * sr), lenOut = Math.round(o.len * sr);
      for (let i = 0; i < lenOut; i++) {
        const out2 = startOut + i;
        if (out2 < 0 || out2 >= n) continue;
        const si = (o.c.st + (i / sr) * sp) * rate;
        const i0 = Math.floor(si);
        if (i0 < 0 || i0 >= c0.length - 1) continue;
        const fr = si - i0;
        const g = Math.max(0, kfValue(o.c, 'vol', i / sr, 1));
        L[out2] += (c0[i0] * (1 - fr) + c0[i0 + 1] * fr) * g;
        R[out2] += (c1[i0] * (1 - fr) + c1[i0 + 1] * fr) * g;
      }
    }
    /* مغلف صوت المقاطع (الكلام) — الموسيقى بتوطى تحته وبترجع في الفراغ */
    let duckEnv = null, duckBlk = Math.max(1, Math.round(sr * 0.02));
    if ((ED.audio || []).some(t => t.duck)) {
      const nb = Math.ceil(n / duckBlk);
      const raw = new Float32Array(nb);
      for (let b2 = 0; b2 < nb; b2++) {
        let acc = 0, c2 = 0;
        const s0 = b2 * duckBlk, e0 = Math.min(n, s0 + duckBlk);
        for (let i = s0; i < e0; i++) { acc += L[i] * L[i]; c2++; }
        raw[b2] = Math.sqrt(acc / Math.max(1, c2));
      }
      /* نعومة: هجوم سريع وارتخاء بطيء (~120ms) */
      duckEnv = new Float32Array(nb);
      let g2 = 0;
      for (let b2 = 0; b2 < nb; b2++) {
        const v = raw[b2];
        g2 = v > g2 ? v : g2 * 0.78 + v * 0.22;
        duckEnv[b2] = g2;
      }
    }
    for (const t of (ED.audio || [])) {
      const ab = t.buffer;
      if (!ab || !ab.length) continue;
      any = true;
      const c0 = ab.getChannelData(0);
      const c1 = ab.numberOfChannels > 1 ? ab.getChannelData(1) : c0;
      const rate = ab.sampleRate;
      const startOut = Math.round((t.start || 0) * sr);
      const dur = Math.max(0.02, t.dur || ab.duration);
      const n0 = Math.round(dur * sr);
      const off = Math.max(0, t.offset || 0);
      const vol = t.vol == null ? 1 : Math.max(0, t.vol);
      const fi = Math.round((t.fadeIn || 0) * sr), fo = Math.round((t.fadeOut || 0) * sr);
      for (let i = 0; i < n0; i++) {
        const o = startOut + i;
        if (o < 0 || o >= n) continue;
        const si = (off + i / sr) * rate;
        const i0 = Math.floor(si);
        if (i0 < 0 || i0 >= c0.length - 1) continue;
        const fr = si - i0;
        let g = vol;
        if (fi > 0 && i < fi) g *= i / fi;
        if (fo > 0 && i > n0 - fo) g *= Math.max(0, (n0 - i) / fo);
        if (t.duck && duckEnv) {
          const e = duckEnv[Math.min(duckEnv.length - 1, Math.floor(o / duckBlk))] || 0;
          const depth = Math.min(1, e / 0.12);            /* الكلام بيبدأ يخفض من عنده */
          g *= 1 - 0.85 * depth;                          /* لحد ١٥٪ من مستوى الموسيقى */
        }
        L[o] += (c0[i0] * (1 - fr) + c0[i0 + 1] * fr) * g;
        R[o] += (c1[i0] * (1 - fr) + c1[i0 + 1] * fr) * g;
      }
    }
    if (!any) return null;
    // منع التشبع
    let peak = 0;
    for (let i = 0; i < n; i++) { const v = Math.max(Math.abs(L[i]), Math.abs(R[i])); if (v > peak) peak = v; }
    if (peak > 0.98) { const k = 0.98 / peak; for (let i = 0; i < n; i++) { L[i] *= k; R[i] *= k; } }
    return { channels: [L, R], sr, peak };
  }

  /* ---------- المعاينة ---------- */
  const P = { on: false, ac: null, src: null, t0: 0, raf: 0 };
  M.isPlaying = () => P.on;
  M.stopPreview = () => {
    P.on = false;
    if (P.raf) cancelAnimationFrame(P.raf);
    P.raf = 0;
    if (P.src) { try { P.src.stop(); } catch (e) {} P.src = null; }
    if (P.ac) { try { P.ac.close(); } catch (e) {} P.ac = null; }
    ED.clips.forEach(c => { if (c._v) { try { c._v.pause(); } catch (e) {} } });
  };

  M.preview = async () => {
    M.stopPreview();
    const { list, total } = M.timeline();
    if (!total || !ED.clips.length) { say('ارفع فيديو الأول.'); return; }
    resizeCanvas();
    resetEls();
    say('بيجهّز المعاينة…');
    await loadAllAudio(list);
    const audio = buildAudio(list, total, 48000);
    const AC = window.AudioContext || window.webkitAudioContext;
    const ac = new AC();
    try { await ac.resume(); } catch (e) {}
    P.ac = ac;
    if (audio) {
      const ab = ac.createBuffer(2, audio.channels[0].length, audio.sr);
      ab.copyToChannel(audio.channels[0], 0);
      ab.copyToChannel(audio.channels[1], 1);
      const src = ac.createBufferSource();
      src.buffer = ab;
      src.connect(ac.destination);
      P.src = src;
      P.t0 = ac.currentTime + 0.12;
      src.start(P.t0);
    } else {
      P.t0 = ac.currentTime + 0.12;
    }
    P.on = true;
    say('معاينة شغالة — ده اللي هيتصدّر بالظبط.');
    const loop = () => {
      if (!P.on) return;
      const T = (P.ac ? P.ac.currentTime : 0) - P.t0;
      if (T < 0) { P.raf = requestAnimationFrame(loop); return; }
      if (T >= total) { M.stopPreview(); say('خلصت المعاينة.'); try { hooks.done(); } catch (e) {} return; }
      const act = activeAt(T, list);
      // تشغيل/إيقاف العناصر ومزامنتها مع الصوت
      for (const s of list) {
        const v = el(s.c);
        const want = s.c.st + clamp(T - s.start, 0, s.len) * (s.c.speed || 1);
        const inWin = act.indexOf(s) >= 0;
        if (inWin) {
          if (v.paused) {
            v.playbackRate = s.c.speed || 1;
            try { v.currentTime = want; } catch (e) {}
            v.play().catch(() => {});
          } else if (Math.abs(v.currentTime - want) > 0.28) {
            try { v.currentTime = want; } catch (e) {}
          }
        } else if (!v.paused) { try { v.pause(); } catch (e) {} }
      }
      compose(T, act);
      try { hooks.frame(T, total); } catch (e) {}
      P.raf = requestAnimationFrame(loop);
    };
    P.raf = requestAnimationFrame(loop);
  };

  /* ---------- التصدير ---------- */
  async function aacOK() {
    try {
      if (typeof window.AudioEncoder === 'function') {
        const s = await AudioEncoder.isConfigSupported({ codec: 'mp4a.40.2', sampleRate: 48000, numberOfChannels: 2, bitrate: 160000 });
        if (s && s.supported) return true;
      }
    } catch (e) {}
    try {
      return !!(window.MediaRecorder && ['video/mp4;codecs=avc1.4D401F,mp4a.40.2', 'video/mp4;codecs=avc1.42E01E,mp4a.40.2']
        .some(m => { try { return MediaRecorder.isTypeSupported(m); } catch (e) { return false; } }));
    } catch (e) { return false; }
  }
  M.canAAC = aacOK;
  /* إيه الملف اللي هيطلع؟ بيتقال للمستخدم قبل ما يدوس تصدير، مش بعده */
  M.exportPlan = async () => {
    const a = await aacOK();
    return a
      ? { kind: 'mp4', line: 'هينزل ملف MP4 واحد بصوت.' }
      : { kind: 'zip', line: 'هينزل ملف MP4 وصوت منفصل (ZIP).' };
  };

  function loadScript(src) {
    return new Promise((res, rej) => {
      const sc = document.createElement('script');
      sc.src = src; sc.onload = res; sc.onerror = () => rej(new Error('مش قادر أحمّل ' + src));
      document.head.appendChild(sc);
    });
  }

  M.export = async () => {
    M.stopPreview();
    const { list, total } = M.timeline();
    if (!list.length) throw new Error('مفيش مقاطع.');
    const { W, H } = M.outSize();
    resizeCanvas();
    const fps = ED.out.fps || 30;
    const frames = Math.max(1, Math.round(total * fps));
    if (!window.VideoEncoder) throw new Error('المتصفح ده مش بيدعم WebCodecs — افتح التطبيق في كروم حديث.');
    if (!window.Mp4Muxer) await loadScript('lib/mp4-muxer.min.js?v=1');

    resetEls();
    say('بيقرا الصوت…');
    prog(0.01, 'الصوت');
    await loadAllAudio(list);
    const audio = buildAudio(list, total, 48000);
    const withAAC = await aacOK();
    const wantAudio = !!audio;
    const muxAudio = wantAudio && withAAC;

    const bps = Math.round(clamp(W * H * fps * 0.11, 800000, 12000000));
    const cfgs = ['avc1.640028', 'avc1.4D401F', 'avc1.42E01E'];
    let codec = null;
    for (const c of cfgs) {
      try {
        const s = await VideoEncoder.isConfigSupported({ codec: c, width: W, height: H, bitrate: bps, framerate: fps });
        if (s && s.supported) { codec = c; break; }
      } catch (e) {}
    }
    if (!codec) throw new Error('المتصفح مش بيدعم ترميز H.264.');

    const muxCfg = {
      target: new Mp4Muxer.ArrayBufferTarget(),
      video: { codec: 'avc', width: W, height: H },
      fastStart: 'in-memory'
    };
    if (muxAudio) muxCfg.audio = { codec: 'aac', numberOfChannels: 2, sampleRate: audio.sr };
    const muxer = new Mp4Muxer.Muxer(muxCfg);

    let encErr = null;
    const vEnc = new VideoEncoder({
      output: (chunk, m) => { try { muxer.addVideoChunk(chunk, m); } catch (e) { encErr = e; } },
      error: e => { encErr = e; }
    });
    vEnc.configure({ codec, width: W, height: H, bitrate: bps, framerate: fps, avc: { format: 'avc' } });

    let aEnc = null;
    if (muxAudio) {
      aEnc = new AudioEncoder({
        output: (chunk, m) => { try { muxer.addAudioChunk(chunk, m); } catch (e) {} },
        error: () => {}
      });
      aEnc.configure({ codec: 'mp4a.40.2', sampleRate: audio.sr, numberOfChannels: 2, bitrate: 160000 });
      const L = audio.channels[0], R = audio.channels[1], n = L.length;
      const step = 1024;
      for (let off = 0; off < n; off += step) {
        const cnt = Math.min(step, n - off);
        const planar = new Float32Array(cnt * 2);
        planar.set(L.subarray(off, off + cnt), 0);
        planar.set(R.subarray(off, off + cnt), cnt);
        const ad = new AudioData({
          format: 'f32-planar', sampleRate: audio.sr, numberOfFrames: cnt,
          numberOfChannels: 2, timestamp: Math.round((off / audio.sr) * 1e6), data: planar
        });
        aEnc.encode(ad);
        ad.close();
      }
      await aEnc.flush();
    }

    // كانفس تصدير مستقل: المعاينة والواجهة بيلعبوا في كانفس تاني، فمفيش أي تداخل
    const exCk = document.createElement('canvas');
    exCk.width = W; exCk.height = H;
    const exCx = exCk.getContext('2d', { willReadFrequently: true });
    const mainCk = ck, mainCx = cx;
    ck = exCk; cx = exCx;
    for (const s of list) await readyData(el(s.c));
    say('بيصدّر ' + frames + ' فريم…');
    for (let i = 0; i < frames; i++) {
      const T = i / fps;
      _T = T;
      const act = activeAt(T, list);
      for (const s of act) {
        const v = el(s.c);
        const srcT = s.c.st + clamp(T - s.start, 0, s.len) * (s.c.speed || 1);
        await seekTo(v, srcT);
        try { if (s._bm) s._bm.close(); } catch (e) {}
        try { s._bm = await createImageBitmap(v); } catch (e) { s._bm = null; }
      }
      compose(T, act);
      for (const s of act) { try { if (s._bm) { s._bm.close(); s._bm = null; } } catch (e) {} }
      let frame;
      try {
        frame = new VideoFrame(ck, { timestamp: Math.round((i / fps) * 1e6), duration: Math.round(1e6 / fps) });
      } catch (e) {
        let st = '?';
        try { cx.getImageData(0, 0, 2, 2); st = 'clean'; } catch (ee) { st = 'tainted:' + ee.name; }
        const dbg = act.map(a => ({ i: a.i, rs: el(a.c).readyState, w: el(a.c).videoWidth, src: (el(a.c).src || '').slice(-24), cur: +el(a.c).currentTime.toFixed(2) }));
        throw new Error(e.message + ' [canvas=' + st + ' frame=' + i + '/' + frames + ' ' + JSON.stringify(dbg) + ']');
      }
      vEnc.encode(frame, { keyFrame: i % Math.round(fps * 2) === 0 });
      frame.close();
      if (i % 4 === 0) prog(0.02 + 0.96 * (i / frames), 'فريم ' + (i + 1) + ' من ' + frames);
      if (encErr) throw new Error('الترميز وقف: ' + (encErr.message || encErr));
      // ندي فرصة للـencoder يفشّل بهدوء
      if (i % 30 === 29) await new Promise(r => setTimeout(r, 0));
    }
    await vEnc.flush();
    ck = mainCk; cx = mainCx;
    muxer.finalize();
    const buf = muxer.target.buffer;
    if (!buf || !buf.byteLength) throw new Error('الملف طلع فاضي.');

    // لو AAC مش متاح: MP4 (H.264) + WAV في ZIP — مش بنكتب Opus جوه MP4
    if (wantAudio && !withAAC) {
      const WH = window.WarshaInTools && window.WarshaInTools.helpers;
      if (!WH) throw new Error('مش قادر أوصل لمحرّك الملفات.');
      const chs = [audio.channels[0].slice(), audio.channels[1].slice()];
      const w = await WH.call('aud.wav', { channels: chs, sr: audio.sr }, chs.map(c => c.buffer), () => {});
      const items = [{ name: 'video.mp4', bytes: new Uint8Array(buf) }, { name: 'audio.wav', bytes: new Uint8Array(w.buf) }];
      const z = await WH.call('zip.make', { items }, [], () => {});
      try { window.__warshaExportLog = (window.__warshaExportLog || []).concat([{ at: Date.now(), path: 'zip', w: W, h: H, fps: fps, dur: +total.toFixed(2), bytes: z.info.bytes }]); } catch (e) {}
      return {
        blob: new Blob([z.buf], { type: 'application/zip' }),
        name: 'warsha-edit-audio.zip',
        info: { codec: 'H.264 + WAV', w: W, h: H, fps, dur: +total.toFixed(2), frames, bytes: z.info.bytes, path: 'zip', audio: 'WAV منفصل — المتصفح مش بيدعم AAC' }
      };
    }
    try { window.__warshaExportLog = (window.__warshaExportLog || []).concat([{ at: Date.now(), path: 'aac', w: W, h: H, fps: fps, dur: +total.toFixed(2), bytes: buf.byteLength }]); } catch (e) {}
    return {
      blob: new Blob([buf], { type: 'video/mp4' }),
      name: 'warsha-edit.mp4',
      info: {
        codec: withAAC && wantAudio ? 'H.264 + AAC' : 'H.264 (بدون صوت)',
        w: W, h: H, fps, dur: +total.toFixed(2), frames, bytes: buf.byteLength, path: 'aac',
        audio: !wantAudio ? 'المقاطع ملهاش صوت' : (withAAC ? 'AAC 48kHz ستيريو' : 'بدون صوت')
      }
    };
  };

  M.state = () => ({ clips: ED.clips.length, total: M.timeline().total, out: M.outSize(), trans: ED.trans, fps: ED.out.fps });
})();
