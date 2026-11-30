// Balade en 3D : poney Quaternius (CC0) animé au pas, au trot et au galop, avec selle, filet et cavalière.
import * as THREE from "./__THREE__";
import { GLTFLoader } from "./__GLTF__";
import { rigHorse } from "./__RIG__";
import { enhanceHorse } from "./__LOOK__";
import { RoomEnvironment } from "./__ROOM__";
import { buildHarness } from "./__TACK__";

const GLB = new URL("./__GLB__", import.meta.url).href;
// T : durée d'une foulée (s), comme les dessins du site ; v : vitesse sur la piste (m/s)
const GAITS = { arret: { T: 1 }, pas: { T: 1.25 }, trot: { T: 0.64 }, galop: { T: 0.56 } };
const HEIGHT = 1.38;            // taille au garrot visée (poney), en mètres
const R_TRACK = 8.2;            // rayon de la piste

const mix = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), t);
const rnd = s => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

export function mount3D(el, colors = {}, gait = "pas") {
  // Réglage « réduire les animations » du système : pas de travelling, pas de poussière,
  // le poney marche sur place (le décor ne défile pas), transitions instantanées.
  const reduce = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  const W0 = el.clientWidth || 600, H0 = el.clientHeight || Math.round(W0 * 0.625);
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true }); } catch { return null; }
  if (!renderer.getContext()) return null;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(W0, H0, false);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  el.innerHTML = ""; el.appendChild(renderer.domElement);
  const cv = renderer.domElement;
  cv.style.width = "100%"; cv.style.height = "auto"; cv.style.display = "block"; cv.style.touchAction = "pan-y"; cv.style.borderRadius = "inherit";
  if (!reduce) { cv.style.opacity = "0"; cv.style.transition = "opacity .7s ease"; }
  cv.setAttribute("role", "img"); cv.setAttribute("aria-label", "Une cavalière et son poney dans la carrière");

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog("#d6e9f2", 35, 110);
  const cam = new THREE.PerspectiveCamera(38, W0 / H0, 0.1, 200);
  scene.add(new THREE.HemisphereLight("#ffffff", "#7a9c5c", 1.35));
  const sun = new THREE.DirectionalLight("#fff3dc", 2.4);
  sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
  Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 40 });
  scene.add(sun, sun.target);
  { const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.35; pm.dispose(); }
  const M = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.85 }, o));
  const mesh = (g, m, cast = true) => { const x = new THREE.Mesh(g, m); x.castShadow = cast; x.receiveShadow = true; return x; };

  // ---- Décor : prairie, carrière en sable, lice, arbres, collines, ciel en dégradé ----
  const canvasTex = (w, draw, rep) => { const c = document.createElement("canvas"); c.width = c.height = w; draw(c.getContext("2d"), w); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const grain = (base, dots, n, sz) => (g, w) => { g.fillStyle = base; g.fillRect(0, 0, w, w); for (let i = 0; i < n; i++) { g.fillStyle = dots[i % dots.length]; const s = sz * (0.4 + rnd(i * 3) ); g.fillRect(rnd(i) * w, rnd(i + 7.3) * w, s, s); } };
  const sandTex = canvasTex(256, grain("#d9c194", ["rgba(120,90,50,.18)", "rgba(255,250,235,.25)", "rgba(150,115,70,.12)"], 5200, 2.2), 14);
  const grassTex = canvasTex(256, (g, w) => { grain("#7fae57", ["rgba(40,80,20,.25)", "rgba(190,220,120,.25)", "rgba(60,110,35,.2)"], 6000, 2.5)(g, w); for (let i = 0; i < 900; i++) { g.strokeStyle = i % 2 ? "rgba(50,95,30,.35)" : "rgba(170,210,110,.35)"; const x = rnd(i * 1.7) * w, y = rnd(i * 2.9) * w; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd(i) - .5) * 3, y - 5); g.stroke(); } }, 40);
  const sky = new THREE.Mesh(new THREE.SphereGeometry(120, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
    fragmentShader: "varying vec3 vP; void main(){ float h = clamp(vP.y,0.0,1.0); vec3 c = mix(vec3(0.86,0.93,0.97), vec3(0.36,0.62,0.9), pow(h,0.55)); gl_FragColor = vec4(c,1.0); }" }));
  scene.add(sky);
  const grass = mesh(new THREE.CircleGeometry(110, 64), M("#ffffff", { map: grassTex, roughness: 1 }), false); grass.rotation.x = -Math.PI / 2; scene.add(grass);
  const sand = mesh(new THREE.CircleGeometry(11.5, 96), M("#cdb68a", { map: sandTex, roughness: 1 }), false); sand.rotation.x = -Math.PI / 2; sand.position.y = 0.01; scene.add(sand);
  const track = mesh(new THREE.RingGeometry(R_TRACK - 0.75, R_TRACK + 0.75, 128), M("#a98d62", { map: sandTex, roughness: 1, transparent: true, opacity: 0.5 }), false); track.rotation.x = -Math.PI / 2; track.position.y = 0.015; scene.add(track);
  const wood = M("#f2efe8", { roughness: 0.55 });
  const postG = new THREE.CylinderGeometry(0.07, 0.08, 1.2, 10);
  for (let i = 0; i < 56; i++) { const a = i / 56 * Math.PI * 2, p = mesh(postG, wood); p.position.set(Math.cos(a) * 11.7, 0.6, Math.sin(a) * 11.7); scene.add(p); }
  [0.6, 1.05].forEach(y => { const r = mesh(new THREE.TorusGeometry(11.7, 0.05, 8, 160), wood); r.rotation.x = Math.PI / 2; r.position.y = y; scene.add(r); });
  const trunkM = M("#6e4b31", { roughness: 0.95 }), leafM = ["#4d8a3a", "#5f9c46", "#3f7533", "#6aa64c"].map(c => M(c, { roughness: 0.9 }));
  for (let i = 0; i < 30; i++) {
    const a = rnd(i) * Math.PI * 2, d = 17 + rnd(i + 50) * 26, s = 0.85 + rnd(i + 9) * 0.9, t = new THREE.Group();
    const tr = mesh(new THREE.CylinderGeometry(0.14 * s, 0.24 * s, 2.2 * s, 8), trunkM); tr.position.y = 1.1 * s; t.add(tr);
    for (let k = 0; k < 5; k++) { const lf = mesh(new THREE.IcosahedronGeometry((0.85 + rnd(i * 5 + k) * 0.5) * s, 2), leafM[(i + k) % 4]);
      lf.position.set((rnd(i + k * 3) - .5) * 1.4 * s, (2.4 + rnd(i * 2 + k) * 1.1) * s, (rnd(i * 7 + k) - .5) * 1.4 * s); t.add(lf); }
    t.position.set(Math.cos(a) * d, 0, Math.sin(a) * d); scene.add(t);
  }
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 + 0.3, h = mesh(new THREE.SphereGeometry(1, 24, 12), M(i % 2 ? "#8fb06b" : "#7da35e", { roughness: 1 }), false);
    h.scale.set(22 + rnd(i) * 12, 5 + rnd(i + 4) * 5, 14); h.position.set(Math.cos(a) * 85, -1, Math.sin(a) * 85); h.rotation.y = -a; scene.add(h); }
  ["#d93b3b", "#f0b429", "#3b7dd8"].forEach((c, i) => {
    const a = 0.6 + i * 2.1, g = new THREE.Group();
    const bar = mesh(new THREE.CylinderGeometry(0.06, 0.06, 3, 14), M(c, { roughness: 0.45 })); bar.rotation.z = Math.PI / 2; bar.position.y = 0.07; g.add(bar);
    g.position.set(Math.cos(a) * 3.5, 0, Math.sin(a) * 3.5); g.rotation.y = -a; scene.add(g);
  });
  // Poussière de sable quand un sabot touche le sol
  const dustTex = canvasTex(64, (g, w) => { const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); r.addColorStop(0, "rgba(225,205,165,.9)"); r.addColorStop(1, "rgba(225,205,165,0)"); g.fillStyle = r; g.fillRect(0, 0, w, w); }, 1);
  const dust = Array.from({ length: 36 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dustTex, transparent: true, depthWrite: false, opacity: 0 })); s.visible = false; scene.add(s); return { s, life: 0, vel: new THREE.Vector3() }; });
  let dustI = 0;
  const puff = (p, strength) => { for (let k = 0; k < 3; k++) { const d = dust[dustI++ % dust.length]; d.s.position.copy(p).add(new THREE.Vector3((rnd(dustI) - .5) * .1, .03, (rnd(dustI + 3) - .5) * .1)); d.vel.set((rnd(dustI * 2) - .5) * .5, .25 + rnd(dustI * 5) * .3, (rnd(dustI * 3) - .5) * .5).multiplyScalar(strength); d.life = 1; d.s.visible = true; } };

  // ---- État ----
  let cur = GAITS[gait] ? gait : "pas", paused = false, speed = 1, view = "cote", yaw = 0, angle = 0, horse = null, raf = 0, stopped = false;
  const clock = new THREE.Clock(), perf = { t: 0, n: 0, level: 0 }; let intro = 0;
  const rider = { group: null, torso: null, posting: 0 };
  const reins = [], leathers = [], feet = [];

  // ---- Chargement du poney ----
  new GLTFLoader().load(GLB, gltf => {
    if (stopped) return;
    const R = rigHorse(THREE, gltf), model = R.model;
    const look = enhanceHorse(THREE, model, colors, 1);
    const box = new THREE.Box3().setFromObject(model), unit = HEIGHT / (box.max.y * 0.82);   // le garrot est à ~82 % de la hauteur totale
    const shape = measure(model);
    const tack = buildTack(shape); const body = model.getObjectByName("Body");
    const H = buildHarness(THREE, model, colors);                 // selle, tapis, sangle et filet ajustés au poney
    body.attach(H.saddle); body.attach(tack.group); model.getObjectByName("Head").attach(H.bridle);
    tack.leathers.forEach(l => { l.bar = H.bars[l.side > 0 ? 0 : 1]; });
    const bridle = { bits: H.bits };
    rider.group = tack.rider; rider.torso = tack.torso; rider.elbows = tack.elbows;
    model.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; } });
    const root = new THREE.Group(); root.add(model); model.scale.setScalar(unit); scene.add(root);
    const mixer = new THREE.AnimationMixer(model); mixer.clipAction(R.idle).play();   // tête et queue vivantes ; les jambes sont calculées
    reins.push(...bridle.bits.map((bit, i) => ({ bit, hand: tack.hands[i], m: mesh(new THREE.CylinderGeometry(1, 1, 1, 5), M("#3b2414", { roughness: 0.6 }), false) })));
    reins.forEach(r => scene.add(r.m));
    leathers.push(...tack.leathers.map(l => ({ ...l, m: mesh(new THREE.BoxGeometry(1, 1, 1), M("#3a2414", { roughness: 0.6 }), false) })));
    leathers.forEach(l => scene.add(l.m));
    feet.push(...["FrontFootL", "FrontFootR", "BackFootL", "BackFootR"].map(n => ({ b: model.getObjectByName(n), y: 1 })));
    if (!reduce) { requestAnimationFrame(() => { cv.style.opacity = "1"; }); intro = 1; }
    if (reduce) R.setPlanting(false);
    horse = { root, model, mixer, R, unit, phase: 0, w: { arret: 0, pas: 0, trot: 0, galop: 0, [cur]: 1 } };
  });

  // Mesures du dos et du ventre à l'endroit de la selle (unités du modèle)
  function measure(model) {
    const v = new THREE.Vector3(), zs = 40; let top = -1e9, belly = 1e9, half = 0;
    model.updateMatrixWorld(true);
    model.traverse(o => { if (!o.isSkinnedMesh || /006/.test(o.material.name)) return;
      const pos = o.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) { o.getVertexPosition(i, v); v.applyMatrix4(o.matrixWorld);
        if (Math.abs(v.z - zs) > 45) continue;
        if (Math.abs(v.x) < 25) { top = Math.max(top, v.y); if (v.y > 150) belly = Math.min(belly, v.y); }
        if (v.y > 220) half = Math.max(half, Math.abs(v.x)); } });
    return { zs, top, belly, half };
  }
  function buildTack({ zs, top, belly, half }) {
    const g = new THREE.Group(); g.position.set(0, top, zs);
    const P = (c, o = {}) => { const { sheen, sheenColor, clearcoat, clearcoatRoughness, ...rest } = o; return new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.6 }, rest)); };
    const leather = P("#6b3a1e", { roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.5 }), dark = P("#2e1d12", { roughness: 0.5 });
    const padM = P("#f3f1ec", { roughness: 0.95, sheen: 1, sheenColor: new THREE.Color("#ffffff") }), trim = P("#1f3d6b", { roughness: 0.8 });
    const metal = P("#d5d8dd", { metalness: 0.9, roughness: 0.25 });
    const R0 = half * 1.04;
    const buckleL = [];
    // ---- Cavalière ----
    const r = new THREE.Group(); r.position.set(0, 16, -8); r.scale.setScalar(2.35); g.add(r);
    const jacket = P("#1f3d6b", { roughness: 0.75, sheen: 0.4, sheenColor: new THREE.Color("#5b7fb8") }), polo = P("#e0484a", { roughness: 0.8 });
    const breeches = P("#ece4d3", { roughness: 0.85 }), boots = P("#18120e", { roughness: 0.3, clearcoat: 0.6 }), skinM = P("#f1c7a3", { roughness: 0.7 });
    const helmetM = P("#16243d", { roughness: 0.25, clearcoat: 0.8 }), hairM = P("#5a341b", { roughness: 0.8 }), glove = P("#222222", { roughness: 0.6 });
    const cap = (rad, len, mat, seg = 12) => mesh(new THREE.CapsuleGeometry(rad, len, 6, seg), mat);
    const torso = new THREE.Group(); r.add(torso);
    const hips = cap(16, 8, breeches); hips.position.y = 10; hips.rotation.z = Math.PI / 2; hips.scale.set(1, 1, 1.1); torso.add(hips);
    const chest = cap(17, 38, jacket, 16); chest.position.y = 52; chest.scale.set(1.12, 1, 0.78); torso.add(chest);
    const collar = cap(8, 4, polo); collar.position.set(0, 82, 2); torso.add(collar);
    const neck = cap(6.5, 8, skinM); neck.position.y = 92; torso.add(neck);
    const head = mesh(new THREE.SphereGeometry(15, 24, 18), skinM); head.position.set(0, 110, 1); head.scale.set(0.92, 1.05, 1); torso.add(head);
    const helmet = mesh(new THREE.SphereGeometry(17, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.55), helmetM); helmet.position.set(0, 112, -1); torso.add(helmet);
    const peak = mesh(new THREE.CylinderGeometry(9, 10, 2, 16, 1, false, -1.1, 2.2), helmetM); peak.position.set(0, 113, 13); peak.rotation.x = 0.18; torso.add(peak);
    const pony = cap(4.5, 16, hairM); pony.position.set(0, 98, -16); pony.rotation.x = 0.5; torso.add(pony);
    // Visage : yeux, sourcils, nez, bouche ; jugulaire du casque
    const eyeW = P("#ffffff", { roughness: 0.3 }), iris = P("#3b2a1a", { roughness: 0.2 }), brow = P("#4a2c16");
    [-1, 1].forEach(sd => {
      const ew = mesh(new THREE.SphereGeometry(2.6, 10, 8), eyeW, false); ew.position.set(sd * 5.5, 112, 13.2); ew.scale.z = 0.5; torso.add(ew);
      const ir = mesh(new THREE.SphereGeometry(1.5, 8, 6), iris, false); ir.position.set(sd * 5.5, 112, 14.4); torso.add(ir);
      const bw = mesh(new THREE.BoxGeometry(5, 1.1, 1.2), brow, false); bw.position.set(sd * 5.6, 116.5, 13.6); bw.rotation.z = -sd * 0.12; torso.add(bw);
      const strap = mesh(new THREE.TorusGeometry(15.5, 0.8, 4, 12, 1.1), helmetM, false); strap.position.set(sd * 0.5, 112, 0); strap.rotation.set(0, sd * Math.PI / 2, Math.PI + 0.9); torso.add(strap);
    });
    const noseM = mesh(new THREE.SphereGeometry(1.8, 8, 6), skinM, false); noseM.position.set(0, 107.5, 15); noseM.scale.set(0.8, 1, 0.9); torso.add(noseM);
    const mouth = mesh(new THREE.TorusGeometry(3, 0.55, 4, 10, Math.PI), P("#b5584e"), false); mouth.position.set(0, 102.5, 13.6); mouth.rotation.z = Math.PI; torso.add(mouth);
    const cheekM = P("#f0a99a", { roughness: 0.8, transparent: true, opacity: 0.55 });
    [-1, 1].forEach(sd => { const c = mesh(new THREE.SphereGeometry(2.6, 8, 6), cheekM, false); c.position.set(sd * 9, 106, 11.5); c.scale.z = 0.4; torso.add(c); });
    { const headG = new THREE.Group(); headG.position.set(0, 96, 0); torso.add(headG);
      torso.children.filter(c => c !== headG && c.position.y > 95).forEach(c => { c.position.y -= 96; headG.add(c); });
      headG.scale.setScalar(1.25); }                                     // tête d'enfant : proportionnellement plus grande
    const hands = [], elbows = [];
    [-1, 1].forEach(s => {
      const sh = new THREE.Group(); sh.position.set(s * 19, 74, 0); torso.add(sh); sh.rotation.set(-0.42, 0, s * 0.14);
      const ua = cap(5.5, 26, jacket); ua.position.y = -17; sh.add(ua);
      const el = new THREE.Group(); el.position.y = -34; sh.add(el); el.rotation.set(-1.05, 0, -s * 0.18); elbows.push(el);
      const fa = cap(4.8, 22, jacket); fa.position.y = -14; el.add(fa);
      const hand = mesh(new THREE.SphereGeometry(5, 12, 10), glove); hand.position.y = -30; el.add(hand); hands.push(hand);
      // Jambe : la cuisse descend en avant, le mollet le long du ventre, talon bas
      const hx = half * 0.6 / 2.35, th = new THREE.Group(); th.position.set(s * hx, 8, 4); r.add(th); th.rotation.set(-0.72, 0, s * 0.42);
      const tm = cap(9.5, 36, breeches); tm.position.y = -24; th.add(tm);
      const kn = new THREE.Group(); kn.position.y = -50; th.add(kn); kn.rotation.set(0.95, 0, -s * 0.36);
      const shin = cap(7.6, 34, boots); shin.position.y = -22; kn.add(shin);
      const ft = new THREE.Group(); ft.position.y = -45; kn.add(ft); ft.rotation.x = -0.35;
      const foot = cap(5.5, 14, boots); foot.rotation.x = Math.PI / 2; foot.position.z = 6; ft.add(foot);
      const heel = mesh(new THREE.BoxGeometry(9, 4, 6), boots); heel.position.set(0, -5, -2); ft.add(heel);
      const top = mesh(new THREE.CylinderGeometry(8.6, 8.4, 4, 14), boots); top.position.y = -2; kn.add(top);
      const st = mesh(new THREE.TorusGeometry(8, 1.4, 8, 20), metal); st.position.set(0, -2, 6); st.rotation.y = Math.PI / 2; ft.add(st);
      buckleL.push({ st, bar: null, side: s });
    });
    return { group: g, rider: r, torso, hands, elbows, leathers: buckleL };
  }
  function buildBridle(model, head) {
    const g = new THREE.Group(); const v = new THREE.Vector3(); let nose = null;
    model.traverse(o => { if (!o.isSkinnedMesh || /006/.test(o.material.name)) return; const pos = o.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) { o.getVertexPosition(i, v); v.applyMatrix4(o.matrixWorld); if (!nose || v.z > nose.z) nose = v.clone(); } });
    const poll = head.getWorldPosition(new THREE.Vector3()), axis = nose.clone().sub(poll), len = axis.length(); axis.normalize();
    const strap = M("#3a2414", { roughness: 0.6 }), metal = M("#c9ccd1", { metalness: 0.8, roughness: 0.3 });
    const ring = (t, r, w) => { const m = mesh(new THREE.TorusGeometry(r, 3, 6, 24), strap); m.position.copy(poll).addScaledVector(axis, len * t); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), axis); m.scale.set(w, 1.1, 1); g.add(m); return m; };
    ring(0.72, 30, 0.75);                    // muserolle
    ring(0.12, 36, 0.8);                     // têtière / frontal
    const bits = [-1, 1].map(s => { const b = mesh(new THREE.TorusGeometry(6, 1.6, 6, 12), metal); b.position.copy(poll).addScaledVector(axis, len * 0.86); b.position.x += s * 22; b.position.y -= 14; b.rotation.y = Math.PI / 2; g.add(b); return b; });
    return { group: g, bits };
  }

  // Transition d'allure : fondu de 0,6 s (courbe douce), qui repart du mélange en cours
  const TRANS = reduce ? 0.001 : 0.6; let trans = null;
  function setGait(g) { if (!GAITS[g] || g === cur) return; cur = g; if (horse) trans = { from: { ...horse.w }, t: 0 }; }

  // ---- Caméra : glisser pour tourner autour ----
  let drag = null;
  cv.addEventListener("pointerdown", e => { drag = { x: e.clientX, yaw }; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener("pointermove", e => { if (drag) yaw = drag.yaw + (e.clientX - drag.x) * 0.01; });
  const end = () => { drag = null; }; cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end);
  const camPos = new THREE.Vector3(), look = new THREE.Vector3(), tmp = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3();
  const VIEWS = { cote: [0, 1.55, 5.0], derriere: [Math.PI / 2, 1.9, 5.0], devant: [-Math.PI / 2, 1.5, 5.0] };

  function frame() {
    if (stopped) return;
    raf = requestAnimationFrame(frame);
    const raw = clock.getDelta(), dt = Math.min(raw, 0.05), k = paused ? 0 : speed;
    // Qualité adaptative : si l'appareil peine, on allège (résolution, puis ombres et reflets)
    perf.t += raw; perf.n++;
    if (perf.t > 1.5) { const ms = perf.t / perf.n * 1000; perf.t = 0; perf.n = 0;
      if (ms > 40 && perf.level === 0) { perf.level = 1; renderer.setPixelRatio(1); onResize(); }
      else if (ms > 40 && perf.level === 1) { perf.level = 2; renderer.shadowMap.enabled = false; scene.environment = null; scene.traverse(o => { if (o.material) [].concat(o.material).forEach(m => m.needsUpdate = true); }); } }
    let v = 0;
    if (horse) {
      // mélange progressif des allures (0,4 s), cadence et vitesse cohérentes avec la longueur de foulée
      const W = horse.w; let T = 0, sw = 0;
      if (trans) { trans.t += dt * k; const x = Math.min(1, trans.t / TRANS), e = x * x * (3 - 2 * x); for (const g in W) W[g] = trans.from[g] * (1 - e) + (g === cur ? e : 0); if (x >= 1) trans = null; }
      for (const g in W) sw += W[g];
      for (const g in W) { W[g] /= sw; T += W[g] * GAITS[g].T; v += W[g] * horse.R.stride(g) * horse.unit / GAITS[g].T; }
      horse.phase = (horse.phase + dt * k / T) % 1;
    }
    if (!reduce) angle += v / R_TRACK * dt * k;
    const px = Math.cos(angle) * R_TRACK, pz = Math.sin(angle) * R_TRACK;
    if (horse) {
      horse.root.position.set(px, 0, pz);
      horse.root.rotation.y = -angle;                       // le nez dans le sens de la marche
      horse.mixer.update(dt * k);
      horse.root.updateMatrixWorld(true);
      horse.R.pose(horse.phase, horse.w);
      // Cavalière : trot enlevé (se lève sur un bipède diagonal, se rassoit sur l'autre), équilibre au galop
      const ph = horse.phase;
      const post = cur === "trot" ? Math.max(0, Math.sin(ph * Math.PI * 2)) : 0;
      rider.posting += ((cur === "galop" ? 18 : post * 22) - rider.posting) * Math.min(1, dt * 12);
      rider.group.position.y = 16 + rider.posting * 2.35;
      const lean = cur === "galop" ? 0.42 : cur === "trot" ? 0.18 * post : 0.05;
      rider.torso.rotation.x += (lean - rider.torso.rotation.x) * Math.min(1, dt * 8);
      // les mains accompagnent le mouvement de l'encolure (contact moelleux)
      const nod = horse.R.nod(); rider.elbows.forEach(e => { e.rotation.x += ((-1.05 - nod * 1.6) - e.rotation.x) * Math.min(1, dt * 10); });
      horse.root.updateMatrixWorld(true);
      for (const r of reins) { r.bit.getWorldPosition(a); r.hand.getWorldPosition(b); const L = a.distanceTo(b);
        r.m.position.copy(a).add(b).multiplyScalar(0.5); r.m.scale.set(0.012, L, 0.012); r.m.quaternion.setFromUnitVectors(tmp.set(0, 1, 0), b.sub(a).normalize()); }
      for (const l of leathers) { l.bar.getWorldPosition(a); l.st.getWorldPosition(b); const L = a.distanceTo(b);
        l.m.position.copy(a).add(b).multiplyScalar(0.5); l.m.scale.set(0.018, L, 0.004); l.m.quaternion.setFromUnitVectors(tmp.set(0, 1, 0), b.sub(a).normalize()); }
      // poussière : quand un sabot se pose sur le sable
      for (const f of feet) { f.b.getWorldPosition(a); if (!reduce && f.y > 0.07 && a.y <= 0.07 && cur !== "arret" && k > 0) puff(a, cur === "galop" ? 1.5 : cur === "trot" ? 1 : 0.45); f.y = a.y; }
    }
    for (const d of dust) if (d.life > 0) { d.life -= dt * 1.1; d.s.position.addScaledVector(d.vel, dt); d.vel.y -= dt * 0.3; const sz = 0.12 + (1 - d.life) * 0.45; d.s.scale.set(sz, sz, sz); d.s.material.opacity = Math.max(0, d.life) * 0.55; if (d.life <= 0) d.s.visible = false; }
    // caméra qui suit, à l'extérieur de la piste
    const [, h, d] = VIEWS[view] || VIEWS.cote, ca = Math.cos(angle), sa = Math.sin(angle);
    const off = view === "derriere" ? [sa, -ca] : view === "devant" ? [-sa, ca] : [-ca, -sa];   // côté (depuis le centre de la carrière), derrière ou devant
    const phi = Math.atan2(off[0], off[1]) + yaw;
    intro = Math.max(0, intro - dt * 0.6); const di = d * (1 + 0.9 * intro * intro), hi = h + 1.6 * intro * intro;   // arrivée : la caméra s'approche en douceur
    camPos.set(px + Math.sin(phi) * di, hi, pz + Math.cos(phi) * di);
    if (reduce) cam.position.copy(camPos); else cam.position.lerp(camPos, Math.min(1, dt * 4) || 1);
    look.set(px, 0.9, pz); cam.lookAt(look);
    sun.position.set(px + 6, 12, pz + 4); sun.target.position.set(px, 0, pz);
    renderer.render(scene, cam);
  }
  cam.position.set(R_TRACK - 5, 1.6, 0);
  frame();

  function onResize() { const w = el.clientWidth || W0, h = Math.round(w * H0 / W0); renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
  window.addEventListener("resize", onResize);

  return {
    setGait,
    setMotion(p, s) { paused = !!p; speed = s > 0 ? s : 1; },
    setView(v) { if (VIEWS[v]) { view = v; yaw = 0; } },
    stop() {
      stopped = true; cancelAnimationFrame(raf); window.removeEventListener("resize", onResize);
      scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach(m => m.dispose()); });
      renderer.dispose(); renderer.forceContextLoss();
    }
  };
}
