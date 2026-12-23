/* ورشة — مجرة: انطلاق بسرعة الضوء، شمس مركزية، عوالم بتدور، هولوجرامات HTML */
import * as THREE from 'three';

const SECTIONS = [
  { id: 'image-gen', ar: 'توليد صور', n: 90, ico: '✦', col: '#7fe3ff' },
  { id: 'video-gen', ar: 'توليد فيديو', n: 63, ico: '▶', col: '#ffb86b' },
  { id: 'video-edit', ar: 'مونتاج', n: 94, ico: '✂', col: '#c9a25c' },
  { id: 'image-edit', ar: 'تعديل صور', n: 105, ico: '◐', col: '#9b8cff' },
  { id: 'upscale', ar: 'رفع جودة', n: 10, ico: '⤢', col: '#6bffd2' },
  { id: 'audio', ar: 'صوت', n: 127, ico: '♪', col: '#ff9de0' },
  { id: 'design', ar: 'تصميم', n: 411, ico: '◈', col: '#ffd166' },
  { id: 'animation', ar: 'أنيميشن', n: 59, ico: '◉', col: '#8affc1' },
  { id: 'stock', ar: 'مكتبات مجانية', n: 41, ico: '▦', col: '#a8d8ff' },
];

const canvas = document.getElementById('room3d');
const layer = document.getElementById('holoLayer');
const beamEl = document.getElementById('beam');
let renderer, scene, camera, clock, raycaster;
let stars, starGeo, starPos, starN = 1600;
let sun, sunGlow, worlds = [], holos = [], dust, dustPos, nebulas = [], shooters = [], belt;
let intro = false, warp = 0, camTween = null, hovered = null, selected = null, titleEl;
const pointer = new THREE.Vector2(0, 0);
const clockStart = () => performance.now() / 1000;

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
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;

  scene = new THREE.Scene();
  scene.background = new THREE.Color('#02030a');
  scene.fog = new THREE.FogExp2('#04061a', 0.006);

  camera = new THREE.PerspectiveCamera(58, 1, 0.1, 600);
  camera.position.set(0, 3, 58);
  camera.lookAt(0, 0, 0);

  scene.add(new THREE.AmbientLight('#7f9cd8', 0.85));
  const key = new THREE.PointLight('#ffe1a8', 220, 90, 2); key.position.set(0, 0, 0); scene.add(key);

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
  stars = new THREE.LineSegments(starGeo, new THREE.LineBasicMaterial({ color: '#cfe9ff', transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending }));
  scene.add(stars);

  /* ---------- سديم ملوّن ---------- */
  const nebs = [
    ['rgba(150,90,255,.55)', 'rgba(80,40,160,.18)', 130, -70, -150],
    ['rgba(80,220,255,.45)', 'rgba(20,90,150,.16)', 110, 80, -120],
    ['rgba(255,200,120,.40)', 'rgba(150,90,30,.14)', 95, -40, -190],
    ['rgba(255,120,220,.32)', 'rgba(120,30,90,.12)', 80, 60, -60],
  ];
  nebs.forEach(([a, b, s, x, z]) => {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: radialTex(a, b), transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false }));
    sp.scale.set(s, s, 1); sp.position.set(x, (Math.random() - 0.5) * 40, z);
    scene.add(sp); nebulas.push(sp);
  });

  /* ---------- الشمس ---------- */
  sun = new THREE.Mesh(new THREE.SphereGeometry(2.6, 48, 48), new THREE.MeshBasicMaterial({ color: '#fff2c4' }));
  scene.add(sun);
  sunGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: radialTex('rgba(255,235,180,.95)', 'rgba(255,170,60,.35)'), transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false }));
  sunGlow.scale.set(22, 22, 1); scene.add(sunGlow);

  /* ---------- عوالم الأقسام ---------- */
  SECTIONS.forEach((s, i) => {
    const radius = 7.5 + i * 2.35;
    const tilt = (i % 2 ? 1 : -1) * (0.18 + (i % 3) * 0.1);
    const g = new THREE.Group(); scene.add(g);
    const size = 0.75 + (i % 3) * 0.22;
    const planet = new THREE.Mesh(
      new THREE.SphereGeometry(size, 32, 32),
      new THREE.MeshStandardMaterial({ color: s.col, emissive: new THREE.Color(s.col).multiplyScalar(0.45), roughness: 0.55, metalness: 0.25 })
    );
    planet.userData = { id: s.id };
    g.add(planet);
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: radialTex('rgba(255,255,255,.8)', s.col.replace(')', ',.35)').replace('#', 'rgba(').length > 4 ? 'rgba(120,200,255,.3)' : 'rgba(120,200,255,.3)'), transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }));
    glow.scale.set(size * 6, size * 6, 1); planet.add(glow);
    // حلقة لكل تالت عالم
    if (i % 3 === 0) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(size * 1.7, size * 0.06, 8, 64), new THREE.MeshBasicMaterial({ color: s.col, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending }));
      ring.rotation.x = Math.PI / 2.2; planet.add(ring);
    }
    const el = document.createElement('div');
    el.className = 'holo';
    el.innerHTML = `<span class="cnr tl"></span><span class="cnr br"></span><span class="ico">${s.ico}</span><span class="ttl">${s.ar}</span><span class="cnt">${s.n} أداة</span>`;
    el.addEventListener('click', (e) => { e.stopPropagation(); select(s.id); });
    el.addEventListener('mouseenter', () => { hovered = w; });
    layer.appendChild(el);
    const w = { id: s.id, group: g, planet, el, radius, tilt, angle: (i / SECTIONS.length) * Math.PI * 2, speed: 0.06 + (i % 4) * 0.012, size };
    worlds.push(w); holos.push(w);
  });

  /* ---------- حزام كويكبات ---------- */
  belt = new THREE.Group(); scene.add(belt);
  for (let i = 0; i < 260; i++) {
    const a = Math.random() * Math.PI * 2, r = 26 + Math.random() * 6;
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.12 + Math.random() * 0.22, 0), new THREE.MeshStandardMaterial({ color: '#8a7f6a', roughness: 0.9 }));
    m.position.set(Math.cos(a) * r, (Math.random() - 0.5) * 1.6, Math.sin(a) * r);
    belt.add(m);
  }

  /* ---------- غبار ---------- */
  const N = 1200;
  dustPos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const a = Math.random() * Math.PI * 2, r = 4 + Math.random() * 30;
    dustPos[i * 3] = Math.cos(a) * r; dustPos[i * 3 + 1] = (Math.random() - 0.5) * 16; dustPos[i * 3 + 2] = Math.sin(a) * r;
  }
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  dust = new THREE.Points(dg, new THREE.PointsMaterial({ color: '#bfe6ff', size: 0.09, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false }));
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
  const r = canvas.parentElement.getBoundingClientRect();
  if (!r.width || !r.height) return;
  renderer.setSize(r.width, r.height, false);
  camera.aspect = r.width / r.height;
  camera.updateProjectionMatrix();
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
  if (selected) return;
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
  if (!selected) return;
  selected = null;
  if (layer) layer.style.opacity = '1';
  worlds.forEach(w => w.el.classList.remove('on'));
  camTween = { from: camera.position.clone(), to: new THREE.Vector3(0, 6, 26), lookFrom: camera.position.clone(), lookTo: new THREE.Vector3(0, 0, 0), t: 0 };
  setTimeout(() => window.Warsha && window.Warsha.onBack(), 60);
}

export function enter() {
  intro = true; warp = 0.0001;
  camera.position.set(0, 2, 70);
  camTween = { from: new THREE.Vector3(0, 2, 70), to: new THREE.Vector3(0, 6, 26), lookFrom: new THREE.Vector3(0, 2, 0), lookTo: new THREE.Vector3(0, 0, 0), t: 0 };
}

const tmp = new THREE.Vector3();
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = clock.elapsedTime;

  /* انطلاق بسرعة الضوء لأول ~2.4 ثانية */
  if (warp > 0 && warp < 2.4) {
    warp += dt;
    const sp = 30 + warp * 90;
    const arr = starGeo.attributes.position.array;
    for (let i = 0; i < starN; i++) {
      let z = arr[i * 6 + 2] + sp * dt;
      if (z > 40) z = -260;
      arr[i * 6 + 2] = z;
      arr[i * 6 + 5] = z + Math.min(26, sp * 0.16);
    }
    starGeo.attributes.position.needsUpdate = true;
    stars.material.opacity = 0.95;
  } else if (warp >= 2.4) {
    const arr = starGeo.attributes.position.array;
    for (let i = 0; i < starN; i++) arr[i * 6 + 5] = arr[i * 6 + 2] + 0.35;
    starGeo.attributes.position.needsUpdate = true;
    stars.material.opacity = 0.55;
  }

  nebulas.forEach((n, i) => { n.material.opacity = 0.55 + 0.2 * Math.sin(t * 0.25 + i); n.material.rotation += 0.0004; });

  sun.rotation.y += dt * 0.08;
  sunGlow.scale.setScalar(22 + Math.sin(t * 1.4) * 1.6);
  belt.rotation.y += dt * 0.05;

  worlds.forEach(w => {
    w.angle += dt * w.speed;
    const x = Math.cos(w.angle) * w.radius, z = Math.sin(w.angle) * w.radius;
    w.group.position.set(x, Math.sin(w.angle * 1.7) * w.radius * w.tilt, z);
    w.planet.rotation.y += dt * 0.5;
    w.planet.getWorldPosition(tmp);
    const d = tmp.distanceTo(camera.position);
    const sc = Math.max(0.35, Math.min(1.05, 11 / Math.max(6, d)));
    const p = tmp.clone().project(camera);
    if (p.z > 1) { w.el.style.opacity = '0'; return; }
    const W = canvas.clientWidth, H = canvas.clientHeight;
    const sx = (p.x * 0.5 + 0.5) * W, sy = (-p.y * 0.5 + 0.5) * H;
    const yaw = ((sx / W) - 0.5) * -18;
    w.el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%,-50%) perspective(900px) rotateY(${yaw.toFixed(1)}deg) scale(${sc.toFixed(3)})`;
    w.el.style.opacity = w.el.classList.contains('near') || w.el.classList.contains('on') ? '1' : Math.max(0.35, Math.min(0.9, 1.2 - d / 70)).toFixed(2);
    w.el.style.zIndex = String(1000 - Math.round(d * 6));
  });

  /* اسم ورشة فوق الشمس */
  if (titleEl) {
    const p = new THREE.Vector3(0, 4.4, 0).project(camera);
    const W = canvas.clientWidth, H = canvas.clientHeight;
    if (p.z <= 1) {
      titleEl.style.transform = `translate3d(${((p.x * 0.5 + 0.5) * W).toFixed(1)}px, ${((-p.y * 0.5 + 0.5) * H).toFixed(1)}px, 0) translate(-50%,-50%)`;
      titleEl.style.opacity = selected ? '0' : '1';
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
    camTween.t = Math.min(1, camTween.t + dt * 0.55);
    const e = camTween.t < 0.5 ? 2 * camTween.t * camTween.t : 1 - Math.pow(-2 * camTween.t + 2, 2) / 2;
    camera.position.lerpVectors(camTween.from, camTween.to, e);
    camera.lookAt(new THREE.Vector3().lerpVectors(camTween.lookFrom, camTween.lookTo, e));
    if (camTween.t >= 1) camTween = null;
  } else if (intro && !selected) {
    const a = t * 0.06;
    camera.position.set(Math.sin(a) * 26, 6 + Math.sin(t * 0.22) * 2.2, Math.cos(a) * 26);
    camera.lookAt(0, 0, 0);
  }

  const dpr = Math.min(devicePixelRatio || 1, 2);
  if (Math.abs(canvas.width - Math.round(canvas.clientWidth * dpr)) > 2 || Math.abs(canvas.height - Math.round(canvas.clientHeight * dpr)) > 2) resize();
  renderer.render(scene, camera);
}

window.WarshaRoom = { select, reset, enter, build };
if (document.readyState !== 'loading') build(); else window.addEventListener('DOMContentLoaded', build);
