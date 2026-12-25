/* ================= ورشة — مونتاج: MP4 H.264 وأدوات كادر ================= */
(function () {
  'use strict';
  const T = window.WarshaInTools;
  if (!T) return;
  const WH = T.helpers;
  const { recMime, reencode, videoEl, seek } = WH;
  const OUT = [];
  const add = t => { OUT.push(t); return t; };
  const cl = v => Math.max(0, Math.min(1, v));
  const FONT = 'Tajawal, Arial, sans-serif';

  function loadScript(src) {
    return new Promise((res, rej) => {
      const sc = document.createElement('script');
      sc.src = src;
      sc.onload = res;
      sc.onerror = () => rej(new Error('مش قادر أحمّل ' + src));
      document.head.appendChild(sc);
    });
  }

  // هل المتصفح ده يقدر يرمّز AAC؟ لو لأ، مفيش MP4 بصوت تقبله المنصات
  async function aacSupport() {
    try {
      if (typeof window.AudioEncoder === 'function') {
        const s = await AudioEncoder.isConfigSupported({ codec: 'mp4a.40.2', sampleRate: 48000, numberOfChannels: 2, bitrate: 128000 });
        if (s && s.supported) return true;
      }
    } catch (e) {}
    try {
      if (!window.MediaRecorder) return false;
      return ['video/mp4;codecs=avc1.4D401F,mp4a.40.2', 'video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4;codecs=h264,aac']
        .some(m => { try { return MediaRecorder.isTypeSupported(m); } catch (e) { return false; } });
    } catch (e) { return false; }
  }

  /* ١) تصدير MP4 H.264 بمحرّك WebCodecs */
  add({
    id: 'ed-export-mp4', cat: 'editing', ar: 'تصدير MP4 (H.264)', ico: '▤',
    d: 'بيصدّر الفيديو MP4 بترميز H.264 — الصيغة اللي ريلز وتيك توك وواتساب بيقبلوها.',
    hint: 'الترميز بيحصل في المتصفح بمحرّك WebCodecs، فالمخرج MP4 حقيقي H.264. الصوت: AAC لو المتصفح يقدر يرمّزه، ولو ما يقدرش الأداة مش بتكتب Opus جوه MP4 — بتصدّر MP4 (H.264) + WAV في ZIP وبتقولك. الارتفاع بيصغّر بس مش بيكبّر فوق دقة الأصل.',
    inputs: [
      { k: 'file', t: 'video', label: 'الفيديو' },
      { k: 'note', t: 'note', label: '', dyn: async files => {
          const bits = [];
          const fl = files && files.file;
          if (fl) {
            try {
              const vv = await videoEl(fl);
              bits.push('المصدر <b>' + vv.videoWidth + '×' + vv.videoHeight + '</b> — ' + (vv.duration || 0).toFixed(1) + ' ث');
              URL.revokeObjectURL(vv.src);
            } catch (e) {}
          }
          const aac = await aacSupport();
          bits.push(aac ? 'المتصفح ده بيرمّز <b>AAC</b> ✓ — MP4 هيطلع بصوت AAC تقبله المنصات.' : 'المتصفح ده <b>مش بيرمّز AAC</b> — لو اخترت MP4، المخرج هيبقى MP4 (H.264) + WAV في ZIP؛ مش بنكتب صوت Opus جوه MP4.');
          return bits.join(' · ');
        } },
      { k: 'height', t: 'select', label: 'الارتفاع (بيصغّر بس — مش بيكبّر فوق الأصل)', opts: [['1080', '١٠٨٠ (ريلز)'], ['720', '٧٢٠'], ['480', '٤٨٠'], ['0', 'نفس الأصل']], val: '1080' },
      { k: 'fps', t: 'select', label: 'الإطارات', opts: [['30', '٣٠'], ['24', '٢٤'], ['60', '٦٠']], val: '30' },
      { k: 'mbps', t: 'range', label: 'الجودة (ميجابت/ث)', min: 1, max: 12, val: 4, step: 0.5 },
      { k: 'fmt', t: 'select', label: 'الصيغة النهائية', opts: [['mp4', 'MP4 (H.264 + AAC) — للمنصات'], ['mp4wav', 'MP4 (H.264) + WAV في ZIP'], ['webm', 'WebM (VP9 + Opus)']], val: 'mp4' },
    ],
    async run(ctx) {
      if (typeof window.VideoEncoder !== 'function') {
        throw new Error('المتصفح ده مش بيدعم WebCodecs، فمش ممكن يصدّر MP4 H.264. جرّب كروم حديث أو صدّر WebM.');
      }
      const f = ctx.files.file;
      if (!window.Mp4Muxer) await loadScript('lib/mp4-muxer.min.js?v=1');
      const aacOk = await aacSupport();
      const wantFmt = ctx.opts.fmt || 'mp4';
      // لو AAC مش متاح، مفيش MP4 بصوت تقبله المنصات — بنحوّل لـMP4 + WAV في ZIP بدل ما نكتب Opus جوه MP4
      const zipFallback = wantFmt === 'mp4wav' || (wantFmt === 'mp4' && !aacOk);

      // لو المتصفح بيدعم MP4 بترميز H.264 + AAC عن طريق المسجّل (زي كروم أندرويد وSafari)
      // بنستخدمه مباشرة: ده بيطلع ملف تقبله كل المنصات.
      const aacMime = wantFmt !== 'webm' && aacOk
        ? ['video/mp4;codecs=avc1.4D401F,mp4a.40.2', 'video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4;codecs=h264,aac']
          .find(m => { try { return window.MediaRecorder && MediaRecorder.isTypeSupported(m); } catch (e) { return false; } })
        : null;
      if (aacMime && !zipFallback) {
        const vv = await videoEl(f);
        const vw0 = vv.videoWidth, vh0 = vv.videoHeight, d0 = vv.duration || 0;
        URL.revokeObjectURL(vv.src);
        const hh = +ctx.opts.height || 0;
        const H0 = hh ? Math.min(hh, vh0) : vh0;
        const W0 = Math.round(H0 * vw0 / vh0 / 2) * 2;
        const r0 = await reencode(ctx, {
          file: f, W: W0, H: H0, fps: +ctx.opts.fps || 30, mime: aacMime,
          vbps: Math.round((+ctx.opts.mbps || 4) * 1000000), draw: (x, vid) => x.drawImage(vid, 0, 0, W0, H0), label: 'MP4'
        });
        return {
          blob: new Blob([r0.blob], { type: 'video/mp4' }),
          name: 'warsha-h264-aac.mp4',
          info: { codec: 'H.264 + AAC (المسجّل)', w: W0, h: H0, fps: +ctx.opts.fps || 30, dur: +d0.toFixed(2), bytes: r0.blob.size, audio: 'AAC' }
        };
      }
      if (!window.Mp4Muxer) throw new Error('مكتبة MP4 مش موجودة في التطبيق (lib/mp4-muxer.min.js).');

      const v = await videoEl(f);
      const vw = v.videoWidth, vh = v.videoHeight, dur = v.duration || 0;
      const fps = +ctx.opts.fps || 30;
      if (wantFmt === 'webm') {
        const hh = +ctx.opts.height || 0;
        const H2 = hh ? Math.min(hh, vh) : vh;
        const W2 = Math.round(H2 * vw / vh / 2) * 2;
        const r2 = await reencode(ctx, {
          file: f, W: W2, H: H2, fps, mime: recMime('webm'),
          vbps: Math.round((+ctx.opts.mbps || 4) * 1000000), draw: (x, vid) => x.drawImage(vid, 0, 0, W2, H2), label: 'WebM'
        });
        return { blob: r2.blob, name: 'warsha-export.webm', info: Object.assign({}, r2.info, { codec: 'VP8/VP9 + Opus', audio: 'مع الصوت' }) };
      }
      const wantH = +ctx.opts.height || 0;
      const H = wantH ? Math.min(wantH, vh) : vh;
      const W = Math.round(H * vw / vh / 2) * 2;
      if (!W || !H) throw new Error('مقاس الفيديو مش معروف.');
      const bps = Math.round((+ctx.opts.mbps || 4) * 1000000);
      const clamped = !!wantH && wantH > vh;

      const cfgs = ['avc1.640028', 'avc1.4D401F', 'avc1.42E01E'];
      let codec = null;
      for (const c of cfgs) {
        try {
          const s = await VideoEncoder.isConfigSupported({ codec: c, width: W, height: H, bitrate: bps, framerate: fps });
          if (s && s.supported) { codec = c; break; }
        } catch (e) {}
      }
      if (!codec) throw new Error('المتصفح مش بيدعم ترميز H.264 بأي إعداد من الإتنين المتاحين.');

      // ---------- الصوت ----------
      let audioBuf = null, aEnc = null, aCodecName = null, sr = 48000, chN = 2;
      try {
        const ab = await f.arrayBuffer();
        const actx = new (window.AudioContext || window.webkitAudioContext)();
        audioBuf = await actx.decodeAudioData(ab.slice(0));
        try { actx.close(); } catch (e) {}
        sr = audioBuf.sampleRate; chN = Math.min(2, audioBuf.numberOfChannels);
      } catch (e) { audioBuf = null; }
      const hasAudio = !!(audioBuf && audioBuf.length);
      // في مسار MP4 بنقبل AAC بس — Opus جوه MP4 مش مقبول على المنصات
      if (hasAudio && !zipFallback) {
        if (typeof window.AudioEncoder === 'function') {
          try {
            const s2 = await AudioEncoder.isConfigSupported({ codec: 'mp4a.40.2', sampleRate: sr, numberOfChannels: chN, bitrate: 128000 });
            if (s2 && s2.supported) aCodecName = 'mp4a.40.2';
          } catch (e) {}
        }
        if (!aCodecName) throw new Error('الصوت مش قادر يتحوّل لـAAC على المتصفح ده — اختار «MP4 + WAV في ZIP» أو WebM.');
      }
      if (zipFallback) aCodecName = null;

      const muxCfg = {
        target: new Mp4Muxer.ArrayBufferTarget(),
        video: { codec: 'avc', width: W, height: H },
        fastStart: 'in-memory'
      };
      if (hasAudio && !zipFallback) muxCfg.audio = { codec: 'aac', numberOfChannels: chN, sampleRate: sr };
      const muxer = new Mp4Muxer.Muxer(muxCfg);

      if (hasAudio && !zipFallback) {
        aEnc = new AudioEncoder({
          output: (chunk, meta) => { try { muxer.addAudioChunk(chunk, meta); } catch (e) {} },
          error: () => {}
        });
        aEnc.configure({ codec: aCodecName, sampleRate: sr, numberOfChannels: chN, bitrate: 128000 });
      }
      let encErr = null;
      const enc = new VideoEncoder({
        output: (chunk, meta) => { try { muxer.addVideoChunk(chunk, meta); } catch (e) { encErr = e; } },
        error: e => { encErr = e; }
      });
      enc.configure({ codec, width: W, height: H, bitrate: bps, framerate: fps, avc: { format: 'avc' } });

      const c = document.createElement('canvas');
      c.width = W; c.height = H;
      const x = c.getContext('2d');
      const total = Math.max(1, Math.round(dur * fps));
      for (let i = 0; i < total; i++) {
        const t = i / fps;
        await seek(v, Math.min(dur - 0.001, t));
        x.drawImage(v, 0, 0, W, H);
        const frame = new VideoFrame(c, { timestamp: Math.round(t * 1e6), duration: Math.round(1e6 / fps) });
        enc.encode(frame, { keyFrame: i % Math.round(fps * 2) === 0 });
        frame.close();
        if (i % 3 === 0) ctx.progress(0.05 + 0.9 * (i / total), 'ترميز ' + (i + 1) + '/' + total);
        if (encErr) throw new Error('الترميز وقف: ' + (encErr.message || encErr));
      }
      await enc.flush();
      if (aEnc && hasAudio) {
        const frames = 1024;
        const totalFrames = audioBuf.length;
        const chans = [];
        for (let c = 0; c < chN; c++) chans.push(audioBuf.getChannelData(Math.min(c, audioBuf.numberOfChannels - 1)));
        for (let off = 0; off < totalFrames; off += frames) {
          const n = Math.min(frames, totalFrames - off);
          const planar = new Float32Array(n * chN);
          for (let c = 0; c < chN; c++) planar.set(chans[c].subarray(off, off + n), c * n);
          const ad = new AudioData({
            format: 'f32-planar',
            sampleRate: sr,
            numberOfFrames: n,
            numberOfChannels: chN,
            timestamp: Math.round((off / sr) * 1e6),
            data: planar
          });
          aEnc.encode(ad);
          ad.close();
        }
        await aEnc.flush();
      }
      muxer.finalize();
      const buf = muxer.target.buffer;
      if (!buf || !buf.byteLength) throw new Error('الملف طلع فاضي — جرّب إعدادات أقل.');
      if (zipFallback) {
        const items = [{ name: 'warsha-h264.mp4', bytes: new Uint8Array(buf) }];
        if (hasAudio) {
          const chs = [];
          for (let c = 0; c < audioBuf.numberOfChannels; c++) chs.push(audioBuf.getChannelData(c).slice());
          const w = await WH.call('aud.wav', { channels: chs, sr: audioBuf.sampleRate }, chs.map(c => c.buffer), ctx.progress);
          items.push({ name: 'warsha-audio.wav', bytes: new Uint8Array(w.buf) });
        }
        const z = await WH.call('zip.make', { items }, [], ctx.progress);
        const why = wantFmt === 'mp4' && !aacOk ? 'المتصفح مش بيدعم AAC — MP4 من غير صوت + WAV' : 'MP4 + WAV منفصل';
        return { blob: new Blob([z.buf], { type: 'application/zip' }), name: 'warsha-mp4-audio.zip', info: { codec: 'H.264 (MP4) + WAV', w: W, h: H, files: items.length, bytes: z.info.bytes, audio: why } };
      }
      const actualMbps = +(buf.byteLength * 8 / Math.max(0.1, dur) / 1e6).toFixed(2);
      return {
        blob: new Blob([buf], { type: 'video/mp4' }),
        name: 'warsha-h264-aac.mp4',
        info: {
          codec: 'H.264 + AAC', w: W, h: H, fps, dur: +dur.toFixed(2), bytes: buf.byteLength,
          res: clamped ? ('المصدر ' + vw + '×' + vh + ' — مش بنكبّر، فالمخرج ' + W + '×' + H) : (W + '×' + H),
          quality: (+ctx.opts.mbps || 4) + ' ميجابت مطلوبة · ' + actualMbps + ' فعلي',
          audio: aEnc ? 'AAC ' + chN + 'ch ' + sr + 'Hz' : 'بدون صوت'
        }
      };
    }
  });

  /* ٢) بلور منطقة */
  add({
    id: 'ed-blur-region', cat: 'editing', ar: 'بلور منطقة في الفيديو', ico: '◍',
    d: 'بيطمس منطقة مستطيلة في الفيديو (وش، رقم، لوجو) بقوة تختارها.',
    hint: 'المنطقة بتحددها بنسب من الكادر (٠ لـ١)، والطمس بيتنفّذ على كل فريم — مفيش فريم بيفلت.',
    inputs: [
      { k: 'file', t: 'video', label: 'الفيديو' },
      { k: 'rect', t: 'regionVideo', label: 'حدّد المنطقة' },
      { k: 'blur', t: 'range', label: 'قوة الطمس', min: 4, max: 40, val: 16, step: 2 },
    ],
    async run(ctx) {
      const f = ctx.files.file;
      const v = await videoEl(f);
      const vw = v.videoWidth, vh = v.videoHeight;
      URL.revokeObjectURL(v.src);
      const rect = ctx.opts.rect || { x: 0.3, y: 0.3, w: 0.3, h: 0.3 };
      const rx = Math.round(rect.x * vw), ry = Math.round(rect.y * vh);
      const rw = Math.max(8, Math.round(rect.w * vw)), rh = Math.max(8, Math.round(rect.h * vh));
      const b = +ctx.opts.blur || 16;
      const r = await reencode(ctx, {
        file: f, W: vw, H: vh, fps: 30, mime: recMime('webm'), vbps: 3000000, label: 'طمس',
        draw: (x, vid) => {
          x.drawImage(vid, 0, 0, vw, vh);
          x.save();
          x.beginPath(); x.rect(rx, ry, rw, rh); x.clip();
          x.filter = 'blur(' + b + 'px)';
          x.drawImage(vid, 0, 0, vw, vh);
          x.restore();
        }
      });
      return { blob: r.blob, name: 'warsha-blur-region.webm', info: Object.assign({}, r.info, { region: [rx, ry, rw, rh], blur: b }) };
    }
  });

  /* ٣) انتقال سحب سريع */
  add({
    id: 'ed-whip-pan', cat: 'editing', ar: 'انتقال سحب سريع', ico: '⇢',
    d: 'الكادر بيترعش ويسحب بسرعة في آخر جزء من الثانية — انتقال الويب بين مشهدين.',
    hint: 'السحب بيبدأ من أول ثانية ويتحرك بالكانفس، والصوت مش بيتغيّر.',
    inputs: [
      { k: 'file', t: 'video', label: 'الفيديو' },
      { k: 'dir', t: 'select', label: 'اتجاه السحب', opts: [['right', 'يمين'], ['left', 'شمال'], ['up', 'فوق']], val: 'right' },
      { k: 'secs', t: 'range', label: 'مدة السحب (ث)', min: 0.2, max: 1.2, val: 0.45, step: 0.05 },
    ],
    async run(ctx) {
      const f = ctx.files.file;
      const v = await videoEl(f);
      const vw = v.videoWidth, vh = v.videoHeight, dur = v.duration || 0;
      URL.revokeObjectURL(v.src);
      const s = +ctx.opts.secs || 0.45;
      const dir = ctx.opts.dir || 'right';
      const r = await reencode(ctx, {
        file: f, W: vw, H: vh, fps: 30, mime: recMime('webm'), vbps: 3000000, label: 'سحب',
        draw: (x, vid, t) => {
          x.fillStyle = '#000'; x.fillRect(0, 0, vw, vh);
          const p = cl((t - (dur - s)) / s);
          const e = p * p;
          let dx = 0, dy = 0;
          if (p > 0) {
            if (dir === 'right') dx = e * vw;
            else if (dir === 'left') dx = -e * vw;
            else dy = -e * vh;
          }
          const blur = p > 0 ? 'blur(' + Math.round(14 * p) + 'px)' : 'none';
          x.save(); x.filter = blur;
          x.drawImage(vid, dx, dy, vw, vh);
          x.restore();
        }
      });
      return { blob: r.blob, name: 'warsha-whip-pan.webm', info: Object.assign({}, r.info, { dir, secs: s }) };
    }
  });

  /* ٤) نص متحرك على الفيديو */
  add({
    id: 'ed-text-anim', cat: 'editing', ar: 'نص متحرك على الفيديو', ico: 'T',
    d: 'نص بيطلع من تحت ويتثبت على الفيديو، بحجم ولون ووقت تختارهم.',
    hint: 'النص بيرسم على الكادر بعد الفيديو، وممكن تحدد امتى يظهر ويختفي بالثانية.',
    inputs: [
      { k: 'file', t: 'video', label: 'الفيديو' },
      { k: 'text', t: 'text', label: 'النص', val: 'ورشة' },
      { k: 'start', t: 'range', label: 'يظهر عند (ث)', min: 0, max: 60, val: 0.3, step: 0.1 },
      { k: 'len', t: 'range', label: 'مدة الظهور (ث)', min: 0.5, max: 30, val: 2, step: 0.5 },
      { k: 'color', t: 'color', label: 'اللون', val: '#ffffff' },
      { k: 'pos', t: 'select', label: 'المكان', opts: [['bottom', 'تحت'], ['center', 'النص'], ['top', 'فوق']], val: 'bottom' },
    ],
    async run(ctx) {
      const f = ctx.files.file;
      const v = await videoEl(f);
      const vw = v.videoWidth, vh = v.videoHeight;
      URL.revokeObjectURL(v.src);
      const st = +ctx.opts.start || 0, len = +ctx.opts.len || 2;
      const pos = ctx.opts.pos || 'bottom';
      const r = await reencode(ctx, {
        file: f, W: vw, H: vh, fps: 30, mime: recMime('webm'), vbps: 3000000, label: 'نص',
        draw: (x, vid, t) => {
          x.drawImage(vid, 0, 0, vw, vh);
          if (t < st || t > st + len) return;
          const p = cl((t - st) / 0.4);
          const out = cl((st + len - t) / 0.4);
          const a = Math.min(p, out);
          x.save();
          x.globalAlpha = a;
          x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'middle';
          let fs = Math.round(vw * 0.075);
          x.font = '800 ' + fs + 'px ' + FONT;
          while (x.measureText(ctx.opts.text || '').width > vw * 0.86 && fs > 12) { fs -= 2; x.font = '800 ' + fs + 'px ' + FONT; }
          const y = pos === 'bottom' ? vh * 0.86 : pos === 'top' ? vh * 0.12 : vh * 0.5;
          const dy = (1 - p) * fs * 0.8;
          x.fillStyle = 'rgba(0,0,0,.45)';
          const tw = x.measureText(ctx.opts.text || '').width;
          x.fillRect(vw / 2 - tw / 2 - fs * 0.3, y - fs * 0.75 + dy, tw + fs * 0.6, fs * 1.5);
          x.fillStyle = ctx.opts.color || '#fff';
          x.fillText(ctx.opts.text || '', vw / 2, y + dy);
          x.restore();
        }
      });
      return { blob: r.blob, name: 'warsha-text-anim.webm', info: Object.assign({}, r.info, { text: (ctx.opts.text || '').slice(0, 24) }) };
    }
  });

  T.TOOLS.push(...OUT);
})();
