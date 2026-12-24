/* ============ ورشة — مكتبة القوالب (المحرك) ============
   نظام بناء: تخطيطات × مقاسات خط × لوحات ألوان × حركات × نسب أبعاد
   كل قالب بيرسم على canvas، بيتعدّل من الحقول، وبيتصدّر WebM + PNG من المتصفح.
*/
const FONT = '"Tajawal", system-ui, sans-serif';
const SERIF = '"Cormorant Garamond", serif';
const TPL = [];
const reg = t => { if (!t.id || TPL.some(x => x.id === t.id)) return; TPL.push(t); };

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = {
  linear: p => p,
  out: p => 1 - Math.pow(1 - p, 3),
  out5: p => 1 - Math.pow(1 - p, 5),
  inOut: p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2,
  back: p => 1 + 2.2 * Math.pow(p - 1, 3) + 1.2 * Math.pow(p - 1, 2),
  expo: p => p === 1 ? 1 : 1 - Math.pow(2, -10 * p),
  spring: p => 1 - Math.cos(p * Math.PI * 1.5) * Math.exp(-p * 4.2),
};
function rnd(seed) { let s = Math.abs(Math.floor(seed)) || 1; return () => (s = (s * 9301 + 49297) % 233280) / 233280; }
const ARD = '٠١٢٣٤٥٦٧٨٩';
const ar = n => String(n).replace(/\d/g, d => ARD[+d]);

function hexA(h, a) {
  if (!h) return 'rgba(0,0,0,' + a + ')';
  if (h[0] !== '#') return h;
  const n = parseInt(h.length === 4 ? '#' + h[1] + h[1] + h[2] + h[2] + h[3] + h[3] : h.slice(1), 16);
  return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
}
function mix(a, b, t) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const r = Math.round(((pa >> 16) & 255) * (1 - t) + ((pb >> 16) & 255) * t);
  const g = Math.round(((pa >> 8) & 255) * (1 - t) + ((pb >> 8) & 255) * t);
  const bl = Math.round((pa & 255) * (1 - t) + (pb & 255) * t);
  return '#' + ((1 << 24) + (r << 16) + (g << 8) + bl).toString(16).slice(1);
}
const shade = (h, f) => f >= 0 ? mix(h, '#ffffff', f) : mix(h, '#000000', -f);

function grad(ctx, W, H, c1, c2, ang = 90) {
  const a = ang * Math.PI / 180, x = Math.cos(a), y = Math.sin(a);
  const g = ctx.createLinearGradient(W / 2 - x * W / 2, H / 2 - y * H / 2, W / 2 + x * W / 2, H / 2 + y * H / 2);
  g.addColorStop(0, c1); g.addColorStop(1, c2); return g;
}
function radial(ctx, W, H, x, y, r, c1, c2) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, Math.max(1, r));
  g.addColorStop(0, c1); g.addColorStop(1, c2); return g;
}
function fitText(ctx, str, maxW, size, weight = 800, font = FONT) {
  let s = size;
  do { ctx.font = `${weight} ${s}px ${font}`; if (ctx.measureText(str).width <= maxW || s <= 10) break; s -= Math.max(1.5, s * .045); } while (s > 10);
  return s;
}
function tx(ctx, str, x, y, { size = 64, weight = 800, color = '#fff', align = 'center', font = FONT, spacing = 0, alpha = 1, glow = 0, stroke = 0, strokeColor = '#fff' } = {}) {
  ctx.save();
  ctx.globalAlpha = clamp(alpha);
  ctx.direction = 'rtl';
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.font = `${weight} ${size}px ${font}`;
  if ('letterSpacing' in ctx) ctx.letterSpacing = spacing + 'px';
  if (glow) { ctx.shadowColor = color; ctx.shadowBlur = glow; }
  if (stroke) { ctx.lineWidth = stroke; ctx.strokeStyle = strokeColor; ctx.strokeText(str, x, y); }
  else { ctx.fillStyle = color; ctx.fillText(str, x, y); }
  ctx.restore();
}
function rr(ctx, x, y, w, h, r) {
  r = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.beginPath();
  if (ctx.roundRect) { ctx.roundRect(x, y, w, h, r); return; }
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function vignette(ctx, W, H, a = .5) {
  const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .22, W / 2, H / 2, Math.max(W, H) * .8);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
/* سطر واحد أو أكتر — بيرجع مصفوفة سطور */
function wrap(ctx, str, maxW, size, weight = 800, font = FONT) {
  const words = String(str || '').split(/\s+/).filter(Boolean);
  const lines = []; let cur = '';
  ctx.font = `${weight} ${size}px ${font}`;
  words.forEach(w => {
    const test = cur ? cur + ' ' + w : w;
    if (ctx.measureText(test).width > maxW && cur) { lines.push(cur); cur = w; } else cur = test;
  });
  if (cur) lines.push(cur);
  return lines.length ? lines : [''];
}

/* أسماء قديمة متوافقة مع القوالب المرسومة بالإيد */
const text = tx, roundRect = rr;

/* ---------------- لوحات الألوان (٢٤) ---------------- */
const PALETTES = {
  charcoal: { name: 'فحمي', bg: '#101216', ink: '#f3efe4', acc: '#d9b26a', acc2: '#8fd6ff', dark: 1 },
  ivory: { name: 'عاجي', bg: '#f6f1e7', ink: '#191714', acc: '#b3521f', acc2: '#1f4f6b', dark: 0 },
  ink: { name: 'حبري', bg: '#0a0a0c', ink: '#ffffff', acc: '#ff3d6e', acc2: '#ffd166', dark: 1 },
  forest: { name: 'غابة', bg: '#08130f', ink: '#eaf3ec', acc: '#7fd6a0', acc2: '#e7c873', dark: 1 },
  navy: { name: 'كحلي', bg: '#071427', ink: '#e9f1fb', acc: '#4fb3ff', acc2: '#ffd28a', dark: 1 },
  plum: { name: 'برقوقي', bg: '#140a1c', ink: '#f3e9f7', acc: '#d68cff', acc2: '#ffb4a2', dark: 1 },
  sand: { name: 'رملي', bg: '#efe3cf', ink: '#2a2117', acc: '#a5642a', acc2: '#3f6b57', dark: 0 },
  paper: { name: 'ورقي', bg: '#f7f5f0', ink: '#111111', acc: '#d2352c', acc2: '#111111', dark: 0 },
  slate: { name: 'أردوازي', bg: '#1b2027', ink: '#e8eef4', acc: '#b8e04a', acc2: '#6ea8fe', dark: 1 },
  wine: { name: 'نبيتي', bg: '#1a0a12', ink: '#f7e6ec', acc: '#e8546e', acc2: '#f0c987', dark: 1 },
  teal: { name: 'فيروزي', bg: '#04211f', ink: '#e6f6f2', acc: '#2fd3b0', acc2: '#ffd166', dark: 1 },
  cream: { name: 'كريمي', bg: '#fbf3e4', ink: '#20180f', acc: '#1a5e4a', acc2: '#c9772f', dark: 0 },
  graphite: { name: 'جرافيت', bg: '#15161a', ink: '#f4f4f6', acc: '#ff7a1a', acc2: '#c9ccd6', dark: 1 },
  cobalt: { name: 'كوبالت', bg: '#0b1f5c', ink: '#eef2ff', acc: '#ffd54a', acc2: '#ff6b6b', dark: 1 },
  blush: { name: 'وردي', bg: '#fbeef0', ink: '#2a1118', acc: '#c0396b', acc2: '#6b4f9e', dark: 0 },
  midnight: { name: 'ليلي', bg: '#05070f', ink: '#e8eaf2', acc: '#c9a25c', acc2: '#4d6fa8', dark: 1 },
  mint: { name: 'نعناعي', bg: '#eef7f1', ink: '#12231a', acc: '#14795a', acc2: '#d97706', dark: 0 },
  rust: { name: 'صدئي', bg: '#1d1009', ink: '#f6e8dd', acc: '#e2763a', acc2: '#7fb0a0', dark: 1 },
  mono: { name: 'أبيض وأسود', bg: '#000000', ink: '#ffffff', acc: '#ffffff', acc2: '#9a9a9a', dark: 1 },
  snow: { name: 'ثلجي', bg: '#ffffff', ink: '#000000', acc: '#000000', acc2: '#6a6a6a', dark: 0 },
  aubergine: { name: 'باذنجاني', bg: '#1b1024', ink: '#efe6f6', acc: '#f0a500', acc2: '#8a7fd6', dark: 1 },
  ocean: { name: 'محيطي', bg: '#05202b', ink: '#e5f4f9', acc: '#22c1c3', acc2: '#fdbb2d', dark: 1 },
  clay: { name: 'طيني', bg: '#e8dccd', ink: '#241c15', acc: '#7c3f2e', acc2: '#4c6b52', dark: 0 },
  electric: { name: 'كهربي', bg: '#0d0221', ink: '#f0e9ff', acc: '#00f5d4', acc2: '#f15bb5', dark: 1 },
  olive: { name: 'زيتوني', bg: '#161a10', ink: '#f2f3e4', acc: '#c3d13b', acc2: '#e8a33d', dark: 1 },
  rose: { name: 'وردي غامق', bg: '#1d0f14', ink: '#ffeef2', acc: '#ff8fa3', acc2: '#ffd6a5', dark: 1 },
  sky: { name: 'سماوي', bg: '#eef4fb', ink: '#0d2136', acc: '#1f6fd0', acc2: '#e4572e', dark: 0 },
  grape: { name: 'عنبري', bg: '#120c2b', ink: '#ece7ff', acc: '#9d7bff', acc2: '#3ddad7', dark: 1 },
};

/* ---------------- مقاسات الخط (٤) ---------------- */
const TYPES = {
  mega: { name: 'ضخم', k: 1, hw: 800, bw: 400, font: FONT, track: 0, gap: .16 },
  editorial: { name: 'تحريري', k: .84, hw: 500, bw: 300, font: SERIF, track: 6, gap: .2 },
  compact: { name: 'مضغوط', k: .74, hw: 700, bw: 400, font: FONT, track: 1, gap: .13 },
  poster: { name: 'بوستر', k: 1.12, hw: 800, bw: 500, font: FONT, track: -2, gap: .18 },
};

/* ---------------- الحركات (٨) ---------------- */
const MOTION = {
  fade: { name: 'ظهور', delay: .05, span: .55, e: ease.out },
  pop: { name: 'نبض', delay: .08, span: .45, e: ease.back },
  slide: { name: 'انزلاق', delay: .06, span: .5, e: ease.expo, shift: 1 },
  rise: { name: 'صعود', delay: .07, span: .5, e: ease.out5, lift: 1 },
  wipe: { name: 'مسح', delay: .04, span: .6, e: ease.inOut, wipe: 1 },
  zoom: { name: 'زوم', delay: .06, span: .5, e: ease.out, cam: 1 },
  blur: { name: 'ضباب', delay: .05, span: .55, e: ease.out, blur: 1 },
  snap: { name: 'خطف', delay: .03, span: .3, e: ease.out5 },
};

/* ---------------- الثيم ---------------- */
function themeOf(tpl) {
  const P = PALETTES[tpl.pal] || PALETTES.charcoal;
  const S = TYPES[tpl.ts] || TYPES.mega;
  return {
    bg: P.bg, ink: P.ink, acc: P.acc, acc2: P.acc2, dark: P.dark,
    dim: hexA(P.ink, .62), faint: hexA(P.ink, .16), line: hexA(P.ink, .2),
    font: S.font, serif: SERIF, hw: S.hw, bw: S.bw, k: S.k, track: S.track, gap: S.gap,
  };
}

/* ---------------- أساسيات الرسم ---------------- */
function bg(ctx, W, H, T, kind) {
  kind = kind || 'vgrad';
  ctx.fillStyle = T.bg; ctx.fillRect(0, 0, W, H);
  if (kind === 'vgrad') {
    ctx.fillStyle = grad(ctx, W, H, T.bg, mix(T.bg, T.acc, T.dark ? .1 : .08), 90);
    ctx.fillRect(0, 0, W, H);
  } else if (kind === 'glow') {
    ctx.fillStyle = radial(ctx, W, H, W * .78, H * .18, Math.max(W, H) * .75, hexA(T.acc, T.dark ? .28 : .2), 'rgba(0,0,0,0)');
    ctx.fillRect(0, 0, W, H);
  } else if (kind === 'glow2') {
    ctx.fillStyle = radial(ctx, W, H, W * .18, H * .85, Math.max(W, H) * .8, hexA(T.acc2, T.dark ? .26 : .18), 'rgba(0,0,0,0)');
    ctx.fillRect(0, 0, W, H);
  } else if (kind === 'bands') {
    for (let i = 0; i < 7; i++) { ctx.fillStyle = hexA(T.ink, .035); ctx.fillRect(0, H * i / 7, W, H / 14); }
  } else if (kind === 'grid') {
    ctx.strokeStyle = hexA(T.ink, .09); ctx.lineWidth = Math.max(1, W / 1400);
    const s = Math.max(28, W / 18);
    for (let x = 0; x < W; x += s) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 0; y < H; y += s) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  } else if (kind === 'diag') {
    ctx.save(); ctx.globalAlpha = .5;
    ctx.fillStyle = grad(ctx, W, H, hexA(T.acc, .18), 'rgba(0,0,0,0)', 30);
    ctx.beginPath(); ctx.moveTo(0, H); ctx.lineTo(W, 0); ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
    ctx.restore();
  } else if (kind === 'duo') {
    ctx.fillStyle = mix(T.bg, T.ink, .07); ctx.fillRect(W * .58, 0, W * .42, H);
  }
}
function kick(ctx, str, x, y, T, { size = 16, color, align = 'right', alpha = 1, spacing = 3 } = {}) {
  tx(ctx, str, x, y, { size, weight: T.bw, color: color || T.acc, align, spacing, alpha });
}
function headline(ctx, str, x, y, maxW, size, T, { color, align = 'center', alpha = 1, spacing, weight, font, glow } = {}) {
  const s = fitText(ctx, str, maxW, size, weight || T.hw, font || T.font);
  tx(ctx, str, x, y, { size: s, weight: weight || T.hw, color: color || T.ink, align, spacing: spacing === undefined ? T.track : spacing, alpha, font: font || T.font, glow });
  return s;
}
function rule(ctx, x1, y, x2, T, { color, alpha = .6, w = 1 } = {}) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.strokeStyle = color || T.ink; ctx.lineWidth = Math.max(1, w);
  ctx.beginPath(); ctx.moveTo(x1, y); ctx.lineTo(x2, y); ctx.stroke(); ctx.restore();
}
function pill(ctx, str, cx, cy, T, { fill, color, size = 20, padX = 22, padY = 12, alpha = 1, radius, weight } = {}) {
  ctx.save(); ctx.globalAlpha = clamp(alpha);
  ctx.font = `${weight || 700} ${size}px ${T.font}`;
  const w = ctx.measureText(str).width + padX * 2, h = size + padY * 2;
  ctx.fillStyle = fill || T.acc; rr(ctx, cx - w / 2, cy - h / 2, w, h, radius === undefined ? h / 2 : radius); ctx.fill();
  tx(ctx, str, cx, cy, { size, weight: weight || 700, color: color || (T.dark ? T.bg : '#fff') });
  ctx.restore();
  return { w, h };
}
function panel(ctx, x, y, w, h, T, { fill, stroke, radius = 0, alpha = 1, lw = 1 } = {}) {
  ctx.save(); ctx.globalAlpha = clamp(alpha);
  if (fill) { ctx.fillStyle = fill; rr(ctx, x, y, w, h, radius); ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = Math.max(1, lw); rr(ctx, x, y, w, h, radius); ctx.stroke(); }
  ctx.restore();
}
function rows(ctx, items, x, y, w, T, { gap, size, color, acc, align = 'right', alpha = 1, marks } = {}) {
  const g = gap || size * 1.9;
  items.forEach((it, i) => {
    const yy = y + i * g;
    if (marks) {
      ctx.save(); ctx.globalAlpha = alpha;
      ctx.fillStyle = acc || T.acc; ctx.beginPath(); ctx.arc(x + w - size * .34, yy, size * .3, 0, 7); ctx.fill();
      tx(ctx, ar(i + 1), x + w - size * .34, yy, { size: size * .42, weight: 800, color: T.dark ? T.bg : '#fff' });
      ctx.restore();
    }
    tx(ctx, it, x, yy, { size, weight: T.bw, color: color || T.ink, align, alpha, spacing: .5 });
  });
}
function bars(ctx, vals, x, y, w, h, T, { color, acc, radius = 4, gap = .22, alpha = 1 } = {}) {
  const n = vals.length, bw = w / n * (1 - gap);
  vals.forEach((v, i) => {
    const bx = x + i * (w / n) + (w / n - bw) / 2;
    ctx.save(); ctx.globalAlpha = alpha;
    ctx.fillStyle = hexA(T.ink, .05); rr(ctx, bx, y, bw, h, radius); ctx.fill();
    const bh = h * clamp(v);
    ctx.fillStyle = i === n - 1 && acc ? acc : (color || T.acc);
    rr(ctx, bx, y + h - bh, bw, bh, radius); ctx.fill();
    ctx.restore();
  });
}
function ring(ctx, cx, cy, r, frac, T, { width, color, track, cap = 'round' } = {}) {
  const lw = width || Math.max(4, r * .12);
  ctx.save();
  ctx.lineWidth = lw; ctx.lineCap = cap;
  ctx.strokeStyle = track || hexA(T.ink, .12);
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke();
  ctx.strokeStyle = color || T.acc;
  ctx.beginPath(); ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + 7 * clamp(frac)); ctx.stroke();
  ctx.restore();
}
function dotsField(ctx, W, H, T, p, { step, alpha = .5, color, grow = 1 } = {}) {
  const s = step || Math.max(26, W / 24);
  const r = rnd(11);
  for (let x = s / 2; x < W; x += s) for (let y = s / 2; y < H; y += s) {
    const d = Math.hypot(x - W / 2, y - H / 2) / Math.max(W, H);
    const q = Math.max(0, Math.sin(p * 5 - d * 7));
    ctx.globalAlpha = .08 + alpha * .5 * q;
    ctx.fillStyle = color || T.acc;
    ctx.beginPath(); ctx.arc(x, y, (1 + q * 1.6 * grow) * Math.max(1, W / 900), 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
function monogram(ctx, cx, cy, r, ch, T, { fill, color, alpha = 1, stroke } = {}) {
  ctx.save(); ctx.globalAlpha = clamp(alpha);
  if (fill) { ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = Math.max(2, r * .07); ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke(); }
  tx(ctx, ch, cx, cy + r * .04, { size: r * 1.05, weight: 800, color: color || T.acc, align: 'center' });
  ctx.restore();
}
function seal(ctx, cx, cy, r, T, label, alpha) {
  ctx.save(); ctx.globalAlpha = clamp(alpha === undefined ? 1 : alpha);
  ctx.strokeStyle = T.acc; ctx.lineWidth = Math.max(2, r * .06);
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, r * .8, 0, 7); ctx.stroke();
  const n = label.length;
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (i / n) * Math.PI * 2;
    ctx.save(); ctx.translate(cx + Math.cos(a) * r * .9, cy + Math.sin(a) * r * .9); ctx.rotate(a + Math.PI / 2);
    tx(ctx, label[i], 0, 0, { size: r * .2, weight: 700, color: T.acc, align: 'center' });
    ctx.restore();
  }
  ctx.restore();
}
function tickerLine(ctx, str, y, h, W, T, p, { speed = 1, color, size } = {}) {
  ctx.save();
  ctx.fillStyle = color || T.acc; ctx.fillRect(0, y, W, h);
  const s = size || h * .52;
  ctx.font = `700 ${s}px ${T.font}`;
  const tw = ctx.measureText(str).width + s * 2;
  const off = (p * speed * W * 1.6) % tw;
  for (let x = W - off; x > -tw; x -= tw) tx(ctx, str, x, y + h / 2, { size: s, weight: 700, color: T.dark ? T.bg : '#fff', align: 'right' });
  ctx.restore();
}
function stars(ctx, x, y, n, s, color) {
  for (let i = 0; i < n; i++) {
    const cx = x + i * s * 2.1;
    ctx.save(); ctx.translate(cx, y); ctx.beginPath();
    for (let k = 0; k < 10; k++) {
      const r = k % 2 ? s * .45 : s;
      const a = -Math.PI / 2 + k * Math.PI / 5;
      k ? ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r) : ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath(); ctx.fillStyle = color; ctx.fill(); ctx.restore();
  }
}
function arrowDown(ctx, cx, y, s, color, alpha) {
  ctx.save(); ctx.globalAlpha = clamp(alpha); ctx.strokeStyle = color; ctx.lineWidth = Math.max(2, s * .12); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx, y); ctx.lineTo(cx, y + s); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx - s * .3, y + s * .68); ctx.lineTo(cx, y + s); ctx.lineTo(cx + s * .3, y + s * .68); ctx.stroke();
  ctx.restore();
}
function brackets(ctx, x, y, w, h, len, color, lw) {
  ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = lw || Math.max(2, w / 200);
  const c = [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]];
  c.forEach(([px, py, sx, sy]) => {
    ctx.beginPath(); ctx.moveTo(px, py + sy * len); ctx.lineTo(px, py); ctx.lineTo(px + sx * len, py); ctx.stroke();
  });
  ctx.restore();
}
function checkCross(ctx, x, y, s, ok, color) {
  ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = Math.max(2, s * .16); ctx.lineCap = 'round';
  ctx.beginPath();
  if (ok) { ctx.moveTo(x - s * .45, y); ctx.lineTo(x - s * .1, y + s * .35); ctx.lineTo(x + s * .5, y - s * .4); }
  else { ctx.moveTo(x - s * .35, y - s * .35); ctx.lineTo(x + s * .35, y + s * .35); ctx.moveTo(x + s * .35, y - s * .35); ctx.lineTo(x - s * .35, y + s * .35); }
  ctx.stroke(); ctx.restore();
}
function paperGrain(ctx, W, H, T, alpha) {
  const r = rnd(W + H);
  ctx.save(); ctx.globalAlpha = alpha === undefined ? .06 : alpha;
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = i % 2 ? T.ink : T.acc;
    ctx.fillRect(r() * W, r() * H, 1.5, 1.5);
  }
  ctx.restore();
}

/* ================= التخطيطات (التراكيب) ================= */
const LAYOUTS = [];
const L = o => LAYOUTS.push(o);
const SL = {
  t1: 'العنوان', t2: 'السطر تحت', t3: 'سطر صغير فوق', t4: 'العناصر (افصل بـ ·)',
  t5: 'الزر / الدعوة', t6: 'الرقم', t7: 'الاقتباس', t8: 'الاسم', t9: 'الصفة', ta: 'السعر', tb: 'تفصيلة',
};
const itemsOf = s => String(s || '').split(/[·|]/).map(x => x.trim()).filter(Boolean);

/* 1 */ L({ id: 'c-center', name: 'عنوان في النص', cat: 'إنترو', asp: '16:9', use: ['t3', 't1', 't2'], ar: 'كلمة صغيرة فوق، عنوان في النص، سطر تحت', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H), cx = W / 2;
  bg(ctx, W, H, T, 'vgrad');
  const e = M.ent;
  kick(ctx, o.t3, cx, H * .3, T, { align: 'center', alpha: M.st(0) });
  const s = headline(ctx, o.t1, cx, H * .5, W * .8, U * .16, T, { alpha: M.st(1) });
  rule(ctx, cx - W * .1 * M.st(1), H * .5 + s * .62, cx + W * .1 * M.st(1), T, { alpha: .5 * e });
  tx(ctx, o.t2, cx, H * .5 + s * .95, { size: U * .032, weight: T.bw, color: T.dim, align: 'center', alpha: M.st(2) });
  ctx.fillStyle = T.acc; ctx.globalAlpha = .9 * e; ctx.fillRect(cx - U * .012, H * .18, U * .024, U * .024); ctx.globalAlpha = 1;
} });

/* 2 */ L({ id: 'c-start', name: 'بداية السطر', cat: 'إنترو', asp: '16:9', use: ['t1', 't2', 't3'], ar: 'عنوان محاذي لليمين مع خط بيطول', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H), x = W * .9;
  bg(ctx, W, H, T, 'glow');
  ctx.fillStyle = T.acc; ctx.globalAlpha = .9 * M.ent;
  ctx.fillRect(x - W * .004, H * .3, W * .004 * M.ent, H * .3 * M.ent); ctx.globalAlpha = 1;
  kick(ctx, o.t3, x - W * .03, H * .32, T, { alpha: M.st(0) });
  const s = headline(ctx, o.t1, x - W * .03, H * .46, W * .74, U * .15, T, { align: 'right', alpha: M.st(1) });
  tx(ctx, o.t2, x - W * .03, H * .46 + s * .85, { size: U * .034, weight: T.bw, color: T.dim, align: 'right', alpha: M.st(2) });
  ctx.fillStyle = hexA(T.ink, .06); ctx.fillRect(0, H * .86, W, H * .14);
} });

/* 3 */ L({ id: 'c-mega', name: 'حجم ضخم', cat: 'إنترو', asp: '16:9', use: ['t1', 't2'], ar: 'عنوان مالئ الشاشة بحجم ضخم', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H);
  bg(ctx, W, H, T, 'solid');
  const lines = wrap(ctx, o.t1, W * .88, U * .26, T.hw, T.font);
  const size = U * .26 / Math.max(1, lines.length * .62);
  const lh = size * 1.02, top = H / 2 - (lines.length - 1) * lh / 2;
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
  lines.forEach((ln, i) => {
    const q = M.st(i);
    ctx.save(); ctx.globalAlpha = q;
    ctx.translate(0, (1 - q) * size * .4);
    tx(ctx, ln, W / 2, top + i * lh, { size, weight: T.hw, color: i === lines.length - 1 ? T.acc : T.ink, align: 'center', spacing: T.track });
    ctx.restore();
  });
  ctx.restore();
  tx(ctx, o.t2, W * .06, H * .9, { size: U * .03, weight: T.bw, color: T.dim, align: 'left', alpha: M.st(lines.length) });
  ctx.fillStyle = T.acc2; ctx.globalAlpha = .9 * M.st(0); ctx.fillRect(W * .06, H * .12, U * .05, Math.max(2, U * .006)); ctx.globalAlpha = 1;
} });

/* 4 */ L({ id: 'c-outline', name: 'حروف مفرغة', cat: 'إنترو', asp: '16:9', use: ['t1', 't2', 't3'], ar: 'عنوان مفرغ فوق دايرة ملونة', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H), cx = W / 2, cy = H * .5;
  bg(ctx, W, H, T, 'glow2');
  const r = U * .3 * ease.out(M.ent);
  ctx.save(); ctx.globalAlpha = .18 * M.ent; ctx.fillStyle = T.acc;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill(); ctx.restore();
  ctx.save(); ctx.globalAlpha = .5 * M.ent; ctx.strokeStyle = T.acc; ctx.lineWidth = Math.max(1, U * .002);
  ctx.beginPath(); ctx.arc(cx, cy, r * 1.12, 0, 7); ctx.stroke(); ctx.restore();
  const s = fitText(ctx, o.t1, W * .8, U * .19, T.hw, T.font);
  ctx.save(); ctx.globalAlpha = M.st(1);
  tx(ctx, o.t1, cx, cy, { size: s, weight: T.hw, color: T.ink, stroke: Math.max(1.5, s * .022), strokeColor: T.ink, align: 'center' });
  ctx.restore();
  kick(ctx, o.t3, cx, H * .24, T, { align: 'center', alpha: M.st(0) });
  tx(ctx, o.t2, cx, H * .72, { size: U * .032, weight: T.bw, color: T.dim, align: 'center', alpha: M.st(2) });
} });

/* 5 */ L({ id: 'c-letterbox', name: 'شرايط سينما', cat: 'إنترو', asp: '16:9', use: ['t1', 't2'], ar: 'شرايط سودا وعنوان سيريف في النص', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H);
  bg(ctx, W, H, T, 'vgrad');
  const bar = H * .12 * ease.out(M.ent);
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, bar); ctx.fillRect(0, H - bar, W, bar);
  const s = fitText(ctx, o.t1, W * .78, U * .13, 500, SERIF);
  tx(ctx, o.t1, W / 2, H * .48, { size: s, weight: 500, color: T.ink, align: 'center', spacing: 8, font: SERIF, alpha: M.st(0) });
  rule(ctx, W / 2 - W * .07 * M.st(1), H * .48 + s * .62, W / 2 + W * .07 * M.st(1), T, { color: T.acc, alpha: .9 });
  tx(ctx, o.t2, W / 2, H * .48 + s * .95, { size: U * .026, weight: 400, color: T.dim, align: 'center', spacing: 6, alpha: M.st(2) });
  vignette(ctx, W, H, .55);
} });

/* 6 */ L({ id: 'c-band', name: 'شريط عريض', cat: 'إنترو', asp: '16:9', use: ['t1', 't2', 't3'], ar: 'شريط لون عريض والعنوان جواه', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H);
  bg(ctx, W, H, T, 'solid');
  const bh = H * .26, y = H * .44;
  const w = W * ease.expo(M.ent);
  ctx.fillStyle = T.acc; ctx.fillRect(W - w, y, w, bh);
  const s = fitText(ctx, o.t1, W * .8, bh * .58, T.hw, T.font);
  tx(ctx, o.t1, W / 2, y + bh / 2, { size: s, weight: T.hw, color: T.dark ? T.bg : '#fff', align: 'center', alpha: clamp((M.ent - .35) / .65) });
  kick(ctx, o.t3, W * .9, H * .34, T, { alpha: M.st(0) });
  tx(ctx, o.t2, W * .9, H * .78, { size: U * .03, weight: T.bw, color: T.dim, align: 'right', alpha: M.st(2) });
  for (let i = 0; i < 4; i++) { ctx.fillStyle = hexA(T.ink, .1); ctx.fillRect(W * .9 - i * U * .02, H * .16, U * .012, U * .012); }
} });

/* 7 */ L({ id: 'c-rings', name: 'حلقات', cat: 'إنترو', asp: '16:9', use: ['t1', 't2'], ar: 'حلقات بتتوسّع حوالين الاسم', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H), cx = W / 2, cy = H / 2;
  bg(ctx, W, H, T, 'solid');
  for (let i = 0; i < 6; i++) {
    const q = clamp(M.ent * 1.6 - i * .13);
    ctx.strokeStyle = i % 2 ? T.acc2 : T.acc; ctx.globalAlpha = .4 * (1 - q);
    ctx.lineWidth = Math.max(1, U * .003);
    ctx.beginPath(); ctx.arc(cx, cy, U * .06 + q * U * .5, 0, 7); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  const s = fitText(ctx, o.t1, W * .74, U * .17, T.hw, T.font);
  tx(ctx, o.t1, cx, cy, { size: s, weight: T.hw, color: T.ink, align: 'center', alpha: M.st(0) });
  tx(ctx, o.t2, cx, cy + s * .78, { size: U * .03, weight: T.bw, color: T.acc, align: 'center', spacing: 4, alpha: M.st(1) });
} });

/* 8 */ L({ id: 'c-dots', name: 'حقل نقط', cat: 'إنترو', asp: '16:9', use: ['t1', 't2'], ar: 'نقط بتلمع ورا العنوان', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H);
  bg(ctx, W, H, T, 'solid');
  dotsField(ctx, W, H, T, p * .8 + .2, { alpha: .7 });
  ctx.fillStyle = hexA(T.bg, .78); ctx.fillRect(W * .1, H * .3, W * .8, H * .4);
  const s = fitText(ctx, o.t1, W * .7, U * .15, T.hw, T.font);
  tx(ctx, o.t1, W / 2, H * .47, { size: s, weight: T.hw, color: T.ink, align: 'center', alpha: M.st(0) });
  rule(ctx, W * .3, H * .47 + s * .62, W * .7, T, { color: T.acc, alpha: .8 * M.st(1) });
  tx(ctx, o.t2, W / 2, H * .47 + s * .95, { size: U * .03, weight: T.bw, color: T.dim, align: 'center', alpha: M.st(2) });
} });

/* 9 */ L({ id: 'c-mirror', name: 'سطرين متعاكسين', cat: 'إنترو', asp: '16:9', use: ['t1', 't2'], ar: 'سطر مليان وسطر مفرغ تحته', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H);
  bg(ctx, W, H, T, 'diag');
  const words = String(o.t1).split(/\s+/);
  const a = words.slice(0, Math.ceil(words.length / 2)).join(' ') || o.t1;
  const b = words.slice(Math.ceil(words.length / 2)).join(' ') || o.t2;
  const s1 = fitText(ctx, a, W * .82, U * .2, T.hw, T.font);
  tx(ctx, a, W / 2, H * .4, { size: s1, weight: T.hw, color: T.ink, align: 'center', alpha: M.st(0) });
  const s2 = fitText(ctx, b, W * .82, U * .2, T.hw, T.font);
  tx(ctx, b, W / 2, H * .4 + s1 * .92, { size: s2, weight: T.hw, color: T.acc, stroke: Math.max(1.4, s2 * .02), strokeColor: T.acc, align: 'center', alpha: M.st(1) });
  ctx.fillStyle = hexA(T.ink, .12); ctx.fillRect(W * .1, H * .82, W * .8, Math.max(1, U * .002));
  tx(ctx, o.t2, W / 2, H * .88, { size: U * .026, weight: T.bw, color: T.dim, align: 'center', alpha: M.st(2) });
} });

/* 10 */ L({ id: 'c-corner', name: 'أقواس الزوايا', cat: 'إنترو', asp: '16:9', use: ['t1', 't3', 't2'], ar: 'إطار بأقواس في الأركان وعنوان تحت', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H), m = W * .07;
  bg(ctx, W, H, T, 'vgrad');
  brackets(ctx, m, H * .12, W - m * 2, H * .76, Math.min(W, H) * .09, hexA(T.acc, .8 * M.ent), Math.max(2, U * .004));
  kick(ctx, o.t3, W - m * 1.4, H * .24, T, { alpha: M.st(0) });
  const s = headline(ctx, o.t1, W - m * 1.4, H * .62, W - m * 2.6, U * .16, T, { align: 'right', alpha: M.st(1) });
  tx(ctx, o.t2, W - m * 1.4, H * .62 + s * .8, { size: U * .03, weight: T.bw, color: T.dim, align: 'right', alpha: M.st(2) });
} });

/* 11 */ L({ id: 'c-chip', name: 'شيب صغير', cat: 'عناوين', asp: '16:9', use: ['t3', 't1', 't2'], ar: 'لافتة صغيرة فوق عنوان بخط تحته', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H), cx = W / 2;
  bg(ctx, W, H, T, 'solid');
  ctx.save(); ctx.globalAlpha = M.st(0);
  pill(ctx, o.t3, cx, H * .33, T, { fill: hexA(T.acc, .16), color: T.acc, size: U * .028, padX: U * .03, padY: U * .014 });
  ctx.restore();
  const s = headline(ctx, o.t1, cx, H * .5, W * .8, U * .15, T, { alpha: M.st(1) });
  ctx.fillStyle = T.acc; const lw = U * .1 * M.st(1);
  ctx.fillRect(cx - lw / 2, H * .5 + s * .72, lw, Math.max(3, U * .006));
  tx(ctx, o.t2, cx, H * .5 + s * 1.05, { size: U * .032, weight: T.bw, color: T.dim, align: 'center', alpha: M.st(2) });
} });

/* 12 */ L({ id: 'c-split', name: 'نصين متقابلين', cat: 'عناوين', asp: '16:9', use: ['t1', 't2', 't4'], ar: 'نص ملون على اليمين وقايمة على الشمال', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H);
  bg(ctx, W, H, T, 'solid');
  const pw = W * .46 * ease.expo(M.ent);
  ctx.fillStyle = T.acc; ctx.fillRect(W - pw, 0, pw, H);
  const s = fitText(ctx, o.t1, W * .4, U * .12, T.hw, T.font);
  tx(ctx, o.t1, W - W * .06, H * .44, { size: s, weight: T.hw, color: T.dark ? T.bg : '#fff', align: 'right', alpha: clamp((M.ent - .3) / .7) });
  tx(ctx, o.t2, W - W * .06, H * .44 + s * .85, { size: U * .028, weight: T.bw, color: hexA(T.dark ? T.bg : '#ffffff', .7), align: 'right', alpha: clamp((M.ent - .45) / .55) });
  const items = itemsOf(o.t4).slice(0, 4);
  rows(ctx, items, W * .06, H * (.5 - (items.length - 1) * .06), W * .38, T, { gap: U * .12, size: U * .034, acc: T.acc2, alpha: M.st(2) });
} });

/* 13 */ L({ id: 'c-diag', name: 'قصّة مايلة', cat: 'عناوين', asp: '16:9', use: ['t1', 't2'], ar: 'قص مايل بين لونين والعنوان فوق', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H);
  bg(ctx, W, H, T, 'solid');
  const off = (1 - ease.expo(M.ent)) * W * .5;
  ctx.save();
  ctx.fillStyle = T.acc;
  ctx.beginPath(); ctx.moveTo(W, 0); ctx.lineTo(W - W * .62 + off, 0); ctx.lineTo(W - W * .78 + off, H); ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
  ctx.restore();
  const s = fitText(ctx, o.t1, W * .34, U * .11, T.hw, T.font);
  tx(ctx, o.t1, W * .94, H * .46, { size: s, weight: T.hw, color: T.dark ? T.bg : '#fff', align: 'right', alpha: clamp((M.ent - .3) / .7) });
  tx(ctx, o.t2, W * .06, H * .52, { size: U * .036, weight: T.bw, color: T.dim, align: 'left', alpha: M.st(2) });
  ctx.fillStyle = T.acc2; ctx.fillRect(W * .06, H * .58, U * .08 * M.st(2), Math.max(2, U * .004));
} });

/* 14 */ L({ id: 'c-numtitle', name: 'رقم وعنوان', cat: 'عناوين', asp: '16:9', use: ['t6', 't1', 't2'], ar: 'رقم كبير على جنب والعنوان جانبه', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H);
  bg(ctx, W, H, T, 'vgrad');
  const n = ar(o.t6 || '1');
  const ns = U * .42;
  tx(ctx, n, W * .82, H * .5, { size: ns, weight: 800, color: T.acc, align: 'center', alpha: .22 * M.ent });
  tx(ctx, n, W * .82, H * .5, { size: ns * .42, weight: 800, color: T.acc, align: 'center', alpha: M.st(0) });
  ctx.fillStyle = hexA(T.ink, .14); ctx.fillRect(W * .42, H * .22, Math.max(1, U * .002), H * .56 * M.ent);
  const s = headline(ctx, o.t1, W * .38, H * .44, W * .3, U * .1, T, { align: 'right', alpha: M.st(1) });
  tx(ctx, o.t2, W * .38, H * .44 + s * .9, { size: U * .03, weight: T.bw, color: T.dim, align: 'right', alpha: M.st(2) });
} });

/* 15 */ L({ id: 'c-vbar', name: 'عمود جانبي', cat: 'عناوين', asp: '16:9', use: ['t1', 't2', 't3'], ar: 'عمود لون على يمين العنوان', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H);
  bg(ctx, W, H, T, 'bands');
  const x = W * .84;
  ctx.fillStyle = T.acc; ctx.fillRect(x, H * .22, U * .018, H * .5 * M.ent);
  kick(ctx, o.t3, x - U * .05, H * .24, T, { alpha: M.st(0) });
  const s = headline(ctx, o.t1, x - U * .05, H * .44, W * .66, U * .14, T, { align: 'right', alpha: M.st(1) });
  tx(ctx, o.t2, x - U * .05, H * .44 + s * .9, { size: U * .032, weight: T.bw, color: T.dim, align: 'right', alpha: M.st(2) });
} });

/* 16 */ L({ id: 'c-glowtitle', name: 'هالة', cat: 'عناوين', asp: '16:9', use: ['t1', 't2'], ar: 'عنوان كبير بهالة لون وراه', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H), cx = W / 2;
  bg(ctx, W, H, T, 'solid');
  const r = U * (.5 + .06 * Math.sin(p * 3));
  ctx.fillStyle = radial(ctx, W, H, cx, H * .5, r, hexA(T.acc, .3), 'rgba(0,0,0,0)');
  ctx.fillRect(0, 0, W, H);
  const s = fitText(ctx, o.t1, W * .84, U * .18, T.hw, T.font);
  tx(ctx, o.t1, cx, H * .5, { size: s, weight: T.hw, color: T.ink, align: 'center', glow: 30, alpha: M.st(0) });
  tx(ctx, o.t2, cx, H * .5 + s * .82, { size: U * .03, weight: T.bw, color: T.acc, align: 'center', spacing: 5, alpha: M.st(1) });
} });

/* 17 */ L({ id: 'c-tape', name: 'شرايط مايلة', cat: 'عناوين', asp: '16:9', use: ['t1', 't2'], ar: 'شريطين مايلين والعنوان بينهم', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H);
  bg(ctx, W, H, T, 'solid');
  const s = fitText(ctx, o.t1, W * .7, U * .13, T.hw, T.font);
  [[-.06, T.acc, o.t1], [.06, T.acc2, o.t2]].forEach(([rot, c, str], i) => {
    ctx.save();
    ctx.translate(W / 2, H * (.44 + i * .16));
    ctx.rotate(rot);
    const q = M.st(i);
    ctx.globalAlpha = q; ctx.fillStyle = i ? hexA(c, .16) : c;
    ctx.fillRect(-W * .6 * q, -s * .42, W * 1.2 * q, s * .84);
    tx(ctx, str, 0, 0, { size: i ? s * .34 : s * .8, weight: i ? T.bw : T.hw, color: i ? c : (T.dark ? T.bg : '#fff'), align: 'center' });
    ctx.restore();
  });
} });

/* 18 */ L({ id: 'c-bigletter', name: 'حرف كبير', cat: 'عناوين', asp: '16:9', use: ['t1', 't2'], ar: 'أول حرف كخلفية كبيرة والعنوان فوقها', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H);
  bg(ctx, W, H, T, 'vgrad');
  const ch = String(o.t1).trim()[0] || 'و';
  ctx.save(); ctx.globalAlpha = .12 * M.ent;
  tx(ctx, ch, W * .24, H * .56, { size: U * .95, weight: 800, color: T.acc, align: 'center' });
  ctx.restore();
  const s = headline(ctx, o.t1, W * .9, H * .5, W * .6, U * .13, T, { align: 'right', alpha: M.st(0) });
  tx(ctx, o.t2, W * .9, H * .5 + s * .95, { size: U * .03, weight: T.bw, color: T.dim, align: 'right', alpha: M.st(1) });
} });

/* 19 */ L({ id: 'o-cta', name: 'دعوة للفولو', cat: 'أوترو', asp: '16:9', use: ['t1', 't2', 't5'], ar: 'بطاقة فيها دعوة وزرار', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H), cx = W / 2;
  bg(ctx, W, H, T, 'glow');
  const cw = W * .62, chh = H * .48;
  panel(ctx, cx - cw / 2, H * .26, cw, chh, T, { fill: hexA(T.ink, .04), stroke: hexA(T.ink, .12), radius: U * .03, alpha: M.st(0) });
  const s = fitText(ctx, o.t1, cw * .8, U * .1, T.hw, T.font);
  tx(ctx, o.t1, cx, H * .26 + chh * .3, { size: s, weight: T.hw, color: T.ink, align: 'center', alpha: M.st(1) });
  tx(ctx, o.t2, cx, H * .26 + chh * .55, { size: U * .028, weight: T.bw, color: T.dim, align: 'center', alpha: M.st(2) });
  ctx.save(); ctx.globalAlpha = M.st(3);
  pill(ctx, o.t5, cx, H * .26 + chh * .8, T, { fill: T.acc, color: T.dark ? T.bg : '#fff', size: U * .032, padX: U * .05, padY: U * .022 });
  ctx.restore();
} });

/* 20 */ L({ id: 'o-logoend', name: 'نهاية باللوجو', cat: 'أوترو', asp: '16:9', use: ['t1', 't2', 't9'], ar: 'حرف في دايرة واسم وحساب', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H), cx = W / 2;
  bg(ctx, W, H, T, 'solid');
  const r = U * .1 * ease.back(M.ent);
  monogram(ctx, cx, H * .38, r, String(o.t1).trim()[0] || 'و', T, { fill: T.acc, color: T.dark ? T.bg : '#fff', alpha: M.st(0) });
  tx(ctx, o.t1, cx, H * .38 + r * 1.9, { size: fitText(ctx, o.t1, W * .6, U * .1), weight: T.hw, color: T.ink, align: 'center', alpha: M.st(1) });
  tx(ctx, o.t2, cx, H * .38 + r * 1.9 + U * .09, { size: U * .026, weight: T.bw, color: T.dim, align: 'center', spacing: 3, alpha: M.st(2) });
  rule(ctx, cx - W * .06, H * .38 + r * 1.9 + U * .15, cx + W * .06, T, { color: T.acc, alpha: .7 * M.st(3) });
  tx(ctx, o.t9, cx, H * .38 + r * 1.9 + U * .19, { size: U * .024, weight: T.bw, color: T.acc, align: 'center', alpha: M.st(3) });
} });

/* 21 */ L({ id: 'o-next', name: 'الحلقة الجاية', cat: 'أوترو', asp: '16:9', use: ['t3', 't1', 't2'], ar: 'بطاقة بترشّح الفيديو اللي بعده', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H);
  bg(ctx, W, H, T, 'vgrad');
  kick(ctx, o.t3, W * .9, H * .24, T, { alpha: M.st(0) });
  const s = headline(ctx, o.t1, W * .9, H * .42, W * .6, U * .11, T, { align: 'right', alpha: M.st(1) });
  tx(ctx, o.t2, W * .9, H * .42 + s * .9, { size: U * .028, weight: T.bw, color: T.dim, align: 'right', alpha: M.st(2) });
  const bx = W * .1, by = H * .66, bw = W * .34, bh = H * .2;
  panel(ctx, bx, by, bw, bh, T, { fill: hexA(T.ink, .05), stroke: hexA(T.ink, .14), radius: U * .02, alpha: M.st(2) });
  ctx.save(); ctx.globalAlpha = M.st(3) * .9; ctx.fillStyle = T.acc;
  ctx.beginPath(); ctx.moveTo(bx + bw * .5 - U * .02, by + bh * .3); ctx.lineTo(bx + bw * .5 + U * .03, by + bh * .5); ctx.lineTo(bx + bw * .5 - U * .02, by + bh * .7); ctx.closePath(); ctx.fill(); ctx.restore();
  tx(ctx, 'التالي', bx + bw / 2, by + bh * .85, { size: U * .024, weight: 700, color: T.dim, align: 'center', alpha: M.st(3) });
} });

/* 22 */ L({ id: 'o-contact', name: 'بيانات التواصل', cat: 'أوترو', asp: '16:9', use: ['t1', 't4'], ar: 'سطور تواصل بعلامات', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H);
  bg(ctx, W, H, T, 'solid');
  const s = headline(ctx, o.t1, W / 2, H * .3, W * .7, U * .1, T, { align: 'center', alpha: M.st(0) });
  rule(ctx, W * .3, H * .3 + s * .7, W * .7, T, { color: T.acc, alpha: .8 * M.st(1) });
  const items = itemsOf(o.t4).slice(0, 3);
  items.forEach((it, i) => {
    const y = H * .52 + i * U * .1;
    const a = M.st(i + 1);
    ctx.save(); ctx.globalAlpha = a;
    ctx.fillStyle = hexA(T.acc, .18); ctx.beginPath(); ctx.arc(W * .34, y, U * .022, 0, 7); ctx.fill();
    ctx.fillStyle = T.acc; ctx.beginPath(); ctx.arc(W * .34, y, U * .009, 0, 7); ctx.fill();
    tx(ctx, it, W * .62, y, { size: U * .034, weight: T.bw, color: T.ink, align: 'right' });
    ctx.restore();
  });
} });

/* 23 */ L({ id: 'o-thanks', name: 'شكرًا', cat: 'أوترو', asp: '16:9', use: ['t1', 't2'], ar: 'شكرًا كبيرة بخط سيريف وسطر تحت', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H), cx = W / 2;
  bg(ctx, W, H, T, 'vgrad');
  const s = fitText(ctx, o.t1, W * .8, U * .22, 500, SERIF);
  tx(ctx, o.t1, cx, H * .46, { size: s, weight: 500, color: T.ink, align: 'center', font: SERIF, spacing: 4, alpha: M.st(0) });
  rule(ctx, cx - W * .12 * M.st(1), H * .46 + s * .62, cx + W * .12 * M.st(1), T, { color: T.acc, alpha: .9 });
  tx(ctx, o.t2, cx, H * .46 + s * .95, { size: U * .028, weight: 400, color: T.dim, align: 'center', alpha: M.st(2) });
} });

/* 24 */ L({ id: 'c-kickertitle', name: 'كيكر وتحته عنوان', cat: 'عناوين', asp: '16:9', use: ['t3', 't1', 't4'], ar: 'كلمة صغيرة وخط وفاصل وقايمة تحت', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H), x = W * .08;
  bg(ctx, W, H, T, 'glow');
  kick(ctx, o.t3, W - x, H * .24, T, { size: U * .026, alpha: M.st(0) });
  const s = headline(ctx, o.t1, W - x, H * .4, W * .8, U * .14, T, { align: 'right', alpha: M.st(1) });
  ctx.fillStyle = T.acc; ctx.fillRect(W - x - W * .2 * M.st(2), H * .4 + s * .78, W * .2 * M.st(2), Math.max(3, U * .005));
  const items = itemsOf(o.t4).slice(0, 3).join('  ·  ');
  tx(ctx, items, W - x, H * .4 + s * 1.2, { size: U * .028, weight: T.bw, color: T.dim, align: 'right', alpha: M.st(3) });
} });

/* 25 */ L({ id: 'c-badge-num', name: 'لافتة رقم', cat: 'عناوين', asp: '1:1', use: ['t6', 't1', 't2'], ar: 'رقم في مربع ملون والعنوان تحته', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H), cx = W / 2;
  bg(ctx, W, H, T, 'vgrad');
  const s = U * .12, bw = s * 1.5;
  ctx.save(); ctx.globalAlpha = M.st(0); ctx.fillStyle = T.acc;
  rr(ctx, cx - bw / 2, H * .26, bw, bw, U * .03); ctx.fill();
  tx(ctx, ar(o.t6 || '1'), cx, H * .26 + bw / 2, { size: s * .8, weight: 800, color: T.dark ? T.bg : '#fff' });
  ctx.restore();
  const ts = fitText(ctx, o.t1, W * .8, U * .11, T.hw, T.font);
  tx(ctx, o.t1, cx, H * .58, { size: ts, weight: T.hw, color: T.ink, align: 'center', alpha: M.st(1) });
  tx(ctx, o.t2, cx, H * .58 + ts * .85, { size: U * .036, weight: T.bw, color: T.dim, align: 'center', alpha: M.st(2) });
} });

/* 26 */ L({ id: 'c-offset', name: 'متعامد', cat: 'عناوين', asp: '16:9', use: ['t1', 't2', 't3'], ar: 'عنوان على اليمين وسطر بعيد على الشمال', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H);
  bg(ctx, W, H, T, 'solid');
  kick(ctx, o.t3, W * .92, H * .2, T, { alpha: M.st(0) });
  const s = headline(ctx, o.t1, W * .92, H * .38, W * .74, U * .15, T, { align: 'right', alpha: M.st(1) });
  tx(ctx, o.t2, W * .08, H * .8, { size: U * .036, weight: T.bw, color: T.acc, align: 'left', alpha: M.st(2) });
  ctx.strokeStyle = hexA(T.ink, .18); ctx.lineWidth = Math.max(1, U * .002);
  ctx.beginPath(); ctx.moveTo(W * .92, H * .38 + s * .72); ctx.lineTo(W * .08, H * .38 + s * .72); ctx.stroke();
} });

/* 27 */ L({ id: 'v-hook', name: 'هوك ريلز', cat: 'ريلز', asp: '9:16', use: ['t1', 't2', 't3'], ar: 'جملة قوية فوق وشريط تقدم', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H), pad = W * .08;
  bg(ctx, W, H, T, 'glow');
  ctx.fillStyle = hexA(T.ink, .14); ctx.fillRect(pad, pad * .6, W - pad * 2, Math.max(2, H * .004));
  ctx.fillStyle = T.acc; ctx.fillRect(pad, pad * .6, (W - pad * 2) * clamp(p * 1.05), Math.max(2, H * .004));
  kick(ctx, o.t3, W - pad, H * .16, T, { alpha: M.st(0) });
  const lines = wrap(ctx, o.t1, W - pad * 2, U * .14, T.hw, T.font);
  const size = U * .14;
  lines.forEach((ln, i) => {
    tx(ctx, ln, W - pad, H * .4 + i * size * 1.05, { size, weight: T.hw, color: i === lines.length - 1 ? T.acc : T.ink, align: 'right', alpha: M.st(i + 1) });
  });
  tx(ctx, o.t2, W - pad, H * .84, { size: U * .045, weight: T.bw, color: T.dim, align: 'right', alpha: M.st(4) });
} });

/* 28 */ L({ id: 'v-poll', name: 'تصويت', cat: 'ستوري', asp: '9:16', use: ['t1', 't4'], ar: 'بطاقة تصويت بخيارين ونسب', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H), cx = W / 2, pad = W * .07;
  bg(ctx, W, H, T, 'vgrad');
  const s = fitText(ctx, o.t1, W - pad * 2, U * .1, T.hw, T.font);
  tx(ctx, o.t1, cx, H * .26, { size: s, weight: T.hw, color: T.ink, align: 'center', alpha: M.st(0) });
  const items = itemsOf(o.t4).slice(0, 2);
  const bw = W - pad * 2, bh = H * .1;
  items.forEach((it, i) => {
    const y = H * .42 + i * (bh + H * .04), a = M.st(i + 1);
    ctx.save(); ctx.globalAlpha = a;
    ctx.fillStyle = hexA(T.ink, .06); rr(ctx, pad, y, bw, bh, bh / 2); ctx.fill();
    const frac = i === 0 ? .62 : .38;
    ctx.fillStyle = hexA(i ? T.acc2 : T.acc, .85); rr(ctx, pad, y, bw * frac * clamp(M.st(i + 2)), bh, bh / 2); ctx.fill();
    tx(ctx, it, W - pad * 1.4, y + bh / 2, { size: U * .038, weight: 700, color: T.ink, align: 'right' });
    tx(ctx, ar(Math.round(frac * 100)) + '٪', pad * 1.6, y + bh / 2, { size: U * .034, weight: 700, color: T.ink, align: 'left' });
    ctx.restore();
  });
} });

/* 29 */ L({ id: 'v-steps', name: 'خطوات', cat: 'ريلز', asp: '9:16', use: ['t1', 't4'], ar: '٣ خطوات مرقّمة تحت بعض', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H), pad = W * .09;
  bg(ctx, W, H, T, 'solid');
  const s = fitText(ctx, o.t1, W - pad * 2, U * .09, T.hw, T.font);
  tx(ctx, o.t1, W - pad, H * .2, { size: s, weight: T.hw, color: T.ink, align: 'right', alpha: M.st(0) });
  ctx.fillStyle = T.acc; ctx.fillRect(W - pad - W * .16 * M.st(0), H * .2 + s * .7, W * .16 * M.st(0), Math.max(3, U * .005));
  const items = itemsOf(o.t4).slice(0, 4);
  items.forEach((it, i) => {
    const y = H * .36 + i * H * .14, a = M.st(i + 1);
    ctx.save(); ctx.globalAlpha = a;
    ctx.strokeStyle = hexA(T.acc, .7); ctx.lineWidth = Math.max(2, U * .004);
    ctx.beginPath(); ctx.arc(W - pad - U * .05, y, U * .05, 0, 7); ctx.stroke();
    tx(ctx, ar(i + 1), W - pad - U * .05, y, { size: U * .045, weight: 800, color: T.acc, align: 'center' });
    tx(ctx, it, W - pad - U * .13, y, { size: U * .042, weight: T.bw, color: T.ink, align: 'right' });
    ctx.restore();
  });
} });

/* 30 */ L({ id: 'v-karaoke', name: 'كاريوكي', cat: 'كابشن', asp: '9:16', use: ['t1'], ar: 'الكلام بيظهر كلمة كلمة', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H);
  bg(ctx, W, H, T, 'vgrad');
  const words = String(o.t1).trim().split(/\s+/).filter(Boolean);
  const size = U * .085;
  ctx.font = `800 ${size}px ${T.font}`;
  const gaps = size * .3;
  const widths = words.map(w => ctx.measureText(w).width);
  const total = widths.reduce((a, b) => a + b, 0) + gaps * (words.length - 1);
  let x = W / 2 + total / 2;
  const idx = Math.min(words.length - 1, Math.floor(p * words.length * 1.06));
  words.forEach((w, i) => {
    const ww = widths[i];
    const cur = i === idx;
    tx(ctx, w, x - ww / 2, H * .55, { size, weight: 800, color: cur ? T.acc : T.ink, align: 'center', alpha: i <= idx ? (cur ? 1 : .55) : .12 });
    x -= ww + gaps;
  });
  ctx.fillStyle = hexA(T.ink, .12); ctx.fillRect(W * .12, H * .66, W * .76, Math.max(3, U * .006));
  ctx.fillStyle = T.acc; ctx.fillRect(W * .12, H * .66, W * .76 * clamp(p * 1.06), Math.max(3, U * .006));
} });

/* 31 */ L({ id: 'v-sticker', name: 'ستيكر مايل', cat: 'ستوري', asp: '9:16', use: ['t1', 't2'], ar: 'لافتة مايلة بحواف سميكة', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H), cx = W / 2;
  bg(ctx, W, H, T, 'glow2');
  const q = ease.back(M.ent);
  ctx.save();
  ctx.translate(cx, H * .45); ctx.rotate(-.07); ctx.scale(q, q);
  ctx.fillStyle = T.acc; rr(ctx, -W * .36, -U * .13, W * .72, U * .26, U * .03); ctx.fill();
  ctx.strokeStyle = T.dark ? T.bg : '#fff'; ctx.lineWidth = Math.max(3, U * .008);
  rr(ctx, -W * .36 + U * .015, -U * .13 + U * .015, W * .72 - U * .03, U * .26 - U * .03, U * .025); ctx.stroke();
  const s = fitText(ctx, o.t1, W * .6, U * .09, T.hw, T.font);
  tx(ctx, o.t1, 0, 0, { size: s, weight: T.hw, color: T.dark ? T.bg : '#fff', align: 'center' });
  ctx.restore();
  tx(ctx, o.t2, cx, H * .68, { size: U * .045, weight: T.bw, color: T.dim, align: 'center', alpha: M.st(1) });
} });

/* 32 */ L({ id: 'v-swipe', name: 'اسحب لفوق', cat: 'ستوري', asp: '9:16', use: ['t1', 't5'], ar: 'سهم لفوق ودعوة للسحب', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H), cx = W / 2;
  bg(ctx, W, H, T, 'vgrad');
  const s = fitText(ctx, o.t1, W * .8, U * .11, T.hw, T.font);
  tx(ctx, o.t1, cx, H * .38, { size: s, weight: T.hw, color: T.ink, align: 'center', alpha: M.st(0) });
  const bob = Math.sin(p * Math.PI * 4) * U * .012;
  arrowDown(ctx, cx, H * .58 + bob, U * .12, T.acc, M.st(1));
  tx(ctx, o.t5, cx, H * .78, { size: U * .04, weight: 700, color: T.acc, align: 'center', alpha: M.st(2) });
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = hexA(T.ink, i === 0 ? .5 : .18);
    ctx.beginPath(); ctx.arc(cx + (i - 1) * U * .04, H * .86, U * .008, 0, 7); ctx.fill();
  }
} });

/* 33 */ L({ id: 'v-side', name: 'عمود جانبي رأسى', cat: 'ريلز', asp: '9:16', use: ['t1', 't2', 't3'], ar: 'كلمة على الجنب وعنوان كبير', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H);
  bg(ctx, W, H, T, 'duo');
  ctx.save();
  ctx.translate(W * .1, H * .5); ctx.rotate(-Math.PI / 2);
  tx(ctx, o.t3, 0, 0, { size: U * .03, weight: T.bw, color: T.acc, align: 'center', spacing: 8, alpha: M.st(0) });
  ctx.restore();
  const lines = wrap(ctx, o.t1, W * .74, U * .12, T.hw, T.font);
  lines.forEach((ln, i) => tx(ctx, ln, W * .92, H * .4 + i * U * .13, { size: U * .12, weight: T.hw, color: T.ink, align: 'right', alpha: M.st(i + 1) }));
  tx(ctx, o.t2, W * .92, H * .4 + lines.length * U * .13 + U * .06, { size: U * .038, weight: T.bw, color: T.dim, align: 'right', alpha: M.st(4) });
} });

/* 34 */ L({ id: 'v-list', name: 'قايمة طويلة', cat: 'ريلز', asp: '9:16', use: ['t1', 't4'], ar: 'قايمة بنود بفواصل رفيعة', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H), pad = W * .09;
  bg(ctx, W, H, T, 'solid');
  const s = fitText(ctx, o.t1, W - pad * 2, U * .085, T.hw, T.font);
  tx(ctx, o.t1, W - pad, H * .18, { size: s, weight: T.hw, color: T.ink, align: 'right', alpha: M.st(0) });
  const items = itemsOf(o.t4).slice(0, 5);
  items.forEach((it, i) => {
    const y = H * .32 + i * H * .12, a = M.st(i + 1);
    ctx.save(); ctx.globalAlpha = a;
    tx(ctx, it, W - pad - U * .06, y, { size: U * .042, weight: T.bw, color: T.ink, align: 'right' });
    ctx.fillStyle = T.acc; ctx.fillRect(W - pad - U * .035, y - U * .012, U * .024, U * .024);
    ctx.fillStyle = hexA(T.ink, .12); ctx.fillRect(pad, y + H * .045, W - pad * 2, Math.max(1, U * .002));
    ctx.restore();
  });
} });

/* 35 */ L({ id: 'y-thumbbold', name: 'ثامبنيل جسور', cat: 'ثامبنيل', asp: '16:9', use: ['t1', 't3'], ar: 'عنوان ثقيل مع بلوك لون', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H);
  bg(ctx, W, H, T, 'solid');
  const q = ease.expo(M.ent);
  ctx.fillStyle = T.acc; ctx.fillRect(W - W * .34 * q, 0, W * .34 * q, H);
  const lines = wrap(ctx, o.t1, W * .58, U * .15, T.hw, T.font);
  lines.slice(0, 3).forEach((ln, i) => {
    tx(ctx, ln, W * .08, H * (.34 + i * .19), { size: U * .15, weight: T.hw, color: T.ink, align: 'left', alpha: M.st(i) });
  });
  ctx.save(); ctx.globalAlpha = clamp((M.ent - .3) / .7);
  ctx.fillStyle = T.dark ? T.bg : '#fff';
  const bs = fitText(ctx, o.t3, W * .28, U * .07, 800, T.font);
  tx(ctx, o.t3, W * .83, H * .5, { size: bs, weight: 800, color: T.dark ? T.bg : '#fff', align: 'center' });
  ctx.restore();
} });

/* 36 */ L({ id: 'y-arrow', name: 'ثامبنيل سهم', cat: 'ثامبنيل', asp: '16:9', use: ['t1', 't2'], ar: 'عنوان وسهم عريض على جنب', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H);
  bg(ctx, W, H, T, 'glow');
  const s = fitText(ctx, o.t1, W * .56, U * .14, T.hw, T.font);
  tx(ctx, o.t1, W * .94, H * .4, { size: s, weight: T.hw, color: T.ink, align: 'right', alpha: M.st(0) });
  ctx.save(); ctx.globalAlpha = M.st(1); ctx.strokeStyle = T.acc; ctx.lineWidth = Math.max(4, U * .012); ctx.lineCap = 'round';
  const ax = W * .2, ay = H * .52, l = U * .18 * ease.out(clamp(M.ent * 1.4));
  ctx.beginPath(); ctx.moveTo(ax, ay - l); ctx.lineTo(ax, ay + l); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ax - U * .06, ay + l * .4); ctx.lineTo(ax, ay + l); ctx.lineTo(ax + U * .06, ay + l * .4); ctx.stroke();
  ctx.restore();
  tx(ctx, o.t2, W * .94, H * .4 + s * .95, { size: U * .034, weight: T.bw, color: T.acc, align: 'right', alpha: M.st(2) });
} });

/* 37 */ L({ id: 'y-split', name: 'ثامبنيل مقسوم', cat: 'ثامبنيل', asp: '16:9', use: ['t1', 't2', 't6'], ar: 'نص لون ونص صورة بلون ورقم', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H);
  bg(ctx, W, H, T, 'solid');
  const q = ease.expo(M.ent);
  ctx.fillStyle = mix(T.bg, T.acc, .22); ctx.fillRect(0, 0, W * .42 * q, H);
  const s = fitText(ctx, o.t1, W * .5, U * .12, T.hw, T.font);
  tx(ctx, o.t1, W * .94, H * .44, { size: s, weight: T.hw, color: T.ink, align: 'right', alpha: M.st(1) });
  tx(ctx, o.t2, W * .94, H * .44 + s * .9, { size: U * .032, weight: T.bw, color: T.acc, align: 'right', alpha: M.st(2) });
  ctx.save(); ctx.globalAlpha = M.st(0); ctx.fillStyle = T.acc;
  ctx.beginPath(); ctx.arc(W * .21, H * .5, U * .14, 0, 7); ctx.fill();
  tx(ctx, ar(o.t6 || '1'), W * .21, H * .5, { size: U * .13, weight: 800, color: T.dark ? T.bg : '#fff', align: 'center' });
  ctx.restore();
} });

/* 38 */ L({ id: 'y-endcard', name: 'كارت نهاية', cat: 'يوتيوب', asp: '16:9', use: ['t1', 't2', 't5'], ar: 'مربعين: فيديو تالي ودعوة', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H);
  bg(ctx, W, H, T, 'vgrad');
  const bw = W * .34, bh = H * .44;
  [[W * .56, o.t1], [W * .1, o.t2]].forEach(([x, label], i) => {
    const a = M.st(i);
    ctx.save(); ctx.globalAlpha = a;
    panel(ctx, x, H * .3, bw, bh, T, { fill: hexA(T.ink, .05), stroke: hexA(T.ink, .16), radius: U * .02 });
    tx(ctx, label, x + bw / 2, H * .3 + bh * .5, { size: fitText(ctx, label, bw * .8, U * .05), weight: T.bw, color: T.ink, align: 'center' });
    tx(ctx, i ? 'اشترك' : 'شوف كمان', x + bw / 2, H * .3 + bh * .82, { size: U * .026, weight: 700, color: T.acc, align: 'center' });
    ctx.restore();
  });
  pill(ctx, o.t5, W / 2, H * .86, T, { fill: T.acc, color: T.dark ? T.bg : '#fff', size: U * .028, padX: U * .04, padY: U * .016, alpha: M.st(2) });
} });

/* 39 */ L({ id: 'q-badge', name: 'دايرة ونص', cat: 'سكوير', asp: '1:1', use: ['t1', 't2', 't3'], ar: 'نص حوالين دايرة في المربع', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H), cx = W / 2, cy = H * .46;
  bg(ctx, W, H, T, 'glow');
  const r = U * .22 * ease.back(M.ent);
  ctx.save(); ctx.globalAlpha = M.st(0); ctx.strokeStyle = T.acc; ctx.lineWidth = Math.max(2, U * .006);
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke();
  tx(ctx, o.t3, cx, cy, { size: U * .06, weight: 800, color: T.acc, align: 'center' });
  ctx.restore();
  const s = fitText(ctx, o.t1, W * .84, U * .1, T.hw, T.font);
  tx(ctx, o.t1, cx, H * .74, { size: s, weight: T.hw, color: T.ink, align: 'center', alpha: M.st(1) });
  tx(ctx, o.t2, cx, H * .74 + s * .8, { size: U * .034, weight: T.bw, color: T.dim, align: 'center', alpha: M.st(2) });
} });

/* 40 */ L({ id: 'q-grid', name: 'أربع مربعات', cat: 'سكوير', asp: '1:1', use: ['t1', 't4'], ar: '٢×٢ بلوكات بعناوين', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H), pad = W * .07, g = U * .03;
  bg(ctx, W, H, T, 'solid');
  const s = fitText(ctx, o.t1, W - pad * 2, U * .075, T.hw, T.font);
  tx(ctx, o.t1, W - pad, H * .14, { size: s, weight: T.hw, color: T.ink, align: 'right', alpha: M.st(0) });
  const items = itemsOf(o.t4).slice(0, 4);
  const cw = (W - pad * 2 - g) / 2, chh = (H * .68 - g) / 2;
  items.forEach((it, i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const x = W - pad - cw - col * (cw + g), y = H * .24 + row * (chh + g);
    const a = M.st(i + 1);
    ctx.save(); ctx.globalAlpha = a;
    ctx.fillStyle = i === 0 ? T.acc : hexA(T.ink, .07);
    rr(ctx, x, y, cw, chh, U * .02); ctx.fill();
    tx(ctx, it, x + cw / 2, y + chh / 2, { size: fitText(ctx, it, cw * .84, U * .05), weight: 700, color: i === 0 ? (T.dark ? T.bg : '#fff') : T.ink, align: 'center' });
    ctx.restore();
  });
} });

/* 41 */ L({ id: 'q-stat', name: 'رقم كبير', cat: 'سكوير', asp: '1:1', use: ['t6', 't1', 't2'], ar: 'إحصائية برقم ضخم وسطر تحت', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H), cx = W / 2;
  bg(ctx, W, H, T, 'bands');
  const n = ar(o.t6 || '90');
  tx(ctx, n, cx, H * .44, { size: U * .38, weight: 800, color: T.acc, align: 'center', alpha: M.st(0), glow: 24 });
  const s = fitText(ctx, o.t1, W * .82, U * .09, T.hw, T.font);
  tx(ctx, o.t1, cx, H * .68, { size: s, weight: T.hw, color: T.ink, align: 'center', alpha: M.st(1) });
  tx(ctx, o.t2, cx, H * .68 + s * .85, { size: U * .034, weight: T.bw, color: T.dim, align: 'center', alpha: M.st(2) });
} });

/* 42 */ L({ id: 'q-quote', name: 'اقتباس مربع', cat: 'اقتباسات', asp: '1:1', use: ['t7', 't8', 't9'], ar: 'اقتباس واسم صاحبه', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H), cx = W / 2;
  bg(ctx, W, H, T, 'vgrad');
  tx(ctx, '”', W * .86, H * .2, { size: U * .3, weight: 700, color: T.acc, align: 'center', alpha: .35 * M.ent, font: SERIF });
  const lines = wrap(ctx, o.t7, W * .78, U * .075, T.bw, T.font);
  lines.slice(0, 4).forEach((ln, i) => {
    tx(ctx, ln, cx, H * (.34 + i * .11), { size: U * .075, weight: T.bw, color: T.ink, align: 'center', alpha: M.st(i) });
  });
  rule(ctx, cx - U * .08, H * .8, cx + U * .08, T, { color: T.acc, alpha: .8 * M.st(4) });
  tx(ctx, o.t8, cx, H * .87, { size: U * .045, weight: 700, color: T.acc, align: 'center', alpha: M.st(4) });
  tx(ctx, o.t9, cx, H * .93, { size: U * .032, weight: T.bw, color: T.dim, align: 'center', alpha: M.st(5) });
} });

/* 43 */ L({ id: 'q-offer', name: 'عرض مربع', cat: 'عروض', asp: '1:1', use: ['t1', 'ta', 't5'], ar: 'عرض بسعر بارز وزر', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H), cx = W / 2;
  bg(ctx, W, H, T, 'glow2');
  const s = fitText(ctx, o.t1, W * .8, U * .085, T.hw, T.font);
  tx(ctx, o.t1, cx, H * .24, { size: s, weight: T.hw, color: T.ink, align: 'center', alpha: M.st(0) });
  const ps = U * .22;
  tx(ctx, o.ta, cx, H * .5, { size: ps, weight: 800, color: T.acc, align: 'center', alpha: M.st(1), glow: 18 });
  pill(ctx, o.t5, cx, H * .76, T, { fill: T.acc, color: T.dark ? T.bg : '#fff', size: U * .04, padX: U * .05, padY: U * .022, alpha: M.st(2) });
} });

/* 44 */ L({ id: 't-marquee', name: 'شريط متحرك', cat: 'نص', asp: '16:9', use: ['t1', 't2'], ar: 'نص بيلف في شريط عريض', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H);
  bg(ctx, W, H, T, 'solid');
  const s = U * .12;
  ctx.save(); ctx.globalAlpha = M.st(0);
  ctx.fillStyle = T.acc; ctx.fillRect(0, H * .38, W, U * .17);
  ctx.fillStyle = mix(T.bg, T.ink, .1); ctx.fillRect(0, H * .38 + U * .17, W, U * .02);
  ctx.restore();
  ctx.font = `800 ${s}px ${T.font}`;
  const word = o.t1 + '   ·   ';
  const tw = ctx.measureText(word).width;
  const off = (p * 2.4 * tw) % tw;
  ctx.save(); ctx.beginPath(); ctx.rect(0, H * .38, W, U * .17); ctx.clip();
  for (let x = W + tw - off; x > -tw; x -= tw) tx(ctx, word, x, H * .38 + U * .085, { size: s, weight: 800, color: T.dark ? T.bg : '#fff', align: 'right' });
  ctx.restore();
  tx(ctx, o.t2, W / 2, H * .74, { size: U * .034, weight: T.bw, color: T.dim, align: 'center', alpha: M.st(1) });
} });

/* 45 */ L({ id: 't-typewriter', name: 'آلة كاتبة', cat: 'نص', asp: '16:9', use: ['t1', 't2'], ar: 'الكلام بيتكتب حرف حرف', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H), x = W * .9;
  bg(ctx, W, H, T, 'vgrad');
  const full = String(o.t1);
  const n = Math.floor(clamp(p * 1.25) * full.length);
  const shown = full.slice(0, n);
  const size = U * .1;
  ctx.font = `700 ${size}px ${T.font}`;
  const lines = wrap(ctx, full, W * .78, size, 700, T.font);
  let left = n, y = H * .42;
  lines.forEach((ln, i) => {
    const part = ln.slice(0, Math.max(0, left));
    left -= ln.length + 1;
    if (part) tx(ctx, part, x, y + i * size * 1.2, { size, weight: 700, color: T.ink, align: 'right' });
  });
  const blink = (p * 3) % 1 < .55 ? 1 : 0;
  const lastLine = lines[Math.min(lines.length - 1, Math.floor((n || 1) / Math.max(1, full.length / lines.length)))];
  if (blink) {
    const wpx = (() => { ctx.font = `700 ${size}px ${T.font}`; return ctx.measureText(lastLine.slice(0, n % Math.max(1, Math.ceil(full.length / lines.length))) || '').width; })();
    ctx.fillStyle = T.acc; ctx.fillRect(x - wpx - size * .1, y + (Math.min(lines.length, Math.ceil(n / Math.max(1, Math.ceil(full.length / lines.length))) - 1)) * size * 1.2 - size * .4, size * .09, size * .8);
  }
  tx(ctx, o.t2, x, H * .78, { size: U * .028, weight: T.bw, color: T.dim, align: 'right', alpha: M.st(1) });
} });

/* 46 */ L({ id: 't-words', name: 'كلمة كلمة', cat: 'نص', asp: '16:9', use: ['t1', 't2'], ar: 'كل كلمة تظهر لوحدها في النص', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H), cx = W / 2;
  bg(ctx, W, H, T, 'solid');
  const words = String(o.t1).split(/\s+/).filter(Boolean);
  const per = Math.max(1, Math.ceil(words.length / 3));
  const idx = Math.min(2, Math.floor(p * 3));
  const chunk = words.slice(idx * per, idx * per + per).join(' ');
  const local = clamp((p * 3) % 1 * 1.4);
  ctx.save(); ctx.globalAlpha = local;
  const s = fitText(ctx, chunk, W * .8, U * .17, T.hw, T.font);
  tx(ctx, chunk, cx, H * .5, { size: s, weight: T.hw, color: idx % 2 ? T.acc : T.ink, align: 'center' });
  ctx.restore();
  tx(ctx, o.t2, cx, H * .78, { size: U * .028, weight: T.bw, color: T.dim, align: 'center', alpha: M.st(1) });
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = hexA(T.ink, i <= idx ? .7 : .18);
    ctx.fillRect(cx + (i - 1) * U * .035, H * .86, U * .022, Math.max(2, U * .004));
  }
} });

/* 47 */ L({ id: 't-pullquote', name: 'اقتباس كبير', cat: 'اقتباسات', asp: '16:9', use: ['t7', 't8', 't9'], ar: 'علامة اقتباس كبيرة ونص واسم', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H), x = W * .9;
  bg(ctx, W, H, T, 'vgrad');
  tx(ctx, '”', W * .12, H * .3, { size: U * .34, weight: 700, color: T.acc, align: 'center', alpha: .4 * M.ent, font: SERIF });
  const lines = wrap(ctx, o.t7, W * .78, U * .115, T.hw, T.font);
  lines.slice(0, 4).forEach((ln, i) => tx(ctx, ln, x, H * (.36 + i * .155), { size: U * .115, weight: T.hw, color: T.ink, align: 'right', alpha: M.st(i) }));
  ctx.fillStyle = T.acc; ctx.fillRect(x - U * .06 * M.st(4), H * .82, U * .06 * M.st(4), Math.max(2, U * .004));
  tx(ctx, o.t8 + ' · ' + o.t9, x, H * .88, { size: U * .03, weight: 700, color: T.acc, align: 'right', alpha: M.st(4) });
} });

/* 48 */ L({ id: 't-subtitle', name: 'ترجمة سفلية', cat: 'كابشن', asp: '16:9', use: ['t1', 't8'], ar: 'شريط ترجمة تحت واسم المتكلم', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H), cx = W / 2;
  bg(ctx, W, H, T, 'glow');
  ctx.fillStyle = hexA('#000000', .55); ctx.fillRect(0, H * .72, W, H * .28);
  const s = fitText(ctx, o.t1, W * .8, U * .07, 700, T.font);
  tx(ctx, o.t1, cx, H * .84, { size: s, weight: 700, color: '#fff', align: 'center', alpha: M.st(1) });
  ctx.save(); ctx.globalAlpha = M.st(0);
  pill(ctx, o.t8, W * .18, H * .76, T, { fill: T.acc, color: T.dark ? T.bg : '#fff', size: U * .026, padX: U * .025, padY: U * .012 });
  ctx.restore();
  ctx.fillStyle = T.acc2; ctx.fillRect(W * .08, H * .9, W * .84 * clamp(p), Math.max(2, U * .003));
} });

/* 49 */ L({ id: 'd-count', name: 'عدّاد رقم', cat: 'عدّاد', asp: '16:9', use: ['t1', 't6', 't2'], ar: 'رقم بيتعدّد لحد القيمة', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H), cx = W / 2;
  bg(ctx, W, H, T, 'solid');
  const target = parseInt(String(o.t6).replace(/[^\d]/g, ''), 10) || 100;
  const v = Math.round(target * ease.out(clamp((p - .05) / .7)));
  tx(ctx, ar(v), cx, H * .5, { size: U * .3, weight: 800, color: T.acc, align: 'center', alpha: M.st(0) });
  tx(ctx, o.t1, cx, H * .2, { size: U * .05, weight: T.hw, color: T.ink, align: 'center', alpha: M.st(1) });
  tx(ctx, o.t2, cx, H * .78, { size: U * .03, weight: T.bw, color: T.dim, align: 'center', alpha: M.st(2) });
} });

/* 50 */ L({ id: 'd-progress', name: 'شريط نسبة', cat: 'بيانات', asp: '16:9', use: ['t1', 't6', 't2'], ar: 'شريط بيتعبّى بنسبة مئوية', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H), pad = W * .1;
  bg(ctx, W, H, T, 'vgrad');
  const pct = clamp(parseInt(String(o.t6).replace(/[^\d]/g, ''), 10) / 100 || .72);
  tx(ctx, o.t1, W - pad, H * .34, { size: fitText(ctx, o.t1, W * .8, U * .08), weight: T.hw, color: T.ink, align: 'right', alpha: M.st(0) });
  const bh = U * .09;
  ctx.fillStyle = hexA(T.ink, .1); rr(ctx, pad, H * .46, W - pad * 2, bh, bh / 2); ctx.fill();
  ctx.save(); rr(ctx, pad, H * .46, (W - pad * 2) * pct * ease.out(clamp(p / .8)), bh, bh / 2); ctx.fillStyle = T.acc; ctx.fill(); ctx.restore();
  tx(ctx, ar(Math.round(pct * 100)) + '٪', W - pad, H * .62, { size: U * .07, weight: 800, color: T.acc, align: 'right', alpha: M.st(1) });
  tx(ctx, o.t2, pad, H * .62, { size: U * .03, weight: T.bw, color: T.dim, align: 'left', alpha: M.st(2) });
} });

/* 51 */ L({ id: 'd-bars', name: 'أعمدة بيانية', cat: 'بيانات', asp: '16:9', use: ['t1', 't4'], ar: 'أعمدة بتطلع لفوق', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H), pad = W * .1;
  bg(ctx, W, H, T, 'solid');
  tx(ctx, o.t1, W - pad, H * .2, { size: fitText(ctx, o.t1, W * .8, U * .06), weight: T.hw, color: T.ink, align: 'right', alpha: M.st(0) });
  const items = itemsOf(o.t4).slice(0, 5);
  const vals = items.map((_, i) => .35 + ((i * 37) % 60) / 100);
  bars(ctx, vals.map(v => v * ease.out(clamp(p * 1.3))), pad, H * .34, W - pad * 2, H * .44, T, { acc: T.acc2, radius: U * .012 });
  items.forEach((it, i) => {
    tx(ctx, it, W - pad - i * (W - pad * 2) / items.length - (W - pad * 2) / items.length / 2, H * .88, { size: U * .032, weight: T.bw, color: T.dim, align: 'center', alpha: M.st(i) });
  });
} });

/* 52 */ L({ id: 'd-donut', name: 'دايرة نسب', cat: 'بيانات', asp: '1:1', use: ['t1', 't6'], ar: 'دايرة نسبة مئوية في النص', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H), cx = W / 2, cy = H * .48;
  bg(ctx, W, H, T, 'vgrad');
  const pct = clamp(parseInt(String(o.t6).replace(/[^\d]/g, ''), 10) / 100 || .64);
  ring(ctx, cx, cy, U * .26, pct * ease.out(clamp(p / .8)), T, { width: U * .07, color: T.acc });
  tx(ctx, ar(Math.round(pct * 100)) + '٪', cx, cy, { size: U * .13, weight: 800, color: T.ink, align: 'center', alpha: M.st(0) });
  tx(ctx, o.t1, cx, H * .88, { size: fitText(ctx, o.t1, W * .8, U * .07), weight: T.hw, color: T.dim, align: 'center', alpha: M.st(1) });
} });

/* 53 */ L({ id: 'd-stats3', name: 'تلات أرقام', cat: 'بيانات', asp: '16:9', use: ['t1', 't4'], ar: '٣ إحصائيات بفواصل', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H);
  bg(ctx, W, H, T, 'bands');
  tx(ctx, o.t1, W / 2, H * .24, { size: fitText(ctx, o.t1, W * .8, U * .07), weight: T.hw, color: T.ink, align: 'center', alpha: M.st(0) });
  const items = itemsOf(o.t4).slice(0, 3);
  const cw = W / 3;
  items.forEach((it, i) => {
    const cx = W - cw / 2 - i * cw, a = M.st(i + 1);
    ctx.save(); ctx.globalAlpha = a;
    const m = it.match(/^(\d+)\s*(.*)$/);
    tx(ctx, m ? ar(m[1]) : ar(i + 1), cx, H * .52, { size: U * .18, weight: 800, color: T.acc, align: 'center' });
    tx(ctx, m ? m[2] : it, cx, H * .68, { size: U * .03, weight: T.bw, color: T.ink, align: 'center' });
    if (i < items.length - 1) { ctx.fillStyle = hexA(T.ink, .14); ctx.fillRect(cx - cw / 2, H * .4, Math.max(1, U * .002), H * .36); }
    ctx.restore();
  });
} });

/* 54 */ L({ id: 'p-price', name: 'سعر واحد', cat: 'أسعار', asp: '16:9', use: ['t1', 'ta', 't2', 't5'], ar: 'بطاقة سعر بسعر قديم مشطوب', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H), cx = W / 2;
  bg(ctx, W, H, T, 'glow');
  const cw = W * .5, chh = H * .66;
  panel(ctx, cx - cw / 2, H * .17, cw, chh, T, { fill: hexA(T.ink, .05), stroke: hexA(T.acc, .5), radius: U * .03, alpha: M.st(0) });
  tx(ctx, o.t1, cx, H * .28, { size: fitText(ctx, o.t1, cw * .8, U * .05), weight: 700, color: T.ink, align: 'center', alpha: M.st(1) });
  tx(ctx, o.ta, cx, H * .48, { size: U * .16, weight: 800, color: T.acc, align: 'center', alpha: M.st(1) });
  const old = String(o.t2 || '');
  tx(ctx, old, cx, H * .6, { size: U * .05, weight: T.bw, color: T.dim, align: 'center', alpha: M.st(2) });
  ctx.save(); ctx.globalAlpha = M.st(2) * .8; ctx.strokeStyle = T.dim; ctx.lineWidth = Math.max(1, U * .003);
  ctx.beginPath(); ctx.moveTo(cx + ctx.measureText(old).width / 2, H * .6); ctx.lineTo(cx - ctx.measureText(old).width / 2, H * .6); ctx.stroke(); ctx.restore();
  pill(ctx, o.t5, cx, H * .72, T, { fill: T.acc, color: T.dark ? T.bg : '#fff', size: U * .032, padX: U * .05, padY: U * .02, alpha: M.st(3) });
} });

/* 55 */ L({ id: 'p-tiers', name: 'تلات باقات', cat: 'أسعار', asp: '16:9', use: ['t1', 't4'], ar: '٣ باقات بسعر كل واحدة', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H), pad = W * .07;
  bg(ctx, W, H, T, 'vgrad');
  tx(ctx, o.t1, W / 2, H * .18, { size: fitText(ctx, o.t1, W * .8, U * .06), weight: T.hw, color: T.ink, align: 'center', alpha: M.st(0) });
  const items = itemsOf(o.t4).slice(0, 3);
  const cw = (W - pad * 2 - U * .04 * 2) / 3;
  items.forEach((it, i) => {
    const x = W - pad - cw - i * (cw + U * .04), y = H * .3, chh = H * .56;
    const hot = i === 1;
    ctx.save(); ctx.globalAlpha = M.st(i + 1);
    panel(ctx, x, y - (hot ? H * .04 : 0), cw, chh + (hot ? H * .04 : 0), T, { fill: hot ? hexA(T.acc, .14) : hexA(T.ink, .05), stroke: hot ? T.acc : hexA(T.ink, .14), radius: U * .02 });
    const m = it.match(/(.+?)\s+(\d[\d,\.]*)/);
    tx(ctx, m ? m[1] : it, x + cw / 2, y + chh * .22, { size: U * .032, weight: T.bw, color: T.dim, align: 'center' });
    tx(ctx, m ? m[2] : '', x + cw / 2, y + chh * .5, { size: U * .075, weight: 800, color: hot ? T.acc : T.ink, align: 'center' });
    tx(ctx, 'شهريًا', x + cw / 2, y + chh * .68, { size: U * .024, weight: T.bw, color: T.dim, align: 'center' });
    ctx.restore();
  });
} });

/* 56 */ L({ id: 'p-coupon', name: 'كوبون', cat: 'عروض', asp: '16:9', use: ['t1', 't5', 'tb'], ar: 'تذكرة بكود خصم وخط متقطع', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H), cx = W / 2;
  bg(ctx, W, H, T, 'solid');
  const cw = W * .66, chh = H * .44, x = cx - cw / 2, y = H * .3;
  ctx.save(); ctx.globalAlpha = M.st(0);
  ctx.fillStyle = hexA(T.acc, .16); rr(ctx, x, y, cw, chh, U * .02); ctx.fill();
  ctx.strokeStyle = hexA(T.acc, .6); ctx.lineWidth = Math.max(2, U * .004); rr(ctx, x, y, cw, chh, U * .02); ctx.stroke();
  ctx.setLineDash([U * .02, U * .015]); ctx.strokeStyle = hexA(T.ink, .3);
  ctx.beginPath(); ctx.moveTo(x + cw * .34, y + U * .02); ctx.lineTo(x + cw * .34, y + chh - U * .02); ctx.stroke(); ctx.setLineDash([]);
  ctx.restore();
  tx(ctx, o.t1, x + cw * .66, y + chh * .34, { size: fitText(ctx, o.t1, cw * .56, U * .06), weight: T.hw, color: T.ink, align: 'center', alpha: M.st(1) });
  tx(ctx, o.t5, x + cw * .66, y + chh * .7, { size: U * .05, weight: 800, color: T.acc, align: 'center', alpha: M.st(2) });
  ctx.save(); ctx.translate(x + cw * .17, y + chh * .5); ctx.rotate(-Math.PI / 2);
  tx(ctx, o.tb, 0, 0, { size: U * .03, weight: 700, color: T.acc, align: 'center', spacing: 4, alpha: M.st(2) });
  ctx.restore();
} });

/* 57 */ L({ id: 'p-discount', name: 'خصم متفجر', cat: 'عروض', asp: '1:1', use: ['t6', 't1'], ar: 'نجمة خصم كبيرة والعرض', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H), cx = W / 2, cy = H * .46;
  bg(ctx, W, H, T, 'glow2');
  const r = U * .3 * ease.back(M.ent);
  ctx.save(); ctx.fillStyle = T.acc; ctx.beginPath();
  for (let i = 0; i < 24; i++) {
    const a = -Math.PI / 2 + i * Math.PI * 2 / 24, rr2 = i % 2 ? r * .78 : r;
    i ? ctx.lineTo(cx + Math.cos(a) * rr2, cy + Math.sin(a) * rr2) : ctx.moveTo(cx + Math.cos(a) * rr2, cy + Math.sin(a) * rr2);
  }
  ctx.closePath(); ctx.fill(); ctx.restore();
  tx(ctx, ar(o.t6 || '50') + '٪', cx, cy, { size: U * .19, weight: 800, color: T.dark ? T.bg : '#fff', align: 'center', alpha: M.st(0) });
  tx(ctx, o.t1, cx, H * .84, { size: fitText(ctx, o.t1, W * .84, U * .07), weight: T.hw, color: T.ink, align: 'center', alpha: M.st(1) });
} });

/* 58 */ L({ id: 'x-wipebar', name: 'انتقال شريط', cat: 'انتقالات', asp: '16:9', use: [], ar: 'شريط لون بيعدّي بعرض الشاشة', draw(ctx, W, H, p, o, T, M) {
  ctx.fillStyle = T.bg; ctx.fillRect(0, 0, W, H);
  const q = ease.inOut(clamp(p * 1.15));
  ctx.fillStyle = T.acc; ctx.fillRect(W - W * q * 1.2, 0, W * q * 1.2, H);
  ctx.fillStyle = T.acc2; ctx.fillRect(W - W * q * 1.2 + W * .04, 0, W * .04, H);
  const a = clamp((p - .45) / .55);
  ctx.globalAlpha = a; tx(ctx, 'ورشة', W / 2, H / 2, { size: Math.min(W, H) * .16, weight: 800, color: T.dark ? T.bg : '#fff', align: 'center' }); ctx.globalAlpha = 1;
} });

/* 59 */ L({ id: 'x-iris', name: 'انتقال دايرة', cat: 'انتقالات', asp: '16:9', use: [], ar: 'دايرة بتفتح على المشهد', draw(ctx, W, H, p, o, T, M) {
  ctx.fillStyle = T.bg; ctx.fillRect(0, 0, W, H);
  const r = Math.max(W, H) * ease.inOut(clamp(p * 1.05));
  ctx.save(); ctx.beginPath(); ctx.arc(W / 2, H / 2, r, 0, 7); ctx.clip();
  ctx.fillStyle = T.acc; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = hexA(T.bg, .18);
  for (let i = 0; i < 5; i++) ctx.fillRect(0, H * i / 5, W, H / 10);
  ctx.restore();
  ctx.strokeStyle = hexA(T.acc2, .8); ctx.lineWidth = Math.max(3, W * .004);
  ctx.beginPath(); ctx.arc(W / 2, H / 2, r, 0, 7); ctx.stroke();
} });

/* 60 */ L({ id: 'x-glitch', name: 'انتقال جليتش', cat: 'انتقالات', asp: '16:9', use: [], ar: 'شرائح مشوّشة بألوان RGB', draw(ctx, W, H, p, o, T, M) {
  ctx.fillStyle = T.bg; ctx.fillRect(0, 0, W, H);
  const r = rnd(Math.floor(p * 40) + 5);
  for (let i = 0; i < 22; i++) {
    const y = r() * H, h = 2 + r() * H * .07, dx = (r() - .5) * W * .3 * (1 - p);
    ctx.globalAlpha = .25 + r() * .6;
    ctx.fillStyle = [T.acc, T.acc2, T.ink][i % 3];
    ctx.fillRect(dx, y, W, h);
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = T.bg; ctx.globalAlpha = clamp(1 - p * 1.3);
  ctx.fillRect(0, H * .42, W, H * .16); ctx.globalAlpha = 1;
} });

/* 61 */ L({ id: 'x-blocks', name: 'انتقال بلوكات', cat: 'انتقالات', asp: '16:9', use: [], ar: 'مربعات بتدخل بالتتابع', draw(ctx, W, H, p, o, T, M) {
  ctx.fillStyle = T.bg; ctx.fillRect(0, 0, W, H);
  const n = 4, cw = W / n, chh = H / 2;
  for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) {
    const q = ease.expo(clamp((p - (i + j) * .07) / .45));
    const x = W - i * cw - cw, y = j * chh;
    ctx.fillStyle = (i + j) % 2 ? T.acc : mix(T.bg, T.ink, .08);
    ctx.fillRect(x + cw * q, y, cw * (1 - q), chh);
  }
} });

/* 62 */ L({ id: 'e-chapter', name: 'فصل', cat: 'تعليمي', asp: '16:9', use: ['t3', 't1', 't2'], ar: 'كارت فصل برقم كبير', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H), x = W * .9;
  bg(ctx, W, H, T, 'duo');
  tx(ctx, o.t3, x, H * .3, { size: U * .11, weight: 800, color: hexA(T.acc, .35), align: 'right', alpha: M.st(0) });
  kick(ctx, o.t3, x, H * .4, T, { alpha: M.st(1) });
  const s = headline(ctx, o.t1, x, H * .55, W * .7, U * .12, T, { align: 'right', alpha: M.st(2) });
  tx(ctx, o.t2, x, H * .55 + s * .9, { size: U * .03, weight: T.bw, color: T.dim, align: 'right', alpha: M.st(3) });
  ctx.fillStyle = T.acc; ctx.fillRect(x - W * .001, H * .3, Math.max(3, W * .005), H * .5 * M.ent);
} });

/* 63 */ L({ id: 'e-tip', name: 'نصيحة', cat: 'تعليمي', asp: '16:9', use: ['t1', 't2', 't3'], ar: 'كارت نصيحة بشريط لون على الجنب', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H), pad = W * .08;
  bg(ctx, W, H, T, 'solid');
  const cw = W - pad * 2, chh = H * .56, y = H * .22;
  panel(ctx, pad, y, cw, chh, T, { fill: hexA(T.ink, .05), radius: U * .02, alpha: M.st(0) });
  ctx.fillStyle = T.acc; rr(ctx, W - pad - U * .014, y, U * .014, chh, U * .007); ctx.fill();
  kick(ctx, o.t3, W - pad - U * .06, y + chh * .24, T, { alpha: M.st(1) });
  const s = fitText(ctx, o.t1, cw * .82, U * .09, T.hw, T.font);
  tx(ctx, o.t1, W - pad - U * .06, y + chh * .5, { size: s, weight: T.hw, color: T.ink, align: 'right', alpha: M.st(2) });
  tx(ctx, o.t2, W - pad - U * .06, y + chh * .76, { size: U * .032, weight: T.bw, color: T.dim, align: 'right', alpha: M.st(3) });
} });

/* 64 */ L({ id: 'n-breaking', name: 'عاجل', cat: 'أخبار', asp: '16:9', use: ['t1', 't2'], ar: 'شريط عاجل أحمر وعنوان', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H);
  bg(ctx, W, H, T, 'vgrad');
  const bh = U * .11, y = H * .28;
  ctx.save(); ctx.globalAlpha = M.st(0);
  ctx.fillStyle = T.acc; ctx.fillRect(W - W * .3, y, W * .3, bh);
  tx(ctx, 'عاجل', W - W * .15, y + bh / 2, { size: bh * .55, weight: 800, color: T.dark ? T.bg : '#fff', align: 'center' });
  ctx.fillStyle = hexA(T.ink, .1); ctx.fillRect(0, y, W - W * .3, bh);
  ctx.restore();
  const lines = wrap(ctx, o.t1, W * .8, U * .1, T.hw, T.font);
  lines.slice(0, 3).forEach((ln, i) => tx(ctx, ln, W * .9, H * (.52 + i * .14), { size: U * .1, weight: T.hw, color: T.ink, align: 'right', alpha: M.st(i + 1) }));
  tx(ctx, o.t2, W * .9, H * .88, { size: U * .028, weight: T.bw, color: T.dim, align: 'right', alpha: M.st(4) });
} });

/* 65 */ L({ id: 'e-cert', name: 'شهادة', cat: 'شهادة', asp: '16:9', use: ['t1', 't8', 't2', 't3'], ar: 'إطار شهادة وخاتم', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H), m = W * .06;
  bg(ctx, W, H, T, 'vgrad');
  ctx.save(); ctx.globalAlpha = M.st(0);
  ctx.strokeStyle = hexA(T.acc, .8); ctx.lineWidth = Math.max(2, U * .004);
  ctx.strokeRect(m, m * .7, W - m * 2, H - m * 1.4);
  ctx.strokeStyle = hexA(T.acc, .35); ctx.lineWidth = 1;
  ctx.strokeRect(m + U * .02, m * .7 + U * .02, W - m * 2 - U * .04, H - m * 1.4 - U * .04);
  ctx.restore();
  kick(ctx, o.t3, W / 2, H * .26, T, { align: 'center', alpha: M.st(1) });
  tx(ctx, o.t8, W / 2, H * .42, { size: fitText(ctx, o.t8, W * .6, U * .11, 500, SERIF), weight: 500, color: T.ink, align: 'center', font: SERIF, alpha: M.st(2) });
  rule(ctx, W * .34, H * .53, W * .66, T, { color: T.acc, alpha: .7 * M.st(3) });
  tx(ctx, o.t1, W / 2, H * .63, { size: fitText(ctx, o.t1, W * .6, U * .05), weight: T.bw, color: T.dim, align: 'center', alpha: M.st(3) });
  seal(ctx, W / 2, H * .78, U * .09, T, o.t2 || 'ورشة', M.st(4));
} });

/* 66 */ L({ id: 'b-banner', name: 'بانر عريض', cat: 'بانر', asp: '16:9', use: ['t1', 't2', 't5'], ar: 'بانر بعرض الشاشة بلوجو وعرض', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H);
  bg(ctx, W, H, T, 'solid');
  const bh = H * .46, y = H * .27;
  ctx.save(); ctx.globalAlpha = M.st(0);
  ctx.fillStyle = hexA(T.acc, .14); ctx.fillRect(0, y, W, bh);
  ctx.fillStyle = T.acc; ctx.fillRect(W - W * .012, y, W * .012, bh);
  ctx.restore();
  monogram(ctx, W * .12, y + bh / 2, U * .1, String(o.t1).trim()[0] || 'و', T, { fill: T.acc, color: T.dark ? T.bg : '#fff', alpha: M.st(1) });
  tx(ctx, o.t1, W * .82, y + bh * .38, { size: fitText(ctx, o.t1, W * .5, U * .09), weight: T.hw, color: T.ink, align: 'right', alpha: M.st(1) });
  tx(ctx, o.t2, W * .82, y + bh * .7, { size: U * .034, weight: T.bw, color: T.dim, align: 'right', alpha: M.st(2) });
  pill(ctx, o.t5, W * .28, y + bh / 2, T, { fill: T.acc, color: T.dark ? T.bg : '#fff', size: U * .03, padX: U * .04, padY: U * .018, alpha: M.st(3) });
} });

/* 67 */ L({ id: 'e-map', name: 'خريطة نقاط', cat: 'خريطة', asp: '16:9', use: ['t1', 't4'], ar: 'نقاط بتنزل على شبكة خريطة', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H);
  bg(ctx, W, H, T, 'solid');
  const r = rnd(23);
  ctx.strokeStyle = hexA(T.ink, .08); ctx.lineWidth = 1;
  for (let i = 0; i < 14; i++) { const y = H * i / 14; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y + (r() - .5) * 10); ctx.stroke(); }
  for (let i = 0; i < 10; i++) { const x = W * i / 10; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + (r() - .5) * 10, H); ctx.stroke(); }
  const items = itemsOf(o.t4).slice(0, 3);
  const pts = [[.24, .38], [.52, .58], [.76, .32]];
  items.forEach((it, i) => {
    const q = ease.back(clamp((M.ent - i * .14) / .35)), a = M.st(i);
    const cx = W * pts[i][0], cy = H * pts[i][1];
    ctx.save(); ctx.globalAlpha = a;
    ctx.strokeStyle = hexA(T.acc, .5); ctx.lineWidth = Math.max(1, U * .002);
    ctx.beginPath(); ctx.arc(cx, cy, U * .05 * q, 0, 7); ctx.stroke();
    ctx.fillStyle = T.acc; ctx.beginPath(); ctx.arc(cx, cy, U * .016, 0, 7); ctx.fill();
    tx(ctx, it, cx, cy + U * .085, { size: U * .03, weight: 700, color: T.ink, align: 'center' });
    ctx.restore();
  });
  tx(ctx, o.t1, W / 2, H * .88, { size: fitText(ctx, o.t1, W * .7, U * .05), weight: T.hw, color: T.dim, align: 'center', alpha: M.st(4) });
} });

/* 68 */ L({ id: 'l-mark', name: 'علامة هندسية', cat: 'لوجو', asp: '1:1', use: ['t1', 't2'], ar: 'شكل هندسي واسم جنبه', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H), cx = W / 2, cy = H * .42;
  bg(ctx, W, H, T, 'vgrad');
  const q = ease.inOut(M.ent);
  ctx.save();
  ctx.strokeStyle = T.acc; ctx.lineWidth = Math.max(3, U * .012);
  ctx.beginPath(); ctx.arc(cx, cy, U * .17, -Math.PI / 2, -Math.PI / 2 + 7 * q); ctx.stroke();
  ctx.fillStyle = hexA(T.acc2, .85);
  ctx.beginPath(); ctx.moveTo(cx, cy - U * .09); ctx.lineTo(cx + U * .09, cy + U * .06); ctx.lineTo(cx - U * .09, cy + U * .06); ctx.closePath(); ctx.fill();
  ctx.restore();
  tx(ctx, o.t1, cx, H * .74, { size: fitText(ctx, o.t1, W * .8, U * .1), weight: T.hw, color: T.ink, align: 'center', alpha: M.st(1) });
  tx(ctx, o.t2, cx, H * .84, { size: U * .032, weight: T.bw, color: T.dim, align: 'center', spacing: 4, alpha: M.st(2) });
} });

/* 69 */ L({ id: 'e-compare', name: 'مقارنة', cat: 'تعليمي', asp: '16:9', use: ['t1', 't4'], ar: 'عمودين صح وغلط', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H), pad = W * .07;
  bg(ctx, W, H, T, 'solid');
  tx(ctx, o.t1, W / 2, H * .18, { size: fitText(ctx, o.t1, W * .8, U * .06), weight: T.hw, color: T.ink, align: 'center', alpha: M.st(0) });
  const items = itemsOf(o.t4).slice(0, 4);
  const half = Math.ceil(items.length / 2);
  const cw = (W - pad * 2 - U * .04) / 2;
  [[W - pad - cw, items.slice(0, half), true, T.acc], [pad, items.slice(half), false, T.acc2]].forEach(([x, list, ok, c], ci) => {
    ctx.save(); ctx.globalAlpha = M.st(ci + 1);
    ctx.fillStyle = hexA(c, .1); rr(ctx, x, H * .28, cw, H * .56, U * .02); ctx.fill();
    tx(ctx, ok ? 'اعمل' : 'متعملش', x + cw / 2, H * .34, { size: U * .034, weight: 800, color: c, align: 'center' });
    list.forEach((it, i) => {
      const y = H * .44 + i * H * .1;
      checkCross(ctx, x + cw - U * .05, y, U * .03, ok, c);
      tx(ctx, it, x + cw - U * .09, y, { size: U * .03, weight: T.bw, color: T.ink, align: 'right' });
    });
    ctx.restore();
  });
} });

/* 70 */ L({ id: 'e-timeline', name: 'خط زمني', cat: 'تعليمي', asp: '16:9', use: ['t1', 't4'], ar: 'خط زمني أفقي بمحطات', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H), pad = W * .1;
  bg(ctx, W, H, T, 'vgrad');
  tx(ctx, o.t1, W - pad, H * .22, { size: fitText(ctx, o.t1, W * .8, U * .06), weight: T.hw, color: T.ink, align: 'right', alpha: M.st(0) });
  const y = H * .52;
  ctx.fillStyle = hexA(T.ink, .14); ctx.fillRect(pad, y, (W - pad * 2) * M.ent, Math.max(2, U * .003));
  const items = itemsOf(o.t4).slice(0, 4);
  items.forEach((it, i) => {
    const x = W - pad - (i + .5) * (W - pad * 2) / items.length;
    const a = M.st(i + 1);
    ctx.save(); ctx.globalAlpha = a;
    ctx.fillStyle = T.acc; ctx.beginPath(); ctx.arc(x, y, U * .016, 0, 7); ctx.fill();
    ctx.strokeStyle = hexA(T.acc, .5); ctx.lineWidth = Math.max(1, U * .002);
    ctx.beginPath(); ctx.moveTo(x, y - U * .03); ctx.lineTo(x, y - U * .1); ctx.stroke();
    tx(ctx, it, x, y - U * .13, { size: U * .028, weight: T.bw, color: T.ink, align: 'center' });
    ctx.restore();
  });
} });

/* 71 */ L({ id: 'q-testimonial', name: 'رأي عميل', cat: 'اقتباسات', asp: '1:1', use: ['t7', 't8', 't9'], ar: 'رأي بنجوم واسم', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H), cx = W / 2;
  bg(ctx, W, H, T, 'glow');
  stars(ctx, cx - U * .19, H * .24, 5, U * .022, T.acc);
  const lines = wrap(ctx, o.t7, W * .78, U * .062, T.bw, T.font);
  lines.slice(0, 4).forEach((ln, i) => tx(ctx, ln, cx, H * (.36 + i * .1), { size: U * .062, weight: T.bw, color: T.ink, align: 'center', alpha: M.st(i) }));
  ctx.save(); ctx.globalAlpha = M.st(3);
  ctx.fillStyle = hexA(T.acc, .18); ctx.beginPath(); ctx.arc(cx, H * .78, U * .05, 0, 7); ctx.fill();
  tx(ctx, String(o.t8).trim()[0] || 'م', cx, H * .78, { size: U * .045, weight: 800, color: T.acc, align: 'center' });
  ctx.restore();
  tx(ctx, o.t8, cx, H * .88, { size: U * .04, weight: 700, color: T.ink, align: 'center', alpha: M.st(4) });
  tx(ctx, o.t9, cx, H * .93, { size: U * .028, weight: T.bw, color: T.dim, align: 'center', alpha: M.st(4) });
} });

/* 72 */ L({ id: 'c-bigword', name: 'كلمة واحدة', cat: 'نص', asp: '1:1', use: ['t1', 't2'], ar: 'كلمة واحدة ضخمة في النص', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H), cx = W / 2;
  bg(ctx, W, H, T, 'solid');
  const s = fitText(ctx, o.t1, W * .9, U * .34, T.hw, T.font);
  const q = ease.back(M.ent);
  ctx.save(); ctx.translate(cx, H * .5); ctx.scale(q, q);
  tx(ctx, o.t1, 0, 0, { size: s, weight: T.hw, color: T.ink, align: 'center', spacing: T.track });
  ctx.restore();
  ctx.fillStyle = T.acc; ctx.fillRect(cx - U * .03, H * .66, U * .06 * M.st(1), Math.max(3, U * .006));
  tx(ctx, o.t2, cx, H * .76, { size: U * .038, weight: T.bw, color: T.dim, align: 'center', alpha: M.st(2) });
} });

/* 73 */ L({ id: 'c-mesh', name: 'تدرّج ناعم', cat: 'عناوين', asp: '16:9', use: ['t1', 't2'], ar: 'تدرّج لوني ناعم وعنوان فوقه', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H);
  bg(ctx, W, H, T, 'solid');
  ctx.fillStyle = radial(ctx, W, H, W * (.3 + .05 * Math.sin(p * 2)), H * .35, W * .7, hexA(T.acc, .5), 'rgba(0,0,0,0)');
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = radial(ctx, W, H, W * .78, H * .78, W * .6, hexA(T.acc2, .42), 'rgba(0,0,0,0)');
  ctx.fillRect(0, 0, W, H);
  const s = fitText(ctx, o.t1, W * .78, U * .15, T.hw, T.font);
  tx(ctx, o.t1, W / 2, H * .48, { size: s, weight: T.hw, color: T.ink, align: 'center', alpha: M.st(0) });
  tx(ctx, o.t2, W / 2, H * .48 + s * .8, { size: U * .03, weight: T.bw, color: hexA(T.ink, .8), align: 'center', spacing: 3, alpha: M.st(1) });
} });

/* 74 */ L({ id: 'c-vertical', name: 'عنوان رأسي', cat: 'عناوين', asp: '16:9', use: ['t1', 't2'], ar: 'عنوان متعامد على الجنب', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H);
  bg(ctx, W, H, T, 'duo');
  ctx.save();
  ctx.translate(W * .18, H * .5); ctx.rotate(-Math.PI / 2);
  const s = fitText(ctx, o.t1, H * .8, U * .13, T.hw, T.font);
  tx(ctx, o.t1, 0, 0, { size: s, weight: T.hw, color: T.ink, align: 'center', spacing: 2, alpha: M.st(0) });
  ctx.restore();
  tx(ctx, o.t2, W * .62, H * .5, { size: U * .036, weight: T.bw, color: T.acc, align: 'center', alpha: M.st(1) });
  ctx.fillStyle = hexA(T.acc, .5); ctx.fillRect(W * .44, H * .3, Math.max(1, U * .002), H * .4 * M.st(1));
} });

/* 75 */ L({ id: 'e-icon-list', name: 'بنود بأيقونات', cat: 'تعليمي', asp: '16:9', use: ['t1', 't4'], ar: 'بنود كل واحد في مربع صغير', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H), pad = W * .08;
  bg(ctx, W, H, T, 'vgrad');
  tx(ctx, o.t1, W - pad, H * .18, { size: fitText(ctx, o.t1, W * .7, U * .06), weight: T.hw, color: T.ink, align: 'right', alpha: M.st(0) });
  const items = itemsOf(o.t4).slice(0, 3);
  items.forEach((it, i) => {
    const y = H * .32 + i * H * .2, a = M.st(i + 1);
    ctx.save(); ctx.globalAlpha = a;
    ctx.fillStyle = hexA(T.acc, .16); rr(ctx, W - pad - U * .09, y, U * .09, U * .09, U * .02); ctx.fill();
    ctx.strokeStyle = T.acc; ctx.lineWidth = Math.max(2, U * .004);
    ctx.beginPath(); ctx.arc(W - pad - U * .045, y + U * .045, U * .022, 0, 7); ctx.stroke();
    tx(ctx, it, W - pad - U * .12, y + U * .045, { size: U * .038, weight: T.bw, color: T.ink, align: 'right' });
    ctx.restore();
  });
} });


/* 76 */ L({ id: 'c-ribbon', name: 'شريط مايل', cat: 'عناوين', asp: '16:9', use: ['t1', 't2'], ar: 'شريط مايل بيتفتح والعنوان جواه', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H);
  bg(ctx, W, H, T, 'vgrad');
  const q = ease.expo(M.ent);
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(-.06);
  ctx.fillStyle = T.acc; ctx.fillRect(-W * .62 * q, -U * .1, W * 1.24 * q, U * .2);
  ctx.fillStyle = hexA(T.acc2, .85); ctx.fillRect(-W * .62 * q, U * .1, W * 1.24 * q, U * .014);
  const s = fitText(ctx, o.t1, W * .7, U * .11, T.hw, T.font);
  tx(ctx, o.t1, 0, 0, { size: s, weight: T.hw, color: T.dark ? T.bg : '#fff', align: 'center', alpha: clamp((M.ent - .3) / .7) });
  ctx.restore();
  tx(ctx, o.t2, W / 2, H * .74, { size: U * .034, weight: T.bw, color: T.dim, align: 'center', alpha: M.st(1) });
} });

/* 77 */ L({ id: 'c-semicircle', name: 'نص دايرة', cat: 'عناوين', asp: '1:1', use: ['t1', 't2', 't3'], ar: 'نص دايرة لون والعنوان فوقها', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H), cx = W / 2;
  bg(ctx, W, H, T, 'solid');
  const r = U * .48 * ease.out(M.ent);
  ctx.save(); ctx.beginPath(); ctx.arc(cx, H * 1.05, r, Math.PI, 0); ctx.closePath();
  ctx.fillStyle = hexA(T.acc, .2); ctx.fill(); ctx.restore();
  kick(ctx, o.t3, cx, H * .18, T, { align: 'center', alpha: M.st(0) });
  const s = fitText(ctx, o.t1, W * .8, U * .13, T.hw, T.font);
  tx(ctx, o.t1, cx, H * .42, { size: s, weight: T.hw, color: T.ink, align: 'center', alpha: M.st(1) });
  tx(ctx, o.t2, cx, H * .72, { size: U * .04, weight: T.bw, color: T.dim, align: 'center', alpha: M.st(2) });
} });

/* 78 */ L({ id: 'c-framethin', name: 'إطار رفيع', cat: 'عناوين', asp: '16:9', use: ['t1', 't2', 't3'], ar: 'إطار رفيع والعنوان في نصه', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H), m = W * .08;
  bg(ctx, W, H, T, 'bands');
  ctx.save(); ctx.globalAlpha = M.ent;
  ctx.strokeStyle = hexA(T.ink, .28); ctx.lineWidth = Math.max(1, U * .002);
  ctx.strokeRect(m, H * .14, W - m * 2, H * .72);
  ctx.restore();
  kick(ctx, o.t3, W - m * 1.4, H * .26, T, { alpha: M.st(0) });
  const s = fitText(ctx, o.t1, W - m * 3, U * .13, T.hw, T.font);
  tx(ctx, o.t1, W / 2, H * .48, { size: s, weight: T.hw, color: T.ink, align: 'center', alpha: M.st(1) });
  tx(ctx, o.t2, W / 2, H * .48 + s * .85, { size: U * .03, weight: T.bw, color: T.dim, align: 'center', alpha: M.st(2) });
  ctx.fillStyle = T.acc; ctx.fillRect(W / 2 - U * .04 * M.st(1), H * .48 + s * 1.2, U * .08 * M.st(1), Math.max(2, U * .004));
} });

/* 79 */ L({ id: 'c-splitdiag', name: 'مقسوم بميل', cat: 'عناوين', asp: '16:9', use: ['t1', 't2'], ar: 'نصين فوق وتحت بفاصل مايل', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H);
  bg(ctx, W, H, T, 'solid');
  ctx.save();
  ctx.fillStyle = hexA(T.acc, .16);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W, 0); ctx.lineTo(W, H * .52); ctx.lineTo(0, H * .62); ctx.closePath(); ctx.fill();
  ctx.restore();
  const s = fitText(ctx, o.t1, W * .8, U * .11, T.hw, T.font);
  tx(ctx, o.t1, W * .9, H * .26, { size: s, weight: T.hw, color: T.ink, align: 'right', alpha: M.st(0) });
  tx(ctx, o.t2, W * .1, H * .76, { size: U * .04, weight: T.bw, color: T.acc, align: 'left', alpha: M.st(1) });
  ctx.strokeStyle = T.acc; ctx.lineWidth = Math.max(2, U * .004);
  ctx.beginPath(); ctx.moveTo(0, H * .62); ctx.lineTo(W, H * .52); ctx.stroke();
} });

/* 80 */ L({ id: 'e-flow', name: 'سلسلة أسهم', cat: 'تعليمي', asp: '16:9', use: ['t1', 't4'], ar: 'خطوات بأسهم بينها', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H), pad = W * .07;
  bg(ctx, W, H, T, 'vgrad');
  tx(ctx, o.t1, W - pad, H * .2, { size: fitText(ctx, o.t1, W * .8, U * .055), weight: T.hw, color: T.ink, align: 'right', alpha: M.st(0) });
  const items = itemsOf(o.t4).slice(0, 3);
  const n = Math.max(1, items.length), cw = (W - pad * 2) / n;
  items.forEach((it, i) => {
    const cx = W - pad - cw * i - cw / 2, y = H * .52;
    const a = M.st(i + 1);
    ctx.save(); ctx.globalAlpha = a;
    ctx.fillStyle = i === 0 ? T.acc : hexA(T.ink, .08);
    ctx.beginPath(); ctx.arc(cx, y, U * .075, 0, 7); ctx.fill();
    tx(ctx, ar(i + 1), cx, y, { size: U * .06, weight: 800, color: i === 0 ? (T.dark ? T.bg : '#fff') : T.ink, align: 'center' });
    tx(ctx, it, cx, y + U * .13, { size: U * .03, weight: T.bw, color: T.ink, align: 'center' });
    if (i < items.length - 1) {
      ctx.strokeStyle = hexA(T.acc, .6); ctx.lineWidth = Math.max(2, U * .004);
      ctx.beginPath(); ctx.moveTo(cx - U * .09, y); ctx.lineTo(cx - cw + U * .09, y); ctx.stroke();
    }
    ctx.restore();
  });
} });

/* 81 */ L({ id: 'c-bignum-bg', name: 'رقم خلفي', cat: 'عدّاد', asp: '16:9', use: ['t6', 't1', 't2'], ar: 'رقم ضخم كخلفية والعنوان فوقه', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H);
  bg(ctx, W, H, T, 'vgrad');
  ctx.save(); ctx.globalAlpha = .1 * M.ent;
  tx(ctx, ar(o.t6 || '1'), W / 2, H * .52, { size: U * .85, weight: 800, color: T.acc, align: 'center' });
  ctx.restore();
  const s = fitText(ctx, o.t1, W * .8, U * .13, T.hw, T.font);
  tx(ctx, o.t1, W / 2, H * .46, { size: s, weight: T.hw, color: T.ink, align: 'center', alpha: M.st(0) });
  tx(ctx, o.t2, W / 2, H * .46 + s * .85, { size: U * .03, weight: T.bw, color: T.dim, align: 'center', alpha: M.st(1) });
} });

/* 82 */ L({ id: 'c-chipstack', name: 'لافتات متراكبة', cat: 'سوشيال', asp: '1:1', use: ['t3', 't1', 't2'], ar: 'لافتتين متراكبتين بميل', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H), cx = W / 2;
  bg(ctx, W, H, T, 'glow');
  const q = ease.back(M.ent);
  ctx.save(); ctx.translate(cx, H * .42); ctx.rotate(.05); ctx.scale(q, q);
  ctx.fillStyle = hexA(T.ink, .1); rr(ctx, -W * .32, -U * .06, W * .64, U * .12, U * .06); ctx.fill();
  tx(ctx, o.t3, 0, 0, { size: U * .04, weight: 700, color: T.dim, align: 'center' });
  ctx.restore();
  ctx.save(); ctx.translate(cx, H * .55); ctx.rotate(-.04); ctx.scale(q, q);
  ctx.fillStyle = T.acc; rr(ctx, -W * .36, -U * .08, W * .72, U * .16, U * .08); ctx.fill();
  tx(ctx, o.t1, 0, 0, { size: fitText(ctx, o.t1, W * .62, U * .07), weight: 800, color: T.dark ? T.bg : '#fff', align: 'center' });
  ctx.restore();
  tx(ctx, o.t2, cx, H * .78, { size: U * .04, weight: T.bw, color: T.dim, align: 'center', alpha: M.st(1) });
} });

/* 83 */ L({ id: 'e-columns3', name: 'تلات أعمدة', cat: 'تعليمي', asp: '16:9', use: ['t1', 't4'], ar: 'تلات أعمدة بفواصل رأسية', draw(ctx, W, H, p, o, T, M) {
  const U = Math.min(W, H), pad = W * .07;
  bg(ctx, W, H, T, 'solid');
  tx(ctx, o.t1, W - pad, H * .2, { size: fitText(ctx, o.t1, W * .8, U * .055), weight: T.hw, color: T.ink, align: 'right', alpha: M.st(0) });
  const items = itemsOf(o.t4).slice(0, 3), cw = (W - pad * 2) / 3;
  items.forEach((it, i) => {
    const x = W - pad - cw * i - cw, a = M.st(i + 1);
    ctx.save(); ctx.globalAlpha = a;
    tx(ctx, ar(i + 1), x + cw * .5, H * .38, { size: U * .06, weight: 800, color: T.acc, align: 'center' });
    const lines = wrap(ctx, it, cw * .78, U * .034, T.bw, T.font);
    lines.slice(0, 3).forEach((ln, j) => tx(ctx, ln, x + cw * .5, H * .52 + j * U * .05, { size: U * .034, weight: T.bw, color: T.ink, align: 'center' }));
    if (i < items.length - 1) { ctx.fillStyle = hexA(T.ink, .12); ctx.fillRect(x, H * .3, Math.max(1, U * .002), H * .42); }
    ctx.restore();
  });
} });

/* ================= بناء القوالب من المواصفات ================= */
function buildFromSpecs(SPECS) {
  for (let i = 0; i < SPECS.length; i++) {
    const s = SPECS[i];
    const lay = LAYOUTS.find(l => l.id === s.l);
    if (!lay || !PALETTES[s.p]) continue;
    const v = s.v || {};
    const fields = lay.use.map(k => ({ k, label: SL[k], def: v[k] === undefined ? '' : String(v[k]), type: 'text' }));
    reg({
      id: s.l + '--' + s.p, name: s.name, cat: lay.cat, dur: s.dur || 4,
      ar: s.ar || lay.ar, pal: s.p, ts: s.ts || 'mega', m: s.m || 'fade',
      asp: s.asp || lay.asp, fields, draw: lay.draw, lay: lay.id,
    });
  }
}
/* القوالب القديمة (مرسومة بالإيد) بتتضاف زي ما هي */
function buildClassic(list) {
  list.forEach(t => { if (t && t.id && t.draw && t.fields) reg(Object.assign({}, t, { legacy: 1 })); });
}

function tplById(id) { return TPL.find(t => t.id === id); }

/* ---------------- محرك الرسم ---------------- */
function drawFrame(ctx, W, H, tpl, p, o) {
  p = clamp(p);
  ctx.save();
  ctx.clearRect(0, 0, W, H);
  try {
    if (tpl.legacy) { tpl.draw(ctx, W, H, p, o); }
    else {
      const T = themeOf(tpl), mo = MOTION[tpl.m] || MOTION.fade;
      const e = clamp(mo.e(p));
      const M = { ent: e, st: i => clamp(mo.e(clamp((p - i * mo.delay) / mo.span))) };
      const scaled = mo.cam || mo.shift || mo.lift;
      if (scaled) {
        ctx.save();
        ctx.translate(W / 2, H / 2);
        const z = mo.cam ? 1 + .04 * p : 1.1;
        ctx.scale(z, z);
        ctx.translate(-W / 2, -H / 2);
        if (mo.shift) ctx.translate((1 - e) * W * .04, 0);
        if (mo.lift) ctx.translate(0, (1 - e) * H * .05);
      }
      if (mo.wipe) { ctx.save(); ctx.beginPath(); ctx.rect(W * (1 - e), 0, W * e + 2, H); ctx.clip(); }
      if (mo.blur) ctx.filter = 'blur(' + ((1 - e) * 9).toFixed(1) + 'px)';
      tpl.draw(ctx, W, H, p, o, T, M);
      if (mo.blur) ctx.filter = 'none';
      if (mo.wipe) ctx.restore();
      if (scaled) ctx.restore();
    }
  } catch (err) {
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  }
  ctx.restore();
}
/* إطار ثابت للمعاينة في الجاليري — من غير أي حركة مستمرة */
const POSTER_P = { fade: .8, pop: .82, slide: .8, rise: .8, wipe: .92, zoom: .8, blur: .86, snap: .8 };
function posterP(tpl) { return tpl.legacy ? .75 : (POSTER_P[tpl.m] || .8); }
