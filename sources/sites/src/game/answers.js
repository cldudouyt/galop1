import { dailyActivity } from "./daily.js";
import { esc } from "./illustrations.js";
import { hush, resetActivity, shell } from "./app.js";
import { THEMES } from "./lessons.js";
import { prog } from "./progress.js";

function answerEntry(question, selected) {
  return { prompt: question.prompt, choices: [selected], answer: question.answer, explain: question.explain };
}

function dailyAnswerEntries(day) {
  return day.questions.flatMap((question, index) => {
    const result = day.results[index];
    const activity = dailyActivity(question);
    const label = id => activity.choices.find(choice => choice.id === id)?.label;
    const choices = (result?.choices || (day.index === index ? day.errors : [])).map(label).filter(Boolean);
    if (!result && !choices.length) return [];
    const answer = label(activity.answer);
    return [{
      prompt: activity.prompt, choices: choices.length ? choices : result?.correct ? [answer] : [],
      answer: result ? answer : null, explain: result ? activity.explain : ""
    }];
  });
}

function answerGroup(title, entries) {
  const available = entries.filter(Boolean);
  if (!available.length) return "";
  return `<details class="saved-answers">
    <summary>${esc(title)}</summary>
    <ol>${available.map(entry => `<li>
      <strong>${esc(entry.prompt)}</strong>
      ${entry.helped ? '<p>Avec un indice</p>' : ''}
      ${entry.choices.length ? `<p><b>${entry.choices.length === 1 ? "Ta réponse" : "Tes essais"}</b> · ${esc(entry.choices.join(" → "))}</p>` : ""}
      ${entry.answer ? `<p><b>Bonne réponse</b> · ${esc(entry.answer)}</p>` : ""}
      ${entry.explain ? `<p class="hint">${esc(entry.explain)}</p>` : ""}
    </li>`).join("")}</ol>
  </details>`;
}

function renderSavedAnswers() {
  hush(); resetActivity();
  const names = Object.fromEntries(THEMES.map(theme => [theme.id, theme.name]));
  for (const theme of THEMES) names["hunt-" + theme.id] = "Étoiles · " + theme.name;
  Object.assign(names, { express: "Révision express", erreurs: "Mes erreurs", blitz: "Défi éclair" });
  const days = [prog.daily, ...prog.dailyHistory].filter(Boolean);
  const groups = [
    ...days.map(day => {
      const [year, month, date] = day.date.split("-").map(Number);
      const label = new Date(year, month - 1, date).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
      return answerGroup(`Défi du ${label}`, dailyAnswerEntries(day));
    }),
    ...Object.entries(prog.attempts).map(([id, attempt]) => answerGroup(`${names[id]} · en cours`, attempt.answers || [])),
    ...Object.entries(prog.answers).map(([id, entries]) => answerGroup(`${names[id]} · dernière partie`, entries)),
    ...Object.entries(prog.lessonChecks).map(([id, questions]) => answerGroup(`${names[id]} · mini-défi`, questions
      .filter(question => question.selected !== undefined).map(question => answerEntry(question, question.selected))))
  ].join("");
  const empty = "Tes réponses apparaîtront ici quand tu auras joué.";
  shell("Mes réponses", `<h2 class="prompt">Mes réponses</h2>${groups || `<p>${empty}</p>`}`, groups ? "Mes réponses. Choisis un défi ou une activité." : empty);
}

export { answerEntry, answerGroup, dailyAnswerEntries, renderSavedAnswers };
