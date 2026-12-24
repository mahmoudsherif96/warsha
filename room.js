/* ورشة — مجرة: انطلاق بسرعة الضوء، شمس مركزية، عوالم بتدور، هولوجرامات HTML */
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';

const SECTIONS = [
  { id: 'image-gen', ar: 'توليد صور', n: 51, ico: '✦', col: '#7fe3ff' },
  { id: 'video-gen', ar: 'توليد فيديو', n: 37, ico: '▶', col: '#ffb86b' },
  { id: 'video-edit', ar: 'مونتاج', n: 73, ico: '✂', col: '#c9a25c' },
  { id: 'image-edit', ar: 'تعديل صور', n: 63, ico: '◐', col: '#9b8cff' },
  { id: 'upscale', ar: 'رفع جودة', n: 12, ico: '⤢', col: '#6bffd2' },
  { id: 'audio', ar: 'صوت', n: 83, ico: '♪', col: '#ff9de0' },
  { id: 'design', ar: 'تصميم', n: 46, ico: '◈', col: '#ffd166' },
  { id: 'animation', ar: 'أنيميشن', n: 41, ico: '◉', col: '#8affc1' },
  { id: 'stock', ar: 'مكتبات مجانية', n: 50, ico: '▦', col: '#a8d8ff' },
  { id: 'chroma', ar: 'كروما وخلفية', n: 14, ico: '▣', col: '#66ffc9' },
  { id: 'transcribe', ar: 'تفريغ وكابشن', n: 34, ico: '❝', col: '#c0b3ff' },
  { id: 'script', ar: 'كتابة وسكربت', n: 24, ico: '✎', col: '#ffe08a' },
  { id: 'social', ar: 'سوشيال', n: 6, ico: '◎', col: '#ff9fb0' },
  { id: '3d', ar: 'ثري دي', n: 25, ico: '⬢', col: '#8ad4ff' },
  { id: 'avatar', ar: 'أفاتار', n: 11, ico: '☺', col: '#ffb0e8' },
];

const canvas = document.getElementById('room3d');
const appEl = document.getElementById('app');
const layer = document.getElementById('holoLayer');
const beamEl = document.getElementById('beam');
let renderer, scene, camera, clock, raycaster, composer, flashEl, flashT = 0;
const GPU_NAME = (() => {
  try {
    const gl = document.createElement('canvas').getContext('webgl2') || document.createElement('canvas').getContext('webgl');
    const dbg = gl && gl.getExtension('WEBGL_debug_renderer_info');
    return dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : '';
  } catch (e) { return ''; }
})();
const LITE = /swiftshader|software|basic render|llvmpipe/i.test(GPU_NAME) || (navigator.hardwareConcurrency || 4) < 4;
const USE_BLOOM = !LITE;
/* تكوين عمودي (موبايل): نبعّد الكاميرا، نصغّر الشمس وهالتها، ونقرّب المدارات */
const PORTRAIT = () => (window.innerWidth / Math.max(1, window.innerHeight)) < 1.05;
const PORT0 = PORTRAIT();
let FIT = PORT0 ? 0.62 : 1;
let GLOW = 14, CORONA = 26, coronaSprite = null, haloMesh = null;      // مضاعف نصف قطر المدارات
const CAM_R = PORT0 ? 40 : 68;     // بعد الكاميرا في الدوران
const CAM_Y = PORT0 ? 8.5 : 13;
let stars, starGeo, starPos, starN = 1600;
if (LITE) starN = 300;
let sun, sunGlow, worlds = [], holos = [], dust, dustPos, nebulas = [], shooters = [], belt;
let intro = false, warp = 0, camTween = null, hovered = null, selected = null, titleEl;
let holoFrozen = false;          /* بعد الدخول: الكروت بتثبت مكانها — مفيش رقص تحت صباع المستخدم */
let introT0 = 0, revealAll = false, revealStart = 1.02;
const pointer = new THREE.Vector2(0, 0);
const clockStart = () => performance.now() / 1000;


/* ---------- لوحة ألوان الأوضة حسب الثيم (فاتح/غامق) ---------- */
const THEME_LIGHT = () => document.documentElement.getAttribute('data-theme') === 'light';
function palette() {
  const L = THEME_LIGHT();
  const B = THREE.NormalBlending, A = THREE.AdditiveBlending;
  return L ? {
    light: true,
    bg: '#FAFAFA', fog: '#F0F0F0', fogD: 0.0018, exp: 1.0,
    amb: '#ffffff', ambI: 2.1, key: '#ffffff', keyI: 180, rimA: '#e8e8e8', rimAI: 70, rimB: '#f0f0f0', rimBI: 60,
    star: '#B4B4B4', starO: 0.35, blend: B,
    nebO: 0.0, sun: '#111111', glowO: 0.05, coronaO: 0.04, halo: '#111111', haloO: 0.16,
    emi: 0.12, pglowO: 0.05, ringO: 0.22,
    rock: '#C4C4C4', rockEmi: '#8E8E8E',
    dust: '#9E9E9E', dustO: 0.22,
  } : {
    light: false,
    bg: '#050505', fog: '#0A0A0A', fogD: 0.0032, exp: 1.35,
    amb: '#ffffff', ambI: 1.25, key: '#ffffff', keyI: 300, rimA: '#bdbdbd', rimAI: 120, rimB: '#e6e6e6', rimBI: 110,
    star: '#EDEDED', starO: 0.85, blend: A,
    nebO: 0.035, sun: '#FFFFFF', glowO: 0.20, coronaO: 0.12, halo: '#FFFFFF', haloO: 0.30,
    emi: 0.22, pglowO: 0.10, ringO: 0.40,
    rock: '#6E6E6E', rockEmi: '#3A3A3A',
    dust: '#DADADA', dustO: 0.45,
  };
}
let P = palette();
let roomLights = [];

function radialTex(inner, outer, size = 256) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, inner); g.addColorStop(0.45, outer); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.fillRect(0, 0, size, size);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

function build() {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(LITE ? 0.5 : Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = P.exp;
  flashEl = document.createElement('div'); flashEl.id = 'flash'; document.body.appendChild(flashEl);

  scene = new THREE.Scene();
  scene.background = new THREE.Color(P.bg);
  if (!LITE) scene.fog = new THREE.FogExp2(P.fog, P.fogD);

  camera = new THREE.PerspectiveCamera(58, 1, 0.1, 600);
  camera.position.set(0, PORT0 ? 4 : 6, PORT0 ? 74 : 104);
  camera.lookAt(0, 0, 0);

  const ambL = new THREE.AmbientLight(P.amb, P.ambI); scene.add(ambL); roomLights.push(ambL);
  const key = new THREE.PointLight(P.key, P.keyI, 120, 2); key.position.set(0, 0, 0); scene.add(key); roomLights.push(key);
  const rimA = new THREE.PointLight(P.rimA, P.rimAI, 120, 2); rimA.position.set(-38, 26, -30); scene.add(rimA); roomLights.push(rimA);
  const rimB = new THREE.PointLight(P.rimB, P.rimBI, 120, 2); rimB.position.set(40, -18, 24); scene.add(rimB); roomLights.push(rimB);

  /* ---------- نجوم + انطلاق بسرعة الضوء ---------- */
  starPos = new Float32Array(starN * 6);
  for (let i = 0; i < starN; i++) {
    const r = 12 + Math.random() * 90, a = Math.random() * Math.PI * 2;
    const x = Math.cos(a) * r, y = (Math.random() - 0.5) * 70, z = -Math.random() * 260;
    starPos[i * 6] = x; starPos[i * 6 + 1] = y; starPos[i * 6 + 2] = z;
    starPos[i * 6 + 3] = x; starPos[i * 6 + 4] = y; starPos[i * 6 + 5] = z;
  }
  starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  stars = new THREE.LineSegments(starGeo, new THREE.LineBasicMaterial({ color: P.star, transparent: true, opacity: P.starO, blending: P.blend }));
  scene.add(stars);

  /* ---------- سديم ملوّن ---------- */
  const nebs = [
    ['rgba(160,100,255,.85)', 'rgba(80,40,170,.30)', 210, -85, -150],
    ['rgba(80,225,255,.75)', 'rgba(20,90,160,.26)', 185, 95, -110],
    ['rgba(255,205,130,.70)', 'rgba(160,95,30,.24)', 160, -55, -195],
    ['rgba(255,120,220,.55)', 'rgba(120,30,90,.20)', 140, 70, -55],
    ['rgba(120,140,255,.55)', 'rgba(50,50,170,.18)', 150, 10, -240],
    ['rgba(255,240,200,.45)', 'rgba(200,150,60,.16)', 120, -120, -40],
  ];
  (LITE ? nebs.slice(0, 2) : nebs).forEach(([a, b, s, x, z]) => {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: radialTex(a, b), transparent: true, opacity: P.nebO, blending: P.blend, depthWrite: false }));
    sp.scale.set(s, s, 1); sp.position.set(x, (Math.random() - 0.5) * 40, z);
    sp.visible = !P.light;
    if (!P.light) sp.material.color.set('#D8D8D8');
    scene.add(sp); nebulas.push(sp);
  });

  /* ---------- الشمس ---------- */
  sun = new THREE.Mesh(new THREE.SphereGeometry(PORT0 ? 2.0 : 2.8, 48, 48), new THREE.MeshBasicMaterial({ color: P.sun }));
  scene.add(sun);
  sunGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: radialTex('rgba(255,235,180,.95)', 'rgba(255,170,60,.35)'), transparent: true, opacity: P.glowO, blending: P.blend, depthWrite: false }));
  GLOW = PORT0 ? 8.5 : 14;
sunGlow.scale.set(GLOW, GLOW, 1); scene.add(sunGlow);
  coronaSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: radialTex('rgba(255,190,90,.55)', 'rgba(255,120,40,.12)'), transparent: true, opacity: P.coronaO, blending: P.blend, depthWrite: false }));
  CORONA = PORT0 ? 15 : 26;
coronaSprite.scale.set(CORONA, CORONA, 1); scene.add(coronaSprite);
  haloMesh = new THREE.Mesh(new THREE.TorusGeometry(PORT0 ? 6.4 : 9.5, 0.055, 8, 128), new THREE.MeshBasicMaterial({ color: P.halo, transparent: true, opacity: P.haloO, blending: P.blend }));
  haloMesh.rotation.x = Math.PI / 2.35; scene.add(haloMesh);

  /* ---------- عوالم الأقسام ---------- */
  SECTIONS.forEach((s, i) => {
    const baseRadius = 11 + i * 2.2;
    const radius = baseRadius * FIT;
    const _N = SECTIONS.length;
    const _yy = 1 - (i / (_N - 1)) * 2;
    const _rr = Math.sqrt(Math.max(0, 1 - _yy * _yy));
    const _th = i * 2.399963;
    const _R = 35;
    const bx = Math.cos(_th) * _rr * _R, bz = Math.sin(_th) * _rr * _R, by = _yy * _R * 0.62;
    const tilt = (i % 2 ? 1 : -1) * (0.18 + (i % 3) * 0.1);
    const g = new THREE.Group(); scene.add(g);
    const size = 1.15 + (i % 3) * 0.35;
    const planet = new THREE.Mesh(
      new THREE.SphereGeometry(size, 32, 32),
      new THREE.MeshStandardMaterial({ color: P.light ? '#9A9A9A' : '#D2D2D2', emissive: new THREE.Color(P.light ? '#4A4A4A' : '#6A6A6A').multiplyScalar(P.emi), roughness: 0.5, metalness: 0.2 })
    );
    planet.userData = { id: s.id };
    g.add(planet);
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: radialTex('rgba(255,255,255,.8)', s.col.replace(')', ',.35)').replace('#', 'rgba(').length > 4 ? 'rgba(120,200,255,.3)' : 'rgba(120,200,255,.3)'), transparent: true, opacity: P.pglowO, blending: P.blend, depthWrite: false }));
    glow.scale.set(size * 7, size * 7, 1); glow.visible = !P.light; planet.add(glow);
    // حلقة لكل تالت عالم
    if (i % 3 === 0) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(size * 1.7, size * 0.06, 8, 64), new THREE.MeshBasicMaterial({ color: P.light ? '#8A8A8A' : '#E0E0E0', transparent: true, opacity: P.ringO, blending: P.blend }));
      ring.rotation.x = Math.PI / 2.2; planet.add(ring);
    }
    const el = document.createElement('div');
    el.className = 'holo';
    el.innerHTML = `<span class="cnr tl"></span><span class="cnr br"></span><span class="ico">${s.ico}</span><span class="ttl">${s.ar}</span><span class="cnt">${s.n} أداة</span>`;
    el.addEventListener('click', (e) => { e.stopPropagation(); select(s.id); });
    el.addEventListener('mouseenter', () => {
      hovered = w;
      holos.forEach(x => { if (x.el !== el) x.el.classList.remove('near'); });
      el.classList.add('near');
    });
    el.addEventListener('mouseleave', () => {
      if (hovered === w) { hovered = null; el.classList.remove('near'); }
    });
    layer.appendChild(el);
    const w = { id: s.id, group: g, planet, el, radius, baseRadius, bx, by, bz, tilt, angle: (i / SECTIONS.length) * Math.PI * 2, speed: 0.06 + (i % 4) * 0.012, size };
    worlds.push(w); holos.push(w);
  });

  /* ---------- شرارات حوالين الكروت ---------- */
  if (!document.getElementById('sparks')) {
    const sk = document.createElement('div');
    sk.id = 'sparks';
    for (let i = 0; i < 30; i++) {
      const sp = document.createElement('i');
      sp.className = 'spark';
      sp.style.left = (Math.random() * 100).toFixed(2) + '%';
      sp.style.top = (8 + Math.random() * 84).toFixed(2) + '%';
      sp.style.animationDelay = (Math.random() * 6).toFixed(2) + 's';
      sp.style.animationDuration = (4 + Math.random() * 5).toFixed(2) + 's';
      sk.appendChild(sp);
    }
    layer.appendChild(sk);
  }

  /* ---------- حزام كويكبات ---------- */
  const rockGeo = new THREE.IcosahedronGeometry(1, 0);
  const rockMat = new THREE.MeshStandardMaterial({ color: P.rock, emissive: P.rockEmi, roughness: 0.85 });
  const ROCKN = LITE ? 40 : 320;
  belt = new THREE.InstancedMesh(rockGeo, rockMat, ROCKN);
  const mtx = new THREE.Matrix4(), qq = new THREE.Quaternion(), sv = new THREE.Vector3(), pv = new THREE.Vector3();
  for (let i = 0; i < ROCKN; i++) {
    const a = Math.random() * Math.PI * 2, r = 27 + Math.random() * 7;
    pv.set(Math.cos(a) * r, (Math.random() - 0.5) * 1.8, Math.sin(a) * r);
    const sc2 = 0.14 + Math.random() * 0.3;
    qq.setFromEuler(new THREE.Euler(Math.random() * 3, Math.random() * 3, Math.random() * 3));
    sv.set(sc2, sc2, sc2);
    mtx.compose(pv, qq, sv);
    belt.setMatrixAt(i, mtx);
  }
  belt.instanceMatrix.needsUpdate = true;
  scene.add(belt);

  /* ---------- غبار ---------- */
  const N = LITE ? 120 : 1200;
  dustPos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const a = Math.random() * Math.PI * 2, r = 4 + Math.random() * 30;
    dustPos[i * 3] = Math.cos(a) * r; dustPos[i * 3 + 1] = (Math.random() - 0.5) * 16; dustPos[i * 3 + 2] = Math.sin(a) * r;
  }
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  dust = new THREE.Points(dg, new THREE.PointsMaterial({ color: P.dust, size: 0.09, transparent: true, opacity: P.dustO, blending: P.blend, depthWrite: false }));
  scene.add(dust);

  /* ---------- شُهب ---------- */
  for (let i = 0; i < 4; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: radialTex('rgba(255,255,255,.95)', 'rgba(160,220,255,.35)'), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
    sp.scale.set(6, 0.5, 1); scene.add(sp);
    shooters.push({ sp, t: Math.random() * 6, speed: 26 + Math.random() * 20, y: (Math.random() - 0.5) * 26, z: -30 - Math.random() * 40 });
  }

  /* ---------- اسم ورشة في قلب المجرة ---------- */
  titleEl = document.createElement('div');
  titleEl.className = 'galaxy-title';
  titleEl.innerHTML = '<b>ورشة</b><span>MAHMOUD SHERIF</span>';
  layer.appendChild(titleEl);

  raycaster = new THREE.Raycaster();
  clock = new THREE.Clock();
  animate();
  window.addEventListener('resize', resize);
  canvas.addEventListener('pointermove', onMove);
  resize();
}

function resize() {
  holoFrozen = false;
  clearTimeout(resize._frz);
  resize._frz = setTimeout(() => { holoFrozen = true; if (layer) layer.style.transform = 'none'; }, 400);
  const r = canvas.parentElement.getBoundingClientRect();
  if (!r.width || !r.height) return;
  renderer.setSize(r.width, r.height, false);
  if (composer) composer.setSize(r.width, r.height);
  camera.aspect = r.width / r.height;
  camera.updateProjectionMatrix();
  const wantFit = (r.width / r.height) < 1.05 ? 0.62 : 1;
  if (Math.abs(wantFit - FIT) > 0.01) {
    FIT = wantFit;
    worlds.forEach(w => { w.radius = w.baseRadius * FIT; });
  }
}

function onMove(e) {
  const r = canvas.getBoundingClientRect();
  pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1;
  pointer.y = -((e.clientY - r.top) / r.height) * 2 + 1;
  if (!intro || selected) return;
  raycaster.setFromCamera(pointer, camera);
  const hit = raycaster.intersectObjects(worlds.map(w => w.planet))[0];
  const obj = hit ? hit.object : null;
  if (obj !== hovered) {
    if (hovered) hovered.el.classList.remove('near');
    hovered = obj ? worlds.find(w => w.planet === obj) : null;
    if (hovered) hovered.el.classList.add('near');
    canvas.style.cursor = hovered ? 'crosshair' : 'crosshair';
  }
}

export function select(id) {
  if (selected || !window.WarshaRoom || !window.WarshaRoom.ok) return;
  const w = worlds.find(x => x.id === id);
  if (!w) return;
  selected = w;
  w.el.classList.add('on');
  const p = w.planet.getWorldPosition(new THREE.Vector3());
  const to = p.clone().add(new THREE.Vector3(0, 1.2, 6.4));
  camTween = { from: camera.position.clone(), to, lookFrom: camera.position.clone().add(new THREE.Vector3(0, 0, -10)), lookTo: p.clone(), t: 0 };
  setTimeout(() => { if (layer) layer.style.opacity = '0'; }, 1000);
  setTimeout(() => window.Warsha && window.Warsha.onSection(id), 1100);
}

export function reset() {
  if (!selected || !window.WarshaRoom || !window.WarshaRoom.ok) return;
  selected = null;
  if (layer) layer.style.opacity = '1';
  worlds.forEach(w => w.el.classList.remove('on'));
  camTween = { from: camera.position.clone(), to: new THREE.Vector3(0, PORT0 ? 7 : CAM_Y, PORT0 ? 34 : CAM_R), lookFrom: camera.position.clone(), lookTo: new THREE.Vector3(0, 0, 0), t: 0 };
  setTimeout(() => window.Warsha && window.Warsha.onBack(), 60);
}

export function setCounts(map) {
  if (!map) return;
  worlds.forEach(w => {
    if (map[w.id] == null) return;
    const cnt = w.el.querySelector('.cnt');
    if (cnt) cnt.textContent = map[w.id] + ' أداة';
  });
}

export function enter(fast) {
  if (!window.WarshaRoom || !window.WarshaRoom.ok) return;   // المشهد مش مبني — الوضع البسيط شغال
  holoFrozen = false;
  clearTimeout(enter._frz);
  enter._frz = setTimeout(() => { holoFrozen = true; if (layer) layer.style.transform = 'none'; }, fast ? 700 : 3200);
  intro = true;
  introT0 = performance.now() / 1000;
  revealAll = !!fast;
  revealStart = fast ? 0 : 1.02;
  worlds.forEach(w => { w.spawned = false; w.el.classList.remove('spawn'); });
  if (fast) {
    warp = 1.75; flashT = 1;
    camera.position.set(0, PORT0 ? 8 : CAM_Y, CAM_R);
    camera.lookAt(0, 0, 0);
    if (layer) layer.style.opacity = '1';
    return;
  }
  warp = 0.0001; flashT = 0;
  camera.position.set(0, 2, PORT0 ? 132 : 128);
  camera.fov = 84; camera.updateProjectionMatrix();
  if (layer) layer.style.opacity = '0';
  if (appEl) appEl.classList.add('warping');
  camTween = { from: new THREE.Vector3(0, 2, PORT0 ? 132 : 128), to: new THREE.Vector3(0, PORT0 ? 8 : CAM_Y, CAM_R), lookFrom: new THREE.Vector3(0, 2, 0), lookTo: new THREE.Vector3(0, 0, 0), t: 0 };
}

const tmp = new THREE.Vector3();
let lastFrameAt = 0;
const FRAME_MS = LITE ? 1000 / 20 : 0;
function animate() {
  requestAnimationFrame(animate);
  const nowMs = performance.now();
  if (FRAME_MS && nowMs - lastFrameAt < FRAME_MS) return;
  lastFrameAt = nowMs;
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = clock.elapsedTime;

  /* انطلاق بسرعة الضوء: أول ثانية */
  const it = intro ? (performance.now() / 1000 - introT0) : 99;
  if (!revealAll && intro && it < 1.02) {
    warp = it;
    const sp = 90 + it * 430;
    const arr = starGeo.attributes.position.array;
    for (let i = 0; i < starN; i++) {
      let z = arr[i * 6 + 2] + sp * dt;
      if (z > 40) z = -260;
      arr[i * 6 + 2] = z;
      arr[i * 6 + 5] = z + Math.min(26, sp * 0.16);
    }
    starGeo.attributes.position.needsUpdate = true;
    stars.material.opacity = 1;
  } else if (!revealAll && intro && it >= 1.02) {
    if (flashT === 0) { flashT = 1; if (flashEl) { flashEl.style.opacity = '1'; setTimeout(() => { flashEl.style.opacity = '0'; }, 140); } }
    const arr = starGeo.attributes.position.array;
    for (let i = 0; i < starN; i++) arr[i * 6 + 5] = arr[i * 6 + 2] + 0.2;
    starGeo.attributes.position.needsUpdate = true;
    stars.material.opacity = 0.34;
  }

  /* انقباض مجال الرؤية = إحساس الاندفاع */
  if (intro && !revealAll && it < 1.6) {
    const f = Math.max(0, 1 - it / 1.02);
    const nf = 58 + 26 * f;
    if (Math.abs(camera.fov - nf) > 0.05) { camera.fov = nf; camera.updateProjectionMatrix(); }
  }

  nebulas.forEach((n, i) => { n.material.opacity = 0.8 + 0.16 * Math.sin(t * 0.25 + i); n.material.rotation += 0.0004; });

  sun.rotation.y += dt * 0.08;
  sunGlow.scale.setScalar(GLOW + Math.sin(t * 1.4) * (PORT0 ? 0.7 : 1.2));
  belt.rotation.y += dt * 0.05;

  /* الكروت بتثبت بعد الدخول: أي عنصر محتاج دوسة مينفعش يفضل بيتحرك */
  const holosSettled = intro && !camTween && (t - introT0) > (revealAll ? 0.9 : 3.3);
  if (!holosSettled) worlds.forEach(w => {
    w.angle += dt * w.speed * 0.30;
    const _ca = Math.cos(w.angle), _sa = Math.sin(w.angle);
    const x = w.bx * _ca - w.bz * _sa, z = w.bx * _sa + w.bz * _ca;
    const yPos = w.by;
    const want = new THREE.Vector3(x, yPos, z);
    if (hovered === w) want.add(camera.position.clone().sub(want).normalize().multiplyScalar(3.4));
    w.group.position.lerp(want, 0.1);
    const wantS = hovered === w ? 1.45 : 1;
    w.planet.scale.setScalar(w.planet.scale.x + (wantS - w.planet.scale.x) * 0.12);
    w.planet.rotation.y += dt * 0.5;
    {
      /* شبكة هولوجرامات مرتبة: عمودين على الموبايل، ٥ أعمدة على الديسكتوب — مفيش تراكب */
      const W0 = canvas.clientWidth, H0 = canvas.clientHeight;
      const _P2 = PORTRAIT();
      const cols = _P2 ? 2 : 5;
      const rows = Math.ceil(worlds.length / cols);
      const top = _P2 ? 60 : 104;
      const cellW = W0 / cols;
      const cellH = Math.max(46, (H0 - top - (_P2 ? 105 : 112)) / rows);
      const idx = worlds.indexOf(w);
      const col = cols - 1 - (idx % cols);
      const gx = cellW * col + cellW / 2;
      const gy = top + Math.floor(idx / cols) * cellH + cellH / 2;
      const sc2 = _P2 ? 0.55 : 0.62;
      const isNear = w.el.classList.contains('near') || w.el.classList.contains('on');
      const fl = Math.sin(t * 0.9 + idx * 1.7) * 5;                 // عوم بطيء
      const ry = Math.sin(t * 0.55 + idx * 1.1) * 7;                // ميل في العمق
      const rx = Math.cos(t * 0.45 + idx * 0.9) * 4.5;
      const lift = isNear ? 46 : 0;
      /* تكوّن الكروت واحد ورا التاني */
      let rv = 1;
      if (intro && !revealAll) {
        rv = Math.max(0, Math.min(1, (it - (revealStart + idx * 0.035)) / 0.24));
        if (rv > 0 && !w.spawned) {
          w.spawned = true;
          w.el.classList.add('spawn');
          setTimeout(() => w.el.classList.remove('spawn'), 620);
        }
      }
      const ez = 1 - Math.pow(1 - rv, 3);
      w.el.style.transform =
        `translate3d(${gx.toFixed(1)}px, ${(gy + fl).toFixed(1)}px, 0) ` +
        `translate(-50%,-50%) perspective(1100px) ` +
        `rotateY(${ry.toFixed(2)}deg) rotateX(${rx.toFixed(2)}deg) translateZ(${lift}px) ` +
        `scale(${(sc2 * (isNear ? 1.10 : 1) * (0.35 + 0.65 * ez)).toFixed(3)})`;
      w.el.style.opacity = rv >= 0.995 ? '1' : rv.toFixed(2);
      w.el.style.zIndex = String(200 + idx + (isNear ? 100 : 0));
      w.planet.visible = false;
      return;
    }
    w.planet.visible = true;
    w.planet.getWorldPosition(tmp);
    const d = tmp.distanceTo(camera.position);
    const sc = Math.max(0.45, Math.min(1.0, (PORT0 ? 11 : 13) / Math.max(6, d)));
    const p = tmp.clone().project(camera);
    if (p.z > 1) { w.el.style.opacity = '0'; return; }
    const W = canvas.clientWidth, H = canvas.clientHeight;
    const sx = (p.x * 0.5 + 0.5) * W, sy = (-p.y * 0.5 + 0.5) * H;
    const yaw = ((sx / W) - 0.5) * -18;
    w.el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%,-50%) perspective(900px) rotateY(${yaw.toFixed(1)}deg) scale(${sc.toFixed(3)})`;
    w.el.style.opacity = w.el.classList.contains('near') || w.el.classList.contains('on') ? '1' : Math.max(0.35, Math.min(0.9, 1.2 - d / 70)).toFixed(2);
    w.el.style.zIndex = String(1000 - Math.round(d * 6));
  });

  /* حركة طبقة الكروت (أبطأ من النجوم = parallax) */
  if (layer && !holosSettled) {
    const ly = Math.sin(t * 0.23) * 1.6, lx = Math.sin(t * 0.31) * 1.1;
    layer.style.transform =
      `perspective(1400px) rotateY(${ly.toFixed(2)}deg) rotateX(${lx.toFixed(2)}deg) ` +
      `translateY(${(Math.sin(t * 0.4) * 3).toFixed(1)}px) scale(${(1 + Math.sin(t * 0.17) * 0.012).toFixed(4)})`;
    if (intro && !revealAll && !selected) layer.style.opacity = it < revealStart ? '0' : '1';
    if (appEl && appEl.classList.contains('warping') && (revealAll || it >= revealStart)) appEl.classList.remove('warping');
    if (hovered) layer.classList.add('has-hover'); else layer.classList.remove('has-hover');
  }

  /* اسم ورشة فوق الشمس */
  const _P = PORTRAIT();
  sun.visible = !_P; sunGlow.visible = !_P;
  if (coronaSprite) coronaSprite.visible = !_P;
  if (haloMesh) haloMesh.visible = !_P;
  if (titleEl) {
    const W = canvas.clientWidth, H = canvas.clientHeight;
    if (true) {
      titleEl.style.transform = `translate3d(${(W / 2).toFixed(1)}px, ${_P ? 34 : 46}px, 0) translate(-50%,-50%) scale(${_P ? .85 : 1})`;
      titleEl.style.opacity = selected ? '0' : '1';
    } else {
    const p = new THREE.Vector3(0, 8.2, 0).project(camera);
    if (p.z <= 1) {
      titleEl.style.transform = `translate3d(${((p.x * 0.5 + 0.5) * W).toFixed(1)}px, ${((-p.y * 0.5 + 0.5) * H).toFixed(1)}px, 0) translate(-50%,-50%)`;
      titleEl.style.opacity = selected ? '0' : '1';
    }
    }
  }

  /* شُهب */
  shooters.forEach(s => {
    s.t -= dt;
    if (s.t <= 0) {
      s.t = 4 + Math.random() * 7;
      s.sp.position.set(-70 + Math.random() * 40, s.y, s.z);
      s.sp.material.opacity = 1;
    }
    s.sp.position.x += s.speed * dt * 2.2;
    s.sp.material.opacity = Math.max(0, s.sp.material.opacity - dt * 0.55);
  });

  dust.rotation.y += dt * 0.02;

  if (camTween) {
    camTween.t = Math.min(1, camTween.t + dt * 0.8);
    const e = camTween.t < 0.5 ? 2 * camTween.t * camTween.t : 1 - Math.pow(-2 * camTween.t + 2, 2) / 2;
    camera.position.lerpVectors(camTween.from, camTween.to, e);
    camera.lookAt(new THREE.Vector3().lerpVectors(camTween.lookFrom, camTween.lookTo, e));
    if (camTween.t >= 1) camTween = null;
  } else if (intro && !selected) {
    const a = t * 0.075;
    const drift = Math.sin(t * 0.19) * 9;          // دفع ولف بطيء للكاميرا
    camera.position.set(Math.sin(a) * (CAM_R - 12 + drift), CAM_Y + Math.sin(t * 0.27) * 3.2, Math.cos(a) * (CAM_R - 12 + drift));
    camera.lookAt(0, 0, 0);
  }

  const dpr = LITE ? 1 : Math.min(devicePixelRatio || 1, 2);
  if (Math.abs(canvas.width - Math.round(canvas.clientWidth * dpr)) > 2 || Math.abs(canvas.height - Math.round(canvas.clientHeight * dpr)) > 2) resize();
  /* البلوم بيتفعّل بس على جهاز كويس — على الريندر البطئ بيعلّق الصفحة */
  if (USE_BLOOM) {
    if (!composer) {
      composer = new EffectComposer(renderer);
      composer.addPass(new RenderPass(scene, camera));
      composer.addPass(new UnrealBloomPass(new THREE.Vector2(canvas.clientWidth || 800, canvas.clientHeight || 500), 0.8, 0.7, 0.6));
      composer.setSize(canvas.clientWidth || 800, canvas.clientHeight || 500);
    }
    composer.render();
  } else {
    renderer.render(scene, camera);
  }
}

const NOGL = new URLSearchParams(location.search).get('nogl') === '1';
function safeBuild() {
  if (NOGL) return;
  try { build(); } catch (e) { console.warn('3D off', e); return; }
  window.WarshaRoom.ok = true;          // التطبيق بيعرف إن المشهد اشتغل فعلًا
  window.dispatchEvent(new Event('warsha:ready'));
}
window.WarshaRoom = { select, reset, enter, setCounts, build: safeBuild };
if (document.readyState !== 'loading') safeBuild(); else window.addEventListener('DOMContentLoaded', safeBuild);

/* تبديل الثيم على نفس المشهد — مفيش إعادة بناء ولا تحميل تاني */
function applyTheme() {
  P = palette();
  if (typeof scene === 'undefined' || !scene) return;
  if (scene.background && scene.background.set) scene.background.set(P.bg);
  if (scene.fog) { scene.fog.color.set(P.fog); scene.fog.density = P.fogD; }
  if (renderer) renderer.toneMappingExposure = P.exp;
  roomLights.forEach((l, i) => {
    if (i === 0) { l.color.set(P.amb); l.intensity = P.ambI; }
    else if (i === 1) { l.color.set(P.key); l.intensity = P.keyI; }
    else if (i === 2) { l.color.set(P.rimA); l.intensity = P.rimAI; }
    else { l.color.set(P.rimB); l.intensity = P.rimBI; }
  });
  if (stars) { stars.material.color.set(P.star); stars.material.opacity = P.starO; stars.material.blending = P.blend; stars.material.needsUpdate = true; }
  nebulas.forEach(sp => {
    sp.visible = !P.light;
    sp.material.opacity = P.nebO;
    sp.material.blending = P.blend;
    if (!P.light) sp.material.color.set('#D8D8D8');
    sp.material.needsUpdate = true;
  });
  if (sun) sun.material.color.set(P.sun);
  if (sunGlow) { sunGlow.visible = !P.light; sunGlow.material.opacity = P.glowO; sunGlow.material.blending = P.blend; sunGlow.material.needsUpdate = true; }
  if (coronaSprite) { coronaSprite.visible = !P.light; coronaSprite.material.opacity = P.coronaO; coronaSprite.material.blending = P.blend; coronaSprite.material.needsUpdate = true; }
  if (haloMesh) { haloMesh.visible = !P.light; haloMesh.material.color.set(P.halo); haloMesh.material.opacity = P.haloO; haloMesh.material.blending = P.blend; haloMesh.material.needsUpdate = true; }
  worlds.forEach(w => {
    if (w.planet) {
      w.planet.material.color.set(P.light ? '#9A9A9A' : '#D2D2D2');
      w.planet.material.emissive.copy(new THREE.Color(P.light ? '#4A4A4A' : '#6A6A6A')).multiplyScalar(P.emi);
      w.planet.material.needsUpdate = true;
      w.planet.children.forEach(ch => {
        if (ch.material && ch.isSprite) { ch.visible = !P.light; ch.material.opacity = P.pglowO; ch.material.blending = P.blend; ch.material.needsUpdate = true; }
        else if (ch.material && ch.geometry && ch.geometry.type === 'TorusGeometry') { ch.material.opacity = P.ringO; ch.material.blending = P.blend; ch.material.needsUpdate = true; }
      });
    }
  });
  if (belt) { belt.material.color.set(P.rock); belt.material.emissive.set(P.rockEmi); belt.material.needsUpdate = true; }
  if (dust) { dust.material.color.set(P.dust); dust.material.opacity = P.dustO; dust.material.blending = P.blend; dust.material.needsUpdate = true; }
}
window.__roomApplyTheme = applyTheme;
window.addEventListener('warsha:theme', () => { try { applyTheme(); } catch (e) { if (window.__warshaErr) window.__warshaErr('THEME-ROOM: ' + e.message); } });
