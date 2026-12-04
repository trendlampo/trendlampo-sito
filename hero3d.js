// Trend Lampo – apertura 3D della home (stile grafico 2.0 degli Short)
// Fulmine 3D che arriva verso lo schermo, monete e fulmini che fluttuano, luci sfocate (bokeh).
// Se il WebGL non c'è, resta il fulmine disegnato in SVG.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const hero = document.querySelector('.hero');
const stage = hero && hero.querySelector('.stage');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

function webglOk() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); }
  catch (e) { return false; }
}

if (hero && stage && webglOk()) start();

function start() {
  const canvas = document.createElement('canvas');
  canvas.className = 'h3d';
  canvas.setAttribute('aria-hidden', 'true');
  hero.prepend(canvas);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 200);
  camera.position.set(0, 0, 30);

  // luci: chiave dall'alto a destra, controluce, e una luce DAVANTI per l'oggetto che si avvicina
  scene.add(new THREE.HemisphereLight(0xffffff, 0x6b5a00, 0.9));
  const key = new THREE.DirectionalLight(0xffffff, 2.4); key.position.set(8, 12, 10); scene.add(key);
  const rim = new THREE.DirectionalLight(0xfff2b0, 2.0); rim.position.set(-10, 4, -8); scene.add(rim);
  const front = new THREE.PointLight(0xffffff, 60, 40, 1.6); front.position.set(0, 1, 16); scene.add(front);

  // ---- fulmine 3D (stessa forma del logo) ----
  const pts = [[118, 8], [52, 112], [96, 112], [80, 192], [152, 80], [106, 80], [118, 8]];
  const shape = new THREE.Shape();
  pts.forEach(([x, y], i) => { const X = (x - 102) / 18, Y = (100 - y) / 18; i ? shape.lineTo(X, Y) : shape.moveTo(X, Y); });
  const boltGeo = new THREE.ExtrudeGeometry(shape, { depth: 1.1, bevelEnabled: true, bevelThickness: 0.28, bevelSize: 0.22, bevelSegments: 4 });
  boltGeo.center();
  const black = new THREE.MeshPhysicalMaterial({ color: 0x050505, metalness: 0.0, roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.05 });
  const gold = new THREE.MeshPhysicalMaterial({ color: 0xffc800, metalness: 1.0, roughness: 0.3, clearcoat: 0.4, emissive: 0x4a3400, emissiveIntensity: 0.6 });
  const white = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0.0, roughness: 0.35, clearcoat: 0.8 });

  const boltGroup = new THREE.Group();
  boltGroup.add(new THREE.Mesh(boltGeo, black));
  scene.add(boltGroup);

  // ---- oggetti che fluttuano: monete, piccoli fulmini, sfere ----
  const coinGeo = new THREE.CylinderGeometry(1, 1, 0.22, 48);
  coinGeo.rotateX(Math.PI / 2);
  const rimGeo = new THREE.TorusGeometry(0.86, 0.06, 10, 48);
  const smallBoltGeo = boltGeo.clone(); smallBoltGeo.scale(0.32, 0.32, 0.32);
  const sphereGeo = new THREE.SphereGeometry(0.5, 32, 16);

  const floaters = [];
  // posizioni in proporzione al riquadro del telefono (x: -1 bordo sinistro, +1 destro; y: -1 basso, +1 alto)
  const recipe = [
    ['coin', [-0.7, 0.86, 2.5], 0.9, 1.0],
    ['coin', [0.95, -0.62, 3.5], 0.75, 1.3],
    ['coin', [1.05, 0.86, -3.0], 1.05, 0.8],
    ['bolt', [-0.72, -0.5, 1.0], 1.0, 1.1],
    ['bolt', [0.55, 0.98, 1.5], 0.8, 0.9],
    ['sphere', [-0.55, -0.98, 3.0], 0.7, 1.2],
    ['sphere', [1.15, 0.12, -1.0], 0.55, 1.0],
    ['coin', [-0.78, 0.3, -5.0], 0.95, 0.7]
  ];
  recipe.forEach(([type, p, s, sp], i) => {
    let m;
    if (type === 'coin') {
      m = new THREE.Group();
      m.add(new THREE.Mesh(coinGeo, gold));
      const r1 = new THREE.Mesh(rimGeo, black); r1.position.z = 0.12; m.add(r1);
      const r2 = r1.clone(); r2.position.z = -0.12; m.add(r2);
      const b = new THREE.Mesh(smallBoltGeo, black); b.scale.set(0.9, 0.9, 0.25); b.position.z = 0.12; m.add(b);
    } else if (type === 'bolt') {
      m = new THREE.Mesh(smallBoltGeo, i % 2 ? white : black);
    } else {
      m = new THREE.Mesh(sphereGeo, i % 2 ? white : black);
    }
    m.userData = { type, base: new THREE.Vector3(...p), s, sp, ph: i * 1.7, delay: 0.5 + i * 0.09 };
    scene.add(m); floaters.push(m);
  });

  // ---- bokeh: luci sfocate che salgono piano ----
  const sprite = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d'); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.55, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const N = 46, pos = new Float32Array(N * 3), seed = [];
  for (let i = 0; i < N; i++) { seed.push([Math.random() * 40 - 20, Math.random() * 26 - 13, -18 + Math.random() * 22, 0.2 + Math.random() * 0.5]); }
  const bokehGeo = new THREE.BufferGeometry(); bokehGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const bokeh = new THREE.Points(bokehGeo, new THREE.PointsMaterial({ size: 1.6, map: sprite, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true }));
  scene.add(bokeh);

  // ---- posizione del telefono nel mondo 3D ----
  let visible = true, raf = 0;
  const anchor = new THREE.Vector3();
  let worldPerPx = 0.02, halfW = 4, halfH = 7, boltScale = 1, objScale = 1;
  function resize() {
    const w = hero.clientWidth, h = hero.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    const hr = hero.getBoundingClientRect(), sr = stage.getBoundingClientRect();
    const cx = (sr.left + sr.width / 2 - hr.left) / w * 2 - 1;
    const cy = -((sr.top + sr.height / 2 - hr.top) / h * 2 - 1);
    const visH = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
    worldPerPx = visH / h;
    anchor.set(cx * visH * camera.aspect / 2, cy * visH / 2, 0);
    // dimensione: il fulmine è grande circa come il telefono
    halfW = sr.width * worldPerPx / 2; halfH = sr.height * worldPerPx / 2;
    // il fulmine è alto circa quanto il telefono; gli oggetti piccoli si adattano
    boltScale = (sr.height * worldPerPx * 0.8) / 10.6;
    objScale = Math.min(1.1, Math.max(0.55, halfH / 7));
    if (!raf) render(lastT);
  }

  // ---- movimento con mouse / inclinazione del telefono ----
  let px = 0, py = 0, tx = 0, ty = 0;
  addEventListener('pointermove', e => { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; }, { passive: true });

  const easeOutBack = x => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
  const easeOut = x => 1 - Math.pow(1 - x, 3);
  const clamp01 = x => Math.max(0, Math.min(1, x));

  const flash = document.createElement('div'); flash.className = 'h3d-flash'; hero.appendChild(flash);
  let flashed = false;

  let lastT = 0, t0 = null;
  function render(t) {
    lastT = t;
    if (t0 === null && t > 0) t0 = t;
    const s = reduce ? 10 : Math.max(0, t - (t0 || 0)) / 1000;
    px += (tx - px) * 0.05; py += (ty - py) * 0.05;
    camera.position.x = px * 1.2; camera.position.y = -py * 0.8;
    camera.lookAt(camera.position.x * 0.6, camera.position.y * 0.6, 0);
    // compensa la prospettiva: un oggetto lontano resta allineato al telefono sullo schermo
    const depth = z => (camera.position.z - z) / camera.position.z;

    // ingresso del fulmine: arriva da lontano, supera la posizione e torna (come la pallina dello Short)
    const a = clamp01((s - 0.15) / 1.25);
    const e = easeOutBack(a);
    const bz = -64 + 60 * e;
    boltGroup.position.set((anchor.x - halfW * 0.28) * depth(bz), (anchor.y - halfH * 0.1) * depth(bz), bz);
    boltGroup.scale.setScalar(boltScale);
    boltGroup.rotation.set(0.12 + Math.sin(s * 0.7) * 0.05, -0.3 + (1 - easeOut(a)) * 5.2 + Math.sin(s * 0.5) * 0.14, -0.06);
    if (!flashed && a > 0.62) { flashed = true; if (!reduce) flash.classList.add('on'); }

    floaters.forEach(f => {
      const u = f.userData;
      const b = easeOutBack(clamp01((s - u.delay) / 0.9));
      const fz = u.base.z - (1 - b) * 30;
      f.position.set(
        (anchor.x + u.base.x * halfW) * depth(fz) + Math.sin(s * 0.6 * u.sp + u.ph) * 0.3,
        (anchor.y + u.base.y * halfH) * depth(fz) + Math.cos(s * 0.8 * u.sp + u.ph) * 0.4,
        fz
      );
      f.rotation.x = s * 0.5 * u.sp + u.ph;
      f.rotation.y = s * 0.9 * u.sp + u.ph;
      f.scale.setScalar(u.s * objScale * (u.type === 'bolt' ? 1.6 : 1));
      f.visible = b > 0.01;
    });

    for (let i = 0; i < N; i++) {
      const [x, y, z, v] = seed[i];
      pos[i * 3] = x + Math.sin(s * 0.3 + i) * 0.6;
      pos[i * 3 + 1] = ((y + s * v + 13) % 26) - 13;
      pos[i * 3 + 2] = z;
    }
    bokehGeo.attributes.position.needsUpdate = true;

    renderer.render(scene, camera);
  }

  // il disegno gira solo quando la parte alta è visibile e la scheda è aperta
  const loop = t => { render(t); raf = requestAnimationFrame(loop); };
  const play = () => { if (!raf && visible && !document.hidden && !reduce) raf = requestAnimationFrame(loop); };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; visible ? play() : stop(); }).observe(hero);
  document.addEventListener('visibilitychange', () => document.hidden ? stop() : play());
  new ResizeObserver(resize).observe(hero);

  resize();
  hero.classList.add('is3d');
  if (reduce) render(10000); else play();
}
