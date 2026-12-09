// Getaway sim: pure, no three.js, no DOM. Positions {x, z} in metres, heading 0 faces +z, PI/2 faces +x.
// All tuning lives in CFG; pass a copy to change it.

export const CFG = {
  city: { blocks: 8, block: 64, road: 18, seed: 7, jitter: 9, setback: [1.5, 4.5] }, // jitter: m each inner street moves off the even grid; setback: m a block's front sits back from the kerb, per side
  car: {
    racer: { accel: 19, maxSpeed: 62, reverse: 12, brake: 34, grip: 9, driftGrip: 2.2, steer: 0.62, wheelbase: 2.7, mass: 1300, nitro: 1.45 },
    civ: { accel: 7, maxSpeed: 15, reverse: 6, brake: 20, grip: 9, driftGrip: 3, steer: 0.55, wheelbase: 2.7, mass: 1500, nitro: 1 },
    cop: { accel: 17, maxSpeed: 56, reverse: 12, brake: 34, grip: 9, driftGrip: 2.4, steer: 0.6, wheelbase: 2.8, mass: 1600, nitro: 1.3 },
    drag: 0.35, // 1/s rolling and air loss when coasting
    radius: 1.15, // m: each of the two collision circles
    circleOffset: 1.05, // m: circles sit this far ahead of and behind centre
    wallBounce: 0.12, // share of the speed into a wall that bounces back
    wallKeep: 0.97, // share of the speed along a wall kept as the car scrapes it (it slides on, not stops)
    latGrip: 24, // m/s² of cornering pull the tyres give: the yaw rate is held to latGrip / speed
    maxYaw: 2.2, // rad/s: the fastest any car turns, however slow
    handbrakeYaw: 1.6, // the handbrake lets the car rotate this much harder (the drift)
    carBounce: 0.12, // share of the closing speed that bounces two cars apart (low: they shove, not ping off)
    hitSpin: 0.15, // yaw kick per unit of off-centre impulse
    hitSpinMax: 1.5, // rad/s: the most a bump spins a car (a PIT has its own spin)
  },
  spikes: { length: 9, depth: 1.2, life: 25, popSpeed: 0.45, popGrip: 0.55, max: 3, cooldown: 4 },
  nitro: { full: 4, regen: 0.18 }, // seconds of boost, regen per second
  pit: { minSpeed: 10, spin: 4.2, rearShare: 0.2 }, // a hit on the target's rear quarter spins it
  bust: { radius: 9, speed: 4, fill: 0.55, drain: 0.35 }, // meter 0..1 per second
  escape: { distance: 140, seconds: 8 }, // racer: no cop this close and no sight for this long
  copWin: { seconds: 180, lostDistance: 260, lostSeconds: 10 },
  roadblock: { ahead: 2, cars: 2, gap: 5.2, heat: 2 }, // nodes ahead of the racer; parked cops across the road
  heli: { heat: 3, radius: 22, height: 38, follow: 0.7, speed: 34 }, // spotlight: a racer inside it is seen
  traffic: { count: 16, lane: 4.2, reach: 7, look: 14, cruise: 0.7 }, // civilian cars: keep right, lane m off centre
};

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

export function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

/** City grid: blocks of buildings between roads. Roads run along x and z at multiples of (block + road). */
export function makeCity(cfg = CFG) {
  const { blocks, block, road, seed } = cfg.city;
  const pitch = block + road;
  const size = blocks * pitch + road;
  const half = size / 2;
  const r = rng(seed);
  const buildings = [];
  const roads = []; // centre lines
  // streets off the even grid: inner ones move up to `jitter` either way, so blocks run long and short
  const jitter = cfg.city.jitter ?? 0, [padMin, padMax] = cfg.city.setback ?? [1.5, 1.5];
  for (let i = 0; i <= blocks; i++) roads.push(-half + road / 2 + i * pitch + (i > 0 && i < blocks ? (r() * 2 - 1) * jitter : 0));
  const pad = () => padMin + r() * (padMax - padMin);
  for (let bx = 0; bx < blocks; bx++) {
    for (let bz = 0; bz < blocks; bz++) {
      const x0 = roads[bx] + road / 2, x1 = roads[bx + 1] - road / 2;
      const z0 = roads[bz] + road / 2, z1 = roads[bz + 1] - road / 2;
      // a block is a park now and then (open space to cut through)
      if (r() < 0.08) { buildings.push({ park: true, minX: x0, maxX: x1, minZ: z0, maxZ: z1, h: 0 }); continue; }
      const h = 14 + Math.pow(r(), 2.2) * 90 * (1 - Math.hypot(bx - blocks / 2, bz - blocks / 2) / blocks * 0.9);
      // each side sits back from the kerb its own amount, so the street edge wanders
      buildings.push({ minX: x0 + pad(), maxX: x1 - pad(), minZ: z0 + pad(), maxZ: z1 - pad(), h, hue: r(), yaw: (r() * 2 - 1) * 0.14 });
    }
  }
  return { size, half, pitch, roads, buildings, solid: buildings.filter((b) => !b.park) };
}

export function makeCar({ x = 0, z = 0, heading = 0, role = 'racer', ai = false } = {}) {
  return { x, z, heading, vx: 0, vz: 0, yaw: 0, steer: 0, role, ai, popped: false, nitro: CFG.nitro.full, boosting: false, spun: 0,
    input: { throttle: 0, brake: 0, steer: 0, handbrake: false, nitro: false }, spikesLeft: CFG.spikes.max, spikeCd: 0, stuck: 0, reverseT: 0 };
}

export const forwardOf = (h) => ({ x: Math.sin(h), z: Math.cos(h) });
export const rightOf = (h) => ({ x: Math.cos(h), z: -Math.sin(h) }); // heading turned clockwise seen from above (+steer)
export const speedOf = (c) => Math.hypot(c.vx, c.vz);
export const forwardSpeed = (c) => { const f = forwardOf(c.heading); return c.vx * f.x + c.vz * f.z; };

/** One car, dt seconds: engine, brakes, grip, steering. */
export function stepCar(c, dt, cfg = CFG) {
  const base = cfg.car[c.role];
  // the driver's sliders (player car only): multipliers on acceleration and top speed
  const k = c.tune ? { ...base, accel: base.accel * c.tune.accel, maxSpeed: base.maxSpeed * c.tune.speed } : base;
  const f = forwardOf(c.heading), rt = rightOf(c.heading);
  let fwd = c.vx * f.x + c.vz * f.z;
  let lat = c.vx * rt.x + c.vz * rt.z;
  const inp = c.input;
  c.boosting = inp.nitro && c.nitro > 0 && inp.throttle > 0;
  if (c.boosting) c.nitro = Math.max(0, c.nitro - dt); else c.nitro = Math.min(cfg.nitro.full, c.nitro + cfg.nitro.regen * dt);
  const top = k.maxSpeed * (c.popped ? cfg.spikes.popSpeed : 1) * (c.boosting ? k.nitro : 1);
  const acc = k.accel * (c.boosting ? 1.8 : 1);
  if (inp.throttle > 0) fwd += acc * inp.throttle * dt * (fwd < top ? 1 : 0);
  if (inp.brake > 0) {
    if (fwd > 0.5) fwd -= k.brake * inp.brake * dt;
    else fwd = Math.max(-k.reverse, fwd - k.accel * 0.6 * inp.brake * dt);
  }
  if (inp.throttle <= 0 && inp.brake <= 0) fwd -= fwd * cfg.car.drag * dt;
  if (fwd > top) fwd -= (fwd - top) * Math.min(1, 2 * dt);
  if (inp.handbrake) fwd -= Math.sign(fwd) * Math.min(Math.abs(fwd), 8 * dt);
  // grip: kills sideways slide; low under handbrake, a spin or popped tyres
  const grip = (inp.handbrake || c.spun > 0 ? k.driftGrip : k.grip) * (c.popped ? cfg.spikes.popGrip : 1);
  lat -= lat * Math.min(1, grip * dt);
  // steering: less lock at speed
  const lock = k.steer / (1 + Math.abs(fwd) / 28);
  c.steer += (clamp(inp.steer, -1, 1) * lock - c.steer) * Math.min(1, 10 * dt);
  // the tyres can only turn the car so hard: the yaw rate is held to what `latGrip` of sideways pull allows at this speed
  // (and to `maxYaw` when slow), so full lock at 200 km/h is a long sweep, not a spin; the handbrake lets it rotate more
  const hb = inp.handbrake ? cfg.car.handbrakeYaw : 1;
  const yawCap = Math.min(cfg.car.maxYaw, cfg.car.latGrip / Math.max(1, Math.abs(fwd))) * hb;
  const turn = clamp((fwd / k.wheelbase) * Math.tan(c.steer) * hb, -yawCap, yawCap);
  // free yaw (from a pit or a crash) decays; steering yaw added on top
  c.yaw -= c.yaw * Math.min(1, 1.6 * dt);
  if (c.spun > 0) c.spun = Math.max(0, c.spun - dt);
  c.heading = wrap(c.heading + (turn + c.yaw) * dt);
  const nf = forwardOf(c.heading), nr = rightOf(c.heading);
  // velocity keeps some of its old direction (that's the drift)
  c.vx = nf.x * fwd + nr.x * lat;
  c.vz = nf.z * fwd + nr.z * lat;
  c.x += c.vx * dt;
  c.z += c.vz * dt;
}

export function circlesOf(c, cfg = CFG) {
  const f = forwardOf(c.heading), o = cfg.car.circleOffset;
  return [{ x: c.x + f.x * o, z: c.z + f.z * o }, { x: c.x - f.x * o, z: c.z - f.z * o }];
}

/** Push a car out of buildings and the city edge; returns the hardest hit speed (for sparks and sound). */
export function collideWalls(c, city, cfg = CFG) {
  const R = cfg.car.radius;
  let hit = 0;
  for (const p of circlesOf(c, cfg)) {
    for (const b of nearBuildings(city, p.x, p.z)) {
      const qx = clamp(p.x, b.minX, b.maxX), qz = clamp(p.z, b.minZ, b.maxZ);
      let dx = p.x - qx, dz = p.z - qz;
      let d = Math.hypot(dx, dz);
      if (d >= R) continue;
      if (d < 1e-6) { dx = 0; dz = 1; d = 0; } else { dx /= d; dz /= d; }
      const push = R - d;
      c.x += dx * push; c.z += dz * push;
      const vn = c.vx * dx + c.vz * dz;
      if (vn < 0) {
        hit = Math.max(hit, -vn);
        c.vx -= (1 + cfg.car.wallBounce) * vn * dx;
        c.vz -= (1 + cfg.car.wallBounce) * vn * dz;
        c.vx *= cfg.car.wallKeep; c.vz *= cfg.car.wallKeep;
      }
    }
  }
  const lim = city.half - R - CFG.car.circleOffset;
  if (Math.abs(c.x) > lim) { c.x = Math.sign(c.x) * lim; hit = Math.max(hit, Math.abs(c.vx)); c.vx = -Math.sign(c.x) * Math.abs(c.vx) * cfg.car.wallBounce; }
  if (Math.abs(c.z) > lim) { c.z = Math.sign(c.z) * lim; hit = Math.max(hit, Math.abs(c.vz)); c.vz = -Math.sign(c.z) * Math.abs(c.vz) * cfg.car.wallBounce; }
  return hit;
}

function nearBuildings(city, x, z) {
  // the city is small (under 300 boxes); a cheap distance cull is enough
  const out = [];
  for (const b of city.solid) if (x > b.minX - 4 && x < b.maxX + 4 && z > b.minZ - 4 && z < b.maxZ + 4) out.push(b);
  return out;
}

/**
 * Car against car: circles pushed apart, an impulse at the contact point (so off-centre hits turn the car).
 * Returns { speed, pit } where pit names the car spun by a hit on its rear quarter.
 */
export function collideCars(a, b, cfg = CFG) {
  const R = cfg.car.radius;
  const ma = cfg.car[a.role].mass, mb = cfg.car[b.role].mass;
  let best = null;
  for (const pa of circlesOf(a, cfg)) for (const pb of circlesOf(b, cfg)) {
    const dx = pb.x - pa.x, dz = pb.z - pa.z, d = Math.hypot(dx, dz);
    if (d < 2 * R && (!best || d < best.d)) best = { d, nx: d > 1e-6 ? dx / d : 1, nz: d > 1e-6 ? dz / d : 0, px: (pa.x + pb.x) / 2, pz: (pa.z + pb.z) / 2 };
  }
  if (!best) return null;
  const { nx, nz } = best;
  const pen = 2 * R - best.d, ta = mb / (ma + mb), tb = ma / (ma + mb);
  a.x -= nx * pen * ta; a.z -= nz * pen * ta; b.x += nx * pen * tb; b.z += nz * pen * tb;
  const rvn = (b.vx - a.vx) * nx + (b.vz - a.vz) * nz;
  if (rvn >= 0) return { speed: 0, pit: null };
  const j = -(1 + cfg.car.carBounce) * rvn / (1 / ma + 1 / mb);
  a.vx -= (j / ma) * nx; a.vz -= (j / ma) * nz;
  b.vx += (j / mb) * nx; b.vz += (j / mb) * nz;
  // torque from an off-centre hit: r x J (2D), scaled to an arcade yaw kick
  const kick = (car, sign, m) => {
    const rx = best.px - car.x, rz = best.pz - car.z;
    const torque = (rz * nx - rx * nz) * sign * j / m;
    car.yaw += clamp(torque * cfg.car.hitSpin, -cfg.car.hitSpinMax, cfg.car.hitSpinMax);
  };
  kick(a, -1, ma); kick(b, 1, mb);
  let pit = null;
  for (const [hitter, target] of [[a, b], [b, a]]) {
    if (isPit(hitter, target, best.px, best.pz, cfg)) {
      pit = target;
      const side = Math.sign(sideOf(target, hitter.x, hitter.z)) || 1;
      target.yaw += -side * cfg.pit.spin; // nose turns away from the hitter's side... tail swings out
      target.spun = 1.4;
    }
  }
  return { speed: -rvn, pit };
}

/** Which side of the car a point is on: + right, - left (local x). */
export function sideOf(c, x, z) { const r = rightOf(c.heading); return (x - c.x) * r.x + (z - c.z) * r.z; }
export function aheadOf(c, x, z) { const f = forwardOf(c.heading); return (x - c.x) * f.x + (z - c.z) * f.z; }

/** A pit: the hitter's nose meets the target's rear quarter, from the side, both moving. */
export function isPit(hitter, target, px, pz, cfg = CFG) {
  if (speedOf(hitter) < cfg.pit.minSpeed) return false;
  if (aheadOf(hitter, px, pz) < 0.5) return false; // the hitter's front
  const along = aheadOf(target, px, pz);
  if (along > -cfg.pit.rearShare) return false; // behind the target's middle
  return Math.abs(sideOf(target, px, pz)) > 0.4; // on its quarter, not dead astern
}

/** A spike strip laid across the road behind a car. */
export function dropSpikes(c, cfg = CFG) {
  if (c.spikesLeft <= 0 || c.spikeCd > 0) return null;
  c.spikesLeft--; c.spikeCd = cfg.spikes.cooldown;
  const f = forwardOf(c.heading);
  return { x: c.x - f.x * 5, z: c.z - f.z * 5, heading: c.heading, life: cfg.spikes.life, owner: c.role };
}

export function onSpikes(c, s, cfg = CFG) {
  // strip lies across the dropper's heading: long along its right axis, thin along its forward axis
  const f = forwardOf(s.heading), r = rightOf(s.heading);
  const dx = c.x - s.x, dz = c.z - s.z;
  return Math.abs(dx * r.x + dz * r.z) < cfg.spikes.length / 2 && Math.abs(dx * f.x + dz * f.z) < cfg.spikes.depth + 1;
}

/** Line of sight between two points, blocked by any building. Slab test per box. */
export function sight(city, ax, az, bx, bz) {
  const dx = bx - ax, dz = bz - az;
  for (const b of city.solid) {
    let t0 = 0, t1 = 1, ok = true;
    for (const [p, d, lo, hi] of [[ax, dx, b.minX, b.maxX], [az, dz, b.minZ, b.maxZ]]) {
      if (Math.abs(d) < 1e-9) { if (p < lo || p > hi) { ok = false; break; } continue; }
      let u = (lo - p) / d, v = (hi - p) / d;
      if (u > v) [u, v] = [v, u];
      t0 = Math.max(t0, u); t1 = Math.min(t1, v);
      if (t0 > t1) { ok = false; break; }
    }
    if (ok) return false;
  }
  return true;
}

/** Nearest intersection index (i, j) of the road grid. */
export function nodeAt(city, x, z) {
  const near = (v) => { let bi = 0; city.roads.forEach((r, i) => { if (Math.abs(r - v) < Math.abs(city.roads[bi] - v)) bi = i; }); return bi; };
  return { i: near(x), j: near(z) };
}

/** Steer an AI car toward (tx, tz). Sets its input. Backs out when stuck against a wall. */
export function steerTo(c, tx, tz, dt, { throttle = 1, slowCorners = true } = {}) {
  const want = Math.atan2(tx - c.x, tz - c.z);
  const err = wrap(want - c.heading);
  const sp = speedOf(c);
  if (c.reverseT > 0) {
    c.reverseT -= dt;
    c.input = { throttle: 0, brake: 1, steer: -Math.sign(err) || 1, handbrake: false, nitro: false };
    return;
  }
  if (sp < 2 && c.input.throttle > 0) c.stuck += dt; else c.stuck = Math.max(0, c.stuck - dt);
  if (c.stuck > 1.2) { c.stuck = 0; c.reverseT = 1.1; }
  const sharp = Math.abs(err) > 1.0 && sp > 22 && slowCorners;
  c.input = { throttle: sharp ? 0.2 : throttle, brake: sharp ? 0.6 : 0, steer: clamp(err * 2.2, -1, 1), handbrake: Math.abs(err) > 1.3 && sp > 18, nitro: Math.abs(err) < 0.15 && sp > 20 };
}

/** Where a cop AI heads for: the target (led by its speed) if in sight, else the next grid node toward it. */
export function chaseTarget(city, cop, target) {
  const lead = Math.min(1.2, Math.hypot(target.x - cop.x, target.z - cop.z) / 40);
  const tx = target.x + target.vx * lead, tz = target.z + target.vz * lead;
  if (sight(city, cop.x, cop.z, target.x, target.z)) return { x: tx, z: tz };
  return routeNode(city, cop, target.x, target.z);
}

/** The next road intersection on a Manhattan route toward (x, z). */
export function routeNode(city, c, x, z) {
  const me = nodeAt(city, c.x, c.z), to = nodeAt(city, x, z);
  const R = city.roads;
  const atNode = Math.abs(c.x - R[me.i]) < 6 && Math.abs(c.z - R[me.j]) < 6;
  if (!atNode) {
    // on a road between two nodes: head for the end of this block that is nearer the goal
    const half = CFG.city.road / 2;
    const below = (v) => { let k = 0; while (k < R.length - 2 && R[k + 1] < v) k++; return k; };
    const cost = (nx, nz) => Math.abs(nx - x) + Math.abs(nz - z);
    let ends;
    if (Math.abs(c.x - R[me.i]) < half) { const k = below(c.z); ends = [{ x: R[me.i], z: R[k] }, { x: R[me.i], z: R[k + 1] }]; }
    else if (Math.abs(c.z - R[me.j]) < half) { const k = below(c.x); ends = [{ x: R[k], z: R[me.j] }, { x: R[k + 1], z: R[me.j] }]; }
    else return { x: R[me.i], z: R[me.j] };
    return cost(ends[0].x, ends[0].z) <= cost(ends[1].x, ends[1].z) ? ends[0] : ends[1];
  }
  const di = Math.sign(to.i - me.i), dj = Math.sign(to.j - me.j);
  if (di === 0 && dj === 0) return { x, z };
  // move along the axis the car already faces when it helps
  const f = forwardOf(c.heading);
  const preferX = Math.abs(f.x) > Math.abs(f.z);
  if ((preferX && di) || !dj) return { x: R[me.i + di], z: R[me.j] };
  return { x: R[me.i], z: R[me.j + dj] };
}

/** Racer AI: pick the next intersection, away from the nearest cop, never straight back. */
export function fleeNode(city, c, cops, r) {
  const me = nodeAt(city, c.x, c.z), R = city.roads, n = R.length;
  const f = forwardOf(c.heading);
  let best = null, bestScore = -Infinity;
  for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const i = me.i + di, j = me.j + dj;
    if (i < 0 || j < 0 || i >= n || j >= n) continue;
    const back = di * f.x + dj * f.z < -0.5;
    let score = r() * 30 - (back ? 200 : 0);
    for (const cop of cops) score += Math.min(300, Math.hypot(R[i] - cop.x, R[j] - cop.z)) * 0.5 - Math.min(300, Math.hypot(R[me.i] - cop.x, R[me.j] - cop.z)) * 0.5;
    if (score > bestScore) { bestScore = score; best = { x: R[i], z: R[j] }; }
  }
  return best;
}

/** Bust meter and escape timers. Returns 'busted', 'escaped' or null. */
export function judge(state, dt, city, cfg = CFG) {
  const racer = state.racer;
  let near = Infinity, seen = false;
  for (const cop of state.cops) {
    const d = Math.hypot(cop.x - racer.x, cop.z - racer.z);
    near = Math.min(near, d);
    if (d < cfg.escape.distance && sight(city, cop.x, cop.z, racer.x, racer.z)) seen = true;
  }
  if (state.heli && Math.hypot(state.heli.x - racer.x, state.heli.z - racer.z) < cfg.heli.radius) seen = true;
  const pinned = near < cfg.bust.radius && speedOf(racer) < cfg.bust.speed;
  state.bust = clamp(state.bust + (pinned ? cfg.bust.fill : -cfg.bust.drain) * dt, 0, 1);
  if (state.bust >= 1) return 'busted';
  const lostFor = state.player === 'racer' ? cfg.escape.seconds : cfg.copWin.lostSeconds;
  const lost = state.player === 'racer' ? !seen : near > cfg.copWin.lostDistance;
  state.lost = lost ? state.lost + dt : 0;
  state.escape = clamp(state.lost / lostFor, 0, 1);
  if (state.lost >= lostFor) return 'escaped';
  if (state.player === 'cop' && state.time >= cfg.copWin.seconds) return 'escaped';
  return null;
}

/** Civilian traffic: a car on the grid heads node to node, keeping right, turning at random, slowing for cars ahead. */
export function makeTraffic(city, r, cfg = CFG) {
  const R = city.roads, n = R.length, out = [];
  for (let k = 0; k < cfg.traffic.count; k++) {
    const i = Math.floor(r() * n), j = Math.floor(r() * n), alongX = r() < 0.5;
    const dir = r() < 0.5 ? 1 : -1;
    const c = makeCar({ x: R[i], z: R[j], heading: alongX ? (dir > 0 ? Math.PI / 2 : -Math.PI / 2) : (dir > 0 ? 0 : Math.PI), role: 'civ', ai: true });
    const f = forwardOf(c.heading), rt = rightOf(c.heading);
    c.x += f.x * 20 - rt.x * cfg.traffic.lane; c.z += f.z * 20 - rt.z * cfg.traffic.lane; // the screen's right is the sim's -right (camera looks down +z)
    c.node = { i: Math.max(0, Math.min(n - 1, i + (alongX ? dir : 0))), j: Math.max(0, Math.min(n - 1, j + (alongX ? 0 : dir))) };
    if (c.node.i === i && c.node.j === j) c.node = { i: alongX ? i - dir : i, j: alongX ? j : j - dir };
    c.from = { i, j };
    out.push(c);
  }
  return out;
}

export function trafficStep(city, c, others, dt, r, cfg = CFG) {
  const R = city.roads, n = R.length;
  const goal = () => {
    const dx = Math.sign(c.node.i - c.from.i), dz = Math.sign(c.node.j - c.from.j);
    // keep right: offset to the right of the travel direction
    return { x: R[c.node.i] - dz * cfg.traffic.lane, z: R[c.node.j] + dx * cfg.traffic.lane };
  };
  let g = goal();
  if (Math.hypot(g.x - c.x, g.z - c.z) < cfg.traffic.reach) {
    const di = c.node.i - c.from.i, dj = c.node.j - c.from.j;
    const opts = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => !(a === -Math.sign(di) && b === -Math.sign(dj)) &&
      c.node.i + a >= 0 && c.node.i + a < n && c.node.j + b >= 0 && c.node.j + b < n);
    const [a, b] = opts[Math.floor(r() * opts.length)] || [-Math.sign(di), -Math.sign(dj)];
    c.from = c.node; c.node = { i: c.node.i + a, j: c.node.j + b };
    g = goal();
  }
  // slow for anything ahead in the lane
  let block = false;
  for (const o of others) {
    if (o === c) continue;
    const ahead = aheadOf(c, o.x, o.z);
    if (ahead > 0 && ahead < cfg.traffic.look && Math.abs(sideOf(c, o.x, o.z)) < 2.2) { block = true; break; }
  }
  c.blockT = block ? (c.blockT || 0) + dt : 0;
  if (c.blockT > 3) { c.blockT = 0; c.reverseT = 1.2; } // stuck nose to nose: back off and go round
  steerTo(c, g.x, g.z, dt, { throttle: block ? 0 : cfg.traffic.cruise });
  c.input.nitro = false; c.input.handbrake = false;
  if (block && c.reverseT <= 0) c.input.brake = 0.6;
}

/** A roadblock: parked cop cars across the road `ahead` intersections in front of the racer. Returns car states. */
export function makeRoadblock(city, racer, cfg = CFG) {
  const R = city.roads, n = R.length, me = nodeAt(city, racer.x, racer.z), f = forwardOf(racer.heading);
  const alongX = Math.abs(f.x) > Math.abs(f.z);
  const step = alongX ? Math.sign(f.x) : Math.sign(f.z);
  const k = cfg.roadblock.ahead;
  const i = alongX ? Math.max(0, Math.min(n - 1, me.i + step * k)) : me.i;
  const j = alongX ? me.j : Math.max(0, Math.min(n - 1, me.j + step * k));
  if (i === me.i && j === me.j) return [];
  const out = [];
  for (let c = 0; c < cfg.roadblock.cars; c++) {
    const off = (c - (cfg.roadblock.cars - 1) / 2) * cfg.roadblock.gap;
    // across the road: side by side along the road's width, nose pointing across it
    const x = R[i] + (alongX ? 0 : off), z = R[j] + (alongX ? off : 0);
    const car = makeCar({ x, z, heading: alongX ? 0 : Math.PI / 2, role: 'cop', ai: false });
    car.parked = true; out.push(car);
  }
  return out;
}

/** The helicopter: drifts toward the racer at its own top speed, so a fast racer can outrun the light. */
export function stepHeli(heli, racer, dt, cfg = CFG) {
  const dx = racer.x - heli.x, dz = racer.z - heli.z, d = Math.hypot(dx, dz);
  const move = Math.min(d, cfg.heli.speed * dt);
  if (d > 1e-6) { heli.x += (dx / d) * move; heli.z += (dz / d) * move; }
}
