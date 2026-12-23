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
