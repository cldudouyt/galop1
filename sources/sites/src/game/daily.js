import { $, BASIC_ROBES, PARTS, ROBES, TOOL, art, cap, esc, horse, pick, shuffle } from "./illustrations.js";
import { prog, saveProg } from "./progress.js";
import { earned, forgetMistake, hush, miniPonyBig, myColors, recordMistake, resetActivity, sfx, shell, stepProgress } from "./app.js";
import { GAITS, gaitQuestionVisual } from "./gaits.js";
import { answerGroup, dailyAnswerEntries } from "./answers.js";

const DAILY_PARTS = {
  garrot: "près du bout de la crinière",
  oreille: "tout en haut de la tête",
  croupe: "en haut de l’arrière du poney",
  ventre: "sous le corps, entre les jambes",
  sabot: "tout en bas d’une jambe",
  jarret: "sur l’articulation d’une jambe arrière"
};
const DAILY_BRUSHES = {
  douce: ["Avec quoi brosses-tu doucement la tête ?", "Cherche une brosse aux poils souples.", "La brosse douce sert à brosser la tête avec délicatesse."],
  etrille: ["Avec quoi décolles-tu la boue séchée sur le corps ?", "Cet outil passe en petits cercles sur les parties charnues.", "L’étrille décolle la boue sur le corps."],
  curepied: ["Avec quoi nettoies-tu sous un sabot ?", "Cherche l’outil qui a un petit crochet.", "Le cure-pied sert à retirer la terre et les petits cailloux."]
};

const DAILY_TOPICS = {
  part: { name: "Les parties du poney", lesson: "corps", ids: Object.keys(DAILY_PARTS) },
  brush: { name: "Les outils de pansage", lesson: "pansage", ids: Object.keys(DAILY_BRUSHES) },
  gait: { name: "Les allures", lesson: "acheval", ids: ["pas", "trot", "galop"] },
  lead: { name: "la leçon pour mener le poney", lesson: "apied", ids: ["epaule"] },
  robe: { name: "Les robes", lesson: "robes", ids: BASIC_ROBES }
};

function dailyDate() {
  const today = new Date();
  return [today.getFullYear(), today.getMonth() + 1, today.getDate()].join("-");
}

function dailyStatus() {
  const challenge = prog.daily;
  if (!challenge) return "new";
  if (challenge.index < challenge.questions.length) return "resume";
  return challenge.date === dailyDate() ? "done" : "new";
}

function dailyReviewKey(question) {
  return question.kind === "brush" || question.kind === "lead" ? `daily:${question.kind}:${question.id}` : `${question.kind}:${question.id}`;
}

function dailyQuestions() {
  const kinds = Object.keys(DAILY_TOPICS);
  const remembered = (prog.mistakes || []).find(mistake => {
    const [kind, id] = (mistake.id || "").replace(/^daily:/, "").split(":");
    return DAILY_TOPICS[kind]?.ids?.includes(id);
  });
  const questions = [];
  if (remembered) {
    const [kind, id] = remembered.id.replace(/^daily:/, "").split(":");
    questions.push({ kind, id });
  }

  const last = prog.daily?.questions || [];
  const freshKinds = shuffle(kinds).filter(kind => kind !== questions[0]?.kind);
  // Give a new player three different ways to interact with the game.
  const ordered = !last.length && !remembered ? ["part", "brush", "gait"] : freshKinds.sort((a, b) => {
    const priority = kind => Number(earned(DAILY_TOPICS[kind].lesson)) * 2 + Number(last.some(q => q.kind === kind));
    return priority(a) - priority(b);
  });
  for (const kind of ordered.slice(0, 3 - questions.length)) {
    const ids = DAILY_TOPICS[kind].ids;
    const alternatives = ids.filter(id => !last.some(q => q.kind === kind && q.id === id));
    questions.push({ kind, id: pick(alternatives.length ? alternatives : ids, 1)[0] });
  }
  return questions.map(question => {
    const activity = dailyActivity(question);
    return { ...question, order: activity.points ? activity.choices.map(c => c.id) : shuffle(activity.choices.map(c => c.id)) };
  });
}

function dailyActivity({ kind, id }) {
  if (kind === "part") {
    const part = PARTS[id];
    const groups = [["oreille", "garrot", "croupe"], ["garrot", "ventre", "sabot"], ["garrot", "ventre", "jarret"]];
    const points = groups.find(group => group.includes(id));
    return {
      prompt: `Montre ${part.name}.`, answer: id, explain: part.desc,
      hint: `Regarde ${DAILY_PARTS[id]}.`,
      visual: () => horse({ viewBox: "30 -20 520 460", colors: myColors(), label: "Poney de profil" }),
      points: true, choices: points.map((key, i) => ({ id: key, label: PARTS[key].name, description: DAILY_PARTS[key], point: PARTS[key], number: i + 1 }))
    };
  }
  if (kind === "brush") {
    const [prompt, hint, explain] = DAILY_BRUSHES[id];
    return {
      prompt, hint, explain, answer: id, illustrated: true,
      choices: Object.keys(DAILY_BRUSHES).map(key => ({ id: key, label: cap(TOOL[key].name), art: () => art(key) }))
    };
  }
  if (kind === "lead") {
    return {
      prompt: "Où marches-tu pour mener ton poney ?", hint: "Garde ton poney près de toi, sur le côté.",
      answer: "epaule", explain: "Marche à côté de ton poney, à hauteur de son épaule.",
      visual: () => horse({ viewBox: "30 -20 520 460", colors: myColors(), tack: ["licol"], longe: false, label: "Poney avec un licol" }),
      points: true, choices: [
        { id: "tete", label: "Devant la tête", point: { x: 85, y: 190 }, number: 1 },
        { id: "epaule", label: "À l’épaule", point: { x: 225, y: 200 }, number: 2 },
        { id: "arriere", label: "Derrière le poney", point: { x: 510, y: 320 }, number: 3 }
      ]
    };
  }
  if (kind === "gait") {
    return {
      prompt: "À quelle allure va ce poney ?", hint: GAITS[id].beats, answer: id, explain: GAITS[id].beats,
      visual: () => gaitQuestionVisual(id),
      choices: DAILY_TOPICS.gait.ids.map(key => ({ id: key, label: GAITS[key].name }))
    };
  }
  const robe = ROBES[id];
  return {
    prompt: "Quelle est la robe de ce poney ?", answer: id, explain: robe.desc,
    hint: "Regarde la couleur du corps, puis celle de la crinière.",
    visual: () => horse({ colors: robe.colors, label: "Poney de profil" }),
    choices: BASIC_ROBES.map(key => ({ id: key, label: ROBES[key].name }))
  };
}

function reviewDailyQuestion(kind, id) {
  const activity = dailyActivity({ kind, id });
  const choice = activity.choices.find(c => c.id === activity.answer);
  return {
    type: "choice", prompt: activity.prompt, explain: activity.explain,
    choices: activity.choices.map(c => c.label), answer: choice.label,
    ...(activity.visual ? { visual: activity.visual() } : {}),
    reviewKey: dailyReviewKey({ kind, id })
  };
}

function startDaily() {
  resetActivity();
  prog.lastGame = "daily";
  if (dailyStatus() === "new") {
    if (prog.daily) prog.dailyHistory.unshift(prog.daily);
    prog.daily = { date: dailyDate(), questions: dailyQuestions(), index: 0, errors: [], results: [] };
  }
  saveProg();
  renderDaily();
}

// Offset the controls from the anatomy. The end of each line points to the exact spot.
const callouts = { oreille:[55,35], garrot:[275,42], croupe:[439,42], ventre:[313,338], sabot:[83,393], jarret:[361,308] };
export function markerPosition(choice) {
  const {x,y} = choice.point;
  const [left,top] = callouts[choice.id] || [x,y];
  return `style="--x:${(left-30)/5.2}%;--y:${(top+20)/4.6}%"`;
}
export function markerLines(choices) {
  const lines = choices.map(({ id,point }) => {
    if (!callouts[id]) return "";
    const [left,top] = callouts[id];
    return `<path d="M${left} ${top}L${point.x} ${point.y}" stroke="white" stroke-width="8"/>
      <path d="M${left} ${top}L${point.x} ${point.y}" stroke="#0c504b" stroke-width="4"/>
      <circle cx="${point.x}" cy="${point.y}" r="8" fill="#ffc632" stroke="#0c504b" stroke-width="3"/>`;
  }).join("");
  return lines ? `<svg viewBox="30 -20 520 460" class="pointer-lines" aria-hidden="true">${lines}</svg>` : "";
}

function dailyButton(choice, errors, result, answer, marker = false) {
  const correct = result && choice.id === answer;
  const missed = errors.includes(choice.id);
  const pos = marker ? markerPosition(choice) : "";
  const label = marker ? `aria-label="Repère ${choice.number}, ${esc(choice.description || choice.label)}"` : "";
  const icon = correct ? '<span aria-hidden="true">✓</span>' : missed ? '<span aria-hidden="true">×</span>' : "";
  return `<button class="${marker ? "daily-marker" : "choice daily-choice"} ${correct ? "good" : missed ? "bad" : ""}"
    data-act="daily-answer" data-id="${esc(choice.id)}" ${pos} ${label} ${result || missed ? "disabled" : ""}>
    ${choice.art ? `<span aria-hidden="true">${choice.art()}</span>` : ""}${marker ? choice.number : esc(choice.label)}${icon}
  </button>`;
}

function renderDaily(keepScroll = false) {
  hush();
  const day = prog.daily;
  const question = day.questions[day.index];
  if (!question) return renderDailySummary();
  const activity = dailyActivity(question);
  const choices = question.order.map(id => activity.choices.find(choice => choice.id === id));
  const result = day.results[day.index];
  const buttons = choices.map(choice => dailyButton(choice, day.errors, result, activity.answer, activity.points)).join("");
  const visual = activity.visual ? `<div class="visual daily-visual"><div class="daily-picture">${activity.visual()}${activity.points ? markerLines(choices) + buttons : ""}</div></div>` : "";
  const message = result ? activity.explain : day.errors.length ? activity.hint : "";
  const progress = stepProgress("Défi", day.index + 1, day.questions.length);
  const scroll = scrollY;
  shell("Mon défi du jour", `
    <h2 class="prompt">${esc(activity.prompt)}</h2>
    ${activity.points ? '<p class="hint">Touche un repère sur le dessin.</p>' : ""}
    ${visual}
    ${activity.points ? "" : `<div class="daily-choices ${activity.illustrated ? "illustrated" : ""}">${buttons}</div>`}
    ${message ? `<div class="daily-note ${result?.correct ? "success" : ""}" role="status"><strong>${result ? result.correct ? "Bravo !" : "Je te montre" : "Un indice"}</strong><p>${esc(message)}</p></div>` : ""}
    <div class="daily-actions">${result ? `<button class="btn main" data-act="daily-next">${day.index === day.questions.length - 1 ? "Voir mon bilan" : "Défi suivant"}</button>` : ""}</div>`,
    [activity.prompt, activity.points ? "Touche un repère sur le dessin." : choices.map(choice => choice.label).join(". "), message].filter(Boolean).join(" "), progress);
  if (keepScroll) window.scrollTo(0, scroll);
  const target = result ? $("[data-act=daily-next]") : day.errors.length ? $("[data-act=daily-answer]:enabled") : null;
  if (target) target.focus({ preventScroll: true });
}

function dailyAnswer(button) {
  const day = prog.daily;
  if (day.results[day.index]) return;
  const question = day.questions[day.index];
  const activity = dailyActivity(question);
  const ok = button.dataset.id === activity.answer;
  const review = { reviewKey: dailyReviewKey(question) };
  if (!ok) {
    day.errors.push(button.dataset.id);
    if (day.errors.length === 2) day.results[day.index] = { correct: false, hint: true, choices: day.errors.slice() };
    recordMistake(review);
    sfx.bad();
  } else {
    day.results[day.index] = { correct: true, hint: !!day.errors.length, choices: [...day.errors, button.dataset.id] };
    prog.fers++;
    if (!day.errors.length) forgetMistake(review);
    sfx.good();
  }
  saveProg();
  renderDaily(true);
}

function dailyNext() {
  const day = prog.daily;
  if (!day.results[day.index]) return;
  day.index++;
  day.errors = [];
  saveProg();
  renderDaily();
}

function renderDailySummary() {
  const { questions, results } = prog.daily;
  const first = results.findIndex(result => result.correct);
  const practice = results.findIndex(result => result.hint);
  const success = results.filter(result => result.correct).length;
  const solo = results.filter(result => result.correct && !result.hint).length;
  const learned = first < 0 ? "Tu as découvert trois exercices. Tu peux les revoir dans ton parcours." : `Bien joué ! ${dailyActivity(questions[first]).explain}`;
  const next = practice < 0 ? null : DAILY_TOPICS[questions[practice].kind];
  const practiceText = next ? `Tu peux revoir ${next.name.toLocaleLowerCase("fr")}.` : "Reviens demain pour trois nouveaux défis.";
  shell("Mon défi du jour", `
    <div class="end daily-summary">
      ${miniPonyBig()}
      <h2 class="prompt">Défi terminé !</h2>
      <p>${success} sur ${questions.length} ${success === 1 ? "réussi" : "réussis"} · ${solo} sans indice</p>
      <p>${esc(learned)}</p><p>${esc(practiceText)}</p>
      ${answerGroup("Mes réponses", dailyAnswerEntries(prog.daily))}
      <div class="actions">
        ${next && prog.mistakes?.length ? '<button class="btn" data-act="mistakes">Je réessaie sans indice</button>' : ""}
        ${next ? `<button class="btn" data-act="lesson" data-id="${next.lesson}">Revoir la leçon</button>` : ""}
        <button class="btn main" data-act="home">Retour au parcours</button>
      </div>
    </div>`, `Défi terminé. ${learned} ${practiceText}`);
}

export { dailyActivity, dailyAnswer, dailyNext, dailyStatus, reviewDailyQuestion, startDaily };
