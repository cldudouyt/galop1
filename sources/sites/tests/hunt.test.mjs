import { test } from 'node:test';
import assert from 'node:assert/strict';
import { advanceHunt, newHunt, starCount, starKey, tryPuzzle, validHunt } from '../src/game/hunt-model.js';
import { loadProgress, mergeProgress, validateProfile } from '../src/game/progress-model.js';

const order = [1,2,0];
const fresh = () => newHunt('corps',order);
const lessons = {corps:4, robes:5};

test('a wrong choice offers a clue and the same choice cannot be counted twice', () => {
  const started = fresh();
  assert.equal(advanceHunt(started, order),started);
  const retry = tryPuzzle(started,1,0);
  assert.equal(retry.hint,true);
  assert.equal(tryPuzzle(retry,1,0),retry);
  const gotIt = tryPuzzle(retry,0,0);
  assert.equal(gotIt.solved,true);
  assert.deepEqual(gotIt.list,[0,1,2,0]);
  assert.equal(tryPuzzle(gotIt,0,0),gotIt);
  assert.deepEqual(advanceHunt(gotIt,order).missed,[]);
});

test('every possible combination of hints schedules exactly one recall per helped question', () => {
  for (let mask=0;mask<8;mask++) {
    let run = fresh();
    const seen=[];
    while (run) {
      assert.ok(seen.length<6);
      const n = run.list[run.index];
      seen.push(n);
      if (run.index >= 3 || (mask & 1<<n)) run.hint = true;
      run = tryPuzzle(run,2,2);
      assert.ok(validHunt(run,lessons));
      run = advanceHunt(run,order);
    }
    assert.deepEqual(seen,[0,1,2,...[0,1,2].filter(i=>mask & 1<<i)]);
  }
});

test('a hunt survives a profile export including a bonus and an interrupted answer', () => {
  const started = advanceHunt(tryPuzzle({...fresh(), hint:true},1,1),order);
  const hunt = tryPuzzle(started,0,2);
  const player = {name:'Test',id:'essai',progress:loadProgress({hunt})};
  const data = JSON.parse(JSON.stringify(player));
  assert.deepEqual(validateProfile(data,{lessons,robes:['alezan']}).progress.hunt,hunt);
  for(const change of [{topic:'constructor'}, {topic:'examen'}, {order:[1,1,1]}, {index:5}, {missed:[-1]}, {list:[0,1,2,0,0]}]){
    data.progress.hunt={...hunt,...change};
    assert.throws(()=>validateProfile(data,{lessons,robes:['alezan']}));
  }
});

test('stars from stale tabs are combined without inflating scores or validating the exam', () => {
  const base = loadProgress({fers:3});
  const first = structuredClone(base);
  first.flags[starKey('corps',0)] = true;
  const second = structuredClone(base);
  second.flags[starKey('corps',1)] = true;
  const saved = mergeProgress(mergeProgress(first,base,first),base,second);
  assert.equal(starCount(saved.flags,'corps'),2);
  assert.equal(starCount(saved.flags,'robes'),0);
  assert.equal(saved.fers,3);
  assert.deepEqual(saved.best,{});
});
