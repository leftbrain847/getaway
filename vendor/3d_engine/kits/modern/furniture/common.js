// Small helpers shared by the modern recipes: colour roles and reusable sub-assemblies. No imports: three's classes
// come from the toolkit (k.THREE).

export const WOODS = new Set(['#c49a6c', '#8a5a3b', '#e0c9a6', '#3d2c22', '#5c3a26', '#6b4630']);
export const OAK = '#c49a6c', WALNUT = '#6b4630', ASH = '#e0c9a6', BLACK = '#232323', BRASS = '#c8b48a', STEEL = '#c8ccd0', WHITE = '#f4f3ef';
export const LEAF = '#3f7a45', LEAF_DARK = '#2c5b34';

/** Wood material for wood swatches, lacquered paint otherwise. */
export const bodyMat = (k, c) => (WOODS.has(c.toLowerCase()) ? k.m('wood', c) : k.m('paint', c));
/** A metal for a metal swatch: brass, chrome-ish light steel, or dark powder coat. */
export function metalMat(k, c) {
  const l = lightness(c);
  if (c.toLowerCase() === BRASS) return k.m('brass', '#d9bf86');
  if (l > 0.75) return k.m('chrome', '#e8e8e8');
  if (l > 0.5) return k.m('brushed', c);
  return k.m('metal', c);
}
// colour maths in linear light (as three's Color does with colour management on)
const toLin = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const toSrgb = (v) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
const lin = (c) => { const n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => toLin(v / 255)); };
const hex = (a) => `#${a.map((v) => Math.round(Math.min(1, Math.max(0, toSrgb(v))) * 255).toString(16).padStart(2, '0')).join('')}`;
/** HSL lightness (0..1) of a #rrggbb colour, in linear light. */
export const lightness = (c) => { const v = lin(c); return (Math.max(...v) + Math.min(...v)) / 2; };
/** Mix toward white by t. */
export const lighten = (c, t = 0.3) => hex(lin(c).map((v) => v + (1 - v) * t));
/** Scale toward black by t. */
export const darken = (c, t = 0.3) => hex(lin(c).map((v) => v * (1 - t)));

/** A deterministic pseudo-random sequence for recipes (books, leaves). */
export function seq(seed) {
  let s = seed >>> 0 || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

/** Kitchen cabinet carcass with doors/drawers and a worktop, 1 m wide, against the back of its tile. */
export function cabinet(k, c, { w = 1, top = 'laminate', doors = 2, drawer = true, handles = 'bar', depth = 0.6, z0 } = {}) {
  const back = z0 ?? -k.D / 2 + 0.02, H = 0.92, kick = 0.1, tt = top === 'marble' ? 0.05 : 0.04;
  const zc = back + depth / 2, front = back + depth;
  const carcass = k.m('paint', '#efece6'), face = bodyMat(k, c), kickM = k.m('matte', '#2a2a2a');
  k.box(carcass, w - 0.004, H - tt - kick, depth - 0.04, 0, kick, zc - 0.02, { r: 0.003 });
  k.box(kickM, w - 0.004, kick, depth - 0.1, 0, 0, zc - 0.05, { r: 0 });
  const fh = H - tt - kick - 0.01, gap = 0.006, fz = front - 0.01;
  let y = kick + 0.003;
  const drawerH = drawer ? 0.16 : 0;
  const doorH = fh - drawerH - (drawer ? gap : 0);
  const hm = handles === 'brass' ? k.m('brass', '#d9bf86') : k.m('brushed', '#c9ccd0');
  for (let i = 0; i < doors; i++) {
    const dw = (w - gap * (doors + 1)) / doors, x = -w / 2 + gap + dw / 2 + i * (dw + gap);
    k.box(face, dw, doorH, 0.019, x, y, fz, { r: 0.004 });
    if (handles === 'groove') k.box(kickM, dw, 0.012, 0.01, x, y + doorH - 0.003, fz - 0.004, { r: 0 });
    else k.box(hm, 0.012, 0.14, 0.012, x + (i % 2 ? -1 : 1) * (dw / 2 - 0.05), y + doorH - 0.2, fz + 0.022, { r: 0.005 });
  }
  if (drawer) {
    y += doorH + gap;
    k.box(face, w - 2 * gap, drawerH - gap, 0.019, 0, y, fz, { r: 0.004 });
    if (handles !== 'groove') k.box(hm, 0.22, 0.012, 0.012, 0, y + drawerH * 0.55, fz + 0.022, { r: 0.005 });
  }
  const tm = top === 'marble' ? k.m('marble', '#ffffff') : top === 'wood' ? k.m('wood', OAK) : k.m('matte', '#e4e0d8');
  k.box(tm, w, tt, depth + 0.02, 0, H - tt, zc + 0.01, { r: 0.004 });
  return { H, front: front + 0.02, back, zc };
}

/** A pillow (puffy cushion) lying at the head of a bed. */
export function pillow(k, mat, w, x, y, z, o = {}) {
  k.cushion(mat, w, 0.13, 0.36, x, y, z, { r: 0.06, puff: 0.04, rx: o.rx ?? -0.25, ry: o.ry ?? 0, name: o.name, hidden: o.hidden });
}

/** A leaf shape (pointed oval) in the xy plane, from the base at the origin upwards. */
export function leafShape(k, len, wid, notches = 0) {
  const { THREE } = k;
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.bezierCurveTo(wid * 0.9, len * 0.15, wid * 0.75, len * 0.8, 0, len);
  s.bezierCurveTo(-wid * 0.75, len * 0.8, -wid * 0.9, len * 0.15, 0, 0);
  if (notches) {
    for (let i = 0; i < notches; i++) {
      const t = 0.3 + i * 0.5 / notches;
      for (const sgn of [-1, 1]) {
        const hole = new THREE.Path();
        hole.absellipse(sgn * wid * 0.4, len * t, wid * 0.13, len * 0.03, 0, Math.PI * 2, false, sgn * 0.5);
        s.holes.push(hole);
      }
    }
  }
  return s;
}
