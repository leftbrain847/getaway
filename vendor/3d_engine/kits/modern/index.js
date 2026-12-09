// The modern kit: contemporary home furniture for the engine as plain data plus small builder functions. A hundred
// recipes keyed by id (furniture/shapes.js: kind, mount, footprint, height, swatches, light; furniture/*.js: the
// builds, made with the engine's furniture toolkit), picture textures (textures.js), furniture verbs by kind
// (verbs.js), wall and floor finishes for lots (finishes.js) and the `modern` colour palette (colors.js). Game-agnostic: no names, prices or needs; a game keeps those
// in its own catalog and builds a piece with buildFurniture(id, { color, device }). Imports nothing from src/.
// Register with useKit(modernKit), alone or on top of other kits.
import { recipes } from './furniture/index.js';
import { textures } from './textures.js';
import { furnitureVerbs } from './verbs.js';
import { colors } from './colors.js';
import { FINISHES, WALL_FINISHES, FLOOR_FINISHES, LOT_SETTINGS } from './finishes.js';

export { SHAPES } from './furniture/shapes.js';
export { GROUPS } from './furniture/index.js';
export { FINISHES, WALL_FINISHES, FLOOR_FINISHES, LOT_SETTINGS } from './finishes.js';

export const modernKit = {
  name: 'modern',
  furniture: { recipes, textures },
  furnitureVerbs,
  colors,
  // wall and floor finishes for lots: not registered by useKit; pass them on (configureLot(lot.settings),
  // createLotMaterials({ finishes: lot.finishes }))
  lot: { finishes: FINISHES, settings: LOT_SETTINGS },
};
export default modernKit;
