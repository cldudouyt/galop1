import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newHunt, tryPuzzle, advanceHunt } from '../src/game/hunt-model.js';
import { examReport, huntReview, remember } from '../src/game/review-model.js';
import { loadProgress, mergeProgress, validateProfile } from '../src/game/progress-model.js';

const order = [0,1,2];
const ears = {
  prompt:'Montre les oreilles.', reviewKey:'part:oreille', answer:0, explain:'Elles écoutent.',
  choices:['Les oreilles', 'Le garrot', 'La croupe'].map(label => ({label}))
};

test('a clue and two misses create one illustrated review, even after the bonus and reload', () => {
  const p = loadProgress();
  let s = newHunt('corps',order);
  s.hint = true;
  huntReview(p,s,ears);
  assert.deepEqual(p.mistakes,[{id:ears.reviewKey}]);
  for (const n of [1,2,0]) {
    s = tryPuzzle(s,n,0);
    huntReview(p,s,ears);
  }
  assert.deepEqual(p.answers['hunt-corps'][0].choices, ['Le garrot','La croupe','Les oreilles']);
  for (let i=0;i<3;i++) s=advanceHunt(tryPuzzle(s,0,0),order);
  assert.equal(s.index, 3);
  huntReview(p,tryPuzzle(s,0,0),ears);
  const exportData = JSON.parse(JSON.stringify({name:'Test',id:'test',progress:p}));
  const loaded = validateProfile(exportData, {robes:['alezan'],reviewKey:k=>k===ears.reviewKey}).progress;
  assert.deepEqual(loaded.mistakes,[{id:ears.reviewKey}]);
  assert.equal(loaded.answers['hunt-corps'][3].helped,false);
  huntReview(loaded,tryPuzzle(newHunt('corps',order),0,0),ears);
  assert.deepEqual(loaded.mistakes,[]);
});

test('scenario questions are stored as replayable text without their decorative pictures', () => {
  const p=loadProgress();
  const q={...ears, reviewKey:undefined, visual:()=>'<svg/>'};
  huntReview(p,tryPuzzle(newHunt('corps',order),1,0),q);
  assert.equal(p.mistakes[0].a,'Les oreilles');
  assert.equal(p.mistakes[0].p,ears.prompt);
  assert.equal(p.mistakes[0].c.length,3);
  assert.equal(p.answers['hunt-corps'][0].answer,null);
});

test('clearing an item in a stale tab keeps unrelated questions from the other tab', () => {
  const before=loadProgress({mistakes:remember([],ears)});
  const first={...before, mistakes:remember(before.mistakes,{reviewKey:'gait:pas'})};
  const second={...before, mistakes:[]};
  for (const [a,b] of [[first,second],[second,first]]) {
    assert.deepEqual(mergeProgress(a,before,b).mistakes,[{id:'gait:pas'}]);
  }
});

test('an 8/10 exam still highlights a safety mistake before the other topic', () => {
  const rounds=Array.from({length:10},(_,i)=>({answer:'oui',safety:i===8,topic:i===8?'securite':'corps',explain:String(i)}));
  const answers=rounds.map((_,i)=>({choices:[i===1 || i===8?'non':'oui']}));
  const report=examReport(rounds,answers,q=>q);
  assert.equal(report.safety,true);
  assert.equal(report.retry.length,2);
  assert.equal(report.retry[0].explain,'8');
  assert.deepEqual(report.topics,['securite','corps']);
  assert.equal(examReport(rounds,rounds.map(()=>({choices:['oui']})),q=>q).retry.length,0);
});

test('both safety explanations are kept at 8/10, without duplicating lesson buttons', () => {
  const rounds=Array.from({length:10},(_,i)=>({answer:'oui',safety:true,topic:'securite',explain:'Rappel '+i}));
  const answers=rounds.map((_,i)=>({choices:[i===2 || i===5?'non':'oui']}));
  const report=examReport(rounds,answers,q=>q);
  assert.deepEqual(report.reminders,['Rappel 2','Rappel 5']);
  assert.deepEqual(report.topics,['securite']);
  assert.deepEqual(examReport(rounds,rounds.map(()=>({choices:['oui']})),q=>q).reminders,[]);
});
