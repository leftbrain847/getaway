// Seating: chairs, sofas, stools, benches. Centred frame, front +z, metres.
import { bodyMat, metalMat, OAK, WALNUT, BLACK, BRASS, darken, lighten } from './common.js';

function dinerBack(k, w, posts = true) {
  // two rear posts rising from the back legs and two curved rails
  if (posts) for (const sx of [-1, 1]) k.box(w, 0.032, 0.4, 0.03, sx * 0.19, 0.46, -0.19, { r: 0.01, rx: -0.07 });
}

function officeBase(k, metal, h = 0.42) {
  // five-star base on casters with a gas lift
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * Math.PI * 2, x = Math.sin(a) * 0.3, z = Math.cos(a) * 0.3;
    k.bar(metal, [0, 0.085, 0], [x, 0.06, z], 0.018, { rt: 0.022 });
    k.sphere(k.m('plastic', '#1b1b1b'), 0.03, x, 0.03, z);
  }
  k.cyl(k.m('chrome', '#dddddd'), 0.022, h - 0.1, 0, 0.08, 0);
  k.cyl(k.m('plastic', '#202020'), 0.045, 0.1, 0, 0.06, 0, { rt: 0.03 });
}

function sofa(k, c, { seats, style }) {
  const W = k.W - 0.06, D = 0.9, z0 = -k.D / 2 + 0.03 + D / 2 - 0.02;
  const deluxe = style === 'cloud', love = style === 'love', basic = style === 'basic';
  const fab = deluxe || love ? k.m('velvet', c) : k.m('fabric', c);
  const fabDark = deluxe || love ? k.m('velvet', darken(c, 0.12)) : k.m('fabric', darken(c, 0.1));
  const legH = deluxe ? 0.06 : 0.13, baseH = deluxe ? 0.22 : 0.17;
  const armW = basic ? 0.16 : love ? 0.2 : deluxe ? 0.22 : 0.17, armH = deluxe ? 0.6 : 0.62;
  // legs or plinth
  if (deluxe) k.box(k.m('brass', '#d2b77e'), W - 0.3, legH, D - 0.3, 0, 0, z0, { r: 0.01 });
  else if (basic) k.legs(k.m('metal', BLACK), W - 0.1, D - 0.12, legH, 0.03, 0.018, { square: true });
  else k.legs(k.m('wood', WALNUT), W - 0.12, D - 0.14, legH, 0.03, 0.024, { foot: 0.016, splay: 0.025 });
  // base frame
  k.box(fabDark, W, baseH, D, 0, legH, z0, { r: 0.04 });
  // arms
  for (const sx of [-1, 1]) {
    const ax = sx * (W / 2 - armW / 2);
    if (love) {
      k.box(fab, armW, armH - legH - 0.08, D, ax, legH, z0, { r: 0.06 });
      k.cyl(fab, armW / 2 + 0.015, D, ax + sx * 0.0, armH - 0.08, z0, { rx: Math.PI / 2, cy: true });
    } else k.cushion(fab, armW, armH - legH, D, ax, legH, z0, { r: basic ? 0.035 : 0.07, puff: basic ? 0.005 : 0.02 });
  }
  // back
  const backT = deluxe ? 0.26 : 0.2, backH = (deluxe ? 0.78 : 0.82) - legH;
  k.box(fabDark, W - armW * 2 + 0.02, backH, backT, 0, legH, z0 - D / 2 + backT / 2, { r: 0.05 });
  // seat and back cushions
  const inner = W - armW * 2, cw = inner / seats, seatTop = deluxe ? 0.42 : 0.43;
  const sh = seatTop - legH - baseH + 0.02, sd = D - backT - (deluxe ? 0.02 : 0.03);
  for (let i = 0; i < seats; i++) {
    const x = -inner / 2 + cw * (i + 0.5);
    k.cushion(fab, cw - 0.012, sh + (deluxe ? 0.06 : 0.02), sd, x, legH + baseH - 0.02, z0 + D / 2 - sd / 2, { r: deluxe ? 0.08 : 0.05, puff: deluxe ? 0.05 : 0.025 });
    const bh = deluxe ? 0.42 : 0.4;
    k.cushion(fab, cw - 0.02, bh, deluxe ? 0.22 : 0.17, x, seatTop - 0.02, z0 - D / 2 + backT + (deluxe ? 0.08 : 0.06), { r: deluxe ? 0.09 : 0.06, puff: deluxe ? 0.05 : 0.03, axis: 'z', rx: -0.12 });
  }
  // a throw pillow on each end of bigger sofas
  if (seats >= 3 || deluxe) {
    const accent = k.m('linen', lighten(c, 0.55));
    for (const sx of [-1, 1]) k.cushion(accent, 0.4, 0.4, 0.12, sx * (inner / 2 - 0.26), seatTop + 0.02, z0 - D / 2 + backT + 0.2, { r: 0.06, puff: 0.04, axis: 'z', rx: -0.3, rz: sx * 0.12 });
  }
}

export const SEATING = {
  chair_dining_basic(k, it, c) {
    const w = k.m('wood', c);
    k.legs(w, 0.42, 0.4, 0.44, 0.025, 0.017, { foot: 0.014, square: true });
    // stretchers
    for (const sx of [-1, 1]) k.box(w, 0.018, 0.02, 0.34, sx * 0.185, 0.14, 0, { r: 0.005 });
    k.box(w, 0.46, 0.035, 0.44, 0, 0.44, 0.005, { r: 0.012 });
    dinerBack(k, w);
    k.bentBox(w, 0.4, 0.075, 0.022, 0.015, 0, 0.75, -0.22, { rx: -0.07 });
    k.bentBox(w, 0.4, 0.05, 0.02, 0.015, 0, 0.6, -0.21, { rx: -0.07 });
  },
  chair_dining(k, it, c) {
    const w = k.m('wood', c);
    k.legs(w, 0.42, 0.4, 0.43, 0.03, 0.02, { foot: 0.013, splay: 0.02 });
    k.cushion(w, 0.47, 0.04, 0.45, 0, 0.43, 0.01, { r: 0.018, puff: -0.006 });
    for (const sx of [-1, 1]) k.bar(w, [sx * 0.18, 0.46, -0.18], [sx * 0.2, 0.8, -0.25], 0.016, { rt: 0.014 });
    k.bentBox(w, 0.5, 0.11, 0.024, 0.06, 0, 0.7, -0.22, { rx: -0.16 });
  },
  chair_dining_designer(k, it, c) {
    const leg = k.m('wood', WALNUT), shell = k.m('velvet', c);
    k.legs(leg, 0.36, 0.34, 0.42, 0.02, 0.018, { foot: 0.011, splay: 0.05 });
    k.box(k.m('metal', BLACK), 0.36, 0.02, 0.34, 0, 0.405, 0, { r: 0.005 });
    k.cushion(shell, 0.5, 0.07, 0.47, 0, 0.415, 0.02, { r: 0.03, puff: 0.012 });
    k.bentBox(shell, 0.54, 0.38, 0.035, 0.1, 0, 0.45, -0.17, { rx: -0.2, bendY: 0.03 });
  },
  chair_desk(k, it, c) {
    const fab = k.m('fabric', c), plastic = k.m('plastic', '#1f2125');
    officeBase(k, k.m('metal', '#2a2a2a'));
    k.cushion(fab, 0.48, 0.08, 0.46, 0, 0.42, 0.02, { r: 0.035, puff: 0.012 });
    k.box(plastic, 0.4, 0.025, 0.4, 0, 0.405, 0.02, { r: 0.01 });
    k.bar(plastic, [0, 0.43, -0.2], [0, 0.6, -0.25], 0.02);
    k.cushion(fab, 0.44, 0.44, 0.07, 0, 0.55, -0.24, { r: 0.03, puff: 0.02, axis: 'z', rx: -0.08 });
    for (const sx of [-1, 1]) {
      k.bar(plastic, [sx * 0.22, 0.44, 0], [sx * 0.24, 0.62, 0], 0.014);
      k.box(plastic, 0.06, 0.025, 0.24, sx * 0.24, 0.62, 0.01, { r: 0.012 });
    }
  },
  chair_desk_ergo(k, it, c) {
    const fab = k.m('fabric', c), mesh = k.m('fabric', darken(c, 0.25)), frame = k.m('plastic', '#1b1c1f'), alu = k.m('brushed', '#b9bcc0');
    officeBase(k, alu);
    k.cushion(fab, 0.5, 0.08, 0.49, 0, 0.42, 0.02, { r: 0.035, puff: 0.012 });
    k.box(frame, 0.42, 0.03, 0.42, 0, 0.4, 0.02, { r: 0.01 });
    k.bar(frame, [0, 0.42, -0.22], [0, 0.62, -0.28], 0.025);
    k.tube(frame, [[-0.24, 0.55, -0.27], [-0.25, 0.85, -0.3], [-0.2, 1.02, -0.32], [0.2, 1.02, -0.32], [0.25, 0.85, -0.3], [0.24, 0.55, -0.27]], 0.016, { closed: true });
    k.bentBox(mesh, 0.46, 0.46, 0.012, 0.05, 0, 0.56, -0.28, { rx: -0.08 });
    k.cushion(fab, 0.3, 0.12, 0.08, 0, 1.0, -0.33, { r: 0.035, axis: 'z', rx: -0.15 });
    for (const sx of [-1, 1]) {
      k.bar(frame, [sx * 0.24, 0.44, -0.04], [sx * 0.26, 0.66, -0.02], 0.016);
      k.box(frame, 0.08, 0.03, 0.26, sx * 0.26, 0.66, 0.0, { r: 0.014 });
    }
  },
  chair_lounge(k, it, c) {
    const fab = k.m('fabric', c), leg = k.m('wood', WALNUT);
    k.legs(leg, 0.74, 0.74, 0.12, 0.05, 0.024, { foot: 0.016, splay: 0.025 });
    k.box(k.m('fabric', darken(c, 0.1)), 0.86, 0.18, 0.84, 0, 0.12, 0, { r: 0.04 });
    for (const sx of [-1, 1]) k.cushion(fab, 0.15, 0.48, 0.84, sx * 0.355, 0.12, 0, { r: 0.07, puff: 0.02 });
    k.box(k.m('fabric', darken(c, 0.1)), 0.58, 0.72, 0.18, 0, 0.12, -0.33, { r: 0.05 });
    k.cushion(fab, 0.56, 0.14, 0.62, 0, 0.29, 0.09, { r: 0.05, puff: 0.03 });
    k.cushion(fab, 0.54, 0.42, 0.15, 0, 0.42, -0.19, { r: 0.06, puff: 0.035, axis: 'z', rx: -0.14 });
  },
  chair_lounge_deluxe(k, it, c) {
    const fab = k.m('velvet', c), leg = k.m('wood', WALNUT);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.lathe(leg, [[0, 0], [0.022, 0], [0.03, 0.04], [0.02, 0.08], [0.028, 0.13], [0, 0.13]], sx * 0.34, 0, sz * 0.32);
    k.box(fab, 0.84, 0.2, 0.8, 0, 0.13, 0.02, { r: 0.05 });
    // tall back and wings
    k.cushion(fab, 0.74, 0.86, 0.16, 0, 0.18, -0.32, { r: 0.07, puff: 0.03, axis: 'z' });
    for (const sx of [-1, 1]) {
      k.bentBox(fab, 0.5, 0.62, 0.11, -0.06, sx * 0.37, 0.3, -0.1, { ry: sx * Math.PI / 2 });
      k.cushion(fab, 0.12, 0.24, 0.6, sx * 0.37, 0.3, 0.08, { r: 0.06, puff: 0.02 });
    }
    k.cushion(fab, 0.62, 0.16, 0.6, 0, 0.3, 0.08, { r: 0.06, puff: 0.035 });
    // buttons on the back
    const btn = k.m('velvet', darken(c, 0.3));
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) k.sphere(btn, 0.012, -0.18 + i * 0.18, 0.62 + j * 0.2, -0.23, { seg: 6 });
  },
  loveseat(k, it, c) { sofa(k, c, { seats: 2, style: 'love' }); },
  sofa_2(k, it, c) { sofa(k, c, { seats: 2, style: 'basic' }); },
  sofa_3(k, it, c) { sofa(k, c, { seats: 3, style: 'linden' }); },
  sofa_3_deluxe(k, it, c) { sofa(k, c, { seats: 3, style: 'cloud' }); },
  stool_bar(k, it, c) {
    const w = k.m('wood', c), metal = k.m('metal', BLACK);
    k.legs(metal, 0.3, 0.3, 0.7, 0.02, 0.012, { foot: 0.012, splay: 0.06 });
    k.torus(metal, 0.2, 0.008, 0, 0.26, 0, { rx: Math.PI / 2 });
    k.cyl(w, 0.2, 0.045, 0, 0.69, 0, { rt: 0.19 });
    k.cushion(k.m('leather', '#5a3b2a'), 0.34, 0.03, 0.34, 0, 0.73, 0, { r: 0.015 , puff: 0.006 });
  },
  bench_outdoor(k, it, c) {
    const iron = k.m('metal', '#2e3330'), wood = k.m('wood', c);
    for (const sx of [-1, 1]) {
      const x = sx * 0.78;
      k.bar(iron, [x, 0, 0.2], [x, 0.42, 0.18], 0.022);
      k.bar(iron, [x, 0, -0.18], [x, 0.85, -0.26], 0.022);
      k.bar(iron, [x, 0.42, 0.2], [x, 0.42, -0.22], 0.018);
      k.tube(iron, [[x, 0.42, 0.2], [x, 0.6, 0.22], [x, 0.64, 0.12], [x, 0.62, -0.05]], 0.018);
    }
    for (let i = 0; i < 4; i++) k.box(wood, 1.72, 0.03, 0.085, 0, 0.42, 0.16 - i * 0.105, { r: 0.008 });
    for (let i = 0; i < 3; i++) k.box(wood, 1.72, 0.085, 0.028, 0, 0.5 + i * 0.12, -0.21 - i * 0.017, { r: 0.008, rx: -0.14 });
  },
  beanbag(k, it, c) {
    const fab = k.m('leather', c);
    const prof = [[0, 0], [0.3, 0.01], [0.4, 0.07], [0.43, 0.18], [0.41, 0.3], [0.34, 0.4], [0.25, 0.46], [0.12, 0.47], [0, 0.44]];
    k.lathe(fab, prof, 0, 0, 0.02, { sx: 1, sz: 1.05 });
    k.cushion(fab, 0.62, 0.34, 0.2, 0, 0.18, -0.24, { r: 0.1, puff: 0.06, axis: 'z', rx: -0.3 });
  },
};
