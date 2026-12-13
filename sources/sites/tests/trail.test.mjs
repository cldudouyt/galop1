import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newTrail, course, playMove, promptFor, trailSize, validTrail } from '../src/game/trail-model.js';
import { mergeProgress, loadProgress, validateProfile } from '../src/game/progress-model.js';

for(const mirror of [false,true]) test('follow a continuous trail, with saved progress and mistakes · mirror '+mirror, () => {
  let s = newTrail(mirror);
  const segments = course(mirror);
  const expected = mirror ? ['straight','left','straight','left','right','stop'] : ['straight','right','straight','right','left','stop'];
  assert.equal(segments.length,trailSize);
  assert.deepEqual(segments.map(a=>a.action),expected);
  for(const [i,segment] of segments.entries()) {
    assert.equal(s.step,i);
    assert.ok(validTrail(s));
    if(i>0) assert.deepEqual(segment.from,segments[i-1].to);
    const wrong = playMove(s, i===5?'straight':'stop');
    assert.equal(wrong.step,i);
    assert.equal(wrong.helped,true);
    assert.notEqual(promptFor(s).guide,promptFor(wrong).guide);
    const data = JSON.parse(JSON.stringify({id:'club',name:'Test',progress:{fers:2,trail:wrong}}));
    const saved = validateProfile(data,{}).progress;
    assert.deepEqual(saved.trail,wrong);
    s=playMove(saved.trail,expected[i]);
  }
  assert.equal(s,null);
});

test('rejects invalid trails while loading old profiles', () => {
  const profile = { id:'test',name:'Test',progress:{fers:1} };
  assert.doesNotThrow(()=>validateProfile(profile,{}));
  for (const bad of [{step:6},{step:-1},{step:2.5},{mirror:1},{helped:'yes'}]){
    profile.progress.trail = {...newTrail(),...bad};
    assert.throws(()=>validateProfile(profile,{}));
  }
});

test('the last turn is explained from the pony’s point of view, even on the mirrored route', () => {
  const last = {...newTrail(),step:4,helped:true};
  assert.match(promptFor(last).guide,/Sa gauche est à ta droite/);
  assert.match(promptFor({...last,mirror:true}).guide,/Sa droite est à ta gauche/);
});

test('a stale tab cannot rewind or reopen a finished course', () => {
  const initial=loadProgress();
  const first=mergeProgress(initial,initial,{...initial,trail:newTrail()});
  assert.deepEqual(first.trail,newTrail());
  const second=mergeProgress(first,first,{...first,trail:playMove(first.trail,'straight')});
  assert.equal(second.trail.step,1);
  const old={...first,trail:playMove(first.trail,'stop')};
  assert.equal(mergeProgress(second,first,old).trail.step,1);
  const last=loadProgress({trail:{...newTrail(),step:5}});
  const finished=mergeProgress(last,last,loadProgress({flags:{trail:true,trailMirror:true}}));
  assert.equal(finished.trail,undefined);
  assert.equal(mergeProgress(finished,first,old).trail,undefined);
  const mirror=mergeProgress(finished,finished,{...finished,trail:newTrail(true)});
  assert.equal(mirror.trail.mirror,true);
  assert.deepEqual(mergeProgress(mirror,first,second).trail,mirror.trail);
});
