// Every modern furniture recipe, keyed by recipe id: { ...shape (shapes.js), build(k, shape, color) }. A build gets
// the engine's furniture toolkit k (src/furniture_parts.js) in a centred frame (x in [-W/2, W/2], z in [-D/2, D/2],
// y up from the floor, front +z) and adds parts to it; the engine merges and places them. No three.js import: k.THREE
// has the classes a recipe needs.
import { SHAPES } from './shapes.js';
import { SEATING } from './seating.js';
import { SURFACES } from './surfaces.js';
import { KITCHEN } from './kitchen.js';
import { TECH } from './tech.js';
import { DECOR } from './decor.js';

const BUILDS = { ...SEATING, ...SURFACES, ...KITCHEN, ...TECH, ...DECOR };

/** Recipe ids by group (seating, surfaces and beds, kitchen and bath, tech and lighting, decor and build). */
export const GROUPS = Object.fromEntries(Object.entries({ seating: SEATING, surfaces: SURFACES, kitchen: KITCHEN, tech: TECH, decor: DECOR })
  .map(([g, b]) => [g, Object.keys(SHAPES).filter((id) => id in b)]));

export const recipes = Object.fromEntries(Object.entries(SHAPES).map(([id, shape]) => {
  if (!BUILDS[id]) throw new Error(`modern furniture ${id}: no build`);
  return [id, { ...shape, build: BUILDS[id] }];
}));
