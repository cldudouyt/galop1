import { STOP_SIZE } from './hunt-model.js';

// A picture can be redrawn in another exercise. Store its concept, never the SVG.
// Older text questions are matched by prompt, as in previous profile exports.
export const mistakeId = q => q.reviewKey || q.prompt;
export const savedMistakeId = entry => entry.id || entry.p;
const limit = 40;

export function remember(list = [], q) {
  if (!q.reviewKey && (q.type !== 'choice' || q.visual || q.noRecord)) return list;
  const entry = q.reviewKey ? { id: q.reviewKey }
    : { p: q.prompt, c: q.choices, a: q.answer, e: q.explain, k: !!q.keep, vf: !!q.vf };
  return [entry, ...forget(list, q)].slice(0, limit);
}

export function forget(list = [], q) {
  return list.filter(entry => savedMistakeId(entry) !== mistakeId(q));
}

// Only apply the edits made in this tab, retaining unrelated questions from other tabs.
export function mergeReviews(latest = [], before = [], after = []) {
  const prior = new Set(before.map(savedMistakeId));
  const pending = new Set(after.map(savedMistakeId));
  const current = new Set(latest.map(savedMistakeId));
  return [
    ...after.filter(q => !prior.has(savedMistakeId(q)) || current.has(savedMistakeId(q))),
    ...latest.filter(q => !prior.has(savedMistakeId(q)) && !pending.has(savedMistakeId(q)))
  ].slice(0, limit);
}

export function huntReview(progress, state, puzzle) {
  const choices = puzzle.choices.map(option => option.label);
  const review = puzzle.reviewKey ? { reviewKey: puzzle.reviewKey } : {
    type: 'choice', prompt: puzzle.prompt, answer: choices[puzzle.answer], choices, explain: puzzle.explain
  };
  const practice = state.index >= STOP_SIZE;
  const helped = state.hint || state.missed.length > 0;
  // The immediate repeat is practice. Only independent recall clears a saved item.
  if (helped) progress.mistakes = remember(progress.mistakes, review);
  else if (!practice && state.solved && progress.mistakes?.length) {
    progress.mistakes = forget(progress.mistakes, review);
  }
  const key = 'hunt-' + state.topic;
  const entries = progress.answers[key] ||= [];
  entries[state.index] = {
    prompt: (practice ? 'Tour bonus · ' : '') + puzzle.prompt,
    choices: [...state.missed, ...(state.solved ? [puzzle.answer] : [])].map(i => choices[i]),
    answer: state.solved ? choices[puzzle.answer] : null,
    explain: state.solved ? puzzle.explain : '',
    helped: !!helped
  };
}

export function examReport(rounds, answers, identify) {
  const retry = [];
  for (const [i, question] of rounds.entries()) {
    const entry = answers[i];
    if (!entry || entry.choices.at(-1) === question.answer) continue;
    const { topic, safety } = identify(question);
    retry.push({ topic, safety, explain: question.explain });
  }
  retry.sort((a,b) => Number(b.safety) - Number(a.safety));
  const safety = retry.some(item => item.safety);
  // Keep the summary short. All answers remain available in the detailed feedback.
  const keyItems = safety ? retry.filter(item => item.safety) : retry.slice(0, 1);
  const reminders = [...new Set(keyItems.map(item => item.explain))].slice(0, 2);
  return { retry, safety, reminders, topics: [...new Set(retry.map(item => item.topic))] };
}
