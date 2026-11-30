import * as T3 from "three";
import { reducedMotion } from "../animations";
import { GAITS } from "./gaits.js";
import { rnd } from "./illustrations.js";

type Gait = keyof typeof GAITS;
type View = "cote" | "derriere" | "devant";
type CoatColors = {
  body: string;
  mane: string;
  hoof?: string;
  points?: string;
  dapple?: boolean;
  pie?: boolean;
  spots?: boolean;
};

/* =========================================================
   Balade en 3D (three.js)
   ========================================================= */
const KEYS3D = {
  up:   { pas: [[0, 15], [.62, -15], [.81, -1], [1, 15]], trot: [[0, 15], [.62, -15], [.81, -1], [1, 15]], galop: [[0, 26], [.5, -24], [.72, 4], [1, 26]] },
  kneeF: { pas: [[0, 0], [.58, 0], [.74, -48], [.9, -8], [1, 0]], trot: [[0, 0], [.56, 0], [.72, -70], [.9, -10], [1, 0]], galop: [[0, 0], [.48, 0], [.66, -95], [.86, -15], [1, 0]] },
  kneeH: { pas: [[0, 0], [.58, 0], [.74, 32], [.9, 6], [1, 0]], trot: [[0, 0], [.56, 0], [.72, 42], [.9, 8], [1, 0]], galop: [[0, 0], [.48, 0], [.66, 55], [.86, 10], [1, 0]] }
};
const SPEED3D = { arret: 0, pas: 1.6, trot: 3.4, galop: 6.2 };
function interp(keys: number[][], u: number) {
  for (let i = 1; i < keys.length; i++) if (u <= keys[i][0]) {
    const [a, va] = keys[i - 1], [b, vb] = keys[i], k = (u - a) / (b - a || 1);
    return va + (vb - va) * (.5 - Math.cos(Math.PI * k) / 2);
  }
  return keys[keys.length - 1][1];
}

export function mount3D(box: HTMLElement, colors: CoatColors, gait: Gait) {
  let W = box.clientWidth || 600, H = box.clientHeight || Math.round(W * .625);
  let renderer: T3.WebGLRenderer;
  try { renderer = new T3.WebGLRenderer({ antialias: true }); } catch { return null; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(W, H, false); renderer.shadowMap.enabled = true; renderer.shadowMap.type = T3.PCFSoftShadowMap;
  renderer.outputColorSpace = T3.SRGBColorSpace;
  renderer.toneMapping = T3.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  box.innerHTML = ""; box.appendChild(renderer.domElement);
  renderer.domElement.setAttribute("role", "img");
  renderer.domElement.setAttribute("aria-label", "Une cavalière et son poney dans la carrière");

  const scene = new T3.Scene();
  scene.background = new T3.Color("#9fd0ee"); scene.fog = new T3.Fog("#cfe7f2", 24, 70);
  const cam = new T3.PerspectiveCamera(40, W / H, .1, 200);
  scene.add(new T3.HemisphereLight("#ffffff", "#6f9f55", .6));
  const sun = new T3.DirectionalLight("#fff1d6", 1.1); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 30 });
  sun.shadow.bias = -.0005; scene.add(sun, sun.target);

  const M = (c: T3.ColorRepresentation, r = .75, extra: T3.MeshStandardMaterialParameters = {}) => new T3.MeshStandardMaterial(Object.assign({ color: c, roughness: r }, extra));
  const mesh = <Material extends T3.Material>(geo: T3.BufferGeometry, mat: Material, shadow = true) => { const m = new T3.Mesh(geo, mat); m.castShadow = shadow; m.receiveShadow = true; return m; };
  const SPH = new T3.SphereGeometry(1, 32, 20);
  const ell = (sx: number, sy: number, sz: number, mat: T3.Material, x = 0, y = 0, z = 0, rx = 0) => { const m = mesh(SPH, mat); m.scale.set(sx, sy, sz); m.position.set(x, y, z); m.rotation.x = rx; return m; };
  const cyl = (rt: number, rb: number, h: number, mat: T3.Material, seg = 14) => mesh(new T3.CylinderGeometry(rt, rb, h, seg), mat);

  /* ---------- Texture de la robe (poils, pommelures, taches) ---------- */
  function coatTexture() {
    const cv = document.createElement("canvas"); cv.width = cv.height = 512; const x = cv.getContext("2d")!;
    x.fillStyle = colors.body; x.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 2600; i++) {
      const px = rnd(i + 2000) * 512, py = rnd(i + 5000) * 512;
      x.strokeStyle = rnd(i + 8000) > .5 ? "rgba(255,255,255,.07)" : "rgba(0,0,0,.08)"; x.lineWidth = 1.2;
      x.beginPath(); x.moveTo(px, py); x.lineTo(px + 3, py + 7); x.stroke();
    }
    if (colors.dapple) for (let i = 0; i < 70; i++) { x.fillStyle = "rgba(255,255,255,.35)"; x.beginPath(); x.arc(rnd(i + 90) * 512, rnd(i + 190) * 512, 8 + rnd(i + 290) * 14, 0, 7); x.fill(); }
    if (colors.pie) { x.fillStyle = "#f4f2ec"; [[120, 260, 90], [360, 230, 110], [250, 420, 80], [60, 120, 60], [440, 80, 70]].forEach(([a, b, r]) => { x.beginPath(); x.ellipse(a, b, r, r * .8, .4, 0, 7); x.fill(); }); }
    if (colors.spots) for (let i = 0; i < 260; i++) { x.fillStyle = "rgba(58,44,36,.9)"; x.beginPath(); x.arc(rnd(i + 900) * 512, rnd(i + 1900) * 512, 3 + rnd(i + 2900) * 6, 0, 7); x.fill(); }
    const t = new T3.CanvasTexture(cv); t.wrapS = t.wrapT = T3.RepeatWrapping;
    t.colorSpace = T3.SRGBColorSpace;
    t.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    return t;
  }

  /* ---------- Décor ---------- */
  const grass = mesh(new T3.CircleGeometry(80, 48), M("#86c06b", 1), false); grass.rotation.x = -Math.PI / 2; scene.add(grass);
  const sand = mesh(new T3.RingGeometry(5.6, 11, 72), M("#e0cb9c", 1), false); sand.rotation.x = -Math.PI / 2; sand.position.y = .01; scene.add(sand);
  const inner = mesh(new T3.CircleGeometry(5.6, 48), M("#9ccf82", 1), false); inner.rotation.x = -Math.PI / 2; inner.position.y = .012; scene.add(inner);
  const wood = M("#9c7450", .9), white = M("#f4f1ea", .6), red = M("#d64535", .6);
  for (let i = 0; i < 44; i++) { const a = i / 44 * Math.PI * 2, p = cyl(.07, .08, 1.2, wood, 8); p.position.set(Math.cos(a) * 11.4, .6, Math.sin(a) * 11.4); scene.add(p); }
  [.55, .95].forEach(h => { const r = mesh(new T3.TorusGeometry(11.4, .045, 6, 120), white); r.rotation.x = Math.PI / 2; r.position.y = h; scene.add(r); });
  // Barres au sol sur la piste
  [.9, 2.6, 4.3].forEach(a => {
    const g = new T3.Group();
    for (let k = -1; k <= 1; k++) {
      const pole = cyl(.06, .06, 2.2, k === 0 ? red : white, 10); pole.rotation.z = Math.PI / 2; pole.position.set(0, .07, k * .9); g.add(pole);
    }
    g.position.set(Math.cos(a) * 8.3, 0, Math.sin(a) * 8.3); g.rotation.y = -a; scene.add(g);
  });
  // Herbe
  const tuftGeo = new T3.ConeGeometry(.06, .3, 4), tufts = new T3.InstancedMesh(tuftGeo, M("#5f9e45", 1), 500), dm = new T3.Object3D();
  for (let i = 0; i < 500; i++) { const a = rnd(i + 3000) * 6.28, d = 12 + rnd(i + 3500) * 22; dm.position.set(Math.cos(a) * d, .12, Math.sin(a) * d); dm.rotation.z = (rnd(i) - .5) * .4; dm.updateMatrix(); tufts.setMatrixAt(i, dm.matrix); }
  scene.add(tufts);
  for (let i = 0; i < 28; i++) {
    const a = rnd(i + 500) * Math.PI * 2, d = 17 + rnd(i + 600) * 22, s = .8 + rnd(i + 700) * .9, t = new T3.Group();
    const trunk = cyl(.18 * s, .25 * s, 1.6 * s, M("#7a5a3a"), 8); trunk.position.y = .8 * s;
    const leaves = mesh(new T3.ConeGeometry(1.3 * s, 3 * s, 10), M(["#3f8a4a", "#4f9c55", "#367a40"][i % 3], .9)); leaves.position.y = 2.9 * s;
    t.add(trunk, leaves); t.position.set(Math.cos(a) * d, 0, Math.sin(a) * d); scene.add(t);
  }
  for (let i = 0; i < 6; i++) {
    const c = new T3.Group(), mat = new T3.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: .9 });
    for (let k = 0; k < 3; k++) { const b = new T3.Mesh(SPH, mat); b.scale.setScalar(1.4 + k * .3); b.position.set(k * 1.6 - 1.6, k === 1 ? .5 : 0, 0); c.add(b); }
    const a = i / 6 * Math.PI * 2; c.position.set(Math.cos(a) * 45, 16 + (i % 3) * 3, Math.sin(a) * 45); scene.add(c);
  }
  // Poussière
  const dustMat = new T3.MeshBasicMaterial({ color: "#d8c39a", transparent: true, opacity: .6, depthWrite: false });
  const dust = Array.from({ length: 24 }, () => { const m = new T3.Mesh(SPH, dustMat.clone()); m.visible = false; scene.add(m); return { m, life: 0, big: false }; });
  let dustI = 0;
  const puff = (p: T3.Vector3, big: boolean) => { const d = dust[dustI++ % dust.length]; d.m.position.copy(p); d.m.position.y = .08; d.life = 1; d.big = big; d.m.visible = true; };

  /* ---------- Le poney ---------- */
  const coatMat = M("#ffffff", .62, { map: coatTexture() });
  const legMat = M(colors.body, .62), maneMat = M(colors.mane, .85), hoofMat = M(colors.hoof || "#3b3430", .45);
  const pointsMat = colors.points ? M(colors.points, .62) : legMat, darkMat = M("#140d0a", .25);
  const leather = M("#5a3418", .55), metal = M("#c9cdd1", .3, { metalness: .8 });
  const horse3 = new T3.Group(); scene.add(horse3);
  const body = new T3.Group(); body.position.y = 1.2; horse3.add(body);
  // Surface lisse balayée le long d'une courbe : sections elliptiques de largeur ws et hauteur hs
  const sweep = (pts: number[][], ws: number[], hs: number[], segs: number, radial: number, mat: T3.Material) => {
    const curve = new T3.CatmullRomCurve3(pts.map(p => new T3.Vector3(p[0], p[1], p[2])), false, "catmullrom", .5);
    const n = pts.length - 1, pos = [], uv = [], idx = [];
    const X = new T3.Vector3(1, 0, 0), N = new T3.Vector3(), Tg = new T3.Vector3(), P = new T3.Vector3();
    const at = (arr: number[], t: number) => { const f = t * n, i = Math.min(n - 1, Math.floor(f)), k = f - i, s = k * k * (3 - 2 * k); return arr[i] + (arr[i + 1] - arr[i]) * s; };
    for (let j = 0; j <= segs; j++) {
      const t = j / segs; curve.getPoint(t, P); curve.getTangent(t, Tg); N.crossVectors(Tg, X).normalize();
      const w = at(ws, t), h = at(hs, t);
      for (let i = 0; i <= radial; i++) {
        const a = i / radial * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a);
        pos.push(P.x + c * w, P.y + N.y * sn * h, P.z + N.z * sn * h); uv.push(i / radial, t * 2);
      }
    }
    for (let j = 0; j < segs; j++) for (let i = 0; i < radial; i++) {
      const a = j * (radial + 1) + i, b = a + radial + 1, c = a + 1, d = b + 1;
      idx.push(a, c, b, c, d, b);
    }
    const g = new T3.BufferGeometry();
    g.setAttribute("position", new T3.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new T3.Float32BufferAttribute(uv, 2));
    g.setIndex(idx); g.computeVertexNormals();
    const m = mesh(g, mat); m.userData.curve = curve; return { mesh: m, curve, dimensions: (t: number) => [at(ws, t), at(hs, t)] as const };
  };
  // Tronc, encolure et tête : une seule surface continue
  const SP = [[0, .14, -1.02], [0, .21, -.72], [0, .15, -.2], [0, .11, .35], [0, .22, .72], [0, .56, .98], [0, .9, 1.13], [0, 1.03, 1.2], [0, .86, 1.42], [0, .66, 1.58]];
  const SW = [.2, .42, .44, .4, .27, .16, .12, .12, .115, .085];
  const SH = [.22, .42, .44, .45, .38, .23, .16, .15, .13, .1];
  const trunk = sweep(SP, SW, SH, 84, 30, coatMat); body.add(trunk.mesh);
  const spine = trunk.curve;
  const onSpine = (t: number, side: number, up: number) => { const p = spine.getPoint(t), tg = spine.getTangent(t), nn = new T3.Vector3().crossVectors(tg, new T3.Vector3(1, 0, 0)).normalize(), [w, h] = trunk.dimensions(t); return new T3.Vector3(side * w, 0, 0).add(p).add(nn.multiplyScalar(up * h)); };
  body.add(ell(.2, .22, .16, coatMat, 0, .14, -1.03));               // fesse
  body.add(ell(.085, .1, .09, coatMat, 0, .66, 1.59));                // bout du nez
  body.add(ell(.135, .12, .15, coatMat, 0, .86, 1.29));               // joues (ganaches)
  [-1, 1].forEach(sd => { body.add(ell(.13, .3, .24, coatMat, sd * .29, .1, .5, -.3)); body.add(ell(.17, .32, .3, coatMat, sd * .3, .08, -.66, .2)); }); // épaules, cuisses
  const ears: T3.Group[] = [];
  [-1, 1].forEach(sd => {
    const ear = new T3.Group(); ear.position.set(sd * .065, 1.15, 1.17); body.add(ear);
    const e = mesh(new T3.ConeGeometry(.05, .2, 12), coatMat); e.scale.z = .5; e.position.y = .09; e.rotation.set(.25, 0, -sd * .15); ear.add(e); ears.push(ear);
    const eye = ell(.03, .026, .036, darkMat, sd * .118, .98, 1.3); body.add(eye);
    const glint = new T3.Mesh(new T3.SphereGeometry(.008, 6, 6), new T3.MeshBasicMaterial({ color: "#ffffff" })); glint.position.set(sd * .143, .992, 1.312); body.add(glint);
    body.add(ell(.02, .03, .022, darkMat, sd * .06, .69, 1.63));      // naseaux
  });
  for (let i = 0; i < 6; i++) { const f = mesh(new T3.BoxGeometry(.016, .12, .02), maneMat); f.position.set((i - 2.5) * .014, 1.1, 1.24); f.rotation.x = 1.0; body.add(f); }
  // Filet : muserolle et frontal suivent l'axe de la tête
  const headAxis = new T3.Vector3(0, -.2, .16).normalize(), Z = new T3.Vector3(0, 0, 1);
  const nose = mesh(new T3.TorusGeometry(.125, .013, 6, 28), leather); nose.position.set(0, .78, 1.46); nose.quaternion.setFromUnitVectors(Z, headAxis); body.add(nose);
  const brow = mesh(new T3.TorusGeometry(.13, .011, 6, 28), M("#e9e2d2", .5)); brow.position.set(0, 1.04, 1.24); brow.quaternion.setFromUnitVectors(Z, new T3.Vector3(0, .35, 1).normalize()); body.add(brow);
  [-1, 1].forEach(sd => { const ck = cyl(.011, .011, .36, leather, 6); ck.position.set(sd * .12, .9, 1.38); ck.rotation.x = -.95; body.add(ck); });
  const bitL = new T3.Object3D(), bitR = new T3.Object3D(); bitL.position.set(.095, .63, 1.53); bitR.position.set(-.095, .63, 1.53); body.add(bitL, bitR);
  // Crinière en mèches le long du dessus de l'encolure
  const maneStrands: T3.Group[] = [];
  for (let i = 0; i < 26; i++) {
    const t = .5 + i * .27 / 25, p = onSpine(t, -.25, .97);
    const s = new T3.Group(); s.position.copy(p); body.add(s);
    const m = mesh(new T3.BoxGeometry(.022, .17 + rnd(i) * .06, .05), maneMat); m.position.set(-.04, -.06, 0); m.rotation.z = .45 + rnd(i + 3) * .2; s.add(m); maneStrands.push(s);
  }
  // Queue
  const tail = new T3.Group(); tail.position.set(0, .26, -1.1); tail.rotation.x = -2.92; body.add(tail);
  const dock = cyl(.06, .095, .3, coatMat, 14); dock.position.y = .15; tail.add(dock);
  const tailHair = new T3.Group(); tailHair.position.y = .26; tail.add(tailHair);
  for (let k = 0; k < 18; k++) { const h = mesh(new T3.ConeGeometry(.045 + rnd(k) * .035, .78 + rnd(k + 2) * .2, 8), maneMat); h.rotation.set(Math.PI + (rnd(k + 8) - .5) * .25, 0, (rnd(k + 9) - .5) * .25); h.position.set((rnd(k + 4) - .5) * .12, .4, (rnd(k + 6) - .5) * .12); tailHair.add(h); }
  // Tapis, selle, sangle (posés sur le nouveau dos)
  const pad = mesh(new T3.BoxGeometry(.94, .04, .74), M("#244f8a", .8)); pad.position.set(0, .57, .12); pad.rotation.x = .04; body.add(pad);
  const seat = ell(.34, .09, .32, M("#8a4f28", .45), 0, .63, .12); body.add(seat);
  body.add(ell(.16, .09, .08, M("#8a4f28", .45), 0, .69, .4), ell(.2, .1, .08, M("#8a4f28", .45), 0, .7, -.17));
  [-1, 1].forEach(sd => { const fl = mesh(new T3.BoxGeometry(.02, .38, .32), M("#6e3d1c", .5)); fl.position.set(sd * .45, .38, .16); fl.rotation.z = sd * .12; body.add(fl); });
  const girth = mesh(new T3.TorusGeometry(.45, .03, 6, 36), M("#3a2a1a", .6)); girth.scale.set(1, 1.02, 1); girth.position.set(0, .11, .32); body.add(girth);

  // Jambes lisses : avant-bras/cuisse, puis genou/jarret, canon, boulet, paturon et sabot
  const legs: { up: T3.Group; knee: T3.Group; front: boolean; key: keyof typeof GAITS.pas.ph; foot: T3.Object3D; down: boolean }[] = [];
  const mkLeg = (x: number, z: number, front: boolean, key: keyof typeof GAITS.pas.ph) => {
    const up = new T3.Group(); up.position.set(x, -.12, z); body.add(up);
    up.add(sweep([[0, .12, 0], [0, -.05, 0], [0, -.3, 0], [0, -.56, 0]], front ? [.12, .11, .08, .066] : [.17, .15, .1, .062], front ? [.15, .13, .085, .07] : [.21, .19, .12, .075], 24, 18, legMat).mesh);
    const knee = new T3.Group(); knee.position.y = -.56; up.add(knee);
    knee.add(sweep([[0, .03, 0], [0, -.06, 0], [0, -.36, 0], [0, -.43, .006], [0, -.5, .025]], [.068, .05, .044, .058, .046], [.078, .056, .05, .066, .05], 16, 12, pointsMat).mesh);
    const hf = cyl(.058, .082, .09, hoofMat, 18); hf.position.set(0, -.55, .04); knee.add(hf);
    const foot = new T3.Object3D(); foot.position.set(0, -.6, .04); knee.add(foot);
    legs.push({ up, knee, front, key, foot, down: false });
  };
  mkLeg(.2, .62, true, "LF"); mkLeg(-.2, .62, true, "RF"); mkLeg(.22, -.62, false, "LH"); mkLeg(-.22, -.62, false, "RH");

  /* ---------- La cavalière ---------- */
  const rider = new T3.Group(); rider.position.set(0, .72, .1); body.add(rider);
  const shirt = M("#e2507a", .7), pants = M("#f1ece0", .7), boots = M("#1d1a18", .4), skin = M("#f2c9a5", .7), helmet = M("#1f3a66", .35);
  const torso = new T3.Group(); rider.add(torso);
  torso.add(ell(.17, .1, .12, pants, 0, .02, 0));
  const chest = cyl(.13, .15, .42, shirt); chest.position.y = .25; torso.add(chest);
  const hd = new T3.Group(); hd.position.y = .58; torso.add(hd);
  const cap3 = mesh(new T3.SphereGeometry(.125, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), helmet); cap3.position.y = .02; hd.add(ell(.11, .12, .11, skin), cap3);
  const visor = ell(.08, .015, .06, helmet, 0, .03, .12); hd.add(visor);
  const hair = ell(.07, .09, .05, M("#6b4022", .8), 0, -.07, -.1); hd.add(hair);
  const handL = new T3.Object3D(), handR = new T3.Object3D(); handL.position.set(.09, .2, .3); handR.position.set(-.09, .2, .3); torso.add(handL, handR);
  [-1, 1].forEach(sd => {
    const arm = cyl(.035, .035, .34, shirt, 8); arm.position.set(sd * .14, .3, .14); arm.rotation.x = 1.0; arm.rotation.z = sd * .2; torso.add(arm);
    const hand = ell(.035, .035, .035, skin, sd * .09, .2, .3); torso.add(hand);
    const thigh = cyl(.06, .055, .4, pants, 10); thigh.position.set(sd * .27, -.1, .12); thigh.rotation.set(-.9, 0, sd * .45); rider.add(thigh);
    const shin = cyl(.05, .045, .38, boots, 10); shin.position.set(sd * .4, -.38, .2); shin.rotation.set(.15, 0, sd * .08); rider.add(shin);
    const foot = ell(.05, .04, .09, boots, sd * .42, -.58, .26); rider.add(foot);
    const iron = mesh(new T3.TorusGeometry(.06, .012, 6, 16), metal); iron.position.set(sd * .42, -.6, .24); iron.rotation.y = Math.PI / 2; rider.add(iron);
    const leatherS = cyl(.012, .012, .5, leather, 6); leatherS.position.set(sd * .41, -.33, .2); rider.add(leatherS);
  });
  // Rênes (recalculées à chaque image)
  const reinMat = M("#3a210f", .6), reins = [cyl(.012, .012, 1, reinMat, 6), cyl(.012, .012, 1, reinMat, 6)];
  reins.forEach(r => scene.add(r));
  const A = new T3.Vector3(), B = new T3.Vector3(), direction = new T3.Vector3(), UP = new T3.Vector3(0, 1, 0);
  const between = (m: T3.Mesh, a: T3.Vector3, b: T3.Vector3) => { m.position.copy(a).add(b).multiplyScalar(.5); direction.subVectors(b, a); m.scale.set(1, direction.length(), 1); m.quaternion.setFromUnitVectors(UP, direction.normalize()); };

  /* ---------- Animation ---------- */
  let g = gait, ang = 0, yawUser = 0, view: View = "cote", last = performance.now(), t = 0;
  let drag: number | null = null;
  const minimalMotion = reducedMotion();
  let paused = minimalMotion, speed = 1, frameId: number | undefined;
  let stopped = false;
  let travelSpeed = paused ? 0 : SPEED3D[gait];

  function scheduleFrame() {
    if (stopped || frameId !== undefined) return;
    frameId = requestAnimationFrame(frame);
  }
  // Qualité automatique : si l'appareil peine, on baisse la résolution, puis on enlève ombres et herbe
  let qFrames = 0, qTime = 0, qLevel = 0;
  const cv = renderer.domElement;
  cv.addEventListener("pointerdown", e => { drag = e.clientX; try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
  cv.addEventListener("pointermove", e => {
    if (drag === null) return;
    yawUser += (e.clientX - drag) * .01;
    drag = e.clientX;
    scheduleFrame();
  });
  for (const event of ["pointerup", "pointercancel", "lostpointercapture"]) {
    cv.addEventListener(event, () => { drag = null; });
  }
  const resize = () => {
    W = box.clientWidth || W;
    H = box.clientHeight || H;
    cam.aspect = W / H;
    cam.updateProjectionMatrix();
    renderer.setSize(W, H, false);
    scheduleFrame();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(box);
  const R = 8.3, tmp = new T3.Vector3(), fp = new T3.Vector3();
  const VIEWS = { cote: Math.PI / 2, derriere: Math.PI, devant: 0 };
  function frame(now: number) {
    frameId = undefined;
    const rawDt = (now - last) / 1000;
    const cameraDt = Math.min(.05, rawDt);
    const dt = paused ? 0 : cameraDt * speed;
    last = now;
    t += dt;
    if (!paused && rawDt < .25) { qFrames++; qTime += rawDt; }
    if (qTime > 1.5 && qLevel < 2) {
      const fps = qFrames / qTime; qFrames = 0; qTime = 0;
      if (fps < 28) {
        qLevel++;
        if (qLevel === 1) renderer.setPixelRatio(1);
        if (qLevel === 2) { sun.castShadow = false; tufts.visible = false; renderer.setPixelRatio(.75); }
        renderer.setSize(W, H, false);
      }
    }
    const G = GAITS[g];
    const poseBlend = minimalMotion || paused ? 1 : 1 - Math.exp(-22 * dt);
    travelSpeed = T3.MathUtils.damp(travelSpeed, SPEED3D[g], 7, dt);
    ang += travelSpeed * dt / R;
    const px = Math.cos(ang) * R, pz = Math.sin(ang) * R;
    horse3.position.set(px, 0, pz); horse3.rotation.y = -ang;
    const ph2 = (t / (G.T || 1)) * Math.PI * 2;
    if (g === "arret") {
      legs.forEach(l => { l.up.rotation.x *= 1 - poseBlend; l.knee.rotation.x *= 1 - poseBlend; });
      body.position.y = 1.2 + Math.sin(t * 1.6) * .006; body.rotation.x *= .9;
      tail.rotation.z = Math.sin(t * 2.2) * .25; tail.rotation.x = -2.92;
      ears.forEach((e, i) => e.rotation.x = (Math.sin(t * .8 + i * 2) > .85 ? -.5 : 0) * .8 + e.rotation.x * .2);
      rider.position.y = .72; torso.rotation.x = 0;
    } else {
      const activeGait = g;
      const footfall = GAITS[activeGait];
      legs.forEach(l => {
        const u = (t / footfall.T + footfall.ph[l.key]) % 1;
        l.up.rotation.x = T3.MathUtils.lerp(l.up.rotation.x, -interp(KEYS3D.up[activeGait], u) * Math.PI / 180, poseBlend);
        l.knee.rotation.x = T3.MathUtils.lerp(l.knee.rotation.x, -interp(l.front ? KEYS3D.kneeF[activeGait] : KEYS3D.kneeH[activeGait], u) * Math.PI / 180, poseBlend);
        const down = u < .5;
        if (down && !l.down && g !== "pas") { l.foot.getWorldPosition(fp); puff(fp, g === "galop"); }
        l.down = down;
      });
      if (g === "galop") {
        body.rotation.x = Math.sin(ph2) * .07; body.position.y = 1.24 + Math.sin(ph2) * .06;
        rider.position.y = .79; torso.rotation.x = .35 - body.rotation.x;
      } else if (g === "trot") {
        body.rotation.x = 0; body.position.y = 1.2 + Math.abs(Math.sin(ph2)) * .07;
        rider.position.y = .72 + Math.max(0, Math.sin(ph2)) * .14; torso.rotation.x = .12;
      } else {
        body.rotation.x = 0; body.position.y = 1.2 + Math.abs(Math.sin(ph2)) * .02;
        rider.position.y = .72; torso.rotation.x = .02 + Math.sin(ph2 * 2) * .03;
      }
      tail.rotation.x = -2.92 + (g === "galop" ? .45 : g === "trot" ? .18 : .05); tail.rotation.z = Math.sin(t * 3) * .14;
      ears.forEach(e => e.rotation.x = -.15);
    }
    maneStrands.forEach((s, i) => s.rotation.x = Math.sin(t * (g === "galop" ? 9 : g === "trot" ? 6 : 2) + i * .5) * (g === "arret" ? .04 : .15));
    tailHair.rotation.x = Math.sin(t * 2.4) * .15;
    dust.forEach(d => { if (d.life > 0) { d.life -= dt * 1.4; const s = (1 - d.life) * (d.big ? .5 : .32) + .05; d.m.scale.set(s, s * .6, s); d.m.position.y += dt * .25; d.m.material.opacity = Math.max(0, d.life) * .55; if (d.life <= 0) d.m.visible = false; } });
    horse3.updateMatrixWorld(true);
    bitL.getWorldPosition(A); handL.getWorldPosition(B); between(reins[0], A, B);
    bitR.getWorldPosition(A); handR.getWorldPosition(B); between(reins[1], A, B);
    const camA = -ang + VIEWS[view] + yawUser, d = view === "devant" ? 7.6 : 6.6;
    tmp.set(px + Math.sin(camA) * d, 2.4, pz + Math.cos(camA) * d);
    const cameraStillMoving = cam.position.distanceToSquared(tmp) > .001;
    cam.position.lerp(tmp, minimalMotion || !cameraStillMoving ? 1 : 1 - Math.pow(.002, cameraDt));
    cam.lookAt(px, 1.2, pz);
    sun.position.set(px + 5, 10, pz + 4); sun.target.position.set(px, 0, pz);
    renderer.render(scene, cam);
    if (!paused || (!minimalMotion && cameraStillMoving)) scheduleFrame();
  }
  scheduleFrame();
  return {
    setGait: (next: Gait) => {
      if (g === next) return;
      g = next;
      t = 0;
      scheduleFrame();
    },
    setView: (next: View) => {
      view = next;
      yawUser = 0;
      scheduleFrame();
    },
    setMotion: (nextPaused: boolean, nextSpeed: number) => {
      if (paused !== nextPaused) last = performance.now();
      paused = nextPaused;
      speed = nextSpeed;
      scheduleFrame();
    },
    stop: () => {
      stopped = true;
      if (frameId !== undefined) cancelAnimationFrame(frameId);
      observer.disconnect();
      const geometries = new Set<T3.BufferGeometry>();
      const materials = new Set<T3.Material>();
      const textures = new Set<T3.Texture>();
      scene.traverse(object => {
        if (!(object instanceof T3.Mesh)) return;
        geometries.add(object.geometry);
        if (Array.isArray(object.material)) object.material.forEach(material => materials.add(material));
        else materials.add(object.material);
      });
      geometries.forEach(geometry => geometry.dispose());
      materials.forEach(material => {
        if ("map" in material && material.map instanceof T3.Texture) textures.add(material.map);
        material.dispose();
      });
      textures.forEach(texture => texture.dispose());
      if (sun.shadow.map) sun.shadow.map.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    }
  };
}
