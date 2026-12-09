// Touch controls, the football game's way: a glass stick steers (bottom right), a d-pad does the rest (bottom left).
// Pure: no DOM. Offsets are px from the control's centre, y down.
export const TOUCH = {
  stickR: 58, // px: knob travel radius
  dead: 0.12, // share of the radius that does nothing
  curve: 1.35, // >1 softens small steers for precision at speed
  padR: 62, // px: d-pad radius
  padDead: 0.2, // share of the pad radius that picks no arm
  arms: { up: 'nitro', down: 'brake', left: 'drift', right: 'act' },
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
  if (Math.hypot(dx, dy) < cfg.padR * cfg.padDead) return null;
  const dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
  return cfg.arms[dir] ? dir : null;
}
