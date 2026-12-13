import { arena, trailIcon } from "./trail-art.js";
import { moves, newTrail, playMove, promptFor, trailSize } from "./trail-model.js";
import { $, esc } from "./illustrations.js";
import { prog, saveProg } from "./progress.js";
import { checkStickers, confetti, hush, myColors, myName, reduced, resetActivity, sfx, shell, stepProgress } from "./app.js";

function walk(board, end) {
  const token = board.querySelector(".trail-token");
  const path = board.querySelector(".active-path");
  if (reduced() || !path) return end();
  const length = path.getTotalLength();
  const started = performance.now();
  board.classList.add("walking");
  function tick(now) {
    if (!board.isConnected) return;
    const t = Math.min(1, (now - started) / 1050);
    const dist = length * t * t * (3 - 2 * t);
    const pos = path.getPointAtLength(dist);
    const prev = path.getPointAtLength(Math.max(0,dist - 1));
    const next = path.getPointAtLength(Math.min(length,dist + 1));
    const angle = Math.atan2(next.y - prev.y, next.x - prev.x) * 180 / Math.PI;
    token.setAttribute("transform", `translate(${pos.x} ${pos.y}) rotate(${angle})`);
    if (t < 1) requestAnimationFrame(tick);
    else end();
  }
  requestAnimationFrame(tick);
}

function finish() {
  shell("La piste aux plots", `<div class="end trail-end">
    ${trailIcon}
    <h2 class="prompt">Parcours terminé !</h2>
    <p>Tu as suivi les courbes et marqué l’arrêt avec ${esc(myName())}.</p>
    <p class="hint">Au club, demande à ton moniteur de faire le parcours au pas avec toi.</p>
    <div class="actions">
      <button class="btn main" data-act="trail">Essayer le parcours miroir</button>
      <button class="btn" data-act="lesson" data-id="apied">Revoir la leçon à pied</button>
      <button class="btn" data-act="home">Retour au parcours</button>
    </div></div>`,
    "Parcours terminé ! Tu as suivi le tracé et marqué l’arrêt. Essaie maintenant le parcours miroir.");
  checkStickers();
  confetti(55);
}

function move(board, action) {
  if (board.classList.contains("walking") || !prog.trail) return;
  const previous = prog.trail;
  const next = playMove(previous, action);
  hush();
  if (!next) {
    delete prog.trail;
    prog.flags.trail = true;
    prog.flags.trailMirror = !previous.mirror;
    saveProg();
    return finish();
  }
  prog.trail = next;
  saveProg();
  if (next.step === previous.step) {
    sfx.pop();
    return render(action);
  }
  sfx.good();
  walk(board, () => render(action));
}

function render(last = "") {
  const s = prog.trail;
  const {title, description, guide} = promptFor(s);
  const position = scrollY;
  const buttons = Object.entries(moves).map(([id,label])=>
    `<button class="btn" data-move="${id}">${label}</button>`).join("");
  shell("La piste aux plots", `
    <div class="trail">
      <h2 class="prompt">${title}</h2>
      <p class="trail-guide ${s.helped ? "helped" : ""}" role="status">${s.helped ? "Indice · " : ""}${guide}</p>
      ${arena(s, myColors())}
      <div class="trail-moves" role="group" aria-label="Guider ${esc(myName())}">${buttons}</div>
    </div>`, [title,description,guide,Object.values(moves).join(". ")].join(" "),
    stepProgress("À pied", s.step+1, trailSize), "#0e7662");
  const board = $(".trail");
  board.addEventListener("click", event => {
    const button = event.target.closest("[data-move]");
    if (button) move(board,button.dataset.move);
  });
  if (last) {
    window.scrollTo(0,position);
    board.querySelector(`[data-move="${last}"]`).focus({preventScroll:true});
  }
}

export function startTrail() {
  hush();
  resetActivity();
  prog.lastGame = "trail";
  prog.trail ||= newTrail(!!prog.flags.trailMirror);
  saveProg();
  render();
}
