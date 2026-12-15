// ORRERY render: the board is four rings and twelve sectors around
// the Keeper, and it visibly turns. The cover carries the law banner,
// the loss headline, intent rail, ghost forecast wedges with damage
// chips, a giant KPI, lethal strip, move-level plan, three numbered
// priced options, the boss bar and the honest scale footer.
'use strict';

const cv = document.getElementById('cv');
const ctx = cv.getContext('2d');
const CENTRE = { x: 348, y: 362 };
const RING_R = [56, 98, 144, 190, 236]; // outer radius of rings 1..4
const PANEL = { x: 648, y: 112, w: 362, h: 488 };
const OPT_Y = [340, 410, 480], OPT_H = 64;

const COL = {
  bg: '#141b33', bg2: '#1d2748', cream: '#f6ecd7', ink: '#1c2438',
  gold: '#e8a93d', red: '#c93b3b', teal: '#2a9d8f', brass: '#b98a3e',
  hero: { mara: '#e4572e', vale: '#7b5ea7', tobin: '#2a9d8f', ise: '#d9a441' },
  foe: '#4a3566', foeDark: '#35244d',
};
const TILE = {
  plain: ['#e9e2cb', '#ded2b4'], ember: ['#e8875a', '#dd7440'],
  frost: ['#bcd9e8', '#a5c9de'], shield: ['#8d99ae', '#7c8aa0'],
  lens: ['#f0d48a', '#e6c46e'], anchor: ['#b08968', '#9c7757'],
  sail: ['#9fd3c7', '#84c3b4'], brake: ['#c9c9c9', '#b5b5b5'],
  shade: ['#5d6b8a', '#4c5a78'], ward: ['#cbb8e8', '#b9a1dd'],
  bloom: ['#a8d5a2', '#92c48c'], glass: ['#d7ecf2', '#c2e0ea'],
  chain: ['#d8c39a', '#c8ae7e'],
};
function tileColor(id, ring, sector) {
  const pair = TILE[id] || TILE.plain;
  return pair[(ring + sector) % 2];
}
function rr(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function text(s, x, y, size, color, weight, align) {
  ctx.font = (weight || 700) + ' ' + size + 'px "Segoe UI", Arial, sans-serif';
  ctx.fillStyle = color; ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle'; ctx.fillText(s, x, y);
}
// Sector 0 at the top, counting clockwise, like a clock face.
const sectorAngle = s => -Math.PI / 2 + s * Math.PI / 6;
function polar(ring, sector, frac) {
  const r = (RING_R[ring - 1] + RING_R[ring]) / 2 + (frac || 0);
  const a = sectorAngle(sector) + Math.PI / 12;
  return [CENTRE.x + r * Math.cos(a), CENTRE.y + r * Math.sin(a)];
}
function wedge(ring, sector) {
  const a0 = sectorAngle(sector), a1 = sectorAngle(sector + 1);
  ctx.beginPath();
  ctx.arc(CENTRE.x, CENTRE.y, RING_R[ring], a0, a1);
  ctx.arc(CENTRE.x, CENTRE.y, RING_R[ring - 1], a1, a0, true);
  ctx.closePath();
}

function drawBackground() {
  const g = ctx.createLinearGradient(0, 0, 0, 640);
  g.addColorStop(0, COL.bg2); g.addColorStop(1, COL.bg);
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1024, 640);
  ctx.fillStyle = 'rgba(246,236,215,.55)';
  for (let i = 0; i < 90; i++) {
    const x = (i * 211) % 1024, y = (i * 137) % 640;
    ctx.fillRect(x, y, i % 5 === 0 ? 2 : 1, i % 5 === 0 ? 2 : 1);
  }
}

function drawBanner(st) {
  ctx.fillStyle = COL.gold; ctx.fillRect(0, 0, 1024, 54);
  text('EVERYONE ORBITS THE KEEPER', 18, 28, 33, COL.ink, 900);
  text('ROUND ' + st.round + '/' + st.rounds + ' · BATTLE ' + st.battle +
    '/40', 1006, 28, 19, COL.ink, 900, 'right');
  text('LET IT TURN = VALE DEAD 20−21 · ANCHOR HER FOR 7 HP · OR ' +
    'REVERSE: KNIGHT 18 SMASHES DEAD', 18, 72, 19, COL.cream, 900);
  const intents = ['KEEPER LANCE → SECTOR 4 · 14', 'ARCHER SHOOTS ISE 6',
    'ACOLYTE TETHERS MARA', 'BRUTE RIDES INTO EMBER'];
  let x = 18;
  for (const s of intents) {
    ctx.font = '800 12px "Segoe UI", Arial, sans-serif';
    const w = ctx.measureText(s).width + 18;
    rr(x, 88, w, 22, 11); ctx.fillStyle = 'rgba(246,236,215,.14)'; ctx.fill();
    ctx.strokeStyle = 'rgba(246,236,215,.45)'; ctx.stroke();
    text(s, x + w / 2, 100, 12, COL.cream, 800, 'center');
    x += w + 8;
  }
}

function drawBoard(st) {
  // The turning disc itself: calm cream rings, terrain repricing.
  ctx.beginPath(); ctx.arc(CENTRE.x, CENTRE.y, 244, 0, Math.PI * 2);
  ctx.fillStyle = '#0f1528'; ctx.fill();
  ctx.strokeStyle = COL.brass; ctx.lineWidth = 4; ctx.stroke();
  for (let ring = 1; ring <= 4; ring++)
    for (let sector = 0; sector < 12; sector++) {
      const t = COVER_MAP[ring - 1][sector];
      wedge(ring, sector);
      ctx.fillStyle = tileColor(t, ring, sector); ctx.fill();
      ctx.strokeStyle = 'rgba(28,36,56,.35)'; ctx.lineWidth = 1; ctx.stroke();
    }
  // Lance sector column, all rings, in translucent red.
  for (let ring = 1; ring <= 3; ring++) {
    wedge(ring, LANCE_SECTOR);
    ctx.fillStyle = 'rgba(201,59,59,.38)'; ctx.fill();
  }
  const [lx, ly] = polar(4, LANCE_SECTOR, 14);
  text('LANCE 14', lx, ly, 13, COL.red, 900, 'center');
  // Terrain labels on the sectors that price the turning.
  const labels = [[1, 6, 'EMBER 13'], [2, 4, 'EMBER 7'], [1, 7, 'SHIELD 18'],
    [3, 1, 'FROST 4'], [2, 2, 'SHADE'], [3, 5, 'ANCHOR ROCK'],
    [4, 0, 'LENS x2'], [4, 9, 'BRAKE'], [2, 10, 'SAIL']];
  for (const [ring, sector, s] of labels) {
    const [x, y] = polar(ring, sector, ring === 4 ? -16 : ring === 1 ? 17 : 13);
    text(s, x, y, 10, 'rgba(28,36,56,.75)', 900, 'center');
  }
  // Clockwise turning arrows on the rim.
  ctx.strokeStyle = COL.gold; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let k = 0; k < 4; k++) {
    const a = k * Math.PI / 2 + 0.5;
    ctx.beginPath(); ctx.arc(CENTRE.x, CENTRE.y, 254, a, a + 0.55); ctx.stroke();
    const hx = CENTRE.x + 254 * Math.cos(a + 0.55);
    const hy = CENTRE.y + 254 * Math.sin(a + 0.55);
    ctx.fillStyle = COL.gold; ctx.beginPath();
    ctx.arc(hx, hy, 6, 0, Math.PI * 2); ctx.fill();
  }
  drawKeeper(st);
}

function drawKeeper(st) {
  const { x, y } = CENTRE;
  for (const [r, w] of [[42, 5], [33, 4], [24, 3]]) {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.strokeStyle = COL.brass; ctx.lineWidth = w; ctx.stroke();
  }
  for (let k = 0; k < 12; k++) { // crown spikes
    const a = k * Math.PI / 6;
    ctx.beginPath();
    ctx.moveTo(x + 37 * Math.cos(a), y + 37 * Math.sin(a));
    ctx.lineTo(x + 47 * Math.cos(a), y + 47 * Math.sin(a));
    ctx.strokeStyle = COL.gold; ctx.lineWidth = 4; ctx.stroke();
  }
  ctx.beginPath(); ctx.arc(x, y, 19, 0, Math.PI * 2);
  ctx.fillStyle = COL.red; ctx.fill();
  ctx.beginPath(); ctx.arc(x, y, 8, 0, Math.PI * 2);
  ctx.fillStyle = COL.cream; ctx.fill();
  ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2);
  ctx.fillStyle = COL.ink; ctx.fill();
  rr(x - 56, y - 76, 112, 20, 6); ctx.fillStyle = COL.ink; ctx.fill();
  text('KEEPER ' + st.boss.hp + '/' + st.boss.maxHp, x, y - 65, 13,
    COL.cream, 900, 'center');
}

// Chunky calm silhouettes, one per class, readable shrunk.
function drawUnitFigure(x, y, u, ghost) {
  const body = u.side === 'hero' ? COL.hero[u.id] : COL.foe;
  ctx.save();
  if (ghost) ctx.globalAlpha = 0.45;
  ctx.beginPath(); ctx.ellipse(x, y + 20, 17, 5, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(28,36,56,.30)'; ctx.fill();
  ctx.fillStyle = body;
  const robe = (w, h) => {
    ctx.beginPath();
    ctx.moveTo(x - w, y + 20); ctx.lineTo(x - w * 0.55, y - h);
    ctx.lineTo(x + w * 0.55, y - h); ctx.lineTo(x + w, y + 20);
    ctx.closePath(); ctx.fill();
  };
  if (u.glyph === 'brute') {
    ctx.beginPath(); ctx.arc(x, y + 2, 20, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = body; ctx.lineWidth = 5;
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(x + s * 14, y - 12);
      ctx.lineTo(x + s * 24, y - 24); ctx.stroke();
    }
  } else if (u.glyph === 'knight') {
    robe(15, 14);
    rr(x - 9, y - 30, 18, 20, 5); ctx.fill();
    ctx.fillStyle = '#8d99ae'; rr(x + 8, y - 12, 15, 30, 4); ctx.fill();
  } else if (u.glyph === 'sniper') {
    robe(12, 16);
    ctx.beginPath(); ctx.arc(x, y - 22, 9, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = COL.ink; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x + 4, y - 10); ctx.lineTo(x + 30, y - 20);
    ctx.stroke();
  } else if (u.glyph === 'warden') {
    robe(14, 15);
    ctx.beginPath(); ctx.arc(x, y - 23, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = COL.gold; rr(x - 22, y - 14, 14, 32, 4); ctx.fill();
  } else if (u.glyph === 'duelist') {
    robe(10, 18);
    ctx.beginPath(); ctx.arc(x, y - 25, 8, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#d7dde8'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x + 6, y - 6); ctx.lineTo(x + 26, y + 8);
    ctx.stroke();
  } else if (u.glyph === 'corsair') {
    robe(12, 15);
    ctx.beginPath(); ctx.arc(x, y - 22, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = COL.cream;
    ctx.beginPath(); ctx.moveTo(x - 14, y - 28); ctx.lineTo(x + 14, y - 28);
    ctx.lineTo(x, y - 38); ctx.closePath(); ctx.fill();
  } else if (u.glyph === 'archer') {
    robe(11, 16);
    ctx.beginPath(); ctx.arc(x, y - 22, 8, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = COL.ink; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x + 14, y - 8, 14, -1.2, 1.2); ctx.stroke();
  } else { // acolyte
    robe(13, 17);
    ctx.beginPath(); ctx.arc(x, y - 24, 8, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = COL.gold; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x + 15, y + 2, 8, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
}

function drawUnits(st, forecast) {
  // Ghost wedges + damage chips: where the turning carries everyone.
  if (forecast) for (const f of forecast) {
    if (f.held || f.unit.dead) continue;
    wedge(f.unit.ring, f.dest);
    ctx.strokeStyle = f.damage > 0 ? COL.red : 'rgba(28,36,56,.55)';
    ctx.lineWidth = f.damage > 0 ? 3 : 2;
    ctx.setLineDash([6, 4]); ctx.stroke(); ctx.setLineDash([]);
    const [gx, gy] = polar(f.unit.ring, f.dest, -6);
    drawUnitFigure(gx, gy, f.unit, true);
    if (f.damage > 0) {
      const label = '−' + f.damage + (f.dies ? ' DEAD' : '');
      ctx.font = '900 12px "Segoe UI", Arial, sans-serif';
      const w = ctx.measureText(label).width + 12;
      const dx = gx - CENTRE.x, dy = gy - CENTRE.y;
      const dl = Math.hypot(dx, dy) || 1;
      const cxp = gx + dx / dl * 56, cyp = gy + dy / dl * 56;
      rr(cxp - w / 2, cyp - 10, w, 19, 6);
      ctx.fillStyle = COL.red; ctx.fill();
      text(label, cxp, cyp, 12, '#fff', 900, 'center');
    }
  }
  for (const u of st.units) {
    if (u.dead) continue;
    const [x, y] = polar(u.ring, u.sector, -6);
    if (u.id === st.selected) {
      ctx.beginPath(); ctx.arc(x, y, 30, 0, Math.PI * 2);
      ctx.strokeStyle = COL.gold; ctx.lineWidth = 3; ctx.stroke();
    }
    drawUnitFigure(x, y, u, false);
    const label = u.name.split(' ').pop().toUpperCase() + ' ' + u.hp;
    ctx.font = '900 12px "Segoe UI", Arial, sans-serif';
    const w = ctx.measureText(label).width + 12;
    const ly = y > 515 ? y - 52 : y + 24;
    rr(x - w / 2, ly, w, 19, 6);
    ctx.fillStyle = u.side === 'hero' ? COL.ink : COL.foeDark; ctx.fill();
    text(label, x, ly + 10, 12, COL.cream, 900, 'center');
  }
}

function drawPanel(st) {
  rr(PANEL.x, PANEL.y, PANEL.w, PANEL.h, 14);
  ctx.fillStyle = COL.cream; ctx.fill();
  const x = PANEL.x + 18, w = PANEL.w - 36;
  text('DECIDE BEFORE IT TURNS', x, PANEL.y + 24, 17, COL.ink, 900);
  text('VALE 20 → DEAD', x, PANEL.y + 62, 40, COL.red, 900);
  text('lance 14 + ember 7 = 21 · exact, no roll', x, PANEL.y + 92, 15,
    COL.ink, 800);
  rr(x, PANEL.y + 104, w, 30, 7); ctx.fillStyle = '#7a1f1f'; ctx.fill();
  text(lethalForecast(st), x + w / 2, PANEL.y + 120, 13, '#fff', 900,
    'center');
  text('PLAN', x, PANEL.y + 152, 14, COL.brass, 900);
  const plan = ['1  Tobin thrusts ring 2→3, out of the lance',
    '2  Ise sails to the lens sector, range x2',
    '3  Mara anchors chain sector, holds line'];
  plan.forEach((s, i) => text(s, x, PANEL.y + 174 + i * 21, 14, COL.ink, 700));
  const opts = pricedOptions(st);
  opts.forEach((o, i) => {
    const y = OPT_Y[i];
    rr(x, y, w, OPT_H, 9);
    ctx.fillStyle = i === 2 ? '#e3f0e4' : '#efe3c8'; ctx.fill();
    ctx.strokeStyle = i === 2 ? COL.teal : COL.brass; ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath(); ctx.arc(x + 22, y + 22, 15, 0, Math.PI * 2);
    ctx.fillStyle = COL.ink; ctx.fill();
    text(String(o.n), x + 22, y + 23, 17, COL.cream, 900, 'center');
    text(o.name, x + 46, y + 17, 15, COL.ink, 900);
    text(o.line, x + 46, y + 37, 13, COL.red, 900);
    text(o.detail, x + 46, y + 53, 11, 'rgba(28,36,56,.75)', 700);
  });
  const by = PANEL.y + PANEL.h - 36;
  text('THE ORRERY KEEPER', x, by - 8, 14, COL.ink, 900);
  text(st.boss.hp + '/' + st.boss.maxHp, x + w, by - 8, 20, COL.red, 900,
    'right');
  rr(x, by + 6, w, 14, 7); ctx.fillStyle = '#d8cdb2'; ctx.fill();
  rr(x, by + 6, w * st.boss.hp / st.boss.maxHp, 14, 7);
  ctx.fillStyle = COL.red; ctx.fill();
}

function drawFooter() {
  ctx.fillStyle = COL.ink; ctx.fillRect(0, 604, 1024, 36);
  text(SCALE.battles + ' BATTLES · ' + SCALE.classes + ' CLASSES · ' +
    SCALE.skills + ' SKILLS · ' + SCALE.combos + ' ORBIT COMBOS · ' +
    SCALE.bosses + ' BOSSES · ' + SCALE.relics + ' RELICS · ' +
    SCALE.foes + ' FOES · ' + SCALE.terrains + ' TERRAINS',
    18, 623, 14, COL.cream, 900);
  text('1/2/3 · E · C · M', 1006, 623, 13,
    COL.gold, 900, 'right');
}

function drawResolved(st) {
  drawBackground(); drawBanner(st); drawBoard(st); drawUnits(st, null);
  rr(PANEL.x, PANEL.y, PANEL.w, PANEL.h, 14);
  ctx.fillStyle = COL.cream; ctx.fill();
  const x = PANEL.x + 18;
  text('THE ORBIT REVERSED — WHY', x, PANEL.y + 28, 18, COL.ink, 900);
  let y = PANEL.y + 58;
  for (const line of st.log) {
    const words = line.split(' '); let row = '';
    for (const word of words) {
      if ((row + ' ' + word).length > 44) {
        text(row, x, y, 13, COL.ink, 700); y += 19; row = word;
      } else row = row ? row + ' ' + word : word;
    }
    text(row, x, y, 13, COL.ink, 700); y += 24;
  }
  text('Every number was forecast before confirming.', x,
    PANEL.y + PANEL.h - 30, 14, COL.teal, 900);
  drawFooter();
}

function drawCodex(st) {
  drawBackground();
  text('CODEX — THE LAW AND ITS EXCEPTIONS', 24, 40, 26, COL.cream, 900);
  text('Every round, every unit orbits one sector. Terrain prices ' +
    'where you land.', 24, 70, 16, COL.gold, 800);
  let y = 104;
  text('SECTOR TERRAINS (' + SCALE.terrains + ')', 24, y, 16, COL.cream, 900);
  TERRAINS.slice(0, 10).forEach((t, i) => {
    text(t.name + ' — ' + t.note, 24, y + 26 + i * 22, 14, COL.cream, 600);
  });
  TERRAINS.slice(10).forEach((t, i) => {
    text(t.name + ' — ' + t.note, 540, y + 26 + i * 22, 14, COL.cream, 600);
  });
  y += 282;
  text('BOSSES BREAK THE LAW (' + SCALE.bosses + ')', 24, y, 16, COL.cream, 900);
  BOSSES.slice(0, 6).forEach((b, i) => {
    text(b.name + ' ' + b.hp + ' HP — ' + b.law, 24, y + 26 + i * 22, 13,
      COL.cream, 600);
  });
  drawFooter();
}

function drawLedger(st) {
  drawBackground();
  text('CAMPAIGN LEDGER — 40 BATTLES AROUND 12 KEEPERS', 24, 40, 25,
    COL.cream, 900);
  BATTLES.slice(0, 14).forEach((b, i) => {
    const col = i < 7 ? 24 : 540, row = i % 7;
    text('Battle ' + b.n + ' · ' + b.boss, col, 92 + row * 44, 15,
      COL.cream, 800);
    text(b.rings + ' rings · ' + b.sectors + ' sectors · ' + b.direction +
      ' · ' + b.objective, col, 114 + row * 44, 13, COL.gold, 600);
  });
  text(SCALE.classes + ' classes · ' + SCALE.skills + ' skills · ' +
    SCALE.combos + ' orbit combos · ' + SCALE.relics + ' relics · ' +
    SCALE.foes + ' foes — every count a real table in data.js',
    24, 560, 16, COL.cream, 800);
  drawFooter();
}

function draw(st) {
  if (st.screen === 'resolved') return drawResolved(st);
  if (st.screen === 'codex') return drawCodex(st);
  if (st.screen === 'ledger') return drawLedger(st);
  drawBackground(); drawBanner(st); drawBoard(st);
  drawUnits(st, forecastOrbit(st, 1, []));
  drawPanel(st); drawFooter();
}
