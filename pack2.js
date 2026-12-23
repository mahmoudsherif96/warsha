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
