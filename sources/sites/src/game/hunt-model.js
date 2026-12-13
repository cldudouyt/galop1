// A stop is three short puzzles, followed by one recall attempt per assisted answer.
// Only identifiers go into the profile. Pictures, clues and speech are rebuilt locally.
export const STOP_SIZE = 3;
export const starKey = (topic, puzzle) => 'star-' + topic + '-' + puzzle;
export function starCount(flags, topic) {
  return [0, 1, 2].filter(n => flags[starKey(topic, n)]).length;
}

export function newHunt(topic, order) {
  return { topic, list: [0, 1, 2], index: 0, order, missed: [], hint: false, solved: false };
}

const uniqueOptions = a => Array.isArray(a) && new Set(a).size === a.length && a.every(i => [0, 1, 2].includes(i));
export function validHunt(s, lessons) {
  return !!s && typeof s.topic === 'string' && Object.hasOwn(lessons, s.topic)
    && Array.isArray(s.list) && s.list.length >= STOP_SIZE
    && s.list.slice(0, STOP_SIZE).every((n, i) => n === i)
    && uniqueOptions(s.list.slice(STOP_SIZE)) && Number.isInteger(s.index) && s.index >= 0 && s.index < s.list.length
    && uniqueOptions(s.order) && s.order.length === 3 && uniqueOptions(s.missed) && s.missed.length < 3
    && typeof s.solved === 'boolean' && typeof s.hint === 'boolean';
}

export function tryPuzzle(s, selected, answer) {
  if (s.solved || s.missed.includes(selected) || !s.order.includes(selected)) return s;
  if (selected !== answer) return { ...s, hint: true, missed: [...s.missed, selected] };
  const repeat = s.index < STOP_SIZE && (s.hint || s.missed.length);
  return { ...s, solved: true, list: repeat ? [...s.list, s.list[s.index]] : s.list };
}

export function advanceHunt(s, order) {
  if (!s.solved) return s;
  if (s.index + 1 === s.list.length) return null;
  return { ...s, order, index: s.index + 1, solved: false, missed: [], hint: false };
}
