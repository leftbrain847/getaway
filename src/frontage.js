// Street frontage: 3D_engine's building system (vendor/3d_engine/buildings.js) lines every block's streets with real
// buildings (storefronts, awnings, window styles, cornices, neon signs), a tower rising behind. A handful of
// variants are built once and cloned (shared geometry), and only the ones near the player are drawn.
import * as THREE from 'three';
import { buildBuilding } from '../vendor/3d_engine/buildings.js';

export const FRONTAGE = {
  depth: 12, // m from the street face back into the block
  gapChance: 0.35, // share of block sides that leave one shop out
  pad: 1.5, // m: the block's walls sit this far in from its edge (the sim's collision boxes)
  widths: [15.25, 15.25, 15.25, 15.25], // along a long side (block - 2 pads, less 1 m of gaps)
  shortWidths: [18, 18], // along a short side, between the corner buildings
  variants: 7, // per width
  drawDistance: 190, // m: further than this, a frontage building isn't drawn (fog hides the edge)
  signs: ['NOODLES', 'GARAGE', 'MOTEL', 'DINER', 'BAR', 'PAWN', 'ARCADE', 'HOTEL', 'TATTOO', 'CLUB', 'LIQUOR', 'PIZZA', '24 HR'],
  neon: [0xff2d75, 0x29e6ff, 0xffb02e, 0x9d5cff, 0x2dff9a],
  walls: ['brick', 'stone', 'stucco', 'brick'],
  styles: ['sash', 'tall', 'paired', 'industrial', 'arched'],
  awnings: ['#2a1a3a', '#4a0f1c', '#0f2f3a', '#1d1d22', '#3a2a10'],
};

// night materials: dark walls that still read under the lamps, lit windows that bloom
function nightMaterials() {
  const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.75, metalness: 0.05, ...o });
  const tint = new Map();
  const cached = (key, make) => tint.get(key) || tint.set(key, make()).get(key);
  return {
    brick: std(0x5a3a30), stone: std(0x6a675f), stucco: std(0x6e6556), clapboard: std(0x5d5a52),
    floor_slab: std(0x15151a),
    glass: new THREE.MeshBasicMaterial({ color: new THREE.Color(0.62, 0.46, 0.27) }), // panes: lit from inside, tinted per pane
    door: std(0x1c1614),
    roof: (hex) => cached('r' + hex, () => std(new THREE.Color(hex).multiplyScalar(0.4))),
    trim: (hex) => cached('t' + hex, () => std(new THREE.Color(hex).multiplyScalar(0.55), { roughness: 0.5 })),
    awning: (hex) => cached('a' + hex, () => std(hex, { roughness: 0.6 })),
    awning_stripe: (hex) => cached('s' + hex, () => std(hex, { roughness: 0.6 })),
    sign: (hex) => cached('g' + hex, () => std(hex)),
  };
}

function neonSign(text, hex, w, h) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128;
  const g = c.getContext('2d');
  g.font = '900 84px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const col = '#' + new THREE.Color(hex).getHexString();
  g.shadowColor = col; g.shadowBlur = 18; g.fillStyle = col; g.fillText(text, 256, 68);
  g.shadowBlur = 0; g.fillStyle = '#ffffff'; g.globalAlpha = 0.65; g.fillText(text, 256, 68);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.MeshBasicMaterial({ map: t, transparent: true, color: new THREE.Color(2.2, 2.2, 2.2), depthWrite: false });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, Math.min(h, w / 4)), m);
}

function variant(w, k, rng) {
  const pick = (a) => a[Math.floor(rng() * a.length)];
  const style = pick(FRONTAGE.styles);
  const minBay = { sash: 1.3, arched: 1.4, paired: 1.9, tall: 1.3, industrial: 1.6 }[style];
  const bays = Math.max(2, Math.min(8, Math.floor(w / Math.max(minBay, 2.2))));
  const sign = rng() < 0.7 ? pick(FRONTAGE.signs) : '';
  return {
    id: `front_${w}_${k}`, footprint: { w, d: FRONTAGE.depth }, floors: 2 + Math.floor(rng() * 5),
    ground_height: 4.4, floor_height: 3.2 + rng() * 0.4, wall: pick(FRONTAGE.walls), trim: '#b8b0a0',
    roof: { shape: 'flat', parapet: 0.8, color: '#2a2a30' },
    facade: { bays, side_bays: 0, back_windows: false, window_style: style, storefront: true, cornice: rng() < 0.5 ? 'bracketed' : 'simple',
      door_side: 'front', door_bay: 1 + Math.floor(rng() * bays), door_width: 1.1,
      awning: { on: rng() < 0.7, color: pick(FRONTAGE.awnings), stripe: rng() < 0.5 ? '#c8c0b0' : pick(FRONTAGE.awnings), depth: 1.2 },
      sign: { text: sign, color: '#000000', board: '#0d0d10' } },
    interior: { kind: 'none' },
    neon: { text: sign, hex: FRONTAGE.neon[k % FRONTAGE.neon.length] },
  };
}

function prototypeOf(spec, materials, seed) {
  const b = buildBuilding(spec, materials, seed);
  const g = b.group;
  g.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = true; } });
  if (spec.neon.text && b.signAnchor && b.signAnchor.side === 'front') {
    const a = b.signAnchor, sign = neonSign(spec.neon.text, spec.neon.hex, a.w * 0.92, a.h * 0.9);
    sign.position.set(a.u, a.y, FRONTAGE.depth / 2 + 0.12); g.add(sign);
  }
  return { group: g, height: b.footprint.height };
}

/**
 * Line the blocks with buildings. blocks: [{minX, maxX, minZ, maxZ, park}] (the sim's boxes, already padded).
 * Returns { group, update(x, z) } — call update with the player's position to draw only what's near.
 */
export function buildFrontage(blocks, rng) {
  const materials = nightMaterials();
  const protos = new Map();
  const protoFor = (w) => {
    if (!protos.has(w)) protos.set(w, Array.from({ length: FRONTAGE.variants }, (_, k) => prototypeOf(variant(w, k, rng), materials, Math.floor(rng() * 1e9))));
    const list = protos.get(w); return list[Math.floor(rng() * list.length)];
  };
  const group = new THREE.Group(), placed = [];
  const place = (w, x, z, heading) => {
    const p = protoFor(w), g = p.group.clone();
    g.position.set(x, 0, z); g.rotation.y = heading; group.add(g); placed.push(g);
  };
  const D = FRONTAGE.depth;
  for (const b of blocks) {
    if (b.park) continue;
    const W = b.maxX - b.minX, L = b.maxZ - b.minZ;
    // long sides face +z (north street) and -z (south street); short sides fit between them
    const row = (len, widths) => { const used = widths.reduce((a, c) => a + c, 0), gap = (len - used) / (widths.length + 1); let s = gap; return widths.map((w) => { const c = s + w / 2; s += w + gap; return c; }); };
    // as many shops as fit the side, and now and then one left out (an alley or a lot), so no two blocks read alike
    const fit = (len, w) => { const n = Math.max(1, Math.floor(len / w)); const ws = Array(n).fill(w); if (n > 1 && rng() < FRONTAGE.gapChance) ws.splice(Math.floor(rng() * n), 1); return ws; };
    for (const [len, w, at] of [
      [W, FRONTAGE.widths[0], (c, k) => k ? [b.maxX - c, b.minZ + D / 2, Math.PI] : [b.minX + c, b.maxZ - D / 2, 0]],
      [L - 2 * D, FRONTAGE.shortWidths[0], (c, k) => k ? [b.minX + D / 2, b.maxZ - D - c, -Math.PI / 2] : [b.maxX - D / 2, b.minZ + D + c, Math.PI / 2]],
    ]) for (const k of [0, 1]) { const ws = fit(len, w); row(len, ws).forEach((c) => { const [x, z, hd] = at(c, k); place(w, x, z, hd); }); }
  }
  const far2 = FRONTAGE.drawDistance ** 2;
  return {
    group, count: placed.length,
    update(x, z) { for (const g of placed) g.visible = (g.position.x - x) ** 2 + (g.position.z - z) ** 2 < far2; },
  };
}
