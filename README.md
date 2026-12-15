# ORRERY: everyone orbits the Keeper one sector a round — let it turn and Ember Brute 13 burns dead but Vale 20 takes lance 14 + ember 7 = DEAD, anchor her for 7 HP to hold at 4, or reverse the orbit so Shield Knight 18 smashes dead and the Keeper core opens 112→100; 40 battles, 18 classes, 88 skills, 64 orbit combos, 12 bosses, 34 relics, 26 foes, 20 terrains

[![make.fun bounty](https://make.fun/badge/best-turn-based-tactics-game-20261214-1600.svg)](https://make.fun/competitions/best-turn-based-tactics-game-20261214-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261214-1600/Abkhas/tactics-orrery-r37-entry/rank.svg)](https://make.fun/competitions/best-turn-based-tactics-game-20261214-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261214-1600/Abkhas/tactics-orrery-r37-entry/reward.svg)](https://make.fun/competitions/best-turn-based-tactics-game-20261214-1600)

One law: **everyone orbits the Keeper** — at the end of every round,
every unit on the four-ring, twelve-sector board is carried one sector
around THE ORRERY KEEPER. You do not choose where you stand; you choose
where the turning will put you. Terrain prices the landing: ember
burns **13/7/1 by ring**, the shield sector smashes for **18**, frost
freezes, the lens doubles range, anchor rock holds you free — and the
Keeper's lance covers a whole sector column for **14**. Anchor a hero
for HP, thrust between rings, tether two units to rotate as one, or
spend a relic to **reverse the orbit** and watch the foe who was safe
smash into the shield sector instead. The other 11 bosses each break
that law a different way (the Double Moon turns inner rings east and
outer rings west; the Still Queen stops the orbit, then turns twice).

Every decision is priced on the sheet before you confirm, in large
type, beside a turning disc that dominates the frame: the law banner,
the loss headline, an intent rail (KEEPER LANCE → SECTOR 4 · 14), ghost
forecast wedges with damage chips where the turning carries everyone,
one giant KPI, a lethal strip, a move-level PLAN, and three numbered
priced options:

- **Deterministic exact forecast** — NO MISS, no roll: Vale 20 orbits
  into the lance sector's ember tile and takes 14 + 7 = 21. She dies
  by arithmetic you were shown. `forecastOrbit()` in the sim computes
  every number on the cover; node-verified exact.
- **Three priced answers, live from `pricedOptions()`** —
  **1 LET IT TURN** (Ember Brute 13 burns DEAD, Vale 20 takes 21 DEAD),
  **2 ANCHOR VALE, pay 7 HP** (she holds sector 3, the Keeper volleys
  anchored units for 9: 20−7−9 = 4, Brute still burns),
  **3 REVERSE THE ORBIT, relic 1/2** (Shield Knight 18 smashes the
  shield sector DEAD, Keeper core exposed 112→100, Mara 31→27 frost,
  Tobin 27→6 lance+ember, Brute dies too). Ending the turn blind is
  option 1: your own sniper, dead — negative-EV by design.
- **Lethal forecast** — the sheet sums the lance and the landing tile
  before you confirm: **VALE UNANCHORED = DEAD 20−14−7**. Anchor her,
  reverse the turning, or lose her permanently.
- **Terrain prices the landing** — the sector the orbit carries you
  onto decides what you pay: Ember, Frost, Shield, Lance, Lens, Sail
  (carried 2), Brake (skip a step), Shade (untargetable), Chain
  (tethered partner rotates with you), Rift, Toll, Echo and 8 more.
- **Why-line resolution sheet** — after the turn, the game itemises
  every landing and every number (frost 4, lance 14, shield 18) and
  what ending blind would have cost, so the maths is taught in-game.

40 battles, 18 classes, 88 skills, 64 orbit combos, 12 bosses,
34 relics, 26 foes, 20 sector terrains — every count is a real table
in `game/src/data.js`. Play: click a hero, click a sector to move,
**1/2/3** take the priced option, **E** ends the round (the orbit
turns exactly as forecast), **Tab** next hero, **U** undo, **C** codex,
**M** campaign ledger, **Esc** battle. Static files under `game/`, no
network request, keyboard and mouse.
