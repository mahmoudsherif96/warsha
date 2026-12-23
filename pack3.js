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

  reg({ id: 'c-type', name: 'كابشن كتابة', cat: 'كابشن', dur: 5, ar: 'الجملة بتتكتب حرف حرف', fields: C('بيتكتب زي ما بتتكلم', '#ece8de', '#0a0a0c'),
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const s = Math.min(W, H) * .06;
      const n = Math.floor(o.t1.length * clamp(p / .8));
      text(ctx, o.t1.slice(0, n), W / 2, H * .8, { size: s, weight: 500, color: o.c1 });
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
