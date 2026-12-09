import { test } from 'node:test';
import assert from 'node:assert';
import { CFG, makeCity, makeCar, stepCar, collideWalls, collideCars, dropSpikes, onSpikes, judge, sight, speedOf, fleeNode, rng } from '../src/sim.js';

const city = makeCity();
const road = city.roads[2];

test('a car on gas accelerates down the road and tops out', () => {
  const c = makeCar({ x: road, z: road });
  c.input.throttle = 1;
  for (let i = 0; i < 120 * 10; i++) stepCar(c, 1 / 120);
  assert.ok(speedOf(c) > CFG.car.racer.maxSpeed * 0.9 && speedOf(c) < CFG.car.racer.maxSpeed * 1.05);
});

test('buildings are solid', () => {
  const b = city.solid[0];
  const c = makeCar({ x: (b.minX + b.maxX) / 2, z: b.minZ - 1.5, heading: 0 });
  c.vz = 30;
  for (let i = 0; i < 120; i++) { stepCar(c, 1 / 120); collideWalls(c, city); }
  assert.ok(c.z < b.minZ, 'stayed out of the building');
});

test('spike strip pops a racer that drives over it, and only the other side', () => {
  const cop = makeCar({ x: road, z: road, heading: 0, role: 'cop' });
  const s = dropSpikes(cop);
  assert.ok(s && cop.spikesLeft === CFG.spikes.max - 1);
  assert.equal(dropSpikes(cop), null, 'cooldown holds the next strip');
  const racer = makeCar({ x: s.x, z: s.z });
  assert.ok(onSpikes(racer, s));
  racer.popped = true; racer.input.throttle = 1;
  for (let i = 0; i < 120 * 10; i++) stepCar(racer, 1 / 120);
  assert.ok(speedOf(racer) < CFG.car.racer.maxSpeed * CFG.spikes.popSpeed * 1.05);
});

test('a nose into the rear quarter is a PIT and spins the target', () => {
  const racer = makeCar({ x: road, z: road, heading: 0 });
  racer.vz = 30;
  const cop = makeCar({ x: road + 1.9, z: road - 1.9, heading: -0.35, role: 'cop' });
  cop.vx = -6; cop.vz = 34;
  const r = collideCars(cop, racer);
  assert.ok(r && r.pit === racer, 'racer was pitted');
  assert.ok(Math.abs(racer.yaw) > 2 && racer.spun > 0);
});

test('a pinned, stopped racer gets busted; a hidden one escapes', () => {
  const racer = makeCar({ x: road, z: road });
  const cop = makeCar({ x: road + 4, z: road, role: 'cop' });
  const st = { player: 'racer', racer, cops: [cop], bust: 0, lost: 0, escape: 0, time: 0 };
  let v = null;
  for (let i = 0; i < 600 && !v; i++) v = judge(st, 1 / 60, city);
  assert.equal(v, 'busted');
  const far = { player: 'racer', racer, cops: [makeCar({ x: -road, z: -road, role: 'cop' })], bust: 0, lost: 0, escape: 0, time: 0 };
  far.cops[0].x = city.roads[city.roads.length - 1]; far.cops[0].z = city.roads[city.roads.length - 1];
  v = null;
  for (let i = 0; i < 60 * 20 && !v; i++) v = judge(far, 1 / 60, city);
  assert.equal(v, 'escaped');
});

test('sight is blocked by a building and clear along a road', () => {
  const b = city.solid[0];
  assert.equal(sight(city, (b.minX + b.maxX) / 2, b.minZ - 5, (b.minX + b.maxX) / 2, b.maxZ + 5), false);
  assert.equal(sight(city, road, city.roads[0], road, city.roads[city.roads.length - 1]), true);
});

test('racer AI heads for an intersection away from the cop', () => {
  const R = city.roads, racer = makeCar({ x: R[3], z: R[3], heading: 0 });
  const n = fleeNode(city, racer, [makeCar({ x: R[3], z: R[1], role: 'cop' })], rng(1));
  assert.ok(n.z >= R[3], 'not back toward the cop');
});

test('an AI cop finds a racer hidden around corners', async () => {
  const { chaseTarget, steerTo } = await import('../src/sim.js');
  const R = city.roads;
  const cop = makeCar({ x: R[1], z: R[1], heading: 0, role: 'cop', ai: true });
  const racer = makeCar({ x: R[7], z: R[7] });
  const start = Math.hypot(cop.x - racer.x, cop.z - racer.z);
  let best = start;
  for (let i = 0; i < 120 * 40; i++) {
    const t = chaseTarget(city, cop, racer);
    steerTo(cop, t.x, t.z, 1 / 120);
    stepCar(cop, 1 / 120); collideWalls(cop, city);
    best = Math.min(best, Math.hypot(cop.x - racer.x, cop.z - racer.z));
  }
  assert.ok(best < 15, `cop got within ${best.toFixed(1)} m (from ${start.toFixed(0)})`);
});

test('traffic drives the grid, keeps moving and stays on the roads', async () => {
  const { makeTraffic, trafficStep } = await import('../src/sim.js');
  const r = rng(9), cars = makeTraffic(city, r);
  assert.equal(cars.length, CFG.traffic.count);
  const start = cars.map((c) => ({ x: c.x, z: c.z }));
  const odo = cars.map(() => 0);
  for (let t = 0; t < 120 * 30; t++) for (const [k, c] of cars.entries()) {
    const x = c.x, z = c.z;
    trafficStep(city, c, cars, 1 / 120, r); stepCar(c, 1 / 120); collideWalls(c, city);
    odo[k] += Math.hypot(c.x - x, c.z - z);
  }
  const moving = odo.filter((d) => d > 150).length;
  assert.ok(moving >= CFG.traffic.count * 0.75, `${moving} of ${cars.length} drove 150 m+`);
  for (const c of cars) assert.ok(Number.isFinite(c.x) && Math.abs(c.x) < city.half && Math.abs(c.z) < city.half);
  assert.ok(start.length);
});

test('roadblock: parked cops across the road ahead of the racer', async () => {
  const { makeRoadblock, nodeAt } = await import('../src/sim.js');
  const R = city.roads, racer = makeCar({ x: R[2], z: R[2] + 10, heading: 0 });
  const rb = makeRoadblock(city, racer);
  assert.equal(rb.length, CFG.roadblock.cars);
  for (const c of rb) { assert.ok(c.parked && c.role === 'cop'); assert.ok(c.z > racer.z + 50, 'ahead'); assert.ok(Math.abs(c.x - R[2]) < CFG.city.road / 2); }
  assert.ok(Math.abs(rb[0].x - rb[1].x) > 4, 'side by side across the road');
  // at the city edge, facing out: none
  const edge = makeCar({ x: R[2], z: R[R.length - 1], heading: 0 });
  assert.equal(makeRoadblock(city, edge).length, 0);
  assert.ok(nodeAt);
});

test('helicopter: a racer in the spotlight cannot escape; outrunning it works', async () => {
  const { stepHeli } = await import('../src/sim.js');
  const R = city.roads;
  const racer = makeCar({ x: R[1], z: R[1] });
  const far = makeCar({ x: R[R.length - 1], z: R[R.length - 1], role: 'cop' });
  const st = { player: 'racer', racer, cops: [far], heli: { x: racer.x, z: racer.z }, bust: 0, lost: 0, escape: 0, time: 0 };
  let v = null;
  for (let i = 0; i < 60 * 20 && !v; i++) v = judge(st, 1 / 60, city);
  assert.equal(v, null, 'held in the light');
  st.heli = { x: racer.x + 500, z: racer.z };
  for (let i = 0; i < 60 * 20 && !v; i++) v = judge(st, 1 / 60, city);
  assert.equal(v, 'escaped');
  const h = { x: 0, z: 0 }; stepHeli(h, { x: 1000, z: 0 }, 1);
  assert.ok(Math.abs(h.x - CFG.heli.speed) < 1e-9, 'moves at its own top speed');
});

test('driver sliders: a higher top speed and acceleration really change the car', () => {
  const run = (tune) => { const c = makeCar({ x: 0, z: 0 }); c.tune = tune; c.input.throttle = 1; for (let i = 0; i < 120 * 3; i++) stepCar(c, 1 / 120); const v3 = speedOf(c); for (let i = 0; i < 120 * 12; i++) stepCar(c, 1 / 120); return [v3, speedOf(c)]; };
  const [a1, top1] = run(null), [a2, top2] = run({ accel: 1.5, speed: 1.3 });
  assert.ok(a2 > a1 * 1.3, 'faster off the line');
  assert.ok(top2 > top1 * 1.2, 'higher top speed');
});

test('the grid is not perfect: uneven blocks, but every street stays clear and wide enough', () => {
  const city = makeCity();
  const gaps = city.roads.slice(1).map((r, i) => r - city.roads[i]);
  assert.ok(Math.max(...gaps) - Math.min(...gaps) > 8, 'blocks differ in length');
  for (let seed = 1; seed <= 60; seed++) { const c = makeCity({ ...CFG, city: { ...CFG.city, seed } }); for (const b of c.solid) {
    assert.ok(b.maxX - b.minX > 30 && b.maxZ - b.minZ > 30, 'every block holds a building');
    for (const r of c.roads) {
      const half = CFG.city.road / 2;
      assert.ok(b.maxX <= r - half || b.minX >= r + half, 'no building on an x street');
      assert.ok(b.maxZ <= r - half || b.minZ >= r + half, 'no building on a z street');
    }
  } }
});

test('steering is held by the tyres: faster means a wider turn, never a spin', () => {
  const yaw = (v) => { const c = makeCar({}); c.vz = v; c.input.steer = 1; c.input.throttle = 1; for (let i = 0; i < 60; i++) stepCar(c, 1 / 120); return Math.abs(c.heading) / 0.5; };
  const slow = yaw(10), fast = yaw(55);
  assert.ok(fast < slow, 'turns slower at speed');
  assert.ok(fast <= CFG.car.latGrip / 50 + 0.05, 'held to the tyres\' pull at speed');
  assert.ok(slow > 1, 'still turns a city corner when slow');
});

test('a glancing wall hit scrapes along it and keeps most of the speed', () => {
  const city = makeCity(), b = city.solid[0];
  const c = makeCar({ x: b.minX - CFG.car.radius + 0.3, z: (b.minZ + b.maxZ) / 2, heading: 0 });
  c.vz = 30; c.vx = 3; // running along the wall, drifting into it
  collideWalls(c, city);
  assert.ok(c.vz > 28, 'speed along the wall kept');
  assert.ok(c.vx <= 0.5, 'no longer heading into the wall');
});

test('a bump shoves rather than bounces: two cars meeting head on mostly lose their closing speed', () => {
  const a = makeCar({ x: 0, z: 0, role: 'cop' }), b = makeCar({ x: 0, z: 4.0, heading: Math.PI, role: 'cop' });
  a.vz = 10; b.vz = -10;
  collideCars(a, b);
  assert.ok(Math.abs(a.vz) < 3 && Math.abs(b.vz) < 3, `rebound ${a.vz.toFixed(2)}, ${b.vz.toFixed(2)}`);
});
