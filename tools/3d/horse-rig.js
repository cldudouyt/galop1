// Préparation du cheval Quaternius (CC0).
// Dans le fichier d'origine, les jambes suivent les sabots par cinématique inverse (IK) :
// les sabots sont animés, pas les jambes. On recrée cette IK à chaque image.
export function rigHorse(THREE, gltf) {
  const model = gltf.scene;
  model.updateMatrixWorld(true);
  const V = () => new THREE.Vector3(), Q = () => new THREE.Quaternion();
  const meshes = []; model.traverse(o => { if (o.isSkinnedMesh) meshes.push(o); });
  // Hauteur du haut du canon : sommet des sommets surtout pilotés par l'os du « pied »
  const topOf = foot => {
    let best = -Infinity; const v = V();
    for (const sm of meshes) {
      const bi = sm.skeleton.bones.indexOf(foot); if (bi < 0) continue;
      const si = sm.geometry.attributes.skinIndex, sw = sm.geometry.attributes.skinWeight;
      for (let i = 0; i < si.count; i++) {
        let w = 0; for (let k = 0; k < 4; k++) if (si.getComponent(i, k) === bi) w += sw.getComponent(i, k);
        if (w < .5) continue;
        sm.getVertexPosition(i, v); v.applyMatrix4(sm.matrixWorld); if (v.y > best) best = v.y;
      }
    }
    return best;
  };
  const legs = [["FrontFootL", "FrontUpLegL", "FrontLowLegL"], ["FrontFootR", "FrontUpLegR", "FrontLowLegR"], ["BackFootL", "BackUpLegL", "BackLowLegL"], ["BackFootR", "BackUpLegR", "BackLowLegR"]].map(([f, u, l]) => {
    const foot = model.getObjectByName(f), up = model.getObjectByName(u), low = model.getObjectByName(l);
    const H = up.getWorldPosition(V()), K = low.getWorldPosition(V()), F = foot.getWorldPosition(V());
    const yTop = topOf(foot), k = Math.min(1, Math.max(0, (K.y - yTop) / (K.y - F.y)));
    const C = K.clone().lerp(F, k);                                   // articulation genou/jarret au repos
    const tip = low.worldToLocal(C.clone()), footTop = foot.worldToLocal(C.clone());
    const body = model.getObjectByName("Body");
    const side = body.worldToLocal(K.clone()).sub(body.worldToLocal(H.clone()));
    const restLine = body.worldToLocal(C.clone()).sub(body.worldToLocal(H.clone()));
    const bendSign0 = Math.sign(side.clone().cross(restLine).x) || 1, bendSign = bendSign0;
    const rel = low.getWorldQuaternion(Q()).invert().multiply(foot.getWorldQuaternion(Q()));
    return { foot, up, low, tip, footTop, rel, a: H.distanceTo(K), b: K.distanceTo(C), bendSign };
  });
  const body = model.getObjectByName("Body");
  const H = V(), K = V(), E = V(), T = V(), dir = V(), axis = V(), knee = V(), cur = V(), want = V(), qw = Q(), qp = Q(), qd = Q();
  const aim = (bone, from, to, pivot) => {          // tourne l'os (en monde) pour amener la direction pivot→from sur pivot→to
    cur.subVectors(from, pivot).normalize(); want.subVectors(to, pivot).normalize();
    qd.setFromUnitVectors(cur, want);
    bone.getWorldQuaternion(qw); qw.premultiply(qd);
    bone.parent.getWorldQuaternion(qp).invert();
    bone.quaternion.copy(qp.multiply(qw));
    bone.updateMatrixWorld(true);
  };
  const solveIK = () => {
    model.updateMatrixWorld(true);
    axis.set(1, 0, 0).transformDirection(body.matrixWorld);   // axe latéral du cheval
    for (const L of legs) {
      L.up.getWorldPosition(H); T.copy(L.footTop).applyMatrix4(L.foot.matrixWorld);
      L.low.getWorldPosition(K); E.copy(L.tip).applyMatrix4(L.low.matrixWorld);
      const la = H.distanceTo(K), lb = K.distanceTo(E);   // longueurs à l'échelle courante
      const d = Math.min(Math.max(H.distanceTo(T), Math.abs(la - lb) * 1.001), (la + lb) * .999);
      const alpha = Math.acos(Math.min(1, Math.max(-1, (la * la + d * d - lb * lb) / (2 * la * d))));
      dir.subVectors(T, H).normalize();
      knee.copy(dir).applyAxisAngle(axis, -L.bendSign * alpha).multiplyScalar(la).add(H);
      L.low.getWorldPosition(K);
      aim(L.up, K, knee, H);
      L.low.getWorldPosition(K); E.copy(L.tip).applyMatrix4(L.low.matrixWorld);
      aim(L.low, E, T, K);
      E.copy(L.tip).applyMatrix4(L.low.matrixWorld); L.err = E.distanceTo(T) / model.matrixWorld.getMaxScaleOnAxis();   // écart (unités du modèle) si la jambe n'atteint pas
      // Le sabot reste posé là où il est (son point d'appui ne bouge pas) ; c'est le paturon qui s'incline
      // pour rejoindre le bout de la jambe, comme chez un vrai cheval.
      E.copy(L.tip).applyMatrix4(L.low.matrixWorld); L.foot.getWorldPosition(H); cur.copy(L.footTop).applyMatrix4(L.foot.matrixWorld);
      qd.setFromUnitVectors(cur.sub(H).normalize(), want.subVectors(E, H).normalize());
      L.foot.getWorldQuaternion(qw); qw.premultiply(qd); L.foot.parent.getWorldQuaternion(qp).invert(); L.foot.quaternion.copy(qp.multiply(qw)); L.foot.updateMatrixWorld(true);
    }
  };
  // ---- Allures générées : chaque sabot suit une trajectoire calculée (on n'utilise plus les animations du modèle) ----
  // Repères : Clayton & Hobbs 2019 ; Universalis (art équestre).
  //  pas   : 4 temps, séquence latérale PG, AG, PD, AD, un quart de foulée d'écart, jamais de suspension ;
  //  trot  : 2 temps, bipèdes diagonaux (AG + PD, puis AD + PG), avec un court temps de suspension ;
  //  galop : 3 temps (à gauche, comme le dessin du site) : PD, puis PG + AD ensemble, puis AG, puis un temps de suspension.
  // phase = moment où le sabot se pose (fraction de foulée) ; duty = part de la foulée où il reste au sol.
  const GAITS = {
    arret: { duty: 1, sweep: 0, lift: [0, 0], phase: { FL: 0, FR: 0, BL: 0, BR: 0 } },
    pas: { duty: 0.64, sweep: 250, lift: [55, 42], phase: { BL: 0, FL: 0.25, BR: 0.5, FR: 0.75 } },
    trot: { duty: 0.42, sweep: 250, lift: [95, 80], phase: { FL: 0, BR: 0, FR: 0.5, BL: 0.5 } },
    galop: { duty: 0.38, sweep: 270, lift: [105, 85], phase: { BR: 0, BL: 0.2, FR: 0.2, FL: 0.4 } }
  };
  let FRONT_Z = -65, HIND_Z = 8;   // centre de la zone d'appui (recul des antérieurs : la jambe atteint le sol dès le poser)
  const KEY = { FrontFootL: "FL", FrontFootR: "FR", BackFootL: "BL", BackFootR: "BR" };
  const restFoot = legs.map(L => L.foot.getWorldPosition(V()));          // repère du modèle (au repos)
  const rest = new Map(); model.traverse(o => { if (o.isBone) rest.set(o, [o.position.clone(), o.quaternion.clone()]); });
  const tail1 = model.getObjectByName("Tail1"), tail2 = model.getObjectByName("Tail2"), tail3 = model.getObjectByName("Tail3"); let lastNod = 0;
  const bodyRest = body.position.clone(), neck = model.getObjectByName("Neck"), head = model.getObjectByName("Head");
  const plant = legs.map(() => ({ lock: null, off: V() })); let planting = true;
  const tgt = legs.map(() => V()), tmpT = V(), wpos = V(), lat = V(), qn = Q();
  const ease = s => s * s * (3 - 2 * s);
  const footTarget = (g, key, ph, out, i) => {
    const G = GAITS[g], r = restFoot[i];
    out.copy(r);
    if (!G.sweep) return out;
    const p = (((ph - G.phase[key]) % 1) + 1) % 1, front = key[0] === "F", half = G.sweep / 2, zc = r.z + (front ? FRONT_Z : HIND_Z);
    if (p < G.duty) out.z = zc + half - (p / G.duty) * G.sweep;                       // appui : le sabot reste au sol, le corps avance
    else { const s = (p - G.duty) / (1 - G.duty); out.z = zc - half + ease(s) * G.sweep;   // soutien : le pied revient vers l'avant
      out.y = r.y + G.lift[front ? 0 : 1] * Math.pow(Math.sin(Math.PI * s), 0.8); }
    return out;
  };
  // Mouvements du corps : rebond, bascule au galop, balancier de l'encolure
  const bodyMotion = (g, ph) => {
    const G = GAITS[g];
    // nod : balancier de l'encolure ; tailLift / tailSway : queue relevée et balancée
    if (g === "pas") return { y: -10 + 4 * Math.cos(4 * Math.PI * (ph - 0.12)), pitch: 0, nod: 0.07 * Math.sin(4 * Math.PI * ph), tailLift: 0.03, tailSway: 0.12 * Math.sin(2 * Math.PI * ph) };
    if (g === "trot") return { y: -16 - 9 * Math.cos(4 * Math.PI * (ph - G.duty / 2)), pitch: 0, nod: -0.06 + 0.02 * Math.sin(4 * Math.PI * ph), tailLift: 0.1 + 0.03 * Math.sin(4 * Math.PI * ph), tailSway: 0.05 * Math.sin(2 * Math.PI * ph) };
    if (g === "galop") return { y: -14 + 10 * Math.sin(2 * Math.PI * (ph - 0.15)), pitch: 0.07 * Math.sin(2 * Math.PI * (ph + 0.1)), nod: 0.03 + 0.12 * Math.sin(2 * Math.PI * (ph + 0.05)), tailLift: 0.2 + 0.07 * Math.sin(2 * Math.PI * (ph - 0.2)), tailSway: 0.04 * Math.sin(2 * Math.PI * ph) };
    return { y: 0, pitch: 0, nod: 0, tailLift: 0, tailSway: 0 };
  };
  // Pose complète pour une phase et un mélange d'allures (transitions douces)
  const pose = (ph, weights) => {
    body.quaternion.copy(rest.get(body)[1]); if (!idleNeck) neck.quaternion.copy(rest.get(neck)[1]);   // repartir de la pose de base (pas d'accumulation)
    let by = 0, bp = 0, bn = 0, tl = 0, ts = 0; legs.forEach((L, i) => tgt[i].set(0, 0, 0));
    for (const [g, w] of Object.entries(weights)) { if (!w) continue;
      legs.forEach((L, i) => tgt[i].addScaledVector(footTarget(g, KEY[L.foot.name], ph, tmpT, i), w));
      const m = bodyMotion(g, ph); by += m.y * w; bp += m.pitch * w; bn += m.nod * w; tl += m.tailLift * w; ts += m.tailSway * w; }
    body.position.set(bodyRest.x, bodyRest.y, bodyRest.z);
    body.updateMatrixWorld(true);
    // rebond : on descend le corps (dans le repère du modèle)
    model.updateMatrixWorld(true);
    body.getWorldPosition(wpos); const s = model.matrixWorld.getMaxScaleOnAxis();
    wpos.y += by * s; body.position.copy(body.parent.worldToLocal(wpos));
    lat.set(1, 0, 0).transformDirection(model.matrixWorld);
    if (bp) { body.getWorldQuaternion(qw); qw.premultiply(qn.setFromAxisAngle(lat, -bp)); body.parent.getWorldQuaternion(qp).invert(); body.quaternion.copy(qp.multiply(qw)); }
    body.updateMatrixWorld(true);
    if (bn) { neck.getWorldQuaternion(qw); qw.premultiply(qn.setFromAxisAngle(lat, bn)); neck.parent.getWorldQuaternion(qp).invert(); neck.quaternion.copy(qp.multiply(qw)); neck.updateMatrixWorld(true); }
    // queue : relevée (axe latéral) et balancée (axe vertical), répartie sur les vertèbres
    const up = wpos.set(0, 1, 0).transformDirection(model.matrixWorld).clone();
    [tail1, tail2, tail3].forEach((tb, k) => { if (!tb) return; const f = [0.55, 0.3, 0.15][k];
      tb.quaternion.copy(rest.get(tb)[1]); tb.updateMatrixWorld(true);   // repartir du repos : pas d'accumulation
      tb.getWorldQuaternion(qw); qw.premultiply(qn.setFromAxisAngle(lat, tl * f)).premultiply(qn.setFromAxisAngle(up, ts * f * 2)); tb.parent.getWorldQuaternion(qp).invert(); tb.quaternion.copy(qp.multiply(qw)); tb.updateMatrixWorld(true); });
    lastNod = bn;
    // Ancrage des sabots : posé = immobile dans le monde jusqu'au lever, puis raccord en douceur pendant le soutien
    legs.forEach((L, i) => {
      const st = plant[i], onGround = planting && tgt[i].y <= restFoot[i].y + 0.6;
      if (onGround) {
        if (!st.lock) st.lock = model.localToWorld(tgt[i].clone());
        const local = model.worldToLocal(st.lock.clone());
        if (local.distanceTo(tgt[i]) > 160) { st.lock = model.localToWorld(tgt[i].clone()); local.copy(tgt[i]); }   // sécurité : trop loin, on recale
        st.off.copy(local).sub(tgt[i]); tgt[i].copy(local);
      } else {
        if (st.lock) st.lock = null;
        st.off.multiplyScalar(0.82); tgt[i].add(st.off);            // l'écart se résorbe pendant le soutien
      }
    });
    legs.forEach((L, i) => { wpos.copy(tgt[i]); model.localToWorld(wpos); L.foot.position.copy(L.foot.parent.worldToLocal(wpos)); L.foot.quaternion.copy(rest.get(L.foot)[1]); });
    solveIK();
  };
  const stride = g => GAITS[g].sweep ? GAITS[g].sweep / GAITS[g].duty : 0;   // distance parcourue par foulée (unités du modèle)
  // Animation de repos (tête, queue) sans les pieds ni le corps, pour l'arrêt
  const idle = gltf.animations.find(a => a.name === "Armature|Idle").clone();
  const legBones = new Set(legs.flatMap(L => [L.up.name, L.low.name, L.foot.name]));
  idle.tracks = idle.tracks.filter(t => { const [b, p] = t.name.split("."); return p !== "scale" && !legBones.has(b) && b !== "Body" && b !== "root" && !/^Tail/.test(b); });
  const idleNeck = idle.tracks.some(t => t.name === "Neck.quaternion");
  return { model, idle, pose, stride, GAITS, nod: () => lastNod, setPlanting(on) { planting = !!on; }, errs: () => legs.map(L => L.err || 0), tune(f, h) { FRONT_Z = f; HIND_Z = h; } };
}
