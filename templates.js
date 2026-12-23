/* ============ ورشة — مكتبة القوالب (محرك الرسم) ============ */
const FONT = '"Tajawal", system-ui, sans-serif';
const SERIF = '"Cormorant Garamond", serif';
const TPL = [];
const reg = t => TPL.push(t);

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = {
  out: p => 1 - Math.pow(1 - p, 3),
  inOut: p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2,
  back: p => 1 + 2.2 * Math.pow(p - 1, 3) + 1.2 * Math.pow(p - 1, 2),
  expo: p => p === 1 ? 1 : 1 - Math.pow(2, -10 * p),
};
function rnd(seed) { let s = seed; return () => (s = (s * 9301 + 49297) % 233280) / 233280; }

function grad(ctx, W, H, c1, c2, ang = 90) {
  const a = ang * Math.PI / 180, x = Math.cos(a), y = Math.sin(a);
  const g = ctx.createLinearGradient(W / 2 - x * W / 2, H / 2 - y * H / 2, W / 2 + x * W / 2, H / 2 + y * H / 2);
  g.addColorStop(0, c1); g.addColorStop(1, c2); return g;
}
function radial(ctx, W, H, x, y, r, c1, c2) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, c1); g.addColorStop(1, c2); return g;
}
function fitText(ctx, text, maxW, size, weight = 800, font = FONT) {
  let s = size;
  do { ctx.font = `${weight} ${s}px ${font}`; if (ctx.measureText(text).width <= maxW) break; s -= Math.max(2, s * .04); } while (s > 12);
  return s;
}
function text(ctx, str, x, y, { size = 64, weight = 800, color = '#fff', align = 'center', font = FONT, spacing = 0, alpha = 1, glow = 0 } = {}) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.direction = 'rtl';
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.font = `${weight} ${size}px ${font}`;
  if ('letterSpacing' in ctx) ctx.letterSpacing = spacing + 'px';
  if (glow) { ctx.shadowColor = color; ctx.shadowBlur = glow; }
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
  ctx.restore();
}
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  if (ctx.roundRect) { ctx.roundRect(x, y, w, h, r); return; }
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function vignette(ctx, W, H, a = .55) {
  const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .2, W / 2, H / 2, Math.max(W, H) * .78);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}

/* ---------------- 1) بريق الذهب ---------------- */
reg({
  id: 'gold', name: 'بريق الذهب', cat: 'افتتاحيات', dur: 4,
  ar: 'افتتاحية ذهبية بجزيئات واسم بيلمع',
  fields: [
    { k: 't1', label: 'الاسم', def: 'ورشة' },
    { k: 't2', label: 'السطر تحت', def: 'MAHMOUD SHERIF' },
    { k: 'c1', label: 'اللون', def: '#d8b26a', type: 'color' },
    { k: 'c2', label: 'الخلفية', def: '#08080c', type: 'color' },
  ],
  draw(ctx, W, H, p, o) {
    ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = radial(ctx, W, H, W / 2, H / 2, W * .75, 'rgba(216,178,106,.20)', 'rgba(0,0,0,0)');
    ctx.fillRect(0, 0, W, H);
    const r = rnd(7), n = 90;
    for (let i = 0; i < n; i++) {
      const x = r() * W, y = (1 - ((r() * 1.4 + p * .55) % 1)) * H, s = 1 + r() * 2.6;
      ctx.globalAlpha = .18 + .55 * Math.abs(Math.sin(p * 6 + i));
      ctx.fillStyle = o.c1; ctx.beginPath(); ctx.arc(x, y, s, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
    const e = ease.out(clamp((p - .12) / .45));
    const size = Math.min(W, H) * .17;
    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.scale(.94 + .06 * e, .94 + .06 * e);
    ctx.globalAlpha = e;
    ctx.filter = `blur(${(1 - e) * 12}px)`;
    text(ctx, o.t1, 0, 0, { size, weight: 800, color: o.c1, spacing: 8, glow: 40 });
    ctx.filter = 'none';
    ctx.restore();
    const lw = W * .22 * ease.out(clamp((p - .35) / .4));
    ctx.strokeStyle = o.c1; ctx.globalAlpha = .75; ctx.lineWidth = Math.max(1, W / 900);
    ctx.beginPath(); ctx.moveTo(W / 2 - lw, H / 2 + size * .62); ctx.lineTo(W / 2 + lw, H / 2 + size * .62); ctx.stroke();
    text(ctx, o.t2, W / 2, H / 2 + size * .95, { size: Math.max(11, W * .016), weight: 400, color: 'rgba(255,255,255,.6)', spacing: 12, alpha: ease.out(clamp((p - .5) / .4)) });
    vignette(ctx, W, H, .5);
  }
});

/* ---------------- 2) نيون القاهرة ---------------- */
reg({
  id: 'neon', name: 'نيون القاهرة', cat: 'افتتاحيات', dur: 4,
  ar: 'افتتاحية نيون بوميض وشبكة أرضية',
  fields: [
    { k: 't1', label: 'النص', def: 'ورشة' },
    { k: 't2', label: 'السطر تحت', def: 'أدوات الصور والفيديو' },
    { k: 'c1', label: 'لون النيون', def: '#ff3d8b', type: 'color' },
    { k: 'c2', label: 'الخلفية', def: '#0b0614', type: 'color' },
  ],
  draw(ctx, W, H, p, o) {
    ctx.fillStyle = grad(ctx, W, H, o.c2, '#000', 90); ctx.fillRect(0, 0, W, H);
    const hz = H * .62;
    ctx.strokeStyle = 'rgba(255,61,139,.22)'; ctx.lineWidth = 1;
    for (let i = 0; i <= 16; i++) {
      const x = (i / 16 - .5) * W * 2.4;
      ctx.beginPath(); ctx.moveTo(W / 2 + x * .12, hz); ctx.lineTo(W / 2 + x, H); ctx.stroke();
    }
    for (let i = 0; i < 12; i++) {
      const q = ((i / 12) + p * .6) % 1;
      const y = hz + Math.pow(q, 2.2) * (H - hz);
      ctx.globalAlpha = .35 * (1 - q);
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = radial(ctx, W, H, W / 2, hz, W * .5, 'rgba(255,61,139,.28)', 'rgba(0,0,0,0)');
    ctx.fillRect(0, 0, W, H);
    const on = Math.sin(p * 42) > -.55 ? 1 : .35;
    const size = fitText(ctx, o.t1, W * .78, Math.min(W, H) * .2);
    ctx.save();
    ctx.globalAlpha = clamp(p * 4) * on;
    ctx.shadowColor = o.c1; ctx.shadowBlur = 34;
    text(ctx, o.t1, W / 2, H * .42, { size, weight: 800, color: '#fff', spacing: 4 });
    ctx.shadowBlur = 0; ctx.globalAlpha = .5 * on;
    text(ctx, o.t1, W / 2 + 3, H * .42, { size, weight: 800, color: '#00e5ff', spacing: 4 });
    ctx.restore();
    text(ctx, o.t2, W / 2, H * .42 + size * .78, { size: Math.max(12, W * .019), weight: 500, color: o.c1, spacing: 6, alpha: ease.out(clamp((p - .3) / .4)) });
    vignette(ctx, W, H, .6);
  }
});

/* ---------------- 3) شرارة الضوء ---------------- */
reg({
  id: 'sweep', name: 'شرارة', cat: 'عناوين', dur: 3,
  ar: 'عنوان بضوء بيعدّي عليه',
  fields: [
    { k: 't1', label: 'العنوان', def: 'توليد فيديو' },
    { k: 't2', label: 'تحت العنوان', def: 'من نص أو صورة — مجانًا' },
    { k: 'c1', label: 'اللون', def: '#8fd6ff', type: 'color' },
    { k: 'c2', label: 'الخلفية', def: '#07090f', type: 'color' },
  ],
  draw(ctx, W, H, p, o) {
    ctx.fillStyle = grad(ctx, W, H, o.c2, '#000', 115); ctx.fillRect(0, 0, W, H);
    const size = fitText(ctx, o.t1, W * .8, Math.min(W, H) * .13);
    const y = H * .5;
    const e = ease.out(clamp(p / .35));
    text(ctx, o.t1, W / 2, y, { size, weight: 800, color: 'rgba(255,255,255,.94)', alpha: e, spacing: 2 });
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
    const sx = (-.4 + (p * 1.9)) * W;
    const g = ctx.createLinearGradient(sx - W * .18, 0, sx + W * .18, 0);
    g.addColorStop(0, 'rgba(143,214,255,0)'); g.addColorStop(.5, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(143,214,255,0)');
    ctx.globalCompositeOperation = 'source-atop';
    ctx.globalAlpha = .85 * clamp((p - .15) / .1) * clamp((1 - p) / .12);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.restore();
    const lw = W * .3 * ease.out(clamp((p - .2) / .45));
    ctx.strokeStyle = o.c1; ctx.globalAlpha = .8; ctx.lineWidth = Math.max(1.2, W / 700);
    ctx.beginPath(); ctx.moveTo(W / 2 - lw, y + size * .78); ctx.lineTo(W / 2 + lw, y + size * .78); ctx.stroke();
    text(ctx, o.t2, W / 2, y + size * 1.15, { size: Math.max(12, W * .019), weight: 400, color: 'rgba(255,255,255,.62)', alpha: ease.out(clamp((p - .35) / .35)) });
    vignette(ctx, W, H, .55);
  }
});

/* ---------------- 4) مينيمال ---------------- */
reg({
  id: 'minimal', name: 'مينيمال', cat: 'عناوين', dur: 3,
  ar: 'عنوان هادي بخطوط رفيعة',
  fields: [
    { k: 't1', label: 'العنوان', def: 'المونتاج' },
    { k: 't2', label: 'السطر تحت', def: 'قص · دمج · كروما' },
    { k: 'c1', label: 'اللون', def: '#ece8de', type: 'color' },
    { k: 'c2', label: 'الخلفية', def: '#0d0e12', type: 'color' },
  ],
  draw(ctx, W, H, p, o) {
    ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
    const e = ease.out(clamp(p / .5));
    const size = fitText(ctx, o.t1, W * .7, Math.min(W, H) * .12);
    const cy = H / 2;
    ctx.strokeStyle = o.c1; ctx.globalAlpha = .5; ctx.lineWidth = Math.max(1, W / 1100);
    const lw = W * .16 * e;
    ctx.beginPath(); ctx.moveTo(W / 2 - lw, cy - size * .95); ctx.lineTo(W / 2 + lw, cy - size * .95); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(W / 2 - lw, cy + size * .95); ctx.lineTo(W / 2 + lw, cy + size * .95); ctx.stroke();
    ctx.globalAlpha = 1;
    text(ctx, o.t1, W / 2, cy, { size, weight: 500, color: o.c1, alpha: ease.out(clamp((p - .12) / .5)), spacing: 3 });
    text(ctx, o.t2, W / 2, cy + size * 1.35, { size: Math.max(11, W * .016), weight: 400, color: 'rgba(236,232,222,.55)', alpha: ease.out(clamp((p - .4) / .4)), spacing: 5 });
  }
});

/* ---------------- 5) سينمائي ---------------- */
reg({
  id: 'cine', name: 'سينمائي', cat: 'افتتاحيات', dur: 5,
  ar: 'افتتاحية بأشرطة سينما وزوم بطيء',
  fields: [
    { k: 't1', label: 'العنوان', def: 'الحلقة الأولى' },
    { k: 't2', label: 'السطر تحت', def: 'قصة من ورشة' },
    { k: 'c1', label: 'اللون', def: '#f2dfb4', type: 'color' },
    { k: 'c2', label: 'الخلفية', def: '#05060a', type: 'color' },
  ],
  draw(ctx, W, H, p, o) {
    ctx.fillStyle = grad(ctx, W, H, '#101827', o.c2, 100); ctx.fillRect(0, 0, W, H);
    const z = 1 + p * .12;
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z);
    ctx.fillStyle = radial(ctx, W, H, W * .62, H * .38, W * .6, 'rgba(120,160,220,.22)', 'rgba(0,0,0,0)');
    ctx.fillRect(-W, -H, W * 2, H * 2);
    ctx.restore();
    const bar = H * .1 * ease.out(clamp(p / .5));
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, bar); ctx.fillRect(0, H - bar, W, bar);
    const size = fitText(ctx, o.t1, W * .74, Math.min(W, H) * .11);
    text(ctx, o.t1, W / 2, H * .48, { size, weight: 500, color: o.c1, alpha: ease.out(clamp((p - .2) / .5)), spacing: 10, font: SERIF });
    text(ctx, o.t2, W / 2, H * .48 + size * .92, { size: Math.max(11, W * .015), weight: 400, color: 'rgba(255,255,255,.55)', alpha: ease.out(clamp((p - .45) / .4)), spacing: 8 });
    vignette(ctx, W, H, .7);
  }
});

/* ---------------- 6) عدّ تنازلي ---------------- */
reg({
  id: 'countdown', name: 'عدّ تنازلي', cat: 'افتتاحيات', dur: 4,
  ar: '٣ · ٢ · ١ قبل بداية الفيديو',
  fields: [
    { k: 't1', label: 'النص بعد العد', def: 'يلا بينا' },
    { k: 'c1', label: 'اللون', def: '#e7b96a', type: 'color' },
    { k: 'c2', label: 'الخلفية', def: '#0a0a10', type: 'color' },
  ],
  draw(ctx, W, H, p, o) {
    ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
    const step = Math.min(2, Math.floor(p * 3));
    const local = (p * 3) % 1;
    const num = 3 - step;
    const R = Math.min(W, H) * .22;
    const cx0 = W / 2, cy0 = H / 2;
    ctx.strokeStyle = 'rgba(255,255,255,.08)'; ctx.lineWidth = Math.max(2, W / 260);
    ctx.beginPath(); ctx.arc(cx0, cy0, R, 0, 7); ctx.stroke();
    ctx.strokeStyle = o.c1; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(cx0, cy0, R, -Math.PI / 2, -Math.PI / 2 + 7 * local); ctx.stroke();
    const s = R * (1.15 - .15 * ease.out(local));
    text(ctx, String(num), cx0, cy0 + R * .04, { size: s, weight: 800, color: o.c1, alpha: clamp(1 - local * .35) });
    if (p > .999) text(ctx, o.t1, cx0, cy0, { size: R * .5, weight: 800, color: '#fff' });
    vignette(ctx, W, H, .55);
  }
});

/* ---------------- 7) كابشن عربي ---------------- */
reg({
  id: 'lowerthird', name: 'كابشن عربي', cat: 'كابشن', dur: 5,
  ar: 'شريط اسم ومهنة بيظهر تحت',
  fields: [
    { k: 't1', label: 'الاسم', def: 'محمود شريف' },
    { k: 't2', label: 'الوصف', def: 'مصمم فيديو' },
    { k: 'c1', label: 'اللون', def: '#c9a25c', type: 'color' },
    { k: 'c2', label: 'الخلفية', def: '#0b0c11', type: 'color' },
  ],
  draw(ctx, W, H, p, o) {
    ctx.fillStyle = grad(ctx, W, H, '#12141c', o.c2, 120); ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = radial(ctx, W, H, W * .7, H * .3, W * .5, 'rgba(201,162,92,.10)', 'rgba(0,0,0,0)');
    ctx.fillRect(0, 0, W, H);
    const inP = ease.out(clamp((p - .05) / .25)), outP = ease.out(clamp((p - .8) / .2));
    const bw = W * .52, bh = H * .19, x = W - bw - W * .06 + (1 - inP) * bw * .4 + outP * bw * .5, y = H * .72;
    ctx.globalAlpha = inP * (1 - outP);
    ctx.fillStyle = 'rgba(10,11,16,.86)'; roundRect(ctx, x, y, bw, bh, bh * .12); ctx.fill();
    ctx.fillStyle = o.c1; roundRect(ctx, x + bw - W * .006, y, W * .006, bh, 3); ctx.fill();
    text(ctx, o.t1, x + bw - W * .028, y + bh * .38, { size: fitText(ctx, o.t1, bw * .78, bh * .34), weight: 700, color: '#fff', align: 'right' });
    text(ctx, o.t2, x + bw - W * .028, y + bh * .72, { size: bh * .17, weight: 400, color: o.c1, align: 'right', spacing: 1 });
    ctx.globalAlpha = 1;
    vignette(ctx, W, H, .5);
  }
});

/* ---------------- 8) كابشن كاريوكي ---------------- */
reg({
  id: 'karaoke', name: 'كابشن كاريوكي', cat: 'كابشن', dur: 6,
  ar: 'الكلام بيظهر كلمة كلمة مع الصوت',
  fields: [
    { k: 't1', label: 'الجملة', def: 'كل أداة مجانية في مكان واحد' },
    { k: 'c1', label: 'لون الكلمة', def: '#ffd479', type: 'color' },
    { k: 'c2', label: 'الخلفية', def: '#08090d', type: 'color' },
  ],
  draw(ctx, W, H, p, o) {
    ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
    const words = o.t1.trim().split(/\s+/).filter(Boolean);
    const size = Math.min(W, H) * .1;
    ctx.font = `800 ${size}px ${FONT}`;
    const gaps = size * .28;
    const widths = words.map(w => ctx.measureText(w).width);
    const total = widths.reduce((a, b) => a + b, 0) + gaps * (words.length - 1);
    let x = W / 2 + total / 2, y = H * .62;
    const idx = Math.min(words.length - 1, Math.floor(p * words.length * 1.05));
    words.forEach((w, i) => {
      const shown = i <= idx;
      const isCur = i === idx;
      const ww = widths[i];
      const sc = isCur ? 1 + .06 * Math.sin(clamp((p * words.length * 1.05 - idx)) * Math.PI) : 1;
      ctx.save();
      ctx.translate(x - ww / 2, y); ctx.scale(sc, sc);
      text(ctx, w, 0, 0, { size, weight: 800, color: isCur ? o.c1 : '#fff', alpha: shown ? 1 : 0 });
      ctx.restore();
      x -= ww + gaps;
    });
    ctx.fillStyle = 'rgba(255,212,121,.18)'; ctx.fillRect(W * .12, H * .78, W * .76 * clamp(p * 1.05), Math.max(2, H * .006));
    ctx.fillStyle = o.c1; ctx.fillRect(W * .12, H * .78, W * .76 * clamp(p * 1.05), Math.max(2, H * .006));
  }
});

/* ---------------- 9) عنوان تيك توك ---------------- */
reg({
  id: 'tiktok', name: 'عنوان تيك توك', cat: 'سوشيال', dur: 4,
  ar: 'عنوان كبير بيتردّد — مناسب ٩:١٦',
  fields: [
    { k: 't1', label: 'العنوان', def: '٣ حاجات هتغير شغلك' },
    { k: 't2', label: 'تحت العنوان', def: 'اسمع للآخر' },
    { k: 'c1', label: 'اللون', def: '#ff4d6d', type: 'color' },
    { k: 'c2', label: 'الخلفية', def: '#0a0710', type: 'color' },
  ],
  draw(ctx, W, H, p, o) {
    ctx.fillStyle = grad(ctx, W, H, '#1a0d22', o.c2, 120); ctx.fillRect(0, 0, W, H);
    const blobs = [[.25, .3, .34, o.c1], [.78, .62, .3, '#4d7cff'], [.5, .85, .26, '#ffb84d']];
    blobs.forEach(([bx, by, br, c], i) => {
      const ox = Math.sin(p * 3 + i) * W * .04, oy = Math.cos(p * 2.4 + i) * H * .03;
      ctx.fillStyle = radial(ctx, W, H, W * bx + ox, H * by + oy, Math.max(W, H) * br, c + '55', 'rgba(0,0,0,0)');
      ctx.fillRect(0, 0, W, H);
    });
    const e = ease.back(clamp((p - .06) / .3));
    const lines = o.t1.split('\n');
    const size = Math.min(W, H) * .12;
    ctx.save(); ctx.translate(W / 2, H * .45); ctx.scale(e, e);
    lines.forEach((ln, i) => {
      text(ctx, ln, 0, (i - (lines.length - 1) / 2) * size * 1.15, { size, weight: 800, color: '#fff' });
    });
    ctx.restore();
    const chip = ease.out(clamp((p - .35) / .3));
    ctx.globalAlpha = chip;
    ctx.font = `700 ${Math.max(12, W * .024)}px ${FONT}`;
    const tw = ctx.measureText(o.t2).width + W * .07;
    ctx.fillStyle = o.c1; roundRect(ctx, W / 2 - tw / 2, H * .66, tw, H * .075, H * .04); ctx.fill();
    text(ctx, o.t2, W / 2, H * .66 + H * .0375, { size: Math.max(12, W * .024), weight: 700, color: '#12040a' });
    ctx.globalAlpha = 1;
  }
});

/* ---------------- 10) ستوري ---------------- */
reg({
  id: 'story', name: 'ستوري إنستجرام', cat: 'سوشيال', dur: 6,
  ar: 'ستوري ٩:١٦ بشريط تقدم ودعوة',
  fields: [
    { k: 't1', label: 'العنوان', def: 'قوالب جاهزة' },
    { k: 't2', label: 'السطر تحت', def: 'اختار وعدّل وصدّر' },
    { k: 'c1', label: 'اللون', def: '#7fd6a0', type: 'color' },
    { k: 'c2', label: 'الخلفية', def: '#06120e', type: 'color' },
  ],
  draw(ctx, W, H, p, o) {
    ctx.fillStyle = grad(ctx, W, H, '#0b2a22', o.c2, 100); ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = radial(ctx, W, H, W * .5, H * .3, W * .7, 'rgba(127,214,160,.20)', 'rgba(0,0,0,0)');
    ctx.fillRect(0, 0, W, H);
    const pad = W * .06;
    ctx.fillStyle = 'rgba(255,255,255,.16)'; roundRect(ctx, pad, pad * .8, W - pad * 2, Math.max(2, H * .004), 9); ctx.fill();
    ctx.fillStyle = o.c1; roundRect(ctx, pad, pad * .8, (W - pad * 2) * clamp(p * 1.05), Math.max(2, H * .004), 9); ctx.fill();
    const size = fitText(ctx, o.t1, W * .8, Math.min(W, H) * .13);
    text(ctx, o.t1, W / 2, H * .46, { size, weight: 800, color: '#fff', alpha: ease.out(clamp(p / .25)) });
    text(ctx, o.t2, W / 2, H * .46 + size * .85, { size: Math.max(12, W * .038), weight: 400, color: 'rgba(255,255,255,.7)', alpha: ease.out(clamp((p - .15) / .3)) });
    const b = ease.out(clamp((p - .35) / .3));
    ctx.globalAlpha = b;
    const bw = W * .56, bh = H * .075;
    ctx.fillStyle = o.c1; roundRect(ctx, W / 2 - bw / 2, H * .66, bw, bh, bh / 2); ctx.fill();
    text(ctx, 'اعرف أكتر', W / 2, H * .66 + bh / 2, { size: Math.max(12, W * .036), weight: 700, color: '#04120c' });
    ctx.globalAlpha = 1;
  }
});

/* ---------------- 11) انتقال وميض ---------------- */
reg({
  id: 'flash', name: 'انتقال وميض', cat: 'انتقالات', dur: 1.2,
  ar: 'وميض أبيض بين مشهدين',
  fields: [{ k: 'c1', label: 'لون الوميض', def: '#ffffff', type: 'color' }, { k: 'c2', label: 'الخلفية', def: '#05060a', type: 'color' }],
  draw(ctx, W, H, p, o) {
    ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
    const a = Math.pow(Math.sin(p * Math.PI), .6);
    ctx.save(); ctx.translate(W / 2, H / 2); const z = 1 + .35 * a; ctx.scale(z, z);
    ctx.fillStyle = radial(ctx, W, H, 0, 0, Math.max(W, H) * .6, o.c1 + 'cc', 'rgba(0,0,0,0)');
    ctx.fillRect(-W, -H, W * 2, H * 2); ctx.restore();
    ctx.globalAlpha = a; ctx.fillStyle = o.c1; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
  }
});

/* ---------------- 12) انتقال شرائح ---------------- */
reg({
  id: 'slices', name: 'انتقال شرائح', cat: 'انتقالات', dur: 1.2,
  ar: 'شرائح مايلة بتمسح الشاشة',
  fields: [{ k: 'c1', label: 'اللون', def: '#c9a25c', type: 'color' }, { k: 'c2', label: 'الخلفية', def: '#05060a', type: 'color' }],
  draw(ctx, W, H, p, o) {
    ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
    const n = 5, sw = W / n * 1.6;
    for (let i = 0; i < n; i++) {
      const q = clamp((p - i * .07) / .6);
      const e = ease.inOut(q);
      const x = W + sw - e * (W + sw * 2) - i * W / n;
      ctx.save();
      ctx.fillStyle = i % 2 ? o.c1 : '#14161d';
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + sw, 0); ctx.lineTo(x + sw - H * .35, H); ctx.lineTo(x - H * .35, H); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
  }
});

/* ---------------- 13) انتقال جليتش ---------------- */
reg({
  id: 'glitch', name: 'انتقال جليتش', cat: 'انتقالات', dur: 1,
  ar: 'تشويش وشرائح RGB بين المشاهد',
  fields: [{ k: 'c1', label: 'اللون', def: '#00e5ff', type: 'color' }, { k: 'c2', label: 'الخلفية', def: '#0a0a12', type: 'color' }],
  draw(ctx, W, H, p, o) {
    ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
    const r = rnd(Math.floor(p * 30) + 3);
    for (let i = 0; i < 26; i++) {
      const y = r() * H, h = 2 + r() * H * .06, dx = (r() - .5) * W * .3 * (1 - p);
      ctx.globalAlpha = .25 + r() * .55;
      ctx.fillStyle = [o.c1, '#ff2d75', '#fff'][i % 3];
      ctx.fillRect(dx, y, W, h);
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(0, 0, W, H);
  }
});

/* ---------------- 14) لوغو ستينج ---------------- */
reg({
  id: 'logosting', name: 'لوغو ستينج', cat: 'لوغو', dur: 4,
  ar: 'دايرة بتترسم واسمك بيظهر',
  fields: [
    { k: 't1', label: 'الاسم', def: 'ورشة' },
    { k: 't2', label: 'تحت الاسم', def: 'WARSHA' },
    { k: 'c1', label: 'اللون', def: '#c9a25c', type: 'color' },
    { k: 'c2', label: 'الخلفية', def: '#07080c', type: 'color' },
  ],
  draw(ctx, W, H, p, o) {
    ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
    const R = Math.min(W, H) * .17, cx0 = W / 2, cy0 = H * .45;
    const ring = ease.inOut(clamp(p / .55));
    ctx.strokeStyle = o.c1; ctx.lineWidth = Math.max(2, W / 420); ctx.lineCap = 'round';
    ctx.globalAlpha = .9;
    ctx.beginPath(); ctx.arc(cx0, cy0, R, -Math.PI / 2, -Math.PI / 2 + 7 * ring); ctx.stroke();
    ctx.globalAlpha = .25; ctx.lineWidth = Math.max(1, W / 900);
    ctx.beginPath(); ctx.arc(cx0, cy0, R * 1.22, 0, 7); ctx.stroke();
    ctx.globalAlpha = 1;
    const mark = ease.back(clamp((p - .25) / .3));
    ctx.save(); ctx.translate(cx0, cy0); ctx.scale(mark, mark);
    text(ctx, o.t1.slice(0, 1), 0, 0, { size: R * .95, weight: 800, color: o.c1 });
    ctx.restore();
    text(ctx, o.t1, W / 2, cy0 + R * 1.9, { size: fitText(ctx, o.t1, W * .6, Math.min(W, H) * .1), weight: 800, color: '#fff', alpha: ease.out(clamp((p - .45) / .3)), spacing: 6 });
    text(ctx, o.t2, W / 2, cy0 + R * 2.6, { size: Math.max(10, W * .014), weight: 400, color: 'rgba(255,255,255,.5)', alpha: ease.out(clamp((p - .6) / .3)), spacing: 14 });
    vignette(ctx, W, H, .5);
  }
});

/* ---------------- 15) عرض وسعر ---------------- */
reg({
  id: 'price', name: 'عرض وسعر', cat: 'عروض', dur: 5,
  ar: 'كارت سعر بعدّاد ودعوة للطلب',
  fields: [
    { k: 't1', label: 'العنوان', def: 'باقة المونتاج' },
    { k: 't2', label: 'السعر', def: '1500' },
    { k: 't3', label: 'تحت السعر', def: 'جنيه / فيديو' },
    { k: 'c1', label: 'اللون', def: '#7fd6a0', type: 'color' },
    { k: 'c2', label: 'الخلفية', def: '#070c0a', type: 'color' },
  ],
  draw(ctx, W, H, p, o) {
    ctx.fillStyle = grad(ctx, W, H, '#0d1a16', o.c2, 100); ctx.fillRect(0, 0, W, H);
    const e = ease.out(clamp(p / .3));
    const cw = W * .62, ch = H * .62, x = (W - cw) / 2, y = (H - ch) / 2;
    ctx.globalAlpha = e;
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(.94 + .06 * e, .94 + .06 * e); ctx.translate(-W / 2, -H / 2);
    ctx.fillStyle = 'rgba(12,20,17,.92)'; roundRect(ctx, x, y, cw, ch, H * .04); ctx.fill();
    ctx.strokeStyle = 'rgba(127,214,160,.35)'; ctx.lineWidth = Math.max(1, W / 900); ctx.stroke();
    text(ctx, o.t1, W / 2, y + ch * .2, { size: fitText(ctx, o.t1, cw * .8, ch * .12), weight: 700, color: 'rgba(255,255,255,.85)' });
    const n = parseFloat(String(o.t2).replace(/[^\d.]/g, '')) || 0;
    const shown = Math.round(n * ease.out(clamp((p - .15) / .55)));
    text(ctx, String(shown), W / 2, y + ch * .5, { size: ch * .26, weight: 800, color: o.c1 });
    text(ctx, o.t3, W / 2, y + ch * .68, { size: ch * .07, weight: 400, color: 'rgba(255,255,255,.6)' });
    const b = ease.out(clamp((p - .55) / .3));
    ctx.globalAlpha = e * b;
    ctx.fillStyle = o.c1; roundRect(ctx, W / 2 - cw * .3, y + ch * .78, cw * .6, ch * .12, ch * .06); ctx.fill();
    text(ctx, 'اطلب دلوقتي', W / 2, y + ch * .84, { size: ch * .055, weight: 700, color: '#04120c' });
    ctx.restore();
    ctx.globalAlpha = 1;
    vignette(ctx, W, H, .45);
  }
});

/* ---------------- 16) قبل وبعد ---------------- */
reg({
  id: 'ba', name: 'قبل وبعد', cat: 'عروض', dur: 5,
  ar: 'مقارنة قبل/بعد بمقبض بيتحرك',
  fields: [
    { k: 't1', label: 'كلمة قبل', def: 'قبل' },
    { k: 't2', label: 'كلمة بعد', def: 'بعد' },
    { k: 'c1', label: 'اللون', def: '#c9a25c', type: 'color' },
    { k: 'c2', label: 'الخلفية', def: '#08090d', type: 'color' },
  ],
  draw(ctx, W, H, p, o) {
    const split = W * (.25 + .5 * ease.inOut(clamp((p - .1) / .7)));
    ctx.fillStyle = '#20242e'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#3a4152';
    for (let i = 0; i < 8; i++) { ctx.globalAlpha = .5; ctx.fillRect(0, i * H / 8, W, H / 16); }
    ctx.globalAlpha = 1;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, split, H); ctx.clip();
    ctx.fillStyle = grad(ctx, W, H, '#15171e', o.c2, 90); ctx.fillRect(0, 0, W, H);
    text(ctx, o.t1, split / 2, H * .5, { size: Math.min(W, H) * .12, weight: 800, color: 'rgba(255,255,255,.35)' });
    ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.rect(split, 0, W - split, H); ctx.clip();
    ctx.fillStyle = grad(ctx, W, H, '#2a2318', '#0d0f14', 90); ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = radial(ctx, W, H, W * .75, H * .5, W * .4, 'rgba(201,162,92,.25)', 'rgba(0,0,0,0)');
    ctx.fillRect(0, 0, W, H);
    text(ctx, o.t2, split + (W - split) / 2, H * .5, { size: Math.min(W, H) * .12, weight: 800, color: o.c1 });
    ctx.restore();
    ctx.fillStyle = '#fff'; ctx.fillRect(split - W * .002, 0, W * .004, H);
    ctx.beginPath(); ctx.arc(split, H * .5, H * .045, 0, 7); ctx.fillStyle = '#fff'; ctx.fill();
    text(ctx, '‹ ›', split, H * .5, { size: H * .045, weight: 700, color: '#111' });
  }
});

/* ---------------- محرك المعاينة والتصدير ---------------- */
const CATS = ['الكل', 'افتتاحيات', 'عناوين', 'كابشن', 'انتقالات', 'سوشيال', 'عروض', 'لوغو', 'نهاية', 'تعليمي', 'اقتباسات', 'أخبار', 'بيانات'];
const AR = (n) => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);

function tplById(id) { return TPL.find(t => t.id === id); }

function drawFrame(ctx, W, H, tpl, p, o) {
  ctx.save();
  ctx.clearRect(0, 0, W, H);
  try { tpl.draw(ctx, W, H, p, o); } catch (e) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); }
  ctx.restore();
}
