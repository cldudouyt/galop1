// Harnachement ajusté au poney : on mesure la forme réelle du corps et de la tête par tranches,
// puis on pose des lanières (rubans) qui épousent la peau. Tout est construit dans le repère du modèle au repos.
export function buildHarness(THREE, model, colors = {}) {
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
  // ---- Nuage de points de la peau au repos ----
  const pts = [], tris = []; const v = V();
  model.updateMatrixWorld(true);
  model.traverse(o => { if (o.isSkinnedMesh && o.name === "Robe") { const P = o.geometry.attributes.position;
    for (let i = 0; i < P.count; i++) { o.getVertexPosition(i, v); v.applyMatrix4(o.matrixWorld); pts.push(v.clone()); }
    const I = o.geometry.index.array; for (let i = 0; i < I.length; i++) tris.push(I[i]); } });
  // Points où un plan (c, dir) coupe la surface : intersection exacte avec chaque triangle
  const cut = (c, dir, maxR = Infinity) => { const out = [], d = pts.map(p => p.clone().sub(c).dot(dir));
    for (let t = 0; t < tris.length; t += 3) for (let e = 0; e < 3; e++) { const a = tris[t + e], b = tris[t + (e + 1) % 3];
      if ((d[a] > 0) !== (d[b] > 0)) { const f = d[a] / (d[a] - d[b]), p = pts[a].clone().lerp(pts[b], f); if (p.distanceTo(c) < maxR) out.push(p); } }
    return out; };
  // Contour d'une tranche : plan passant par c, normal dir, repère (u, w). Retourne n points (angle 0 = +u, sens trigo vers +w)
  const slice = (c, dir, u, w, maxR = Infinity, n = 48) => {
    const r = new Array(n).fill(0), d = V(), sp = cut(c, dir, maxR);
    // centre recalculé : milieu de la boîte englobante de la tranche
    let mnx = 1e9, mxx = -1e9, mny = 1e9, mxy = -1e9;
    for (const p of sp) { d.subVectors(p, c); const x = d.dot(u), y = d.dot(w); mnx = Math.min(mnx, x); mxx = Math.max(mxx, x); mny = Math.min(mny, y); mxy = Math.max(mxy, y); }
    const cc = c.clone().addScaledVector(u, (mnx + mxx) / 2).addScaledVector(w, (mny + mxy) / 2);
    for (const p of sp) { d.subVectors(p, cc); const x = d.dot(u), y = d.dot(w);
      const k = ((Math.round(Math.atan2(y, x) / (2 * Math.PI) * n) % n) + n) % n, rr = Math.hypot(x, y); if (rr > r[k]) r[k] = rr; }
    for (let pass = 0; pass < 3; pass++) for (let i = 0; i < n; i++) if (!r[i]) r[i] = Math.max(r[(i + n - 1) % n], r[(i + 1) % n]);
    const sm = r.map((x, i) => (r[(i + n - 1) % n] + 2 * x + r[(i + 1) % n]) / 4);       // lissage
    return { c: cc, u, w, dir, n, r: sm, at: (a, off = 0) => { const k = ((a / (2 * Math.PI)) * n % n + n) % n, i0 = Math.floor(k), f = k - i0, rr = sm[i0] * (1 - f) + sm[(i0 + 1) % n] * f + off;
      return cc.clone().addScaledVector(u, Math.cos(a) * rr).addScaledVector(w, Math.sin(a) * rr); } };
  };
  // Ruban : suite de points + normale « de largeur » (direction dans laquelle le ruban est large)
  const ribbon = (points, across, width, mat, closed = false, thick = 1.6) => {
    const pos = [], idx = [], n = points.length, nn = V();
    for (let i = 0; i < n; i++) {
      const p = points[i], a = across[i] || across;
      const prev = points[(i - 1 + n) % n], next = points[(i + 1) % n];
      const t = (closed || (i > 0 && i < n - 1)) ? next.clone().sub(prev) : (i === 0 ? next.clone().sub(p) : p.clone().sub(prev));
      nn.crossVectors(t, a).normalize();                                   // normale vers l'extérieur (épaisseur)
      for (const s of [-1, 1]) for (const e of [0, 1]) pos.push(...p.clone().addScaledVector(a, s * width / 2).addScaledVector(nn, e * thick).toArray());
    }
    const seg = closed ? n : n - 1;
    for (let i = 0; i < seg; i++) { const a = i * 4, b = ((i + 1) % n) * 4;
      // faces extérieure, intérieure et bords
      idx.push(a + 1, b + 1, a + 3, b + 1, b + 3, a + 3, a, a + 2, b, b, a + 2, b + 2, a, b, a + 1, b, b + 1, a + 1, a + 2, a + 3, b + 2, b + 2, a + 3, b + 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, mat); m.castShadow = true; m.receiveShadow = true; return m;
  };
  const arc = (S, a0, a1, off, steps = 24) => Array.from({ length: steps + 1 }, (_, i) => S.at(a0 + (a1 - a0) * i / steps, off));
  const P = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.55 }, o));
  const leather = P("#5b3119", { roughness: 0.42 }), leatherDark = P("#3a2112", { roughness: 0.48 }), stitch = P("#d9c9a5", { roughness: 0.7 });
  const metal = P("#d7dadf", { metalness: 0.95, roughness: 0.22 }), padM = P("#f4f2ee", { roughness: 0.95 }), trim = P("#1f3d6b", { roughness: 0.75 });
  const body = model.getObjectByName("Body"), head = model.getObjectByName("Head");
  const X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1);

  // ================= SELLE, TAPIS, SANGLE =================
  const saddle = new THREE.Group();
  const zs = 40, Sb = slice(V(0, 380, zs), Z, X, Y, 260);
  // Tapis : surface moulée sur le dos, de -20° à 200° (descend sur les flancs)
  const padArc = (z, off) => { const S = slice(V(0, 380, z), Z, X, Y, 260); return arc(S, -0.42, Math.PI + 0.42, off, 30).map(p => p.setZ(z)); };
  const padRows = [-70, -50, -25, 0, 25, 50, 70].map(dz => padArc(zs - 4 + dz, 3));
  const sheet = (rows, mat, round = 0) => {
    const pos = [], idx = [], C = rows[0].length, R = rows.length;
    rows.forEach((row, j) => row.forEach((p, i) => { const e = round ? Math.pow(Math.abs((j / (R - 1)) * 2 - 1), 4) * round * (i < 4 || i > C - 5 ? 1 : 0) : 0; pos.push(p.x, p.y + e, p.z); }));
    for (let j = 0; j < R - 1; j++) for (let i = 0; i < C - 1; i++) { const a = j * C + i, b = a + C; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, mat); m.material.side = THREE.DoubleSide; m.castShadow = true; m.receiveShadow = true; return m;
  };
  saddle.add(sheet(padRows, padM, 18));
  // liseré bleu au bord du tapis
  [0, padRows[0].length - 1].forEach(i => saddle.add(ribbon(padRows.map(r => r[i]), Y, 6, trim)));
  saddle.add(ribbon(padRows[0], Z, 6, trim)); saddle.add(ribbon(padRows[padRows.length - 1], Z, 6, trim));
  // Quartiers (rabats de cuir) : plus courts, de -5° à 185°
  const flapRows = [-30, -10, 10, 30].map(dz => { const z = zs + 14 + dz, S = slice(V(0, 380, z), Z, X, Y, 260); return arc(S, 0.05, Math.PI - 0.05, 8, 26).map(p => p.setZ(z)); });
  saddle.add(sheet(flapRows, leather));
  // Siège moulé : creux au milieu, troussequin relevé derrière, pommeau devant, plus étroit aux extrémités
  const seatRows = [];
  for (let j = 0; j <= 14; j++) {
    const zr = j / 14 * 2 - 1, z = zs - 6 + zr * 56, S = slice(V(0, 380, z), Z, X, Y, 260);
    const lift = 10 + 34 * Math.pow(Math.max(0, -zr - 0.45) / 0.55, 2) + 20 * Math.pow(Math.max(0, zr - 0.55) / 0.45, 2);
    const spread = 0.62 + 0.22 * (1 - Math.abs(zr));                     // demi-ouverture angulaire (rad)
    seatRows.push(arc(S, Math.PI / 2 - spread, Math.PI / 2 + spread, lift, 18).map(p => p.setZ(z)));
  }
  saddle.add(sheet(seatRows, leather));
  // couture centrale et bord du siège
  saddle.add(ribbon(seatRows.map(r => r[9].clone().add(V(0, 1.5, 0))), X, 1.4, stitch));
  saddle.add(ribbon(seatRows.map(r => r[0]), Y, 4, leatherDark)); saddle.add(ribbon(seatRows.map(r => r[18]), Y, 4, leatherDark));
  const topY = Sb.at(Math.PI / 2).y;
  // Taquets de genou sur l'avant des quartiers
  [-1, 1].forEach(s => { const p = slice(V(0, 380, zs + 42), Z, X, Y, 260).at(s > 0 ? 0.55 : Math.PI - 0.55, 12).setZ(zs + 42);
    const k = new THREE.Mesh(new THREE.CapsuleGeometry(6, 34, 6, 12), leatherDark); k.position.copy(p).add(V(0, -18, 0)); k.rotation.set(0.25, 0, s * 0.55); k.castShadow = true; saddle.add(k); });
  // Sangle : tour complet du ventre, derrière le coude, avec boucles sur les côtés
  const zg = zs + 30, Sg = slice(V(0, 380, zg), Z, X, Y, 260), girthPts = arc(Sg, -Math.PI * 0.5 + 0.001, Math.PI * 1.5, 4, 64).map(p => p.setZ(zg));
  saddle.add(ribbon(girthPts.slice(0, 64), Z, 16, leatherDark, true, 2.4));
  [0.18, Math.PI - 0.18].forEach(a => { const p = Sg.at(a, 7).setZ(zg); const b = new THREE.Mesh(new THREE.TorusGeometry(6, 1.3, 6, 14), metal); b.position.copy(p); b.rotation.y = Math.PI / 2; b.scale.set(1, 1.3, 1); saddle.add(b);
    // contre-sanglons qui montent vers la selle
    saddle.add(ribbon([p.clone(), Sg.at(a + (a < 1 ? 0.25 : -0.25), 9).setZ(zg), Sg.at(a + (a < 1 ? 0.55 : -0.55), 9).setZ(zg - 6)], Z, 7, leather)); });
  // Points d'attache des étrivières (sous le quartier, au niveau du porte-étrivière)
  const bars = [-1, 1].map(s => { const o = new THREE.Object3D(); o.position.copy(Sb.at(s > 0 ? 0.62 : Math.PI - 0.62, 10)).setZ(zs + 18); saddle.add(o); return o; });

  // ================= FILET =================
  const bridle = new THREE.Group();
  let nose = null; for (const p of pts) if (p.y > 300 && (!nose || p.z > nose.z)) nose = p;
  const poll = head.getWorldPosition(V()), axis = nose.clone().sub(poll), len = axis.length(); axis.normalize();
  const hu = X.clone().addScaledVector(axis, -X.dot(axis)).normalize(), hw = V().crossVectors(axis, hu).normalize();   // repère de la tête
  const hs = t => slice(poll.clone().addScaledVector(axis, len * t), axis, hu, hw, 95);
  const S_crown = hs(0.10), S_brow = hs(0.17), S_nose = hs(0.66), S_bit = hs(0.84);
  // têtière + sous-gorge : boucle complète derrière les oreilles
  bridle.add(ribbon(arc(S_crown, 0, Math.PI * 2, 2.5, 40).slice(0, 40), axis, 9, leather, true));
  // frontal : dessus de la tête, devant les oreilles (blanc, façon frontal de concours)
  bridle.add(ribbon(arc(S_brow, 0.25, Math.PI - 0.25, 3.5, 20), axis, 7, P("#f2efe6", { roughness: 0.35, metalness: 0.1 })));
  // muserolle : tour du chanfrein, avec boucle
  bridle.add(ribbon(arc(S_nose, 0, Math.PI * 2, 3, 40).slice(0, 40), axis, 11, leather, true, 2.2));
  // montants : de la têtière jusqu'aux anneaux du mors, de chaque côté
  const bits = [];
  [-1, 1].forEach(s => {
    const a = s > 0 ? -0.15 : Math.PI + 0.15, top = S_crown.at(s > 0 ? 0 : Math.PI, 3), mid = S_nose.at(s > 0 ? 0.05 : Math.PI - 0.05, 4.5), low = S_bit.at(s > 0 ? -0.55 : Math.PI + 0.55, 3);
    const curve = new THREE.CatmullRomCurve3([top, top.clone().lerp(mid, 0.5).addScaledVector(s > 0 ? hu : hu.clone().negate(), 2), mid, low]);
    const cp = curve.getPoints(24); bridle.add(ribbon(cp, axis, 7, leather));
    // anneau du mors (filet à anneaux)
    const ring = new THREE.Mesh(new THREE.TorusGeometry(8, 1.5, 8, 20), metal); ring.position.copy(low).addScaledVector(s > 0 ? hu : hu.clone().negate(), 2);
    ring.quaternion.setFromUnitVectors(Z, s > 0 ? hu : hu.clone().negate()); bridle.add(ring); bits.push(ring);
    // boucles de la muserolle et de la têtière
    const bk = new THREE.Mesh(new THREE.BoxGeometry(2, 9, 7), metal); bk.position.copy(S_crown.at(s > 0 ? -0.35 : Math.PI + 0.35, 5)); bk.lookAt(bk.position.clone().add(axis)); bridle.add(bk);
  });
  // canon du mors entre les deux anneaux (passe dans la bouche)
  const mouth = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 1, 10), metal);
  const b0 = bits[0].position, b1 = bits[1].position; mouth.position.copy(b0).add(b1).multiplyScalar(0.5); mouth.scale.y = b0.distanceTo(b1); mouth.quaternion.setFromUnitVectors(Y, b1.clone().sub(b0).normalize()); bridle.add(mouth);
  return { saddle, bridle, bits, bars, topY, zs, half: Sb.r[0], parentSaddle: body, parentBridle: head };
}
