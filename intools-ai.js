/* ================= ورشة — الوضع الذكي (موديلات بتشتغل جوّه المتصفح) =================
   كل موديل بيتحمّل أول مرة بس، وبعدها بيتخزن في كاش المتصفح (Cache Storage) وبيشتغل أوفلاين.
   مفيش سيرفر ومفيش مفتاح: التحويل (WASM) بيحصل على جهاز المستخدم.
   ================================================================================ */
(function () {
  'use strict';
  const T = window.WarshaInTools = window.WarshaInTools || {};
  const AI = T.AI = {};

  /* الأحجام دي من ملفات الموديلات نفسها (onnx quantized) */
  AI.MODELS = {
    bg: { id: 'Xenova/modnet', name: 'MODNet — تقسيم الشخص عن الخلفية', mb: 25.9, ar: '٢٥.٩ ميجا' },
    up: { id: 'Xenova/swin2SR-lightweight-x2-64', name: 'Swin2SR — تكبير ×٢', mb: 7.1, ar: '٧.١ ميجا' },
    stt: { id: 'onnx-community/whisper-tiny', name: 'Whisper tiny — كلام لنص', mb: 40.8, ar: '٤١ ميجا' },
    ocr: { id: 'tesseract ara+eng', name: 'Tesseract — قراءة نص من صورة', mb: 6.2, ar: '٦.٢ ميجا' }
  };

  let tjs = null, tjsPromise = null;
  const pipes = {};

  async function ensureTJS(onp) {
    if (tjs) return tjs;
    if (!tjsPromise) {
      onp && onp(0.01, 'تحميل مكتبة الموديلات (Transformers.js)');
      tjsPromise = import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.5.1').then(m => {
        m.env.allowLocalModels = false;
        m.env.useBrowserCache = true;
        m.env.allowRemoteModels = true;
        try { m.env.backends.onnx.wasm.numThreads = 1; } catch (e) {}
        tjs = m;
        return m;
      });
    }
    return tjsPromise;
  }

  function rawOf(bitmap) {
    const c = document.createElement('canvas');
    c.width = bitmap.width; c.height = bitmap.height;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(bitmap, 0, 0);
    const d = x.getImageData(0, 0, c.width, c.height);
    return { data: d.data, width: c.width, height: c.height };
  }

  function progressMapper(onp, label, base, span) {
    return p => {
      if (!onp) return;
      if (p && p.status === 'progress' && p.total) {
        const frac = p.loaded / p.total;
        onp(base + span * frac, label + ' — ' + (p.file || '') + ' ' + Math.round(frac * 100) + '%');
      } else if (p && p.status === 'ready') {
        onp(base + span, label + ' — جاهز');
      }
    };
  }

  async function pipe(task, model, onp, label) {
    const key = task + '|' + model;
    if (pipes[key]) return pipes[key];
    const m = await ensureTJS(onp);
    const cb = progressMapper(onp, label, 0.05, 0.55);
    pipes[key] = await m.pipeline(task, model, { dtype: (task === 'image-segmentation' ? 'fp32' : 'q8'), progress_callback: cb });
    return pipes[key];
  }

  /* ---------- تفريغ الخلفية بالذكاء الاصطناعي (MODNet) ---------- */
  AI.bgRemove = async function (bitmap, onp) {
    const seg = await pipe('image-segmentation', AI.MODELS.bg.id, onp, 'تحميل موديل تفريغ الخلفية');
    onp && onp(0.65, 'تشغيل الموديل على الصورة');
    const m = await ensureTJS();
    const raw = new m.RawImage(new Uint8ClampedArray(rawOf(bitmap).data), bitmap.width, bitmap.height, 4);
    const out = await seg(raw);
    const first = Array.isArray(out) ? out[0] : out;
    if (!first || !first.mask) throw new Error('الموديل رجّع نتيجة غير متوقعة.');
    const mask = first.mask;
    onp && onp(0.9, 'تركيب القناع');
    return { data: mask.data, width: mask.width, height: mask.height, channels: mask.channels || 1 };
  };

  /* ---------- كشف الموضوع: صندوق العنصر/الشخص + تغطيته ---------- */
  AI.subjectBox = async function (bitmap, onp) {
    const m = await AI.bgRemove(bitmap, onp);
    const w = m.width, h = m.height, d = m.data;
    let x0 = w, y0 = h, x1 = -1, y1 = -1, n = 0;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      if (d[j * w + i] > 127) {
        if (i < x0) x0 = i; if (i > x1) x1 = i;
        if (j < y0) y0 = j; if (j > y1) y1 = j;
        n++;
      }
    }
    if (n < 20) return { box: { x: 0, y: 0, w: 1, h: 1 }, coverage: 0, empty: true, mask: m };
    return {
      box: { x: x0 / w, y: y0 / h, w: (x1 - x0 + 1) / w, h: (y1 - y0 + 1) / h },
      coverage: n / (w * h), empty: false, mask: m
    };
  };
  /* تغطية الموضوع جوه مستطيل نسبي — لاختيار أهدى مكان للعلامة المائية */
  AI.coverageIn = function (mask, rx, ry, rw, rh) {
    const w = mask.width, h = mask.height, d = mask.data;
    const x0 = Math.max(0, Math.floor(rx * w)), x1 = Math.min(w, Math.ceil((rx + rw) * w));
    const y0 = Math.max(0, Math.floor(ry * h)), y1 = Math.min(h, Math.ceil((ry + rh) * h));
    let n = 0, fg = 0;
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) { n++; if (d[j * w + i] > 127) fg++; }
    return n ? fg / n : 0;
  };

  /* ---------- تكبير بالذكاء الاصطناعي (Swin2SR) ---------- */
  AI.upscale = async function (bitmap, onp) {
    const up = await pipe('image-to-image', AI.MODELS.up.id, onp, 'تحميل موديل التكبير');
    onp && onp(0.65, 'تشغيل الموديل');
    const m = await ensureTJS();
    // الموديل بيشتغل على نوافذ ٦٤ بكسل — بنقص لأقرب مضاعف
    const W = bitmap.width, H = bitmap.height;
    const cw = Math.max(64, Math.floor(W / 64) * 64), ch = Math.max(64, Math.floor(H / 64) * 64);
    const c = document.createElement('canvas');
    c.width = cw; c.height = ch;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(bitmap, 0, 0, cw, ch);
    const d = x.getImageData(0, 0, cw, ch);
    const raw = new m.RawImage(new Uint8ClampedArray(d.data), cw, ch, 4);
    const out = await up(raw);
    const img = Array.isArray(out) ? out[0] : out;
    if (!img || !img.data) throw new Error('الموديل رجّع نتيجة غير متوقعة.');
    onp && onp(0.9, 'تجميع الناتج');
    return { data: img.data, width: img.width, height: img.height, channels: img.channels || 4 };
  };

  /* ---------- كلام لنص (Whisper tiny) ---------- */
  AI.transcribe = async function (f32, sr, onp, lang) {
    const asr = await pipe('automatic-speech-recognition', AI.MODELS.stt.id, onp, 'تحميل موديل التفريغ');
    onp && onp(0.6, 'تجهيز الصوت');
    const audio = sr === 16000 ? f32 : resample(f32, sr, 16000);
    onp && onp(0.68, 'التفريغ… (بياخد وقت حسب طول المقطع)');
    const opts = { chunk_length_s: 30, stride_length_s: 5, return_timestamps: true };
    if (lang) { opts.language = lang; opts.task = 'transcribe'; }
    const out = await asr(audio, opts);
    onp && onp(0.97, 'خلاص');
    return out;
  };

  /* ---------- قراءة نص من صورة (Tesseract) ---------- */
  let tessLoading = null;
  function loadTesseract() {
    if (window.Tesseract) return Promise.resolve(window.Tesseract);
    if (tessLoading) return tessLoading;
    tessLoading = new Promise((res, rej) => {
      const s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';
      s.onload = () => res(window.Tesseract);
      s.onerror = () => rej(new Error('مكتبة OCR مش عارفة تتحمّل — اتأكد من النت أول مرة.'));
      document.head.appendChild(s);
    });
    return tessLoading;
  }
  AI.ocr = async function (blob, onp, lang) {
    onp && onp(0.05, 'تحميل مكتبة OCR');
    const Ts = await loadTesseract();
    onp && onp(0.12, 'تجهيز الموديل واللغة');
    const worker = await Ts.createWorker(lang || 'ara+eng', 1, {
      logger: m => {
        if (!onp) return;
        if (m.status === 'recognizing text') onp(0.5 + 0.45 * (m.progress || 0), 'قراءة النص ' + Math.round((m.progress || 0) * 100) + '%');
        else onp(0.2, m.status || '');
      },
      workerPath: 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/worker.min.js',
      corePath: 'https://cdn.jsdelivr.net/npm/tesseract.js-core@5.1.1/',
      langPath: 'https://tessdata.projectnaptha.com/4.0.0'
    });
    try {
      const r = await worker.recognize(blob);
      return r.data;
    } finally {
      try { await worker.terminate(); } catch (e) {}
    }
  };

  function resample(src, from, to) {
    if (from === to) return src;
    const n = Math.max(1, Math.round(src.length * to / from));
    const out = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const p = i * from / to, i0 = Math.floor(p), i1 = Math.min(src.length - 1, i0 + 1), t = p - i0;
      out[i] = src[i0] * (1 - t) + src[i1] * t;
    }
    return out;
  }

  /* RawImage -> Blob (PNG) */
  AI.rawToBlob = async function (raw) {
    const { data, width, height, channels } = raw;
    const c = document.createElement('canvas');
    c.width = width; c.height = height;
    const x = c.getContext('2d');
    const img = x.createImageData(width, height);
    if (channels === 4) img.data.set(data);
    else if (channels === 3) {
      for (let i = 0, p = 0; i < width * height; i++, p += 3) {
        img.data[i * 4] = data[p]; img.data[i * 4 + 1] = data[p + 1]; img.data[i * 4 + 2] = data[p + 2]; img.data[i * 4 + 3] = 255;
      }
    } else {
      for (let i = 0; i < width * height; i++) {
        const v = data[i];
        img.data[i * 4] = v; img.data[i * 4 + 1] = v; img.data[i * 4 + 2] = v; img.data[i * 4 + 3] = 255;
      }
    }
    x.putImageData(img, 0, 0);
    return await new Promise(res => c.toBlob(res, 'image/png'));
  };

  AI.ready = () => !!tjs;
})();
