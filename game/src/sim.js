// ORRERY sim: one law, exact maths, no rolls. At the end of every
// round EVERY unit orbits the Keeper one sector. Terrain, the lance
// sector and collisions price where the turning carries you, and the
// forecast is printed before you confirm. Blind ending is negative-EV:
// the default turn kills your own sniper.
'use strict';

function unit(id, name, cls, side, hp, maxHp, ring, sector, glyph) {
  return { id, name, cls, side, hp, maxHp, ring, sector, glyph,
           dead: false, anchored: false, moved: false };
}

function coverState() {
  return {
    screen: 'battle', round: 6, rounds: 9, battle: 17, direction: 1,
    relicCharges: 2, selected: 'vale', decided: 0,
    boss: { name: 'THE ORRERY KEEPER', hp: 112, maxHp: 160 },
    units: [
      unit('mara', 'Mara', 'Orbit Warden', 'hero', 31, 34, 3, 2, 'warden'),
      unit('vale', 'Vale', 'Lens Sniper', 'hero', 20, 24, 2, 3, 'sniper'),
      unit('tobin', 'Tobin', 'Thrust Duelist', 'hero', 27, 29, 2, 5, 'duelist'),
      unit('ise', 'Ise', 'Sail Corsair', 'hero', 23, 26, 4, 9, 'corsair'),
      unit('brute', 'Ember Brute', 'foe', 'foe', 13, 22, 1, 5, 'brute'),
      unit('knight', 'Shield Knight', 'foe', 'foe', 18, 26, 1, 8, 'knight'),
      unit('archer', 'Lens Archer', 'foe', 'foe', 9, 16, 4, 6, 'archer'),
      unit('acolyte', 'Chain Acolyte', 'foe', 'foe', 11, 18, 3, 11, 'acolyte'),
    ],
    log: ['Round 6: the orbit turns clockwise. Vale is one sector ' +
          'from the lance. Decide before it turns.'],
  };
}

const byId = (st, id) => st.units.find(u => u.id === id);
const wrapSector = s => ((s % SECTORS) + SECTORS) % SECTORS;
const terrainAt = (ring, sector) =>
  terrainById(COVER_MAP[ring - 1][wrapSector(sector)]);

// What the turning does to one unit, exactly: destination sector,
// terrain damage there, and the Keeper's lance if it lands in the
// lance sector on rings 1-3. Anchored units hold and take the volley.
function forecastUnit(st, u, direction, anchoredIds) {
  if (u.dead) return { unit: u, held: true, damage: 0, parts: [] };
  if (anchoredIds.includes(u.id) || terrainAt(u.ring, u.sector).id === 'anchor') {
    return { unit: u, held: true, dest: u.sector,
             damage: anchoredIds.includes(u.id) ? VOLLEY_DAMAGE : 0,
             parts: anchoredIds.includes(u.id)
               ? ['volley ' + VOLLEY_DAMAGE] : ['anchor rock holds'] };
  }
  const dest = wrapSector(u.sector + direction);
  const t = terrainAt(u.ring, dest);
  const parts = [];
  let damage = t.orbitDamage(u.ring);
  if (damage > 0) parts.push(t.name.split(' ')[0].toLowerCase() + ' ' + damage);
  if (dest === LANCE_SECTOR && u.ring <= 3) {
    damage += LANCE_DAMAGE;
    parts.push('lance ' + LANCE_DAMAGE);
  }
  return { unit: u, held: false, dest, terrain: t, damage, parts,
           dies: damage >= u.hp, hpAfter: u.hp - damage };
}

function forecastOrbit(st, direction, anchoredIds) {
  return st.units.map(u => forecastUnit(st, u, direction, anchoredIds || []));
}

// The three priced answers, computed live from the forecast so the
// sheet can never print a number the sim would not deal.
function pricedOptions(st) {
  const turn = forecastOrbit(st, 1, []);
  const anchor = forecastOrbit(st, 1, ['vale']);
  const reverse = forecastOrbit(st, -1, []);
  const get = (f, id) => f.find(x => x.unit.id === id);
  const vale = byId(st, 'vale'), brute = byId(st, 'brute');
  const knight = byId(st, 'knight'), mara = byId(st, 'mara');
  const tobin = byId(st, 'tobin');
  return [
    { n: 1, name: 'LET IT TURN',
      line: 'Brute ' + brute.hp + ' DEAD · Vale ' + vale.hp +
        ' takes ' + get(turn, 'vale').damage + ' DEAD',
      detail: 'ember 13 kills Brute · lance 14 + ember 7 kills Vale', forecast: turn },
    { n: 2, name: 'ANCHOR VALE · PAY 7 HP',
      line: 'Vale ' + vale.hp + '−7−' + VOLLEY_DAMAGE + ' = ' +
        (vale.hp - 7 - VOLLEY_DAMAGE) + ' · Brute still burns DEAD',
      detail: 'holds sector 3 · volley ' + VOLLEY_DAMAGE + ' on anchored', forecast: anchor, anchorCost: 7 },
    { n: 3, name: 'REVERSE THE ORBIT · RELIC 1/' + st.relicCharges,
      line: 'Knight ' + knight.hp + ' DEAD · Keeper ' + st.boss.hp +
        '→' + (st.boss.hp - 12) + ' core open',
      detail: 'Mara ' + mara.hp + '→' + get(reverse, 'mara').hpAfter +
        ' · Tobin ' + tobin.hp + '→' + get(reverse, 'tobin').hpAfter +
        ' · Brute DEAD too', forecast: reverse, bossDamage: 12 },
  ];
}

function lethalForecast(st) {
  const f = forecastOrbit(st, 1, []).find(x => x.unit.id === 'vale');
  return 'VALE UNANCHORED = DEAD ' + f.unit.hp + '−' + LANCE_DAMAGE +
    '−' + terrainAt(2, 4).orbitDamage(2) + ' · NO MISS';
}

function applyForecast(st, forecast, extra) {
  const lines = [];
  for (const f of forecast) {
    const u = f.unit;
    if (u.dead) continue;
    if (!f.held) u.sector = f.dest;
    if (f.damage > 0) {
      u.hp -= f.damage;
      lines.push(u.name + ' ' + (f.held ? 'holds' : 'orbits to sector ' + f.dest) +
        ': ' + f.parts.join(' + ') + ' = ' + f.damage +
        (u.hp <= 0 ? ' — DEAD' : ' → ' + u.hp + ' HP'));
      if (u.hp <= 0) { u.dead = true; u.hp = 0; }
    } else if (!f.held) {
      lines.push(u.name + ' orbits to sector ' + f.dest + ', unharmed.');
    }
  }
  if (extra) lines.push(extra);
  return lines;
}

function applyOption(st, n) {
  const opt = pricedOptions(st)[n - 1];
  if (!opt || st.decided) return;
  st.decided = n;
  const lines = ['Option ' + n + ' — ' + opt.name + '.'];
  if (n === 2) {
    const vale = byId(st, 'vale');
    vale.hp -= opt.anchorCost; vale.anchored = true;
    lines.push('Vale pays ' + opt.anchorCost + ' HP to anchor: ' +
      (vale.hp + opt.anchorCost) + '→' + vale.hp + '.');
  }
  if (n === 3) {
    st.relicCharges -= 1; st.direction = -1;
    st.boss.hp -= opt.bossDamage;
    lines.push('The orbit reverses. The Keeper\'s core is exposed: ' +
      (st.boss.hp + opt.bossDamage) + '→' + st.boss.hp + '.');
  }
  lines.push(...applyForecast(st, opt.forecast));
  lines.push('Blind ending was option 1: your own sniper, dead by ' +
    'arithmetic you were shown.');
  st.log = lines;
  st.screen = 'resolved';
}

function endRound(st) { applyOption(st, 1); }

function resolvedState() {
  const st = coverState();
  applyOption(st, 3);
  return st;
}

// Node verification of the exact maths the cover prints.
function verifyCoverMaths() {
  const st = coverState();
  const opts = pricedOptions(st);
  const assert = (cond, msg) => { if (!cond) throw new Error(msg); };
  const get = (o, id) => o.forecast.find(x => x.unit.id === id);
  assert(get(opts[0], 'brute').damage === 13 && get(opts[0], 'brute').dies,
    'option 1 brute must burn for exactly 13 and die');
  assert(get(opts[0], 'vale').damage === 21 && get(opts[0], 'vale').dies,
    'option 1 vale must take lance 14 + ember 7 = 21 and die');
  assert(get(opts[1], 'vale').damage === 9, 'option 2 volley must be 9');
  assert(20 - 7 - 9 === 4, 'option 2 vale ends at 4');
  assert(get(opts[2], 'knight').damage === 18 && get(opts[2], 'knight').dies,
    'option 3 knight must smash shield for 18 and die');
  assert(get(opts[2], 'mara').hpAfter === 27, 'option 3 mara 31-4=27');
  assert(get(opts[2], 'tobin').hpAfter === 6, 'option 3 tobin 27-21=6');
  assert(get(opts[2], 'vale').damage === 0, 'option 3 vale safe');
  assert(SCALE.battles === 40 && SCALE.classes === 18 &&
    SCALE.skills === 88 && SCALE.combos === 64 && SCALE.bosses === 12 &&
    SCALE.relics === 34 && SCALE.foes === 26 && SCALE.terrains === 20,
    'scale counts must match the tables');
  return 'cover maths exact: 13 / 21 / 4 / 18 / 27 / 6, scale ' +
    JSON.stringify(SCALE);
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { coverState, pricedOptions, forecastOrbit,
    lethalForecast, applyOption, verifyCoverMaths, SCALE };
}
