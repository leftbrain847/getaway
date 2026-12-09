import { test } from 'node:test';
import assert from 'node:assert';
import { TOUCH, stickSteer, knobAt, padArm } from '../src/controls.js';

test('stick: dead zone, full lock at the rim, sides right', () => {
  assert.equal(stickSteer(TOUCH.stickR * 0.05, 0), 0);
  assert.equal(stickSteer(TOUCH.stickR * 3, 40), 1);
  assert.equal(stickSteer(-TOUCH.stickR, 0), -1);
  const half = stickSteer(TOUCH.stickR * 0.5, 0);
  assert.ok(half > 0 && half < 0.5, 'small pushes are gentle');
});

test('stick: the knob stays inside the ring', () => {
  const k = knobAt(300, 400);
  assert.ok(Math.abs(Math.hypot(k.x, k.y) - TOUCH.stickR) < 1e-9);
  assert.deepEqual(knobAt(3, 4), { x: 3, y: 4 });
});

test('d-pad: four arms, nothing in the middle', () => {
  const r = TOUCH.padR;
  assert.equal(padArm(0, 0), null);
  assert.equal(padArm(0, -r * 0.6), 'up');
  assert.equal(padArm(0, r * 0.6), 'down');
  assert.equal(padArm(-r * 0.6, r * 0.2), 'left');
  assert.equal(padArm(r * 0.6, -r * 0.2), 'right');
  assert.equal(TOUCH.arms.up, 'nitro');
  assert.equal(TOUCH.arms.down, 'brake');
});
