/* ورشة — قاعة مدارية: خلفية Three.js + هولوجرامات DOM */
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

const SPOTS = [
  [-4.9, 2.3, 8.0], [4.9, 1.6, 4.6], [-5.1, 0.8, 1.0], [5.0, 2.4, -2.6],
  [-5.0, 1.3, -6.4], [5.1, 0.7, -10.4], [-5.0, 2.2, -14.6], [5.0, 1.5, -19.0], [0, 1.9, -23.6],
];

const canvas = document.getElementById('room3d');
const layer = document.getElementById('holoLayer');
let renderer, scene, camera, clock, intro = false, camTween = null, dust, dustPos, neon = [];
const holos = [];
let selected = null;

function buildHolos() {
  if (!layer) return;
  layer.innerHTML = '';
  SECTIONS.forEach((s, i) => {
    const el = document.createElement('div');
    el.className = 'holo';
    el.dataset.id = s.id;
    el.innerHTML = `<span class="cnr tl"></span><span class="cnr br"></span>
      <span class="ico">${s.ico}</span><span class="ttl">${s.ar}</span><span class="cnt">${s.n} أداة</span>`;
    el.addEventListener('click', (e) => { e.stopPropagation(); select(s.id); });
    layer.appendChild(el);
    const [x, y, z] = SPOTS[i];
    holos.push({ el, id: s.id, base: new THREE.Vector3(x, y, z), ph: i * 1.7, recede: false });
  });
}

function build() {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  scene = new THREE.Scene();
  scene.background = new THREE.Color('#03040a');
  scene.fog = new THREE.Fog('#03040a', 16, 50);

  camera = new THREE.PerspectiveCamera(52, 1, 0.1, 140);
  camera.position.set(0, 2.4, 19);
  camera.lookAt(0, 1.6, -6);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(90, 140),
    new THREE.MeshStandardMaterial({ color: '#070a14', metalness: 0.96, roughness: 0.22 })
  );
  floor.rotation.x = -Math.PI / 2; floor.position.y = -1.6; scene.add(floor);
  scene.add(new THREE.AmbientLight('#6f8fd0', 0.7));
  scene.add(new THREE.HemisphereLight('#9ec8ff', '#0a0f1c', 0.9));

  const grid = new THREE.GridHelper(90, 60, '#1d3f66', '#122238');
  grid.position.y = -1.58; grid.material.transparent = true; grid.material.opacity = 0.55; scene.add(grid);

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

  buildHolos();
  clock = new THREE.Clock();
  animate();
  window.addEventListener('resize', resize);
  resize();
}

function resize() {
  const r = canvas.parentElement.getBoundingClientRect();
  if (!r.width || !r.height) return;
  renderer.setSize(r.width, r.height, false);
  camera.aspect = r.width / r.height;
  camera.updateProjectionMatrix();
}

const v3 = new THREE.Vector3();
function projectHolos(t) {
  const W = canvas.clientWidth, H = canvas.clientHeight;
  holos.forEach(h => {
    const bob = Math.sin(t * 0.8 + h.ph) * 0.10;
    const zOff = h.recede && selected !== h ? -3.2 : 0;
    v3.set(h.base.x, h.base.y + bob, h.base.z + zOff);
    const dist = v3.distanceTo(camera.position);
    const p = v3.clone().project(camera);
    if (p.z > 1) { h.el.style.opacity = '0'; return; }
    const sx = (p.x * 0.5 + 0.5) * W, sy = (-p.y * 0.5 + 0.5) * H;
    const sc = Math.max(0.42, Math.min(1.25, 13 / Math.max(4, dist)));
    const yaw = ((sx / W) - 0.5) * -16;
    const op = h.el.classList.contains('on') ? 1 : Math.max(0.28, Math.min(1, 1.25 - dist / 34)) * (h.recede && selected !== h ? 0.45 : 1);
    h.el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%,-50%) perspective(900px) rotateY(${yaw.toFixed(1)}deg) scale(${sc.toFixed(3)})`;
    h.el.style.opacity = op.toFixed(2);
    h.el.style.zIndex = String(1000 - Math.round(dist * 10));
  });
}

export function select(id) {
  if (selected) return;
  const h = holos.find(x => x.id === id);
  if (!h) return;
  selected = h;
  h.el.classList.add('on');
  holos.forEach(o => { if (o !== h) o.recede = true; });
  const dir = new THREE.Vector3().subVectors(camera.position, h.base).normalize();
  const to = h.base.clone().add(dir.multiplyScalar(7.2)).add(new THREE.Vector3(-1.4, 0, 0));
  camTween = { from: camera.position.clone(), to, lookFrom: new THREE.Vector3(0, 1.6, camera.position.z - 10), lookTo: h.base.clone(), t: 0 };
  setTimeout(() => { if (layer) layer.style.opacity = '0'; }, 900);
  setTimeout(() => window.Warsha && window.Warsha.onSection(id), 1050);
}

export function reset() {
  if (!selected) return;
  selected = null;
  if (layer) layer.style.opacity = '1';
  holos.forEach(h => { h.recede = false; h.el.classList.remove('on'); });
  camTween = { from: camera.position.clone(), to: new THREE.Vector3(0, 2.2, 15.5), lookFrom: camera.position.clone(), lookTo: new THREE.Vector3(0, 1.6, -4), t: 0 };
  setTimeout(() => window.Warsha && window.Warsha.onBack(), 60);
}

export function enter() {
  intro = true;
  camTween = { from: camera.position.clone(), to: new THREE.Vector3(0, 2.0, 13.2), lookFrom: new THREE.Vector3(0, 2.4, 0), lookTo: new THREE.Vector3(0, 1.6, -8), t: 0 };
}

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = clock.elapsedTime;

  if (dustPos) {
    for (let i = 0; i < dustPos.length; i += 3) {
      dustPos[i + 1] += dt * 0.14;
      if (dustPos[i + 1] > 10.5) dustPos[i + 1] = -1.4;
    }
    dust.geometry.attributes.position.needsUpdate = true;
  }
  neon.forEach((b, i) => { b.material.opacity = 0.6 + 0.35 * Math.sin(t * 1.6 + i); });

  if (camTween) {
    camTween.t = Math.min(1, camTween.t + dt * 1.05);
    const e = camTween.t < 0.5 ? 2 * camTween.t * camTween.t : 1 - Math.pow(-2 * camTween.t + 2, 2) / 2;
    camera.position.lerpVectors(camTween.from, camTween.to, e);
    camera.lookAt(new THREE.Vector3().lerpVectors(camTween.lookFrom, camTween.lookTo, e));
    if (camTween.t >= 1) camTween = null;
  }

  renderer.render(scene, camera);
  projectHolos(t);
}

window.WarshaRoom = { select, reset, enter, build };
if (document.readyState !== 'loading') build(); else window.addEventListener('DOMContentLoaded', build);
