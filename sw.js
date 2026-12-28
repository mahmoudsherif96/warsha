/* ورشة — service worker */
const V = 'warsha-v66';
const SHELL = ['./', './index.html', './styles.css', './fonts.css',
  './cap-shell.css', './ed-engine.js',
  './app.js', './studios.js',
  './cap-shell.js',
  './catalog.json', './features.json', './manifest.webmanifest',
  './icon-192.png', './icon-512.png', './icon-maskable-192.png', './icon-maskable-512.png',
  './apple-touch-icon.png', './favicon.ico',
  /* الصفحات التانية: عشان التطبيق يفتح أوفلاين كامل مش الرئيسية بس */
  './atlas.html', './tools.html', './atlas-v4.html',
  './templates.html', './templates-v2.html', './templates.js', './templates-app2.js', './templates-packs.js', './presets.js', './render_engine.js',
  /* أدوات جوّه التطبيق */
  './intools-tools.js', './intools-tools2.js', './intools-tools3.js', './intools-tools4.js',
  './intools-tools5.js', './intools-tools6.js', './intools-tools7.js', './intools-tools8.js',
  './intools-tools9.js', './intools-smart.js', './intools-ai.js', './intools-merge.js',
  './intools-ui.js',
  './intools-worker.js', './intools-gen.js', './lib/qrcode.js', './lib/lame.min.js',
  './intools-tools10.js', './intools-tools11.js', './intools-tools12.js', './intools-tools13.js',
  './intools-tools14.js', './intools-tools15.js', './intools-tools16.js', './intools-tools17.js', './intools-tools18.js', './intools-tools19.js', './intools-tools20.js',
  './intools-tools21.js',
  './intools-tools22.js',
  './intools-tools23.js', './intools-engine.js', './intools-sections.js'];

/* نستلم فورًا: التثبيت مبيستناش تحميل أي ملف — النسخة الجديدة تاخد السيطرة أول ما التطبيق يتفتح */
/* كاش وقت الاستخدام لملفات lib/ (محرّكات كبيرة زي pdf.js): تتخزّن أول ما تتطلب، وبعدها تفتح أوفلاين */
const runtimeCache = V + '-runtime';
async function runtimeFetch(req) {
  const cache = await caches.open(runtimeCache);
  const hit = await cache.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res && res.ok && res.type !== 'opaque') { try { await cache.put(req, res.clone()); } catch (err) {} }
  return res;
}

self.addEventListener('install', e => {
  /* من غير skipWaiting: النسخة الجديدة تستنى — الصفحة اللي مفتوحة تكمّل شغلها بالنسخة القديمة،
     والنسخة الجديدة تاخد السيطرة لوحدها في الفتحة اللي بعدها. مفيش reload مفاجئ ومفيش شاشة فاضية. */
});

/* تحميل الـSHELL للكاش بيحصل في الخلفية بعد ما نستلم، وكل ملف ليه مهلة — عشان ملف بطيء ميعطّلش التحديث */
async function prefill() {
  const c = await caches.open(V);
  const queue = SHELL.slice();
  const worker = async () => {
    while (queue.length) {
      const u = queue.shift();
      try {
        if (await c.match(u)) continue;
        const r = await Promise.race([
          fetch(new Request(u, { cache: 'reload' })),
          new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 10000))
        ]);
        if (r && r.ok) await c.put(u, r.clone());
      } catch (err) {}
    }
  };
  await Promise.all([worker(), worker(), worker()]);
}

/* الصفحة بتسأل: إنت أنهي إصدار؟ (للتأكد بالتجربة إن النسخة الجديدة هي اللي شغالة) */
self.addEventListener('message', e => {
  if (e.data === 'version' && e.source) e.source.postMessage({ warsha: V });
  if (e.data === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== V && k !== runtimeCache).map(k => caches.delete(k)));
    /* من غير clients.claim(): مبناخدش السيطرة على صفحة مفتوحة بالقوة */
  })());
  /* الكاش في الخلفية، وبعد ما الفتحة الأولى تخلص */
  setTimeout(() => { prefill(); }, 4000);
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  /* خدمات التوليد المجانية: متعديش على الـSW (مش عايزين نخزّن صور كبيرة في الكاش، ولا نحوّل خطأ الشبكة لرد فاضي) */
  if (/^(image\.pollinations\.ai|text\.pollinations\.ai|freeapi\.pro|cleverutils\.com)$/.test(url.hostname)) return;
  if (url.origin === location.origin) {
    /* ملفات lib/ (محرّكات): كاش أول مرة وبعدها من الكاش — عشان تفتح أوفلاين ومتتحمّلش كل مرة */
    if (url.pathname.indexOf('/lib/') >= 0) {
      e.respondWith(runtimeFetch(req).catch(async () => (await caches.match(req)) || Response.error()));
      return;
    }
    if (req.mode === 'navigate') {
      e.respondWith((async () => {
        try {
          const r = await fetch(req);
          const c = await caches.open(V); c.put('./index.html', r.clone());
          return r;
        } catch (err) {
          return (await caches.match('./index.html')) || (await caches.match('./')) || Response.error();
        }
      })());
      return;
    }
    // cache-first للكود والستايل: كل ملف معاه ?v=N، فأي رفعة بتغيّر العنوان = تحميل جديد من النت.
    e.respondWith((async () => {
      const hit = await caches.match(req);
      if (hit) return hit;
      try {
        const r = await fetch(req);
        if (r && r.ok) { const c = await caches.open(V); c.put(req, r.clone()); }
        return r;
      } catch (err) {
        return Response.error();
      }
    })());
    return;
  }
  e.respondWith((async () => {
    const hit = await caches.match(req);
    if (hit) return hit;
    try {
      const r = await fetch(req);
      if (r && r.ok) { const c = await caches.open(V); c.put(req, r.clone()); }   // مش بنخزّن رد خطأ (كان بيقفل الوسيط)
      return r;
    } catch (err) { return Response.error(); }
  })());
});
