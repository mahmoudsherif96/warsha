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

function runFilters(DATA, REF, W, H, G) {
  var img = new Image();
  img.onload = function () {
    try {
      var cv = document.createElement('canvas'); cv.width = W; cv.height = H;
      var ctx = cv.getContext('2d', { willReadFrequently: true });
      var sAR = img.width / img.height, dAR = W / H, sw, sh, sx, sy;
      if (sAR > dAR) { sh = img.height; sw = sh * dAR; sx = (img.width - sw) / 2; sy = 0; }
      else { sw = img.width; sh = sw / dAR; sx = 0; sy = (img.height - sh) / 2; }
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, W, H);
      var src = ctx.getImageData(0, 0, W, H).data;
      var out = ctx.createImageData(W, H);
      var N = DATA.length, cellW = W / G, cellH = H / G;
      var feats = new Float32Array(N * G * G * 3);
      var srcFeat = new Float32Array(G * G * 3);
      var t0 = performance.now();
      (function () {
        var cw = W / G, chh = H / G;
        for (var gy = 0; gy < G; gy++) for (var gx = 0; gx < G; gx++) {
          var x0 = Math.round(gx * cw), x1 = Math.round((gx + 1) * cw), y0 = Math.round(gy * chh), y1 = Math.round((gy + 1) * chh);
          var sr = 0, sg = 0, sb = 0, cnt = 0;
          for (var y = y0; y < y1; y++) { var row = (y * W) * 4; for (var x = x0; x < x1; x++) { var o = row + x * 4; sr += src[o]; sg += src[o + 1]; sb += src[o + 2]; cnt++; } }
          labOf(sr / cnt, sg / cnt, sb / cnt, srcFeat, (gy * G + gx) * 3);
        }
      })();
      for (var k = 0; k < N; k++) {
        applyFilter(src, out.data, W, H, DATA[k].p);
        // box-downsample to G x G, then Lab
        var base = k * G * G * 3;
        for (var gy = 0; gy < G; gy++) {
          for (var gx = 0; gx < G; gx++) {
            var x0 = Math.round(gx * cellW), x1 = Math.round((gx + 1) * cellW);
            var y0 = Math.round(gy * cellH), y1 = Math.round((gy + 1) * cellH);
            var sr2 = 0, sg2 = 0, sb2 = 0, cnt = 0;
            for (var y = y0; y < y1; y++) {
              var row = (y * W) * 4;
              for (var x = x0; x < x1; x++) { var o = row + x * 4; sr2 += out.data[o]; sg2 += out.data[o + 1]; sb2 += out.data[o + 2]; cnt++; }
            }
            labOf(sr2 / cnt, sg2 / cnt, sb2 / cnt, feats, base + (gy * G + gx) * 3);
          }
        }
      }
      var tRender = performance.now() - t0;
      var dead = new Uint8Array(N), deadCount = 0;
      for (var kk = 0; kk < N; kk++) {
        var ds = 0, b0 = kk * G * G * 3;
        for (var q3 = 0; q3 < G * G * 3; q3++) { var dq3 = feats[b0 + q3] - srcFeat[q3]; ds += dq3 * dq3; }
        if (Math.sqrt(ds / (G * G * 3)) < 2.0) { dead[kk] = 1; deadCount++; }
      }
      var res = dedupe(feats, N, DATA, dead);
      res.deadCandidates = deadCount;
      res.renderMs = Math.round(tRender);
      res.g = G; res.w = W; res.h = H;
      report(res);
    } catch (e) { report({ error: String(e && e.stack || e) }); }
  };
  img.onerror = function () { report({ error: 'image load failed' }); };
  img.src = REF;
}

function distSq(feats, i, j, D, cut) {
  var a = i * D, b = j * D, s = 0, d;
  for (var k = 0; k < D; k++) { d = feats[a + k] - feats[b + k]; s += d * d; if (s > cut) return s; }
  return s;
}

function dedupe(feats, N, DATA, dead) {
  var D = feats.length / N, P = D / 3;
  dead = dead || new Uint8Array(N);
  var THR = 2.0;
  var i, j, k;
  var mean = new Float64Array(D);
  for (i = 0; i < N; i++) for (k = 0; k < D; k++) mean[k] += feats[i * D + k];
  for (k = 0; k < D; k++) mean[k] /= N;
  var start = 0, bestd = -1;
  for (i = 0; i < N; i++) { if (dead[i]) continue; var s0 = 0, a0 = i * D; for (k = 0; k < D; k++) { var d0 = feats[a0 + k] - mean[k]; s0 += d0 * d0; } if (s0 > bestd) { bestd = s0; start = i; } }

  var K = 1000;
  var minDist = new Float64Array(N).fill(1e9), inSel = new Uint8Array(N), sel = [];
  function push(j) {
    sel.push(j); inSel[j] = 1;
    for (var q = 0; q < N; q++) {
      if (inSel[q]) continue;
      var md = minDist[q];
      var sd = Math.sqrt(distSq(feats, q, j, D, md * md * D) / D);
      if (sd < md) minDist[q] = sd;
    }
  }
  var buckets = {}, fams = [];
  for (i = 0; i < N; i++) { if (dead[i]) continue; var f = DATA[i].fam; if (!buckets[f]) { buckets[f] = []; fams.push(f); } buckets[f].push(i); }
  push(start);
  var quota = Math.floor((K - 1) / fams.length);
  var used = {}; used[DATA[start].fam] = 1;
  for (var round = 0; round < quota; round++) {
    for (var fi = 0; fi < fams.length; fi++) {
      if (sel.length >= K) break;
      var b = buckets[fams[fi]], best = -1, bestv = THR;
      for (j = 0; j < b.length; j++) { var c = b[j]; if (inSel[c] || dead[c]) continue; if (minDist[c] >= bestv) { bestv = minDist[c]; best = c; } }
      if (best >= 0) { push(best); used[fams[fi]] = (used[fams[fi]] || 0) + 1; }
    }
  }
  while (sel.length < K) {
    var nb = -1, nv = THR;
    for (j = 0; j < N; j++) { if (inSel[j] || dead[j]) continue; if (minDist[j] >= nv) { nv = minDist[j]; nb = j; } }
    if (nb < 0) break;
    push(nb);
  }
  var minPair = 1e9, minPairIdx = null, sumNN = 0, nnSel = [];
  for (i = 0; i < sel.length; i++) {
    var best2 = 1e9, bi = -1;
    for (j = 0; j < sel.length; j++) {
      if (i === j) continue;
      var sd2 = Math.sqrt(distSq(feats, sel[i], sel[j], D, best2 * best2 * D) / D);
      if (sd2 < best2) { best2 = sd2; bi = sel[j]; }
    }
    nnSel.push(best2); sumNN += best2;
    if (best2 < minPair) { minPair = best2; minPairIdx = [sel[i], bi]; }
  }
  var dropped = 0, droppedNear = [], worst = 1e9;
  for (i = 0; i < N; i++) {
    if (inSel[i]) continue;
    var bd = 1e9, bj = -1;
    for (j = 0; j < sel.length; j++) {
      var s3 = Math.sqrt(distSq(feats, i, sel[j], D, bd * bd * D) / D);
      if (s3 < bd) { bd = s3; bj = sel[j]; }
    }
    if (bd < THR) dropped++;
    if (bd < worst) worst = bd;
    droppedNear.push([bd, i, bj]);
  }
  droppedNear.sort(function (a, b) { return a[0] - b[0]; });
  var nnSelSorted = nnSel.slice().sort(function (a, b) { return a - b; });
  return {
    pool: N, selected: sel.length, thr: THR, dims: D, grid: P,
    minPairDist: minPair, minPairIdx: minPairIdx,
    meanNN: sumNN / sel.length, medianNN: nnSelSorted[Math.floor(nnSelSorted.length / 2)],
    droppedNearDup: dropped, closestDropped: worst, used: used,
    closestMerges: droppedNear.slice(0, 80).map(function (x) { return { d: x[0], dropped: x[1], kept: x[2] }; }),
    selIdx: sel, nnSel: nnSel
  };
}

function report(o) {
  var el = document.getElementById('out');
  el.textContent = 'QZ7' + 'START' + JSON.stringify(o) + 'QZ7' + 'END';
}
