// ORRERY input + boot. Playable in desktop Chrome, mouse + keys.
// Click a hero to select, click a sector to thrust/move, 1/2/3 take
// the priced option (let it turn / anchor Vale / reverse the orbit),
// E ends the round (the orbit turns, exactly as forecast), C codex,
// M ledger, U undo, Tab next hero.
'use strict';

let st = coverState();
let undoStack = [];
const shot = new URLSearchParams(location.search).get('shot');
if (shot === 'resolved') st = resolvedState();
else if (shot === 'codex') st.screen = 'codex';
else if (shot === 'ledger') st.screen = 'ledger';

function snapshot() {
  undoStack.push(JSON.stringify(st));
  if (undoStack.length > 30) undoStack.shift();
}
function decide(n) {
  if (st.screen !== 'battle') return;
  snapshot();
  applyOption(st, n);
  draw(st);
}
function pickSector(mx, my) {
  const dx = mx - CENTRE.x, dy = my - CENTRE.y;
  const r = Math.hypot(dx, dy);
  let ring = 0;
  for (let i = 1; i <= 4; i++) if (r <= RING_R[i]) { ring = i; break; }
  let a = Math.atan2(dy, dx) + Math.PI / 2;
  if (a < 0) a += Math.PI * 2;
  return [ring, Math.floor(a / (Math.PI / 6)) % 12];
}

cv.addEventListener('click', ev => {
  const r = cv.getBoundingClientRect();
  const mx = (ev.clientX - r.left) * 1024 / r.width;
  const my = (ev.clientY - r.top) * 640 / r.height;
  if (st.screen !== 'battle') { st.screen = 'battle'; st.decided = 0; draw(st); return; }
  if (mx > PANEL.x + 16 && mx < PANEL.x + PANEL.w - 16) {
    for (let i = 0; i < 3; i++)
      if (my > OPT_Y[i] && my < OPT_Y[i] + OPT_H) { decide(i + 1); return; }
  }
  const [ring, sector] = pickSector(mx, my);
  if (!ring) return;
  const u = st.units.find(v => !v.dead && v.ring === ring && v.sector === sector);
  if (u && u.side === 'hero') { st.selected = u.id; draw(st); return; }
  const sel = byId(st, st.selected);
  if (sel && !u && !sel.moved &&
      Math.abs(sel.ring - ring) + Math.abs(sel.sector - sector) <= 3) {
    snapshot();
    sel.ring = ring; sel.sector = sector; sel.moved = true;
    st.log = [sel.name + ' moves to ring ' + ring + ', sector ' + sector +
      ' (' + terrainAt(ring, sector).name + ') — the orbit will carry ' +
      'her to sector ' + wrapSector(sector + 1) + '.'];
    draw(st);
  }
});

document.addEventListener('keydown', ev => {
  const k = ev.key.toLowerCase();
  if (k === '1' || k === '2' || k === '3') decide(Number(k));
  else if (k === 'e') { snapshot(); endRound(st); draw(st); }
  else if (k === 'c') { st.screen = 'codex'; draw(st); }
  else if (k === 'm') { st.screen = 'ledger'; draw(st); }
  else if (k === 'escape') { st.screen = 'battle'; draw(st); }
  else if (k === 'u' && undoStack.length) {
    st = JSON.parse(undoStack.pop()); draw(st);
  } else if (k === 'tab') {
    ev.preventDefault();
    const heroes = st.units.filter(u => u.side === 'hero' && !u.dead);
    const i = heroes.findIndex(u => u.id === st.selected);
    st.selected = heroes[(i + 1) % heroes.length].id;
    draw(st);
  }
});

draw(st);
