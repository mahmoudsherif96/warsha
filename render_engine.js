/* ================= محرك الفلاتر والانتقالات =================
   applyFilter و EASE و drawTrans ومساعداتهم منقولين حرفيًا من المرجع
   f_page.js و t_page.js بتاع وكيل الفلاتر — نفس الـpipeline اللي القياسات
   اتعملت عليه (8 خطوات للفلتر، 17 easing و27 نوع انتقال). مفيش تفسير من عندي. */
(function () {
'use strict';
/* ===== warsha filter page: canonical renderer + perceptual dedupe ===== */
var LIN = new Float32Array(256);
for (var i = 0; i < 256; i++) { var c = i / 255; LIN[i] = c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }

function labOf(r, g, b, out, o) {
  var R = LIN[r | 0], G = LIN[g | 0], B = LIN[b | 0];
  var X = (0.4124564 * R + 0.3575761 * G + 0.1804375 * B) / 0.95047;
  var Y = (0.2126729 * R + 0.7151522 * G + 0.0721750 * B);
  var Z = (0.0193339 * R + 0.1191920 * G + 0.9503041 * B) / 1.08883;
  X = X > 0.008856 ? Math.cbrt(X) : 7.787 * X + 16 / 116;
  Y = Y > 0.008856 ? Math.cbrt(Y) : 7.787 * Y + 16 / 116;
  Z = Z > 0.008856 ? Math.cbrt(Z) : 7.787 * Z + 16 / 116;
  out[o] = 116 * Y - 16; out[o + 1] = 500 * (X - Y); out[o + 2] = 200 * (Y - Z);
}

/* canonical pipeline:
   1 exposure -> 2 white balance (temp/tint) -> 3 contrast (pivot .5) -> 4 gamma
   -> 5 saturation -> 6 hue rotation -> 7 shadow/highlight tint -> 8 optional 4x5 matrix -> clamp */
function applyFilter(src, dst, W, H, p) {
  var ex = p.exposure, ct = p.contrast, sa = p.saturation, gm = p.gamma;
  var tp = p.temperature / 100, tn = p.tint / 100, hu = p.hue * Math.PI / 180;
  var sr = 1 + 0.18 * tp, sb = 1 - 0.18 * tp;
  var gs = 1 - 0.14 * tn, rs = 1 + 0.07 * tn, bs = 1 + 0.07 * tn;
  var cs = Math.cos(hu), sn = Math.sin(hu);
  var m00 = 0.213 + cs * 0.787 - sn * 0.213, m01 = 0.715 - cs * 0.715 - sn * 0.715, m02 = 0.072 - cs * 0.072 + sn * 0.928;
  var m10 = 0.213 - cs * 0.213 + sn * 0.143, m11 = 0.715 + cs * 0.285 + sn * 0.140, m12 = 0.072 - cs * 0.072 - sn * 0.283;
  var m20 = 0.213 - cs * 0.213 - sn * 0.787, m21 = 0.715 - cs * 0.715 + sn * 0.715, m22 = 0.072 + cs * 0.928 + sn * 0.072;
  var sh0 = p.shadows[0], sh1 = p.shadows[1], sh2 = p.shadows[2];
  var hi0 = p.highlights[0], hi1 = p.highlights[1], hi2 = p.highlights[2];
  var M = p.matrix;
  var hasHue = Math.abs(p.hue) > 1e-6, hasGam = Math.abs(gm - 1) > 1e-6;
  var hasSH = (sh0 || sh1 || sh2 || hi0 || hi1 || hi2);
  var i, n = W * H * 4;
  for (i = 0; i < n; i += 4) {
    var r = src[i] / 255 * ex, g = src[i + 1] / 255 * ex, b = src[i + 2] / 255 * ex;
    r *= sr * rs; g *= gs; b *= sb * bs;
    r = (r - 0.5) * ct + 0.5; g = (g - 0.5) * ct + 0.5; b = (b - 0.5) * ct + 0.5;
    if (hasGam) {
      if (r > 0) r = Math.pow(r, gm); else r = 0;
      if (g > 0) g = Math.pow(g, gm); else g = 0;
      if (b > 0) b = Math.pow(b, gm); else b = 0;
    }
    var L = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    r = L + (r - L) * sa; g = L + (g - L) * sa; b = L + (b - L) * sa;
    if (hasHue) { var r2 = m00 * r + m01 * g + m02 * b, g2 = m10 * r + m11 * g + m12 * b, b2 = m20 * r + m21 * g + m22 * b; r = r2; g = g2; b = b2; }
    if (hasSH) {
      var L2 = 0.2126 * r + 0.7152 * g + 0.0722 * b; if (L2 < 0) L2 = 0; else if (L2 > 1) L2 = 1;
      var wS = (1 - L2) * (1 - L2) * 0.45, wH = L2 * L2 * 0.45;
      r += sh0 * wS + hi0 * wH; g += sh1 * wS + hi1 * wH; b += sh2 * wS + hi2 * wH;
    }
    if (M) {
      var R2 = M[0] * r + M[1] * g + M[2] * b + M[3] + M[4];
      var G2 = M[5] * r + M[6] * g + M[7] * b + M[8] + M[9];
      var B2 = M[10] * r + M[11] * g + M[12] * b + M[13] + M[14];
      r = R2; g = G2; b = B2;
    }
    dst[i] = r <= 0 ? 0 : r >= 1 ? 255 : r * 255;
    dst[i + 1] = g <= 0 ? 0 : g >= 1 ? 255 : g * 255;
    dst[i + 2] = b <= 0 ? 0 : b >= 1 ? 255 : b * 255;
    dst[i + 3] = 255;
  }
}

var EASE = {
  linear: t => t,
  inQuad: t => t * t,
  outQuad: t => 1 - (1 - t) * (1 - t),
  inOutQuad: t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2,
  inCubic: t => t * t * t,
  outCubic: t => 1 - Math.pow(1 - t, 3),
  inOutCubic: t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
  inQuart: t => t * t * t * t,
  outQuart: t => 1 - Math.pow(1 - t, 4),
  inOutQuart: t => t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2,
  inExpo: t => t <= 0 ? 0 : Math.pow(2, 10 * t - 10),
  outExpo: t => t >= 1 ? 1 : 1 - Math.pow(2, -10 * t),
  inOutExpo: t => t <= 0 ? 0 : t >= 1 ? 1 : t < 0.5 ? Math.pow(2, 20 * t - 10) / 2 : (2 - Math.pow(2, -20 * t + 10)) / 2,
  outBack: t => 1 + 2.70158 * Math.pow(t - 1, 3) + 1.70158 * Math.pow(t - 1, 2),
  outElastic: t => t <= 0 ? 0 : t >= 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * (2 * Math.PI / 3)) + 1,
  inOutSine: t => -(Math.cos(Math.PI * t) - 1) / 2,
  outBounce: t => { var n = 7.5625, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375; return n * (t -= 2.625 / d) * t + 0.984375; }
};

function dirVec(d) { return d === 'left' ? [-1, 0] : d === 'right' ? [1, 0] : d === 'up' ? [0, -1] : [0, 1]; }

function maskB(ctx, A, B, W, H, tmp, tmp2, maskFn) {
  var m = tmp2.getContext('2d');
  m.setTransform(1, 0, 0, 1, 0, 0); m.globalCompositeOperation = 'source-over'; m.globalAlpha = 1;
  m.clearRect(0, 0, W, H);
  maskFn(m, W, H);
  var t = tmp.getContext('2d');
  t.setTransform(1, 0, 0, 1, 0, 0); t.globalAlpha = 1;
  t.globalCompositeOperation = 'source-over';
  t.clearRect(0, 0, W, H); t.drawImage(B, 0, 0);
  t.globalCompositeOperation = 'destination-in';
  t.drawImage(tmp2, 0, 0);
  t.globalCompositeOperation = 'source-over';
  ctx.drawImage(A, 0, 0);
  ctx.drawImage(tmp, 0, 0);
}

function maskB(ctx, A, B, W, H, tmp, tmp2, maskFn) {
  var m = tmp2.getContext('2d');
  m.setTransform(1, 0, 0, 1, 0, 0); m.globalCompositeOperation = 'source-over'; m.globalAlpha = 1;
  m.clearRect(0, 0, W, H);
  maskFn(m, W, H);
  var t = tmp.getContext('2d');
  t.setTransform(1, 0, 0, 1, 0, 0); t.globalAlpha = 1;
  t.globalCompositeOperation = 'source-over';
  t.clearRect(0, 0, W, H); t.drawImage(B, 0, 0);
  t.globalCompositeOperation = 'destination-in';
  t.drawImage(tmp2, 0, 0);
  t.globalCompositeOperation = 'source-over';
  ctx.drawImage(A, 0, 0);
  ctx.drawImage(tmp, 0, 0);
}

function softHalfPlane(angle, edge, feather, W, H) {
  return function (t) {
    if (feather < 0.01) {
      var nn = [Math.cos(angle), Math.sin(angle)];
      var lenh = Math.abs(nn[0]) * W + Math.abs(nn[1]) * H;
      t.save(); t.translate(W / 2 + nn[0] * edge, H / 2 + nn[1] * edge); t.rotate(angle);
      t.fillStyle = '#000'; t.fillRect(0, -lenh, lenh, 2 * lenh); t.restore();
      return;
    }
    var n = [Math.cos(angle), Math.sin(angle)];
    var cx = W / 2, cy = H / 2;
    var len = Math.abs(n[0]) * W / 2 + Math.abs(n[1]) * H / 2;
    var x0 = cx + n[0] * (edge - feather), y0 = cy + n[1] * (edge - feather);
    var x1 = cx + n[0] * (edge + feather), y1 = cy + n[1] * (edge + feather);
    var g = t.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)');
    t.fillStyle = g; t.fillRect(0, 0, W, H);
  };
}

function drawTrans(out, A, B, p, q, W, H, tmp, tmp2) {
  var g = out, ctx = g.getContext('2d');
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
  ctx.clearRect(0, 0, W, H);
  var ty = q.type, i, j, n, w, h, off, s, a;
  var pa = p < 0 ? 0 : p > 1 ? 1 : p;
  switch (ty) {
    case 'slide': { var dv = dirVec(q.dir); ctx.drawImage(A, 0, 0); ctx.drawImage(B, dv[0] * (1 - p) * W, dv[1] * (1 - p) * H); break; }
    case 'push': { var dv2 = dirVec(q.dir); ctx.drawImage(A, -dv2[0] * p * W, -dv2[1] * p * H); ctx.drawImage(B, dv2[0] * (1 - p) * W, dv2[1] * (1 - p) * H); break; }
    case 'wipe': {
      var ang = q.angle * Math.PI / 180;
      var len = Math.abs(Math.cos(ang)) * W / 2 + Math.abs(Math.sin(ang)) * H / 2;
      var edge = len - p * (2 * len + q.feather);
      maskB(ctx, A, B, W, H, tmp, tmp2, softHalfPlane(ang, edge, q.feather, W, H)); break;
    }
    case 'barn': {
      var fe = q.feather, half = p * (W / 2 + fe);
      maskB(ctx, A, B, W, H, tmp, tmp2, function (t) {
        var cxm = W / 2;
        if (fe < 0.01) { t.fillStyle = '#000'; t.fillRect(cxm - half, 0, half * 2, H); return; }
        var g1 = t.createLinearGradient(cxm - half - fe, 0, cxm - half, 0);
        g1.addColorStop(0, 'rgba(0,0,0,0)'); g1.addColorStop(1, 'rgba(0,0,0,1)');
        var g2 = t.createLinearGradient(cxm + half + fe, 0, cxm + half, 0);
        g2.addColorStop(0, 'rgba(0,0,0,0)'); g2.addColorStop(1, 'rgba(0,0,0,1)');
        t.fillStyle = g1; t.fillRect(0, 0, cxm, H); t.fillStyle = g2; t.fillRect(cxm, 0, cxm, H);
      }); break;
    }
    case 'iris': {
      var maxR = Math.sqrt(W * W + H * H) / 2 * q.rscale;
      var r = p * maxR, cxi = q.cx * W, cyi = q.cy * H, f = q.feather;
      maskB(ctx, A, B, W, H, tmp, tmp2, function (t) {
        var gr = t.createRadialGradient(cxi, cyi, Math.max(0, r - f), cxi, cyi, Math.max(0.01, r));
        gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
        t.fillStyle = gr; t.beginPath(); t.arc(cxi, cyi, Math.max(0.01, r), 0, 7); t.fill();
      }); break;
    }
    case 'shape': {
      var R = p * Math.sqrt(W * W + H * H) * q.scale, cx2 = q.cx * W, cy2 = q.cy * H;
      maskB(ctx, A, B, W, H, tmp, tmp2, function (t) {
        t.fillStyle = '#000'; t.beginPath();
        var sides = q.shape === 'diamond' ? 4 : q.shape === 'hex' ? 6 : q.shape === 'star' ? 10 : 24;
        for (var k = 0; k <= sides; k++) {
          var aa = q.rot * Math.PI / 180 + k / sides * Math.PI * 2;
          var rr = R * (q.shape === 'star' ? (k % 2 ? 0.45 : 1) : 1);
          var px = cx2 + Math.cos(aa) * rr, py = cy2 + Math.sin(aa) * rr * (q.aspect || 1);
          k ? t.lineTo(px, py) : t.moveTo(px, py);
        }
        t.closePath(); t.fill();
      }); break;
    }
    case 'clock': {
      var a0 = q.angle0 * Math.PI / 180, a1 = a0 + p * Math.PI * 2;
      maskB(ctx, A, B, W, H, tmp, tmp2, function (t) {
        t.fillStyle = '#000'; t.beginPath(); t.moveTo(W / 2, H / 2);
        t.arc(W / 2, H / 2, Math.sqrt(W * W + H * H), a0, a1); t.closePath(); t.fill();
      }); break;
    }
    case 'blinds': {
      n = q.count; var vert = q.dir === 'right' || q.dir === 'left';
      var slat = (vert ? W : H) / n;
      maskB(ctx, A, B, W, H, tmp, tmp2, function (t) {
        t.fillStyle = '#000';
        for (var k = 0; k < n; k++) {
          var d0 = k * slat, len2 = p * slat;
          if (vert) t.fillRect(d0, 0, len2, H); else t.fillRect(0, d0, W, len2);
        }
      }); break;
    }
    case 'shutter': {
      n = q.count; var sh = W / n;
      maskB(ctx, A, B, W, H, tmp, tmp2, function (t) {
        t.fillStyle = '#000';
        for (var k = 0; k < n; k++) { var pr = Math.min(1, Math.max(0, (p - k * q.stagger / n) / (1 - q.stagger))); t.fillRect(k * sh, 0, pr * sh, H); }
      }); break;
    }
    case 'checker': {
      n = q.cells; var cw = W / n, chh = H / n;
      maskB(ctx, A, B, W, H, tmp, tmp2, function (t) {
        t.fillStyle = '#000';
        for (var yy = 0; yy < n; yy++) for (var xx = 0; xx < n; xx++) {
          var ord = q.dir === 'diag' ? (xx + yy) / (2 * n - 2) : ((xx + yy) % 2) * 0.5;
          var pr = Math.min(1, Math.max(0, (p - ord * 0.6) / 0.4));
          if (pr > 0) t.fillRect(xx * cw, yy * chh, cw * pr + 0.5, chh * pr + 0.5);
        }
      }); break;
    }
    case 'strips': {
      n = q.count; var sw = W / n;
      ctx.drawImage(A, 0, 0);
      for (var k2 = 0; k2 < n; k2++) {
        var pr2 = Math.min(1, Math.max(0, (p - k2 * q.stagger / n) / (1 - q.stagger)));
        var dy = (1 - pr2) * H * (q.dir === 'down' ? 1 : -1);
        ctx.save(); ctx.beginPath(); ctx.rect(k2 * sw, 0, sw + 0.5, H); ctx.clip(); ctx.drawImage(B, k2 * sw, dy); ctx.restore();
      } break;
    }
    case 'slice': {
      n = q.bands; var bh = H / n;
      ctx.drawImage(A, 0, 0);
      for (var k3 = 0; k3 < n; k3++) {
        var pr3 = Math.min(1, Math.max(0, (p - k3 * q.stagger / n) / (1 - q.stagger)));
        var dx3 = (1 - pr3) * W * (k3 % 2 ? 1 : -1);
        ctx.save(); ctx.beginPath(); ctx.rect(0, k3 * bh, W, bh + 0.5); ctx.clip(); ctx.drawImage(B, dx3, k3 * bh); ctx.restore();
      } break;
    }
    case 'pixelate': {
      var amt = Math.sin(Math.PI * pa);
      var cell = 1 + q.cell * amt, lw = Math.max(2, Math.round(W / cell)), lh = Math.max(2, Math.round(H / cell));
      var t2 = tmp2.getContext('2d');
      t2.setTransform(1, 0, 0, 1, 0, 0); t2.clearRect(0, 0, W, H); t2.globalAlpha = 1;
      t2.drawImage(A, 0, 0, lw, lh); t2.globalAlpha = pa; t2.drawImage(B, 0, 0, lw, lh); t2.globalAlpha = 1;
      ctx.imageSmoothingEnabled = false; ctx.drawImage(tmp2, 0, 0, lw, lh, 0, 0, W, H); ctx.imageSmoothingEnabled = true; break;
    }
    case 'mosaic': {
      n = q.cells; var mw = W / n, mh = H / n;
      ctx.drawImage(A, 0, 0);
      for (var yy2 = 0; yy2 < n; yy2++) for (var xx2 = 0; xx2 < n; xx2++) {
        var ord2 = ((xx2 * 7 + yy2 * 13) % (n * n)) / (n * n);
        var pr4 = Math.min(1, Math.max(0, (p - ord2 * 0.7) / 0.3));
        if (pr4 <= 0) continue;
        var sc = q.pop ? 0.4 + 0.6 * pr4 : 1;
        var ox = xx2 * mw + mw * (1 - sc) / 2, oy = yy2 * mh + mh * (1 - sc) / 2;
        ctx.save(); ctx.beginPath(); ctx.rect(xx2 * mw, yy2 * mh, mw + 0.5, mh + 0.5); ctx.clip();
        var ccx = xx2 * mw + mw / 2, ccy = yy2 * mh + mh / 2;
        ctx.translate(ccx, ccy); ctx.scale(sc, sc); ctx.translate(-ccx, -ccy); ctx.drawImage(B, 0, 0); ctx.restore();
      } break;
    }
    case 'blurdiss': {
      var rad = Math.sin(Math.PI * pa) * q.radius;
      ctx.drawImage(A, 0, 0); ctx.globalAlpha = pa; ctx.drawImage(B, 0, 0); ctx.globalAlpha = 1;
      if (rad > 0.2) { var t3 = tmp.getContext('2d'); t3.setTransform(1, 0, 0, 1, 0, 0); t3.clearRect(0, 0, W, H); t3.drawImage(g, 0, 0); ctx.clearRect(0, 0, W, H); ctx.filter = 'blur(' + rad.toFixed(2) + 'px)'; ctx.drawImage(tmp, 0, 0); ctx.filter = 'none'; }
      break;
    }
    case 'zoomblur': {
      ctx.drawImage(A, 0, 0); ctx.globalAlpha = p; ctx.drawImage(B, 0, 0); ctx.globalAlpha = 1;
      var amt2 = Math.sin(Math.PI * pa) * q.amount;
      if (amt2 > 0.01) {
        var t4 = tmp.getContext('2d'); t4.setTransform(1, 0, 0, 1, 0, 0); t4.clearRect(0, 0, W, H); t4.drawImage(g, 0, 0);
        for (var k4 = 1; k4 <= 6; k4++) {
          var s4 = 1 + amt2 * k4 / 12;
          ctx.globalAlpha = 0.16;
          ctx.save(); ctx.translate(q.cx * W, q.cy * H); ctx.scale(s4, s4); ctx.translate(-q.cx * W, -q.cy * H);
          ctx.drawImage(tmp, 0, 0); ctx.restore();
        }
        ctx.globalAlpha = 1;
      }
      break;
    }
    case 'whip': {
      var dv3 = dirVec(q.dir), dist = q.dist * W;
      ctx.drawImage(A, 0, 0);
      var blur = Math.sin(Math.PI * pa) * q.blur;
      for (var k5 = 0; k5 < 5; k5++) {
        var f2 = k5 / 4, al = 1 / (1 + k5 * 1.2);
        ctx.globalAlpha = al;
        ctx.drawImage(B, dv3[0] * ((1 - p) * dist - f2 * blur), dv3[1] * ((1 - p) * dist - f2 * blur));
      }
      ctx.globalAlpha = 1; break;
    }
    case 'ripple': {
      ctx.drawImage(A, 0, 0);
      var amp = q.amp * Math.sin(Math.PI * pa);
      for (var yy3 = 0; yy3 < H; yy3 += 2) {
        var dx4 = Math.sin(yy3 / H * Math.PI * q.freq + p * Math.PI * 2) * amp;
        ctx.save(); ctx.beginPath(); ctx.rect(0, yy3, W, 2.5); ctx.clip(); ctx.drawImage(B, dx4, 0); ctx.restore();
      }
      break;
    }
    case 'luma': {
      var thr = (1 - p) * (q.invert ? 0 : 1) + p * (q.invert ? 1 : 0);
      var soft = q.soft;
      maskB(ctx, A, B, W, H, tmp, tmp2, function (t) {
        t.drawImage(A, 0, 0);
        var id = t.getImageData(0, 0, W, H), dd = id.data;
        for (var k6 = 0; k6 < dd.length; k6 += 4) {
          var L = (0.2126 * dd[k6] + 0.7152 * dd[k6 + 1] + 0.0722 * dd[k6 + 2]) / 255;
          var a2 = (L - (thr - soft)) / (2 * soft);
          a2 = a2 < 0 ? 0 : a2 > 1 ? 1 : a2;
          dd[k6 + 3] = Math.round(a2 * 255);
        }
        t.putImageData(id, 0, 0);
      }); break;
    }
    case 'zoom': {
      var s5 = q.from + (1 - q.from) * p;
      ctx.drawImage(A, 0, 0);
      ctx.save(); ctx.translate(q.cx * W, q.cy * H); ctx.scale(s5, s5); ctx.translate(-q.cx * W, -q.cy * H); ctx.drawImage(B, 0, 0); ctx.restore(); break;
    }
    case 'zoomout': {
      var s6 = 1 + (q.to - 1) * p;
      ctx.save(); ctx.translate(q.cx * W, q.cy * H); ctx.scale(s6, s6); ctx.translate(-q.cx * W, -q.cy * H); ctx.drawImage(A, 0, 0); ctx.restore();
      ctx.globalAlpha = pa; ctx.drawImage(B, 0, 0); ctx.globalAlpha = 1; break;
    }
    case 'rotate': {
      var ang2 = q.angle * (1 - p), s7 = q.from + (1 - q.from) * p;
      ctx.drawImage(A, 0, 0);
      ctx.save(); ctx.translate(q.cx * W, q.cy * H); ctx.rotate(ang2 * Math.PI / 180); ctx.scale(s7, s7); ctx.translate(-q.cx * W, -q.cy * H); ctx.drawImage(B, 0, 0); ctx.restore(); break;
    }
    case 'spin': {
      var ang3 = q.angle * p, s8 = 1 - q.shrink * p;
      ctx.drawImage(B, 0, 0);
      ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(ang3 * Math.PI / 180); ctx.scale(s8, s8); ctx.translate(-W / 2, -H / 2); ctx.drawImage(A, 0, 0); ctx.restore(); break;
    }
    case 'dip': {
      var col = q.color;
      if (pa < 0.5) { ctx.drawImage(A, 0, 0); a = pa / 0.5; } else { ctx.drawImage(B, 0, 0); a = 1 - (pa - 0.5) / 0.5; }
      ctx.globalAlpha = Math.max(0, Math.min(1, a)); ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; break;
    }
    case 'flash': {
      ctx.drawImage(A, 0, 0); ctx.globalAlpha = p; ctx.drawImage(B, 0, 0); ctx.globalAlpha = 1;
      a = Math.pow(Math.max(0, Math.sin(Math.PI * pa)), q.power);
      ctx.globalAlpha = Math.min(1, a * q.strength); ctx.fillStyle = q.color; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; break;
    }
    case 'dissolve': { ctx.drawImage(A, 0, 0); ctx.globalAlpha = pa; ctx.drawImage(B, 0, 0); ctx.globalAlpha = 1; break; }
    case 'skew': {
      var dv4 = dirVec(q.dir), sk = (1 - p) * q.amount;
      ctx.drawImage(A, 0, 0);
      ctx.save(); ctx.transform(1, dv4[1] * sk * 0.3, dv4[0] * sk, 1, 0, 0);
      ctx.globalAlpha = pa; ctx.drawImage(B, dv4[0] * (1 - p) * W, dv4[1] * (1 - p) * H); ctx.restore(); ctx.globalAlpha = 1; break;
    }
    default: { ctx.drawImage(A, 0, 0); ctx.globalAlpha = p; ctx.drawImage(B, 0, 0); ctx.globalAlpha = 1; }
  }
}

window.WarshaRender = {
  applyFilter: applyFilter,
  drawTrans: drawTrans,
  EASE: EASE,
  ready: true
};
})();
