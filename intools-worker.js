/* ================= ورشة — محرك الأدوات جوّه التطبيق (Worker) =================
   كل العمليات التقيلة بتتنفّذ هنا بعيد عن الخيط الرئيسي:
   صور (ضغط/تحويل/قص/تدوير/تغيير مقاس/علامة مائية/شيل علامة/PDF/GIF/QR/base64)
   وصوت (قص/دمج/تطبيع/بوابة طيفية/تحويل WAV/MP3).
   الرسائل: {id, op, args}  →  {id,t:'p'} تقدّم | {id,t:'ok',buf,mime,info} | {id,t:'err',msg}
   ========================================================================= */
'use strict';

const post = (m, transfer) => self.postMessage(m, transfer || []);
const prog = (id, p, note) => post({ id, t: 'p', p: Math.max(0, Math.min(1, p)), note: note || '' });

self.onmessage = async (e) => {
  const { id, op, args } = e.data || {};
  if (!op) return;
  try {
    const fn = OPS[op];
    if (!fn) throw new Error('عملية مش معروفة: ' + op);
    const out = await fn(id, args || {});
    post({ id, t: 'ok', ...out }, out.transfer || []);
  } catch (err) {
    post({ id, t: 'err', msg: (err && err.message) ? err.message : String(err) });
  }
};

/* ---------------- أدوات رسم ---------------- */
function canvasOf(w, h) {
  const c = new OffscreenCanvas(Math.max(1, Math.round(w)), Math.max(1, Math.round(h)));
  const x = c.getContext('2d', { willReadFrequently: true });
  x.imageSmoothingEnabled = true;
  x.imageSmoothingQuality = 'high';
  return { c, x };
}
function fillBg(x, w, h, mime) {
  if (mime === 'image/jpeg') { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); }
}
function fitSize(w, h, maxW, maxH) {
  let tw = w, th = h;
  if (maxW && tw > maxW) { th = Math.round(th * maxW / tw); tw = maxW; }
  if (maxH && th > maxH) { tw = Math.round(tw * maxH / th); th = maxH; }
  return [Math.max(1, tw), Math.max(1, th)];
}
async function blobBuf(blob) { return await blob.arrayBuffer(); }

/* ---------------- صور ---------------- */
const OPS = {};

OPS['img.encode'] = async (id, a) => {
  const { bitmap, mime = 'image/jpeg', quality = 0.82, maxW = 0, maxH = 0 } = a;
  prog(id, 0.1, 'قراءة الصورة');
  const [w, h] = fitSize(bitmap.width, bitmap.height, maxW, maxH);
  const { c, x } = canvasOf(w, h);
  fillBg(x, w, h, mime);
  x.drawImage(bitmap, 0, 0, w, h);
  prog(id, 0.55, 'الترميز');
  const blob = await c.convertToBlob({ type: mime, quality: mime === 'image/png' ? undefined : quality });
  prog(id, 0.95, '');
  const buf = await blobBuf(blob);
  return { buf, mime: blob.type || mime, info: { w, h, bytes: buf.byteLength, quality: mime === 'image/png' ? null : quality } };
};

/* قص/تدوير/تغيير مقاس */
OPS['img.transform'] = async (id, a) => {
  const { bitmap, rotate = 0, crop = null, outW = 0, outH = 0, mime = 'image/png', quality = 0.9, bg = '#ffffff' } = a;
  prog(id, 0.08, 'قراءة');
  const rot = ((Math.round(rotate / 90) * 90) % 360 + 360) % 360;
  const sw = bitmap.width, sh = bitmap.height;
  const rw = (rot === 90 || rot === 270) ? sh : sw;
  const rh = (rot === 90 || rot === 270) ? sw : sh;
  const { c: rc, x: rx } = canvasOf(rw, rh);
  rx.save();
  if (rot === 90) { rx.translate(rh, 0); rx.rotate(Math.PI / 2); }
  else if (rot === 180) { rx.translate(rw, rh); rx.rotate(Math.PI); }
  else if (rot === 270) { rx.translate(0, rw); rx.rotate(-Math.PI / 2); }
  rx.drawImage(bitmap, 0, 0);
  rx.restore();
  prog(id, 0.45, 'القص');
  const cr = crop || { x: 0, y: 0, w: 1, h: 1 };
  const cx = Math.max(0, Math.min(1, cr.x)) * rw, cy = Math.max(0, Math.min(1, cr.y)) * rh;
  const cw = Math.max(1, Math.min(1 - cr.x, cr.w) * rw), ch = Math.max(1, Math.min(1 - cr.y, cr.h) * rh);
  let tw = outW || Math.round(cw), th = outH || Math.round(ch);
  if (outW && !outH) th = Math.round(ch * outW / cw);
  if (outH && !outW) tw = Math.round(cw * outH / ch);
  const { c, x } = canvasOf(tw, th);
  x.fillStyle = bg; x.fillRect(0, 0, tw, th);
  x.drawImage(rc, cx, cy, cw, ch, 0, 0, tw, th);
  prog(id, 0.8, 'الترميز');
  const blob = await c.convertToBlob({ type: mime, quality: mime === 'image/png' ? undefined : quality });
  const buf = await blobBuf(blob);
  return { buf, mime: blob.type || mime, info: { w: tw, h: th, rotate: rot, crop: [Math.round(cx), Math.round(cy), Math.round(cw), Math.round(ch)], bytes: buf.byteLength } };
};

/* علامة مائية نصية أو صورة */
OPS['img.watermark'] = async (id, a) => {
  const { bitmap, text = '', logo = null, pos = 'br', scale = 0.06, color = '#ffffff', opacity = 0.8, margin = 0.03, mime = 'image/png', quality = 0.92 } = a;
  prog(id, 0.1, 'قراءة');
  const W = bitmap.width, H = bitmap.height;
  const { c, x } = canvasOf(W, H);
  fillBg(x, W, H, mime);
  x.drawImage(bitmap, 0, 0);
  const M = Math.round(Math.min(W, H) * margin);
  x.globalAlpha = Math.max(0.05, Math.min(1, opacity));
  if (logo) {
    const lw = Math.round(Math.min(W, H) * scale * 2);
    const lh = Math.round(lw * logo.height / logo.width);
    const [lx, ly] = anchor(pos, W, H, lw, lh, M);
    x.drawImage(logo, lx, ly, lw, lh);
  }
  if (text) {
    const size = Math.max(10, Math.round(Math.min(W, H) * scale));
    x.font = `700 ${size}px Tajawal, "Segoe UI", Arial, sans-serif`;
    x.textBaseline = 'alphabetic';
    x.direction = 'rtl';
    const m = x.measureText(text);
    const tw = m.width, th = size;
    const [tx, ty] = anchor(pos, W, H, tw, th, M);
    x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = Math.round(size * 0.25);
    x.fillStyle = color;
    x.fillText(text, tx, ty + th * 0.8);
  }
  x.globalAlpha = 1;
  prog(id, 0.85, 'الترميز');
  const blob = await c.convertToBlob({ type: mime, quality: mime === 'image/png' ? undefined : quality });
  const buf = await blobBuf(blob);
  return { buf, mime: blob.type || mime, info: { w: W, h: H, text: text ? text.length : 0, logo: !!logo, pos, opacity, bytes: buf.byteLength } };
};
function anchor(pos, W, H, w, h, M) {
  if (pos === 'tl') return [M, M];
  if (pos === 'tr') return [W - w - M, M];
  if (pos === 'bl') return [M, H - h - M];
  if (pos === 'c') return [(W - w) / 2, (H - h) / 2];
  return [W - w - M, H - h - M];
}

/* شيل علامة مائية: patch (تعبئة من اللي حواليها) / blur / crop */
OPS['img.unmark'] = async (id, a) => {
  const { bitmap, rect, mode = 'patch', strength = 1, mime = 'image/png', quality = 0.95, feather = 0.35 } = a;
  prog(id, 0.08, 'قراءة');
  const W = bitmap.width, H = bitmap.height;
  const { c, x } = canvasOf(W, H);
  fillBg(x, W, H, mime);
  x.drawImage(bitmap, 0, 0);
  const r = {
    x: Math.round(Math.max(0, Math.min(1, rect.x)) * W),
    y: Math.round(Math.max(0, Math.min(1, rect.y)) * H),
    w: Math.round(Math.max(0.002, rect.w) * W),
    h: Math.round(Math.max(0.002, rect.h) * H)
  };
  r.w = Math.min(r.w, W - r.x); r.h = Math.min(r.h, H - r.y);
  if (r.w < 2 || r.h < 2) throw new Error('المستطيل صغير أوي — اسحب مربع أكبر على العلامة.');

  if (mode === 'crop') {
    // أكبر جزء من الصورة مش فيه المستطيل: شماله/يمينه/فوقه/تحته
    const opts = [
      { x: 0, y: 0, w: r.x, h: H },
      { x: r.x + r.w, y: 0, w: W - (r.x + r.w), h: H },
      { x: 0, y: 0, w: W, h: r.y },
      { x: 0, y: r.y + r.h, w: W, h: H - (r.y + r.h) }
    ].filter(o => o.w > 8 && o.h > 8);
    if (!opts.length) throw new Error('العلامة واخدة الصورة كلها — مفيش جزء ينفع نقصّه.');
    opts.sort((p, q) => q.w * q.h - p.w * p.h);
    const o = opts[0];
    const { c: oc, x: ox } = canvasOf(o.w, o.h);
    fillBg(ox, o.w, o.h, mime);
    ox.drawImage(c, o.x, o.y, o.w, o.h, 0, 0, o.w, o.h);
    const blob = await oc.convertToBlob({ type: mime, quality: mime === 'image/png' ? undefined : quality });
    const buf = await blobBuf(blob);
    return { buf, mime: blob.type || mime, info: { mode, w: o.w, h: o.h, cut: [r.x, r.y, r.w, r.h], bytes: buf.byteLength } };
  }

  const img = x.getImageData(0, 0, W, H);
  const d = img.data;
  prog(id, 0.3, mode === 'blur' ? 'تنعيم المنطقة' : 'تعبئة المنطقة من اللي حواليها');

  if (mode === 'blur') {
    const rad = Math.max(2, Math.round(Math.min(r.w, r.h) * 0.06 * (0.5 + strength)));
    blurRegion(d, W, H, r, rad);
  } else {
    patchRegion(d, W, H, r, strength, feather);
  }
  x.putImageData(img, 0, 0);
  prog(id, 0.85, 'الترميز');
  const blob = await c.convertToBlob({ type: mime, quality: mime === 'image/png' ? undefined : quality });
  const buf = await blobBuf(blob);
  return { buf, mime: blob.type || mime, info: { mode, w: W, h: H, rect: [r.x, r.y, r.w, r.h], bytes: buf.byteLength } };
};

/* مربع بلر سريع (3 مرات متوسط = قريب من الجاوسي) */
function blurRegion(d, W, H, r, rad) {
  const tmp = new Uint8ClampedArray(r.w * r.h * 4);
  for (let pass = 0; pass < 3; pass++) {
    const src = pass === 0 ? d : tmp;
    const srcOff = (i, j) => pass === 0 ? (((r.y + j) * W + (r.x + i)) * 4) : ((j * r.w + i) * 4);
    // أفقي
    for (let j = 0; j < r.h; j++) {
      for (let i = 0; i < r.w; i++) {
        let R = 0, G = 0, B = 0, A = 0, n = 0;
        for (let k = -rad; k <= rad; k++) {
          const ii = Math.max(0, Math.min(r.w - 1, i + k));
          const o = srcOff(ii, j);
          R += src[o]; G += src[o + 1]; B += src[o + 2]; A += src[o + 3]; n++;
        }
        const o2 = (j * r.w + i) * 4;
        tmp[o2] = R / n; tmp[o2 + 1] = G / n; tmp[o2 + 2] = B / n; tmp[o2 + 3] = A / n;
      }
    }
    // رأسي
    const mid = tmp.slice();
    for (let j = 0; j < r.h; j++) {
      for (let i = 0; i < r.w; i++) {
        let R = 0, G = 0, B = 0, A = 0, n = 0;
        for (let k = -rad; k <= rad; k++) {
          const jj = Math.max(0, Math.min(r.h - 1, j + k));
          const o = (jj * r.w + i) * 4;
          R += mid[o]; G += mid[o + 1]; B += mid[o + 2]; A += mid[o + 3]; n++;
        }
        const o2 = (j * r.w + i) * 4;
        tmp[o2] = R / n; tmp[o2 + 1] = G / n; tmp[o2 + 2] = B / n; tmp[o2 + 3] = A / n;
      }
    }
  }
  for (let j = 0; j < r.h; j++) for (let i = 0; i < r.w; i++) {
    const s = (j * r.w + i) * 4, o = ((r.y + j) * W + (r.x + i)) * 4;
    d[o] = tmp[s]; d[o + 1] = tmp[s + 1]; d[o + 2] = tmp[s + 2]; d[o + 3] = tmp[s + 3];
  }
}

/* تعبئة من المحيط: حد نظيف من برّه المستطيل + انتشار + نسيج من أقرب رقعة + معايرة إضاءة */
function patchRegion(d, W, H, r, strength, feather) {
  const bw = r.w, bh = r.h;
  const field = new Float32Array(bw * bh * 3);
  const known = new Uint8Array(bw * bh);
  const px = (x, y) => {
    const xx = Math.max(0, Math.min(W - 1, x)), yy = Math.max(0, Math.min(H - 1, y));
    return (yy * W + xx) * 4;
  };
  const orig = new Uint8ClampedArray(bw * bh * 4);
  for (let j = 0; j < bh; j++) for (let i = 0; i < bw; i++) {
    const o = px(r.x + i, r.y + j), t = (j * bw + i) * 4;
    orig[t] = d[o]; orig[t + 1] = d[o + 1]; orig[t + 2] = d[o + 2]; orig[t + 3] = 255;
  }
  for (let j = 0; j < bh; j++) {
    for (let i = 0; i < bw; i++) {
      const outs = [];
      if (i <= 0) outs.push(px(r.x - 1, r.y + j));
      if (i >= bw - 1) outs.push(px(r.x + bw, r.y + j));
      if (j <= 0) outs.push(px(r.x + i, r.y - 1));
      if (j >= bh - 1) outs.push(px(r.x + i, r.y + bh));
      if (!outs.length) continue;
      let R = 0, G = 0, B = 0;
      for (const o of outs) { R += d[o]; G += d[o + 1]; B += d[o + 2]; }
      const f = (j * bw + i) * 3;
      field[f] = R / outs.length; field[f + 1] = G / outs.length; field[f + 2] = B / outs.length;
      known[j * bw + i] = 1;
    }
  }
  let frontier = [];
  for (let k = 0; k < known.length; k++) if (known[k]) frontier.push(k);
  for (let it = 0; it < 3000 && frontier.length; it++) {
    const next = [];
    const seen = new Set();
    for (const idx of frontier) {
      const i = idx % bw, j = (idx - i) / bw;
      const nb = [[i - 1, j], [i + 1, j], [i, j - 1], [i, j + 1]];
      for (const [ni, nj] of nb) {
        if (ni < 0 || nj < 0 || ni >= bw || nj >= bh) continue;
        const nidx = nj * bw + ni;
        if (known[nidx]) continue;
        let R = 0, G = 0, B = 0, n = 0;
        for (const [mi, mj] of nb) {
          if (mi < 0 || mj < 0 || mi >= bw || mj >= bh) continue;
          const midx = mj * bw + mi;
          if (!known[midx]) continue;
          R += field[midx * 3]; G += field[midx * 3 + 1]; B += field[midx * 3 + 2]; n++;
        }
        if (!n) continue;
        field[nidx * 3] = R / n; field[nidx * 3 + 1] = G / n; field[nidx * 3 + 2] = B / n;
        if (!seen.has(nidx)) { seen.add(nidx); next.push(nidx); }
      }
    }
    for (const k of seen) known[k] = 1;
    frontier = next;
  }
  // ٢ب) تنعيم هارموني (Jacobi): بيمد التدرّج من الحدود بسلاسة جوه المستطيل
  {
    const tmp = new Float32Array(field.length);
    for (let it = 0; it < 80; it++) {
      for (let j = 1; j < bh - 1; j++) for (let i = 1; i < bw - 1; i++) {
        const f = (j * bw + i) * 3;
        for (let c = 0; c < 3; c++) {
          tmp[f + c] = (field[f - 3 + c] + field[f + 3 + c] + field[f - bw * 3 + c] + field[f + bw * 3 + c]) * 0.25;
        }
      }
      for (let j = 1; j < bh - 1; j++) for (let i = 1; i < bw - 1; i++) {
        const f = (j * bw + i) * 3;
        field[f] = tmp[f]; field[f + 1] = tmp[f + 1]; field[f + 2] = tmp[f + 2];
      }
    }
  }
  let tR = 0, tG = 0, tB = 0, tn = 0;
  for (let j = 0; j < bh; j++) for (let i = 0; i < bw; i++) {
    const edge = (i === 0 || j === 0 || i === bw - 1 || j === bh - 1);
    if (!edge) continue;
    const f = (j * bw + i) * 3;
    tR += field[f]; tG += field[f + 1]; tB += field[f + 2]; tn++;
  }
  tR /= tn; tG /= tn; tB /= tn;
  // ٤ب) ترميم نسيجي بنمط PatchMatch: كل بكسل بياخد رقعة من برّه المستطيل
  //     بتتقدّم من الحدود للجوّه، والاختيار بـSSD على نافذة ٥×٥ (مش بلر).
  for (let j = 0; j < bh; j++) for (let i = 0; i < bw; i++) {
    const f = (j * bw + i) * 3, o = px(r.x + i, r.y + j);
    d[o] = field[f]; d[o + 1] = field[f + 1]; d[o + 2] = field[f + 2]; d[o + 3] = 255;
  }
  patchMatchFill(d, W, H, r, field, bw, bh, px, Math.max(2, Math.min(6, Math.round(2 + strength * 4))));
  const pass = new Uint8ClampedArray(bw * bh * 4);
  for (let j = 0; j < bh; j++) for (let i = 0; i < bw; i++) {
    const o = px(r.x + i, r.y + j), t = (j * bw + i) * 4;
    pass[t] = d[o]; pass[t + 1] = d[o + 1]; pass[t + 2] = d[o + 2]; pass[t + 3] = 255;
  }
  const rad = Math.max(1, Math.round(Math.min(bw, bh) * 0.02));
  for (let j = 0; j < bh; j++) for (let i = 0; i < bw; i++) {
    let R = 0, G = 0, B = 0, n = 0;
    for (let dj = -rad; dj <= rad; dj++) for (let di = -rad; di <= rad; di++) {
      const ii = i + di, jj = j + dj;
      if (ii < 0 || jj < 0 || ii >= bw || jj >= bh) continue;
      const t = (jj * bw + ii) * 4;
      R += pass[t]; G += pass[t + 1]; B += pass[t + 2]; n++;
    }
    const o = px(r.x + i, r.y + j);
    d[o] = R / n; d[o + 1] = G / n; d[o + 2] = B / n;
  }
  // ٦) مطابقة اللون: بنعدّل إضاءة التعبئة كلها على متوسط الحد النضيف برّه
  {
    let fR = 0, fG = 0, fB = 0, fn = 0;
    for (let j = 0; j < bh; j++) for (let i = 0; i < bw; i++) {
      const e = Math.min(i, bw - 1 - i, j, bh - 1 - j);
      if (e > 2) continue;
      const o = px(r.x + i, r.y + j);
      fR += d[o]; fG += d[o + 1]; fB += d[o + 2]; fn++;
    }
    fR /= fn; fG /= fn; fB /= fn;
    const dR = tR - fR, dG = tG - fG, dB = tB - fB;
    for (let j = 0; j < bh; j++) for (let i = 0; i < bw; i++) {
      const o = px(r.x + i, r.y + j);
      d[o] = Math.max(0, Math.min(255, d[o] + dR));
      d[o + 1] = Math.max(0, Math.min(255, d[o + 1] + dG));
      d[o + 2] = Math.max(0, Math.min(255, d[o + 2] + dB));
    }
  }
  // ٧) تلاشي الحواف: بنخلط التعبئة مع الأصل على شريط ضيق عند الحد
  const band = Math.max(2, Math.min(14, Math.round(Math.min(bw, bh) * (feather || 0.35) * 0.35)));
  for (let j = 0; j < bh; j++) for (let i = 0; i < bw; i++) {
    const e = Math.min(i, bw - 1 - i, j, bh - 1 - j);
    if (e >= band) continue;
    const w = e / band;
    const o = px(r.x + i, r.y + j), t = (j * bw + i) * 4;
    d[o] = orig[t] * (1 - w) + d[o] * w;
    d[o + 1] = orig[t + 1] * (1 - w) + d[o + 1] * w;
    d[o + 2] = orig[t + 2] * (1 - w) + d[o + 2] * w;
  }
}

/* PatchMatch مبسّط: تقدّم/بحث عشوائي على رقعة المصدر حوالين المستطيل */
function patchMatchFill(d, W, H, r, field, bw, bh, px, iters) {
  const M = Math.max(12, Math.round(Math.max(bw, bh) * 0.75));
  const sx0 = Math.max(0, r.x - M), sy0 = Math.max(0, r.y - M);
  const sx1 = Math.min(W, r.x + bw + M), sy1 = Math.min(H, r.y + bh + M);
  const sw = sx1 - sx0, sh = sy1 - sy0;
  if (sw < 8 || sh < 8) return;
  const srcValid = (x, y) => !(x >= r.x - 1 && x < r.x + bw + 1 && y >= r.y - 1 && y < r.y + bh + 1);
  const inBounds = (x, y) => x >= sx0 && y >= sy0 && x < sx1 && y < sy1;
  const nnx = new Int16Array(bw * bh), nny = new Int16Array(bw * bh);
  const P = 2;
  const ssd = (i, j, ox, oy) => {
    let s = 0;
    for (let dj = -P; dj <= P; dj++) for (let di = -P; di <= P; di++) {
      const ti = Math.max(0, Math.min(bw - 1, i + di)), tj = Math.max(0, Math.min(bh - 1, j + dj));
      const to = ((r.y + tj) * W + (r.x + ti)) * 4;
      const si = Math.max(sx0, Math.min(sx1 - 1, ox + di)), sj = Math.max(sy0, Math.min(sy1 - 1, oy + dj));
      const so = (sj * W + si) * 4;
      const dr = d[to] - d[so], dg = d[to + 1] - d[so + 1], db = d[to + 2] - d[so + 2];
      s += dr * dr + dg * dg + db * db;
      if (s > 900000) return s;
    }
    return s;
  };
  for (let j = 0; j < bh; j++) for (let i = 0; i < bw; i++) {
    let x = 0, y = 0, guard = 0;
    do { x = sx0 + ((Math.random() * sw) | 0); y = sy0 + ((Math.random() * sh) | 0); guard++; }
    while (!srcValid(x, y) && guard < 40);
    nnx[j * bw + i] = x; nny[j * bw + i] = y;
  }
  const copy = (i, j, ox, oy) => {
    const to = ((r.y + j) * W + (r.x + i)) * 4;
    const so = (Math.max(0, Math.min(H - 1, oy)) * W + Math.max(0, Math.min(W - 1, ox))) * 4;
    d[to] = d[so]; d[to + 1] = d[so + 1]; d[to + 2] = d[so + 2];
  };
  for (let it = 0; it < iters; it++) {
    const rev = it % 2 === 1;
    for (let jj = 0; jj < bh; jj++) {
      const j = rev ? bh - 1 - jj : jj;
      for (let ii = 0; ii < bw; ii++) {
        const i = rev ? bw - 1 - ii : ii;
        const k = j * bw + i;
        let bx = nnx[k], by = nny[k], bd = ssd(i, j, bx, by);
        const cands = rev ? [[i + 1, j], [i, j + 1]] : [[i - 1, j], [i, j - 1]];
        for (const [ci, cj] of cands) {
          if (ci < 0 || cj < 0 || ci >= bw || cj >= bh) continue;
          const ck = cj * bw + ci;
          const cx = nnx[ck] + (i - ci), cy = nny[ck] + (j - cj);
          if (!inBounds(cx, cy) || !srcValid(cx, cy)) continue;
          const dd = ssd(i, j, cx, cy);
          if (dd < bd) { bd = dd; bx = cx; by = cy; }
        }
        let rad = Math.max(sw, sh);
        while (rad > 1) {
          const cx = (bx + (Math.random() * 2 - 1) * rad) | 0;
          const cy = (by + (Math.random() * 2 - 1) * rad) | 0;
          if (inBounds(cx, cy) && srcValid(cx, cy)) {
            const dd = ssd(i, j, cx, cy);
            if (dd < bd) { bd = dd; bx = cx; by = cy; }
          }
          rad = Math.floor(rad / 2);
        }
        nnx[k] = bx; nny[k] = by;
        copy(i, j, bx, by);
      }
    }
  }
}

function bestDonor(d, W, H, r, px, tR, tG, tB) {
  const cands = [
    { x: r.x - r.w - 2, y: r.y }, { x: r.x + r.w + 2, y: r.y },
    { x: r.x, y: r.y - r.h - 2 }, { x: r.x, y: r.y + r.h + 2 },
    { x: r.x - r.w - 2, y: r.y - r.h - 2 }, { x: r.x + r.w + 2, y: r.y + r.h + 2 },
    { x: r.x - r.w - 2, y: r.y + r.h + 2 }, { x: r.x + r.w + 2, y: r.y - r.h - 2 }
  ].filter(c => c.x >= 0 && c.y >= 0 && c.x + r.w <= W && c.y + r.h <= H);
  if (!cands.length) return null;
  let best = null, bestScore = Infinity;
  for (const c of cands) {
    let R = 0, G = 0, B = 0, n = 0;
    for (let j = 0; j < r.h; j += 2) for (let i = 0; i < r.w; i += 2) {
      const o = px(c.x + i, c.y + j);
      R += d[o]; G += d[o + 1]; B += d[o + 2]; n++;
    }
    R /= n; G /= n; B /= n;
    let v = 0, m = 0;
    for (let j = 0; j < r.h; j += 4) for (let i = 0; i < r.w; i += 4) {
      const o = px(c.x + i, c.y + j);
      v += Math.abs(d[o] - R) + Math.abs(d[o + 1] - G) + Math.abs(d[o + 2] - B); m++;
    }
    const score = Math.abs(R - tR) + Math.abs(G - tG) + Math.abs(B - tB) + (v / m) * 0.6;
    if (score < bestScore) { bestScore = score; best = { x: c.x, y: c.y, avgR: R, avgG: G, avgB: B, score }; }
  }
  return best;
}
function avgOf(field, ch) { let s = 0; for (let i = ch; i < field.length; i += 3) s += field[i]; return s / (field.length / 3); }

/* base64 */
OPS['img.base64'] = async (id, a) => {
  const { bitmap, mime = 'image/jpeg', quality = 0.85 } = a;
  prog(id, 0.2, 'ترميز');
  const { c, x } = canvasOf(bitmap.width, bitmap.height);
  fillBg(x, bitmap.width, bitmap.height, mime);
  x.drawImage(bitmap, 0, 0);
  const blob = await c.convertToBlob({ type: mime, quality: mime === 'image/png' ? undefined : quality });
  const buf = await blobBuf(blob);
  prog(id, 0.8, 'نص');
  const bytes = new Uint8Array(buf);
  let bin = '';
  const CH = 0x8000;
  for (let i = 0; i < bytes.length; i += CH) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + CH));
  const b64 = btoa(bin);
  const uri = `data:${blob.type || mime};base64,${b64}`;
  const text = uri;
  const out = new TextEncoder().encode(text).buffer;
  return { buf: out, mime: 'text/plain', info: { bytes: buf.byteLength, chars: text.length, uri: uri.slice(0, 64) + '…' } };
};

/* PDF من صور */
OPS['img.pdf'] = async (id, a) => {
  const { bitmaps = [], quality = 0.86, pageW = 0, pageH = 0 } = a;
  if (!bitmaps.length) throw new Error('محتاج صورة واحدة على الأقل.');
  const pages = [];
  for (let i = 0; i < bitmaps.length; i++) {
    prog(id, 0.1 + 0.6 * (i / bitmaps.length), `صفحة ${i + 1}/${bitmaps.length}`);
    const bm = bitmaps[i];
    let W = bm.width, H = bm.height;
    if (pageW) { const s = Math.min(pageW / W, (pageH || pageW) / H); W = Math.round(W * s); H = Math.round(H * s); }
    const { c, x } = canvasOf(W, H);
    x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);
    x.drawImage(bm, 0, 0, W, H);
    const blob = await c.convertToBlob({ type: 'image/jpeg', quality });
    pages.push({ w: W, h: H, jpg: new Uint8Array(await blobBuf(blob)) });
  }
  prog(id, 0.8, 'تجميع الملف');
  const enc = new TextEncoder();
  const parts = [];
  let len = 0;
  const write = (u8) => { parts.push(u8); len += u8.length; };
  const writeStr = (t) => write(enc.encode(t));
  writeStr('%PDF-1.4\n');
  write(new Uint8Array([0x25, 0xE2, 0xE3, 0xCF, 0xD3, 0x0A]));
  const offsets = {};
  const obj = (num, chunks) => {
    offsets[num] = len;
    writeStr(num + ' 0 obj\n');
    for (const c of chunks) write(typeof c === 'string' ? enc.encode(c) : c);
    writeStr('\nendobj\n');
  };
  const n = pages.length;
  obj(1, ['<< /Type /Catalog /Pages 2 0 R >>']);
  const kids = pages.map((_, i) => (4 + i * 3) + ' 0 R').join(' ');
  obj(2, [`<< /Type /Pages /Kids [${kids}] /Count ${n} >>`]);
  obj(3, ['<< /Producer (Warsha in-app PDF) /Creator (Warsha) >>']);
  pages.forEach((p, i) => {
    const idP = 4 + i * 3, idC = idP + 1, idI = idP + 2;
    obj(idP, [`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${p.w} ${p.h}] /Resources << /XObject << /Im0 ${idI} 0 R >> >> /Contents ${idC} 0 R >>`]);
    const content = `q\n${p.w} 0 0 ${p.h} 0 0 cm\n/Im0 Do\nQ\n`;
    obj(idC, [`<< /Length ${content.length} >>\nstream\n${content}endstream`]);
    obj(idI, [`<< /Type /XObject /Subtype /Image /Width ${p.w} /Height ${p.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.jpg.length} >>\nstream\n`, p.jpg, '\nendstream']);
  });
  const maxObj = 3 + n * 3;
  const xrefPos = len;
  let xref = `xref\n0 ${maxObj + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= maxObj; i++) xref += String(offsets[i] || 0).padStart(10, '0') + ' 00000 n \n';
  writeStr(xref);
  writeStr(`trailer\n<< /Size ${maxObj + 1} /Root 1 0 R /Info 3 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`);
  const out = new Uint8Array(len);
  let off = 0;
  for (const ch of parts) { out.set(ch, off); off += ch.length; }
  prog(id, 0.97, '');
  return { buf: out.buffer, mime: 'application/pdf', info: { pages: n, bytes: out.length, first: [pages[0].w, pages[0].h] } };
};

/* QR */
let QR_LIB = false;
OPS['img.qr'] = async (id, a) => {
  const { text = '', size = 640, ec = 'M', dark = '#000000', light = '#ffffff', margin = 4 } = a;
  if (!text.trim()) throw new Error('اكتب النص أو اللينك الأول.');
  if (!QR_LIB) { importScripts('./lib/qrcode.js'); QR_LIB = true; }
  prog(id, 0.3, 'حساب الكود');
  const qr = qrcode(0, ec);
  qr.addData(text);
  qr.make();
  const n = qr.getModuleCount();
  const total = n + margin * 2;
  const px = Math.max(1, Math.floor(size / total));
  const W = px * total;
  const { c, x } = canvasOf(W, W);
  x.fillStyle = light; x.fillRect(0, 0, W, W);
  x.fillStyle = dark;
  for (let r = 0; r < n; r++) for (let col = 0; col < n; col++) {
    if (qr.isDark(r, col)) x.fillRect((col + margin) * px, (r + margin) * px, px, px);
  }
  prog(id, 0.9, 'الترميز');
  const blob = await c.convertToBlob({ type: 'image/png' });
  const buf = await blobBuf(blob);
  return { buf, mime: 'image/png', info: { modules: n, px, w: W, bytes: buf.byteLength, ec } };
};

/* GIF من صور */
OPS['img.gif'] = async (id, a) => {
  const { bitmaps = [], delayMs = 400, width = 480, loop = 0 } = a;
  if (!bitmaps.length) throw new Error('محتاج صورة واحدة على الأقل.');
  const frames = [];
  const W = Math.min(width, Math.max(...bitmaps.map(b => b.width)));
  for (let i = 0; i < bitmaps.length; i++) {
    prog(id, 0.1 + 0.5 * (i / bitmaps.length), `إطار ${i + 1}/${bitmaps.length}`);
    const bm = bitmaps[i];
    const h = Math.round(bm.height * W / bm.width);
    const { c, x } = canvasOf(W, h);
    x.fillStyle = '#000'; x.fillRect(0, 0, W, h);
    x.drawImage(bm, 0, 0, W, h);
    frames.push({ w: W, h, data: x.getImageData(0, 0, W, h).data });
  }
  prog(id, 0.65, 'اختيار الألوان');
  const H = frames[0].h;
  const palette = medianCut(frames, 256);
  prog(id, 0.75, 'ترميز GIF');
  const gif = encodeGif(frames, palette, Math.max(2, Math.round(delayMs / 10)), loop);
  prog(id, 0.97, '');
  return { buf: gif.buffer, mime: 'image/gif', info: { frames: frames.length, w: W, h: H, delayMs, bytes: gif.length, colors: palette.length } };
};

function medianCut(frames, maxColors) {
  // ناخد عينات من كل الإطارات
  const samples = [];
  const step = Math.max(1, Math.floor((frames[0].w * frames[0].h) / 8000));
  for (const f of frames) {
    for (let i = 0; i < f.data.length; i += 4 * step) samples.push([f.data[i], f.data[i + 1], f.data[i + 2]]);
  }
  let boxes = [samples];
  while (boxes.length < maxColors) {
    let bi = -1, br = -1;
    boxes.forEach((b, i) => {
      if (b.length < 2) return;
      for (let ch = 0; ch < 3; ch++) {
        let mn = 255, mx = 0;
        for (const s of b) { if (s[ch] < mn) mn = s[ch]; if (s[ch] > mx) mx = s[ch]; }
        if (mx - mn > br) { br = mx - mn; bi = i; }
      }
    });
    if (bi < 0 || br <= 1) break;
    const box = boxes[bi];
    let ch = 0, br2 = -1;
    for (let k = 0; k < 3; k++) {
      let mn = 255, mx = 0;
      for (const s of box) { if (s[k] < mn) mn = s[k]; if (s[k] > mx) mx = s[k]; }
      if (mx - mn > br2) { br2 = mx - mn; ch = k; }
    }
    box.sort((p, q) => p[ch] - q[ch]);
    const mid = box.length >> 1;
    boxes.splice(bi, 1, box.slice(0, mid), box.slice(mid));
  }
  return boxes.filter(b => b.length).map(b => {
    let R = 0, G = 0, B = 0;
    for (const s of b) { R += s[0]; G += s[1]; B += s[2]; }
    return [Math.round(R / b.length), Math.round(G / b.length), Math.round(B / b.length)];
  });
}

function encodeGif(frames, palette, delayCs, loop) {
  const W = frames[0].w, H = frames[0].h;
  const out = [];
  const w8 = (v) => out.push(v & 255);
  const w16 = (v) => { w8(v); w8(v >> 8); };
  const str = (s) => { for (let i = 0; i < s.length; i++) w8(s.charCodeAt(i)); };
  str('GIF89a');
  w16(W); w16(H);
  const palBits = Math.max(1, Math.ceil(Math.log2(Math.max(2, palette.length))));
  const palSize = 1 << palBits;
  w8(0x80 | ((palBits - 1) << 4) | (palBits - 1)); // GCT flag + color res + size
  w8(0); w8(0);
  for (let i = 0; i < palSize; i++) {
    const c = palette[i] || [0, 0, 0];
    w8(c[0]); w8(c[1]); w8(c[2]);
  }
  // Netscape loop
  w8(0x21); w8(0xFF); w8(11); str('NETSCAPE2.0'); w8(3); w8(1); w16(loop); w8(0);
  // خريطة بحث سريعة للألوان
  const cache = new Map();
  const nearest = (r, g, b) => {
    const key = (r >> 2 << 12) | (g >> 2 << 6) | (b >> 2);
    const hit = cache.get(key);
    if (hit !== undefined) return hit;
    let best = 0, bd = Infinity;
    for (let i = 0; i < palette.length; i++) {
      const p = palette[i];
      const d = (p[0] - r) ** 2 + (p[1] - g) ** 2 + (p[2] - b) ** 2;
      if (d < bd) { bd = d; best = i; }
    }
    cache.set(key, best);
    return best;
  };
  for (const f of frames) {
    // GCE
    w8(0x21); w8(0xF9); w8(4); w8(0x04); w16(delayCs); w8(0); w8(0);
    // Image descriptor
    w8(0x2C); w16(0); w16(0); w16(f.w); w16(f.h); w8(0);
    const idx = new Uint8Array(f.w * f.h);
    for (let i = 0, p = 0; i < f.data.length; i += 4, p++) idx[p] = nearest(f.data[i], f.data[i + 1], f.data[i + 2]);
    const minCode = Math.max(2, palBits);
    w8(minCode);
    const blocks = lzw(idx, minCode);
    for (const blk of blocks) { w8(blk.length); for (const byte of blk) w8(byte); }
    w8(0);
  }
  w8(0x3B);
  return new Uint8Array(out);
}

function lzw(pixels, minCodeSize) {
  const clear = 1 << minCodeSize, eoi = clear + 1;
  let codeSize = minCodeSize + 1, next = eoi + 1;
  let dict = new Map();
  const blocks = [];
  let cur = [];
  let acc = 0, accBits = 0;
  const emit = (code) => {
    acc |= code << accBits;
    accBits += codeSize;
    while (accBits >= 8) {
      cur.push(acc & 255);
      acc >>= 8; accBits -= 8;
      if (cur.length === 255) { blocks.push(cur); cur = []; }
    }
  };
  emit(clear);
  let prefix = pixels[0];
  for (let i = 1; i < pixels.length; i++) {
    const k = pixels[i];
    const key = prefix * 4096 + k;
    const found = dict.get(key);
    if (found !== undefined) { prefix = found; continue; }
    emit(prefix);
    if (next < 4096) {
      dict.set(key, next++);
      if (next - 1 === (1 << codeSize) && codeSize < 12) codeSize++;
    } else {
      emit(clear);
      dict = new Map();
      codeSize = minCodeSize + 1;
      next = eoi + 1;
    }
    prefix = k;
  }
  emit(prefix);
  emit(eoi);
  if (accBits > 0) { cur.push(acc & 255); if (cur.length === 255) { blocks.push(cur); cur = []; } }
  if (cur.length) blocks.push(cur);
  return blocks;
}

/* ---------------- صوت ---------------- */
function toChannels(a) {
  const ch = a.channels.map(c => c instanceof Float32Array ? c : new Float32Array(c));
  return ch;
}
function applyGain(ch, g) { for (const c of ch) for (let i = 0; i < c.length; i++) c[i] *= g; }
function peakOf(ch) { let p = 0; for (const c of ch) for (let i = 0; i < c.length; i++) { const v = Math.abs(c[i]); if (v > p) p = v; } return p; }
function rmsOf(ch) { let s = 0, n = 0; for (const c of ch) for (let i = 0; i < c.length; i++) { s += c[i] * c[i]; n++; } return Math.sqrt(s / Math.max(1, n)); }

OPS['aud.process'] = async (id, a) => {
  const ch = toChannels(a);
  const sr = a.sr || 44100;
  const o = a.ops || {};
  prog(id, 0.05, 'قراءة الصوت');
  // قص
  if (o.start != null || o.end != null) {
    const s = Math.max(0, Math.floor((o.start || 0) * sr));
    const e = Math.min(ch[0].length, Math.floor((o.end != null ? o.end : ch[0].length / sr) * sr));
    if (e <= s) throw new Error('نهاية القص قبل بدايته.');
    for (let c = 0; c < ch.length; c++) ch[c] = ch[c].slice(s, e);
  }
  prog(id, 0.2, 'معالجة');
  if (o.highpass) for (let c = 0; c < ch.length; c++) biquadHighpass(ch[c], sr, o.highpass, 0.707);
  if (o.gate && o.gate.strength > 0) {
    for (let c = 0; c < ch.length; c++) {
      spectralGate(ch[c], sr, o.gate.strength, o.gate.floorDb == null ? -60 : o.gate.floorDb);
      prog(id, 0.25 + 0.5 * ((c + 1) / ch.length), 'بوابة طيفية');
    }
  }
  if (o.gainDb) applyGain(ch, Math.pow(10, o.gainDb / 20));
  if (o.normalize) {
    const mode = o.normalize.mode || 'peak';
    const target = Math.pow(10, (o.normalize.targetDb == null ? -1 : o.normalize.targetDb) / 20);
    const cur = mode === 'rms' ? rmsOf(ch) : peakOf(ch);
    if (cur > 1e-6) applyGain(ch, target / cur);
    // ليمتر ناعم
    const pk = peakOf(ch);
    if (pk > 0.999) {
      for (const c of ch) for (let i = 0; i < c.length; i++) {
        const v = c[i];
        c[i] = Math.abs(v) <= 0.7 ? v : Math.sign(v) * (0.7 + (1 - 0.7) * Math.tanh((Math.abs(v) - 0.7) / (1 - 0.7)));
      }
    }
  }
  if (o.fadeInMs || o.fadeOutMs) {
    const fi = Math.min(ch[0].length, Math.round((o.fadeInMs || 0) / 1000 * sr));
    const fo = Math.min(ch[0].length, Math.round((o.fadeOutMs || 0) / 1000 * sr));
    for (const c of ch) {
      for (let i = 0; i < fi; i++) c[i] *= i / fi;
      for (let i = 0; i < fo; i++) c[c.length - 1 - i] *= i / fo;
    }
  }
  if (o.mono && ch.length > 1) {
    const m = new Float32Array(ch[0].length);
    for (const c of ch) for (let i = 0; i < c.length; i++) m[i] += c[i] / ch.length;
    ch.length = 0; ch.push(m);
  }
  prog(id, 0.85, '');
  const dur = ch[0].length / sr;
  const peak = peakOf(ch), rms = rmsOf(ch);
  return { buf: channelsToF32(ch).buffer, mime: 'application/x-warsha-f32', info: { sr, dur, ch: ch.length, peak, rms, peakDb: 20 * Math.log10(Math.max(1e-6, peak)) } };
};

OPS['aud.merge'] = async (id, a) => {
  const items = a.items || [];
  if (!items.length) throw new Error('محتاج ملف صوت واحد على الأقل.');
  const sr = Math.max(...items.map(i => i.sr || 44100));
  const fade = Math.max(0, Math.round((a.crossfadeMs || 0) / 1000 * sr));
  const gap = Math.max(0, Math.round((a.gapMs || 0) / 1000 * sr));
  const chN = Math.max(...items.map(i => i.channels.length));
  const parts = [];
  let total = 0;
  for (let i = 0; i < items.length; i++) {
    prog(id, 0.1 + 0.6 * (i / items.length), `ملف ${i + 1}/${items.length}`);
    let chs = items[i].channels.map(c => c instanceof Float32Array ? c : new Float32Array(c));
    if ((items[i].sr || sr) !== sr) chs = chs.map(c => resample(c, items[i].sr || sr, sr));
    if (chs.length < chN) while (chs.length < chN) chs.push(new Float32Array(chs[0].length));
    parts.push(chs); total += chs[0].length;
  }
  const outLen = total + gap * (parts.length - 1);
  const out = [];
  for (let c = 0; c < chN; c++) out.push(new Float32Array(outLen));
  let at = 0;
  for (let p = 0; p < parts.length; p++) {
    const chs = parts[p], L = chs[0].length;
    for (let c = 0; c < chN; c++) {
      const dst = out[c], src = chs[c];
      for (let i = 0; i < L; i++) {
        let v = src[i];
        if (fade && p > 0 && i < fade) v *= i / fade;
        if (fade && p < parts.length - 1 && i >= L - fade) v *= (L - i) / fade;
        dst[at + i] += v;
      }
    }
    at += L + gap;
  }
  prog(id, 0.85, '');
  return { buf: channelsToF32(out).buffer, mime: 'application/x-warsha-f32', info: { sr, dur: outLen / sr, ch: chN, peak: peakOf(out) } };
};

function channelsToF32(ch) {
  let n = 0;
  for (const c of ch) n += c.length;
  const out = new Float32Array(n);
  let o = 0;
  for (const c of ch) { out.set(c, o); o += c.length; }
  return out;
}
function resample(src, from, to) {
  if (from === to) return src;
  const n = Math.max(1, Math.round(src.length * to / from));
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const p = i * from / to, i0 = Math.floor(p), i1 = Math.min(src.length - 1, i0 + 1), t = p - i0;
    out[i] = src[i0] * (1 - t) + src[i1] * t;
  }
  return out;
}
function biquadHighpass(x, sr, f0, q) {
  const w0 = 2 * Math.PI * f0 / sr, cw = Math.cos(w0), sw = Math.sin(w0), al = sw / (2 * q);
  const b0 = (1 + cw) / 2, b1 = -(1 + cw), b2 = (1 + cw) / 2;
  const a0 = 1 + al, a1 = -2 * cw, a2 = 1 - al;
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) {
    const xn = x[i];
    const yn = (b0 / a0) * xn + (b1 / a0) * x1 + (b2 / a0) * x2 - (a1 / a0) * y1 - (a2 / a0) * y2;
    x2 = x1; x1 = xn; y2 = y1; y1 = yn; x[i] = yn;
  }
}

/* FFT (radix-2, in place) */
function fft(re, im, inv) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = (inv ? 2 : -2) * Math.PI / len;
    const wr = Math.cos(ang), wi = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let cr = 1, ci = 0;
      for (let k = 0; k < len / 2; k++) {
        const ur = re[i + k], ui = im[i + k];
        const vr = re[i + k + len / 2] * cr - im[i + k + len / 2] * ci;
        const vi = re[i + k + len / 2] * ci + im[i + k + len / 2] * cr;
        re[i + k] = ur + vr; im[i + k] = ui + vi;
        re[i + k + len / 2] = ur - vr; im[i + k + len / 2] = ui - vi;
        const ncr = cr * wr - ci * wi;
        ci = cr * wi + ci * wr; cr = ncr;
      }
    }
  }
  if (inv) for (let i = 0; i < n; i++) { re[i] /= n; im[i] /= n; }
}

/* بوابة طيفية: تقدير الضوضاء لكل بنك بحد أدنى متحرك، ومكسب Wiener */
function spectralGate(x, sr, strength, floorDb) {
  const N = 1024, hop = 512;
  const win = new Float32Array(N);
  for (let i = 0; i < N; i++) win[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (N - 1));
  const bins = N / 2 + 1;
  const noise = new Float32Array(bins).fill(1e9);
  const gainState = new Float32Array(bins).fill(1);
  const out = new Float32Array(x.length + N);
  const re = new Float32Array(N), im = new Float32Array(N);
  const floorLin = Math.pow(10, floorDb / 20);
  const k = 0.5 + strength * 1.5;
  for (let start = 0; start + N <= x.length + N; start += hop) {
    for (let i = 0; i < N; i++) {
      const s = start + i;
      re[i] = (s < x.length ? x[s] : 0) * win[i];
      im[i] = 0;
    }
    fft(re, im, false);
    for (let b = 0; b < bins; b++) {
      const mag = Math.hypot(re[b], im[b]);
      // الحد الأدنى المتحرك: بينزل بسرعة لفوق ببطء
      noise[b] = mag < noise[b] ? mag : noise[b] * 1.0008 + mag * 0.00002;
      const snr = mag / Math.max(1e-9, noise[b]);
      let g = snr <= 1 ? 0 : 1 - 1 / (snr * snr);
      g = Math.pow(g, k);
      if (g < floorLin) g = 0;
      // تنعيم زمني (attack سريع، release بطيء)
      gainState[b] = g > gainState[b] ? g * 0.5 + gainState[b] * 0.5 : gainState[b] * 0.75 + g * 0.25;
      const gg = gainState[b];
      re[b] *= gg; im[b] *= gg;
      if (b > 0 && b < bins - 1) { re[N - b] *= gg; im[N - b] *= gg; }
    }
    fft(re, im, true);
    for (let i = 0; i < N; i++) out[start + i] += re[i] * win[i];
  }
  const norm = 1.5; // مجموع مربع نافذة هان بتراكب 50%
  for (let i = 0; i < x.length; i++) x[i] = Math.max(-1, Math.min(1, out[i] / norm));
}

OPS['aud.wav'] = async (id, a) => {
  const ch = toChannels(a);
  const sr = a.sr || 44100;
  const bits = a.bits === 24 ? 24 : 16;
  prog(id, 0.3, 'ترميز WAV');
  const n = ch[0].length;
  const bps = bits / 8;
  const dataLen = n * ch.length * bps;
  const buf = new ArrayBuffer(44 + dataLen);
  const v = new DataView(buf);
  const ws = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  ws(0, 'RIFF'); v.setUint32(4, 36 + dataLen, true); ws(8, 'WAVE');
  ws(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true);
  v.setUint16(22, ch.length, true); v.setUint32(24, sr, true);
  v.setUint32(28, sr * ch.length * bps, true); v.setUint16(32, ch.length * bps, true); v.setUint16(34, bits, true);
  ws(36, 'data'); v.setUint32(40, dataLen, true);
  let o = 44;
  for (let i = 0; i < n; i++) {
    for (let c = 0; c < ch.length; c++) {
      let s = Math.max(-1, Math.min(1, ch[c][i]));
      if (bits === 16) { v.setInt16(o, s < 0 ? s * 0x8000 : s * 0x7fff, true); o += 2; }
      else { const q = Math.round(s * 8388607); v.setUint8(o, q & 255); v.setUint8(o + 1, (q >> 8) & 255); v.setUint8(o + 2, (q >> 16) & 255); o += 3; }
    }
  }
  return { buf, mime: 'audio/wav', info: { sr, ch: ch.length, dur: n / sr, bits, bytes: buf.byteLength } };
};

OPS['aud.mp3'] = async (id, a) => {
  if (typeof lamejs === 'undefined') importScripts('./lib/lame.min.js');
  const ch = toChannels(a);
  const sr = a.sr || 44100;
  const kbps = a.kbps || 128;
  prog(id, 0.1, 'ترميز MP3');
  const enc = new lamejs.Mp3Encoder(Math.min(2, ch.length), sr, kbps);
  const n = ch[0].length;
  const L = new Int16Array(n), R = new Int16Array(ch.length > 1 ? n : 0);
  for (let i = 0; i < n; i++) {
    L[i] = Math.max(-32768, Math.min(32767, ch[0][i] * 32767));
    if (R.length) R[i] = Math.max(-32768, Math.min(32767, ch[1][i] * 32767));
  }
  const out = [];
  const BLOCK = 1152 * 20;
  for (let i = 0; i < n; i += BLOCK) {
    const l = L.subarray(i, i + BLOCK);
    const r = R.length ? R.subarray(i, i + BLOCK) : null;
    const b = R.length ? enc.encodeBuffer(l, r) : enc.encodeBuffer(l);
    if (b.length) out.push(new Uint8Array(b));
    if ((i / BLOCK) % 20 === 0) prog(id, 0.1 + 0.8 * (i / n), 'ترميز MP3');
  }
  const tail = enc.flush();
  if (tail.length) out.push(new Uint8Array(tail));
  let len = 0; for (const u of out) len += u.length;
  const res = new Uint8Array(len);
  let o = 0; for (const u of out) { res.set(u, o); o += u.length; }
  prog(id, 0.98, '');
  return { buf: res.buffer, mime: 'audio/mpeg', info: { sr, ch: Math.min(2, ch.length), dur: n / sr, kbps, bytes: len } };
};

/* ---------------- تفريغ الخلفية (عادي) ---------------- */
OPS['img.bgcut'] = async (id, a) => {
  const { bitmap, tol = 60, feather = 2, mode = 'edge' } = a;
  const W = bitmap.width, H = bitmap.height;
  const { c, x } = canvasOf(W, H);
  x.drawImage(bitmap, 0, 0);
  prog(id, 0.15, 'قراءة البكسلات');
  const img = x.getImageData(0, 0, W, H);
  const d = img.data;
  // لون الخلفية من الحواف (أكتر لون متكرر في شريط الحافة)
  const samples = [];
  const band = Math.max(1, Math.round(Math.min(W, H) * 0.02));
  for (let i = 0; i < W; i += 2) {
    for (let b = 0; b < band; b++) {
      let o = ((b) * W + i) * 4; samples.push([d[o], d[o + 1], d[o + 2]]);
      o = ((H - 1 - b) * W + i) * 4; samples.push([d[o], d[o + 1], d[o + 2]]);
    }
  }
  for (let j = 0; j < H; j += 2) {
    for (let b = 0; b < band; b++) {
      let o = (j * W + b) * 4; samples.push([d[o], d[o + 1], d[o + 2]]);
      o = (j * W + (W - 1 - b)) * 4; samples.push([d[o], d[o + 1], d[o + 2]]);
    }
  }
  const base = [];
  for (let k = 0; k < 3; k++) {
    const arr = samples.map(s => s[k]).sort((p, q) => p - q);
    base.push(arr[Math.floor(arr.length / 2)]);
  }
  prog(id, 0.3, 'تفريغ');
  const lim = tol * tol * 3;
  const alpha = new Uint8ClampedArray(W * H).fill(255);
  const seen = new Uint8Array(W * H);
  const stack = [];
  for (let i = 0; i < W; i++) { stack.push(i, (H - 1) * W + i); }
  for (let j = 0; j < H; j++) { stack.push(j * W, j * W + W - 1); }
  const isBg = (p) => {
    const o = p * 4;
    const dr = d[o] - base[0], dg = d[o + 1] - base[1], db = d[o + 2] - base[2];
    return (dr * dr + dg * dg + db * db) <= lim;
  };
  while (stack.length) {
    const p = stack.pop();
    if (p < 0 || p >= W * H || seen[p]) continue;
    seen[p] = 1;
    if (!isBg(p)) continue;
    alpha[p] = 0;
    const i = p % W, j = (p - i) / W;
    if (i > 0) stack.push(p - 1);
    if (i < W - 1) stack.push(p + 1);
    if (j > 0) stack.push(p - W);
    if (j < H - 1) stack.push(p + W);
  }
  // تنعيم الحواف: تدرّج ألفا حول الحدود
  for (let pass = 0; pass < Math.max(1, Math.round(feather)); pass++) {
    const src = alpha.slice();
    for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) {
      const p = j * W + i;
      if (src[p] === 0) continue;
      let s = 0, n = 0;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { s += src[p + dj * W + di]; n++; }
      alpha[p] = s / n;
    }
  }
  for (let p = 0; p < W * H; p++) d[p * 4 + 3] = alpha[p];
  prog(id, 0.8, 'الترميز');
  x.putImageData(img, 0, 0);
  const blob = await c.convertToBlob({ type: 'image/png' });
  const buf = await blobBuf(blob);
  let cut = 0; for (let p = 0; p < W * H; p++) if (alpha[p] < 128) cut++;
  return { buf, mime: 'image/png', info: { w: W, h: H, bytes: buf.byteLength, transparent: +(100 * cut / (W * H)).toFixed(1), bg: base } };
};

/* دمج قناع (من موديل) مع الصورة */
OPS['img.applyMask'] = async (id, a) => {
  const { bitmap, mask, maskW, maskH, invert = false } = a;
  const W = bitmap.width, H = bitmap.height;
  const { c, x } = canvasOf(W, H);
  x.drawImage(bitmap, 0, 0);
  prog(id, 0.3, 'تركيب القناع');
  const img = x.getImageData(0, 0, W, H);
  const d = img.data;
  let m = mask instanceof Uint8ClampedArray ? mask : new Uint8ClampedArray(mask);
  // تنضيف القناع: متوسط ٣×٣ (بيشيل النقط) + قفل الفتحات الداخلية (فتحات مش متصلة بالبرّه)
  if (a.clean !== false) {
    const w = maskW, h = maskH;
    const med = new Uint8ClampedArray(m.length);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const arr = [];
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        const ii = Math.min(w - 1, Math.max(0, i + di)), jj = Math.min(h - 1, Math.max(0, j + dj));
        arr.push(m[jj * w + ii]);
      }
      arr.sort((x, y) => x - y);
      med[j * w + i] = arr[4];
    }
    const low = new Uint8Array(med.length);
    for (let i = 0; i < med.length; i++) low[i] = med[i] < 110 ? 1 : 0;
    const reach = new Uint8Array(low.length);
    const st = [];
    for (let i = 0; i < w; i++) { st.push(i, (h - 1) * w + i); }
    for (let j = 0; j < h; j++) { st.push(j * w, j * w + w - 1); }
    while (st.length) {
      const q = st.pop();
      if (q < 0 || q >= low.length || reach[q] || !low[q]) continue;
      reach[q] = 1;
      const i = q % w;
      if (i > 0) st.push(q - 1);
      if (i < w - 1) st.push(q + 1);
      if (q >= w) st.push(q - w);
      if (q < low.length - w) st.push(q + w);
    }
    for (let i = 0; i < med.length; i++) if (low[i] && !reach[i]) med[i] = 255; // فتحة جوّه الشخص
    // تريماب: جوّه الشخص المؤكد = 255 بالكامل (مفيش أي بكسل خلفية جوه الجسم)
    // برّه المؤكد = 0، وشريط الحدود بس هو اللي بياخد القناع الناعم (شعر/حواف)
    const solid = new Uint8Array(med.length);
    const er = Math.max(1, Math.round(Math.min(w, h) * 0.012));
    const dil = er * 3;
    // erode (شخص مؤكد) و dilate (خلفية مؤكدة) بمربع
    const eroded = new Uint8Array(med.length), dilated = new Uint8Array(med.length);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const p0 = j * w + i;
      const fg = med[p0] > 110;
      let allFg = true, anyFg = false;
      for (let dj = -er; dj <= er && (allFg || !anyFg); dj++) for (let di = -er; di <= er; di++) {
        const ii = Math.min(w - 1, Math.max(0, i + di)), jj = Math.min(h - 1, Math.max(0, j + dj));
        if (med[jj * w + ii] > 110) anyFg = true; else allFg = false;
      }
      eroded[p0] = allFg ? 1 : 0;
      let anyFgD = false;
      for (let dj = -dil; dj <= dil && !anyFgD; dj += 2) for (let di = -dil; di <= dil; di += 2) {
        const ii = Math.min(w - 1, Math.max(0, i + di)), jj = Math.min(h - 1, Math.max(0, j + dj));
        if (med[jj * w + ii] > 110) { anyFgD = true; break; }
      }
      dilated[p0] = anyFgD ? 1 : 0;
    }
    for (let i = 0; i < med.length; i++) {
      if (eroded[i]) med[i] = 255;
      else if (!dilated[i]) med[i] = 0;
    }
    solid.set(eroded);
    // نعومة خفيفة على الحدود
    const out2 = new Uint8ClampedArray(med.length);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const p0 = j * w + i;
      if (solid[p0]) { out2[p0] = 255; continue; }
      let s2 = 0, n = 0;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        const ii = Math.min(w - 1, Math.max(0, i + di)), jj = Math.min(h - 1, Math.max(0, j + dj));
        s2 += med[jj * w + ii]; n++;
      }
      out2[p0] = s2 / n;
    }
    m = out2;
  }
  for (let j = 0; j < H; j++) {
    const my = Math.min(maskH - 1, Math.floor(j * maskH / H));
    for (let i = 0; i < W; i++) {
      const mx = Math.min(maskW - 1, Math.floor(i * maskW / W));
      let v = m[my * maskW + mx];
      if (invert) v = 255 - v;
      d[(j * W + i) * 4 + 3] = v;
    }
  }
  x.putImageData(img, 0, 0);
  prog(id, 0.85, 'الترميز');
  const blob = await c.convertToBlob({ type: 'image/png' });
  const buf = await blobBuf(blob);
  let cut = 0; for (let p = 0; p < W * H; p++) if (d[p * 4 + 3] < 128) cut++;
  return { buf, mime: 'image/png', info: { w: W, h: H, bytes: buf.byteLength, transparent: +(100 * cut / (W * H)).toFixed(1) } };
};

/* تكبير (عادي): إعادة عيّنة عالية الجودة + unsharp mask */
OPS['img.upscale'] = async (id, a) => {
  const { bitmap, factor = 2, sharp = 0.45, mime = 'image/png' } = a;
  const W = Math.round(bitmap.width * factor), H = Math.round(bitmap.height * factor);
  prog(id, 0.15, `تكبير ${W}×${H}`);
  const { c, x } = canvasOf(W, H);
  x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
  x.drawImage(bitmap, 0, 0, W, H);
  const img = x.getImageData(0, 0, W, H);
  const d = img.data;
  const src = d.slice();
  // unsharp: v + amount*(v - blur3x3)
  const k = sharp;
  prog(id, 0.5, 'تحسين الحدّة');
  for (let j = 1; j < H - 1; j++) {
    for (let i = 1; i < W - 1; i++) {
      const p = (j * W + i) * 4;
      for (let ch = 0; ch < 3; ch++) {
        const s = (src[p + ch] * 4 + src[p - 4 + ch] + src[p + 4 + ch] + src[p - W * 4 + ch] + src[p + W * 4 + ch]) / 8;
        const v = src[p + ch] + k * (src[p + ch] - s);
        d[p + ch] = v < 0 ? 0 : v > 255 ? 255 : v;
      }
    }
  }
  x.putImageData(img, 0, 0);
  const blob = await c.convertToBlob({ type: mime });
  const buf = await blobBuf(blob);
  return { buf, mime, info: { w: W, h: H, bytes: buf.byteLength, factor, from: [bitmap.width, bitmap.height] } };
};

/* ================= دفعة تانية من الأدوات ================= */

/* ضبط: سطوع/تباين/تشبّع/حرارة/حدة/جاما + أوضاع لون */
OPS['img.adjust'] = async (id, a) => {
  const { bitmap, brightness = 0, contrast = 0, saturation = 0, warmth = 0, sharpness = 0, gamma = 1, mode = 'none', mime = 'image/png', quality = 0.92 } = a;
  const W = bitmap.width, H = bitmap.height;
  const { c, x } = canvasOf(W, H);
  fillBg(x, W, H, mime);
  x.drawImage(bitmap, 0, 0);
  prog(id, 0.2, 'قراءة البكسلات');
  const img = x.getImageData(0, 0, W, H);
  const d = img.data;
  const b = brightness / 100, ct = 1 + contrast / 100, sat = 1 + saturation / 100, wm = warmth / 100;
  const gm = gamma || 1;
  const lut = new Uint8ClampedArray(256);
  for (let i = 0; i < 256; i++) {
    let v = i / 255;
    v = Math.pow(v, 1 / gm);
    v = (v - 0.5) * ct + 0.5 + b;
    lut[i] = Math.max(0, Math.min(255, v * 255));
  }
  for (let i = 0; i < d.length; i += 4) {
    let r = lut[d[i]], g = lut[d[i + 1]], bl = lut[d[i + 2]];
    r = r + wm * 30; bl = bl - wm * 30;
    const L = 0.2126 * r + 0.7152 * g + 0.0722 * bl;
    r = L + (r - L) * sat; g = L + (g - L) * sat; bl = L + (bl - L) * sat;
    if (mode === 'gray') { r = g = bl = L; }
    else if (mode === 'sepia') {
      const nr = 0.393 * r + 0.769 * g + 0.189 * bl, ng = 0.349 * r + 0.686 * g + 0.168 * bl, nb = 0.272 * r + 0.534 * g + 0.131 * bl;
      r = nr; g = ng; bl = nb;
    } else if (mode === 'invert') { r = 255 - r; g = 255 - g; bl = 255 - bl; }
    d[i] = r; d[i + 1] = g; d[i + 2] = bl;
  }
  if (sharpness > 0) {
    prog(id, 0.6, 'حدّة');
    const src = d.slice();
    const k = sharpness / 100;
    for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) {
      const p = (j * W + i) * 4;
      for (let ch = 0; ch < 3; ch++) {
        const av = (src[p + ch] * 4 + src[p - 4 + ch] + src[p + 4 + ch] + src[p - W * 4 + ch] + src[p + W * 4 + ch]) / 8;
        d[p + ch] = src[p + ch] + k * (src[p + ch] - av);
      }
    }
  }
  x.putImageData(img, 0, 0);
  const blob = await c.convertToBlob({ type: mime, quality: mime === 'image/png' ? undefined : quality });
  const buf = await blobBuf(blob);
  return { buf, mime, info: { w: W, h: H, bytes: buf.byteLength, mode, brightness, contrast, saturation } };
};

/* تمويه كامل أو تمويه حوالين المركز */
OPS['img.blur'] = async (id, a) => {
  const { bitmap, radius = 8, mode = 'full', mime = 'image/png', quality = 0.9 } = a;
  const W = bitmap.width, H = bitmap.height;
  const { c, x } = canvasOf(W, H);
  fillBg(x, W, H, mime);
  x.drawImage(bitmap, 0, 0);
  prog(id, 0.2, 'تمويه');
  const img = x.getImageData(0, 0, W, H);
  const d = img.data;
  const src = d.slice();
  const rad = Math.max(1, Math.round(radius));
  const cx = W / 2, cy = H / 2, maxR = Math.hypot(cx, cy);
  for (let j = 0; j < H; j++) {
    for (let i = 0; i < W; i++) {
      let k = 1;
      if (mode === 'radial') {
        const dist = Math.hypot(i - cx, j - cy) / maxR;
        k = Math.max(0, Math.min(1, (dist - 0.35) / 0.4));
        if (k <= 0.01) continue;
      }
      let R = 0, G = 0, B = 0, n = 0;
      for (let dj = -rad; dj <= rad; dj += 2) for (let di = -rad; di <= rad; di += 2) {
        const ii = Math.min(W - 1, Math.max(0, i + di)), jj = Math.min(H - 1, Math.max(0, j + dj));
        const o = (jj * W + ii) * 4;
        R += src[o]; G += src[o + 1]; B += src[o + 2]; n++;
      }
      const o = (j * W + i) * 4;
      d[o] = src[o] * (1 - k) + (R / n) * k;
      d[o + 1] = src[o + 1] * (1 - k) + (G / n) * k;
      d[o + 2] = src[o + 2] * (1 - k) + (B / n) * k;
    }
  }
  x.putImageData(img, 0, 0);
  const blob = await c.convertToBlob({ type: mime, quality: mime === 'image/png' ? undefined : quality });
  const buf = await blobBuf(blob);
  return { buf, mime, info: { w: W, h: H, bytes: buf.byteLength, mode, radius } };
};

/* دمج صورتين */
OPS['img.merge'] = async (id, a) => {
  const { a: A, b: B, mode = 'side', opacity = 1, gap = 0, bg = '#ffffff', mime = 'image/png', quality = 0.92 } = a;
  const bmA = A, bmB = B;
  let W, H, dx = 0, dy = 0;
  if (mode === 'overlay') { W = bmA.width; H = bmA.height; }
  else if (mode === 'stack') { W = Math.max(bmA.width, bmB.width); H = bmA.height + bmB.height + gap; dy = bmA.height + gap; }
  else { W = bmA.width + bmB.width + gap; H = Math.max(bmA.height, bmB.height); dx = bmA.width + gap; }
  const { c, x } = canvasOf(W, H);
  fillBg(x, W, H, mime);
  x.fillStyle = bg; x.fillRect(0, 0, W, H);
  x.drawImage(bmA, 0, 0);
  prog(id, 0.5, 'الدمج');
  if (mode === 'overlay') { x.globalAlpha = Math.max(0, Math.min(1, opacity)); x.drawImage(bmB, 0, 0, W, H); x.globalAlpha = 1; }
  else x.drawImage(bmB, dx, dy);
  const blob = await c.convertToBlob({ type: mime, quality: mime === 'image/png' ? undefined : quality });
  const buf = await blobBuf(blob);
  return { buf, mime, info: { w: W, h: H, bytes: buf.byteLength, mode } };
};

/* زوايا مدورة + إطار */
OPS['img.round'] = async (id, a) => {
  const { bitmap, radiusPct = 12, border = 0, borderColor = '#ffffff', bg = 'transparent', mime = 'image/png', quality = 0.92 } = a;
  const W = Math.round(bitmap.width) || 1, H = Math.round(bitmap.height) || 1;
  const rp = isFinite(+radiusPct) ? +radiusPct : 12;
  const r = Math.min(W, H) * Math.max(0, Math.min(50, rp)) / 100;
  const pad = Math.max(0, Math.round(+border) || 0);
  const { c, x } = canvasOf((+W || 1) + pad * 2, (+H || 1) + pad * 2);
  if (mime === 'image/jpeg') { x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); }
  else if (bg && bg !== 'transparent') { x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height); }
  if (pad) { x.fillStyle = borderColor; x.beginPath(); roundRect(x, 0, 0, c.width, c.height, r + pad); x.fill(); }
  x.save();
  x.beginPath();
  roundRect(x, pad, pad, W, H, r);
  x.clip();
  x.drawImage(bitmap, pad, pad);
  x.restore();
  const blob = await c.convertToBlob({ type: mime, quality: mime === 'image/png' ? undefined : quality });
  const buf = await blobBuf(blob);
  return { buf, mime, info: { w: c.width, h: c.height, radius: Math.round(r), border: pad, bytes: buf.byteLength } };
};
function roundRect(x, X, Y, W, H, r) {
  r = Math.min(r, W / 2, H / 2);
  x.moveTo(X + r, Y);
  x.lineTo(X + W - r, Y); x.quadraticCurveTo(X + W, Y, X + W, Y + r);
  x.lineTo(X + W, Y + H - r); x.quadraticCurveTo(X + W, Y + H, X + W - r, Y + H);
  x.lineTo(X + r, Y + H); x.quadraticCurveTo(X, Y + H, X, Y + H - r);
  x.lineTo(X, Y + r); x.quadraticCurveTo(X, Y, X + r, Y);
}

/* تشويش/بكسلة منطقة (لإخفاء حاجة) */
OPS['img.pixelate'] = async (id, a) => {
  const { bitmap, rect, size = 14, mime = 'image/png' } = a;
  const W = bitmap.width, H = bitmap.height;
  const { c, x } = canvasOf(W, H);
  fillBg(x, W, H, mime);
  x.drawImage(bitmap, 0, 0);
  const r = {
    x: Math.round(Math.max(0, Math.min(1, rect.x)) * W), y: Math.round(Math.max(0, Math.min(1, rect.y)) * H),
    w: Math.round(Math.max(0.005, rect.w) * W), h: Math.round(Math.max(0.005, rect.h) * H)
  };
  r.w = Math.min(r.w, W - r.x); r.h = Math.min(r.h, H - r.y);
  prog(id, 0.4, 'بكسلة');
  const bs = Math.max(2, Math.round(size));
  for (let j = r.y; j < r.y + r.h; j += bs) {
    for (let i = r.x; i < r.x + r.w; i += bs) {
      const w = Math.min(bs, r.x + r.w - i), h = Math.min(bs, r.y + r.h - j);
      const px = x.getImageData(i, j, 1, 1).data;
      x.fillStyle = `rgb(${px[0]},${px[1]},${px[2]})`;
      x.fillRect(i, j, w, h);
    }
  }
  const blob = await c.convertToBlob({ type: mime });
  const buf = await blobBuf(blob);
  return { buf, mime, info: { w: W, h: H, bytes: buf.byteLength, block: bs, rect: [r.x, r.y, r.w, r.h] } };
};

/* كولاج من عدة صور */
OPS['img.collage'] = async (id, a) => {
  const { bitmaps = [], cols = 2, cell = 600, gap = 8, bg = '#0b0b12', mime = 'image/jpeg', quality = 0.9 } = a;
  if (!bitmaps.length) throw new Error('محتاج صورة واحدة على الأقل.');
  const rows = Math.ceil(bitmaps.length / cols);
  const W = cols * cell + (cols + 1) * gap;
  const H = rows * cell + (rows + 1) * gap;
  const { c, x } = canvasOf(W, H);
  x.fillStyle = bg; x.fillRect(0, 0, W, H);
  for (let i = 0; i < bitmaps.length; i++) {
    prog(id, 0.2 + 0.7 * (i / bitmaps.length), `صورة ${i + 1}/${bitmaps.length}`);
    const bm = bitmaps[i];
    const cx = gap + (i % cols) * (cell + gap);
    const cy = gap + Math.floor(i / cols) * (cell + gap);
    const s = Math.max(cell / bm.width, cell / bm.height);
    x.save();
    x.beginPath(); x.rect(cx, cy, cell, cell); x.clip();
    x.drawImage(bm, cx + (cell - bm.width * s) / 2, cy + (cell - bm.height * s) / 2, bm.width * s, bm.height * s);
    x.restore();
  }
  const blob = await c.convertToBlob({ type: mime, quality: mime === 'image/png' ? undefined : quality });
  const buf = await blobBuf(blob);
  return { buf, mime, info: { w: W, h: H, cells: bitmaps.length, cols, rows, bytes: buf.byteLength } };
};

/* شريط sprite */
OPS['img.sprite'] = async (id, a) => {
  const { bitmaps = [], vertical = false, mime = 'image/png' } = a;
  if (!bitmaps.length) throw new Error('محتاج صورة واحدة على الأقل.');
  const w = Math.max(...bitmaps.map(b => b.width)), h = Math.max(...bitmaps.map(b => b.height));
  const W = vertical ? w : w * bitmaps.length;
  const H = vertical ? h * bitmaps.length : h;
  const { c, x } = canvasOf(W, H);
  for (let i = 0; i < bitmaps.length; i++) {
    prog(id, 0.2 + 0.7 * (i / bitmaps.length), '');
    x.drawImage(bitmaps[i], vertical ? 0 : i * w, vertical ? i * h : 0);
  }
  const blob = await c.convertToBlob({ type: mime });
  const buf = await blobBuf(blob);
  return { buf, mime, info: { w: W, h: H, frames: bitmaps.length, cell: [w, h], bytes: buf.byteLength } };
};

/* أيقونة ICO */
OPS['img.ico'] = async (id, a) => {
  const { bitmap, size = 256, mime = 'image/x-icon' } = a;
  const sizes = [16, 32, 48, 64, 128, 256].filter(s => s <= Math.max(size, 16));
  const pngs = [];
  for (const s of sizes) {
    prog(id, 0.2 + 0.6 * (s / 256), 'حجم ' + s);
    const { c, x } = canvasOf(s, s);
    x.drawImage(bitmap, 0, 0, s, s);
    pngs.push({ s, b: new Uint8Array(await blobBuf(await c.convertToBlob({ type: 'image/png' }))) });
  }
  const header = 6 + 16 * pngs.length;
  let total = header + pngs.reduce((n, p) => n + p.b.length, 0);
  const out = new Uint8Array(total);
  const dv = new DataView(out.buffer);
  dv.setUint16(0, 0, true); dv.setUint16(2, 1, true); dv.setUint16(4, pngs.length, true);
  let off = header, dir = 6;
  for (const p of pngs) {
    out[dir] = p.s >= 256 ? 0 : p.s;
    out[dir + 1] = p.s >= 256 ? 0 : p.s;
    out[dir + 2] = 0; out[dir + 3] = 0;
    dv.setUint16(dir + 4, 1, true);
    dv.setUint16(dir + 6, 32, true);
    dv.setUint32(dir + 8, p.b.length, true);
    dv.setUint32(dir + 12, off, true);
    out.set(p.b, off);
    off += p.b.length; dir += 16;
  }
  return { buf: out.buffer, mime: 'image/x-icon', info: { sizes: pngs.map(p => p.s), bytes: total } };
};

/* ZIP بسيط (بدون ضغط) — لتقسيم الصور واستخراج الإطارات */
function crc32(u8) {
  let c, crc = 0xFFFFFFFF;
  for (let i = 0; i < u8.length; i++) {
    c = (crc ^ u8[i]) & 0xFF;
    for (let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xEDB88320 : c >>> 1;
    crc = (crc >>> 8) ^ c;
  }
  return (crc ^ 0xFFFFFFFF) >>> 0;
}
OPS['zip.make'] = async (id, a) => {
  const items = a.items || [];
  if (!items.length) throw new Error('مفيش ملفات تتحزم.');
  const enc = new TextEncoder();
  const chunks = [];
  const central = [];
  let offset = 0;
  for (let i = 0; i < items.length; i++) {
    prog(id, 0.1 + 0.8 * (i / items.length), `حزم ${i + 1}/${items.length}`);
    const name = enc.encode(items[i].name);
    const data = items[i].bytes instanceof Uint8Array ? items[i].bytes : new Uint8Array(items[i].bytes);
    const crc = crc32(data);
    const lh = new Uint8Array(30 + name.length);
    const dv = new DataView(lh.buffer);
    dv.setUint32(0, 0x04034b50, true);
    dv.setUint16(4, 20, true); dv.setUint16(6, 0, true); dv.setUint16(8, 0, true);
    dv.setUint16(10, 0, true); dv.setUint16(12, 0x2100, true);
    dv.setUint32(14, crc, true); dv.setUint32(18, data.length, true); dv.setUint32(22, data.length, true);
    dv.setUint16(26, name.length, true); dv.setUint16(28, 0, true);
    lh.set(name, 30);
    chunks.push(lh, data);
    const ch = new Uint8Array(46 + name.length);
    const cv = new DataView(ch.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true); cv.setUint16(6, 20, true);
    cv.setUint16(8, 0, true); cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true); cv.setUint16(14, 0x2100, true);
    cv.setUint32(16, crc, true); cv.setUint32(20, data.length, true); cv.setUint32(24, data.length, true);
    cv.setUint16(28, name.length, true);
    cv.setUint32(42, offset, true);
    ch.set(name, 46);
    central.push(ch);
    offset += lh.length + data.length;
  }
  const cdStart = offset;
  let cdLen = 0;
  for (const c2 of central) { chunks.push(c2); cdLen += c2.length; }
  const end = new Uint8Array(22);
  const ev = new DataView(end.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(8, items.length, true); ev.setUint16(10, items.length, true);
  ev.setUint32(12, cdLen, true); ev.setUint32(16, cdStart, true);
  chunks.push(end);
  let total = 0; for (const ch of chunks) total += ch.length;
  const out = new Uint8Array(total);
  let o = 0; for (const ch of chunks) { out.set(ch, o); o += ch.length; }
  return { buf: out.buffer, mime: 'application/zip', info: { files: items.length, bytes: total, names: items.slice(0, 8).map(i2 => i2.name) } };
};

/* تقسيم صورة لشبكة */
OPS['img.tiles'] = async (id, a) => {
  const { bitmap, cols = 3, rows = 3, mime = 'image/png', quality = 0.92 } = a;
  const W = bitmap.width, H = bitmap.height;
  const tw = Math.floor(W / cols), th = Math.floor(H / rows);
  const items = [];
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      prog(id, 0.2 + 0.7 * ((j * cols + i) / (cols * rows)), '');
      const { c, x } = canvasOf(tw, th);
      fillBg(x, tw, th, mime);
      x.drawImage(bitmap, i * tw, j * th, tw, th, 0, 0, tw, th);
      const blob = await c.convertToBlob({ type: mime, quality: mime === 'image/png' ? undefined : quality });
      items.push({ name: `tile-${j + 1}-${i + 1}.${mime === 'image/png' ? 'png' : 'jpg'}`, bytes: new Uint8Array(await blobBuf(blob)) });
    }
  }
  const r = await OPS['zip.make'](id, { items });
  return { buf: r.buf, mime: 'application/zip', info: { tiles: items.length, cols, rows, tile: [tw, th], bytes: r.info.bytes } };
};

/* لوحة الألوان السايدة */
OPS['img.palette'] = async (id, a) => {
  const { bitmap, count = 6 } = a;
  const W = bitmap.width, H = bitmap.height;
  const { c, x } = canvasOf(W, H);
  x.drawImage(bitmap, 0, 0);
  prog(id, 0.3, 'قراءة');
  const d = x.getImageData(0, 0, W, H).data;
  const map = new Map();
  for (let i = 0; i < d.length; i += 4 * 7) {
    const key = ((d[i] >> 4) << 8) | ((d[i + 1] >> 4) << 4) | (d[i + 2] >> 4);
    const e = map.get(key) || { n: 0, r: 0, g: 0, b: 0 };
    e.n++; e.r += d[i]; e.g += d[i + 1]; e.b += d[i + 2];
    map.set(key, e);
  }
  const list = [...map.values()].sort((p, q) => q.n - p.n).slice(0, count).map(e => {
    const hex = '#' + [e.r, e.g, e.b].map(v => Math.round(v / e.n).toString(16).padStart(2, '0')).join('');
    return { hex, pct: +(100 * e.n / (d.length / 28)).toFixed(1) };
  });
  const text = list.map((c2, i) => `${i + 1}. ${c2.hex}  —  ${c2.pct}%`).join('\n');
  const out = new TextEncoder().encode(text).buffer;
  return { buf: out, mime: 'text/plain', info: { colors: list.length, top: list[0] && list[0].hex, bytes: out.byteLength } };
};
