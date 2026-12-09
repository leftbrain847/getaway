// Decor, hobbies, kids and build openings. Centred frame, front +z, metres.
import { bodyMat, metalMat, leafShape, seq, OAK, WALNUT, BLACK, BRASS, WOODS, LEAF, LEAF_DARK, darken, lighten } from './common.js';

const back = (k) => -k.D / 2 + k.cfg.wallGap;

/** A leaf on a stem: base at (x, y, z), heading ry (radians), tilt from vertical, curled a little. */
function leaf(k, mat, len, wid, x, y, z, heading, tilt, o = {}) {
  const geo = new k.THREE.ShapeGeometry(leafShape(k, len, wid, o.notches || 0), o.curve ?? Math.max(4, k.q.curve / 2));
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const v = p.getY(i) / len, u = p.getX(i) / wid; p.setZ(i, (o.droop ?? 0.25) * len * v * v - Math.abs(u) * wid * 0.25); }
  geo.computeVertexNormals();
  k.add(geo, mat, { x, y, z, rx: tilt, ry: heading, order: 'YXZ' });
}

function pot(k, c, r, h, x = 0, z = 0) {
  const m = k.m('ceramic', c);
  k.lathe(m, [[0, 0], [r * 0.78, 0], [r * 0.8, 0.01], [r, h * 0.9], [r * 1.04, h], [r * 0.92, h], [0, h * 0.95]], x, 0, z);
  k.cyl(k.m('soil', '#3b2a1e'), r * 0.9, 0.01, x, h * 0.93, z);
  return h;
}

function books(k, x0, x1, y, z, depth, maxH, rnd) {
  const cols = ['#a14d3a', '#2f5d62', '#c9a86a', '#3b4250', '#e6e1d8', '#5e7158', '#7d8fa3', '#4a3f5c'];
  let x = x0;
  while (x < x1 - 0.03) {
    if (rnd() < 0.07) { x += 0.06 + rnd() * 0.08; continue; }
    const w = 0.02 + rnd() * 0.025, h = maxH * (0.7 + rnd() * 0.3), d = depth * (0.75 + rnd() * 0.25);
    if (x + w > x1) break;
    const lean = rnd() < 0.06 ? 0.25 : 0;
    k.box(k.m('matte', cols[(rnd() * cols.length) | 0]), w, h, d, x + w / 2, y, z, { r: 0.002, rz: lean });
    x += w + 0.002;
  }
}

function frameWindow(k, c, { width, height, sill, panes = 2, door = false, glassDoor = false, double = false, kind }) {
  // origin at the opening's centre on the wall's centre line
  k.origin = [0, 0, 0];
  const wt = k.cfg.openingWall, frame = bodyMat(k, c), trim = k.m('paint', '#f4f1ea'), glass = k.m('glass', '#cfe6ee');
  const ft = 0.06, y0 = sill, y1 = sill + height;
  // jambs and head (lining) and casings on both faces
  for (const sx of [-1, 1]) k.box(trim, 0.03, height, wt + 0.01, sx * (width / 2 + 0.015), y0, 0, { r: 0.003 });
  k.box(trim, width + 0.06, 0.03, wt + 0.01, 0, y1, 0, { r: 0.003 });
  for (const sz of [-1, 1]) {
    for (const sx of [-1, 1]) k.box(trim, 0.07, height + 0.07, 0.02, sx * (width / 2 + 0.065), y0 - (door ? 0 : 0.035), sz * (wt / 2 + 0.01), { r: 0.006 });
    k.box(trim, width + 0.2, 0.07, 0.02, 0, y1, sz * (wt / 2 + 0.01), { r: 0.006 });
  }
  if (!door) {
    k.box(trim, width + 0.12, 0.03, wt + 0.08, 0, y0 - 0.03, 0.03, { r: 0.006 });
    const pw = width / panes;
    for (let i = 0; i < panes; i++) {
      const x = -width / 2 + pw * (i + 0.5);
      for (const sx of [-1, 1]) k.box(frame, ft, height, 0.05, x + sx * (pw / 2 - ft / 2), y0, 0, { r: 0.004 });
      for (const yy of [y0, y1 - ft]) k.box(frame, pw, ft, 0.05, x, yy, 0, { r: 0.004 });
      k.box(glass, pw - ft * 2, height - ft * 2, 0.006, x, y0 + ft, 0, { r: 0 });
      if (kind === 'tall' || kind === 'basic') k.box(frame, pw - ft * 2, 0.025, 0.035, x, y0 + height * 0.55, 0, { r: 0.004 });
      if (kind === 'tall') k.box(frame, 0.025, height - ft * 2, 0.035, x, y0 + ft, 0, { r: 0.004 });
    }
    return;
  }
  const leaves = double ? 2 : 1, lw = width / leaves;
  const handle = k.m('brass', '#d9bf86');
  for (let i = 0; i < leaves; i++) {
    const x = -width / 2 + lw * (i + 0.5), name = 'leaf';
    const lh = height - 0.005;
    if (glassDoor || double) {
      for (const sx of [-1, 1]) k.box(frame, 0.09, lh, 0.045, x + sx * (lw / 2 - 0.045), 0, 0, { r: 0.006, name });
      k.box(frame, lw, 0.09, 0.045, x, lh - 0.09, 0, { r: 0.006, name });
      k.box(frame, lw, 0.2, 0.045, x, 0, 0, { r: 0.006, name });
      k.box(glass, lw - 0.18, lh - 0.29, 0.008, x, 0.2, 0, { r: 0, name });
      if (double) {
        for (let j = 1; j < 4; j++) k.box(frame, lw - 0.18, 0.02, 0.03, x, 0.2 + j * (lh - 0.29) / 4, 0, { r: 0.004, name });
        k.box(frame, 0.02, lh - 0.29, 0.03, x, 0.2, 0, { r: 0.004, name });
      }
    } else {
      k.box(frame, lw - 0.006, lh, 0.042, x, 0, 0, { r: 0.006, name });
      // five raised panels on both faces
      for (let j = 0; j < 5; j++) for (const sz of [-1, 1]) k.box(frame, lw - 0.2, (lh - 0.3) / 5 - 0.06, 0.008, x, 0.15 + j * (lh - 0.3) / 5 + 0.03, sz * 0.022, { r: 0.004, name });
    }
    const hx = x + (i === 0 ? 1 : -1) * (lw / 2 - 0.08);
    for (const sz of [-1, 1]) {
      k.cyl(handle, 0.03, 0.01, hx, 1.0, sz * 0.026, { rx: Math.PI / 2, cy: true, name });
      k.sphere(handle, 0.028, hx, 1.0, sz * 0.06, { name });
      k.cyl(handle, 0.01, 0.035, hx, 1.0, sz * 0.04, { rx: Math.PI / 2, cy: true, name });
    }
  }
  k.box(k.m('wood', OAK), width, 0.015, wt + 0.04, 0, 0, 0, { r: 0.004 });
}

export const DECOR = {
  plant_small(k, it, c) {
    const z0 = -0.15, h = pot(k, c, 0.065, 0.08, 0, z0), m = k.m('leaf', '#7fa77a'), m2 = k.m('leaf', '#5f8f63');
    for (let ring = 0; ring < 3; ring++) for (let i = 0; i < 7; i++) {
      const a = i / 7 * Math.PI * 2 + ring * 0.45;
      k.sphere(ring === 2 ? m2 : m, 0.028 - ring * 0.005, Math.sin(a) * (0.045 - ring * 0.015), h + 0.02 + ring * 0.018, z0 + Math.cos(a) * (0.045 - ring * 0.015), { sx: 0.55, sy: 0.4, sz: 1.3, rx: 0.9 - ring * 0.35, ry: a, order: 'YXZ', seg: 8 });
    }
  },
  plant_floor(k, it, c) {
    const h = pot(k, c, 0.2, 0.36), stem = k.m('leaf', '#4f7a3f'), m = k.m('leaf', LEAF), r = seq(5);
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4, tilt = 0.4 + r() * 0.45, sl = 0.22 + r() * 0.18;
      const ex = Math.sin(a) * Math.sin(tilt) * sl, ey = h + Math.cos(tilt) * sl + 0.1, ez = Math.cos(a) * Math.sin(tilt) * sl;
      k.tube(stem, [[0, h, 0], [ex * 0.4, h + (ey - h) * 0.6, ez * 0.4], [ex, ey, ez]], 0.008, { radial: 5 });
      leaf(k, m, 0.3 + r() * 0.1, 0.26, ex, ey, ez, a, tilt + 0.35, { notches: 2, droop: 0.35 });
    }
  },
  plant_tall(k, it, c) {
    const h = pot(k, c, 0.19, 0.4), trunk = k.m('wood', '#6b5139'), m = k.m('leaf', LEAF_DARK), m2 = k.m('leaf', '#3f7a45'), r = seq(9);
    k.tube(trunk, [[0, h, 0], [0.02, h + 0.5, 0.01], [-0.02, h + 0.9, 0], [0.01, 1.45, 0]], 0.022, { radial: 6 });
    for (let i = 0; i < 26; i++) {
      const t = i / 26, y = h + 0.45 + t * 0.95 + r() * 0.05, a = i * 2.39, tilt = 0.6 + r() * 0.7 - t * 0.3;
      leaf(k, i % 3 ? m : m2, 0.2 + r() * 0.08, 0.14, Math.sin(a) * 0.03, y, Math.cos(a) * 0.03, a, tilt, { droop: 0.3 });
    }
  },
  rug_rect(k, it, c) {
    const m = k.m('rug', '#ffffff', { map: 'rug', arg: c });
    k.box(k.m('rug', darken(c, 0.2)), 2.8, 0.01, 1.9, 0, 0, 0, { r: 0.004, cast: false });
    k.plane(m, 2.8, 1.9, 0, 0.0105, 0, { rx: -Math.PI / 2, cast: false });
    const fr = k.m('linen', '#efe8da');
    for (const sx of [-1, 1]) for (let i = 0; i < 24; i++) k.box(fr, 0.06, 0.004, 0.012, sx * 1.43, 0, -0.9 + i * 0.078, { r: 0, cast: false });
  },
  rug_round(k, it, c) {
    k.cyl(k.m('rug', '#ffffff', { map: 'rug_round', arg: c }), 0.95, 0.014, 0, 0, 0, { seg: k.q.curve * 3, uv: 'keep', cast: false });
  },
  rug_runner(k, it, c) {
    k.box(k.m('rug', darken(c, 0.2)), 0.8, 0.01, 2.8, 0, 0, 0, { r: 0.004, cast: false });
    k.plane(k.m('rug', '#ffffff', { map: 'rug', arg: c }), 2.8, 0.8, 0, 0.0105, 0, { rx: -Math.PI / 2, rz: Math.PI / 2, order: 'XYZ', cast: false });
  },
  painting(k, it, c) {
    const z = back(k), y = it.mountHeight, fr = k.m('wood', OAK);
    k.box(fr, 0.56, 0.7, 0.035, 0, y - 0.35, z + 0.0175, { r: 0.004 });
    k.plane(k.m('canvas', '#ffffff', { map: 'art', arg: c }), 0.5, 0.625, 0, y, z + 0.037);
  },
  painting_large(k, it, c) {
    const z = back(k), y = it.mountHeight, m = k.m('canvas', '#ffffff', { map: 'art_wide', arg: c });
    for (let i = 0; i < 3; i++) {
      const x = -0.56 + i * 0.56;
      k.box(k.m('paint', '#f3eee4'), 0.5, 0.8, 0.04, x, y - 0.4, z + 0.02, { r: 0.004 });
      const g = new k.THREE.PlaneGeometry(0.5, 0.8), uv = g.attributes.uv;
      for (let j = 0; j < uv.count; j++) uv.setX(j, (i + uv.getX(j) * 0.86 + 0.07) / 3);
      k.add(g, m, { uv: 'keep', x, y, z: z + 0.041 });
    }
  },
  mirror_wall(k, it, c) {
    const z = back(k), y = it.mountHeight, fr = bodyMat(k, c);
    const s = new k.THREE.Shape(), w = 0.56, h = 0.86, r = w / 2;
    s.moveTo(-r, -h / 2 + r); s.absarc(0, -h / 2 + r, r, Math.PI, 0, false); s.lineTo(r, h / 2 - r); s.absarc(0, h / 2 - r, r, 0, Math.PI, false); s.lineTo(-r, -h / 2 + r);
    k.extrude(fr, s, 0.02, { bevel: 0.008, x: 0, y, z: z + 0.008 });
    const s2 = new k.THREE.Shape(), r2 = r - 0.03;
    s2.moveTo(-r2, -h / 2 + r); s2.absarc(0, -h / 2 + r, r2, Math.PI, 0, false); s2.lineTo(r2, h / 2 - r); s2.absarc(0, h / 2 - r, r2, 0, Math.PI, false); s2.lineTo(-r2, -h / 2 + r);
    k.extrude(k.m('mirror', '#dfe6ea'), s2, 0.004, { x: 0, y, z: z + 0.036 });
  },
  mirror_floor(k, it, c) {
    const fr = bodyMat(k, c), z0 = -0.15, tilt = -0.12;
    const outer = new k.THREE.Shape(), w = 0.62, h = 1.75;
    outer.moveTo(-w / 2, 0); outer.lineTo(w / 2, 0); outer.lineTo(w / 2, h - w / 2); outer.absarc(0, h - w / 2, w / 2, 0, Math.PI, false); outer.lineTo(-w / 2, 0);
    k.extrude(fr, outer, 0.025, { bevel: 0.006, x: 0, y: 0.02, z: z0, rx: tilt });
    const inner = new k.THREE.Shape(), wi = w - 0.06;
    inner.moveTo(-wi / 2, 0); inner.lineTo(wi / 2, 0); inner.lineTo(wi / 2, h - 0.03 - wi / 2); inner.absarc(0, h - 0.03 - wi / 2, wi / 2, 0, Math.PI, false); inner.lineTo(-wi / 2, 0);
    k.extrude(k.m('mirror', '#dfe6ea'), inner, 0.004, { x: 0, y: 0.05, z: z0 + 0.034, rx: tilt });
    for (const sx of [-1, 1]) k.bar(fr, [sx * 0.22, 0, z0 - 0.38], [sx * 0.22, 1.2, z0 - 0.12], 0.012);
  },
  bookshelf(k, it, c) {
    const w = bodyMat(k, c), z0 = -0.32, W = 0.9, H = 1.8, D = 0.34, t = 0.025, r = seq(3);
    for (const sx of [-1, 1]) k.box(w, t, H, D, sx * (W / 2 - t / 2), 0, z0, { r: 0.004 });
    k.box(w, W, t, D, 0, H - t, z0, { r: 0.004 });
    k.box(k.m('matte', WOODS.has(c) ? darken(c, 0.25) : '#e8e4dc'), W - 2 * t, H - 0.08, 0.01, 0, 0.06, z0 - D / 2 + 0.006, { r: 0 });
    k.box(w, W - 2 * t, 0.06, D, 0, 0, z0, { r: 0.004 });
    const shelves = 5, sh = (H - 0.06 - t) / shelves;
    for (let i = 1; i < shelves; i++) k.box(w, W - 2 * t, 0.02, D - 0.02, 0, 0.06 + i * sh - 0.02, z0, { r: 0.003 });
    for (let i = 0; i < shelves; i++) {
      const y = 0.06 + i * sh;
      if (i === 2) { books(k, -W / 2 + t, 0.05, y, z0 + 0.01, 0.24, sh * 0.75, r); k.lathe(k.m('ceramic', '#3f5b4f'), [[0, 0], [0.05, 0], [0.07, 0.06], [0.03, 0.17], [0, 0.17]], 0.25, y, z0 + 0.02); }
      else if (i === 4) { books(k, -W / 2 + t, -0.05, y, z0 + 0.01, 0.24, sh * 0.6, r); k.sphere(k.m('leaf', LEAF), 0.08, 0.22, y + 0.1, z0 + 0.03, { sy: 0.8 }); k.cyl(k.m('ceramic', '#e9e4da'), 0.06, 0.08, 0.22, y, z0 + 0.03); }
      else books(k, -W / 2 + t, W / 2 - t, y, z0 + 0.01, 0.25, sh * 0.8, r);
    }
  },
  bookshelf_deluxe(k, it, c) {
    const w = k.m('wood', c), z0 = -0.3, W = 1.9, H = 2.08, D = 0.38, t = 0.03, r = seq(4);
    for (const x of [-W / 2 + t / 2, 0, W / 2 - t / 2]) k.box(w, t, H, D, x, 0, z0, { r: 0.004 });
    k.box(w, W, t + 0.02, D + 0.02, 0, H - t - 0.02, z0, { r: 0.006 });
    k.box(k.m('matte', darken(c, 0.35)), W - 2 * t, H - 0.1, 0.01, 0, 0.08, z0 - D / 2 + 0.006, { r: 0 });
    k.box(w, W, 0.08, D, 0, 0, z0, { r: 0.004 });
    const shelves = 6, sh = (H - 0.08 - t) / shelves;
    for (let i = 1; i < shelves; i++) k.box(w, W - 2 * t, 0.025, D - 0.02, 0, 0.08 + i * sh - 0.025, z0, { r: 0.003 });
    for (let i = 0; i < shelves; i++) for (const side of [-1, 1]) {
      const y = 0.08 + i * sh, x0 = side < 0 ? -W / 2 + t : t / 2, x1 = side < 0 ? -t / 2 : W / 2 - t;
      if ((i + (side > 0 ? 1 : 0)) % 3 === 0) { books(k, x0, x0 + 0.45, y, z0 + 0.02, 0.26, sh * 0.75, r); k.sphere(k.m('brass', BRASS), 0.06, x1 - 0.2, y + 0.06, z0 + 0.03); }
      else books(k, x0, x1, y, z0 + 0.02, 0.26, sh * 0.8, r);
      k.box(k.m('glow', '#ffe2b8'), (x1 - x0) * 0.8, 0.006, 0.02, (x0 + x1) / 2, y + sh - 0.032, z0 + 0.12, { r: 0, name: 'bulb' });
    }
  },
  clock_wall(k, it, c) {
    const z = back(k), y = it.mountHeight, fr = k.m('paint', c === '#f4f4f2' ? '#2b2b2b' : c);
    k.torus(fr, 0.16, 0.018, 0, y, z + 0.03);
    k.cyl(k.m('canvas', '#ffffff', { map: 'clock', arg: c }), 0.155, 0.03, 0, y, z + 0.015, { rx: Math.PI / 2, cy: true, uv: 'keep', seg: k.q.curve * 2, ry: Math.PI });
    const ink = k.m('paint', c === '#2b2b2b' ? '#f4f4f2' : '#1d1d1d');
    k.box(ink, 0.012, 0.08, 0.004, 0, y, z + 0.034, { r: 0, rz: -1.05, cy: true, x: 0 });
    k.box(ink, 0.008, 0.115, 0.004, 0, y, z + 0.038, { r: 0, rz: 1.05, cy: true });
    k.box(k.m('paint', '#c94f3a'), 0.003, 0.13, 0.003, 0, y, z + 0.042, { r: 0, rz: 2.6, cy: true, name: 'second' });
    k.cyl(ink, 0.008, 0.01, 0, y, z + 0.04, { rx: Math.PI / 2, cy: true });
  },
  vase(k, it, c) {
    const z0 = -0.15, m = k.m('ceramic', c), stem = k.m('leaf', '#4f7a3f');
    k.lathe(m, [[0, 0], [0.06, 0], [0.085, 0.05], [0.09, 0.12], [0.06, 0.2], [0.025, 0.25], [0.022, 0.3], [0.03, 0.31], [0.0, 0.3]], 0, 0, z0);
    const cols = ['#f2cc8f', '#f4f1ea', '#e98fa8'];
    for (let i = 0; i < 5; i++) {
      const a = i * 1.3, dx = Math.sin(a) * 0.08, dz = Math.cos(a) * 0.06, top = 0.42 + (i % 3) * 0.04;
      k.tube(stem, [[0, 0.25, z0], [dx * 0.5, 0.35, z0 + dz * 0.5], [dx, top, z0 + dz]], 0.003, { radial: 4 });
      k.sphere(k.m('matte', cols[i % 3]), 0.025, dx, top, z0 + dz, { sy: 0.7, seg: 8 });
      if (i % 2) leaf(k, stem, 0.06, 0.03, dx * 0.6, 0.33, z0 + dz * 0.6, a, 1.0);
    }
  },
  sculpture(k, it, c) {
    k.box(k.m('paint', '#efece6'), 0.34, 0.85, 0.34, 0, 0, 0, { r: 0.008 });
    const m = metalMat(k, c);
    k.add(new k.THREE.TorusKnotGeometry(0.14, 0.03, k.q.curve * 5, Math.max(6, k.q.tube), 2, 3), m, { x: 0, y: 1.06, z: 0, rx: 0.3 });
    k.cyl(m, 0.012, 0.08, 0, 0.85, 0);
  },
  aquarium(k, it, c) {
    const cab = bodyMat(k, c), glass = k.m('glass', '#d6f0f2'), W = 1.6, D = 0.5, z0 = -0.2;
    k.box(cab, W, 0.72, D, 0, 0, z0, { r: 0.01 });
    k.box(k.m('matte', darken(c, 0.3)), W - 0.04, 0.6, 0.01, 0, 0.06, z0 + D / 2, { r: 0.004 });
    k.box(k.m('metal', '#1b1b1b'), W, 0.04, D, 0, 0.72, z0, { r: 0.004 });
    k.box(k.m('water', '#5fc4d8'), W - 0.04, 0.46, D - 0.04, 0, 0.76, z0, { r: 0, name: 'tankwater' });
    k.plane(k.m('canvas', '#ffffff', { map: 'aquarium' }), W - 0.05, 0.5, 0, 1.0, z0 - D / 2 + 0.03);
    k.box(k.m('matte', '#d9c7a1'), W - 0.05, 0.04, D - 0.05, 0, 0.76, z0, { r: 0 });
    for (const [sx, sz] of [[-1, 0], [1, 0]]) k.box(glass, 0.01, 0.52, D, sx * (W / 2 - 0.005), 0.76, z0, { r: 0 });
    k.box(glass, W, 0.52, 0.01, 0, 0.76, z0 + D / 2 - 0.005, { r: 0 });
    k.box(k.m('metal', '#1b1b1b'), W + 0.01, 0.05, D + 0.01, 0, 1.28, z0, { r: 0.006 });
    k.box(k.m('glow', '#dff6ff'), W - 0.2, 0.01, 0.06, 0, 1.275, z0, { r: 0, name: 'bulb' });
    const fishCols = ['#ff8a3d', '#ffd23d', '#3dd5ff', '#ff5f8a', '#ff8a3d'];
    for (let i = 0; i < 5; i++) {
      const x = -0.55 + i * 0.27, y = 0.9 + (i % 3) * 0.08, z = z0 + ((i % 2) - 0.5) * 0.15, fm = k.m('gloss', fishCols[i]);
      k.sphere(fm, 0.03, x, y, z, { sx: 1.5, sy: 0.8, sz: 0.5, name: 'fish', seg: 8 });
      k.cyl(fm, 0.025, 0.03, x - 0.055, y, z, { rt: 0.001, rz: Math.PI / 2, cy: true, seg: 4, name: 'fish', sz: 0.3 });
    }
  },
  curtains(k, it, c) {
    const z = back(k), fab = k.m('linen', c), rod = k.m('metal', '#1d1d1d');
    k.bar(rod, [-0.94, 2.36, z + 0.1], [0.94, 2.36, z + 0.1], 0.012);
    for (const sx of [-1, 1]) {
      k.sphere(rod, 0.022, sx * 0.95, 2.36, z + 0.1);
      k.bar(rod, [sx * 0.86, 2.36, z], [sx * 0.86, 2.36, z + 0.1], 0.008);
      k.bentBox(fab, 0.4, 2.32, 0.012, 0, sx * 0.7, 0.02, z + 0.1, { cols: 28, name: 'curtain' });
      const g = k.parts[k.parts.length - 1].geo, p = g.attributes.position;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), f = 0.5 + 0.5 * (1 - (y + 1.16) / 2.32); p.setZ(i, p.getZ(i) + Math.sin(x * 55) * 0.03 * (0.6 + f * 0.6)); p.setX(i, x * (0.75 + f * 0.4)); }
      g.computeVertexNormals();
      k.box(k.m('linen', darken(c, 0.15)), 0.26, 0.05, 0.12, sx * 0.7, 0.95, z + 0.1, { r: 0.02 });
    }
  },

  // ---------------- hobbies ----------------
  easel(k, it, c) {
    const w = k.m('wood', c), z0 = 0;
    k.bar(w, [-0.3, 0, z0 + 0.2], [0, 1.65, z0 - 0.05], 0.016);
    k.bar(w, [0.3, 0, z0 + 0.2], [0, 1.65, z0 - 0.05], 0.016);
    k.bar(w, [0, 0, z0 - 0.4], [0, 1.6, z0 - 0.06], 0.014);
    k.box(w, 0.6, 0.03, 0.07, 0, 0.72, z0 + 0.09, { r: 0.006, rx: -0.17 });
    k.box(k.m('linen', '#f6f2ea'), 0.56, 0.7, 0.025, 0, 0.75, z0 + 0.06, { r: 0.004, rx: -0.17 });
    k.plane(k.m('canvas', '#ffffff', { map: 'art', arg: '#3d5a80' }), 0.5, 0.62, 0, 1.1, z0 + 0.016 + 0.07, { rx: -0.17 });
    k.cyl(k.m('paint', '#e9e4da'), 0.12, 0.008, 0.38, 0.0, z0 + 0.3);
    const blobs = ['#e07a5f', '#3d5a80', '#81b29a', '#f2cc8f'];
    for (let i = 0; i < 4; i++) k.sphere(k.m('gloss', blobs[i]), 0.018, 0.38 + Math.cos(i * 1.5) * 0.07, 0.008, z0 + 0.3 + Math.sin(i * 1.5) * 0.07, { sy: 0.4, seg: 8 });
  },
  guitar(k, it, c) {
    const stand = k.m('metal', '#1d1d1d'), body = k.m('wood_gloss', c), neck = k.m('wood', '#5c3a26'), z0 = -0.05;
    // stand
    k.bar(stand, [-0.15, 0, z0 + 0.15], [0, 0.6, z0 - 0.08], 0.008);
    k.bar(stand, [0.15, 0, z0 + 0.15], [0, 0.6, z0 - 0.08], 0.008);
    k.bar(stand, [0, 0, z0 - 0.2], [0, 0.6, z0 - 0.08], 0.008);
    k.bar(stand, [-0.15, 0.08, z0 + 0.15], [0.15, 0.08, z0 + 0.15], 0.01);
    // body outline
    const s = new k.THREE.Shape(), pts = [];
    const bell = (t, m, w) => Math.exp(-(((t - m) / w) ** 2));
    const prof = (t) => Math.max(0.12, 0.19 * bell(t, 0.28, 0.22), 0.145 * bell(t, 0.78, 0.17)) * Math.pow(Math.sin(Math.PI * t), 0.35);
    const N = 28; for (let i = 0; i <= N; i++) { const t = i / N; pts.push([prof(t), t * 0.48]); }
    s.moveTo(0, 0); for (const [x, y] of pts) s.lineTo(x, y); for (let i = pts.length - 1; i >= 0; i--) s.lineTo(-pts[i][0], pts[i][1]);
    const tilt = -0.25, by = 0.1, bz = z0 + 0.06;
    k.extrude(body, s, 0.085, { bevel: 0.008, x: 0, y: by, z: bz, rx: tilt, center: true });
    const cosT = Math.cos(tilt), sinT = Math.sin(tilt);
    const along = (d, off = 0.05) => [0, by + d * cosT - off * sinT, bz + d * sinT + off * cosT];
    k.cyl(k.m('matte', '#141414'), 0.045, 0.004, ...along(0.32, 0.05), { rx: Math.PI / 2 + tilt, cy: true });
    k.box(k.m('matte', '#141414'), 0.1, 0.02, 0.012, ...along(0.14, 0.05), { rx: tilt, cy: true });
    k.box(neck, 0.05, 0.46, 0.025, ...along(0.7, 0.03), { rx: tilt, cy: true });
    k.box(neck, 0.075, 0.17, 0.02, ...along(1.0, 0.02), { rx: tilt - 0.15, cy: true });
    k.box(k.m('brushed', '#dddddd'), 0.035, 0.6, 0.002, ...along(0.62, 0.048), { rx: tilt, cy: true });
  },
  piano(k, it, c) {
    const g = k.m('gloss', c), z0 = -0.5 + 0.3, W = 1.5;
    k.box(g, W, 1.25, 0.32, 0, 0, z0 - 0.12, { r: 0.008 });
    for (const sx of [-1, 1]) {
      k.box(g, 0.06, 0.75, 0.55, sx * (W / 2 - 0.03), 0, z0 + 0.02, { r: 0.008 });
      k.box(g, 0.05, 0.6, 0.06, sx * (W / 2 - 0.08), 0, z0 + 0.22, { r: 0.008 });
    }
    k.box(g, W - 0.12, 0.08, 0.3, 0, 0.66, z0 + 0.12, { r: 0.006 });
    k.box(k.m('ceramic', '#f7f5ef'), W - 0.14, 0.02, 0.15, 0, 0.74, z0 + 0.19, { r: 0.002 });
    const black = k.m('gloss', '#101010');
    const whites = 36, kw = (W - 0.14) / whites;
    for (let i = 0; i < whites - 1; i++) { const n = i % 7; if (n === 2 || n === 6) continue; k.box(black, kw * 0.55, 0.02, 0.09, -(W - 0.14) / 2 + kw * (i + 1), 0.76, z0 + 0.16, { r: 0.002 }); }
    for (let i = 1; i < whites; i++) k.box(k.m('matte', '#c8c5bc'), 0.002, 0.021, 0.15, -(W - 0.14) / 2 + kw * i, 0.74, z0 + 0.19, { r: 0 });
    k.box(g, W - 0.12, 0.06, 0.08, 0, 0.84, z0 + 0.02, { r: 0.006, rx: -0.15 });
    k.box(g, W - 0.12, 0.3, 0.03, 0, 0.92, z0 - 0.02, { r: 0.006, rx: -0.12 });
    k.box(g, W + 0.02, 0.03, 0.36, 0, 1.25, z0 - 0.12, { r: 0.008 });
    for (const sx of [-1, 1]) k.cyl(k.m('brass', BRASS), 0.012, 0.05, sx * 0.08, 0.03, z0 + 0.2);
    // bench
    k.cushion(k.m('leather', '#1a1a1a'), 0.8, 0.06, 0.34, 0, 0.44, z0 + 0.5, { r: 0.02, puff: 0.006 });
    k.box(g, 0.82, 0.04, 0.36, 0, 0.42, z0 + 0.5, { r: 0.006 });
    k.legs(g, 0.76, 0.3, 0.42, 0.025, 0.02, { foot: 0.016, square: true, z: z0 + 0.5 });
    // a candle holder and sheet music
    k.box(k.m('linen', '#f4f1e8'), 0.22, 0.28, 0.004, -0.15, 0.95, z0 + 0.0, { r: 0, rx: -0.12 });
    k.box(k.m('linen', '#f4f1e8'), 0.22, 0.28, 0.004, 0.08, 0.95, z0 + 0.0, { r: 0, rx: -0.12 });
  },
  chess_table(k, it, c) {
    const w = k.m('wood', c);
    k.box(w, 0.7, 0.035, 0.7, 0, 0.71, 0, { r: 0.01 });
    k.plane(k.m('canvas', '#ffffff', { map: 'chess' }), 0.56, 0.56, 0, 0.7455, 0, { rx: -Math.PI / 2 });
    k.lathe(w, [[0, 0], [0.24, 0], [0.25, 0.02], [0.08, 0.06], [0.05, 0.2], [0.07, 0.5], [0.05, 0.68], [0.12, 0.71], [0, 0.71]], 0, 0, 0);
    const wp = k.m('gloss', '#efe6d4'), bp = k.m('gloss', '#222222'), sq = 0.07;
    const pawn = [[0, 0], [0.018, 0], [0.018, 0.006], [0.01, 0.015], [0.007, 0.03], [0.011, 0.034], [0, 0.048]];
    const king = [[0, 0], [0.022, 0], [0.022, 0.008], [0.012, 0.02], [0.009, 0.06], [0.015, 0.066], [0.008, 0.075], [0.004, 0.085], [0, 0.088]];
    const at = (f, r) => [-0.245 + f * sq, 0.745, -0.245 + r * sq];
    const pieces = [[wp, pawn, 0, 1], [wp, pawn, 1, 1], [wp, pawn, 3, 3], [wp, pawn, 5, 1], [wp, pawn, 6, 2], [wp, king, 4, 0], [wp, king, 2, 2], [bp, pawn, 0, 6], [bp, pawn, 2, 6], [bp, pawn, 4, 4], [bp, pawn, 6, 6], [bp, pawn, 7, 5], [bp, king, 4, 7], [bp, king, 5, 5]];
    for (const [m, prof, f, r] of pieces) { const [x, y, z] = at(f, r); k.lathe(m, prof, x, y, z, { seg: 8 }); }
  },
  treadmill(k, it, c) {
    k.meta.screen = 'pc';
    const frame = k.m('metal', c), belt = k.m('rubber', '#1b1b1b'), alu = k.m('brushed', '#c8ccd0');
    k.box(frame, 0.78, 0.12, 1.75, 0, 0.02, 0.1, { r: 0.04 });
    k.box(belt, 0.5, 0.02, 1.6, 0, 0.13, 0.12, { r: 0.008, name: 'belt' });
    for (const sx of [-1, 1]) {
      k.box(alu, 0.12, 0.03, 1.6, sx * 0.32, 0.12, 0.12, { r: 0.01 });
      k.box(frame, 0.06, 1.15, 0.08, sx * 0.34, 0.1, -0.72, { r: 0.02, rx: 0.12 });
      k.bar(alu, [sx * 0.34, 1.0, -0.66], [sx * 0.34, 1.02, -0.3], 0.018);
    }
    k.box(frame, 0.78, 0.2, 0.16, 0, 1.15, -0.82, { r: 0.04, rx: 0.5 });
    k.box(k.m('screen', '#ffffff', { map: 'screen_off' }), 0.4, 0.13, 0.005, 0, 1.18, -0.74, { r: 0, rx: 0.5, uv: 'keep', name: 'screen' });
    k.cyl(frame, 0.06, 0.78, 0, 0.08, 0.95, { rz: Math.PI / 2, cy: true });
  },
  exercise_machine(k, it, c) {
    const frame = k.m('metal', '#24272c'), pad = k.m('leather', c), chrome = k.m('chrome', '#e0e0e0'), plates = k.m('metal', '#3a3d42');
    k.box(frame, 1.8, 0.06, 0.08, 0, 0, -0.35, { r: 0.01 });
    k.box(frame, 0.08, 0.06, 0.8, -0.85, 0, 0, { r: 0.01 });
    for (const x of [-0.85, -0.55]) k.box(frame, 0.07, 2.0, 0.07, x, 0, -0.35, { r: 0.01 });
    k.box(frame, 0.4, 0.07, 0.07, -0.7, 2.0, -0.35, { r: 0.01 });
    k.box(frame, 0.07, 0.07, 0.84, -0.7, 2.0, 0.04, { r: 0.01 });
    for (let i = 0; i < 12; i++) k.box(plates, 0.24, 0.035, 0.18, -0.7, 0.08 + i * 0.04, -0.35, { r: 0.006, name: i > 8 ? 'weights_top' : undefined });
    for (const sx of [-1, 1]) k.cyl(chrome, 0.01, 1.8, -0.7 + sx * 0.07, 0.05, -0.35);
    k.bar(k.m('rubber', '#111111'), [-0.7, 2.0, 0.42], [-0.7, 1.4, 0.42], 0.004);
    k.bar(chrome, [-1.0, 1.4, 0.42], [-0.4, 1.4, 0.42], 0.014);
    for (const sx of [-1, 1]) k.cyl(k.m('rubber', '#111111'), 0.018, 0.14, -0.7 + sx * 0.26, 1.4, 0.42, { rz: Math.PI / 2, cy: true });
    // bench
    k.box(frame, 0.08, 0.38, 0.08, 0.2, 0, 0.1, { r: 0.01 });
    k.box(frame, 0.08, 0.38, 0.08, 0.75, 0, 0.1, { r: 0.01 });
    k.box(frame, 0.7, 0.05, 0.08, 0.47, 0.35, 0.1, { r: 0.01 });
    k.cushion(pad, 0.9, 0.08, 0.3, 0.45, 0.4, 0.1, { r: 0.03, puff: 0.01 });
    k.cushion(pad, 0.12, 0.6, 0.3, -0.05, 0.42, 0.1, { r: 0.04, puff: 0.01, axis: 'x', rz: 0.08 });
  },
  yoga_mat(k, it, c) {
    const m = k.m('rubber', c);
    k.box(m, 0.62, 0.006, 1.6, 0, 0, -0.1, { r: 0.002, cast: false });
    k.cyl(m, 0.05, 0.62, 0, 0.05, 0.76, { rz: Math.PI / 2, cy: true });
    k.cyl(k.m('rubber', darken(c, 0.3)), 0.02, 0.625, 0, 0.05, 0.76, { rz: Math.PI / 2, cy: true });
  },

  // ---------------- kids ----------------
  toy_box(k, it, c) {
    const m = k.m('paint', c), z0 = -0.1, lid = k.m('paint', lighten(c, 0.25));
    k.box(m, 0.72, 0.4, 0.46, 0, 0.02, z0, { r: 0.03 });
    k.box(lid, 0.76, 0.06, 0.5, 0, 0.42, z0, { r: 0.03, name: 'lid' });
    k.box(k.m('paint', '#f4f1ea'), 0.36, 0.14, 0.01, 0, 0.16, z0 + 0.23, { r: 0.02 });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.sphere(k.m('rubber', '#3a3a3a'), 0.025, sx * 0.3, 0.025, z0 + sz * 0.18, { seg: 8 });
    // toys
    k.sphere(k.m('gloss', '#e9573f'), 0.09, -0.32, 0.105, z0 + 0.38);
    k.torus(k.m('gloss', '#f4f1ea'), 0.09, 0.012, -0.32, 0.105, z0 + 0.38, { ry: 0.6 });
    const blocks = ['#f2a65a', '#7fb7d9', '#9ccf8a', '#e98fa8'];
    for (let i = 0; i < 4; i++) k.box(k.m('paint', blocks[i]), 0.08, 0.08, 0.08, 0.15 + (i % 2) * 0.1, 0.45 + Math.floor(i / 2) * 0.08, z0 + 0.03 * i, { r: 0.008, ry: i * 0.3 });
    const bear = k.m('fabric', '#b0814f');
    k.sphere(bear, 0.07, 0.3, 0.08, z0 + 0.36, { sy: 1.1 });
    k.sphere(bear, 0.05, 0.3, 0.19, z0 + 0.36);
    for (const sx of [-1, 1]) { k.sphere(bear, 0.02, 0.3 + sx * 0.035, 0.23, z0 + 0.36); k.sphere(bear, 0.025, 0.3 + sx * 0.06, 0.03, z0 + 0.4); }
  },
  dollhouse(k, it, c) {
    const wall = k.m('paint', '#f4f1ea'), roof = k.m('paint', c), z0 = -0.15, W = 0.7, D = 0.36;
    k.box(k.m('wood', OAK), W + 0.04, 0.03, D + 0.04, 0, 0, z0, { r: 0.006 });
    k.box(wall, W, 0.62, 0.015, 0, 0.03, z0 - D / 2, { r: 0 });
    for (const sx of [-1, 1]) k.box(wall, 0.015, 0.62, D, sx * W / 2, 0.03, z0, { r: 0 });
    for (const y of [0.24, 0.45]) k.box(k.m('wood', OAK), W, 0.012, D, 0, y, z0, { r: 0 });
    k.box(wall, 0.012, 0.2, D, 0.05, 0.03, z0, { r: 0 });
    const s = new k.THREE.Shape(); s.moveTo(-W / 2 - 0.04, 0); s.lineTo(W / 2 + 0.04, 0); s.lineTo(0, 0.24); s.lineTo(-W / 2 - 0.04, 0);
    k.extrude(roof, s, D + 0.06, { x: 0, y: 0.65, z: z0 - D / 2 - 0.03 });
    k.box(k.m('paint', lighten(c, 0.4)), W - 0.06, 0.006, D - 0.04, 0, 0.042, z0, { r: 0 });
    k.box(k.m('paint', '#9ccf8a'), 0.2, 0.06, 0.12, -0.18, 0.04, z0 - 0.05, { r: 0.01 });
    k.box(k.m('paint', '#7fb7d9'), 0.14, 0.05, 0.2, 0.2, 0.25, z0 - 0.04, { r: 0.01 });
    k.box(k.m('paint', '#e98fa8'), 0.1, 0.1, 0.06, -0.15, 0.46, z0 - 0.1, { r: 0.01 });
    k.box(k.m('emissive', '#ffe2a8'), 0.12, 0.12, 0.004, -0.2, 0.32, z0 - D / 2 + 0.01, { r: 0 });
    k.box(k.m('emissive', '#ffe2a8'), 0.12, 0.12, 0.004, 0.2, 0.08, z0 - D / 2 + 0.01, { r: 0 });
  },
  kids_table(k, it, c) {
    const m = k.m('paint', c), top = k.m('paint', '#f4f1ea');
    k.box(top, 0.7, 0.03, 0.55, 0, 0.47, 0, { r: 0.05, seg: 4 });
    k.legs(m, 0.6, 0.45, 0.47, 0.03, 0.025, { foot: 0.025 });
    for (const sz of [-1, 1]) {
      k.cyl(k.m('paint', lighten(c, 0.2)), 0.12, 0.03, 0, 0.27, sz * 0.44);
      for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2; k.bar(m, [Math.sin(a) * 0.1, 0, sz * 0.44 + Math.cos(a) * 0.1], [Math.sin(a) * 0.07, 0.27, sz * 0.44 + Math.cos(a) * 0.07], 0.013); }
    }
    k.cyl(k.m('ceramic', '#ffffff'), 0.07, 0.01, 0.1, 0.5, 0.05);
    k.cyl(k.m('plastic', '#f2a65a'), 0.03, 0.08, -0.15, 0.5, -0.05);
  },

  // ---------------- build ----------------
  door_basic(k, it, c) { frameWindow(k, c, { ...it.opening, door: true, sill: 0 }); },
  door_glass(k, it, c) { frameWindow(k, c, { ...it.opening, door: true, glassDoor: true, sill: 0 }); },
  door_double(k, it, c) { frameWindow(k, c, { ...it.opening, door: true, double: true, sill: 0 }); },
  window_basic(k, it, c) { frameWindow(k, c, { ...it.opening, panes: 2, kind: 'basic' }); },
  window_tall(k, it, c) { frameWindow(k, c, { ...it.opening, panes: 1, kind: 'tall' }); },
  window_wide(k, it, c) {
    frameWindow(k, c, { ...it.opening, panes: 3, kind: 'wide' });
  },
  stairs_straight(k, it, c) {
    const tread = k.m('wood', c), riser = k.m('paint', '#f4f1ea'), H = it.height, L = k.D - 0.2, n = 14, rise = H / n, run = L / n, W = 0.96;
    for (let i = 0; i < n; i++) {
      const zf = k.D / 2 - 0.1 - i * run;
      k.box(tread, W, 0.035, run + 0.03, 0, (i + 1) * rise - 0.035, zf - run / 2 + 0.015, { r: 0.006 });
      k.box(riser, W - 0.02, rise - 0.035, 0.015, 0, i * rise, zf - 0.01, { r: 0 });
    }
    const ang = Math.atan2(H, L), len = Math.hypot(H, L);
    const zF = k.D / 2 - 0.1, zB = -k.D / 2, sh = new k.THREE.Shape();
    sh.moveTo(-zF, 0); sh.lineTo(-zF, rise + 0.12); sh.lineTo(-zB, H + 0.04); sh.lineTo(-zB, H - 0.32); sh.lineTo(-zF, 0);
    for (const sx of [-1, 1]) k.extrude(riser, sh, 0.04, { x: sx * (W / 2 + 0.02) - 0.02, y: 0, z: 0, ry: Math.PI / 2 });
    void ang; void len;
    const rail = k.m('metal', '#1d1d1d');
    const top = [W / 2 - 0.02, H + 0.9, -k.D / 2 + 0.2], bot = [W / 2 - 0.02, rise + 0.9, k.D / 2 - 0.2];
    k.bar(k.m('wood', '#6b4630'), bot, top, 0.022, { seg: 10 });
    for (let i = 0; i <= 5; i++) { const t = i / 5, z = bot[2] + (top[2] - bot[2]) * t, y = bot[1] + (top[1] - bot[1]) * t; const step = Math.min(n - 1, Math.floor((k.D / 2 - 0.1 - z) / run)); k.bar(rail, [W / 2 - 0.02, (step + 1) * rise, z], [W / 2 - 0.02, y, z], 0.01); }
  },
};
