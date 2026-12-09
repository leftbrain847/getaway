// Wall and floor finishes for lots (src/lot*.js), as plain data: id, name, swatch colour, kind and how it is drawn
// (look: the painter src/lot_materials.js uses, its pattern size in metres and options). No prices: a game keeps those
// in its own config (configureLot({ prices: { wall: {...}, floor: {...} } })). Imports nothing.
//
// Use: configureLot(modernKit.lot.settings); createLotMaterials({ finishes: modernKit.lot.finishes }).

export const WALL_FINISHES = [
  { id: 'paint_white', name: 'Chalk White Paint', color: '#f1efe9', kind: 'paint', look: { paint: 'plaster', scale: 2.0 } },
  { id: 'paint_cream', name: 'Cream Paint', color: '#efe4cc', kind: 'paint', look: { paint: 'plaster', scale: 2.0 } },
  { id: 'paint_sage', name: 'Sage Paint', color: '#a9b79a', kind: 'paint', look: { paint: 'plaster', scale: 2.0 } },
  { id: 'paint_sky', name: 'Sky Paint', color: '#a9c6dc', kind: 'paint', look: { paint: 'plaster', scale: 2.0 } },
  { id: 'paint_blush', name: 'Blush Paint', color: '#e7bfb3', kind: 'paint', look: { paint: 'plaster', scale: 2.0 } },
  { id: 'paint_charcoal', name: 'Charcoal Paint', color: '#45484d', kind: 'paint', look: { paint: 'plaster', scale: 2.0 } },
  { id: 'wallpaper_stripe', name: 'Striped Wallpaper', color: '#d9d2bf', kind: 'wallpaper', look: { paint: 'stripe', base: '#ddd5bf', scale: 0.8 } },
  { id: 'wallpaper_floral', name: 'Floral Wallpaper', color: '#c9cfbf', kind: 'wallpaper', look: { paint: 'floral', base: '#b8c4b0', scale: 0.6 } },
  { id: 'brick_red', name: 'Red Brick', color: '#9a4a38', kind: 'brick', look: { paint: 'brick', mortar: '#cfc8bc', scale: 1.1 } },
  { id: 'siding_white', name: 'White Lap Siding', color: '#eceae4', kind: 'siding', look: { paint: 'siding', scale: 1.2 } },
  { id: 'siding_blue', name: 'Harbor Blue Siding', color: '#7d97ad', kind: 'siding', look: { paint: 'siding', scale: 1.2 } },
  { id: 'siding_grey', name: 'Slate Grey Siding', color: '#8d9096', kind: 'siding', look: { paint: 'siding', scale: 1.2 } },
  { id: 'tile_white', name: 'White Wall Tile', color: '#f3f3f1', kind: 'tile', look: { paint: 'wallTile', scale: 1.2 } },
  { id: 'wood_panel', name: 'Oak Panelling', color: '#b08a5e', kind: 'wood', look: { paint: 'panel', scale: 1.2 } },
];

export const FLOOR_FINISHES = [
  { id: 'oak_planks', name: 'Oak Planks', color: '#c49a6c', kind: 'wood', look: { paint: 'planks', scale: 2.4 } },
  { id: 'walnut_planks', name: 'Walnut Planks', color: '#7a5539', kind: 'wood', look: { paint: 'planks', scale: 2.4 } },
  { id: 'tile_white', name: 'White Tile', color: '#eeeeea', kind: 'tile', look: { paint: 'floorTile', tiles: 2, colors: ['#efefec'], grout: '#c8c6c0', scale: 1.2 } },
  { id: 'tile_checker', name: 'Checker Tile', color: '#cfcfcf', kind: 'tile', look: { paint: 'floorTile', tiles: 3, colors: ['#ecebe6', '#3a3d42'], grout: '#9a9893', scale: 1.2 } },
  { id: 'tile_slate', name: 'Slate Tile', color: '#5d6268', kind: 'tile', look: { paint: 'slate', scale: 1.8 } },
  { id: 'carpet_beige', name: 'Beige Carpet', color: '#d8c8ad', kind: 'carpet', look: { paint: 'flat', grain: 0.14, grainX: 3, grainY: 3, scale: 1.0 } },
  { id: 'carpet_blue', name: 'Blue Carpet', color: '#5f7899', kind: 'carpet', look: { paint: 'flat', grain: 0.14, grainX: 3, grainY: 3, scale: 1.0 } },
  { id: 'concrete', name: 'Concrete', color: '#b5b3ad', kind: 'stone', look: { paint: 'concrete', base: '#c9c6bf', scale: 3.0 } },
  { id: 'grass', name: 'Lawn', color: '#6b9a45', kind: 'grass', look: { paint: 'grass', scale: 2.0 } },
  { id: 'stone_patio', name: 'Stone Pavers', color: '#8c867c', kind: 'stone', look: { paint: 'pavers', base: '#bdb6aa', scale: 1.2 } },
];

const byId = (list) => Object.fromEntries(list.map((m) => [m.id, m]));
export const FINISHES = { wall: byId(WALL_FINISHES), floor: byId(FLOOR_FINISHES) };

/** configureLot() settings that make these finishes the lot's allowed ids and defaults. */
export const LOT_SETTINGS = {
  wall: { defaultInside: 'paint_white', defaultOutside: 'siding_white' },
  materials: { wall: WALL_FINISHES.map((m) => m.id), floor: FLOOR_FINISHES.map((m) => m.id) },
  stairsLandingFloor: 'oak_planks',
};
