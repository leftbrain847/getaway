// Tables, desks, counters, storage and beds. Centred frame, front +z, metres.
import { bodyMat, metalMat, cabinet, pillow, OAK, WALNUT, BLACK, BRASS, WHITE, darken, lighten, WOODS } from './common.js';

function drawerFront(k, face, handle, w, h, x, y, z, knob = false) {
  k.box(face, w, h, 0.02, x, y, z, { r: 0.006 });
  if (knob) k.sphere(handle, 0.016, x, y + h / 2, z + 0.022, { sz: 0.7 });
  else k.box(handle, Math.min(0.16, w * 0.4), 0.012, 0.014, x, y + h / 2 - 0.006, z + 0.02, { r: 0.006 });
}

function bed(k, c, { deluxe = false, double = true } = {}) {
  const W = (double ? 1.74 : 0.96), L = deluxe ? 1.9 : 1.98, zc = deluxe ? 0.03 : 0;
  const linen = k.m('linen', '#f4f2ee'), duvet = k.m('linen', c);
  const frameMat = deluxe ? k.m('velvet', '#d8d0c4') : double ? k.m('fabric', '#b9b2a6') : k.m('wood', OAK);
  const frameH = deluxe ? 0.32 : 0.26, legH = deluxe ? 0.02 : 0.08, mattH = deluxe ? 0.28 : 0.22;
  // frame and legs
  if (deluxe) k.box(k.m('metal', '#2a2a2a'), W - 0.2, 0.06, L - 0.2, 0, 0, zc, { r: 0.01 });
  else k.legs(double ? k.m('wood', WALNUT) : k.m('wood', OAK), W - 0.06, L - 0.06, legH + 0.02, 0.04, 0.025, { foot: 0.02 });
  k.box(frameMat, W, frameH - legH, L, 0, legH, zc, { r: double ? 0.03 : 0.012 });
  // headboard
  if (deluxe) {
    const n = 9, hw = (W + 0.24) / n;
    for (let i = 0; i < n; i++) k.cushion(frameMat, hw - 0.006, 1.12, 0.12, -(W + 0.24) / 2 + hw * (i + 0.5), 0.03, -L / 2 - 0.03, { r: 0.05, puff: 0.025, axis: 'z', extraSeg: -1 });
  } else if (double) {
    k.cushion(frameMat, W + 0.06, 0.62, 0.1, 0, frameH + 0.02, -L / 2 + 0.02, { r: 0.05, puff: 0.02, axis: 'z' });
    k.box(frameMat, W + 0.06, frameH, 0.1, 0, legH, -L / 2 + 0.02, { r: 0.03 });
  } else {
    k.box(k.m('wood', OAK), W + 0.04, 0.85, 0.04, 0, 0, -L / 2 + 0.0, { r: 0.012 });
    k.box(k.m('wood', OAK), W + 0.04, 0.35, 0.035, 0, 0, L / 2 - 0.005, { r: 0.012 });
  }
  // mattress
  const mTop = frameH + mattH;
  k.cushion(linen, W - 0.06, mattH, L - 0.1, 0, frameH - 0.02, zc + 0.03, { r: 0.06, puff: 0.012 });
  // duvet, made: covers the lower 3/4 with a folded edge; unmade: bunched at the foot
  const dl = L * 0.72;
  k.cushion(duvet, W + 0.02, 0.08, dl, 0, mTop - 0.035, L / 2 - dl / 2 + 0.02, { r: 0.04, puff: 0.025, name: 'duvet' });
  k.box(duvet, W + 0.02, mattH * 0.75, 0.04, 0, mTop - mattH * 0.75, L / 2 + 0.02, { r: 0.02, name: 'duvet' });
  for (const sx of [-1, 1]) k.box(duvet, 0.04, mattH * 0.75, dl, sx * (W / 2 + 0.01), mTop - mattH * 0.75, L / 2 - dl / 2 + 0.02, { r: 0.02, name: 'duvet' });
  k.cushion(k.m('linen', lighten(c, 0.5)), W + 0.03, 0.05, 0.22, 0, mTop + 0.02, L / 2 - dl + 0.12, { r: 0.025, puff: 0.01, name: 'duvet' });
  // unmade version
  k.cushion(duvet, W - 0.1, 0.2, L * 0.38, 0.05, mTop - 0.04, L / 2 - L * 0.2, { r: 0.08, puff: 0.06, ry: 0.06, name: 'duvet_unmade', hidden: true });
  k.cushion(duvet, W * 0.55, 0.12, L * 0.3, -W * 0.15, mTop - 0.03, 0.05, { r: 0.05, puff: 0.04, ry: -0.35, name: 'duvet_unmade', hidden: true });
  // pillows
  const pw = double ? (W - 0.2) / 2 : W - 0.22, py = mTop - 0.02, pz = -L / 2 + 0.3;
  const ps = double ? [-(pw / 2 + 0.03), pw / 2 + 0.03] : [0];
  for (const px of ps) pillow(k, linen, pw, px, py, pz, { name: 'pillows' });
  for (const [i, px] of ps.entries()) pillow(k, linen, pw, px + 0.05, py + 0.02, pz + 0.12, { name: 'pillows_unmade', hidden: true, ry: i ? -0.4 : 0.3, rx: -0.05 });
  if (deluxe || double) {
    const acc = k.m('velvet', darken(c, 0.35));
    k.cushion(acc, 0.45, 0.32, 0.12, 0, mTop + 0.05, pz + 0.18, { r: 0.05, puff: 0.04, axis: 'z', rx: -0.35, name: 'pillows' });
  }
}

export const SURFACES = {
  table_dining_4(k, it, c) {
    const w = k.m('wood', c);
    k.box(w, 1.6, 0.035, 0.9, 0, 0.715, 0, { r: 0.012 });
    k.box(w, 1.44, 0.08, 0.74, 0, 0.635, 0, { r: 0.005 });
    k.legs(w, 1.5, 0.8, 0.64, 0.04, 0.026, { foot: 0.018, square: false });
  },
  table_dining_round(k, it, c) {
    const top = k.m('marble', c === '#c49a6c' ? '#efe9e0' : c), base = WOODS.has(c) ? k.m('wood', c) : k.m('paint', c);
    k.cyl(top, 0.62, 0.03, 0, 0.725, 0, { seg: k.q.curve * 3 });
    k.lathe(base, [[0, 0], [0.3, 0], [0.31, 0.015], [0.2, 0.05], [0.075, 0.2], [0.055, 0.45], [0.07, 0.62], [0.22, 0.7], [0.24, 0.725], [0, 0.725]], 0, 0, 0);
  },
  table_dining_6(k, it, c) {
    const w = k.m('wood', c);
    for (let i = 0; i < 4; i++) k.box(w, 2.6, 0.05, 0.236, 0, 0.71, -0.36 + i * 0.24, { r: 0.006 });
    for (const sx of [-1, 1]) {
      k.box(w, 0.07, 0.66, 0.78, sx * 1.1, 0.05, 0, { r: 0.01 });
      k.box(w, 0.12, 0.05, 0.86, sx * 1.1, 0, 0, { r: 0.012 });
    }
    k.box(w, 2.2, 0.06, 0.06, 0, 0.18, 0, { r: 0.01 });
  },
  table_coffee(k, it, c) {
    const w = bodyMat(k, c);
    k.box(w, 1.2, 0.04, 0.62, 0, 0.38, 0, { r: 0.03, seg: 4 });
    k.box(w, 1.06, 0.025, 0.5, 0, 0.12, 0, { r: 0.01 });
    k.legs(w, 1.12, 0.54, 0.38, 0.03, 0.022, { foot: 0.016 });
    k.box(k.m('matte', '#3b4a5a'), 0.22, 0.02, 0.3, 0.25, 0.145, 0.02, { r: 0.003, ry: 0.2 });
    k.box(k.m('matte', '#c9a86a'), 0.2, 0.015, 0.28, 0.27, 0.165, 0.03, { r: 0.003, ry: 0.35 });
  },
  table_coffee_glass(k, it, c) {
    const m = metalMat(k, c), glass = k.m('glass', '#d8ece8');
    const w = 1.24, d = 0.66, h = 0.4, r = 0.012;
    for (const y of [0.0 + r, h - 0.02]) for (const sz of [-1, 1]) k.bar(m, [-w / 2, y, sz * d / 2], [w / 2, y, sz * d / 2], r, { seg: 8 });
    for (const y of [0.0 + r, h - 0.02]) for (const sx of [-1, 1]) k.bar(m, [sx * w / 2, y, -d / 2], [sx * w / 2, y, d / 2], r, { seg: 8 });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.bar(m, [sx * w / 2, 0, sz * d / 2], [sx * w / 2, h - 0.01, sz * d / 2], r, { seg: 8 });
    k.box(glass, w + 0.04, 0.012, d + 0.04, 0, h - 0.008, 0, { r: 0.004 });
    k.box(k.m('wood', WALNUT), w - 0.04, 0.018, d - 0.04, 0, 0.13, 0, { r: 0.004 });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.bar(m, [sx * w / 2, 0.13, sz * d / 2], [sx * w / 2, 0.13, sz * d / 2 * 0.99], r);
  },
  table_end(k, it, c) {
    const w = bodyMat(k, c);
    k.cyl(w, 0.25, 0.03, 0, 0.52, 0, { seg: k.q.curve * 2 });
    for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2; k.bar(w, [Math.sin(a) * 0.22, 0, Math.cos(a) * 0.22], [Math.sin(a) * 0.14, 0.52, Math.cos(a) * 0.14], 0.012, { rt: 0.018 }); }
    k.cyl(w, 0.17, 0.018, 0, 0.18, 0, { seg: k.q.curve * 2 });
  },
  desk(k, it, c) {
    const w = bodyMat(k, c), h = k.m('brushed', '#c9ccd0'), z0 = -0.12;
    k.box(w, 1.5, 0.03, 0.7, 0, 0.72, z0, { r: 0.01 });
    k.box(w, 0.42, 0.7, 0.66, 0.52, 0.02, z0, { r: 0.008 });
    drawerFront(k, w, h, 0.4, 0.2, 0.52, 0.48, z0 + 0.335);
    drawerFront(k, w, h, 0.4, 0.43, 0.52, 0.03, z0 + 0.335);
    for (const sz of [-1, 1]) k.box(w, 0.04, 0.72, 0.04, -0.7, 0, z0 + sz * 0.3, { r: 0.008 });
    k.box(w, 0.04, 0.04, 0.6, -0.7, 0.12, z0, { r: 0.008 });
    k.box(w, 1.0, 0.25, 0.02, -0.17, 0.45, z0 - 0.3, { r: 0.004 });
  },
  desk_executive(k, it, c) {
    const w = bodyMat(k, c), leather = k.m('leather', '#2d3b33'), h = k.m('brass', '#d9bf86'), z0 = -0.1;
    k.box(w, 1.7, 0.05, 0.78, 0, 0.71, z0, { r: 0.012 });
    k.box(leather, 1.2, 0.004, 0.5, 0, 0.758, z0 - 0.04, { r: 0.002 });
    for (const sx of [-1, 1]) {
      k.box(w, 0.48, 0.66, 0.72, sx * 0.6, 0.05, z0, { r: 0.008 });
      for (let i = 0; i < 3; i++) drawerFront(k, w, h, 0.44, 0.19, sx * 0.6, 0.08 + i * 0.205, z0 + 0.36);
      k.box(k.m('metal', '#222222'), 0.48, 0.05, 0.7, sx * 0.6, 0, z0, { r: 0.004 });
    }
    k.box(w, 0.72, 0.5, 0.03, 0, 0.2, z0 - 0.3, { r: 0.006 });
  },
  counter_kitchen(k, it, c) { cabinet(k, c, { top: 'laminate' }); },
  counter_kitchen_marble(k, it, c) {
    cabinet(k, c, { top: 'marble', handles: 'groove', doors: 2 });
  },
  counter_island(k, it, c) {
    const face = bodyMat(k, c), carcass = k.m('paint', '#efece6'), hm = k.m('brushed', '#c9ccd0');
    k.box(k.m('matte', '#2a2a2a'), 1.84, 0.1, 0.5, 0, 0, 0.12, { r: 0 });
    k.box(carcass, 1.86, 0.78, 0.58, 0, 0.1, 0.1, { r: 0.004 });
    for (let i = 0; i < 3; i++) {
      const x = -0.62 + i * 0.62;
      k.box(face, 0.6, 0.6, 0.02, x, 0.11, 0.4, { r: 0.005 });
      k.box(face, 0.6, 0.15, 0.02, x, 0.72, 0.4, { r: 0.005 });
      k.box(hm, 0.2, 0.012, 0.014, x, 0.8, 0.42, { r: 0.006 });
      k.box(hm, 0.012, 0.14, 0.014, x + 0.24, 0.52, 0.42, { r: 0.006 });
    }
    // back panel and ends in the colour
    k.box(face, 1.88, 0.78, 0.02, 0, 0.1, -0.2, { r: 0.004 });
    for (const sx of [-1, 1]) k.box(face, 0.02, 0.88, 0.62, sx * 0.94, 0, 0.1, { r: 0.004 });
    k.box(k.m('marble', '#ffffff'), 2.0, 0.045, 1.0, 0, 0.88, 0, { r: 0.006 });
  },
  nightstand(k, it, c) {
    const w = bodyMat(k, c), h = k.m('brass', '#d9bf86'), z0 = -0.25;
    k.legs(w, 0.44, 0.36, 0.12, 0.03, 0.016, { foot: 0.012, splay: 0.012 });
    k.box(w, 0.48, 0.4, 0.4, 0, 0.12, z0, { r: 0.012 });
    k.box(k.m('matte', darken(c, 0.4)), 0.42, 0.14, 0.01, 0, 0.16, z0 + 0.195, { r: 0 });
    drawerFront(k, w, h, 0.44, 0.15, 0, 0.35, z0 + 0.2, true);
    k.box(k.m('matte', '#3b4a5a'), 0.16, 0.03, 0.22, -0.08, 0.17, z0 + 0.03, { r: 0.004 });
  },
  nightstand_deluxe(k, it, c) {
    const w = bodyMat(k, c), brass = k.m('brass', '#d9bf86'), z0 = -0.24;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.cyl(brass, 0.016, 0.1, sx * 0.2, 0, z0 + sz * 0.15, { rt: 0.012 });
    k.box(w, 0.5, 0.45, 0.42, 0, 0.1, z0, { r: 0.06, seg: 4 });
    for (let i = 0; i < 2; i++) {
      k.box(w, 0.44, 0.19, 0.02, 0, 0.13 + i * 0.21, z0 + 0.205, { r: 0.04 });
      k.cyl(brass, 0.012, 0.03, 0, 0.225 + i * 0.21, z0 + 0.225, { rx: Math.PI / 2, cy: true });
    }
  },
  dresser(k, it, c) {
    const w = bodyMat(k, c), h = k.m('brass', '#d9bf86'), z0 = -0.22;
    k.legs(k.m('wood', WOODS.has(c) ? darken(c, 0.25) : OAK), 1.36, 0.46, 0.14, 0.04, 0.02, { foot: 0.014, splay: 0.02 });
    k.box(w, 1.42, 0.66, 0.5, 0, 0.14, z0, { r: 0.012 });
    for (let col = 0; col < 2; col++) for (let row = 0; row < 3; row++) drawerFront(k, w, h, 0.68, 0.2, -0.35 + col * 0.7, 0.165 + row * 0.21, z0 + 0.25, false);
  },
  bed_single(k, it, c) { bed(k, c, { double: false }); },
  bed_double(k, it, c) { bed(k, c, { double: true }); },
  bed_double_deluxe(k, it, c) { bed(k, c, { double: true, deluxe: true }); },
  bed_bunk(k, it, c) {
    const frame = k.m('paint', c), wood = k.m('wood', ASH()), linen = k.m('linen', '#f4f2ee');
    const W = 0.98, L = 1.98;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.box(frame, 0.06, 1.62, 0.06, sx * (W / 2 - 0.03), 0, sz * (L / 2 - 0.03), { r: 0.015 });
    for (const y of [0.22, 1.22]) {
      for (const sx of [-1, 1]) k.box(frame, 0.04, 0.14, L - 0.06, sx * (W / 2 - 0.03), y, 0, { r: 0.01 });
      for (const sz of [-1, 1]) k.box(frame, W - 0.06, 0.14, 0.04, 0, y, sz * (L / 2 - 0.03), { r: 0.01 });
      k.cushion(linen, W - 0.1, 0.14, L - 0.1, 0, y + 0.06, 0, { r: 0.04, puff: 0.01 });
      k.cushion(k.m('linen', y < 1 ? '#9fb3c8' : '#f2a65a'), W - 0.06, 0.05, 1.3, 0, y + 0.18, 0.3, { r: 0.025, puff: 0.02, name: 'duvet' });
      pillow(k, linen, 0.6, 0, y + 0.19, -0.72, { name: 'pillows' });
    }
    // top guard rails and ladder on the right
    for (const y of [1.5]) { k.box(frame, 0.04, 0.04, L - 0.06, -(W / 2 - 0.03), y, 0, { r: 0.01 }); k.box(frame, 0.04, 0.04, L - 0.7, W / 2 - 0.03, y, -0.32, { r: 0.01 }); }
    for (const zz of [0.42, 0.82]) k.box(frame, 0.05, 1.5, 0.05, W / 2 + 0.01, 0, zz, { r: 0.015 });
    for (let i = 0; i < 4; i++) k.cyl(wood, 0.016, 0.42, W / 2 + 0.01, 0.35 + i * 0.3, 0.62, { rx: Math.PI / 2, cy: true });
  },
  crib(k, it, c) {
    const m = bodyMat(k, c), linen = k.m('linen', '#f4f2ee'), W = 0.72, L = 0.92, z0 = -0.02;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.box(m, 0.045, 0.92, 0.045, sx * (L / 2), 0, z0 + sz * W / 2, { r: 0.015 });
    for (const y of [0.25, 0.88]) {
      for (const sz of [-1, 1]) k.box(m, L, 0.035, 0.03, 0, y, z0 + sz * W / 2, { r: 0.012 });
      for (const sx of [-1, 1]) k.box(m, 0.03, 0.035, W, sx * L / 2, y, z0, { r: 0.012 });
    }
    for (let i = 1; i < 10; i++) for (const sz of [-1, 1]) k.cyl(m, 0.009, 0.6, -L / 2 + i * L / 10, 0.28, z0 + sz * W / 2, { seg: 6 });
    for (let i = 1; i < 7; i++) for (const sx of [-1, 1]) k.cyl(m, 0.009, 0.6, sx * L / 2, 0.28, z0 - W / 2 + i * W / 7, { seg: 6 });
    k.cushion(linen, L - 0.04, 0.1, W - 0.04, 0, 0.27, z0, { r: 0.04 });
    k.cushion(k.m('linen', '#9fb3c8'), 0.4, 0.04, 0.5, 0.1, 0.36, z0, { r: 0.02, puff: 0.02 });
    // mobile
    const arm = k.m('wood', OAK);
    k.bar(arm, [-L / 2, 0.92, z0 - W / 2], [-L / 2 + 0.06, 1.25, z0 - W / 2 + 0.05], 0.008);
    k.bar(arm, [-L / 2 + 0.06, 1.25, z0 - W / 2 + 0.05], [0, 1.27, z0], 0.006);
    const cols = ['#f2a65a', '#7fb7d9', '#9ccf8a', '#e98fa8'];
    for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2, x = Math.cos(a) * 0.14, z = z0 + Math.sin(a) * 0.14; k.cyl(k.m('matte', '#dddddd'), 0.002, 0.14, x, 1.12, z, { seg: 3 }); k.sphere(k.m('matte', cols[i]), 0.035, x, 1.1, z, { sy: 0.7 }); }
    k.torus(arm, 0.14, 0.004, 0, 1.26, z0, { rx: Math.PI / 2 });
  },
};

function ASH() { return '#e0c9a6'; }
