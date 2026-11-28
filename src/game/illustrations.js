/* =========================================================
   Utilitaires
   ========================================================= */
const $ = s => document.querySelector(s);
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (a, n) => shuffle(a).slice(0, n);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const rnd = i => { const x = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return x - Math.floor(x); };
function mix(a, b, t) {
  const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b);
  return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0")).join("");
}
let UID = 0;

function nextDrawingId() {
  return "hz" + (++UID);
}

function resumeDrawingIds(id) {
  if (Number.isSafeInteger(id)) UID = Math.max(UID, id);
}

/* =========================================================
   Le cheval dessiné (vue de profil, tête à gauche)
   ========================================================= */
const TRUNK = "M146 46 C175 52 215 85 250 118 C270 128 295 136 325 134 C360 132 395 116 425 118 C452 120 472 132 482 152 C490 172 486 196 476 214 C466 238 442 252 420 254 C380 256 330 259 285 257 C250 257 226 257 208 259 C192 259 184 250 178 238 C172 226 170 220 168 214 C160 196 150 170 140 140 C136 126 132 116 126 108 C122 120 112 132 100 140 C92 146 82 152 74 156 C68 160 60 160 56 154 C50 148 50 138 54 132 C58 124 64 116 72 104 C90 80 112 58 128 48 C134 44 140 44 146 46 Z";
const FORE = "M222 238 C214 262 212 276 212 290 C212 305 214 318 216 330 L214 388 C216 396 218 402 214 408 C210 412 208 414 208 420 L174 420 C176 410 182 402 188 398 C192 392 194 388 194 380 L194 340 C194 330 192 326 192 318 C192 300 190 280 186 262 C184 250 190 238 200 234 Z";
const HIND = "M472 196 C468 232 466 255 462 280 C460 296 468 306 470 318 C466 330 460 340 459 352 L458 388 C460 396 462 402 458 408 C454 412 452 414 452 420 L418 420 C420 410 426 402 432 398 C436 392 440 388 440 380 L442 352 C442 336 444 324 440 310 C436 290 432 268 420 250 C412 236 418 206 440 196 Z";
const FORE_U = "M222 238 C214 262 212 276 212 290 C212 305 214 318 217 332 C212 342 198 342 192 332 C192 326 192 322 192 318 C192 300 190 280 186 262 C184 250 190 238 200 234 Z";
const FORE_L = "M214.5 327 C215.5 332 215.5 336 215 340 L214 388 C216 396 218 402 214 408 C210 412 208 414 208 420 L174 420 C176 410 182 402 188 398 C192 392 194 388 194 380 L194 340 C193.5 334 193.5 330 194 327 Z";
const HIND_U = "M472 196 C468 232 466 255 462 280 C460 296 468 306 471 318 C466 330 446 330 441 318 C440 314 440 312 440 310 C436 290 432 268 420 250 C412 236 418 206 440 196 Z";
const HIND_L = "M468 316 C467 330 460 340 459 352 L458 388 C460 396 462 402 458 408 C454 412 452 414 452 420 L418 420 C420 410 426 402 432 398 C436 392 440 388 440 380 L442 352 C442 336 443 326 443.5 316 Z";
const HOOF_F = "M174 420 L208 420 C208 414 210 410 213 406 C204 402 194 400 187 399 C181 405 176 412 174 420 Z";
const HOOF_H = "M418 420 L452 420 C452 414 454 410 457 407 C448 403 438 400 431 399 C426 405 421 412 418 420 Z";
const EAR = "M136 50 C131 32 137 16 146 5 C155 18 159 34 153 52 Z";
const EAR_IN = "M141 46 C139 34 142 22 146 13 C150 24 151 36 148 46 Z";
const FAR_F = "translate(28 -5)", FAR_H = "translate(-34 -5)";

const PARTS = {
  oreille:  { name: "les oreilles", x: 147, y: 24,  lx: 186, ly: 16,  a: "start",  desc: "Les oreilles bougent pour écouter. Elles montrent aussi l'humeur du cheval." },
  tete:     { name: "la tête",      x: 100, y: 96,  lx: 38,  ly: 84,  a: "middle", desc: "La tête porte les yeux, les oreilles, les naseaux et la bouche." },
  naseaux:  { name: "les naseaux",  x: 60,  y: 134, lx: 50,  ly: 196, a: "middle", desc: "Les naseaux sont les trous du nez. Le cheval respire uniquement par le nez." },
  criniere: { name: "la crinière",  x: 196, y: 78,  lx: 214, ly: 34,  a: "start",  desc: "La crinière, ce sont les longs crins sur le haut de l'encolure." },
  encolure: { name: "l'encolure",   x: 168, y: 140, lx: 168, ly: 168, a: "middle", desc: "L'encolure, c'est le cou du cheval, entre la tête et le corps." },
  garrot:   { name: "le garrot",    x: 250, y: 124, lx: 262, ly: 90,  a: "start",  desc: "Le garrot est la bosse au bout de la crinière. On mesure la taille du cheval à cet endroit." },
  dos:      { name: "le dos",       x: 305, y: 142, lx: 318, ly: 112, a: "start",  desc: "Le dos est l'endroit où on pose la selle." },
  croupe:   { name: "la croupe",    x: 426, y: 126, lx: 436, ly: 92,  a: "middle", desc: "La croupe est le haut de l'arrière du cheval, juste avant la queue." },
  queue:    { name: "la queue",     x: 500, y: 262, lx: 520, ly: 236, a: "start",  desc: "La queue sert au cheval à chasser les mouches." },
  poitrail: { name: "le poitrail",  x: 176, y: 226, lx: 96,  ly: 262, a: "middle", desc: "Le poitrail est le devant du corps, entre les deux jambes de devant." },
  ventre:   { name: "le ventre",    x: 322, y: 248, lx: 322, ly: 302, a: "middle", desc: "Le ventre est sous le corps. La sangle passe juste derrière les jambes de devant." },
  genou:    { name: "le genou",     x: 199, y: 324, lx: 130, ly: 330, a: "middle", desc: "Le genou est au milieu des jambes de devant." },
  jarret:   { name: "le jarret",    x: 456, y: 314, lx: 518, ly: 320, a: "start",  desc: "Le jarret est la pointe au milieu des jambes de derrière." },
  sabot:    { name: "le sabot",     x: 192, y: 410, lx: 120, ly: 412, a: "middle", desc: "Le sabot est le pied du cheval. On le nettoie avec le cure-pied." }
};

const ROBES = {
  alezan: { name: "Alezan", colors: { body: "#b0602c", mane: "#c98a4e", hoof: "#5a4638" },
            desc: "L'alezan a le corps roux. Sa crinière et sa queue sont de la même couleur, ou plus claires. Jamais noires." },
  bai:    { name: "Bai", colors: { body: "#8a5130", mane: "#1d1714", points: "#1d1714", hoof: "#2e2622" },
            desc: "Le bai a le corps marron. Sa crinière, sa queue et le bas de ses jambes sont noirs." },
  noir:   { name: "Noir", colors: { body: "#2d2926", mane: "#171412", hoof: "#2a2420" },
            desc: "Le noir est noir partout : les poils du corps, la crinière et la queue." },
  gris:   { name: "Gris", colors: { body: "#c9c8c3", mane: "#e6e4de", points: "#8f8c86", hoof: "#5f5852", dapple: true },
            desc: "Le gris a des poils blancs et noirs mélangés. Il devient de plus en plus blanc en vieillissant." }
};
// Autres robes, au programme du Galop 2 (blanc, gris, crème, chocolat, tachetée, pie)
const BASIC_ROBES = ["alezan", "bai", "noir"];
const ROBES_PLUS = {
  blanc:     { name: "Blanc", colors: { body: "#f3f1ec", mane: "#f8f6f1", hoof: "#8a7d70" },
               desc: "Le blanc est blanc de la tête aux pieds, avec la peau rose. C'est rare : un cheval qui a l'air blanc est presque toujours un gris." },
  creme:     { name: "Crème", colors: { body: "#d9ad5c", mane: "#f4ecd8", hoof: "#6b5a48" },
               desc: "Les robes crème sont des robes éclaircies. Par exemple le palomino, doré avec les crins blancs, ou l'isabelle, jaune avec les crins noirs." },
  chocolat:  { name: "Chocolat", colors: { body: "#5b3b2b", mane: "#d9c6a8", hoof: "#3b3028" },
               desc: "Le chocolat a le corps brun foncé, couleur chocolat, et des crins plus clairs, parfois presque blancs." },
  noirpie:   { name: "Noir pie", colors: { body: "#2d2926", mane: "#171412", points: "#f4f2ec", hoof: "#8a7d70", pie: true },
               desc: "Pie, ce sont de grandes taches blanches sur une robe de base. Le noir pie est noir avec de grandes taches blanches." },
  alezanpie: { name: "Alezan pie", colors: { body: "#b0602c", mane: "#c98a4e", points: "#f4f2ec", hoof: "#8a7d70", pie: true },
               desc: "L'alezan pie est alezan avec de grandes taches blanches." },
  baipie:    { name: "Bai pie", colors: { body: "#8a5130", mane: "#1d1714", points: "#f4f2ec", hoof: "#8a7d70", pie: true },
               desc: "Le bai pie est bai avec de grandes taches blanches." },
  tachete:   { name: "Tacheté", colors: { body: "#efebe2", mane: "#6b5a4e", hoof: "#5f5852", spots: true },
               desc: "Le tacheté a de petites taches sur le corps, un peu comme un dalmatien." }
};
const ALL_ROBES = { ...ROBES, ...ROBES_PLUS };

function bez(t, p0, p1, p2, p3) { const u = 1 - t; return u * u * u * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * p3; }

function horseInner(o, id) {
  const c = Object.assign({ body: "#9a6038", mane: "#3a2618", points: null, hoof: "#3b3430", dapple: false }, o.colors || {});
  const light = mix(c.body, "#ffffff", .25), dark = mix(c.body, "#000000", .3), darker = mix(c.body, "#000000", .48);
  const farBody = mix(c.body, "#000000", .22), outline = mix(c.body, "#000000", .6);
  const maneD = mix(c.mane, "#000000", .3), maneL = mix(c.mane, "#ffffff", .2);
  const earRot = o.ears === "arriere" ? 58 : o.ears === "avant" ? -12 : 0;
  const defs = `
    <linearGradient id="${id}b" gradientUnits="userSpaceOnUse" x1="0" y1="30" x2="0" y2="420">
      <stop offset="0" stop-color="${light}"/><stop offset=".42" stop-color="${c.body}"/><stop offset=".72" stop-color="${dark}"/><stop offset="1" stop-color="${darker}"/></linearGradient>
    <linearGradient id="${id}f" gradientUnits="userSpaceOnUse" x1="0" y1="200" x2="0" y2="420">
      <stop offset="0" stop-color="${farBody}"/><stop offset="1" stop-color="${mix(farBody, "#000000", .35)}"/></linearGradient>
    <linearGradient id="${id}h" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${mix(c.hoof, "#ffffff", .25)}"/><stop offset=".6" stop-color="${c.hoof}"/><stop offset="1" stop-color="${mix(c.hoof, "#000000", .4)}"/></linearGradient>
    <radialGradient id="${id}r"><stop offset="0" stop-color="#ffffff" stop-opacity=".38"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient>
    <radialGradient id="${id}s"><stop offset="0" stop-color="#000000" stop-opacity=".35"/><stop offset="1" stop-color="#000000" stop-opacity="0"/></radialGradient>
    ${c.points ? `<linearGradient id="${id}p" gradientUnits="userSpaceOnUse" x1="0" y1="296" x2="0" y2="336">
      <stop offset="0" stop-color="${c.points}" stop-opacity="0"/><stop offset="1" stop-color="${c.points}"/></linearGradient>` : ""}
    <clipPath id="${id}ct"><path d="${TRUNK}"/></clipPath>
    <clipPath id="${id}cn"><path d="${FORE}"/><path d="${HIND}"/></clipPath>`;

  let mane = `<path d="M146 50 C175 56 215 89 250 122" fill="none" stroke="${c.mane}" stroke-width="13" stroke-linecap="round"/>`;
  for (let i = 0; i <= 30; i++) {
    const t = i / 30;
    const x = bez(t, 146, 175, 215, 250), y = bez(t, 46, 52, 85, 118) + 2;
    const L = 20 + rnd(i) * 14 - t * 6, dx = 6 + rnd(i + 9) * 8;
    const col = [c.mane, maneD, maneL, c.mane][i % 4];
    mane += `<path d="M${x.toFixed(1)} ${y.toFixed(1)} C${(x + dx * .3).toFixed(1)} ${(y + L * .4).toFixed(1)} ${(x + dx * .8).toFixed(1)} ${(y + L * .7).toFixed(1)} ${(x + dx).toFixed(1)} ${(y + L).toFixed(1)}" fill="none" stroke="${col}" stroke-width="${(4 + rnd(i + 3) * 3).toFixed(1)}" stroke-linecap="round"/>`;
  }
  for (let i = 0; i < 6; i++) {
    const sx = 140 + i * 2.2, ex = 120 + i * 2.5 - rnd(i + 30) * 6, ey = 70 + rnd(i + 40) * 10;
    mane += `<path d="M${sx} 48 C${sx - 6} 56 ${ex + 6} ${ey - 10} ${ex.toFixed(1)} ${ey.toFixed(1)}" fill="none" stroke="${i % 2 ? maneD : c.mane}" stroke-width="3.5" stroke-linecap="round"/>`;
  }
  let tail = `<path d="M474 146 C494 156 503 182 501 214 C499 250 494 290 492 330" fill="none" stroke="${maneD}" stroke-width="26" stroke-linecap="round"/>`;
  for (let k = 0; k < 18; k++) {
    const sx = 470 + rnd(k) * 12, sy = 144 + rnd(k + 3) * 16;
    const c1x = 498 + rnd(k + 5) * 10, c2x = 500 + (rnd(k + 7) - .5) * 22;
    const ex = 484 + rnd(k + 9) * 30, ey = 330 + rnd(k + 11) * 42;
    const col = [c.mane, maneD, maneL, c.mane, maneD][k % 5];
    tail += `<path d="M${sx.toFixed(1)} ${sy.toFixed(1)} C${c1x.toFixed(1)} 180 ${c2x.toFixed(1)} 262 ${ex.toFixed(1)} ${ey.toFixed(1)}" fill="none" stroke="${col}" stroke-width="${(4 + rnd(k + 13) * 4).toFixed(1)}" stroke-linecap="round"/>`;
  }
  let dapples = "";
  if (c.dapple) for (let i = 0; i < 46; i++) {
    const x = 170 + rnd(i + 50) * 310, y = 110 + rnd(i + 90) * 120, r = 5 + rnd(i + 130) * 7;
    dapples += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(1)}" fill="#ffffff" opacity=".35"/>`;
  }
  if (c.pie) {
    const W = "#f4f2ec";
    dapples += `<path d="M196 118 C230 96 286 112 296 150 C304 184 270 214 236 210 C204 206 178 178 182 150 C184 136 188 126 196 118 Z" fill="${W}"/>
      <path d="M372 128 C404 112 452 124 462 160 C470 196 438 222 404 214 C374 206 352 182 356 156 C358 142 362 134 372 128 Z" fill="${W}"/>
      <path d="M150 96 C166 88 186 100 184 122 C182 140 164 150 150 142 C140 134 140 106 150 96 Z" fill="${W}"/>
      <path d="M268 236 C300 226 340 228 352 250 L262 258 Z" fill="${W}"/>`;
  }
  if (c.spots) for (let i = 0; i < 90; i++) {
    const x = 200 + rnd(i + 1400) * 290, y = 100 + rnd(i + 1500) * 150, r = 2.5 + rnd(i + 1600) * 4;
    dapples += `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${r.toFixed(1)}" ry="${(r * .8).toFixed(1)}" fill="#3a2c24" opacity=".85"/>`;
  }
  // Pelage : de fins poils qui suivent le sens du poil (vers l'arrière et le bas)
  let coat = "";
  for (let i = 0; i < 260; i++) {
    const x = 120 + rnd(i + 300) * 370, y = 60 + rnd(i + 700) * 200, len = 5 + rnd(i + 900) * 6;
    const light = rnd(i + 1100) > .5;
    coat += `<path d="M${x.toFixed(1)} ${y.toFixed(1)} l${(len * .8).toFixed(1)} ${(len * .55).toFixed(1)}" stroke="${light ? "#ffffff" : "#000000"}" stroke-opacity="${light ? .07 : .06}" stroke-width="1.3" stroke-linecap="round"/>`;
  }
  const muscle = `stroke="${outline}" stroke-opacity=".32" stroke-width="2.2" fill="none" stroke-linecap="round"`;
  const coronet = mix(c.hoof, "#000000", .3);

  // Une jambe = un groupe qui pivote en haut (pour les allures)
  const segO = (path, far) => `<path d="${path}" fill="${outline}" stroke="${outline}" stroke-width="${far ? 4 : 5}" stroke-linejoin="round"/>`;
  const segF = (path, far) => `<path d="${path}" fill="url(#${id}${far ? "f" : "b"})"/>
      ${c.points ? `<path d="${path}" fill="url(#${id}p)" opacity="${far ? .92 : 1}"/>` : ""}`;
  // Une jambe = haut (pivote à l'épaule ou à la hanche) + bas (pivote au genou ou au jarret).
  // Contours d'abord, couleurs ensuite : la jointure ne se voit pas.
  const leg = (fore, cls, tr, far, detail) => {
    const lo = fore ? FORE_L : HIND_L, up = fore ? FORE_U : HIND_U, k = `knee ${fore ? "kf" : "kh"}`;
    return `<g${tr ? ` transform="${tr}"` : ""}><g class="leg ${cls}">
      <g class="${k}">${segO(lo, far)}</g>${segO(up, far)}
      <g class="${k}">${segF(lo, far)}<path d="${fore ? HOOF_F : HOOF_H}" fill="url(#${id}h)" stroke="${outline}" stroke-width="2"/>${detail || ""}</g>
      ${segF(up, far)}
    </g></g>`;
  };

  const body = `
    <ellipse class="hshadow" cx="320" cy="423" rx="210" ry="9" fill="#000000" opacity=".13"/>
    ${leg(true, "leg-RF", FAR_F, true)}
    ${leg(false, "leg-RH", FAR_H, true)}
    ${leg(true, "leg-LF", "", false, `<path d="M187 399 C196 401 205 403 213 406" stroke="${coronet}" stroke-width="3" fill="none"/>`)}
    ${leg(false, "leg-LH", "", false, `<path d="M431 399 C440 401 449 404 457 407" stroke="${coronet}" stroke-width="3" fill="none"/>`)}
    <g class="hbody">
      <g transform="rotate(${earRot} 146 50) translate(13 3)"><g class="h-ear"><path d="${EAR}" fill="${farBody}" stroke="${outline}" stroke-width="3"/></g></g>
      <path d="${TRUNK}" fill="${outline}" stroke="${outline}" stroke-width="5" stroke-linejoin="round"/>
      <path d="${TRUNK}" fill="url(#${id}b)"/>
      <g clip-path="url(#${id}ct)">
        <ellipse cx="330" cy="262" rx="170" ry="34" fill="url(#${id}s)"/>
        <ellipse cx="214" cy="170" rx="46" ry="62" fill="url(#${id}r)"/>
        <ellipse cx="428" cy="168" rx="54" ry="48" fill="url(#${id}r)"/>
        <ellipse cx="178" cy="112" rx="26" ry="46" transform="rotate(-35 178 112)" fill="url(#${id}r)"/>
        <ellipse cx="96" cy="90" rx="18" ry="40" transform="rotate(42 96 90)" fill="url(#${id}r)"/>
        <ellipse cx="300" cy="150" rx="70" ry="26" fill="url(#${id}r)" opacity=".7"/>
        ${dapples}
        ${coat}
        <path d="M150 52 C190 62 226 96 252 120 C290 138 330 136 362 130 C392 122 420 116 448 122" fill="none" stroke="#ffffff" stroke-opacity=".28" stroke-width="7" stroke-linecap="round"/>
      </g>
      <path d="M250 130 C236 160 220 192 202 226" ${muscle}/>
      <path d="M202 226 C196 240 202 252 216 256" ${muscle}/>
      <path d="M150 122 C168 152 184 182 194 206" ${muscle} stroke-opacity=".18"/>
      <path d="M392 242 C384 222 388 204 402 190" ${muscle}/>
      <path d="M410 126 C404 142 410 154 422 160" ${muscle} stroke-opacity=".2"/>
      <path d="M126 108 C108 98 98 114 104 128 C110 136 120 132 124 122" ${muscle}/>
      <path d="M300 236 C320 240 350 240 372 236" ${muscle} stroke-opacity=".15"/>
      <path d="M86 92 C78 104 70 116 62 126" stroke="#ffffff" stroke-opacity=".22" stroke-width="3" fill="none" stroke-linecap="round"/>
      <g class="h-mane">${mane}</g>
      <g transform="rotate(${earRot} 146 50)"><g class="h-ear"><path d="${EAR}" fill="${c.body}" stroke="${outline}" stroke-width="3"/><path d="${EAR_IN}" fill="${dark}"/></g></g>
      <path d="M104 78 C110 70 122 72 126 80" stroke="${outline}" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      <g class="h-eye"><ellipse cx="115" cy="83" rx="8.5" ry="6" transform="rotate(-38 115 83)" fill="#1a120e"/>
      <ellipse cx="112.5" cy="81" rx="2.6" ry="1.8" fill="#ffffff" opacity=".85"/></g>
      <path d="M64 126 C57 128 55 136 60 141 C60 136 61 131 66 128 Z" fill="#1a120e" opacity=".85"/>
      <path d="M55 150 C62 153 69 153 76 150" stroke="${outline}" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      <g class="h-tail">${tail}</g>
      ${tackSVG(o)}
    </g>`;
  return { defs, body };
}

function tackSVG(o) {
  const t = o.tack || [];
  let s = "";
  if (t.includes("tapis")) s += `<g class="${o.newTack === "tapis" ? "tk-new" : ""}">
    <path d="M240 122 C270 138 322 142 358 132 L362 198 C330 208 280 210 246 201 Z" fill="#244f8a" stroke="#132c4f" stroke-width="3"/>
    <path d="M247 132 C272 145 320 148 352 140 L355 192 C326 200 282 202 252 195 Z" fill="none" stroke="#e9eef6" stroke-width="2.5"/>
    <path d="M262 150 L300 190 M290 146 L330 190 M318 145 L350 180 M262 180 L296 146 M292 194 L330 150" stroke="#3a6cb0" stroke-width="1.5"/></g>`;
  if (t.includes("selle")) s += `<g class="${o.newTack === "selle" ? "tk-new" : ""}">
    <path d="M268 204 L288 204 L284 258 L262 256 Z" fill="#7a4a26" stroke="#3a210f" stroke-width="2.5"/>
    <path d="M272 210 L284 210 M271 222 L283 222" stroke="#c8c8c8" stroke-width="3"/>
    <path d="M266 146 C290 152 318 152 336 146 C340 172 336 196 326 212 L278 214 C268 192 264 170 266 146 Z" fill="#6e3d1c" stroke="#3a210f" stroke-width="3"/>
    <path d="M266 146 C262 170 266 196 278 214 L288 214 C276 194 272 170 276 148 Z" fill="#5a3014"/>
    <path d="M300 212 L300 248" stroke="#4a2a14" stroke-width="5"/>
    <path d="M288 268 L290 252 C290 244 310 244 310 252 L312 268 Z" fill="none" stroke="#9aa0a6" stroke-width="4"/>
    <rect x="285" y="265" width="30" height="6" rx="2" fill="#333"/>
    <path d="M254 124 C254 106 268 102 274 114 C290 134 314 136 330 126 C336 112 350 110 352 122 C354 136 342 148 326 152 L276 154 C262 152 254 140 254 124 Z" fill="#8a4f28" stroke="#3a210f" stroke-width="3"/>
    <path d="M276 120 C292 136 314 138 330 130" stroke="#b5743f" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M262 142 C290 150 320 150 344 140" stroke="#e8c9a0" stroke-width="1.5" stroke-dasharray="4 3" fill="none"/></g>`;
  if (t.includes("filet")) s += `<g class="${o.newTack === "filet" ? "tk-new" : ""}">
    <path d="M74 152 C112 204 196 192 262 128" fill="none" stroke="#3a210f" stroke-width="7" stroke-linecap="round"/>
    <path d="M74 152 C112 204 196 192 262 128" fill="none" stroke="#6b3d1e" stroke-width="4" stroke-linecap="round"/>
    <g fill="none" stroke-linecap="round">
      <path d="M152 52 C138 66 118 92 98 120 C90 132 82 142 74 148" stroke="#3a210f" stroke-width="7"/>
      <path d="M152 52 C138 66 118 92 98 120 C90 132 82 142 74 148" stroke="#6b3d1e" stroke-width="4"/>
      <path d="M148 56 L124 64" stroke="#3a210f" stroke-width="7"/><path d="M148 56 L124 64" stroke="#d9d2c4" stroke-width="3.5"/>
      <path d="M152 56 C146 80 138 100 126 110" stroke="#3a210f" stroke-width="6"/><path d="M152 56 C146 80 138 100 126 110" stroke="#6b3d1e" stroke-width="3"/>
      <path d="M64 116 C76 124 88 134 100 142" stroke="#3a210f" stroke-width="8"/><path d="M64 116 C76 124 88 134 100 142" stroke="#6b3d1e" stroke-width="5"/>
    </g>
    <circle cx="72" cy="150" r="6.5" fill="none" stroke="#3a3a3a" stroke-width="4"/><circle cx="72" cy="150" r="6.5" fill="none" stroke="#c9cdd1" stroke-width="2"/></g>`;
  if (t.includes("licol")) s += `<g class="${o.newTack === "licol" ? "tk-new" : ""}">
    <g fill="none" stroke-linecap="round">
      <path d="M152 54 C140 76 122 106 104 140" stroke="#7d1d14" stroke-width="8"/><path d="M152 54 C140 76 122 106 104 140" stroke="#c63a2c" stroke-width="5"/>
      <path d="M62 112 C76 122 90 132 104 140" stroke="#7d1d14" stroke-width="8"/><path d="M62 112 C76 122 90 132 104 140" stroke="#c63a2c" stroke-width="5"/>
      <path d="M150 58 C144 80 134 100 122 112" stroke="#7d1d14" stroke-width="7"/><path d="M150 58 C144 80 134 100 122 112" stroke="#c63a2c" stroke-width="4"/>
    </g>
    <circle cx="104" cy="144" r="6" fill="none" stroke="#3a3a3a" stroke-width="4"/><circle cx="104" cy="144" r="6" fill="none" stroke="#c9cdd1" stroke-width="2"/>
    ${o.longe !== false ? `<path d="M104 150 C112 196 92 232 116 270 C128 292 112 322 98 346" fill="none" stroke="#7a6640" stroke-width="7" stroke-linecap="round"/>
    <path d="M104 150 C112 196 92 232 116 270 C128 292 112 322 98 346" fill="none" stroke="#d8c08e" stroke-width="4.5" stroke-dasharray="3 3" stroke-linecap="round"/>` : ""}</g>`;
  return s;
}

function horse(o = {}) {
  const id = nextDrawingId();
  const { defs, body } = horseInner(o, id);
  const views = { full: "30 -6 500 440", head: "30 -4 150 176", labels: "-4 -10 600 450", tack: "30 -6 500 440" };
  const vb = o.viewBox || views[o.view || (o.labels ? "labels" : "full")];
  let extra = "";
  if (o.zones) extra += zonesSVG(o.zones, id);
  if (o.marker) {
    const m = o.marker;
    extra += `<g><circle cx="${m.x}" cy="${m.y}" r="18" fill="#f0b429" stroke="#1d3a2b" stroke-width="4"/>
      <text x="${m.x}" y="${m.y + 6}" text-anchor="middle" style="font: 800 16px var(--f-display); fill:#1d3a2b">${esc(m.label || "Toi")}</text>
      ${m.note ? `<text class="part-label" x="${m.x}" y="${m.y + 44}" text-anchor="middle">${esc(m.note)}</text>` : ""}</g>`;
  }
  (o.marks || []).forEach(m => extra += `<circle cx="${m.x}" cy="${m.y}" r="17" fill="none" stroke="${m.color}" stroke-width="6"/>`);
  if (o.labels) {
    for (const p of Object.values(PARTS)) {
      extra += `<line x1="${p.x}" y1="${p.y}" x2="${p.lx}" y2="${p.ly - 6}" stroke="#1d3a2b" stroke-width="1.6" opacity=".7"/>
        <circle cx="${p.x}" cy="${p.y}" r="4.5" fill="#f0b429" stroke="#1d3a2b" stroke-width="2"/>
        <text class="part-label" x="${p.lx}" y="${p.ly}" text-anchor="${p.a}">${esc(cap(p.name))}</text>`;
    }
  }
  if (o.tackLabels) for (const l of o.tackLabels) {
    extra += `<line x1="${l.x}" y1="${l.y}" x2="${l.lx}" y2="${l.ly - 6}" stroke="#1d3a2b" stroke-width="1.6"/>
      <circle cx="${l.x}" cy="${l.y}" r="4.5" fill="#f0b429" stroke="#1d3a2b" stroke-width="2"/>
      <text class="part-label" x="${l.lx}" y="${l.ly}" text-anchor="${l.a || "middle"}"${l.fs ? ` style="font-size:${l.fs}px;stroke-width:4px"` : ""}>${esc(l.t)}</text>`;
  }
  if (o.highlight) {
    const p = PARTS[o.highlight];
    const lx = Math.min(Math.max(p.x, 80), 440), ly = p.y < 70 ? p.y + 44 : p.y - 26;
    const k = Math.min(1, (+vb.split(" ")[2] || 500) / 420);
    extra += `<circle class="pulse" cx="${p.x}" cy="${p.y}" r="${(12 * k).toFixed(1)}" fill="#f0b429" stroke="#1d3a2b" stroke-width="${(3.5 * k).toFixed(1)}"/>
      <text class="part-label" x="${k < 1 ? p.x + 14 * k : lx}" y="${k < 1 ? p.y - 10 * k : ly}" text-anchor="${k < 1 ? "start" : "middle"}" style="font-size:${(19 * k * (k < 1 ? 1.5 : 1)).toFixed(1)}px;stroke-width:${(6 * k).toFixed(1)}px">${esc(cap(p.name))}</text>`;
  }
  return `<svg viewBox="${vb}" ${o.id ? `id="${o.id}"` : ""} class="${o.cls || ""} ${o.tappable ? "tappable" : ""} ${o.still ? "" : "alive"}" style="--d:-${(rnd(UID) * 5).toFixed(2)}s" role="img" aria-label="${esc(o.label || "Dessin d'un cheval")}">
    <defs>${defs}</defs>${body}${extra}</svg>`;
}

function zonesSVG(zones, id) {
  const st = `fill="#ffd84d" fill-opacity=".42" stroke="#c98a00" stroke-width="3" stroke-dasharray="7 5"`;
  const Z = {
    corps: `<path clip-path="url(#${id}ct)" d="M150 56 C190 64 230 100 250 118 C300 140 400 110 476 150 C492 190 478 214 470 224 C430 254 300 262 214 254 C190 252 176 236 168 214 C160 190 150 160 140 126 Z" ${st}/>`,
    tete: `<ellipse cx="100" cy="98" rx="30" ry="64" transform="rotate(44 100 98)" ${st}/>`,
    jambes: `<path clip-path="url(#${id}cn)" d="M170 250 H230 V420 H170 Z M410 240 H480 V420 H410 Z" ${st}/>`,
    crins: `<path d="M140 40 C180 46 222 82 258 118 L250 134 C214 100 180 72 140 58 Z" ${st}/><path d="M472 140 C512 170 512 260 500 372 L474 372 C484 270 486 180 462 150 Z" ${st}/>`,
    sabots: `<circle cx="192" cy="408" r="26" ${st}/><circle cx="436" cy="408" r="26" ${st}/>`
  };
  return zones.map(z => Z[z] || "").join("");
}

/* Deux chevaux (jument et poulain) */
function family() {
  const a = nextDrawingId(), b = nextDrawingId();
  const m = horseInner({ colors: ROBES.bai.colors }, a), f = horseInner({ colors: ROBES.alezan.colors }, b);
  return `<svg viewBox="30 40 860 400" class="alive" role="img" aria-label="Une jument et son poulain">
    <defs>${m.defs}${f.defs}</defs>
    <g>${m.body}</g>
    <g transform="translate(520 150) scale(.66)">${f.body}</g>
    <text class="part-label" x="300" y="436" text-anchor="middle">La jument</text>
    <text class="part-label" x="720" y="436" text-anchor="middle">Le poulain</text>
  </svg>`;
}

/* Ce que voit le cheval (vue de dessus) */
const VISION = `<svg viewBox="0 0 400 300" role="img" aria-label="Ce que voit le cheval, vu de dessus">
  <path d="M200 150 L200 -40 A190 190 0 1 0 200 340 Z" fill="#7fc98f" opacity=".55" transform="rotate(-4 200 150)"/>
  <path d="M200 150 L200 -40 A190 190 0 1 1 200 340 Z" fill="#7fc98f" opacity=".55" transform="rotate(4 200 150)"/>
  <path d="M200 150 L182 -40 L218 -40 Z" fill="#e2574c" opacity=".75"/>
  <path d="M200 150 L180 340 L220 340 Z" fill="#e2574c" opacity=".75"/>
  <ellipse cx="200" cy="175" rx="34" ry="62" fill="#9a6038" stroke="#3a2210" stroke-width="3"/>
  <path d="M188 125 L192 82 L208 82 L212 125 Z" fill="#9a6038" stroke="#3a2210" stroke-width="3"/>
  <ellipse cx="200" cy="66" rx="14" ry="28" fill="#9a6038" stroke="#3a2210" stroke-width="3"/>
  <circle cx="187" cy="62" r="3" fill="#1a120e"/><circle cx="213" cy="62" r="3" fill="#1a120e"/>
  <path d="M200 236 L200 262" stroke="#3a2618" stroke-width="9" stroke-linecap="round"/>
  <text class="part-label" x="200" y="22" text-anchor="middle">Ne voit pas</text>
  <text class="part-label" x="200" y="292" text-anchor="middle">Ne voit pas</text>
  <text class="part-label" x="70" y="150" text-anchor="middle">Il voit</text>
  <text class="part-label" x="330" y="150" text-anchor="middle">Il voit</text>
</svg>`;

/* =========================================================
   Le matériel dessiné
   ========================================================= */
const MET = `<linearGradient id="g-met" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f6f8"/><stop offset=".5" stop-color="#b9c0c6"/><stop offset="1" stop-color="#7d868e"/></linearGradient>`;
const ART = {
  etrille: `<defs><radialGradient id="g-etr" cx=".42" cy=".35" r=".75"><stop offset="0" stop-color="#f27165"/><stop offset=".6" stop-color="#d23b30"/><stop offset="1" stop-color="#8f1f18"/></radialGradient></defs>
    <ellipse cx="100" cy="146" rx="80" ry="9" fill="#000" opacity=".13"/>
    <path d="M40 92 C42 26 158 26 160 92" fill="none" stroke="#1e1e1e" stroke-width="18" stroke-linecap="round"/>
    <path d="M44 88 C48 34 152 34 156 88" fill="none" stroke="#4a4a4a" stroke-width="5" stroke-linecap="round"/>
    <ellipse cx="100" cy="110" rx="78" ry="40" fill="#7d1a14"/>
    <ellipse cx="100" cy="102" rx="78" ry="40" fill="url(#g-etr)"/>
    ${[64, 48, 32, 16].map(r => `<ellipse cx="100" cy="102" rx="${r}" ry="${(r * .52).toFixed(1)}" fill="none" stroke="#7d1a14" stroke-width="6" stroke-dasharray="5 3"/>
      <ellipse cx="100" cy="100.5" rx="${r}" ry="${(r * .52).toFixed(1)}" fill="none" stroke="#ff9a8f" stroke-width="1.6" stroke-dasharray="5 3" opacity=".8"/>`).join("")}
    <ellipse cx="78" cy="80" rx="24" ry="8" fill="#fff" opacity=".18"/>`,
  bouchon: `<defs><linearGradient id="g-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e3ad73"/><stop offset="1" stop-color="#b0723f"/></linearGradient></defs>
    <ellipse cx="104" cy="150" rx="82" ry="7" fill="#000" opacity=".13"/>
    ${Array.from({ length: 64 }, (_, i) => { const x = 34 + i * 2.25; const bx = x + (x - 104) * .14; const col = ["#e6c477", "#caa253", "#b58c40", "#f0d9a0", "#d5b062"][i % 5]; return `<line x1="${x.toFixed(1)}" y1="70" x2="${bx.toFixed(1)}" y2="${(136 + rnd(i) * 9).toFixed(1)}" stroke="${col}" stroke-width="2.4" stroke-linecap="round"/>`; }).join("")}
    <path d="M28 52 C28 66 38 72 50 72 L158 72 C172 72 180 66 180 52 L180 62 C180 76 172 82 158 82 L50 82 C38 82 28 76 28 62 Z" fill="#7e4a22"/>
    <path d="M28 46 C28 34 38 28 50 28 L158 28 C172 28 180 34 180 46 L180 52 C180 64 172 72 158 72 L50 72 C38 72 28 64 28 52 Z" fill="url(#g-wood)" stroke="#6b3e1c" stroke-width="2.5"/>
    <path d="M44 40 C80 36 120 46 168 38 M44 52 C90 48 120 58 166 50 M50 62 C90 58 130 66 160 60" stroke="#8a5428" stroke-width="1.6" fill="none" opacity=".45"/>`,
  douce: `<defs><linearGradient id="g-lea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a66a3e"/><stop offset="1" stop-color="#5e3418"/></linearGradient></defs>
    <ellipse cx="102" cy="140" rx="84" ry="7" fill="#000" opacity=".13"/>
    <path d="M24 96 C24 86 42 82 58 82 L148 82 C166 82 180 86 180 96 L180 112 C180 124 166 128 150 128 L54 128 C36 128 24 124 24 112 Z" fill="#242020"/>
    ${Array.from({ length: 52 }, (_, i) => `<line x1="${30 + i * 2.9}" y1="98" x2="${30 + i * 2.9}" y2="${124 + rnd(i) * 3}" stroke="#4d4642" stroke-width="1.3" opacity=".8"/>`).join("")}
    <path d="M18 80 C18 62 44 56 72 56 L132 56 C162 56 186 62 186 80 C186 96 162 100 132 100 L72 100 C44 100 18 96 18 80 Z" fill="url(#g-lea)" stroke="#4a2810" stroke-width="2.5"/>
    <path d="M26 80 C26 68 48 64 72 64 L132 64 C158 64 178 68 178 80 C178 90 158 93 132 93 L72 93 C48 93 26 90 26 80 Z" fill="none" stroke="#f0d2a8" stroke-width="1.6" stroke-dasharray="4 3"/>
    <path d="M50 72 C62 40 142 40 154 72 L144 74 C134 52 70 52 60 74 Z" fill="#6e3d1c" stroke="#3e200c" stroke-width="2.5"/>
    <path d="M60 66 C74 48 130 48 144 66" fill="none" stroke="#e0bb8a" stroke-width="1.3" stroke-dasharray="3 3"/>
    <circle cx="56" cy="74" r="4" fill="#c9cdd1" stroke="#555" stroke-width="1.5"/><circle cx="148" cy="74" r="4" fill="#c9cdd1" stroke="#555" stroke-width="1.5"/>`,
  curepied: `<defs>${MET}<linearGradient id="g-cp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffc85c"/><stop offset="1" stop-color="#d07d0c"/></linearGradient></defs>
    <ellipse cx="104" cy="142" rx="82" ry="7" fill="#000" opacity=".13"/>
    <path d="M132 76 L160 74 C178 73 188 86 186 104 L180 128 C179 134 171 134 171 128 L176 104 C177 94 172 88 162 88 L134 90 Z" fill="url(#g-met)" stroke="#5a6066" stroke-width="2.2"/>
    <path d="M14 82 C14 68 26 64 42 64 L120 66 C132 66 140 74 140 84 C140 94 132 102 120 102 L42 104 C26 104 14 98 14 82 Z" fill="url(#g-cp)" stroke="#8a5206" stroke-width="2.5"/>
    ${[54, 64, 74, 84, 94].map(x => `<path d="M${x} 68 C${x - 3} 80 ${x - 3} 90 ${x} 100" stroke="#8a5206" stroke-width="2" fill="none" opacity=".45"/>`).join("")}
    <ellipse cx="70" cy="72" rx="40" ry="3.5" fill="#fff" opacity=".35"/>
    <circle cx="28" cy="84" r="6" fill="#fff6e0" stroke="#8a5206" stroke-width="2"/>`,
  peigne: `<defs>${MET}</defs>
    <ellipse cx="100" cy="140" rx="82" ry="6" fill="#000" opacity=".12"/>
    ${Array.from({ length: 24 }, (_, i) => { const x = 26 + i * 6.3; return `<path d="M${x.toFixed(1)} 62 L${(x + 3.6).toFixed(1)} 62 L${(x + 3.2).toFixed(1)} 124 C${(x + 3).toFixed(1)} 128 ${(x + .6).toFixed(1)} 128 ${(x + .4).toFixed(1)} 124 Z" fill="url(#g-met)" stroke="#5a6066" stroke-width=".9"/>`; }).join("")}
    <rect x="20" y="36" width="162" height="30" rx="8" fill="url(#g-met)" stroke="#5a6066" stroke-width="2.2"/>
    <rect x="30" y="42" width="142" height="5" rx="2.5" fill="#fff" opacity=".7"/>`,
  selle: `<defs><linearGradient id="g-sel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b06a3c"/><stop offset="1" stop-color="#5e3418"/></linearGradient>${MET}</defs>
    <ellipse cx="104" cy="182" rx="80" ry="6" fill="#000" opacity=".12"/>
    <path d="M38 72 C60 96 140 98 170 74 L168 104 C140 120 64 120 40 104 Z" fill="#4e2a12"/>
    <path d="M106 140 L106 160" stroke="#4a2a14" stroke-width="6"/>
    <path d="M92 182 L94 162 C94 152 118 152 118 162 L120 182 Z" fill="none" stroke="#8a9299" stroke-width="5"/>
    <rect x="88" y="178" width="36" height="7" rx="2" fill="#2b2b2b"/>
    <path d="M64 86 C90 94 122 94 140 86 C146 112 144 132 134 150 L80 152 C68 132 62 108 64 86 Z" fill="url(#g-sel)" stroke="#3a1e0a" stroke-width="2.5"/>
    <path d="M64 86 C58 110 64 134 78 152 L90 152 C78 132 72 108 74 88 Z" fill="#4e2a12"/>
    <path d="M24 54 C24 36 38 32 46 44 C66 70 122 72 152 54 C162 40 178 34 184 46 C188 60 178 74 162 82 C128 96 70 96 44 84 C30 78 24 66 24 54 Z" fill="url(#g-sel)" stroke="#3a1e0a" stroke-width="2.5"/>
    <path d="M48 58 C70 78 122 80 152 62" stroke="#d08a52" stroke-width="3.5" fill="none" stroke-linecap="round" opacity=".8"/>
    <path d="M36 70 C66 88 130 90 172 66" stroke="#f0d2a8" stroke-width="1.4" stroke-dasharray="4 3" fill="none"/>
    <path d="M36 44 C40 40 46 42 48 46" fill="none" stroke="#c9cdd1" stroke-width="3"/>`,
  tapis: `<defs><linearGradient id="g-tap" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a72bd"/><stop offset="1" stop-color="#1c3f73"/></linearGradient>
      <clipPath id="c-tap"><path d="M20 40 C60 52 140 52 182 36 L186 122 C150 140 60 142 24 126 Z"/></clipPath></defs>
    <ellipse cx="104" cy="146" rx="84" ry="7" fill="#000" opacity=".12"/>
    <path d="M20 40 C60 52 140 52 182 36 L186 122 C150 140 60 142 24 126 Z" fill="url(#g-tap)" stroke="#132c4f" stroke-width="2.5"/>
    <g clip-path="url(#c-tap)" stroke="#5f93d6" stroke-width="1.6" opacity=".8">
      ${Array.from({ length: 12 }, (_, i) => `<line x1="${-60 + i * 26}" y1="30" x2="${40 + i * 26}" y2="150"/><line x1="${40 + i * 26}" y1="30" x2="${-60 + i * 26}" y2="150"/>`).join("")}
    </g>
    <path d="M28 48 C64 59 140 59 175 45 L178 117 C146 132 64 134 31 120 Z" fill="none" stroke="#f4f6fa" stroke-width="3.5"/>
    <path d="M20 40 C60 52 140 52 182 36" fill="none" stroke="#fff" stroke-width="2" opacity=".35"/>`,
  sangle: `<defs>${MET}</defs>
    <ellipse cx="100" cy="150" rx="70" ry="6" fill="#000" opacity=".12"/>
    <path d="M34 44 C58 150 142 150 166 44" fill="none" stroke="#9c9178" stroke-width="32"/>
    <path d="M34 44 C58 150 142 150 166 44" fill="none" stroke="#f3ede0" stroke-width="26"/>
    <path d="M44 44 C66 136 134 136 156 44" fill="none" stroke="#cfc4aa" stroke-width="1.5" stroke-dasharray="4 3"/>
    <path d="M24 44 C50 164 150 164 176 44" fill="none" stroke="#cfc4aa" stroke-width="1.5" stroke-dasharray="4 3"/>
    ${[[20, 18], [148, 18]].map(([x, y]) => `<rect x="${x}" y="${y + 10}" width="32" height="18" fill="#3a3a3a"/>
      ${[0, 1, 2, 3].map(k => `<line x1="${x}" y1="${y + 13 + k * 4}" x2="${x + 32}" y2="${y + 13 + k * 4}" stroke="#666" stroke-width="1.5"/>`).join("")}
      <rect x="${x + 1}" y="${y - 6}" width="13" height="16" rx="2" fill="none" stroke="url(#g-met)" stroke-width="3.5"/>
      <rect x="${x + 18}" y="${y - 6}" width="13" height="16" rx="2" fill="none" stroke="url(#g-met)" stroke-width="3.5"/>`).join("")}`,
  etriers: `<defs>${MET}<linearGradient id="g-etv" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7a4524"/><stop offset=".5" stop-color="#9c5d32"/><stop offset="1" stop-color="#6b3a1c"/></linearGradient></defs>
    <ellipse cx="100" cy="174" rx="54" ry="5" fill="#000" opacity=".12"/>
    <rect x="91" y="0" width="18" height="66" rx="3" fill="url(#g-etv)" stroke="#3e200c" stroke-width="2"/>
    ${[20, 30, 40].map(y => `<ellipse cx="100" cy="${y}" rx="2.2" ry="3" fill="#2a1608"/>`).join("")}
    <rect x="88" y="4" width="24" height="11" rx="2" fill="none" stroke="url(#g-met)" stroke-width="3.5"/>
    <path fill-rule="evenodd" d="M58 160 L62 98 C62 72 80 58 100 58 C120 58 138 72 138 98 L142 160 Z M72 150 L75 100 C75 82 86 72 100 72 C114 72 125 82 125 100 L128 150 Z" fill="url(#g-met)" stroke="#5a6066" stroke-width="2"/>
    <rect x="86" y="54" width="28" height="9" rx="3" fill="#7a4524" stroke="#3e200c" stroke-width="1.5"/>
    <rect x="54" y="148" width="92" height="16" rx="5" fill="#2b2b2b"/>
    ${[66, 78, 90, 102, 114, 126].map(x => `<line x1="${x}" y1="151" x2="${x}" y2="161" stroke="#555" stroke-width="2"/>`).join("")}`,
  longe: `<defs>${MET}</defs>
    <ellipse cx="96" cy="150" rx="74" ry="7" fill="#000" opacity=".12"/>
    ${[0, 1, 2, 3].map(k => `<ellipse cx="${88 + k * 3}" cy="${88 + k * 2}" rx="${56 - k * 2}" ry="${40 - k}" fill="none" stroke="#8a7448" stroke-width="9"/>
      <ellipse cx="${88 + k * 3}" cy="${88 + k * 2}" rx="${56 - k * 2}" ry="${40 - k}" fill="none" stroke="#e1c994" stroke-width="6" stroke-dasharray="4 3"/>`).join("")}
    <path d="M140 104 C156 116 164 128 168 138" fill="none" stroke="#8a7448" stroke-width="9" stroke-linecap="round"/>
    <path d="M140 104 C156 116 164 128 168 138" fill="none" stroke="#e1c994" stroke-width="6" stroke-dasharray="4 3"/>
    <rect x="160" y="136" width="18" height="10" rx="3" fill="url(#g-met)" stroke="#5a6066" stroke-width="1.5"/>
    <path d="M164 146 L164 166 C164 176 178 176 178 166 L178 156" fill="none" stroke="url(#g-met)" stroke-width="5" stroke-linecap="round"/>
    <path d="M164 146 L164 166 C164 176 178 176 178 166 L178 156" fill="none" stroke="#5a6066" stroke-width="1" />`
};

const MATERIEL = [
  { id: "etrille",  name: "L'étrille",        box: "pansage", desc: "une brosse en caoutchouc, avec des rangées de petites dents" },
  { id: "bouchon",  name: "Le bouchon",       box: "pansage", desc: "une brosse à poils durs et longs" },
  { id: "douce",    name: "La brosse douce",  box: "pansage", desc: "une brosse à poils courts et doux" },
  { id: "curepied", name: "Le cure-pied",     box: "pansage", desc: "un crochet pour nettoyer les sabots" },
  { id: "peigne",   name: "Le peigne",        box: "pansage", desc: "pour démêler la crinière et la queue" },
  { id: "selle",    name: "La selle",         box: "monter",  desc: "on s'assoit dessus" },
  { id: "tapis",    name: "Le tapis de selle", box: "monter", desc: "il se met sous la selle pour protéger le dos" },
  { id: "sangle",   name: "La sangle",        box: "monter",  desc: "elle tient la selle en passant sous le ventre" },
  { id: "etriers",  name: "Les étriers",      box: "monter",  desc: "pour poser tes pieds" },
  { id: "filet",    name: "Le filet",         box: "monter",  desc: "il se met sur la tête, avec le mors et les rênes, pour diriger" },
  { id: "licol",    name: "Le licol",         box: "mener",   desc: "il se met sur la tête pour attacher le cheval ou le mener à pied" },
  { id: "longe",    name: "La longe",         box: "mener",   desc: "la corde qui s'accroche au licol" }
];
const TOOL = Object.fromEntries(MATERIEL.map(m => [m.id, m]));
const BOXES = { pansage: ["Pour le pansage", "pour brosser et soigner"], monter: ["Pour monter", "le harnachement"], mener: ["Pour attacher et mener", "à pied, à côté du cheval"] };

function art(id, label) {
  const lab = esc(label || TOOL[id].name);
  if (id === "filet") return horse({ cls: "tool-art", viewBox: "34 -4 160 176", tack: ["filet"], colors: ROBES.bai.colors, label: lab });
  if (id === "licol") return horse({ cls: "tool-art", viewBox: "34 -4 160 176", tack: ["licol"], longe: false, colors: ROBES.gris.colors, label: lab });
  const vb = id === "selle" ? "0 0 200 190" : id === "etriers" ? "0 0 200 180" : "0 0 200 160";
  return `<svg class="tool-art" viewBox="${vb}" role="img" aria-label="${lab}">${ART[id]}</svg>`;
}

export { $, ALL_ROBES, ART, BASIC_ROBES, BOXES, MATERIEL, PARTS, ROBES, ROBES_PLUS, TOOL, TRUNK, UID, VISION, art, cap, esc, family, horse, horseInner, nextDrawingId, pick, resumeDrawingIds, rnd, shuffle };
