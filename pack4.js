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
