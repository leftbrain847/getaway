// Electronics and lighting. Centred frame, front +z, metres. Screens are named 'screen', lit parts 'bulb'.
import { bodyMat, metalMat, OAK, WALNUT, BLACK, BRASS, WOODS, darken, lighten } from './common.js';

const back = (k) => -k.D / 2 + k.cfg.wallGap;
const screenMat = (k) => k.m('screen', '#ffffff', { map: 'screen_off' });

function tvPanel(k, w, h, x, y, z, frame = '#1d1f22', depth = 0.035) {
  k.meta.screen ??= 'tv';
  k.box(k.m('gloss', frame), w + 0.02, h + 0.02, depth, x, y - 0.01, z, { r: 0.006 });
  k.plane(screenMat(k), w, h, x, y + h / 2, z + depth / 2 + 0.001, { name: 'screen' });
}

function lampLight(k, x, y, z) {
  const L = k.shape.light;
  k.light({ x, y, z, color: L.color, intensity: L.intensity, distance: L.distance });
}

function shadeDrum(k, c, rBot, rTop, h, x, y, z) {
  k.lathe(k.m('shade', lighten(c, 0.1)), [[rBot, 0], [rTop, h]], x, y, z, { name: 'shade' });
  k.torus(k.m('metal', '#c8b48a'), rBot, 0.003, x, y, z, { rx: Math.PI / 2, seg: 24 });
}

export const TECH = {
  tv_basic(k, it, c) {
    const cab = k.m('wood', OAK), z0 = -0.2;
    k.box(cab, 0.86, 0.42, 0.42, 0, 0.06, z0, { r: 0.012 });
    k.legs(k.m('metal', BLACK), 0.8, 0.36, 0.06, 0.03, 0.012);
    k.box(k.m('matte', '#2a2420'), 0.8, 0.16, 0.01, 0, 0.13, z0 + 0.205, { r: 0 });
    k.box(k.m('plastic', '#1d1d1d'), 0.3, 0.06, 0.2, 0.15, 0.15, z0 + 0.05, { r: 0.008 });
    k.box(k.m('plastic', c), 0.18, 0.02, 0.12, 0, 0.48, z0, { r: 0.008 });
    k.box(k.m('plastic', c), 0.04, 0.08, 0.03, 0, 0.5, z0 - 0.01, { r: 0.008 });
    tvPanel(k, 0.72, 0.41, 0, 0.56, z0 + 0.01, c);
  },
  tv_flat(k, it, c) {
    const wood = bodyMat(k, c), z0 = -0.24;
    k.legs(k.m('metal', BLACK), 1.7, 0.38, 0.14, 0.04, 0.014, { foot: 0.012 });
    k.box(wood, 1.8, 0.4, 0.44, 0, 0.14, z0, { r: 0.012 });
    const slat = k.m('wood', WOODS.has(c) ? darken(c, 0.15) : OAK);
    for (let i = 0; i < 34; i++) k.box(slat, 0.022, 0.34, 0.015, -0.85 + i * 0.0515, 0.17, z0 + 0.225, { r: 0.004 });
    k.box(k.m('metal', '#1d1f22'), 0.36, 0.015, 0.22, 0, 0.54, z0, { r: 0.006 });
    k.box(k.m('metal', '#1d1f22'), 0.05, 0.1, 0.04, 0, 0.55, z0 - 0.03, { r: 0.008 });
    tvPanel(k, 1.22, 0.69, 0, 0.62, z0 - 0.03, '#141517', 0.03);
    k.lathe(k.m('ceramic', '#e9e4da'), [[0, 0], [0.06, 0], [0.08, 0.1], [0.05, 0.22], [0, 0.22]], -0.72, 0.54, z0);
    k.box(k.m('matte', '#3b4a5a'), 0.22, 0.04, 0.16, 0.65, 0.54, z0, { r: 0.004 });
  },
  tv_wall(k, it, c) {
    const z = back(k), y = it.mountHeight;
    tvPanel(k, 1.66, 0.94, 0, y - 0.47, z + 0.02, c, 0.026);
    k.box(k.m('metal', '#1a1a1a'), 0.3, 0.3, 0.02, 0, y - 0.15, z + 0.005, { r: 0.004 });
    k.box(k.m('fabric', '#2a2c30'), 1.0, 0.07, 0.09, 0, y - 0.66, z + 0.045, { r: 0.03 });
  },
  computer_desktop(k, it, c) {
    k.meta.screen = 'pc';
    const plastic = k.m('plastic', c), dark = k.m('plastic', '#1d1f22'), z0 = -0.15;
    k.box(plastic, 0.2, 0.012, 0.16, 0, 0, z0, { r: 0.006 });
    k.box(plastic, 0.04, 0.2, 0.025, 0, 0.01, z0 - 0.02, { r: 0.008 });
    tvPanel(k, 0.52, 0.29, 0, 0.17, z0 - 0.0, c, 0.025);
    k.box(k.m('plastic', '#2a2c30'), 0.44, 0.018, 0.14, -0.02, 0, z0 + 0.25, { r: 0.006 });
    k.box(k.m('plastic', '#e9e9e9'), 0.41, 0.004, 0.11, -0.02, 0.018, z0 + 0.25, { r: 0.002 });
    k.sphere(dark, 0.03, 0.3, 0.012, z0 + 0.26, { sy: 0.45, sx: 0.7 });
    k.box(plastic, 0.18, 0.42, 0.4, 0.38, 0, z0 + 0.02, { r: 0.012 });
    k.box(k.m('emissive', '#7dd8ff'), 0.008, 0.008, 0.004, 0.38, 0.38, z0 + 0.222);
  },
  computer_deluxe(k, it, c) {
    k.meta.screen = 'pc';
    const dark = k.m('metal', c), z0 = -0.15;
    k.box(dark, 0.26, 0.012, 0.2, 0, 0, z0, { r: 0.008 });
    k.box(dark, 0.05, 0.22, 0.03, 0, 0.01, z0 - 0.04, { r: 0.008 });
    k.bentBox(k.m('gloss', '#141517'), 0.86, 0.38, 0.03, 0.06, 0, 0.14, z0, { cols: 24 });
    k.bentBox(screenMat(k), 0.83, 0.35, 0.002, 0.06, 0, 0.155, z0 + 0.016, { cols: 24, uv: 'keep', name: 'screen' });
    k.box(k.m('plastic', '#25272b'), 0.46, 0.02, 0.15, -0.04, 0, z0 + 0.27, { r: 0.006 });
    k.box(k.m('emissive', '#b98cff'), 0.44, 0.003, 0.13, -0.04, 0.02, z0 + 0.27, { r: 0.001 });
    k.box(k.m('fabric', '#2a2c30'), 0.3, 0.004, 0.24, 0.34, 0, z0 + 0.27, { r: 0.002 });
    k.sphere(k.m('plastic', '#1d1f22'), 0.03, 0.34, 0.01, z0 + 0.27, { sy: 0.45, sx: 0.7 });
    // small speakers with glow rings either side of the screen
    for (const sx of [-1, 1]) {
      k.box(dark, 0.07, 0.16, 0.08, sx * 0.4, 0, z0 + 0.12, { r: 0.012 });
      k.torus(k.m('emissive', '#7dd8ff'), 0.022, 0.003, sx * 0.4, 0.1, z0 + 0.161);
    }
  },
  stereo(k, it, c) {
    const box = bodyMat(k, c), dark = k.m('matte', '#1c1c1c'), cone = k.m('rubber', '#2b2b2b'), z0 = -0.25;
    for (const sx of [-1, 1]) {
      const x = sx * 0.34;
      k.box(box, 0.24, 0.96, 0.3, x, 0.02, z0, { r: 0.015 });
      k.box(dark, 0.21, 0.9, 0.01, x, 0.05, z0 + 0.15, { r: 0.006 });
      for (const [y, r] of [[0.78, 0.035], [0.55, 0.08], [0.28, 0.08]]) {
        k.lathe(cone, [[r, 0], [r * 0.4, -0.02], [0, -0.02]], x, y, z0 + 0.165, { rx: -Math.PI / 2, name: r > 0.05 ? 'cones' : undefined });
        k.torus(k.m('metal', '#444444'), r, 0.005, x, y, z0 + 0.158);
      }
    }
    k.box(k.m('wood', OAK), 0.4, 0.5, 0.36, 0, 0, z0, { r: 0.01 });
    k.box(k.m('metal', '#1d1f22'), 0.36, 0.1, 0.3, 0, 0.5, z0, { r: 0.008 });
    k.box(k.m('emissive', '#4fe3c1'), 0.12, 0.025, 0.004, 0.06, 0.55, z0 + 0.152, { name: 'leds', hidden: true });
    k.cyl(k.m('brushed', '#bbbbbb'), 0.025, 0.02, -0.1, 0.55, z0 + 0.15, { rx: Math.PI / 2, cy: true });
  },
  stereo_deluxe(k, it, c) {
    const wood = bodyMat(k, c), dark = k.m('fabric', '#2a2a2a'), z0 = -0.24;
    k.legs(k.m('brass', BRASS), 1.0, 0.36, 0.16, 0.03, 0.013, { foot: 0.01, splay: 0.01 });
    k.box(k.m('wood', WALNUT), 1.06, 0.36, 0.42, 0, 0.16, z0, { r: 0.012 });
    for (let i = 0; i < 2; i++) k.box(k.m('wood', darken(WALNUT, 0.15)), 0.5, 0.3, 0.012, -0.26 + i * 0.52, 0.19, z0 + 0.21, { r: 0.005 });
    k.box(k.m('wood', '#3d2c22'), 0.46, 0.06, 0.36, 0, 0.52, z0, { r: 0.012 });
    k.cyl(k.m('rubber', '#151515'), 0.155, 0.012, -0.02, 0.58, z0, { name: 'platter' });
    k.cyl(k.m('gloss', '#101010'), 0.15, 0.004, -0.02, 0.592, z0, { name: 'platter' });
    k.cyl(k.m('paint', '#c94f3a'), 0.045, 0.002, -0.02, 0.596, z0, { name: 'platter' });
    k.bar(k.m('chrome', '#e0e0e0'), [0.18, 0.61, z0 - 0.12], [0.07, 0.6, z0 + 0.08], 0.005);
    for (const sx of [-1, 1]) {
      const x = sx * 0.78;
      k.box(wood, 0.3, 1.02, 0.34, x, 0, z0, { r: 0.02 });
      k.box(dark, 0.27, 0.94, 0.01, x, 0.05, z0 + 0.17, { r: 0.02 });
      for (const [y, r] of [[0.88, 0.03], [0.66, 0.09], [0.36, 0.1]]) {
        k.lathe(k.m('paint', '#c8b48a'), [[r, 0], [r * 0.4, -0.025], [0, -0.025]], x, y, z0 + 0.185, { rx: -Math.PI / 2, name: r > 0.05 ? 'cones' : undefined });
        k.torus(k.m('brass', '#d9bf86'), r, 0.006, x, y, z0 + 0.178);
      }
    }
    k.box(k.m('emissive', '#ffb34d'), 0.1, 0.02, 0.004, 0.3, 0.45, z0 + 0.215, { name: 'leds', hidden: true });
  },
  game_console(k, it, c) {
    k.meta.screen = 'tv';
    const body = k.m('plastic', c), acc = k.m('plastic', c === '#f2f2f2' ? '#1d1f22' : '#f2f2f2'), z0 = -0.15;
    k.box(acc, 0.32, 0.06, 0.24, 0, 0, z0, { r: 0.012 });
    k.bentBox(body, 0.34, 0.02, 0.26, -0.02, 0, 0.06, z0, { cols: 12 });
    k.box(k.m('emissive', '#4fa3ff'), 0.12, 0.004, 0.004, 0, 0.03, z0 + 0.121);
    for (const sx of [-1, 1]) {
      const x = 0.12 * sx + 0.05, z = z0 + 0.28;
      k.box(body, 0.13, 0.03, 0.07, x, 0, z, { r: 0.014, ry: sx * 0.2 });
      for (const hx of [-1, 1]) k.sphere(body, 0.03, x + hx * 0.055, 0.015, z + 0.025, { sy: 0.6, sz: 1.3 });
      k.cyl(acc, 0.009, 0.012, x - 0.025, 0.03, z - 0.01);
    }
  },
  phone_wall(k, it, c) {
    const body = k.m('plastic', c), z = back(k), y = it.mountHeight;
    k.box(body, 0.14, 0.24, 0.05, 0, y - 0.12, z + 0.025, { r: 0.02 });
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) k.box(k.m('plastic', '#f4f4f2'), 0.022, 0.016, 0.01, -0.03 + j * 0.03, y - 0.06 - i * 0.025, z + 0.052, { r: 0.004 });
    k.tube(body, [[-0.055, y + 0.13, z + 0.07], [-0.07, y + 0.05, z + 0.075], [-0.07, y - 0.05, z + 0.075], [-0.055, y - 0.13, z + 0.07]], 0.018, { name: 'handset' });
    for (const yy of [y + 0.13, y - 0.13]) k.sphere(body, 0.03, -0.055, yy, z + 0.07, { sz: 0.6, name: 'handset' });
    const coil = [];
    for (let i = 0; i <= 40; i++) { const t = i / 40, a = t * Math.PI * 24; coil.push([0.02 + Math.cos(a) * 0.012, y - 0.2 - t * 0.35 + Math.sin(t * 3) * 0.02, z + 0.05 + Math.sin(a) * 0.012]); }
    k.tube(k.m('plastic', c), coil, 0.003, { seg: 120, radial: 4 });
  },

  // ---------------- lighting ----------------
  lamp_table(k, it, c) {
    const z0 = -0.15, cer = k.m('ceramic', c);
    k.lathe(cer, [[0, 0], [0.06, 0], [0.09, 0.04], [0.105, 0.12], [0.09, 0.2], [0.04, 0.24], [0.025, 0.25], [0, 0.25]], 0, 0, z0);
    k.cyl(k.m('brass', BRASS), 0.008, 0.1, 0, 0.25, z0);
    shadeDrum(k, '#f1ece2', 0.15, 0.11, 0.18, 0, 0.32, z0);
    k.sphere(k.m('glow', '#ffe7c2'), 0.03, 0, 0.38, z0, { name: 'bulb' });
    lampLight(k, 0, 0.4, z0);
  },
  lamp_table_deluxe(k, it, c) {
    const z0 = -0.15, m = metalMat(k, c);
    k.cyl(m, 0.08, 0.02, 0, 0, z0, { rt: 0.075 });
    k.cyl(m, 0.008, 0.2, 0, 0.02, z0);
    k.torus(m, 0.13, 0.007, 0, 0.36, z0, { arc: Math.PI * 1.3, rz: -Math.PI * 0.15 - Math.PI / 2 + Math.PI * 0.0 });
    k.sphere(k.m('glow', '#fff1dc'), 0.11, 0, 0.36, z0, { name: 'bulb' });
    lampLight(k, 0, 0.36, z0);
  },
  lamp_floor(k, it, c) {
    const m = k.m('metal', c === '#e9e4da' ? '#2b2b2b' : darken(c, 0.2));
    k.cyl(m, 0.15, 0.025, 0, 0, 0, { rt: 0.14 });
    k.cyl(m, 0.011, 1.33, 0, 0.025, 0);
    shadeDrum(k, c, 0.21, 0.19, 0.3, 0, 1.3, 0);
    k.sphere(k.m('glow', '#ffe7c2'), 0.035, 0, 1.42, 0, { name: 'bulb' });
    lampLight(k, 0, 1.42, 0);
  },
  lamp_floor_arc(k, it, c) {
    const m = metalMat(k, c), marble = k.m('marble', '#ffffff'), x0 = -0.3;
    k.box(marble, 0.28, 0.3, 0.2, x0, 0, 0, { r: 0.012 });
    k.tube(m, [[x0, 0.3, 0], [x0 + 0.05, 1.3, 0], [x0 + 0.35, 1.95, 0], [x0 + 0.8, 1.98, 0], [x0 + 1.1, 1.82, 0]], 0.012);
    k.lathe(m, [[0.02, 0], [0.04, 0], [0.14, -0.08], [0.2, -0.2], [0.19, -0.2]], x0 + 1.1, 1.82, 0, { side: k.THREE.DoubleSide, name: 'shade' });
    k.lathe(k.m('paint', '#f4f3ef', { side: k.THREE.DoubleSide }), [[0.188, -0.199], [0.13, -0.085], [0.035, -0.005]], x0 + 1.1, 1.82, 0);
    k.sphere(k.m('glow', '#fff1dc'), 0.045, x0 + 1.1, 1.66, 0, { name: 'bulb' });
    lampLight(k, x0 + 1.1, 1.6, 0);
  },
  ceiling_light(k, it, c) {
    const top = k.cfg.ceilingHeight;
    k.cyl(k.m('paint', c), 0.22, 0.03, 0, top - 0.03, 0);
    k.lathe(k.m('glow', '#fff4e3'), [[0.2, 0], [0.19, -0.05], [0.12, -0.09], [0, -0.1]], 0, top - 0.03, 0, { name: 'bulb', cast: false });
    lampLight(k, 0, top - 0.25, 0);
  },
  ceiling_pendant(k, it, c) {
    const top = k.cfg.ceilingHeight, m = k.m('paint', c);
    k.cyl(m, 0.05, 0.02, 0, top - 0.02, 0);
    k.cyl(k.m('rubber', '#1a1a1a'), 0.003, 0.62, 0, top - 0.64, 0, { seg: 5 });
    k.lathe(k.m('paint', c, { side: k.THREE.DoubleSide }), [[0.03, 0], [0.04, -0.02], [0.08, -0.06], [0.16, -0.16], [0.2, -0.24], [0.205, -0.25]], 0, top - 0.62, 0, { name: 'shade' });
    k.lathe(k.m('brass', BRASS), [[0.205, -0.25], [0.2, -0.25]], 0, top - 0.62, 0);
    k.sphere(k.m('glow', '#fff1dc'), 0.05, 0, top - 0.8, 0, { name: 'bulb' });
    lampLight(k, 0, top - 0.95, 0);
  },
  chandelier(k, it, c) {
    const top = k.cfg.ceilingHeight, m = metalMat(k, c);
    k.cyl(m, 0.06, 0.02, 0, top - 0.02, 0);
    k.cyl(m, 0.008, 0.45, 0, top - 0.47, 0);
    k.sphere(m, 0.04, 0, top - 0.5, 0);
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * Math.PI * 2, r = i % 2 ? 0.42 : 0.3, y = top - (i % 2 ? 0.62 : 0.52);
      k.bar(m, [0, top - 0.5, 0], [Math.cos(a) * r, y, Math.sin(a) * r], 0.006);
      k.sphere(k.m('glow', '#fff1dc'), 0.06, Math.cos(a) * r, y - 0.05, Math.sin(a) * r, { name: 'bulb' });
    }
    lampLight(k, 0, top - 0.7, 0);
  },
  wall_light(k, it, c) {
    const m = metalMat(k, c), z = back(k), y = it.mountHeight;
    k.box(m, 0.08, 0.14, 0.015, 0, y - 0.07, z + 0.008, { r: 0.006 });
    k.bar(m, [0, y, z + 0.01], [0, y, z + 0.12], 0.012);
    k.cyl(m, 0.055, 0.2, 0, y - 0.1, z + 0.14);
    k.cyl(k.m('glow', '#fff1dc'), 0.05, 0.006, 0, y + 0.1, z + 0.14, { name: 'bulb' });
    k.cyl(k.m('glow', '#fff1dc'), 0.05, 0.006, 0, y - 0.106, z + 0.14, { name: 'bulb' });
    lampLight(k, 0, y, z + 0.2);
  },
};
