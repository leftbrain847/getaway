// Appliances and plumbing. Centred frame, front +z, metres.
import { bodyMat, metalMat, cabinet, OAK, WALNUT, BLACK, BRASS, STEEL, WHITE, darken, lighten, WOODS } from './common.js';

const appliance = (k, c) => (c.toLowerCase() === '#c8ccd0' ? k.m('brushed', '#d4d7da') : k.m('paint', c));

function tap(k, metal, x, y, z, { reach = 0.18, height = 0.3, gooseneck = true } = {}) {
  k.cyl(metal, 0.022, 0.05, x, y, z);
  if (gooseneck) k.tube(metal, [[x, y + 0.04, z], [x, y + height * 0.8, z], [x, y + height, z + reach * 0.4], [x, y + height * 0.85, z + reach], [x, y + height * 0.6, z + reach]], 0.013);
  else k.bar(metal, [x, y + 0.08, z], [x, y + 0.1, z + reach], 0.012);
  k.bar(metal, [x + 0.04, y + 0.06, z], [x + 0.09, y + 0.1, z], 0.007);
  return { x, y: y + (gooseneck ? height * 0.6 : 0.08), z: z + reach };
}

function water(k, name, x, y0, y1, z, r = 0.008) {
  k.cyl(k.m('water', '#bfe6f5'), r, y0 - y1, x, y1, z, { name, hidden: true, seg: 8, cast: false });
}

export const KITCHEN = {
  fridge_basic(k, it, c) {
    const body = appliance(k, c), z0 = -0.5 + 0.02 + 0.33, handle = k.m('brushed', '#c9ccd0'), dark = k.m('matte', '#262626');
    k.box(body, 0.72, 1.8, 0.62, 0, 0, z0 - 0.02, { r: 0.03 });
    k.box(dark, 0.68, 0.05, 0.6, 0, 0, z0 - 0.04, { r: 0.005 });
    k.box(body, 0.7, 1.12, 0.05, 0, 0.66, z0 + 0.3, { r: 0.025 });
    k.box(body, 0.7, 0.58, 0.05, 0, 0.06, z0 + 0.3, { r: 0.025 });
    k.box(handle, 0.025, 0.42, 0.035, -0.29, 1.0, z0 + 0.35, { r: 0.012 });
    k.box(handle, 0.025, 0.24, 0.035, -0.29, 0.38, z0 + 0.35, { r: 0.012 });
    k.box(k.m('plastic', '#d4d0c8'), 0.1, 0.03, 0.005, 0.22, 1.66, z0 + 0.328, { r: 0.002 });
  },
  fridge_deluxe(k, it, c) {
    const body = appliance(k, c), z0 = -0.5 + 0.02 + 0.35, handle = k.m('chrome', '#e4e4e4'), dark = k.m('gloss', '#1c1d1f');
    k.box(body, 0.9, 1.9, 0.66, 0, 0, z0 - 0.02, { r: 0.02 });
    for (const sx of [-1, 1]) {
      k.box(body, 0.444, 1.2, 0.06, sx * 0.224, 0.64, z0 + 0.32, { r: 0.018 });
      k.bar(handle, [sx * 0.03, 0.82, z0 + 0.4], [sx * 0.03, 1.66, z0 + 0.4], 0.013);
      for (const yy of [0.84, 1.64]) k.bar(handle, [sx * 0.03, yy, z0 + 0.35], [sx * 0.03, yy, z0 + 0.4], 0.009);
    }
    k.box(body, 0.89, 0.55, 0.06, 0, 0.06, z0 + 0.32, { r: 0.018 });
    k.bar(handle, [-0.3, 0.5, z0 + 0.39], [0.3, 0.5, z0 + 0.39], 0.013);
    k.box(dark, 0.18, 0.3, 0.02, -0.22, 1.12, z0 + 0.355, { r: 0.02 });
    k.box(k.m('emissive', '#9fd8ff'), 0.1, 0.03, 0.004, -0.22, 1.36, z0 + 0.366, { r: 0.002 });
    k.box(k.m('matte', '#262626'), 0.86, 0.06, 0.6, 0, 0, z0 - 0.04, { r: 0.005 });
  },
  stove_basic(k, it, c) {
    const body = appliance(k, c), glass = k.m('gloss', '#141516'), z0 = -0.5 + 0.02 + 0.3, steel = k.m('brushed', '#c9ccd0');
    k.box(body, 0.98, 0.88, 0.6, 0, 0, z0, { r: 0.008 });
    k.box(glass, 0.98, 0.03, 0.62, 0, 0.88, z0 + 0.01, { r: 0.006 });
    const rings = [[-0.22, -0.12, 0.09], [0.22, -0.12, 0.075], [-0.22, 0.14, 0.075], [0.22, 0.14, 0.09]];
    for (const [x, z, r] of rings) {
      k.torus(k.m('matte', '#3a3b3d'), r, 0.004, x, 0.911, z0 + z, { rx: Math.PI / 2 });
      k.cyl(k.m('emissive', '#ff4a1c'), r - 0.006, 0.002, x, 0.909, z0 + z, { name: 'burners', hidden: true });
    }
    // oven door with window and handle
    k.box(body, 0.9, 0.6, 0.03, 0, 0.12, z0 + 0.3, { r: 0.01 });
    k.box(glass, 0.62, 0.32, 0.01, 0, 0.22, z0 + 0.316, { r: 0.012 });
    k.bar(steel, [-0.36, 0.66, z0 + 0.36], [0.36, 0.66, z0 + 0.36], 0.012);
    for (const sx of [-1, 1]) k.bar(steel, [sx * 0.32, 0.66, z0 + 0.315], [sx * 0.32, 0.66, z0 + 0.36], 0.008);
    for (let i = 0; i < 4; i++) k.cyl(k.m('plastic', '#2a2a2a'), 0.022, 0.025, -0.3 + i * 0.2, 0.8, z0 + 0.3, { rx: Math.PI / 2, cy: true });
    k.box(k.m('matte', '#262626'), 0.94, 0.09, 0.02, 0, 0.02, z0 + 0.3, { r: 0.004 });
  },
  stove_deluxe(k, it, c) {
    const body = appliance(k, c), z0 = -0.5 + 0.02 + 0.32, grate = k.m('metal', '#1d1d1d'), brass = k.m('brass', '#d9bf86'), glass = k.m('gloss', '#141516');
    k.box(body, 0.98, 0.9, 0.64, 0, 0, z0, { r: 0.01 });
    k.box(k.m('brushed', '#cfd2d5'), 0.98, 0.02, 0.64, 0, 0.9, z0, { r: 0.004 });
    k.box(body, 0.98, 0.14, 0.04, 0, 0.9, z0 - 0.3, { r: 0.008 });
    for (const sx of [-1, 1]) {
      k.box(grate, 0.44, 0.02, 0.5, sx * 0.24, 0.92, z0, { r: 0.004 });
    }
    const burners = [[-0.24, -0.12], [0.24, -0.12], [-0.24, 0.12], [0.24, 0.12], [0, 0]];
    for (const [x, z] of burners) {
      k.cyl(k.m('metal', '#2e2e2e'), 0.05, 0.03, x, 0.92, z0 + z);
      k.torus(k.m('emissive', '#4a7dff'), 0.045, 0.006, x, 0.952, z0 + z, { rx: Math.PI / 2, name: 'burners', hidden: true });
    }
    k.box(body, 0.92, 0.56, 0.04, 0, 0.14, z0 + 0.32, { r: 0.012 });
    k.box(glass, 0.66, 0.3, 0.01, 0, 0.24, z0 + 0.342, { r: 0.012 });
    k.bar(brass, [-0.38, 0.66, z0 + 0.4], [0.38, 0.66, z0 + 0.4], 0.014);
    for (const sx of [-1, 1]) k.bar(brass, [sx * 0.34, 0.66, z0 + 0.34], [sx * 0.34, 0.66, z0 + 0.4], 0.009);
    for (let i = 0; i < 5; i++) k.cyl(brass, 0.026, 0.035, -0.36 + i * 0.18, 0.79, z0 + 0.34, { rx: Math.PI / 2, cy: true });
    k.box(k.m('matte', '#222222'), 0.94, 0.1, 0.02, 0, 0.02, z0 + 0.32, { r: 0.004 });
  },
  dishwasher(k, it, c) {
    k.meta.wet = true;
    const panel = appliance(k, c);
    const { front } = cabinet(k, '#efece6', { doors: 0, drawer: false });
    k.box(panel, 0.96, 0.7, 0.02, 0, 0.1, front - 0.03, { r: 0.006 });
    k.box(k.m('gloss', '#1b1c1e'), 0.96, 0.08, 0.02, 0, 0.8, front - 0.03, { r: 0.004 });
    k.box(k.m('emissive', '#7dff9b'), 0.04, 0.01, 0.004, 0.36, 0.84, front - 0.018);
    k.bar(k.m('brushed', '#c9ccd0'), [-0.3, 0.74, front], [0.3, 0.74, front], 0.01);
  },
  microwave(k, it, c) {
    const body = appliance(k, c), z0 = -0.18, glass = k.m('gloss', '#18191b');
    k.box(body, 0.52, 0.3, 0.4, 0, 0.01, z0, { r: 0.02 });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.cyl(k.m('rubber', '#1a1a1a'), 0.015, 0.012, sx * 0.22, 0, z0 + sz * 0.16);
    k.box(glass, 0.34, 0.22, 0.01, -0.07, 0.05, z0 + 0.2, { r: 0.012 });
    k.box(k.m('plastic', '#2a2b2d'), 0.12, 0.26, 0.01, 0.19, 0.03, z0 + 0.2, { r: 0.008 });
    k.box(k.m('emissive', '#7dd8ff'), 0.07, 0.025, 0.004, 0.19, 0.25, z0 + 0.206, { r: 0.002 });
    for (let i = 0; i < 3; i++) k.cyl(k.m('brushed', '#cccccc'), 0.012, 0.01, 0.19, 0.08 + i * 0.05, z0 + 0.21, { rx: Math.PI / 2, cy: true, seg: 10 });
  },
  trash_can(k, it, c) {
    const body = c.toLowerCase() === '#c8ccd0' ? k.m('brushed', '#cfd2d5') : k.m('paint', c), z0 = -0.15;
    k.lathe(body, [[0, 0.02], [0.15, 0.02], [0.155, 0.04], [0.16, 0.56], [0, 0.56]], 0, 0, z0);
    k.cyl(k.m('plastic', '#1d1d1d'), 0.15, 0.02, 0, 0, z0);
    k.lathe(body, [[0.163, 0], [0.163, 0.02], [0.13, 0.05], [0, 0.055]], 0, 0.56, z0, { name: 'lid' });
    k.box(k.m('plastic', '#1d1d1d'), 0.1, 0.02, 0.08, 0, 0.03, z0 + 0.17, { r: 0.008 });
  },
  toilet_basic(k, it, c) {
    k.meta.wet = true;
    const cer = k.m('ceramic', c), chrome = k.m('chrome', '#e0e0e0'), z0 = -0.5;
    // tank
    k.box(cer, 0.4, 0.36, 0.17, 0, 0.42, z0 + 0.1, { r: 0.03 });
    k.box(cer, 0.42, 0.03, 0.19, 0, 0.78, z0 + 0.1, { r: 0.012 });
    k.cyl(chrome, 0.018, 0.012, 0, 0.81, z0 + 0.1);
    // bowl: lathe pedestal stretched front-back
    k.lathe(cer, [[0, 0], [0.11, 0], [0.12, 0.02], [0.1, 0.15], [0.12, 0.28], [0.18, 0.36], [0.19, 0.39], [0.15, 0.4], [0.09, 0.3], [0, 0.28]], 0, 0, z0 + 0.42, { sz: 1.35 });
    k.box(cer, 0.26, 0.38, 0.2, 0, 0, z0 + 0.22, { r: 0.05 });
    // seat and lid
    k.torus(k.m('ceramic', lighten(c, 0.2)), 0.15, 0.024, 0, 0.405, z0 + 0.44, { rx: Math.PI / 2, sy: 1.3, name: 'seat' });
    k.cyl(k.m('ceramic', lighten(c, 0.2)), 0.18, 0.02, 0, 0.45, z0 + 0.22, { sz: 1.3, rx: -1.35, cy: true, name: 'lid', seg: k.q.curve * 2 });
  },
  toilet_deluxe(k, it, c) {
    k.meta.wet = true;
    const cer = k.m('ceramic', c), z0 = -0.5;
    k.box(k.m('matte', '#e7e4de'), 0.6, 1.1, 0.12, 0, 0, z0 + 0.06, { r: 0.01 });
    k.box(k.m('chrome', '#e0e0e0'), 0.24, 0.16, 0.01, 0, 0.9, z0 + 0.125, { r: 0.01 });
    k.box(k.m('gloss', '#d0d0d0'), 0.1, 0.12, 0.004, -0.055, 0.92, z0 + 0.132, { r: 0.01 });
    k.box(k.m('gloss', '#d0d0d0'), 0.1, 0.12, 0.004, 0.055, 0.92, z0 + 0.132, { r: 0.01 });
    k.lathe(cer, [[0, 0], [0.15, 0], [0.19, 0.04], [0.2, 0.1], [0.19, 0.13], [0.14, 0.13], [0.1, 0.06], [0, 0.04]], 0, 0.27, z0 + 0.4, { sz: 1.4 });
    k.box(cer, 0.36, 0.13, 0.28, 0, 0.27, z0 + 0.23, { r: 0.06 });
    k.cyl(k.m('ceramic', lighten(c, 0.15)), 0.2, 0.025, 0, 0.405, z0 + 0.39, { sz: 1.4, name: 'seat', seg: k.q.curve * 2 });
  },
  sink_kitchen(k, it, c) {
    k.meta.wet = true;
    k.meta.surface = 0.92;
    const { H, zc } = cabinet(k, c, { top: 'laminate', drawer: false });
    const steel = k.m('brushed', '#d6d9dc');
    k.box(steel, 0.62, 0.006, 0.46, 0, H + 0.001, zc, { r: 0.002 });
    k.box(k.m('brushed', '#73777c'), 0.52, 0.004, 0.38, 0, H + 0.005, zc + 0.01, { r: 0.002 });
    k.cyl(k.m('metal', '#555555'), 0.03, 0.003, 0, H + 0.008, zc + 0.01);
    const t = tap(k, k.m('chrome', '#e8e8e8'), 0, H, zc - 0.21, { reach: 0.2, height: 0.3 });
    water(k, 'water', t.x, t.y, H + 0.01, t.z, 0.007);
    k.box(k.m('water', '#bfe6f5'), 0.5, 0.004, 0.36, 0, H - 0.06, zc + 0.01, { name: 'water', hidden: true, cast: false });
  },
  sink_bathroom(k, it, c) {
    k.meta.wet = true;
    const cer = k.m('ceramic', c), z0 = -0.5;
    k.lathe(cer, [[0, 0], [0.12, 0], [0.11, 0.02], [0.07, 0.1], [0.06, 0.6], [0.08, 0.68], [0, 0.68]], 0, 0, z0 + 0.22, { sz: 0.8 });
    k.lathe(cer, [[0, 0], [0.12, 0], [0.24, 0.1], [0.27, 0.16], [0.26, 0.18], [0.22, 0.17], [0.12, 0.1], [0, 0.08]], 0, 0.68, z0 + 0.27, { sz: 0.78 });
    const t = tap(k, k.m('chrome', '#e8e8e8'), 0, 0.84, z0 + 0.1, { reach: 0.12, height: 0.1, gooseneck: false });
    water(k, 'water', t.x, t.y + 0.08, 0.78, t.z - 0.01, 0.006);
  },
  sink_bathroom_vanity(k, it, c) {
    k.meta.wet = true;
    const w = bodyMat(k, c), z0 = -0.5 + 0.26;
    k.box(w, 0.9, 0.42, 0.5, 0, 0.4, z0, { r: 0.012 });
    k.box(k.m('matte', darken(c, 0.35)), 0.86, 0.012, 0.01, 0, 0.6, z0 + 0.25);
    k.box(k.m('marble', '#ffffff'), 0.94, 0.04, 0.52, 0, 0.82, z0, { r: 0.006 });
    k.lathe(k.m('ceramic', '#f6f5f2'), [[0, 0], [0.12, 0], [0.18, 0.05], [0.2, 0.13], [0.19, 0.14], [0.17, 0.06], [0.1, 0.03], [0, 0.03]], 0.05, 0.86, z0 + 0.04, { sz: 0.75 });
    const t = tap(k, k.m('brass', '#d9bf86'), 0.05, 0.86, z0 - 0.2, { reach: 0.18, height: 0.36 });
    water(k, 'water', t.x, t.y, 0.9, t.z, 0.006);
    k.lathe(k.m('ceramic', '#2f3a40'), [[0, 0], [0.04, 0], [0.04, 0.12], [0, 0.12]], -0.32, 0.86, z0);
    k.cyl(k.m('brass', '#d9bf86'), 0.012, 0.04, -0.32, 0.98, z0);
  },
  shower_stall(k, it, c) {
    k.meta.wet = true;
    const tile = k.m('tile', c), tray = k.m('ceramic', '#f6f5f2'), chrome = k.m('chrome', '#e8e8e8');
    k.box(tray, 0.96, 0.08, 0.96, 0, 0, 0, { r: 0.02 });
    k.box(k.m('metal', '#888888'), 0.08, 0.004, 0.08, 0, 0.08, 0, { r: 0 });
    k.box(tile, 0.98, 2.1, 0.04, 0, 0, -0.48, { r: 0.004 });
    k.box(tile, 0.04, 2.1, 0.98, -0.48, 0, 0, { r: 0.004 });
    k.box(k.m('glass_frosted', '#eef6f8'), 0.02, 1.9, 0.94, 0.47, 0.08, 0, { r: 0.004 });
    // rail, curtain and head
    k.bar(chrome, [-0.48, 2.0, 0.47], [0.48, 2.0, 0.47], 0.01);
    k.bentBox(k.m('fabric', '#f4f1ea'), 0.6, 1.75, 0.01, 0, -0.18, 0.22, 0.45, { cols: 24, name: 'curtain' });
    const g = k.parts[k.parts.length - 1].geo.attributes.position;
    for (let i = 0; i < g.count; i++) g.setZ(i, g.getZ(i) + Math.sin(g.getX(i) * 40) * 0.025);
    k.parts[k.parts.length - 1].geo.computeVertexNormals();
    k.bar(chrome, [0, 1.9, -0.46], [0, 1.95, -0.3], 0.01);
    k.cyl(chrome, 0.07, 0.025, 0, 1.92, -0.3, { rt: 0.04 });
    k.cyl(chrome, 0.03, 0.08, 0, 1.0, -0.455, { rx: Math.PI / 2, cy: true });
    for (let i = 0; i < 10; i++) water(k, 'water', -0.05 + (i % 4) * 0.03, 1.9, 0.08, -0.33 + Math.floor(i / 4) * 0.04, 0.003);
  },
  shower_deluxe(k, it, c) {
    k.meta.wet = true;
    const slate = k.m('tile_long', '#5d6366'), metal = metalMat(k, c), glass = k.m('glass', '#e6f4f4');
    k.box(k.m('tile', '#8d9396'), 0.98, 0.04, 0.98, 0, 0, 0, { r: 0.004 });
    k.box(slate, 0.98, 2.2, 0.05, 0, 0, -0.475, { r: 0.004 });
    k.box(slate, 0.05, 2.2, 0.98, -0.475, 0, 0, { r: 0.004 });
    k.box(glass, 0.012, 2.0, 0.95, 0.47, 0.04, 0, { r: 0.002 });
    k.box(glass, 0.6, 2.0, 0.012, 0.15, 0.04, 0.47, { r: 0.002 });
    k.box(metal, 0.012, 0.012, 0.96, 0.47, 2.04, 0, { r: 0.002 });
    k.box(metal, 0.04, 0.02, 0.02, 0.47, 1.0, 0.47, { r: 0.004 });
    k.bar(metal, [0, 2.12, -0.45], [0, 2.12, -0.15], 0.012);
    k.box(metal, 0.3, 0.012, 0.3, 0, 2.1, -0.06, { r: 0.004 });
    k.box(metal, 0.012, 0.3, 0.05, -0.44, 0.8, -0.1, { r: 0.004 });
    k.bar(metal, [-0.45, 1.05, 0.1], [-0.42, 1.05, 0.1], 0.03);
    k.box(k.m('tile_long', '#5d6366'), 0.05, 0.3, 0.3, -0.44, 0.9, 0.25, { r: 0.004 });
    k.lathe(k.m('ceramic', '#e9e4da'), [[0, 0], [0.03, 0], [0.03, 0.18], [0, 0.18]], -0.42, 1.2, 0.25);
    for (let i = 0; i < 16; i++) water(k, 'water', -0.12 + (i % 4) * 0.08, 2.09, 0.04, -0.18 + Math.floor(i / 4) * 0.08, 0.0025);
  },
  bathtub(k, it, c) {
    k.meta.wet = true;
    const cer = k.m('ceramic', c), inner = k.m('ceramic', '#f7f7f5'), chrome = k.m('chrome', '#e8e8e8'), L = 1.72, W = 0.78, H = 0.56, z0 = -0.5 + W / 2 + 0.02;
    k.box(cer, L, H - 0.04, W, 0, 0, z0, { r: 0.02 });
    // rim (4 sides) and basin
    const t = 0.08;
    k.box(cer, L, 0.05, t, 0, H - 0.05, z0 - W / 2 + t / 2, { r: 0.02 });
    k.box(cer, L, 0.05, t, 0, H - 0.05, z0 + W / 2 - t / 2, { r: 0.02 });
    k.box(cer, t * 1.5, 0.05, W, -L / 2 + t * 0.75, H - 0.05, z0, { r: 0.02 });
    k.box(cer, t * 1.5, 0.05, W, L / 2 - t * 0.75, H - 0.05, z0, { r: 0.02 });
    k.box(inner, L - t * 3, 0.06, W - t * 2, 0, 0.14, z0, { r: 0.03 });
    k.box(inner, L - t * 3 + 0.02, H - 0.2, 0.01, 0, 0.18, z0 - W / 2 + t, { r: 0 });
    k.box(inner, L - t * 3 + 0.02, H - 0.2, 0.01, 0, 0.18, z0 + W / 2 - t, { r: 0 });
    k.box(inner, 0.01, H - 0.2, W - t * 2, -L / 2 + t * 1.5, 0.18, z0, { r: 0 });
    k.box(inner, 0.01, H - 0.2, W - t * 2, L / 2 - t * 1.5, 0.18, z0, { r: 0 });
    k.box(k.m('water', '#a9dcef'), L - t * 3, 0.01, W - t * 2, 0, H - 0.14, z0, { name: 'water', hidden: true, cast: false });
    // bubbles
    for (let i = 0; i < 9; i++) k.sphere(k.m('linen', '#ffffff'), 0.05 + (i % 3) * 0.015, -0.5 + i * 0.12, H - 0.13, z0 + Math.sin(i * 2.1) * 0.15, { sy: 0.5, name: 'water', hidden: true });
    k.cyl(chrome, 0.025, 0.06, L / 2 - 0.12, H, z0 - W / 2 + 0.04);
    k.bar(chrome, [L / 2 - 0.12, H + 0.05, z0 - W / 2 + 0.04], [L / 2 - 0.12, H + 0.05, z0 - W / 2 + 0.18], 0.012);
    water(k, 'water', L / 2 - 0.12, H + 0.04, H - 0.14, z0 - W / 2 + 0.18, 0.009);
  },
  bathtub_deluxe(k, it, c) {
    k.meta.wet = true;
    const outer = k.m('gloss', c), inner = k.m('ceramic', '#f7f7f5'), brass = k.m('brass', '#d9bf86'), z0 = -0.06;
    const sx = 2.05, sz = 1;
    k.lathe(outer, [[0.2, 0.12], [0.3, 0.13], [0.36, 0.25], [0.39, 0.5], [0.42, 0.66], [0.43, 0.68]], 0, 0, z0, { sx, sz });
    k.lathe(k.m('ceramic', '#f7f7f5', { side: k.THREE.DoubleSide }), [[0.4, 0.68], [0.38, 0.66], [0.35, 0.5], [0.32, 0.3], [0.26, 0.2], [0, 0.18]], 0, 0, z0, { sx, sz });
    k.torus(outer, 0.415, 0.022, 0, 0.68, z0, { rx: Math.PI / 2, sx, sy: sz });
    k.lathe(outer, [[0, 0.12], [0.2, 0.12], [0, 0.12]], 0, 0, z0, { sx, sz });
    for (const fx of [-1, 1]) for (const fz of [-1, 1]) {
      k.sphere(brass, 0.045, fx * 0.5, 0.06, z0 + fz * 0.2, { sy: 1.3 });
      k.sphere(brass, 0.035, fx * 0.54, 0.025, z0 + fz * 0.22, { sy: 0.6 });
    }
    k.cyl(k.m('water', '#a9dcef'), 0.37, 0.005, 0, 0.56, z0, { sx, sz, name: 'water', hidden: true, cast: false });
    for (let i = 0; i < 9; i++) k.sphere(k.m('linen', '#ffffff'), 0.05 + (i % 3) * 0.015, -0.4 + i * 0.1, 0.57, z0 + Math.sin(i * 2.1) * 0.12, { sy: 0.5, name: 'water', hidden: true });
    k.tube(brass, [[0.95, 0, z0], [0.95, 0.85, z0], [0.9, 0.95, z0], [0.8, 0.9, z0]], 0.015);
    k.bar(brass, [0.95, 0.75, z0], [0.95, 0.75, z0 + 0.08], 0.01);
    water(k, 'water', 0.8, 0.88, 0.56, z0, 0.009);
    k.cyl(k.m('paint', '#e9e4da'), 0.025, 0.12, -0.6, 0.68, z0 + 0.32, { name: 'candles' });
    k.cyl(k.m('emissive', '#ffcf7a'), 0.005, 0.015, -0.6, 0.8, z0 + 0.32, { name: 'candles' });
  },
};
