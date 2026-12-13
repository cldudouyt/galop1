import { beginStroke, strokeProgress } from "./groom-stroke.js";
import { prog, saveProg } from "./progress.js";
import { confetti, myColors, myName, renderHome, resetActivity, rosette, sfx, shell, startLesson, stepProgress } from "./app.js";
import { $, TOOL, art, esc, horse } from "./illustrations.js";

const GROOM_MISSION_TITLE = "Prépare ton poney pour la reprise";
const MISSION_STEPS = [
  {
    tool: "etrille", options: ["bouchon", "etrille", "douce"],
    prompt: "Quelle brosse décolle la boue sur l’épaule ?",
    hint: "Cherche la brosse en caoutchouc, avec de petites dents.",
    instruction: "Fais de petits ronds sur l’épaule.",
    explanation: "L’étrille décolle la boue sur les parties charnues.",
    zone: [42, 41], practice: "Frotter en petits ronds"
  },
  {
    tool: "bouchon", options: ["douce", "etrille", "bouchon"],
    prompt: "Quelle brosse enlève la poussière du corps ?",
    hint: "Cherche la brosse avec les poils longs et durs.",
    instruction: "Fais glisser la brosse dans le sens du poil.",
    explanation: "Le bouchon chasse la poussière. On suit le sens du poil.",
    zone: [56, 42], practice: "Brosser dans le sens du poil"
  },
  {
    tool: "douce", options: ["douce", "bouchon", "etrille"],
    prompt: "Quelle brosse choisis-tu pour la tête ?",
    hint: "La tête est sensible. Cherche les poils les plus doux.",
    instruction: "Passe la brosse doucement sur la joue.",
    explanation: "Les poils souples de la brosse douce conviennent aux zones sensibles.",
    zone: [15, 24], practice: "Brosser doucement la joue"
  },
  {
    tool: "curepied", options: ["peigne", "curepied", "bouchon"],
    prompt: "Quel outil sert à nettoyer les sabots ?",
    hint: "Cherche le petit crochet de ta caisse.",
    instruction: "Sur le dessin, dégage la terre vers l’avant du sabot.",
    explanation: "Le cure-pied dégage la terre des sillons. Au club, demande à ton moniteur de te montrer le geste.",
    zone: [31, 91], practice: "Nettoyer le sabot sur le dessin"
  }
];

function groomMissionCard(quick = false) {
  const mission = prog.groomMission;
  const done = mission?.finished;
  if (quick) return `<article class="mission-card">
    <button class="fun-tile" data-act="groom-mission" aria-label="${done ? "Voir ma rosette" : mission ? "Continuer ma mission" : "Commencer ma mission"}">
      <span class="fun-ico" aria-hidden="true"><img src="/images/pansage-detail.webp" alt=""></span>
      <b>Mission pansage</b><small>${done ? "Voir ma rosette" : mission ? "Continuer" : "4 outils à choisir"}</small>
    </button></article>`;
  return `<article class="stop mission-card ${done ? "" : "current-stop"}">
    <div class="stop-head">
      <div class="medal" aria-hidden="true">${done ? rosette(true, "map-rosette") : art("etrille")}</div>
      <div><h3 aria-level="2">${GROOM_MISSION_TITLE}</h3><p>Choisis les bons outils et fais le pansage.</p></div>
    </div>
    ${done ? '<p class="topic-status">Rosette de pansage gagnée</p>' : ""}
    <div class="acts"><button class="btn" data-act="groom-mission">${done ? "Voir ma rosette" : mission ? "Continuer ma mission" : "Commencer ma mission"}</button></div>
  </article>`;
}

function startGroomMission() {
  resetActivity();
  prog.groomMission ||= { step: 0, phase: "choose", error: "", finished: false, seen: false };
  saveProg();
  renderGroomMission();
}

function renderGroomMission() {
  const currentStep = prog.groomMission;
  if (currentStep.finished) {
    shell("Mission de pansage", `<div class="end mission-end">
      <div class="mission-award" aria-hidden="true">${rosette(true)}</div>
      <h2 class="prompt">Tu as gagné la rosette de pansage !</h2>
      <p>${esc(myName())} est prêt pour la reprise.</p>
      <div class="actions">
        <button class="btn main big" data-act="groom-mission-done" data-next="apied">Apprendre à mener mon poney</button>
        <button class="btn" data-act="groom-mission-done">Retour à l’accueil</button>
      </div>
    </div>`, "Bravo. Tu as gagné la rosette de pansage. Apprends ensuite à mener ton poney.");
    return;
  }

  const step = MISSION_STEPS[currentStep.step];
  const choose = currentStep.phase === "choose";
  const done = currentStep.phase === "next";
  const heading = choose ? step.prompt : done ? "Bien joué !" : step.instruction;
  const hint = choose && currentStep.error ? step.hint : done ? step.explanation : "";
  const help = `<p class="daily-note mission-note ${done ? "success" : ""}" role="status"${hint ? "" : " hidden"}>${esc(hint)}</p>`;
  const choices = `<div class="mission-tools" role="group" aria-label="Les outils de pansage">
    ${step.options.map(id => `<button class="chip tool ${currentStep.error === id ? "mission-retry" : ""}" data-act="groom-mission-tool" data-id="${id}">
      <span aria-hidden="true">${art(id)}</span><span>${esc(TOOL[id].name)}</span>
    </button>`).join("")}</div>`;
  const gesture = [
    "Dessine un petit rond dans le cercle avec ton doigt.",
    "Fais glisser la brosse vers la queue.",
    "Fais un petit geste doux sur la joue.",
    "Sur le dessin, glisse vers la gauche."
  ][currentStep.step];
  const picture = `<div class="mission-pony visual" style="--zone-x:${step.zone[0]}%;--zone-y:${step.zone[1]}%">
    ${horse({ colors: myColors(), tack: ["licol"], longe: false, label: myName() + ", ton poney à brosser" })}
    <span class="mission-brush ${step.tool}" aria-hidden="true">${art(step.tool)}</span>
    ${done ? "" : '<div class="mission-target" aria-hidden="true"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="23" pathLength="1"/></svg></div>'}
  </div>`;
  const media = currentStep.step === 0 ? `<details class="saved-answers mission-example">
    <summary>Voir le pansage à l’étrille</summary>
    <figure><img src="/images/pansage-epaule.webp" width="960" height="540" loading="lazy"
      alt="Une cavalière tient l’étrille à plat sur le corps du poney.">
      <figcaption>Pose l’étrille à plat et fais de petits ronds.</figcaption>
    </figure>
    <figure><img src="/images/pansage-detail.webp" width="960" height="540" loading="lazy"
      alt="Zoom sur la main et l’étrille posée à plat sur l’épaule du poney.">
      <figcaption>Regarde comment la main tient l’étrille.</figcaption>
    </figure>
  </details>` : "";
  shell("Mission de pansage", `
    <h2 class="prompt">${esc(heading)}</h2>
    ${!choose && !done ? `<p class="hint gesture-tip">${gesture}</p>` : ""}
    ${choose ? choices : picture}
    ${help}
    ${choose ? "" : done ? `<button class="btn main mission-next" data-act="groom-mission-next">${currentStep.step === MISSION_STEPS.length - 1 ? "Voir ma rosette" : "Outil suivant"}</button>`
      : `<div class="mission-controls">
        <button class="btn" data-act="groom-mission-demo">Montrer le geste</button>
        <button class="btn main" data-act="groom-mission-practice">${step.practice}</button>
      </div>`}
    ${media}`,
    [heading, hint, choose ? step.options.map(id => TOOL[id].name).join(". ") : done ? "" : gesture].filter(Boolean).join(" "),
    stepProgress("Pansage", currentStep.step + 1, MISSION_STEPS.length));
  if (!choose && !done) enableMissionGesture();
}

function selectMissionTool(tool) {
  const state = prog.groomMission;
  const step = MISSION_STEPS[state.step];
  if (state.phase !== "choose" || !step.options.includes(tool)) return;
  if (tool !== step.tool) {
    state.error = tool;
    saveProg();
    sfx.bad();
    renderGroomMission();
    $("[data-act=groom-mission-tool]:not(.mission-retry)")?.focus({ preventScroll: true });
    return;
  }
  state.phase = "practice";
  state.error = "";
  saveProg();
  sfx.good();
  renderGroomMission();
}

function enableMissionGesture() {
  const target = $(".mission-target");
  const brush = $(".mission-brush");
  const tool = MISSION_STEPS[prog.groomMission.step].tool;
  let stroke;
  target.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.button !== 0 || stroke) return;
    target.setPointerCapture(event.pointerId);
    const rect = target.getBoundingClientRect();
    stroke = { id:event.pointerId, x:event.clientX, y:event.clientY, size:rect.width, trace:beginStroke() };
    brush.classList.remove("show-gesture");
    brush.classList.add("held");
    target.classList.add("touching");
  });
  function move(event) {
    if (event.pointerId !== stroke?.id) return;
    const dx = event.clientX - stroke.x, dy = event.clientY - stroke.y;
    const pct = strokeProgress(stroke.trace, tool, dx/stroke.size, dy/stroke.size);
    target.style.setProperty("--stroke", pct);
    const scale = Math.min(1, stroke.size / (Math.hypot(dx,dy) || 1));
    brush.style.transform = `translate(${dx*scale}px,${dy*scale}px)`;
    if (pct === 1) {
      stroke = null;
      practiceGroomMission();
    }
  }
  target.addEventListener("pointermove", move);
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
    target.addEventListener(type, event => {
      if (event.pointerId !== stroke?.id) return;
      if (type === "pointerup") move(event);
      if (!stroke) return;
      stroke = null;
      brush.classList.remove("held");
      brush.style.transform = "";
      target.classList.remove("touching");
      target.style.removeProperty("--stroke");
      if (type === "pointerup") showGroomDemo();
    });
  }
}

function showGroomDemo() {
  const step = MISSION_STEPS[prog.groomMission.step];
  const brush = $(".mission-brush");
  brush.classList.remove("show-gesture");
  void brush.offsetWidth;
  brush.classList.add("show-gesture");
  const note = $(".mission-note");
  note.hidden = false;
  note.textContent = step.instruction;
}

function practiceGroomMission() {
  const state = prog.groomMission;
  if (state.phase !== "practice") return;
  state.phase = "next";
  saveProg();
  sfx.good();
  renderGroomMission();
}

function finishGroomStep() {
  const state = prog.groomMission;
  if (state.phase !== "next") return;
  if (state.step < MISSION_STEPS.length - 1) {
    state.step++;
    state.phase = "choose";
  } else {
    state.finished = true;
    state.phase = "done";
    prog.fers++;
    sfx.win();
    confetti(55);
  }
  saveProg();
  renderGroomMission();
}

function closeGroomMission(next) {
  prog.groomMission.seen = true;
  saveProg();
  if (next === "apied") startLesson("apied", true);
  else renderHome();
}

export { MISSION_STEPS, closeGroomMission, finishGroomStep, groomMissionCard, practiceGroomMission, selectMissionTool, showGroomDemo, startGroomMission };
