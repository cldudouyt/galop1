import { mergeReviews } from "./review-model.js";
import { validTrail } from "./trail-model.js";
import { validHunt } from "./hunt-model.js";
// Pure persistence rules shared by imports, local profiles and regression tests.
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const integer = value => Number.isSafeInteger(value) && value >= 0;
const text = value => typeof value === 'string';
const strings = value => Array.isArray(value) && value.every(text);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const maps = new Set(['best', 'lu', 'obj', 'flags', 'pages', 'attempts', 'answers', 'lessonChecks', 'pony']);

export function loadProgress(saved = {}) {
  return {
    fers: 0, sound: true, fact: 0, ...saved,
    best: saved.best || {}, lu: saved.lu || {}, obj: saved.obj || {},
    flags: saved.flags || {}, pages: saved.pages || {}, attempts: saved.attempts || {},
    stickers: saved.stickers || [], answers: saved.answers || {},
    lessonChecks: saved.lessonChecks || {}, dailyHistory: saved.dailyHistory || [],
    pony: { robe: 'alezan', name: 'Noisette', ...saved.pony }
  };
}

function requireValue(valid) {
  if (!valid) throw new Error('Cette sauvegarde contient une progression incomplète ou incorrecte.');
}

function checkAnswers(entries) {
  requireValue(Array.isArray(entries));
  for (const entry of entries) {
    if (entry === null) continue; // JSON represents unanswered positions as null.
    requireValue(object(entry) && (entry.helped === undefined || typeof entry.helped === 'boolean') && text(entry.prompt) && strings(entry.choices)
      && (entry.answer === null || text(entry.answer)) && text(entry.explain));
  }
}

function checkQuestion(q, catalog) {
  requireValue(object(q));
  requireValue(['choice', 'tap', 'sort', 'order', 'groom', 'tackup', 'memory', 'labels', 'knot'].includes(q.type));
  if (q.type === 'choice') {
    requireValue(text(q.prompt) && strings(q.choices) && q.choices.length >= 2
      && text(q.answer) && q.choices.includes(q.answer) && text(q.explain));
    if (q.shown !== undefined) requireValue(strings(q.shown) && q.shown.every(c => q.choices.includes(c)));
    if (q.selected !== undefined) requireValue(text(q.selected) && q.choices.includes(q.selected));
  }
  if (q.type === 'tap') requireValue(catalog.parts.includes(q.part) && text(q.prompt));
  if (q.type === 'labels') requireValue(catalog.diagrams.includes(q.kind || q.kindFixed));
  if (q.reviewKey !== undefined) requireValue(text(q.reviewKey) && catalog.reviewKey(q.reviewKey));
  if (q.visual !== undefined) requireValue(text(q.visual));
  if (q.gait !== undefined) requireValue(['pas', 'trot', 'galop'].includes(q.gait));
}

function checkDay(day, catalog) {
  requireValue(object(day) && text(day.date) && /^\d{4}-\d{1,2}-\d{1,2}$/.test(day.date));
  requireValue(Array.isArray(day.questions) && day.questions.length === 3
    && integer(day.index) && day.index <= day.questions.length && strings(day.errors)
    && Array.isArray(day.results) && day.results.length <= day.questions.length);
  for (const q of day.questions) {
    requireValue(object(q) && catalog.daily[q.kind]?.includes(q.id) && strings(q.order)
      && q.order.length === 3 && new Set(q.order).size === 3);
    requireValue(q.order.every(id => catalog.daily[q.kind].includes(id) || q.kind === 'lead' && ['tete', 'arriere'].includes(id)));
    requireValue(q.order.includes(q.id) && q.order.every(id => catalog.dailyChoices(q).includes(id)));
  }
  for (const r of day.results) requireValue(object(r) && typeof r.correct === 'boolean'
    && typeof r.hint === 'boolean' && strings(r.choices));
  requireValue(day.results.length >= day.index);
}

export function validateProfile(player, catalog) {
  requireValue(object(player) && /^[a-z0-9-]{1,70}$/i.test(player.id) && text(player.id)
    && text(player.name) && player.name.trim().length > 0 && player.name.length <= 30);
  player = structuredClone(player);
  const p = player.progress;
  requireValue(object(p) && integer(p.fers));
  for (const key of maps) if (p[key] !== undefined) requireValue(object(p[key]));
  for (const key of ['fact', 'blitzBest']) if (p[key] !== undefined) requireValue(integer(p[key]));
  if (p.pxBest !== undefined) requireValue(integer(p.pxBest) && p.pxBest <= 7);
  if (p.jourj !== undefined) requireValue(object(p.jourj) && text(p.jourj.date)
    && /^(\d{4}-\d{2}-\d{2})?$/.test(p.jourj.date) && object(p.jourj.ok)
    && Object.entries(p.jourj.ok).every(([id, value]) => /^[a-z]-[a-z]{2,12}$/.test(id) && typeof value === 'boolean'));
  if (p.sound !== undefined) requireValue(typeof p.sound === 'boolean');
  for (const key of ['lu', 'obj', 'flags']) {
    for (const value of Object.values(p[key] || {})) requireValue(typeof value === 'boolean');
  }
  for (const [key, value] of Object.entries(p.pages || {})) requireValue(catalog.lessons[key] && integer(value) && value < catalog.lessons[key]);
  for (const value of Object.values(p.best || {})) requireValue(object(value) && integer(value.s) && integer(value.t) && value.t > 0 && value.s <= value.t);
  if (p.pony) requireValue((p.pony.name === undefined || text(p.pony.name) && p.pony.name.length <= 100)
    && (p.pony.robe === undefined || catalog.robes.includes(p.pony.robe)));
  for (const [key, attempt] of Object.entries(p.attempts || {})) {
    requireValue(catalog.activities.includes(key) && object(attempt) && Array.isArray(attempt.rounds)
      && attempt.rounds.length > 0 && attempt.rounds.length <= 200
      && integer(attempt.i) && attempt.i <= attempt.rounds.length);
    for (const field of ['score', 'total', 'streak', 'credited']) requireValue(integer(attempt[field]));
    attempt.rounds.forEach(q => checkQuestion(q, catalog));
    // Runtime gesture state is rebuilt by the activity renderer when resuming.
    attempt.rounds = attempt.rounds.map(q => {
      if (q.type === 'labels') q.kindFixed ||= q.kind;
      return Object.fromEntries(Object.entries(q).filter(([field]) =>
      ['type', 'prompt', 'choices', 'answer', 'explain', 'visual', 'keep', 'vf', 'reviewKey', 'part', 'colors', 'gait', 'kindFixed'].includes(field)));
    });
    if (attempt.answers !== undefined) checkAnswers(attempt.answers);
  }
  for (const entries of Object.values(p.answers || {})) checkAnswers(entries);
  for (const [key, questions] of Object.entries(p.lessonChecks || {})) {
    requireValue(catalog.lessons[key] && Array.isArray(questions));
    for (const q of questions) { checkQuestion(q, catalog); requireValue(q.type === 'choice' && strings(q.shown)); }
  }
  if (p.trail !== undefined) requireValue(validTrail(p.trail));
  if (p.hunt !== undefined) requireValue(validHunt(p.hunt, catalog.lessons));
  if (p.daily !== undefined) checkDay(p.daily, catalog);
  requireValue(p.dailyHistory === undefined || Array.isArray(p.dailyHistory));
  for (const day of p.dailyHistory || []) checkDay(day, catalog);
  if (p.stickers !== undefined) requireValue(strings(p.stickers));
  requireValue(p.mistakes === undefined || Array.isArray(p.mistakes));
  for (const m of p.mistakes || []) {
    requireValue(object(m));
    if (m.id !== undefined) requireValue(text(m.id) && catalog.reviewKey(m.id));
    else requireValue(text(m.p) && strings(m.c) && text(m.a) && text(m.e));
  }
  if (p.activity !== undefined) requireValue(object(p.activity) && catalog.activities.includes(p.activity.id)
    && ['start', 'lesson'].includes(p.activity.action)
    && (p.activity.action !== 'lesson' || !!catalog.lessons[p.activity.id]));
  if (p.groomMission !== undefined) {
    const m = p.groomMission;
    requireValue(object(m) && integer(m.step) && m.step < 4 && ['choose', 'practice', 'next', 'done'].includes(m.phase)
      && typeof m.finished === 'boolean' && m.finished === (m.phase === 'done')
      && (!m.finished || m.step === 3) && typeof m.seen === 'boolean' && text(m.error));
  }
  return { ...player, name: player.name.trim(), progress: loadProgress(p) };
}

function missionPosition(mission) {
  if (!mission) return -1;
  if (mission.finished) return 100 + Number(!!mission.seen);
  return mission.step * 3 + ['choose', 'practice', 'next'].indexOf(mission.phase);
}

export function mergeProgress(latestValue, before, after) {
  const latest = loadProgress(structuredClone(latestValue));
  const duplicateReward = latest.groomMission?.finished && after.groomMission?.finished && !before.groomMission?.finished;
  for (const key of new Set([...Object.keys(before), ...Object.keys(after)])) {
    if (same(before[key], after[key])) continue;
    if (key === 'fers') latest.fers = Math.max(0, latest.fers + after.fers - before.fers - Number(!!duplicateReward));
    else if (key === 'mistakes') latest.mistakes = mergeReviews(latest.mistakes, before.mistakes, after.mistakes);
    else if (key === 'pxBest') latest.pxBest = Math.max(latest.pxBest || 0, after.pxBest || 0);
    else if (key === 'jourj') {
      latest.jourj ||= { date: '', ok: {} };
      if (before.jourj?.date !== after.jourj?.date) latest.jourj.date = after.jourj.date;
      for (const [id, value] of Object.entries(after.jourj?.ok || {})) {
        if (before.jourj?.ok?.[id] !== value) latest.jourj.ok[id] = value;
      }
    }
    else if (key === 'stickers') latest.stickers = [...new Set([...latest.stickers, ...after.stickers])];
    else if (key === 'trail') {
      // Ignore a delayed move from a tab still on an earlier course or checkpoint.
      const current = latest.trail;
      if (!after.trail) {
        if (current?.mirror === before.trail.mirror) delete latest.trail;
      } else if (current ? current.mirror === after.trail.mirror && current.step <= after.trail.step
        : !before.trail && after.trail.mirror === !!latest.flags.trailMirror) {
        latest.trail = structuredClone(after.trail);
      }
    } else if (key === 'groomMission') {
      if (missionPosition(after[key]) >= missionPosition(latest[key])) latest[key] = structuredClone(after[key]);
    } else if (maps.has(key)) {
      const previous = before[key] || {}, next = after[key] || {};
      for (const id of new Set([...Object.keys(previous), ...Object.keys(next)])) {
        if (same(previous[id], next[id])) continue;
        // A stale tab must not remove another tab's newer attempt.
        if (!Object.hasOwn(next, id)) {
          if (same(latest[key][id], previous[id])) delete latest[key][id];
        } else if (key !== 'best' || !latest.best[id] || next[id].s / next[id].t >= latest.best[id].s / latest.best[id].t) {
          latest[key][id] = structuredClone(next[id]);
        }
      }
    } else if (Object.hasOwn(after, key)) latest[key] = structuredClone(after[key]);
    else if (same(latest[key], before[key])) delete latest[key];
  }
  return latest;
}
