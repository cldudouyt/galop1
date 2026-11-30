import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { loadProgress, mergeProgress, validateProfile } from '../src/game/progress-model.js';

const catalog = {
  parts: ['garrot', 'oreille', 'croupe'], robes: ['alezan', 'bai'], diagrams: ['selle'],
  lessons: { corps: 4, robes: 4 }, activities: ['corps', 'robes', 'examen'],
  daily: { part: ['garrot', 'oreille', 'croupe'], brush: ['douce', 'etrille', 'curepied'], gait: ['pas', 'trot', 'galop'] },
  dailyChoices: q => ({ part: ['garrot', 'oreille', 'croupe'], brush: ['douce', 'etrille', 'curepied'], gait: ['pas', 'trot', 'galop'] })[q.kind],
  reviewKey: key => key === 'part:garrot'
};
const profile = progress => ({ id: 'lea-2026', name: 'Léa', progress: { fers: 12, ...progress } });

test('retains a legacy profile and fills optional progress fields', () => {
  const p = validateProfile(profile({ best: { corps: { s: 6, t: 6 } } }), catalog);
  assert.equal(p.progress.fers, 12);
  assert.equal(p.progress.pony.name, 'Noisette');
  assert.deepEqual(p.progress.dailyHistory, []);
});

test('rejects the malformed imports found in the audit', () => {
  for (const data of [{ daily: { date: '2026-11-28' } }, { attempts: { corps: {} } }, { pony: { name: {} } },
    { best: { corps: { s: 9, t: 0 } } }, { activity: { id: 'examen', action: 'lesson' } }]) {
    assert.throws(() => validateProfile(profile(data), catalog));
  }
});

test('validates a resumable daily challenge and every choice identifier', () => {
  const daily = { date: '2026-11-28', index: 0, errors: [], results: [], questions: [
    { kind: 'part', id: 'garrot', order: ['garrot', 'oreille', 'croupe'] },
    { kind: 'brush', id: 'douce', order: ['douce', 'etrille', 'curepied'] },
    { kind: 'gait', id: 'trot', order: ['pas', 'trot', 'galop'] }
  ] };
  assert.doesNotThrow(() => validateProfile(profile({ daily }), catalog));
  daily.questions[0].order[1] = 'unknown';
  assert.throws(() => validateProfile(profile({ daily }), catalog));
});

test('merges objectives, names and scores from stale tabs without replacing the dictionary', () => {
  const initial = loadProgress();
  const first = structuredClone(initial), second = structuredClone(initial);
  first.obj.a = true; first.pony.name = 'Caramel'; first.best.corps = { s: 8, t: 10 };
  second.obj.b = true; second.pony.robe = 'bai'; second.best.robes = { s: 7, t: 8 };
  const result = mergeProgress(mergeProgress(initial, initial, first), initial, second);
  assert.deepEqual(result.obj, { a: true, b: true });
  assert.deepEqual(result.pony, { name: 'Caramel', robe: 'bai' });
  assert.equal(Object.keys(result.best).length, 2);
});

test('does not pay the completed grooming mission twice', () => {
  const before = loadProgress({ fers: 4, groomMission: { step: 3, phase: 'next', finished: false, seen: false, error: '' } });
  const after = structuredClone(before);
  after.fers++; Object.assign(after.groomMission, { phase: 'done', finished: true });
  const latest = mergeProgress(before, before, after);
  assert.equal(mergeProgress(latest, before, after).fers, 5);
});

// Exercise the actual synchronous storage entry points with two independent tabs.
const progressSource = readFileSync(new URL('../src/game/progress.js', import.meta.url), 'utf8')
  .replace(/^import .*;\n/gm, '').replace(/export \{[^}]+\};\s*$/, '')
  + '\nglobalThis.api = {recordOperation, readBook, refreshPlayers, compactJournal};';
function storageTab(storage, navigator = {}) {
  const context = vm.createContext({
    structuredClone, loadProgress, mergeProgress, validateProfile,
    localStorage: storage, navigator, document: { getElementById: () => ({ hidden: false, textContent: '' }) },
    crypto: { randomUUID: () => crypto.randomUUID() }, DOMPurify: { sanitize: value => value }
  });
  vm.runInContext(progressSource, context);
  return context.api;
}
function memoryStorage() {
  const values = {};
  Object.defineProperties(values, {
    getItem: { value: key => values[key] ?? null },
    setItem: { value: (key, value) => { values[key] = value; } },
    removeItem: { value: key => { delete values[key]; } }
  });
  return values;
}

test('journal keeps two tabs durable and a reload replays both changes', () => {
  const storage = memoryStorage(), first = storageTab(storage), second = storageTab(storage);
  first.recordOperation({ type: 'import', players: [profile({})] });
  const before = loadProgress(profile({}).progress), a = structuredClone(before), b = structuredClone(before);
  a.obj.a = true; b.obj.b = true;
  first.recordOperation({ type: 'progress', playerId: 'lea-2026', before, after: a });
  second.recordOperation({ type: 'progress', playerId: 'lea-2026', before, after: b });
  assert.deepEqual(JSON.parse(JSON.stringify(storageTab(storage).readBook().book.players[0].progress.obj)), { a: true, b: true });
});

test('compaction is replay-safe across interruption after the snapshot write', async () => {
  const storage = memoryStorage();
  const tab = storageTab(storage);
  tab.recordOperation({ type: 'import', players: [profile({})] });
  const before = loadProgress(profile({}).progress), after = structuredClone(before);
  after.fers++;
  tab.recordOperation({ type: 'progress', playerId: 'lea-2026', before, after });
  const { book, operations } = tab.readBook();
  book.appliedOperations = operations.map(({ operation }) => operation.id);
  storage.setItem('mon-galop-1-joueurs', JSON.stringify(book));
  assert.equal(storageTab(storage).readBook().book.players[0].progress.fers, 13);
  const resumed = storageTab(storage, { locks: { request: async (_, fn) => fn() } });
  await resumed.compactJournal();
  assert.equal(resumed.readBook().book.players[0].progress.fers, 13);
  assert.equal(resumed.readBook().operations.length, 0);
});

test('preserves Cloudflare exam data and rejects malformed practical scores', () => {
  const progress = { pxBest: 6, jourj: { date: '2027-03-14', ok: { 't-casque': true } } };
  assert.deepEqual(validateProfile(profile(progress), catalog).progress.jourj, progress.jourj);
  for (const data of [{pxBest:8}, {pxBest:'6'}, {jourj:{date:'bad',ok:{}}}, {jourj:{date:'',ok:{'t-casque':'yes'}}}]) {
    assert.throws(() => validateProfile(profile(data), catalog));
  }
});

test('merges independent checklist actions from stale tabs and keeps the best practical score', () => {
  const initial = loadProgress({ pxBest: 6, jourj: { date:'2027-03-14', ok:{} } });
  const a=structuredClone(initial), b=structuredClone(initial);
  a.jourj.ok['t-casque']=true; a.pxBest=7;
  b.jourj.ok['p-attacher']=true;
  const result=mergeProgress(mergeProgress(initial,initial,a),initial,b);
  assert.deepEqual(result.jourj.ok, {'t-casque':true,'p-attacher':true});
  assert.equal(result.pxBest,7);
});
