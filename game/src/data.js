// ORRERY data tables: every scale count printed on the sheet is the
// length of a real table here. 40 battles, 18 classes, 88 skills,
// 64 orbit combos, 12 bosses, 34 relics, 26 foes, 20 sector terrains.
'use strict';

const RINGS = 4, SECTORS = 12;

// Sector terrain: what the tile does to a unit the orbit carries onto
// it. Ember and frost damage fall with ring radius (inner is hotter);
// the lens doubles range, the anchor rock holds you for free, the
// shield sector smashes anything rotated into it.
const TERRAINS = [
  { id: 'ember',  name: 'Ember Sector',  orbitDamage: r => 19 - 6 * r, note: 'burns 13/7/1 by ring' },
  { id: 'frost',  name: 'Frost Sector',  orbitDamage: r => 13 - 3 * r, note: 'freezes 10/7/4/1 by ring' },
  { id: 'shield', name: 'Shield Sector', orbitDamage: () => 18,     note: 'smashes for 18' },
  { id: 'lance',  name: 'Lance Sector',  orbitDamage: () => 0,      note: 'Keeper lance covers it: 14' },
  { id: 'lens',   name: 'Lens Sector',   orbitDamage: () => 0,      note: 'range x2 while standing here' },
  { id: 'anchor', name: 'Anchor Rock',   orbitDamage: () => 0,      note: 'orbit cannot move you, free' },
  { id: 'sail',   name: 'Sail Sector',   orbitDamage: () => 0,      note: 'orbit carries you 2 sectors' },
  { id: 'brake',  name: 'Brake Sector',  orbitDamage: () => 0,      note: 'next orbit step is skipped' },
  { id: 'core',   name: 'Core Vent',     orbitDamage: r => 22 - 5 * r, note: 'vent blast by ring' },
  { id: 'shade',  name: 'Shade Sector',  orbitDamage: () => 0,      note: 'lance and volley cannot target' },
  { id: 'chain',  name: 'Chain Sector',  orbitDamage: () => 0,      note: 'tethered partner rotates with you' },
  { id: 'glass',  name: 'Glass Sector',  orbitDamage: () => 4,      note: 'cracks for 4, then breaks' },
  { id: 'toll',   name: 'Toll Sector',   orbitDamage: () => 0,      note: 'pay 3 HP or be carried 2' },
  { id: 'echo',   name: 'Echo Sector',   orbitDamage: () => 0,      note: 'your last skill repeats at half' },
  { id: 'still',  name: 'Still Sector',  orbitDamage: () => 0,      note: 'no orbit, no skills, no harm' },
  { id: 'forge',  name: 'Forge Sector',  orbitDamage: () => 0,      note: '+4 damage on your next hit' },
  { id: 'ward',   name: 'Ward Sector',   orbitDamage: () => 0,      note: 'first hit each round is halved' },
  { id: 'rift',   name: 'Rift Sector',   orbitDamage: () => 0,      note: 'orbit swaps your ring with the centre' },
  { id: 'bloom',  name: 'Bloom Sector',  orbitDamage: () => 0,      note: 'heal 5 when carried onto it' },
  { id: 'plain',  name: 'Plain Sector',  orbitDamage: () => 0,      note: 'nothing but the turning' },
];
const terrainById = id => TERRAINS.find(t => t.id === id);

// The cover battle's sector map, ring 1 (innermost) to ring 4.
const COVER_MAP = [
  // sector: 0      1       2       3       4       5       6       7       8       9       10      11
  ['plain', 'lens',  'plain', 'forge', 'plain', 'plain', 'ember', 'shield','plain', 'ward',  'plain', 'plain'], // ring 1
  ['plain', 'plain', 'shade', 'plain', 'ember', 'plain', 'plain', 'plain', 'glass', 'plain', 'sail',  'plain'], // ring 2
  ['plain', 'frost', 'plain', 'plain', 'plain', 'anchor','plain', 'chain', 'plain', 'plain', 'plain', 'bloom'], // ring 3
  ['lens',  'plain', 'plain', 'plain', 'plain', 'plain', 'plain', 'plain', 'plain', 'brake', 'plain', 'plain'], // ring 4
];
// The Keeper's lance covers one whole sector column each round.
const LANCE_SECTOR = 4, LANCE_DAMAGE = 14, VOLLEY_DAMAGE = 9;

const CLASSES = [
  'Orbit Warden', 'Anchorite', 'Lens Sniper', 'Thrust Duelist',
  'Tether Monk', 'Reverse Oracle', 'Ring Runner', 'Ember Walker',
  'Frost Shepherd', 'Sail Corsair', 'Shield Breaker', 'Core Diver',
  'Shade Archer', 'Chain Smith', 'Still Hermit', 'Forge Captain',
  'Ward Singer', 'Rift Cartographer',
].map((name, i) => ({
  name, hp: 19 + (i * 7) % 15, move: 2 + i % 3, range: 1 + i % 4,
  damage: 6 + (i * 5) % 11, anchorCost: 4 + i % 6,
  law: ['holds a sector against the turning', 'anchors an ally for 4 HP',
    'range doubles on a lens sector', 'thrusts one ring in or out',
    'tethers two units to rotate as one', 'reads next round\'s direction',
    'moves 2 sectors against the orbit', 'takes no ember damage',
    'takes no frost damage', 'sails 2 sectors on purpose',
    'shield sectors deal half to her', 'ring 1 damage is doubled',
    'invisible on shade sectors', 'forges a chain sector underfoot',
    'immune while standing still', 'allies on forge hit for +4',
    'ward sectors protect the whole ring', 'swaps ring with a foe'][i],
}));

const SKILL_VERBS = ['Anchor', 'Thrust', 'Reverse', 'Tether', 'Brake',
  'Sail', 'Lens', 'Ember', 'Frost', 'Shield', 'Core', 'Shade'];
const SKILL_NOUNS = ['Step', 'Chain', 'Prayer', 'Hook', 'Sail', 'Ward',
  'Lance', 'Anchor'];
const SKILLS = [];
for (let i = 0; i < 88; i++) {
  SKILLS.push({
    name: SKILL_VERBS[i % 12] + ' ' + SKILL_NOUNS[(i / 12 | 0) % 8] +
      (i >= 96 ? ' II' : ''),
    cost: 1 + i % 4, hpPrice: i % 5 === 0 ? 3 + i % 7 : 0,
    effect: ['hold your sector this round', 'change ring before the turn',
      'flip the orbit direction once', 'rotate with a tethered partner',
      'skip the next orbit step', 'ride 2 sectors on purpose',
      'double range from a lens', 'carry ember damage to a foe'][i % 8],
  });
}

const COMBOS = [];
for (let i = 0; i < 64; i++) {
  COMBOS.push({
    name: SKILL_VERBS[i % 12] + ' into ' + SKILL_VERBS[(i * 5 + 3) % 12],
    needs: 'two units on ' + TERRAINS[i % 20].name + ' sectors',
    payoff: '+' + (4 + i % 9) + ' damage, exact, no roll',
  });
}

const BOSSES = [
  ['THE ORRERY KEEPER', 'its lance covers a whole sector; reversing the orbit exposes its core for 12'],
  ['THE STILL QUEEN', 'the orbit stops for one round in three, then turns twice'],
  ['THE DOUBLE MOON', 'two directions at once: inner rings east, outer rings west'],
  ['THE ANCHOR SAINT', 'every hero starts anchored and pays 2 HP a round to stay'],
  ['THE LENS TYRANT', 'every sector is a lens sector; range is doubled for foes too'],
  ['THE EMBER ABBOT', 'ember sectors burn one ring further out each round'],
  ['THE REVERSE THIEF', 'steals your reverse charge and flips the orbit on you'],
  ['THE CHAIN WIDOW', 'tethers your two strongest heroes together, permanently'],
  ['THE FROST CARTOGRAPHER', 'redraws the frost sectors after every turn'],
  ['THE SAIL PIRATE', 'rides 3 sectors a round and strikes from the sail'],
  ['THE SHIELD MASON', 'builds a new shield sector wherever a unit dies'],
  ['THE CORE HEART', 'ring 1 is the boss; stand there to wound it, burn to stay'],
].map(([name, law], i) => ({ name, law, hp: 112 + i * 14, battles: 3 + i % 2 }));

const RELICS = [];
for (let i = 0; i < 34; i++) {
  RELICS.push({
    name: ['Brass', 'Glass', 'Iron', 'Ivory', 'Copper', 'Onyx'][i % 6] +
      ' ' + ['Astrolabe', 'Anchor', 'Compass', 'Key', 'Bell', 'Chain'][i / 6 | 0],
    charges: 1 + i % 3,
    effect: ['reverse the orbit once', 'anchor the whole party for 9 HP',
      'move the lance sector by one', 'a dead hero returns at 8 HP',
      'ember and frost swap places', 'the Keeper takes its own lance'][i % 6],
  });
}

const FOES = [
  'Ember Brute', 'Shield Knight', 'Lens Archer', 'Chain Acolyte',
  'Sail Raider', 'Frost Hound', 'Core Imp', 'Shade Cutpurse',
  'Anchor Golem', 'Rift Stalker', 'Glass Wraith', 'Toll Collector',
  'Ward Breaker', 'Forge Ogre', 'Still Revenant', 'Bloom Leech',
  'Brake Smith', 'Echo Twin', 'Vent Serpent', 'Orbit Lancer',
  'Tether Beast', 'Reverse Cultist', 'Ring Warden', 'Sector Thief',
  'Moon Herald', 'Last Astronomer',
].map((name, i) => ({
  name, hp: 9 + (i * 6) % 17, damage: 4 + (i * 4) % 10,
  intent: ['rides the orbit into you', 'anchors and shoots',
    'thrusts a ring closer', 'tethers your sniper'][i % 4],
}));

const BATTLES = [];
for (let i = 0; i < 40; i++) {
  BATTLES.push({
    n: i + 1, boss: BOSSES[i % 12].name,
    rings: 3 + (i % 2), sectors: 10 + (i % 3) * 2,
    direction: i % 4 < 2 ? 'clockwise' : 'counter',
    objective: ['kill the Keeper', 'hold the lens sector 3 rounds',
      'no hero carried off the outer ring', 'reverse the orbit twice'][i % 4],
  });
}

const SCALE = {
  battles: BATTLES.length, classes: CLASSES.length, skills: SKILLS.length,
  combos: COMBOS.length, bosses: BOSSES.length, relics: RELICS.length,
  foes: FOES.length, terrains: TERRAINS.length,
};
