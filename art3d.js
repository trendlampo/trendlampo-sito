// Trend Lampo – apertura 3D degli approfondimenti (stile grafico 2.0 degli Short)
// Uso nell'header: <div class="z3d" data-tema="auto|moneta|tennis" data-timbro="NIENTE DOMANDA" data-targa="2027" data-simbolo="€"></div>
// + importmap di three + <script type="module" src="/art3d.js"></script>
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const zone = document.querySelector('.z3d');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ok = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } })();

// ---------- utilità ----------
const clamp01 = x => Math.max(0, Math.min(1, x));
const easeOut = x => 1 - Math.pow(1 - x, 3);
const easeBack = x => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
const M = {
  black: () => new THREE.MeshPhysicalMaterial({ color: 0x060606, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.05 }),
  gold: () => new THREE.MeshPhysicalMaterial({ color: 0xffc800, metalness: 1, roughness: 0.3, clearcoat: 0.4, emissive: 0x4a3400, emissiveIntensity: 0.6 }),
  white: () => new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.35, clearcoat: 0.8 }),
  chrome: () => new THREE.MeshPhysicalMaterial({ color: 0xcfcfcf, metalness: 1, roughness: 0.18 })
};

// moneta con simbolo inciso sulle due facce
function coin(symbol, r = 1) {
  const face = canvasTex(256, 256, (g, w) => {
    const gr = g.createRadialGradient(w * .4, w * .35, 10, w / 2, w / 2, w / 2);
    gr.addColorStop(0, '#ffe36a'); gr.addColorStop(1, '#e0a800');
    g.fillStyle = gr; g.fillRect(0, 0, w, w);
    g.strokeStyle = '#7a5600'; g.lineWidth = 10; g.beginPath(); g.arc(w / 2, w / 2, w / 2 - 22, 0, 7); g.stroke();
    g.fillStyle = '#0b0b0b'; g.font = '900 italic 150px Montserrat, Arial Black, sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(symbol, w / 2, w / 2 + 8);
  });
  face.center.set(0.5, 0.5); face.rotation = -Math.PI / 2;
  const geo = new THREE.CylinderGeometry(r, r, r * 0.2, 64); geo.rotateX(Math.PI / 2);
  const faceMat = new THREE.MeshPhysicalMaterial({ map: face, metalness: 0.9, roughness: 0.32, clearcoat: 0.5, emissive: 0x3a2800, emissiveIntensity: 0.5 });
  const back = face.clone(); back.wrapS = THREE.RepeatWrapping; back.repeat.set(-1, 1); back.needsUpdate = true;
  const backMat = faceMat.clone(); backMat.map = back;
  const m = new THREE.Mesh(geo, [M.gold(), faceMat, backMat]);
  return m;
}

// ---------- temi ----------
const TEMI = {
  // AUTO: arriva da lontano, frena con un rimbalzo delle sospensioni, poi gira piano
  auto(opt) {
    const g = new THREE.Group(), car = new THREE.Group(); g.add(car);
    const body = new THREE.Mesh(new RoundedBoxGeometry(4.4, 0.95, 2.0, 5, 0.38), M.black()); body.position.y = 0.85; car.add(body);
    const glass = new THREE.MeshPhysicalMaterial({ color: 0x223040, metalness: 0.3, roughness: 0.05, clearcoat: 1 });
    const cab = new THREE.Mesh(new RoundedBoxGeometry(2.4, 0.85, 1.72, 5, 0.34), glass); cab.position.set(-0.25, 1.62, 0); car.add(cab);
    const stripe = new THREE.Mesh(new RoundedBoxGeometry(4.46, 0.16, 2.06, 2, 0.06), new THREE.MeshPhysicalMaterial({ color: 0xffd400, roughness: 0.4, clearcoat: 1 }));
    stripe.position.y = 0.92; car.add(stripe);
    const lightM = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff6c8, emissiveIntensity: 2.2 });
    const redM = new THREE.MeshStandardMaterial({ color: 0xff2a2a, emissive: 0xff1010, emissiveIntensity: 1.6 });
    [-0.62, 0.62].forEach(z => {
      const h = new THREE.Mesh(new RoundedBoxGeometry(0.12, 0.22, 0.5, 2, 0.05), lightM); h.position.set(2.2, 0.98, z); car.add(h);
      const t = new THREE.Mesh(new RoundedBoxGeometry(0.12, 0.2, 0.5, 2, 0.05), redM); t.position.set(-2.2, 0.98, z); car.add(t);
    });
    const plate = canvasTex(256, 64, (c, w, h) => {
      c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#1d4fd6'; c.fillRect(0, 0, 26, h); c.fillRect(w - 26, 0, 26, h);
      c.fillStyle = '#0b0b0b'; c.font = '900 44px Montserrat, Arial Black, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(opt.targa || 'TL 2027', w / 2, h / 2 + 2);
    });
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.28), new THREE.MeshStandardMaterial({ map: plate, roughness: 0.5 }));
    pl.position.set(2.215, 0.6, 0); pl.rotation.y = Math.PI / 2; car.add(pl);
    const wheels = [];
    const tyre = new THREE.CylinderGeometry(0.48, 0.48, 0.42, 32); tyre.rotateX(Math.PI / 2);
    const rimG = new THREE.CylinderGeometry(0.3, 0.3, 0.44, 24); rimG.rotateX(Math.PI / 2);
    const spokeG = new THREE.BoxGeometry(0.08, 0.5, 0.46);
    const tyreM = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.9 }), rimM = M.chrome();
    [[1.35, 0.95], [1.35, -0.95], [-1.35, 0.95], [-1.35, -0.95]].forEach(([x, z]) => {
      const w = new THREE.Group(); w.add(new THREE.Mesh(tyre, tyreM), new THREE.Mesh(rimG, rimM));
      for (let k = 0; k < 5; k++) { const sp = new THREE.Mesh(spokeG, tyreM); sp.rotation.z = k * Math.PI / 5; w.add(sp); } w.position.set(x, 0.48, z); g.add(w); wheels.push(w);
    });
    // ombra morbida sotto l'auto
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(6, 3.2), new THREE.MeshBasicMaterial({
      map: canvasTex(128, 64, (c, w, h) => { const gr = c.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); }),
      transparent: true, depthWrite: false }));
    sh.rotation.x = -Math.PI / 2; sh.position.y = 0.01; g.add(sh);
    g.position.y = -1.0;
    return {
      group: g, radius: 2.6,
      update(s, root) {
        const a = clamp01((s - 0.1) / 1.3), e = easeOut(a);
        root.position.x = (1 - e) * 16; root.position.z = -(1 - e) * 26;
        const drive = (1 - e) * 42; wheels.forEach(w => w.rotation.z = drive);
        const brake = clamp01((s - 1.25) / 0.8);
        car.rotation.z = Math.sin(brake * Math.PI * 2.2) * 0.07 * (1 - brake); // si inclina in frenata
        car.position.y = Math.sin(brake * Math.PI * 2) * 0.05 * (1 - brake);
        g.rotation.y = -0.55 + (1 - e) * 0.5 + Math.sin(s * 0.5) * 0.28 * clamp01(s - 1.6);
        g.rotation.x = 0.16;
      }
    };
  },

  // CARTELLO: segnale stradale di pericolo (triangolo rosso con !) che arriva di notte, con luci blu lampeggianti sullo sfondo
  cartello() {
    const g = new THREE.Group(), sign = new THREE.Group(); g.add(sign);
    const tri = (r, d, mat, z) => {
      const s = new THREE.Shape(); for (let k = 0; k < 3; k++) { const a = Math.PI / 2 + k * 2 * Math.PI / 3; k ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
      const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.06, bevelSegments: 3 }), mat); m.position.z = z; return m;
    };
    sign.add(tri(1.9, 0.08, new THREE.MeshPhysicalMaterial({ color: 0xe0141e, roughness: 0.35, clearcoat: 1 }), 0));
    sign.add(tri(1.32, 0.04, M.white(), 0.1));
    const bar = new THREE.Mesh(new RoundedBoxGeometry(0.22, 0.95, 0.06, 2, 0.08), M.black()); bar.position.set(0, 0.15, 0.17); sign.add(bar);
    const dot = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.06, 24), M.black()); dot.rotation.x = Math.PI / 2; dot.position.set(0, -0.55, 0.17); sign.add(dot);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 3.2, 16), M.chrome()); pole.position.set(0, -2.4, -0.08); sign.add(pole);
    const blueM = new THREE.MeshStandardMaterial({ color: 0x2060ff, emissive: 0x2a6bff, emissiveIntensity: 3 });
    const blues = [[-3.2, -1.8, -6], [3.4, -1.6, -7], [-2.4, -2.2, -9]].map(p => { const b = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 12), blueM.clone()); b.position.set(...p); g.add(b); return b; });
    return {
      group: g, radius: 2.8, night: true,
      update(s) {
        const a = clamp01((s - 0.1) / 1.0);
        sign.position.z = -(1 - easeOut(a)) * 30; sign.position.y = 0.05; sign.position.x = -0.5;
        const d = Math.max(0, s - 1.0);
        sign.rotation.z = Math.sin(d * 4) * 0.08 * Math.exp(-d * 1.2);
        sign.rotation.y = -0.25 + Math.sin(s * 0.5) * 0.25;
        blues.forEach((b, i) => { b.material.emissiveIntensity = ((Math.floor(s * 4) + i) % 2) ? 0.3 : 3.5; });
      }
    };
  },

  // MONETA: una moneta grande arriva girando, sotto una pila di monete si costruisce una alla volta
  moneta(opt) {
    const g = new THREE.Group(), sym = opt.simbolo || '€';
    const big = coin(sym, 1.5); g.add(big);
    const stack = [];
    for (let i = 0; i < 6; i++) {
      const c = coin(sym, 0.85); c.rotation.x = Math.PI / 2; g.add(c); stack.push(c);
    }
    const small = [];
    [[-2.6, 1.6, -1], [2.7, 1.9, -2], [-2.9, -1.4, 0.5], [2.6, -0.6, 1]].forEach(p => { const c = coin(sym, 0.45); c.userData.p = p; g.add(c); small.push(c); });
    return {
      group: g, radius: 3.0,
      update(s) {
        const a = clamp01((s - 0.1) / 1.2);
        big.position.set(0.9, 0.7 + Math.sin(s * 1.3) * 0.12, -40 * (1 - easeBack(a)));
        big.rotation.y = (1 - easeOut(a)) * 14 + Math.sin(s * 0.9) * 0.5 + 0.35;
        big.rotation.x = 0.1;
        stack.forEach((c, i) => {
          const t = clamp01((s - 0.9 - i * 0.16) / 0.45);
          const y = -1.9 + i * 0.18;
          c.position.set(-1.1 + Math.sin(i * 2.3) * 0.06, y + (1 - easeBack(t)) * 6, 0.4 + Math.cos(i * 1.7) * 0.06);
          c.rotation.z = (1 - t) * 3; c.visible = t > 0;
        });
        small.forEach((c, i) => {
          const [x, y, z] = c.userData.p, t = easeBack(clamp01((s - 0.6 - i * 0.12) / 0.8));
          c.position.set(x, y + Math.sin(s * 1.1 + i) * 0.2, z - (1 - t) * 30);
          c.rotation.y = s * (0.9 + i * 0.2); c.rotation.x = 0.4 + i;
        });
      }
    };
  },

  // TENNIS: campo di notte, pallina che rimbalza verso la telecamera
  tennis() {
    const g = new THREE.Group();
    const court = canvasTex(512, 1024, (c, w, h) => {
      c.fillStyle = '#1f5fa8'; c.fillRect(0, 0, w, h);
      c.strokeStyle = '#fff'; c.lineWidth = 8;
      c.strokeRect(60, 40, w - 120, h - 80); c.beginPath(); c.moveTo(w / 2, 40); c.lineTo(w / 2, h - 80 + 40);
      c.moveTo(60, h / 2); c.lineTo(w - 60, h / 2); c.moveTo(60, h * .28); c.lineTo(w - 60, h * .28); c.stroke();
    });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(9, 34), new THREE.MeshStandardMaterial({ map: court, roughness: 0.55 }));
    floor.rotation.x = -Math.PI / 2; floor.position.set(0, -1.5, -3); g.add(floor);
    const felt = canvasTex(512, 256, (c, w, h) => {
      c.fillStyle = '#d7f03a'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 2500; i++) { c.fillStyle = `rgba(255,255,255,${Math.random() * .12})`; c.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
      c.strokeStyle = '#fff'; c.lineWidth = 10; c.beginPath();
      for (let x = 0; x <= w; x += 4) { const y = h / 2 + Math.sin(x / w * Math.PI * 4) * h * .28; x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
    });
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.62, 48, 24), new THREE.MeshStandardMaterial({ map: felt, roughness: 0.85 }));
    g.add(ball);
    const front = new THREE.PointLight(0xffffff, 30, 12, 1.5); front.position.set(0, 1, 5); g.add(front); // luce davanti alla pallina
    return {
      group: g, radius: 2.6, night: true,
      update(s) {
        const a = clamp01((s - 0.1) / 1.6);
        const z = -14 + 16 * easeOut(a);
        const bounces = Math.abs(Math.sin(a * Math.PI * 3)) * 2.4 * (1 - a * 0.75);
        ball.position.set(0.2 + Math.sin(s * 0.8) * 0.15 * clamp01(s - 1.7), -0.88 + bounces + (a >= 1 ? 0.6 + Math.sin(s * 2.4) * 0.25 : 0), z);
        ball.rotation.x = s * 4; ball.rotation.z = s * 1.2;
        g.rotation.x = 0.06;
      }
    };
  },
// CALENDARIO: blocco con l'anno, i fogli si sfogliano (pensioni, scadenze, date)
  calendario(opt) {
    const g = new THREE.Group(), testo = opt.testo || '2027', sotto = opt.sotto || '';
    const page = txt => canvasTex(256, 256, (c, w, h) => {
      c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#e0141e'; c.fillRect(0, 0, w, 62);
      c.fillStyle = '#fff'; c.font = '900 italic 30px Montserrat, Arial Black, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(sotto, w / 2, 33);
      c.fillStyle = '#0b0b0b'; c.font = '900 italic ' + (txt.length > 4 ? 70 : 96) + 'px Montserrat, Arial Black, sans-serif'; c.fillText(txt, w / 2, 158);
    });
    const front = new THREE.MeshStandardMaterial({ map: page(testo), roughness: 0.6 });
    const block = new THREE.Mesh(new RoundedBoxGeometry(3.2, 3.2, 0.7, 4, 0.12), [M.white(), M.white(), M.white(), M.white(), front, M.white()]);
    g.add(block);
    // la faccia frontale di RoundedBox è un solo gruppo: uso un piano per la pagina
    block.material = M.white();
    const face = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 3.0), front); face.position.z = 0.36; g.add(face);
    const rings = [];
    for (let i = -1; i <= 1; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.06, 10, 24), M.chrome()); r.position.set(i * 0.9, 1.6, 0.1); r.rotation.y = Math.PI / 2; g.add(r); rings.push(r); }
    const flips = [];
    // data-fogli: fogli che si sfogliano prima della pagina finale (dal primo visibile, separati da virgola); "no" = nessun foglio
    const fogli = opt.fogli === undefined ? ['2026', '2025'] : (opt.fogli === 'no' || !opt.fogli.trim() ? [] : opt.fogli.split(',').map(x => x.trim()));
    fogli.slice().reverse().forEach((txt, i) => {
      const piv = new THREE.Group(); piv.position.set(0, 1.5, 0.37 + i * 0.01);
      const pm = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 3.0), new THREE.MeshStandardMaterial({ map: page(txt), roughness: 0.6, side: THREE.DoubleSide }));
      pm.position.y = -1.5; piv.add(pm); g.add(piv); flips.push(piv);
    });
    return {
      group: g, radius: 2.4,
      update(s) {
        const a = clamp01((s - 0.1) / 1.1);
        g.position.set(0, 0.1 + Math.sin(s * 1.2) * 0.1, -36 * (1 - easeBack(a)));
        g.rotation.y = (1 - easeOut(a)) * 6 - 0.35 + Math.sin(s * 0.6) * 0.18; g.rotation.x = 0.08;
        flips.forEach((f, i) => { const t = clamp01((s - 1.0 - (flips.length - 1 - i) * 0.35) / 0.4); f.rotation.x = -easeOut(t) * 3.0; f.visible = t < 1; });
      }
    };
  },

  // GLOBO: mondo stilizzato con meridiani gialli e un segnaposto (notizie dall'estero)
  globo() {
    const g = new THREE.Group();
    const tex = canvasTex(512, 256, (c, w, h) => {
      c.fillStyle = '#10203a'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(255,212,0,.85)'; c.lineWidth = 3;
      for (let x = 0; x <= w; x += w / 12) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
      for (let y = h / 8; y < h; y += h / 8) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    });
    const earth = new THREE.Mesh(new THREE.SphereGeometry(1.8, 64, 32), new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.4, clearcoat: 0.6 }));
    g.add(earth);
    const pin = new THREE.Group();
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 24, 16), new THREE.MeshPhysicalMaterial({ color: 0xe0141e, roughness: 0.3, clearcoat: 1 }));
    head.position.y = 0.75; const stick = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.7, 16), M.white()); stick.rotation.x = Math.PI; stick.position.y = 0.35;
    pin.add(head, stick); g.add(pin);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.05, 8, 96), M.gold()); ring.rotation.x = 1.25; g.add(ring);
    return {
      group: g, radius: 2.5,
      update(s) {
        const a = clamp01((s - 0.1) / 1.2);
        g.position.z = -36 * (1 - easeBack(a)); g.position.y = Math.sin(s * 1.1) * 0.08;
        earth.rotation.y = (1 - easeOut(a)) * 6 + s * 0.15;
        const p = clamp01((s - 1.2) / 0.5); // il segnaposto cade sul globo
        pin.position.set(-0.6, 1.4 + (1 - easeBack(p)) * 3, 1.0); pin.rotation.z = 0.35; pin.visible = p > 0;
        ring.rotation.z = s * 0.3;
      }
    };
  },

  // CARTELLINO DEL PREZZO: cade e oscilla appeso al filo (prezzi, aumenti, bollette)
  cartellino(opt) {
    const g = new THREE.Group(), testo = opt.testo || '+10%';
    const sh = new THREE.Shape(); const W = 2.4, H = 3.2, r = 0.25;
    sh.moveTo(-W / 2 + r, -H / 2); sh.lineTo(W / 2 - r, -H / 2); sh.quadraticCurveTo(W / 2, -H / 2, W / 2, -H / 2 + r);
    sh.lineTo(W / 2, H / 2 - 0.8); sh.lineTo(0, H / 2); sh.lineTo(-W / 2, H / 2 - 0.8); sh.lineTo(-W / 2, -H / 2 + r); sh.quadraticCurveTo(-W / 2, -H / 2, -W / 2 + r, -H / 2);
    const hole = new THREE.Path(); hole.absarc(0, H / 2 - 0.55, 0.16, 0, Math.PI * 2, true); sh.holes.push(hole);
    const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 2 });
    const tag = new THREE.Mesh(geo, M.white());
    const lab = canvasTex(256, 256, (c, w, h) => {
      c.clearRect(0, 0, w, h); c.fillStyle = '#e0141e'; c.font = '900 italic ' + (testo.length > 6 ? 54 : 78) + 'px Montserrat, Arial Black, sans-serif';
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(testo, w / 2, h / 2);
      c.fillStyle = '#0b0b0b'; c.fillRect(40, h - 56, w - 80, 10);
    });
    const face = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2), new THREE.MeshBasicMaterial({ map: lab, transparent: true }));
    face.position.set(0, -0.35, 0.18);
    const swing = new THREE.Group(); swing.add(tag, face); tag.position.y = -H / 2; face.position.y -= H / 2;
    const string = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.4, 8), M.black()); string.position.y = 0.7;
    const top = new THREE.Group(); top.add(swing, string); top.position.y = 1.55; g.add(top);
    const coins = [[-2.2, -0.8, -1], [2.2, 0.4, -2], [1.9, -1.6, 0.6]].map(p => { const c = coin('€', 0.42); c.userData.p = p; g.add(c); return c; });
    return {
      group: g, radius: 2.6,
      update(s) {
        const a = clamp01((s - 0.1) / 0.9);
        top.position.y = 1.55 + (1 - easeBack(a)) * 9;
        const d = Math.max(0, s - 0.9);
        swing.rotation.z = Math.sin(d * 3.2) * 0.35 * Math.exp(-d * 0.9) + Math.sin(s * 0.8) * 0.04;
        swing.rotation.y = Math.sin(s * 0.6) * 0.35;
        coins.forEach((c, i) => { const [x, y, z] = c.userData.p, t = easeBack(clamp01((s - 0.7 - i * 0.15) / 0.8));
          c.position.set(x, y + Math.sin(s + i) * 0.15, z - (1 - t) * 30); c.rotation.y = s * (1 + i * 0.3); c.rotation.x = 0.5; });
      }
    };
  },

  // PILLOLA: capsula che gira con la croce verde della farmacia (salute, farmaci)
  pillola() {
    const g = new THREE.Group();
    const cap = new THREE.Group();
    const a1 = new THREE.Mesh(new THREE.CapsuleGeometry(0.62, 1.1, 12, 32), M.white());
    const half = new THREE.Mesh(new THREE.CylinderGeometry(0.635, 0.635, 0.95, 32, 1, true), new THREE.MeshPhysicalMaterial({ color: 0xffd400, roughness: 0.25, clearcoat: 1 }));
    half.position.y = 0.48; const dome = new THREE.Mesh(new THREE.SphereGeometry(0.635, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), half.material); dome.position.y = 0.95;
    cap.add(a1, half, dome); cap.rotation.z = -0.9; g.add(cap);
    const cs = new THREE.Shape(); const k = 0.32, L = 0.95;
    [[-k, L], [k, L], [k, k], [L, k], [L, -k], [k, -k], [k, -L], [-k, -L], [-k, -k], [-L, -k], [-L, k], [-k, k]].forEach(([x, y], i) => i ? cs.lineTo(x, y) : cs.moveTo(x, y));
    const cross = new THREE.Mesh(new THREE.ExtrudeGeometry(cs, { depth: 0.3, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 3 }),
      new THREE.MeshPhysicalMaterial({ color: 0x18a94a, roughness: 0.3, clearcoat: 1, emissive: 0x0a4a20, emissiveIntensity: 0.5 }));
    cross.position.set(-1.8, -0.5, -0.8); g.add(cross);
    const pills = [[1.9, 1.3, -1], [-1.6, -1.4, 0.4], [2.0, -1.2, 0.8]].map((p, i) => { const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.36, 8, 16), i % 2 ? M.white() : half.material); m.userData.p = p; g.add(m); return m; });
    return {
      group: g, radius: 2.5,
      update(s) {
        const a = clamp01((s - 0.1) / 1.1);
        cap.position.set(0.4, 0.1 + Math.sin(s * 1.3) * 0.12, -36 * (1 - easeBack(a)));
        cap.rotation.y = (1 - easeOut(a)) * 8 + s * 0.6;
        const c = clamp01((s - 0.6) / 0.8);
        cross.position.z = -0.8 - (1 - easeBack(c)) * 30; cross.rotation.y = Math.sin(s * 0.8) * 0.5;
        pills.forEach((m, i) => { const [x, y, z] = m.userData.p, t = easeBack(clamp01((s - 0.8 - i * 0.12) / 0.8));
          m.position.set(x, y + Math.sin(s * 1.2 + i) * 0.15, z - (1 - t) * 30); m.rotation.set(s + i, s * 0.7, i); });
      }
    };
  },

  // LIBRI: pila di libri che si costruisce e un tocco da laureato che cade sopra (scuola, università)
  libri() {
    const g = new THREE.Group();
    const cols = [0x0b0b0b, 0xffd400, 0x1d4fd6, 0xe0141e];
    const books = cols.map((col, i) => {
      const b = new THREE.Group();
      const cover = new THREE.Mesh(new RoundedBoxGeometry(3.0 - i * 0.15, 0.42, 2.1, 3, 0.06), new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.4, clearcoat: 0.6 }));
      const pages = new THREE.Mesh(new THREE.BoxGeometry(2.9 - i * 0.15, 0.32, 2.0), new THREE.MeshStandardMaterial({ color: 0xf6f1e2, roughness: 0.9 }));
      pages.position.x = 0.06; b.add(cover, pages); b.userData.y = -1.6 + i * 0.44; b.userData.r = (i % 2 ? 0.12 : -0.1); g.add(b); return b;
    });
    const hat = new THREE.Group();
    const board = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.08, 1.9), M.black()); board.position.y = 0.45;
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.7, 0.5, 32), M.black()); crown.position.y = 0.18;
    const tassel = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.8, 8), M.gold()); tassel.position.set(0.9, 0.1, 0.9);
    hat.add(board, crown, tassel); g.add(hat);
    return {
      group: g, radius: 2.5,
      update(s) {
        books.forEach((b, i) => { const t = clamp01((s - 0.15 - i * 0.18) / 0.5);
          b.position.set(Math.sin(i * 2.1) * 0.12, b.userData.y + (1 - easeBack(t)) * 7, 0); b.rotation.y = b.userData.r + (1 - t) * 1.5; b.visible = t > 0; });
        const h = clamp01((s - 1.0) / 0.6);
        hat.position.set(0.1, 0.25 + (1 - easeBack(h)) * 7, 0); hat.rotation.set(-0.12, 0.6 + (1 - h) * 3, 0.08); hat.visible = h > 0;
        g.rotation.y = -0.45 + Math.sin(s * 0.5) * 0.2; g.rotation.x = 0.18;
      }
    };
  },

  // LENTE: fascicolo che cade sul tavolo e una lente d'ingrandimento che ci scorre sopra (cronaca, inchieste)
  lente() {
    const g = new THREE.Group(), docs = new THREE.Group(); g.add(docs); g.userData.night = true;
    const cover = new THREE.Mesh(new RoundedBoxGeometry(3.0, 0.12, 2.2, 2, 0.03), new THREE.MeshPhysicalMaterial({ color: 0xd9a441, roughness: 0.7 }));
    docs.add(cover);
    const label = canvasTex(512, 160, (c, w, h) => { c.fillStyle = '#f7f3ea'; c.fillRect(0, 0, w, h); c.fillStyle = '#c8141e'; c.font = '900 italic 92px Montserrat, Arial Black, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('FASCICOLO', w / 2, h / 2 + 4); });
    for (let i = 0; i < 4; i++) {
      const sh = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.03, 2.0), new THREE.MeshPhysicalMaterial({ color: 0xf7f3ea, roughness: 0.8 }));
      sh.position.set((i - 1.5) * 0.04, 0.09 + i * 0.035, (i - 1.5) * 0.03); sh.rotation.y = (i - 1.5) * 0.03; docs.add(sh);
    }
    const lab = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 0.62), new THREE.MeshStandardMaterial({ map: label, roughness: 0.8 }));
    lab.rotation.x = -Math.PI / 2; lab.position.set(0, 0.24, -0.45); docs.add(lab);
    const lens = new THREE.Group(); g.add(lens);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.09, 24, 64), M.black()); lens.add(ring);
    const glass = new THREE.Mesh(new THREE.CircleGeometry(0.72, 48), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transmission: 1, roughness: 0.02, thickness: 0.3, ior: 1.5, transparent: true, opacity: 0.35 })); lens.add(glass);
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 1.4, 20), M.black()); handle.rotation.z = Math.PI / 4; handle.position.set(0.98, -0.98, 0); lens.add(handle);
    const tip = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.03, 12, 64), M.gold()); tip.position.z = 0.06; lens.add(tip);
    return {
      group: g, radius: 2.4, night: true,
      update(s) {
        const a = clamp01((s - 0.05) / 0.7);
        docs.position.set(0, -0.8 + (1 - easeBack(a)) * 7, 0); docs.rotation.set(0.75, -0.35, 0); docs.visible = a > 0;
        const b = clamp01((s - 0.6) / 0.8);
        lens.visible = b > 0;
        lens.position.set(-2.6 + 2.4 * easeOut(b) + Math.sin(s * 0.9) * 0.35, 0.1 + Math.cos(s * 0.7) * 0.15, 1.3);
        lens.rotation.set(-0.35, 0.2, Math.sin(s * 0.8) * 0.12);
        g.rotation.y = Math.sin(s * 0.4) * 0.15;
      }
    };
  },
  // CASA: una casetta arriva con un rimbalzo, accanto si costruisce una pila di pratiche (condono, edilizia, affitti, mutui)
  // CARTA: carta prepagata gialla che arriva girando, con chip e striscia "NUOVO IBAN"
  carta() {
    const g = new THREE.Group(), card = new THREE.Group(); g.add(card);
    const face = canvasTex(1024, 640, (c, w, h) => {
      c.fillStyle = '#ffb300'; c.fillRect(0, 0, w, h);
      const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, 'rgba(255,255,255,.35)'); gr.addColorStop(.5, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
      c.fillStyle = '#0a2f8a'; c.fillRect(0, 400, w, 120);
      c.fillStyle = '#fff'; c.font = '900 italic 64px Montserrat, sans-serif'; c.fillText('IBAN', 40, 484);
      c.fillStyle = '#FFD400'; c.font = '700 52px Montserrat, sans-serif'; c.fillText('IT00 X000 0000 0000', 250, 480);
      c.fillStyle = '#0a2f8a'; c.font = '900 italic 96px Montserrat, sans-serif'; c.textAlign = 'right'; c.fillText('NUOVO', w - 50, 210);
    });
    const body = new THREE.Mesh(new RoundedBoxGeometry(4.28, 2.7, 0.06, 4, 0.03), [M.gold(), M.gold(), M.gold(), M.gold(), new THREE.MeshPhysicalMaterial({ map: face, roughness: 0.35, clearcoat: 1 }), M.gold()]);
    card.add(body);
    const chip = new THREE.Mesh(new RoundedBoxGeometry(0.75, 0.58, 0.03, 2, 0.06), M.gold()); chip.position.set(-1.35, 0.45, 0.04); card.add(chip);
    return {
      group: g, radius: 2.6,
      update(s) {
        const a = clamp01((s - 0.1) / 1.1);
        card.position.set(0, 0.1 + Math.sin(s * 1.2) * 0.08, -35 * (1 - easeBack(a)));
        card.rotation.y = (1 - easeOut(a)) * 9 + Math.sin(s * 0.7) * 0.25 - 0.15;
        card.rotation.x = 0.12 + Math.sin(s * 0.9) * 0.05; card.rotation.z = -0.06;
      }
    };
  },

  casa() {
    const g = new THREE.Group(), house = new THREE.Group(); g.add(house);
    const walls = new THREE.Mesh(new RoundedBoxGeometry(2.6, 1.8, 2.0, 3, 0.08), new THREE.MeshPhysicalMaterial({ color: 0xf4efe4, roughness: 0.6, clearcoat: 0.3 }));
    walls.position.y = 0.9; house.add(walls);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(2.1, 1.2, 4), new THREE.MeshPhysicalMaterial({ color: 0xc0502a, roughness: 0.5, clearcoat: 0.4 }));
    roof.rotation.y = Math.PI / 4; roof.scale.set(1, 1, 0.78); roof.position.y = 2.4; house.add(roof);
    const winM = new THREE.MeshStandardMaterial({ color: 0xfff1c0, emissive: 0xffc860, emissiveIntensity: 1.4 });
    [-0.7, 0.7].forEach(x => { const w = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.55, 0.05), winM); w.position.set(x, 1.1, 1.01); house.add(w); });
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.95, 0.05), M.black()); door.position.set(0, 0.48, 1.01); house.add(door);
    const folders = [];
    for (let i = 0; i < 7; i++) {
      const f = new THREE.Mesh(new RoundedBoxGeometry(1.1, 0.2, 0.8, 2, 0.03), new THREE.MeshPhysicalMaterial({ color: i % 2 ? 0xd9a441 : 0xf3e6c4, roughness: 0.7 }));
      f.userData.y = 0.1 + i * 0.22; f.userData.r = (Math.random() - 0.5) * 0.4; g.add(f); folders.push(f);
    }
    return {
      group: g, radius: 2.6,
      update(s) {
        const a = clamp01((s - 0.1) / 0.8);
        house.position.set(-0.6, -1.3 + (1 - easeBack(a)) * 8, 0); house.visible = a > 0;
        folders.forEach((f, i) => { const t = clamp01((s - 0.7 - i * 0.12) / 0.4);
          f.position.set(2.1, -1.3 + f.userData.y + (1 - easeBack(t)) * 6, 0.6); f.rotation.y = f.userData.r; f.visible = t > 0; });
        g.rotation.y = -0.5 + Math.sin(s * 0.5) * 0.2; g.rotation.x = 0.15;
      }
    };
  }
};

function start() {
  const tema = TEMI[zone.dataset.tema] ? zone.dataset.tema : 'moneta';
  const T = TEMI[tema](zone.dataset);
  if (T.night) zone.classList.add('night');

  const canvas = document.createElement('canvas'); canvas.setAttribute('aria-hidden', 'true'); zone.prepend(canvas);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.6;
  scene.add(new THREE.HemisphereLight(0xffffff, 0x6b5a00, 0.9));
  const key = new THREE.DirectionalLight(0xffffff, 2.4); key.position.set(6, 10, 8); scene.add(key);
  const rim = new THREE.DirectionalLight(0xfff2b0, 1.8); rim.position.set(-8, 4, -6); scene.add(rim);
  const front = new THREE.PointLight(0xffffff, 40, 40, 1.6); front.position.set(0, 1, 12); scene.add(front);

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 200); camera.position.set(0, 0.6, 16);
  const root = new THREE.Group(); root.add(T.group); scene.add(root);

  // luci sfocate
  const dot = canvasTex(64, 64, (c, w) => { const gr = c.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.55, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, w); });
  const N = 28, pos = new Float32Array(N * 3), seed = [];
  for (let i = 0; i < N; i++) seed.push([Math.random() * 24 - 12, Math.random() * 14 - 7, -14 + Math.random() * 10, 0.2 + Math.random() * 0.4]);
  const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  scene.add(new THREE.Points(bg, new THREE.PointsMaterial({ size: 1.4, map: dot, transparent: true, opacity: T.night ? 0.45 : 0.5, depthWrite: false, blending: THREE.AdditiveBlending, color: T.night ? 0xfff0b0 : 0xffffff })));

  let fit = 1;
  function resize() {
    const w = zone.clientWidth, h = zone.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
    fit = Math.min(halfH, halfH * camera.aspect) * 0.86 / T.radius;
    root.scale.setScalar(fit);
    if (!raf) draw(last);
  }

  // timbro 2D che cade con il lampo bianco (come negli Short)
  const stamp = zone.dataset.timbro ? Object.assign(document.createElement('div'), { className: 'z3d-stamp', textContent: zone.dataset.timbro }) : null;
  if (stamp) zone.appendChild(stamp);
  const flash = Object.assign(document.createElement('div'), { className: 'z3d-flash' }); zone.appendChild(flash);
  let stamped = false;

  let raf = 0, t0 = null, last = 0, visible = true;
  function draw(t) {
    last = t; if (t0 === null && t > 0) t0 = t;
    const s = reduce ? 10 : Math.max(0, t - (t0 || 0)) / 1000;
    T.update(s, T.group);
    camera.position.x = Math.sin(s * 0.4) * 0.4; camera.lookAt(0, 0, 0);
    for (let i = 0; i < N; i++) { const [x, y, z, v] = seed[i]; pos[i * 3] = x + Math.sin(s * .3 + i) * .5; pos[i * 3 + 1] = ((y + s * v + 7) % 14) - 7; pos[i * 3 + 2] = z; }
    bg.attributes.position.needsUpdate = true;
    if (!stamped && s > 1.5) { stamped = true; if (stamp) stamp.classList.add('on'); if (!reduce) flash.classList.add('on'); }
    renderer.render(scene, camera);
  }
  const loop = t => { draw(t); raf = requestAnimationFrame(loop); };
  const play = () => { if (!raf && visible && !document.hidden && !reduce) raf = requestAnimationFrame(loop); };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? play() : stop(); }).observe(zone);
  document.addEventListener('visibilitychange', () => document.hidden ? stop() : play());
  new ResizeObserver(resize).observe(zone);
  resize();
  zone.classList.add('on');
  if (reduce) draw(1); else play();
}

if (zone && ok) start(); else if (zone) zone.classList.add('off');
