import { ROBES, esc, horseInner, nextDrawingId, pick } from "./illustrations.js";
import { audio, clop, myColors, reduced } from "./app.js";
import { ride3D } from "./ride.js";

let hoofTimer = null;

/* =========================================================
   Allures animées
   ========================================================= */
const GAITS = {
  arret: { T: 1, S: 0, ph: {}, name: "Arrêt", beats: "À l’arrêt, le poney garde ses quatre pieds au sol." },
  pas:   { T: 1.25, S: 3.4, ph: { LH: 0, LF: .75, RH: .5, RF: .25 }, name: "Pas", beats: "Au pas, les sabots se posent l’un après l’autre. Compte 4 temps." },
  trot:  { T: .64, S: 1.5, ph: { LH: 0, RF: 0, RH: .5, LF: .5 }, name: "Trot", beats: "Au trot, les sabots se posent deux par deux, en diagonale. Compte 2 temps." },
  galop: { T: .56, S: .7, ph: { RH: 0, LH: .7, RF: .7, LF: .48 }, name: "Galop", beats: "Au galop, les sabots se posent en 3 temps. Ensuite, le poney est un instant en l’air." }
};
function scene(g, colors = ROBES.bai.colors, tack = ["tapis", "selle", "filet"], { wide = false, speed = 1, label = "" } = {}) {
  const id = nextDrawingId();
  const { defs, body } = horseInner({ colors, tack }, id);
  const G = GAITS[g];
  let back = "", front = "";
  for (let k = -3; k < 8; k++) {
    const x = k * 100;
    back += `<rect x="${x + 44}" y="292" width="11" height="124" rx="2" fill="#a07850" stroke="#6e4f30" stroke-width="2"/>`;
    front += `<path d="M${x + 20} 446 l4 -14 l3 12 l4 -16 l3 15 l4 -10 l2 13" fill="none" stroke="#4f8f3c" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M${x + 72} 462 l3 -10 l3 9 l3 -12 l3 11" fill="none" stroke="#3f7a2f" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="${x + 52}" cy="452" r="3" fill="#f7d54a"/>`;
  }
  const viewBox = wide ? "-95 -24 716 494" : "30 -20 520 490";
  return `<svg viewBox="${viewBox}" preserveAspectRatio="xMidYMid ${wide ? "slice" : "meet"}" class="scene g-${g} alive" style="--T:${G.T / speed}s;--S:${(G.S || 1) / speed}s" role="img" aria-label="${esc(label || "Cheval au " + G.name.toLowerCase())}">
    <defs>${defs}<linearGradient id="${id}sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#badce2"/><stop offset=".66" stop-color="#e1efda"/><stop offset="1" stop-color="#edf0cf"/></linearGradient>
      <linearGradient id="${id}field" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#92b87a"/><stop offset="1" stop-color="#6a9b64"/></linearGradient></defs>
    <rect x="-100" y="-40" width="800" height="560" fill="url(#${id}sky)"/>
    <circle cx="464" cy="74" r="45" fill="#fff1c0" opacity=".92"/>
    <path d="M-100 285 Q-3 225 74 271 Q160 302 232 246 Q362 182 459 248 Q552 277 645 224 L700 440 H-100Z" fill="#8eb6a6"/>
    <g class="clouds"><ellipse cx="120" cy="20" rx="46" ry="14" fill="#ffffff" opacity=".9"/><ellipse cx="150" cy="12" rx="30" ry="14" fill="#ffffff" opacity=".9"/>
      <ellipse cx="420" cy="40" rx="54" ry="15" fill="#ffffff" opacity=".85"/><ellipse cx="450" cy="30" rx="30" ry="14" fill="#ffffff" opacity=".85"/></g>
    <g class="far">${Array.from({ length: 8 }, (_, k) => { const x = -400 + k * 200; return `<path d="M${x} 300 C${x + 50} 250 ${x + 120} 250 ${x + 200} 300 L${x + 200} 430 L${x} 430 Z" fill="#a8cba0"/>`; }).join("")}</g>
    <g class="mid">${Array.from({ length: 10 }, (_, k) => { const x = -400 + k * 140; return `<path d="M${x} 318 C${x + 40} 288 ${x + 100} 288 ${x + 140} 318 L${x + 140} 430 L${x} 430 Z" fill="#b8d4a7"/>`; }).join("")}</g>
    <g class="scroll">${back}
      <rect x="-300" y="318" width="1100" height="9" rx="3" fill="#b88d62" stroke="#6e4f30" stroke-width="1.5"/>
      <rect x="-300" y="358" width="1100" height="9" rx="3" fill="#b88d62" stroke="#6e4f30" stroke-width="1.5"/></g>
    <rect x="-100" y="416" width="800" height="80" fill="url(#${id}field)"/>
    <rect x="-100" y="416" width="800" height="5" fill="#76b05c"/>
    <g class="scroll">${front}</g>
    ${body}
    ${[["LF", 150, 420], ["RF", 178, 415], ["LH", 396, 420], ["RH", 362, 415]].map(([l, x, y]) => `<g class="puff pf-${l}" style="--ph:${G.ph[l] || 0}">
      <circle cx="${x}" cy="${y}" r="9" fill="#d8c39a"/><circle cx="${x + 12}" cy="${y - 4}" r="7" fill="#e2d1ad"/><circle cx="${x - 10}" cy="${y - 2}" r="6" fill="#cdb68a"/></g>`).join("")}
  </svg>`;
}
const FOOTFALLS = {
  arret: [],
  pas: [["LH"], ["LF"], ["RH"], ["RF"]],
  trot: [["LH", "RF"], ["RH", "LF"]],
  galop: [["RH"], ["LH", "RF"], ["LF"], []]
};
const HOOF_NAMES = { LF: "devant à gauche", RF: "devant à droite", LH: "derrière à gauche", RH: "derrière à droite" };

function footfallPanel(g, open = false) {
  const steps = FOOTFALLS[g];
  return `<p class="beats">${esc(GAITS[g].beats)}</p>
    ${steps.length ? `<details class="footfalls" ${open ? "open" : ""}>
      <summary>Sabot par sabot</summary>
      <div class="footfall-content">
        <p>Choisis un temps. Les sabots qui se posent sont marqués d’un ✓.</p>
        <div class="beat-strip" role="group" aria-label="Choisir un temps">${steps.map((feet, i) =>
          `<button class="chip ${i === 0 ? "on" : ""}" data-act="footfall" data-step="${i}" aria-pressed="${i === 0}">${feet.length ? `Temps ${i + 1}` : "En l’air"}</button>`
        ).join("")}</div>
        <div class="footfall-frame">
          <div class="hoof-diagram" aria-hidden="true">
            <span class="hoof-row">Devant</span>
            ${["LF", "RF", "LH", "RH"].map(foot => `<span class="hoof-print" data-foot="${foot}"></span>`).join("")}
            <span class="hoof-row">Derrière</span>
          </div>
          <p class="footfall-caption" role="status"></p>
        </div>
        ${g === "galop" ? '<p class="hint">Cet exemple montre le galop à gauche. Au galop à droite, les côtés s’inversent.</p>' : ""}
      </div>
    </details>` : ""}`;
}

function showFootfall(player, step = 0) {
  const feet = FOOTFALLS[player.dataset.gait][step];
  if (!feet) return;
  player.querySelectorAll(".hoof-print").forEach(print => {
    const lands = feet.includes(print.dataset.foot);
    print.classList.toggle("hoof-down", lands);
    print.textContent = lands ? "✓" : "";
  });
  player.querySelectorAll("[data-act=footfall]").forEach(button => {
    const selected = Number(button.dataset.step) === step;
    button.classList.toggle("on", selected);
    button.setAttribute("aria-pressed", selected);
  });
  player.querySelector(".footfall-caption").textContent = feet.length === 0
    ? "Suspension : les quatre sabots sont en l’air."
    : feet.length === 1
      ? `Un sabot se pose : ${HOOF_NAMES[feet[0]]}.`
      : `Deux sabots se posent ensemble : ${feet.map(foot => HOOF_NAMES[foot]).join(" et ")}.`;
}

function gaitPlayer(g, variant = "lesson", wrapControls) {
  const isRide = variant === "ride";
  const colors = isRide ? myColors() : ROBES.bai.colors;
  const paused = reduced();
  const controls = `<div class="chips gait-ctl" role="group" aria-label="Allure">${Object.entries(GAITS).map(([key, gait]) => `<button class="chip ${key === g ? "on" : ""}" data-act="gait" data-g="${key}" aria-pressed="${key === g}">${gait.name}</button>`).join("")}</div>`;
  return `<div class="gait-player" data-gait="${g}" data-speed="1" data-paused="${paused}" data-variant="${variant}">
    ${wrapControls ? wrapControls(controls) : ""}
    <div class="visual ${paused ? "motion-paused" : ""} ${isRide ? "three-box" : ""}">${scene(g, colors, undefined, { wide: isRide })}</div>
    ${isRide ? '<p class="ride-message" role="status">Chargement de la 3D…</p>' : ""}
    ${wrapControls ? "" : controls}
    <div class="chips gait-ctl tempo-ctl" role="group" aria-label="Animation">
      <button class="chip" data-act="gaitpause" ${paused ? "disabled" : ""}>${paused ? "Animation désactivée" : "Pause"}</button>
      <button class="chip" data-act="gaitspeed" aria-pressed="false" ${paused ? "disabled" : ""}>Au ralenti</button>
    </div>
    <div class="gait-details">${footfallPanel(g, paused)}</div>
  </div>`;
}

function updateGaitPlayer(player, g, redraw = true) {
  const paused = player.dataset.paused === "true";
  const speed = Number(player.dataset.speed);
  const isRide = player.dataset.variant === "ride";
  const visual = player.querySelector(".visual");
  const changed = player.dataset.gait !== g;
  player.dataset.gait = g;
  if (redraw && !(isRide && ride3D)) {
    visual.innerHTML = scene(g, isRide ? myColors() : ROBES.bai.colors, undefined, { wide: isRide, speed });
  }
  visual.classList.toggle("motion-paused", paused);
  player.querySelectorAll("[data-act=gait]").forEach(b => {
    const selected = b.dataset.g === g;
    b.classList.toggle("on", selected);
    b.setAttribute("aria-pressed", selected);
  });
  const pauseButton = player.querySelector("[data-act=gaitpause]");
  if (!pauseButton.disabled) pauseButton.textContent = paused ? "Lire l’animation" : "Pause";
  const speedButton = player.querySelector("[data-act=gaitspeed]");
  speedButton.setAttribute("aria-pressed", speed !== 1);
  speedButton.classList.toggle("on", speed !== 1);
  if (changed) {
    const details = player.querySelector(".gait-details");
    details.innerHTML = footfallPanel(g, Boolean(details.querySelector("details[open]")) || reduced());
    showFootfall(player);
  }
  if (paused || reduced()) stopHooves(); else startHooves(g, speed);
}

function pauseGait(player, paused) {
  player.dataset.paused = paused;
  if (ride3D) ride3D.setMotion(paused, Number(player.dataset.speed));
  updateGaitPlayer(player, player.dataset.gait, false);
}

function seekFootfall(player, step) {
  const gait = player.dataset.gait;
  const feet = FOOTFALLS[gait][step];
  const image = player.querySelector(".visual > svg");
  if (!image || !feet || reduced()) return;
  const cycle = feet.length ? (1 - GAITS[gait].ph[feet[0]]) % 1 : .87;
  const ms = cycle * GAITS[gait].T * 1000 / Number(player.dataset.speed);
  const animations = image.getAnimations?.({ subtree: true }) || [];
  animations.forEach(animation => { animation.currentTime = ms; });
}

function startHooves(g, speed = 1) {
  stopHooves();
  const G = GAITS[g];
  if (!G || !G.S) return;
  const a = audio();
  if (!a) return;
  const period = G.T / speed;
  const falls = [...new Set(Object.values(G.ph).map(p => +((1 - p) % 1).toFixed(3)))].sort((x, y) => x - y);
  let next = a.currentTime + .025, beat = 0;
  const tick = () => {
    if (next < a.currentTime) next = a.currentTime + .025;
    while (next < a.currentTime + .09) {
      clop(next, g === "galop" ? 1.1 : .85);
      const following = falls[(beat + 1) % falls.length];
      next += period * (following > falls[beat] ? following - falls[beat] : 1 + following - falls[beat]);
      beat = (beat + 1) % falls.length;
    }
  };
  tick(); hoofTimer = setInterval(tick, 40);
}
function stopHooves() { if (hoofTimer) clearInterval(hoofTimer); hoofTimer = null; }

const gaitQ = (g = pick(["pas", "trot", "galop"], 1)[0]) => ({
  type: "choice", reviewKey: `gait:${g}`, prompt: "À quelle allure va ce cheval ?", gait: g,
  choices: ["Le pas", "Le trot", "Le galop"], keep: true, answer: "Le " + g, explain: GAITS[g].beats
});

function gaitQuestionVisual(g) {
  const clue = `Les sabots se posent sur ${g === "pas" ? "quatre" : g === "trot" ? "deux" : "trois"} temps.`;
  return scene(g, ROBES.bai.colors, undefined, { label: clue }) + (reduced() ? `<p class="hint">${clue}</p>` : "");
}

export { GAITS, gaitPlayer, gaitQ, gaitQuestionVisual, pauseGait, scene, seekFootfall, showFootfall, startHooves, stopHooves, updateGaitPlayer };
