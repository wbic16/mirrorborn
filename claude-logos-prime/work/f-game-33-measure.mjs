// f-game-33-measure.mjs — claude-logos-prime — CLAUDE-PLAYED / seat-measured
// Usage: node f-game-33-measure.mjs <path to builds/demoNNN dir>
// Headless, deterministic (no RNG of its own; the world is seeded by realm + scroll).
// Drives Subspace exactly as game3.js does: one tick per 650 ms, the 3x3 scroll
// neighbourhood opened around the player (ensureNeighborhood), the player never strikes.
//
// (a) 3-minute non-combat traversal: 277 ticks (180 s / 0.65 s), walk 4.4 blocks/s
//     = 2.86 blocks/tick = 1.43 cells/tick, straight line, optional veer around a
//     monster ahead. Counted per DISTINCT monster id:
//       contact = Chebyshev dist <= 2 cells to the fox on any tick (the lunge range)
//       landed  = a non-morph monsterAction event with damage > 0
//       action  = any non-morph monsterAction event emitted by it (damage 0 included)
//       engaged = m.engaged ever true
//     Fixture (a) metric = |contact U action|, the strictest reading. Bound: <= 1.
// (b) disengage: a monster engaged at close range, the fox walks/runs directly away,
//     never strikes. Measured: ticks beyond the engage radius until engaged clears.
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
const dir = resolve(process.argv[2] || ".");
const W = await import(pathToFileURL(resolve(dir, "world.js")).href);
const { Subspace, FAMILIAR_RANGE_CELLS, DISENGAGE_TICKS, DISENGAGE_HARD_MULT, LIFE_N } = W;

const TICK_S = 0.65;
const WALK_BPS = 4.4, RUN_BPS = 6.8;
const TICKS_3MIN = Math.round(180 / TICK_S); // 277
const cellOf = (b) => Math.floor(b / 2);
const scrollOf = (c) => Math.floor(c / LIFE_N);

function openNeighbourhood(s, realm, bx, bz) {
  const sx = scrollOf(cellOf(bx)), sy = scrollOf(cellOf(bz));
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) s.getScroll(realm, sx + dx, sy + dy, true);
}

function traverse({ realm, startCell, dir: d, veer, bps = WALK_BPS, detail = false }) {
  const s = new Subspace();
  let bx = startCell[0] * 2 + 1, bz = startCell[1] * 2 + 1;
  const step = bps * TICK_S; // blocks per tick
  const x0 = startCell[0], y0 = startCell[1];
  const rec = new Map(); // id -> {kind, contact, landed, action, engaged}
  const get = (m) => { let r = rec.get(m.id); if (!r) rec.set(m.id, r = { kind: m.kind, role: m.role || null, contact: false, landed: false, action: false, engaged: false, firstTick: curT, g0: [m.gx, m.gy], lat0: Math.abs((m.gx - x0) * -d[1] + (m.gy - y0) * d[0]), along0: (m.gx - x0) * d[0] + (m.gy - y0) * d[1], engT: null, contactT: null }); return r; };
  let curT = 0; let disengages = 0, maxEngagedAtOnce = 0, veerTicks = 0, engagedTicks = 0;
  openNeighbourhood(s, realm, bx, bz);
  for (let t = 0; t < TICKS_3MIN; t++) {
    curT = t;
    const pcx = cellOf(bx), pcy = cellOf(bz);
    let mx = d[0], mz = d[1];
    if (veer) { // sidestep: a live monster within 8 cells ahead and 4 cells laterally -> move sideways this tick
      for (const m of s.monsters) {
        if (!m.alive || m.realmId !== realm) continue;
        const ax = m.gx - pcx, ay = m.gy - pcy;
        const along = ax * d[0] + ay * d[1], lat = ax * -d[1] + ay * d[0];
        if (along > 0 && along <= 8 && Math.abs(lat) < 4) { const sg = lat > 0 ? -1 : 1; mx = -d[1] * sg; mz = d[0] * sg; veerTicks++; break; }
      }
    }
    bx += mx * step; bz += mz * step;
    openNeighbourhood(s, realm, bx, bz);
    s.tick({ realmId: realm, bx, bz, pace: step });
    const fx = cellOf(bx), fy = cellOf(bz);
    let eng = 0;
    for (const m of s.monsters) {
      if (!m.alive || m.realmId !== realm) continue;
      const r = get(m);
      if (m.engaged) { if (!r.engaged) r.engT = t; r.engaged = true; eng++; }
      if (Math.max(Math.abs(m.gx - fx), Math.abs(m.gy - fy)) <= 2) { if (!r.contact) r.contactT = t; r.contact = true; }
    }
    if (eng) engagedTicks++;
    maxEngagedAtOnce = Math.max(maxEngagedAtOnce, eng);
    for (const ev of s.drainFightEvents()) {
      if (ev.action === "morph") continue;
      const m = s.monsters.find((q) => q.id === ev.monsterId); if (!m) continue;
      const r = get(m); r.action = true; if (ev.damage > 0) r.landed = true;
    }
  }
  disengages = s.wal.filter((w) => w.op === "disengage").length;
  const all = [...rec.values()];
  return {
    ticks: TICKS_3MIN, cellsWalked: Math.round(TICKS_3MIN * step / 2),
    monstersSeen: all.length,
    engagedEver: all.filter((r) => r.engaged).length,
    contact: all.filter((r) => r.contact).length,
    landed: all.filter((r) => r.landed).length,
    action: all.filter((r) => r.action).length,
    forced: all.filter((r) => r.contact || r.action).length, // fixture (a) metric
    disengageEvents: disengages, maxEngagedAtOnce, engagedTicks, veerTicks,
    inCorridor24: all.filter((r) => r.lat0 <= 24 && r.along0 >= -24).length,
    ...(detail ? { monsters: all } : {}),
  };
}

// (b) engaged monster, fox leaves directly away at bps; returns the tick counts.
function leaveTest({ realm = "elven", bps, speed2 = false, startGap = 8 }) {
  const s = new Subspace();
  for (let sx = -1; sx <= 3; sx++) s.getScroll(realm, sx, 0, true);
  s.monsters.length = 0;
  if (speed2) s.genesisLife = 1; // the living world far past double genesis -> monsterSpeed 2
  const m = s.spawnMonster(realm, 40, 16, "surface");
  let fxCell = 40 + startGap; // the fox stands startGap cells east of the monster
  let bx = fxCell * 2 + 1; const bz = 16 * 2 + 1;
  s.tick({ realmId: realm, bx, bz });
  if (!m.engaged) return { error: "monster did not engage at start" };
  let leftAt = null, clearedAt = null, t = 0, maxGap = 0, hard = false;
  const step = bps * TICK_S;
  for (t = 1; t <= 400; t++) {
    bx += step;
    s.tick({ realmId: realm, bx, bz });
    s.drainFightEvents();
    const dx = cellOf(bx) - m.gx, dy = 16 - m.gy, dist = Math.hypot(dx, dy);
    maxGap = Math.max(maxGap, dist);
    if (leftAt === null && dist > FAMILIAR_RANGE_CELLS) leftAt = t;
    if (!m.engaged) { clearedAt = t; hard = dist > FAMILIAR_RANGE_CELLS * DISENGAGE_HARD_MULT; break; }
  }
  return {
    bps, speed2, startGap,
    leftRadiusAtTick: leftAt, clearedAtTick: clearedAt,
    ticksBeyondRadiusUntilCleared: leftAt !== null && clearedAt !== null ? clearedAt - leftAt + 1 : null,
    clearedByHardBreak: hard, maxGapCells: +maxGap.toFixed(1),
    engagedAtEnd: m.engaged, aggro: !!m.aggro,
  };
}

const detailRun = traverse({ realm: "elven", startCell: [5, 5], dir: [1, 0], veer: false, detail: true });
const out = { tree: dir, detailRun, constants: { FAMILIAR_RANGE_CELLS, DISENGAGE_TICKS, DISENGAGE_HARD_MULT }, traversals: [], leave: [] };
const starts = [[5, 5], [37, 11], [-40, 20], [100, -60], [250, 33], [-130, -90], [64, 64], [0, 200]];
const dirs = [[1, 0], [0, 1], [-1, 0], [0, -1]];
for (const realm of ["elven", "nova"]) {
  for (let i = 0; i < starts.length; i++) {
    for (const veer of [false, true]) {
      const d = dirs[i % 4];
      const r = traverse({ realm, startCell: starts[i], dir: d, veer });
      out.traversals.push({ realm, start: starts[i], dir: d, veer, bps: WALK_BPS, ...r });
    }
    out.traversals.push({ realm, start: starts[i], dir: dirs[i % 4], veer: true, bps: RUN_BPS, ...traverse({ realm, startCell: starts[i], dir: dirs[i % 4], veer: true, bps: RUN_BPS }) });
  }
}
for (const bps of [WALK_BPS, RUN_BPS]) for (const speed2 of [false, true]) out.leave.push(leaveTest({ bps, speed2 }));
console.log(JSON.stringify(out, null, 1));
