/* =========================================================
   Balade en 3D (three.js)
   ========================================================= */
const KEYS3D = {
  up:   { pas: [[0, 15], [.62, -15], [.81, -1], [1, 15]], trot: [[0, 15], [.62, -15], [.81, -1], [1, 15]], galop: [[0, 26], [.5, -24], [.72, 4], [1, 26]] },
  kneeF: { pas: [[0, 0], [.58, 0], [.74, -48], [.9, -8], [1, 0]], trot: [[0, 0], [.56, 0], [.72, -70], [.9, -10], [1, 0]], galop: [[0, 0], [.48, 0], [.66, -95], [.86, -15], [1, 0]] },
  kneeH: { pas: [[0, 0], [.58, 0], [.74, 32], [.9, 6], [1, 0]], trot: [[0, 0], [.56, 0], [.72, 42], [.9, 8], [1, 0]], galop: [[0, 0], [.48, 0], [.66, 55], [.86, 10], [1, 0]] }
};
const SPEED3D = { arret: 0, pas: 1.6, trot: 3.4, galop: 6.2 };
function interp(keys, u) {
  for (let i = 1; i < keys.length; i++) if (u <= keys[i][0]) {
    const [a, va] = keys[i - 1], [b, vb] = keys[i], k = (u - a) / (b - a || 1);
    return va + (vb - va) * (.5 - Math.cos(Math.PI * k) / 2);
  }
  return keys[keys.length - 1][1];
}

function mount3D(box, colors, gait) {
  const T3 = window.THREE;
  let W = box.clientWidth || 600, H = box.clientHeight || Math.round(W * .625);
  let renderer;
  try { renderer = new T3.WebGLRenderer({ antialias: true }); } catch { return null; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(W, H, false); renderer.shadowMap.enabled = true; renderer.shadowMap.type = T3.PCFSoftShadowMap;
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

  const M = (c, r = .75, extra = {}) => new T3.MeshStandardMaterial(Object.assign({ color: c, roughness: r }, extra));
  const mesh = (geo, mat, shadow = true) => { const m = new T3.Mesh(geo, mat); m.castShadow = shadow; m.receiveShadow = true; return m; };
  const SPH = new T3.SphereGeometry(1, 22, 14);
  const ell = (sx, sy, sz, mat, x = 0, y = 0, z = 0, rx = 0) => { const m = mesh(SPH, mat); m.scale.set(sx, sy, sz); m.position.set(x, y, z); m.rotation.x = rx; return m; };
  const cyl = (rt, rb, h, mat, seg = 14) => mesh(new T3.CylinderGeometry(rt, rb, h, seg), mat);

  /* ---------- Texture de la robe (poils, pommelures, taches) ---------- */
  function coatTexture() {
    const cv = document.createElement("canvas"); cv.width = cv.height = 512; const x = cv.getContext("2d");
    x.fillStyle = colors.body; x.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 2600; i++) {
      const px = rnd(i + 2000) * 512, py = rnd(i + 5000) * 512;
      x.strokeStyle = rnd(i + 8000) > .5 ? "rgba(255,255,255,.07)" : "rgba(0,0,0,.08)"; x.lineWidth = 1.2;
      x.beginPath(); x.moveTo(px, py); x.lineTo(px + 3, py + 7); x.stroke();
    }
    if (colors.dapple) for (let i = 0; i < 70; i++) { x.fillStyle = "rgba(255,255,255,.35)"; x.beginPath(); x.arc(rnd(i + 90) * 512, rnd(i + 190) * 512, 8 + rnd(i + 290) * 14, 0, 7); x.fill(); }
    if (colors.pie) { x.fillStyle = "#f4f2ec"; [[120, 260, 90], [360, 230, 110], [250, 420, 80], [60, 120, 60], [440, 80, 70]].forEach(([a, b, r]) => { x.beginPath(); x.ellipse(a, b, r, r * .8, .4, 0, 7); x.fill(); }); }
    if (colors.spots) for (let i = 0; i < 260; i++) { x.fillStyle = "rgba(58,44,36,.9)"; x.beginPath(); x.arc(rnd(i + 900) * 512, rnd(i + 1900) * 512, 3 + rnd(i + 2900) * 6, 0, 7); x.fill(); }
    const t = new T3.CanvasTexture(cv); t.wrapS = t.wrapT = T3.RepeatWrapping; return t;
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
  const dust = Array.from({ length: 24 }, () => { const m = new T3.Mesh(SPH, dustMat.clone()); m.visible = false; scene.add(m); return { m, life: 0 }; });
  let dustI = 0;
  const puff = (p, big) => { const d = dust[dustI++ % dust.length]; d.m.position.copy(p); d.m.position.y = .08; d.life = 1; d.big = big; d.m.visible = true; };

  /* ---------- Le poney ---------- */
  const coatMat = M("#ffffff", .62, { map: coatTexture() });
  const legMat = M(colors.body, .62), maneMat = M(colors.mane, .85), hoofMat = M(colors.hoof || "#3b3430", .45);
  const pointsMat = colors.points ? M(colors.points, .62) : legMat, darkMat = M("#140d0a", .25);
  const leather = M("#5a3418", .55), metal = M("#c9cdd1", .3, { metalness: .8 });
  const horse3 = new T3.Group(); scene.add(horse3);
  const body = new T3.Group(); body.position.y = 1.2; horse3.add(body);
  [[.42, .42, .8, 0, 0, 0], [.38, .44, .36, 0, -.02, .62], [.45, .43, .45, 0, .06, -.58], [.13, .16, .32, 0, .37, .45], [.38, .3, .55, 0, -.17, .05]]
    .forEach(a => body.add(ell(a[0], a[1], a[2], coatMat, a[3], a[4], a[5])));
  [-1, 1].forEach(sd => { body.add(ell(.17, .33, .28, coatMat, sd * .27, .0, .52, -.35)); body.add(ell(.19, .36, .34, coatMat, sd * .28, -.04, -.62, .2)); });
  // Encolure et tête
  const neck = new T3.Group(); neck.position.set(0, .22, .74); neck.rotation.x = .72; body.add(neck);
  neck.add(ell(.17, .55, .28, coatMat, 0, .42, .02), ell(.1, .46, .13, coatMat, 0, .48, -.13));
  const head = new T3.Group(); head.position.set(0, .92, .04); neck.add(head);
  head.add(ell(.16, .16, .2, coatMat, 0, .04, .06), ell(.15, .15, .15, coatMat, 0, -.05, .05), ell(.115, .12, .3, coatMat, 0, -.01, .3), ell(.11, .11, .12, coatMat, 0, -.06, .54));
  const ears = [];
  [-1, 1].forEach(sd => {
    const ear = new T3.Group(); ear.position.set(sd * .075, .17, .0); head.add(ear);
    const e = mesh(new T3.ConeGeometry(.055, .2, 10), coatMat); e.scale.z = .45; e.position.y = .09; e.rotation.z = -sd * .12; ear.add(e); ears.push(ear);
    const eye = mesh(new T3.SphereGeometry(.034, 14, 10), darkMat); eye.position.set(sd * .14, .07, .17); head.add(eye);
    const glint = new T3.Mesh(new T3.SphereGeometry(.009, 6, 6), new T3.MeshBasicMaterial({ color: "#ffffff" })); glint.position.set(sd * .165, .085, .19); head.add(glint);
    const nos = ell(.018, .028, .02, darkMat, sd * .062, -.03, .64); head.add(nos);
  });
  for (let i = 0; i < 5; i++) { const f = mesh(new T3.BoxGeometry(.018, .11, .025), maneMat); f.position.set((i - 2) * .016, .16, .13); f.rotation.x = 1.25; head.add(f); }
  // Filet
  const strap = (len, x, y, z, rx, rz = 0) => { const s = cyl(.012, .012, len, leather, 6); s.position.set(x, y, z); s.rotation.set(rx, 0, rz); head.add(s); };
  const nose = mesh(new T3.TorusGeometry(.125, .013, 6, 24), leather); nose.position.set(0, -.04, .42); nose.scale.set(1, .95, .2); nose.rotation.y = Math.PI / 2; nose.rotation.x = Math.PI / 2; head.add(nose);
  const brow = mesh(new T3.TorusGeometry(.16, .012, 6, 24, Math.PI), M("#e9e2d2", .5)); brow.position.set(0, .14, .06); brow.rotation.x = -Math.PI / 2 + .4; head.add(brow);
  const bitL = new T3.Object3D(), bitR = new T3.Object3D(); bitL.position.set(.11, -.09, .5); bitR.position.set(-.11, -.09, .5); head.add(bitL, bitR);
  // Crinière en mèches
  const maneStrands = [];
  for (let i = 0; i < 18; i++) {
    const s = new T3.Group(); s.position.set(-.03, .08 + i * .052, -.17 + i * .004); neck.add(s);
    const m = mesh(new T3.BoxGeometry(.03, .2, .07), maneMat); m.position.set(-.05, -.08, 0); m.rotation.z = .5; s.add(m); maneStrands.push(s);
  }
  // Queue
  const tail = new T3.Group(); tail.position.set(0, .26, -1.0); tail.rotation.x = -2.6; body.add(tail);
  const dock = cyl(.07, .1, .3, coatMat); dock.position.y = .15; tail.add(dock);
  const tailHair = new T3.Group(); tailHair.position.y = .26; tail.add(tailHair);
  for (let k = 0; k < 7; k++) { const h = mesh(new T3.ConeGeometry(.07, .85, 8), maneMat); h.rotation.x = Math.PI; h.position.set((k % 3 - 1) * .035, .45, (Math.floor(k / 3) - 1) * .035); tailHair.add(h); }
  // Tapis, selle, sangle
  const pad = mesh(new T3.BoxGeometry(.92, .04, .72), M("#244f8a", .8)); pad.position.set(0, .4, .12); body.add(pad);
  const seat = ell(.34, .09, .32, M("#8a4f28", .45), 0, .46, .12); body.add(seat);
  body.add(ell(.16, .09, .08, M("#8a4f28", .45), 0, .52, .4), ell(.2, .1, .08, M("#8a4f28", .45), 0, .53, -.17));
  [-1, 1].forEach(sd => { const fl = mesh(new T3.BoxGeometry(.02, .38, .32), M("#6e3d1c", .5)); fl.position.set(sd * .43, .22, .16); fl.rotation.z = sd * .15; body.add(fl); });
  const girth = mesh(new T3.TorusGeometry(.43, .03, 6, 30), M("#3a2a1a", .6)); girth.scale.set(1, 1.05, .4); girth.position.set(0, 0, .34); girth.rotation.y = Math.PI / 2; body.add(girth);

  // Jambes : haut, genou/jarret, boulet, sabot
  const legs = [];
  const mkLeg = (x, z, front, key) => {
    const up = new T3.Group(); up.position.set(x, -.12, z); body.add(up);
    up.add(ell(front ? .12 : .16, .22, front ? .14 : .2, legMat, 0, -.1, 0));
    const u = cyl(front ? .095 : .12, front ? .07 : .075, .5, legMat); u.position.y = -.3; up.add(u);
    const knee = new T3.Group(); knee.position.y = -.56; up.add(knee);
    knee.add(ell(.075, .08, .08, pointsMat));
    const lo = cyl(.05, .045, .42, pointsMat, 12); lo.position.y = -.21; knee.add(lo);
    knee.add(ell(.065, .06, .07, pointsMat, 0, -.43, .005));
    const past = cyl(.045, .05, .1, pointsMat, 10); past.position.set(0, -.49, .02); past.rotation.x = .3; knee.add(past);
    const hf = cyl(.06, .085, .09, hoofMat, 16); hf.position.set(0, -.55, .04); knee.add(hf);
    const foot = new T3.Object3D(); foot.position.set(0, -.6, .04); knee.add(foot);
    legs.push({ up, knee, front, key, foot, down: false });
  };
  mkLeg(.2, .62, true, "LF"); mkLeg(-.2, .62, true, "RF"); mkLeg(.22, -.62, false, "LH"); mkLeg(-.22, -.62, false, "RH");

  /* ---------- La cavalière ---------- */
  const rider = new T3.Group(); rider.position.set(0, .55, .1); body.add(rider);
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
  const A = new T3.Vector3(), B = new T3.Vector3(), UP = new T3.Vector3(0, 1, 0);
  const between = (m, a, b) => { m.position.copy(a).add(b).multiplyScalar(.5); const d = B.clone().copy(b).sub(a); m.scale.set(1, d.length(), 1); m.quaternion.setFromUnitVectors(UP, d.normalize()); };

  /* ---------- Animation ---------- */
  let g = gait, ang = 0, yawUser = 0, view = "cote", last = performance.now(), t = 0, drag = null;
  let paused = reduced(), speed = 1, frameId;
  // Qualité automatique : si l'appareil peine, on baisse la résolution, puis on enlève ombres et herbe
  let qFrames = 0, qTime = 0, qLevel = 0;
  const cv = renderer.domElement;
  cv.addEventListener("pointerdown", e => { drag = e.clientX; try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
  cv.addEventListener("pointermove", e => { if (drag !== null) { yawUser += (e.clientX - drag) * .01; drag = e.clientX; } });
  for (const event of ["pointerup", "pointercancel", "lostpointercapture"]) {
    cv.addEventListener(event, () => { drag = null; });
  }
  const resize = () => {
    W = box.clientWidth || W;
    H = box.clientHeight || H;
    cam.aspect = W / H;
    cam.updateProjectionMatrix();
    renderer.setSize(W, H, false);
  };
  const observer = new ResizeObserver(resize);
  observer.observe(box);
  const R = 8.3, tmp = new T3.Vector3(), fp = new T3.Vector3();
  const VIEWS = { cote: Math.PI / 2, derriere: Math.PI, devant: 0 };
  function frame(now) {
    const rawDt = (now - last) / 1000;
    const cameraDt = Math.min(.05, rawDt);
    const dt = paused ? 0 : cameraDt * speed;
    last = now;
    t += dt;
    qFrames++; qTime += rawDt;
    if (qTime > 1.5 && qLevel < 2) {
      const fps = qFrames / qTime; qFrames = 0; qTime = 0;
      if (fps < 28) {
        qLevel++;
        if (qLevel === 1) renderer.setPixelRatio(1);
        if (qLevel === 2) { sun.castShadow = false; tufts.visible = false; renderer.setPixelRatio(.75); }
        renderer.setSize(W, H, false);
      } else qLevel = 2;
    }
    const G = GAITS[g];
    ang += SPEED3D[g] * dt / R;
    const px = Math.cos(ang) * R, pz = Math.sin(ang) * R;
    horse3.position.set(px, 0, pz); horse3.rotation.y = -ang;
    const ph2 = (t / (G.T || 1)) * Math.PI * 2;
    if (g === "arret") {
      legs.forEach(l => { l.up.rotation.x *= .85; l.knee.rotation.x *= .85; });
      body.position.y = 1.2 + Math.sin(t * 1.6) * .006; body.rotation.x *= .9;
      neck.rotation.x = .72 + Math.sin(t * .6) * .05;
      tail.rotation.z = Math.sin(t * 2.2) * .3; tail.rotation.x = -2.6;
      ears.forEach((e, i) => e.rotation.x = (Math.sin(t * .8 + i * 2) > .85 ? -.5 : 0) * .8 + e.rotation.x * .2);
      rider.position.y = .55; torso.rotation.x = 0;
    } else {
      legs.forEach(l => {
        const u = ((t / G.T) + (G.ph[l.key] || 0)) % 1;
        l.up.rotation.x = -interp(KEYS3D.up[g], u) * Math.PI / 180;
        l.knee.rotation.x = -interp(l.front ? KEYS3D.kneeF[g] : KEYS3D.kneeH[g], u) * Math.PI / 180;
        const down = u < .5;
        if (down && !l.down && g !== "pas") { l.foot.getWorldPosition(fp); puff(fp, g === "galop"); }
        l.down = down;
      });
      if (g === "galop") {
        body.rotation.x = Math.sin(ph2) * .07; body.position.y = 1.24 + Math.sin(ph2) * .06; neck.rotation.x = .72 + Math.sin(ph2 + 1) * .13;
        rider.position.y = .62; torso.rotation.x = .35 - body.rotation.x;
      } else if (g === "trot") {
        body.rotation.x = 0; body.position.y = 1.2 + Math.abs(Math.sin(ph2)) * .07; neck.rotation.x = .72 + Math.sin(ph2 * 2) * .03;
        rider.position.y = .55 + Math.max(0, Math.sin(ph2)) * .14; torso.rotation.x = .12;
      } else {
        body.rotation.x = 0; body.position.y = 1.2 + Math.abs(Math.sin(ph2)) * .02; neck.rotation.x = .72 + Math.sin(ph2 * 2) * .07;
        rider.position.y = .55; torso.rotation.x = .02 + Math.sin(ph2 * 2) * .03;
      }
      tail.rotation.x = -2.6 + (g === "galop" ? .35 : g === "trot" ? .12 : 0); tail.rotation.z = Math.sin(t * 3) * .14;
      ears.forEach(e => e.rotation.x = -.15);
    }
    maneStrands.forEach((s, i) => s.rotation.x = Math.sin(t * (g === "galop" ? 9 : g === "trot" ? 6 : 2) + i * .5) * (g === "arret" ? .04 : .15));
    tailHair.rotation.x = Math.sin(t * 2.4) * .15;
    dust.forEach(d => { if (d.life > 0) { d.life -= dt * 1.4; const s = (1 - d.life) * (d.big ? .5 : .32) + .05; d.m.scale.set(s, s * .6, s); d.m.position.y += dt * .25; d.m.material.opacity = Math.max(0, d.life) * .55; if (d.life <= 0) d.m.visible = false; } });
    horse3.updateMatrixWorld(true);
    bitL.getWorldPosition(A); handL.getWorldPosition(B); between(reins[0], A.clone(), B.clone());
    bitR.getWorldPosition(A); handR.getWorldPosition(B); between(reins[1], A.clone(), B.clone());
    const camA = -ang + VIEWS[view] + yawUser, d = view === "devant" ? 7.6 : 6.6;
    tmp.set(px + Math.sin(camA) * d, 2.4, pz + Math.cos(camA) * d);
    cam.position.lerp(tmp, reduced() ? 1 : 1 - Math.pow(.002, cameraDt)); cam.lookAt(px, 1.2, pz);
    sun.position.set(px + 5, 10, pz + 4); sun.target.position.set(px, 0, pz);
    renderer.render(scene, cam);
    frameId = requestAnimationFrame(frame);
  }
  frameId = requestAnimationFrame(frame);
  return {
    setGait: next => { g = next; t = 0; },
    setView: next => { view = next; yawUser = 0; },
    setMotion: (nextPaused, nextSpeed) => { paused = nextPaused; speed = nextSpeed; },
    stop: () => {
      cancelAnimationFrame(frameId);
      observer.disconnect();
      const geometries = new Set(), materials = new Set();
      scene.traverse(object => {
        if (object.geometry) geometries.add(object.geometry);
        if (object.material) materials.add(object.material);
      });
      geometries.forEach(geometry => geometry.dispose());
      materials.forEach(material => material.dispose());
      if (sun.shadow.map) sun.shadow.map.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    }
  };
}

let ride3D = null;
let threeLoading = null;

function stopRide() {
  if (!ride3D) return;
  ride3D.stop();
  ride3D = null;
}

function loadThree() {
  if (window.THREE) return Promise.resolve();
  threeLoading ||= new Promise((resolve, reject) => {
    const script = document.createElement("script");
    const fail = () => { script.remove(); reject(new Error("Le moteur 3D est indisponible.")); };
    const timer = setTimeout(fail, 6000);
    script.src = "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js";
    script.onload = () => { clearTimeout(timer); window.THREE ? resolve() : fail(); };
    script.onerror = () => { clearTimeout(timer); fail(); };
    document.head.append(script);
  }).finally(() => { threeLoading = null; });
  return threeLoading;
}

async function render3D() {
  hush(); S = null; L = null; flag("ride");
  shell("Balade en 3D", `
    <h2 class="prompt">En balade avec ${esc(myName())} !</h2>
    ${gaitPlayer("pas", "ride")}
    <div class="chips cam-ctl" role="group" aria-label="Angle de vue" hidden>
      <span class="hint">Vue</span>${[["cote", "Côté"], ["derriere", "Derrière"], ["devant", "Devant"]].map(([key, name]) => `<button class="chip ${key === "cote" ? "on" : ""}" data-act="cam3" data-v="${key}" aria-pressed="${key === "cote"}">${name}</button>`).join("")}
    </div>
    <p class="hint">Observe ses jambes. Au trot, la cavalière se lève et se rassoit en rythme. Au galop, elle se met en équilibre sur ses étriers.</p>
    <div class="row-end"><button class="btn" data-act="lesson" data-id="acheval" data-resume>Revoir la leçon</button><button class="btn main" data-act="home">Retour au parcours</button></div>`,
    "En balade avec ton poney. Choisis une allure pour observer ses jambes.");
  const player = $(".gait-player");
  const message = player.querySelector(".ride-message");
  try {
    await loadThree();
    if (!player.isConnected) return;
    ride3D = mount3D(player.querySelector(".visual"), myColors(), player.dataset.gait);
  } catch {
    if (!player.isConnected) return;
  }
  if (ride3D) {
    ride3D.setMotion(player.dataset.paused === "true", Number(player.dataset.speed));
    $("#app .cam-ctl").hidden = false;
    message.textContent = "Glisse sur l’image ou choisis une vue pour tourner autour de ton poney.";
  } else {
    if (!player.querySelector(".visual > svg")) updateGaitPlayer(player, player.dataset.gait);
    message.textContent = "La 3D est indisponible sur cet appareil. Tu peux observer les allures dans le dessin.";
  }
}
