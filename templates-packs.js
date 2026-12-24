/* ============ ورشة — كتالوج القوالب ============
   الجزء الأول: القوالب القديمة المرسومة بالإيد (نصها الأصلي).
   الجزء الثاني: قوالب مولّدة من النظام — تخطيط × لوحة ألوان × مقاس خط × حركة × نسبة أبعاد. */
/* ---------- قوالب قديمة ---------- */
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

/* ---------------- 4) بسيط ---------------- */
reg({
  id: 'minimal', name: 'بسيط', cat: 'عناوين', dur: 3,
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
/* ---------- حزم القوالب القديمة ---------- */
/* ============ حزمة ١ — افتتاحيات ============ */
(function () {
  const base = (t1, t2, c1, c2) => [
    { k: 't1', label: 'الاسم', def: t1 },
    { k: 't2', label: 'السطر تحت', def: t2 },
    { k: 'c1', label: 'اللون', def: c1, type: 'color' },
    { k: 'c2', label: 'الخلفية', def: c2, type: 'color' },
  ];
  const title = (ctx, W, H, o, y, sizeK, alpha, spacing) => {
    const s = fitText(ctx, o.t1, W * .78, Math.min(W, H) * (sizeK || .15));
    text(ctx, o.t1, W / 2, y, { size: s, weight: 800, color: o.c1, alpha, spacing: spacing || 0, glow: 22 });
    return s;
  };

  reg({ id: 'o-rings', name: 'حلقات', cat: 'افتتاحيات', dur: 4, ar: 'حلقات بتتوسّع والاسم في النص', fields: base('ورشة', 'أدوات مجانية', '#c9a25c', '#07080c'),
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 6; i++) {
        const q = clamp((p * 1.4 - i * .12));
        ctx.strokeStyle = o.c1; ctx.globalAlpha = .35 * (1 - q);
        ctx.lineWidth = Math.max(1, W / 700);
        ctx.beginPath(); ctx.arc(W / 2, H / 2, 40 + q * Math.max(W, H) * .55, 0, 7); ctx.stroke();
      }
      ctx.globalAlpha = 1;
      title(ctx, W, H, o, H / 2, .16, ease.out(clamp((p - .1) / .4)), 4);
      text(ctx, o.t2, W / 2, H / 2 + H * .13, { size: W * .018, color: 'rgba(255,255,255,.6)', alpha: ease.out(clamp((p - .4) / .3)) });
    } });

  reg({ id: 'o-gridpulse', name: 'شبكة نابضة', cat: 'افتتاحيات', dur: 4, ar: 'شبكة نقط بتتنبض حوالين العنوان', fields: base('ورشة', 'كل الأدوات في مكان', '#7fd6a0', '#06100c'),
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const step = Math.max(24, W / 26);
      for (let x = step / 2; x < W; x += step) for (let y = step / 2; y < H; y += step) {
        const d = Math.hypot(x - W / 2, y - H / 2) / Math.max(W, H);
        const s = 1.2 + 2.4 * Math.max(0, Math.sin(p * 6 - d * 8));
        ctx.globalAlpha = .10 + .35 * Math.max(0, Math.sin(p * 6 - d * 8));
        ctx.fillStyle = o.c1; ctx.beginPath(); ctx.arc(x, y, s, 0, 7); ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = radial(ctx, W, H, W / 2, H / 2, W * .35, o.c2 + 'ee', 'rgba(0,0,0,0)'); ctx.fillRect(0, 0, W, H);
      title(ctx, W, H, o, H / 2, .15, ease.out(clamp(p / .3)), 6);
      text(ctx, o.t2, W / 2, H / 2 + H * .12, { size: W * .017, color: 'rgba(255,255,255,.55)', alpha: ease.out(clamp((p - .35) / .3)), spacing: 2 });
    } });

  reg({ id: 'o-aurora', name: 'شفق', cat: 'افتتاحيات', dur: 5, ar: 'أشرطة ضوء بتتموّج ورا الاسم', fields: base('ورشة', 'استوديو الفيديو', '#8fd6ff', '#050a14'),
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      for (let b = 0; b < 4; b++) {
        ctx.beginPath();
        for (let x = 0; x <= W; x += W / 40) {
          const y = H * (.3 + b * .12) + Math.sin(x / W * 6 + p * 5 + b) * H * .07;
          x ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath();
        const g = ctx.createLinearGradient(0, H * .2, 0, H);
        g.addColorStop(0, o.c1 + '55'); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g; ctx.fill();
      }
      title(ctx, W, H, o, H * .5, .17, ease.out(clamp((p - .1) / .4)), 10);
      text(ctx, o.t2, W / 2, H * .5 + H * .14, { size: W * .018, color: 'rgba(255,255,255,.6)', alpha: ease.out(clamp((p - .45) / .3)), spacing: 8 });
      vignette(ctx, W, H, .5);
    } });

  reg({ id: 'o-spot', name: 'سبوت لايت', cat: 'افتتاحيات', dur: 4, ar: 'ضوء بيتحرك ويكشف العنوان', fields: base('ورشة', 'من الفكرة للفيديو', '#ffe9b8', '#08080a'),
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const s = fitText(ctx, o.t1, W * .78, Math.min(W, H) * .17);
      ctx.save();
      text(ctx, o.t1, W / 2, H / 2, { size: s, weight: 800, color: 'rgba(255,255,255,.10)' });
      ctx.beginPath();
      const cx0 = W * (.15 + .7 * ease.inOut(clamp(p / .85))), r = Math.max(W, H) * .3;
      ctx.arc(cx0, H / 2, r, 0, 7); ctx.clip();
      text(ctx, o.t1, W / 2, H / 2, { size: s, weight: 800, color: o.c1, glow: 26 });
      ctx.restore();
      ctx.globalAlpha = .25; ctx.fillStyle = radial(ctx, W, H, cx0, H / 2, r, 'rgba(255,233,184,.5)', 'rgba(0,0,0,0)');
      ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
      text(ctx, o.t2, W / 2, H / 2 + s * .8, { size: W * .017, color: 'rgba(255,255,255,.5)', alpha: ease.out(clamp((p - .5) / .3)), spacing: 6 });
    } });

  reg({ id: 'o-stripes', name: 'شرائط', cat: 'افتتاحيات', dur: 3.5, ar: 'شرائط مايلة بتغطي وتكشف', fields: base('ورشة', 'توليد · مونتاج · صوت', '#ff7a59', '#0a0709'),
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const n = 9, sw = W * 1.8 / n;
      for (let i = 0; i < n; i++) {
        const q = clamp((p * 1.6 - i * .05) / .7);
        const x = -W * .4 + i * sw + ease.inOut(q) * W * .4;
        ctx.fillStyle = i % 2 ? o.c1 + '33' : o.c1 + '14';
        ctx.beginPath(); ctx.moveTo(x, -H * .1); ctx.lineTo(x + sw * .8, -H * .1); ctx.lineTo(x + sw * .8 + H * .5, H * 1.1); ctx.lineTo(x + H * .5, H * 1.1); ctx.closePath(); ctx.fill();
      }
      title(ctx, W, H, o, H / 2, .15, ease.out(clamp((p - .25) / .35)), 3);
      text(ctx, o.t2, W / 2, H / 2 + H * .12, { size: W * .017, color: 'rgba(255,255,255,.65)', alpha: ease.out(clamp((p - .5) / .3)) });
    } });

  reg({ id: 'o-bokeh', name: 'بوكيه', cat: 'افتتاحيات', dur: 5, ar: 'دوائر ضوء ضبابية بتطفو', fields: base('ورشة', 'أفكار تتحوّل فيديو', '#f2dfb4', '#0b0a10'),
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const r = rnd(21);
      for (let i = 0; i < 26; i++) {
        const x = r() * W, y = H - ((r() + p * .4) % 1) * H * 1.2, rad = 12 + r() * W * .12;
        const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
        g.addColorStop(0, o.c1 + '55'); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, rad, 0, 7); ctx.fill();
      }
      title(ctx, W, H, o, H / 2, .16, ease.out(clamp((p - .1) / .45)), 5);
      text(ctx, o.t2, W / 2, H / 2 + H * .13, { size: W * .017, color: 'rgba(255,255,255,.55)', alpha: ease.out(clamp((p - .4) / .35)), spacing: 5 });
    } });

  reg({ id: 'o-stars', name: 'نجوم منطلقة', cat: 'افتتاحيات', dur: 4, ar: 'نجوم بتجري ناحية الكاميرا', fields: base('ورشة', 'في الفضاء', '#ffffff', '#02030a'),
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const r = rnd(5);
      for (let i = 0; i < 120; i++) {
        const a = r() * Math.PI * 2, d0 = r(), sp = .3 + r();
        const d = ((d0 + p * sp) % 1);
        const x = W / 2 + Math.cos(a) * d * W * .8, y = H / 2 + Math.sin(a) * d * H * .8;
        const len = 2 + d * 26;
        ctx.strokeStyle = o.c1; ctx.globalAlpha = .25 + d * .6; ctx.lineWidth = 1 + d * 1.6;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - Math.cos(a) * len, y - Math.sin(a) * len); ctx.stroke();
      }
      ctx.globalAlpha = 1;
      title(ctx, W, H, o, H / 2, .17, ease.out(clamp((p - .2) / .4)), 12);
      text(ctx, o.t2, W / 2, H / 2 + H * .14, { size: W * .018, color: 'rgba(255,255,255,.6)', alpha: ease.out(clamp((p - .5) / .3)), spacing: 10 });
    } });

  reg({ id: 'o-liquid', name: 'موجة', cat: 'افتتاحيات', dur: 4, ar: 'موجة سايلة بتطلع من تحت', fields: base('ورشة', 'صوت · صورة · مونتاج', '#5ac8fa', '#04121c'),
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      for (let k = 0; k < 3; k++) {
        const base = H * (.62 + k * .1) + Math.sin(p * 3 + k) * H * .04;
        ctx.beginPath(); ctx.moveTo(0, H);
        for (let x = 0; x <= W; x += W / 30) ctx.lineTo(x, base + Math.sin(x / W * 5 + p * 4 + k) * H * .05);
        ctx.lineTo(W, H); ctx.closePath();
        ctx.fillStyle = o.c1 + (k === 0 ? '66' : k === 1 ? '3a' : '22'); ctx.fill();
      }
      title(ctx, W, H, o, H * .38, .16, ease.out(clamp(p / .35)), 6);
      text(ctx, o.t2, W / 2, H * .38 + H * .13, { size: W * .017, color: 'rgba(255,255,255,.6)', alpha: ease.out(clamp((p - .35) / .3)), spacing: 4 });
    } });

  reg({ id: 'o-mosaic', name: 'فسيفساء', cat: 'افتتاحيات', dur: 4, ar: 'مربعات بتظهر بالتتابع وتكشف الاسم', fields: base('ورشة', 'كل حاجة في مكان واحد', '#c9a25c', '#08090c'),
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const cols = 12, rows = 7, cw = W / cols, ch = H / rows, r = rnd(9);
      for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
        const q = clamp((p * 1.8 - (i + j) * .05 - r() * .2));
        if (q <= 0) continue;
        ctx.globalAlpha = .10 + .25 * q;
        ctx.fillStyle = o.c1;
        ctx.fillRect(i * cw + 1, j * ch + 1, cw - 2, ch - 2);
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(0, H * .33, W, H * .34);
      title(ctx, W, H, o, H / 2, .15, ease.out(clamp((p - .3) / .4)), 4);
      text(ctx, o.t2, W / 2, H / 2 + H * .12, { size: W * .017, color: 'rgba(255,255,255,.6)', alpha: ease.out(clamp((p - .55) / .3)) });
    } });

  reg({ id: 'o-glass', name: 'زجاج', cat: 'افتتاحيات', dur: 4, ar: 'لوح زجاجي بيعدّي على الخلفية', fields: base('ورشة', 'استوديو', '#ffffff', '#0a1018'),
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = grad(ctx, W, H, '#132030', o.c2, 110); ctx.fillRect(0, 0, W, H);
      const bw = W * .5, bh = H * .34;
      const x = W / 2 - bw / 2 + (1 - ease.out(clamp(p / .5))) * W * .3;
      ctx.fillStyle = 'rgba(255,255,255,.08)'; roundRect(ctx, x, H / 2 - bh / 2, bw, bh, 18); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.save(); ctx.beginPath(); roundRect(ctx, x, H / 2 - bh / 2, bw, bh, 18); ctx.clip();
      const g = ctx.createLinearGradient(x, 0, x + bw, bh);
      g.addColorStop(0, 'rgba(255,255,255,.16)'); g.addColorStop(.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,.1)');
      ctx.fillStyle = g; ctx.fillRect(x, H / 2 - bh / 2, bw, bh); ctx.restore();
      text(ctx, o.t1, W / 2, H / 2 - bh * .08, { size: fitText(ctx, o.t1, bw * .8, bh * .5), weight: 800, color: o.c1, alpha: ease.out(clamp((p - .2) / .4)) });
      text(ctx, o.t2, W / 2, H / 2 + bh * .26, { size: bh * .16, color: 'rgba(255,255,255,.6)', alpha: ease.out(clamp((p - .45) / .3)) });
    } });

  reg({ id: 'o-ember', name: 'جمر', cat: 'افتتاحيات', dur: 5, ar: 'شرارات نار طالعة والاسم بيلتهب', fields: base('ورشة', 'حماس من أول ثانية', '#ff8a3d', '#0d0604'),
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = grad(ctx, W, H, '#1a0a05', o.c2, 100); ctx.fillRect(0, 0, W, H);
      const r = rnd(13);
      for (let i = 0; i < 70; i++) {
        const x = r() * W, sp = .4 + r() * .8, y = H - ((r() + p * sp) % 1) * H;
        const rad = 1 + r() * 3;
        ctx.globalAlpha = .3 + .5 * Math.abs(Math.sin(p * 8 + i));
        ctx.fillStyle = i % 3 ? o.c1 : '#ffd9a0';
        ctx.beginPath(); ctx.arc(x + Math.sin(p * 3 + i) * 12, y, rad, 0, 7); ctx.fill();
      }
      ctx.globalAlpha = 1;
      title(ctx, W, H, o, H * .45, .17, ease.out(clamp((p - .05) / .35)), 4);
      text(ctx, o.t2, W / 2, H * .45 + H * .14, { size: W * .018, color: 'rgba(255,220,190,.7)', alpha: ease.out(clamp((p - .4) / .3)), spacing: 3 });
    } });

  reg({ id: 'o-kaleido', name: 'كاليدوسكوب', cat: 'افتتاحيات', dur: 4, ar: 'مثلثات بتلف زي الكاليدوسكوب', fields: base('ورشة', 'شكل جديد كل مرة', '#b28dff', '#08050f'),
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(p * 1.2);
      for (let k = 0; k < 12; k++) {
        ctx.save(); ctx.rotate(k * Math.PI / 6);
        ctx.fillStyle = k % 2 ? o.c1 + '2e' : o.c1 + '18';
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.max(W, H) * .7, -Math.max(W, H) * .12); ctx.lineTo(Math.max(W, H) * .7, Math.max(W, H) * .12); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
      ctx.restore();
      ctx.fillStyle = radial(ctx, W, H, W / 2, H / 2, W * .4, o.c2 + 'dd', 'rgba(0,0,0,0)'); ctx.fillRect(0, 0, W, H);
      title(ctx, W, H, o, H / 2, .15, ease.out(clamp((p - .15) / .4)), 6);
      text(ctx, o.t2, W / 2, H / 2 + H * .12, { size: W * .017, color: 'rgba(255,255,255,.6)', alpha: ease.out(clamp((p - .45) / .3)) });
    } });

  reg({ id: 'o-horizon', name: 'أفق', cat: 'افتتاحيات', dur: 5, ar: 'شمس على الأفق وشبكة سينثويف', fields: base('ورشة', 'من الفكرة للعرض', '#ff9f1c', '#0a0610'),
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = grad(ctx, W, H, '#1b1030', o.c2, 100); ctx.fillRect(0, 0, W, H);
      const hz = H * .62, R = Math.min(W, H) * .16;
      const rise = ease.out(clamp(p / .7));
      ctx.fillStyle = radial(ctx, W, H, W / 2, hz - R * (.2 + rise * .8), R * 2.6, o.c1 + '66', 'rgba(0,0,0,0)');
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = o.c1; ctx.beginPath(); ctx.arc(W / 2, hz - R * (.2 + rise * .8), R, Math.PI, 0); ctx.fill();
      ctx.strokeStyle = o.c1 + '55'; ctx.lineWidth = 1;
      for (let i = 0; i < 8; i++) { const y = hz + Math.pow(i / 8 + p * .15, 2) * (H - hz); ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
      for (let i = 0; i <= 14; i++) { ctx.beginPath(); ctx.moveTo(W / 2 + (i - 7) * W * .02, hz); ctx.lineTo(W / 2 + (i - 7) * W * .16, H); ctx.stroke(); }
      text(ctx, o.t1, W / 2, H * .28, { size: fitText(ctx, o.t1, W * .8, Math.min(W, H) * .13), weight: 800, color: '#fff', alpha: ease.out(clamp((p - .1) / .4)), spacing: 8 });
      text(ctx, o.t2, W / 2, H * .28 + H * .1, { size: W * .017, color: 'rgba(255,255,255,.55)', alpha: ease.out(clamp((p - .4) / .3)), spacing: 4 });
    } });

  reg({ id: 'o-shards', name: 'شظايا', cat: 'افتتاحيات', dur: 4, ar: 'مثلثات بتطير وتتجمّع', fields: base('ورشة', 'تجميع كل حاجة', '#e7b96a', '#07080d'),
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const r = rnd(31);
      for (let i = 0; i < 30; i++) {
        const a = r() * Math.PI * 2, d = (1 - ease.out(clamp((p - i * .01) / .8))) * Math.max(W, H) * .8;
        const x = W / 2 + Math.cos(a) * d, y = H / 2 + Math.sin(a) * d, s = 10 + r() * 34;
        ctx.save(); ctx.translate(x, y); ctx.rotate(a + p * 2);
        ctx.fillStyle = o.c1 + (i % 3 ? '3a' : '66');
        ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(s * .9, s * .7); ctx.lineTo(-s * .9, s * .7); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
      title(ctx, W, H, o, H / 2, .16, ease.out(clamp((p - .3) / .4)), 5);
    } });

  reg({ id: 'o-type', name: 'كتابة كلمة كلمة', cat: 'افتتاحيات', dur: 4, ar: 'العنوان بيتكتب قدامك بمؤشر', fields: base('ورشة', 'أدوات مجانية احترافية', '#ece8de', '#08090c'),
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const full = o.t1;
      const ws = full.split(/\s+/).filter(Boolean);
      const n = Math.max(1, Math.ceil(ws.length * clamp(p / .7)));
      const shown = ws.slice(0, n).join(' ');
      const s = fitText(ctx, full, W * .8, Math.min(W, H) * .13);
      ctx.direction = 'rtl'; ctx.textAlign = 'right'; ctx.font = `800 ${s}px ${FONT}`;
      const tw = ctx.measureText(shown).width;
      const x0 = W / 2 + ctx.measureText(full).width / 2;
      text(ctx, shown, x0, H / 2, { size: s, weight: 800, color: o.c1, align: 'right' });
      if (Math.floor(p * 8) % 2 === 0 && p < .8) {
        ctx.fillStyle = o.c1; ctx.fillRect(x0 - tw - s * .08, H / 2 - s * .45, Math.max(2, s * .05), s * .9);
      }
      text(ctx, o.t2, W / 2, H / 2 + s * .85, { size: W * .017, color: 'rgba(255,255,255,.55)', alpha: ease.out(clamp((p - .6) / .3)), spacing: 3 });
    } });

  reg({ id: 'o-split', name: 'انفتاح', cat: 'افتتاحيات', dur: 3.5, ar: 'الشاشة بتتفتح نصين وتكشف العنوان', fields: base('ورشة', 'ابدأ من هنا', '#c9a25c', '#05070c'),
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = grad(ctx, W, H, '#101828', o.c2, 90); ctx.fillRect(0, 0, W, H);
      title(ctx, W, H, o, H / 2, .15, ease.out(clamp((p - .2) / .4)), 6);
      const open = ease.inOut(clamp(p / .6)) * W / 2;
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, W / 2 - open, H); ctx.fillRect(W / 2 + open, 0, W / 2 - open, H);
      ctx.fillStyle = o.c1; ctx.fillRect(W / 2 - open - 2, 0, 2, H); ctx.fillRect(W / 2 + open, 0, 2, H);
      text(ctx, o.t2, W / 2, H / 2 + H * .13, { size: W * .017, color: 'rgba(255,255,255,.6)', alpha: ease.out(clamp((p - .55) / .3)) });
    } });

  reg({ id: 'o-orbit', name: 'مدار', cat: 'افتتاحيات', dur: 5, ar: 'نقط بتلف في مدار حوالين الاسم', fields: base('ورشة', 'كل أداة في مدارها', '#8fd6ff', '#050a12'),
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const R = Math.min(W, H) * .3;
      ctx.strokeStyle = 'rgba(143,214,255,.18)'; ctx.lineWidth = 1;
      [1, .72, .45].forEach(k => { ctx.beginPath(); ctx.ellipse(W / 2, H / 2, R * k, R * k * .5, 0, 0, 7); ctx.stroke(); });
      for (let i = 0; i < 14; i++) {
        const a = p * 3 + i * .9, k = [1, .72, .45][i % 3];
        const x = W / 2 + Math.cos(a) * R * k, y = H / 2 + Math.sin(a) * R * k * .5;
        ctx.fillStyle = o.c1; ctx.globalAlpha = .4 + .5 * Math.abs(Math.sin(a));
        ctx.beginPath(); ctx.arc(x, y, 3 + (i % 3), 0, 7); ctx.fill();
      }
      ctx.globalAlpha = 1;
      title(ctx, W, H, o, H / 2, .14, ease.out(clamp(p / .3)), 3);
      text(ctx, o.t2, W / 2, H / 2 + H * .11, { size: W * .016, color: 'rgba(255,255,255,.5)', alpha: ease.out(clamp((p - .3) / .3)) });
    } });

  reg({ id: 'o-mesh', name: 'تدرّج حي', cat: 'افتتاحيات', dur: 5, ar: 'خلفية متدرجة بتتحرك بهدوء', fields: base('ورشة', 'بصمة بصرية', '#ff5c8a', '#07070d'),
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const blobs = [[.3, .35, '#ff5c8a'], [.7, .5, '#5c8aff'], [.5, .8, '#ffb35c']];
      blobs.forEach(([bx, by, c], i) => {
        const x = W * bx + Math.sin(p * 2 + i) * W * .08, y = H * by + Math.cos(p * 1.6 + i) * H * .08;
        ctx.fillStyle = radial(ctx, W, H, x, y, Math.max(W, H) * .45, c + '77', 'rgba(0,0,0,0)');
        ctx.fillRect(0, 0, W, H);
      });
      ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(0, 0, W, H);
      title(ctx, W, H, o, H / 2, .16, ease.out(clamp((p - .1) / .4)), 6);
      text(ctx, o.t2, W / 2, H / 2 + H * .13, { size: W * .017, color: 'rgba(255,255,255,.7)', alpha: ease.out(clamp((p - .4) / .3)), spacing: 4 });
    } });

  reg({ id: 'o-scan', name: 'سكان لاين', cat: 'افتتاحيات', dur: 3.5, ar: 'خطوط ماسح وشاشة CRT', fields: base('ورشة', 'عرض جديد', '#7fffd4', '#04100c'),
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = o.c1 + '22'; ctx.lineWidth = 1;
      for (let y = 0; y < H; y += 4) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
      const scanY = (p * 1.6 % 1) * H;
      ctx.fillStyle = o.c1 + '33'; ctx.fillRect(0, scanY, W, H * .08);
      const jit = Math.sin(p * 40) * (p < .8 ? 2 : 0);
      text(ctx, o.t1, W / 2 + jit, H / 2, { size: fitText(ctx, o.t1, W * .78, Math.min(W, H) * .15), weight: 800, color: o.c1, glow: 18 });
      text(ctx, o.t2, W / 2, H / 2 + H * .13, { size: W * .017, color: o.c1 + 'aa', spacing: 6, alpha: ease.out(clamp((p - .3) / .4)) });
    } });

  reg({ id: 'o-frame', name: 'إطار', cat: 'افتتاحيات', dur: 4, ar: 'إطار بيرسم حوالين العنوان', fields: base('ورشة', 'استوديو خاص', '#d8c8a8', '#0a0a0c'),
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const m = W * .06, e = ease.inOut(clamp(p / .6));
      ctx.strokeStyle = o.c1; ctx.lineWidth = Math.max(1.5, W / 600);
      const w = (W - m * 2) * e, h = (H - m * 2) * e;
      ctx.strokeRect(W / 2 - w / 2, H / 2 - h / 2, w, h);
      title(ctx, W, H, o, H / 2, .15, ease.out(clamp((p - .35) / .4)), 8);
      text(ctx, o.t2, W / 2, H / 2 + H * .12, { size: W * .016, color: 'rgba(255,255,255,.55)', alpha: ease.out(clamp((p - .6) / .3)), spacing: 6 });
    } });
})();
/* ============ حزمة ٢ — عناوين · اقتباسات · أخبار · بيانات ============ */
(function () {
  const F = (t1, t2, c1, c2) => [
    { k: 't1', label: 'العنوان', def: t1 },
    { k: 't2', label: 'السطر تحت', def: t2 },
    { k: 'c1', label: 'اللون', def: c1, type: 'color' },
    { k: 'c2', label: 'الخلفية', def: c2, type: 'color' },
  ];

  reg({ id: 't-bar', name: 'شريط جانبي', cat: 'عناوين', dur: 3, ar: 'عنوان مع شريط ملوّن على اليمين', fields: F('توليد فيديو', 'من صورة أو نص', '#ff7a59', '#0b0b10'),
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const e = ease.out(clamp(p / .4));
      ctx.fillStyle = o.c1; ctx.fillRect(W - W * .03, H * .34, W * .012, H * .32 * e);
      const s = fitText(ctx, o.t1, W * .74, Math.min(W, H) * .12);
      text(ctx, o.t1, W * .9, H * .45, { size: s, weight: 800, color: '#fff', align: 'right', alpha: e });
      text(ctx, o.t2, W * .9, H * .45 + s * .8, { size: W * .019, color: o.c1, align: 'right', alpha: ease.out(clamp((p - .2) / .4)) });
    } });

  reg({ id: 't-stack', name: 'سطور متراكبة', cat: 'عناوين', dur: 3.5, ar: 'سطرين فوق بعض بتباين', fields: F('المونتاج', 'قص · دمج · ألوان', '#f2dfb4', '#0a0a0e'),
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const s1 = Math.min(W, H) * .13, s2 = Math.min(W, H) * .06;
      text(ctx, o.t1, W / 2, H * .44, { size: s1, weight: 800, color: o.c1, alpha: ease.out(clamp(p / .35)), spacing: 2 });
      ctx.globalAlpha = ease.out(clamp((p - .18) / .4));
      ctx.fillStyle = o.c1; ctx.fillRect(W * .5 - W * .09 * ease.out(clamp((p - .18) / .4)), H * .52, W * .18 * ease.out(clamp((p - .18) / .4)), 2);
      ctx.globalAlpha = 1;
      text(ctx, o.t2, W / 2, H * .57, { size: s2, weight: 400, color: 'rgba(255,255,255,.6)', alpha: ease.out(clamp((p - .3) / .4)), spacing: 6 });
    } });

  reg({ id: 't-corner', name: 'كورنر', cat: 'عناوين', dur: 3.5, ar: 'عنوان في الركن بشبكة خفيفة', fields: F('رفع جودة', 'صور وفيديو', '#9fd0ff', '#080a10'),
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(255,255,255,.06)'; ctx.lineWidth = 1;
      for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(W * i / 6, 0); ctx.lineTo(W * i / 6, H); ctx.stroke(); }
      for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(0, H * i / 4); ctx.lineTo(W, H * i / 4); ctx.stroke(); }
      const e = ease.out(clamp(p / .45));
      const s = fitText(ctx, o.t1, W * .6, Math.min(W, H) * .1);
      text(ctx, o.t1, W * .9, H * .72, { size: s, weight: 800, color: o.c1, align: 'right', alpha: e });
      text(ctx, o.t2, W * .9, H * .72 + s * .8, { size: W * .018, color: 'rgba(255,255,255,.5)', align: 'right', alpha: ease.out(clamp((p - .25) / .4)) });
    } });

  reg({ id: 't-highlight', name: 'تظليل', cat: 'عناوين', dur: 3, ar: 'كلمة وعليها تظليل بيتحرك', fields: F('صوت نضيف', 'بدون ضوضاء', '#ffd479', '#0a0a0c'),
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const s = fitText(ctx, o.t1, W * .7, Math.min(W, H) * .14);
      ctx.font = `800 ${s}px ${FONT}`;
      const tw = ctx.measureText(o.t1).width;
      const e = ease.out(clamp(p / .5));
      ctx.fillStyle = o.c1 + '55'; ctx.fillRect(W / 2 - tw / 2 - s * .2, H / 2 - s * .45, (tw + s * .4) * e, s * .9);
      text(ctx, o.t1, W / 2, H / 2, { size: s, weight: 800, color: '#fff' });
      text(ctx, o.t2, W / 2, H / 2 + s * .95, { size: W * .018, color: o.c1, alpha: ease.out(clamp((p - .4) / .3)), spacing: 3 });
    } });

  reg({ id: 't-badge', name: 'بادج', cat: 'عناوين', dur: 3, ar: 'عنوان جوّه بادج دائري', fields: F('مجاني', 'بدون كارت', '#7fd6a0', '#070c0a'),
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const e = ease.back(clamp(p / .4)), R = Math.min(W, H) * .2;
      ctx.save(); ctx.translate(W / 2, H * .46); ctx.scale(e, e);
      ctx.fillStyle = o.c1 + '22'; ctx.beginPath(); ctx.arc(0, 0, R, 0, 7); ctx.fill();
      ctx.strokeStyle = o.c1; ctx.lineWidth = 2; ctx.stroke();
      text(ctx, o.t1, 0, 0, { size: fitText(ctx, o.t1, R * 1.5, R * .45), weight: 800, color: o.c1 });
      ctx.restore();
      text(ctx, o.t2, W / 2, H * .46 + R * 1.4, { size: W * .02, color: 'rgba(255,255,255,.6)', alpha: ease.out(clamp((p - .3) / .3)), spacing: 4 });
    } });

  reg({ id: 't-marquee', name: 'شريط متحرك', cat: 'عناوين', dur: 4, ar: 'نص بيمشي في شريط', fields: F('كل الأدوات المجانية', 'ورشة', '#c9a25c', '#08080c'),
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = o.c1; ctx.fillRect(0, H * .42, W, H * .16);
      ctx.save(); ctx.beginPath(); ctx.rect(0, H * .42, W, H * .16); ctx.clip();
      ctx.font = `800 ${H * .1}px ${FONT}`; ctx.direction = 'rtl'; ctx.textBaseline = 'middle';
      const tw = ctx.measureText(o.t1 + '  ·  ').width;
      let x = W - (p * tw * 2) % tw;
      ctx.fillStyle = '#0a0a0c';
      for (let k = 0; k < 4; k++) ctx.fillText(o.t1 + '  ·  ', x + k * tw, H * .5);
      ctx.restore();
      text(ctx, o.t2, W / 2, H * .22, { size: Math.min(W, H) * .06, weight: 400, color: 'rgba(255,255,255,.5)', spacing: 8, alpha: ease.out(clamp(p / .4)) });
    } });

  reg({ id: 't-vertical', name: 'نص رأسي', cat: 'عناوين', dur: 3.5, ar: 'حروف بتتجمّع فوق بعض', fields: F('ورشة', 'استوديو', '#ff9f1c', '#0a0806'),
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const chars = [...o.t1].slice(0, 8);
      const s = Math.min(H * .11, W * .14);
      chars.forEach((ch, i) => {
        const e = ease.out(clamp((p - i * .05) / .35));
        text(ctx, ch, W / 2, H * .5 + (i - (chars.length - 1) / 2) * s * .95, { size: s, weight: 800, color: i % 2 ? o.c1 : '#fff', alpha: e, glow: 12 });
      });
      text(ctx, o.t2, W * .8, H / 2, { size: W * .016, color: 'rgba(255,255,255,.45)', align: 'right', alpha: ease.out(clamp((p - .5) / .3)), spacing: 8 });
    } });

  reg({ id: 't-underline', name: 'خط تحت', cat: 'عناوين', dur: 3, ar: 'عنوان وخط بيتحرك تحته', fields: F('تفريغ وكابشن', 'كلام لنص بدقة', '#8fd6ff', '#070a10'),
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const s = fitText(ctx, o.t1, W * .76, Math.min(W, H) * .12);
      text(ctx, o.t1, W / 2, H * .47, { size: s, weight: 700, color: '#fff', alpha: ease.out(clamp(p / .35)) });
      const w = W * .5 * ease.out(clamp((p - .15) / .5));
      ctx.fillStyle = o.c1; ctx.fillRect(W / 2 - w / 2, H * .47 + s * .72, w, Math.max(2, H * .008));
      text(ctx, o.t2, W / 2, H * .47 + s * 1.3, { size: W * .018, color: 'rgba(255,255,255,.55)', alpha: ease.out(clamp((p - .35) / .35)), spacing: 4 });
    } });

  reg({ id: 't-chip', name: 'شرائح كلمات', cat: 'عناوين', dur: 3.5, ar: 'كل كلمة في شريحة لوحدها', fields: F('مونتاج سريع', 'كروما · صوت · ألوان', '#b28dff', '#08060f'),
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const words = o.t1.split(/\s+/).filter(Boolean).slice(0, 4);
      const fs = Math.min(W, H) * .09;
      ctx.font = `700 ${fs}px ${FONT}`;
      const ws = words.map(w => ctx.measureText(w).width + fs * .8);
      const total = ws.reduce((a, b) => a + b, 0) + fs * .3 * (words.length - 1);
      let x = W / 2 + total / 2;
      words.forEach((w, i) => {
        const e = ease.back(clamp((p - i * .08) / .35));
        const cw = ws[i];
        ctx.save(); ctx.translate(x - cw / 2, H * .48); ctx.scale(e, e);
        ctx.fillStyle = i === 0 ? o.c1 : 'rgba(255,255,255,.1)';
        roundRect(ctx, -cw / 2, -fs * .75, cw, fs * 1.5, fs * .75); ctx.fill();
        text(ctx, w, 0, 0, { size: fs, weight: 700, color: i === 0 ? '#0b0810' : '#fff' });
        ctx.restore();
        x -= cw + fs * .3;
      });
      text(ctx, o.t2, W / 2, H * .68, { size: W * .017, color: 'rgba(255,255,255,.5)', alpha: ease.out(clamp((p - .5) / .3)) });
    } });

  reg({ id: 't-number', name: 'رقم كبير', cat: 'بيانات', dur: 3.5, ar: 'رقم ضخم بيتحرك مع شرح', fields: [
    { k: 't1', label: 'الرقم', def: '428' }, { k: 't2', label: 'الشرح', def: 'أداة مجانية' },
    { k: 'c1', label: 'اللون', def: '#7fd6a0', type: 'color' }, { k: 'c2', label: 'الخلفية', def: '#070c0a', type: 'color' }],
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const n = parseFloat(String(o.t1).replace(/[^\d.]/g, '')) || 0;
      const val = Math.round(n * ease.out(clamp(p / .7)));
      text(ctx, String(val), W / 2, H * .46, { size: Math.min(W, H) * .3, weight: 800, color: o.c1, glow: 30 });
      text(ctx, o.t2, W / 2, H * .72, { size: Math.min(W, H) * .055, weight: 400, color: 'rgba(255,255,255,.6)', alpha: ease.out(clamp((p - .3) / .3)), spacing: 2 });
    } });

  reg({ id: 't-bars', name: 'أعمدة', cat: 'بيانات', dur: 4, ar: 'أعمدة بتطلع بالتتابع', fields: [
    { k: 't1', label: 'العنوان', def: 'الأقسام' }, { k: 't2', label: 'ملاحظة', def: 'عدد الأدوات في كل قسم' },
    { k: 'c1', label: 'اللون', def: '#8fd6ff', type: 'color' }, { k: 'c2', label: 'الخلفية', def: '#070a10', type: 'color' }],
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      text(ctx, o.t1, W / 2, H * .16, { size: Math.min(W, H) * .06, weight: 700, color: '#fff', alpha: ease.out(clamp(p / .3)) });
      const vals = [.85, .62, .74, .48, .66, .55], n = vals.length, gap = W * .03, bw = (W * .7 - gap * (n - 1)) / n;
      vals.forEach((v, i) => {
        const e = ease.out(clamp((p - .15 - i * .06) / .5));
        const h = H * .42 * v * e, x = W * .15 + i * (bw + gap);
        ctx.fillStyle = o.c1 + (i % 2 ? 'aa' : 'ff');
        roundRect(ctx, x, H * .74 - h, bw, h, 6); ctx.fill();
      });
      ctx.fillStyle = 'rgba(255,255,255,.15)'; ctx.fillRect(W * .15, H * .74, W * .7, 2);
      text(ctx, o.t2, W / 2, H * .86, { size: W * .016, color: 'rgba(255,255,255,.5)', alpha: ease.out(clamp((p - .5) / .3)) });
    } });

  reg({ id: 't-progress', name: 'نسبة', cat: 'بيانات', dur: 4, ar: 'شريط تقدّم بيوصل لنسبة', fields: [
    { k: 't1', label: 'النسبة', def: '85' }, { k: 't2', label: 'الشرح', def: 'من الشغل بقى أسرع' },
    { k: 'c1', label: 'اللون', def: '#ffd479', type: 'color' }, { k: 'c2', label: 'الخلفية', def: '#0a0a0c', type: 'color' }],
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const n = Math.min(100, parseFloat(o.t1) || 0), v = Math.round(n * ease.out(clamp(p / .8)));
      const bw = W * .62, bh = H * .05;
      ctx.fillStyle = 'rgba(255,255,255,.08)'; roundRect(ctx, W / 2 - bw / 2, H * .56, bw, bh, bh / 2); ctx.fill();
      ctx.fillStyle = o.c1; roundRect(ctx, W / 2 - bw / 2, H * .56, bw * v / 100, bh, bh / 2); ctx.fill();
      text(ctx, v + '%', W / 2, H * .38, { size: Math.min(W, H) * .2, weight: 800, color: o.c1 });
      text(ctx, o.t2, W / 2, H * .7, { size: W * .019, color: 'rgba(255,255,255,.6)', alpha: ease.out(clamp((p - .4) / .3)) });
    } });

  reg({ id: 't-quote', name: 'اقتباس', cat: 'اقتباسات', dur: 5, ar: 'اقتباس بعلامة كبيرة وخط مريح', fields: [
    { k: 't1', label: 'الاقتباس', def: 'الشغل الحلو بيبدأ من أداة بتفهمك' }, { k: 't2', label: 'القائل', def: 'ورشة' },
    { k: 'c1', label: 'اللون', def: '#c9a25c', type: 'color' }, { k: 'c2', label: 'الخلفية', def: '#08090d', type: 'color' }],
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      text(ctx, '”', W * .82, H * .26, { size: Math.min(W, H) * .3, weight: 800, color: o.c1, alpha: .35, font: SERIF });
      const s = fitText(ctx, o.t1, W * .68, Math.min(W, H) * .07, 500);
      const lines = [];
      let cur = '';
      ctx.font = `500 ${s}px ${FONT}`;
      o.t1.split(' ').forEach(w => { if (ctx.measureText(cur + ' ' + w).width > W * .68) { lines.push(cur); cur = w; } else cur = cur ? cur + ' ' + w : w; });
      lines.push(cur);
      lines.slice(0, 4).forEach((ln, i) => text(ctx, ln, W / 2, H * .44 + i * s * 1.35, { size: s, weight: 500, color: '#fff', alpha: ease.out(clamp((p - i * .1) / .5)) }));
      ctx.fillStyle = o.c1; ctx.fillRect(W / 2 - W * .05 * ease.out(clamp((p - .4) / .4)), H * .44 + lines.length * s * 1.2, W * .1 * ease.out(clamp((p - .4) / .4)), 2);
      text(ctx, o.t2, W / 2, H * .44 + lines.length * s * 1.5, { size: W * .018, color: o.c1, alpha: ease.out(clamp((p - .5) / .3)), spacing: 4 });
    } });

  reg({ id: 't-quote2', name: 'اقتباس جانبي', cat: 'اقتباسات', dur: 5, ar: 'اقتباس على جهة وصورة رمزية', fields: [
    { k: 't1', label: 'الاقتباس', def: 'مفيش حاجة اسمها مستحيل، في حاجة اسمها لسه ما جربتهاش' }, { k: 't2', label: 'القائل', def: 'محمود' },
    { k: 'c1', label: 'اللون', def: '#9fd0ff', type: 'color' }, { k: 'c2', label: 'الخلفية', def: '#070a12', type: 'color' }],
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = grad(ctx, W, H, '#0d1420', o.c2, 90); ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = o.c1 + '33'; ctx.fillRect(W * .06, H * .28, W * .004, H * .44);
      const s = fitText(ctx, o.t1, W * .6, Math.min(W, H) * .065, 500);
      const words = o.t1.split(' '); const lines = []; let cur = '';
      ctx.font = `500 ${s}px ${FONT}`;
      words.forEach(w => { if (ctx.measureText(cur + ' ' + w).width > W * .6) { lines.push(cur); cur = w; } else cur = cur ? cur + ' ' + w : w; });
      lines.push(cur);
      lines.slice(0, 5).forEach((ln, i) => text(ctx, ln, W * .62, H * .4 + i * s * 1.3, { size: s, weight: 500, color: '#fff', align: 'right', alpha: ease.out(clamp((p - i * .08) / .5)) }));
      text(ctx, o.t2, W * .62, H * .4 + lines.length * s * 1.3 + s * .4, { size: W * .017, color: o.c1, align: 'right', alpha: ease.out(clamp((p - .45) / .3)) });
    } });

  reg({ id: 't-quote3', name: 'اقتباس داكن', cat: 'اقتباسات', dur: 4, ar: 'اقتباس وسط بخلفية متدرجة', fields: [
    { k: 't1', label: 'الاقتباس', def: 'اعمل حاجة تفتكرها' }, { k: 't2', label: 'القائل', def: '—' },
    { k: 'c1', label: 'اللون', def: '#ff7a59', type: 'color' }, { k: 'c2', label: 'الخلفية', def: '#0a0709', type: 'color' }],
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = radial(ctx, W, H, W / 2, H / 2, W * .6, '#1a0f12', o.c2); ctx.fillRect(0, 0, W, H);
      const s = fitText(ctx, o.t1, W * .72, Math.min(W, H) * .11, 700);
      text(ctx, o.t1, W / 2, H * .48, { size: s, weight: 700, color: '#fff', alpha: ease.out(clamp(p / .4)), spacing: 1 });
      text(ctx, o.t2, W / 2, H * .48 + s * .95, { size: W * .018, color: o.c1, alpha: ease.out(clamp((p - .3) / .3)) });
    } });

  reg({ id: 't-news', name: 'خبر عاجل', cat: 'أخبار', dur: 4, ar: 'شريط أحمر وخبر عاجل', fields: [
    { k: 't1', label: 'الخبر', def: 'ورشة بقت أكبر مكتبة أدوات مجانية' }, { k: 't2', label: 'التصنيف', def: 'عاجل' },
    { k: 'c1', label: 'اللون', def: '#ff3b3b', type: 'color' }, { k: 'c2', label: 'الخلفية', def: '#0a0a0c', type: 'color' }],
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = o.c1; ctx.fillRect(W * .08, H * .2, W * .2 * ease.out(clamp(p / .3)), H * .06);
      text(ctx, o.t2, W * .08 + W * .1 * ease.out(clamp(p / .3)), H * .23, { size: H * .038, weight: 800, color: '#fff', alpha: ease.out(clamp(p / .3)) });
      const s = fitText(ctx, o.t1, W * .82, Math.min(W, H) * .075, 700);
      text(ctx, o.t1, W * .92, H * .48, { size: s, weight: 700, color: '#fff', align: 'right', alpha: ease.out(clamp((p - .15) / .4)) });
      ctx.fillStyle = o.c1; ctx.fillRect(W * .92 - W * .3 * ease.out(clamp((p - .3) / .4)), H * .6, W * .3 * ease.out(clamp((p - .3) / .4)), 2);
    } });

  reg({ id: 't-news2', name: 'شريط أخبار', cat: 'أخبار', dur: 5, ar: 'شريط أخبار بيمشي تحت', fields: [
    { k: 't1', label: 'النص', def: 'كل الأدوات المجانية الاحترافية في ورشة واحدة' }, { k: 't2', label: 'التصنيف', def: 'عاجل' },
    { k: 'c1', label: 'اللون', def: '#ffd479', type: 'color' }, { k: 'c2', label: 'الخلفية', def: '#0a0a0c', type: 'color' }],
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(255,255,255,.04)'; ctx.fillRect(0, H * .12, W, H * .76);
      text(ctx, 'خبر', W * .5, H * .5, { size: Math.min(W, H) * .18, weight: 800, color: 'rgba(255,255,255,.05)' });
      ctx.fillStyle = o.c1; ctx.fillRect(0, H * .78, W, H * .1);
      ctx.save(); ctx.beginPath(); ctx.rect(0, H * .78, W, H * .1); ctx.clip();
      ctx.font = `700 ${H * .05}px ${FONT}`; ctx.textBaseline = 'middle'; ctx.direction = 'rtl';
      const tw = ctx.measureText(o.t1 + '   ◆   ').width;
      let x = W - (p * tw) % tw;
      ctx.fillStyle = '#0a0a0c';
      for (let k = 0; k < 4; k++) ctx.fillText(o.t1 + '   ◆   ', x + k * tw, H * .83);
      ctx.restore();
      ctx.fillStyle = o.c1; ctx.fillRect(W - W * .16, H * .2, W * .1, H * .06);
      text(ctx, o.t2, W - W * .11, H * .23, { size: H * .035, weight: 800, color: '#0a0a0c' });
    } });

  reg({ id: 't-breaking', name: 'بانر أحمر', cat: 'أخبار', dur: 3.5, ar: 'بانر بيدخل من اليمين', fields: [
    { k: 't1', label: 'الخبر', def: 'تحديث جديد في ورشة' }, { k: 't2', label: 'التصنيف', def: 'جديد' },
    { k: 'c1', label: 'اللون', def: '#ff3b3b', type: 'color' }, { k: 'c2', label: 'الخلفية', def: '#0b0b0e', type: 'color' }],
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const e = ease.out(clamp(p / .45));
      const bw = W * .8 * e, bh = H * .22, x = W - bw - W * .06, y = H * .4;
      ctx.fillStyle = o.c1; roundRect(ctx, x, y, bw, bh, 8); ctx.fill();
      ctx.globalAlpha = e;
      text(ctx, o.t1, x + bw - W * .03, y + bh * .5, { size: fitText(ctx, o.t1, bw * .8, bh * .34), weight: 800, color: '#fff', align: 'right' });
      ctx.globalAlpha = 1;
      ctx.fillStyle = o.c1; ctx.fillRect(x, y - H * .09, W * .1, H * .06);
      text(ctx, o.t2, x + W * .05, y - H * .06, { size: H * .032, weight: 800, color: '#fff', alpha: ease.out(clamp((p - .2) / .3)) });
    } });

  reg({ id: 't-ticker', name: 'تيكر', cat: 'أخبار', dur: 4, ar: 'عنوان ثابت وتيكر بيتحرك', fields: [
    { k: 't1', label: 'العنوان', def: 'الجديد النهاردة' }, { k: 't2', label: 'الشريط', def: '١٥ قالب جديد · ٢٠٠ أداة إضافية' },
    { k: 'c1', label: 'اللون', def: '#7fd6a0', type: 'color' }, { k: 'c2', label: 'الخلفية', def: '#060d0a', type: 'color' }],
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      text(ctx, o.t1, W / 2, H * .34, { size: fitText(ctx, o.t1, W * .7, Math.min(W, H) * .1), weight: 800, color: '#fff', alpha: ease.out(clamp(p / .35)) });
      ctx.fillStyle = o.c1 + '22'; ctx.fillRect(0, H * .6, W, H * .1);
      ctx.save(); ctx.beginPath(); ctx.rect(0, H * .6, W, H * .1); ctx.clip();
      ctx.font = `500 ${H * .045}px ${FONT}`; ctx.textBaseline = 'middle'; ctx.direction = 'rtl';
      const tw = ctx.measureText(o.t2 + '  •  ').width;
      let x = W - (p * tw * 1.4) % tw;
      ctx.fillStyle = o.c1;
      for (let k = 0; k < 4; k++) ctx.fillText(o.t2 + '  •  ', x + k * tw, H * .65);
      ctx.restore();
    } });
})();
/* ============ حزمة ٣ — كابشن وانتقالات ============ */
(function () {
  const C = (t1, c1, c2) => [
    { k: 't1', label: 'الجملة', def: t1 },
    { k: 'c1', label: 'اللون', def: c1, type: 'color' },
    { k: 'c2', label: 'الخلفية', def: c2, type: 'color' }];
  const words = (ctx, str, W, size) => { ctx.font = `800 ${size}px ${FONT}`; return str.trim().split(/\s+/).filter(Boolean); };

  reg({ id: 'c-box', name: 'كابشن بوكس', cat: 'كابشن', dur: 5, ar: 'جملة في بوكس بيتحرك', fields: C('الكلام اللي بيتقال', '#ffd479', '#08090d'),
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const s = Math.min(W, H) * .075, e = ease.out(clamp((p - .05) / .25));
      ctx.font = `800 ${s}px ${FONT}`;
      const tw = Math.min(ctx.measureText(o.t1).width + s * .9, W * .86);
      const x = W / 2 - tw / 2, y = H * .78 - s * .9 + (1 - e) * s;
      ctx.globalAlpha = e;
      ctx.fillStyle = o.c1; roundRect(ctx, x, y, tw, s * 1.8, s * .3); ctx.fill();
      ctx.globalAlpha = 1;
      text(ctx, o.t1, W / 2, y + s * .9, { size: s, weight: 800, color: '#12100a', alpha: e });
    } });

  reg({ id: 'c-bar', name: 'كابشن شريط', cat: 'كابشن', dur: 5, ar: 'شريط عريض أسفل الشاشة', fields: C('كل أداة مجانية في مكان واحد', '#c9a25c', '#07080c'),
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const e = ease.out(clamp(p / .3));
      ctx.fillStyle = 'rgba(8,9,13,.85)'; ctx.fillRect(0, H * .8, W, H * .12 * e);
      ctx.fillStyle = o.c1; ctx.fillRect(0, H * .8, W * e, Math.max(2, H * .006));
      text(ctx, o.t1, W / 2, H * .86, { size: Math.min(W, H) * .05, weight: 700, color: '#fff', alpha: ease.out(clamp((p - .1) / .3)) });
    } });

  reg({ id: 'c-karaoke2', name: 'كاريوكي ملوّن', cat: 'كابشن', dur: 6, ar: 'الكلمة الحالية بتتلون وتكبر', fields: C('اكتب الوصف وسيب الباقي علينا', '#7fd6a0', '#06100c'),
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const s = Math.min(W, H) * .085, ws = words(ctx, o.t1, W, s);
      const gap = s * .3;
      const total = ws.reduce((a, w) => a + ctx.measureText(w).width + gap, 0) - gap;
      const idx = Math.min(ws.length - 1, Math.floor(p * ws.length * 1.02));
      let x = W / 2 + total / 2;
      ws.forEach((w, i) => {
        const ww = ctx.measureText(w).width;
        const on = i === idx;
        text(ctx, w, x - ww / 2, H * .82, { size: s * (on ? 1.06 : 1), weight: 800, color: on ? o.c1 : 'rgba(255,255,255,.85)', alpha: i <= idx ? 1 : .18 });
        x -= ww + gap;
      });
    } });

  reg({ id: 'c-fill', name: 'كاريوكي تعبئة', cat: 'كابشن', dur: 6, ar: 'اللون بيملا الجملة مع الصوت', fields: C('الجملة بتتكتب لوحدها مع الصوت', '#8fd6ff', '#070a10'),
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const s = Math.min(W, H) * .07;
      ctx.font = `800 ${s}px ${FONT}`;
      const tw = Math.min(ctx.measureText(o.t1).width, W * .86);
      const x = W / 2 - tw / 2, y = H * .8;
      text(ctx, o.t1, W / 2, y, { size: s, weight: 800, color: 'rgba(255,255,255,.22)' });
      ctx.save(); ctx.beginPath(); ctx.rect(W / 2 - tw / 2, y - s, tw * clamp(p * 1.05), s * 2); ctx.clip();
      text(ctx, o.t1, W / 2, y, { size: s, weight: 800, color: o.c1 });
      ctx.restore();
    } });

  reg({ id: 'c-type', name: 'كابشن كتابة', cat: 'كابشن', dur: 5, ar: 'الجملة بتتكتب كلمة كلمة', fields: C('بيتكتب زي ما بتتكلم', '#ece8de', '#0a0a0c'),
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const s = Math.min(W, H) * .06;
      const ws = o.t1.split(/\s+/).filter(Boolean);
      const n = Math.max(1, Math.ceil(ws.length * clamp(p / .8)));
      text(ctx, ws.slice(0, n).join(' '), W / 2, H * .8, { size: s, weight: 500, color: o.c1 });
      if (p < .85) { ctx.fillStyle = o.c1; ctx.fillRect(W / 2 - W * .3, H * .8 - s * .5, s * .08, s); }
    } });

  reg({ id: 'c-two', name: 'متكلمين', cat: 'كابشن', dur: 6, ar: 'اسم المتكلم والكلام بتاعه', fields: [
    { k: 't1', label: 'الكلام', def: 'وأنا كنت بقول كده برضه' }, { k: 't2', label: 'الاسم', def: 'محمود' },
    { k: 'c1', label: 'اللون', def: '#ff9f1c', type: 'color' }, { k: 'c2', label: 'الخلفية', def: '#0a0806', type: 'color' }],
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const e = ease.out(clamp(p / .3));
      ctx.globalAlpha = e;
      ctx.fillStyle = o.c1; roundRect(ctx, W * .08, H * .76, W * .12, H * .07, 6); ctx.fill();
      text(ctx, o.t2, W * .08 + W * .06, H * .795, { size: Math.min(W, H) * .035, weight: 700, color: '#12100a' });
      ctx.fillStyle = 'rgba(10,10,12,.9)'; roundRect(ctx, W * .08, H * .85, W * .84, H * .1, 8); ctx.fill();
      text(ctx, o.t1, W * .9, H * .9, { size: Math.min(W, H) * .045, weight: 500, color: '#fff', align: 'right' });
      ctx.globalAlpha = 1;
    } });

  reg({ id: 'c-list', name: 'نقاط', cat: 'كابشن', dur: 6, ar: 'نقاط بتظهر واحدة واحدة', fields: [
    { k: 't1', label: 'العنوان', def: '٣ حاجات هتفرق' }, { k: 't2', label: 'النقاط', def: 'سرعة · جودة · مجانًا' },
    { k: 'c1', label: 'اللون', def: '#7fd6a0', type: 'color' }, { k: 'c2', label: 'الخلفية', def: '#060d0a', type: 'color' }],
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      text(ctx, o.t1, W * .9, H * .22, { size: Math.min(W, H) * .07, weight: 800, color: '#fff', align: 'right', alpha: ease.out(clamp(p / .3)) });
      o.t2.split(/[·,،]/).map(s => s.trim()).filter(Boolean).slice(0, 4).forEach((item, i) => {
        const e = ease.out(clamp((p - .2 - i * .12) / .3));
        const y = H * (.4 + i * .14);
        ctx.globalAlpha = e;
        ctx.fillStyle = o.c1; ctx.beginPath(); ctx.arc(W * .84, y, H * .012, 0, 7); ctx.fill();
        text(ctx, item, W * .8, y, { size: Math.min(W, H) * .05, weight: 500, color: '#fff', align: 'right' });
        ctx.globalAlpha = 1;
      });
    } });

  reg({ id: 'c-hl', name: 'تظليل كلمة', cat: 'كابشن', dur: 5, ar: 'كلمة واحدة بس عليها ضوء', fields: C('دي أهم نقطة في الفيديو', '#ffd479', '#0a0a0c'),
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const s = Math.min(W, H) * .075, ws = words(ctx, o.t1, W, s), gap = s * .3;
      const total = ws.reduce((a, w) => a + ctx.measureText(w).width + gap, 0) - gap;
      const hi = Math.floor((p * ws.length) % ws.length);
      let x = W / 2 + total / 2;
      ws.forEach((w, i) => {
        const ww = ctx.measureText(w).width;
        if (i === hi) {
          const e = ease.out(clamp((p * ws.length) % 1 / .3));
          ctx.fillStyle = o.c1 + '44';
          roundRect(ctx, x - ww - s * .12, H * .79, (ww + s * .24) * e, s * 1.5, s * .2); ctx.fill();
        }
        text(ctx, w, x - ww / 2, H * .82, { size: s, weight: 800, color: '#fff' });
        x -= ww + gap;
      });
    } });

  reg({ id: 'c-top', name: 'كابشن فوق', cat: 'كابشن', dur: 4, ar: 'كابشن في أعلى الشاشة', fields: C('ده اللي بيحصل بالظبط', '#9fd0ff', '#070a12'),
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const e = ease.out(clamp(p / .3));
      ctx.fillStyle = o.c1 + '22'; ctx.fillRect(0, H * .06, W * e, H * .1);
      text(ctx, o.t1, W / 2, H * .11, { size: Math.min(W, H) * .048, weight: 700, color: o.c1, alpha: e });
    } });

  reg({ id: 'c-side', name: 'كابشن جانبي', cat: 'كابشن', dur: 5, ar: 'نص رأسي على جنب الشاشة', fields: C('تفاصيل صغيرة بتفرق', '#ff7a59', '#0a0709'),
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const s = Math.min(W, H) * .045;
      const chars = [...o.t1];
      chars.slice(0, 18).forEach((ch, i) => {
        const a = ease.out(clamp((p - i * .02) / .3));
        text(ctx, ch, W * .08, H * .2 + i * s * 1.15, { size: s, weight: 700, color: o.c1, alpha: a });
      });
    } });

  reg({ id: 'c-pop', name: 'كلمة بتنط', cat: 'كابشن', dur: 4, ar: 'كلمة واحدة بتظهر بقوة', fields: C('مهم جدًا', '#ff3b3b', '#0b0b0e'),
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const e = ease.back(clamp(p / .25)) * (1 - .1 * clamp((p - .7) / .3));
      ctx.save(); ctx.translate(W / 2, H * .82); ctx.scale(e, e);
      text(ctx, o.t1, 0, 0, { size: Math.min(W, H) * .13, weight: 800, color: o.c1, glow: 24 });
      ctx.restore();
    } });

  reg({ id: 'c-clean', name: 'ترجمة نضيفة', cat: 'كابشن', dur: 5, ar: 'ترجمة بسيطة بخط واضح', fields: C('الترجمة بسيطة وواضحة على طول', '#ffffff', '#05060a'),
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const s = Math.min(W, H) * .05, e = ease.out(clamp(p / .4));
      ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(0, H * .8, W, H * .12);
      text(ctx, o.t1, W / 2, H * .86, { size: s, weight: 500, color: o.c1, alpha: e });
    } });

  reg({ id: 'c-hash', name: 'هاشتاج', cat: 'كابشن', dur: 4, ar: 'هاشتاجات بتظهر ورا بعض', fields: [
    { k: 't1', label: 'الهاشتاجات', def: '#ورشة #فيديو #مجاني' },
    { k: 'c1', label: 'اللون', def: '#b28dff', type: 'color' }, { k: 'c2', label: 'الخلفية', def: '#08060f', type: 'color' }],
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const tags = o.t1.split(/\s+/).filter(Boolean).slice(0, 5);
      tags.forEach((t, i) => {
        const e = ease.back(clamp((p - i * .1) / .3));
        ctx.save(); ctx.translate(W * (.2 + (i % 3) * .3), H * (.35 + Math.floor(i / 3) * .3)); ctx.scale(e, e);
        text(ctx, t, 0, 0, { size: Math.min(W, H) * .06, weight: 700, color: o.c1 });
        ctx.restore();
      });
    } });

  reg({ id: 'c-progress', name: 'كابشن وتقدّم', cat: 'كابشن', dur: 6, ar: 'كابشن مع شريط تقدّم', fields: C('كل خطوة بتقربك للنتيجة', '#7fd6a0', '#060d0a'),
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      text(ctx, o.t1, W / 2, H * .8, { size: Math.min(W, H) * .06, weight: 700, color: '#fff', alpha: ease.out(clamp(p / .3)) });
      ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(W * .1, H * .9, W * .8, H * .008);
      ctx.fillStyle = o.c1; ctx.fillRect(W * .1, H * .9, W * .8 * clamp(p), H * .008);
    } });

  /* ---------- انتقالات ---------- */
  const T = (c1, c2) => [{ k: 'c1', label: 'اللون', def: c1, type: 'color' }, { k: 'c2', label: 'الخلفية', def: c2, type: 'color' }];

  reg({ id: 'x-zoom', name: 'زووم بلور', cat: 'انتقالات', dur: 1, ar: 'زووم سريع مع بلور', fields: T('#ffffff', '#0a0a12'),
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const a = Math.sin(p * Math.PI);
      ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(1 + a * .6, 1 + a * .6);
      ctx.filter = `blur(${a * 18}px)`;
      ctx.fillStyle = o.c1; ctx.globalAlpha = a * .8; ctx.fillRect(-W / 2, -H / 2, W, H);
      ctx.restore();
    } });

  reg({ id: 'x-spin', name: 'لفّة', cat: 'انتقالات', dur: 1, ar: 'لفّة سريعة بين المشاهد', fields: T('#c9a25c', '#08080c'),
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(p * Math.PI * 1.2);
      ctx.fillStyle = o.c1; ctx.globalAlpha = .85 * Math.sin(p * Math.PI);
      ctx.fillRect(-W * .8, -H * .08, W * 1.6, H * .16); ctx.fillRect(-W * .08, -H * .8, W * .16, H * 1.6);
      ctx.restore();
    } });

  reg({ id: 'x-wipe', name: 'مسح أفقي', cat: 'انتقالات', dur: 1, ar: 'مسح من اليمين للشمال', fields: T('#ff7a59', '#0a0709'),
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = o.c1; ctx.fillRect(W * (1 - ease.inOut(p)), 0, W, H);
      ctx.fillStyle = '#fff'; ctx.globalAlpha = .5; ctx.fillRect(W * (1 - ease.inOut(p)) - 6, 0, 6, H);
    } });

  reg({ id: 'x-up', name: 'مسح لفوق', cat: 'انتقالات', dur: 1, ar: 'مسح من تحت لفوق', fields: T('#8fd6ff', '#070a10'),
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const h = H * ease.inOut(p);
      ctx.fillStyle = o.c1; ctx.fillRect(0, H - h, W, h);
    } });

  reg({ id: 'x-diag', name: 'مسح مايل', cat: 'انتقالات', dur: 1.1, ar: 'مسح بزاوية', fields: T('#7fd6a0', '#060d0a'),
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const e = ease.inOut(p);
      ctx.fillStyle = o.c1;
      ctx.beginPath(); ctx.moveTo(W + W * .3, 0); ctx.lineTo(W + W * .3 - e * (W * 1.8), 0); ctx.lineTo(W + W * .3 - e * (W * 1.8) - H * .6, H); ctx.lineTo(W + W * .3 - H * .6, H); ctx.closePath(); ctx.fill();
    } });

  reg({ id: 'x-mosaic', name: 'فسيفساء انتقال', cat: 'انتقالات', dur: 1.2, ar: 'مربعات بتغطي الشاشة', fields: T('#ffd479', '#0a0a0c'),
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const n = 8, cw = W / n, ch = H / 4, r = rnd(3);
      for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) {
        const q = clamp((p - (i + j) * .03) / .5);
        if (q <= 0) continue;
        ctx.globalAlpha = .9; ctx.fillStyle = o.c1;
        ctx.fillRect(i * cw, j * ch, cw * q, ch * q);
      }
      ctx.globalAlpha = 1;
    } });

  reg({ id: 'x-shard', name: 'شظايا انتقال', cat: 'انتقالات', dur: 1, ar: 'مثلثات بتدخل وتطلع', fields: T('#b28dff', '#08060f'),
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const r = rnd(11);
      for (let i = 0; i < 14; i++) {
        const a = r() * 6.28, d = (1 - ease.inOut(p)) * W;
        const x = W / 2 + Math.cos(a) * d, y = H / 2 + Math.sin(a) * d, s = 60 + r() * 140;
        ctx.save(); ctx.translate(x, y); ctx.rotate(a);
        ctx.fillStyle = o.c1; ctx.globalAlpha = .75;
        ctx.beginPath(); ctx.moveTo(0, -s / 2); ctx.lineTo(s / 2, s / 2); ctx.lineTo(-s / 2, s / 2); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    } });

  reg({ id: 'x-burn', name: 'احتراق', cat: 'انتقالات', dur: 1.2, ar: 'حدود محروقة بتوسّع', fields: T('#ff9f1c', '#0d0604'),
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const e = ease.inOut(p);
      const g = ctx.createRadialGradient(W / 2, H / 2, Math.max(W, H) * .05, W / 2, H / 2, Math.max(W, H) * .6);
      g.addColorStop(0, o.c1); g.addColorStop(.7, o.c1 + '88'); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = .9; ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(W / 2, H / 2, Math.max(W, H) * .6 * e, 0, 7); ctx.fill();
      ctx.globalAlpha = 1;
    } });

  reg({ id: 'x-pixel', name: 'بكسل', cat: 'انتقالات', dur: 1, ar: 'بكسلة الشاشة', fields: T('#ffffff', '#0a0a12'),
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const size = 4 + Math.sin(p * Math.PI) * 60;
      ctx.globalAlpha = .8; ctx.fillStyle = o.c1;
      for (let x = 0; x < W; x += size) for (let y = 0; y < H; y += size) ctx.fillRect(x, y, size * .8, size * .8);
      ctx.globalAlpha = 1;
    } });

  reg({ id: 'x-ripple', name: 'موجة انتقال', cat: 'انتقالات', dur: 1.1, ar: 'موجة دائرية بتوسّع', fields: T('#9fd0ff', '#070a12'),
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const R = ease.out(p) * Math.max(W, H) * .9;
      ctx.fillStyle = o.c1; ctx.beginPath(); ctx.arc(W / 2, H / 2, R, 0, 7); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.globalAlpha = .5; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(W / 2, H / 2, R, 0, 7); ctx.stroke(); ctx.globalAlpha = 1;
    } });

  reg({ id: 'x-push', name: 'دفع', cat: 'انتقالات', dur: 1, ar: 'المشهد بيتدفع للجنب', fields: T('#ffd479', '#0a0a0c'),
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const e = ease.inOut(p);
      ctx.fillStyle = o.c1; ctx.fillRect(W * e, 0, W, H);
      ctx.fillStyle = '#000'; ctx.globalAlpha = .35; ctx.fillRect(W * e - W * .05, 0, W * .05, H);
      ctx.globalAlpha = 1;
    } });

  reg({ id: 'x-wash', name: 'غسيل لون', cat: 'انتقالات', dur: 1, ar: 'لون بيغسل الشاشة', fields: T('#7fd6a0', '#060d0a'),
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = Math.sin(p * Math.PI) * .95; ctx.fillStyle = o.c1; ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = 1;
    } });

  reg({ id: 'x-clock', name: 'مسح ساعة', cat: 'انتقالات', dur: 1.2, ar: 'مسح دائري زي عقرب الساعة', fields: T('#ff3b3b', '#0b0b0e'),
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const a = ease.inOut(p) * Math.PI * 2;
      ctx.fillStyle = o.c1; ctx.beginPath(); ctx.moveTo(W / 2, H / 2);
      ctx.arc(W / 2, H / 2, Math.max(W, H), -Math.PI / 2, -Math.PI / 2 + a); ctx.closePath(); ctx.fill();
    } });
})();
/* ============ حزمة ٤ — سوشيال · عروض · نهاية · تعليمي ============ */
(function () {
  const S = (t1, t2, c1, c2) => [
    { k: 't1', label: 'العنوان', def: t1 }, { k: 't2', label: 'السطر تحت', def: t2 },
    { k: 'c1', label: 'اللون', def: c1, type: 'color' }, { k: 'c2', label: 'الخلفية', def: c2, type: 'color' }];

  reg({ id: 's-hook', name: 'هوك ريلز', cat: 'سوشيال', dur: 3, ar: 'أول ٣ ثواني بيشدّوا', fields: S('متعملش كده', 'شوف ليه', '#ff3b3b', '#0b0b0e'),
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const e = ease.back(clamp(p / .25));
      ctx.save(); ctx.translate(W / 2, H * .4); ctx.scale(e, e);
      text(ctx, o.t1, 0, 0, { size: fitText(ctx, o.t1, W * .8, Math.min(W, H) * .16), weight: 800, color: '#fff' });
      ctx.restore();
      const b = ease.out(clamp((p - .2) / .3));
      ctx.fillStyle = o.c1; roundRect(ctx, W * .2, H * .56, W * .6 * b, H * .07, H * .035); ctx.fill();
      text(ctx, o.t2, W / 2, H * .595, { size: Math.min(W, H) * .045, weight: 700, color: '#fff', alpha: b });
    } });

  reg({ id: 's-poll', name: 'تصويت', cat: 'سوشيال', dur: 4, ar: 'سؤال وتصويت بخيارين', fields: S('إيه رأيك؟', 'أيوه · لأ', '#7fd6a0', '#060d0a'),
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      text(ctx, o.t1, W / 2, H * .3, { size: fitText(ctx, o.t1, W * .8, Math.min(W, H) * .1), weight: 800, color: '#fff', alpha: ease.out(clamp(p / .3)) });
      const opts = o.t2.split(/[·,،]/).map(s => s.trim()).filter(Boolean).slice(0, 2);
      opts.forEach((op, i) => {
        const e = ease.out(clamp((p - .2 - i * .15) / .35));
        const y = H * (.48 + i * .16), w = W * .7 * e;
        ctx.fillStyle = i ? 'rgba(255,255,255,.08)' : o.c1 + 'cc';
        roundRect(ctx, W / 2 - w / 2, y, w, H * .1, H * .05); ctx.fill();
        text(ctx, op, W / 2, y + H * .05, { size: Math.min(W, H) * .05, weight: 700, color: '#fff', alpha: e });
      });
    } });

  reg({ id: 's-count', name: 'عدّاد ستوري', cat: 'سوشيال', dur: 5, ar: 'عدّاد تنازلي للستوري', fields: [
    { k: 't1', label: 'العنوان', def: 'باقي ٣ أيام' }, { k: 't2', label: 'التفاصيل', def: 'على العرض' },
    { k: 'c1', label: 'اللون', def: '#ffd479', type: 'color' }, { k: 'c2', label: 'الخلفية', def: '#0a0a0c', type: 'color' }],
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const boxes = 3, bw = W * .22, gap = W * .05;
      for (let i = 0; i < boxes; i++) {
        const x = W / 2 - (boxes * bw + (boxes - 1) * gap) / 2 + i * (bw + gap);
        const e = ease.back(clamp((p - i * .08) / .3));
        ctx.save(); ctx.translate(x + bw / 2, H * .42); ctx.scale(e, e);
        ctx.fillStyle = 'rgba(255,255,255,.06)'; roundRect(ctx, -bw / 2, -bw * .6, bw, bw * 1.2, 14); ctx.fill();
        text(ctx, String(3 - i), 0, 0, { size: bw * .7, weight: 800, color: o.c1 });
        ctx.restore();
      }
      text(ctx, o.t1, W / 2, H * .62, { size: Math.min(W, H) * .07, weight: 700, color: '#fff', alpha: ease.out(clamp((p - .3) / .3)) });
      text(ctx, o.t2, W / 2, H * .7, { size: Math.min(W, H) * .045, weight: 400, color: 'rgba(255,255,255,.55)', alpha: ease.out(clamp((p - .4) / .3)) });
    } });

  reg({ id: 's-steps', name: 'خطوات', cat: 'تعليمي', dur: 6, ar: 'خطوات مرقّمة بتظهر', fields: [
    { k: 't1', label: 'العنوان', def: '٣ خطوات للفيديو الأحسن' },
    { k: 't2', label: 'الخطوات', def: 'اكتب الفكرة · ولّد المشاهد · اقطع على الإيقاع' },
    { k: 'c1', label: 'اللون', def: '#8fd6ff', type: 'color' }, { k: 'c2', label: 'الخلفية', def: '#070a10', type: 'color' }],
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      text(ctx, o.t1, W / 2, H * .16, { size: fitText(ctx, o.t1, W * .84, Math.min(W, H) * .06), weight: 800, color: '#fff', alpha: ease.out(clamp(p / .3)) });
      o.t2.split(/[·,،]/).map(s => s.trim()).filter(Boolean).slice(0, 4).forEach((st, i) => {
        const e = ease.out(clamp((p - .2 - i * .15) / .35));
        const y = H * (.34 + i * .15);
        ctx.globalAlpha = e;
        ctx.fillStyle = o.c1; ctx.beginPath(); ctx.arc(W * .86, y, H * .045, 0, 7); ctx.fill();
        text(ctx, String(i + 1), W * .86, y, { size: H * .05, weight: 800, color: '#08111a' });
        text(ctx, st, W * .78, y, { size: Math.min(W, H) * .045, weight: 500, color: '#fff', align: 'right' });
        ctx.globalAlpha = 1;
      });
    } });

  reg({ id: 's-tip', name: 'نصيحة', cat: 'تعليمي', dur: 4, ar: 'كارت نصيحة سريع', fields: S('نصيحة', 'اقطع على الإيقاع مش على الثانية', '#ff9f1c', '#0a0806'),
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const e = ease.out(clamp(p / .3));
      ctx.fillStyle = o.c1; roundRect(ctx, W * .1, H * .3, W * .8, H * .4, 18); ctx.fill();
      text(ctx, o.t1, W / 2, H * .4, { size: Math.min(W, H) * .05, weight: 800, color: '#120c04', alpha: e });
      text(ctx, o.t2, W / 2, H * .55, { size: fitText(ctx, o.t2, W * .68, Math.min(W, H) * .045), weight: 500, color: '#1a1206', alpha: ease.out(clamp((p - .15) / .3)) });
    } });

  reg({ id: 's-cta', name: 'دعوة متابعة', cat: 'نهاية', dur: 4, ar: 'اشترك وتابع', fields: S('اشترك في القناة', 'فيديو جديد كل أسبوع', '#ff3b3b', '#0b0b0e'),
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const e = ease.out(clamp(p / .3));
      const bw = W * .36, bh = H * .12;
      ctx.fillStyle = o.c1; roundRect(ctx, W / 2 - bw / 2, H * .42, bw, bh, bh / 2); ctx.fill();
      text(ctx, o.t1, W / 2, H * .48, { size: Math.min(W, H) * .055, weight: 800, color: '#fff', alpha: e });
      text(ctx, o.t2, W / 2, H * .62, { size: Math.min(W, H) * .035, weight: 400, color: 'rgba(255,255,255,.6)', alpha: ease.out(clamp((p - .25) / .3)) });
    } });

  reg({ id: 's-end', name: 'كارت النهاية', cat: 'نهاية', dur: 5, ar: 'نهاية الفيديو بحساباتك', fields: [
    { k: 't1', label: 'الاسم', def: 'ورشة' }, { k: 't2', label: 'الحسابات', def: '@warsha' },
    { k: 'c1', label: 'اللون', def: '#c9a25c', type: 'color' }, { k: 'c2', label: 'الخلفية', def: '#07080c', type: 'color' }],
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = radial(ctx, W, H, W / 2, H / 2, W * .5, 'rgba(201,162,92,.16)', 'rgba(0,0,0,0)'); ctx.fillRect(0, 0, W, H);
      text(ctx, o.t1, W / 2, H * .44, { size: fitText(ctx, o.t1, W * .7, Math.min(W, H) * .14), weight: 800, color: o.c1, alpha: ease.out(clamp(p / .35)), glow: 20 });
      const e = ease.out(clamp((p - .25) / .35));
      ctx.fillStyle = o.c1; ctx.fillRect(W / 2 - W * .1 * e, H * .55, W * .2 * e, 2);
      text(ctx, o.t2, W / 2, H * .62, { size: Math.min(W, H) * .04, weight: 500, color: 'rgba(255,255,255,.7)', alpha: ease.out(clamp((p - .35) / .3)), spacing: 2 });
    } });

  reg({ id: 's-logo2', name: 'لوغو دائري', cat: 'لوغو', dur: 4, ar: 'لوغو بيتكوّن من دايرة', fields: S('ورشة', 'WARSHA', '#8fd6ff', '#050a12'),
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const R = Math.min(W, H) * .16, e = ease.inOut(clamp(p / .6));
      ctx.strokeStyle = o.c1; ctx.lineWidth = Math.max(2, W / 500);
      ctx.beginPath(); ctx.arc(W / 2, H / 2, R, -Math.PI / 2, -Math.PI / 2 + 6.28 * e); ctx.stroke();
      const s = ease.back(clamp((p - .3) / .3));
      ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(s, s);
      text(ctx, o.t1.slice(0, 1), 0, 0, { size: R * .9, weight: 800, color: o.c1 });
      ctx.restore();
      text(ctx, o.t2, W / 2, H / 2 + R * 2, { size: Math.min(W, H) * .035, weight: 400, color: 'rgba(255,255,255,.55)', alpha: ease.out(clamp((p - .55) / .3)), spacing: 8 });
    } });

  reg({ id: 's-logo3', name: 'لوغو شرائح', cat: 'لوغو', dur: 3.5, ar: 'اللوغو بيظهر بين شرائح', fields: S('ورشة', 'استوديو', '#ffd479', '#0a0a0c'),
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const e = ease.inOut(clamp(p / .5));
      ctx.fillStyle = o.c1;
      ctx.fillRect(0, H * .2, W, H * .1 * e); ctx.fillRect(0, H * .7, W, H * .1 * e);
      text(ctx, o.t1, W / 2, H / 2, { size: fitText(ctx, o.t1, W * .7, Math.min(W, H) * .14), weight: 800, color: o.c1, alpha: ease.out(clamp((p - .2) / .35)), spacing: 6 });
      text(ctx, o.t2, W / 2, H / 2 + H * .12, { size: Math.min(W, H) * .032, color: 'rgba(255,255,255,.5)', alpha: ease.out(clamp((p - .4) / .3)), spacing: 6 });
    } });

  reg({ id: 's-price2', name: 'عرض سعر', cat: 'عروض', dur: 5, ar: 'سعر كبير مع خصم', fields: [
    { k: 't1', label: 'العرض', def: 'خصم ٥٠٪' }, { k: 't2', label: 'السعر', def: '750' }, { k: 't3', label: 'قبل', def: '1500' },
    { k: 'c1', label: 'اللون', def: '#ff3b3b', type: 'color' }, { k: 'c2', label: 'الخلفية', def: '#0b0b0e', type: 'color' }],
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const e = ease.back(clamp(p / .3));
      ctx.save(); ctx.translate(W / 2, H * .26); ctx.scale(e, e);
      ctx.fillStyle = o.c1; roundRect(ctx, -W * .22, -H * .07, W * .44, H * .14, H * .07); ctx.fill();
      text(ctx, o.t1, 0, 0, { size: Math.min(W, H) * .06, weight: 800, color: '#fff' });
      ctx.restore();
      text(ctx, o.t2, W / 2, H * .55, { size: Math.min(W, H) * .22, weight: 800, color: '#fff', alpha: ease.out(clamp((p - .2) / .4)) });
      const n = String(o.t3);
      ctx.font = `500 ${Math.min(W, H) * .06}px ${FONT}`;
      const tw = ctx.measureText(n).width;
      text(ctx, n, W / 2, H * .72, { size: Math.min(W, H) * .06, weight: 500, color: 'rgba(255,255,255,.35)', alpha: ease.out(clamp((p - .35) / .3)) });
      ctx.fillStyle = o.c1; ctx.fillRect(W / 2 - tw / 2, H * .72, tw * ease.out(clamp((p - .4) / .3)), 2);
    } });

  reg({ id: 's-feat', name: 'مميزات', cat: 'عروض', dur: 6, ar: 'قائمة مميزات بعلامات صح', fields: [
    { k: 't1', label: 'العنوان', def: 'ليه ورشة؟' }, { k: 't2', label: 'المميزات', def: 'مجاني بالكامل · بدون كارت · عربي' },
    { k: 'c1', label: 'اللون', def: '#7fd6a0', type: 'color' }, { k: 'c2', label: 'الخلفية', def: '#060d0a', type: 'color' }],
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      text(ctx, o.t1, W / 2, H * .18, { size: fitText(ctx, o.t1, W * .8, Math.min(W, H) * .07), weight: 800, color: '#fff', alpha: ease.out(clamp(p / .3)) });
      o.t2.split(/[·,،]/).map(s => s.trim()).filter(Boolean).slice(0, 4).forEach((f, i) => {
        const e = ease.out(clamp((p - .2 - i * .12) / .35));
        const y = H * (.36 + i * .15);
        ctx.globalAlpha = e;
        text(ctx, '✓', W * .86, y, { size: H * .07, weight: 800, color: o.c1 });
        text(ctx, f, W * .8, y, { size: Math.min(W, H) * .05, weight: 500, color: '#fff', align: 'right' });
        ctx.globalAlpha = 1;
      });
    } });

  reg({ id: 's-compare', name: 'مقارنة', cat: 'عروض', dur: 6, ar: 'مقارنة عمودين', fields: [
    { k: 't1', label: 'يمين', def: 'ورشة' }, { k: 't2', label: 'شمال', def: 'المواقع التانية' },
    { k: 'c1', label: 'اللون', def: '#7fd6a0', type: 'color' }, { k: 'c2', label: 'الخلفية', def: '#070a08', type: 'color' }],
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const e = ease.out(clamp(p / .4));
      ctx.fillStyle = o.c1 + '22'; roundRect(ctx, W * .52, H * .2, W * .42, H * .6, 16); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.04)'; roundRect(ctx, W * .06, H * .2, W * .42, H * .6, 16); ctx.fill();
      text(ctx, o.t1, W * .73, H * .3, { size: Math.min(W, H) * .06, weight: 800, color: o.c1, alpha: e });
      text(ctx, o.t2, W * .27, H * .3, { size: fitText(ctx, o.t2, W * .36, Math.min(W, H) * .045), weight: 700, color: 'rgba(255,255,255,.5)', alpha: e });
      ['✓', '✓', '✓'].forEach((m, i) => text(ctx, m, W * .73, H * (.46 + i * .1), { size: H * .06, weight: 800, color: o.c1, alpha: ease.out(clamp((p - .3 - i * .1) / .3)) }));
      ['✕', '✕', '✕'].forEach((m, i) => text(ctx, m, W * .27, H * (.46 + i * .1), { size: H * .06, weight: 800, color: 'rgba(255,255,255,.25)', alpha: ease.out(clamp((p - .35 - i * .1) / .3)) }));
    } });

  reg({ id: 's-testi', name: 'رأي عميل', cat: 'عروض', dur: 5, ar: 'كارت رأي عميل', fields: [
    { k: 't1', label: 'الرأي', def: 'خلصت شغل أسبوع في يوم' }, { k: 't2', label: 'الاسم', def: 'أحمد · مونتير' },
    { k: 'c1', label: 'اللون', def: '#ffd479', type: 'color' }, { k: 'c2', label: 'الخلفية', def: '#0a0a0c', type: 'color' }],
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const e = ease.out(clamp(p / .35));
      ctx.globalAlpha = e;
      ctx.fillStyle = 'rgba(255,255,255,.05)'; roundRect(ctx, W * .1, H * .25, W * .8, H * .45, 18); ctx.fill();
      text(ctx, '★★★★★', W / 2, H * .36, { size: H * .05, weight: 400, color: o.c1 });
      text(ctx, o.t1, W / 2, H * .5, { size: fitText(ctx, o.t1, W * .66, Math.min(W, H) * .055), weight: 500, color: '#fff' });
      text(ctx, o.t2, W / 2, H * .62, { size: Math.min(W, H) * .032, weight: 400, color: 'rgba(255,255,255,.5)' });
      ctx.globalAlpha = 1;
    } });

  reg({ id: 's-thanks', name: 'شكرًا', cat: 'نهاية', dur: 3.5, ar: 'شكرًا للمشاهدة', fields: S('شكرًا', 'للمشاهدة', '#c9a25c', '#07080c'),
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const e = ease.out(clamp(p / .4));
      text(ctx, o.t1, W / 2, H * .46, { size: fitText(ctx, o.t1, W * .7, Math.min(W, H) * .16), weight: 800, color: o.c1, alpha: e, spacing: 4 });
      text(ctx, o.t2, W / 2, H * .6, { size: Math.min(W, H) * .04, weight: 400, color: 'rgba(255,255,255,.6)', alpha: ease.out(clamp((p - .25) / .3)), spacing: 6 });
    } });

  reg({ id: 's-next', name: 'الحلقة الجاية', cat: 'نهاية', dur: 4, ar: 'إعلان الحلقة القادمة', fields: S('الحلقة الجاية', 'الأحد ٨ مساءً', '#8fd6ff', '#050a12'),
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const e = ease.out(clamp(p / .35));
      ctx.fillStyle = o.c1 + '22'; ctx.fillRect(0, H * .4, W, H * .2 * e);
      text(ctx, o.t1, W / 2, H * .46, { size: fitText(ctx, o.t1, W * .8, Math.min(W, H) * .08), weight: 800, color: '#fff', alpha: e });
      text(ctx, o.t2, W / 2, H * .56, { size: Math.min(W, H) * .04, weight: 500, color: o.c1, alpha: ease.out(clamp((p - .25) / .3)) });
    } });

  reg({ id: 's-credits', name: 'كريدتس', cat: 'نهاية', dur: 6, ar: 'أسماء الفريق بتطلع', fields: [
    { k: 't1', label: 'العنوان', def: 'صنع في ورشة' }, { k: 't2', label: 'الأسماء', def: 'محمود شريف' },
    { k: 'c1', label: 'اللون', def: '#ece8de', type: 'color' }, { k: 'c2', label: 'الخلفية', def: '#05060a', type: 'color' }],
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const y = H * (1.1 - p * 1.4);
      text(ctx, o.t1, W / 2, y, { size: Math.min(W, H) * .06, weight: 700, color: o.c1 });
      text(ctx, o.t2, W / 2, y + H * .12, { size: Math.min(W, H) * .045, weight: 400, color: 'rgba(236,232,222,.6)' });
      ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(0, 0, W, H * .08); ctx.fillRect(0, H * .92, W, H * .08);
    } });
})();
/* ============ حزمة ٥ — تنويعات إضافية ============ */
(function () {
  const S = (t1, t2, c1, c2) => [
    { k: 't1', label: 'العنوان', def: t1 }, { k: 't2', label: 'السطر تحت', def: t2 },
    { k: 'c1', label: 'اللون', def: c1, type: 'color' }, { k: 'c2', label: 'الخلفية', def: c2, type: 'color' }];

  reg({ id: 'v-ticket', name: 'تذكرة', cat: 'عروض', dur: 4, ar: 'شكل تذكرة بسعر', fields: [
    { k: 't1', label: 'الخدمة', def: 'فيديو ريلز' }, { k: 't2', label: 'السعر', def: '500 جنيه' },
    { k: 'c1', label: 'اللون', def: '#ffd479', type: 'color' }, { k: 'c2', label: 'الخلفية', def: '#0a0a0c', type: 'color' }],
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const e = ease.out(clamp(p / .35));
      const tw = W * .62, th = H * .34, x = (W - tw) / 2, y = H * .5 - th / 2;
      ctx.globalAlpha = e;
      ctx.fillStyle = o.c1; roundRect(ctx, x, y, tw, th, 14); ctx.fill();
      ctx.fillStyle = o.c2; ctx.beginPath(); ctx.arc(x, y + th / 2, th * .09, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(x + tw, y + th / 2, th * .09, 0, 7); ctx.fill();
      ctx.setLineDash([8, 8]); ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.beginPath();
      ctx.moveTo(x + tw * .38, y + 8); ctx.lineTo(x + tw * .38, y + th - 8); ctx.stroke(); ctx.setLineDash([]);
      text(ctx, o.t1, x + tw * .7, y + th * .38, { size: th * .2, weight: 700, color: '#14100a', align: 'right' });
      text(ctx, o.t2, x + tw * .7, y + th * .66, { size: th * .26, weight: 800, color: '#14100a', align: 'right' });
      ctx.globalAlpha = 1;
    } });

  reg({ id: 'v-vertical-txt', name: 'عنوان معكوس', cat: 'عناوين', dur: 3.5, ar: 'عنوان كبير ومقلوب الظل', fields: S('ورشة', 'كل الأدوات', '#ff7a59', '#0a0709'),
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const s = fitText(ctx, o.t1, W * .82, Math.min(W, H) * .2);
      const e = ease.out(clamp(p / .4));
      ctx.save(); ctx.globalAlpha = e * .14; ctx.translate(W / 2, H * .58); ctx.scale(1, -1);
      text(ctx, o.t1, 0, 0, { size: s, weight: 800, color: o.c1 });
      ctx.restore();
      text(ctx, o.t1, W / 2, H * .42, { size: s, weight: 800, color: o.c1, alpha: e });
      text(ctx, o.t2, W / 2, H * .62, { size: Math.min(W, H) * .03, weight: 400, color: 'rgba(255,255,255,.6)', alpha: ease.out(clamp((p - .3) / .3)), spacing: 8 });
    } });

  reg({ id: 'v-bigquote', name: 'جملة ضخمة', cat: 'اقتباسات', dur: 4, ar: 'جملة قصيرة بحجم ضخم', fields: S('اعمل', 'حاجة تفتكرها', '#ffffff', '#05060a'),
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const e = ease.out(clamp(p / .35));
      const s1 = Math.min(W, H) * .22, s2 = Math.min(W, H) * .12;
      text(ctx, o.t1, W / 2, H * .42, { size: s1, weight: 800, color: o.c1, alpha: e });
      text(ctx, o.t2, W / 2, H * .62, { size: s2, weight: 300, color: o.c1, alpha: ease.out(clamp((p - .2) / .4)) });
      ctx.fillStyle = o.c1; ctx.fillRect(W * .42, H * .54, W * .16, 2);
    } });

  reg({ id: 'v-stat-row', name: 'أرقام صف', cat: 'بيانات', dur: 5, ar: '٣ أرقام في صف', fields: [
    { k: 't1', label: 'العنوان', def: 'ورشة في أرقام' }, { k: 't2', label: 'الأرقام', def: '428 · 112 · 0' },
    { k: 'c1', label: 'اللون', def: '#8fd6ff', type: 'color' }, { k: 'c2', label: 'الخلفية', def: '#070a10', type: 'color' }],
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      text(ctx, o.t1, W / 2, H * .22, { size: Math.min(W, H) * .06, weight: 700, color: '#fff', alpha: ease.out(clamp(p / .3)) });
      const nums = o.t2.split(/[·,،]/).map(s => s.trim()).filter(Boolean).slice(0, 3);
      nums.forEach((n, i) => {
        const e = ease.out(clamp((p - .2 - i * .12) / .4));
        const x = W * (.22 + i * .28);
        text(ctx, n, x, H * .55, { size: Math.min(W, H) * .12, weight: 800, color: o.c1, alpha: e });
        ctx.fillStyle = o.c1; ctx.globalAlpha = e * .5; ctx.fillRect(x - W * .05, H * .66, W * .1, 2); ctx.globalAlpha = 1;
      });
    } });

  reg({ id: 'v-alert', name: 'تنبيه', cat: 'أخبار', dur: 3, ar: 'تنبيه بسيط', fields: S('انتبه', 'الحق العرض', '#ff9f1c', '#0a0806'),
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const blink = .5 + .5 * Math.sin(p * 18);
      ctx.fillStyle = o.c1; ctx.globalAlpha = .25 + blink * .5;
      roundRect(ctx, W * .14, H * .34, W * .72, H * .3, 16); ctx.fill(); ctx.globalAlpha = 1;
      text(ctx, o.t1, W / 2, H * .44, { size: Math.min(W, H) * .08, weight: 800, color: '#fff' });
      text(ctx, o.t2, W / 2, H * .56, { size: Math.min(W, H) * .04, weight: 500, color: 'rgba(255,255,255,.7)' });
    } });

  reg({ id: 'v-before', name: 'مقارنة قبل/بعد', cat: 'عروض', dur: 5, ar: 'انزلاق قبل وبعد', fields: S('قبل', 'بعد', '#c9a25c', '#08090d'),
    draw(ctx, W, H, p, o) {
      const split = W * (.3 + .4 * ease.inOut(clamp((p - .1) / .7)));
      ctx.fillStyle = '#1b1e26'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#2c3140'; ctx.fillRect(0, 0, split, H);
      text(ctx, o.t1, split / 2, H * .5, { size: Math.min(W, H) * .1, weight: 800, color: 'rgba(255,255,255,.4)' });
      text(ctx, o.t2, split + (W - split) / 2, H * .5, { size: Math.min(W, H) * .1, weight: 800, color: o.c1 });
      ctx.fillStyle = '#fff'; ctx.fillRect(split - 2, 0, 4, H);
      ctx.beginPath(); ctx.arc(split, H / 2, H * .045, 0, 7); ctx.fillStyle = '#fff'; ctx.fill();
    } });

  reg({ id: 'v-story-q', name: 'ستوري اقتباس', cat: 'سوشيال', dur: 5, ar: 'اقتباس بمقاس الستوري', fields: [
    { k: 't1', label: 'الاقتباس', def: 'ابدأ بالحاجة اللي عندك' }, { k: 't2', label: 'الحساب', def: '@warsha' },
    { k: 'c1', label: 'اللون', def: '#b28dff', type: 'color' }, { k: 'c2', label: 'الخلفية', def: '#08060f', type: 'color' }],
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = grad(ctx, W, H, '#150d24', o.c2, 100); ctx.fillRect(0, 0, W, H);
      const s = fitText(ctx, o.t1, W * .76, Math.min(W, H) * .09, 700);
      const lines = []; let cur = ''; ctx.font = `700 ${s}px ${FONT}`;
      o.t1.split(' ').forEach(w => { if (ctx.measureText(cur + ' ' + w).width > W * .76) { lines.push(cur); cur = w; } else cur = cur ? cur + ' ' + w : w; });
      lines.push(cur);
      lines.slice(0, 5).forEach((ln, i) => text(ctx, ln, W / 2, H * .42 + i * s * 1.3, { size: s, weight: 700, color: '#fff', alpha: ease.out(clamp((p - i * .08) / .5)) }));
      text(ctx, o.t2, W / 2, H * .78, { size: Math.min(W, H) * .035, weight: 400, color: o.c1, alpha: ease.out(clamp((p - .45) / .3)), spacing: 2 });
    } });

  reg({ id: 'v-reel-steps', name: 'ريل تعليمي', cat: 'سوشيال', dur: 6, ar: 'ريل بخطوات وكابشن', fields: [
    { k: 't1', label: 'العنوان', def: 'اعمل فيديو في ٣ خطوات' }, { k: 't2', label: 'الخطوات', def: 'الفكرة · المشاهد · القطع' },
    { k: 'c1', label: 'اللون', def: '#7fd6a0', type: 'color' }, { k: 'c2', label: 'الخلفية', def: '#060d0a', type: 'color' }],
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      text(ctx, o.t1, W / 2, H * .18, { size: fitText(ctx, o.t1, W * .84, Math.min(W, H) * .055), weight: 800, color: '#fff', alpha: ease.out(clamp(p / .3)) });
      o.t2.split(/[·,،]/).map(s => s.trim()).filter(Boolean).slice(0, 3).forEach((st, i) => {
        const e = ease.out(clamp((p - .2 - i * .18) / .35));
        const y = H * (.42 + i * .17);
        ctx.globalAlpha = e;
        ctx.fillStyle = o.c1; roundRect(ctx, W * .1, y - H * .05, W * .8, H * .1, 12); ctx.fill();
        text(ctx, (i + 1) + ' · ' + st, W / 2, y, { size: Math.min(W, H) * .045, weight: 700, color: '#05100a' });
        ctx.globalAlpha = 1;
      });
    } });

  reg({ id: 'v-thumb', name: 'عنوان مصغّر', cat: 'عناوين', dur: 3, ar: 'عنوان مصغّر للفيديو', fields: S('أسرع طريقة', 'مجانًا', '#ff3b3b', '#0b0b0e'),
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const e = ease.back(clamp(p / .3));
      ctx.save(); ctx.translate(W * .62, H * .5); ctx.scale(e, e);
      text(ctx, o.t1, 0, 0, { size: fitText(ctx, o.t1, W * .55, Math.min(W, H) * .13), weight: 800, color: '#fff' });
      ctx.restore();
      ctx.save(); ctx.translate(W * .2, H * .5); ctx.scale(e, e);
      ctx.fillStyle = o.c1; roundRect(ctx, -W * .1, -H * .1, W * .2, H * .2, 12); ctx.fill();
      text(ctx, o.t2, 0, 0, { size: Math.min(W, H) * .05, weight: 800, color: '#fff' });
      ctx.restore();
    } });

  reg({ id: 'v-typing2', name: 'آلة كاتبة', cat: 'كابشن', dur: 5, ar: 'كابشن بأسلوب الآلة الكاتبة', fields: [
    { k: 't1', label: 'النص', def: 'كل كلمة بتظهر لوحدها' },
    { k: 'c1', label: 'اللون', def: '#7fd6a0', type: 'color' }, { k: 'c2', label: 'الخلفية', def: '#04100c', type: 'color' }],
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const s = Math.min(W, H) * .06, ws = o.t1.split(' ');
      const n = Math.ceil(ws.length * clamp(p / .75));
      const shown = ws.slice(0, n).join(' ');
      text(ctx, shown, W / 2, H * .8, { size: s, weight: 700, color: o.c1 });
      ctx.fillStyle = o.c1; ctx.globalAlpha = Math.floor(p * 6) % 2 ? 1 : 0;
      ctx.fillRect(W / 2 - W * .35, H * .8 - s * .5, s * .07, s); ctx.globalAlpha = 1;
    } });

  reg({ id: 'v-lower3', name: 'اسم ومهنة', cat: 'عناوين', dur: 5, ar: 'شريط اسم احترافي', fields: [
    { k: 't1', label: 'الاسم', def: 'محمود شريف' }, { k: 't2', label: 'المهنة', def: 'مصمم فيديو' },
    { k: 'c1', label: 'اللون', def: '#c9a25c', type: 'color' }, { k: 'c2', label: 'الخلفية', def: '#0b0c11', type: 'color' }],
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const e = ease.out(clamp((p - .05) / .3)), out = ease.out(clamp((p - .8) / .2));
      const x = W * .55 + (1 - e) * W * .3 + out * W * .4;
      ctx.globalAlpha = e * (1 - out);
      ctx.fillStyle = 'rgba(10,11,16,.9)'; roundRect(ctx, x, H * .72, W * .38, H * .16, 10); ctx.fill();
      ctx.fillStyle = o.c1; ctx.fillRect(x + W * .36, H * .72, W * .008, H * .16);
      text(ctx, o.t1, x + W * .34, H * .765, { size: H * .055, weight: 700, color: '#fff', align: 'right' });
      text(ctx, o.t2, x + W * .34, H * .83, { size: H * .035, weight: 400, color: o.c1, align: 'right' });
      ctx.globalAlpha = 1;
    } });

  reg({ id: 'v-outro', name: 'خاتمة بسيطة', cat: 'نهاية', dur: 3, ar: 'خاتمة بسطر واحد', fields: S('خلصنا', 'اشترك للمزيد', '#8fd6ff', '#050a12'),
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const e = ease.out(clamp(p / .35));
      text(ctx, o.t1, W / 2, H * .46, { size: Math.min(W, H) * .14, weight: 800, color: o.c1, alpha: e });
      text(ctx, o.t2, W / 2, H * .6, { size: Math.min(W, H) * .035, weight: 400, color: 'rgba(255,255,255,.55)', alpha: ease.out(clamp((p - .2) / .3)), spacing: 4 });
    } });
})();
/* ============ حزمة ٦ — ريلز · سكوير · ستوري ============ */
(function () {
  const ARD = s => String(s).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
  const num = s => parseFloat(String(s).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[^\d.]/g, '')) || 0;
  const F2 = (t1, t2, c1, c2) => [
    { k: 't1', label: 'العنوان', def: t1 }, { k: 't2', label: 'السطر تحت', def: t2 },
    { k: 'c1', label: 'اللون', def: c1, type: 'color' }, { k: 'c2', label: 'الخلفية', def: c2, type: 'color' }];
  const R = (id, name, tag, ar, f, d) => reg({ id, name, cat: tag.indexOf('ريلز') === 0 ? 'ريلز' : tag.indexOf('ستوري') === 0 ? 'ستوري' : 'سكوير', tag, dur: 4, ar, fields: f, draw: d });

  R('r-hook1', 'هوك سؤال', 'ريلز ٩:١٦', 'سؤال كبير في أول ثانية', F2('إيه اللي بيوقفك؟', 'السبب في الفيديو', '#ff4d6d', '#0b0710'),
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const e = ease.back(clamp(p / .25));
      ctx.save(); ctx.translate(W / 2, H * .34); ctx.scale(e, e);
      text(ctx, o.t1, 0, 0, { size: fitText(ctx, o.t1, W * .84, Math.min(W, H) * .12), weight: 800, color: '#fff' });
      ctx.restore();
      const b = ease.out(clamp((p - .3) / .35));
      ctx.fillStyle = o.c1; roundRect(ctx, W * .1, H * .52, W * .8 * b, H * .05, H * .025); ctx.fill();
      text(ctx, o.t2, W / 2, H * .62, { size: Math.min(W, H) * .04, weight: 500, color: 'rgba(255,255,255,.7)', alpha: b });
    });

  R('r-hook2', 'هوك رقم', 'ريلز ٩:١٦', 'رقم ضخم بيشد المشاهد', [
    { k: 't1', label: 'الرقم', def: '٣' }, { k: 't2', label: 'الشرح', def: 'حاجات هتغير شغلك' },
    { k: 'c1', label: 'اللون', def: '#7fd6a0', type: 'color' }, { k: 'c2', label: 'الخلفية', def: '#06100c', type: 'color' }],
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const e = ease.out(clamp(p / .4));
      text(ctx, o.t1, W / 2, H * .38, { size: Math.min(W, H) * .32 * (.6 + .4 * e), weight: 800, color: o.c1, alpha: e, glow: 30 });
      text(ctx, o.t2, W / 2, H * .62, { size: fitText(ctx, o.t2, W * .8, Math.min(W, H) * .07), weight: 700, color: '#fff', alpha: ease.out(clamp((p - .25) / .35)) });
    });

  R('r-cta-bar', 'شريط متابعة', 'ريلز ٩:١٦', 'دعوة متابعة أسفل الشاشة', F2('تابعني', 'فيديو جديد كل يوم', '#ffd479', '#0a0a0c'),
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const e = ease.out(clamp(p / .3));
      ctx.fillStyle = o.c1; roundRect(ctx, W * .08, H * .78, W * .84 * e, H * .09, H * .045); ctx.fill();
      text(ctx, o.t1, W / 2, H * .825, { size: Math.min(W, H) * .05, weight: 800, color: '#120f08', alpha: e });
      text(ctx, o.t2, W / 2, H * .7, { size: Math.min(W, H) * .035, weight: 400, color: 'rgba(255,255,255,.6)', alpha: e });
    });

  R('r-tip3', '٣ نصائح', 'ريلز ٩:١٦', 'تلات نصائح بتظهر بالتتابع', [
    { k: 't1', label: 'العنوان', def: '٣ نصايح للفيديو' }, { k: 't2', label: 'النصايح', def: 'ابدأ بالهوك · اقطع بسرعة · نضّف الصوت' },
    { k: 'c1', label: 'اللون', def: '#8fd6ff', type: 'color' }, { k: 'c2', label: 'الخلفية', def: '#070a10', type: 'color' }],
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      text(ctx, o.t1, W / 2, H * .14, { size: fitText(ctx, o.t1, W * .84, Math.min(W, H) * .055), weight: 800, color: '#fff', alpha: ease.out(clamp(p / .3)) });
      o.t2.split(/[·,،]/).map(s => s.trim()).filter(Boolean).slice(0, 3).forEach((t, i) => {
        const e = ease.out(clamp((p - .2 - i * .18) / .3));
        ctx.globalAlpha = e;
        ctx.fillStyle = o.c1 + '22'; roundRect(ctx, W * .08, H * (.32 + i * .18), W * .84, H * .13, 14); ctx.fill();
        ctx.fillStyle = o.c1; ctx.beginPath(); ctx.arc(W * .12, H * (.385 + i * .18), H * .025, 0, 7); ctx.fill();
        text(ctx, String(i + 1), W * .12, H * (.385 + i * .18), { size: H * .03, weight: 800, color: '#05101a' });
        text(ctx, t, W * .88, H * (.385 + i * .18), { size: Math.min(W, H) * .035, weight: 500, color: '#fff', align: 'right' });
        ctx.globalAlpha = 1;
      });
    });

  R('r-quote-story', 'ستوري اقتباس ٢', 'ستوري ٩:١٦', 'اقتباس بخط كبير على ستوري', F2('الشغل الحلو محتاج وقت', '—', '#f2dfb4', '#0a0a0e'),
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = radial(ctx, W, H, W / 2, H * .35, W * .8, 'rgba(242,223,180,.12)', 'rgba(0,0,0,0)'); ctx.fillRect(0, 0, W, H);
      const s = fitText(ctx, o.t1, W * .8, Math.min(W, H) * .08, 700);
      text(ctx, o.t1, W / 2, H * .45, { size: s, weight: 700, color: o.c1, alpha: ease.out(clamp(p / .4)) });
      text(ctx, o.t2, W / 2, H * .58, { size: Math.min(W, H) * .03, weight: 400, color: 'rgba(255,255,255,.5)', alpha: ease.out(clamp((p - .3) / .3)) });
    });

  R('r-poll-story', 'ستوري تصويت', 'ستوري ٩:١٦', 'سؤال وتصويت بخيارين', F2('إيه الأهم؟', 'الجودة · السرعة', '#b28dff', '#08060f'),
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      text(ctx, o.t1, W / 2, H * .28, { size: fitText(ctx, o.t1, W * .8, Math.min(W, H) * .08), weight: 800, color: '#fff', alpha: ease.out(clamp(p / .3)) });
      o.t2.split(/[·,،]/).map(s => s.trim()).filter(Boolean).slice(0, 2).forEach((t, i) => {
        const e = ease.out(clamp((p - .2 - i * .15) / .35));
        ctx.globalAlpha = e; ctx.fillStyle = i ? 'rgba(255,255,255,.08)' : o.c1 + 'cc';
        roundRect(ctx, W * .1, H * (.42 + i * .14), W * .8 * e, H * .1, H * .05); ctx.fill();
        text(ctx, t, W / 2, H * (.47 + i * .14), { size: Math.min(W, H) * .045, weight: 700, color: '#fff', alpha: e });
        ctx.globalAlpha = 1;
      });
    });

  R('r-link-story', 'ستوري لينك', 'ستوري ٩:١٦', 'ستوري بدعوة لينك', F2('اضغط اللينك', 'في البايو', '#7fd6a0', '#060d0a'),
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const e = ease.back(clamp(p / .3));
      ctx.save(); ctx.translate(W / 2, H * .5); ctx.scale(e, e);
      text(ctx, o.t1, 0, -H * .06, { size: fitText(ctx, o.t1, W * .8, Math.min(W, H) * .1), weight: 800, color: o.c1 });
      text(ctx, o.t2, 0, H * .04, { size: Math.min(W, H) * .04, weight: 400, color: 'rgba(255,255,255,.65)' });
      ctx.restore();
      ctx.strokeStyle = o.c1 + '66'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(W / 2, H * .5, Math.min(W, H) * .34, 0, 7); ctx.stroke();
    });

  R('r-story-progress', 'ستوري بشريط', 'ستوري ٩:١٦', 'شريط تقدم أعلى الستوري', F2('الحكاية كلها', 'اسحب لفوق', '#ff9f1c', '#0a0806'),
    (ctx, W, H, p, o) => {
      ctx.fillStyle = grad(ctx, W, H, '#1a1008', o.c2, 100); ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(255,255,255,.2)'; ctx.fillRect(W * .06, H * .04, W * .88, H * .006);
      ctx.fillStyle = o.c1; ctx.fillRect(W * .06, H * .04, W * .88 * clamp(p * 1.05), H * .006);
      text(ctx, o.t1, W / 2, H * .46, { size: fitText(ctx, o.t1, W * .82, Math.min(W, H) * .1), weight: 800, color: '#fff', alpha: ease.out(clamp(p / .3)) });
      text(ctx, o.t2, W / 2, H * .58, { size: Math.min(W, H) * .035, weight: 400, color: o.c1, alpha: ease.out(clamp((p - .25) / .3)) });
    });

  R('sq-promo', 'سكوير عرض', 'سكوير ١:١', 'كارت عرض مربع', F2('خصم ٣٠٪', 'على أول فيديو', '#ff3b3b', '#0b0b0e'),
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const e = ease.out(clamp(p / .35));
      ctx.strokeStyle = o.c1; ctx.lineWidth = Math.max(2, W / 300);
      ctx.strokeRect(W * .08, H * .08, W * .84 * e, H * .84 * e);
      text(ctx, o.t1, W / 2, H * .44, { size: fitText(ctx, o.t1, W * .7, Math.min(W, H) * .14), weight: 800, color: o.c1, alpha: e });
      text(ctx, o.t2, W / 2, H * .6, { size: Math.min(W, H) * .05, weight: 400, color: 'rgba(255,255,255,.7)', alpha: ease.out(clamp((p - .25) / .35)) });
    });

  R('sq-quote', 'سكوير اقتباس', 'سكوير ١:١', 'اقتباس مربع بخط أنيق', F2('اعمل حاجة تحبها', '—', '#ece8de', '#08090d'),
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      text(ctx, '”', W * .82, H * .28, { size: W * .3, weight: 800, color: o.c1, alpha: .25, font: SERIF });
      text(ctx, o.t1, W / 2, H * .5, { size: fitText(ctx, o.t1, W * .72, Math.min(W, H) * .1, 500), weight: 500, color: '#fff', alpha: ease.out(clamp(p / .4)) });
      ctx.fillStyle = o.c1; ctx.fillRect(W / 2 - W * .06 * ease.out(clamp((p - .3) / .4)), H * .62, W * .12 * ease.out(clamp((p - .3) / .4)), 2);
      text(ctx, o.t2, W / 2, H * .68, { size: W * .03, color: o.c1, alpha: ease.out(clamp((p - .4) / .3)) });
    });

  R('sq-grid', 'سكوير شبكة', 'سكوير ١:١', 'خلفية شبكة وعنوان', F2('ورشة', 'أدوات مجانية', '#8fd6ff', '#070a10'),
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(143,214,255,.12)'; ctx.lineWidth = 1;
      for (let i = 1; i < 8; i++) { ctx.beginPath(); ctx.moveTo(W * i / 8, 0); ctx.lineTo(W * i / 8, H); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, H * i / 8); ctx.lineTo(W, H * i / 8); ctx.stroke(); }
      text(ctx, o.t1, W / 2, H * .46, { size: fitText(ctx, o.t1, W * .7, Math.min(W, H) * .16), weight: 800, color: o.c1, alpha: ease.out(clamp(p / .35)) });
      text(ctx, o.t2, W / 2, H * .62, { size: Math.min(W, H) * .05, color: 'rgba(255,255,255,.55)', alpha: ease.out(clamp((p - .25) / .3)) });
    });

  R('sq-badge', 'سكوير بادج', 'سكوير ١:١', 'بادج دائري وسط مربع', F2('جديد', 'في ورشة', '#ffd479', '#0a0a0c'),
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const e = ease.back(clamp(p / .35)), Rr = Math.min(W, H) * .3;
      ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(e, e);
      ctx.fillStyle = o.c1; ctx.beginPath(); ctx.arc(0, 0, Rr, 0, 7); ctx.fill();
      text(ctx, o.t1, 0, -Rr * .1, { size: Rr * .38, weight: 800, color: '#14100a' });
      text(ctx, o.t2, 0, Rr * .35, { size: Rr * .2, weight: 500, color: '#14100a' });
      ctx.restore();
    });

  R('sq-arrow', 'سكوير سهم', 'سكوير ١:١', 'عنوان بسهم بيشاور', F2('اسحب', 'شوف الباقي', '#ff7a59', '#0a0709'),
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      text(ctx, o.t1, W / 2, H * .4, { size: fitText(ctx, o.t1, W * .7, Math.min(W, H) * .13), weight: 800, color: '#fff', alpha: ease.out(clamp(p / .35)) });
      const e = ease.out(clamp((p - .2) / .4));
      ctx.fillStyle = o.c1; ctx.globalAlpha = e;
      ctx.beginPath(); ctx.moveTo(W / 2, H * .58 + H * .1 * e); ctx.lineTo(W / 2 - W * .06, H * .58); ctx.lineTo(W / 2 + W * .06, H * .58); ctx.closePath(); ctx.fill();
      ctx.globalAlpha = 1;
      text(ctx, o.t2, W / 2, H * .82, { size: Math.min(W, H) * .04, color: 'rgba(255,255,255,.6)', alpha: e });
    });

  R('r-reveal', 'ريل كشف', 'ريلز ٩:١٦', 'كشف مفاجئ بنص كبير', F2('مش هتصدق', 'شوف الآخر', '#ff4d6d', '#0b0710'),
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const cover = 1 - ease.inOut(clamp((p - .45) / .35));
      text(ctx, o.t1, W / 2, H * .4, { size: fitText(ctx, o.t1, W * .8, Math.min(W, H) * .13), weight: 800, color: '#fff' });
      ctx.fillStyle = o.c1; ctx.globalAlpha = cover;
      ctx.fillRect(0, H * .55, W, H * .3); ctx.globalAlpha = 1;
      text(ctx, o.t2, W / 2, H * .7, { size: Math.min(W, H) * .06, weight: 800, color: '#12040a', alpha: 1 - cover });
    });

  R('r-split-screen', 'ريل سبليت', 'ريلز ٩:١٦', 'شاشتين فوق بعض', F2('قبل', 'بعد', '#7fd6a0', '#06100c'),
    (ctx, W, H, p, o) => {
      const e = ease.inOut(clamp(p / .6));
      ctx.fillStyle = '#14161d'; ctx.fillRect(0, 0, W, H * .5);
      ctx.fillStyle = o.c1 + '33'; ctx.fillRect(0, H * .5, W, H * .5);
      ctx.fillStyle = o.c1; ctx.fillRect(0, H * .5 - 3 * e, W, 6 * e);
      text(ctx, o.t1, W / 2, H * .25, { size: Math.min(W, H) * .1, weight: 800, color: 'rgba(255,255,255,.35)' });
      text(ctx, o.t2, W / 2, H * .75, { size: Math.min(W, H) * .1, weight: 800, color: o.c1 });
    });

  R('r-music', 'ريل موسيقى', 'ريلز ٩:١٦', 'موجات صوت مع عنوان', F2('موسيقى الفيديو', 'من مكتبتنا', '#b28dff', '#08060f'),
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 24; i++) {
        const h = (0.15 + 0.85 * Math.abs(Math.sin(p * 6 + i * .4))) * H * .18;
        ctx.fillStyle = o.c1 + (i % 2 ? 'aa' : 'ff');
        ctx.fillRect(W * .1 + i * (W * .8 / 24), H * .62 - h / 2, W * .8 / 32, h);
      }
      text(ctx, o.t1, W / 2, H * .3, { size: fitText(ctx, o.t1, W * .82, Math.min(W, H) * .09), weight: 800, color: '#fff', alpha: ease.out(clamp(p / .3)) });
      text(ctx, o.t2, W / 2, H * .84, { size: Math.min(W, H) * .035, color: 'rgba(255,255,255,.55)', alpha: ease.out(clamp((p - .2) / .3)) });
    });

  R('r-emoji-row', 'ريل أيقونات', 'ريلز ٩:١٦', 'صف أيقونات وعنوان', F2('٣ أدوات', 'صور · فيديو · صوت', '#ffd479', '#0a0a0c'),
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      ['✦', '▶', '♪'].forEach((g, i) => {
        const e = ease.back(clamp((p - i * .12) / .3));
        ctx.save(); ctx.translate(W * (.25 + i * .25), H * .38); ctx.scale(e, e);
        ctx.fillStyle = o.c1 + '22'; ctx.beginPath(); ctx.arc(0, 0, W * .09, 0, 7); ctx.fill();
        text(ctx, g, 0, 0, { size: W * .09, weight: 700, color: o.c1 });
        ctx.restore();
      });
      text(ctx, o.t1, W / 2, H * .58, { size: fitText(ctx, o.t1, W * .8, Math.min(W, H) * .08), weight: 800, color: '#fff', alpha: ease.out(clamp((p - .3) / .3)) });
      text(ctx, o.t2, W / 2, H * .66, { size: Math.min(W, H) * .035, color: 'rgba(255,255,255,.55)', alpha: ease.out(clamp((p - .4) / .3)) });
    });

  R('sq-logo', 'سكوير لوغو', 'سكوير ١:١', 'لوغو وسط مربع', F2('ورشة', 'WARSHA', '#c9a25c', '#07080c'),
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const e = ease.inOut(clamp(p / .55));
      ctx.strokeStyle = o.c1; ctx.lineWidth = Math.max(2, W / 400);
      ctx.strokeRect(W * .12, H * .12, W * .76 * e, H * .76 * e);
      text(ctx, o.t1, W / 2, H * .48, { size: fitText(ctx, o.t1, W * .6, Math.min(W, H) * .15), weight: 800, color: o.c1, alpha: ease.out(clamp((p - .2) / .4)), spacing: 4 });
      text(ctx, o.t2, W / 2, H * .62, { size: W * .026, color: 'rgba(255,255,255,.45)', alpha: ease.out(clamp((p - .4) / .3)), spacing: 8 });
    });

  R('sq-count', 'سكوير عدّاد', 'سكوير ١:١', 'عدّاد رقم في مربع', [
    { k: 't1', label: 'الرقم', def: '١٠٠' }, { k: 't2', label: 'الشرح', def: 'قالب مجاني' },
    { k: 'c1', label: 'اللون', def: '#8fd6ff', type: 'color' }, { k: 'c2', label: 'الخلفية', def: '#070a10', type: 'color' }],
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const n = num(o.t1);
      text(ctx, ARD(Math.round(n * ease.out(clamp(p / .7)))), W / 2, H * .46, { size: Math.min(W, H) * .28, weight: 800, color: o.c1 });
      text(ctx, o.t2, W / 2, H * .68, { size: Math.min(W, H) * .05, weight: 400, color: 'rgba(255,255,255,.6)', alpha: ease.out(clamp((p - .3) / .3)) });
    });

  R('r-listicle', 'ريل لستة', 'ريلز ٩:١٦', 'لستة قصيرة بكروت', [
    { k: 't1', label: 'العنوان', def: 'أدوات هتحتاجها' }, { k: 't2', label: 'العناصر', def: 'CapCut · Canva · Whisper' },
    { k: 'c1', label: 'اللون', def: '#7fd6a0', type: 'color' }, { k: 'c2', label: 'الخلفية', def: '#06100c', type: 'color' }],
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      text(ctx, o.t1, W / 2, H * .16, { size: fitText(ctx, o.t1, W * .84, Math.min(W, H) * .06), weight: 800, color: '#fff', alpha: ease.out(clamp(p / .3)) });
      o.t2.split(/[·,،]/).map(s => s.trim()).filter(Boolean).slice(0, 3).forEach((t, i) => {
        const e = ease.out(clamp((p - .2 - i * .15) / .3));
        ctx.globalAlpha = e;
        ctx.fillStyle = 'rgba(255,255,255,.05)'; roundRect(ctx, W * .08, H * (.34 + i * .16), W * .84, H * .12, 12); ctx.fill();
        text(ctx, t, W / 2, H * (.4 + i * .16), { size: Math.min(W, H) * .045, weight: 700, color: o.c1 });
        ctx.globalAlpha = 1;
      });
    });

  R('sq-before-after', 'سكوير قبل/بعد', 'سكوير ١:١', 'مقارنة قبل وبعد مربعة', F2('قبل', 'بعد', '#ff9f1c', '#0a0806'),
    (ctx, W, H, p, o) => {
      const split = W * (.25 + .5 * ease.inOut(clamp((p - .1) / .7)));
      ctx.fillStyle = '#1b1e26'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = o.c1 + '22'; ctx.fillRect(split, 0, W - split, H);
      text(ctx, o.t1, split / 2, H / 2, { size: Math.min(W, H) * .1, weight: 800, color: 'rgba(255,255,255,.4)' });
      text(ctx, o.t2, split + (W - split) / 2, H / 2, { size: Math.min(W, H) * .1, weight: 800, color: o.c1 });
      ctx.fillStyle = '#fff'; ctx.fillRect(split - 2, 0, 4, H);
    });

  R('sq-testimonial', 'سكوير رأي', 'سكوير ١:١', 'رأي عميل في مربع', F2('خدمة ممتازة', 'أحمد · مونتير', '#7fd6a0', '#060d0a'),
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const e = ease.out(clamp(p / .35));
      ctx.globalAlpha = e;
      text(ctx, '★★★★★', W / 2, H * .3, { size: Math.min(W, H) * .06, color: o.c1 });
      text(ctx, o.t1, W / 2, H * .5, { size: fitText(ctx, o.t1, W * .72, Math.min(W, H) * .1), weight: 700, color: '#fff' });
      text(ctx, o.t2, W / 2, H * .64, { size: W * .032, color: 'rgba(255,255,255,.5)' });
      ctx.globalAlpha = 1;
    });

  R('r-countdown-story', 'ستوري عدّاد', 'ستوري ٩:١٦', 'عد تنازلي للستوري', F2('باقي ٣ أيام', 'على العرض', '#ff3b3b', '#0b0b0e'),
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const Rr = Math.min(W, H) * .22, e = ease.inOut(clamp(p / .8));
      ctx.strokeStyle = 'rgba(255,255,255,.1)'; ctx.lineWidth = Math.max(3, W / 120);
      ctx.beginPath(); ctx.arc(W / 2, H * .42, Rr, 0, 7); ctx.stroke();
      ctx.strokeStyle = o.c1; ctx.beginPath(); ctx.arc(W / 2, H * .42, Rr, -Math.PI / 2, -Math.PI / 2 + 6.28 * e); ctx.stroke();
      text(ctx, '٣', W / 2, H * .42, { size: Rr * .8, weight: 800, color: o.c1 });
      text(ctx, o.t1, W / 2, H * .66, { size: fitText(ctx, o.t1, W * .8, Math.min(W, H) * .07), weight: 800, color: '#fff', alpha: ease.out(clamp((p - .2) / .3)) });
      text(ctx, o.t2, W / 2, H * .73, { size: Math.min(W, H) * .035, color: 'rgba(255,255,255,.55)', alpha: ease.out(clamp((p - .3) / .3)) });
    });
})();
/* ============ حزمة ٧ — يوتيوب · ثامبنيل · إنترو · أوترو ============ */
(function () {
  const F2 = (t1, t2, c1, c2) => [
    { k: 't1', label: 'العنوان', def: t1 }, { k: 't2', label: 'السطر تحت', def: t2 },
    { k: 'c1', label: 'اللون', def: c1, type: 'color' }, { k: 'c2', label: 'الخلفية', def: c2, type: 'color' }];
  const Y = (id, name, cat, tag, ar, f, d) => reg({ id, name, cat, tag, dur: 4, ar, fields: f, draw: d });

  Y('y-lower3', 'شريط اسم القناة', 'يوتيوب', 'يوتيوب ١٦:٩', 'اسم القناة أسفل الشاشة', F2('اسم القناة', 'الحلقة ١٢', '#ff3b3b', '#0b0b0e'),
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const e = ease.out(clamp((p - .05) / .3));
      ctx.globalAlpha = e;
      ctx.fillStyle = o.c1; roundRect(ctx, W * .05, H * .78, W * .3, H * .1, 8); ctx.fill();
      text(ctx, o.t2, W * .05 + W * .15, H * .83, { size: H * .045, weight: 800, color: '#fff' });
      ctx.fillStyle = 'rgba(10,10,12,.88)'; roundRect(ctx, W * .36, H * .78, W * .34, H * .1, 8); ctx.fill();
      text(ctx, o.t1, W * .36 + W * .17, H * .83, { size: H * .05, weight: 700, color: '#fff' });
      ctx.globalAlpha = 1;
    });

  Y('y-title-card', 'كارت عنوان يوتيوب', 'يوتيوب', 'يوتيوب ١٦:٩', 'كارت عنوان بأشرطة', F2('الحلقة الأولى', 'ابدأ من هنا', '#c9a25c', '#07080c'),
    (ctx, W, H, p, o) => {
      ctx.fillStyle = grad(ctx, W, H, '#12141c', o.c2, 100); ctx.fillRect(0, 0, W, H);
      const e = ease.inOut(clamp(p / .5));
      ctx.fillStyle = o.c1; ctx.fillRect(0, H * .28, W * e, H * .008); ctx.fillRect(0, H * .7, W * e, H * .008);
      text(ctx, o.t1, W / 2, H * .44, { size: fitText(ctx, o.t1, W * .7, Math.min(W, H) * .11), weight: 800, color: '#fff', alpha: ease.out(clamp((p - .15) / .4)) });
      text(ctx, o.t2, W / 2, H * .58, { size: Math.min(W, H) * .035, color: o.c1, alpha: ease.out(clamp((p - .35) / .3)), spacing: 4 });
    });

  Y('y-endcard', 'كارت نهاية يوتيوب', 'أوترو', 'أوترو ١٦:٩', 'كارت نهاية بمربعين', F2('الحلقة الجاية', 'اشترك', '#8fd6ff', '#050a12'),
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const e = ease.out(clamp(p / .4));
      ctx.globalAlpha = e;
      ctx.strokeStyle = o.c1 + '66'; ctx.lineWidth = 2;
      ctx.strokeRect(W * .06, H * .2, W * .34 * e, H * .36 * e);
      ctx.strokeRect(W * .6, H * .2, W * .34 * e, H * .36 * e);
      text(ctx, '▶', W * .23, H * .38, { size: H * .12, color: o.c1, alpha: e });
      text(ctx, o.t1, W / 2, H * .68, { size: Math.min(W, H) * .05, weight: 700, color: '#fff', alpha: e });
      text(ctx, o.t2, W / 2, H * .78, { size: Math.min(W, H) * .035, color: o.c1, alpha: e });
      ctx.globalAlpha = 1;
    });

  Y('y-subscribe', 'اشترك', 'أوترو', 'أوترو ١٦:٩', 'زر اشتراك بينور', F2('اشترك', 'وفعّل الجرس', '#ff3b3b', '#0b0b0e'),
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const e = ease.out(clamp(p / .3));
      const bw = W * .3 * e, bh = H * .12;
      ctx.fillStyle = o.c1; roundRect(ctx, W / 2 - bw / 2, H * .42, bw, bh, bh / 2); ctx.fill();
      text(ctx, o.t1, W / 2, H * .48, { size: H * .05, weight: 800, color: '#fff', alpha: e });
      text(ctx, o.t2, W / 2, H * .62, { size: H * .035, color: 'rgba(255,255,255,.6)', alpha: ease.out(clamp((p - .25) / .3)) });
    });

  Y('y-next', 'الحلقة الجاية', 'أوترو', 'أوترو ١٦:٩', 'إعلان الحلقة القادمة', F2('الحلقة الجاية', 'الأحد ٨ مساءً', '#ffd479', '#0a0a0c'),
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const e = ease.inOut(clamp(p / .5));
      ctx.fillStyle = o.c1 + '22'; ctx.fillRect(0, H * .4, W * e, H * .2);
      text(ctx, o.t1, W / 2, H * .47, { size: fitText(ctx, o.t1, W * .8, Math.min(W, H) * .08), weight: 800, color: '#fff', alpha: ease.out(clamp((p - .1) / .3)) });
      text(ctx, o.t2, W / 2, H * .56, { size: H * .04, color: o.c1, alpha: ease.out(clamp((p - .3) / .3)) });
    });

  Y('y-progress', 'شريط الحلقة', 'يوتيوب', 'يوتيوب ١٦:٩', 'شريط تقدم الحلقة', F2('الجزء الأول', 'من ٣', '#7fd6a0', '#060d0a'),
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      text(ctx, o.t1, W / 2, H * .42, { size: fitText(ctx, o.t1, W * .7, Math.min(W, H) * .09), weight: 800, color: '#fff', alpha: ease.out(clamp(p / .3)) });
      ctx.fillStyle = 'rgba(255,255,255,.12)'; roundRect(ctx, W * .2, H * .6, W * .6, H * .02, 99); ctx.fill();
      ctx.fillStyle = o.c1; roundRect(ctx, W * .2, H * .6, W * .6 * clamp(p * 1.2), H * .02, 99); ctx.fill();
      text(ctx, o.t2, W / 2, H * .68, { size: H * .03, color: 'rgba(255,255,255,.55)' });
    });

  Y('y-quote-bar', 'اقتباس يوتيوب', 'يوتيوب', 'يوتيوب ١٦:٩', 'اقتباس بشريط جانبي', F2('جملة تستاهل تتكتب', '—', '#f2dfb4', '#08090d'),
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const e = ease.out(clamp(p / .4));
      ctx.fillStyle = o.c1; ctx.fillRect(W * .12, H * .34, Math.max(3, W * .006), H * .32 * e);
      text(ctx, o.t1, W * .18, H * .5, { size: fitText(ctx, o.t1, W * .66, Math.min(W, H) * .06, 500), weight: 500, color: '#fff', align: 'right', alpha: e });
      text(ctx, o.t2, W * .84, H * .62, { size: H * .03, color: o.c1, align: 'right', alpha: ease.out(clamp((p - .3) / .3)) });
    });

  Y('y-chapters', 'فصول الحلقة', 'يوتيوب', 'يوتيوب ١٦:٩', 'قائمة فصول مرقمة', [
    { k: 't1', label: 'العنوان', def: 'فصول الحلقة' }, { k: 't2', label: 'الفصول', def: 'المقدمة · الأدوات · النتيجة' },
    { k: 'c1', label: 'اللون', def: '#8fd6ff', type: 'color' }, { k: 'c2', label: 'الخلفية', def: '#070a10', type: 'color' }],
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      text(ctx, o.t1, W / 2, H * .18, { size: Math.min(W, H) * .05, weight: 700, color: '#fff', alpha: ease.out(clamp(p / .3)) });
      o.t2.split(/[·,،]/).map(s => s.trim()).filter(Boolean).slice(0, 4).forEach((t, i) => {
        const e = ease.out(clamp((p - .15 - i * .12) / .3));
        ctx.globalAlpha = e;
        text(ctx, '٠' + '٠١٢٣٤٥٦٧٨٩'[i + 1], W * .84, H * (.34 + i * .13), { size: H * .045, weight: 800, color: o.c1, align: 'right' });
        text(ctx, t, W * .78, H * (.34 + i * .13), { size: H * .04, weight: 500, color: '#fff', align: 'right' });
        ctx.globalAlpha = 1;
      });
    });

  Y('th-bold', 'ثامبنيل جريء', 'ثامبنيل', 'ثامبنيل ١٦:٩', 'عنوان ثامبنيل بخط ضخم', F2('أسرع طريقة', 'مجانًا', '#ffd400', '#0b0b0e'),
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const e = ease.back(clamp(p / .3));
      ctx.save(); ctx.translate(W * .3, H * .5); ctx.scale(e, e);
      text(ctx, o.t1, 0, 0, { size: fitText(ctx, o.t1, W * .5, Math.min(W, H) * .16), weight: 800, color: '#fff' });
      ctx.restore();
      ctx.save(); ctx.translate(W * .78, H * .5); ctx.scale(e, e);
      ctx.fillStyle = o.c1; roundRect(ctx, -W * .12, -H * .12, W * .24, H * .24, 16); ctx.fill();
      text(ctx, o.t2, 0, 0, { size: Math.min(W, H) * .06, weight: 800, color: '#0b0b0e' });
      ctx.restore();
    });

  Y('th-arrow', 'ثامبنيل سهم', 'ثامبنيل', 'ثامبنيل ١٦:٩', 'سهم أحمر بيشاور على حاجة', F2('هنا المشكلة', 'شوف', '#ff3b3b', '#0b0b0e'),
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      text(ctx, o.t1, W * .62, H * .45, { size: fitText(ctx, o.t1, W * .5, Math.min(W, H) * .12), weight: 800, color: '#fff', alpha: ease.out(clamp(p / .3)) });
      const e = ease.out(clamp((p - .2) / .4));
      ctx.save(); ctx.translate(W * .25, H * .55); ctx.rotate(-.3 * e);
      ctx.fillStyle = o.c1;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W * .12, -H * .04); ctx.lineTo(W * .12, H * .02); ctx.closePath(); ctx.fill();
      ctx.fillRect(-W * .14, -H * .012, W * .14, H * .024);
      ctx.restore();
      text(ctx, o.t2, W * .25, H * .72, { size: H * .04, weight: 700, color: o.c1, alpha: e });
    });

  Y('th-circle', 'ثامبنيل دايرة', 'ثامبنيل', 'ثامبنيل ١٦:٩', 'دايرة حمرا على العنصر المهم', F2('ده اللي بيحصل', 'مش هتصدق', '#ff2d55', '#0b0b0e'),
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      text(ctx, o.t1, W / 2, H * .3, { size: fitText(ctx, o.t1, W * .7, Math.min(W, H) * .09), weight: 800, color: '#fff', alpha: ease.out(clamp(p / .3)) });
      const e = ease.out(clamp((p - .25) / .4));
      ctx.strokeStyle = o.c1; ctx.lineWidth = Math.max(4, W / 140);
      ctx.beginPath(); ctx.arc(W * .72, H * .62, Math.min(W, H) * .18 * e, 0, 7); ctx.stroke();
      text(ctx, o.t2, W * .3, H * .65, { size: H * .045, weight: 700, color: o.c1, alpha: e });
    });

  Y('th-before-after', 'ثامبنيل قبل/بعد', 'ثامبنيل', 'ثامبنيل ١٦:٩', 'نصين قبل وبعد', F2('قبل', 'بعد', '#7fd6a0', '#06100c'),
    (ctx, W, H, p, o) => {
      ctx.fillStyle = '#16181f'; ctx.fillRect(0, 0, W / 2, H);
      ctx.fillStyle = o.c1 + '33'; ctx.fillRect(W / 2, 0, W / 2, H);
      ctx.fillStyle = o.c1; ctx.fillRect(W / 2 - 3, 0, 6, H);
      text(ctx, o.t1, W * .25, H * .5, { size: Math.min(W, H) * .14, weight: 800, color: 'rgba(255,255,255,.45)' });
      text(ctx, o.t2, W * .75, H * .5, { size: Math.min(W, H) * .14, weight: 800, color: o.c1 });
    });

  Y('th-number', 'ثامبنيل رقم', 'ثامبنيل', 'ثامبنيل ١٦:٩', 'رقم ضخم على ثامبنيل', [
    { k: 't1', label: 'الرقم', def: '٧' }, { k: 't2', label: 'العنوان', def: 'أدوات هتغير شغلك' },
    { k: 'c1', label: 'اللون', def: '#ffd400', type: 'color' }, { k: 'c2', label: 'الخلفية', def: '#0b0b0e', type: 'color' }],
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const e = ease.out(clamp(p / .35));
      text(ctx, o.t1, W * .22, H * .5, { size: Math.min(W, H) * .42 * (.7 + .3 * e), weight: 800, color: o.c1, alpha: e });
      text(ctx, o.t2, W * .62, H * .5, { size: fitText(ctx, o.t2, W * .5, Math.min(W, H) * .09), weight: 800, color: '#fff', alpha: ease.out(clamp((p - .2) / .35)) });
    });

  Y('i-slide', 'إنترو انزلاق', 'إنترو', 'إنترو ١٦:٩', 'لوح بيزحف ويظهر الاسم', F2('ورشة', 'استوديو الفيديو', '#c9a25c', '#07080c'),
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const e = ease.out(clamp(p / .5));
      ctx.fillStyle = o.c1 + '22'; ctx.fillRect(0, 0, W * e, H);
      ctx.fillStyle = o.c1; ctx.fillRect(W * e - W * .01, 0, W * .01, H);
      text(ctx, o.t1, W / 2, H * .46, { size: fitText(ctx, o.t1, W * .7, Math.min(W, H) * .16), weight: 800, color: o.c1, alpha: ease.out(clamp((p - .25) / .4)), spacing: 6 });
      text(ctx, o.t2, W / 2, H * .6, { size: Math.min(W, H) * .03, color: 'rgba(255,255,255,.55)', alpha: ease.out(clamp((p - .5) / .3)), spacing: 6 });
    });

  Y('i-glitch', 'إنترو جليتش', 'إنترو', 'إنترو ١٦:٩', 'وميض وتشويش على الاسم', F2('ورشة', 'WARSHA', '#00e5ff', '#0a0a12'),
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const s = fitText(ctx, o.t1, W * .8, Math.min(W, H) * .16);
      for (let i = 0; i < 3; i++) {
        const dx = (Math.random() - .5) * (p < .7 ? 14 : 0);
        text(ctx, o.t1, W / 2 + dx, H * .48 + (i - 1) * 2, { size: s, weight: 800, color: [o.c1, '#ff2d75', '#fff'][i], alpha: .5 });
      }
      text(ctx, o.t1, W / 2, H * .48, { size: s, weight: 800, color: '#fff' });
      text(ctx, o.t2, W / 2, H * .62, { size: H * .03, color: o.c1, alpha: ease.out(clamp((p - .4) / .3)), spacing: 10 });
    });

  Y('i-zoom', 'إنترو زووم', 'إنترو', 'إنترو ١٦:٩', 'زووم من بعيد للاسم', F2('ورشة', 'كل الأدوات', '#8fd6ff', '#050a12'),
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const z = 2.4 - 1.4 * ease.out(clamp(p / .7));
      ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z);
      text(ctx, o.t1, 0, 0, { size: Math.min(W, H) * .14, weight: 800, color: o.c1, glow: 20 });
      ctx.restore();
      text(ctx, o.t2, W / 2, H * .66, { size: H * .03, color: 'rgba(255,255,255,.55)', alpha: ease.out(clamp((p - .45) / .3)) });
    });

  Y('i-lines', 'إنترو خطوط', 'إنترو', 'إنترو ١٦:٩', 'خطوط بتترسم واسم', F2('ورشة', 'أدوات مجانية', '#7fd6a0', '#060d0a'),
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const e = ease.inOut(clamp(p / .55));
      ctx.strokeStyle = o.c1; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(W * .1, H * .35); ctx.lineTo(W * .1 + W * .8 * e, H * .35); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(W * .1, H * .65); ctx.lineTo(W * .1 + W * .8 * e, H * .65); ctx.stroke();
      text(ctx, o.t1, W / 2, H * .5, { size: fitText(ctx, o.t1, W * .6, Math.min(W, H) * .13), weight: 800, color: '#fff', alpha: ease.out(clamp((p - .2) / .4)), spacing: 8 });
      text(ctx, o.t2, W / 2, H * .78, { size: H * .026, color: o.c1, alpha: ease.out(clamp((p - .5) / .3)), spacing: 5 });
    });

  Y('i-shape', 'إنترو أشكال', 'إنترو', 'إنترو ١٦:٩', 'أشكال بتتجمع حوالين الاسم', F2('ورشة', 'استوديو', '#ff7a59', '#0a0709'),
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const e = ease.out(clamp(p / .6));
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4 + p;
        const r = (1 - e) * Math.max(W, H) * .5 + Math.min(W, H) * .28;
        ctx.fillStyle = o.c1 + (i % 2 ? '55' : '99');
        ctx.beginPath(); ctx.arc(W / 2 + Math.cos(a) * r, H / 2 + Math.sin(a) * r * .7, H * .02, 0, 7); ctx.fill();
      }
      text(ctx, o.t1, W / 2, H * .5, { size: fitText(ctx, o.t1, W * .6, Math.min(W, H) * .14), weight: 800, color: '#fff', alpha: ease.out(clamp((p - .3) / .4)) });
      text(ctx, o.t2, W / 2, H * .64, { size: H * .028, color: o.c1, alpha: ease.out(clamp((p - .5) / .3)) });
    });

  Y('o-thanks', 'أوترو شكرًا', 'أوترو', 'أوترو ١٦:٩', 'شكرًا مع دعوة', F2('شكرًا للمشاهدة', 'اشترك للمزيد', '#f2dfb4', '#08090d'),
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const e = ease.out(clamp(p / .4));
      text(ctx, o.t1, W / 2, H * .45, { size: fitText(ctx, o.t1, W * .8, Math.min(W, H) * .11), weight: 800, color: o.c1, alpha: e });
      text(ctx, o.t2, W / 2, H * .6, { size: H * .035, color: 'rgba(255,255,255,.6)', alpha: ease.out(clamp((p - .25) / .3)), spacing: 3 });
    });

  Y('o-links', 'أوترو لينكات', 'أوترو', 'أوترو ١٦:٩', 'حساباتك في النهاية', F2('تابعني', 'انستجرام · تيك توك · يوتيوب', '#ff9f1c', '#0a0806'),
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      text(ctx, o.t1, W / 2, H * .38, { size: fitText(ctx, o.t1, W * .7, Math.min(W, H) * .1), weight: 800, color: o.c1, alpha: ease.out(clamp(p / .35)) });
      o.t2.split(/[·,،]/).map(s => s.trim()).filter(Boolean).slice(0, 3).forEach((t, i) => {
        const e = ease.out(clamp((p - .25 - i * .1) / .3));
        ctx.globalAlpha = e;
        text(ctx, t, W * (.3 + i * .2), H * .6, { size: H * .035, weight: 500, color: '#fff' });
        ctx.globalAlpha = 1;
      });
    });

  Y('o-credits', 'أوترو كريدتس', 'أوترو', 'أوترو ١٦:٩', 'أسماء الفريق في النهاية', [
    { k: 't1', label: 'العنوان', def: 'صنع في ورشة' }, { k: 't2', label: 'الأسماء', def: 'محمود شريف' },
    { k: 'c1', label: 'اللون', def: '#ece8de', type: 'color' }, { k: 'c2', label: 'الخلفية', def: '#05060a', type: 'color' }],
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const y = H * (1.05 - p * 1.1);
      text(ctx, o.t1, W / 2, y, { size: Math.min(W, H) * .05, weight: 700, color: o.c1 });
      text(ctx, o.t2, W / 2, y + H * .1, { size: Math.min(W, H) * .035, weight: 400, color: 'rgba(236,232,222,.6)' });
      ctx.fillStyle = 'rgba(0,0,0,.7)'; ctx.fillRect(0, 0, W, H * .1); ctx.fillRect(0, H * .9, W, H * .1);
    });

  Y('o-bell', 'أوترو جرس', 'أوترو', 'أوترو ١٦:٩', 'فعّل الجرس', F2('فعّل الجرس', 'متفوّتش الجديد', '#ffd479', '#0a0a0c'),
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const e = ease.back(clamp(p / .3));
      ctx.save(); ctx.translate(W / 2, H * .42); ctx.scale(e, e);
      ctx.strokeStyle = o.c1; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, 0, H * .12, Math.PI * .15, Math.PI * .85, true); ctx.stroke();
      ctx.fillStyle = o.c1; ctx.beginPath(); ctx.arc(0, H * .14, H * .02, 0, 7); ctx.fill();
      ctx.restore();
      text(ctx, o.t1, W / 2, H * .66, { size: fitText(ctx, o.t1, W * .7, Math.min(W, H) * .08), weight: 800, color: '#fff', alpha: ease.out(clamp((p - .2) / .3)) });
      text(ctx, o.t2, W / 2, H * .76, { size: H * .03, color: 'rgba(255,255,255,.55)', alpha: ease.out(clamp((p - .35) / .3)) });
    });
})();
/* ============ حزمة ٨ — لوجو ريفيل · أسعار · شهادة · بانر ============ */
(function () {
  const ARD = s => String(s).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
  const num = s => parseFloat(String(s).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[^\d.]/g, '')) || 0;
  const T2 = (t1, t2, c1, c2) => [
    { k: 't1', label: 'النص', def: t1 }, { k: 't2', label: 'السطر تحت', def: t2 },
    { k: 'c1', label: 'اللون', def: c1, type: 'color' }, { k: 'c2', label: 'الخلفية', def: c2, type: 'color' }];
  const P = (id, name, cat, tag, ar, f, d) => reg({ id, name, cat, tag, dur: 4, ar, fields: f, draw: d });

  /* ---------- لوجو ريفيل ---------- */
  P('lg-mask', 'لوجو ماسك', 'لوجو', 'لوجو ريفيل', 'اللوجو بيظهر من ورا قناع', T2('ورشة', 'WARSHA', '#d8b26a', '#08080c'),
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const s = Math.min(W, H) * .16;
      text(ctx, o.t1, W / 2, H * .48, { size: s, weight: 800, color: o.c1 });
      const e = ease.inOut(clamp(p / .7));
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H * (1 - e));
      text(ctx, o.t2, W / 2, H * .64, { size: Math.min(W, H) * .028, color: 'rgba(255,255,255,.5)', alpha: ease.out(clamp((p - .55) / .3)), spacing: 8 });
    });

  P('lg-shine', 'لوجو بريق', 'لوجو', 'لوجو ريفيل', 'شعاع بيعدي على اللوجو', T2('ورشة', 'استوديو الفيديو', '#ffffff', '#0a0a10'),
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const s = fitText(ctx, o.t1, W * .6, Math.min(W, H) * .17);
      text(ctx, o.t1, W / 2, H * .48, { size: s, weight: 800, color: o.c1 });
      const x = -W * .3 + ease.inOut(clamp((p - .15) / .6)) * W * 1.6;
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
      const g = ctx.createLinearGradient(x, 0, x + W * .12, H);
      g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, 'rgba(255,255,255,.75)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.restore();
      text(ctx, o.t2, W / 2, H * .64, { size: Math.min(W, H) * .026, color: 'rgba(255,255,255,.5)', alpha: ease.out(clamp((p - .5) / .3)), spacing: 6 });
    });

  P('lg-build', 'لوجو بيتكوّن', 'لوجو', 'لوجو ريفيل', 'اللوجو بيظهر بمسح وخط بيطول', T2('ورشة', 'WARSHA', '#8fd6ff', '#050a12'),
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const s = fitText(ctx, o.t1, W * .7, Math.min(W, H) * .16);
      const e = ease.out(clamp(p / .55));
      ctx.save(); ctx.beginPath();
      ctx.rect(W / 2 - W * .5, H * .48 - s * .7, W * e, s * 1.4); ctx.clip();
      text(ctx, o.t1, W / 2, H * .48, { size: s, weight: 800, color: o.c1 });
      ctx.restore();
      ctx.fillStyle = o.c1; ctx.fillRect(W / 2 - W * .5, H * .48 - s * .72, W * e, Math.max(2, H * .004));
      text(ctx, o.t2, W / 2, H * .64, { size: Math.min(W, H) * .026, color: 'rgba(255,255,255,.5)', alpha: ease.out(clamp((p - .6) / .3)), spacing: 7 });
    });

  P('lg-orbit', 'لوجو مدار', 'لوجو', 'لوجو ريفيل', 'دايرة بتلف حوالين اللوجو', T2('ورشة', 'من ٢٠٢٤', '#c9a25c', '#07080c'),
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const e = ease.out(clamp(p / .5));
      ctx.strokeStyle = o.c1 + '55'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(W / 2, H / 2, Math.min(W, H) * .3 * e, 0, 7); ctx.stroke();
      for (let i = 0; i < 3; i++) {
        const a = p * 2.2 + i * 2.1;
        ctx.fillStyle = o.c1;
        ctx.beginPath(); ctx.arc(W / 2 + Math.cos(a) * Math.min(W, H) * .3, H / 2 + Math.sin(a) * Math.min(W, H) * .3, Math.min(W, H) * .012, 0, 7); ctx.fill();
      }
      text(ctx, o.t1, W / 2, H * .48, { size: fitText(ctx, o.t1, W * .45, Math.min(W, H) * .12), weight: 800, color: '#fff', alpha: ease.out(clamp((p - .2) / .4)) });
      text(ctx, o.t2, W / 2, H * .62, { size: Math.min(W, H) * .024, color: o.c1, alpha: ease.out(clamp((p - .45) / .3)) });
    });

  P('lg-type', 'لوجو كتابة', 'لوجو', 'لوجو ريفيل', 'كتابة اللوجو كلمة كلمة بمؤشر', T2('ورشة', 'WARSHA · EST. 2024', '#ece8de', '#0a0a0e'),
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const s = Math.min(W, H) * .15;
      const words0 = o.t1.split(/\s+/).filter(Boolean);
      const n = Math.max(1, Math.ceil(words0.length * ease.inOut(clamp((p - .05) / .6))));
      const shown = words0.slice(0, n).join(' ');
      const cx = W / 2;
      text(ctx, shown, cx, H * .48, { size: s, weight: 800, color: o.c1 });
      if (Math.floor(p * 6) % 2 === 0 && p < .85) {
        ctx.save(); ctx.font = `800 ${s}px ${FONT}`;
        const w = ctx.measureText(shown).width; ctx.restore();
        ctx.fillStyle = o.c1; ctx.fillRect(cx + w / 2 + 4, H * .48 - s * .5, Math.max(2, s * .05), s);
      }
      text(ctx, o.t2, W / 2, H * .64, { size: Math.min(W, H) * .024, color: 'rgba(236,232,222,.55)', alpha: ease.out(clamp((p - .65) / .3)), spacing: 5 });
    });

  /* ---------- سلايدات أسعار ---------- */
  P('pr-single', 'سعر واحد', 'أسعار', 'سلايدات أسعار', 'سلايد سعر واحد بخط كبير', [
    { k: 't1', label: 'اسم الباقة', def: 'الباقة' }, { k: 't2', label: 'السعر', def: '٢٩٩' },
    { k: 't3', label: 'السطر تحت', def: 'جنيه / شهر' }, { k: 'c1', label: 'اللون', def: '#c9a25c', type: 'color' },
    { k: 'c2', label: 'الخلفية', def: '#07080c', type: 'color' }],
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = o.c1 + '44'; ctx.lineWidth = 2; ctx.strokeRect(W * .12, H * .12, W * .76, H * .76);
      text(ctx, o.t1, W / 2, H * .26, { size: Math.min(W, H) * .035, color: o.c1, spacing: 4, alpha: ease.out(clamp(p / .3)) });
      const e = ease.back(clamp((p - .1) / .4));
      text(ctx, o.t2, W / 2, H * .5, { size: Math.min(W, H) * .2 * (.85 + .15 * e), weight: 800, color: '#fff', alpha: e });
      text(ctx, o.t3, W / 2, H * .7, { size: Math.min(W, H) * .032, color: 'rgba(255,255,255,.55)', alpha: ease.out(clamp((p - .4) / .3)) });
    });

  P('pr-tiers', '٣ باقات', 'أسعار', 'سلايدات أسعار', '٣ باقات جنب بعض', [
    { k: 't1', label: 'الأساسية', def: 'أساسي · ١٩٩' }, { k: 't2', label: 'المتوسطة', def: 'احترافي · ٤٩٩' },
    { k: 't3', label: 'الكبيرة', def: 'استوديو · ٩٩٩' }, { k: 'c1', label: 'لون التمييز', def: '#8fd6ff', type: 'color' },
    { k: 'c2', label: 'الخلفية', def: '#06090f', type: 'color' }],
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      [o.t1, o.t2, o.t3].forEach((t, i) => {
        const e = ease.out(clamp((p - i * .12) / .35));
        const bw = W * .26, bh = H * .58, x = W * (.08 + i * .3), y = H * .21 + (1 - e) * H * .1;
        ctx.globalAlpha = e;
        const mid = i === 1;
        ctx.fillStyle = mid ? o.c1 + '1f' : 'rgba(255,255,255,.04)';
        roundRect(ctx, x, y, bw, bh, 14); ctx.fill();
        if (mid) { ctx.strokeStyle = o.c1; ctx.lineWidth = 2; roundRect(ctx, x, y, bw, bh, 14); ctx.stroke(); }
        const parts = t.split(/[·]/);
        text(ctx, (parts[0] || '').trim(), x + bw / 2, y + bh * .22, { size: Math.min(W, H) * .028, color: 'rgba(255,255,255,.65)' });
        text(ctx, (parts[1] || '').trim(), x + bw / 2, y + bh * .55, { size: Math.min(W, H) * .07, weight: 800, color: mid ? o.c1 : '#fff' });
        ctx.globalAlpha = 1;
      });
    });

  P('pr-discount', 'خصم', 'أسعار', 'سلايدات أسعار', 'سعر قديم مشطوب وسعر جديد', [
    { k: 't1', label: 'النص', def: 'خصم ٤٠٪' }, { k: 't2', label: 'السعر القديم', def: '٥٠٠' },
    { k: 't3', label: 'السعر الجديد', def: '٣٠٠' }, { k: 'c1', label: 'اللون', def: '#ff3b3b', type: 'color' },
    { k: 'c2', label: 'الخلفية', def: '#0a0708', type: 'color' }],
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      text(ctx, o.t1, W / 2, H * .22, { size: fitText(ctx, o.t1, W * .7, Math.min(W, H) * .06), weight: 800, color: o.c1, alpha: ease.out(clamp(p / .3)) });
      text(ctx, o.t2, W / 2, H * .46, { size: Math.min(W, H) * .07, weight: 600, color: 'rgba(255,255,255,.45)' });
      const e = ease.out(clamp((p - .2) / .35));
      ctx.fillStyle = o.c1; ctx.fillRect(W / 2 - W * .1 * e, H * .46, W * .2 * e, Math.max(3, H * .006));
      text(ctx, o.t3, W / 2, H * .66, { size: Math.min(W, H) * .14 * (.8 + .2 * e), weight: 800, color: '#fff', alpha: e });
    });

  P('pr-compare', 'مقارنة', 'أسعار', 'سلايدات أسعار', 'عمودين مقارنة', [
    { k: 't1', label: 'العنوان', def: 'مجاني مقابل مدفوع' }, { k: 't2', label: 'الشمال', def: 'مجاني · ٠' },
    { k: 't3', label: 'اليمين', def: 'مدفوع · ٤٩٩' }, { k: 'c1', label: 'اللون', def: '#7fd6a0', type: 'color' },
    { k: 'c2', label: 'الخلفية', def: '#06100c', type: 'color' }],
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      text(ctx, o.t1, W / 2, H * .16, { size: fitText(ctx, o.t1, W * .8, Math.min(W, H) * .045), weight: 700, color: '#fff', alpha: ease.out(clamp(p / .3)) });
      [[o.t2, W * .28, 'rgba(255,255,255,.06)'], [o.t3, W * .72, o.c1 + '22']].forEach(([t, cx, bg], i) => {
        const e = ease.out(clamp((p - .15 - i * .12) / .35));
        ctx.globalAlpha = e;
        ctx.fillStyle = bg; roundRect(ctx, cx - W * .2, H * .26, W * .4, H * .5, 16); ctx.fill();
        const parts = t.split(/[·]/);
        text(ctx, (parts[0] || '').trim(), cx, H * .38, { size: Math.min(W, H) * .028, color: 'rgba(255,255,255,.7)' });
        text(ctx, (parts[1] || '').trim(), cx, H * .58, { size: Math.min(W, H) * .1, weight: 800, color: i ? o.c1 : '#fff' });
        ctx.globalAlpha = 1;
      });
    });

  P('pr-plan', 'باقة بفيتشرز', 'أسعار', 'سلايدات أسعار', 'باقة مع ٣ مميزات', [
    { k: 't1', label: 'اسم الباقة', def: 'الاستوديو' }, { k: 't2', label: 'السعر', def: '٧٩٩ / شهر' },
    { k: 't3', label: 'المميزات', def: 'فيديوهات غير محدودة · تصدير ٤ك · دعم' },
    { k: 'c1', label: 'اللون', def: '#c9a25c', type: 'color' }, { k: 'c2', label: 'الخلفية', def: '#07080c', type: 'color' }],
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const e = ease.out(clamp(p / .35));
      ctx.fillStyle = o.c1 + '12'; ctx.fillRect(0, 0, W * .38 * e, H);
      text(ctx, o.t1, W * .19, H * .34, { size: fitText(ctx, o.t1, W * .3, Math.min(W, H) * .045), weight: 800, color: o.c1, alpha: e });
      text(ctx, o.t2, W * .19, H * .48, { size: Math.min(W, H) * .04, weight: 700, color: '#fff', alpha: e });
      o.t3.split(/[·,،]/).map(s => s.trim()).filter(Boolean).slice(0, 3).forEach((t, i) => {
        const a = ease.out(clamp((p - .3 - i * .12) / .3));
        ctx.globalAlpha = a;
        ctx.fillStyle = o.c1; ctx.beginPath(); ctx.arc(W * .48, H * (.34 + i * .13), H * .012, 0, 7); ctx.fill();
        text(ctx, t, W * .9, H * (.34 + i * .13), { size: Math.min(W, H) * .03, weight: 500, color: '#fff', align: 'right' });
        ctx.globalAlpha = 1;
      });
    });

  /* ---------- شهادة ---------- */
  P('ct-gold', 'شهادة ذهبية', 'شهادة', 'شهادة', 'شهادة بإطار ذهبي واسم', [
    { k: 't1', label: 'الاسم', def: 'محمود شريف' }, { k: 't2', label: 'النص', def: 'شهادة إتمام' },
    { k: 't3', label: 'السطر تحت', def: 'دورة صناعة الفيديو · ٢٠٢٤' },
    { k: 'c1', label: 'اللون', def: '#d8b26a', type: 'color' }, { k: 'c2', label: 'الخلفية', def: '#0b0a08', type: 'color' }],
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const e = ease.out(clamp(p / .5));
      ctx.strokeStyle = o.c1; ctx.lineWidth = Math.max(2, W * .003);
      ctx.strokeRect(W * .06, H * .08, W * .88, H * .84);
      ctx.globalAlpha = e; ctx.strokeRect(W * .09, H * .11, W * .82, H * .78); ctx.globalAlpha = 1;
      text(ctx, o.t2, W / 2, H * .24, { size: Math.min(W, H) * .032, color: o.c1, spacing: 6, alpha: e });
      text(ctx, o.t1, W / 2, H * .46, { size: fitText(ctx, o.t1, W * .7, Math.min(W, H) * .1, 400, SERIF), weight: 400, font: SERIF, color: '#fff', alpha: ease.out(clamp((p - .2) / .4)) });
      ctx.fillStyle = o.c1; ctx.fillRect(W * .38, H * .56, W * .24 * e, Math.max(1, H * .003));
      text(ctx, o.t3, W / 2, H * .66, { size: Math.min(W, H) * .026, color: 'rgba(255,255,255,.6)', alpha: ease.out(clamp((p - .4) / .3)) });
    });

  P('ct-min', 'شهادة بسيطة', 'شهادة', 'شهادة', 'شهادة بيضاء بسيطة', [
    { k: 't1', label: 'الاسم', def: 'محمود شريف' }, { k: 't2', label: 'النص', def: 'شهادة تقدير' },
    { k: 't3', label: 'السطر تحت', def: 'ورشة · ٢٠٢٤' }, { k: 'c1', label: 'لون النص', def: '#111111', type: 'color' },
    { k: 'c2', label: 'الخلفية', def: '#f4f1ea', type: 'color' }],
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const e = ease.out(clamp(p / .4));
      text(ctx, o.t2, W / 2, H * .22, { size: Math.min(W, H) * .026, color: o.c1, spacing: 8, alpha: e * .7 });
      text(ctx, o.t1, W / 2, H * .44, { size: fitText(ctx, o.t1, W * .72, Math.min(W, H) * .11, 400, SERIF), weight: 400, font: SERIF, color: o.c1, alpha: ease.out(clamp((p - .15) / .4)) });
      ctx.fillStyle = o.c1 + '33'; ctx.fillRect(W / 2 - W * .12 * e, H * .56, W * .24 * e, Math.max(1, H * .002));
      text(ctx, o.t3, W / 2, H * .68, { size: Math.min(W, H) * .024, color: o.c1, alpha: ease.out(clamp((p - .35) / .3)) });
    });

  P('ct-ribbon', 'شهادة بشريط', 'شهادة', 'شهادة', 'شهادة بشريط علوي ملوّن', [
    { k: 't1', label: 'الاسم', def: 'محمود شريف' }, { k: 't2', label: 'النص', def: 'أفضل مشروع' },
    { k: 't3', label: 'السطر تحت', def: 'مسابقة ورشة السنوية' }, { k: 'c1', label: 'اللون', def: '#8fd6ff', type: 'color' },
    { k: 'c2', label: 'الخلفية', def: '#0a0e14', type: 'color' }],
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const e = ease.inOut(clamp(p / .45));
      ctx.fillStyle = o.c1; ctx.fillRect(0, 0, W * e, H * .18);
      text(ctx, o.t2, W / 2, H * .09, { size: Math.min(W, H) * .032, weight: 800, color: '#06121a', alpha: e });
      text(ctx, o.t1, W / 2, H * .46, { size: fitText(ctx, o.t1, W * .7, Math.min(W, H) * .1, 400, SERIF), weight: 400, font: SERIF, color: '#fff', alpha: ease.out(clamp((p - .2) / .4)) });
      text(ctx, o.t3, W / 2, H * .64, { size: Math.min(W, H) * .026, color: o.c1, alpha: ease.out(clamp((p - .4) / .3)) });
    });

  /* ---------- بانر ---------- */
  P('bn-sale', 'بانر تخفيضات', 'بانر', 'بانر', 'بانر عرض بخط ضخم', [
    { k: 't1', label: 'العنوان', def: 'تخفيضات ٥٠٪' }, { k: 't2', label: 'السطر تحت', def: 'لآخر ٣ أيام' },
    { k: 'c1', label: 'اللون', def: '#ffd400', type: 'color' }, { k: 'c2', label: 'الخلفية', def: '#141414', type: 'color' }],
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 6; i++) {
        ctx.fillStyle = o.c1 + '14';
        ctx.save(); ctx.translate(-W * .2 + i * W * .3 + p * W * .1, 0); ctx.rotate(.25);
        ctx.fillRect(0, -H, W * .1, H * 3); ctx.restore();
      }
      text(ctx, o.t1, W / 2, H * .45, { size: fitText(ctx, o.t1, W * .82, Math.min(W, H) * .15), weight: 800, color: o.c1, alpha: ease.out(clamp(p / .3)) });
      text(ctx, o.t2, W / 2, H * .66, { size: Math.min(W, H) * .05, weight: 700, color: '#fff', alpha: ease.out(clamp((p - .25) / .3)) });
    });

  P('bn-course', 'بانر دورة', 'بانر', 'بانر', 'بانر إعلان دورة', [
    { k: 't1', label: 'اسم الدورة', def: 'أساسيات المونتاج' }, { k: 't2', label: 'السطر تحت', def: '٨ محاضرات · ٣ ساعات' },
    { k: 'c1', label: 'اللون', def: '#7fd6a0', type: 'color' }, { k: 'c2', label: 'الخلفية', def: '#060d0a', type: 'color' }],
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const e = ease.out(clamp(p / .45));
      ctx.fillStyle = o.c1 + '1a'; ctx.fillRect(0, H * .62, W * e, H * .38);
      text(ctx, o.t1, W / 2, H * .38, { size: fitText(ctx, o.t1, W * .82, Math.min(W, H) * .11), weight: 800, color: '#fff', alpha: e });
      text(ctx, o.t2, W / 2, H * .76, { size: Math.min(W, H) * .04, weight: 600, color: o.c1, alpha: ease.out(clamp((p - .3) / .3)) });
    });

  P('bn-offer', 'بانر عرض', 'بانر', 'بانر', 'بانر بعرض في دايرة', [
    { k: 't1', label: 'العرض', def: 'خصم ٣٠٪' }, { k: 't2', label: 'السطر تحت', def: 'كود: WARSHA' },
    { k: 'c1', label: 'اللون', def: '#ff7a59', type: 'color' }, { k: 'c2', label: 'الخلفية', def: '#0a0709', type: 'color' }],
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const e = ease.back(clamp(p / .4));
      ctx.fillStyle = o.c1; ctx.beginPath(); ctx.arc(W / 2, H * .48, Math.min(W, H) * .3 * e, 0, 7); ctx.fill();
      text(ctx, o.t1, W / 2, H * .48, { size: Math.min(W, H) * .13 * e, weight: 800, color: '#0a0709', alpha: e });
      text(ctx, o.t2, W / 2, H * .84, { size: Math.min(W, H) * .04, weight: 700, color: '#fff', alpha: ease.out(clamp((p - .35) / .3)), spacing: 3 });
    });

  P('bn-thin', 'بانر رفيع', 'بانر', 'بانر', 'بانر أفقي رفيع للويب', [
    { k: 't1', label: 'النص', def: 'كل أدوات الفيديو المجانية في مكان واحد' }, { k: 't2', label: 'الزر', def: 'ادخل الكتالوج' },
    { k: 'c1', label: 'اللون', def: '#c9a25c', type: 'color' }, { k: 'c2', label: 'الخلفية', def: '#0a0a0e', type: 'color' }],
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const e = ease.out(clamp(p / .4));
      text(ctx, o.t1, W * .9, H * .5, { size: fitText(ctx, o.t1, W * .62, Math.min(W, H) * .16), weight: 700, color: '#fff', align: 'right', alpha: e });
      ctx.globalAlpha = e;
      const bw = W * .18, bh = H * .34;
      ctx.fillStyle = o.c1; roundRect(ctx, W * .06, H / 2 - bh / 2, bw, bh, bh / 2); ctx.fill();
      text(ctx, o.t2, W * .06 + bw / 2, H / 2, { size: fitText(ctx, o.t2, bw * .78, Math.min(W, H) * .1), weight: 800, color: '#0a0a0e' });
      ctx.globalAlpha = 1;
    });

  /* ---------- نص متحرك ---------- */
  P('mt-ticker', 'شريط أخبار', 'نص', 'نص متحرك', 'نص بيلف زي الشريط', T2('كل الأدوات المجانية هنا', 'ورشة', '#c9a25c', '#0a0a0e'),
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = o.c1; ctx.fillRect(0, H * .3, W, H * .4);
      const s = Math.min(W, H) * .1;
      ctx.save(); ctx.font = `800 ${s}px ${FONT}`;
      const tw = ctx.measureText(o.t1 + '  ·  ').width; ctx.restore();
      const x = W + ((p * 1.6) % 1) * -tw * 2 - tw;
      ctx.save(); ctx.beginPath(); ctx.rect(0, H * .3, W, H * .4); ctx.clip();
      for (let i = 0; i < 3; i++) text(ctx, o.t1 + '  ·  ', x + i * tw + tw / 2, H * .5, { size: s, weight: 800, color: '#0a0a0e' });
      ctx.restore();
      text(ctx, o.t2, W / 2, H * .85, { size: Math.min(W, H) * .03, color: 'rgba(255,255,255,.45)', spacing: 6 });
    });

  P('mt-words', 'كلمة كلمة', 'نص', 'نص متحرك', 'الكلمات بتظهر واحدة واحدة', [
    { k: 't1', label: 'النص', def: 'الفيديو بيبدأ بفكرة' }, { k: 't2', label: 'السطر تحت', def: '' },
    { k: 'c1', label: 'اللون', def: '#ece8de', type: 'color' }, { k: 'c2', label: 'الخلفية', def: '#0a0a0e', type: 'color' }],
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const words = o.t1.split(/\s+/).filter(Boolean);
      const n = Math.max(1, Math.ceil(words.length * ease.inOut(clamp(p / .8))));
      const lines = []; let cur = '';
      const size = Math.min(W, H) * .075;
      ctx.save(); ctx.font = `800 ${size}px ${FONT}`;
      words.forEach((w) => {
        const t = cur ? cur + ' ' + w : w;
        if (ctx.measureText(t).width > W * .8) { lines.push(cur); cur = w; } else cur = t;
      });
      if (cur) lines.push(cur);
      ctx.restore();
      let shown = 0;
      lines.forEach((ln, li) => {
        const ws = ln.split(' ');
        const vis = ws.slice(0, Math.max(0, n - shown)).join(' ');
        shown += ws.length;
        text(ctx, vis, W / 2, H * .5 + (li - (lines.length - 1) / 2) * size * 1.35, { size, weight: 800, color: o.c1 });
      });
      if (o.t2) text(ctx, o.t2, W / 2, H * .84, { size: Math.min(W, H) * .028, color: 'rgba(255,255,255,.4)', alpha: ease.out(clamp((p - .7) / .3)) });
    });

  P('mt-typewriter', 'آلة كاتبة', 'نص', 'نص متحرك', 'الجملة بتتكتب كلمة كلمة بمؤشر', T2('الفيديو بيبدأ بفكرة', '— ورشة', '#7fd6a0', '#060d0a'),
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const s = fitText(ctx, o.t1, W * .82, Math.min(W, H) * .07);
      const ws0 = o.t1.split(/\s+/).filter(Boolean);
      const n = Math.max(1, Math.ceil(ws0.length * ease.inOut(clamp((p - .05) / .75))));
      const shown = ws0.slice(0, n).join(' ');
      text(ctx, shown, W / 2, H * .5, { size: s, weight: 600, color: o.c1, font: SERIF });
      ctx.save(); ctx.font = `600 ${s}px ${SERIF}`;
      const w = ctx.measureText(shown).width; ctx.restore();
      if (Math.floor(p * 8) % 2 === 0) { ctx.fillStyle = o.c1; ctx.fillRect(W / 2 + w / 2 + 6, H * .5 - s * .45, Math.max(2, s * .05), s * .9); }
      text(ctx, o.t2, W / 2, H * .68, { size: Math.min(W, H) * .026, color: 'rgba(255,255,255,.45)', alpha: ease.out(clamp((p - .7) / .3)) });
    });

  P('mt-highlight', 'تظليل كلمة', 'نص', 'نص متحرك', 'كلمة بتتظلل جوه جملة', T2('كل الأدوات المجانية في مكان واحد', 'ورشة', '#ffd400', '#0a0a0e'),
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const words = o.t1.split(/\s+/).filter(Boolean);
      const key = Math.max(0, words.length - 1);
      const size = Math.min(W, H) * .062;
      ctx.save(); ctx.font = `700 ${size}px ${FONT}`;
      const widths = words.map(w => ctx.measureText(w + ' ').width);
      const total = widths.reduce((a, b) => a + b, 0); ctx.restore();
      let x = W / 2 + total / 2;
      const e = ease.inOut(clamp((p - .2) / .5));
      words.forEach((w, i) => {
        const cw = widths[i];
        x -= cw;
        if (i === key && e > 0) {
          ctx.fillStyle = o.c1 + 'cc';
          ctx.fillRect(x + cw * .5 - cw * .45 * e, H * .5 - size * .38, cw * .9 * e, size * .76);
        }
        text(ctx, w, x + cw / 2, H * .5, { size, weight: 700, color: i === key && e > .5 ? '#0a0a0e' : 'rgba(255,255,255,.92)' });
      });
      text(ctx, o.t2, W / 2, H * .72, { size: Math.min(W, H) * .026, color: 'rgba(255,255,255,.4)', alpha: ease.out(clamp((p - .6) / .3)), spacing: 5 });
    });

  /* ---------- عدّاد ---------- */
  P('cn-big', 'عدّاد كبير', 'عدّاد', 'عدّاد أرقام', 'رقم بيعد لفوق', [
    { k: 't1', label: 'الرقم', def: '1250' }, { k: 't2', label: 'السطر تحت', def: 'مشترك' },
    { k: 'c1', label: 'اللون', def: '#c9a25c', type: 'color' }, { k: 'c2', label: 'الخلفية', def: '#07080c', type: 'color' }],
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const target = num(o.t1);
      const v = Math.round(target * ease.out(clamp(p / .8)));
      text(ctx, ARD(v), W / 2, H * .5, { size: fitText(ctx, String(target), W * .7, Math.min(W, H) * .24), weight: 800, color: o.c1, glow: 14 });
      text(ctx, o.t2, W / 2, H * .72, { size: Math.min(W, H) * .035, color: 'rgba(255,255,255,.6)', alpha: ease.out(clamp((p - .5) / .3)), spacing: 4 });
    });

  P('cn-three', '٣ أرقام', 'عدّاد', 'عدّاد أرقام', '٣ أرقام جنب بعض', [
    { k: 't1', label: 'الرقم ١', def: '١٢٠ · فيديو' }, { k: 't2', label: 'الرقم ٢', def: '٤٨ · عميل' },
    { k: 't3', label: 'الرقم ٣', def: '٩٨٪ · رضا' }, { k: 'c1', label: 'اللون', def: '#8fd6ff', type: 'color' },
    { k: 'c2', label: 'الخلفية', def: '#06090f', type: 'color' }],
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      [o.t1, o.t2, o.t3].forEach((t, i) => {
        const parts = t.split(/[·]/);
        const num = (parts[0] || '').trim(), lab = (parts[1] || '').trim();
        const e = ease.out(clamp((p - i * .12) / .5));
        ctx.globalAlpha = e;
        const cx = W * (.22 + i * .28);
        text(ctx, num, cx, H * .46, { size: Math.min(W, H) * .12, weight: 800, color: o.c1 });
        text(ctx, lab, cx, H * .64, { size: Math.min(W, H) * .028, color: 'rgba(255,255,255,.6)' });
        ctx.globalAlpha = 1;
      });
    });

  P('cn-bar', 'عدّاد بشريط', 'عدّاد', 'عدّاد أرقام', 'نسبة مع شريط بيمتلي', [
    { k: 't1', label: 'العنوان', def: 'نسبة الإنجاز' }, { k: 't2', label: 'النسبة', def: '85' },
    { k: 'c1', label: 'اللون', def: '#7fd6a0', type: 'color' }, { k: 'c2', label: 'الخلفية', def: '#06100c', type: 'color' }],
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const target = Math.min(100, num(o.t2));
      const v = target * ease.out(clamp(p / .8));
      text(ctx, o.t1, W / 2, H * .3, { size: fitText(ctx, o.t1, W * .7, Math.min(W, H) * .05), weight: 700, color: '#fff', alpha: ease.out(clamp(p / .3)) });
      text(ctx, ARD(Math.round(v)) + '٪', W / 2, H * .5, { size: Math.min(W, H) * .13, weight: 800, color: o.c1 });
      ctx.fillStyle = 'rgba(255,255,255,.1)'; roundRect(ctx, W * .15, H * .66, W * .7, H * .035, 99); ctx.fill();
      ctx.fillStyle = o.c1; roundRect(ctx, W * .15, H * .66, W * .7 * (v / 100), H * .035, 99); ctx.fill();
    });

  /* ---------- خريطة ---------- */
  P('mp-pin', 'دبوس خريطة', 'خريطة', 'خريطة', 'دبوس بينزل على مكان', [
    { k: 't1', label: 'المكان', def: 'القاهرة' }, { k: 't2', label: 'السطر تحت', def: '٣٠٫٠٤ · ٣١٫٢٣' },
    { k: 'c1', label: 'اللون', def: '#ff3b3b', type: 'color' }, { k: 'c2', label: 'الخلفية', def: '#0b0f12', type: 'color' }],
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const r = rnd(11);
      ctx.strokeStyle = 'rgba(255,255,255,.07)'; ctx.lineWidth = 1;
      for (let i = 0; i < 22; i++) { const y = H * i / 22; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y + (r() - .5) * 10); ctx.stroke(); }
      for (let i = 0; i < 14; i++) { const x = W * i / 14; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + (r() - .5) * 10, H); ctx.stroke(); }
      const e = ease.back(clamp(p / .4));
      const cx = W / 2, cy = H * .44 - (1 - e) * H * .2;
      ctx.fillStyle = o.c1;
      ctx.beginPath(); ctx.arc(cx, cy, Math.min(W, H) * .035, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.moveTo(cx - Math.min(W, H) * .035, cy); ctx.lineTo(cx, cy + Math.min(W, H) * .09); ctx.lineTo(cx + Math.min(W, H) * .035, cy); ctx.closePath(); ctx.fill();
      const pr = (p * 1.6) % 1;
      ctx.strokeStyle = o.c1 + '66'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(cx, cy, Math.min(W, H) * (.04 + pr * .16), 0, 7); ctx.stroke();
      text(ctx, o.t1, W / 2, H * .7, { size: fitText(ctx, o.t1, W * .6, Math.min(W, H) * .06), weight: 800, color: '#fff', alpha: ease.out(clamp((p - .3) / .3)) });
      text(ctx, o.t2, W / 2, H * .8, { size: Math.min(W, H) * .026, color: 'rgba(255,255,255,.5)', alpha: ease.out(clamp((p - .45) / .3)) });
    });

  P('mp-route', 'خط سير', 'خريطة', 'خريطة', 'خط بيتكلم من نقطة لنقطة', [
    { k: 't1', label: 'من', def: 'القاهرة' }, { k: 't2', label: 'إلى', def: 'الإسكندرية' },
    { k: 'c1', label: 'اللون', def: '#8fd6ff', type: 'color' }, { k: 'c2', label: 'الخلفية', def: '#070b12', type: 'color' }],
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const a = { x: W * .22, y: H * .68 }, b = { x: W * .78, y: H * .32 };
      const e = ease.inOut(clamp(p / .7));
      ctx.strokeStyle = 'rgba(255,255,255,.08)'; ctx.lineWidth = 1;
      for (let i = 0; i < 18; i++) { const x = W * i / 18; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
      ctx.strokeStyle = o.c1; ctx.lineWidth = Math.max(2, W * .006);
      ctx.setLineDash([W * .02, W * .02]); ctx.lineDashOffset = -p * W * .1;
      ctx.beginPath(); ctx.moveTo(a.x, a.y);
      ctx.quadraticCurveTo(W * .5, H * .1, b.x, b.y); ctx.stroke(); ctx.setLineDash([]);
      [a, b].forEach((pt, i) => {
        ctx.fillStyle = o.c1; ctx.beginPath(); ctx.arc(pt.x, pt.y, Math.min(W, H) * .02, 0, 7); ctx.fill();
        text(ctx, i ? o.t2 : o.t1, pt.x, pt.y + (i ? -1 : 1) * H * .08, { size: Math.min(W, H) * .03, weight: 700, color: '#fff', alpha: e });
      });
    });

  /* ---------- سبليت سكرين ---------- */
  P('sp-vert', 'سبليت نصفي', 'سبليت', 'سبليت سكرين', 'نصين فوق بعض', [
    { k: 't1', label: 'فوق', def: 'قبل' }, { k: 't2', label: 'تحت', def: 'بعد' },
    { k: 'c1', label: 'اللون', def: '#7fd6a0', type: 'color' }, { k: 'c2', label: 'الخلفية', def: '#0a0a0e', type: 'color' }],
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const e = ease.inOut(clamp(p / .5));
      ctx.fillStyle = o.c1 + '26'; ctx.fillRect(0, 0, W, H * .5 * e);
      ctx.fillStyle = o.c1; ctx.fillRect(0, H * .5 * e - 2, W, 4);
      text(ctx, o.t1, W / 2, H * .26, { size: fitText(ctx, o.t1, W * .7, Math.min(W, H) * .1), weight: 800, color: 'rgba(255,255,255,.55)', alpha: e });
      text(ctx, o.t2, W / 2, H * .76, { size: fitText(ctx, o.t2, W * .7, Math.min(W, H) * .1), weight: 800, color: '#fff', alpha: e });
    });

  P('sp-diag', 'سبليت مايل', 'سبليت', 'سبليت سكرين', 'خط مايل بيفصل الاتنين', [
    { k: 't1', label: 'شمال', def: 'قبل' }, { k: 't2', label: 'يمين', def: 'بعد' },
    { k: 'c1', label: 'اللون', def: '#ff9f1c', type: 'color' }, { k: 'c2', label: 'الخلفية', def: '#0a0806', type: 'color' }],
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const e = ease.inOut(clamp(p / .5));
      ctx.fillStyle = o.c1 + '22';
      ctx.beginPath(); ctx.moveTo(W, 0); ctx.lineTo(W, H); ctx.lineTo(W * (1 - e), H); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = o.c1; ctx.lineWidth = Math.max(3, W * .006);
      ctx.beginPath(); ctx.moveTo(W * (1 - e), H); ctx.lineTo(W, 0); ctx.stroke();
      text(ctx, o.t1, W * .3, H * .5, { size: fitText(ctx, o.t1, W * .4, Math.min(W, H) * .1), weight: 800, color: 'rgba(255,255,255,.5)' });
      text(ctx, o.t2, W * .76, H * .5, { size: fitText(ctx, o.t2, W * .35, Math.min(W, H) * .1), weight: 800, color: o.c1, alpha: e });
    });

  P('sp-swipe', 'سبليت سحب', 'سبليت', 'سبليت سكرين', 'لوح بيسحب ويريح', [
    { k: 't1', label: 'النص', def: 'التفاصيل هنا' }, { k: 't2', label: 'الجهة', def: 'يسار' },
    { k: 'c1', label: 'اللون', def: '#c9a25c', type: 'color' }, { k: 'c2', label: 'الخلفية', def: '#0a0a0e', type: 'color' }],
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const e = ease.out(clamp(p / .55));
      ctx.fillStyle = o.c1 + '1f'; ctx.fillRect(W * .5, 0, W * .5, H);
      ctx.fillStyle = o.c2;
      const sw = W * .5 * (1 - e);
      ctx.fillRect(W * .5 + sw, 0, W * .5 - sw, H);
      ctx.fillStyle = o.c1; ctx.fillRect(W * .5 + sw - 3, 0, 6, H);
      text(ctx, o.t2, W * .25, H * .5, { size: Math.min(W, H) * .035, color: 'rgba(255,255,255,.45)', alpha: e });
      text(ctx, o.t1, W * .75, H * .5, { size: fitText(ctx, o.t1, W * .4, Math.min(W, H) * .06), weight: 700, color: '#fff', alpha: ease.out(clamp((p - .3) / .4)) });
    });
})();
/* ============ حزمة ٩ — ريلز · يوتيوب · ثامبنيل · نص · أسعار · بانر · خريطة ============ */
(function () {
  const ARD = s => String(s).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
  const num = s => parseFloat(String(s).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[^\d.]/g, '')) || 0;
  const F2 = (t1, t2, c1, c2) => [
    { k: 't1', label: 'العنوان', def: t1 }, { k: 't2', label: 'السطر تحت', def: t2 },
    { k: 'c1', label: 'اللون', def: c1, type: 'color' }, { k: 'c2', label: 'الخلفية', def: c2, type: 'color' }];
  const T = (id, name, cat, tag, ar, f, d) => reg({ id, name, cat, tag, dur: 4, ar, fields: f, draw: d });

  /* ---------- ريلز ---------- */
  T('r-myth', 'خرافة وحقيقة', 'ريلز', 'ريلز ٩:١٦', 'لوحين خرافة وحقيقة', [
    { k: 't1', label: 'الخرافة', def: 'الفلوس بتجيب السعادة' }, { k: 't2', label: 'الحقيقة', def: 'الوقت هو اللي بيجيبها' },
    { k: 'c1', label: 'اللون', def: '#ff4d6d', type: 'color' }, { k: 'c2', label: 'الخلفية', def: '#0b0710', type: 'color' }],
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const e1 = ease.out(clamp(p / .3)), e2 = ease.out(clamp((p - .35) / .35));
      ctx.globalAlpha = e1; ctx.fillStyle = 'rgba(255,255,255,.05)';
      roundRect(ctx, W * .07, H * .18, W * .86, H * .26, 18); ctx.fill();
      text(ctx, 'خرافة', W * .5, H * .225, { size: Math.min(W, H) * .028, color: o.c1, spacing: 4 });
      text(ctx, o.t1, W * .5, H * .33, { size: fitText(ctx, o.t1, W * .76, Math.min(W, H) * .055), weight: 700, color: 'rgba(255,255,255,.75)' });
      ctx.globalAlpha = e2; ctx.fillStyle = o.c1 + '1f';
      roundRect(ctx, W * .07, H * .52, W * .86, H * .26, 18); ctx.fill();
      text(ctx, 'حقيقة', W * .5, H * .565, { size: Math.min(W, H) * .028, color: o.c1, spacing: 4 });
      text(ctx, o.t2, W * .5, H * .67, { size: fitText(ctx, o.t2, W * .76, Math.min(W, H) * .06), weight: 800, color: '#fff' });
      ctx.globalAlpha = 1;
    });

  T('r-steps', 'خطوات مرقمة', 'ريلز', 'ريلز ٩:١٦', 'خطوات بتظهر واحدة ورا التانية', [
    { k: 't1', label: 'العنوان', def: '٣ خطوات' }, { k: 't2', label: 'الخطوات', def: 'افتح البرنامج · اختار القالب · صدّر' },
    { k: 'c1', label: 'اللون', def: '#7fd6a0', type: 'color' }, { k: 'c2', label: 'الخلفية', def: '#06100c', type: 'color' }],
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      text(ctx, o.t1, W / 2, H * .14, { size: fitText(ctx, o.t1, W * .8, Math.min(W, H) * .06), weight: 800, color: o.c1, alpha: ease.out(clamp(p / .25)) });
      o.t2.split(/[·,،]/).map(s => s.trim()).filter(Boolean).slice(0, 4).forEach((t, i) => {
        const e = ease.out(clamp((p - .2 - i * .16) / .3));
        const y = H * (.3 + i * .16);
        ctx.globalAlpha = e;
        ctx.fillStyle = o.c1; ctx.beginPath(); ctx.arc(W * .16, y, Math.min(W, H) * .05, 0, 7); ctx.fill();
        text(ctx, ARD(i + 1), W * .16, y, { size: Math.min(W, H) * .05, weight: 800, color: '#06100c' });
        text(ctx, t, W * .88, y, { size: fitText(ctx, t, W * .6, Math.min(W, H) * .042), weight: 600, color: '#fff', align: 'right' });
        ctx.globalAlpha = 1;
      });
    });

  T('r-spotlight', 'سبوت لايت', 'ريلز', 'ريلز ٩:١٦', 'دايرة ضوء على النص', [
    { k: 't1', label: 'النص', def: 'ده اللي محدش بيقوله' }, { k: 't2', label: 'السطر تحت', def: 'كمّل للآخر' },
    { k: 'c1', label: 'اللون', def: '#ffd479', type: 'color' }, { k: 'c2', label: 'الخلفية', def: '#0a0a0c', type: 'color' }],
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const e = ease.out(clamp(p / .4));
      ctx.fillStyle = radial(ctx, W, H, W * .5, H * .42, Math.min(W, H) * .45 * e, o.c1 + '2e', 'rgba(0,0,0,0)');
      ctx.fillRect(0, 0, W, H);
      text(ctx, o.t1, W / 2, H * .4, { size: fitText(ctx, o.t1, W * .82, Math.min(W, H) * .075), weight: 800, color: '#fff', alpha: e });
      text(ctx, o.t2, W / 2, H * .56, { size: Math.min(W, H) * .035, color: o.c1, alpha: ease.out(clamp((p - .35) / .3)), spacing: 3 });
      ctx.fillStyle = o.c1; ctx.fillRect(W * .42, H * .66, W * .16 * e, Math.max(2, H * .003));
    });

  T('r-dots', 'نقاط الستوري', 'ريلز', 'ريلز ٩:١٦', 'شرايط ستوري فوق', [
    { k: 't1', label: 'النص', def: 'معلومة في ستوري' }, { k: 't2', label: 'السطر تحت', def: 'اسحب لفوق' },
    { k: 'c1', label: 'اللون', def: '#8fd6ff', type: 'color' }, { k: 'c2', label: 'الخلفية', def: '#050a12', type: 'color' }],
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 4; i++) {
        const x = W * .06 + i * W * .225, w = W * .19;
        ctx.fillStyle = 'rgba(255,255,255,.18)'; roundRect(ctx, x, H * .05, w, H * .006, 9); ctx.fill();
        const f = i === 2 ? clamp(p * 1.4) : i < 2 ? 1 : 0;
        if (f > 0) { ctx.fillStyle = '#fff'; roundRect(ctx, x, H * .05, w * f, H * .006, 9); ctx.fill(); }
      }
      text(ctx, o.t1, W / 2, H * .45, { size: fitText(ctx, o.t1, W * .8, Math.min(W, H) * .085), weight: 800, color: '#fff', alpha: ease.out(clamp((p - .1) / .35)) });
      text(ctx, o.t2, W / 2, H * .6, { size: Math.min(W, H) * .034, color: o.c1, alpha: ease.out(clamp((p - .4) / .3)) });
      const b = ease.out(clamp((p - .55) / .3));
      ctx.fillStyle = o.c1; roundRect(ctx, W * .2, H * .8, W * .6 * b, H * .065, H * .033); ctx.fill();
      text(ctx, 'اعرف أكتر', W / 2, H * .833, { size: Math.min(W, H) * .042, weight: 800, color: '#050a12', alpha: b });
    });

  T('r-reveal-bar', 'كشف بشريط', 'ريلز', 'ريلز ٩:١٦', 'شريط بيكشف الكلام', [
    { k: 't1', label: 'النص', def: 'السر في الإضاءة' }, { k: 't2', label: 'السطر تحت', def: 'جربها' },
    { k: 'c1', label: 'اللون', def: '#ff7a59', type: 'color' }, { k: 'c2', label: 'الخلفية', def: '#0a0709', type: 'color' }],
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const s = fitText(ctx, o.t1, W * .86, Math.min(W, H) * .08);
      text(ctx, o.t1, W / 2, H * .45, { size: s, weight: 800, color: '#fff' });
      const e = ease.inOut(clamp(p / .6));
      ctx.fillStyle = o.c1;
      ctx.fillRect(W * .5 - W * .46 * (1 - e), H * .45 - s * .62, W * .92 * (1 - e), s * 1.24);
      text(ctx, o.t2, W / 2, H * .62, { size: Math.min(W, H) * .035, weight: 600, color: o.c1, alpha: ease.out(clamp((p - .55) / .3)) });
    });

  /* ---------- يوتيوب ---------- */
  T('y-sponsor', 'شريط سبونسر', 'يوتيوب', 'يوتيوب ١٦:٩', 'شريط الراعي أسفل الشاشة', F2('الراعي', 'كود خصم: WARSHA', '#c9a25c', '#080a10'),
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const e = ease.out(clamp(p / .35));
      ctx.globalAlpha = e;
      ctx.fillStyle = 'rgba(0,0,0,.8)'; roundRect(ctx, W * .06, H * .74, W * .88 * e, H * .16, 12); ctx.fill();
      ctx.fillStyle = o.c1; roundRect(ctx, W * .06 + 10, H * .74 + 10, W * .12, H * .16 - 20, 8); ctx.fill();
      text(ctx, o.t1, W * .06 + W * .06 + 10, H * .82, { size: Math.min(W, H) * .038, weight: 800, color: '#080a10' });
      text(ctx, o.t2, W * .9, H * .82, { size: Math.min(W, H) * .042, weight: 600, color: '#fff', align: 'right' });
      ctx.globalAlpha = 1;
    });

  T('y-top5', 'توب ٥', 'يوتيوب', 'يوتيوب ١٦:٩', 'قائمة مرقمة بتظهر بالترتيب', [
    { k: 't1', label: 'العنوان', def: 'أفضل ٥' }, { k: 't2', label: 'العناصر', def: 'CapCut · DaVinci · Premiere' },
    { k: 'c1', label: 'اللون', def: '#ffd400', type: 'color' }, { k: 'c2', label: 'الخلفية', def: '#0b0b0e', type: 'color' }],
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      text(ctx, o.t1, W * .12, H * .14, { size: Math.min(W, H) * .06, weight: 800, color: o.c1, align: 'right', alpha: ease.out(clamp(p / .25)) });
      o.t2.split(/[·,،]/).map(s => s.trim()).filter(Boolean).slice(0, 5).forEach((t, i) => {
        const e = ease.out(clamp((p - .15 - i * .12) / .3));
        const y = H * (.3 + i * .14);
        ctx.globalAlpha = e;
        text(ctx, ARD(5 - i), W * .9, y, { size: Math.min(W, H) * .06, weight: 800, color: o.c1 + '66', align: 'right' });
        text(ctx, t, W * .82, y, { size: fitText(ctx, t, W * .5, Math.min(W, H) * .05), weight: 600, color: '#fff', align: 'right' });
        ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fillRect(W * .1, y + H * .05, W * .8 * e, 1);
        ctx.globalAlpha = 1;
      });
    });

  T('y-timeline', 'خط زمني', 'يوتيوب', 'يوتيوب ١٦:٩', 'خط زمني أفقي بمحطات', [
    { k: 't1', label: 'العنوان', def: 'تاريخ المونتاج' }, { k: 't2', label: 'المحطات', def: '١٩٩٩ · ٢٠١٠ · ٢٠٢٤' },
    { k: 'c1', label: 'اللون', def: '#8fd6ff', type: 'color' }, { k: 'c2', label: 'الخلفية', def: '#06090f', type: 'color' }],
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      text(ctx, o.t1, W / 2, H * .2, { size: fitText(ctx, o.t1, W * .7, Math.min(W, H) * .055), weight: 800, color: '#fff', alpha: ease.out(clamp(p / .25)) });
      const e = ease.inOut(clamp(p / .6));
      ctx.fillStyle = 'rgba(255,255,255,.15)'; ctx.fillRect(W * .1, H * .52, W * .8, Math.max(2, H * .006));
      ctx.fillStyle = o.c1; ctx.fillRect(W * .1, H * .52, W * .8 * e, Math.max(2, H * .006));
      const items = o.t2.split(/[·,،]/).map(s => s.trim()).filter(Boolean).slice(0, 4);
      items.forEach((t, i) => {
        const x = W * .1 + W * .8 * (items.length > 1 ? i / (items.length - 1) : 0);
        const a = ease.out(clamp((p - .2 - i * .15) / .3));
        ctx.globalAlpha = a;
        ctx.fillStyle = o.c1; ctx.beginPath(); ctx.arc(x, H * .52 + H * .003, Math.min(W, H) * .016, 0, 7); ctx.fill();
        text(ctx, t, x, H * .66, { size: Math.min(W, H) * .038, weight: 700, color: '#fff' });
        ctx.globalAlpha = 1;
      });
    });

  T('y-table', 'جدول مقارنة', 'يوتيوب', 'يوتيوب ١٦:٩', 'صفوف مقارنة بتظهر', [
    { k: 't1', label: 'العنوان', def: 'مقارنة سريعة' }, { k: 't2', label: 'الصفوف', def: 'السعر · السرعة · الجودة' },
    { k: 'c1', label: 'اللون', def: '#7fd6a0', type: 'color' }, { k: 'c2', label: 'الخلفية', def: '#06100c', type: 'color' }],
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      text(ctx, o.t1, W / 2, H * .14, { size: Math.min(W, H) * .055, weight: 800, color: o.c1, alpha: ease.out(clamp(p / .25)) });
      o.t2.split(/[·,،]/).map(s => s.trim()).filter(Boolean).slice(0, 4).forEach((t, i) => {
        const e = ease.out(clamp((p - .15 - i * .13) / .3));
        const y = H * (.28 + i * .15);
        ctx.globalAlpha = e;
        ctx.fillStyle = i % 2 ? 'rgba(255,255,255,.04)' : 'rgba(255,255,255,.07)';
        roundRect(ctx, W * .1, y - H * .05, W * .8, H * .1, 8); ctx.fill();
        text(ctx, t, W * .86, y, { size: Math.min(W, H) * .04, weight: 600, color: '#fff', align: 'right' });
        text(ctx, i % 2 ? '✓' : '✕', W * .16, y, { size: Math.min(W, H) * .04, weight: 800, color: i % 2 ? o.c1 : 'rgba(255,255,255,.3)' });
        ctx.globalAlpha = 1;
      });
    });

  /* ---------- ثامبنيل ---------- */
  T('th-three', 'ثامبنيل ٣ كلمات', 'ثامبنيل', 'ثامبنيل ١٦:٩', '٣ كلمات ضخمة فوق بعض', [
    { k: 't1', label: 'الكلمة ١', def: 'مجاني' }, { k: 't2', label: 'الكلمة ٢', def: 'سريع' },
    { k: 't3', label: 'الكلمة ٣', def: 'احترافي' }, { k: 'c1', label: 'اللون', def: '#ffd400', type: 'color' },
    { k: 'c2', label: 'الخلفية', def: '#0b0b0e', type: 'color' }],
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      [o.t1, o.t2, o.t3].forEach((t, i) => {
        const e = ease.out(clamp((p - i * .14) / .3));
        ctx.globalAlpha = e;
        text(ctx, t, W / 2, H * (.28 + i * .21), { size: fitText(ctx, t, W * .74, Math.min(W, H) * .14), weight: 800, color: i === 1 ? o.c1 : '#fff' });
        ctx.globalAlpha = 1;
      });
      ctx.fillStyle = o.c1; ctx.fillRect(0, H * .9, W * ease.inOut(clamp(p / .7)), Math.max(3, H * .012));
    });

  T('th-sticker', 'ثامبنيل ستيكر', 'ثامبنيل', 'ثامبنيل ١٦:٩', 'ستيكر مايل على الصورة', [
    { k: 't1', label: 'نص الستيكر', def: 'جديد!' }, { k: 't2', label: 'العنوان', def: 'أداة تستاهل' },
    { k: 'c1', label: 'اللون', def: '#ff2d55', type: 'color' }, { k: 'c2', label: 'الخلفية', def: '#0b0b0e', type: 'color' }],
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      text(ctx, o.t2, W * .6, H * .5, { size: fitText(ctx, o.t2, W * .55, Math.min(W, H) * .12), weight: 800, color: '#fff', alpha: ease.out(clamp(p / .3)) });
      const e = ease.back(clamp((p - .15) / .4));
      ctx.save(); ctx.translate(W * .22, H * .5); ctx.rotate(-.18); ctx.scale(e, e);
      ctx.fillStyle = o.c1; roundRect(ctx, -W * .1, -H * .1, W * .2, H * .2, 8); ctx.fill();
      text(ctx, o.t1, 0, 0, { size: fitText(ctx, o.t1, W * .17, Math.min(W, H) * .075), weight: 800, color: '#fff' });
      ctx.restore();
    });

  T('th-split', 'ثامبنيل نصين', 'ثامبنيل', 'ثامبنيل ١٦:٩', 'نصين بلونين متضادين', [
    { k: 't1', label: 'الشمال', def: 'ده' }, { k: 't2', label: 'اليمين', def: 'ولا ده؟' },
    { k: 'c1', label: 'اللون', def: '#00e5ff', type: 'color' }, { k: 'c2', label: 'الخلفية', def: '#0a0a12', type: 'color' }],
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const e = ease.inOut(clamp(p / .45));
      ctx.fillStyle = o.c1 + '22';
      ctx.beginPath(); ctx.moveTo(W, 0); ctx.lineTo(W, H); ctx.lineTo(W * (1 - e), 0); ctx.closePath(); ctx.fill();
      text(ctx, o.t1, W * .25, H * .5, { size: fitText(ctx, o.t1, W * .34, Math.min(W, H) * .16), weight: 800, color: '#fff' });
      text(ctx, o.t2, W * .75, H * .5, { size: fitText(ctx, o.t2, W * .34, Math.min(W, H) * .16), weight: 800, color: o.c1, alpha: e });
    });

  /* ---------- نص متحرك ---------- */
  T('mt-slideup', 'سطور بتطلع', 'نص', 'نص متحرك', 'سطور بتطلع من تحت', [
    { k: 't1', label: 'السطر ١', def: 'أول حاجة' }, { k: 't2', label: 'السطر ٢', def: 'تاني حاجة' },
    { k: 't3', label: 'السطر ٣', def: 'تالت حاجة' }, { k: 'c1', label: 'اللون', def: '#ece8de', type: 'color' },
    { k: 'c2', label: 'الخلفية', def: '#0a0a0e', type: 'color' }],
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      [o.t1, o.t2, o.t3].forEach((t, i) => {
        const e = ease.out(clamp((p - i * .18) / .35));
        text(ctx, t, W / 2, H * (.34 + i * .16) + (1 - e) * H * .1, { size: fitText(ctx, t, W * .8, Math.min(W, H) * .06), weight: 700, color: i === 1 ? o.c1 : 'rgba(255,255,255,.85)', alpha: e });
      });
    });

  T('mt-swap', 'كلمة بتتبدل', 'نص', 'نص متحرك', 'كلمة واحدة بتتبدل بين قيم', [
    { k: 't1', label: 'الثابت', def: 'أنا بصمم' }, { k: 't2', label: 'الكلمات', def: 'ريلز · إعلانات · لوجوهات' },
    { k: 'c1', label: 'اللون', def: '#ff9f1c', type: 'color' }, { k: 'c2', label: 'الخلفية', def: '#0a0806', type: 'color' }],
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const items = o.t2.split(/[·,،]/).map(s => s.trim()).filter(Boolean);
      const idx = items.length ? Math.floor(p * items.length * 1.4) % items.length : 0;
      const cur = items[idx] || '';
      const ph = (p * items.length * 1.4) % 1;
      const e = ease.out(clamp(ph / .4));
      text(ctx, o.t1, W / 2, H * .4, { size: fitText(ctx, o.t1, W * .8, Math.min(W, H) * .07), weight: 700, color: 'rgba(255,255,255,.8)' });
      text(ctx, cur, W / 2, H * .58 + (1 - e) * H * .04, { size: fitText(ctx, cur, W * .8, Math.min(W, H) * .1), weight: 800, color: o.c1, alpha: e });
      ctx.fillStyle = o.c1 + '55'; ctx.fillRect(W * .3, H * .7, W * .4, Math.max(1, H * .003));
    });

  T('mt-outline', 'نص مفرّغ', 'نص', 'نص متحرك', 'نص بإطار بيتلوّن', [
    { k: 't1', label: 'النص', def: 'ورشة' }, { k: 't2', label: 'السطر تحت', def: 'كل الأدوات' },
    { k: 'c1', label: 'اللون', def: '#c9a25c', type: 'color' }, { k: 'c2', label: 'الخلفية', def: '#07080c', type: 'color' }],
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const s = fitText(ctx, o.t1, W * .8, Math.min(W, H) * .18);
      ctx.save(); ctx.font = `800 ${s}px ${FONT}`; ctx.direction = 'rtl'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.strokeStyle = o.c1; ctx.lineWidth = Math.max(2, s * .03);
      ctx.strokeText(o.t1, W / 2, H * .48);
      const e = ease.inOut(clamp((p - .2) / .55));
      ctx.save(); ctx.beginPath(); ctx.rect(W / 2 - W * .5, H * .48 + s * .55 - s * 1.1 * e, W, s * 1.1 * e); ctx.clip();
      ctx.fillStyle = o.c1; ctx.fillText(o.t1, W / 2, H * .48); ctx.restore();
      ctx.restore();
      text(ctx, o.t2, W / 2, H * .7, { size: Math.min(W, H) * .028, color: 'rgba(255,255,255,.5)', alpha: ease.out(clamp((p - .6) / .3)), spacing: 6 });
    });

  /* ---------- أسعار ---------- */
  T('pr-slash', 'تاج سعر مايل', 'أسعار', 'سلايدات أسعار', 'تاج سعر بزاوية', [
    { k: 't1', label: 'السعر', def: '٤٩٩' }, { k: 't2', label: 'العرض', def: 'بدل ٩٩٩' },
    { k: 'c1', label: 'اللون', def: '#ffd400', type: 'color' }, { k: 'c2', label: 'الخلفية', def: '#141414', type: 'color' }],
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const e = ease.out(clamp(p / .4));
      ctx.save(); ctx.translate(W * .5, H * .5); ctx.rotate(-.06); ctx.scale(e, e);
      ctx.fillStyle = o.c1; roundRect(ctx, -W * .3, -H * .16, W * .6, H * .32, 14); ctx.fill();
      text(ctx, o.t1, 0, -H * .01, { size: Math.min(W, H) * .13, weight: 800, color: '#141414' });
      text(ctx, o.t2, 0, H * .1, { size: Math.min(W, H) * .032, weight: 700, color: 'rgba(20,20,20,.7)' });
      ctx.restore();
    });

  T('pr-checks', 'باقة بتشيك', 'أسعار', 'سلايدات أسعار', 'باقة بمميزات بعلامات صح', [
    { k: 't1', label: 'الباقة', def: 'الاحترافية' }, { k: 't2', label: 'السعر', def: '٥٩٩ / شهر' },
    { k: 't3', label: 'المميزات', def: 'تصدير ٤ك · بدون مية مائية · دعم' },
    { k: 'c1', label: 'اللون', def: '#7fd6a0', type: 'color' }, { k: 'c2', label: 'الخلفية', def: '#06100c', type: 'color' }],
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const e = ease.out(clamp(p / .35));
      ctx.fillStyle = o.c1 + '14'; roundRect(ctx, W * .14, H * .1, W * .72, H * .8, 18); ctx.fill();
      ctx.strokeStyle = o.c1; ctx.lineWidth = 2; roundRect(ctx, W * .14, H * .1, W * .72, H * .8, 18); ctx.stroke();
      text(ctx, o.t1, W / 2, H * .22, { size: Math.min(W, H) * .04, color: o.c1, alpha: e, spacing: 3 });
      text(ctx, o.t2, W / 2, H * .36, { size: Math.min(W, H) * .08, weight: 800, color: '#fff', alpha: e });
      o.t3.split(/[·,،]/).map(s => s.trim()).filter(Boolean).slice(0, 3).forEach((t, i) => {
        const a = ease.out(clamp((p - .3 - i * .13) / .3));
        ctx.globalAlpha = a;
        text(ctx, '✓', W * .24, H * (.55 + i * .12), { size: Math.min(W, H) * .045, weight: 800, color: o.c1 });
        text(ctx, t, W * .76, H * (.55 + i * .12), { size: Math.min(W, H) * .036, weight: 500, color: '#fff', align: 'right' });
        ctx.globalAlpha = 1;
      });
    });

  /* ---------- بانر ---------- */
  T('bn-line', 'بانر بخط', 'بانر', 'بانر', 'بانر بسيط بخط فاصل', [
    { k: 't1', label: 'النص', def: 'صمم فيديو من المتصفح' }, { k: 't2', label: 'السطر تحت', def: 'ورشة · مجانًا' },
    { k: 'c1', label: 'اللون', def: '#ece8de', type: 'color' }, { k: 'c2', label: 'الخلفية', def: '#0a0a0e', type: 'color' }],
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const e = ease.inOut(clamp(p / .5));
      ctx.fillStyle = o.c1; ctx.fillRect(W * .5 - W * .3 * e, H * .34, W * .6 * e, Math.max(1, H * .004));
      text(ctx, o.t1, W / 2, H * .5, { size: fitText(ctx, o.t1, W * .84, Math.min(W, H) * .09), weight: 700, color: '#fff', alpha: ease.out(clamp((p - .15) / .4)) });
      ctx.fillStyle = o.c1; ctx.fillRect(W * .5 - W * .3 * e, H * .64, W * .6 * e, Math.max(1, H * .004));
      text(ctx, o.t2, W / 2, H * .78, { size: Math.min(W, H) * .032, color: 'rgba(255,255,255,.55)', alpha: ease.out(clamp((p - .4) / .3)), spacing: 5 });
    });

  T('bn-cta', 'بانر بزرار', 'بانر', 'بانر', 'بانر بزرار دعوة لتحت', [
    { k: 't1', label: 'العنوان', def: 'ابدأ دلوقتي' }, { k: 't2', label: 'الزر', def: 'يلا بينا' },
    { k: 'c1', label: 'اللون', def: '#ff3b3b', type: 'color' }, { k: 'c2', label: 'الخلفية', def: '#0b0b0e', type: 'color' }],
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const e = ease.out(clamp(p / .4));
      text(ctx, o.t1, W / 2, H * .34, { size: fitText(ctx, o.t1, W * .82, Math.min(W, H) * .12), weight: 800, color: '#fff', alpha: e });
      const b = ease.back(clamp((p - .2) / .35));
      ctx.save(); ctx.translate(W / 2, H * .66); ctx.scale(b, b);
      ctx.fillStyle = o.c1; roundRect(ctx, -W * .14, -H * .09, W * .28, H * .18, 99); ctx.fill();
      text(ctx, o.t2, 0, 0, { size: Math.min(W, H) * .045, weight: 800, color: '#fff' });
      ctx.restore();
      const a = (p * 2) % 1;
      ctx.globalAlpha = (1 - a) * .5;
      ctx.strokeStyle = o.c1; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(W / 2, H * .66, W * .14 + a * W * .08, 0, 7); ctx.stroke();
      ctx.globalAlpha = 1;
    });

  /* ---------- خريطة ---------- */
  T('mp-multi', 'خريطة بنقاط', 'خريطة', 'خريطة', 'نقاط بتظهر على خريطة', [
    { k: 't1', label: 'العنوان', def: 'فروعنا' }, { k: 't2', label: 'الأماكن', def: 'القاهرة · جدة · دبي' },
    { k: 'c1', label: 'اللون', def: '#ff9f1c', type: 'color' }, { k: 'c2', label: 'الخلفية', def: '#0a0806', type: 'color' }],
    (ctx, W, H, p, o) => {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const r = rnd(23);
      ctx.strokeStyle = 'rgba(255,255,255,.06)'; ctx.lineWidth = 1;
      for (let i = 0; i < 16; i++) { const y = H * i / 16; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y + (r() - .5) * 8); ctx.stroke(); }
      for (let i = 0; i < 10; i++) { const x = W * i / 10; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + (r() - .5) * 8, H); ctx.stroke(); }
      const pts = [[.25, .4], [.5, .62], [.75, .34]];
      const items = o.t2.split(/[·,،]/).map(s => s.trim()).filter(Boolean);
      pts.forEach((pt, i) => {
        const e = ease.back(clamp((p - .1 - i * .18) / .3));
        ctx.globalAlpha = clamp(e);
        ctx.fillStyle = o.c1;
        ctx.beginPath(); ctx.arc(W * pt[0], H * pt[1], Math.min(W, H) * .022 * e, 0, 7); ctx.fill();
        if (items[i]) text(ctx, items[i], W * pt[0], H * pt[1] + H * .07, { size: Math.min(W, H) * .03, weight: 600, color: 'rgba(255,255,255,.8)' });
        ctx.globalAlpha = 1;
      });
      text(ctx, o.t1, W / 2, H * .88, { size: Math.min(W, H) * .04, weight: 800, color: '#fff', alpha: ease.out(clamp((p - .5) / .3)) });
    });
})();

/* ---------- مواصفات القوالب المولّدة ---------- */
const SPECS = [
{l:"c-center",p:"charcoal",ts:"poster",m:"blur",dur:6,asp:"16:9",name:"عنوان في النص · فحمي",ar:"كلمة صغيرة فوق، عنوان في النص، سطر تحت",v:{"t3":"النسخة الأولى","t1":"يلا بينا","t2":"أدوات الصور والفيديو"}},
{l:"c-center",p:"plum",ts:"mega",m:"zoom",dur:6,asp:"16:9",name:"عنوان في النص · برقوقي",ar:"كلمة صغيرة فوق، عنوان في النص، سطر تحت",v:{"t3":"النسخة الأولى","t1":"كل حاجة مجانًا","t2":"استوديو صغير في جيبك"}},
{l:"c-center",p:"teal",ts:"compact",m:"rise",dur:4,asp:"16:9",name:"عنوان في النص · فيروزي",ar:"كلمة صغيرة فوق، عنوان في النص، سطر تحت",v:{"t3":"٢٠٢٦","t1":"الحلقة الأولى","t2":"كل اللي محتاجه في متصفحك"}},
{l:"c-center",p:"midnight",ts:"compact",m:"zoom",dur:6,asp:"16:9",name:"عنوان في النص · ليلي",ar:"كلمة صغيرة فوق، عنوان في النص، سطر تحت",v:{"t3":"النسخة الأولى","t1":"كل حاجة مجانًا","t2":"مشروع جديد"}},
{l:"c-center",p:"aubergine",ts:"editorial",m:"slide",dur:5,asp:"16:9",name:"عنوان في النص · باذنجاني",ar:"كلمة صغيرة فوق، عنوان في النص، سطر تحت",v:{"t3":"ابدأ","t1":"ابدأ من هنا","t2":"بدون تسجيل ولا فلوس"}},
{l:"c-center",p:"rose",ts:"mega",m:"fade",dur:5,asp:"16:9",name:"عنوان في النص · وردي غامق",ar:"كلمة صغيرة فوق، عنوان في النص، سطر تحت",v:{"t3":"ابدأ","t1":"ابدأ من هنا","t2":"بدون تسجيل ولا فلوس"}},
{l:"c-center",p:"ink",ts:"poster",m:"blur",dur:5,asp:"16:9",name:"عنوان في النص · حبري",ar:"كلمة صغيرة فوق، عنوان في النص، سطر تحت",v:{"t3":"ابدأ","t1":"ابدأ من هنا","t2":"أدوات الصور والفيديو"}},
{l:"c-center",p:"paper",ts:"poster",m:"snap",dur:6,asp:"16:9",name:"عنوان في النص · ورقي",ar:"كلمة صغيرة فوق، عنوان في النص، سطر تحت",v:{"t3":"ورشة","t1":"من غير حساب","t2":"مشروع جديد"}},
{l:"c-center",p:"graphite",ts:"mega",m:"slide",dur:6,asp:"16:9",name:"عنوان في النص · جرافيت",ar:"كلمة صغيرة فوق، عنوان في النص، سطر تحت",v:{"t3":"٢٠٢٦","t1":"الحلقة الأولى","t2":"استوديو صغير في جيبك"}},
{l:"c-center",p:"rust",ts:"poster",m:"pop",dur:3,asp:"16:9",name:"عنوان في النص · صدئي",ar:"كلمة صغيرة فوق، عنوان في النص، سطر تحت",v:{"t3":"النسخة الأولى","t1":"يلا بينا","t2":"استوديو صغير في جيبك"}},
{l:"c-center",p:"clay",ts:"poster",m:"pop",dur:5,asp:"16:9",name:"عنوان في النص · طيني",ar:"كلمة صغيرة فوق، عنوان في النص، سطر تحت",v:{"t3":"مجانًا","t1":"شغل نضيف","t2":"أدوات الصور والفيديو"}},
{l:"c-center",p:"grape",ts:"mega",m:"wipe",dur:3,asp:"16:9",name:"عنوان في النص · عنبري",ar:"كلمة صغيرة فوق، عنوان في النص، سطر تحت",v:{"t3":"٢٠٢٦","t1":"أدوات في مكان واحد","t2":"استوديو صغير في جيبك"}},
{l:"c-center",p:"navy",ts:"editorial",m:"snap",dur:3,asp:"16:9",name:"عنوان في النص · كحلي",ar:"كلمة صغيرة فوق، عنوان في النص، سطر تحت",v:{"t3":"٢٠٢٦","t1":"الحلقة الأولى","t2":"أدوات الصور والفيديو"}},
{l:"c-center",p:"wine",ts:"mega",m:"zoom",dur:3,asp:"16:9",name:"عنوان في النص · نبيتي",ar:"كلمة صغيرة فوق، عنوان في النص، سطر تحت",v:{"t3":"ابدأ","t1":"ابدأ من هنا","t2":"مشروع جديد"}},
{l:"c-center",p:"blush",ts:"mega",m:"zoom",dur:6,asp:"16:9",name:"عنوان في النص · وردي",ar:"كلمة صغيرة فوق، عنوان في النص، سطر تحت",v:{"t3":"ابدأ","t1":"ابدأ من هنا","t2":"بدون تسجيل ولا فلوس"}},
{l:"c-center",p:"snow",ts:"mega",m:"wipe",dur:3,asp:"16:9",name:"عنوان في النص · ثلجي",ar:"كلمة صغيرة فوق، عنوان في النص، سطر تحت",v:{"t3":"ابدأ","t1":"شغل نضيف","t2":"استوديو صغير في جيبك"}},
{l:"c-center",p:"olive",ts:"compact",m:"fade",dur:6,asp:"16:9",name:"عنوان في النص · زيتوني",ar:"كلمة صغيرة فوق، عنوان في النص، سطر تحت",v:{"t3":"ورشة","t1":"من غير حساب","t2":"كل اللي محتاجه في متصفحك"}},
{l:"c-center",p:"ivory",ts:"editorial",m:"slide",dur:5,asp:"16:9",name:"عنوان في النص · عاجي",ar:"كلمة صغيرة فوق، عنوان في النص، سطر تحت",v:{"t3":"٢٠٢٦","t1":"أدوات في مكان واحد","t2":"بدون تسجيل ولا فلوس"}},
{l:"c-center",p:"sand",ts:"compact",m:"snap",dur:6,asp:"16:9",name:"عنوان في النص · رملي",ar:"كلمة صغيرة فوق، عنوان في النص، سطر تحت",v:{"t3":"جديد","t1":"كل حاجة مجانًا","t2":"استوديو صغير في جيبك"}},
{l:"c-center",p:"cream",ts:"mega",m:"slide",dur:6,asp:"16:9",name:"عنوان في النص · كريمي",ar:"كلمة صغيرة فوق، عنوان في النص، سطر تحت",v:{"t3":"ورشة","t1":"من غير حساب","t2":"مشروع جديد"}},
{l:"c-center",p:"mint",ts:"compact",m:"snap",dur:5,asp:"16:9",name:"عنوان في النص · نعناعي",ar:"كلمة صغيرة فوق، عنوان في النص، سطر تحت",v:{"t3":"ابدأ","t1":"شغل نضيف","t2":"استوديو صغير في جيبك"}},
{l:"c-center",p:"ocean",ts:"poster",m:"pop",dur:6,asp:"16:9",name:"عنوان في النص · محيطي",ar:"كلمة صغيرة فوق، عنوان في النص، سطر تحت",v:{"t3":"ورشة","t1":"أدوات في مكان واحد","t2":"بدون تسجيل ولا فلوس"}},
{l:"c-start",p:"cream",ts:"compact",m:"wipe",dur:3,asp:"16:9",name:"بداية السطر · كريمي",ar:"عنوان محاذي لليمين مع خط بيطول",v:{"t1":"ابدأ من هنا","t2":"استوديو صغير في جيبك","t3":"مجانًا"}},
{l:"c-start",p:"mint",ts:"compact",m:"blur",dur:6,asp:"16:9",name:"بداية السطر · نعناعي",ar:"عنوان محاذي لليمين مع خط بيطول",v:{"t1":"من غير حساب","t2":"أدوات الصور والفيديو","t3":"٢٠٢٦"}},
{l:"c-start",p:"ocean",ts:"mega",m:"fade",dur:3,asp:"16:9",name:"بداية السطر · محيطي",ar:"عنوان محاذي لليمين مع خط بيطول",v:{"t1":"من غير حساب","t2":"مشروع جديد","t3":"ورشة"}},
{l:"c-start",p:"sky",ts:"compact",m:"snap",dur:6,asp:"16:9",name:"بداية السطر · سماوي",ar:"عنوان محاذي لليمين مع خط بيطول",v:{"t1":"شغل نضيف","t2":"أدوات الصور والفيديو","t3":"مجانًا"}},
{l:"c-start",p:"forest",ts:"mega",m:"fade",dur:3,asp:"16:9",name:"بداية السطر · غابة",ar:"عنوان محاذي لليمين مع خط بيطول",v:{"t1":"يلا بينا","t2":"أدوات الصور والفيديو","t3":"جديد"}},
{l:"c-start",p:"slate",ts:"compact",m:"blur",dur:6,asp:"16:9",name:"بداية السطر · أردوازي",ar:"عنوان محاذي لليمين مع خط بيطول",v:{"t1":"كل حاجة مجانًا","t2":"استوديو صغير في جيبك","t3":"النسخة الأولى"}},
{l:"c-start",p:"cobalt",ts:"compact",m:"snap",dur:6,asp:"16:9",name:"بداية السطر · كوبالت",ar:"عنوان محاذي لليمين مع خط بيطول",v:{"t1":"فكرة","t2":"مشروع جديد","t3":"ابدأ"}},
{l:"c-start",p:"mono",ts:"compact",m:"pop",dur:4,asp:"16:9",name:"بداية السطر · أبيض وأسود",ar:"عنوان محاذي لليمين مع خط بيطول",v:{"t1":"أدوات في مكان واحد","t2":"مشروع جديد","t3":"ورشة"}},
{l:"c-start",p:"electric",ts:"compact",m:"fade",dur:6,asp:"16:9",name:"بداية السطر · كهربي",ar:"عنوان محاذي لليمين مع خط بيطول",v:{"t1":"يلا بينا","t2":"مشروع جديد","t3":"جديد"}},
{l:"c-start",p:"charcoal",ts:"poster",m:"wipe",dur:6,asp:"16:9",name:"بداية السطر · فحمي",ar:"عنوان محاذي لليمين مع خط بيطول",v:{"t1":"أدوات في مكان واحد","t2":"استوديو صغير في جيبك","t3":"ورشة"}},
{l:"c-start",p:"plum",ts:"mega",m:"pop",dur:5,asp:"16:9",name:"بداية السطر · برقوقي",ar:"عنوان محاذي لليمين مع خط بيطول",v:{"t1":"ورشة","t2":"بدون تسجيل ولا فلوس","t3":"النسخة الأولى"}},
{l:"c-start",p:"teal",ts:"mega",m:"snap",dur:6,asp:"16:9",name:"بداية السطر · فيروزي",ar:"عنوان محاذي لليمين مع خط بيطول",v:{"t1":"ورشة","t2":"كل اللي محتاجه في متصفحك","t3":"جديد"}},
{l:"c-start",p:"midnight",ts:"compact",m:"slide",dur:3,asp:"16:9",name:"بداية السطر · ليلي",ar:"عنوان محاذي لليمين مع خط بيطول",v:{"t1":"أدوات في مكان واحد","t2":"كل اللي محتاجه في متصفحك","t3":"ورشة"}},
{l:"c-start",p:"aubergine",ts:"mega",m:"snap",dur:4,asp:"16:9",name:"بداية السطر · باذنجاني",ar:"عنوان محاذي لليمين مع خط بيطول",v:{"t1":"من غير حساب","t2":"بدون تسجيل ولا فلوس","t3":"٢٠٢٦"}},
{l:"c-start",p:"rose",ts:"poster",m:"blur",dur:5,asp:"16:9",name:"بداية السطر · وردي غامق",ar:"عنوان محاذي لليمين مع خط بيطول",v:{"t1":"ابدأ من هنا","t2":"كل اللي محتاجه في متصفحك","t3":"ابدأ"}},
{l:"c-start",p:"ink",ts:"compact",m:"blur",dur:4,asp:"16:9",name:"بداية السطر · حبري",ar:"عنوان محاذي لليمين مع خط بيطول",v:{"t1":"يلا بينا","t2":"أدوات الصور والفيديو","t3":"جديد"}},
{l:"c-start",p:"paper",ts:"editorial",m:"pop",dur:3,asp:"16:9",name:"بداية السطر · ورقي",ar:"عنوان محاذي لليمين مع خط بيطول",v:{"t1":"ورشة","t2":"كل اللي محتاجه في متصفحك","t3":"النسخة الأولى"}},
{l:"c-start",p:"graphite",ts:"mega",m:"rise",dur:3,asp:"16:9",name:"بداية السطر · جرافيت",ar:"عنوان محاذي لليمين مع خط بيطول",v:{"t1":"كل حاجة مجانًا","t2":"مشروع جديد","t3":"جديد"}},
{l:"c-start",p:"rust",ts:"poster",m:"blur",dur:3,asp:"16:9",name:"بداية السطر · صدئي",ar:"عنوان محاذي لليمين مع خط بيطول",v:{"t1":"ورشة","t2":"استوديو صغير في جيبك","t3":"النسخة الأولى"}},
{l:"c-start",p:"clay",ts:"compact",m:"slide",dur:5,asp:"16:9",name:"بداية السطر · طيني",ar:"عنوان محاذي لليمين مع خط بيطول",v:{"t1":"ابدأ من هنا","t2":"مشروع جديد","t3":"مجانًا"}},
{l:"c-start",p:"grape",ts:"mega",m:"fade",dur:3,asp:"16:9",name:"بداية السطر · عنبري",ar:"عنوان محاذي لليمين مع خط بيطول",v:{"t1":"فكرة","t2":"كل اللي محتاجه في متصفحك","t3":"ابدأ"}},
{l:"c-start",p:"navy",ts:"poster",m:"rise",dur:3,asp:"16:9",name:"بداية السطر · كحلي",ar:"عنوان محاذي لليمين مع خط بيطول",v:{"t1":"أدوات في مكان واحد","t2":"بدون تسجيل ولا فلوس","t3":"٢٠٢٦"}},
{l:"c-mega",p:"clay",ts:"mega",m:"rise",dur:6,asp:"16:9",name:"حجم ضخم · طيني",ar:"عنوان مالئ الشاشة بحجم ضخم",v:{"t1":"ورشة","t2":"أدوات الصور والفيديو"}},
{l:"c-mega",p:"grape",ts:"poster",m:"rise",dur:6,asp:"16:9",name:"حجم ضخم · عنبري",ar:"عنوان مالئ الشاشة بحجم ضخم",v:{"t1":"ابدأ من هنا","t2":"استوديو صغير في جيبك"}},
{l:"c-mega",p:"navy",ts:"editorial",m:"slide",dur:4,asp:"16:9",name:"حجم ضخم · كحلي",ar:"عنوان مالئ الشاشة بحجم ضخم",v:{"t1":"شغل نضيف","t2":"مشروع جديد"}},
{l:"c-mega",p:"wine",ts:"compact",m:"wipe",dur:6,asp:"16:9",name:"حجم ضخم · نبيتي",ar:"عنوان مالئ الشاشة بحجم ضخم",v:{"t1":"شغل نضيف","t2":"استوديو صغير في جيبك"}},
{l:"c-mega",p:"blush",ts:"compact",m:"wipe",dur:4,asp:"16:9",name:"حجم ضخم · وردي",ar:"عنوان مالئ الشاشة بحجم ضخم",v:{"t1":"شغل نضيف","t2":"كل اللي محتاجه في متصفحك"}},
{l:"c-mega",p:"snow",ts:"compact",m:"rise",dur:5,asp:"16:9",name:"حجم ضخم · ثلجي",ar:"عنوان مالئ الشاشة بحجم ضخم",v:{"t1":"يلا بينا","t2":"بدون تسجيل ولا فلوس"}},
{l:"c-mega",p:"olive",ts:"mega",m:"slide",dur:5,asp:"16:9",name:"حجم ضخم · زيتوني",ar:"عنوان مالئ الشاشة بحجم ضخم",v:{"t1":"ورشة","t2":"أدوات الصور والفيديو"}},
{l:"c-mega",p:"ivory",ts:"compact",m:"fade",dur:6,asp:"16:9",name:"حجم ضخم · عاجي",ar:"عنوان مالئ الشاشة بحجم ضخم",v:{"t1":"من غير حساب","t2":"مشروع جديد"}},
{l:"c-mega",p:"sand",ts:"mega",m:"blur",dur:6,asp:"16:9",name:"حجم ضخم · رملي",ar:"عنوان مالئ الشاشة بحجم ضخم",v:{"t1":"الحلقة الأولى","t2":"مشروع جديد"}},
{l:"c-mega",p:"cream",ts:"compact",m:"fade",dur:4,asp:"16:9",name:"حجم ضخم · كريمي",ar:"عنوان مالئ الشاشة بحجم ضخم",v:{"t1":"يلا بينا","t2":"استوديو صغير في جيبك"}},
{l:"c-mega",p:"mint",ts:"mega",m:"blur",dur:4,asp:"16:9",name:"حجم ضخم · نعناعي",ar:"عنوان مالئ الشاشة بحجم ضخم",v:{"t1":"أدوات في مكان واحد","t2":"بدون تسجيل ولا فلوس"}},
{l:"c-mega",p:"ocean",ts:"poster",m:"slide",dur:6,asp:"16:9",name:"حجم ضخم · محيطي",ar:"عنوان مالئ الشاشة بحجم ضخم",v:{"t1":"أدوات في مكان واحد","t2":"بدون تسجيل ولا فلوس"}},
{l:"c-mega",p:"sky",ts:"compact",m:"fade",dur:3,asp:"16:9",name:"حجم ضخم · سماوي",ar:"عنوان مالئ الشاشة بحجم ضخم",v:{"t1":"فكرة","t2":"استوديو صغير في جيبك"}},
{l:"c-mega",p:"forest",ts:"poster",m:"fade",dur:3,asp:"16:9",name:"حجم ضخم · غابة",ar:"عنوان مالئ الشاشة بحجم ضخم",v:{"t1":"من غير حساب","t2":"أدوات الصور والفيديو"}},
{l:"c-mega",p:"slate",ts:"compact",m:"snap",dur:4,asp:"16:9",name:"حجم ضخم · أردوازي",ar:"عنوان مالئ الشاشة بحجم ضخم",v:{"t1":"شغل نضيف","t2":"مشروع جديد"}},
{l:"c-mega",p:"cobalt",ts:"mega",m:"pop",dur:6,asp:"16:9",name:"حجم ضخم · كوبالت",ar:"عنوان مالئ الشاشة بحجم ضخم",v:{"t1":"ابدأ من هنا","t2":"استوديو صغير في جيبك"}},
{l:"c-mega",p:"mono",ts:"mega",m:"wipe",dur:4,asp:"16:9",name:"حجم ضخم · أبيض وأسود",ar:"عنوان مالئ الشاشة بحجم ضخم",v:{"t1":"شغل نضيف","t2":"أدوات الصور والفيديو"}},
{l:"c-mega",p:"electric",ts:"mega",m:"slide",dur:5,asp:"16:9",name:"حجم ضخم · كهربي",ar:"عنوان مالئ الشاشة بحجم ضخم",v:{"t1":"فكرة","t2":"مشروع جديد"}},
{l:"c-mega",p:"charcoal",ts:"mega",m:"slide",dur:5,asp:"16:9",name:"حجم ضخم · فحمي",ar:"عنوان مالئ الشاشة بحجم ضخم",v:{"t1":"الحلقة الأولى","t2":"كل اللي محتاجه في متصفحك"}},
{l:"c-mega",p:"plum",ts:"compact",m:"snap",dur:4,asp:"16:9",name:"حجم ضخم · برقوقي",ar:"عنوان مالئ الشاشة بحجم ضخم",v:{"t1":"أدوات في مكان واحد","t2":"مشروع جديد"}},
{l:"c-mega",p:"teal",ts:"compact",m:"zoom",dur:6,asp:"16:9",name:"حجم ضخم · فيروزي",ar:"عنوان مالئ الشاشة بحجم ضخم",v:{"t1":"الحلقة الأولى","t2":"مشروع جديد"}},
{l:"c-mega",p:"midnight",ts:"compact",m:"slide",dur:3,asp:"16:9",name:"حجم ضخم · ليلي",ar:"عنوان مالئ الشاشة بحجم ضخم",v:{"t1":"فكرة","t2":"بدون تسجيل ولا فلوس"}},
{l:"c-outline",p:"plum",ts:"compact",m:"snap",dur:4,asp:"16:9",name:"حروف مفرغة · برقوقي",ar:"عنوان مفرغ فوق دايرة ملونة",v:{"t1":"فكرة","t2":"مشروع جديد","t3":"مجانًا"}},
{l:"c-outline",p:"teal",ts:"mega",m:"zoom",dur:6,asp:"16:9",name:"حروف مفرغة · فيروزي",ar:"عنوان مفرغ فوق دايرة ملونة",v:{"t1":"يلا بينا","t2":"كل اللي محتاجه في متصفحك","t3":"جديد"}},
{l:"c-outline",p:"midnight",ts:"poster",m:"pop",dur:4,asp:"16:9",name:"حروف مفرغة · ليلي",ar:"عنوان مفرغ فوق دايرة ملونة",v:{"t1":"يلا بينا","t2":"كل اللي محتاجه في متصفحك","t3":"النسخة الأولى"}},
{l:"c-outline",p:"aubergine",ts:"poster",m:"fade",dur:6,asp:"16:9",name:"حروف مفرغة · باذنجاني",ar:"عنوان مفرغ فوق دايرة ملونة",v:{"t1":"شغل نضيف","t2":"كل اللي محتاجه في متصفحك","t3":"ابدأ"}},
{l:"c-outline",p:"rose",ts:"editorial",m:"fade",dur:6,asp:"16:9",name:"حروف مفرغة · وردي غامق",ar:"عنوان مفرغ فوق دايرة ملونة",v:{"t1":"ورشة","t2":"مشروع جديد","t3":"جديد"}},
{l:"c-outline",p:"ink",ts:"poster",m:"blur",dur:5,asp:"16:9",name:"حروف مفرغة · حبري",ar:"عنوان مفرغ فوق دايرة ملونة",v:{"t1":"كل حاجة مجانًا","t2":"كل اللي محتاجه في متصفحك","t3":"جديد"}},
{l:"c-outline",p:"paper",ts:"compact",m:"zoom",dur:6,asp:"16:9",name:"حروف مفرغة · ورقي",ar:"عنوان مفرغ فوق دايرة ملونة",v:{"t1":"ابدأ من هنا","t2":"استوديو صغير في جيبك","t3":"مجانًا"}},
{l:"c-outline",p:"graphite",ts:"editorial",m:"zoom",dur:5,asp:"16:9",name:"حروف مفرغة · جرافيت",ar:"عنوان مفرغ فوق دايرة ملونة",v:{"t1":"ورشة","t2":"أدوات الصور والفيديو","t3":"جديد"}},
{l:"c-outline",p:"rust",ts:"compact",m:"pop",dur:5,asp:"16:9",name:"حروف مفرغة · صدئي",ar:"عنوان مفرغ فوق دايرة ملونة",v:{"t1":"ورشة","t2":"استوديو صغير في جيبك","t3":"النسخة الأولى"}},
{l:"c-outline",p:"clay",ts:"mega",m:"rise",dur:5,asp:"16:9",name:"حروف مفرغة · طيني",ar:"عنوان مفرغ فوق دايرة ملونة",v:{"t1":"من غير حساب","t2":"بدون تسجيل ولا فلوس","t3":"ورشة"}},
{l:"c-outline",p:"grape",ts:"editorial",m:"zoom",dur:6,asp:"16:9",name:"حروف مفرغة · عنبري",ar:"عنوان مفرغ فوق دايرة ملونة",v:{"t1":"أدوات في مكان واحد","t2":"مشروع جديد","t3":"٢٠٢٦"}},
{l:"c-outline",p:"navy",ts:"mega",m:"wipe",dur:6,asp:"16:9",name:"حروف مفرغة · كحلي",ar:"عنوان مفرغ فوق دايرة ملونة",v:{"t1":"أدوات في مكان واحد","t2":"كل اللي محتاجه في متصفحك","t3":"٢٠٢٦"}},
{l:"c-outline",p:"wine",ts:"poster",m:"snap",dur:3,asp:"16:9",name:"حروف مفرغة · نبيتي",ar:"عنوان مفرغ فوق دايرة ملونة",v:{"t1":"الحلقة الأولى","t2":"استوديو صغير في جيبك","t3":"٢٠٢٦"}},
{l:"c-outline",p:"blush",ts:"compact",m:"pop",dur:3,asp:"16:9",name:"حروف مفرغة · وردي",ar:"عنوان مفرغ فوق دايرة ملونة",v:{"t1":"يلا بينا","t2":"مشروع جديد","t3":"جديد"}},
{l:"c-outline",p:"snow",ts:"mega",m:"pop",dur:4,asp:"16:9",name:"حروف مفرغة · ثلجي",ar:"عنوان مفرغ فوق دايرة ملونة",v:{"t1":"أدوات في مكان واحد","t2":"مشروع جديد","t3":"٢٠٢٦"}},
{l:"c-outline",p:"olive",ts:"compact",m:"zoom",dur:5,asp:"16:9",name:"حروف مفرغة · زيتوني",ar:"عنوان مفرغ فوق دايرة ملونة",v:{"t1":"يلا بينا","t2":"كل اللي محتاجه في متصفحك","t3":"النسخة الأولى"}},
{l:"c-outline",p:"ivory",ts:"poster",m:"snap",dur:5,asp:"16:9",name:"حروف مفرغة · عاجي",ar:"عنوان مفرغ فوق دايرة ملونة",v:{"t1":"ورشة","t2":"مشروع جديد","t3":"جديد"}},
{l:"c-outline",p:"sand",ts:"poster",m:"zoom",dur:3,asp:"16:9",name:"حروف مفرغة · رملي",ar:"عنوان مفرغ فوق دايرة ملونة",v:{"t1":"يلا بينا","t2":"بدون تسجيل ولا فلوس","t3":"جديد"}},
{l:"c-outline",p:"cream",ts:"editorial",m:"blur",dur:3,asp:"16:9",name:"حروف مفرغة · كريمي",ar:"عنوان مفرغ فوق دايرة ملونة",v:{"t1":"من غير حساب","t2":"بدون تسجيل ولا فلوس","t3":"ورشة"}},
{l:"c-outline",p:"mint",ts:"mega",m:"pop",dur:6,asp:"16:9",name:"حروف مفرغة · نعناعي",ar:"عنوان مفرغ فوق دايرة ملونة",v:{"t1":"كل حاجة مجانًا","t2":"كل اللي محتاجه في متصفحك","t3":"جديد"}},
{l:"c-outline",p:"ocean",ts:"compact",m:"blur",dur:3,asp:"16:9",name:"حروف مفرغة · محيطي",ar:"عنوان مفرغ فوق دايرة ملونة",v:{"t1":"يلا بينا","t2":"بدون تسجيل ولا فلوس","t3":"النسخة الأولى"}},
{l:"c-outline",p:"sky",ts:"editorial",m:"wipe",dur:3,asp:"16:9",name:"حروف مفرغة · سماوي",ar:"عنوان مفرغ فوق دايرة ملونة",v:{"t1":"من غير حساب","t2":"استوديو صغير في جيبك","t3":"ورشة"}},
{l:"c-letterbox",p:"mint",ts:"mega",m:"zoom",dur:3,asp:"16:9",name:"شرايط سينما · نعناعي",ar:"شرايط سودا وعنوان سيريف في النص",v:{"t1":"شغل نضيف","t2":"كل اللي محتاجه في متصفحك"}},
{l:"c-letterbox",p:"ocean",ts:"editorial",m:"zoom",dur:5,asp:"16:9",name:"شرايط سينما · محيطي",ar:"شرايط سودا وعنوان سيريف في النص",v:{"t1":"ابدأ من هنا","t2":"بدون تسجيل ولا فلوس"}},
{l:"c-letterbox",p:"sky",ts:"compact",m:"blur",dur:4,asp:"16:9",name:"شرايط سينما · سماوي",ar:"شرايط سودا وعنوان سيريف في النص",v:{"t1":"من غير حساب","t2":"مشروع جديد"}},
{l:"c-letterbox",p:"forest",ts:"compact",m:"wipe",dur:5,asp:"16:9",name:"شرايط سينما · غابة",ar:"شرايط سودا وعنوان سيريف في النص",v:{"t1":"ابدأ من هنا","t2":"استوديو صغير في جيبك"}},
{l:"c-letterbox",p:"slate",ts:"compact",m:"wipe",dur:3,asp:"16:9",name:"شرايط سينما · أردوازي",ar:"شرايط سودا وعنوان سيريف في النص",v:{"t1":"يلا بينا","t2":"مشروع جديد"}},
{l:"c-letterbox",p:"cobalt",ts:"mega",m:"zoom",dur:6,asp:"16:9",name:"شرايط سينما · كوبالت",ar:"شرايط سودا وعنوان سيريف في النص",v:{"t1":"من غير حساب","t2":"مشروع جديد"}},
{l:"c-letterbox",p:"mono",ts:"poster",m:"zoom",dur:4,asp:"16:9",name:"شرايط سينما · أبيض وأسود",ar:"شرايط سودا وعنوان سيريف في النص",v:{"t1":"فكرة","t2":"استوديو صغير في جيبك"}},
{l:"c-letterbox",p:"electric",ts:"mega",m:"snap",dur:6,asp:"16:9",name:"شرايط سينما · كهربي",ar:"شرايط سودا وعنوان سيريف في النص",v:{"t1":"شغل نضيف","t2":"أدوات الصور والفيديو"}},
{l:"c-letterbox",p:"charcoal",ts:"poster",m:"slide",dur:5,asp:"16:9",name:"شرايط سينما · فحمي",ar:"شرايط سودا وعنوان سيريف في النص",v:{"t1":"من غير حساب","t2":"استوديو صغير في جيبك"}},
{l:"c-letterbox",p:"plum",ts:"poster",m:"wipe",dur:5,asp:"16:9",name:"شرايط سينما · برقوقي",ar:"شرايط سودا وعنوان سيريف في النص",v:{"t1":"فكرة","t2":"استوديو صغير في جيبك"}},
{l:"c-letterbox",p:"teal",ts:"mega",m:"fade",dur:5,asp:"16:9",name:"شرايط سينما · فيروزي",ar:"شرايط سودا وعنوان سيريف في النص",v:{"t1":"شغل نضيف","t2":"مشروع جديد"}},
{l:"c-letterbox",p:"midnight",ts:"compact",m:"slide",dur:4,asp:"16:9",name:"شرايط سينما · ليلي",ar:"شرايط سودا وعنوان سيريف في النص",v:{"t1":"من غير حساب","t2":"أدوات الصور والفيديو"}},
{l:"c-letterbox",p:"aubergine",ts:"poster",m:"wipe",dur:4,asp:"16:9",name:"شرايط سينما · باذنجاني",ar:"شرايط سودا وعنوان سيريف في النص",v:{"t1":"ابدأ من هنا","t2":"كل اللي محتاجه في متصفحك"}},
{l:"c-letterbox",p:"rose",ts:"compact",m:"snap",dur:5,asp:"16:9",name:"شرايط سينما · وردي غامق",ar:"شرايط سودا وعنوان سيريف في النص",v:{"t1":"يلا بينا","t2":"استوديو صغير في جيبك"}},
{l:"c-letterbox",p:"ink",ts:"poster",m:"rise",dur:5,asp:"16:9",name:"شرايط سينما · حبري",ar:"شرايط سودا وعنوان سيريف في النص",v:{"t1":"شغل نضيف","t2":"أدوات الصور والفيديو"}},
{l:"c-letterbox",p:"paper",ts:"compact",m:"wipe",dur:5,asp:"16:9",name:"شرايط سينما · ورقي",ar:"شرايط سودا وعنوان سيريف في النص",v:{"t1":"فكرة","t2":"كل اللي محتاجه في متصفحك"}},
{l:"c-letterbox",p:"graphite",ts:"editorial",m:"wipe",dur:3,asp:"16:9",name:"شرايط سينما · جرافيت",ar:"شرايط سودا وعنوان سيريف في النص",v:{"t1":"شغل نضيف","t2":"بدون تسجيل ولا فلوس"}},
{l:"c-letterbox",p:"rust",ts:"mega",m:"fade",dur:6,asp:"16:9",name:"شرايط سينما · صدئي",ar:"شرايط سودا وعنوان سيريف في النص",v:{"t1":"فكرة","t2":"مشروع جديد"}},
{l:"c-letterbox",p:"clay",ts:"compact",m:"fade",dur:5,asp:"16:9",name:"شرايط سينما · طيني",ar:"شرايط سودا وعنوان سيريف في النص",v:{"t1":"كل حاجة مجانًا","t2":"بدون تسجيل ولا فلوس"}},
{l:"c-letterbox",p:"grape",ts:"editorial",m:"zoom",dur:4,asp:"16:9",name:"شرايط سينما · عنبري",ar:"شرايط سودا وعنوان سيريف في النص",v:{"t1":"أدوات في مكان واحد","t2":"أدوات الصور والفيديو"}},
{l:"c-letterbox",p:"navy",ts:"compact",m:"pop",dur:5,asp:"16:9",name:"شرايط سينما · كحلي",ar:"شرايط سودا وعنوان سيريف في النص",v:{"t1":"يلا بينا","t2":"كل اللي محتاجه في متصفحك"}},
{l:"c-letterbox",p:"wine",ts:"editorial",m:"zoom",dur:4,asp:"16:9",name:"شرايط سينما · نبيتي",ar:"شرايط سودا وعنوان سيريف في النص",v:{"t1":"ابدأ من هنا","t2":"مشروع جديد"}},
{l:"c-band",p:"grape",ts:"mega",m:"snap",dur:5,asp:"16:9",name:"شريط عريض · عنبري",ar:"شريط لون عريض والعنوان جواه",v:{"t1":"أدوات في مكان واحد","t2":"بدون تسجيل ولا فلوس","t3":"ورشة"}},
{l:"c-band",p:"navy",ts:"mega",m:"wipe",dur:3,asp:"16:9",name:"شريط عريض · كحلي",ar:"شريط لون عريض والعنوان جواه",v:{"t1":"أدوات في مكان واحد","t2":"كل اللي محتاجه في متصفحك","t3":"ورشة"}},
{l:"c-band",p:"wine",ts:"compact",m:"blur",dur:4,asp:"16:9",name:"شريط عريض · نبيتي",ar:"شريط لون عريض والعنوان جواه",v:{"t1":"الحلقة الأولى","t2":"كل اللي محتاجه في متصفحك","t3":"ورشة"}},
{l:"c-band",p:"blush",ts:"compact",m:"wipe",dur:5,asp:"16:9",name:"شريط عريض · وردي",ar:"شريط لون عريض والعنوان جواه",v:{"t1":"ورشة","t2":"مشروع جديد","t3":"النسخة الأولى"}},
{l:"c-band",p:"snow",ts:"compact",m:"pop",dur:5,asp:"16:9",name:"شريط عريض · ثلجي",ar:"شريط لون عريض والعنوان جواه",v:{"t1":"ابدأ من هنا","t2":"مشروع جديد","t3":"مجانًا"}},
{l:"c-band",p:"olive",ts:"compact",m:"slide",dur:6,asp:"16:9",name:"شريط عريض · زيتوني",ar:"شريط لون عريض والعنوان جواه",v:{"t1":"أدوات في مكان واحد","t2":"استوديو صغير في جيبك","t3":"٢٠٢٦"}},
{l:"c-band",p:"ivory",ts:"mega",m:"zoom",dur:6,asp:"16:9",name:"شريط عريض · عاجي",ar:"شريط لون عريض والعنوان جواه",v:{"t1":"الحلقة الأولى","t2":"مشروع جديد","t3":"ورشة"}},
{l:"c-band",p:"sand",ts:"editorial",m:"pop",dur:4,asp:"16:9",name:"شريط عريض · رملي",ar:"شريط لون عريض والعنوان جواه",v:{"t1":"الحلقة الأولى","t2":"بدون تسجيل ولا فلوس","t3":"ورشة"}},
{l:"c-band",p:"cream",ts:"mega",m:"blur",dur:3,asp:"16:9",name:"شريط عريض · كريمي",ar:"شريط لون عريض والعنوان جواه",v:{"t1":"شغل نضيف","t2":"مشروع جديد","t3":"ابدأ"}},
{l:"c-band",p:"mint",ts:"poster",m:"rise",dur:5,asp:"16:9",name:"شريط عريض · نعناعي",ar:"شريط لون عريض والعنوان جواه",v:{"t1":"يلا بينا","t2":"أدوات الصور والفيديو","t3":"النسخة الأولى"}},
{l:"c-band",p:"ocean",ts:"mega",m:"fade",dur:4,asp:"16:9",name:"شريط عريض · محيطي",ar:"شريط لون عريض والعنوان جواه",v:{"t1":"يلا بينا","t2":"استوديو صغير في جيبك","t3":"جديد"}},
{l:"c-band",p:"sky",ts:"poster",m:"blur",dur:3,asp:"16:9",name:"شريط عريض · سماوي",ar:"شريط لون عريض والعنوان جواه",v:{"t1":"أدوات في مكان واحد","t2":"استوديو صغير في جيبك","t3":"٢٠٢٦"}},
{l:"c-band",p:"forest",ts:"mega",m:"slide",dur:3,asp:"16:9",name:"شريط عريض · غابة",ar:"شريط لون عريض والعنوان جواه",v:{"t1":"فكرة","t2":"كل اللي محتاجه في متصفحك","t3":"مجانًا"}},
{l:"c-band",p:"slate",ts:"mega",m:"pop",dur:4,asp:"16:9",name:"شريط عريض · أردوازي",ar:"شريط لون عريض والعنوان جواه",v:{"t1":"الحلقة الأولى","t2":"كل اللي محتاجه في متصفحك","t3":"٢٠٢٦"}},
{l:"c-band",p:"cobalt",ts:"poster",m:"snap",dur:6,asp:"16:9",name:"شريط عريض · كوبالت",ar:"شريط لون عريض والعنوان جواه",v:{"t1":"من غير حساب","t2":"استوديو صغير في جيبك","t3":"ورشة"}},
{l:"c-band",p:"mono",ts:"compact",m:"fade",dur:6,asp:"16:9",name:"شريط عريض · أبيض وأسود",ar:"شريط لون عريض والعنوان جواه",v:{"t1":"ابدأ من هنا","t2":"استوديو صغير في جيبك","t3":"ابدأ"}},
{l:"c-band",p:"electric",ts:"editorial",m:"blur",dur:4,asp:"16:9",name:"شريط عريض · كهربي",ar:"شريط لون عريض والعنوان جواه",v:{"t1":"فكرة","t2":"أدوات الصور والفيديو","t3":"مجانًا"}},
{l:"c-band",p:"charcoal",ts:"mega",m:"wipe",dur:6,asp:"16:9",name:"شريط عريض · فحمي",ar:"شريط لون عريض والعنوان جواه",v:{"t1":"الحلقة الأولى","t2":"مشروع جديد","t3":"٢٠٢٦"}},
{l:"c-band",p:"plum",ts:"mega",m:"slide",dur:5,asp:"16:9",name:"شريط عريض · برقوقي",ar:"شريط لون عريض والعنوان جواه",v:{"t1":"ورشة","t2":"بدون تسجيل ولا فلوس","t3":"جديد"}},
{l:"c-band",p:"teal",ts:"compact",m:"rise",dur:6,asp:"16:9",name:"شريط عريض · فيروزي",ar:"شريط لون عريض والعنوان جواه",v:{"t1":"شغل نضيف","t2":"كل اللي محتاجه في متصفحك","t3":"مجانًا"}},
{l:"c-band",p:"midnight",ts:"poster",m:"fade",dur:6,asp:"16:9",name:"شريط عريض · ليلي",ar:"شريط لون عريض والعنوان جواه",v:{"t1":"من غير حساب","t2":"مشروع جديد","t3":"٢٠٢٦"}},
{l:"c-band",p:"aubergine",ts:"editorial",m:"rise",dur:5,asp:"16:9",name:"شريط عريض · باذنجاني",ar:"شريط لون عريض والعنوان جواه",v:{"t1":"أدوات في مكان واحد","t2":"بدون تسجيل ولا فلوس","t3":"ورشة"}},
{l:"c-rings",p:"teal",ts:"mega",m:"zoom",dur:5,asp:"16:9",name:"حلقات · فيروزي",ar:"حلقات بتتوسّع حوالين الاسم",v:{"t1":"أدوات في مكان واحد","t2":"كل اللي محتاجه في متصفحك"}},
{l:"c-rings",p:"midnight",ts:"compact",m:"rise",dur:5,asp:"16:9",name:"حلقات · ليلي",ar:"حلقات بتتوسّع حوالين الاسم",v:{"t1":"ابدأ من هنا","t2":"أدوات الصور والفيديو"}},
{l:"c-rings",p:"aubergine",ts:"editorial",m:"fade",dur:6,asp:"16:9",name:"حلقات · باذنجاني",ar:"حلقات بتتوسّع حوالين الاسم",v:{"t1":"ابدأ من هنا","t2":"مشروع جديد"}},
{l:"c-rings",p:"rose",ts:"poster",m:"blur",dur:6,asp:"16:9",name:"حلقات · وردي غامق",ar:"حلقات بتتوسّع حوالين الاسم",v:{"t1":"ورشة","t2":"كل اللي محتاجه في متصفحك"}},
{l:"c-rings",p:"ink",ts:"mega",m:"rise",dur:5,asp:"16:9",name:"حلقات · حبري",ar:"حلقات بتتوسّع حوالين الاسم",v:{"t1":"ورشة","t2":"بدون تسجيل ولا فلوس"}},
{l:"c-rings",p:"paper",ts:"mega",m:"wipe",dur:3,asp:"16:9",name:"حلقات · ورقي",ar:"حلقات بتتوسّع حوالين الاسم",v:{"t1":"الحلقة الأولى","t2":"استوديو صغير في جيبك"}},
{l:"c-rings",p:"graphite",ts:"compact",m:"snap",dur:4,asp:"16:9",name:"حلقات · جرافيت",ar:"حلقات بتتوسّع حوالين الاسم",v:{"t1":"أدوات في مكان واحد","t2":"كل اللي محتاجه في متصفحك"}},
{l:"c-rings",p:"rust",ts:"editorial",m:"zoom",dur:4,asp:"16:9",name:"حلقات · صدئي",ar:"حلقات بتتوسّع حوالين الاسم",v:{"t1":"من غير حساب","t2":"استوديو صغير في جيبك"}},
{l:"c-rings",p:"clay",ts:"compact",m:"wipe",dur:5,asp:"16:9",name:"حلقات · طيني",ar:"حلقات بتتوسّع حوالين الاسم",v:{"t1":"ابدأ من هنا","t2":"استوديو صغير في جيبك"}},
{l:"c-rings",p:"navy",ts:"mega",m:"pop",dur:4,asp:"16:9",name:"حلقات · كحلي",ar:"حلقات بتتوسّع حوالين الاسم",v:{"t1":"ورشة","t2":"كل اللي محتاجه في متصفحك"}},
{l:"c-rings",p:"wine",ts:"compact",m:"fade",dur:6,asp:"16:9",name:"حلقات · نبيتي",ar:"حلقات بتتوسّع حوالين الاسم",v:{"t1":"أدوات في مكان واحد","t2":"كل اللي محتاجه في متصفحك"}},
{l:"c-rings",p:"blush",ts:"mega",m:"pop",dur:5,asp:"16:9",name:"حلقات · وردي",ar:"حلقات بتتوسّع حوالين الاسم",v:{"t1":"الحلقة الأولى","t2":"كل اللي محتاجه في متصفحك"}},
{l:"c-rings",p:"snow",ts:"editorial",m:"pop",dur:6,asp:"16:9",name:"حلقات · ثلجي",ar:"حلقات بتتوسّع حوالين الاسم",v:{"t1":"فكرة","t2":"بدون تسجيل ولا فلوس"}},
{l:"c-rings",p:"ivory",ts:"mega",m:"slide",dur:3,asp:"16:9",name:"حلقات · عاجي",ar:"حلقات بتتوسّع حوالين الاسم",v:{"t1":"ورشة","t2":"استوديو صغير في جيبك"}},
{l:"c-rings",p:"sand",ts:"editorial",m:"slide",dur:5,asp:"16:9",name:"حلقات · رملي",ar:"حلقات بتتوسّع حوالين الاسم",v:{"t1":"الحلقة الأولى","t2":"بدون تسجيل ولا فلوس"}},
{l:"c-rings",p:"cream",ts:"poster",m:"snap",dur:5,asp:"16:9",name:"حلقات · كريمي",ar:"حلقات بتتوسّع حوالين الاسم",v:{"t1":"أدوات في مكان واحد","t2":"أدوات الصور والفيديو"}},
{l:"c-rings",p:"mint",ts:"compact",m:"rise",dur:4,asp:"16:9",name:"حلقات · نعناعي",ar:"حلقات بتتوسّع حوالين الاسم",v:{"t1":"أدوات في مكان واحد","t2":"استوديو صغير في جيبك"}},
{l:"c-rings",p:"ocean",ts:"poster",m:"fade",dur:3,asp:"16:9",name:"حلقات · محيطي",ar:"حلقات بتتوسّع حوالين الاسم",v:{"t1":"الحلقة الأولى","t2":"كل اللي محتاجه في متصفحك"}},
{l:"c-rings",p:"forest",ts:"compact",m:"fade",dur:3,asp:"16:9",name:"حلقات · غابة",ar:"حلقات بتتوسّع حوالين الاسم",v:{"t1":"ابدأ من هنا","t2":"كل اللي محتاجه في متصفحك"}},
{l:"c-dots",p:"slate",ts:"mega",m:"zoom",dur:4,asp:"16:9",name:"حقل نقط · أردوازي",ar:"نقط بتلمع ورا العنوان",v:{"t1":"ورشة","t2":"كل اللي محتاجه في متصفحك"}},
{l:"c-dots",p:"cobalt",ts:"poster",m:"pop",dur:4,asp:"16:9",name:"حقل نقط · كوبالت",ar:"نقط بتلمع ورا العنوان",v:{"t1":"شغل نضيف","t2":"بدون تسجيل ولا فلوس"}},
{l:"c-dots",p:"mono",ts:"poster",m:"pop",dur:5,asp:"16:9",name:"حقل نقط · أبيض وأسود",ar:"نقط بتلمع ورا العنوان",v:{"t1":"كل حاجة مجانًا","t2":"استوديو صغير في جيبك"}},
{l:"c-dots",p:"electric",ts:"poster",m:"rise",dur:4,asp:"16:9",name:"حقل نقط · كهربي",ar:"نقط بتلمع ورا العنوان",v:{"t1":"ابدأ من هنا","t2":"مشروع جديد"}},
{l:"c-dots",p:"charcoal",ts:"compact",m:"snap",dur:3,asp:"16:9",name:"حقل نقط · فحمي",ar:"نقط بتلمع ورا العنوان",v:{"t1":"فكرة","t2":"استوديو صغير في جيبك"}},
{l:"c-dots",p:"plum",ts:"mega",m:"fade",dur:5,asp:"16:9",name:"حقل نقط · برقوقي",ar:"نقط بتلمع ورا العنوان",v:{"t1":"أدوات في مكان واحد","t2":"مشروع جديد"}},
{l:"c-dots",p:"ink",ts:"poster",m:"zoom",dur:3,asp:"16:9",name:"حقل نقط · حبري",ar:"نقط بتلمع ورا العنوان",v:{"t1":"الحلقة الأولى","t2":"استوديو صغير في جيبك"}},
{l:"c-dots",p:"paper",ts:"poster",m:"rise",dur:6,asp:"16:9",name:"حقل نقط · ورقي",ar:"نقط بتلمع ورا العنوان",v:{"t1":"فكرة","t2":"كل اللي محتاجه في متصفحك"}},
{l:"c-dots",p:"graphite",ts:"poster",m:"fade",dur:3,asp:"16:9",name:"حقل نقط · جرافيت",ar:"نقط بتلمع ورا العنوان",v:{"t1":"كل حاجة مجانًا","t2":"كل اللي محتاجه في متصفحك"}},
{l:"c-dots",p:"clay",ts:"poster",m:"rise",dur:5,asp:"16:9",name:"حقل نقط · طيني",ar:"نقط بتلمع ورا العنوان",v:{"t1":"من غير حساب","t2":"استوديو صغير في جيبك"}},
{l:"c-dots",p:"grape",ts:"editorial",m:"zoom",dur:6,asp:"16:9",name:"حقل نقط · عنبري",ar:"نقط بتلمع ورا العنوان",v:{"t1":"الحلقة الأولى","t2":"بدون تسجيل ولا فلوس"}},
{l:"c-dots",p:"wine",ts:"compact",m:"snap",dur:5,asp:"16:9",name:"حقل نقط · نبيتي",ar:"نقط بتلمع ورا العنوان",v:{"t1":"كل حاجة مجانًا","t2":"بدون تسجيل ولا فلوس"}},
{l:"c-mirror",p:"navy",ts:"compact",m:"fade",dur:4,asp:"16:9",name:"سطرين متعاكسين · كحلي",ar:"سطر مليان وسطر مفرغ تحته",v:{"t1":"الحلقة الأولى","t2":"بدون تسجيل ولا فلوس"}},
{l:"c-mirror",p:"wine",ts:"compact",m:"snap",dur:3,asp:"16:9",name:"سطرين متعاكسين · نبيتي",ar:"سطر مليان وسطر مفرغ تحته",v:{"t1":"الحلقة الأولى","t2":"مشروع جديد"}},
{l:"c-mirror",p:"blush",ts:"compact",m:"wipe",dur:4,asp:"16:9",name:"سطرين متعاكسين · وردي",ar:"سطر مليان وسطر مفرغ تحته",v:{"t1":"كل حاجة مجانًا","t2":"كل اللي محتاجه في متصفحك"}},
{l:"c-mirror",p:"snow",ts:"compact",m:"zoom",dur:5,asp:"16:9",name:"سطرين متعاكسين · ثلجي",ar:"سطر مليان وسطر مفرغ تحته",v:{"t1":"أدوات في مكان واحد","t2":"كل اللي محتاجه في متصفحك"}},
{l:"c-mirror",p:"olive",ts:"poster",m:"blur",dur:3,asp:"16:9",name:"سطرين متعاكسين · زيتوني",ar:"سطر مليان وسطر مفرغ تحته",v:{"t1":"الحلقة الأولى","t2":"مشروع جديد"}},
{l:"c-mirror",p:"ivory",ts:"mega",m:"snap",dur:5,asp:"16:9",name:"سطرين متعاكسين · عاجي",ar:"سطر مليان وسطر مفرغ تحته",v:{"t1":"ورشة","t2":"كل اللي محتاجه في متصفحك"}},
{l:"c-mirror",p:"sand",ts:"poster",m:"snap",dur:6,asp:"16:9",name:"سطرين متعاكسين · رملي",ar:"سطر مليان وسطر مفرغ تحته",v:{"t1":"فكرة","t2":"أدوات الصور والفيديو"}},
{l:"c-mirror",p:"cream",ts:"poster",m:"wipe",dur:5,asp:"16:9",name:"سطرين متعاكسين · كريمي",ar:"سطر مليان وسطر مفرغ تحته",v:{"t1":"يلا بينا","t2":"مشروع جديد"}},
{l:"c-mirror",p:"mint",ts:"compact",m:"wipe",dur:4,asp:"16:9",name:"سطرين متعاكسين · نعناعي",ar:"سطر مليان وسطر مفرغ تحته",v:{"t1":"كل حاجة مجانًا","t2":"استوديو صغير في جيبك"}},
{l:"c-mirror",p:"ocean",ts:"compact",m:"zoom",dur:6,asp:"16:9",name:"سطرين متعاكسين · محيطي",ar:"سطر مليان وسطر مفرغ تحته",v:{"t1":"من غير حساب","t2":"مشروع جديد"}},
{l:"c-mirror",p:"sky",ts:"compact",m:"rise",dur:6,asp:"16:9",name:"سطرين متعاكسين · سماوي",ar:"سطر مليان وسطر مفرغ تحته",v:{"t1":"شغل نضيف","t2":"أدوات الصور والفيديو"}},
{l:"c-mirror",p:"forest",ts:"mega",m:"pop",dur:5,asp:"16:9",name:"سطرين متعاكسين · غابة",ar:"سطر مليان وسطر مفرغ تحته",v:{"t1":"ابدأ من هنا","t2":"استوديو صغير في جيبك"}},
{l:"c-mirror",p:"slate",ts:"poster",m:"zoom",dur:6,asp:"16:9",name:"سطرين متعاكسين · أردوازي",ar:"سطر مليان وسطر مفرغ تحته",v:{"t1":"أدوات في مكان واحد","t2":"استوديو صغير في جيبك"}},
{l:"c-mirror",p:"cobalt",ts:"compact",m:"pop",dur:4,asp:"16:9",name:"سطرين متعاكسين · كوبالت",ar:"سطر مليان وسطر مفرغ تحته",v:{"t1":"أدوات في مكان واحد","t2":"كل اللي محتاجه في متصفحك"}},
{l:"c-mirror",p:"mono",ts:"mega",m:"pop",dur:3,asp:"16:9",name:"سطرين متعاكسين · أبيض وأسود",ar:"سطر مليان وسطر مفرغ تحته",v:{"t1":"يلا بينا","t2":"أدوات الصور والفيديو"}},
{l:"c-mirror",p:"electric",ts:"compact",m:"blur",dur:5,asp:"16:9",name:"سطرين متعاكسين · كهربي",ar:"سطر مليان وسطر مفرغ تحته",v:{"t1":"فكرة","t2":"استوديو صغير في جيبك"}},
{l:"c-mirror",p:"charcoal",ts:"poster",m:"snap",dur:3,asp:"16:9",name:"سطرين متعاكسين · فحمي",ar:"سطر مليان وسطر مفرغ تحته",v:{"t1":"الحلقة الأولى","t2":"استوديو صغير في جيبك"}},
{l:"c-mirror",p:"plum",ts:"compact",m:"wipe",dur:4,asp:"16:9",name:"سطرين متعاكسين · برقوقي",ar:"سطر مليان وسطر مفرغ تحته",v:{"t1":"أدوات في مكان واحد","t2":"مشروع جديد"}},
{l:"c-mirror",p:"teal",ts:"compact",m:"wipe",dur:4,asp:"16:9",name:"سطرين متعاكسين · فيروزي",ar:"سطر مليان وسطر مفرغ تحته",v:{"t1":"يلا بينا","t2":"كل اللي محتاجه في متصفحك"}},
{l:"c-mirror",p:"aubergine",ts:"mega",m:"pop",dur:4,asp:"16:9",name:"سطرين متعاكسين · باذنجاني",ar:"سطر مليان وسطر مفرغ تحته",v:{"t1":"أدوات في مكان واحد","t2":"أدوات الصور والفيديو"}},
{l:"c-mirror",p:"rose",ts:"poster",m:"rise",dur:6,asp:"16:9",name:"سطرين متعاكسين · وردي غامق",ar:"سطر مليان وسطر مفرغ تحته",v:{"t1":"أدوات في مكان واحد","t2":"كل اللي محتاجه في متصفحك"}},
{l:"c-corner",p:"aubergine",ts:"editorial",m:"wipe",dur:6,asp:"16:9",name:"أقواس الزوايا · باذنجاني",ar:"إطار بأقواس في الأركان وعنوان تحت",v:{"t1":"ورشة","t3":"جديد","t2":"أدوات الصور والفيديو"}},
{l:"c-corner",p:"ink",ts:"mega",m:"pop",dur:5,asp:"16:9",name:"أقواس الزوايا · حبري",ar:"إطار بأقواس في الأركان وعنوان تحت",v:{"t1":"كل حاجة مجانًا","t3":"جديد","t2":"أدوات الصور والفيديو"}},
{l:"c-corner",p:"paper",ts:"compact",m:"fade",dur:5,asp:"16:9",name:"أقواس الزوايا · ورقي",ar:"إطار بأقواس في الأركان وعنوان تحت",v:{"t1":"يلا بينا","t3":"النسخة الأولى","t2":"أدوات الصور والفيديو"}},
{l:"c-corner",p:"graphite",ts:"poster",m:"fade",dur:6,asp:"16:9",name:"أقواس الزوايا · جرافيت",ar:"إطار بأقواس في الأركان وعنوان تحت",v:{"t1":"من غير حساب","t3":"٢٠٢٦","t2":"كل اللي محتاجه في متصفحك"}},
{l:"c-corner",p:"rust",ts:"mega",m:"snap",dur:3,asp:"16:9",name:"أقواس الزوايا · صدئي",ar:"إطار بأقواس في الأركان وعنوان تحت",v:{"t1":"الحلقة الأولى","t3":"ورشة","t2":"بدون تسجيل ولا فلوس"}},
{l:"c-corner",p:"grape",ts:"mega",m:"rise",dur:5,asp:"16:9",name:"أقواس الزوايا · عنبري",ar:"إطار بأقواس في الأركان وعنوان تحت",v:{"t1":"ابدأ من هنا","t3":"ابدأ","t2":"استوديو صغير في جيبك"}},
{l:"c-corner",p:"navy",ts:"mega",m:"pop",dur:3,asp:"16:9",name:"أقواس الزوايا · كحلي",ar:"إطار بأقواس في الأركان وعنوان تحت",v:{"t1":"من غير حساب","t3":"٢٠٢٦","t2":"أدوات الصور والفيديو"}},
{l:"c-corner",p:"wine",ts:"poster",m:"zoom",dur:4,asp:"16:9",name:"أقواس الزوايا · نبيتي",ar:"إطار بأقواس في الأركان وعنوان تحت",v:{"t1":"من غير حساب","t3":"٢٠٢٦","t2":"استوديو صغير في جيبك"}},
{l:"c-corner",p:"snow",ts:"mega",m:"slide",dur:3,asp:"16:9",name:"أقواس الزوايا · ثلجي",ar:"إطار بأقواس في الأركان وعنوان تحت",v:{"t1":"شغل نضيف","t3":"ابدأ","t2":"بدون تسجيل ولا فلوس"}},
{l:"c-corner",p:"ivory",ts:"poster",m:"pop",dur:4,asp:"16:9",name:"أقواس الزوايا · عاجي",ar:"إطار بأقواس في الأركان وعنوان تحت",v:{"t1":"ورشة","t3":"جديد","t2":"بدون تسجيل ولا فلوس"}},
{l:"c-corner",p:"sand",ts:"compact",m:"slide",dur:5,asp:"16:9",name:"أقواس الزوايا · رملي",ar:"إطار بأقواس في الأركان وعنوان تحت",v:{"t1":"شغل نضيف","t3":"ابدأ","t2":"كل اللي محتاجه في متصفحك"}},
{l:"c-corner",p:"cream",ts:"compact",m:"blur",dur:3,asp:"16:9",name:"أقواس الزوايا · كريمي",ar:"إطار بأقواس في الأركان وعنوان تحت",v:{"t1":"من غير حساب","t3":"ورشة","t2":"بدون تسجيل ولا فلوس"}},
{l:"c-corner",p:"mint",ts:"poster",m:"wipe",dur:5,asp:"16:9",name:"أقواس الزوايا · نعناعي",ar:"إطار بأقواس في الأركان وعنوان تحت",v:{"t1":"كل حاجة مجانًا","t3":"جديد","t2":"أدوات الصور والفيديو"}},
{l:"c-corner",p:"ocean",ts:"compact",m:"fade",dur:6,asp:"16:9",name:"أقواس الزوايا · محيطي",ar:"إطار بأقواس في الأركان وعنوان تحت",v:{"t1":"يلا بينا","t3":"النسخة الأولى","t2":"استوديو صغير في جيبك"}},
{l:"c-corner",p:"sky",ts:"mega",m:"snap",dur:4,asp:"16:9",name:"أقواس الزوايا · سماوي",ar:"إطار بأقواس في الأركان وعنوان تحت",v:{"t1":"فكرة","t3":"مجانًا","t2":"أدوات الصور والفيديو"}},
{l:"c-corner",p:"forest",ts:"compact",m:"blur",dur:4,asp:"16:9",name:"أقواس الزوايا · غابة",ar:"إطار بأقواس في الأركان وعنوان تحت",v:{"t1":"كل حاجة مجانًا","t3":"جديد","t2":"بدون تسجيل ولا فلوس"}},
{l:"c-corner",p:"slate",ts:"poster",m:"zoom",dur:3,asp:"16:9",name:"أقواس الزوايا · أردوازي",ar:"إطار بأقواس في الأركان وعنوان تحت",v:{"t1":"ابدأ من هنا","t3":"مجانًا","t2":"أدوات الصور والفيديو"}},
{l:"c-chip",p:"electric",ts:"compact",m:"wipe",dur:5,asp:"16:9",name:"شيب صغير · كهربي",ar:"لافتة صغيرة فوق عنوان بخط تحته",v:{"t3":"خطوة ١","t1":"تظبيط الصوت","t2":"بجودة عالية"}},
{l:"c-chip",p:"snow",ts:"editorial",m:"wipe",dur:3,asp:"16:9",name:"شيب صغير · ثلجي",ar:"لافتة صغيرة فوق عنوان بخط تحته",v:{"t3":"خطوة ١","t1":"تظبيط الصوت","t2":"بجودة عالية"}},
{l:"c-split",p:"wine",ts:"poster",m:"wipe",dur:3,asp:"16:9",name:"نصين متقابلين · نبيتي",ar:"نص ملون على اليمين وقايمة على الشمال",v:{"t1":"قص ودمج","t2":"من غير برامج ولا حساب","t4":"القص · الدمج · الكروما · التصدير"}},
{l:"c-split",p:"blush",ts:"poster",m:"pop",dur:6,asp:"16:9",name:"نصين متقابلين · وردي",ar:"نص ملون على اليمين وقايمة على الشمال",v:{"t1":"مسح الخلفية","t2":"مجانًا بالكامل","t4":"رفع · تلوين · تصدير · مشاركة"}},
{l:"c-split",p:"snow",ts:"editorial",m:"fade",dur:3,asp:"16:9",name:"نصين متقابلين · ثلجي",ar:"نص ملون على اليمين وقايمة على الشمال",v:{"t1":"المونتاج","t2":"بسرعة وبساطة","t4":"الصور · الفيديو · الصوت · النص"}},
{l:"c-split",p:"olive",ts:"mega",m:"zoom",dur:5,asp:"16:9",name:"نصين متقابلين · زيتوني",ar:"نص ملون على اليمين وقايمة على الشمال",v:{"t1":"توليد الفيديو","t2":"مجانًا بالكامل","t4":"القص · الدمج · الكروما · التصدير"}},
{l:"c-split",p:"ivory",ts:"mega",m:"snap",dur:6,asp:"16:9",name:"نصين متقابلين · عاجي",ar:"نص ملون على اليمين وقايمة على الشمال",v:{"t1":"مسح الخلفية","t2":"مجانًا بالكامل","t4":"القص · الدمج · الكروما · التصدير"}},
{l:"c-split",p:"sand",ts:"mega",m:"pop",dur:3,asp:"16:9",name:"نصين متقابلين · رملي",ar:"نص ملون على اليمين وقايمة على الشمال",v:{"t1":"قص ودمج","t2":"من غير برامج ولا حساب","t4":"الصور · الفيديو · الصوت · النص"}},
{l:"c-split",p:"cream",ts:"poster",m:"pop",dur:5,asp:"16:9",name:"نصين متقابلين · كريمي",ar:"نص ملون على اليمين وقايمة على الشمال",v:{"t1":"تصدير سريع","t2":"من غير برامج ولا حساب","t4":"رفع · تلوين · تصدير · مشاركة"}},
{l:"c-split",p:"mint",ts:"mega",m:"rise",dur:5,asp:"16:9",name:"نصين متقابلين · نعناعي",ar:"نص ملون على اليمين وقايمة على الشمال",v:{"t1":"مسح الخلفية","t2":"مجانًا بالكامل","t4":"رفع · تلوين · تصدير · مشاركة"}},
{l:"c-split",p:"ocean",ts:"poster",m:"wipe",dur:6,asp:"16:9",name:"نصين متقابلين · محيطي",ar:"نص ملون على اليمين وقايمة على الشمال",v:{"t1":"رفع الجودة","t2":"بسرعة وبساطة","t4":"رفع · تلوين · تصدير · مشاركة"}},
{l:"c-split",p:"sky",ts:"poster",m:"zoom",dur:3,asp:"16:9",name:"نصين متقابلين · سماوي",ar:"نص ملون على اليمين وقايمة على الشمال",v:{"t1":"كروما كي","t2":"في المتصفح على طول","t4":"القص · الدمج · الكروما · التصدير"}},
{l:"c-split",p:"forest",ts:"compact",m:"rise",dur:5,asp:"16:9",name:"نصين متقابلين · غابة",ar:"نص ملون على اليمين وقايمة على الشمال",v:{"t1":"مسح الخلفية","t2":"مجانًا بالكامل","t4":"رفع · تلوين · تصدير · مشاركة"}},
{l:"c-split",p:"slate",ts:"compact",m:"blur",dur:4,asp:"16:9",name:"نصين متقابلين · أردوازي",ar:"نص ملون على اليمين وقايمة على الشمال",v:{"t1":"كروما كي","t2":"في المتصفح على طول","t4":"رفع · تلوين · تصدير · مشاركة"}},
{l:"c-split",p:"cobalt",ts:"compact",m:"blur",dur:6,asp:"16:9",name:"نصين متقابلين · كوبالت",ar:"نص ملون على اليمين وقايمة على الشمال",v:{"t1":"المونتاج","t2":"بسرعة وبساطة","t4":"رفع · تلوين · تصدير · مشاركة"}},
{l:"c-split",p:"mono",ts:"mega",m:"rise",dur:5,asp:"16:9",name:"نصين متقابلين · أبيض وأسود",ar:"نص ملون على اليمين وقايمة على الشمال",v:{"t1":"تصدير سريع","t2":"من غير برامج ولا حساب","t4":"رفع · تلوين · تصدير · مشاركة"}},
{l:"c-split",p:"electric",ts:"mega",m:"blur",dur:6,asp:"16:9",name:"نصين متقابلين · كهربي",ar:"نص ملون على اليمين وقايمة على الشمال",v:{"t1":"المونتاج","t2":"بسرعة وبساطة","t4":"القص · الدمج · الكروما · التصدير"}},
{l:"c-split",p:"charcoal",ts:"editorial",m:"wipe",dur:4,asp:"16:9",name:"نصين متقابلين · فحمي",ar:"نص ملون على اليمين وقايمة على الشمال",v:{"t1":"رفع الجودة","t2":"بسرعة وبساطة","t4":"الصور · الفيديو · الصوت · النص"}},
{l:"c-split",p:"plum",ts:"compact",m:"snap",dur:5,asp:"16:9",name:"نصين متقابلين · برقوقي",ar:"نص ملون على اليمين وقايمة على الشمال",v:{"t1":"تصدير سريع","t2":"من غير برامج ولا حساب","t4":"القص · الدمج · الكروما · التصدير"}},
{l:"c-split",p:"teal",ts:"editorial",m:"rise",dur:3,asp:"16:9",name:"نصين متقابلين · فيروزي",ar:"نص ملون على اليمين وقايمة على الشمال",v:{"t1":"المونتاج","t2":"بسرعة وبساطة","t4":"الصور · الفيديو · الصوت · النص"}},
{l:"c-split",p:"midnight",ts:"poster",m:"slide",dur:3,asp:"16:9",name:"نصين متقابلين · ليلي",ar:"نص ملون على اليمين وقايمة على الشمال",v:{"t1":"رفع الجودة","t2":"بسرعة وبساطة","t4":"القص · الدمج · الكروما · التصدير"}},
{l:"c-split",p:"aubergine",ts:"compact",m:"snap",dur:4,asp:"16:9",name:"نصين متقابلين · باذنجاني",ar:"نص ملون على اليمين وقايمة على الشمال",v:{"t1":"المونتاج","t2":"بسرعة وبساطة","t4":"رفع · تلوين · تصدير · مشاركة"}},
{l:"c-split",p:"rose",ts:"compact",m:"snap",dur:6,asp:"16:9",name:"نصين متقابلين · وردي غامق",ar:"نص ملون على اليمين وقايمة على الشمال",v:{"t1":"قص ودمج","t2":"من غير برامج ولا حساب","t4":"رفع · تلوين · تصدير · مشاركة"}},
{l:"c-split",p:"ink",ts:"mega",m:"zoom",dur:3,asp:"16:9",name:"نصين متقابلين · حبري",ar:"نص ملون على اليمين وقايمة على الشمال",v:{"t1":"المونتاج","t2":"بسرعة وبساطة","t4":"الصور · الفيديو · الصوت · النص"}},
{l:"c-diag",p:"aubergine",ts:"mega",m:"pop",dur:5,asp:"16:9",name:"قصّة مايلة · باذنجاني",ar:"قص مايل بين لونين والعنوان فوق",v:{"t1":"قوالب جاهزة","t2":"في المتصفح على طول"}},
{l:"c-diag",p:"rose",ts:"mega",m:"wipe",dur:6,asp:"16:9",name:"قصّة مايلة · وردي غامق",ar:"قص مايل بين لونين والعنوان فوق",v:{"t1":"قص ودمج","t2":"من غير برامج ولا حساب"}},
{l:"c-diag",p:"ink",ts:"compact",m:"snap",dur:5,asp:"16:9",name:"قصّة مايلة · حبري",ar:"قص مايل بين لونين والعنوان فوق",v:{"t1":"تظبيط الصوت","t2":"بجودة عالية"}},
{l:"c-diag",p:"paper",ts:"compact",m:"pop",dur:6,asp:"16:9",name:"قصّة مايلة · ورقي",ar:"قص مايل بين لونين والعنوان فوق",v:{"t1":"كروما كي","t2":"في المتصفح على طول"}},
{l:"c-diag",p:"graphite",ts:"mega",m:"snap",dur:3,asp:"16:9",name:"قصّة مايلة · جرافيت",ar:"قص مايل بين لونين والعنوان فوق",v:{"t1":"قوالب جاهزة","t2":"في المتصفح على طول"}},
{l:"c-diag",p:"rust",ts:"poster",m:"snap",dur:6,asp:"16:9",name:"قصّة مايلة · صدئي",ar:"قص مايل بين لونين والعنوان فوق",v:{"t1":"كروما كي","t2":"في المتصفح على طول"}},
{l:"c-diag",p:"clay",ts:"poster",m:"slide",dur:5,asp:"16:9",name:"قصّة مايلة · طيني",ar:"قص مايل بين لونين والعنوان فوق",v:{"t1":"كروما كي","t2":"في المتصفح على طول"}},
{l:"c-diag",p:"grape",ts:"compact",m:"zoom",dur:4,asp:"16:9",name:"قصّة مايلة · عنبري",ar:"قص مايل بين لونين والعنوان فوق",v:{"t1":"تظبيط الصوت","t2":"بجودة عالية"}},
{l:"c-diag",p:"navy",ts:"editorial",m:"pop",dur:5,asp:"16:9",name:"قصّة مايلة · كحلي",ar:"قص مايل بين لونين والعنوان فوق",v:{"t1":"مسح الخلفية","t2":"مجانًا بالكامل"}},
{l:"c-diag",p:"wine",ts:"editorial",m:"rise",dur:4,asp:"16:9",name:"قصّة مايلة · نبيتي",ar:"قص مايل بين لونين والعنوان فوق",v:{"t1":"مسح الخلفية","t2":"مجانًا بالكامل"}},
{l:"c-diag",p:"blush",ts:"poster",m:"fade",dur:5,asp:"16:9",name:"قصّة مايلة · وردي",ar:"قص مايل بين لونين والعنوان فوق",v:{"t1":"مسح الخلفية","t2":"مجانًا بالكامل"}},
{l:"c-diag",p:"snow",ts:"compact",m:"blur",dur:5,asp:"16:9",name:"قصّة مايلة · ثلجي",ar:"قص مايل بين لونين والعنوان فوق",v:{"t1":"تظبيط الصوت","t2":"بجودة عالية"}},
{l:"c-diag",p:"olive",ts:"editorial",m:"zoom",dur:4,asp:"16:9",name:"قصّة مايلة · زيتوني",ar:"قص مايل بين لونين والعنوان فوق",v:{"t1":"الفلاتر","t2":"بجودة عالية"}},
{l:"c-diag",p:"ivory",ts:"poster",m:"wipe",dur:5,asp:"16:9",name:"قصّة مايلة · عاجي",ar:"قص مايل بين لونين والعنوان فوق",v:{"t1":"تظبيط الصوت","t2":"بجودة عالية"}},
{l:"c-diag",p:"sand",ts:"poster",m:"wipe",dur:4,asp:"16:9",name:"قصّة مايلة · رملي",ar:"قص مايل بين لونين والعنوان فوق",v:{"t1":"قص ودمج","t2":"من غير برامج ولا حساب"}},
{l:"c-diag",p:"cream",ts:"poster",m:"zoom",dur:3,asp:"16:9",name:"قصّة مايلة · كريمي",ar:"قص مايل بين لونين والعنوان فوق",v:{"t1":"كروما كي","t2":"في المتصفح على طول"}},
{l:"c-diag",p:"mint",ts:"poster",m:"rise",dur:5,asp:"16:9",name:"قصّة مايلة · نعناعي",ar:"قص مايل بين لونين والعنوان فوق",v:{"t1":"مسح الخلفية","t2":"مجانًا بالكامل"}},
{l:"c-diag",p:"ocean",ts:"poster",m:"blur",dur:4,asp:"16:9",name:"قصّة مايلة · محيطي",ar:"قص مايل بين لونين والعنوان فوق",v:{"t1":"الفلاتر","t2":"بجودة عالية"}},
{l:"c-diag",p:"sky",ts:"editorial",m:"snap",dur:3,asp:"16:9",name:"قصّة مايلة · سماوي",ar:"قص مايل بين لونين والعنوان فوق",v:{"t1":"تصدير سريع","t2":"من غير برامج ولا حساب"}},
{l:"c-diag",p:"forest",ts:"mega",m:"zoom",dur:6,asp:"16:9",name:"قصّة مايلة · غابة",ar:"قص مايل بين لونين والعنوان فوق",v:{"t1":"تظبيط الصوت","t2":"بجودة عالية"}},
{l:"c-diag",p:"slate",ts:"poster",m:"snap",dur:3,asp:"16:9",name:"قصّة مايلة · أردوازي",ar:"قص مايل بين لونين والعنوان فوق",v:{"t1":"تصدير سريع","t2":"من غير برامج ولا حساب"}},
{l:"c-diag",p:"cobalt",ts:"poster",m:"blur",dur:6,asp:"16:9",name:"قصّة مايلة · كوبالت",ar:"قص مايل بين لونين والعنوان فوق",v:{"t1":"قوالب جاهزة","t2":"في المتصفح على طول"}},
{l:"c-numtitle",p:"forest",ts:"mega",m:"rise",dur:4,asp:"16:9",name:"رقم وعنوان · غابة",ar:"رقم كبير على جنب والعنوان جانبه",v:{"t6":"2","t1":"الفلاتر","t2":"بجودة عالية"}},
{l:"c-numtitle",p:"cobalt",ts:"compact",m:"rise",dur:6,asp:"16:9",name:"رقم وعنوان · كوبالت",ar:"رقم كبير على جنب والعنوان جانبه",v:{"t6":"3","t1":"رفع الجودة","t2":"بسرعة وبساطة"}},
{l:"c-numtitle",p:"mono",ts:"poster",m:"blur",dur:6,asp:"16:9",name:"رقم وعنوان · أبيض وأسود",ar:"رقم كبير على جنب والعنوان جانبه",v:{"t6":"3","t1":"مسح الخلفية","t2":"مجانًا بالكامل"}},
{l:"c-numtitle",p:"electric",ts:"editorial",m:"snap",dur:5,asp:"16:9",name:"رقم وعنوان · كهربي",ar:"رقم كبير على جنب والعنوان جانبه",v:{"t6":"2","t1":"كروما كي","t2":"في المتصفح على طول"}},
{l:"c-numtitle",p:"teal",ts:"mega",m:"snap",dur:5,asp:"16:9",name:"رقم وعنوان · فيروزي",ar:"رقم كبير على جنب والعنوان جانبه",v:{"t6":"2","t1":"كروما كي","t2":"في المتصفح على طول"}},
{l:"c-numtitle",p:"ink",ts:"poster",m:"wipe",dur:6,asp:"16:9",name:"رقم وعنوان · حبري",ar:"رقم كبير على جنب والعنوان جانبه",v:{"t6":"3","t1":"رفع الجودة","t2":"بسرعة وبساطة"}},
{l:"c-numtitle",p:"snow",ts:"compact",m:"fade",dur:6,asp:"16:9",name:"رقم وعنوان · ثلجي",ar:"رقم كبير على جنب والعنوان جانبه",v:{"t6":"3","t1":"رفع الجودة","t2":"بسرعة وبساطة"}},
{l:"c-vbar",p:"olive",ts:"compact",m:"rise",dur:6,asp:"16:9",name:"عمود جانبي · زيتوني",ar:"عمود لون على يمين العنوان",v:{"t1":"رفع الجودة","t2":"بسرعة وبساطة","t3":"خطوة ١"}},
{l:"c-vbar",p:"ivory",ts:"mega",m:"fade",dur:6,asp:"16:9",name:"عمود جانبي · عاجي",ar:"عمود لون على يمين العنوان",v:{"t1":"قص ودمج","t2":"من غير برامج ولا حساب","t3":"ملاحظة"}},
{l:"c-vbar",p:"sand",ts:"mega",m:"rise",dur:3,asp:"16:9",name:"عمود جانبي · رملي",ar:"عمود لون على يمين العنوان",v:{"t1":"تظبيط الصوت","t2":"بجودة عالية","t3":"الدرس الأول"}},
{l:"c-vbar",p:"cream",ts:"mega",m:"slide",dur:5,asp:"16:9",name:"عمود جانبي · كريمي",ar:"عمود لون على يمين العنوان",v:{"t1":"توليد الفيديو","t2":"مجانًا بالكامل","t3":"مهم"}},
{l:"c-vbar",p:"mint",ts:"compact",m:"blur",dur:6,asp:"16:9",name:"عمود جانبي · نعناعي",ar:"عمود لون على يمين العنوان",v:{"t1":"مسح الخلفية","t2":"مجانًا بالكامل","t3":"مهم"}},
{l:"c-vbar",p:"ocean",ts:"mega",m:"slide",dur:5,asp:"16:9",name:"عمود جانبي · محيطي",ar:"عمود لون على يمين العنوان",v:{"t1":"تصدير سريع","t2":"من غير برامج ولا حساب","t3":"ملاحظة"}},
{l:"c-vbar",p:"sky",ts:"compact",m:"wipe",dur:5,asp:"16:9",name:"عمود جانبي · سماوي",ar:"عمود لون على يمين العنوان",v:{"t1":"تصدير سريع","t2":"من غير برامج ولا حساب","t3":"ملاحظة"}},
{l:"c-vbar",p:"forest",ts:"editorial",m:"blur",dur:4,asp:"16:9",name:"عمود جانبي · غابة",ar:"عمود لون على يمين العنوان",v:{"t1":"مسح الخلفية","t2":"مجانًا بالكامل","t3":"مهم"}},
{l:"c-vbar",p:"slate",ts:"poster",m:"zoom",dur:3,asp:"16:9",name:"عمود جانبي · أردوازي",ar:"عمود لون على يمين العنوان",v:{"t1":"توليد الفيديو","t2":"مجانًا بالكامل","t3":"مهم"}},
{l:"c-vbar",p:"cobalt",ts:"compact",m:"fade",dur:6,asp:"16:9",name:"عمود جانبي · كوبالت",ar:"عمود لون على يمين العنوان",v:{"t1":"تظبيط الصوت","t2":"بجودة عالية","t3":"الدرس الأول"}},
{l:"c-vbar",p:"mono",ts:"mega",m:"slide",dur:4,asp:"16:9",name:"عمود جانبي · أبيض وأسود",ar:"عمود لون على يمين العنوان",v:{"t1":"تصدير سريع","t2":"من غير برامج ولا حساب","t3":"ملاحظة"}},
{l:"c-vbar",p:"charcoal",ts:"poster",m:"fade",dur:5,asp:"16:9",name:"عمود جانبي · فحمي",ar:"عمود لون على يمين العنوان",v:{"t1":"تصدير سريع","t2":"من غير برامج ولا حساب","t3":"ملاحظة"}},
{l:"c-vbar",p:"plum",ts:"editorial",m:"rise",dur:4,asp:"16:9",name:"عمود جانبي · برقوقي",ar:"عمود لون على يمين العنوان",v:{"t1":"تصدير سريع","t2":"من غير برامج ولا حساب","t3":"ملاحظة"}},
{l:"c-vbar",p:"midnight",ts:"compact",m:"pop",dur:4,asp:"16:9",name:"عمود جانبي · ليلي",ar:"عمود لون على يمين العنوان",v:{"t1":"توليد الفيديو","t2":"مجانًا بالكامل","t3":"مهم"}},
{l:"c-vbar",p:"rose",ts:"compact",m:"pop",dur:5,asp:"16:9",name:"عمود جانبي · وردي غامق",ar:"عمود لون على يمين العنوان",v:{"t1":"قوالب جاهزة","t2":"في المتصفح على طول","t3":"الفكرة"}},
{l:"c-vbar",p:"ink",ts:"editorial",m:"slide",dur:4,asp:"16:9",name:"عمود جانبي · حبري",ar:"عمود لون على يمين العنوان",v:{"t1":"مسح الخلفية","t2":"مجانًا بالكامل","t3":"مهم"}},
{l:"c-vbar",p:"paper",ts:"editorial",m:"zoom",dur:3,asp:"16:9",name:"عمود جانبي · ورقي",ar:"عمود لون على يمين العنوان",v:{"t1":"كروما كي","t2":"في المتصفح على طول","t3":"الفكرة"}},
{l:"c-glowtitle",p:"rose",ts:"editorial",m:"wipe",dur:4,asp:"16:9",name:"هالة · وردي غامق",ar:"عنوان كبير بهالة لون وراه",v:{"t1":"كروما كي","t2":"في المتصفح على طول"}},
{l:"c-glowtitle",p:"ink",ts:"poster",m:"blur",dur:4,asp:"16:9",name:"هالة · حبري",ar:"عنوان كبير بهالة لون وراه",v:{"t1":"توليد الفيديو","t2":"مجانًا بالكامل"}},
{l:"c-glowtitle",p:"paper",ts:"mega",m:"slide",dur:6,asp:"16:9",name:"هالة · ورقي",ar:"عنوان كبير بهالة لون وراه",v:{"t1":"مسح الخلفية","t2":"مجانًا بالكامل"}},
{l:"c-glowtitle",p:"graphite",ts:"poster",m:"slide",dur:5,asp:"16:9",name:"هالة · جرافيت",ar:"عنوان كبير بهالة لون وراه",v:{"t1":"رفع الجودة","t2":"بسرعة وبساطة"}},
{l:"c-glowtitle",p:"rust",ts:"mega",m:"blur",dur:5,asp:"16:9",name:"هالة · صدئي",ar:"عنوان كبير بهالة لون وراه",v:{"t1":"قوالب جاهزة","t2":"في المتصفح على طول"}},
{l:"c-glowtitle",p:"clay",ts:"editorial",m:"zoom",dur:5,asp:"16:9",name:"هالة · طيني",ar:"عنوان كبير بهالة لون وراه",v:{"t1":"مسح الخلفية","t2":"مجانًا بالكامل"}},
{l:"c-glowtitle",p:"grape",ts:"mega",m:"snap",dur:4,asp:"16:9",name:"هالة · عنبري",ar:"عنوان كبير بهالة لون وراه",v:{"t1":"تصدير سريع","t2":"من غير برامج ولا حساب"}},
{l:"c-glowtitle",p:"wine",ts:"poster",m:"slide",dur:3,asp:"16:9",name:"هالة · نبيتي",ar:"عنوان كبير بهالة لون وراه",v:{"t1":"الفلاتر","t2":"بجودة عالية"}},
{l:"c-glowtitle",p:"blush",ts:"mega",m:"pop",dur:4,asp:"16:9",name:"هالة · وردي",ar:"عنوان كبير بهالة لون وراه",v:{"t1":"رفع الجودة","t2":"بسرعة وبساطة"}},
{l:"c-glowtitle",p:"snow",ts:"compact",m:"fade",dur:4,asp:"16:9",name:"هالة · ثلجي",ar:"عنوان كبير بهالة لون وراه",v:{"t1":"توليد الفيديو","t2":"مجانًا بالكامل"}},
{l:"c-glowtitle",p:"olive",ts:"compact",m:"zoom",dur:6,asp:"16:9",name:"هالة · زيتوني",ar:"عنوان كبير بهالة لون وراه",v:{"t1":"تظبيط الصوت","t2":"بجودة عالية"}},
{l:"c-glowtitle",p:"ivory",ts:"poster",m:"fade",dur:5,asp:"16:9",name:"هالة · عاجي",ar:"عنوان كبير بهالة لون وراه",v:{"t1":"توليد الفيديو","t2":"مجانًا بالكامل"}},
{l:"c-glowtitle",p:"sand",ts:"mega",m:"snap",dur:6,asp:"16:9",name:"هالة · رملي",ar:"عنوان كبير بهالة لون وراه",v:{"t1":"الفلاتر","t2":"بجودة عالية"}},
{l:"c-glowtitle",p:"cream",ts:"compact",m:"zoom",dur:3,asp:"16:9",name:"هالة · كريمي",ar:"عنوان كبير بهالة لون وراه",v:{"t1":"المونتاج","t2":"بسرعة وبساطة"}},
{l:"c-glowtitle",p:"mint",ts:"mega",m:"snap",dur:6,asp:"16:9",name:"هالة · نعناعي",ar:"عنوان كبير بهالة لون وراه",v:{"t1":"كروما كي","t2":"في المتصفح على طول"}},
{l:"c-glowtitle",p:"ocean",ts:"mega",m:"rise",dur:4,asp:"16:9",name:"هالة · محيطي",ar:"عنوان كبير بهالة لون وراه",v:{"t1":"قوالب جاهزة","t2":"في المتصفح على طول"}},
{l:"c-glowtitle",p:"sky",ts:"mega",m:"pop",dur:6,asp:"16:9",name:"هالة · سماوي",ar:"عنوان كبير بهالة لون وراه",v:{"t1":"قوالب جاهزة","t2":"في المتصفح على طول"}},
{l:"c-glowtitle",p:"forest",ts:"compact",m:"fade",dur:3,asp:"16:9",name:"هالة · غابة",ar:"عنوان كبير بهالة لون وراه",v:{"t1":"الفلاتر","t2":"بجودة عالية"}},
{l:"c-glowtitle",p:"slate",ts:"compact",m:"fade",dur:4,asp:"16:9",name:"هالة · أردوازي",ar:"عنوان كبير بهالة لون وراه",v:{"t1":"تظبيط الصوت","t2":"بجودة عالية"}},
{l:"c-glowtitle",p:"cobalt",ts:"poster",m:"fade",dur:6,asp:"16:9",name:"هالة · كوبالت",ar:"عنوان كبير بهالة لون وراه",v:{"t1":"تصدير سريع","t2":"من غير برامج ولا حساب"}},
{l:"c-glowtitle",p:"mono",ts:"compact",m:"fade",dur:5,asp:"16:9",name:"هالة · أبيض وأسود",ar:"عنوان كبير بهالة لون وراه",v:{"t1":"قص ودمج","t2":"من غير برامج ولا حساب"}},
{l:"c-tape",p:"slate",ts:"editorial",m:"blur",dur:6,asp:"16:9",name:"شرايط مايلة · أردوازي",ar:"شريطين مايلين والعنوان بينهم",v:{"t1":"المونتاج","t2":"بسرعة وبساطة"}},
{l:"c-tape",p:"cobalt",ts:"poster",m:"pop",dur:6,asp:"16:9",name:"شرايط مايلة · كوبالت",ar:"شريطين مايلين والعنوان بينهم",v:{"t1":"رفع الجودة","t2":"بسرعة وبساطة"}},
{l:"c-tape",p:"mono",ts:"poster",m:"blur",dur:5,asp:"16:9",name:"شرايط مايلة · أبيض وأسود",ar:"شريطين مايلين والعنوان بينهم",v:{"t1":"المونتاج","t2":"بسرعة وبساطة"}},
{l:"c-tape",p:"electric",ts:"compact",m:"fade",dur:5,asp:"16:9",name:"شرايط مايلة · كهربي",ar:"شريطين مايلين والعنوان بينهم",v:{"t1":"تصدير سريع","t2":"من غير برامج ولا حساب"}},
{l:"c-tape",p:"charcoal",ts:"mega",m:"pop",dur:5,asp:"16:9",name:"شرايط مايلة · فحمي",ar:"شريطين مايلين والعنوان بينهم",v:{"t1":"قوالب جاهزة","t2":"في المتصفح على طول"}},
{l:"c-tape",p:"plum",ts:"editorial",m:"blur",dur:5,asp:"16:9",name:"شرايط مايلة · برقوقي",ar:"شريطين مايلين والعنوان بينهم",v:{"t1":"مسح الخلفية","t2":"مجانًا بالكامل"}},
{l:"c-tape",p:"teal",ts:"compact",m:"snap",dur:5,asp:"16:9",name:"شرايط مايلة · فيروزي",ar:"شريطين مايلين والعنوان بينهم",v:{"t1":"تصدير سريع","t2":"من غير برامج ولا حساب"}},
{l:"c-tape",p:"midnight",ts:"editorial",m:"snap",dur:5,asp:"16:9",name:"شرايط مايلة · ليلي",ar:"شريطين مايلين والعنوان بينهم",v:{"t1":"قوالب جاهزة","t2":"في المتصفح على طول"}},
{l:"c-tape",p:"aubergine",ts:"poster",m:"zoom",dur:3,asp:"16:9",name:"شرايط مايلة · باذنجاني",ar:"شريطين مايلين والعنوان بينهم",v:{"t1":"الفلاتر","t2":"بجودة عالية"}},
{l:"c-tape",p:"rose",ts:"poster",m:"rise",dur:6,asp:"16:9",name:"شرايط مايلة · وردي غامق",ar:"شريطين مايلين والعنوان بينهم",v:{"t1":"توليد الفيديو","t2":"مجانًا بالكامل"}},
{l:"c-tape",p:"ink",ts:"editorial",m:"rise",dur:3,asp:"16:9",name:"شرايط مايلة · حبري",ar:"شريطين مايلين والعنوان بينهم",v:{"t1":"رفع الجودة","t2":"بسرعة وبساطة"}},
{l:"c-tape",p:"paper",ts:"poster",m:"snap",dur:3,asp:"16:9",name:"شرايط مايلة · ورقي",ar:"شريطين مايلين والعنوان بينهم",v:{"t1":"تظبيط الصوت","t2":"بجودة عالية"}},
{l:"c-tape",p:"graphite",ts:"compact",m:"pop",dur:4,asp:"16:9",name:"شرايط مايلة · جرافيت",ar:"شريطين مايلين والعنوان بينهم",v:{"t1":"تصدير سريع","t2":"من غير برامج ولا حساب"}},
{l:"c-tape",p:"rust",ts:"mega",m:"slide",dur:5,asp:"16:9",name:"شرايط مايلة · صدئي",ar:"شريطين مايلين والعنوان بينهم",v:{"t1":"المونتاج","t2":"بسرعة وبساطة"}},
{l:"c-tape",p:"clay",ts:"compact",m:"snap",dur:6,asp:"16:9",name:"شرايط مايلة · طيني",ar:"شريطين مايلين والعنوان بينهم",v:{"t1":"مسح الخلفية","t2":"مجانًا بالكامل"}},
{l:"c-tape",p:"grape",ts:"poster",m:"rise",dur:4,asp:"16:9",name:"شرايط مايلة · عنبري",ar:"شريطين مايلين والعنوان بينهم",v:{"t1":"الفلاتر","t2":"بجودة عالية"}},
{l:"c-tape",p:"navy",ts:"mega",m:"snap",dur:3,asp:"16:9",name:"شرايط مايلة · كحلي",ar:"شريطين مايلين والعنوان بينهم",v:{"t1":"توليد الفيديو","t2":"مجانًا بالكامل"}},
{l:"c-tape",p:"wine",ts:"compact",m:"slide",dur:3,asp:"16:9",name:"شرايط مايلة · نبيتي",ar:"شريطين مايلين والعنوان بينهم",v:{"t1":"تصدير سريع","t2":"من غير برامج ولا حساب"}},
{l:"c-tape",p:"blush",ts:"poster",m:"rise",dur:5,asp:"16:9",name:"شرايط مايلة · وردي",ar:"شريطين مايلين والعنوان بينهم",v:{"t1":"توليد الفيديو","t2":"مجانًا بالكامل"}},
{l:"c-tape",p:"snow",ts:"editorial",m:"fade",dur:6,asp:"16:9",name:"شرايط مايلة · ثلجي",ar:"شريطين مايلين والعنوان بينهم",v:{"t1":"الفلاتر","t2":"بجودة عالية"}},
{l:"c-tape",p:"olive",ts:"compact",m:"slide",dur:4,asp:"16:9",name:"شرايط مايلة · زيتوني",ar:"شريطين مايلين والعنوان بينهم",v:{"t1":"مسح الخلفية","t2":"مجانًا بالكامل"}},
{l:"c-tape",p:"ivory",ts:"mega",m:"snap",dur:4,asp:"16:9",name:"شرايط مايلة · عاجي",ar:"شريطين مايلين والعنوان بينهم",v:{"t1":"الفلاتر","t2":"بجودة عالية"}},
{l:"c-bigletter",p:"snow",ts:"compact",m:"zoom",dur:5,asp:"16:9",name:"حرف كبير · ثلجي",ar:"أول حرف كخلفية كبيرة والعنوان فوقها",v:{"t1":"قوالب جاهزة","t2":"في المتصفح على طول"}},
{l:"c-bigletter",p:"olive",ts:"editorial",m:"blur",dur:5,asp:"16:9",name:"حرف كبير · زيتوني",ar:"أول حرف كخلفية كبيرة والعنوان فوقها",v:{"t1":"كروما كي","t2":"في المتصفح على طول"}},
{l:"c-bigletter",p:"ivory",ts:"editorial",m:"slide",dur:3,asp:"16:9",name:"حرف كبير · عاجي",ar:"أول حرف كخلفية كبيرة والعنوان فوقها",v:{"t1":"المونتاج","t2":"بسرعة وبساطة"}},
{l:"c-bigletter",p:"sand",ts:"mega",m:"wipe",dur:4,asp:"16:9",name:"حرف كبير · رملي",ar:"أول حرف كخلفية كبيرة والعنوان فوقها",v:{"t1":"قوالب جاهزة","t2":"في المتصفح على طول"}},
{l:"c-bigletter",p:"cream",ts:"compact",m:"pop",dur:6,asp:"16:9",name:"حرف كبير · كريمي",ar:"أول حرف كخلفية كبيرة والعنوان فوقها",v:{"t1":"الفلاتر","t2":"بجودة عالية"}},
{l:"c-bigletter",p:"mint",ts:"mega",m:"rise",dur:5,asp:"16:9",name:"حرف كبير · نعناعي",ar:"أول حرف كخلفية كبيرة والعنوان فوقها",v:{"t1":"قص ودمج","t2":"من غير برامج ولا حساب"}},
{l:"c-bigletter",p:"ocean",ts:"poster",m:"wipe",dur:3,asp:"16:9",name:"حرف كبير · محيطي",ar:"أول حرف كخلفية كبيرة والعنوان فوقها",v:{"t1":"توليد الفيديو","t2":"مجانًا بالكامل"}},
{l:"c-bigletter",p:"sky",ts:"mega",m:"slide",dur:6,asp:"16:9",name:"حرف كبير · سماوي",ar:"أول حرف كخلفية كبيرة والعنوان فوقها",v:{"t1":"توليد الفيديو","t2":"مجانًا بالكامل"}},
{l:"c-bigletter",p:"forest",ts:"compact",m:"blur",dur:4,asp:"16:9",name:"حرف كبير · غابة",ar:"أول حرف كخلفية كبيرة والعنوان فوقها",v:{"t1":"قوالب جاهزة","t2":"في المتصفح على طول"}},
{l:"c-bigletter",p:"slate",ts:"compact",m:"snap",dur:4,asp:"16:9",name:"حرف كبير · أردوازي",ar:"أول حرف كخلفية كبيرة والعنوان فوقها",v:{"t1":"تصدير سريع","t2":"من غير برامج ولا حساب"}},
{l:"c-bigletter",p:"cobalt",ts:"mega",m:"slide",dur:6,asp:"16:9",name:"حرف كبير · كوبالت",ar:"أول حرف كخلفية كبيرة والعنوان فوقها",v:{"t1":"قص ودمج","t2":"من غير برامج ولا حساب"}},
{l:"c-bigletter",p:"mono",ts:"compact",m:"snap",dur:5,asp:"16:9",name:"حرف كبير · أبيض وأسود",ar:"أول حرف كخلفية كبيرة والعنوان فوقها",v:{"t1":"رفع الجودة","t2":"بسرعة وبساطة"}},
{l:"c-bigletter",p:"electric",ts:"compact",m:"blur",dur:4,asp:"16:9",name:"حرف كبير · كهربي",ar:"أول حرف كخلفية كبيرة والعنوان فوقها",v:{"t1":"قوالب جاهزة","t2":"في المتصفح على طول"}},
{l:"c-bigletter",p:"charcoal",ts:"compact",m:"blur",dur:5,asp:"16:9",name:"حرف كبير · فحمي",ar:"أول حرف كخلفية كبيرة والعنوان فوقها",v:{"t1":"كروما كي","t2":"في المتصفح على طول"}},
{l:"c-bigletter",p:"plum",ts:"mega",m:"slide",dur:6,asp:"16:9",name:"حرف كبير · برقوقي",ar:"أول حرف كخلفية كبيرة والعنوان فوقها",v:{"t1":"تصدير سريع","t2":"من غير برامج ولا حساب"}},
{l:"c-bigletter",p:"teal",ts:"poster",m:"fade",dur:4,asp:"16:9",name:"حرف كبير · فيروزي",ar:"أول حرف كخلفية كبيرة والعنوان فوقها",v:{"t1":"قص ودمج","t2":"من غير برامج ولا حساب"}},
{l:"c-bigletter",p:"midnight",ts:"poster",m:"blur",dur:6,asp:"16:9",name:"حرف كبير · ليلي",ar:"أول حرف كخلفية كبيرة والعنوان فوقها",v:{"t1":"كروما كي","t2":"في المتصفح على طول"}},
{l:"c-bigletter",p:"aubergine",ts:"editorial",m:"wipe",dur:6,asp:"16:9",name:"حرف كبير · باذنجاني",ar:"أول حرف كخلفية كبيرة والعنوان فوقها",v:{"t1":"قوالب جاهزة","t2":"في المتصفح على طول"}},
{l:"c-bigletter",p:"rose",ts:"editorial",m:"fade",dur:3,asp:"16:9",name:"حرف كبير · وردي غامق",ar:"أول حرف كخلفية كبيرة والعنوان فوقها",v:{"t1":"تظبيط الصوت","t2":"بجودة عالية"}},
{l:"c-bigletter",p:"ink",ts:"mega",m:"wipe",dur:4,asp:"16:9",name:"حرف كبير · حبري",ar:"أول حرف كخلفية كبيرة والعنوان فوقها",v:{"t1":"قوالب جاهزة","t2":"في المتصفح على طول"}},
{l:"c-bigletter",p:"paper",ts:"poster",m:"slide",dur:3,asp:"16:9",name:"حرف كبير · ورقي",ar:"أول حرف كخلفية كبيرة والعنوان فوقها",v:{"t1":"تصدير سريع","t2":"من غير برامج ولا حساب"}},
{l:"c-bigletter",p:"graphite",ts:"editorial",m:"wipe",dur:3,asp:"16:9",name:"حرف كبير · جرافيت",ar:"أول حرف كخلفية كبيرة والعنوان فوقها",v:{"t1":"قوالب جاهزة","t2":"في المتصفح على طول"}},
{l:"o-cta",p:"ink",ts:"mega",m:"fade",dur:4,asp:"16:9",name:"دعوة للفولو · حبري",ar:"بطاقة فيها دعوة وزرار",v:{"t1":"من غير حساب","t2":"بدون تسجيل ولا فلوس","t5":"افتح الورشة"}},
{l:"o-cta",p:"paper",ts:"compact",m:"wipe",dur:6,asp:"16:9",name:"دعوة للفولو · ورقي",ar:"بطاقة فيها دعوة وزرار",v:{"t1":"يلا بينا","t2":"استوديو صغير في جيبك","t5":"ابدأ دلوقتي"}},
{l:"o-cta",p:"graphite",ts:"poster",m:"pop",dur:6,asp:"16:9",name:"دعوة للفولو · جرافيت",ar:"بطاقة فيها دعوة وزرار",v:{"t1":"أدوات في مكان واحد","t2":"أدوات الصور والفيديو","t5":"افتح الورشة"}},
{l:"o-cta",p:"rust",ts:"mega",m:"slide",dur:3,asp:"16:9",name:"دعوة للفولو · صدئي",ar:"بطاقة فيها دعوة وزرار",v:{"t1":"يلا بينا","t2":"كل اللي محتاجه في متصفحك","t5":"ابدأ دلوقتي"}},
{l:"o-cta",p:"clay",ts:"poster",m:"blur",dur:5,asp:"16:9",name:"دعوة للفولو · طيني",ar:"بطاقة فيها دعوة وزرار",v:{"t1":"كل حاجة مجانًا","t2":"أدوات الصور والفيديو","t5":"ابدأ دلوقتي"}},
{l:"o-cta",p:"grape",ts:"mega",m:"fade",dur:3,asp:"16:9",name:"دعوة للفولو · عنبري",ar:"بطاقة فيها دعوة وزرار",v:{"t1":"أدوات في مكان واحد","t2":"استوديو صغير في جيبك","t5":"افتح الورشة"}},
{l:"o-cta",p:"navy",ts:"editorial",m:"blur",dur:3,asp:"16:9",name:"دعوة للفولو · كحلي",ar:"بطاقة فيها دعوة وزرار",v:{"t1":"أدوات في مكان واحد","t2":"مشروع جديد","t5":"افتح الورشة"}},
{l:"o-cta",p:"wine",ts:"poster",m:"blur",dur:6,asp:"16:9",name:"دعوة للفولو · نبيتي",ar:"بطاقة فيها دعوة وزرار",v:{"t1":"ابدأ من هنا","t2":"مشروع جديد","t5":"جرّب مجانًا"}},
{l:"o-cta",p:"blush",ts:"compact",m:"snap",dur:4,asp:"16:9",name:"دعوة للفولو · وردي",ar:"بطاقة فيها دعوة وزرار",v:{"t1":"ابدأ من هنا","t2":"كل اللي محتاجه في متصفحك","t5":"جرّب مجانًا"}},
{l:"o-cta",p:"snow",ts:"poster",m:"blur",dur:5,asp:"16:9",name:"دعوة للفولو · ثلجي",ar:"بطاقة فيها دعوة وزرار",v:{"t1":"ورشة","t2":"أدوات الصور والفيديو","t5":"ابدأ دلوقتي"}},
{l:"o-cta",p:"olive",ts:"mega",m:"wipe",dur:3,asp:"16:9",name:"دعوة للفولو · زيتوني",ar:"بطاقة فيها دعوة وزرار",v:{"t1":"شغل نضيف","t2":"مشروع جديد","t5":"جرّب مجانًا"}},
{l:"o-cta",p:"ivory",ts:"compact",m:"snap",dur:5,asp:"16:9",name:"دعوة للفولو · عاجي",ar:"بطاقة فيها دعوة وزرار",v:{"t1":"يلا بينا","t2":"كل اللي محتاجه في متصفحك","t5":"ابدأ دلوقتي"}},
{l:"o-cta",p:"sand",ts:"compact",m:"blur",dur:4,asp:"16:9",name:"دعوة للفولو · رملي",ar:"بطاقة فيها دعوة وزرار",v:{"t1":"كل حاجة مجانًا","t2":"أدوات الصور والفيديو","t5":"ابدأ دلوقتي"}},
{l:"o-cta",p:"cream",ts:"poster",m:"blur",dur:3,asp:"16:9",name:"دعوة للفولو · كريمي",ar:"بطاقة فيها دعوة وزرار",v:{"t1":"ابدأ من هنا","t2":"استوديو صغير في جيبك","t5":"جرّب مجانًا"}},
{l:"o-cta",p:"mint",ts:"compact",m:"zoom",dur:6,asp:"16:9",name:"دعوة للفولو · نعناعي",ar:"بطاقة فيها دعوة وزرار",v:{"t1":"من غير حساب","t2":"استوديو صغير في جيبك","t5":"افتح الورشة"}},
{l:"o-cta",p:"ocean",ts:"compact",m:"wipe",dur:6,asp:"16:9",name:"دعوة للفولو · محيطي",ar:"بطاقة فيها دعوة وزرار",v:{"t1":"ورشة","t2":"كل اللي محتاجه في متصفحك","t5":"ابدأ دلوقتي"}},
{l:"o-cta",p:"sky",ts:"poster",m:"blur",dur:3,asp:"16:9",name:"دعوة للفولو · سماوي",ar:"بطاقة فيها دعوة وزرار",v:{"t1":"فكرة","t2":"استوديو صغير في جيبك","t5":"جرّب مجانًا"}},
{l:"o-cta",p:"forest",ts:"compact",m:"snap",dur:5,asp:"16:9",name:"دعوة للفولو · غابة",ar:"بطاقة فيها دعوة وزرار",v:{"t1":"من غير حساب","t2":"مشروع جديد","t5":"افتح الورشة"}},
{l:"o-cta",p:"slate",ts:"mega",m:"fade",dur:4,asp:"16:9",name:"دعوة للفولو · أردوازي",ar:"بطاقة فيها دعوة وزرار",v:{"t1":"شغل نضيف","t2":"أدوات الصور والفيديو","t5":"جرّب مجانًا"}},
{l:"o-cta",p:"cobalt",ts:"compact",m:"rise",dur:5,asp:"16:9",name:"دعوة للفولو · كوبالت",ar:"بطاقة فيها دعوة وزرار",v:{"t1":"كل حاجة مجانًا","t2":"أدوات الصور والفيديو","t5":"ابدأ دلوقتي"}},
{l:"o-cta",p:"mono",ts:"compact",m:"blur",dur:5,asp:"16:9",name:"دعوة للفولو · أبيض وأسود",ar:"بطاقة فيها دعوة وزرار",v:{"t1":"من غير حساب","t2":"استوديو صغير في جيبك","t5":"افتح الورشة"}},
{l:"o-cta",p:"electric",ts:"compact",m:"zoom",dur:3,asp:"16:9",name:"دعوة للفولو · كهربي",ar:"بطاقة فيها دعوة وزرار",v:{"t1":"من غير حساب","t2":"مشروع جديد","t5":"افتح الورشة"}},
{l:"o-logoend",p:"cobalt",ts:"compact",m:"wipe",dur:3,asp:"16:9",name:"نهاية باللوجو · كوبالت",ar:"حرف في دايرة واسم وحساب",v:{"t1":"من غير حساب","t2":"أدوات الصور والفيديو","t9":"أدوات مجانية"}},
{l:"o-logoend",p:"plum",ts:"compact",m:"snap",dur:6,asp:"16:9",name:"نهاية باللوجو · برقوقي",ar:"حرف في دايرة واسم وحساب",v:{"t1":"فكرة","t2":"استوديو صغير في جيبك","t9":"أدوات مجانية"}},
{l:"o-logoend",p:"teal",ts:"compact",m:"fade",dur:4,asp:"16:9",name:"نهاية باللوجو · فيروزي",ar:"حرف في دايرة واسم وحساب",v:{"t1":"شغل نضيف","t2":"استوديو صغير في جيبك","t9":"أدوات مجانية"}},
{l:"o-logoend",p:"graphite",ts:"mega",m:"fade",dur:3,asp:"16:9",name:"نهاية باللوجو · جرافيت",ar:"حرف في دايرة واسم وحساب",v:{"t1":"ورشة","t2":"استوديو صغير في جيبك","t9":"أدوات مجانية"}},
{l:"o-logoend",p:"rust",ts:"mega",m:"rise",dur:5,asp:"16:9",name:"نهاية باللوجو · صدئي",ar:"حرف في دايرة واسم وحساب",v:{"t1":"الحلقة الأولى","t2":"كل اللي محتاجه في متصفحك","t9":"أدوات مجانية"}},
{l:"o-logoend",p:"clay",ts:"poster",m:"rise",dur:5,asp:"16:9",name:"نهاية باللوجو · طيني",ar:"حرف في دايرة واسم وحساب",v:{"t1":"الحلقة الأولى","t2":"بدون تسجيل ولا فلوس","t9":"أدوات مجانية"}},
{l:"o-logoend",p:"grape",ts:"compact",m:"pop",dur:4,asp:"16:9",name:"نهاية باللوجو · عنبري",ar:"حرف في دايرة واسم وحساب",v:{"t1":"أدوات في مكان واحد","t2":"مشروع جديد","t9":"أدوات مجانية"}},
{l:"o-logoend",p:"wine",ts:"poster",m:"slide",dur:4,asp:"16:9",name:"نهاية باللوجو · نبيتي",ar:"حرف في دايرة واسم وحساب",v:{"t1":"فكرة","t2":"استوديو صغير في جيبك","t9":"أدوات مجانية"}},
{l:"o-logoend",p:"blush",ts:"mega",m:"fade",dur:3,asp:"16:9",name:"نهاية باللوجو · وردي",ar:"حرف في دايرة واسم وحساب",v:{"t1":"ابدأ من هنا","t2":"استوديو صغير في جيبك","t9":"أدوات مجانية"}},
{l:"o-logoend",p:"snow",ts:"mega",m:"pop",dur:4,asp:"16:9",name:"نهاية باللوجو · ثلجي",ar:"حرف في دايرة واسم وحساب",v:{"t1":"أدوات في مكان واحد","t2":"كل اللي محتاجه في متصفحك","t9":"أدوات مجانية"}},
{l:"o-logoend",p:"olive",ts:"mega",m:"wipe",dur:3,asp:"16:9",name:"نهاية باللوجو · زيتوني",ar:"حرف في دايرة واسم وحساب",v:{"t1":"شغل نضيف","t2":"بدون تسجيل ولا فلوس","t9":"أدوات مجانية"}},
{l:"o-logoend",p:"ivory",ts:"mega",m:"slide",dur:3,asp:"16:9",name:"نهاية باللوجو · عاجي",ar:"حرف في دايرة واسم وحساب",v:{"t1":"أدوات في مكان واحد","t2":"أدوات الصور والفيديو","t9":"أدوات مجانية"}},
{l:"o-logoend",p:"sand",ts:"compact",m:"slide",dur:6,asp:"16:9",name:"نهاية باللوجو · رملي",ar:"حرف في دايرة واسم وحساب",v:{"t1":"يلا بينا","t2":"بدون تسجيل ولا فلوس","t9":"أدوات مجانية"}},
{l:"o-next",p:"olive",ts:"poster",m:"rise",dur:3,asp:"16:9",name:"الحلقة الجاية · زيتوني",ar:"بطاقة بترشّح الفيديو اللي بعده",v:{"t3":"ورشة","t1":"من غير حساب","t2":"استوديو صغير في جيبك"}},
{l:"o-next",p:"ivory",ts:"editorial",m:"wipe",dur:3,asp:"16:9",name:"الحلقة الجاية · عاجي",ar:"بطاقة بترشّح الفيديو اللي بعده",v:{"t3":"جديد","t1":"ورشة","t2":"أدوات الصور والفيديو"}},
{l:"o-next",p:"sand",ts:"compact",m:"fade",dur:5,asp:"16:9",name:"الحلقة الجاية · رملي",ar:"بطاقة بترشّح الفيديو اللي بعده",v:{"t3":"جديد","t1":"كل حاجة مجانًا","t2":"أدوات الصور والفيديو"}},
{l:"o-next",p:"electric",ts:"editorial",m:"wipe",dur:3,asp:"16:9",name:"الحلقة الجاية · كهربي",ar:"بطاقة بترشّح الفيديو اللي بعده",v:{"t3":"جديد","t1":"يلا بينا","t2":"كل اللي محتاجه في متصفحك"}},
{l:"o-next",p:"midnight",ts:"compact",m:"snap",dur:5,asp:"16:9",name:"الحلقة الجاية · ليلي",ar:"بطاقة بترشّح الفيديو اللي بعده",v:{"t3":"النسخة الأولى","t1":"يلا بينا","t2":"كل اللي محتاجه في متصفحك"}},
{l:"o-next",p:"graphite",ts:"compact",m:"snap",dur:4,asp:"16:9",name:"الحلقة الجاية · جرافيت",ar:"بطاقة بترشّح الفيديو اللي بعده",v:{"t3":"ابدأ","t1":"ابدأ من هنا","t2":"كل اللي محتاجه في متصفحك"}},
{l:"o-contact",p:"forest",ts:"poster",m:"snap",dur:3,asp:"16:9",name:"بيانات التواصل · غابة",ar:"سطور تواصل بعلامات",v:{"t1":"كل حاجة مجانًا","t4":"صور · فيديو · صوت · قوالب"}},
{l:"o-thanks",p:"plum",ts:"mega",m:"wipe",dur:4,asp:"16:9",name:"شكرًا · برقوقي",ar:"شكرًا كبيرة بخط سيريف وسطر تحت",v:{"t1":"من غير حساب","t2":"مشروع جديد"}},
{l:"o-thanks",p:"midnight",ts:"editorial",m:"wipe",dur:5,asp:"16:9",name:"شكرًا · ليلي",ar:"شكرًا كبيرة بخط سيريف وسطر تحت",v:{"t1":"كل حاجة مجانًا","t2":"استوديو صغير في جيبك"}},
{l:"o-thanks",p:"rose",ts:"mega",m:"slide",dur:4,asp:"16:9",name:"شكرًا · وردي غامق",ar:"شكرًا كبيرة بخط سيريف وسطر تحت",v:{"t1":"أدوات في مكان واحد","t2":"مشروع جديد"}},
{l:"o-thanks",p:"ink",ts:"poster",m:"pop",dur:3,asp:"16:9",name:"شكرًا · حبري",ar:"شكرًا كبيرة بخط سيريف وسطر تحت",v:{"t1":"كل حاجة مجانًا","t2":"كل اللي محتاجه في متصفحك"}},
{l:"o-thanks",p:"paper",ts:"poster",m:"rise",dur:6,asp:"16:9",name:"شكرًا · ورقي",ar:"شكرًا كبيرة بخط سيريف وسطر تحت",v:{"t1":"كل حاجة مجانًا","t2":"استوديو صغير في جيبك"}},
{l:"o-thanks",p:"grape",ts:"mega",m:"zoom",dur:3,asp:"16:9",name:"شكرًا · عنبري",ar:"شكرًا كبيرة بخط سيريف وسطر تحت",v:{"t1":"أدوات في مكان واحد","t2":"بدون تسجيل ولا فلوس"}},
{l:"c-kickertitle",p:"sand",ts:"poster",m:"rise",dur:3,asp:"16:9",name:"كيكر وتحته عنوان · رملي",ar:"كلمة صغيرة وخط وفاصل وقايمة تحت",v:{"t3":"مهم","t1":"المونتاج","t4":"رفع · تلوين · تصدير · مشاركة"}},
{l:"c-kickertitle",p:"cream",ts:"compact",m:"rise",dur:5,asp:"16:9",name:"كيكر وتحته عنوان · كريمي",ar:"كلمة صغيرة وخط وفاصل وقايمة تحت",v:{"t3":"الفكرة","t1":"تصدير سريع","t4":"رفع · تلوين · تصدير · مشاركة"}},
{l:"c-kickertitle",p:"ocean",ts:"mega",m:"slide",dur:3,asp:"16:9",name:"كيكر وتحته عنوان · محيطي",ar:"كلمة صغيرة وخط وفاصل وقايمة تحت",v:{"t3":"الدرس الأول","t1":"كروما كي","t4":"الصور · الفيديو · الصوت · النص"}},
{l:"c-kickertitle",p:"slate",ts:"compact",m:"slide",dur:5,asp:"16:9",name:"كيكر وتحته عنوان · أردوازي",ar:"كلمة صغيرة وخط وفاصل وقايمة تحت",v:{"t3":"الدرس الأول","t1":"كروما كي","t4":"القص · الدمج · الكروما · التصدير"}},
{l:"c-kickertitle",p:"mono",ts:"compact",m:"pop",dur:6,asp:"16:9",name:"كيكر وتحته عنوان · أبيض وأسود",ar:"كلمة صغيرة وخط وفاصل وقايمة تحت",v:{"t3":"الفكرة","t1":"تصدير سريع","t4":"القص · الدمج · الكروما · التصدير"}},
{l:"c-kickertitle",p:"charcoal",ts:"mega",m:"rise",dur:4,asp:"16:9",name:"كيكر وتحته عنوان · فحمي",ar:"كلمة صغيرة وخط وفاصل وقايمة تحت",v:{"t3":"خطوة ١","t1":"الفلاتر","t4":"رفع · تلوين · تصدير · مشاركة"}},
{l:"c-kickertitle",p:"plum",ts:"mega",m:"rise",dur:4,asp:"16:9",name:"كيكر وتحته عنوان · برقوقي",ar:"كلمة صغيرة وخط وفاصل وقايمة تحت",v:{"t3":"مهم","t1":"رفع الجودة","t4":"الصور · الفيديو · الصوت · النص"}},
{l:"c-kickertitle",p:"teal",ts:"compact",m:"fade",dur:4,asp:"16:9",name:"كيكر وتحته عنوان · فيروزي",ar:"كلمة صغيرة وخط وفاصل وقايمة تحت",v:{"t3":"خطوة ١","t1":"تظبيط الصوت","t4":"القص · الدمج · الكروما · التصدير"}},
{l:"c-kickertitle",p:"midnight",ts:"compact",m:"blur",dur:4,asp:"16:9",name:"كيكر وتحته عنوان · ليلي",ar:"كلمة صغيرة وخط وفاصل وقايمة تحت",v:{"t3":"خطوة ١","t1":"الفلاتر","t4":"القص · الدمج · الكروما · التصدير"}},
{l:"c-kickertitle",p:"aubergine",ts:"mega",m:"zoom",dur:5,asp:"16:9",name:"كيكر وتحته عنوان · باذنجاني",ar:"كلمة صغيرة وخط وفاصل وقايمة تحت",v:{"t3":"الفكرة","t1":"قص ودمج","t4":"رفع · تلوين · تصدير · مشاركة"}},
{l:"c-kickertitle",p:"rose",ts:"poster",m:"snap",dur:4,asp:"16:9",name:"كيكر وتحته عنوان · وردي غامق",ar:"كلمة صغيرة وخط وفاصل وقايمة تحت",v:{"t3":"ملاحظة","t1":"مسح الخلفية","t4":"القص · الدمج · الكروما · التصدير"}},
{l:"c-kickertitle",p:"ink",ts:"mega",m:"wipe",dur:4,asp:"16:9",name:"كيكر وتحته عنوان · حبري",ar:"كلمة صغيرة وخط وفاصل وقايمة تحت",v:{"t3":"الفكرة","t1":"قص ودمج","t4":"القص · الدمج · الكروما · التصدير"}},
{l:"c-badge-num",p:"graphite",ts:"poster",m:"slide",dur:3,asp:"1:1",name:"لافتة رقم · جرافيت",ar:"رقم في مربع ملون والعنوان تحته",v:{"t6":"1","t1":"تظبيط الصوت","t2":"بجودة عالية"}},
{l:"c-badge-num",p:"rust",ts:"poster",m:"fade",dur:5,asp:"1:1",name:"لافتة رقم · صدئي",ar:"رقم في مربع ملون والعنوان تحته",v:{"t6":"1","t1":"توليد الفيديو","t2":"مجانًا بالكامل"}},
{l:"c-badge-num",p:"clay",ts:"mega",m:"pop",dur:6,asp:"1:1",name:"لافتة رقم · طيني",ar:"رقم في مربع ملون والعنوان تحته",v:{"t6":"2","t1":"تصدير سريع","t2":"من غير برامج ولا حساب"}},
{l:"c-badge-num",p:"grape",ts:"compact",m:"fade",dur:5,asp:"1:1",name:"لافتة رقم · عنبري",ar:"رقم في مربع ملون والعنوان تحته",v:{"t6":"2","t1":"قص ودمج","t2":"من غير برامج ولا حساب"}},
{l:"c-badge-num",p:"navy",ts:"poster",m:"zoom",dur:6,asp:"1:1",name:"لافتة رقم · كحلي",ar:"رقم في مربع ملون والعنوان تحته",v:{"t6":"3","t1":"قص ودمج","t2":"من غير برامج ولا حساب"}},
{l:"c-badge-num",p:"wine",ts:"editorial",m:"pop",dur:3,asp:"1:1",name:"لافتة رقم · نبيتي",ar:"رقم في مربع ملون والعنوان تحته",v:{"t6":"2","t1":"المونتاج","t2":"بسرعة وبساطة"}},
{l:"c-badge-num",p:"blush",ts:"mega",m:"fade",dur:5,asp:"1:1",name:"لافتة رقم · وردي",ar:"رقم في مربع ملون والعنوان تحته",v:{"t6":"2","t1":"قص ودمج","t2":"من غير برامج ولا حساب"}},
{l:"c-badge-num",p:"snow",ts:"compact",m:"snap",dur:6,asp:"1:1",name:"لافتة رقم · ثلجي",ar:"رقم في مربع ملون والعنوان تحته",v:{"t6":"3","t1":"مسح الخلفية","t2":"مجانًا بالكامل"}},
{l:"c-badge-num",p:"olive",ts:"editorial",m:"blur",dur:3,asp:"1:1",name:"لافتة رقم · زيتوني",ar:"رقم في مربع ملون والعنوان تحته",v:{"t6":"3","t1":"رفع الجودة","t2":"بسرعة وبساطة"}},
{l:"c-badge-num",p:"ivory",ts:"poster",m:"slide",dur:6,asp:"1:1",name:"لافتة رقم · عاجي",ar:"رقم في مربع ملون والعنوان تحته",v:{"t6":"3","t1":"قوالب جاهزة","t2":"في المتصفح على طول"}},
{l:"c-badge-num",p:"sand",ts:"compact",m:"pop",dur:5,asp:"1:1",name:"لافتة رقم · رملي",ar:"رقم في مربع ملون والعنوان تحته",v:{"t6":"3","t1":"المونتاج","t2":"بسرعة وبساطة"}},
{l:"c-badge-num",p:"cream",ts:"compact",m:"snap",dur:3,asp:"1:1",name:"لافتة رقم · كريمي",ar:"رقم في مربع ملون والعنوان تحته",v:{"t6":"1","t1":"الفلاتر","t2":"بجودة عالية"}},
{l:"c-badge-num",p:"mint",ts:"mega",m:"snap",dur:3,asp:"1:1",name:"لافتة رقم · نعناعي",ar:"رقم في مربع ملون والعنوان تحته",v:{"t6":"3","t1":"تظبيط الصوت","t2":"بجودة عالية"}},
{l:"c-badge-num",p:"ocean",ts:"mega",m:"fade",dur:6,asp:"1:1",name:"لافتة رقم · محيطي",ar:"رقم في مربع ملون والعنوان تحته",v:{"t6":"1","t1":"كروما كي","t2":"في المتصفح على طول"}},
{l:"c-badge-num",p:"sky",ts:"poster",m:"wipe",dur:4,asp:"1:1",name:"لافتة رقم · سماوي",ar:"رقم في مربع ملون والعنوان تحته",v:{"t6":"1","t1":"الفلاتر","t2":"بجودة عالية"}},
{l:"c-badge-num",p:"forest",ts:"mega",m:"blur",dur:5,asp:"1:1",name:"لافتة رقم · غابة",ar:"رقم في مربع ملون والعنوان تحته",v:{"t6":"1","t1":"تظبيط الصوت","t2":"بجودة عالية"}},
{l:"c-badge-num",p:"slate",ts:"compact",m:"blur",dur:3,asp:"1:1",name:"لافتة رقم · أردوازي",ar:"رقم في مربع ملون والعنوان تحته",v:{"t6":"2","t1":"الفلاتر","t2":"بجودة عالية"}},
{l:"c-badge-num",p:"cobalt",ts:"compact",m:"pop",dur:4,asp:"1:1",name:"لافتة رقم · كوبالت",ar:"رقم في مربع ملون والعنوان تحته",v:{"t6":"1","t1":"مسح الخلفية","t2":"مجانًا بالكامل"}},
{l:"c-badge-num",p:"mono",ts:"mega",m:"rise",dur:3,asp:"1:1",name:"لافتة رقم · أبيض وأسود",ar:"رقم في مربع ملون والعنوان تحته",v:{"t6":"2","t1":"توليد الفيديو","t2":"مجانًا بالكامل"}},
{l:"c-badge-num",p:"electric",ts:"compact",m:"fade",dur:3,asp:"1:1",name:"لافتة رقم · كهربي",ar:"رقم في مربع ملون والعنوان تحته",v:{"t6":"2","t1":"مسح الخلفية","t2":"مجانًا بالكامل"}},
{l:"c-badge-num",p:"charcoal",ts:"compact",m:"blur",dur:4,asp:"1:1",name:"لافتة رقم · فحمي",ar:"رقم في مربع ملون والعنوان تحته",v:{"t6":"3","t1":"الفلاتر","t2":"بجودة عالية"}},
{l:"c-badge-num",p:"plum",ts:"editorial",m:"pop",dur:4,asp:"1:1",name:"لافتة رقم · برقوقي",ar:"رقم في مربع ملون والعنوان تحته",v:{"t6":"2","t1":"تصدير سريع","t2":"من غير برامج ولا حساب"}},
{l:"c-offset",p:"charcoal",ts:"mega",m:"wipe",dur:3,asp:"16:9",name:"متعامد · فحمي",ar:"عنوان على اليمين وسطر بعيد على الشمال",v:{"t1":"قص ودمج","t2":"من غير برامج ولا حساب","t3":"ملاحظة"}},
{l:"c-offset",p:"plum",ts:"compact",m:"blur",dur:6,asp:"16:9",name:"متعامد · برقوقي",ar:"عنوان على اليمين وسطر بعيد على الشمال",v:{"t1":"المونتاج","t2":"بسرعة وبساطة","t3":"خطوة ١"}},
{l:"c-offset",p:"midnight",ts:"mega",m:"zoom",dur:6,asp:"16:9",name:"متعامد · ليلي",ar:"عنوان على اليمين وسطر بعيد على الشمال",v:{"t1":"قص ودمج","t2":"من غير برامج ولا حساب","t3":"ملاحظة"}},
{l:"c-offset",p:"rust",ts:"poster",m:"zoom",dur:3,asp:"16:9",name:"متعامد · صدئي",ar:"عنوان على اليمين وسطر بعيد على الشمال",v:{"t1":"تظبيط الصوت","t2":"بجودة عالية","t3":"الدرس الأول"}},
{l:"c-offset",p:"clay",ts:"poster",m:"slide",dur:6,asp:"16:9",name:"متعامد · طيني",ar:"عنوان على اليمين وسطر بعيد على الشمال",v:{"t1":"المونتاج","t2":"بسرعة وبساطة","t3":"خطوة ١"}},
{l:"c-offset",p:"olive",ts:"poster",m:"rise",dur:4,asp:"16:9",name:"متعامد · زيتوني",ar:"عنوان على اليمين وسطر بعيد على الشمال",v:{"t1":"قوالب جاهزة","t2":"في المتصفح على طول","t3":"الفكرة"}},
{l:"c-offset",p:"ivory",ts:"mega",m:"rise",dur:4,asp:"16:9",name:"متعامد · عاجي",ar:"عنوان على اليمين وسطر بعيد على الشمال",v:{"t1":"تصدير سريع","t2":"من غير برامج ولا حساب","t3":"ملاحظة"}},
{l:"c-offset",p:"sand",ts:"compact",m:"wipe",dur:5,asp:"16:9",name:"متعامد · رملي",ar:"عنوان على اليمين وسطر بعيد على الشمال",v:{"t1":"كروما كي","t2":"في المتصفح على طول","t3":"الفكرة"}},
{l:"c-offset",p:"cream",ts:"poster",m:"slide",dur:4,asp:"16:9",name:"متعامد · كريمي",ar:"عنوان على اليمين وسطر بعيد على الشمال",v:{"t1":"قص ودمج","t2":"من غير برامج ولا حساب","t3":"ملاحظة"}},
{l:"c-offset",p:"mint",ts:"editorial",m:"zoom",dur:6,asp:"16:9",name:"متعامد · نعناعي",ar:"عنوان على اليمين وسطر بعيد على الشمال",v:{"t1":"رفع الجودة","t2":"بسرعة وبساطة","t3":"خطوة ١"}},
{l:"v-hook",p:"sand",ts:"editorial",m:"fade",dur:3,asp:"9:16",name:"هوك ريلز · رملي",ar:"جملة قوية فوق وشريط تقدم",v:{"t1":"جربتها بنفسي","t2":"وفّر ساعات","t3":"٦٠ ثانية"}},
{l:"v-hook",p:"cream",ts:"poster",m:"wipe",dur:4,asp:"9:16",name:"هوك ريلز · كريمي",ar:"جملة قوية فوق وشريط تقدم",v:{"t1":"خد بالك من دي","t2":"الفيديو قصير","t3":"تريك"}},
{l:"v-hook",p:"mint",ts:"compact",m:"fade",dur:5,asp:"9:16",name:"هوك ريلز · نعناعي",ar:"جملة قوية فوق وشريط تقدم",v:{"t1":"جربتها بنفسي","t2":"وفّر ساعات","t3":"٦٠ ثانية"}},
{l:"v-hook",p:"ocean",ts:"editorial",m:"slide",dur:6,asp:"9:16",name:"هوك ريلز · محيطي",ar:"جملة قوية فوق وشريط تقدم",v:{"t1":"الطريقة الصح","t2":"احفظ البوست","t3":"ريلز"}},
{l:"v-hook",p:"sky",ts:"mega",m:"zoom",dur:5,asp:"9:16",name:"هوك ريلز · سماوي",ar:"جملة قوية فوق وشريط تقدم",v:{"t1":"أسرع طريقة","t2":"اسمع للآخر","t3":"ريلز"}},
{l:"v-hook",p:"forest",ts:"poster",m:"snap",dur:4,asp:"9:16",name:"هوك ريلز · غابة",ar:"جملة قوية فوق وشريط تقدم",v:{"t1":"الطريقة الصح","t2":"اسمع للآخر","t3":"٦٠ ثانية"}},
{l:"v-hook",p:"slate",ts:"poster",m:"rise",dur:6,asp:"9:16",name:"هوك ريلز · أردوازي",ar:"جملة قوية فوق وشريط تقدم",v:{"t1":"الطريقة الصح","t2":"الفيديو قصير","t3":"تريك"}},
{l:"v-hook",p:"cobalt",ts:"mega",m:"fade",dur:3,asp:"9:16",name:"هوك ريلز · كوبالت",ar:"جملة قوية فوق وشريط تقدم",v:{"t1":"الطريقة الصح","t2":"احفظ البوست","t3":"٦٠ ثانية"}},
{l:"v-hook",p:"mono",ts:"mega",m:"wipe",dur:5,asp:"9:16",name:"هوك ريلز · أبيض وأسود",ar:"جملة قوية فوق وشريط تقدم",v:{"t1":"وقف وقول آه","t2":"وفّر ساعات","t3":"ريلز"}},
{l:"v-hook",p:"electric",ts:"mega",m:"pop",dur:4,asp:"9:16",name:"هوك ريلز · كهربي",ar:"جملة قوية فوق وشريط تقدم",v:{"t1":"جربتها بنفسي","t2":"احفظ البوست","t3":"نصيحة"}},
{l:"v-hook",p:"charcoal",ts:"poster",m:"pop",dur:4,asp:"9:16",name:"هوك ريلز · فحمي",ar:"جملة قوية فوق وشريط تقدم",v:{"t1":"أسرع طريقة","t2":"جرّبها النهاردة","t3":"تريك"}},
{l:"v-hook",p:"plum",ts:"poster",m:"snap",dur:4,asp:"9:16",name:"هوك ريلز · برقوقي",ar:"جملة قوية فوق وشريط تقدم",v:{"t1":"أسرع طريقة","t2":"الفيديو قصير","t3":"تريك"}},
{l:"v-hook",p:"teal",ts:"poster",m:"wipe",dur:6,asp:"9:16",name:"هوك ريلز · فيروزي",ar:"جملة قوية فوق وشريط تقدم",v:{"t1":"٣ حاجات هتغير شغلك","t2":"احفظ البوست","t3":"٦٠ ثانية"}},
{l:"v-hook",p:"midnight",ts:"compact",m:"pop",dur:6,asp:"9:16",name:"هوك ريلز · ليلي",ar:"جملة قوية فوق وشريط تقدم",v:{"t1":"متضيّعش وقت","t2":"الفيديو قصير","t3":"تريك"}},
{l:"v-hook",p:"aubergine",ts:"editorial",m:"slide",dur:3,asp:"9:16",name:"هوك ريلز · باذنجاني",ar:"جملة قوية فوق وشريط تقدم",v:{"t1":"أسرع طريقة","t2":"اسمع للآخر","t3":"٦٠ ثانية"}},
{l:"v-hook",p:"rose",ts:"mega",m:"blur",dur:4,asp:"9:16",name:"هوك ريلز · وردي غامق",ar:"جملة قوية فوق وشريط تقدم",v:{"t1":"وقف وقول آه","t2":"جرّبها النهاردة","t3":"٦٠ ثانية"}},
{l:"v-hook",p:"ink",ts:"poster",m:"blur",dur:5,asp:"9:16",name:"هوك ريلز · حبري",ar:"جملة قوية فوق وشريط تقدم",v:{"t1":"جربتها بنفسي","t2":"الفيديو قصير","t3":"٦٠ ثانية"}},
{l:"v-hook",p:"paper",ts:"poster",m:"slide",dur:5,asp:"9:16",name:"هوك ريلز · ورقي",ar:"جملة قوية فوق وشريط تقدم",v:{"t1":"٣ حاجات هتغير شغلك","t2":"اسمع للآخر","t3":"تريك"}},
{l:"v-hook",p:"graphite",ts:"compact",m:"slide",dur:4,asp:"9:16",name:"هوك ريلز · جرافيت",ar:"جملة قوية فوق وشريط تقدم",v:{"t1":"الطريقة الصح","t2":"جرّبها النهاردة","t3":"٦٠ ثانية"}},
{l:"v-hook",p:"rust",ts:"editorial",m:"fade",dur:4,asp:"9:16",name:"هوك ريلز · صدئي",ar:"جملة قوية فوق وشريط تقدم",v:{"t1":"خد بالك من دي","t2":"وفّر ساعات","t3":"تريك"}},
{l:"v-hook",p:"clay",ts:"mega",m:"rise",dur:3,asp:"9:16",name:"هوك ريلز · طيني",ar:"جملة قوية فوق وشريط تقدم",v:{"t1":"الطريقة الصح","t2":"وفّر ساعات","t3":"تريك"}},
{l:"v-hook",p:"grape",ts:"mega",m:"pop",dur:6,asp:"9:16",name:"هوك ريلز · عنبري",ar:"جملة قوية فوق وشريط تقدم",v:{"t1":"وقف وقول آه","t2":"اسمع للآخر","t3":"٦٠ ثانية"}},
{l:"v-poll",p:"rust",ts:"poster",m:"pop",dur:4,asp:"9:16",name:"تصويت · صدئي",ar:"بطاقة تصويت بخيارين ونسب",v:{"t1":"جربتها بنفسي","t4":"اختار · عدّل · نزّل · شارك"}},
{l:"v-poll",p:"clay",ts:"poster",m:"zoom",dur:5,asp:"9:16",name:"تصويت · طيني",ar:"بطاقة تصويت بخيارين ونسب",v:{"t1":"متضيّعش وقت","t4":"اختار · عدّل · نزّل · شارك"}},
{l:"v-poll",p:"grape",ts:"poster",m:"slide",dur:5,asp:"9:16",name:"تصويت · عنبري",ar:"بطاقة تصويت بخيارين ونسب",v:{"t1":"متضيّعش وقت","t4":"صور · فيديو · صوت · قوالب"}},
{l:"v-poll",p:"navy",ts:"mega",m:"fade",dur:3,asp:"9:16",name:"تصويت · كحلي",ar:"بطاقة تصويت بخيارين ونسب",v:{"t1":"جربتها بنفسي","t4":"صور · فيديو · صوت · قوالب"}},
{l:"v-poll",p:"wine",ts:"compact",m:"wipe",dur:6,asp:"9:16",name:"تصويت · نبيتي",ar:"بطاقة تصويت بخيارين ونسب",v:{"t1":"خد بالك من دي","t4":"قص · دمج · كروما · تصدير"}},
{l:"v-poll",p:"blush",ts:"compact",m:"fade",dur:3,asp:"9:16",name:"تصويت · وردي",ar:"بطاقة تصويت بخيارين ونسب",v:{"t1":"وقف وقول آه","t4":"صور · فيديو · صوت · قوالب"}},
{l:"v-poll",p:"snow",ts:"compact",m:"slide",dur:3,asp:"9:16",name:"تصويت · ثلجي",ar:"بطاقة تصويت بخيارين ونسب",v:{"t1":"متضيّعش وقت","t4":"قص · دمج · كروما · تصدير"}},
{l:"v-poll",p:"olive",ts:"poster",m:"blur",dur:4,asp:"9:16",name:"تصويت · زيتوني",ar:"بطاقة تصويت بخيارين ونسب",v:{"t1":"أسرع طريقة","t4":"افتح الأداة · ارفع الملف · عدّل · صدّر"}},
{l:"v-poll",p:"ivory",ts:"poster",m:"slide",dur:4,asp:"9:16",name:"تصويت · عاجي",ar:"بطاقة تصويت بخيارين ونسب",v:{"t1":"الطريقة الصح","t4":"صور · فيديو · صوت · قوالب"}},
{l:"v-poll",p:"sand",ts:"mega",m:"wipe",dur:5,asp:"9:16",name:"تصويت · رملي",ar:"بطاقة تصويت بخيارين ونسب",v:{"t1":"وقف وقول آه","t4":"قص · دمج · كروما · تصدير"}},
{l:"v-poll",p:"cream",ts:"mega",m:"pop",dur:5,asp:"9:16",name:"تصويت · كريمي",ar:"بطاقة تصويت بخيارين ونسب",v:{"t1":"أسرع طريقة","t4":"افتح الأداة · ارفع الملف · عدّل · صدّر"}},
{l:"v-poll",p:"mint",ts:"editorial",m:"wipe",dur:5,asp:"9:16",name:"تصويت · نعناعي",ar:"بطاقة تصويت بخيارين ونسب",v:{"t1":"وقف وقول آه","t4":"قص · دمج · كروما · تصدير"}},
{l:"v-poll",p:"ocean",ts:"editorial",m:"wipe",dur:6,asp:"9:16",name:"تصويت · محيطي",ar:"بطاقة تصويت بخيارين ونسب",v:{"t1":"٣ حاجات هتغير شغلك","t4":"اختار · عدّل · نزّل · شارك"}},
{l:"v-poll",p:"sky",ts:"poster",m:"slide",dur:3,asp:"9:16",name:"تصويت · سماوي",ar:"بطاقة تصويت بخيارين ونسب",v:{"t1":"جربتها بنفسي","t4":"افتح الأداة · ارفع الملف · عدّل · صدّر"}},
{l:"v-poll",p:"forest",ts:"mega",m:"blur",dur:5,asp:"9:16",name:"تصويت · غابة",ar:"بطاقة تصويت بخيارين ونسب",v:{"t1":"خد بالك من دي","t4":"صور · فيديو · صوت · قوالب"}},
{l:"v-poll",p:"slate",ts:"mega",m:"snap",dur:5,asp:"9:16",name:"تصويت · أردوازي",ar:"بطاقة تصويت بخيارين ونسب",v:{"t1":"متضيّعش وقت","t4":"اختار · عدّل · نزّل · شارك"}},
{l:"v-poll",p:"cobalt",ts:"poster",m:"slide",dur:3,asp:"9:16",name:"تصويت · كوبالت",ar:"بطاقة تصويت بخيارين ونسب",v:{"t1":"وقف وقول آه","t4":"صور · فيديو · صوت · قوالب"}},
{l:"v-poll",p:"mono",ts:"compact",m:"snap",dur:4,asp:"9:16",name:"تصويت · أبيض وأسود",ar:"بطاقة تصويت بخيارين ونسب",v:{"t1":"خد بالك من دي","t4":"افتح الأداة · ارفع الملف · عدّل · صدّر"}},
{l:"v-poll",p:"electric",ts:"mega",m:"pop",dur:4,asp:"9:16",name:"تصويت · كهربي",ar:"بطاقة تصويت بخيارين ونسب",v:{"t1":"جربتها بنفسي","t4":"قص · دمج · كروما · تصدير"}},
{l:"v-poll",p:"charcoal",ts:"poster",m:"blur",dur:4,asp:"9:16",name:"تصويت · فحمي",ar:"بطاقة تصويت بخيارين ونسب",v:{"t1":"وقف وقول آه","t4":"اختار · عدّل · نزّل · شارك"}},
{l:"v-poll",p:"plum",ts:"mega",m:"slide",dur:3,asp:"9:16",name:"تصويت · برقوقي",ar:"بطاقة تصويت بخيارين ونسب",v:{"t1":"جربتها بنفسي","t4":"افتح الأداة · ارفع الملف · عدّل · صدّر"}},
{l:"v-poll",p:"teal",ts:"poster",m:"fade",dur:5,asp:"9:16",name:"تصويت · فيروزي",ar:"بطاقة تصويت بخيارين ونسب",v:{"t1":"خد بالك من دي","t4":"قص · دمج · كروما · تصدير"}},
{l:"v-steps",p:"charcoal",ts:"editorial",m:"wipe",dur:4,asp:"9:16",name:"خطوات · فحمي",ar:"٣ خطوات مرقّمة تحت بعض",v:{"t1":"خد بالك من دي","t4":"قص · دمج · كروما · تصدير"}},
{l:"v-steps",p:"plum",ts:"compact",m:"blur",dur:6,asp:"9:16",name:"خطوات · برقوقي",ar:"٣ خطوات مرقّمة تحت بعض",v:{"t1":"جربتها بنفسي","t4":"قص · دمج · كروما · تصدير"}},
{l:"v-steps",p:"teal",ts:"mega",m:"pop",dur:6,asp:"9:16",name:"خطوات · فيروزي",ar:"٣ خطوات مرقّمة تحت بعض",v:{"t1":"خد بالك من دي","t4":"افتح الأداة · ارفع الملف · عدّل · صدّر"}},
{l:"v-steps",p:"midnight",ts:"mega",m:"snap",dur:6,asp:"9:16",name:"خطوات · ليلي",ar:"٣ خطوات مرقّمة تحت بعض",v:{"t1":"جربتها بنفسي","t4":"صور · فيديو · صوت · قوالب"}},
{l:"v-steps",p:"aubergine",ts:"compact",m:"slide",dur:3,asp:"9:16",name:"خطوات · باذنجاني",ar:"٣ خطوات مرقّمة تحت بعض",v:{"t1":"جربتها بنفسي","t4":"افتح الأداة · ارفع الملف · عدّل · صدّر"}},
{l:"v-steps",p:"rose",ts:"mega",m:"rise",dur:3,asp:"9:16",name:"خطوات · وردي غامق",ar:"٣ خطوات مرقّمة تحت بعض",v:{"t1":"٣ حاجات هتغير شغلك","t4":"اختار · عدّل · نزّل · شارك"}},
{l:"v-steps",p:"ink",ts:"mega",m:"fade",dur:5,asp:"9:16",name:"خطوات · حبري",ar:"٣ خطوات مرقّمة تحت بعض",v:{"t1":"الطريقة الصح","t4":"افتح الأداة · ارفع الملف · عدّل · صدّر"}},
{l:"v-steps",p:"paper",ts:"editorial",m:"fade",dur:6,asp:"9:16",name:"خطوات · ورقي",ar:"٣ خطوات مرقّمة تحت بعض",v:{"t1":"الطريقة الصح","t4":"قص · دمج · كروما · تصدير"}},
{l:"v-steps",p:"graphite",ts:"compact",m:"pop",dur:3,asp:"9:16",name:"خطوات · جرافيت",ar:"٣ خطوات مرقّمة تحت بعض",v:{"t1":"أسرع طريقة","t4":"اختار · عدّل · نزّل · شارك"}},
{l:"v-steps",p:"rust",ts:"compact",m:"fade",dur:3,asp:"9:16",name:"خطوات · صدئي",ar:"٣ خطوات مرقّمة تحت بعض",v:{"t1":"وقف وقول آه","t4":"صور · فيديو · صوت · قوالب"}},
{l:"v-steps",p:"clay",ts:"editorial",m:"rise",dur:4,asp:"9:16",name:"خطوات · طيني",ar:"٣ خطوات مرقّمة تحت بعض",v:{"t1":"أسرع طريقة","t4":"قص · دمج · كروما · تصدير"}},
{l:"v-steps",p:"grape",ts:"editorial",m:"wipe",dur:4,asp:"9:16",name:"خطوات · عنبري",ar:"٣ خطوات مرقّمة تحت بعض",v:{"t1":"٣ حاجات هتغير شغلك","t4":"اختار · عدّل · نزّل · شارك"}},
{l:"v-steps",p:"navy",ts:"poster",m:"pop",dur:6,asp:"9:16",name:"خطوات · كحلي",ar:"٣ خطوات مرقّمة تحت بعض",v:{"t1":"خد بالك من دي","t4":"اختار · عدّل · نزّل · شارك"}},
{l:"v-steps",p:"wine",ts:"compact",m:"snap",dur:4,asp:"9:16",name:"خطوات · نبيتي",ar:"٣ خطوات مرقّمة تحت بعض",v:{"t1":"متضيّعش وقت","t4":"افتح الأداة · ارفع الملف · عدّل · صدّر"}},
{l:"v-steps",p:"blush",ts:"poster",m:"rise",dur:5,asp:"9:16",name:"خطوات · وردي",ar:"٣ خطوات مرقّمة تحت بعض",v:{"t1":"٣ حاجات هتغير شغلك","t4":"افتح الأداة · ارفع الملف · عدّل · صدّر"}},
{l:"v-steps",p:"snow",ts:"compact",m:"blur",dur:4,asp:"9:16",name:"خطوات · ثلجي",ar:"٣ خطوات مرقّمة تحت بعض",v:{"t1":"خد بالك من دي","t4":"افتح الأداة · ارفع الملف · عدّل · صدّر"}},
{l:"v-steps",p:"olive",ts:"mega",m:"slide",dur:6,asp:"9:16",name:"خطوات · زيتوني",ar:"٣ خطوات مرقّمة تحت بعض",v:{"t1":"خد بالك من دي","t4":"صور · فيديو · صوت · قوالب"}},
{l:"v-steps",p:"ivory",ts:"editorial",m:"zoom",dur:6,asp:"9:16",name:"خطوات · عاجي",ar:"٣ خطوات مرقّمة تحت بعض",v:{"t1":"جربتها بنفسي","t4":"اختار · عدّل · نزّل · شارك"}},
{l:"v-steps",p:"sand",ts:"editorial",m:"wipe",dur:3,asp:"9:16",name:"خطوات · رملي",ar:"٣ خطوات مرقّمة تحت بعض",v:{"t1":"جربتها بنفسي","t4":"اختار · عدّل · نزّل · شارك"}},
{l:"v-steps",p:"cream",ts:"editorial",m:"slide",dur:5,asp:"9:16",name:"خطوات · كريمي",ar:"٣ خطوات مرقّمة تحت بعض",v:{"t1":"جربتها بنفسي","t4":"قص · دمج · كروما · تصدير"}},
{l:"v-steps",p:"mint",ts:"poster",m:"blur",dur:3,asp:"9:16",name:"خطوات · نعناعي",ar:"٣ خطوات مرقّمة تحت بعض",v:{"t1":"متضيّعش وقت","t4":"افتح الأداة · ارفع الملف · عدّل · صدّر"}},
{l:"v-steps",p:"ocean",ts:"poster",m:"rise",dur:6,asp:"9:16",name:"خطوات · محيطي",ar:"٣ خطوات مرقّمة تحت بعض",v:{"t1":"أسرع طريقة","t4":"قص · دمج · كروما · تصدير"}},
{l:"v-karaoke",p:"cream",ts:"mega",m:"wipe",dur:3,asp:"9:16",name:"كاريوكي · كريمي",ar:"الكلام بيظهر كلمة كلمة",v:{"t1":"جربتها بنفسي"}},
{l:"v-karaoke",p:"mint",ts:"editorial",m:"zoom",dur:3,asp:"9:16",name:"كاريوكي · نعناعي",ar:"الكلام بيظهر كلمة كلمة",v:{"t1":"الطريقة الصح"}},
{l:"v-karaoke",p:"ocean",ts:"poster",m:"slide",dur:6,asp:"9:16",name:"كاريوكي · محيطي",ar:"الكلام بيظهر كلمة كلمة",v:{"t1":"وقف وقول آه"}},
{l:"v-karaoke",p:"sky",ts:"mega",m:"wipe",dur:6,asp:"9:16",name:"كاريوكي · سماوي",ar:"الكلام بيظهر كلمة كلمة",v:{"t1":"الطريقة الصح"}},
{l:"v-karaoke",p:"forest",ts:"compact",m:"zoom",dur:6,asp:"9:16",name:"كاريوكي · غابة",ar:"الكلام بيظهر كلمة كلمة",v:{"t1":"٣ حاجات هتغير شغلك"}},
{l:"v-karaoke",p:"slate",ts:"mega",m:"blur",dur:6,asp:"9:16",name:"كاريوكي · أردوازي",ar:"الكلام بيظهر كلمة كلمة",v:{"t1":"خد بالك من دي"}},
{l:"v-karaoke",p:"cobalt",ts:"compact",m:"snap",dur:3,asp:"9:16",name:"كاريوكي · كوبالت",ar:"الكلام بيظهر كلمة كلمة",v:{"t1":"خد بالك من دي"}},
{l:"v-karaoke",p:"mono",ts:"compact",m:"wipe",dur:6,asp:"9:16",name:"كاريوكي · أبيض وأسود",ar:"الكلام بيظهر كلمة كلمة",v:{"t1":"متضيّعش وقت"}},
{l:"v-karaoke",p:"electric",ts:"mega",m:"rise",dur:5,asp:"9:16",name:"كاريوكي · كهربي",ar:"الكلام بيظهر كلمة كلمة",v:{"t1":"جربتها بنفسي"}},
{l:"v-karaoke",p:"charcoal",ts:"mega",m:"rise",dur:3,asp:"9:16",name:"كاريوكي · فحمي",ar:"الكلام بيظهر كلمة كلمة",v:{"t1":"متضيّعش وقت"}},
{l:"v-karaoke",p:"plum",ts:"editorial",m:"fade",dur:3,asp:"9:16",name:"كاريوكي · برقوقي",ar:"الكلام بيظهر كلمة كلمة",v:{"t1":"أسرع طريقة"}},
{l:"v-karaoke",p:"teal",ts:"mega",m:"zoom",dur:3,asp:"9:16",name:"كاريوكي · فيروزي",ar:"الكلام بيظهر كلمة كلمة",v:{"t1":"جربتها بنفسي"}},
{l:"v-karaoke",p:"midnight",ts:"mega",m:"blur",dur:6,asp:"9:16",name:"كاريوكي · ليلي",ar:"الكلام بيظهر كلمة كلمة",v:{"t1":"وقف وقول آه"}},
{l:"v-karaoke",p:"aubergine",ts:"compact",m:"blur",dur:3,asp:"9:16",name:"كاريوكي · باذنجاني",ar:"الكلام بيظهر كلمة كلمة",v:{"t1":"متضيّعش وقت"}},
{l:"v-karaoke",p:"rose",ts:"poster",m:"rise",dur:5,asp:"9:16",name:"كاريوكي · وردي غامق",ar:"الكلام بيظهر كلمة كلمة",v:{"t1":"٣ حاجات هتغير شغلك"}},
{l:"v-karaoke",p:"ink",ts:"mega",m:"wipe",dur:4,asp:"9:16",name:"كاريوكي · حبري",ar:"الكلام بيظهر كلمة كلمة",v:{"t1":"وقف وقول آه"}},
{l:"v-karaoke",p:"paper",ts:"poster",m:"slide",dur:6,asp:"9:16",name:"كاريوكي · ورقي",ar:"الكلام بيظهر كلمة كلمة",v:{"t1":"وقف وقول آه"}},
{l:"v-karaoke",p:"graphite",ts:"compact",m:"fade",dur:5,asp:"9:16",name:"كاريوكي · جرافيت",ar:"الكلام بيظهر كلمة كلمة",v:{"t1":"جربتها بنفسي"}},
{l:"v-karaoke",p:"rust",ts:"editorial",m:"slide",dur:5,asp:"9:16",name:"كاريوكي · صدئي",ar:"الكلام بيظهر كلمة كلمة",v:{"t1":"وقف وقول آه"}},
{l:"v-karaoke",p:"clay",ts:"compact",m:"zoom",dur:3,asp:"9:16",name:"كاريوكي · طيني",ar:"الكلام بيظهر كلمة كلمة",v:{"t1":"وقف وقول آه"}},
{l:"v-karaoke",p:"grape",ts:"mega",m:"snap",dur:6,asp:"9:16",name:"كاريوكي · عنبري",ar:"الكلام بيظهر كلمة كلمة",v:{"t1":"٣ حاجات هتغير شغلك"}},
{l:"v-karaoke",p:"navy",ts:"mega",m:"pop",dur:5,asp:"9:16",name:"كاريوكي · كحلي",ar:"الكلام بيظهر كلمة كلمة",v:{"t1":"أسرع طريقة"}},
{l:"v-sticker",p:"clay",ts:"compact",m:"wipe",dur:6,asp:"9:16",name:"ستيكر مايل · طيني",ar:"لافتة مايلة بحواف سميكة",v:{"t1":"خد بالك من دي","t2":"اسمع للآخر"}},
{l:"v-sticker",p:"grape",ts:"poster",m:"blur",dur:5,asp:"9:16",name:"ستيكر مايل · عنبري",ar:"لافتة مايلة بحواف سميكة",v:{"t1":"الطريقة الصح","t2":"الفيديو قصير"}},
{l:"v-sticker",p:"navy",ts:"compact",m:"zoom",dur:4,asp:"9:16",name:"ستيكر مايل · كحلي",ar:"لافتة مايلة بحواف سميكة",v:{"t1":"خد بالك من دي","t2":"الفيديو قصير"}},
{l:"v-sticker",p:"wine",ts:"compact",m:"fade",dur:4,asp:"9:16",name:"ستيكر مايل · نبيتي",ar:"لافتة مايلة بحواف سميكة",v:{"t1":"خد بالك من دي","t2":"احفظ البوست"}},
{l:"v-sticker",p:"blush",ts:"poster",m:"zoom",dur:5,asp:"9:16",name:"ستيكر مايل · وردي",ar:"لافتة مايلة بحواف سميكة",v:{"t1":"خد بالك من دي","t2":"احفظ البوست"}},
{l:"v-sticker",p:"snow",ts:"mega",m:"blur",dur:4,asp:"9:16",name:"ستيكر مايل · ثلجي",ar:"لافتة مايلة بحواف سميكة",v:{"t1":"جربتها بنفسي","t2":"جرّبها النهاردة"}},
{l:"v-sticker",p:"olive",ts:"poster",m:"zoom",dur:4,asp:"9:16",name:"ستيكر مايل · زيتوني",ar:"لافتة مايلة بحواف سميكة",v:{"t1":"٣ حاجات هتغير شغلك","t2":"احفظ البوست"}},
{l:"v-sticker",p:"ivory",ts:"poster",m:"wipe",dur:6,asp:"9:16",name:"ستيكر مايل · عاجي",ar:"لافتة مايلة بحواف سميكة",v:{"t1":"وقف وقول آه","t2":"اسمع للآخر"}},
{l:"v-sticker",p:"sand",ts:"mega",m:"wipe",dur:6,asp:"9:16",name:"ستيكر مايل · رملي",ar:"لافتة مايلة بحواف سميكة",v:{"t1":"٣ حاجات هتغير شغلك","t2":"جرّبها النهاردة"}},
{l:"v-sticker",p:"cream",ts:"editorial",m:"snap",dur:3,asp:"9:16",name:"ستيكر مايل · كريمي",ar:"لافتة مايلة بحواف سميكة",v:{"t1":"جربتها بنفسي","t2":"اسمع للآخر"}},
{l:"v-sticker",p:"mint",ts:"mega",m:"pop",dur:5,asp:"9:16",name:"ستيكر مايل · نعناعي",ar:"لافتة مايلة بحواف سميكة",v:{"t1":"وقف وقول آه","t2":"الفيديو قصير"}},
{l:"v-sticker",p:"ocean",ts:"compact",m:"blur",dur:4,asp:"9:16",name:"ستيكر مايل · محيطي",ar:"لافتة مايلة بحواف سميكة",v:{"t1":"أسرع طريقة","t2":"اسمع للآخر"}},
{l:"v-sticker",p:"sky",ts:"compact",m:"rise",dur:4,asp:"9:16",name:"ستيكر مايل · سماوي",ar:"لافتة مايلة بحواف سميكة",v:{"t1":"خد بالك من دي","t2":"وفّر ساعات"}},
{l:"v-sticker",p:"forest",ts:"mega",m:"pop",dur:5,asp:"9:16",name:"ستيكر مايل · غابة",ar:"لافتة مايلة بحواف سميكة",v:{"t1":"الطريقة الصح","t2":"الفيديو قصير"}},
{l:"v-sticker",p:"slate",ts:"editorial",m:"wipe",dur:3,asp:"9:16",name:"ستيكر مايل · أردوازي",ar:"لافتة مايلة بحواف سميكة",v:{"t1":"متضيّعش وقت","t2":"احفظ البوست"}},
{l:"v-sticker",p:"cobalt",ts:"poster",m:"pop",dur:6,asp:"9:16",name:"ستيكر مايل · كوبالت",ar:"لافتة مايلة بحواف سميكة",v:{"t1":"جربتها بنفسي","t2":"الفيديو قصير"}},
{l:"v-sticker",p:"mono",ts:"editorial",m:"blur",dur:3,asp:"9:16",name:"ستيكر مايل · أبيض وأسود",ar:"لافتة مايلة بحواف سميكة",v:{"t1":"وقف وقول آه","t2":"جرّبها النهاردة"}},
{l:"v-sticker",p:"electric",ts:"editorial",m:"pop",dur:6,asp:"9:16",name:"ستيكر مايل · كهربي",ar:"لافتة مايلة بحواف سميكة",v:{"t1":"متضيّعش وقت","t2":"احفظ البوست"}},
{l:"v-sticker",p:"charcoal",ts:"editorial",m:"fade",dur:5,asp:"9:16",name:"ستيكر مايل · فحمي",ar:"لافتة مايلة بحواف سميكة",v:{"t1":"الطريقة الصح","t2":"جرّبها النهاردة"}},
{l:"v-sticker",p:"plum",ts:"mega",m:"slide",dur:4,asp:"9:16",name:"ستيكر مايل · برقوقي",ar:"لافتة مايلة بحواف سميكة",v:{"t1":"متضيّعش وقت","t2":"الفيديو قصير"}},
{l:"v-sticker",p:"teal",ts:"mega",m:"snap",dur:5,asp:"9:16",name:"ستيكر مايل · فيروزي",ar:"لافتة مايلة بحواف سميكة",v:{"t1":"الطريقة الصح","t2":"جرّبها النهاردة"}},
{l:"v-sticker",p:"midnight",ts:"compact",m:"fade",dur:5,asp:"9:16",name:"ستيكر مايل · ليلي",ar:"لافتة مايلة بحواف سميكة",v:{"t1":"أسرع طريقة","t2":"اسمع للآخر"}},
{l:"v-swipe",p:"ink",ts:"poster",m:"rise",dur:3,asp:"9:16",name:"اسحب لفوق · حبري",ar:"سهم لفوق ودعوة للسحب",v:{"t1":"خد بالك من دي","t5":"اسحب لفوق"}},
{l:"v-swipe",p:"graphite",ts:"compact",m:"wipe",dur:5,asp:"9:16",name:"اسحب لفوق · جرافيت",ar:"سهم لفوق ودعوة للسحب",v:{"t1":"جربتها بنفسي","t5":"اسحب لفوق"}},
{l:"v-swipe",p:"navy",ts:"compact",m:"wipe",dur:3,asp:"9:16",name:"اسحب لفوق · كحلي",ar:"سهم لفوق ودعوة للسحب",v:{"t1":"متضيّعش وقت","t5":"اسحب لفوق"}},
{l:"v-swipe",p:"blush",ts:"mega",m:"blur",dur:4,asp:"9:16",name:"اسحب لفوق · وردي",ar:"سهم لفوق ودعوة للسحب",v:{"t1":"وقف وقول آه","t5":"اسحب لفوق"}},
{l:"v-swipe",p:"snow",ts:"compact",m:"pop",dur:3,asp:"9:16",name:"اسحب لفوق · ثلجي",ar:"سهم لفوق ودعوة للسحب",v:{"t1":"أسرع طريقة","t5":"اسحب لفوق"}},
{l:"v-swipe",p:"olive",ts:"editorial",m:"zoom",dur:3,asp:"9:16",name:"اسحب لفوق · زيتوني",ar:"سهم لفوق ودعوة للسحب",v:{"t1":"متضيّعش وقت","t5":"شوف الفيديو"}},
{l:"v-swipe",p:"ivory",ts:"poster",m:"fade",dur:3,asp:"9:16",name:"اسحب لفوق · عاجي",ar:"سهم لفوق ودعوة للسحب",v:{"t1":"جربتها بنفسي","t5":"اسحب لفوق"}},
{l:"v-swipe",p:"sand",ts:"editorial",m:"zoom",dur:4,asp:"9:16",name:"اسحب لفوق · رملي",ar:"سهم لفوق ودعوة للسحب",v:{"t1":"الطريقة الصح","t5":"اسحب لفوق"}},
{l:"v-swipe",p:"cream",ts:"compact",m:"zoom",dur:6,asp:"9:16",name:"اسحب لفوق · كريمي",ar:"سهم لفوق ودعوة للسحب",v:{"t1":"الطريقة الصح","t5":"شوف الفيديو"}},
{l:"v-swipe",p:"sky",ts:"compact",m:"slide",dur:6,asp:"9:16",name:"اسحب لفوق · سماوي",ar:"سهم لفوق ودعوة للسحب",v:{"t1":"خد بالك من دي","t5":"شوف الفيديو"}},
{l:"v-side",p:"mint",ts:"poster",m:"rise",dur:5,asp:"9:16",name:"عمود جانبي رأسى · نعناعي",ar:"كلمة على الجنب وعنوان كبير",v:{"t1":"جربتها بنفسي","t2":"وفّر ساعات","t3":"نصيحة"}},
{l:"v-side",p:"ocean",ts:"editorial",m:"zoom",dur:3,asp:"9:16",name:"عمود جانبي رأسى · محيطي",ar:"كلمة على الجنب وعنوان كبير",v:{"t1":"خد بالك من دي","t2":"اسمع للآخر","t3":"ريلز"}},
{l:"v-side",p:"sky",ts:"compact",m:"snap",dur:3,asp:"9:16",name:"عمود جانبي رأسى · سماوي",ar:"كلمة على الجنب وعنوان كبير",v:{"t1":"أسرع طريقة","t2":"الفيديو قصير","t3":"تريك"}},
{l:"v-side",p:"forest",ts:"compact",m:"wipe",dur:3,asp:"9:16",name:"عمود جانبي رأسى · غابة",ar:"كلمة على الجنب وعنوان كبير",v:{"t1":"خد بالك من دي","t2":"وفّر ساعات","t3":"نصيحة"}},
{l:"v-side",p:"slate",ts:"mega",m:"zoom",dur:4,asp:"9:16",name:"عمود جانبي رأسى · أردوازي",ar:"كلمة على الجنب وعنوان كبير",v:{"t1":"أسرع طريقة","t2":"جرّبها النهاردة","t3":"ريلز"}},
{l:"v-side",p:"cobalt",ts:"compact",m:"blur",dur:5,asp:"9:16",name:"عمود جانبي رأسى · كوبالت",ar:"كلمة على الجنب وعنوان كبير",v:{"t1":"خد بالك من دي","t2":"احفظ البوست","t3":"نصيحة"}},
{l:"v-side",p:"mono",ts:"compact",m:"rise",dur:5,asp:"9:16",name:"عمود جانبي رأسى · أبيض وأسود",ar:"كلمة على الجنب وعنوان كبير",v:{"t1":"وقف وقول آه","t2":"وفّر ساعات","t3":"تريك"}},
{l:"v-side",p:"electric",ts:"compact",m:"wipe",dur:6,asp:"9:16",name:"عمود جانبي رأسى · كهربي",ar:"كلمة على الجنب وعنوان كبير",v:{"t1":"جربتها بنفسي","t2":"جرّبها النهاردة","t3":"٦٠ ثانية"}},
{l:"v-side",p:"charcoal",ts:"compact",m:"blur",dur:6,asp:"9:16",name:"عمود جانبي رأسى · فحمي",ar:"كلمة على الجنب وعنوان كبير",v:{"t1":"متضيّعش وقت","t2":"اسمع للآخر","t3":"ريلز"}},
{l:"v-side",p:"plum",ts:"mega",m:"pop",dur:4,asp:"9:16",name:"عمود جانبي رأسى · برقوقي",ar:"كلمة على الجنب وعنوان كبير",v:{"t1":"أسرع طريقة","t2":"احفظ البوست","t3":"ريلز"}},
{l:"v-side",p:"teal",ts:"compact",m:"zoom",dur:5,asp:"9:16",name:"عمود جانبي رأسى · فيروزي",ar:"كلمة على الجنب وعنوان كبير",v:{"t1":"جربتها بنفسي","t2":"احفظ البوست","t3":"٦٠ ثانية"}},
{l:"v-side",p:"midnight",ts:"mega",m:"slide",dur:5,asp:"9:16",name:"عمود جانبي رأسى · ليلي",ar:"كلمة على الجنب وعنوان كبير",v:{"t1":"الطريقة الصح","t2":"وفّر ساعات","t3":"تريك"}},
{l:"v-side",p:"aubergine",ts:"poster",m:"snap",dur:4,asp:"9:16",name:"عمود جانبي رأسى · باذنجاني",ar:"كلمة على الجنب وعنوان كبير",v:{"t1":"٣ حاجات هتغير شغلك","t2":"احفظ البوست","t3":"٦٠ ثانية"}},
{l:"v-side",p:"rose",ts:"poster",m:"blur",dur:4,asp:"9:16",name:"عمود جانبي رأسى · وردي غامق",ar:"كلمة على الجنب وعنوان كبير",v:{"t1":"الطريقة الصح","t2":"احفظ البوست","t3":"نصيحة"}},
{l:"v-side",p:"ink",ts:"poster",m:"slide",dur:4,asp:"9:16",name:"عمود جانبي رأسى · حبري",ar:"كلمة على الجنب وعنوان كبير",v:{"t1":"٣ حاجات هتغير شغلك","t2":"وفّر ساعات","t3":"٦٠ ثانية"}},
{l:"v-side",p:"paper",ts:"editorial",m:"zoom",dur:3,asp:"9:16",name:"عمود جانبي رأسى · ورقي",ar:"كلمة على الجنب وعنوان كبير",v:{"t1":"وقف وقول آه","t2":"الفيديو قصير","t3":"ريلز"}},
{l:"v-side",p:"graphite",ts:"poster",m:"rise",dur:6,asp:"9:16",name:"عمود جانبي رأسى · جرافيت",ar:"كلمة على الجنب وعنوان كبير",v:{"t1":"أسرع طريقة","t2":"احفظ البوست","t3":"نصيحة"}},
{l:"v-side",p:"rust",ts:"editorial",m:"rise",dur:5,asp:"9:16",name:"عمود جانبي رأسى · صدئي",ar:"كلمة على الجنب وعنوان كبير",v:{"t1":"خد بالك من دي","t2":"الفيديو قصير","t3":"تريك"}},
{l:"v-side",p:"clay",ts:"editorial",m:"zoom",dur:4,asp:"9:16",name:"عمود جانبي رأسى · طيني",ar:"كلمة على الجنب وعنوان كبير",v:{"t1":"٣ حاجات هتغير شغلك","t2":"جرّبها النهاردة","t3":"ريلز"}},
{l:"v-side",p:"grape",ts:"editorial",m:"zoom",dur:6,asp:"9:16",name:"عمود جانبي رأسى · عنبري",ar:"كلمة على الجنب وعنوان كبير",v:{"t1":"متضيّعش وقت","t2":"وفّر ساعات","t3":"نصيحة"}},
{l:"v-side",p:"navy",ts:"editorial",m:"blur",dur:6,asp:"9:16",name:"عمود جانبي رأسى · كحلي",ar:"كلمة على الجنب وعنوان كبير",v:{"t1":"متضيّعش وقت","t2":"الفيديو قصير","t3":"نصيحة"}},
{l:"v-side",p:"wine",ts:"compact",m:"snap",dur:6,asp:"9:16",name:"عمود جانبي رأسى · نبيتي",ar:"كلمة على الجنب وعنوان كبير",v:{"t1":"خد بالك من دي","t2":"وفّر ساعات","t3":"٦٠ ثانية"}},
{l:"v-list",p:"grape",ts:"mega",m:"blur",dur:6,asp:"9:16",name:"قايمة طويلة · عنبري",ar:"قايمة بنود بفواصل رفيعة",v:{"t1":"خد بالك من دي","t4":"افتح الأداة · ارفع الملف · عدّل · صدّر"}},
{l:"v-list",p:"wine",ts:"poster",m:"wipe",dur:3,asp:"9:16",name:"قايمة طويلة · نبيتي",ar:"قايمة بنود بفواصل رفيعة",v:{"t1":"جربتها بنفسي","t4":"اختار · عدّل · نزّل · شارك"}},
{l:"v-list",p:"sand",ts:"mega",m:"pop",dur:4,asp:"9:16",name:"قايمة طويلة · رملي",ar:"قايمة بنود بفواصل رفيعة",v:{"t1":"الطريقة الصح","t4":"افتح الأداة · ارفع الملف · عدّل · صدّر"}},
{l:"v-list",p:"ocean",ts:"compact",m:"wipe",dur:5,asp:"9:16",name:"قايمة طويلة · محيطي",ar:"قايمة بنود بفواصل رفيعة",v:{"t1":"وقف وقول آه","t4":"صور · فيديو · صوت · قوالب"}},
{l:"v-list",p:"sky",ts:"poster",m:"fade",dur:5,asp:"9:16",name:"قايمة طويلة · سماوي",ar:"قايمة بنود بفواصل رفيعة",v:{"t1":"وقف وقول آه","t4":"صور · فيديو · صوت · قوالب"}},
{l:"v-list",p:"forest",ts:"compact",m:"zoom",dur:4,asp:"9:16",name:"قايمة طويلة · غابة",ar:"قايمة بنود بفواصل رفيعة",v:{"t1":"جربتها بنفسي","t4":"افتح الأداة · ارفع الملف · عدّل · صدّر"}},
{l:"v-list",p:"slate",ts:"mega",m:"wipe",dur:5,asp:"9:16",name:"قايمة طويلة · أردوازي",ar:"قايمة بنود بفواصل رفيعة",v:{"t1":"الطريقة الصح","t4":"صور · فيديو · صوت · قوالب"}},
{l:"v-list",p:"cobalt",ts:"mega",m:"slide",dur:4,asp:"9:16",name:"قايمة طويلة · كوبالت",ar:"قايمة بنود بفواصل رفيعة",v:{"t1":"متضيّعش وقت","t4":"اختار · عدّل · نزّل · شارك"}},
{l:"v-list",p:"mono",ts:"editorial",m:"rise",dur:5,asp:"9:16",name:"قايمة طويلة · أبيض وأسود",ar:"قايمة بنود بفواصل رفيعة",v:{"t1":"متضيّعش وقت","t4":"صور · فيديو · صوت · قوالب"}},
{l:"v-list",p:"charcoal",ts:"compact",m:"rise",dur:3,asp:"9:16",name:"قايمة طويلة · فحمي",ar:"قايمة بنود بفواصل رفيعة",v:{"t1":"وقف وقول آه","t4":"قص · دمج · كروما · تصدير"}},
{l:"y-thumbbold",p:"teal",ts:"mega",m:"rise",dur:6,asp:"16:9",name:"ثامبنيل جسور · فيروزي",ar:"عنوان ثقيل مع بلوك لون",v:{"t1":"من الصفر للتصدير","t3":"شرح"}},
{l:"y-thumbbold",p:"midnight",ts:"mega",m:"slide",dur:6,asp:"16:9",name:"ثامبنيل جسور · ليلي",ar:"عنوان ثقيل مع بلوك لون",v:{"t1":"من الصفر للتصدير","t3":"جديد"}},
{l:"y-thumbbold",p:"aubergine",ts:"mega",m:"zoom",dur:6,asp:"16:9",name:"ثامبنيل جسور · باذنجاني",ar:"عنوان ثقيل مع بلوك لون",v:{"t1":"اعمل فيديو في ٥ دقايق","t3":"توب ٧"}},
{l:"y-thumbbold",p:"rose",ts:"compact",m:"snap",dur:5,asp:"16:9",name:"ثامبنيل جسور · وردي غامق",ar:"عنوان ثقيل مع بلوك لون",v:{"t1":"من الصفر للتصدير","t3":"توب ٧"}},
{l:"y-thumbbold",p:"ink",ts:"compact",m:"slide",dur:4,asp:"16:9",name:"ثامبنيل جسور · حبري",ar:"عنوان ثقيل مع بلوك لون",v:{"t1":"من الصفر للتصدير","t3":"توب ٧"}},
{l:"y-thumbbold",p:"paper",ts:"editorial",m:"blur",dur:4,asp:"16:9",name:"ثامبنيل جسور · ورقي",ar:"عنوان ثقيل مع بلوك لون",v:{"t1":"الأداة اللي بتوفر وقتك","t3":"توب ٧"}},
{l:"y-thumbbold",p:"graphite",ts:"mega",m:"zoom",dur:6,asp:"16:9",name:"ثامبنيل جسور · جرافيت",ar:"عنوان ثقيل مع بلوك لون",v:{"t1":"من الصفر للتصدير","t3":"توب ٧"}},
{l:"y-thumbbold",p:"rust",ts:"compact",m:"zoom",dur:5,asp:"16:9",name:"ثامبنيل جسور · صدئي",ar:"عنوان ثقيل مع بلوك لون",v:{"t1":"الأداة اللي بتوفر وقتك","t3":"شرح"}},
{l:"y-thumbbold",p:"clay",ts:"poster",m:"fade",dur:5,asp:"16:9",name:"ثامبنيل جسور · طيني",ar:"عنوان ثقيل مع بلوك لون",v:{"t1":"من الصفر للتصدير","t3":"شرح"}},
{l:"y-thumbbold",p:"grape",ts:"mega",m:"rise",dur:3,asp:"16:9",name:"ثامبنيل جسور · عنبري",ar:"عنوان ثقيل مع بلوك لون",v:{"t1":"اعمل فيديو في ٥ دقايق","t3":"شرح"}},
{l:"y-thumbbold",p:"navy",ts:"poster",m:"pop",dur:4,asp:"16:9",name:"ثامبنيل جسور · كحلي",ar:"عنوان ثقيل مع بلوك لون",v:{"t1":"من الصفر للتصدير","t3":"جديد"}},
{l:"y-thumbbold",p:"wine",ts:"mega",m:"pop",dur:3,asp:"16:9",name:"ثامبنيل جسور · نبيتي",ar:"عنوان ثقيل مع بلوك لون",v:{"t1":"أسرع طريقة للمونتاج","t3":"توب ٧"}},
{l:"y-thumbbold",p:"blush",ts:"mega",m:"wipe",dur:4,asp:"16:9",name:"ثامبنيل جسور · وردي",ar:"عنوان ثقيل مع بلوك لون",v:{"t1":"أسرع طريقة للمونتاج","t3":"توب ٧"}},
{l:"y-thumbbold",p:"snow",ts:"compact",m:"zoom",dur:3,asp:"16:9",name:"ثامبنيل جسور · ثلجي",ar:"عنوان ثقيل مع بلوك لون",v:{"t1":"أسرع طريقة للمونتاج","t3":"شرح"}},
{l:"y-thumbbold",p:"olive",ts:"mega",m:"pop",dur:6,asp:"16:9",name:"ثامبنيل جسور · زيتوني",ar:"عنوان ثقيل مع بلوك لون",v:{"t1":"أسرع طريقة للمونتاج","t3":"توب ٧"}},
{l:"y-thumbbold",p:"ivory",ts:"compact",m:"blur",dur:5,asp:"16:9",name:"ثامبنيل جسور · عاجي",ar:"عنوان ثقيل مع بلوك لون",v:{"t1":"اعمل فيديو في ٥ دقايق","t3":"توب ٧"}},
{l:"y-thumbbold",p:"sand",ts:"mega",m:"slide",dur:3,asp:"16:9",name:"ثامبنيل جسور · رملي",ar:"عنوان ثقيل مع بلوك لون",v:{"t1":"٧ أدوات مجانية","t3":"جديد"}},
{l:"y-thumbbold",p:"cream",ts:"poster",m:"pop",dur:4,asp:"16:9",name:"ثامبنيل جسور · كريمي",ar:"عنوان ثقيل مع بلوك لون",v:{"t1":"الأداة اللي بتوفر وقتك","t3":"جديد"}},
{l:"y-thumbbold",p:"mint",ts:"compact",m:"blur",dur:3,asp:"16:9",name:"ثامبنيل جسور · نعناعي",ar:"عنوان ثقيل مع بلوك لون",v:{"t1":"٧ أدوات مجانية","t3":"توب ٧"}},
{l:"y-thumbbold",p:"ocean",ts:"poster",m:"snap",dur:5,asp:"16:9",name:"ثامبنيل جسور · محيطي",ar:"عنوان ثقيل مع بلوك لون",v:{"t1":"اعمل فيديو في ٥ دقايق","t3":"جديد"}},
{l:"y-thumbbold",p:"sky",ts:"editorial",m:"fade",dur:6,asp:"16:9",name:"ثامبنيل جسور · سماوي",ar:"عنوان ثقيل مع بلوك لون",v:{"t1":"اعمل فيديو في ٥ دقايق","t3":"جديد"}},
{l:"y-thumbbold",p:"forest",ts:"mega",m:"rise",dur:3,asp:"16:9",name:"ثامبنيل جسور · غابة",ar:"عنوان ثقيل مع بلوك لون",v:{"t1":"٧ أدوات مجانية","t3":"جديد"}},
{l:"y-arrow",p:"sky",ts:"poster",m:"rise",dur:6,asp:"16:9",name:"ثامبنيل سهم · سماوي",ar:"عنوان وسهم عريض على جنب",v:{"t1":"أسرع طريقة للمونتاج","t2":"شرح كامل"}},
{l:"y-arrow",p:"ink",ts:"mega",m:"snap",dur:5,asp:"16:9",name:"ثامبنيل سهم · حبري",ar:"عنوان وسهم عريض على جنب",v:{"t1":"٧ أدوات مجانية","t2":"خطوة بخطوة"}},
{l:"y-arrow",p:"rust",ts:"compact",m:"wipe",dur:6,asp:"16:9",name:"ثامبنيل سهم · صدئي",ar:"عنوان وسهم عريض على جنب",v:{"t1":"أسرع طريقة للمونتاج","t2":"شرح كامل"}},
{l:"y-arrow",p:"blush",ts:"poster",m:"rise",dur:5,asp:"16:9",name:"ثامبنيل سهم · وردي",ar:"عنوان وسهم عريض على جنب",v:{"t1":"٧ أدوات مجانية","t2":"من غير فلوس"}},
{l:"y-split",p:"navy",ts:"editorial",m:"fade",dur:6,asp:"16:9",name:"ثامبنيل مقسوم · كحلي",ar:"نص لون ونص صورة بلون ورقم",v:{"t1":"أسرع طريقة للمونتاج","t2":"من غير فلوس","t6":"10"}},
{l:"y-split",p:"wine",ts:"compact",m:"blur",dur:4,asp:"16:9",name:"ثامبنيل مقسوم · نبيتي",ar:"نص لون ونص صورة بلون ورقم",v:{"t1":"الأداة اللي بتوفر وقتك","t2":"خطوة بخطوة","t6":"5"}},
{l:"y-split",p:"blush",ts:"editorial",m:"pop",dur:4,asp:"16:9",name:"ثامبنيل مقسوم · وردي",ar:"نص لون ونص صورة بلون ورقم",v:{"t1":"من الصفر للتصدير","t2":"شرح كامل","t6":"7"}},
{l:"y-split",p:"snow",ts:"mega",m:"snap",dur:4,asp:"16:9",name:"ثامبنيل مقسوم · ثلجي",ar:"نص لون ونص صورة بلون ورقم",v:{"t1":"أسرع طريقة للمونتاج","t2":"خطوة بخطوة","t6":"5"}},
{l:"y-split",p:"olive",ts:"compact",m:"zoom",dur:6,asp:"16:9",name:"ثامبنيل مقسوم · زيتوني",ar:"نص لون ونص صورة بلون ورقم",v:{"t1":"٧ أدوات مجانية","t2":"شرح كامل","t6":"7"}},
{l:"y-split",p:"ivory",ts:"mega",m:"wipe",dur:4,asp:"16:9",name:"ثامبنيل مقسوم · عاجي",ar:"نص لون ونص صورة بلون ورقم",v:{"t1":"الأداة اللي بتوفر وقتك","t2":"شرح كامل","t6":"7"}},
{l:"y-split",p:"sand",ts:"editorial",m:"snap",dur:5,asp:"16:9",name:"ثامبنيل مقسوم · رملي",ar:"نص لون ونص صورة بلون ورقم",v:{"t1":"الأداة اللي بتوفر وقتك","t2":"من غير فلوس","t6":"10"}},
{l:"y-split",p:"cream",ts:"editorial",m:"zoom",dur:4,asp:"16:9",name:"ثامبنيل مقسوم · كريمي",ar:"نص لون ونص صورة بلون ورقم",v:{"t1":"أسرع طريقة للمونتاج","t2":"من غير فلوس","t6":"10"}},
{l:"y-split",p:"mint",ts:"mega",m:"rise",dur:4,asp:"16:9",name:"ثامبنيل مقسوم · نعناعي",ar:"نص لون ونص صورة بلون ورقم",v:{"t1":"أسرع طريقة للمونتاج","t2":"من غير فلوس","t6":"10"}},
{l:"y-split",p:"ocean",ts:"editorial",m:"wipe",dur:4,asp:"16:9",name:"ثامبنيل مقسوم · محيطي",ar:"نص لون ونص صورة بلون ورقم",v:{"t1":"الأداة اللي بتوفر وقتك","t2":"من غير فلوس","t6":"10"}},
{l:"y-split",p:"sky",ts:"compact",m:"zoom",dur:4,asp:"16:9",name:"ثامبنيل مقسوم · سماوي",ar:"نص لون ونص صورة بلون ورقم",v:{"t1":"من الصفر للتصدير","t2":"شرح كامل","t6":"7"}},
{l:"y-split",p:"forest",ts:"poster",m:"fade",dur:4,asp:"16:9",name:"ثامبنيل مقسوم · غابة",ar:"نص لون ونص صورة بلون ورقم",v:{"t1":"أسرع طريقة للمونتاج","t2":"خطوة بخطوة","t6":"5"}},
{l:"y-split",p:"slate",ts:"mega",m:"zoom",dur:5,asp:"16:9",name:"ثامبنيل مقسوم · أردوازي",ar:"نص لون ونص صورة بلون ورقم",v:{"t1":"أسرع طريقة للمونتاج","t2":"شرح كامل","t6":"7"}},
{l:"y-split",p:"cobalt",ts:"mega",m:"snap",dur:5,asp:"16:9",name:"ثامبنيل مقسوم · كوبالت",ar:"نص لون ونص صورة بلون ورقم",v:{"t1":"الأداة اللي بتوفر وقتك","t2":"شرح كامل","t6":"7"}},
{l:"y-split",p:"mono",ts:"editorial",m:"snap",dur:5,asp:"16:9",name:"ثامبنيل مقسوم · أبيض وأسود",ar:"نص لون ونص صورة بلون ورقم",v:{"t1":"اعمل فيديو في ٥ دقايق","t2":"من غير فلوس","t6":"10"}},
{l:"y-split",p:"electric",ts:"poster",m:"zoom",dur:3,asp:"16:9",name:"ثامبنيل مقسوم · كهربي",ar:"نص لون ونص صورة بلون ورقم",v:{"t1":"من الصفر للتصدير","t2":"خطوة بخطوة","t6":"5"}},
{l:"y-split",p:"charcoal",ts:"compact",m:"snap",dur:4,asp:"16:9",name:"ثامبنيل مقسوم · فحمي",ar:"نص لون ونص صورة بلون ورقم",v:{"t1":"اعمل فيديو في ٥ دقايق","t2":"شرح كامل","t6":"7"}},
{l:"y-split",p:"plum",ts:"mega",m:"snap",dur:3,asp:"16:9",name:"ثامبنيل مقسوم · برقوقي",ar:"نص لون ونص صورة بلون ورقم",v:{"t1":"اعمل فيديو في ٥ دقايق","t2":"خطوة بخطوة","t6":"5"}},
{l:"y-split",p:"teal",ts:"poster",m:"fade",dur:6,asp:"16:9",name:"ثامبنيل مقسوم · فيروزي",ar:"نص لون ونص صورة بلون ورقم",v:{"t1":"أسرع طريقة للمونتاج","t2":"شرح كامل","t6":"7"}},
{l:"y-split",p:"midnight",ts:"editorial",m:"fade",dur:5,asp:"16:9",name:"ثامبنيل مقسوم · ليلي",ar:"نص لون ونص صورة بلون ورقم",v:{"t1":"اعمل فيديو في ٥ دقايق","t2":"شرح كامل","t6":"7"}},
{l:"y-split",p:"aubergine",ts:"mega",m:"blur",dur:3,asp:"16:9",name:"ثامبنيل مقسوم · باذنجاني",ar:"نص لون ونص صورة بلون ورقم",v:{"t1":"من الصفر للتصدير","t2":"شرح كامل","t6":"7"}},
{l:"y-split",p:"rose",ts:"poster",m:"blur",dur:3,asp:"16:9",name:"ثامبنيل مقسوم · وردي غامق",ar:"نص لون ونص صورة بلون ورقم",v:{"t1":"من الصفر للتصدير","t2":"خطوة بخطوة","t6":"5"}},
{l:"y-endcard",p:"rose",ts:"editorial",m:"slide",dur:4,asp:"16:9",name:"كارت نهاية · وردي غامق",ar:"مربعين: فيديو تالي ودعوة",v:{"t1":"اعمل فيديو في ٥ دقايق","t2":"خطوة بخطوة","t5":"شوف الفيديو"}},
{l:"y-endcard",p:"ink",ts:"compact",m:"rise",dur:6,asp:"16:9",name:"كارت نهاية · حبري",ar:"مربعين: فيديو تالي ودعوة",v:{"t1":"٧ أدوات مجانية","t2":"من غير فلوس","t5":"شوف الفيديو"}},
{l:"y-endcard",p:"grape",ts:"poster",m:"fade",dur:3,asp:"16:9",name:"كارت نهاية · عنبري",ar:"مربعين: فيديو تالي ودعوة",v:{"t1":"أسرع طريقة للمونتاج","t2":"من غير فلوس","t5":"شوف الفيديو"}},
{l:"y-endcard",p:"navy",ts:"poster",m:"snap",dur:3,asp:"16:9",name:"كارت نهاية · كحلي",ar:"مربعين: فيديو تالي ودعوة",v:{"t1":"الأداة اللي بتوفر وقتك","t2":"من غير فلوس","t5":"شوف الفيديو"}},
{l:"y-endcard",p:"wine",ts:"poster",m:"zoom",dur:4,asp:"16:9",name:"كارت نهاية · نبيتي",ar:"مربعين: فيديو تالي ودعوة",v:{"t1":"٧ أدوات مجانية","t2":"شرح كامل","t5":"شوف الفيديو"}},
{l:"y-endcard",p:"blush",ts:"mega",m:"rise",dur:3,asp:"16:9",name:"كارت نهاية · وردي",ar:"مربعين: فيديو تالي ودعوة",v:{"t1":"الأداة اللي بتوفر وقتك","t2":"شرح كامل","t5":"شوف الفيديو"}},
{l:"y-endcard",p:"snow",ts:"compact",m:"slide",dur:3,asp:"16:9",name:"كارت نهاية · ثلجي",ar:"مربعين: فيديو تالي ودعوة",v:{"t1":"أسرع طريقة للمونتاج","t2":"من غير فلوس","t5":"شوف الفيديو"}},
{l:"y-endcard",p:"olive",ts:"mega",m:"slide",dur:6,asp:"16:9",name:"كارت نهاية · زيتوني",ar:"مربعين: فيديو تالي ودعوة",v:{"t1":"أسرع طريقة للمونتاج","t2":"شرح كامل","t5":"اشترك"}},
{l:"y-endcard",p:"sand",ts:"compact",m:"slide",dur:6,asp:"16:9",name:"كارت نهاية · رملي",ar:"مربعين: فيديو تالي ودعوة",v:{"t1":"الأداة اللي بتوفر وقتك","t2":"شرح كامل","t5":"شوف الفيديو"}},
{l:"y-endcard",p:"cream",ts:"mega",m:"fade",dur:5,asp:"16:9",name:"كارت نهاية · كريمي",ar:"مربعين: فيديو تالي ودعوة",v:{"t1":"٧ أدوات مجانية","t2":"شرح كامل","t5":"اشترك"}},
{l:"y-endcard",p:"mint",ts:"compact",m:"rise",dur:5,asp:"16:9",name:"كارت نهاية · نعناعي",ar:"مربعين: فيديو تالي ودعوة",v:{"t1":"الأداة اللي بتوفر وقتك","t2":"شرح كامل","t5":"شوف الفيديو"}},
{l:"y-endcard",p:"slate",ts:"compact",m:"wipe",dur:5,asp:"16:9",name:"كارت نهاية · أردوازي",ar:"مربعين: فيديو تالي ودعوة",v:{"t1":"من الصفر للتصدير","t2":"خطوة بخطوة","t5":"اشترك"}},
{l:"q-badge",p:"sky",ts:"poster",m:"wipe",dur:5,asp:"1:1",name:"دايرة ونص · سماوي",ar:"نص حوالين دايرة في المربع",v:{"t1":"عرض الأسبوع","t2":"اختار وعدّل وصدّر","t3":"جديد"}},
{l:"q-badge",p:"forest",ts:"compact",m:"fade",dur:5,asp:"1:1",name:"دايرة ونص · غابة",ar:"نص حوالين دايرة في المربع",v:{"t1":"بوست النهاردة","t2":"بدون تصميم من الأول","t3":"معلومة"}},
{l:"q-badge",p:"slate",ts:"poster",m:"wipe",dur:5,asp:"1:1",name:"دايرة ونص · أردوازي",ar:"نص حوالين دايرة في المربع",v:{"t1":"قوالب جاهزة","t2":"٣ ثواني وخلاص","t3":"معلومة"}},
{l:"q-badge",p:"cobalt",ts:"editorial",m:"fade",dur:6,asp:"1:1",name:"دايرة ونص · كوبالت",ar:"نص حوالين دايرة في المربع",v:{"t1":"عرض الأسبوع","t2":"على الموبايل","t3":"معلومة"}},
{l:"q-badge",p:"mono",ts:"compact",m:"fade",dur:5,asp:"1:1",name:"دايرة ونص · أبيض وأسود",ar:"نص حوالين دايرة في المربع",v:{"t1":"بوست النهاردة","t2":"اختار وعدّل وصدّر","t3":"جديد"}},
{l:"q-badge",p:"electric",ts:"editorial",m:"snap",dur:3,asp:"1:1",name:"دايرة ونص · كهربي",ar:"نص حوالين دايرة في المربع",v:{"t1":"معلومة سريعة","t2":"بدون تصميم من الأول","t3":"عرض"}},
{l:"q-badge",p:"charcoal",ts:"compact",m:"pop",dur:4,asp:"1:1",name:"دايرة ونص · فحمي",ar:"نص حوالين دايرة في المربع",v:{"t1":"بوست النهاردة","t2":"٣ ثواني وخلاص","t3":"عرض"}},
{l:"q-badge",p:"plum",ts:"mega",m:"blur",dur:6,asp:"1:1",name:"دايرة ونص · برقوقي",ar:"نص حوالين دايرة في المربع",v:{"t1":"ستوري جديد","t2":"٣ ثواني وخلاص","t3":"جديد"}},
{l:"q-badge",p:"teal",ts:"compact",m:"blur",dur:5,asp:"1:1",name:"دايرة ونص · فيروزي",ar:"نص حوالين دايرة في المربع",v:{"t1":"عرض الأسبوع","t2":"على الموبايل","t3":"جديد"}},
{l:"q-badge",p:"midnight",ts:"mega",m:"wipe",dur:3,asp:"1:1",name:"دايرة ونص · ليلي",ar:"نص حوالين دايرة في المربع",v:{"t1":"ستوري جديد","t2":"٣ ثواني وخلاص","t3":"عرض"}},
{l:"q-badge",p:"aubergine",ts:"poster",m:"fade",dur:6,asp:"1:1",name:"دايرة ونص · باذنجاني",ar:"نص حوالين دايرة في المربع",v:{"t1":"بوست النهاردة","t2":"بدون تصميم من الأول","t3":"معلومة"}},
{l:"q-badge",p:"rose",ts:"mega",m:"zoom",dur:5,asp:"1:1",name:"دايرة ونص · وردي غامق",ar:"نص حوالين دايرة في المربع",v:{"t1":"عرض الأسبوع","t2":"بدون تصميم من الأول","t3":"عرض"}},
{l:"q-badge",p:"ink",ts:"compact",m:"blur",dur:3,asp:"1:1",name:"دايرة ونص · حبري",ar:"نص حوالين دايرة في المربع",v:{"t1":"عرض الأسبوع","t2":"بدون تصميم من الأول","t3":"معلومة"}},
{l:"q-badge",p:"paper",ts:"poster",m:"wipe",dur:6,asp:"1:1",name:"دايرة ونص · ورقي",ar:"نص حوالين دايرة في المربع",v:{"t1":"عرض الأسبوع","t2":"اختار وعدّل وصدّر","t3":"معلومة"}},
{l:"q-badge",p:"graphite",ts:"compact",m:"rise",dur:4,asp:"1:1",name:"دايرة ونص · جرافيت",ar:"نص حوالين دايرة في المربع",v:{"t1":"ستوري جديد","t2":"على الموبايل","t3":"جديد"}},
{l:"q-badge",p:"rust",ts:"mega",m:"fade",dur:6,asp:"1:1",name:"دايرة ونص · صدئي",ar:"نص حوالين دايرة في المربع",v:{"t1":"بوست النهاردة","t2":"٣ ثواني وخلاص","t3":"معلومة"}},
{l:"q-badge",p:"clay",ts:"editorial",m:"zoom",dur:3,asp:"1:1",name:"دايرة ونص · طيني",ar:"نص حوالين دايرة في المربع",v:{"t1":"ستوري جديد","t2":"اختار وعدّل وصدّر","t3":"جديد"}},
{l:"q-badge",p:"grape",ts:"poster",m:"pop",dur:4,asp:"1:1",name:"دايرة ونص · عنبري",ar:"نص حوالين دايرة في المربع",v:{"t1":"معلومة سريعة","t2":"على الموبايل","t3":"جديد"}},
{l:"q-badge",p:"navy",ts:"mega",m:"pop",dur:3,asp:"1:1",name:"دايرة ونص · كحلي",ar:"نص حوالين دايرة في المربع",v:{"t1":"عرض الأسبوع","t2":"على الموبايل","t3":"عرض"}},
{l:"q-badge",p:"wine",ts:"poster",m:"fade",dur:6,asp:"1:1",name:"دايرة ونص · نبيتي",ar:"نص حوالين دايرة في المربع",v:{"t1":"معلومة سريعة","t2":"على الموبايل","t3":"معلومة"}},
{l:"q-badge",p:"blush",ts:"compact",m:"rise",dur:4,asp:"1:1",name:"دايرة ونص · وردي",ar:"نص حوالين دايرة في المربع",v:{"t1":"بوست النهاردة","t2":"على الموبايل","t3":"عرض"}},
{l:"q-badge",p:"snow",ts:"compact",m:"pop",dur:4,asp:"1:1",name:"دايرة ونص · ثلجي",ar:"نص حوالين دايرة في المربع",v:{"t1":"قوالب جاهزة","t2":"بدون تصميم من الأول","t3":"معلومة"}},
{l:"q-grid",p:"wine",ts:"mega",m:"snap",dur:4,asp:"1:1",name:"أربع مربعات · نبيتي",ar:"٢×٢ بلوكات بعناوين",v:{"t1":"ستوري جديد","t4":"صور · فيديو · نص · صوت"}},
{l:"q-grid",p:"blush",ts:"mega",m:"wipe",dur:4,asp:"1:1",name:"أربع مربعات · وردي",ar:"٢×٢ بلوكات بعناوين",v:{"t1":"عرض الأسبوع","t4":"صور · فيديو · نص · صوت"}},
{l:"q-grid",p:"snow",ts:"compact",m:"fade",dur:3,asp:"1:1",name:"أربع مربعات · ثلجي",ar:"٢×٢ بلوكات بعناوين",v:{"t1":"عرض الأسبوع","t4":"صور · فيديو · نص · صوت"}},
{l:"q-grid",p:"olive",ts:"editorial",m:"zoom",dur:6,asp:"1:1",name:"أربع مربعات · زيتوني",ar:"٢×٢ بلوكات بعناوين",v:{"t1":"بوست النهاردة","t4":"سريع · سهل · مجاني · عربي"}},
{l:"q-grid",p:"ivory",ts:"compact",m:"pop",dur:3,asp:"1:1",name:"أربع مربعات · عاجي",ar:"٢×٢ بلوكات بعناوين",v:{"t1":"عرض الأسبوع","t4":"صور · فيديو · نص · صوت"}},
{l:"q-grid",p:"sand",ts:"compact",m:"zoom",dur:5,asp:"1:1",name:"أربع مربعات · رملي",ar:"٢×٢ بلوكات بعناوين",v:{"t1":"ستوري جديد","t4":"صور · فيديو · نص · صوت"}},
{l:"q-grid",p:"cream",ts:"editorial",m:"slide",dur:3,asp:"1:1",name:"أربع مربعات · كريمي",ar:"٢×٢ بلوكات بعناوين",v:{"t1":"بوست النهاردة","t4":"سريع · سهل · مجاني · عربي"}},
{l:"q-grid",p:"mint",ts:"compact",m:"wipe",dur:5,asp:"1:1",name:"أربع مربعات · نعناعي",ar:"٢×٢ بلوكات بعناوين",v:{"t1":"معلومة سريعة","t4":"صور · فيديو · نص · صوت"}},
{l:"q-grid",p:"ocean",ts:"editorial",m:"fade",dur:6,asp:"1:1",name:"أربع مربعات · محيطي",ar:"٢×٢ بلوكات بعناوين",v:{"t1":"معلومة سريعة","t4":"سريع · سهل · مجاني · عربي"}},
{l:"q-grid",p:"sky",ts:"compact",m:"rise",dur:5,asp:"1:1",name:"أربع مربعات · سماوي",ar:"٢×٢ بلوكات بعناوين",v:{"t1":"قوالب جاهزة","t4":"سريع · سهل · مجاني · عربي"}},
{l:"q-grid",p:"forest",ts:"compact",m:"pop",dur:5,asp:"1:1",name:"أربع مربعات · غابة",ar:"٢×٢ بلوكات بعناوين",v:{"t1":"بوست النهاردة","t4":"صور · فيديو · نص · صوت"}},
{l:"q-grid",p:"slate",ts:"editorial",m:"slide",dur:3,asp:"1:1",name:"أربع مربعات · أردوازي",ar:"٢×٢ بلوكات بعناوين",v:{"t1":"معلومة سريعة","t4":"سريع · سهل · مجاني · عربي"}},
{l:"q-grid",p:"cobalt",ts:"poster",m:"slide",dur:3,asp:"1:1",name:"أربع مربعات · كوبالت",ar:"٢×٢ بلوكات بعناوين",v:{"t1":"ستوري جديد","t4":"صور · فيديو · نص · صوت"}},
{l:"q-grid",p:"mono",ts:"mega",m:"pop",dur:4,asp:"1:1",name:"أربع مربعات · أبيض وأسود",ar:"٢×٢ بلوكات بعناوين",v:{"t1":"معلومة سريعة","t4":"سريع · سهل · مجاني · عربي"}},
{l:"q-grid",p:"electric",ts:"editorial",m:"fade",dur:5,asp:"1:1",name:"أربع مربعات · كهربي",ar:"٢×٢ بلوكات بعناوين",v:{"t1":"قوالب جاهزة","t4":"صور · فيديو · نص · صوت"}},
{l:"q-grid",p:"charcoal",ts:"compact",m:"zoom",dur:6,asp:"1:1",name:"أربع مربعات · فحمي",ar:"٢×٢ بلوكات بعناوين",v:{"t1":"عرض الأسبوع","t4":"سريع · سهل · مجاني · عربي"}},
{l:"q-grid",p:"plum",ts:"compact",m:"pop",dur:5,asp:"1:1",name:"أربع مربعات · برقوقي",ar:"٢×٢ بلوكات بعناوين",v:{"t1":"بوست النهاردة","t4":"سريع · سهل · مجاني · عربي"}},
{l:"q-grid",p:"teal",ts:"editorial",m:"slide",dur:6,asp:"1:1",name:"أربع مربعات · فيروزي",ar:"٢×٢ بلوكات بعناوين",v:{"t1":"قوالب جاهزة","t4":"صور · فيديو · نص · صوت"}},
{l:"q-grid",p:"midnight",ts:"compact",m:"blur",dur:3,asp:"1:1",name:"أربع مربعات · ليلي",ar:"٢×٢ بلوكات بعناوين",v:{"t1":"عرض الأسبوع","t4":"سريع · سهل · مجاني · عربي"}},
{l:"q-grid",p:"aubergine",ts:"mega",m:"rise",dur:6,asp:"1:1",name:"أربع مربعات · باذنجاني",ar:"٢×٢ بلوكات بعناوين",v:{"t1":"قوالب جاهزة","t4":"صور · فيديو · نص · صوت"}},
{l:"q-grid",p:"rose",ts:"mega",m:"snap",dur:5,asp:"1:1",name:"أربع مربعات · وردي غامق",ar:"٢×٢ بلوكات بعناوين",v:{"t1":"بوست النهاردة","t4":"صور · فيديو · نص · صوت"}},
{l:"q-grid",p:"ink",ts:"poster",m:"blur",dur:6,asp:"1:1",name:"أربع مربعات · حبري",ar:"٢×٢ بلوكات بعناوين",v:{"t1":"قوالب جاهزة","t4":"صور · فيديو · نص · صوت"}},
{l:"q-stat",p:"aubergine",ts:"mega",m:"rise",dur:6,asp:"1:1",name:"رقم كبير · باذنجاني",ar:"إحصائية برقم ضخم وسطر تحت",v:{"t6":"70","t1":"معلومة سريعة","t2":"على الموبايل"}},
{l:"q-stat",p:"rose",ts:"mega",m:"rise",dur:5,asp:"1:1",name:"رقم كبير · وردي غامق",ar:"إحصائية برقم ضخم وسطر تحت",v:{"t6":"70","t1":"معلومة سريعة","t2":"على الموبايل"}},
{l:"q-stat",p:"ink",ts:"compact",m:"fade",dur:6,asp:"1:1",name:"رقم كبير · حبري",ar:"إحصائية برقم ضخم وسطر تحت",v:{"t6":"90","t1":"معلومة سريعة","t2":"على الموبايل"}},
{l:"q-stat",p:"paper",ts:"compact",m:"slide",dur:5,asp:"1:1",name:"رقم كبير · ورقي",ar:"إحصائية برقم ضخم وسطر تحت",v:{"t6":"70","t1":"عرض الأسبوع","t2":"اختار وعدّل وصدّر"}},
{l:"q-stat",p:"graphite",ts:"compact",m:"zoom",dur:4,asp:"1:1",name:"رقم كبير · جرافيت",ar:"إحصائية برقم ضخم وسطر تحت",v:{"t6":"50","t1":"عرض الأسبوع","t2":"على الموبايل"}},
{l:"q-stat",p:"rust",ts:"mega",m:"fade",dur:6,asp:"1:1",name:"رقم كبير · صدئي",ar:"إحصائية برقم ضخم وسطر تحت",v:{"t6":"90","t1":"ستوري جديد","t2":"٣ ثواني وخلاص"}},
{l:"q-stat",p:"clay",ts:"compact",m:"rise",dur:5,asp:"1:1",name:"رقم كبير · طيني",ar:"إحصائية برقم ضخم وسطر تحت",v:{"t6":"50","t1":"ستوري جديد","t2":"٣ ثواني وخلاص"}},
{l:"q-stat",p:"grape",ts:"poster",m:"zoom",dur:4,asp:"1:1",name:"رقم كبير · عنبري",ar:"إحصائية برقم ضخم وسطر تحت",v:{"t6":"90","t1":"معلومة سريعة","t2":"على الموبايل"}},
{l:"q-stat",p:"navy",ts:"compact",m:"blur",dur:4,asp:"1:1",name:"رقم كبير · كحلي",ar:"إحصائية برقم ضخم وسطر تحت",v:{"t6":"90","t1":"عرض الأسبوع","t2":"على الموبايل"}},
{l:"q-stat",p:"wine",ts:"poster",m:"pop",dur:6,asp:"1:1",name:"رقم كبير · نبيتي",ar:"إحصائية برقم ضخم وسطر تحت",v:{"t6":"90","t1":"بوست النهاردة","t2":"بدون تصميم من الأول"}},
{l:"q-stat",p:"blush",ts:"mega",m:"rise",dur:3,asp:"1:1",name:"رقم كبير · وردي",ar:"إحصائية برقم ضخم وسطر تحت",v:{"t6":"70","t1":"معلومة سريعة","t2":"بدون تصميم من الأول"}},
{l:"q-stat",p:"snow",ts:"mega",m:"snap",dur:5,asp:"1:1",name:"رقم كبير · ثلجي",ar:"إحصائية برقم ضخم وسطر تحت",v:{"t6":"70","t1":"معلومة سريعة","t2":"بدون تصميم من الأول"}},
{l:"q-stat",p:"olive",ts:"poster",m:"pop",dur:3,asp:"1:1",name:"رقم كبير · زيتوني",ar:"إحصائية برقم ضخم وسطر تحت",v:{"t6":"50","t1":"قوالب جاهزة","t2":"اختار وعدّل وصدّر"}},
{l:"q-stat",p:"ivory",ts:"editorial",m:"blur",dur:5,asp:"1:1",name:"رقم كبير · عاجي",ar:"إحصائية برقم ضخم وسطر تحت",v:{"t6":"50","t1":"عرض الأسبوع","t2":"على الموبايل"}},
{l:"q-stat",p:"sand",ts:"mega",m:"blur",dur:3,asp:"1:1",name:"رقم كبير · رملي",ar:"إحصائية برقم ضخم وسطر تحت",v:{"t6":"50","t1":"قوالب جاهزة","t2":"بدون تصميم من الأول"}},
{l:"q-stat",p:"cream",ts:"poster",m:"snap",dur:5,asp:"1:1",name:"رقم كبير · كريمي",ar:"إحصائية برقم ضخم وسطر تحت",v:{"t6":"50","t1":"معلومة سريعة","t2":"٣ ثواني وخلاص"}},
{l:"q-stat",p:"mint",ts:"compact",m:"wipe",dur:3,asp:"1:1",name:"رقم كبير · نعناعي",ar:"إحصائية برقم ضخم وسطر تحت",v:{"t6":"50","t1":"ستوري جديد","t2":"على الموبايل"}},
{l:"q-stat",p:"ocean",ts:"mega",m:"wipe",dur:3,asp:"1:1",name:"رقم كبير · محيطي",ar:"إحصائية برقم ضخم وسطر تحت",v:{"t6":"50","t1":"بوست النهاردة","t2":"اختار وعدّل وصدّر"}},
{l:"q-stat",p:"sky",ts:"editorial",m:"wipe",dur:6,asp:"1:1",name:"رقم كبير · سماوي",ar:"إحصائية برقم ضخم وسطر تحت",v:{"t6":"50","t1":"بوست النهاردة","t2":"اختار وعدّل وصدّر"}},
{l:"q-stat",p:"forest",ts:"poster",m:"slide",dur:5,asp:"1:1",name:"رقم كبير · غابة",ar:"إحصائية برقم ضخم وسطر تحت",v:{"t6":"90","t1":"بوست النهاردة","t2":"على الموبايل"}},
{l:"q-stat",p:"slate",ts:"mega",m:"rise",dur:6,asp:"1:1",name:"رقم كبير · أردوازي",ar:"إحصائية برقم ضخم وسطر تحت",v:{"t6":"50","t1":"بوست النهاردة","t2":"٣ ثواني وخلاص"}},
{l:"q-stat",p:"cobalt",ts:"poster",m:"pop",dur:6,asp:"1:1",name:"رقم كبير · كوبالت",ar:"إحصائية برقم ضخم وسطر تحت",v:{"t6":"90","t1":"بوست النهاردة","t2":"على الموبايل"}},
{l:"q-quote",p:"forest",ts:"poster",m:"zoom",dur:4,asp:"1:1",name:"اقتباس مربع · غابة",ar:"اقتباس واسم صاحبه",v:{"t7":"مفيش أداة بتغنيك عن الفكرة","t8":"محمود شريف","t9":"صانع محتوى"}},
{l:"q-quote",p:"slate",ts:"compact",m:"slide",dur:6,asp:"1:1",name:"اقتباس مربع · أردوازي",ar:"اقتباس واسم صاحبه",v:{"t7":"اللي بيتعلم لوحده بيكمّل أسرع","t8":"محمود شريف","t9":"صانع محتوى"}},
{l:"q-quote",p:"cobalt",ts:"mega",m:"pop",dur:5,asp:"1:1",name:"اقتباس مربع · كوبالت",ar:"اقتباس واسم صاحبه",v:{"t7":"مفيش أداة بتغنيك عن الفكرة","t8":"محمود شريف","t9":"صانع محتوى"}},
{l:"q-quote",p:"mono",ts:"compact",m:"rise",dur:4,asp:"1:1",name:"اقتباس مربع · أبيض وأسود",ar:"اقتباس واسم صاحبه",v:{"t7":"البساطة أصعب من الزحمة","t8":"كريم فؤاد","t9":"مخرج"}},
{l:"q-quote",p:"electric",ts:"mega",m:"blur",dur:6,asp:"1:1",name:"اقتباس مربع · كهربي",ar:"اقتباس واسم صاحبه",v:{"t7":"الشغل الحلو بياخد وقته، بس بيبان","t8":"محمود شريف","t9":"صانع محتوى"}},
{l:"q-quote",p:"charcoal",ts:"compact",m:"slide",dur:6,asp:"1:1",name:"اقتباس مربع · فحمي",ar:"اقتباس واسم صاحبه",v:{"t7":"اللي بيتعلم لوحده بيكمّل أسرع","t8":"كريم فؤاد","t9":"مخرج"}},
{l:"q-quote",p:"plum",ts:"mega",m:"snap",dur:4,asp:"1:1",name:"اقتباس مربع · برقوقي",ar:"اقتباس واسم صاحبه",v:{"t7":"اللي بيتعلم لوحده بيكمّل أسرع","t8":"سارة أحمد","t9":"مصممة"}},
{l:"q-quote",p:"teal",ts:"compact",m:"snap",dur:5,asp:"1:1",name:"اقتباس مربع · فيروزي",ar:"اقتباس واسم صاحبه",v:{"t7":"مفيش أداة بتغنيك عن الفكرة","t8":"محمود شريف","t9":"صانع محتوى"}},
{l:"q-quote",p:"midnight",ts:"mega",m:"blur",dur:3,asp:"1:1",name:"اقتباس مربع · ليلي",ar:"اقتباس واسم صاحبه",v:{"t7":"اللي بيتعلم لوحده بيكمّل أسرع","t8":"محمود شريف","t9":"صانع محتوى"}},
{l:"q-quote",p:"aubergine",ts:"compact",m:"blur",dur:5,asp:"1:1",name:"اقتباس مربع · باذنجاني",ar:"اقتباس واسم صاحبه",v:{"t7":"مفيش أداة بتغنيك عن الفكرة","t8":"محمود شريف","t9":"صانع محتوى"}},
{l:"q-quote",p:"rose",ts:"poster",m:"rise",dur:6,asp:"1:1",name:"اقتباس مربع · وردي غامق",ar:"اقتباس واسم صاحبه",v:{"t7":"مفيش أداة بتغنيك عن الفكرة","t8":"كريم فؤاد","t9":"مخرج"}},
{l:"q-quote",p:"ink",ts:"mega",m:"pop",dur:5,asp:"1:1",name:"اقتباس مربع · حبري",ar:"اقتباس واسم صاحبه",v:{"t7":"الشغل الحلو بياخد وقته، بس بيبان","t8":"كريم فؤاد","t9":"مخرج"}},
{l:"q-quote",p:"paper",ts:"mega",m:"pop",dur:5,asp:"1:1",name:"اقتباس مربع · ورقي",ar:"اقتباس واسم صاحبه",v:{"t7":"البساطة أصعب من الزحمة","t8":"محمود شريف","t9":"صانع محتوى"}},
{l:"q-quote",p:"graphite",ts:"mega",m:"zoom",dur:4,asp:"1:1",name:"اقتباس مربع · جرافيت",ar:"اقتباس واسم صاحبه",v:{"t7":"الشغل الحلو بياخد وقته، بس بيبان","t8":"كريم فؤاد","t9":"مخرج"}},
{l:"q-quote",p:"rust",ts:"mega",m:"pop",dur:5,asp:"1:1",name:"اقتباس مربع · صدئي",ar:"اقتباس واسم صاحبه",v:{"t7":"البساطة أصعب من الزحمة","t8":"محمود شريف","t9":"صانع محتوى"}},
{l:"q-quote",p:"clay",ts:"compact",m:"slide",dur:5,asp:"1:1",name:"اقتباس مربع · طيني",ar:"اقتباس واسم صاحبه",v:{"t7":"اللي بيتعلم لوحده بيكمّل أسرع","t8":"محمود شريف","t9":"صانع محتوى"}},
{l:"q-quote",p:"grape",ts:"poster",m:"fade",dur:4,asp:"1:1",name:"اقتباس مربع · عنبري",ar:"اقتباس واسم صاحبه",v:{"t7":"مفيش أداة بتغنيك عن الفكرة","t8":"سارة أحمد","t9":"مصممة"}},
{l:"q-quote",p:"navy",ts:"editorial",m:"slide",dur:4,asp:"1:1",name:"اقتباس مربع · كحلي",ar:"اقتباس واسم صاحبه",v:{"t7":"مفيش أداة بتغنيك عن الفكرة","t8":"سارة أحمد","t9":"مصممة"}},
{l:"q-quote",p:"wine",ts:"editorial",m:"blur",dur:5,asp:"1:1",name:"اقتباس مربع · نبيتي",ar:"اقتباس واسم صاحبه",v:{"t7":"الشغل الحلو بياخد وقته، بس بيبان","t8":"كريم فؤاد","t9":"مخرج"}},
{l:"q-quote",p:"blush",ts:"editorial",m:"snap",dur:6,asp:"1:1",name:"اقتباس مربع · وردي",ar:"اقتباس واسم صاحبه",v:{"t7":"الشغل الحلو بياخد وقته، بس بيبان","t8":"سارة أحمد","t9":"مصممة"}},
{l:"q-quote",p:"snow",ts:"compact",m:"pop",dur:3,asp:"1:1",name:"اقتباس مربع · ثلجي",ar:"اقتباس واسم صاحبه",v:{"t7":"الشغل الحلو بياخد وقته، بس بيبان","t8":"محمود شريف","t9":"صانع محتوى"}},
{l:"q-quote",p:"olive",ts:"editorial",m:"rise",dur:3,asp:"1:1",name:"اقتباس مربع · زيتوني",ar:"اقتباس واسم صاحبه",v:{"t7":"البساطة أصعب من الزحمة","t8":"سارة أحمد","t9":"مصممة"}},
{l:"q-offer",p:"blush",ts:"poster",m:"snap",dur:3,asp:"1:1",name:"عرض مربع · وردي",ar:"عرض بسعر بارز وزر",v:{"t1":"سعر خاص","ta":"٤٩٩ ج","t5":"كود WARSHA"}},
{l:"q-offer",p:"snow",ts:"mega",m:"slide",dur:5,asp:"1:1",name:"عرض مربع · ثلجي",ar:"عرض بسعر بارز وزر",v:{"t1":"الباقة الشهرية","ta":"٤٩٩ ج","t5":"كود WARSHA"}},
{l:"q-offer",p:"olive",ts:"mega",m:"blur",dur:4,asp:"1:1",name:"عرض مربع · زيتوني",ar:"عرض بسعر بارز وزر",v:{"t1":"الاشتراك","ta":"٤٩٩ ج","t5":"اطلب دلوقتي"}},
{l:"q-offer",p:"ivory",ts:"editorial",m:"pop",dur:4,asp:"1:1",name:"عرض مربع · عاجي",ar:"عرض بسعر بارز وزر",v:{"t1":"عرض الافتتاح","ta":"٤٩٩ ج","t5":"كود WARSHA"}},
{l:"q-offer",p:"sand",ts:"mega",m:"snap",dur:5,asp:"1:1",name:"عرض مربع · رملي",ar:"عرض بسعر بارز وزر",v:{"t1":"الاشتراك","ta":"٤٩٩ ج","t5":"كود WARSHA"}},
{l:"q-offer",p:"cream",ts:"editorial",m:"blur",dur:3,asp:"1:1",name:"عرض مربع · كريمي",ar:"عرض بسعر بارز وزر",v:{"t1":"عرض الافتتاح","ta":"٤٩٩ ج","t5":"اطلب دلوقتي"}},
{l:"q-offer",p:"mint",ts:"mega",m:"slide",dur:6,asp:"1:1",name:"عرض مربع · نعناعي",ar:"عرض بسعر بارز وزر",v:{"t1":"باقة الفريق","ta":"٤٩٩ ج","t5":"كود WARSHA"}},
{l:"q-offer",p:"ocean",ts:"poster",m:"snap",dur:4,asp:"1:1",name:"عرض مربع · محيطي",ar:"عرض بسعر بارز وزر",v:{"t1":"الباقة الشهرية","ta":"٤٩٩ ج","t5":"اطلب دلوقتي"}},
{l:"q-offer",p:"sky",ts:"mega",m:"slide",dur:6,asp:"1:1",name:"عرض مربع · سماوي",ar:"عرض بسعر بارز وزر",v:{"t1":"الباقة الشهرية","ta":"٤٩٩ ج","t5":"اطلب دلوقتي"}},
{l:"q-offer",p:"forest",ts:"mega",m:"zoom",dur:6,asp:"1:1",name:"عرض مربع · غابة",ar:"عرض بسعر بارز وزر",v:{"t1":"سعر خاص","ta":"٤٩٩ ج","t5":"كود WARSHA"}},
{l:"q-offer",p:"slate",ts:"mega",m:"rise",dur:3,asp:"1:1",name:"عرض مربع · أردوازي",ar:"عرض بسعر بارز وزر",v:{"t1":"سعر خاص","ta":"٤٩٩ ج","t5":"اطلب دلوقتي"}},
{l:"q-offer",p:"cobalt",ts:"editorial",m:"blur",dur:6,asp:"1:1",name:"عرض مربع · كوبالت",ar:"عرض بسعر بارز وزر",v:{"t1":"الاشتراك","ta":"٤٩٩ ج","t5":"كود WARSHA"}},
{l:"q-offer",p:"mono",ts:"poster",m:"blur",dur:5,asp:"1:1",name:"عرض مربع · أبيض وأسود",ar:"عرض بسعر بارز وزر",v:{"t1":"باقة الفريق","ta":"٤٩٩ ج","t5":"اطلب دلوقتي"}},
{l:"q-offer",p:"electric",ts:"compact",m:"pop",dur:3,asp:"1:1",name:"عرض مربع · كهربي",ar:"عرض بسعر بارز وزر",v:{"t1":"باقة الفريق","ta":"٤٩٩ ج","t5":"كود WARSHA"}},
{l:"q-offer",p:"charcoal",ts:"poster",m:"snap",dur:5,asp:"1:1",name:"عرض مربع · فحمي",ar:"عرض بسعر بارز وزر",v:{"t1":"الباقة الشهرية","ta":"٤٩٩ ج","t5":"اطلب دلوقتي"}},
{l:"q-offer",p:"plum",ts:"mega",m:"slide",dur:3,asp:"1:1",name:"عرض مربع · برقوقي",ar:"عرض بسعر بارز وزر",v:{"t1":"سعر خاص","ta":"٤٩٩ ج","t5":"اطلب دلوقتي"}},
{l:"q-offer",p:"teal",ts:"mega",m:"slide",dur:4,asp:"1:1",name:"عرض مربع · فيروزي",ar:"عرض بسعر بارز وزر",v:{"t1":"الباقة الشهرية","ta":"٤٩٩ ج","t5":"كود WARSHA"}},
{l:"q-offer",p:"midnight",ts:"editorial",m:"rise",dur:5,asp:"1:1",name:"عرض مربع · ليلي",ar:"عرض بسعر بارز وزر",v:{"t1":"سعر خاص","ta":"٤٩٩ ج","t5":"اطلب دلوقتي"}},
{l:"q-offer",p:"aubergine",ts:"compact",m:"pop",dur:4,asp:"1:1",name:"عرض مربع · باذنجاني",ar:"عرض بسعر بارز وزر",v:{"t1":"باقة الفريق","ta":"٤٩٩ ج","t5":"كود WARSHA"}},
{l:"q-offer",p:"rose",ts:"editorial",m:"snap",dur:6,asp:"1:1",name:"عرض مربع · وردي غامق",ar:"عرض بسعر بارز وزر",v:{"t1":"سعر خاص","ta":"٤٩٩ ج","t5":"كود WARSHA"}},
{l:"q-offer",p:"ink",ts:"mega",m:"rise",dur:5,asp:"1:1",name:"عرض مربع · حبري",ar:"عرض بسعر بارز وزر",v:{"t1":"الاشتراك","ta":"٤٩٩ ج","t5":"كود WARSHA"}},
{l:"q-offer",p:"paper",ts:"editorial",m:"wipe",dur:4,asp:"1:1",name:"عرض مربع · ورقي",ar:"عرض بسعر بارز وزر",v:{"t1":"باقة الفريق","ta":"٤٩٩ ج","t5":"اطلب دلوقتي"}},
{l:"t-marquee",p:"rose",ts:"mega",m:"slide",dur:4,asp:"16:9",name:"شريط متحرك · وردي غامق",ar:"نص بيلف في شريط عريض",v:{"t1":"تصدير سريع","t2":"من غير برامج ولا حساب"}},
{l:"t-marquee",p:"ink",ts:"compact",m:"rise",dur:4,asp:"16:9",name:"شريط متحرك · حبري",ar:"نص بيلف في شريط عريض",v:{"t1":"الفلاتر","t2":"بجودة عالية"}},
{l:"t-marquee",p:"paper",ts:"compact",m:"rise",dur:6,asp:"16:9",name:"شريط متحرك · ورقي",ar:"نص بيلف في شريط عريض",v:{"t1":"قص ودمج","t2":"من غير برامج ولا حساب"}},
{l:"t-marquee",p:"graphite",ts:"compact",m:"wipe",dur:5,asp:"16:9",name:"شريط متحرك · جرافيت",ar:"نص بيلف في شريط عريض",v:{"t1":"تصدير سريع","t2":"من غير برامج ولا حساب"}},
{l:"t-marquee",p:"rust",ts:"mega",m:"snap",dur:5,asp:"16:9",name:"شريط متحرك · صدئي",ar:"نص بيلف في شريط عريض",v:{"t1":"مسح الخلفية","t2":"مجانًا بالكامل"}},
{l:"t-marquee",p:"clay",ts:"poster",m:"pop",dur:4,asp:"16:9",name:"شريط متحرك · طيني",ar:"نص بيلف في شريط عريض",v:{"t1":"قص ودمج","t2":"من غير برامج ولا حساب"}},
{l:"t-marquee",p:"grape",ts:"compact",m:"blur",dur:3,asp:"16:9",name:"شريط متحرك · عنبري",ar:"نص بيلف في شريط عريض",v:{"t1":"توليد الفيديو","t2":"مجانًا بالكامل"}},
{l:"t-marquee",p:"navy",ts:"mega",m:"wipe",dur:5,asp:"16:9",name:"شريط متحرك · كحلي",ar:"نص بيلف في شريط عريض",v:{"t1":"كروما كي","t2":"في المتصفح على طول"}},
{l:"t-marquee",p:"wine",ts:"compact",m:"wipe",dur:6,asp:"16:9",name:"شريط متحرك · نبيتي",ar:"نص بيلف في شريط عريض",v:{"t1":"كروما كي","t2":"في المتصفح على طول"}},
{l:"t-marquee",p:"blush",ts:"editorial",m:"pop",dur:4,asp:"16:9",name:"شريط متحرك · وردي",ar:"نص بيلف في شريط عريض",v:{"t1":"رفع الجودة","t2":"بسرعة وبساطة"}},
{l:"t-marquee",p:"snow",ts:"editorial",m:"wipe",dur:6,asp:"16:9",name:"شريط متحرك · ثلجي",ar:"نص بيلف في شريط عريض",v:{"t1":"رفع الجودة","t2":"بسرعة وبساطة"}},
{l:"t-marquee",p:"olive",ts:"compact",m:"wipe",dur:5,asp:"16:9",name:"شريط متحرك · زيتوني",ar:"نص بيلف في شريط عريض",v:{"t1":"تظبيط الصوت","t2":"بجودة عالية"}},
{l:"t-marquee",p:"ivory",ts:"editorial",m:"rise",dur:5,asp:"16:9",name:"شريط متحرك · عاجي",ar:"نص بيلف في شريط عريض",v:{"t1":"كروما كي","t2":"في المتصفح على طول"}},
{l:"t-marquee",p:"sand",ts:"poster",m:"rise",dur:6,asp:"16:9",name:"شريط متحرك · رملي",ar:"نص بيلف في شريط عريض",v:{"t1":"الفلاتر","t2":"بجودة عالية"}},
{l:"t-marquee",p:"cream",ts:"poster",m:"wipe",dur:4,asp:"16:9",name:"شريط متحرك · كريمي",ar:"نص بيلف في شريط عريض",v:{"t1":"قوالب جاهزة","t2":"في المتصفح على طول"}},
{l:"t-marquee",p:"mint",ts:"editorial",m:"rise",dur:6,asp:"16:9",name:"شريط متحرك · نعناعي",ar:"نص بيلف في شريط عريض",v:{"t1":"توليد الفيديو","t2":"مجانًا بالكامل"}},
{l:"t-marquee",p:"ocean",ts:"compact",m:"blur",dur:6,asp:"16:9",name:"شريط متحرك · محيطي",ar:"نص بيلف في شريط عريض",v:{"t1":"قوالب جاهزة","t2":"في المتصفح على طول"}},
{l:"t-marquee",p:"sky",ts:"mega",m:"pop",dur:4,asp:"16:9",name:"شريط متحرك · سماوي",ar:"نص بيلف في شريط عريض",v:{"t1":"المونتاج","t2":"بسرعة وبساطة"}},
{l:"t-marquee",p:"forest",ts:"compact",m:"slide",dur:5,asp:"16:9",name:"شريط متحرك · غابة",ar:"نص بيلف في شريط عريض",v:{"t1":"كروما كي","t2":"في المتصفح على طول"}},
{l:"t-marquee",p:"slate",ts:"editorial",m:"wipe",dur:6,asp:"16:9",name:"شريط متحرك · أردوازي",ar:"نص بيلف في شريط عريض",v:{"t1":"مسح الخلفية","t2":"مجانًا بالكامل"}},
{l:"t-marquee",p:"cobalt",ts:"poster",m:"zoom",dur:5,asp:"16:9",name:"شريط متحرك · كوبالت",ar:"نص بيلف في شريط عريض",v:{"t1":"رفع الجودة","t2":"بسرعة وبساطة"}},
{l:"t-marquee",p:"mono",ts:"compact",m:"rise",dur:5,asp:"16:9",name:"شريط متحرك · أبيض وأسود",ar:"نص بيلف في شريط عريض",v:{"t1":"مسح الخلفية","t2":"مجانًا بالكامل"}},
{l:"t-pullquote",p:"ink",ts:"poster",m:"snap",dur:4,asp:"16:9",name:"اقتباس كبير · حبري",ar:"علامة اقتباس كبيرة ونص واسم",v:{"t7":"البساطة أصعب من الزحمة","t8":"كريم فؤاد","t9":"مخرج"}},
{l:"t-pullquote",p:"paper",ts:"poster",m:"snap",dur:4,asp:"16:9",name:"اقتباس كبير · ورقي",ar:"علامة اقتباس كبيرة ونص واسم",v:{"t7":"مفيش أداة بتغنيك عن الفكرة","t8":"كريم فؤاد","t9":"مخرج"}},
{l:"t-pullquote",p:"graphite",ts:"poster",m:"rise",dur:6,asp:"16:9",name:"اقتباس كبير · جرافيت",ar:"علامة اقتباس كبيرة ونص واسم",v:{"t7":"اللي بيتعلم لوحده بيكمّل أسرع","t8":"كريم فؤاد","t9":"مخرج"}},
{l:"t-pullquote",p:"clay",ts:"mega",m:"blur",dur:6,asp:"16:9",name:"اقتباس كبير · طيني",ar:"علامة اقتباس كبيرة ونص واسم",v:{"t7":"الشغل الحلو بياخد وقته، بس بيبان","t8":"محمود شريف","t9":"صانع محتوى"}},
{l:"t-pullquote",p:"navy",ts:"poster",m:"fade",dur:6,asp:"16:9",name:"اقتباس كبير · كحلي",ar:"علامة اقتباس كبيرة ونص واسم",v:{"t7":"البساطة أصعب من الزحمة","t8":"سارة أحمد","t9":"مصممة"}},
{l:"t-pullquote",p:"wine",ts:"poster",m:"zoom",dur:5,asp:"16:9",name:"اقتباس كبير · نبيتي",ar:"علامة اقتباس كبيرة ونص واسم",v:{"t7":"البساطة أصعب من الزحمة","t8":"كريم فؤاد","t9":"مخرج"}},
{l:"t-pullquote",p:"blush",ts:"mega",m:"pop",dur:6,asp:"16:9",name:"اقتباس كبير · وردي",ar:"علامة اقتباس كبيرة ونص واسم",v:{"t7":"اللي بيتعلم لوحده بيكمّل أسرع","t8":"محمود شريف","t9":"صانع محتوى"}},
{l:"t-pullquote",p:"snow",ts:"poster",m:"zoom",dur:4,asp:"16:9",name:"اقتباس كبير · ثلجي",ar:"علامة اقتباس كبيرة ونص واسم",v:{"t7":"البساطة أصعب من الزحمة","t8":"محمود شريف","t9":"صانع محتوى"}},
{l:"t-pullquote",p:"olive",ts:"mega",m:"snap",dur:3,asp:"16:9",name:"اقتباس كبير · زيتوني",ar:"علامة اقتباس كبيرة ونص واسم",v:{"t7":"مفيش أداة بتغنيك عن الفكرة","t8":"كريم فؤاد","t9":"مخرج"}},
{l:"t-pullquote",p:"ivory",ts:"poster",m:"zoom",dur:4,asp:"16:9",name:"اقتباس كبير · عاجي",ar:"علامة اقتباس كبيرة ونص واسم",v:{"t7":"اللي بيتعلم لوحده بيكمّل أسرع","t8":"كريم فؤاد","t9":"مخرج"}},
{l:"t-pullquote",p:"sand",ts:"compact",m:"zoom",dur:4,asp:"16:9",name:"اقتباس كبير · رملي",ar:"علامة اقتباس كبيرة ونص واسم",v:{"t7":"اللي بيتعلم لوحده بيكمّل أسرع","t8":"محمود شريف","t9":"صانع محتوى"}},
{l:"t-pullquote",p:"cream",ts:"editorial",m:"fade",dur:4,asp:"16:9",name:"اقتباس كبير · كريمي",ar:"علامة اقتباس كبيرة ونص واسم",v:{"t7":"مفيش أداة بتغنيك عن الفكرة","t8":"كريم فؤاد","t9":"مخرج"}},
{l:"t-pullquote",p:"mint",ts:"compact",m:"pop",dur:3,asp:"16:9",name:"اقتباس كبير · نعناعي",ar:"علامة اقتباس كبيرة ونص واسم",v:{"t7":"اللي بيتعلم لوحده بيكمّل أسرع","t8":"كريم فؤاد","t9":"مخرج"}},
{l:"t-pullquote",p:"ocean",ts:"poster",m:"snap",dur:4,asp:"16:9",name:"اقتباس كبير · محيطي",ar:"علامة اقتباس كبيرة ونص واسم",v:{"t7":"مفيش أداة بتغنيك عن الفكرة","t8":"كريم فؤاد","t9":"مخرج"}},
{l:"t-pullquote",p:"forest",ts:"mega",m:"wipe",dur:3,asp:"16:9",name:"اقتباس كبير · غابة",ar:"علامة اقتباس كبيرة ونص واسم",v:{"t7":"اللي بيتعلم لوحده بيكمّل أسرع","t8":"محمود شريف","t9":"صانع محتوى"}},
{l:"t-pullquote",p:"slate",ts:"mega",m:"fade",dur:3,asp:"16:9",name:"اقتباس كبير · أردوازي",ar:"علامة اقتباس كبيرة ونص واسم",v:{"t7":"الشغل الحلو بياخد وقته، بس بيبان","t8":"محمود شريف","t9":"صانع محتوى"}},
{l:"t-pullquote",p:"cobalt",ts:"compact",m:"zoom",dur:3,asp:"16:9",name:"اقتباس كبير · كوبالت",ar:"علامة اقتباس كبيرة ونص واسم",v:{"t7":"اللي بيتعلم لوحده بيكمّل أسرع","t8":"كريم فؤاد","t9":"مخرج"}},
{l:"t-pullquote",p:"mono",ts:"editorial",m:"rise",dur:6,asp:"16:9",name:"اقتباس كبير · أبيض وأسود",ar:"علامة اقتباس كبيرة ونص واسم",v:{"t7":"مفيش أداة بتغنيك عن الفكرة","t8":"محمود شريف","t9":"صانع محتوى"}},
{l:"t-pullquote",p:"electric",ts:"compact",m:"slide",dur:5,asp:"16:9",name:"اقتباس كبير · كهربي",ar:"علامة اقتباس كبيرة ونص واسم",v:{"t7":"البساطة أصعب من الزحمة","t8":"سارة أحمد","t9":"مصممة"}},
{l:"t-subtitle",p:"cobalt",ts:"mega",m:"zoom",dur:5,asp:"16:9",name:"ترجمة سفلية · كوبالت",ar:"شريط ترجمة تحت واسم المتكلم",v:{"t1":"خد بالك من دي","t8":"محمود"}},
{l:"t-subtitle",p:"electric",ts:"compact",m:"rise",dur:4,asp:"16:9",name:"ترجمة سفلية · كهربي",ar:"شريط ترجمة تحت واسم المتكلم",v:{"t1":"جربتها بنفسي","t8":"محمود"}},
{l:"t-subtitle",p:"charcoal",ts:"poster",m:"zoom",dur:4,asp:"16:9",name:"ترجمة سفلية · فحمي",ar:"شريط ترجمة تحت واسم المتكلم",v:{"t1":"خد بالك من دي","t8":"محمود"}},
{l:"t-subtitle",p:"plum",ts:"compact",m:"snap",dur:5,asp:"16:9",name:"ترجمة سفلية · برقوقي",ar:"شريط ترجمة تحت واسم المتكلم",v:{"t1":"أسرع طريقة","t8":"محمود"}},
{l:"t-subtitle",p:"teal",ts:"compact",m:"rise",dur:4,asp:"16:9",name:"ترجمة سفلية · فيروزي",ar:"شريط ترجمة تحت واسم المتكلم",v:{"t1":"٣ حاجات هتغير شغلك","t8":"محمود"}},
{l:"t-subtitle",p:"aubergine",ts:"compact",m:"zoom",dur:6,asp:"16:9",name:"ترجمة سفلية · باذنجاني",ar:"شريط ترجمة تحت واسم المتكلم",v:{"t1":"الطريقة الصح","t8":"محمود"}},
{l:"t-subtitle",p:"rose",ts:"mega",m:"fade",dur:3,asp:"16:9",name:"ترجمة سفلية · وردي غامق",ar:"شريط ترجمة تحت واسم المتكلم",v:{"t1":"خد بالك من دي","t8":"محمود"}},
{l:"t-subtitle",p:"ink",ts:"compact",m:"snap",dur:4,asp:"16:9",name:"ترجمة سفلية · حبري",ar:"شريط ترجمة تحت واسم المتكلم",v:{"t1":"الطريقة الصح","t8":"محمود"}},
{l:"t-subtitle",p:"paper",ts:"poster",m:"fade",dur:6,asp:"16:9",name:"ترجمة سفلية · ورقي",ar:"شريط ترجمة تحت واسم المتكلم",v:{"t1":"جربتها بنفسي","t8":"محمود"}},
{l:"t-subtitle",p:"graphite",ts:"poster",m:"rise",dur:4,asp:"16:9",name:"ترجمة سفلية · جرافيت",ar:"شريط ترجمة تحت واسم المتكلم",v:{"t1":"٣ حاجات هتغير شغلك","t8":"محمود"}},
{l:"t-subtitle",p:"rust",ts:"compact",m:"pop",dur:3,asp:"16:9",name:"ترجمة سفلية · صدئي",ar:"شريط ترجمة تحت واسم المتكلم",v:{"t1":"جربتها بنفسي","t8":"محمود"}},
{l:"t-subtitle",p:"clay",ts:"mega",m:"zoom",dur:5,asp:"16:9",name:"ترجمة سفلية · طيني",ar:"شريط ترجمة تحت واسم المتكلم",v:{"t1":"الطريقة الصح","t8":"محمود"}},
{l:"t-subtitle",p:"grape",ts:"mega",m:"wipe",dur:5,asp:"16:9",name:"ترجمة سفلية · عنبري",ar:"شريط ترجمة تحت واسم المتكلم",v:{"t1":"متضيّعش وقت","t8":"محمود"}},
{l:"t-subtitle",p:"navy",ts:"mega",m:"wipe",dur:6,asp:"16:9",name:"ترجمة سفلية · كحلي",ar:"شريط ترجمة تحت واسم المتكلم",v:{"t1":"٣ حاجات هتغير شغلك","t8":"محمود"}},
{l:"t-subtitle",p:"wine",ts:"poster",m:"slide",dur:5,asp:"16:9",name:"ترجمة سفلية · نبيتي",ar:"شريط ترجمة تحت واسم المتكلم",v:{"t1":"وقف وقول آه","t8":"محمود"}},
{l:"t-subtitle",p:"blush",ts:"poster",m:"pop",dur:5,asp:"16:9",name:"ترجمة سفلية · وردي",ar:"شريط ترجمة تحت واسم المتكلم",v:{"t1":"جربتها بنفسي","t8":"محمود"}},
{l:"t-subtitle",p:"snow",ts:"poster",m:"snap",dur:6,asp:"16:9",name:"ترجمة سفلية · ثلجي",ar:"شريط ترجمة تحت واسم المتكلم",v:{"t1":"متضيّعش وقت","t8":"محمود"}},
{l:"t-subtitle",p:"olive",ts:"compact",m:"slide",dur:6,asp:"16:9",name:"ترجمة سفلية · زيتوني",ar:"شريط ترجمة تحت واسم المتكلم",v:{"t1":"متضيّعش وقت","t8":"محمود"}},
{l:"t-subtitle",p:"ivory",ts:"poster",m:"rise",dur:4,asp:"16:9",name:"ترجمة سفلية · عاجي",ar:"شريط ترجمة تحت واسم المتكلم",v:{"t1":"خد بالك من دي","t8":"محمود"}},
{l:"t-subtitle",p:"sand",ts:"compact",m:"pop",dur:5,asp:"16:9",name:"ترجمة سفلية · رملي",ar:"شريط ترجمة تحت واسم المتكلم",v:{"t1":"الطريقة الصح","t8":"محمود"}},
{l:"d-count",p:"mono",ts:"compact",m:"rise",dur:3,asp:"16:9",name:"عدّاد رقم · أبيض وأسود",ar:"رقم بيتعدّد لحد القيمة",v:{"t1":"المقارنة","t6":"72","t2":"مقارنة بالشهر اللي فات"}},
{l:"d-count",p:"midnight",ts:"compact",m:"wipe",dur:6,asp:"16:9",name:"عدّاد رقم · ليلي",ar:"رقم بيتعدّد لحد القيمة",v:{"t1":"المقارنة","t6":"120","t2":"متوسط الاستخدام"}},
{l:"d-progress",p:"paper",ts:"compact",m:"slide",dur:3,asp:"16:9",name:"شريط نسبة · ورقي",ar:"شريط بيتعبّى بنسبة مئوية",v:{"t1":"أرقام الشهر","t6":"90","t2":"بعد التجربة"}},
{l:"d-progress",p:"graphite",ts:"poster",m:"rise",dur:3,asp:"16:9",name:"شريط نسبة · جرافيت",ar:"شريط بيتعبّى بنسبة مئوية",v:{"t1":"المقارنة","t6":"120","t2":"متوسط الاستخدام"}},
{l:"d-progress",p:"rust",ts:"mega",m:"wipe",dur:3,asp:"16:9",name:"شريط نسبة · صدئي",ar:"شريط بيتعبّى بنسبة مئوية",v:{"t1":"نسبة الإنجاز","t6":"90","t2":"بعد التجربة"}},
{l:"d-progress",p:"clay",ts:"poster",m:"fade",dur:6,asp:"16:9",name:"شريط نسبة · طيني",ar:"شريط بيتعبّى بنسبة مئوية",v:{"t1":"المقارنة","t6":"90","t2":"بعد التجربة"}},
{l:"d-progress",p:"grape",ts:"mega",m:"snap",dur:6,asp:"16:9",name:"شريط نسبة · عنبري",ar:"شريط بيتعبّى بنسبة مئوية",v:{"t1":"أرقام الشهر","t6":"72","t2":"مقارنة بالشهر اللي فات"}},
{l:"d-progress",p:"navy",ts:"editorial",m:"wipe",dur:6,asp:"16:9",name:"شريط نسبة · كحلي",ar:"شريط بيتعبّى بنسبة مئوية",v:{"t1":"أرقام الشهر","t6":"120","t2":"متوسط الاستخدام"}},
{l:"d-progress",p:"wine",ts:"compact",m:"zoom",dur:4,asp:"16:9",name:"شريط نسبة · نبيتي",ar:"شريط بيتعبّى بنسبة مئوية",v:{"t1":"النتيجة النهائية","t6":"120","t2":"متوسط الاستخدام"}},
{l:"d-progress",p:"blush",ts:"poster",m:"rise",dur:6,asp:"16:9",name:"شريط نسبة · وردي",ar:"شريط بيتعبّى بنسبة مئوية",v:{"t1":"الوقت اللي وفّرناه","t6":"72","t2":"مقارنة بالشهر اللي فات"}},
{l:"d-progress",p:"snow",ts:"poster",m:"zoom",dur:3,asp:"16:9",name:"شريط نسبة · ثلجي",ar:"شريط بيتعبّى بنسبة مئوية",v:{"t1":"نسبة الإنجاز","t6":"120","t2":"متوسط الاستخدام"}},
{l:"d-progress",p:"olive",ts:"mega",m:"zoom",dur:4,asp:"16:9",name:"شريط نسبة · زيتوني",ar:"شريط بيتعبّى بنسبة مئوية",v:{"t1":"المقارنة","t6":"64","t2":"من ١٠٠ مستخدم"}},
{l:"d-progress",p:"ivory",ts:"compact",m:"snap",dur:5,asp:"16:9",name:"شريط نسبة · عاجي",ar:"شريط بيتعبّى بنسبة مئوية",v:{"t1":"الوقت اللي وفّرناه","t6":"72","t2":"مقارنة بالشهر اللي فات"}},
{l:"d-progress",p:"sand",ts:"poster",m:"wipe",dur:3,asp:"16:9",name:"شريط نسبة · رملي",ar:"شريط بيتعبّى بنسبة مئوية",v:{"t1":"الوقت اللي وفّرناه","t6":"72","t2":"مقارنة بالشهر اللي فات"}},
{l:"d-progress",p:"cream",ts:"compact",m:"rise",dur:3,asp:"16:9",name:"شريط نسبة · كريمي",ar:"شريط بيتعبّى بنسبة مئوية",v:{"t1":"النتيجة النهائية","t6":"64","t2":"من ١٠٠ مستخدم"}},
{l:"d-progress",p:"mint",ts:"compact",m:"pop",dur:4,asp:"16:9",name:"شريط نسبة · نعناعي",ar:"شريط بيتعبّى بنسبة مئوية",v:{"t1":"نسبة الإنجاز","t6":"72","t2":"مقارنة بالشهر اللي فات"}},
{l:"d-progress",p:"ocean",ts:"mega",m:"pop",dur:5,asp:"16:9",name:"شريط نسبة · محيطي",ar:"شريط بيتعبّى بنسبة مئوية",v:{"t1":"النتيجة النهائية","t6":"90","t2":"بعد التجربة"}},
{l:"d-progress",p:"sky",ts:"mega",m:"blur",dur:5,asp:"16:9",name:"شريط نسبة · سماوي",ar:"شريط بيتعبّى بنسبة مئوية",v:{"t1":"أرقام الشهر","t6":"64","t2":"من ١٠٠ مستخدم"}},
{l:"d-progress",p:"forest",ts:"poster",m:"pop",dur:5,asp:"16:9",name:"شريط نسبة · غابة",ar:"شريط بيتعبّى بنسبة مئوية",v:{"t1":"المقارنة","t6":"72","t2":"مقارنة بالشهر اللي فات"}},
{l:"d-progress",p:"slate",ts:"compact",m:"blur",dur:4,asp:"16:9",name:"شريط نسبة · أردوازي",ar:"شريط بيتعبّى بنسبة مئوية",v:{"t1":"الوقت اللي وفّرناه","t6":"90","t2":"بعد التجربة"}},
{l:"d-progress",p:"cobalt",ts:"mega",m:"slide",dur:4,asp:"16:9",name:"شريط نسبة · كوبالت",ar:"شريط بيتعبّى بنسبة مئوية",v:{"t1":"نسبة الإنجاز","t6":"72","t2":"مقارنة بالشهر اللي فات"}},
{l:"d-progress",p:"mono",ts:"editorial",m:"blur",dur:5,asp:"16:9",name:"شريط نسبة · أبيض وأسود",ar:"شريط بيتعبّى بنسبة مئوية",v:{"t1":"النتيجة النهائية","t6":"64","t2":"من ١٠٠ مستخدم"}},
{l:"d-progress",p:"electric",ts:"compact",m:"fade",dur:4,asp:"16:9",name:"شريط نسبة · كهربي",ar:"شريط بيتعبّى بنسبة مئوية",v:{"t1":"نسبة الإنجاز","t6":"120","t2":"متوسط الاستخدام"}},
{l:"d-progress",p:"charcoal",ts:"mega",m:"snap",dur:3,asp:"16:9",name:"شريط نسبة · فحمي",ar:"شريط بيتعبّى بنسبة مئوية",v:{"t1":"المقارنة","t6":"90","t2":"بعد التجربة"}},
{l:"d-bars",p:"mono",ts:"poster",m:"fade",dur:4,asp:"16:9",name:"أعمدة بيانية · أبيض وأسود",ar:"أعمدة بتطلع لفوق",v:{"t1":"النتيجة النهائية","t4":"٩٠٠ · ١٢٠٠ · ٤٥٠ · ٣١٠"}},
{l:"d-bars",p:"electric",ts:"editorial",m:"wipe",dur:4,asp:"16:9",name:"أعمدة بيانية · كهربي",ar:"أعمدة بتطلع لفوق",v:{"t1":"أرقام الشهر","t4":"صور · فيديو · صوت · قوالب"}},
{l:"d-bars",p:"charcoal",ts:"compact",m:"rise",dur:6,asp:"16:9",name:"أعمدة بيانية · فحمي",ar:"أعمدة بتطلع لفوق",v:{"t1":"النتيجة النهائية","t4":"٩٠٠ · ١٢٠٠ · ٤٥٠ · ٣١٠"}},
{l:"d-bars",p:"plum",ts:"poster",m:"pop",dur:6,asp:"16:9",name:"أعمدة بيانية · برقوقي",ar:"أعمدة بتطلع لفوق",v:{"t1":"أرقام الشهر","t4":"٩٠٠ · ١٢٠٠ · ٤٥٠ · ٣١٠"}},
{l:"d-bars",p:"teal",ts:"compact",m:"zoom",dur:3,asp:"16:9",name:"أعمدة بيانية · فيروزي",ar:"أعمدة بتطلع لفوق",v:{"t1":"النتيجة النهائية","t4":"صور · فيديو · صوت · قوالب"}},
{l:"d-bars",p:"midnight",ts:"compact",m:"zoom",dur:3,asp:"16:9",name:"أعمدة بيانية · ليلي",ar:"أعمدة بتطلع لفوق",v:{"t1":"أرقام الشهر","t4":"٩٠٠ · ١٢٠٠ · ٤٥٠ · ٣١٠"}},
{l:"d-bars",p:"aubergine",ts:"compact",m:"blur",dur:3,asp:"16:9",name:"أعمدة بيانية · باذنجاني",ar:"أعمدة بتطلع لفوق",v:{"t1":"أرقام الشهر","t4":"صور · فيديو · صوت · قوالب"}},
{l:"d-bars",p:"rose",ts:"mega",m:"zoom",dur:4,asp:"16:9",name:"أعمدة بيانية · وردي غامق",ar:"أعمدة بتطلع لفوق",v:{"t1":"الوقت اللي وفّرناه","t4":"صور · فيديو · صوت · قوالب"}},
{l:"d-bars",p:"ink",ts:"compact",m:"rise",dur:6,asp:"16:9",name:"أعمدة بيانية · حبري",ar:"أعمدة بتطلع لفوق",v:{"t1":"نسبة الإنجاز","t4":"صور · فيديو · صوت · قوالب"}},
{l:"d-bars",p:"paper",ts:"editorial",m:"wipe",dur:4,asp:"16:9",name:"أعمدة بيانية · ورقي",ar:"أعمدة بتطلع لفوق",v:{"t1":"أرقام الشهر","t4":"٩٠٠ · ١٢٠٠ · ٤٥٠ · ٣١٠"}},
{l:"d-bars",p:"graphite",ts:"compact",m:"pop",dur:4,asp:"16:9",name:"أعمدة بيانية · جرافيت",ar:"أعمدة بتطلع لفوق",v:{"t1":"نسبة الإنجاز","t4":"صور · فيديو · صوت · قوالب"}},
{l:"d-bars",p:"rust",ts:"mega",m:"wipe",dur:3,asp:"16:9",name:"أعمدة بيانية · صدئي",ar:"أعمدة بتطلع لفوق",v:{"t1":"أرقام الشهر","t4":"٩٠٠ · ١٢٠٠ · ٤٥٠ · ٣١٠"}},
{l:"d-bars",p:"clay",ts:"poster",m:"pop",dur:6,asp:"16:9",name:"أعمدة بيانية · طيني",ar:"أعمدة بتطلع لفوق",v:{"t1":"النتيجة النهائية","t4":"٩٠٠ · ١٢٠٠ · ٤٥٠ · ٣١٠"}},
{l:"d-bars",p:"grape",ts:"compact",m:"fade",dur:5,asp:"16:9",name:"أعمدة بيانية · عنبري",ar:"أعمدة بتطلع لفوق",v:{"t1":"المقارنة","t4":"صور · فيديو · صوت · قوالب"}},
{l:"d-bars",p:"navy",ts:"compact",m:"wipe",dur:5,asp:"16:9",name:"أعمدة بيانية · كحلي",ar:"أعمدة بتطلع لفوق",v:{"t1":"المقارنة","t4":"صور · فيديو · صوت · قوالب"}},
{l:"d-bars",p:"wine",ts:"poster",m:"slide",dur:4,asp:"16:9",name:"أعمدة بيانية · نبيتي",ar:"أعمدة بتطلع لفوق",v:{"t1":"النتيجة النهائية","t4":"صور · فيديو · صوت · قوالب"}},
{l:"d-bars",p:"blush",ts:"poster",m:"snap",dur:4,asp:"16:9",name:"أعمدة بيانية · وردي",ar:"أعمدة بتطلع لفوق",v:{"t1":"أرقام الشهر","t4":"صور · فيديو · صوت · قوالب"}},
{l:"d-bars",p:"snow",ts:"compact",m:"wipe",dur:5,asp:"16:9",name:"أعمدة بيانية · ثلجي",ar:"أعمدة بتطلع لفوق",v:{"t1":"الوقت اللي وفّرناه","t4":"صور · فيديو · صوت · قوالب"}},
{l:"d-bars",p:"olive",ts:"poster",m:"slide",dur:6,asp:"16:9",name:"أعمدة بيانية · زيتوني",ar:"أعمدة بتطلع لفوق",v:{"t1":"المقارنة","t4":"٩٠٠ · ١٢٠٠ · ٤٥٠ · ٣١٠"}},
{l:"d-bars",p:"ivory",ts:"poster",m:"rise",dur:3,asp:"16:9",name:"أعمدة بيانية · عاجي",ar:"أعمدة بتطلع لفوق",v:{"t1":"أرقام الشهر","t4":"صور · فيديو · صوت · قوالب"}},
{l:"d-bars",p:"sand",ts:"poster",m:"zoom",dur:3,asp:"16:9",name:"أعمدة بيانية · رملي",ar:"أعمدة بتطلع لفوق",v:{"t1":"النتيجة النهائية","t4":"صور · فيديو · صوت · قوالب"}},
{l:"d-bars",p:"cream",ts:"editorial",m:"rise",dur:6,asp:"16:9",name:"أعمدة بيانية · كريمي",ar:"أعمدة بتطلع لفوق",v:{"t1":"أرقام الشهر","t4":"٩٠٠ · ١٢٠٠ · ٤٥٠ · ٣١٠"}},
{l:"d-donut",p:"ivory",ts:"editorial",m:"slide",dur:4,asp:"1:1",name:"دايرة نسب · عاجي",ar:"دايرة نسبة مئوية في النص",v:{"t1":"النتيجة النهائية","t6":"90"}},
{l:"d-donut",p:"sand",ts:"mega",m:"rise",dur:6,asp:"1:1",name:"دايرة نسب · رملي",ar:"دايرة نسبة مئوية في النص",v:{"t1":"نسبة الإنجاز","t6":"90"}},
{l:"d-donut",p:"cream",ts:"poster",m:"wipe",dur:3,asp:"1:1",name:"دايرة نسب · كريمي",ar:"دايرة نسبة مئوية في النص",v:{"t1":"النتيجة النهائية","t6":"72"}},
{l:"d-donut",p:"mint",ts:"editorial",m:"fade",dur:6,asp:"1:1",name:"دايرة نسب · نعناعي",ar:"دايرة نسبة مئوية في النص",v:{"t1":"نسبة الإنجاز","t6":"90"}},
{l:"d-donut",p:"ocean",ts:"editorial",m:"rise",dur:3,asp:"1:1",name:"دايرة نسب · محيطي",ar:"دايرة نسبة مئوية في النص",v:{"t1":"الوقت اللي وفّرناه","t6":"120"}},
{l:"d-donut",p:"sky",ts:"compact",m:"blur",dur:5,asp:"1:1",name:"دايرة نسب · سماوي",ar:"دايرة نسبة مئوية في النص",v:{"t1":"الوقت اللي وفّرناه","t6":"120"}},
{l:"d-donut",p:"forest",ts:"compact",m:"snap",dur:6,asp:"1:1",name:"دايرة نسب · غابة",ar:"دايرة نسبة مئوية في النص",v:{"t1":"المقارنة","t6":"64"}},
{l:"d-donut",p:"slate",ts:"compact",m:"pop",dur:5,asp:"1:1",name:"دايرة نسب · أردوازي",ar:"دايرة نسبة مئوية في النص",v:{"t1":"الوقت اللي وفّرناه","t6":"72"}},
{l:"d-donut",p:"cobalt",ts:"poster",m:"blur",dur:3,asp:"1:1",name:"دايرة نسب · كوبالت",ar:"دايرة نسبة مئوية في النص",v:{"t1":"أرقام الشهر","t6":"64"}},
{l:"d-donut",p:"mono",ts:"poster",m:"zoom",dur:3,asp:"1:1",name:"دايرة نسب · أبيض وأسود",ar:"دايرة نسبة مئوية في النص",v:{"t1":"نسبة الإنجاز","t6":"120"}},
{l:"d-donut",p:"electric",ts:"compact",m:"fade",dur:5,asp:"1:1",name:"دايرة نسب · كهربي",ar:"دايرة نسبة مئوية في النص",v:{"t1":"نسبة الإنجاز","t6":"64"}},
{l:"d-donut",p:"charcoal",ts:"compact",m:"fade",dur:3,asp:"1:1",name:"دايرة نسب · فحمي",ar:"دايرة نسبة مئوية في النص",v:{"t1":"أرقام الشهر","t6":"72"}},
{l:"d-donut",p:"plum",ts:"poster",m:"zoom",dur:4,asp:"1:1",name:"دايرة نسب · برقوقي",ar:"دايرة نسبة مئوية في النص",v:{"t1":"نسبة الإنجاز","t6":"120"}},
{l:"d-donut",p:"teal",ts:"compact",m:"blur",dur:4,asp:"1:1",name:"دايرة نسب · فيروزي",ar:"دايرة نسبة مئوية في النص",v:{"t1":"المقارنة","t6":"90"}},
{l:"d-donut",p:"midnight",ts:"poster",m:"snap",dur:5,asp:"1:1",name:"دايرة نسب · ليلي",ar:"دايرة نسبة مئوية في النص",v:{"t1":"نسبة الإنجاز","t6":"120"}},
{l:"d-donut",p:"aubergine",ts:"poster",m:"slide",dur:3,asp:"1:1",name:"دايرة نسب · باذنجاني",ar:"دايرة نسبة مئوية في النص",v:{"t1":"المقارنة","t6":"64"}},
{l:"d-donut",p:"rose",ts:"poster",m:"pop",dur:6,asp:"1:1",name:"دايرة نسب · وردي غامق",ar:"دايرة نسبة مئوية في النص",v:{"t1":"نسبة الإنجاز","t6":"90"}},
{l:"d-donut",p:"ink",ts:"poster",m:"pop",dur:5,asp:"1:1",name:"دايرة نسب · حبري",ar:"دايرة نسبة مئوية في النص",v:{"t1":"الوقت اللي وفّرناه","t6":"64"}},
{l:"d-donut",p:"paper",ts:"mega",m:"fade",dur:5,asp:"1:1",name:"دايرة نسب · ورقي",ar:"دايرة نسبة مئوية في النص",v:{"t1":"نسبة الإنجاز","t6":"72"}},
{l:"d-donut",p:"graphite",ts:"compact",m:"wipe",dur:3,asp:"1:1",name:"دايرة نسب · جرافيت",ar:"دايرة نسبة مئوية في النص",v:{"t1":"نسبة الإنجاز","t6":"90"}},
{l:"d-donut",p:"rust",ts:"poster",m:"slide",dur:3,asp:"1:1",name:"دايرة نسب · صدئي",ar:"دايرة نسبة مئوية في النص",v:{"t1":"أرقام الشهر","t6":"120"}},
{l:"d-donut",p:"clay",ts:"poster",m:"snap",dur:6,asp:"1:1",name:"دايرة نسب · طيني",ar:"دايرة نسبة مئوية في النص",v:{"t1":"النتيجة النهائية","t6":"120"}},
{l:"d-stats3",p:"graphite",ts:"editorial",m:"wipe",dur:3,asp:"16:9",name:"تلات أرقام · جرافيت",ar:"٣ إحصائيات بفواصل",v:{"t1":"المقارنة","t4":"صور · فيديو · صوت · قوالب"}},
{l:"d-stats3",p:"rust",ts:"mega",m:"blur",dur:5,asp:"16:9",name:"تلات أرقام · صدئي",ar:"٣ إحصائيات بفواصل",v:{"t1":"نسبة الإنجاز","t4":"٩٠٠ · ١٢٠٠ · ٤٥٠ · ٣١٠"}},
{l:"d-stats3",p:"clay",ts:"mega",m:"zoom",dur:6,asp:"16:9",name:"تلات أرقام · طيني",ar:"٣ إحصائيات بفواصل",v:{"t1":"النتيجة النهائية","t4":"٩٠٠ · ١٢٠٠ · ٤٥٠ · ٣١٠"}},
{l:"d-stats3",p:"grape",ts:"poster",m:"fade",dur:5,asp:"16:9",name:"تلات أرقام · عنبري",ar:"٣ إحصائيات بفواصل",v:{"t1":"النتيجة النهائية","t4":"صور · فيديو · صوت · قوالب"}},
{l:"d-stats3",p:"navy",ts:"mega",m:"fade",dur:6,asp:"16:9",name:"تلات أرقام · كحلي",ar:"٣ إحصائيات بفواصل",v:{"t1":"المقارنة","t4":"صور · فيديو · صوت · قوالب"}},
{l:"d-stats3",p:"blush",ts:"editorial",m:"rise",dur:6,asp:"16:9",name:"تلات أرقام · وردي",ar:"٣ إحصائيات بفواصل",v:{"t1":"المقارنة","t4":"صور · فيديو · صوت · قوالب"}},
{l:"d-stats3",p:"snow",ts:"compact",m:"zoom",dur:6,asp:"16:9",name:"تلات أرقام · ثلجي",ar:"٣ إحصائيات بفواصل",v:{"t1":"نسبة الإنجاز","t4":"صور · فيديو · صوت · قوالب"}},
{l:"d-stats3",p:"olive",ts:"mega",m:"fade",dur:4,asp:"16:9",name:"تلات أرقام · زيتوني",ar:"٣ إحصائيات بفواصل",v:{"t1":"نسبة الإنجاز","t4":"٩٠٠ · ١٢٠٠ · ٤٥٠ · ٣١٠"}},
{l:"d-stats3",p:"sand",ts:"poster",m:"blur",dur:4,asp:"16:9",name:"تلات أرقام · رملي",ar:"٣ إحصائيات بفواصل",v:{"t1":"أرقام الشهر","t4":"صور · فيديو · صوت · قوالب"}},
{l:"d-stats3",p:"cream",ts:"mega",m:"zoom",dur:5,asp:"16:9",name:"تلات أرقام · كريمي",ar:"٣ إحصائيات بفواصل",v:{"t1":"أرقام الشهر","t4":"٩٠٠ · ١٢٠٠ · ٤٥٠ · ٣١٠"}},
{l:"d-stats3",p:"mint",ts:"poster",m:"slide",dur:4,asp:"16:9",name:"تلات أرقام · نعناعي",ar:"٣ إحصائيات بفواصل",v:{"t1":"أرقام الشهر","t4":"صور · فيديو · صوت · قوالب"}},
{l:"d-stats3",p:"slate",ts:"mega",m:"rise",dur:6,asp:"16:9",name:"تلات أرقام · أردوازي",ar:"٣ إحصائيات بفواصل",v:{"t1":"أرقام الشهر","t4":"٩٠٠ · ١٢٠٠ · ٤٥٠ · ٣١٠"}},
{l:"d-stats3",p:"cobalt",ts:"mega",m:"rise",dur:6,asp:"16:9",name:"تلات أرقام · كوبالت",ar:"٣ إحصائيات بفواصل",v:{"t1":"المقارنة","t4":"صور · فيديو · صوت · قوالب"}},
{l:"d-stats3",p:"mono",ts:"compact",m:"zoom",dur:6,asp:"16:9",name:"تلات أرقام · أبيض وأسود",ar:"٣ إحصائيات بفواصل",v:{"t1":"النتيجة النهائية","t4":"٩٠٠ · ١٢٠٠ · ٤٥٠ · ٣١٠"}},
{l:"d-stats3",p:"electric",ts:"compact",m:"slide",dur:3,asp:"16:9",name:"تلات أرقام · كهربي",ar:"٣ إحصائيات بفواصل",v:{"t1":"الوقت اللي وفّرناه","t4":"صور · فيديو · صوت · قوالب"}},
{l:"p-price",p:"electric",ts:"editorial",m:"pop",dur:5,asp:"16:9",name:"سعر واحد · كهربي",ar:"بطاقة سعر بسعر قديم مشطوب",v:{"t1":"الاشتراك","ta":"٤٩٩ ج","t2":"بدل ٧٥٠","t5":"كود WARSHA"}},
{l:"p-price",p:"charcoal",ts:"poster",m:"zoom",dur:5,asp:"16:9",name:"سعر واحد · فحمي",ar:"بطاقة سعر بسعر قديم مشطوب",v:{"t1":"سعر خاص","ta":"٤٩٩ ج","t2":"بدل ٧٥٠","t5":"اطلب دلوقتي"}},
{l:"p-price",p:"plum",ts:"compact",m:"zoom",dur:6,asp:"16:9",name:"سعر واحد · برقوقي",ar:"بطاقة سعر بسعر قديم مشطوب",v:{"t1":"سعر خاص","ta":"٤٩٩ ج","t2":"بدل ٩٩٩","t5":"اطلب دلوقتي"}},
{l:"p-price",p:"teal",ts:"mega",m:"slide",dur:6,asp:"16:9",name:"سعر واحد · فيروزي",ar:"بطاقة سعر بسعر قديم مشطوب",v:{"t1":"عرض الافتتاح","ta":"٤٩٩ ج","t2":"بدل ٩٩٩","t5":"كود WARSHA"}},
{l:"p-price",p:"midnight",ts:"compact",m:"fade",dur:3,asp:"16:9",name:"سعر واحد · ليلي",ar:"بطاقة سعر بسعر قديم مشطوب",v:{"t1":"عرض الافتتاح","ta":"٤٩٩ ج","t2":"بدل ٩٩٩","t5":"اطلب دلوقتي"}},
{l:"p-price",p:"aubergine",ts:"compact",m:"zoom",dur:6,asp:"16:9",name:"سعر واحد · باذنجاني",ar:"بطاقة سعر بسعر قديم مشطوب",v:{"t1":"سعر خاص","ta":"٤٩٩ ج","t2":"بدل ٧٥٠","t5":"كود WARSHA"}},
{l:"p-price",p:"rose",ts:"mega",m:"rise",dur:3,asp:"16:9",name:"سعر واحد · وردي غامق",ar:"بطاقة سعر بسعر قديم مشطوب",v:{"t1":"سعر خاص","ta":"٤٩٩ ج","t2":"بدل ٧٥٠","t5":"كود WARSHA"}},
{l:"p-price",p:"paper",ts:"mega",m:"slide",dur:3,asp:"16:9",name:"سعر واحد · ورقي",ar:"بطاقة سعر بسعر قديم مشطوب",v:{"t1":"الباقة الشهرية","ta":"٤٩٩ ج","t2":"لفترة محدودة","t5":"اطلب دلوقتي"}},
{l:"p-price",p:"clay",ts:"editorial",m:"wipe",dur:3,asp:"16:9",name:"سعر واحد · طيني",ar:"بطاقة سعر بسعر قديم مشطوب",v:{"t1":"سعر خاص","ta":"٤٩٩ ج","t2":"بدل ٩٩٩","t5":"اطلب دلوقتي"}},
{l:"p-price",p:"grape",ts:"compact",m:"snap",dur:3,asp:"16:9",name:"سعر واحد · عنبري",ar:"بطاقة سعر بسعر قديم مشطوب",v:{"t1":"الباقة الشهرية","ta":"٤٩٩ ج","t2":"بدل ٧٥٠","t5":"كود WARSHA"}},
{l:"p-price",p:"wine",ts:"compact",m:"snap",dur:5,asp:"16:9",name:"سعر واحد · نبيتي",ar:"بطاقة سعر بسعر قديم مشطوب",v:{"t1":"الباقة الشهرية","ta":"٤٩٩ ج","t2":"بدل ٧٥٠","t5":"كود WARSHA"}},
{l:"p-price",p:"snow",ts:"poster",m:"slide",dur:5,asp:"16:9",name:"سعر واحد · ثلجي",ar:"بطاقة سعر بسعر قديم مشطوب",v:{"t1":"الاشتراك","ta":"٤٩٩ ج","t2":"لفترة محدودة","t5":"كود WARSHA"}},
{l:"p-price",p:"olive",ts:"mega",m:"fade",dur:3,asp:"16:9",name:"سعر واحد · زيتوني",ar:"بطاقة سعر بسعر قديم مشطوب",v:{"t1":"الاشتراك","ta":"٤٩٩ ج","t2":"لفترة محدودة","t5":"اطلب دلوقتي"}},
{l:"p-price",p:"cream",ts:"mega",m:"snap",dur:5,asp:"16:9",name:"سعر واحد · كريمي",ar:"بطاقة سعر بسعر قديم مشطوب",v:{"t1":"باقة الفريق","ta":"٤٩٩ ج","t2":"بدل ٧٥٠","t5":"اطلب دلوقتي"}},
{l:"p-price",p:"mint",ts:"poster",m:"snap",dur:6,asp:"16:9",name:"سعر واحد · نعناعي",ar:"بطاقة سعر بسعر قديم مشطوب",v:{"t1":"الباقة الشهرية","ta":"٤٩٩ ج","t2":"لفترة محدودة","t5":"كود WARSHA"}},
{l:"p-tiers",p:"sand",ts:"poster",m:"slide",dur:6,asp:"16:9",name:"تلات باقات · رملي",ar:"٣ باقات بسعر كل واحدة",v:{"t1":"باقة الفريق","t4":"أساسي ٢٩٩ · برو ٤٩٩ · فريق ٧٩٩"}},
{l:"p-tiers",p:"cream",ts:"mega",m:"zoom",dur:6,asp:"16:9",name:"تلات باقات · كريمي",ar:"٣ باقات بسعر كل واحدة",v:{"t1":"سعر خاص","t4":"شهري ١٩٩ · سنوي ١٩٩٠ · مدى الحياة ٤٩٩٠"}},
{l:"p-tiers",p:"mint",ts:"compact",m:"rise",dur:6,asp:"16:9",name:"تلات باقات · نعناعي",ar:"٣ باقات بسعر كل واحدة",v:{"t1":"سعر خاص","t4":"أساسي ٢٩٩ · برو ٤٩٩ · فريق ٧٩٩"}},
{l:"p-tiers",p:"ocean",ts:"mega",m:"snap",dur:6,asp:"16:9",name:"تلات باقات · محيطي",ar:"٣ باقات بسعر كل واحدة",v:{"t1":"الاشتراك","t4":"شهري ١٩٩ · سنوي ١٩٩٠ · مدى الحياة ٤٩٩٠"}},
{l:"p-tiers",p:"forest",ts:"editorial",m:"pop",dur:3,asp:"16:9",name:"تلات باقات · غابة",ar:"٣ باقات بسعر كل واحدة",v:{"t1":"سعر خاص","t4":"أساسي ٢٩٩ · برو ٤٩٩ · فريق ٧٩٩"}},
{l:"p-tiers",p:"slate",ts:"poster",m:"zoom",dur:3,asp:"16:9",name:"تلات باقات · أردوازي",ar:"٣ باقات بسعر كل واحدة",v:{"t1":"سعر خاص","t4":"شهري ١٩٩ · سنوي ١٩٩٠ · مدى الحياة ٤٩٩٠"}},
{l:"p-tiers",p:"cobalt",ts:"poster",m:"slide",dur:4,asp:"16:9",name:"تلات باقات · كوبالت",ar:"٣ باقات بسعر كل واحدة",v:{"t1":"عرض الافتتاح","t4":"أساسي ٢٩٩ · برو ٤٩٩ · فريق ٧٩٩"}},
{l:"p-tiers",p:"mono",ts:"poster",m:"blur",dur:3,asp:"16:9",name:"تلات باقات · أبيض وأسود",ar:"٣ باقات بسعر كل واحدة",v:{"t1":"الاشتراك","t4":"شهري ١٩٩ · سنوي ١٩٩٠ · مدى الحياة ٤٩٩٠"}},
{l:"p-tiers",p:"electric",ts:"mega",m:"fade",dur:4,asp:"16:9",name:"تلات باقات · كهربي",ar:"٣ باقات بسعر كل واحدة",v:{"t1":"عرض الافتتاح","t4":"أساسي ٢٩٩ · برو ٤٩٩ · فريق ٧٩٩"}},
{l:"p-tiers",p:"charcoal",ts:"mega",m:"zoom",dur:5,asp:"16:9",name:"تلات باقات · فحمي",ar:"٣ باقات بسعر كل واحدة",v:{"t1":"الاشتراك","t4":"شهري ١٩٩ · سنوي ١٩٩٠ · مدى الحياة ٤٩٩٠"}},
{l:"p-tiers",p:"plum",ts:"mega",m:"blur",dur:6,asp:"16:9",name:"تلات باقات · برقوقي",ar:"٣ باقات بسعر كل واحدة",v:{"t1":"الاشتراك","t4":"شهري ١٩٩ · سنوي ١٩٩٠ · مدى الحياة ٤٩٩٠"}},
{l:"p-tiers",p:"teal",ts:"poster",m:"zoom",dur:5,asp:"16:9",name:"تلات باقات · فيروزي",ar:"٣ باقات بسعر كل واحدة",v:{"t1":"عرض الافتتاح","t4":"أساسي ٢٩٩ · برو ٤٩٩ · فريق ٧٩٩"}},
{l:"p-tiers",p:"midnight",ts:"poster",m:"pop",dur:4,asp:"16:9",name:"تلات باقات · ليلي",ar:"٣ باقات بسعر كل واحدة",v:{"t1":"باقة الفريق","t4":"شهري ١٩٩ · سنوي ١٩٩٠ · مدى الحياة ٤٩٩٠"}},
{l:"p-tiers",p:"aubergine",ts:"compact",m:"rise",dur:3,asp:"16:9",name:"تلات باقات · باذنجاني",ar:"٣ باقات بسعر كل واحدة",v:{"t1":"سعر خاص","t4":"أساسي ٢٩٩ · برو ٤٩٩ · فريق ٧٩٩"}},
{l:"p-tiers",p:"paper",ts:"poster",m:"pop",dur:4,asp:"16:9",name:"تلات باقات · ورقي",ar:"٣ باقات بسعر كل واحدة",v:{"t1":"الاشتراك","t4":"شهري ١٩٩ · سنوي ١٩٩٠ · مدى الحياة ٤٩٩٠"}},
{l:"p-tiers",p:"graphite",ts:"editorial",m:"zoom",dur:4,asp:"16:9",name:"تلات باقات · جرافيت",ar:"٣ باقات بسعر كل واحدة",v:{"t1":"باقة الفريق","t4":"أساسي ٢٩٩ · برو ٤٩٩ · فريق ٧٩٩"}},
{l:"p-tiers",p:"rust",ts:"mega",m:"blur",dur:4,asp:"16:9",name:"تلات باقات · صدئي",ar:"٣ باقات بسعر كل واحدة",v:{"t1":"باقة الفريق","t4":"شهري ١٩٩ · سنوي ١٩٩٠ · مدى الحياة ٤٩٩٠"}},
{l:"p-tiers",p:"clay",ts:"compact",m:"rise",dur:3,asp:"16:9",name:"تلات باقات · طيني",ar:"٣ باقات بسعر كل واحدة",v:{"t1":"عرض الافتتاح","t4":"شهري ١٩٩ · سنوي ١٩٩٠ · مدى الحياة ٤٩٩٠"}},
{l:"p-coupon",p:"rust",ts:"mega",m:"fade",dur:5,asp:"16:9",name:"كوبون · صدئي",ar:"تذكرة بكود خصم وخط متقطع",v:{"t1":"الباقة الشهرية","t5":"كود WARSHA","tb":"صالح ٧ أيام"}},
{l:"p-coupon",p:"clay",ts:"poster",m:"blur",dur:4,asp:"16:9",name:"كوبون · طيني",ar:"تذكرة بكود خصم وخط متقطع",v:{"t1":"عرض الافتتاح","t5":"كود WARSHA","tb":"صالح ٧ أيام"}},
{l:"p-coupon",p:"grape",ts:"compact",m:"fade",dur:6,asp:"16:9",name:"كوبون · عنبري",ar:"تذكرة بكود خصم وخط متقطع",v:{"t1":"عرض الافتتاح","t5":"اطلب دلوقتي","tb":"صالح ٧ أيام"}},
{l:"p-coupon",p:"navy",ts:"poster",m:"fade",dur:3,asp:"16:9",name:"كوبون · كحلي",ar:"تذكرة بكود خصم وخط متقطع",v:{"t1":"باقة الفريق","t5":"اطلب دلوقتي","tb":"صالح ٧ أيام"}},
{l:"p-coupon",p:"wine",ts:"poster",m:"fade",dur:6,asp:"16:9",name:"كوبون · نبيتي",ar:"تذكرة بكود خصم وخط متقطع",v:{"t1":"الباقة الشهرية","t5":"اطلب دلوقتي","tb":"صالح ٧ أيام"}},
{l:"p-coupon",p:"blush",ts:"mega",m:"snap",dur:4,asp:"16:9",name:"كوبون · وردي",ar:"تذكرة بكود خصم وخط متقطع",v:{"t1":"سعر خاص","t5":"اطلب دلوقتي","tb":"صالح ٧ أيام"}},
{l:"p-coupon",p:"snow",ts:"compact",m:"slide",dur:3,asp:"16:9",name:"كوبون · ثلجي",ar:"تذكرة بكود خصم وخط متقطع",v:{"t1":"باقة الفريق","t5":"اطلب دلوقتي","tb":"صالح ٧ أيام"}},
{l:"p-coupon",p:"olive",ts:"poster",m:"blur",dur:6,asp:"16:9",name:"كوبون · زيتوني",ar:"تذكرة بكود خصم وخط متقطع",v:{"t1":"الاشتراك","t5":"كود WARSHA","tb":"صالح ٧ أيام"}},
{l:"p-coupon",p:"ivory",ts:"editorial",m:"zoom",dur:4,asp:"16:9",name:"كوبون · عاجي",ar:"تذكرة بكود خصم وخط متقطع",v:{"t1":"الباقة الشهرية","t5":"اطلب دلوقتي","tb":"صالح ٧ أيام"}},
{l:"p-coupon",p:"sand",ts:"compact",m:"zoom",dur:6,asp:"16:9",name:"كوبون · رملي",ar:"تذكرة بكود خصم وخط متقطع",v:{"t1":"الاشتراك","t5":"اطلب دلوقتي","tb":"صالح ٧ أيام"}},
{l:"p-coupon",p:"cream",ts:"editorial",m:"slide",dur:5,asp:"16:9",name:"كوبون · كريمي",ar:"تذكرة بكود خصم وخط متقطع",v:{"t1":"باقة الفريق","t5":"كود WARSHA","tb":"صالح ٧ أيام"}},
{l:"p-coupon",p:"mint",ts:"editorial",m:"pop",dur:4,asp:"16:9",name:"كوبون · نعناعي",ar:"تذكرة بكود خصم وخط متقطع",v:{"t1":"عرض الافتتاح","t5":"اطلب دلوقتي","tb":"صالح ٧ أيام"}},
{l:"p-coupon",p:"ocean",ts:"editorial",m:"pop",dur:3,asp:"16:9",name:"كوبون · محيطي",ar:"تذكرة بكود خصم وخط متقطع",v:{"t1":"الاشتراك","t5":"كود WARSHA","tb":"صالح ٧ أيام"}},
{l:"p-coupon",p:"forest",ts:"poster",m:"snap",dur:3,asp:"16:9",name:"كوبون · غابة",ar:"تذكرة بكود خصم وخط متقطع",v:{"t1":"سعر خاص","t5":"اطلب دلوقتي","tb":"صالح ٧ أيام"}},
{l:"p-coupon",p:"slate",ts:"mega",m:"pop",dur:3,asp:"16:9",name:"كوبون · أردوازي",ar:"تذكرة بكود خصم وخط متقطع",v:{"t1":"باقة الفريق","t5":"كود WARSHA","tb":"صالح ٧ أيام"}},
{l:"p-coupon",p:"mono",ts:"poster",m:"pop",dur:4,asp:"16:9",name:"كوبون · أبيض وأسود",ar:"تذكرة بكود خصم وخط متقطع",v:{"t1":"سعر خاص","t5":"كود WARSHA","tb":"صالح ٧ أيام"}},
{l:"p-coupon",p:"electric",ts:"mega",m:"slide",dur:5,asp:"16:9",name:"كوبون · كهربي",ar:"تذكرة بكود خصم وخط متقطع",v:{"t1":"سعر خاص","t5":"اطلب دلوقتي","tb":"صالح ٧ أيام"}},
{l:"p-coupon",p:"charcoal",ts:"poster",m:"blur",dur:4,asp:"16:9",name:"كوبون · فحمي",ar:"تذكرة بكود خصم وخط متقطع",v:{"t1":"سعر خاص","t5":"كود WARSHA","tb":"صالح ٧ أيام"}},
{l:"p-coupon",p:"plum",ts:"editorial",m:"snap",dur:5,asp:"16:9",name:"كوبون · برقوقي",ar:"تذكرة بكود خصم وخط متقطع",v:{"t1":"الباقة الشهرية","t5":"كود WARSHA","tb":"صالح ٧ أيام"}},
{l:"p-coupon",p:"teal",ts:"mega",m:"pop",dur:3,asp:"16:9",name:"كوبون · فيروزي",ar:"تذكرة بكود خصم وخط متقطع",v:{"t1":"سعر خاص","t5":"اطلب دلوقتي","tb":"صالح ٧ أيام"}},
{l:"p-discount",p:"charcoal",ts:"mega",m:"wipe",dur:6,asp:"1:1",name:"خصم متفجر · فحمي",ar:"نجمة خصم كبيرة والعرض",v:{"t6":"50","t1":"باقة الفريق"}},
{l:"p-discount",p:"plum",ts:"compact",m:"wipe",dur:6,asp:"1:1",name:"خصم متفجر · برقوقي",ar:"نجمة خصم كبيرة والعرض",v:{"t6":"50","t1":"الباقة الشهرية"}},
{l:"p-discount",p:"teal",ts:"mega",m:"zoom",dur:4,asp:"1:1",name:"خصم متفجر · فيروزي",ar:"نجمة خصم كبيرة والعرض",v:{"t6":"30","t1":"باقة الفريق"}},
{l:"p-discount",p:"midnight",ts:"editorial",m:"snap",dur:4,asp:"1:1",name:"خصم متفجر · ليلي",ar:"نجمة خصم كبيرة والعرض",v:{"t6":"50","t1":"عرض الافتتاح"}},
{l:"p-discount",p:"aubergine",ts:"compact",m:"wipe",dur:5,asp:"1:1",name:"خصم متفجر · باذنجاني",ar:"نجمة خصم كبيرة والعرض",v:{"t6":"30","t1":"الاشتراك"}},
{l:"p-discount",p:"rose",ts:"compact",m:"pop",dur:6,asp:"1:1",name:"خصم متفجر · وردي غامق",ar:"نجمة خصم كبيرة والعرض",v:{"t6":"30","t1":"الباقة الشهرية"}},
{l:"p-discount",p:"ink",ts:"poster",m:"zoom",dur:6,asp:"1:1",name:"خصم متفجر · حبري",ar:"نجمة خصم كبيرة والعرض",v:{"t6":"30","t1":"الاشتراك"}},
{l:"p-discount",p:"paper",ts:"poster",m:"fade",dur:6,asp:"1:1",name:"خصم متفجر · ورقي",ar:"نجمة خصم كبيرة والعرض",v:{"t6":"50","t1":"الاشتراك"}},
{l:"p-discount",p:"graphite",ts:"mega",m:"blur",dur:6,asp:"1:1",name:"خصم متفجر · جرافيت",ar:"نجمة خصم كبيرة والعرض",v:{"t6":"30","t1":"سعر خاص"}},
{l:"p-discount",p:"rust",ts:"poster",m:"fade",dur:4,asp:"1:1",name:"خصم متفجر · صدئي",ar:"نجمة خصم كبيرة والعرض",v:{"t6":"50","t1":"الباقة الشهرية"}},
{l:"p-discount",p:"clay",ts:"poster",m:"slide",dur:6,asp:"1:1",name:"خصم متفجر · طيني",ar:"نجمة خصم كبيرة والعرض",v:{"t6":"50","t1":"عرض الافتتاح"}},
{l:"p-discount",p:"grape",ts:"poster",m:"zoom",dur:5,asp:"1:1",name:"خصم متفجر · عنبري",ar:"نجمة خصم كبيرة والعرض",v:{"t6":"30","t1":"الاشتراك"}},
{l:"p-discount",p:"navy",ts:"poster",m:"snap",dur:4,asp:"1:1",name:"خصم متفجر · كحلي",ar:"نجمة خصم كبيرة والعرض",v:{"t6":"30","t1":"الاشتراك"}},
{l:"p-discount",p:"wine",ts:"poster",m:"zoom",dur:5,asp:"1:1",name:"خصم متفجر · نبيتي",ar:"نجمة خصم كبيرة والعرض",v:{"t6":"30","t1":"الباقة الشهرية"}},
{l:"p-discount",p:"blush",ts:"editorial",m:"pop",dur:3,asp:"1:1",name:"خصم متفجر · وردي",ar:"نجمة خصم كبيرة والعرض",v:{"t6":"30","t1":"عرض الافتتاح"}},
{l:"p-discount",p:"snow",ts:"compact",m:"blur",dur:5,asp:"1:1",name:"خصم متفجر · ثلجي",ar:"نجمة خصم كبيرة والعرض",v:{"t6":"30","t1":"عرض الافتتاح"}},
{l:"p-discount",p:"olive",ts:"editorial",m:"pop",dur:6,asp:"1:1",name:"خصم متفجر · زيتوني",ar:"نجمة خصم كبيرة والعرض",v:{"t6":"50","t1":"الاشتراك"}},
{l:"p-discount",p:"ivory",ts:"editorial",m:"snap",dur:6,asp:"1:1",name:"خصم متفجر · عاجي",ar:"نجمة خصم كبيرة والعرض",v:{"t6":"30","t1":"الباقة الشهرية"}},
{l:"p-discount",p:"sand",ts:"compact",m:"zoom",dur:4,asp:"1:1",name:"خصم متفجر · رملي",ar:"نجمة خصم كبيرة والعرض",v:{"t6":"30","t1":"الباقة الشهرية"}},
{l:"p-discount",p:"cream",ts:"poster",m:"rise",dur:6,asp:"1:1",name:"خصم متفجر · كريمي",ar:"نجمة خصم كبيرة والعرض",v:{"t6":"50","t1":"سعر خاص"}},
{l:"p-discount",p:"mint",ts:"mega",m:"wipe",dur:3,asp:"1:1",name:"خصم متفجر · نعناعي",ar:"نجمة خصم كبيرة والعرض",v:{"t6":"30","t1":"الباقة الشهرية"}},
{l:"p-discount",p:"ocean",ts:"poster",m:"blur",dur:4,asp:"1:1",name:"خصم متفجر · محيطي",ar:"نجمة خصم كبيرة والعرض",v:{"t6":"50","t1":"سعر خاص"}},
{l:"x-wipebar",p:"cream",ts:"compact",m:"pop",dur:3,asp:"16:9",name:"انتقال شريط · كريمي",ar:"شريط لون بيعدّي بعرض الشاشة",v:{}},
{l:"x-wipebar",p:"mint",ts:"poster",m:"rise",dur:4,asp:"16:9",name:"انتقال شريط · نعناعي",ar:"شريط لون بيعدّي بعرض الشاشة",v:{}},
{l:"x-wipebar",p:"ocean",ts:"mega",m:"blur",dur:4,asp:"16:9",name:"انتقال شريط · محيطي",ar:"شريط لون بيعدّي بعرض الشاشة",v:{}},
{l:"x-wipebar",p:"sky",ts:"editorial",m:"zoom",dur:5,asp:"16:9",name:"انتقال شريط · سماوي",ar:"شريط لون بيعدّي بعرض الشاشة",v:{}},
{l:"x-wipebar",p:"forest",ts:"poster",m:"slide",dur:4,asp:"16:9",name:"انتقال شريط · غابة",ar:"شريط لون بيعدّي بعرض الشاشة",v:{}},
{l:"x-wipebar",p:"slate",ts:"compact",m:"fade",dur:4,asp:"16:9",name:"انتقال شريط · أردوازي",ar:"شريط لون بيعدّي بعرض الشاشة",v:{}},
{l:"x-wipebar",p:"cobalt",ts:"editorial",m:"wipe",dur:4,asp:"16:9",name:"انتقال شريط · كوبالت",ar:"شريط لون بيعدّي بعرض الشاشة",v:{}},
{l:"x-wipebar",p:"mono",ts:"compact",m:"blur",dur:6,asp:"16:9",name:"انتقال شريط · أبيض وأسود",ar:"شريط لون بيعدّي بعرض الشاشة",v:{}},
{l:"x-wipebar",p:"electric",ts:"editorial",m:"fade",dur:4,asp:"16:9",name:"انتقال شريط · كهربي",ar:"شريط لون بيعدّي بعرض الشاشة",v:{}},
{l:"x-wipebar",p:"charcoal",ts:"poster",m:"rise",dur:5,asp:"16:9",name:"انتقال شريط · فحمي",ar:"شريط لون بيعدّي بعرض الشاشة",v:{}},
{l:"x-wipebar",p:"plum",ts:"poster",m:"wipe",dur:3,asp:"16:9",name:"انتقال شريط · برقوقي",ar:"شريط لون بيعدّي بعرض الشاشة",v:{}},
{l:"x-wipebar",p:"teal",ts:"poster",m:"blur",dur:3,asp:"16:9",name:"انتقال شريط · فيروزي",ar:"شريط لون بيعدّي بعرض الشاشة",v:{}},
{l:"x-wipebar",p:"midnight",ts:"mega",m:"pop",dur:5,asp:"16:9",name:"انتقال شريط · ليلي",ar:"شريط لون بيعدّي بعرض الشاشة",v:{}},
{l:"x-wipebar",p:"aubergine",ts:"mega",m:"slide",dur:6,asp:"16:9",name:"انتقال شريط · باذنجاني",ar:"شريط لون بيعدّي بعرض الشاشة",v:{}},
{l:"x-wipebar",p:"rose",ts:"mega",m:"rise",dur:5,asp:"16:9",name:"انتقال شريط · وردي غامق",ar:"شريط لون بيعدّي بعرض الشاشة",v:{}},
{l:"x-wipebar",p:"ink",ts:"compact",m:"wipe",dur:5,asp:"16:9",name:"انتقال شريط · حبري",ar:"شريط لون بيعدّي بعرض الشاشة",v:{}},
{l:"x-wipebar",p:"paper",ts:"compact",m:"slide",dur:3,asp:"16:9",name:"انتقال شريط · ورقي",ar:"شريط لون بيعدّي بعرض الشاشة",v:{}},
{l:"x-wipebar",p:"graphite",ts:"mega",m:"blur",dur:6,asp:"16:9",name:"انتقال شريط · جرافيت",ar:"شريط لون بيعدّي بعرض الشاشة",v:{}},
{l:"x-wipebar",p:"rust",ts:"compact",m:"wipe",dur:6,asp:"16:9",name:"انتقال شريط · صدئي",ar:"شريط لون بيعدّي بعرض الشاشة",v:{}},
{l:"x-wipebar",p:"clay",ts:"compact",m:"snap",dur:5,asp:"16:9",name:"انتقال شريط · طيني",ar:"شريط لون بيعدّي بعرض الشاشة",v:{}},
{l:"x-wipebar",p:"grape",ts:"mega",m:"zoom",dur:5,asp:"16:9",name:"انتقال شريط · عنبري",ar:"شريط لون بيعدّي بعرض الشاشة",v:{}},
{l:"x-wipebar",p:"navy",ts:"poster",m:"rise",dur:3,asp:"16:9",name:"انتقال شريط · كحلي",ar:"شريط لون بيعدّي بعرض الشاشة",v:{}},
{l:"x-iris",p:"clay",ts:"poster",m:"blur",dur:6,asp:"16:9",name:"انتقال دايرة · طيني",ar:"دايرة بتفتح على المشهد",v:{}},
{l:"x-iris",p:"grape",ts:"mega",m:"fade",dur:3,asp:"16:9",name:"انتقال دايرة · عنبري",ar:"دايرة بتفتح على المشهد",v:{}},
{l:"x-iris",p:"navy",ts:"mega",m:"fade",dur:6,asp:"16:9",name:"انتقال دايرة · كحلي",ar:"دايرة بتفتح على المشهد",v:{}},
{l:"x-iris",p:"wine",ts:"mega",m:"blur",dur:3,asp:"16:9",name:"انتقال دايرة · نبيتي",ar:"دايرة بتفتح على المشهد",v:{}},
{l:"x-iris",p:"blush",ts:"poster",m:"snap",dur:3,asp:"16:9",name:"انتقال دايرة · وردي",ar:"دايرة بتفتح على المشهد",v:{}},
{l:"x-iris",p:"snow",ts:"editorial",m:"wipe",dur:3,asp:"16:9",name:"انتقال دايرة · ثلجي",ar:"دايرة بتفتح على المشهد",v:{}},
{l:"x-iris",p:"olive",ts:"compact",m:"fade",dur:4,asp:"16:9",name:"انتقال دايرة · زيتوني",ar:"دايرة بتفتح على المشهد",v:{}},
{l:"x-iris",p:"ivory",ts:"editorial",m:"rise",dur:4,asp:"16:9",name:"انتقال دايرة · عاجي",ar:"دايرة بتفتح على المشهد",v:{}},
{l:"x-iris",p:"sand",ts:"mega",m:"pop",dur:4,asp:"16:9",name:"انتقال دايرة · رملي",ar:"دايرة بتفتح على المشهد",v:{}},
{l:"x-iris",p:"cream",ts:"mega",m:"blur",dur:5,asp:"16:9",name:"انتقال دايرة · كريمي",ar:"دايرة بتفتح على المشهد",v:{}},
{l:"x-iris",p:"mint",ts:"editorial",m:"slide",dur:3,asp:"16:9",name:"انتقال دايرة · نعناعي",ar:"دايرة بتفتح على المشهد",v:{}},
{l:"x-iris",p:"ocean",ts:"compact",m:"blur",dur:5,asp:"16:9",name:"انتقال دايرة · محيطي",ar:"دايرة بتفتح على المشهد",v:{}},
{l:"x-iris",p:"sky",ts:"compact",m:"rise",dur:5,asp:"16:9",name:"انتقال دايرة · سماوي",ar:"دايرة بتفتح على المشهد",v:{}},
{l:"x-iris",p:"forest",ts:"compact",m:"wipe",dur:3,asp:"16:9",name:"انتقال دايرة · غابة",ar:"دايرة بتفتح على المشهد",v:{}},
{l:"x-iris",p:"slate",ts:"poster",m:"snap",dur:5,asp:"16:9",name:"انتقال دايرة · أردوازي",ar:"دايرة بتفتح على المشهد",v:{}},
{l:"x-iris",p:"cobalt",ts:"editorial",m:"blur",dur:4,asp:"16:9",name:"انتقال دايرة · كوبالت",ar:"دايرة بتفتح على المشهد",v:{}},
{l:"x-iris",p:"mono",ts:"poster",m:"fade",dur:3,asp:"16:9",name:"انتقال دايرة · أبيض وأسود",ar:"دايرة بتفتح على المشهد",v:{}},
{l:"x-iris",p:"electric",ts:"poster",m:"wipe",dur:4,asp:"16:9",name:"انتقال دايرة · كهربي",ar:"دايرة بتفتح على المشهد",v:{}},
{l:"x-iris",p:"charcoal",ts:"editorial",m:"wipe",dur:4,asp:"16:9",name:"انتقال دايرة · فحمي",ar:"دايرة بتفتح على المشهد",v:{}},
{l:"x-iris",p:"plum",ts:"compact",m:"wipe",dur:3,asp:"16:9",name:"انتقال دايرة · برقوقي",ar:"دايرة بتفتح على المشهد",v:{}},
{l:"x-iris",p:"teal",ts:"mega",m:"zoom",dur:3,asp:"16:9",name:"انتقال دايرة · فيروزي",ar:"دايرة بتفتح على المشهد",v:{}},
{l:"x-iris",p:"midnight",ts:"mega",m:"blur",dur:4,asp:"16:9",name:"انتقال دايرة · ليلي",ar:"دايرة بتفتح على المشهد",v:{}},
{l:"x-glitch",p:"plum",ts:"editorial",m:"pop",dur:3,asp:"16:9",name:"انتقال جليتش · برقوقي",ar:"شرائح مشوّشة بألوان RGB",v:{}},
{l:"x-glitch",p:"teal",ts:"poster",m:"wipe",dur:3,asp:"16:9",name:"انتقال جليتش · فيروزي",ar:"شرائح مشوّشة بألوان RGB",v:{}},
{l:"x-glitch",p:"midnight",ts:"mega",m:"slide",dur:3,asp:"16:9",name:"انتقال جليتش · ليلي",ar:"شرائح مشوّشة بألوان RGB",v:{}},
{l:"x-glitch",p:"aubergine",ts:"compact",m:"fade",dur:3,asp:"16:9",name:"انتقال جليتش · باذنجاني",ar:"شرائح مشوّشة بألوان RGB",v:{}},
{l:"x-glitch",p:"rose",ts:"editorial",m:"pop",dur:3,asp:"16:9",name:"انتقال جليتش · وردي غامق",ar:"شرائح مشوّشة بألوان RGB",v:{}},
{l:"x-glitch",p:"ink",ts:"poster",m:"zoom",dur:5,asp:"16:9",name:"انتقال جليتش · حبري",ar:"شرائح مشوّشة بألوان RGB",v:{}},
{l:"x-glitch",p:"paper",ts:"poster",m:"pop",dur:5,asp:"16:9",name:"انتقال جليتش · ورقي",ar:"شرائح مشوّشة بألوان RGB",v:{}},
{l:"x-glitch",p:"graphite",ts:"compact",m:"blur",dur:6,asp:"16:9",name:"انتقال جليتش · جرافيت",ar:"شرائح مشوّشة بألوان RGB",v:{}},
{l:"x-glitch",p:"rust",ts:"editorial",m:"blur",dur:6,asp:"16:9",name:"انتقال جليتش · صدئي",ar:"شرائح مشوّشة بألوان RGB",v:{}},
{l:"x-glitch",p:"clay",ts:"mega",m:"blur",dur:3,asp:"16:9",name:"انتقال جليتش · طيني",ar:"شرائح مشوّشة بألوان RGB",v:{}},
{l:"x-glitch",p:"grape",ts:"mega",m:"slide",dur:6,asp:"16:9",name:"انتقال جليتش · عنبري",ar:"شرائح مشوّشة بألوان RGB",v:{}},
{l:"x-glitch",p:"navy",ts:"poster",m:"zoom",dur:3,asp:"16:9",name:"انتقال جليتش · كحلي",ar:"شرائح مشوّشة بألوان RGB",v:{}},
{l:"x-glitch",p:"wine",ts:"mega",m:"zoom",dur:4,asp:"16:9",name:"انتقال جليتش · نبيتي",ar:"شرائح مشوّشة بألوان RGB",v:{}},
{l:"x-glitch",p:"blush",ts:"compact",m:"wipe",dur:6,asp:"16:9",name:"انتقال جليتش · وردي",ar:"شرائح مشوّشة بألوان RGB",v:{}},
{l:"x-glitch",p:"snow",ts:"mega",m:"wipe",dur:5,asp:"16:9",name:"انتقال جليتش · ثلجي",ar:"شرائح مشوّشة بألوان RGB",v:{}},
{l:"x-glitch",p:"olive",ts:"editorial",m:"zoom",dur:6,asp:"16:9",name:"انتقال جليتش · زيتوني",ar:"شرائح مشوّشة بألوان RGB",v:{}},
{l:"x-glitch",p:"ivory",ts:"mega",m:"rise",dur:6,asp:"16:9",name:"انتقال جليتش · عاجي",ar:"شرائح مشوّشة بألوان RGB",v:{}},
{l:"x-glitch",p:"sand",ts:"editorial",m:"zoom",dur:6,asp:"16:9",name:"انتقال جليتش · رملي",ar:"شرائح مشوّشة بألوان RGB",v:{}},
{l:"x-glitch",p:"cream",ts:"poster",m:"fade",dur:3,asp:"16:9",name:"انتقال جليتش · كريمي",ar:"شرائح مشوّشة بألوان RGB",v:{}},
{l:"x-glitch",p:"mint",ts:"mega",m:"slide",dur:5,asp:"16:9",name:"انتقال جليتش · نعناعي",ar:"شرائح مشوّشة بألوان RGB",v:{}},
{l:"x-glitch",p:"ocean",ts:"compact",m:"blur",dur:3,asp:"16:9",name:"انتقال جليتش · محيطي",ar:"شرائح مشوّشة بألوان RGB",v:{}},
{l:"x-glitch",p:"sky",ts:"compact",m:"wipe",dur:6,asp:"16:9",name:"انتقال جليتش · سماوي",ar:"شرائح مشوّشة بألوان RGB",v:{}},
{l:"x-blocks",p:"mint",ts:"poster",m:"blur",dur:3,asp:"16:9",name:"انتقال بلوكات · نعناعي",ar:"مربعات بتدخل بالتتابع",v:{}},
{l:"x-blocks",p:"ocean",ts:"mega",m:"blur",dur:4,asp:"16:9",name:"انتقال بلوكات · محيطي",ar:"مربعات بتدخل بالتتابع",v:{}},
{l:"x-blocks",p:"sky",ts:"poster",m:"blur",dur:3,asp:"16:9",name:"انتقال بلوكات · سماوي",ar:"مربعات بتدخل بالتتابع",v:{}},
{l:"x-blocks",p:"forest",ts:"editorial",m:"blur",dur:3,asp:"16:9",name:"انتقال بلوكات · غابة",ar:"مربعات بتدخل بالتتابع",v:{}},
{l:"x-blocks",p:"slate",ts:"poster",m:"pop",dur:3,asp:"16:9",name:"انتقال بلوكات · أردوازي",ar:"مربعات بتدخل بالتتابع",v:{}},
{l:"x-blocks",p:"mono",ts:"poster",m:"slide",dur:3,asp:"16:9",name:"انتقال بلوكات · أبيض وأسود",ar:"مربعات بتدخل بالتتابع",v:{}},
{l:"x-blocks",p:"midnight",ts:"editorial",m:"zoom",dur:3,asp:"16:9",name:"انتقال بلوكات · ليلي",ar:"مربعات بتدخل بالتتابع",v:{}},
{l:"x-blocks",p:"aubergine",ts:"compact",m:"slide",dur:3,asp:"16:9",name:"انتقال بلوكات · باذنجاني",ar:"مربعات بتدخل بالتتابع",v:{}},
{l:"x-blocks",p:"rose",ts:"poster",m:"slide",dur:3,asp:"16:9",name:"انتقال بلوكات · وردي غامق",ar:"مربعات بتدخل بالتتابع",v:{}},
{l:"x-blocks",p:"ink",ts:"compact",m:"fade",dur:5,asp:"16:9",name:"انتقال بلوكات · حبري",ar:"مربعات بتدخل بالتتابع",v:{}},
{l:"x-blocks",p:"paper",ts:"editorial",m:"blur",dur:5,asp:"16:9",name:"انتقال بلوكات · ورقي",ar:"مربعات بتدخل بالتتابع",v:{}},
{l:"x-blocks",p:"rust",ts:"compact",m:"rise",dur:5,asp:"16:9",name:"انتقال بلوكات · صدئي",ar:"مربعات بتدخل بالتتابع",v:{}},
{l:"x-blocks",p:"clay",ts:"compact",m:"slide",dur:3,asp:"16:9",name:"انتقال بلوكات · طيني",ar:"مربعات بتدخل بالتتابع",v:{}},
{l:"x-blocks",p:"grape",ts:"poster",m:"zoom",dur:3,asp:"16:9",name:"انتقال بلوكات · عنبري",ar:"مربعات بتدخل بالتتابع",v:{}},
{l:"x-blocks",p:"navy",ts:"editorial",m:"pop",dur:5,asp:"16:9",name:"انتقال بلوكات · كحلي",ar:"مربعات بتدخل بالتتابع",v:{}},
{l:"x-blocks",p:"wine",ts:"editorial",m:"slide",dur:6,asp:"16:9",name:"انتقال بلوكات · نبيتي",ar:"مربعات بتدخل بالتتابع",v:{}},
{l:"e-chapter",p:"grape",ts:"poster",m:"blur",dur:5,asp:"16:9",name:"فصل · عنبري",ar:"كارت فصل برقم كبير",v:{"t3":"تريك","t1":"الفصل الأول","t2":"الخطوة اللي بعدها"}},
{l:"e-chapter",p:"navy",ts:"poster",m:"fade",dur:4,asp:"16:9",name:"فصل · كحلي",ar:"كارت فصل برقم كبير",v:{"t3":"خطوة","t1":"الفصل الأول","t2":"جرّبها بنفسك"}},
{l:"e-chapter",p:"wine",ts:"compact",m:"slide",dur:3,asp:"16:9",name:"فصل · نبيتي",ar:"كارت فصل برقم كبير",v:{"t3":"تريك","t1":"نصيحة مهمة","t2":"الخطوة اللي بعدها"}},
{l:"e-chapter",p:"blush",ts:"mega",m:"pop",dur:6,asp:"16:9",name:"فصل · وردي",ar:"كارت فصل برقم كبير",v:{"t3":"خطوة","t1":"الطريقة الصح","t2":"جرّبها بنفسك"}},
{l:"e-chapter",p:"snow",ts:"poster",m:"pop",dur:5,asp:"16:9",name:"فصل · ثلجي",ar:"كارت فصل برقم كبير",v:{"t3":"خطوة","t1":"نصيحة مهمة","t2":"جرّبها بنفسك"}},
{l:"e-chapter",p:"olive",ts:"poster",m:"snap",dur:3,asp:"16:9",name:"فصل · زيتوني",ar:"كارت فصل برقم كبير",v:{"t3":"الدرس","t1":"قبل وبعد","t2":"التفاصيل تحت"}},
{l:"e-chapter",p:"ivory",ts:"poster",m:"rise",dur:6,asp:"16:9",name:"فصل · عاجي",ar:"كارت فصل برقم كبير",v:{"t3":"خطوة","t1":"الفصل الأول","t2":"جرّبها بنفسك"}},
{l:"e-chapter",p:"sand",ts:"compact",m:"rise",dur:5,asp:"16:9",name:"فصل · رملي",ar:"كارت فصل برقم كبير",v:{"t3":"خطوة","t1":"نصيحة مهمة","t2":"جرّبها بنفسك"}},
{l:"e-chapter",p:"cream",ts:"poster",m:"rise",dur:5,asp:"16:9",name:"فصل · كريمي",ar:"كارت فصل برقم كبير",v:{"t3":"مهم","t1":"قبل وبعد","t2":"اقرا للآخر"}},
{l:"e-chapter",p:"mint",ts:"poster",m:"fade",dur:3,asp:"16:9",name:"فصل · نعناعي",ar:"كارت فصل برقم كبير",v:{"t3":"خطوة","t1":"الفصل الأول","t2":"جرّبها بنفسك"}},
{l:"e-chapter",p:"ocean",ts:"mega",m:"blur",dur:4,asp:"16:9",name:"فصل · محيطي",ar:"كارت فصل برقم كبير",v:{"t3":"الدرس","t1":"خطوات العمل","t2":"التفاصيل تحت"}},
{l:"e-chapter",p:"sky",ts:"poster",m:"pop",dur:3,asp:"16:9",name:"فصل · سماوي",ar:"كارت فصل برقم كبير",v:{"t3":"مهم","t1":"قبل وبعد","t2":"اقرا للآخر"}},
{l:"e-chapter",p:"forest",ts:"compact",m:"snap",dur:4,asp:"16:9",name:"فصل · غابة",ar:"كارت فصل برقم كبير",v:{"t3":"خطوة","t1":"الطريقة الصح","t2":"جرّبها بنفسك"}},
{l:"e-chapter",p:"slate",ts:"mega",m:"blur",dur:6,asp:"16:9",name:"فصل · أردوازي",ar:"كارت فصل برقم كبير",v:{"t3":"مهم","t1":"قبل وبعد","t2":"اقرا للآخر"}},
{l:"e-chapter",p:"cobalt",ts:"editorial",m:"fade",dur:5,asp:"16:9",name:"فصل · كوبالت",ar:"كارت فصل برقم كبير",v:{"t3":"خطوة","t1":"الطريقة الصح","t2":"جرّبها بنفسك"}},
{l:"e-chapter",p:"mono",ts:"mega",m:"pop",dur:5,asp:"16:9",name:"فصل · أبيض وأسود",ar:"كارت فصل برقم كبير",v:{"t3":"مهم","t1":"أخطاء شائعة","t2":"اقرا للآخر"}},
{l:"e-chapter",p:"electric",ts:"editorial",m:"pop",dur:5,asp:"16:9",name:"فصل · كهربي",ar:"كارت فصل برقم كبير",v:{"t3":"تريك","t1":"الطريقة الصح","t2":"الخطوة اللي بعدها"}},
{l:"e-chapter",p:"charcoal",ts:"compact",m:"fade",dur:5,asp:"16:9",name:"فصل · فحمي",ar:"كارت فصل برقم كبير",v:{"t3":"الدرس","t1":"قبل وبعد","t2":"التفاصيل تحت"}},
{l:"e-chapter",p:"plum",ts:"mega",m:"rise",dur:4,asp:"16:9",name:"فصل · برقوقي",ar:"كارت فصل برقم كبير",v:{"t3":"الدرس","t1":"قبل وبعد","t2":"التفاصيل تحت"}},
{l:"e-chapter",p:"teal",ts:"editorial",m:"fade",dur:4,asp:"16:9",name:"فصل · فيروزي",ar:"كارت فصل برقم كبير",v:{"t3":"خطوة","t1":"الطريقة الصح","t2":"جرّبها بنفسك"}},
{l:"e-chapter",p:"midnight",ts:"poster",m:"snap",dur:5,asp:"16:9",name:"فصل · ليلي",ar:"كارت فصل برقم كبير",v:{"t3":"الدرس","t1":"أخطاء شائعة","t2":"التفاصيل تحت"}},
{l:"e-chapter",p:"aubergine",ts:"compact",m:"fade",dur:6,asp:"16:9",name:"فصل · باذنجاني",ar:"كارت فصل برقم كبير",v:{"t3":"تريك","t1":"الفصل الأول","t2":"الخطوة اللي بعدها"}},
{l:"e-tip",p:"teal",ts:"compact",m:"slide",dur:5,asp:"16:9",name:"نصيحة · فيروزي",ar:"كارت نصيحة بشريط لون على الجنب",v:{"t1":"الفصل الأول","t2":"الخطوة اللي بعدها","t3":"الدرس"}},
{l:"e-tip",p:"midnight",ts:"editorial",m:"slide",dur:3,asp:"16:9",name:"نصيحة · ليلي",ar:"كارت نصيحة بشريط لون على الجنب",v:{"t1":"أخطاء شائعة","t2":"اقرا للآخر","t3":"تريك"}},
{l:"e-tip",p:"aubergine",ts:"compact",m:"snap",dur:6,asp:"16:9",name:"نصيحة · باذنجاني",ar:"كارت نصيحة بشريط لون على الجنب",v:{"t1":"نصيحة مهمة","t2":"جرّبها بنفسك","t3":"مهم"}},
{l:"e-tip",p:"rose",ts:"poster",m:"pop",dur:4,asp:"16:9",name:"نصيحة · وردي غامق",ar:"كارت نصيحة بشريط لون على الجنب",v:{"t1":"الطريقة الصح","t2":"الخطوة اللي بعدها","t3":"الدرس"}},
{l:"e-tip",p:"ink",ts:"poster",m:"slide",dur:3,asp:"16:9",name:"نصيحة · حبري",ar:"كارت نصيحة بشريط لون على الجنب",v:{"t1":"نصيحة مهمة","t2":"جرّبها بنفسك","t3":"مهم"}},
{l:"e-tip",p:"paper",ts:"poster",m:"rise",dur:6,asp:"16:9",name:"نصيحة · ورقي",ar:"كارت نصيحة بشريط لون على الجنب",v:{"t1":"خطوات العمل","t2":"التفاصيل تحت","t3":"خطوة"}},
{l:"e-tip",p:"clay",ts:"compact",m:"pop",dur:3,asp:"16:9",name:"نصيحة · طيني",ar:"كارت نصيحة بشريط لون على الجنب",v:{"t1":"قبل وبعد","t2":"التفاصيل تحت","t3":"خطوة"}},
{l:"e-tip",p:"grape",ts:"mega",m:"rise",dur:3,asp:"16:9",name:"نصيحة · عنبري",ar:"كارت نصيحة بشريط لون على الجنب",v:{"t1":"نصيحة مهمة","t2":"جرّبها بنفسك","t3":"مهم"}},
{l:"e-tip",p:"navy",ts:"poster",m:"rise",dur:4,asp:"16:9",name:"نصيحة · كحلي",ar:"كارت نصيحة بشريط لون على الجنب",v:{"t1":"نصيحة مهمة","t2":"الخطوة اللي بعدها","t3":"الدرس"}},
{l:"e-tip",p:"blush",ts:"compact",m:"snap",dur:4,asp:"16:9",name:"نصيحة · وردي",ar:"كارت نصيحة بشريط لون على الجنب",v:{"t1":"نصيحة مهمة","t2":"الخطوة اللي بعدها","t3":"الدرس"}},
{l:"e-tip",p:"snow",ts:"compact",m:"blur",dur:6,asp:"16:9",name:"نصيحة · ثلجي",ar:"كارت نصيحة بشريط لون على الجنب",v:{"t1":"الفصل الأول","t2":"جرّبها بنفسك","t3":"مهم"}},
{l:"e-tip",p:"ivory",ts:"compact",m:"blur",dur:5,asp:"16:9",name:"نصيحة · عاجي",ar:"كارت نصيحة بشريط لون على الجنب",v:{"t1":"نصيحة مهمة","t2":"جرّبها بنفسك","t3":"مهم"}},
{l:"e-tip",p:"cream",ts:"poster",m:"pop",dur:5,asp:"16:9",name:"نصيحة · كريمي",ar:"كارت نصيحة بشريط لون على الجنب",v:{"t1":"خطوات العمل","t2":"التفاصيل تحت","t3":"خطوة"}},
{l:"e-tip",p:"sky",ts:"mega",m:"pop",dur:5,asp:"16:9",name:"نصيحة · سماوي",ar:"كارت نصيحة بشريط لون على الجنب",v:{"t1":"أخطاء شائعة","t2":"اقرا للآخر","t3":"تريك"}},
{l:"e-tip",p:"forest",ts:"mega",m:"blur",dur:4,asp:"16:9",name:"نصيحة · غابة",ar:"كارت نصيحة بشريط لون على الجنب",v:{"t1":"الفصل الأول","t2":"جرّبها بنفسك","t3":"مهم"}},
{l:"n-breaking",p:"ocean",ts:"compact",m:"fade",dur:4,asp:"16:9",name:"عاجل · محيطي",ar:"شريط عاجل أحمر وعنوان",v:{"t1":"الأدوات بقت أسرع","t2":"التفاصيل في الفيديو"}},
{l:"n-breaking",p:"sky",ts:"poster",m:"snap",dur:4,asp:"16:9",name:"عاجل · سماوي",ar:"شريط عاجل أحمر وعنوان",v:{"t1":"١٠٠٠ قالب في المكتبة","t2":"المصدر: ورشة"}},
{l:"n-breaking",p:"forest",ts:"editorial",m:"blur",dur:5,asp:"16:9",name:"عاجل · غابة",ar:"شريط عاجل أحمر وعنوان",v:{"t1":"ورشة بقت مجانية بالكامل","t2":"المصدر: ورشة"}},
{l:"n-breaking",p:"slate",ts:"compact",m:"snap",dur:5,asp:"16:9",name:"عاجل · أردوازي",ar:"شريط عاجل أحمر وعنوان",v:{"t1":"الأدوات بقت أسرع","t2":"تحديث اليوم"}},
{l:"n-breaking",p:"cobalt",ts:"compact",m:"slide",dur:6,asp:"16:9",name:"عاجل · كوبالت",ar:"شريط عاجل أحمر وعنوان",v:{"t1":"ورشة بقت مجانية بالكامل","t2":"المصدر: ورشة"}},
{l:"n-breaking",p:"mono",ts:"mega",m:"rise",dur:3,asp:"16:9",name:"عاجل · أبيض وأسود",ar:"شريط عاجل أحمر وعنوان",v:{"t1":"١٠٠٠ قالب في المكتبة","t2":"المصدر: ورشة"}},
{l:"n-breaking",p:"electric",ts:"poster",m:"slide",dur:6,asp:"16:9",name:"عاجل · كهربي",ar:"شريط عاجل أحمر وعنوان",v:{"t1":"تحديث جديد للتطبيق","t2":"تحديث اليوم"}},
{l:"n-breaking",p:"charcoal",ts:"editorial",m:"wipe",dur:3,asp:"16:9",name:"عاجل · فحمي",ar:"شريط عاجل أحمر وعنوان",v:{"t1":"الأدوات بقت أسرع","t2":"المصدر: ورشة"}},
{l:"n-breaking",p:"plum",ts:"poster",m:"pop",dur:4,asp:"16:9",name:"عاجل · برقوقي",ar:"شريط عاجل أحمر وعنوان",v:{"t1":"١٠٠٠ قالب في المكتبة","t2":"المصدر: ورشة"}},
{l:"n-breaking",p:"teal",ts:"editorial",m:"pop",dur:6,asp:"16:9",name:"عاجل · فيروزي",ar:"شريط عاجل أحمر وعنوان",v:{"t1":"تحديث جديد للتطبيق","t2":"المصدر: ورشة"}},
{l:"n-breaking",p:"midnight",ts:"editorial",m:"slide",dur:6,asp:"16:9",name:"عاجل · ليلي",ar:"شريط عاجل أحمر وعنوان",v:{"t1":"١٠٠٠ قالب في المكتبة","t2":"المصدر: ورشة"}},
{l:"n-breaking",p:"aubergine",ts:"compact",m:"rise",dur:5,asp:"16:9",name:"عاجل · باذنجاني",ar:"شريط عاجل أحمر وعنوان",v:{"t1":"ورشة بقت مجانية بالكامل","t2":"التفاصيل في الفيديو"}},
{l:"n-breaking",p:"rose",ts:"poster",m:"rise",dur:4,asp:"16:9",name:"عاجل · وردي غامق",ar:"شريط عاجل أحمر وعنوان",v:{"t1":"ورشة بقت مجانية بالكامل","t2":"التفاصيل في الفيديو"}},
{l:"n-breaking",p:"ink",ts:"mega",m:"rise",dur:3,asp:"16:9",name:"عاجل · حبري",ar:"شريط عاجل أحمر وعنوان",v:{"t1":"ورشة بقت مجانية بالكامل","t2":"تحديث اليوم"}},
{l:"n-breaking",p:"paper",ts:"mega",m:"rise",dur:3,asp:"16:9",name:"عاجل · ورقي",ar:"شريط عاجل أحمر وعنوان",v:{"t1":"الأدوات بقت أسرع","t2":"تحديث اليوم"}},
{l:"n-breaking",p:"graphite",ts:"mega",m:"pop",dur:5,asp:"16:9",name:"عاجل · جرافيت",ar:"شريط عاجل أحمر وعنوان",v:{"t1":"ورشة بقت مجانية بالكامل","t2":"تحديث اليوم"}},
{l:"n-breaking",p:"rust",ts:"poster",m:"zoom",dur:5,asp:"16:9",name:"عاجل · صدئي",ar:"شريط عاجل أحمر وعنوان",v:{"t1":"الأدوات بقت أسرع","t2":"المصدر: ورشة"}},
{l:"n-breaking",p:"clay",ts:"mega",m:"wipe",dur:6,asp:"16:9",name:"عاجل · طيني",ar:"شريط عاجل أحمر وعنوان",v:{"t1":"الأدوات بقت أسرع","t2":"التفاصيل في الفيديو"}},
{l:"n-breaking",p:"grape",ts:"editorial",m:"slide",dur:6,asp:"16:9",name:"عاجل · عنبري",ar:"شريط عاجل أحمر وعنوان",v:{"t1":"ورشة بقت مجانية بالكامل","t2":"المصدر: ورشة"}},
{l:"n-breaking",p:"navy",ts:"compact",m:"blur",dur:3,asp:"16:9",name:"عاجل · كحلي",ar:"شريط عاجل أحمر وعنوان",v:{"t1":"تحديث جديد للتطبيق","t2":"تحديث اليوم"}},
{l:"n-breaking",p:"wine",ts:"compact",m:"slide",dur:3,asp:"16:9",name:"عاجل · نبيتي",ar:"شريط عاجل أحمر وعنوان",v:{"t1":"تحديث جديد للتطبيق","t2":"التفاصيل في الفيديو"}},
{l:"n-breaking",p:"blush",ts:"editorial",m:"wipe",dur:6,asp:"16:9",name:"عاجل · وردي",ar:"شريط عاجل أحمر وعنوان",v:{"t1":"تحديث جديد للتطبيق","t2":"التفاصيل في الفيديو"}},
{l:"e-cert",p:"wine",ts:"mega",m:"wipe",dur:5,asp:"16:9",name:"شهادة · نبيتي",ar:"إطار شهادة وخاتم",v:{"t1":"شهادة إتمام","t8":"محمود شريف","t2":"أدوات الصور والفيديو","t3":"شهادة"}},
{l:"e-cert",p:"snow",ts:"editorial",m:"pop",dur:4,asp:"16:9",name:"شهادة · ثلجي",ar:"إطار شهادة وخاتم",v:{"t1":"اللوجو","t8":"محمود شريف","t2":"أدوات الصور والفيديو","t3":"شهادة"}},
{l:"e-cert",p:"cream",ts:"compact",m:"snap",dur:5,asp:"16:9",name:"شهادة · كريمي",ar:"إطار شهادة وخاتم",v:{"t1":"ورشة","t8":"محمود شريف","t2":"إتمام الدورة","t3":"اللوجو"}},
{l:"e-cert",p:"mint",ts:"poster",m:"slide",dur:4,asp:"16:9",name:"شهادة · نعناعي",ar:"إطار شهادة وخاتم",v:{"t1":"شهادة إتمام","t8":"محمود شريف","t2":"أدوات الصور والفيديو","t3":"شهادة"}},
{l:"e-cert",p:"slate",ts:"mega",m:"snap",dur:6,asp:"16:9",name:"شهادة · أردوازي",ar:"إطار شهادة وخاتم",v:{"t1":"أدوات مجانية","t8":"محمود شريف","t2":"إتمام الدورة","t3":"اللوجو"}},
{l:"e-cert",p:"mono",ts:"mega",m:"rise",dur:3,asp:"16:9",name:"شهادة · أبيض وأسود",ar:"إطار شهادة وخاتم",v:{"t1":"ورشة","t8":"محمود شريف","t2":"القاهرة · جدة · دبي","t3":"ورشة"}},
{l:"e-cert",p:"rose",ts:"editorial",m:"fade",dur:4,asp:"16:9",name:"شهادة · وردي غامق",ar:"إطار شهادة وخاتم",v:{"t1":"شهادة إتمام","t8":"محمود شريف","t2":"علامة ورشة","t3":"الفروع"}},
{l:"b-banner",p:"midnight",ts:"compact",m:"rise",dur:5,asp:"16:9",name:"بانر عريض · ليلي",ar:"بانر بعرض الشاشة بلوجو وعرض",v:{"t1":"فروعنا","t2":"أدوات الصور والفيديو","t5":"كملّمنا"}},
{l:"b-banner",p:"aubergine",ts:"mega",m:"rise",dur:5,asp:"16:9",name:"بانر عريض · باذنجاني",ar:"بانر بعرض الشاشة بلوجو وعرض",v:{"t1":"استوديو ورشة","t2":"القاهرة · جدة · دبي","t5":"تواصل معانا"}},
{l:"b-banner",p:"rose",ts:"editorial",m:"blur",dur:5,asp:"16:9",name:"بانر عريض · وردي غامق",ar:"بانر بعرض الشاشة بلوجو وعرض",v:{"t1":"شهادة إتمام","t2":"القاهرة · جدة · دبي","t5":"تواصل معانا"}},
{l:"b-banner",p:"ink",ts:"compact",m:"fade",dur:3,asp:"16:9",name:"بانر عريض · حبري",ar:"بانر بعرض الشاشة بلوجو وعرض",v:{"t1":"استوديو ورشة","t2":"القاهرة · جدة · دبي","t5":"تواصل معانا"}},
{l:"b-banner",p:"paper",ts:"poster",m:"pop",dur:4,asp:"16:9",name:"بانر عريض · ورقي",ar:"بانر بعرض الشاشة بلوجو وعرض",v:{"t1":"فروعنا","t2":"علامة ورشة","t5":"كملّمنا"}},
{l:"b-banner",p:"graphite",ts:"poster",m:"fade",dur:6,asp:"16:9",name:"بانر عريض · جرافيت",ar:"بانر بعرض الشاشة بلوجو وعرض",v:{"t1":"شهادة إتمام","t2":"إتمام الدورة","t5":"تواصل معانا"}},
{l:"b-banner",p:"rust",ts:"compact",m:"rise",dur:5,asp:"16:9",name:"بانر عريض · صدئي",ar:"بانر بعرض الشاشة بلوجو وعرض",v:{"t1":"ورشة","t2":"أدوات الصور والفيديو","t5":"كملّمنا"}},
{l:"b-banner",p:"clay",ts:"compact",m:"pop",dur:3,asp:"16:9",name:"بانر عريض · طيني",ar:"بانر بعرض الشاشة بلوجو وعرض",v:{"t1":"فروعنا","t2":"أدوات الصور والفيديو","t5":"كملّمنا"}},
{l:"b-banner",p:"grape",ts:"mega",m:"zoom",dur:5,asp:"16:9",name:"بانر عريض · عنبري",ar:"بانر بعرض الشاشة بلوجو وعرض",v:{"t1":"اللوجو","t2":"القاهرة · جدة · دبي","t5":"تواصل معانا"}},
{l:"b-banner",p:"navy",ts:"mega",m:"snap",dur:3,asp:"16:9",name:"بانر عريض · كحلي",ar:"بانر بعرض الشاشة بلوجو وعرض",v:{"t1":"اللوجو","t2":"إتمام الدورة","t5":"تواصل معانا"}},
{l:"b-banner",p:"wine",ts:"poster",m:"snap",dur:4,asp:"16:9",name:"بانر عريض · نبيتي",ar:"بانر بعرض الشاشة بلوجو وعرض",v:{"t1":"شهادة إتمام","t2":"القاهرة · جدة · دبي","t5":"تواصل معانا"}},
{l:"b-banner",p:"blush",ts:"poster",m:"rise",dur:6,asp:"16:9",name:"بانر عريض · وردي",ar:"بانر بعرض الشاشة بلوجو وعرض",v:{"t1":"استوديو ورشة","t2":"إتمام الدورة","t5":"تواصل معانا"}},
{l:"b-banner",p:"snow",ts:"compact",m:"wipe",dur:4,asp:"16:9",name:"بانر عريض · ثلجي",ar:"بانر بعرض الشاشة بلوجو وعرض",v:{"t1":"اللوجو","t2":"القاهرة · جدة · دبي","t5":"تواصل معانا"}},
{l:"b-banner",p:"olive",ts:"editorial",m:"pop",dur:6,asp:"16:9",name:"بانر عريض · زيتوني",ar:"بانر بعرض الشاشة بلوجو وعرض",v:{"t1":"أدوات مجانية","t2":"علامة ورشة","t5":"كملّمنا"}},
{l:"b-banner",p:"ivory",ts:"mega",m:"fade",dur:4,asp:"16:9",name:"بانر عريض · عاجي",ar:"بانر بعرض الشاشة بلوجو وعرض",v:{"t1":"استوديو ورشة","t2":"إتمام الدورة","t5":"تواصل معانا"}},
{l:"b-banner",p:"sand",ts:"editorial",m:"blur",dur:5,asp:"16:9",name:"بانر عريض · رملي",ar:"بانر بعرض الشاشة بلوجو وعرض",v:{"t1":"شهادة إتمام","t2":"إتمام الدورة","t5":"تواصل معانا"}},
{l:"b-banner",p:"cream",ts:"mega",m:"pop",dur:3,asp:"16:9",name:"بانر عريض · كريمي",ar:"بانر بعرض الشاشة بلوجو وعرض",v:{"t1":"ورشة","t2":"علامة ورشة","t5":"كملّمنا"}},
{l:"b-banner",p:"mint",ts:"poster",m:"zoom",dur:5,asp:"16:9",name:"بانر عريض · نعناعي",ar:"بانر بعرض الشاشة بلوجو وعرض",v:{"t1":"استوديو ورشة","t2":"إتمام الدورة","t5":"تواصل معانا"}},
{l:"b-banner",p:"ocean",ts:"editorial",m:"pop",dur:6,asp:"16:9",name:"بانر عريض · محيطي",ar:"بانر بعرض الشاشة بلوجو وعرض",v:{"t1":"أدوات مجانية","t2":"أدوات الصور والفيديو","t5":"كملّمنا"}},
{l:"b-banner",p:"sky",ts:"mega",m:"rise",dur:4,asp:"16:9",name:"بانر عريض · سماوي",ar:"بانر بعرض الشاشة بلوجو وعرض",v:{"t1":"ورشة","t2":"أدوات الصور والفيديو","t5":"كملّمنا"}},
{l:"b-banner",p:"forest",ts:"editorial",m:"slide",dur:3,asp:"16:9",name:"بانر عريض · غابة",ar:"بانر بعرض الشاشة بلوجو وعرض",v:{"t1":"اللوجو","t2":"القاهرة · جدة · دبي","t5":"تواصل معانا"}},
{l:"b-banner",p:"slate",ts:"compact",m:"zoom",dur:4,asp:"16:9",name:"بانر عريض · أردوازي",ar:"بانر بعرض الشاشة بلوجو وعرض",v:{"t1":"فروعنا","t2":"علامة ورشة","t5":"كملّمنا"}},
{l:"l-mark",p:"wine",ts:"compact",m:"blur",dur:3,asp:"1:1",name:"علامة هندسية · نبيتي",ar:"شكل هندسي واسم جنبه",v:{"t1":"فروعنا","t2":"علامة ورشة"}},
{l:"l-mark",p:"blush",ts:"poster",m:"wipe",dur:3,asp:"1:1",name:"علامة هندسية · وردي",ar:"شكل هندسي واسم جنبه",v:{"t1":"فروعنا","t2":"علامة ورشة"}},
{l:"l-mark",p:"snow",ts:"poster",m:"zoom",dur:3,asp:"1:1",name:"علامة هندسية · ثلجي",ar:"شكل هندسي واسم جنبه",v:{"t1":"أدوات مجانية","t2":"علامة ورشة"}},
{l:"l-mark",p:"olive",ts:"poster",m:"fade",dur:3,asp:"1:1",name:"علامة هندسية · زيتوني",ar:"شكل هندسي واسم جنبه",v:{"t1":"استوديو ورشة","t2":"إتمام الدورة"}},
{l:"l-mark",p:"ivory",ts:"poster",m:"pop",dur:6,asp:"1:1",name:"علامة هندسية · عاجي",ar:"شكل هندسي واسم جنبه",v:{"t1":"ورشة","t2":"أدوات الصور والفيديو"}},
{l:"l-mark",p:"sand",ts:"compact",m:"blur",dur:4,asp:"1:1",name:"علامة هندسية · رملي",ar:"شكل هندسي واسم جنبه",v:{"t1":"ورشة","t2":"أدوات الصور والفيديو"}},
{l:"l-mark",p:"cream",ts:"mega",m:"rise",dur:6,asp:"1:1",name:"علامة هندسية · كريمي",ar:"شكل هندسي واسم جنبه",v:{"t1":"شهادة إتمام","t2":"القاهرة · جدة · دبي"}},
{l:"l-mark",p:"mint",ts:"mega",m:"wipe",dur:5,asp:"1:1",name:"علامة هندسية · نعناعي",ar:"شكل هندسي واسم جنبه",v:{"t1":"أدوات مجانية","t2":"أدوات الصور والفيديو"}},
{l:"l-mark",p:"ocean",ts:"compact",m:"slide",dur:6,asp:"1:1",name:"علامة هندسية · محيطي",ar:"شكل هندسي واسم جنبه",v:{"t1":"اللوجو","t2":"القاهرة · جدة · دبي"}},
{l:"l-mark",p:"sky",ts:"compact",m:"blur",dur:3,asp:"1:1",name:"علامة هندسية · سماوي",ar:"شكل هندسي واسم جنبه",v:{"t1":"شهادة إتمام","t2":"إتمام الدورة"}},
{l:"l-mark",p:"forest",ts:"compact",m:"pop",dur:3,asp:"1:1",name:"علامة هندسية · غابة",ar:"شكل هندسي واسم جنبه",v:{"t1":"فروعنا","t2":"أدوات الصور والفيديو"}},
{l:"l-mark",p:"slate",ts:"editorial",m:"zoom",dur:6,asp:"1:1",name:"علامة هندسية · أردوازي",ar:"شكل هندسي واسم جنبه",v:{"t1":"اللوجو","t2":"القاهرة · جدة · دبي"}},
{l:"l-mark",p:"mono",ts:"poster",m:"blur",dur:4,asp:"1:1",name:"علامة هندسية · أبيض وأسود",ar:"شكل هندسي واسم جنبه",v:{"t1":"شهادة إتمام","t2":"إتمام الدورة"}},
{l:"l-mark",p:"electric",ts:"compact",m:"slide",dur:3,asp:"1:1",name:"علامة هندسية · كهربي",ar:"شكل هندسي واسم جنبه",v:{"t1":"ورشة","t2":"علامة ورشة"}},
{l:"l-mark",p:"charcoal",ts:"poster",m:"slide",dur:3,asp:"1:1",name:"علامة هندسية · فحمي",ar:"شكل هندسي واسم جنبه",v:{"t1":"استوديو ورشة","t2":"القاهرة · جدة · دبي"}},
{l:"l-mark",p:"plum",ts:"poster",m:"wipe",dur:4,asp:"1:1",name:"علامة هندسية · برقوقي",ar:"شكل هندسي واسم جنبه",v:{"t1":"شهادة إتمام","t2":"إتمام الدورة"}},
{l:"l-mark",p:"teal",ts:"compact",m:"wipe",dur:3,asp:"1:1",name:"علامة هندسية · فيروزي",ar:"شكل هندسي واسم جنبه",v:{"t1":"أدوات مجانية","t2":"أدوات الصور والفيديو"}},
{l:"l-mark",p:"midnight",ts:"mega",m:"rise",dur:5,asp:"1:1",name:"علامة هندسية · ليلي",ar:"شكل هندسي واسم جنبه",v:{"t1":"اللوجو","t2":"إتمام الدورة"}},
{l:"l-mark",p:"aubergine",ts:"compact",m:"slide",dur:3,asp:"1:1",name:"علامة هندسية · باذنجاني",ar:"شكل هندسي واسم جنبه",v:{"t1":"أدوات مجانية","t2":"علامة ورشة"}},
{l:"l-mark",p:"rose",ts:"mega",m:"fade",dur:6,asp:"1:1",name:"علامة هندسية · وردي غامق",ar:"شكل هندسي واسم جنبه",v:{"t1":"ورشة","t2":"أدوات الصور والفيديو"}},
{l:"l-mark",p:"ink",ts:"editorial",m:"rise",dur:6,asp:"1:1",name:"علامة هندسية · حبري",ar:"شكل هندسي واسم جنبه",v:{"t1":"أدوات مجانية","t2":"أدوات الصور والفيديو"}},
{l:"e-compare",p:"rose",ts:"mega",m:"snap",dur:5,asp:"16:9",name:"مقارنة · وردي غامق",ar:"عمودين صح وغلط",v:{"t1":"نصيحة مهمة","t4":"قص · لون · صوت · تصدير"}},
{l:"e-compare",p:"ink",ts:"compact",m:"blur",dur:5,asp:"16:9",name:"مقارنة · حبري",ar:"عمودين صح وغلط",v:{"t1":"الطريقة الصح","t4":"جهّز · راجع · نزّل · شارك"}},
{l:"e-compare",p:"paper",ts:"mega",m:"fade",dur:3,asp:"16:9",name:"مقارنة · ورقي",ar:"عمودين صح وغلط",v:{"t1":"أخطاء شائعة","t4":"قص · لون · صوت · تصدير"}},
{l:"e-compare",p:"grape",ts:"mega",m:"blur",dur:3,asp:"16:9",name:"مقارنة · عنبري",ar:"عمودين صح وغلط",v:{"t1":"الفصل الأول","t4":"افتح الأداة · ارفع الملف · عدّل · صدّر"}},
{l:"e-compare",p:"navy",ts:"poster",m:"pop",dur:3,asp:"16:9",name:"مقارنة · كحلي",ar:"عمودين صح وغلط",v:{"t1":"الطريقة الصح","t4":"جهّز · راجع · نزّل · شارك"}},
{l:"e-compare",p:"ivory",ts:"mega",m:"rise",dur:6,asp:"16:9",name:"مقارنة · عاجي",ar:"عمودين صح وغلط",v:{"t1":"الطريقة الصح","t4":"جهّز · راجع · نزّل · شارك"}},
{l:"e-compare",p:"mint",ts:"compact",m:"pop",dur:5,asp:"16:9",name:"مقارنة · نعناعي",ar:"عمودين صح وغلط",v:{"t1":"نصيحة مهمة","t4":"قص · لون · صوت · تصدير"}},
{l:"e-compare",p:"ocean",ts:"compact",m:"snap",dur:3,asp:"16:9",name:"مقارنة · محيطي",ar:"عمودين صح وغلط",v:{"t1":"أخطاء شائعة","t4":"قص · لون · صوت · تصدير"}},
{l:"e-compare",p:"slate",ts:"editorial",m:"blur",dur:4,asp:"16:9",name:"مقارنة · أردوازي",ar:"عمودين صح وغلط",v:{"t1":"خطوات العمل","t4":"جهّز · راجع · نزّل · شارك"}},
{l:"e-compare",p:"cobalt",ts:"compact",m:"rise",dur:4,asp:"16:9",name:"مقارنة · كوبالت",ar:"عمودين صح وغلط",v:{"t1":"الفصل الأول","t4":"افتح الأداة · ارفع الملف · عدّل · صدّر"}},
{l:"q-testimonial",p:"blush",ts:"mega",m:"zoom",dur:3,asp:"1:1",name:"رأي عميل · وردي",ar:"رأي بنجوم واسم",v:{"t7":"الشغل الحلو بياخد وقته، بس بيبان","t8":"كريم فؤاد","t9":"مخرج"}},
{l:"q-testimonial",p:"snow",ts:"compact",m:"wipe",dur:4,asp:"1:1",name:"رأي عميل · ثلجي",ar:"رأي بنجوم واسم",v:{"t7":"الشغل الحلو بياخد وقته، بس بيبان","t8":"كريم فؤاد","t9":"مخرج"}},
{l:"q-testimonial",p:"olive",ts:"poster",m:"pop",dur:3,asp:"1:1",name:"رأي عميل · زيتوني",ar:"رأي بنجوم واسم",v:{"t7":"اللي بيتعلم لوحده بيكمّل أسرع","t8":"سارة أحمد","t9":"مصممة"}},
{l:"q-testimonial",p:"ivory",ts:"poster",m:"fade",dur:4,asp:"1:1",name:"رأي عميل · عاجي",ar:"رأي بنجوم واسم",v:{"t7":"الشغل الحلو بياخد وقته، بس بيبان","t8":"محمود شريف","t9":"صانع محتوى"}},
{l:"q-testimonial",p:"sand",ts:"poster",m:"fade",dur:5,asp:"1:1",name:"رأي عميل · رملي",ar:"رأي بنجوم واسم",v:{"t7":"الشغل الحلو بياخد وقته، بس بيبان","t8":"كريم فؤاد","t9":"مخرج"}},
{l:"q-testimonial",p:"cream",ts:"poster",m:"wipe",dur:5,asp:"1:1",name:"رأي عميل · كريمي",ar:"رأي بنجوم واسم",v:{"t7":"اللي بيتعلم لوحده بيكمّل أسرع","t8":"محمود شريف","t9":"صانع محتوى"}},
{l:"q-testimonial",p:"mint",ts:"compact",m:"rise",dur:6,asp:"1:1",name:"رأي عميل · نعناعي",ar:"رأي بنجوم واسم",v:{"t7":"الشغل الحلو بياخد وقته، بس بيبان","t8":"محمود شريف","t9":"صانع محتوى"}},
{l:"q-testimonial",p:"ocean",ts:"compact",m:"slide",dur:4,asp:"1:1",name:"رأي عميل · محيطي",ar:"رأي بنجوم واسم",v:{"t7":"البساطة أصعب من الزحمة","t8":"محمود شريف","t9":"صانع محتوى"}},
{l:"q-testimonial",p:"sky",ts:"mega",m:"blur",dur:6,asp:"1:1",name:"رأي عميل · سماوي",ar:"رأي بنجوم واسم",v:{"t7":"البساطة أصعب من الزحمة","t8":"محمود شريف","t9":"صانع محتوى"}},
{l:"q-testimonial",p:"forest",ts:"mega",m:"snap",dur:6,asp:"1:1",name:"رأي عميل · غابة",ar:"رأي بنجوم واسم",v:{"t7":"مفيش أداة بتغنيك عن الفكرة","t8":"محمود شريف","t9":"صانع محتوى"}},
{l:"q-testimonial",p:"slate",ts:"mega",m:"rise",dur:4,asp:"1:1",name:"رأي عميل · أردوازي",ar:"رأي بنجوم واسم",v:{"t7":"البساطة أصعب من الزحمة","t8":"سارة أحمد","t9":"مصممة"}},
{l:"q-testimonial",p:"mono",ts:"compact",m:"rise",dur:3,asp:"1:1",name:"رأي عميل · أبيض وأسود",ar:"رأي بنجوم واسم",v:{"t7":"اللي بيتعلم لوحده بيكمّل أسرع","t8":"محمود شريف","t9":"صانع محتوى"}},
{l:"q-testimonial",p:"charcoal",ts:"editorial",m:"blur",dur:6,asp:"1:1",name:"رأي عميل · فحمي",ar:"رأي بنجوم واسم",v:{"t7":"البساطة أصعب من الزحمة","t8":"محمود شريف","t9":"صانع محتوى"}},
{l:"q-testimonial",p:"plum",ts:"poster",m:"snap",dur:5,asp:"1:1",name:"رأي عميل · برقوقي",ar:"رأي بنجوم واسم",v:{"t7":"البساطة أصعب من الزحمة","t8":"محمود شريف","t9":"صانع محتوى"}},
{l:"q-testimonial",p:"teal",ts:"poster",m:"blur",dur:6,asp:"1:1",name:"رأي عميل · فيروزي",ar:"رأي بنجوم واسم",v:{"t7":"الشغل الحلو بياخد وقته، بس بيبان","t8":"محمود شريف","t9":"صانع محتوى"}},
{l:"q-testimonial",p:"midnight",ts:"mega",m:"rise",dur:4,asp:"1:1",name:"رأي عميل · ليلي",ar:"رأي بنجوم واسم",v:{"t7":"البساطة أصعب من الزحمة","t8":"كريم فؤاد","t9":"مخرج"}},
{l:"q-testimonial",p:"aubergine",ts:"editorial",m:"wipe",dur:4,asp:"1:1",name:"رأي عميل · باذنجاني",ar:"رأي بنجوم واسم",v:{"t7":"مفيش أداة بتغنيك عن الفكرة","t8":"محمود شريف","t9":"صانع محتوى"}},
{l:"q-testimonial",p:"rose",ts:"compact",m:"blur",dur:3,asp:"1:1",name:"رأي عميل · وردي غامق",ar:"رأي بنجوم واسم",v:{"t7":"الشغل الحلو بياخد وقته، بس بيبان","t8":"كريم فؤاد","t9":"مخرج"}},
{l:"q-testimonial",p:"ink",ts:"mega",m:"slide",dur:3,asp:"1:1",name:"رأي عميل · حبري",ar:"رأي بنجوم واسم",v:{"t7":"مفيش أداة بتغنيك عن الفكرة","t8":"سارة أحمد","t9":"مصممة"}},
{l:"q-testimonial",p:"paper",ts:"poster",m:"blur",dur:3,asp:"1:1",name:"رأي عميل · ورقي",ar:"رأي بنجوم واسم",v:{"t7":"اللي بيتعلم لوحده بيكمّل أسرع","t8":"سارة أحمد","t9":"مصممة"}},
{l:"c-bigword",p:"rose",ts:"compact",m:"snap",dur:5,asp:"1:1",name:"كلمة واحدة · وردي غامق",ar:"كلمة واحدة ضخمة في النص",v:{"t1":"المونتاج","t2":"بسرعة وبساطة"}},
{l:"c-bigword",p:"ink",ts:"mega",m:"pop",dur:5,asp:"1:1",name:"كلمة واحدة · حبري",ar:"كلمة واحدة ضخمة في النص",v:{"t1":"تظبيط الصوت","t2":"بجودة عالية"}},
{l:"c-bigword",p:"paper",ts:"mega",m:"blur",dur:5,asp:"1:1",name:"كلمة واحدة · ورقي",ar:"كلمة واحدة ضخمة في النص",v:{"t1":"الفلاتر","t2":"بجودة عالية"}},
{l:"c-bigword",p:"graphite",ts:"compact",m:"wipe",dur:5,asp:"1:1",name:"كلمة واحدة · جرافيت",ar:"كلمة واحدة ضخمة في النص",v:{"t1":"مسح الخلفية","t2":"مجانًا بالكامل"}},
{l:"c-bigword",p:"rust",ts:"poster",m:"pop",dur:5,asp:"1:1",name:"كلمة واحدة · صدئي",ar:"كلمة واحدة ضخمة في النص",v:{"t1":"رفع الجودة","t2":"بسرعة وبساطة"}},
{l:"c-bigword",p:"clay",ts:"poster",m:"zoom",dur:3,asp:"1:1",name:"كلمة واحدة · طيني",ar:"كلمة واحدة ضخمة في النص",v:{"t1":"كروما كي","t2":"في المتصفح على طول"}},
{l:"c-bigword",p:"grape",ts:"mega",m:"wipe",dur:5,asp:"1:1",name:"كلمة واحدة · عنبري",ar:"كلمة واحدة ضخمة في النص",v:{"t1":"تظبيط الصوت","t2":"بجودة عالية"}},
{l:"c-bigword",p:"navy",ts:"compact",m:"snap",dur:6,asp:"1:1",name:"كلمة واحدة · كحلي",ar:"كلمة واحدة ضخمة في النص",v:{"t1":"مسح الخلفية","t2":"مجانًا بالكامل"}},
{l:"c-bigword",p:"wine",ts:"mega",m:"zoom",dur:3,asp:"1:1",name:"كلمة واحدة · نبيتي",ar:"كلمة واحدة ضخمة في النص",v:{"t1":"المونتاج","t2":"بسرعة وبساطة"}},
{l:"c-bigword",p:"blush",ts:"poster",m:"blur",dur:6,asp:"1:1",name:"كلمة واحدة · وردي",ar:"كلمة واحدة ضخمة في النص",v:{"t1":"قوالب جاهزة","t2":"في المتصفح على طول"}},
{l:"c-bigword",p:"snow",ts:"mega",m:"fade",dur:4,asp:"1:1",name:"كلمة واحدة · ثلجي",ar:"كلمة واحدة ضخمة في النص",v:{"t1":"قوالب جاهزة","t2":"في المتصفح على طول"}},
{l:"c-bigword",p:"olive",ts:"compact",m:"zoom",dur:4,asp:"1:1",name:"كلمة واحدة · زيتوني",ar:"كلمة واحدة ضخمة في النص",v:{"t1":"رفع الجودة","t2":"بسرعة وبساطة"}},
{l:"c-bigword",p:"ivory",ts:"poster",m:"wipe",dur:4,asp:"1:1",name:"كلمة واحدة · عاجي",ar:"كلمة واحدة ضخمة في النص",v:{"t1":"مسح الخلفية","t2":"مجانًا بالكامل"}},
{l:"c-bigword",p:"sand",ts:"compact",m:"slide",dur:3,asp:"1:1",name:"كلمة واحدة · رملي",ar:"كلمة واحدة ضخمة في النص",v:{"t1":"قص ودمج","t2":"من غير برامج ولا حساب"}},
{l:"c-bigword",p:"cream",ts:"poster",m:"pop",dur:3,asp:"1:1",name:"كلمة واحدة · كريمي",ar:"كلمة واحدة ضخمة في النص",v:{"t1":"رفع الجودة","t2":"بسرعة وبساطة"}},
{l:"c-bigword",p:"mint",ts:"editorial",m:"slide",dur:4,asp:"1:1",name:"كلمة واحدة · نعناعي",ar:"كلمة واحدة ضخمة في النص",v:{"t1":"مسح الخلفية","t2":"مجانًا بالكامل"}},
{l:"c-bigword",p:"ocean",ts:"mega",m:"slide",dur:3,asp:"1:1",name:"كلمة واحدة · محيطي",ar:"كلمة واحدة ضخمة في النص",v:{"t1":"كروما كي","t2":"في المتصفح على طول"}},
{l:"c-bigword",p:"sky",ts:"editorial",m:"snap",dur:3,asp:"1:1",name:"كلمة واحدة · سماوي",ar:"كلمة واحدة ضخمة في النص",v:{"t1":"تصدير سريع","t2":"من غير برامج ولا حساب"}},
{l:"c-bigword",p:"forest",ts:"editorial",m:"rise",dur:6,asp:"1:1",name:"كلمة واحدة · غابة",ar:"كلمة واحدة ضخمة في النص",v:{"t1":"مسح الخلفية","t2":"مجانًا بالكامل"}},
{l:"c-bigword",p:"slate",ts:"poster",m:"rise",dur:3,asp:"1:1",name:"كلمة واحدة · أردوازي",ar:"كلمة واحدة ضخمة في النص",v:{"t1":"تصدير سريع","t2":"من غير برامج ولا حساب"}},
{l:"c-bigword",p:"cobalt",ts:"mega",m:"slide",dur:6,asp:"1:1",name:"كلمة واحدة · كوبالت",ar:"كلمة واحدة ضخمة في النص",v:{"t1":"مسح الخلفية","t2":"مجانًا بالكامل"}},
{l:"c-bigword",p:"mono",ts:"mega",m:"pop",dur:5,asp:"1:1",name:"كلمة واحدة · أبيض وأسود",ar:"كلمة واحدة ضخمة في النص",v:{"t1":"الفلاتر","t2":"بجودة عالية"}},
{l:"c-mesh",p:"slate",ts:"editorial",m:"snap",dur:6,asp:"16:9",name:"تدرّج ناعم · أردوازي",ar:"تدرّج لوني ناعم وعنوان فوقه",v:{"t1":"كروما كي","t2":"في المتصفح على طول"}},
{l:"c-mesh",p:"cobalt",ts:"mega",m:"rise",dur:5,asp:"16:9",name:"تدرّج ناعم · كوبالت",ar:"تدرّج لوني ناعم وعنوان فوقه",v:{"t1":"تظبيط الصوت","t2":"بجودة عالية"}},
{l:"c-mesh",p:"mono",ts:"editorial",m:"fade",dur:3,asp:"16:9",name:"تدرّج ناعم · أبيض وأسود",ar:"تدرّج لوني ناعم وعنوان فوقه",v:{"t1":"رفع الجودة","t2":"بسرعة وبساطة"}},
{l:"c-mesh",p:"electric",ts:"editorial",m:"slide",dur:6,asp:"16:9",name:"تدرّج ناعم · كهربي",ar:"تدرّج لوني ناعم وعنوان فوقه",v:{"t1":"المونتاج","t2":"بسرعة وبساطة"}},
{l:"c-mesh",p:"charcoal",ts:"compact",m:"zoom",dur:4,asp:"16:9",name:"تدرّج ناعم · فحمي",ar:"تدرّج لوني ناعم وعنوان فوقه",v:{"t1":"رفع الجودة","t2":"بسرعة وبساطة"}},
{l:"c-mesh",p:"plum",ts:"poster",m:"slide",dur:4,asp:"16:9",name:"تدرّج ناعم · برقوقي",ar:"تدرّج لوني ناعم وعنوان فوقه",v:{"t1":"كروما كي","t2":"في المتصفح على طول"}},
{l:"c-mesh",p:"teal",ts:"editorial",m:"slide",dur:4,asp:"16:9",name:"تدرّج ناعم · فيروزي",ar:"تدرّج لوني ناعم وعنوان فوقه",v:{"t1":"قوالب جاهزة","t2":"في المتصفح على طول"}},
{l:"c-mesh",p:"midnight",ts:"compact",m:"pop",dur:6,asp:"16:9",name:"تدرّج ناعم · ليلي",ar:"تدرّج لوني ناعم وعنوان فوقه",v:{"t1":"الفلاتر","t2":"بجودة عالية"}},
{l:"c-mesh",p:"aubergine",ts:"editorial",m:"pop",dur:6,asp:"16:9",name:"تدرّج ناعم · باذنجاني",ar:"تدرّج لوني ناعم وعنوان فوقه",v:{"t1":"قوالب جاهزة","t2":"في المتصفح على طول"}},
{l:"c-mesh",p:"rose",ts:"poster",m:"blur",dur:5,asp:"16:9",name:"تدرّج ناعم · وردي غامق",ar:"تدرّج لوني ناعم وعنوان فوقه",v:{"t1":"قص ودمج","t2":"من غير برامج ولا حساب"}},
{l:"c-mesh",p:"ink",ts:"mega",m:"snap",dur:5,asp:"16:9",name:"تدرّج ناعم · حبري",ar:"تدرّج لوني ناعم وعنوان فوقه",v:{"t1":"تظبيط الصوت","t2":"بجودة عالية"}},
{l:"c-mesh",p:"paper",ts:"compact",m:"pop",dur:5,asp:"16:9",name:"تدرّج ناعم · ورقي",ar:"تدرّج لوني ناعم وعنوان فوقه",v:{"t1":"الفلاتر","t2":"بجودة عالية"}},
{l:"c-mesh",p:"graphite",ts:"compact",m:"zoom",dur:3,asp:"16:9",name:"تدرّج ناعم · جرافيت",ar:"تدرّج لوني ناعم وعنوان فوقه",v:{"t1":"قص ودمج","t2":"من غير برامج ولا حساب"}},
{l:"c-mesh",p:"rust",ts:"mega",m:"blur",dur:5,asp:"16:9",name:"تدرّج ناعم · صدئي",ar:"تدرّج لوني ناعم وعنوان فوقه",v:{"t1":"توليد الفيديو","t2":"مجانًا بالكامل"}},
{l:"c-mesh",p:"clay",ts:"mega",m:"rise",dur:5,asp:"16:9",name:"تدرّج ناعم · طيني",ar:"تدرّج لوني ناعم وعنوان فوقه",v:{"t1":"تصدير سريع","t2":"من غير برامج ولا حساب"}},
{l:"c-mesh",p:"grape",ts:"mega",m:"rise",dur:6,asp:"16:9",name:"تدرّج ناعم · عنبري",ar:"تدرّج لوني ناعم وعنوان فوقه",v:{"t1":"قوالب جاهزة","t2":"في المتصفح على طول"}},
{l:"c-mesh",p:"navy",ts:"mega",m:"slide",dur:3,asp:"16:9",name:"تدرّج ناعم · كحلي",ar:"تدرّج لوني ناعم وعنوان فوقه",v:{"t1":"قص ودمج","t2":"من غير برامج ولا حساب"}},
{l:"c-mesh",p:"wine",ts:"compact",m:"zoom",dur:4,asp:"16:9",name:"تدرّج ناعم · نبيتي",ar:"تدرّج لوني ناعم وعنوان فوقه",v:{"t1":"قوالب جاهزة","t2":"في المتصفح على طول"}},
{l:"c-mesh",p:"blush",ts:"poster",m:"zoom",dur:5,asp:"16:9",name:"تدرّج ناعم · وردي",ar:"تدرّج لوني ناعم وعنوان فوقه",v:{"t1":"تظبيط الصوت","t2":"بجودة عالية"}},
{l:"c-mesh",p:"snow",ts:"mega",m:"zoom",dur:5,asp:"16:9",name:"تدرّج ناعم · ثلجي",ar:"تدرّج لوني ناعم وعنوان فوقه",v:{"t1":"قص ودمج","t2":"من غير برامج ولا حساب"}},
{l:"c-mesh",p:"olive",ts:"compact",m:"fade",dur:6,asp:"16:9",name:"تدرّج ناعم · زيتوني",ar:"تدرّج لوني ناعم وعنوان فوقه",v:{"t1":"رفع الجودة","t2":"بسرعة وبساطة"}},
{l:"c-mesh",p:"ivory",ts:"mega",m:"pop",dur:5,asp:"16:9",name:"تدرّج ناعم · عاجي",ar:"تدرّج لوني ناعم وعنوان فوقه",v:{"t1":"مسح الخلفية","t2":"مجانًا بالكامل"}},
{l:"c-vertical",p:"snow",ts:"editorial",m:"wipe",dur:6,asp:"16:9",name:"عنوان رأسي · ثلجي",ar:"عنوان متعامد على الجنب",v:{"t1":"مسح الخلفية","t2":"مجانًا بالكامل"}},
{l:"c-vertical",p:"ivory",ts:"compact",m:"fade",dur:6,asp:"16:9",name:"عنوان رأسي · عاجي",ar:"عنوان متعامد على الجنب",v:{"t1":"قوالب جاهزة","t2":"في المتصفح على طول"}},
{l:"c-vertical",p:"forest",ts:"mega",m:"pop",dur:5,asp:"16:9",name:"عنوان رأسي · غابة",ar:"عنوان متعامد على الجنب",v:{"t1":"المونتاج","t2":"بسرعة وبساطة"}},
{l:"c-vertical",p:"mono",ts:"mega",m:"wipe",dur:3,asp:"16:9",name:"عنوان رأسي · أبيض وأسود",ar:"عنوان متعامد على الجنب",v:{"t1":"كروما كي","t2":"في المتصفح على طول"}},
{l:"c-vertical",p:"rose",ts:"poster",m:"zoom",dur:4,asp:"16:9",name:"عنوان رأسي · وردي غامق",ar:"عنوان متعامد على الجنب",v:{"t1":"قص ودمج","t2":"من غير برامج ولا حساب"}},
{l:"c-vertical",p:"ink",ts:"mega",m:"snap",dur:6,asp:"16:9",name:"عنوان رأسي · حبري",ar:"عنوان متعامد على الجنب",v:{"t1":"قوالب جاهزة","t2":"في المتصفح على طول"}},
{l:"c-vertical",p:"paper",ts:"editorial",m:"pop",dur:5,asp:"16:9",name:"عنوان رأسي · ورقي",ar:"عنوان متعامد على الجنب",v:{"t1":"توليد الفيديو","t2":"مجانًا بالكامل"}},
{l:"c-vertical",p:"graphite",ts:"mega",m:"zoom",dur:6,asp:"16:9",name:"عنوان رأسي · جرافيت",ar:"عنوان متعامد على الجنب",v:{"t1":"قص ودمج","t2":"من غير برامج ولا حساب"}},
{l:"c-ribbon",p:"cobalt",ts:"poster",m:"zoom",dur:5,asp:"16:9",name:"شريط مايل · كوبالت",ar:"شريط مايل بيتفتح والعنوان جواه",v:{"t1":"المونتاج","t2":"بسرعة وبساطة"}},
{l:"c-ribbon",p:"mono",ts:"mega",m:"wipe",dur:5,asp:"16:9",name:"شريط مايل · أبيض وأسود",ar:"شريط مايل بيتفتح والعنوان جواه",v:{"t1":"تصدير سريع","t2":"من غير برامج ولا حساب"}},
{l:"c-ribbon",p:"electric",ts:"mega",m:"pop",dur:3,asp:"16:9",name:"شريط مايل · كهربي",ar:"شريط مايل بيتفتح والعنوان جواه",v:{"t1":"تظبيط الصوت","t2":"بجودة عالية"}},
{l:"c-ribbon",p:"charcoal",ts:"poster",m:"rise",dur:6,asp:"16:9",name:"شريط مايل · فحمي",ar:"شريط مايل بيتفتح والعنوان جواه",v:{"t1":"تصدير سريع","t2":"من غير برامج ولا حساب"}},
{l:"c-ribbon",p:"plum",ts:"editorial",m:"zoom",dur:6,asp:"16:9",name:"شريط مايل · برقوقي",ar:"شريط مايل بيتفتح والعنوان جواه",v:{"t1":"رفع الجودة","t2":"بسرعة وبساطة"}},
{l:"c-ribbon",p:"teal",ts:"mega",m:"wipe",dur:5,asp:"16:9",name:"شريط مايل · فيروزي",ar:"شريط مايل بيتفتح والعنوان جواه",v:{"t1":"مسح الخلفية","t2":"مجانًا بالكامل"}},
{l:"c-ribbon",p:"midnight",ts:"poster",m:"blur",dur:4,asp:"16:9",name:"شريط مايل · ليلي",ar:"شريط مايل بيتفتح والعنوان جواه",v:{"t1":"الفلاتر","t2":"بجودة عالية"}},
{l:"c-ribbon",p:"aubergine",ts:"editorial",m:"wipe",dur:3,asp:"16:9",name:"شريط مايل · باذنجاني",ar:"شريط مايل بيتفتح والعنوان جواه",v:{"t1":"قوالب جاهزة","t2":"في المتصفح على طول"}},
{l:"c-ribbon",p:"rose",ts:"editorial",m:"slide",dur:6,asp:"16:9",name:"شريط مايل · وردي غامق",ar:"شريط مايل بيتفتح والعنوان جواه",v:{"t1":"المونتاج","t2":"بسرعة وبساطة"}},
{l:"c-ribbon",p:"ink",ts:"poster",m:"zoom",dur:5,asp:"16:9",name:"شريط مايل · حبري",ar:"شريط مايل بيتفتح والعنوان جواه",v:{"t1":"قوالب جاهزة","t2":"في المتصفح على طول"}},
{l:"c-ribbon",p:"paper",ts:"compact",m:"blur",dur:6,asp:"16:9",name:"شريط مايل · ورقي",ar:"شريط مايل بيتفتح والعنوان جواه",v:{"t1":"تصدير سريع","t2":"من غير برامج ولا حساب"}},
{l:"c-ribbon",p:"graphite",ts:"mega",m:"fade",dur:3,asp:"16:9",name:"شريط مايل · جرافيت",ar:"شريط مايل بيتفتح والعنوان جواه",v:{"t1":"تظبيط الصوت","t2":"بجودة عالية"}},
{l:"c-ribbon",p:"rust",ts:"poster",m:"pop",dur:4,asp:"16:9",name:"شريط مايل · صدئي",ar:"شريط مايل بيتفتح والعنوان جواه",v:{"t1":"رفع الجودة","t2":"بسرعة وبساطة"}},
{l:"c-ribbon",p:"clay",ts:"mega",m:"snap",dur:5,asp:"16:9",name:"شريط مايل · طيني",ar:"شريط مايل بيتفتح والعنوان جواه",v:{"t1":"تصدير سريع","t2":"من غير برامج ولا حساب"}},
{l:"c-ribbon",p:"grape",ts:"mega",m:"blur",dur:4,asp:"16:9",name:"شريط مايل · عنبري",ar:"شريط مايل بيتفتح والعنوان جواه",v:{"t1":"قوالب جاهزة","t2":"في المتصفح على طول"}},
{l:"c-ribbon",p:"navy",ts:"compact",m:"slide",dur:6,asp:"16:9",name:"شريط مايل · كحلي",ar:"شريط مايل بيتفتح والعنوان جواه",v:{"t1":"قوالب جاهزة","t2":"في المتصفح على طول"}},
{l:"c-ribbon",p:"wine",ts:"poster",m:"snap",dur:5,asp:"16:9",name:"شريط مايل · نبيتي",ar:"شريط مايل بيتفتح والعنوان جواه",v:{"t1":"المونتاج","t2":"بسرعة وبساطة"}},
{l:"c-ribbon",p:"blush",ts:"mega",m:"blur",dur:6,asp:"16:9",name:"شريط مايل · وردي",ar:"شريط مايل بيتفتح والعنوان جواه",v:{"t1":"تظبيط الصوت","t2":"بجودة عالية"}},
{l:"c-ribbon",p:"snow",ts:"editorial",m:"snap",dur:4,asp:"16:9",name:"شريط مايل · ثلجي",ar:"شريط مايل بيتفتح والعنوان جواه",v:{"t1":"قوالب جاهزة","t2":"في المتصفح على طول"}},
{l:"c-ribbon",p:"olive",ts:"poster",m:"fade",dur:5,asp:"16:9",name:"شريط مايل · زيتوني",ar:"شريط مايل بيتفتح والعنوان جواه",v:{"t1":"الفلاتر","t2":"بجودة عالية"}},
{l:"c-ribbon",p:"ivory",ts:"poster",m:"blur",dur:6,asp:"16:9",name:"شريط مايل · عاجي",ar:"شريط مايل بيتفتح والعنوان جواه",v:{"t1":"مسح الخلفية","t2":"مجانًا بالكامل"}},
{l:"c-ribbon",p:"sand",ts:"compact",m:"snap",dur:4,asp:"16:9",name:"شريط مايل · رملي",ar:"شريط مايل بيتفتح والعنوان جواه",v:{"t1":"تظبيط الصوت","t2":"بجودة عالية"}},
{l:"c-semicircle",p:"olive",ts:"mega",m:"blur",dur:5,asp:"1:1",name:"نص دايرة · زيتوني",ar:"نص دايرة لون والعنوان فوقها",v:{"t1":"قص ودمج","t2":"من غير برامج ولا حساب","t3":"ملاحظة"}},
{l:"c-semicircle",p:"ivory",ts:"poster",m:"rise",dur:3,asp:"1:1",name:"نص دايرة · عاجي",ar:"نص دايرة لون والعنوان فوقها",v:{"t1":"رفع الجودة","t2":"بسرعة وبساطة","t3":"خطوة ١"}},
{l:"c-semicircle",p:"sand",ts:"editorial",m:"snap",dur:5,asp:"1:1",name:"نص دايرة · رملي",ar:"نص دايرة لون والعنوان فوقها",v:{"t1":"تصدير سريع","t2":"من غير برامج ولا حساب","t3":"ملاحظة"}},
{l:"c-semicircle",p:"cream",ts:"mega",m:"wipe",dur:3,asp:"1:1",name:"نص دايرة · كريمي",ar:"نص دايرة لون والعنوان فوقها",v:{"t1":"تظبيط الصوت","t2":"بجودة عالية","t3":"الدرس الأول"}},
{l:"c-semicircle",p:"mint",ts:"editorial",m:"zoom",dur:4,asp:"1:1",name:"نص دايرة · نعناعي",ar:"نص دايرة لون والعنوان فوقها",v:{"t1":"توليد الفيديو","t2":"مجانًا بالكامل","t3":"مهم"}},
{l:"c-semicircle",p:"ocean",ts:"editorial",m:"fade",dur:6,asp:"1:1",name:"نص دايرة · محيطي",ar:"نص دايرة لون والعنوان فوقها",v:{"t1":"المونتاج","t2":"بسرعة وبساطة","t3":"خطوة ١"}},
{l:"c-semicircle",p:"sky",ts:"compact",m:"blur",dur:6,asp:"1:1",name:"نص دايرة · سماوي",ar:"نص دايرة لون والعنوان فوقها",v:{"t1":"تظبيط الصوت","t2":"بجودة عالية","t3":"الدرس الأول"}},
{l:"c-semicircle",p:"forest",ts:"compact",m:"snap",dur:6,asp:"1:1",name:"نص دايرة · غابة",ar:"نص دايرة لون والعنوان فوقها",v:{"t1":"تصدير سريع","t2":"من غير برامج ولا حساب","t3":"ملاحظة"}},
{l:"c-semicircle",p:"slate",ts:"compact",m:"wipe",dur:3,asp:"1:1",name:"نص دايرة · أردوازي",ar:"نص دايرة لون والعنوان فوقها",v:{"t1":"مسح الخلفية","t2":"مجانًا بالكامل","t3":"مهم"}},
{l:"c-semicircle",p:"cobalt",ts:"poster",m:"rise",dur:5,asp:"1:1",name:"نص دايرة · كوبالت",ar:"نص دايرة لون والعنوان فوقها",v:{"t1":"كروما كي","t2":"في المتصفح على طول","t3":"الفكرة"}},
{l:"c-semicircle",p:"mono",ts:"compact",m:"pop",dur:5,asp:"1:1",name:"نص دايرة · أبيض وأسود",ar:"نص دايرة لون والعنوان فوقها",v:{"t1":"تظبيط الصوت","t2":"بجودة عالية","t3":"الدرس الأول"}},
{l:"c-semicircle",p:"electric",ts:"poster",m:"blur",dur:3,asp:"1:1",name:"نص دايرة · كهربي",ar:"نص دايرة لون والعنوان فوقها",v:{"t1":"رفع الجودة","t2":"بسرعة وبساطة","t3":"خطوة ١"}},
{l:"c-semicircle",p:"charcoal",ts:"poster",m:"rise",dur:3,asp:"1:1",name:"نص دايرة · فحمي",ar:"نص دايرة لون والعنوان فوقها",v:{"t1":"المونتاج","t2":"بسرعة وبساطة","t3":"خطوة ١"}},
{l:"c-semicircle",p:"plum",ts:"poster",m:"pop",dur:5,asp:"1:1",name:"نص دايرة · برقوقي",ar:"نص دايرة لون والعنوان فوقها",v:{"t1":"المونتاج","t2":"بسرعة وبساطة","t3":"خطوة ١"}},
{l:"c-semicircle",p:"teal",ts:"poster",m:"slide",dur:5,asp:"1:1",name:"نص دايرة · فيروزي",ar:"نص دايرة لون والعنوان فوقها",v:{"t1":"كروما كي","t2":"في المتصفح على طول","t3":"الفكرة"}},
{l:"c-semicircle",p:"midnight",ts:"compact",m:"fade",dur:3,asp:"1:1",name:"نص دايرة · ليلي",ar:"نص دايرة لون والعنوان فوقها",v:{"t1":"تظبيط الصوت","t2":"بجودة عالية","t3":"الدرس الأول"}},
{l:"c-semicircle",p:"aubergine",ts:"mega",m:"fade",dur:3,asp:"1:1",name:"نص دايرة · باذنجاني",ar:"نص دايرة لون والعنوان فوقها",v:{"t1":"رفع الجودة","t2":"بسرعة وبساطة","t3":"خطوة ١"}},
{l:"c-semicircle",p:"rose",ts:"editorial",m:"snap",dur:4,asp:"1:1",name:"نص دايرة · وردي غامق",ar:"نص دايرة لون والعنوان فوقها",v:{"t1":"توليد الفيديو","t2":"مجانًا بالكامل","t3":"مهم"}},
{l:"c-semicircle",p:"ink",ts:"poster",m:"rise",dur:4,asp:"1:1",name:"نص دايرة · حبري",ar:"نص دايرة لون والعنوان فوقها",v:{"t1":"كروما كي","t2":"في المتصفح على طول","t3":"الفكرة"}},
{l:"c-semicircle",p:"paper",ts:"compact",m:"zoom",dur:3,asp:"1:1",name:"نص دايرة · ورقي",ar:"نص دايرة لون والعنوان فوقها",v:{"t1":"قص ودمج","t2":"من غير برامج ولا حساب","t3":"ملاحظة"}},
{l:"c-semicircle",p:"graphite",ts:"poster",m:"wipe",dur:3,asp:"1:1",name:"نص دايرة · جرافيت",ar:"نص دايرة لون والعنوان فوقها",v:{"t1":"الفلاتر","t2":"بجودة عالية","t3":"الدرس الأول"}},
{l:"c-semicircle",p:"rust",ts:"mega",m:"blur",dur:4,asp:"1:1",name:"نص دايرة · صدئي",ar:"نص دايرة لون والعنوان فوقها",v:{"t1":"قوالب جاهزة","t2":"في المتصفح على طول","t3":"الفكرة"}},
{l:"c-framethin",p:"paper",ts:"mega",m:"slide",dur:6,asp:"16:9",name:"إطار رفيع · ورقي",ar:"إطار رفيع والعنوان في نصه",v:{"t1":"توليد الفيديو","t2":"مجانًا بالكامل","t3":"مهم"}},
{l:"c-framethin",p:"graphite",ts:"poster",m:"fade",dur:5,asp:"16:9",name:"إطار رفيع · جرافيت",ar:"إطار رفيع والعنوان في نصه",v:{"t1":"المونتاج","t2":"بسرعة وبساطة","t3":"خطوة ١"}},
{l:"c-framethin",p:"wine",ts:"mega",m:"blur",dur:3,asp:"16:9",name:"إطار رفيع · نبيتي",ar:"إطار رفيع والعنوان في نصه",v:{"t1":"مسح الخلفية","t2":"مجانًا بالكامل","t3":"مهم"}},
{l:"c-framethin",p:"blush",ts:"compact",m:"fade",dur:5,asp:"16:9",name:"إطار رفيع · وردي",ar:"إطار رفيع والعنوان في نصه",v:{"t1":"قوالب جاهزة","t2":"في المتصفح على طول","t3":"الفكرة"}},
{l:"c-framethin",p:"sky",ts:"poster",m:"rise",dur:3,asp:"16:9",name:"إطار رفيع · سماوي",ar:"إطار رفيع والعنوان في نصه",v:{"t1":"الفلاتر","t2":"بجودة عالية","t3":"الدرس الأول"}},
{l:"c-framethin",p:"mono",ts:"editorial",m:"rise",dur:3,asp:"16:9",name:"إطار رفيع · أبيض وأسود",ar:"إطار رفيع والعنوان في نصه",v:{"t1":"تصدير سريع","t2":"من غير برامج ولا حساب","t3":"ملاحظة"}},
{l:"c-splitdiag",p:"mono",ts:"mega",m:"snap",dur:5,asp:"16:9",name:"مقسوم بميل · أبيض وأسود",ar:"نصين فوق وتحت بفاصل مايل",v:{"t1":"الفلاتر","t2":"بجودة عالية"}},
{l:"c-splitdiag",p:"electric",ts:"compact",m:"pop",dur:4,asp:"16:9",name:"مقسوم بميل · كهربي",ar:"نصين فوق وتحت بفاصل مايل",v:{"t1":"المونتاج","t2":"بسرعة وبساطة"}},
{l:"c-splitdiag",p:"charcoal",ts:"poster",m:"zoom",dur:3,asp:"16:9",name:"مقسوم بميل · فحمي",ar:"نصين فوق وتحت بفاصل مايل",v:{"t1":"رفع الجودة","t2":"بسرعة وبساطة"}},
{l:"c-splitdiag",p:"plum",ts:"editorial",m:"zoom",dur:3,asp:"16:9",name:"مقسوم بميل · برقوقي",ar:"نصين فوق وتحت بفاصل مايل",v:{"t1":"رفع الجودة","t2":"بسرعة وبساطة"}},
{l:"c-splitdiag",p:"teal",ts:"mega",m:"rise",dur:4,asp:"16:9",name:"مقسوم بميل · فيروزي",ar:"نصين فوق وتحت بفاصل مايل",v:{"t1":"تظبيط الصوت","t2":"بجودة عالية"}},
{l:"c-splitdiag",p:"midnight",ts:"compact",m:"slide",dur:5,asp:"16:9",name:"مقسوم بميل · ليلي",ar:"نصين فوق وتحت بفاصل مايل",v:{"t1":"تصدير سريع","t2":"من غير برامج ولا حساب"}},
{l:"c-splitdiag",p:"aubergine",ts:"compact",m:"fade",dur:6,asp:"16:9",name:"مقسوم بميل · باذنجاني",ar:"نصين فوق وتحت بفاصل مايل",v:{"t1":"قص ودمج","t2":"من غير برامج ولا حساب"}},
{l:"c-splitdiag",p:"rose",ts:"mega",m:"blur",dur:5,asp:"16:9",name:"مقسوم بميل · وردي غامق",ar:"نصين فوق وتحت بفاصل مايل",v:{"t1":"قص ودمج","t2":"من غير برامج ولا حساب"}},
{l:"c-splitdiag",p:"ink",ts:"mega",m:"zoom",dur:4,asp:"16:9",name:"مقسوم بميل · حبري",ar:"نصين فوق وتحت بفاصل مايل",v:{"t1":"المونتاج","t2":"بسرعة وبساطة"}},
{l:"c-splitdiag",p:"paper",ts:"poster",m:"snap",dur:4,asp:"16:9",name:"مقسوم بميل · ورقي",ar:"نصين فوق وتحت بفاصل مايل",v:{"t1":"الفلاتر","t2":"بجودة عالية"}},
{l:"c-splitdiag",p:"graphite",ts:"compact",m:"zoom",dur:6,asp:"16:9",name:"مقسوم بميل · جرافيت",ar:"نصين فوق وتحت بفاصل مايل",v:{"t1":"قص ودمج","t2":"من غير برامج ولا حساب"}},
{l:"c-splitdiag",p:"rust",ts:"compact",m:"slide",dur:4,asp:"16:9",name:"مقسوم بميل · صدئي",ar:"نصين فوق وتحت بفاصل مايل",v:{"t1":"كروما كي","t2":"في المتصفح على طول"}},
{l:"c-splitdiag",p:"clay",ts:"mega",m:"zoom",dur:4,asp:"16:9",name:"مقسوم بميل · طيني",ar:"نصين فوق وتحت بفاصل مايل",v:{"t1":"رفع الجودة","t2":"بسرعة وبساطة"}},
{l:"c-splitdiag",p:"grape",ts:"poster",m:"wipe",dur:5,asp:"16:9",name:"مقسوم بميل · عنبري",ar:"نصين فوق وتحت بفاصل مايل",v:{"t1":"قص ودمج","t2":"من غير برامج ولا حساب"}},
{l:"c-splitdiag",p:"navy",ts:"poster",m:"snap",dur:3,asp:"16:9",name:"مقسوم بميل · كحلي",ar:"نصين فوق وتحت بفاصل مايل",v:{"t1":"المونتاج","t2":"بسرعة وبساطة"}},
{l:"c-splitdiag",p:"wine",ts:"editorial",m:"pop",dur:6,asp:"16:9",name:"مقسوم بميل · نبيتي",ar:"نصين فوق وتحت بفاصل مايل",v:{"t1":"تظبيط الصوت","t2":"بجودة عالية"}},
{l:"c-splitdiag",p:"blush",ts:"poster",m:"fade",dur:5,asp:"16:9",name:"مقسوم بميل · وردي",ar:"نصين فوق وتحت بفاصل مايل",v:{"t1":"المونتاج","t2":"بسرعة وبساطة"}},
{l:"c-splitdiag",p:"snow",ts:"mega",m:"snap",dur:5,asp:"16:9",name:"مقسوم بميل · ثلجي",ar:"نصين فوق وتحت بفاصل مايل",v:{"t1":"قوالب جاهزة","t2":"في المتصفح على طول"}},
{l:"c-splitdiag",p:"olive",ts:"editorial",m:"snap",dur:5,asp:"16:9",name:"مقسوم بميل · زيتوني",ar:"نصين فوق وتحت بفاصل مايل",v:{"t1":"تصدير سريع","t2":"من غير برامج ولا حساب"}},
{l:"c-splitdiag",p:"ivory",ts:"mega",m:"snap",dur:3,asp:"16:9",name:"مقسوم بميل · عاجي",ar:"نصين فوق وتحت بفاصل مايل",v:{"t1":"قوالب جاهزة","t2":"في المتصفح على طول"}},
{l:"c-splitdiag",p:"sand",ts:"mega",m:"pop",dur:4,asp:"16:9",name:"مقسوم بميل · رملي",ar:"نصين فوق وتحت بفاصل مايل",v:{"t1":"قوالب جاهزة","t2":"في المتصفح على طول"}},
{l:"c-splitdiag",p:"cream",ts:"editorial",m:"snap",dur:5,asp:"16:9",name:"مقسوم بميل · كريمي",ar:"نصين فوق وتحت بفاصل مايل",v:{"t1":"رفع الجودة","t2":"بسرعة وبساطة"}},
{l:"e-flow",p:"plum",ts:"mega",m:"slide",dur:4,asp:"16:9",name:"سلسلة أسهم · برقوقي",ar:"خطوات بأسهم بينها",v:{"t1":"خطوات العمل","t4":"جهّز · راجع · نزّل · شارك"}},
{l:"c-bignum-bg",p:"graphite",ts:"editorial",m:"snap",dur:5,asp:"16:9",name:"رقم خلفي · جرافيت",ar:"رقم ضخم كخلفية والعنوان فوقه",v:{"t6":"72","t1":"أرقام الشهر","t2":"بعد التجربة"}},
{l:"c-bignum-bg",p:"rust",ts:"poster",m:"blur",dur:5,asp:"16:9",name:"رقم خلفي · صدئي",ar:"رقم ضخم كخلفية والعنوان فوقه",v:{"t6":"64","t1":"نسبة الإنجاز","t2":"مقارنة بالشهر اللي فات"}},
{l:"c-bignum-bg",p:"clay",ts:"mega",m:"wipe",dur:5,asp:"16:9",name:"رقم خلفي · طيني",ar:"رقم ضخم كخلفية والعنوان فوقه",v:{"t6":"90","t1":"أرقام الشهر","t2":"متوسط الاستخدام"}},
{l:"c-bignum-bg",p:"grape",ts:"compact",m:"wipe",dur:5,asp:"16:9",name:"رقم خلفي · عنبري",ar:"رقم ضخم كخلفية والعنوان فوقه",v:{"t6":"72","t1":"النتيجة النهائية","t2":"بعد التجربة"}},
{l:"c-bignum-bg",p:"navy",ts:"editorial",m:"snap",dur:6,asp:"16:9",name:"رقم خلفي · كحلي",ar:"رقم ضخم كخلفية والعنوان فوقه",v:{"t6":"120","t1":"المقارنة","t2":"من ١٠٠ مستخدم"}},
{l:"c-bignum-bg",p:"wine",ts:"poster",m:"wipe",dur:5,asp:"16:9",name:"رقم خلفي · نبيتي",ar:"رقم ضخم كخلفية والعنوان فوقه",v:{"t6":"120","t1":"أرقام الشهر","t2":"من ١٠٠ مستخدم"}},
{l:"c-bignum-bg",p:"blush",ts:"mega",m:"blur",dur:4,asp:"16:9",name:"رقم خلفي · وردي",ar:"رقم ضخم كخلفية والعنوان فوقه",v:{"t6":"120","t1":"النتيجة النهائية","t2":"من ١٠٠ مستخدم"}},
{l:"c-bignum-bg",p:"snow",ts:"compact",m:"fade",dur:6,asp:"16:9",name:"رقم خلفي · ثلجي",ar:"رقم ضخم كخلفية والعنوان فوقه",v:{"t6":"120","t1":"المقارنة","t2":"من ١٠٠ مستخدم"}},
{l:"c-bignum-bg",p:"olive",ts:"mega",m:"wipe",dur:6,asp:"16:9",name:"رقم خلفي · زيتوني",ar:"رقم ضخم كخلفية والعنوان فوقه",v:{"t6":"64","t1":"الوقت اللي وفّرناه","t2":"مقارنة بالشهر اللي فات"}},
{l:"c-bignum-bg",p:"ivory",ts:"compact",m:"pop",dur:4,asp:"16:9",name:"رقم خلفي · عاجي",ar:"رقم ضخم كخلفية والعنوان فوقه",v:{"t6":"72","t1":"أرقام الشهر","t2":"بعد التجربة"}},
{l:"c-bignum-bg",p:"sand",ts:"mega",m:"slide",dur:3,asp:"16:9",name:"رقم خلفي · رملي",ar:"رقم ضخم كخلفية والعنوان فوقه",v:{"t6":"72","t1":"نسبة الإنجاز","t2":"بعد التجربة"}},
{l:"c-bignum-bg",p:"cream",ts:"mega",m:"fade",dur:4,asp:"16:9",name:"رقم خلفي · كريمي",ar:"رقم ضخم كخلفية والعنوان فوقه",v:{"t6":"90","t1":"الوقت اللي وفّرناه","t2":"متوسط الاستخدام"}},
{l:"c-bignum-bg",p:"mint",ts:"poster",m:"snap",dur:4,asp:"16:9",name:"رقم خلفي · نعناعي",ar:"رقم ضخم كخلفية والعنوان فوقه",v:{"t6":"120","t1":"أرقام الشهر","t2":"من ١٠٠ مستخدم"}},
{l:"c-bignum-bg",p:"ocean",ts:"compact",m:"snap",dur:6,asp:"16:9",name:"رقم خلفي · محيطي",ar:"رقم ضخم كخلفية والعنوان فوقه",v:{"t6":"64","t1":"المقارنة","t2":"مقارنة بالشهر اللي فات"}},
{l:"c-bignum-bg",p:"sky",ts:"poster",m:"zoom",dur:6,asp:"16:9",name:"رقم خلفي · سماوي",ar:"رقم ضخم كخلفية والعنوان فوقه",v:{"t6":"64","t1":"النتيجة النهائية","t2":"مقارنة بالشهر اللي فات"}},
{l:"c-bignum-bg",p:"forest",ts:"poster",m:"pop",dur:5,asp:"16:9",name:"رقم خلفي · غابة",ar:"رقم ضخم كخلفية والعنوان فوقه",v:{"t6":"72","t1":"الوقت اللي وفّرناه","t2":"بعد التجربة"}},
{l:"c-bignum-bg",p:"slate",ts:"mega",m:"pop",dur:6,asp:"16:9",name:"رقم خلفي · أردوازي",ar:"رقم ضخم كخلفية والعنوان فوقه",v:{"t6":"90","t1":"الوقت اللي وفّرناه","t2":"متوسط الاستخدام"}},
{l:"c-bignum-bg",p:"cobalt",ts:"compact",m:"snap",dur:4,asp:"16:9",name:"رقم خلفي · كوبالت",ar:"رقم ضخم كخلفية والعنوان فوقه",v:{"t6":"72","t1":"الوقت اللي وفّرناه","t2":"بعد التجربة"}},
{l:"c-bignum-bg",p:"mono",ts:"mega",m:"slide",dur:3,asp:"16:9",name:"رقم خلفي · أبيض وأسود",ar:"رقم ضخم كخلفية والعنوان فوقه",v:{"t6":"64","t1":"أرقام الشهر","t2":"مقارنة بالشهر اللي فات"}},
{l:"c-bignum-bg",p:"electric",ts:"compact",m:"slide",dur:6,asp:"16:9",name:"رقم خلفي · كهربي",ar:"رقم ضخم كخلفية والعنوان فوقه",v:{"t6":"120","t1":"نسبة الإنجاز","t2":"من ١٠٠ مستخدم"}},
{l:"c-bignum-bg",p:"charcoal",ts:"compact",m:"slide",dur:3,asp:"16:9",name:"رقم خلفي · فحمي",ar:"رقم ضخم كخلفية والعنوان فوقه",v:{"t6":"90","t1":"نسبة الإنجاز","t2":"متوسط الاستخدام"}},
{l:"c-bignum-bg",p:"plum",ts:"poster",m:"snap",dur:4,asp:"16:9",name:"رقم خلفي · برقوقي",ar:"رقم ضخم كخلفية والعنوان فوقه",v:{"t6":"90","t1":"النتيجة النهائية","t2":"متوسط الاستخدام"}},
{l:"c-chipstack",p:"electric",ts:"poster",m:"blur",dur:4,asp:"1:1",name:"لافتات متراكبة · كهربي",ar:"لافتتين متراكبتين بميل",v:{"t3":"عرض","t1":"عرض الأسبوع","t2":"٣ ثواني وخلاص"}},
{l:"c-chipstack",p:"charcoal",ts:"compact",m:"blur",dur:4,asp:"1:1",name:"لافتات متراكبة · فحمي",ar:"لافتتين متراكبتين بميل",v:{"t3":"معلومة","t1":"قوالب جاهزة","t2":"على الموبايل"}},
{l:"c-chipstack",p:"plum",ts:"mega",m:"rise",dur:4,asp:"1:1",name:"لافتات متراكبة · برقوقي",ar:"لافتتين متراكبتين بميل",v:{"t3":"عرض","t1":"عرض الأسبوع","t2":"بدون تصميم من الأول"}},
{l:"c-chipstack",p:"teal",ts:"compact",m:"pop",dur:5,asp:"1:1",name:"لافتات متراكبة · فيروزي",ar:"لافتتين متراكبتين بميل",v:{"t3":"معلومة","t1":"معلومة سريعة","t2":"٣ ثواني وخلاص"}},
{l:"c-chipstack",p:"midnight",ts:"mega",m:"pop",dur:4,asp:"1:1",name:"لافتات متراكبة · ليلي",ar:"لافتتين متراكبتين بميل",v:{"t3":"معلومة","t1":"قوالب جاهزة","t2":"على الموبايل"}},
{l:"c-chipstack",p:"aubergine",ts:"poster",m:"rise",dur:4,asp:"1:1",name:"لافتات متراكبة · باذنجاني",ar:"لافتتين متراكبتين بميل",v:{"t3":"عرض","t1":"معلومة سريعة","t2":"٣ ثواني وخلاص"}},
{l:"c-chipstack",p:"rose",ts:"poster",m:"zoom",dur:5,asp:"1:1",name:"لافتات متراكبة · وردي غامق",ar:"لافتتين متراكبتين بميل",v:{"t3":"معلومة","t1":"بوست النهاردة","t2":"اختار وعدّل وصدّر"}},
{l:"c-chipstack",p:"ink",ts:"compact",m:"wipe",dur:4,asp:"1:1",name:"لافتات متراكبة · حبري",ar:"لافتتين متراكبتين بميل",v:{"t3":"جديد","t1":"عرض الأسبوع","t2":"اختار وعدّل وصدّر"}},
{l:"c-chipstack",p:"paper",ts:"mega",m:"slide",dur:4,asp:"1:1",name:"لافتات متراكبة · ورقي",ar:"لافتتين متراكبتين بميل",v:{"t3":"جديد","t1":"معلومة سريعة","t2":"بدون تصميم من الأول"}},
{l:"c-chipstack",p:"graphite",ts:"poster",m:"pop",dur:5,asp:"1:1",name:"لافتات متراكبة · جرافيت",ar:"لافتتين متراكبتين بميل",v:{"t3":"معلومة","t1":"معلومة سريعة","t2":"٣ ثواني وخلاص"}},
{l:"c-chipstack",p:"rust",ts:"compact",m:"pop",dur:3,asp:"1:1",name:"لافتات متراكبة · صدئي",ar:"لافتتين متراكبتين بميل",v:{"t3":"عرض","t1":"عرض الأسبوع","t2":"على الموبايل"}},
{l:"c-chipstack",p:"clay",ts:"compact",m:"blur",dur:3,asp:"1:1",name:"لافتات متراكبة · طيني",ar:"لافتتين متراكبتين بميل",v:{"t3":"جديد","t1":"بوست النهاردة","t2":"على الموبايل"}},
{l:"c-chipstack",p:"grape",ts:"editorial",m:"wipe",dur:6,asp:"1:1",name:"لافتات متراكبة · عنبري",ar:"لافتتين متراكبتين بميل",v:{"t3":"معلومة","t1":"عرض الأسبوع","t2":"اختار وعدّل وصدّر"}},
{l:"c-chipstack",p:"navy",ts:"compact",m:"pop",dur:6,asp:"1:1",name:"لافتات متراكبة · كحلي",ar:"لافتتين متراكبتين بميل",v:{"t3":"معلومة","t1":"ستوري جديد","t2":"٣ ثواني وخلاص"}},
{l:"c-chipstack",p:"wine",ts:"compact",m:"rise",dur:5,asp:"1:1",name:"لافتات متراكبة · نبيتي",ar:"لافتتين متراكبتين بميل",v:{"t3":"جديد","t1":"بوست النهاردة","t2":"٣ ثواني وخلاص"}},
{l:"c-chipstack",p:"blush",ts:"mega",m:"fade",dur:3,asp:"1:1",name:"لافتات متراكبة · وردي",ar:"لافتتين متراكبتين بميل",v:{"t3":"جديد","t1":"قوالب جاهزة","t2":"اختار وعدّل وصدّر"}},
{l:"c-chipstack",p:"snow",ts:"editorial",m:"rise",dur:4,asp:"1:1",name:"لافتات متراكبة · ثلجي",ar:"لافتتين متراكبتين بميل",v:{"t3":"جديد","t1":"بوست النهاردة","t2":"٣ ثواني وخلاص"}},
{l:"c-chipstack",p:"olive",ts:"poster",m:"rise",dur:4,asp:"1:1",name:"لافتات متراكبة · زيتوني",ar:"لافتتين متراكبتين بميل",v:{"t3":"جديد","t1":"ستوري جديد","t2":"بدون تصميم من الأول"}},
{l:"c-chipstack",p:"ivory",ts:"editorial",m:"zoom",dur:4,asp:"1:1",name:"لافتات متراكبة · عاجي",ar:"لافتتين متراكبتين بميل",v:{"t3":"جديد","t1":"معلومة سريعة","t2":"اختار وعدّل وصدّر"}},
{l:"c-chipstack",p:"sand",ts:"editorial",m:"zoom",dur:5,asp:"1:1",name:"لافتات متراكبة · رملي",ar:"لافتتين متراكبتين بميل",v:{"t3":"جديد","t1":"ستوري جديد","t2":"اختار وعدّل وصدّر"}},
{l:"c-chipstack",p:"cream",ts:"compact",m:"blur",dur:5,asp:"1:1",name:"لافتات متراكبة · كريمي",ar:"لافتتين متراكبتين بميل",v:{"t3":"جديد","t1":"بوست النهاردة","t2":"بدون تصميم من الأول"}},
{l:"c-chipstack",p:"mint",ts:"mega",m:"zoom",dur:6,asp:"1:1",name:"لافتات متراكبة · نعناعي",ar:"لافتتين متراكبتين بميل",v:{"t3":"معلومة","t1":"معلومة سريعة","t2":"٣ ثواني وخلاص"}}
];
buildFromSpecs(SPECS);
/* القوالب اللي مش من النظام بتتعامل كنمط قديم (حركة داخلية) */
TPL.forEach(function(t){ if(!t.pal) t.legacy=1; });
const DROP=["lowerthird","karaoke","logosting","o-rings","o-spot","o-shards","o-type","o-orbit","o-frame","t-bar","t-stack","t-corner","t-badge","t-vertical","t-quote","t-quote2","c-bar","c-karaoke2","c-fill","c-type","c-list","c-hl","c-side","c-pop","c-clean","c-hash","c-progress","s-steps","s-end","s-logo2","s-feat","s-testi","s-thanks","s-credits","v-stat-row","v-typing2","v-lower3","v-outro","r-hook2","r-link-story","r-story-progress","sq-promo","sq-quote","sq-grid","sq-arrow","r-emoji-row","sq-logo","sq-count","sq-testimonial","r-countdown-story","y-endcard","y-subscribe","y-next","y-progress","y-quote-bar","y-chapters","th-arrow","th-circle","i-glitch","i-lines","i-shape","o-thanks","o-links","o-credits","o-bell","lg-mask","lg-build","lg-orbit","lg-type","pr-single","pr-discount","pr-compare","pr-plan","mt-words","mt-typewriter","mt-highlight","cn-big","cn-three","cn-bar","mp-pin","mp-route","sp-swipe","r-steps","r-spotlight","y-top5","y-timeline","y-table","th-sticker","mt-slideup","mt-swap","mt-outline","bn-line","mp-multi"];
for (var _i=TPL.length-1;_i>=0;_i--){ if(DROP.indexOf(TPL[_i].id)>-1) TPL.splice(_i,1); }
