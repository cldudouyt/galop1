// Rendu réaliste du poney : une seule surface lisse (subdivision de Loop, poids de peau conservés),
// robe peinte par sommet, poil satiné, yeux et crins en mèches.
import { mergeGeometries, mergeVertices } from "./bgu-cl4.js";

const rnd = s => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// Subdivision de Loop d'une géométrie indexée, avec position, couleur et poids de peau
function loopSubdivide(THREE, g) {
  const P = g.attributes.position, Cc = g.attributes.color, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight, idx = g.index.array;
  const n = P.count, pos = [], col = [], si = [], sw = [];
  for (let i = 0; i < n; i++) { pos.push(P.getX(i), P.getY(i), P.getZ(i)); col.push(Cc.getX(i), Cc.getY(i), Cc.getZ(i)); }
  const wOf = i => { const m = new Map(); for (let k = 0; k < 4; k++) { const w = SW.getComponent(i, k); if (w > 0) m.set(SI.getComponent(i, k), (m.get(SI.getComponent(i, k)) || 0) + w); } return m; };
  const W = []; for (let i = 0; i < n; i++) W.push(wOf(i));
  const edges = new Map(), nb = Array.from({ length: n }, () => new Set());
  const key = (a, b) => a < b ? a * 1e6 + b : b * 1e6 + a;
  for (let t = 0; t < idx.length; t += 3) for (let e = 0; e < 3; e++) {
    const a = idx[t + e], b = idx[t + (e + 1) % 3], c = idx[t + (e + 2) % 3], k = key(a, b);
    if (!edges.has(k)) edges.set(k, { a, b, opp: [] }); edges.get(k).opp.push(c); nb[a].add(b); nb[b].add(a);
  }
  const boundary = new Set(); for (const e of edges.values()) if (e.opp.length !== 2) { boundary.add(e.a); boundary.add(e.b); }
  const outP = [], outC = [], outW = [];
  const lerpW = (list) => { const m = new Map(); for (const [i, f] of list) for (const [b, w] of W[i]) m.set(b, (m.get(b) || 0) + w * f); return m; };
  // anciens sommets repositionnés
  for (let i = 0; i < n; i++) {
    const N = [...nb[i]], k = N.length;
    if (boundary.has(i) || k < 3) { outP.push(pos.slice(i * 3, i * 3 + 3)); }
    else {
      const beta = k === 3 ? 3 / 16 : 3 / (8 * k), p = [0, 1, 2].map(c => pos[i * 3 + c] * (1 - k * beta) + N.reduce((s, j) => s + pos[j * 3 + c], 0) * beta);
      outP.push(p);
    }
    outC.push(col.slice(i * 3, i * 3 + 3)); outW.push(W[i]);
  }
  // nouveaux sommets au milieu des arêtes
  const mid = new Map();
  for (const [k, e] of edges) {
    const { a, b, opp } = e; let p, c;
    if (opp.length === 2) p = [0, 1, 2].map(x => 3 / 8 * (pos[a * 3 + x] + pos[b * 3 + x]) + 1 / 8 * (pos[opp[0] * 3 + x] + pos[opp[1] * 3 + x]));
    else p = [0, 1, 2].map(x => (pos[a * 3 + x] + pos[b * 3 + x]) / 2);
    c = [0, 1, 2].map(x => (col[a * 3 + x] + col[b * 3 + x]) / 2);
    mid.set(k, outP.length); outP.push(p); outC.push(c); outW.push(lerpW([[a, .5], [b, .5]]));
  }
  const tris = [];
  for (let t = 0; t < idx.length; t += 3) {
    const a = idx[t], b = idx[t + 1], c = idx[t + 2], ab = mid.get(key(a, b)), bc = mid.get(key(b, c)), ca = mid.get(key(c, a));
    tris.push(a, ab, ca, ab, b, bc, ca, bc, c, ab, bc, ca);
  }
  const m = outP.length, fP = new Float32Array(m * 3), fC = new Float32Array(m * 3), fI = new Uint16Array(m * 4), fW = new Float32Array(m * 4);
  for (let i = 0; i < m; i++) {
    fP.set(outP[i], i * 3); fC.set(outC[i], i * 3);
    const top = [...outW[i]].sort((x, y) => y[1] - x[1]).slice(0, 4), sum = top.reduce((s, x) => s + x[1], 0) || 1;
    top.forEach(([b, w], k) => { fI[i * 4 + k] = b; fW[i * 4 + k] = w / sum; });
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute("position", new THREE.BufferAttribute(fP, 3)); out.setAttribute("color", new THREE.BufferAttribute(fC, 3));
  out.setAttribute("skinIndex", new THREE.BufferAttribute(fI, 4)); out.setAttribute("skinWeight", new THREE.BufferAttribute(fW, 4));
  out.setIndex(tris); out.computeVertexNormals();
  return out;
}

export function enhanceHorse(THREE, model, c = {}, levels = 1) {
  model.updateMatrixWorld(true);
  const parts = []; model.traverse(o => { if (o.isSkinnedMesh) parts.push(o); });
  const first = parts[0], skeleton = first.skeleton, body = new THREE.Color(c.body || "#9a6038"), mane = new THREE.Color(c.mane || "#3a2618");
  const hoof = new THREE.Color(c.hoof || "#3b3430"), points = c.points ? new THREE.Color(c.points) : null, white = new THREE.Color("#f4f2ec");
  const v = new THREE.Vector3();
  // 1. Couleurs par sommet (robe, crins, sabots, bas des jambes, ventre plus clair, bout du nez)
  const geos = parts.map((o, pi) => {
    const g = o.geometry.clone(); const dark = /006/.test(o.material.name); const pos = g.attributes.position, col = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) {
      o.getVertexPosition(i, v); v.applyMatrix4(o.matrixWorld);          // position au repos, dans le monde
      let k;
      if (dark) k = v.y < 42 ? hoof.clone() : mane.clone();
      else {
        k = body.clone();
        if (v.y < 300 && Math.abs(v.x) < 60 && v.z > -250 && v.z < 200) k.lerp(new THREE.Color("#ffffff"), c.dapple ? 0 : 0.08 * Math.min(1, (300 - v.y) / 60)); // ventre
        if (v.z > 430) k.lerp(new THREE.Color("#2a201b"), Math.min(1, (v.z - 430) / 70) * 0.55);                                  // bout du nez sombre
        if (points && !c.pie && v.y < 175) k.lerp(points, Math.min(1, (175 - v.y) / 55));
        if (c.pie && Math.sin(v.x * 0.02 + v.z * 0.011) + Math.cos(v.z * 0.017 - v.y * 0.013) > 0.7) k = new THREE.Color(c.points || "#f4f2ec");
        if (c.dapple && rnd(Math.round(v.x / 26) * 7 + Math.round(v.z / 26) * 13 + Math.round(v.y / 26)) > 0.7) k.lerp(white, 0.4);
      }
      col.set([k.r, k.g, k.b], i * 3);
    }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    for (const a of Object.keys(g.attributes)) if (!["position", "color", "skinIndex", "skinWeight"].includes(a)) g.deleteAttribute(a);
    // positions réelles au repos, dans le repère du modèle (indépendant du repère de chaque pièce)
    { const P = g.attributes.position, w = new THREE.Vector3(); for (let i = 0; i < P.count; i++) { o.getVertexPosition(i, w); w.applyMatrix4(o.matrixWorld); P.setXYZ(i, w.x, w.y, w.z); } }
    // indices d'os propres à chaque pièce -> indices du squelette commun
    { const si = g.attributes.skinIndex, out = new Uint16Array(si.count * 4);
      for (let i = 0; i < si.count; i++) for (let k = 0; k < 4; k++) { const bone = o.skeleton.bones[si.getComponent(i, k)]; out[i * 4 + k] = Math.max(0, skeleton.bones.indexOf(bone)); }
      g.setAttribute("skinIndex", new THREE.BufferAttribute(out, 4)); }
    if (g.attributes.skinWeight.normalized || g.attributes.skinWeight.array.constructor !== Float32Array) { const sw = g.attributes.skinWeight, f = new Float32Array(sw.count * 4); for (let i = 0; i < sw.count; i++) for (let k = 0; k < 4; k++) f[i * 4 + k] = sw.getComponent(i, k); g.setAttribute("skinWeight", new THREE.BufferAttribute(f, 4)); }
    if (!g.index) g.setIndex([...Array(g.attributes.position.count).keys()]);
    return g;
  });
  let g = mergeVertices(mergeGeometries(geos, false), 0.4);
  for (let l = 0; l < levels; l++) g = loopSubdivide(THREE, g);
  // 2. Une seule peau lisse, poil satiné
  const mat = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.58, sheen: 0.55, sheenRoughness: 0.5, sheenColor: new THREE.Color(c.body || "#9a6038").lerp(new THREE.Color("#ffffff"), 0.35), clearcoat: 0.05 });
  const skin = new THREE.SkinnedMesh(g, mat);
  skin.name = "Robe"; skin.castShadow = true; skin.receiveShadow = true; skin.frustumCulled = false;
  model.add(skin);
  model.updateMatrixWorld(true);
  skin.bind(new THREE.Skeleton(skeleton.bones));          // inverses calculées sur la pose de repos actuelle
  const B = new THREE.Matrix4();
  const gw = g.attributes.position.clone().applyMatrix4(B);      // positions au repos dans le monde, pour les mesures
  parts.forEach(o => o.parent.remove(o));
  // 3. Yeux et naseaux, accrochés à la tête
  const head = model.getObjectByName("Head");
  let nose = null, eyeZ = 0;
  { const P = gw; for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); if (!nose || v.z > nose.z) nose = v.clone(); } }
  const poll = head.getWorldPosition(new THREE.Vector3());
  const along = (t, out = new THREE.Vector3()) => out.copy(poll).lerp(nose, t);
  const eyeM = new THREE.MeshPhysicalMaterial({ color: "#120d0a", roughness: 0.08, clearcoat: 1 });
  // largeur de la tête à hauteur des yeux
  const ep = along(0.3); let half = 0;
  { const P = gw; for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); if (Math.abs(v.z - ep.z) < 14 && Math.abs(v.y - ep.y) < 30) half = Math.max(half, Math.abs(v.x)); } }
  [-1, 1].forEach(s => {
    const e = new THREE.Mesh(new THREE.SphereGeometry(9, 14, 10), eyeM); e.scale.set(0.55, 1, 1.2); e.position.set(s * (half - 2), ep.y + 6, ep.z); head.attach(e);
    const nn = new THREE.Mesh(new THREE.SphereGeometry(6, 10, 8), new THREE.MeshStandardMaterial({ color: "#1a1210", roughness: 0.9 })); nn.scale.set(0.6, 1, 1.3);
    const np = along(0.95); nn.position.set(s * 13, np.y + 8, np.z - 6); head.attach(nn);
  });
  // 4. Crinière et queue en mèches (cartes de poils qui suivent les os)
  const hairM = new THREE.MeshStandardMaterial({ color: mane, roughness: 0.75, side: THREE.DoubleSide });
  const strand = (len, wid) => { const geo = new THREE.PlaneGeometry(wid, len, 1, 4); geo.translate(0, -len / 2, 0); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const t = -p.getY(i) / len; p.setX(i, p.getX(i) * (1 - t * 0.75)); p.setZ(i, Math.sin(t * 2.4) * wid * 0.6); } geo.computeVertexNormals(); return geo; };
  const neck = model.getObjectByName("Neck"), shoulders = model.getObjectByName("Shoulders");
  // sommet de l'encolure : points les plus hauts entre le garrot et la nuque
  const wither = shoulders.getWorldPosition(new THREE.Vector3());
  const crest = []; { const P = gw; for (let s = 0; s <= 18; s++) { const t = s / 18, z = wither.z + (poll.z - wither.z) * t; let best = null; for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); if (Math.abs(v.z - z) < 12 && Math.abs(v.x) < 12 && (!best || v.y > best.y)) best = v.clone(); } if (best) crest.push([t, best]); } }
  // Crinière : un voile de crins qui tombe d'un côté de l'encolure, bord inférieur en mèches
  const maneStrands = [];
  if (crest.length > 3) {
    const cols = crest.length, rows = 6, pos = [], idx = [], nrm = [];
    crest.forEach(([t, p], i) => {
      const len = (95 - t * 45) * (0.85 + rnd(i) * 0.3);
      for (let r = 0; r <= rows; r++) {
        const u = r / rows, jag = r === rows ? (i % 2 ? -14 : 8) : 0;
        pos.push(p.x + 6 + u * 24 + u * u * 10, p.y + 6 - u * (len + jag), p.z - u * 8);
      }
    });
    for (let i = 0; i < cols - 1; i++) for (let r = 0; r < rows; r++) { const a0 = i * (rows + 1) + r, b0 = a0 + rows + 1; idx.push(a0, b0, a0 + 1, b0, b0 + 1, a0 + 1); }
    const mg = new THREE.BufferGeometry(); mg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); mg.setIndex(idx); mg.computeVertexNormals();
    const sheet = new THREE.Mesh(mg, new THREE.MeshPhysicalMaterial({ color: mane, roughness: 0.55, sheen: 1, sheenColor: mane.clone().lerp(new THREE.Color("#ffffff"), 0.3), side: THREE.DoubleSide }));
    sheet.castShadow = true; neck.attach(sheet); maneStrands.push(sheet);
    // quelques mèches libres par-dessus, pour le relief
    crest.forEach(([t, p], i) => { if (i % 2) return; const m = new THREE.Mesh(strand(80 - t * 35, 12), hairM); m.castShadow = true; m.position.set(p.x + 4, p.y + 5, p.z); m.rotation.set(-0.2, Math.PI / 2, -0.25 - rnd(i) * 0.25); (t > 0.75 ? head : neck).attach(m); maneStrands.push(m); });
  }
  // toupet
  for (let j = 0; j < 5; j++) { const m = new THREE.Mesh(strand(55, 14), hairM); const p = along(0.08); m.position.set((j - 2) * 6, p.y + 10, p.z + 10); m.rotation.set(-2.2, 0, (j - 2) * 0.15); head.attach(m); }
  // queue : mèches longues accrochées au bout du tronçon de queue
  const tail2 = model.getObjectByName("Tail2"), tail3 = model.getObjectByName("Tail3"), tailStrands = [];
  [tail2, tail3].forEach((tb, ti) => {
    const base = tb.getWorldPosition(new THREE.Vector3());
    for (let j = 0; j < 16; j++) {
      const a = j / 16 * Math.PI * 2, m = new THREE.Mesh(strand(230 + rnd(j + ti * 20) * 90 - ti * 60, 26), hairM); m.castShadow = true;
      m.position.set(base.x + Math.cos(a) * 12, base.y, base.z + Math.sin(a) * 12); m.rotation.set(0.25 + rnd(j * 3) * 0.2, a, (rnd(j) - 0.5) * 0.3);
      tb.attach(m); tailStrands.push(m);
    }
  });
  // On cache l'ancienne queue pleine : ses sommets sont dans la peau fusionnée, on les colle sous les mèches (rien à faire)
  return { skin, maneStrands, tailStrands };
}
