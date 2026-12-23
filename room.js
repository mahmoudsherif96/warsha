/* ورشة — الأوضة ثلاثية الأبعاد */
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
let renderer, scene, camera, light, target, plaques = [], raycaster, pointer = new THREE.Vector2(-10, -10);
let hovered = null, selected = null, clock, introT = 0, intro = false, camTween = null;
const tmpV = new THREE.Vector3();

function labelTexture(s) {
  const W = 512, H = 340, c = document.createElement('canvas');
  c.width = W; c.height = H;
  const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#20242e'); g.addColorStop(0.55, '#12151c'); g.addColorStop(1, '#0a0c11');
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  // brass edge
  const e = x.createLinearGradient(0, 0, W, H);
  e.addColorStop(0, 'rgba(201,162,92,.75)'); e.addColorStop(.5, 'rgba(201,162,92,.15)'); e.addColorStop(1, 'rgba(201,162,92,.6)');
  x.strokeStyle = e; x.lineWidth = 3; x.strokeRect(6, 6, W - 12, H - 12);
  // top hanger
  x.fillStyle = 'rgba(201,162,92,.55)'; x.fillRect(W / 2 - 34, 16, 68, 4);
  // icon
  x.fillStyle = 'rgba(242,223,180,.9)'; x.font = '600 40px Tajawal, system-ui, sans-serif';
  x.textAlign = 'center'; x.fillText(s.ico, W / 2, 100);
  // title
  x.fillStyle = '#f2eee4'; x.font = '800 58px Tajawal, system-ui, sans-serif';
  x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText(s.ar, W / 2, 190);
  // count
  x.fillStyle = 'rgba(201,162,92,.95)'; x.font = '600 34px Tajawal, system-ui, sans-serif';
  x.fillText(s.n + ' أداة', W / 2, 262);
  const t = new THREE.CanvasTexture(c);
  t.anisotropy = 4; t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function build() {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.22;

  scene = new THREE.Scene();
  scene.add(new THREE.AmbientLight('#8ea0c4', 0.55));
  scene.add(new THREE.HemisphereLight('#a8bde0', '#241a10', 0.75));
  scene.background = new THREE.Color('#05060a');
  scene.fog = new THREE.Fog('#05060a', 8, 22);

  camera = new THREE.PerspectiveCamera(48, 1, 0.1, 60);
  camera.position.set(0, 1.8, 11);
  camera.lookAt(0, 1.6, 0);

  // wall + floor
  const wallMat = new THREE.MeshStandardMaterial({ color: '#0b0d13', roughness: 0.92, metalness: 0.15 });
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(30, 16), wallMat);
  wall.position.set(0, 2, -0.35);
  scene.add(wall);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 16),
    new THREE.MeshStandardMaterial({ color: '#080a0f', roughness: 0.55, metalness: 0.5 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, -0.6, 3);
  scene.add(floor);

  // lights
  scene.add(new THREE.AmbientLight('#33405a', 0.85));
  const rim = new THREE.DirectionalLight('#7f9ec4', 0.35);
  rim.position.set(-5, 6, 6);
  scene.add(rim);
  const fill = new THREE.PointLight('#ffcf96', 18, 18, 2);
  fill.position.set(0, 2.4, 5.2);
  scene.add(fill);

  light = new THREE.SpotLight('#ffd9a0', 70, 26, 0.5, 0.7, 1.5);
  light.position.set(0, 5.2, 4.6);
  scene.add(light);
  target = new THREE.Object3D();
  target.position.set(0, 2, 0);
  scene.add(target);
  light.target = target;

  // plaques
  const cols = [-2.75, 0, 2.75], rows = [2.75, 1.5, 0.25];
  SECTIONS.forEach((s, i) => {
    const geo = new THREE.BoxGeometry(2.3, 1.46, 0.09);
    const mat = new THREE.MeshStandardMaterial({
      map: labelTexture(s), color: '#ffffff', metalness: 0.34, roughness: 0.52,
      emissive: new THREE.Color('#c9a25c'), emissiveIntensity: 0.0,
    });
    const m = new THREE.Mesh(geo, mat);
    const px = cols[i % 3], py = rows[Math.floor(i / 3)];
    m.position.set(px, py, 0);
    m.userData = { id: s.id, base: new THREE.Vector3(px, py, 0), s };
    scene.add(m);
    plaques.push(m);
  });

  raycaster = new THREE.Raycaster();
  clock = new THREE.Clock();

  // entrance: fade the light in
  light.intensity = 0;
  animate();

  window.addEventListener('resize', resize);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerdown', onMove);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointerleave', () => { pointer.set(-10, -10); });
  resize();
}

function resize() {
  const r = canvas.parentElement.getBoundingClientRect();
  renderer.setSize(r.width, r.height, false);
  camera.aspect = r.width / r.height;
  camera.updateProjectionMatrix();
}

function onMove(e) {
  const r = canvas.getBoundingClientRect();
  pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1;
  pointer.y = -((e.clientY - r.top) / r.height) * 2 + 1;
  if (!intro) return;
  raycaster.setFromCamera(pointer, camera);
  const hit = raycaster.intersectObjects(plaques)[0];
  if (hit && hit.object !== hovered) {
    if (hovered) hovered.userData.hover = false;
    hovered = hit.object;
    hovered.userData.hover = true;
    canvas.style.cursor = 'pointer';
  } else if (!hit && hovered) {
    hovered.userData.hover = false; hovered = null; canvas.style.cursor = 'default';
  }
}

function onUp(e) {
  if (!intro || selected) return;
  if (hovered) select(hovered.userData.id);
}

export function select(id) {
  const m = plaques.find(p => p.userData.id === id);
  if (!m || selected) return;
  selected = m;
  plaques.forEach(p => { if (p !== m) p.userData.recede = true; });
  const to = new THREE.Vector3(m.position.x * 0.55 - 1.05, m.position.y + 0.12, 6.2);
  camTween = { from: camera.position.clone(), to, lookFrom: new THREE.Vector3(0, 1.6, 0), lookTo: m.position.clone(), t: 0 };
  setTimeout(() => window.Warsha && window.Warsha.onSection(id), 950);
}

export function reset() {
  if (!selected) return;
  selected = null;
  plaques.forEach(p => { p.userData.recede = false; });
  camTween = { from: camera.position.clone(), to: new THREE.Vector3(0, 1.8, 8.7), lookFrom: camera.position.clone().setZ(0), lookTo: new THREE.Vector3(0, 1.6, 0), t: 0 };
  setTimeout(() => window.Warsha && window.Warsha.onBack(), 60);
}

export function enter() {
  intro = true;
  camTween = { from: camera.position.clone(), to: new THREE.Vector3(0, 1.8, 8.7), lookFrom: new THREE.Vector3(0, 1.6, 0), lookTo: new THREE.Vector3(0, 1.6, 0), t: 0 };
}

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);

  // light follows pointer on the wall plane
  if (intro) {
    tmpV.set(pointer.x * 4.2, 1.6 + pointer.y * 2.2, 0);
    target.position.lerp(tmpV, 1 - Math.pow(0.001, dt));
    light.intensity += (78 - light.intensity) * (1 - Math.pow(0.02, dt));
    light.position.x += (target.position.x * 0.55 - light.position.x) * (1 - Math.pow(0.05, dt));
  }

  // camera tween
  if (camTween) {
    camTween.t = Math.min(1, camTween.t + dt * 1.35);
    const e = camTween.t < 0.5 ? 2 * camTween.t * camTween.t : 1 - Math.pow(-2 * camTween.t + 2, 2) / 2;
    camera.position.lerpVectors(camTween.from, camTween.to, e);
    const look = new THREE.Vector3().lerpVectors(camTween.lookFrom, camTween.lookTo, e);
    camera.lookAt(look);
    if (camTween.t >= 1) camTween = null;
  }

  // plaques: hover glow, proximity glow, recede
  plaques.forEach(p => {
    const d = p.position.distanceTo(target.position);
    const near = Math.max(0, 1 - d / 3.4);
    let want = 0.16 + near * 0.26;
    if (p.userData.hover) want = 0.6;
    if (p === selected) want = 0.40;
    p.material.emissiveIntensity += (want - p.material.emissiveIntensity) * (1 - Math.pow(0.02, dt));
    const s = p.userData.hover || p === selected ? 1.02 : 1;
    p.scale.lerp(new THREE.Vector3(s, s, 1), 1 - Math.pow(0.01, dt));
    const zWant = p === selected ? 0.42 : (p.userData.recede ? -0.75 : 0);
    p.position.z += (zWant - p.position.z) * (1 - Math.pow(0.02, dt));
    const yWant = p === selected ? p.userData.base.y : p.userData.base.y + (p.userData.recede ? -0.05 : 0);
    p.position.y += (yWant - p.position.y) * (1 - Math.pow(0.05, dt));
  });

  renderer.render(scene, camera);
}

build();
if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(() => {
    plaques.forEach(p => { p.material.map.dispose(); p.material.map = labelTexture(p.userData.s); p.material.needsUpdate = true; });
  });
}
window.WarshaRoom = { select, reset, enter };
