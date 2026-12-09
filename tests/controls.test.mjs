import { test } from 'node:test';
import assert from 'node:assert';
import { TOUCH, stickSteer, knobAt, padArm, stickPedal, clampSlider, DRIVE_SLIDERS } from '../src/controls.js';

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
  assert.equal(padArm(0, 0), 'centre', 'the middle of the pad is gas');
  assert.equal(padArm(0, 0, { ...TOUCH, arms: { ...TOUCH.arms, centre: undefined } }), null);
  assert.equal(padArm(0, -r * 0.6), 'up');
  assert.equal(padArm(0, r * 0.6), 'down');
  assert.equal(padArm(-r * 0.6, r * 0.2), 'left');
  assert.equal(padArm(r * 0.6, -r * 0.2), 'right');
  assert.equal(TOUCH.arms.up, 'nitro');
  assert.equal(TOUCH.arms.down, 'brake');
});

test('stick pedal: up is gas, back is brake then reverse, middle is coast', () => {
  const R = TOUCH.stickR;
  assert.deepEqual(stickPedal(0, 0), { throttle: 0, brake: 0 });
  assert.equal(stickPedal(0, -R).throttle, 1);
  assert.equal(stickPedal(0, R).brake, 1);
  assert.equal(stickPedal(0, -R * 3).throttle, 1, 'held at full past the rim');
  const half = stickPedal(R * 0.5, -R * 0.5);
  assert.ok(half.throttle > 0 && half.throttle < 1 && half.brake === 0);
});

test('sliders clamp to their range and default on junk', () => {
  assert.equal(clampSlider('speed', 99), DRIVE_SLIDERS.speed.max);
  assert.equal(clampSlider('accel', 0), DRIVE_SLIDERS.accel.min);
  assert.equal(clampSlider('steer', 'x'), 1);
});

test('road assist straightens onto the street only with the stick near the middle', async () => {
  const { roadAssist, smoothSteer } = await import('../src/controls.js');
  assert.ok(roadAssist(0.2, 0, 20, 1) < 0, 'pulls a car turned 0.2 rad back toward 0');
  assert.ok(roadAssist(Math.PI / 2 - 0.2, 0, 20, 1) > 0, 'and onto the cross street');
  assert.equal(roadAssist(0.2, 0.8, 20, 1), 0.8, 'a real steer is left alone');
  assert.equal(roadAssist(0.2, 0, 20, 0), 0, 'off at zero');
  assert.equal(roadAssist(0.2, 0, -5, 1), 0, 'not when reversing');
  const into = smoothSteer(0, 1, 0.05, 1), back = smoothSteer(1, 0, 0.05, 1);
  assert.ok(into > 0 && into < 1 && 1 - back > into, 'eases in, snaps back to straight faster');
});
