import { test } from 'node:test';
import assert from 'node:assert/strict';
import { beginStroke, strokeProgress } from '../src/game/groom-stroke.js';

test('a short drag or straight scrubbing does not complete the circular stroke', () => {
  const state = beginStroke();
  for (const x of [.05,.4,-.4,.4,-.4]) assert.ok(strokeProgress(state,'etrille',x,0)<1);
});
test('a small complete circle works in either direction', () => {
  for (const direction of [-1,1]) {
    const state = beginStroke();
    let progress = 0;
    for (let i=1;i<=40;i++) {
      const angle = direction*i*Math.PI/20;
      progress = strokeProgress(state,'etrille',.25*Math.sin(angle),.25*(1-Math.cos(angle)));
    }
    assert.equal(progress,1);
  }
});
test('the straight gestures respect the orientation of the illustration', () => {
  for (const [tool,dir] of [['bouchon',1],['curepied',-1]]) {
    assert.equal(strokeProgress(beginStroke(),tool,-dir,0),0);
    assert.equal(strokeProgress(beginStroke(),tool,dir,0),1);
  }
  assert.equal(strokeProgress(beginStroke(),'douce',0,.6),1);
});
