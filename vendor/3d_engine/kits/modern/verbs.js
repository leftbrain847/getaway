// Modern furniture verbs for verbs.js defaultVerbs(), keyed by the furniture kind (shapes.js `kind`). Plain words for
// what a person can do at a piece; a game maps a chosen verb to its own action. Seats and beds are free unless taken;
// lamps, screens and music switch on or off (target.on).
const free = (a, t) => !t.taken;
const SIT = { id: 'sit', label: 'Sit', icon: 'seat', range: 1.2, when: free };
const LIE = { id: 'lie', label: 'Lie down', icon: 'bed', range: 1.2, when: free };
const SLEEP = { id: 'sleep', label: 'Sleep', icon: 'bed', range: 1.2, when: free };
const SWITCH = [
  { id: 'switch_on', label: 'Turn on', icon: 'power', range: 1.2, when: (a, t) => !t.on },
  { id: 'switch_off', label: 'Turn off', icon: 'power', range: 1.2, when: (a, t) => !!t.on },
];
const use = (id, label, icon = 'hand') => ({ id, label, icon, range: 1.2, when: (a, t) => !t.broken });

export const furnitureVerbs = {
  chair_dining: [SIT], chair_desk: [SIT], chair_lounge: [SIT], stool: [SIT], bench: [SIT], beanbag: [SIT],
  sofa: [SIT, LIE],
  bed: [SLEEP, LIE],
  crib: [use('settle_baby', 'Settle baby', 'bed')],
  table_dining: [use('eat', 'Eat', 'plate')], kids_table: [use('eat', 'Eat', 'plate')],
  counter: [use('prepare', 'Prepare food', 'knife')],
  desk: [use('work', 'Work')],
  fridge: [use('get_food', 'Get food', 'plate')],
  stove: [use('cook', 'Cook', 'pan')],
  microwave: [use('heat', 'Heat food', 'plate')],
  dishwasher: [use('wash_dishes', 'Wash dishes', 'water')],
  sink_kitchen: [use('wash_dishes', 'Wash dishes', 'water'), use('wash_hands', 'Wash hands', 'water')],
  sink_bathroom: [use('wash_hands', 'Wash hands', 'water')],
  toilet: [use('use_toilet', 'Use toilet', 'water')],
  shower: [use('shower', 'Shower', 'water')],
  bathtub: [use('bathe', 'Take a bath', 'water'), use('shower', 'Shower', 'water')],
  trash_can: [use('empty', 'Empty trash')],
  tv: [use('watch', 'Watch', 'screen'), ...SWITCH],
  computer: [use('use_computer', 'Use computer', 'screen')],
  game_console: [use('play', 'Play games', 'screen')],
  stereo: [use('listen', 'Listen to music', 'music'), use('dance', 'Dance', 'music'), ...SWITCH],
  phone: [use('call', 'Call', 'talk')],
  lamp: SWITCH, ceiling_light: SWITCH, wall_light: SWITCH,
  bookshelf: [use('read', 'Read a book', 'book')],
  mirror: [use('look', 'Look in the mirror', 'eye')],
  easel: [use('paint', 'Paint', 'brush')],
  guitar: [use('play_music', 'Play', 'music')], piano: [use('play_music', 'Play', 'music')],
  chess_table: [use('play_chess', 'Play chess')],
  exercise: [use('work_out', 'Work out')],
  toy_box: [use('play_toys', 'Play')],
  aquarium: [use('watch_fish', 'Watch the fish', 'eye')],
};
