import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createState, step } from '../src/logic.ts';
import { tuning } from '../src/tuning.ts';

const never = () => 0;

test('each accepted tap scores, and the goal ends the play', () => {
  let state = createState();
  for (let i = 0; i < tuning.goal; i += 1) {
    assert.equal(state.over, false);
    state = step(state, { pressed: true }, never);
  }
  assert.equal(state.score, tuning.goal * tuning.points);
  assert.equal(state.over, true);
});

test('no input and a finished play change nothing', () => {
  const idle = createState();
  assert.equal(step(idle, { pressed: false }, never), idle);
  const done = { taps: tuning.goal, score: tuning.goal * tuning.points, over: true };
  assert.equal(step(done, { pressed: true }, never), done);
});
