/* ورشة — قاعة مدارية: هولوجرامات طايرة في الفراغ */
import * as THREE from 'three';

const SECTIONS = [
  { id: 'image-gen', ar: 'توليد صور', n: 90, ico: '✦' },
  { id: 'video-gen', ar: 'توليد فيديو', n: 63, ico: '▶' },
  { id: 'video-edit', ar: 'مونتاج', n: 94, ico: '✂' },
  { id: 'image-edit', ar: 'تعديل صور', n: 105, ico: '◐' },
  { id: 'upscale', ar: 'رفع جودة', n: 10, ico: '⤢' },
  { id: 'audio', ar: 'صوت', n: 127, ico: '♪' },
  { id: 'design', ar: 'تصميم', n: 411, ico: '◈' },
  { id: 'animation', ar: 'أنيميشن', n: 59, ico: '◉' },
  { id: 'stock', ar: 'مكتبات مجانية', n: 41, ico: '▦' },
];

const canvas = document.getElementById('room3d');
let renderer, scene, camera, plaques = [], raycaster, pointer = new THREE.Vector2(0, 0);
let hovered = null, selected = null, clock, intro = false, camTween = null, dust, dustPos, neon = [];
const tmpV = new THREE.Vector3();

/* ---------- هولوجرام ---------- */
function holoTexture(s) {
  const W = 640, H = 380, c = document.createElement('canvas');
  c.width = W; c.height = H;
  const x = c.getContext('2d');
  x.clearRect(0, 0, W, H);
  // لوح زجاجي
  const g = x.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, 'rgba(20,52,86,.55)');
  g.addColorStop(.5, 'rgba(9,22,40,.35)');
  g.addColorStop(1, 'rgba(28,70,104,.5)');
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  // إطار نيون
  x.strokeStyle = 'rgba(120,225,255,.95)'; x.lineWidth = 4; x.strokeRect(3, 3, W - 6, H - 6);
  x.strokeStyle = 'rgba(120,225,255,.28)'; x.lineWidth = 1;
  for (let i = 1; i < 5; i++) { x.beginPath(); x.moveTo(0, (H / 5) * i); x.lineTo(W, (H / 5) * i); x.stroke(); }
  // شرائح زاوية
  x.strokeStyle = 'rgba(201,162,92,.9)'; x.lineWidth = 6;
  [[0,0,1,1],[W,0,-1,1],[0,H,1,-1],[W,H,-1,-1]].forEach(([px,py,dx,dy]) => {
    x.beginPath(); x.moveTo(px + dx*46, py); x.lineTo(px, py); x.lineTo(px, py + dy*46); x.stroke();
  });
  x.textAlign = 'center'; x.textBaseline = 'middle';
  x.shadowColor = 'rgba(120,225,255,.95)'; x.shadowBlur = 26;
  x.fillStyle = '#eafaff'; x.font = '700 62px Tajawal, system-ui, sans-serif';
  x.fillText(s.ico, W / 2, 96);
  x.fillStyle = '#ffffff'; x.font = '800 74px Tajawal, system-ui, sans-serif';
  x.fillText(s.ar, W / 2, 200);
  x.shadowBlur = 16; x.shadowColor = 'rgba(201,162,92,.9)';
  x.fillStyle = '#f0d9a8'; x.font = '700 42px Tajawal, system-ui, sans-serif';
  x.fillText(s.n + ' أداة', W / 2, 292);
  const t = new THREE.CanvasTexture(c);
  t.anisotropy = 4; t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping; t.repeat.x = -1; t.offset.x = 1;
  return t;
}

function build() {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  scene = new THREE.Scene();
  scene.background = new THREE.Color('#03040a');
  scene.fog = new THREE.Fog('#03040a', 14, 46);
  scene.add(new THREE.AmbientLight('#6f8fd0', 0.7));
  scene.add(new THREE.HemisphereLight('#9ec8ff', '#0a0f1c', 0.9));

  camera = new THREE.PerspectiveCamera(52, 1, 0.1, 120);
  camera.position.set(0, 2.4, 19);

  // أرضية عاكسة
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(90, 140),
    new THREE.MeshStandardMaterial({ color: '#070a14', metalness: 0.96, roughness: 0.22 })
  );
  floor.rotation.x = -Math.PI / 2; floor.position.y = -1.6; scene.add(floor);

  // شبكة الأرضية
  const grid = new THREE.GridHelper(90, 60, '#1d3f66', '#122238');
  grid.position.y = -1.58; grid.material.transparent = true; grid.material.opacity = 0.55; scene.add(grid);

  // أعمدة نيون طولية
  for (let i = 0; i < 14; i++) {
    const side = i % 2 ? 1 : -1, z = 14 - Math.floor(i / 2) * 6;
    const bar = new THREE.Mesh(
      new THREE.BoxGeometry(0.09, 7.5, 0.09),
      new THREE.MeshBasicMaterial({ color: i % 4 < 2 ? '#57d8ff' : '#c9a25c', transparent: true, opacity: 0.85 })
    );
    bar.position.set(side * 6.4, 2.2, z); scene.add(bar); neon.push(bar);
    const pl = new THREE.PointLight(i % 4 < 2 ? '#3fb8e8' : '#e0b46a', 6, 14, 2);
    pl.position.set(side * 6.4, 2.4, z); scene.add(pl);
  }

  // جزيئات طايرة
  const N = 1400;
  dustPos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    dustPos[i * 3] = (Math.random() - 0.5) * 26;
    dustPos[i * 3 + 1] = Math.random() * 12 - 1.4;
    dustPos[i * 3 + 2] = 18 - Math.random() * 62;
  }
  const dg = new THREE.BufferGeometry();
  dg.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  dust = new THREE.Points(dg, new THREE.PointsMaterial({ color: '#9fe6ff', size: 0.045, transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false }));
  scene.add(dust);

  // الهولوجرامات في ممر
  const spots = [
    [-4.9, 2.3, 8.0], [4.9, 1.6, 4.6], [-5.1, 0.8, 1.0], [5.0, 2.4, -2.6],
    [-5.0, 1.3, -6.4], [5.1, 0.7, -10.4], [-5.0, 2.2, -14.6], [5.0, 1.5, -19.0], [0, 1.9, -23.6],
  ];
  SECTIONS.forEach((s, i) => {
    const [px, py, pz] = spots[i];
    const mat = new THREE.MeshBasicMaterial({
      map: holoTexture(s), transparent: true, opacity: 0.96,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2.55, 1.52), mat);
    m.position.set(px, py, pz);
    m.userData = { id: s.id, base: new THREE.Vector3(px, py, pz), s, ph: i * 1.7 };
    scene.add(m); plaques.push(m);
    // هالة خلفية
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(2.95, 1.92), new THREE.MeshBasicMaterial({
      color: '#4fc9ff', transparent: true, opacity: 0.06, blending: THREE.AdditiveBlending, depthWrite: false,
    }));
    halo.position.copy(m.position); halo.position.z -= 0.05;
    m.userData.halo = halo; scene.add(halo);
    const sc = document.createElement('canvas'); sc.width = 8; sc.height = 128;
    const sx = sc.getContext('2d');
    for (let y = 0; y < 128; y += 4) { sx.fillStyle = 'rgba(170,240,255,.5)'; sx.fillRect(0, y, 8, 1); }
    const st = new THREE.CanvasTexture(sc);
    st.wrapT = THREE.RepeatWrapping; st.repeat.set(1, 9);
    const scan = new THREE.Mesh(new THREE.PlaneGeometry(2.55, 1.52), new THREE.MeshBasicMaterial({
      map: st, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false,
    }));
    scan.position.copy(m.position); scan.position.z += 0.02;
    m.userData.scan = scan; scene.add(scan);
  });

  raycaster = new THREE.Raycaster();
  clock = new THREE.Clock();
  animate();
  window.addEventListener('resize', resize);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerdown', onMove);
  canvas.addEventListener('pointerup', onUp);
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
  const hit = raycaster.intersectObjects(plaques)[0];
  const obj = hit ? hit.object : null;
  if (obj !== hovered) {
    if (hovered) hovered.userData.hover = false;
    hovered = obj;
    if (hovered) hovered.userData.hover = true;
    canvas.style.cursor = hovered ? 'pointer' : 'default';
  }
}

function onUp() {
  if (!intro || selected) return;
  raycaster.setFromCamera(pointer, camera);
  const hit = raycaster.intersectObjects(plaques)[0];
  const id = hit ? hit.object.userData.id : (hovered && hovered.userData.id);
  if (id) select(id);
}

export function select(id) {
  const m = plaques.find(p => p.userData.id === id);
  if (!m || selected) return;
  selected = m;
  plaques.forEach(p => { if (p !== m) p.userData.recede = true; });
  const dir = new THREE.Vector3().subVectors(camera.position, m.position).normalize();
  const to = m.position.clone().add(dir.multiplyScalar(4.6)).add(new THREE.Vector3(-0.9, 0.05, 0));
  camTween = { from: camera.position.clone(), to, lookFrom: new THREE.Vector3(0, 1.6, camera.position.z - 10), lookTo: m.position.clone(), t: 0 };
  setTimeout(() => window.Warsha && window.Warsha.onSection(id), 1050);
}

export function reset() {
  if (!selected) return;
  selected = null;
  plaques.forEach(p => { p.userData.recede = false; });
  camTween = { from: camera.position.clone(), to: new THREE.Vector3(0, 2.2, 15.5), lookFrom: camera.position.clone(), lookTo: new THREE.Vector3(0, 1.6, 0), t: 0 };
  setTimeout(() => window.Warsha && window.Warsha.onBack(), 60);
}

export function enter() {
  intro = true;
  camTween = { from: camera.position.clone(), to: new THREE.Vector3(0, 1.9, 13.2), lookFrom: new THREE.Vector3(0, 2.6, 0), lookTo: new THREE.Vector3(0, 1.5, -6), t: 0 };
}

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = clock.elapsedTime;

  // جزيئات
  if (dustPos) {
    for (let i = 0; i < dustPos.length; i += 3) {
      dustPos[i + 1] += dt * 0.14;
      dustPos[i] += Math.sin(t * 0.3 + i) * dt * 0.05;
      if (dustPos[i + 1] > 10.5) dustPos[i + 1] = -1.4;
    }
    dust.geometry.attributes.position.needsUpdate = true;
  }
  neon.forEach((b, i) => { b.material.opacity = 0.6 + 0.35 * Math.sin(t * 1.6 + i); });

  if (camTween) {
    camTween.t = Math.min(1, camTween.t + dt * 1.1);
    const e = camTween.t < 0.5 ? 2 * camTween.t * camTween.t : 1 - Math.pow(-2 * camTween.t + 2, 2) / 2;
    camera.position.lerpVectors(camTween.from, camTween.to, e);
    camera.lookAt(new THREE.Vector3().lerpVectors(camTween.lookFrom, camTween.lookTo, e));
    if (camTween.t >= 1) camTween = null;
  } else if (intro && !selected) {
    // نظرة تتبع الماوس
    const lx = camera.position.x * 0.2 + pointer.x * 1.6;
    const ly = 1.5 + pointer.y * 1.1;
    camera.lookAt(lx, ly, camera.position.z - 8);
  }

  plaques.forEach(p => {
    const u = p.userData;
    const bob = Math.sin(t * 0.8 + u.ph) * 0.09;
    const d = p.position.distanceTo(camera.position);
    const near = Math.max(0, 1 - d / 9);
    let op = 0.72 + near * 0.28;
    let sc = 1 + near * 0.14;
    if (u.hover) { op = 1; sc = 1.2; }
    if (p === selected) { op = 1; sc = 1.1; }
    p.material.opacity += (op - p.material.opacity) * (1 - Math.pow(0.02, dt));
    p.scale.lerp(new THREE.Vector3(sc, sc, 1), 1 - Math.pow(0.02, dt));
    const zOff = p === selected ? 0 : (u.recede ? -1.6 : 0);
    p.position.z += ((u.base.z + zOff) - p.position.z) * (1 - Math.pow(0.03, dt));
    p.position.y += ((u.base.y + bob + (u.recede ? -0.25 : 0)) - p.position.y) * (1 - Math.pow(0.03, dt));
    if (p !== selected) {
      const yaw = Math.atan2(camera.position.x - p.position.x, camera.position.z - p.position.z);
      p.rotation.y += (yaw * 0.55 - p.rotation.y) * (1 - Math.pow(0.05, dt));
    } else p.rotation.y *= (1 - Math.min(1, dt * 4));
    if (u.scan) {
      u.scan.position.copy(p.position); u.scan.position.z += 0.02;
      u.scan.rotation.y = p.rotation.y; u.scan.scale.copy(p.scale);
      u.scan.material.map.offset.y -= dt * 0.12;
      u.scan.material.opacity = 0.10 + (u.hover ? 0.12 : 0);
    }
    if (u.halo) {
      u.halo.position.copy(p.position);
      u.halo.position.z -= 0.06;
      u.halo.rotation.y = p.rotation.y;
      u.halo.scale.copy(p.scale);
      u.halo.material.opacity = 0.05 + (u.hover ? 0.22 : 0) + near * 0.1;
    }
  });

  renderer.render(scene, camera);
}

window.WarshaRoom = { select, reset, enter, build };
if (document.readyState !== 'loading') build(); else window.addEventListener('DOMContentLoaded', build);
