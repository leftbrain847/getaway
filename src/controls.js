// Touch controls, the football game's way: a glass stick steers (bottom right), a d-pad does the rest (bottom left).
// Pure: no DOM. Offsets are px from the control's centre, y down.
export const TOUCH = {
  stickR: 58, // px: knob travel radius
  dead: 0.12, // share of the radius that does nothing
  curve: 1.35, // >1 softens small steers for precision at speed
  gasDead: 0.18, // share of the radius up or back before the pedal moves
  padR: 62, // px: d-pad radius
  padDead: 0.36, // share of the pad radius that is the centre button (gas)
  arms: { up: 'nitro', down: 'brake', left: 'drift', right: 'act', centre: 'gas' },
};

/** Steer -1..1 from the knob's offset (x only; up and down do nothing). */
export function stickSteer(dx, dy, cfg = TOUCH) {
  const share = Math.max(-1, Math.min(1, dx / cfg.stickR));
  const mag = Math.abs(share);
  if (mag <= cfg.dead) return 0;
  return Math.sign(share) * Math.pow((mag - cfg.dead) / (1 - cfg.dead), cfg.curve);
}

/** The knob's drawn spot: the finger's offset held inside the stick's radius. */
export function knobAt(dx, dy, cfg = TOUCH) {
  const d = Math.hypot(dx, dy);
  return d <= cfg.stickR ? { x: dx, y: dy } : { x: (dx / d) * cfg.stickR, y: (dy / d) * cfg.stickR };
}

/** Which d-pad arm a finger at (dx, dy) presses, or null in the middle. */
export function padArm(dx, dy, cfg = TOUCH) {
  if (Math.hypot(dx, dy) < cfg.padR * cfg.padDead) return cfg.arms.centre ? 'centre' : null;
  const dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
  return cfg.arms[dir] ? dir : null;
}

/** The stick's pedal: up is gas (0..1), back is brake then reverse (0..1), from the knob's offset (y down). */
export function stickPedal(dx, dy, cfg = TOUCH) {
  const share = Math.max(-1, Math.min(1, -dy / cfg.stickR)); // up = +
  const mag = Math.abs(share);
  if (mag <= cfg.gasDead) return { throttle: 0, brake: 0 };
  const v = (mag - cfg.gasDead) / (1 - cfg.gasDead);
  return share > 0 ? { throttle: v, brake: 0 } : { throttle: 0, brake: v };
}

/** Driver settings: sliders as multipliers on the car (1 = as tuned). */
export const DRIVE_SLIDERS = {
  accel: { label: 'Acceleration', min: 0.5, max: 1.8, step: 0.05, def: 1 },
  speed: { label: 'Top speed', min: 0.6, max: 1.5, step: 0.05, def: 1 },
  steer: { label: 'Steering sensitivity', min: 0.4, max: 1.8, step: 0.05, def: 1 },
  assist: { label: 'Road assist', min: 0, max: 1, step: 0.05, def: 0.6 },
  response: { label: 'Steering response', min: 0.3, max: 2, step: 0.05, def: 0.7 },
};
export function clampSlider(key, v) { const d = DRIVE_SLIDERS[key]; const n = Number(v); return Number.isFinite(n) ? Math.min(d.max, Math.max(d.min, n)) : d.def; }

/** Road assist: with the stick near the middle and the car rolling forward, steer gently onto the nearest street axis (sim steer units). */
export const ASSIST = { centre: 0.15, minSpeed: 3, gain: 2.2 };
export function roadAssist(heading, steer, fwdSpeed, strength, cfg = ASSIST) {
  if (strength <= 0 || Math.abs(steer) > cfg.centre || fwdSpeed < cfg.minSpeed) return steer;
  const q = Math.PI / 2, target = Math.round(heading / q) * q;
  let d = target - heading; d = Math.atan2(Math.sin(d), Math.cos(d));
  return Math.max(-1, Math.min(1, steer + d * cfg.gain * strength));
}

/** Steady steering: the wheel follows the stick at `response` × 6/s turning in, and twice that coming back to straight. */
export function smoothSteer(prev, target, dt, response) {
  const back = Math.abs(target) < Math.abs(prev) || (prev !== 0 && Math.sign(target) !== Math.sign(prev));
  const rate = 6 * response * (back ? 2 : 1);
  return prev + (target - prev) * Math.min(1, rate * dt);
}
