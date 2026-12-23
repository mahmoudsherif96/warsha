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

  reg({ id: 'o-type', name: 'كتابة حرف حرف', cat: 'افتتاحيات', dur: 4, ar: 'العنوان بيتكتب قدامك بمؤشر', fields: base('ورشة', 'أدوات مجانية احترافية', '#ece8de', '#08090c'),
    draw(ctx, W, H, p, o) {
      ctx.fillStyle = o.c2; ctx.fillRect(0, 0, W, H);
      const full = o.t1, n = Math.floor(full.length * clamp(p / .7));
      const shown = full.slice(0, n);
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
