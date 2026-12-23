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
