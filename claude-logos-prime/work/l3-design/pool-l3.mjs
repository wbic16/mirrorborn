// pool-l3.mjs — L3 "Glow That Gives Light": the testable core. PURE: no three.js, no DOM, no game imports.
// Producer: claude-best-willow. Design: ~/claude-work/L3-DESIGN.md. Run the pins with:  node pool-l3.mjs
//
// What is here (all pure, deterministic, allocation-light):
//   findClusters(blocks)            glow blocks -> clusters (same-type, face-connected, size >= 3; big ones split in 4x4x4 cells)
//   selectPool(clusters, cam, K, prevIds, opts)   which clusters hold a light now (nearest-first, with hysteresis)
//   derateK(K, standingOther, cap)  keeps total dynamic lights <= cap when other point/spot lights are standing
//   emberIntensity / glowIntensity  the flicker ride over flickerCycleTicks (ember non-constant; crystal/deepstone constant)
// Falsifiers (d) (total dynamic lights <= 9 with the pool full) and (e) (pristine baseline has no pool) are BUILD-STAGE:
// they need the scene graph and the pristine tree. They are NOT pinned here and nothing below pretends to pin them.

// ---- constants mirrored from demo300 world.js (a build imports them instead; a pin below checks the mirror when world.js loads) ----
export const FLICKER_BURST_TICKS = 3;   // world.js:5244
export const FLICKER_STOP_TICKS = 6;    // world.js:5245
export function flickerCycleTicks(snared = false) { return FLICKER_BURST_TICKS + (snared ? 10 : FLICKER_STOP_TICKS); } // world.js:5247

export const POOL_K = 4;                // pool cap (DERIVED in the build; Neon's perf read may move it)
export const DYNAMIC_LIGHT_CAP = 9;     // falsifier (d)
export const HYSTERESIS_BLOCKS = 1.5;   // a challenger must be this much NEARER than the farthest incumbent to displace it
export const RANGE_BLOCKS = 40;         // clusters farther than this from the camera are never pooled
export const MIN_CLUSTER = 3;           // a face-connected same-type component needs >= 3 blocks (a member with >= 2 glow neighbours)
export const SPLIT_ABOVE = 48;          // components bigger than this split into 4x4x4 world-aligned cells (centroid stays in the glow)
export const SPLIT_CELL = 4;
export const BLOCKS = Object.freeze({ EMBER: "EMBER", DEEPSTONE: "DEEPSTONE", CRYSTAL: "CRYSTAL" });

// ---------------------------------------------------------------- clusters
// blocks: [{x,y,z,block}] in WORLD integer coordinates (a registry fed from every chunk, so chunk edges are not edges).
// Neighbour metric: FACE adjacency (6-neighbourhood), SAME block type only. Returns clusters sorted by id.
export function findClusters(blocks) {
  const key = (x, y, z) => `${x},${y},${z}`;
  const byKey = new Map();
  for (const b of blocks) byKey.set(key(b.x, b.y, b.z), b);
  const seen = new Set();
  const out = [];
  const DIRS = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  const sorted = [...byKey.values()].sort((a, b) => a.x - b.x || a.y - b.y || a.z - b.z || (a.block < b.block ? -1 : a.block > b.block ? 1 : 0));
  for (const s of sorted) {
    const sk = key(s.x, s.y, s.z);
    if (seen.has(sk)) continue;
    const comp = [];
    const stack = [s];
    seen.add(sk);
    while (stack.length) {
      const c = stack.pop();
      comp.push(c);
      for (const d of DIRS) {
        const nk = key(c.x + d[0], c.y + d[1], c.z + d[2]);
        const n = byKey.get(nk);
        if (n && n.block === s.block && !seen.has(nk)) { seen.add(nk); stack.push(n); }
      }
    }
    if (comp.length < MIN_CLUSTER) continue;
    const parts = comp.length > SPLIT_ABOVE ? splitCells(comp) : [{ suffix: "", blocks: comp }];
    for (const p of parts) {
      if (p.blocks.length < MIN_CLUSTER) continue; // leftover slivers keep the emissive bucket only
      out.push(makeCluster(s.block, p.blocks, p.suffix));
    }
  }
  out.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  return out;
}

function splitCells(comp) {
  const cells = new Map();
  for (const b of comp) {
    const k = `${Math.floor(b.x / SPLIT_CELL)},${Math.floor(b.y / SPLIT_CELL)},${Math.floor(b.z / SPLIT_CELL)}`;
    if (!cells.has(k)) cells.set(k, []);
    cells.get(k).push(b);
  }
  return [...cells.entries()].map(([k, blocks]) => ({ suffix: `#${k}`, blocks }));
}

function makeCluster(block, blocks, suffix) {
  let mx = Infinity, my = Infinity, mz = Infinity, sx = 0, sy = 0, sz = 0;
  for (const b of blocks) {
    if (b.x < mx || (b.x === mx && (b.y < my || (b.y === my && b.z < mz)))) { mx = b.x; my = b.y; mz = b.z; }
    sx += b.x + 0.5; sy += b.y + 0.5; sz += b.z + 0.5;
  }
  const n = blocks.length;
  // id is stable across remesh while the lexicographically-lowest block (and, for splits, its cell) is unchanged.
  return { id: `${block}:${mx},${my},${mz}${suffix}`, block, n, pos: { x: sx / n, y: sy / n, z: sz / n } };
}

// ---------------------------------------------------------------- pool selection
const d2 = (p, c) => (p.x - c.x) ** 2 + (p.y - c.y) ** 2 + (p.z - c.z) ** 2;
const cmpId = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

// clusters: [{id,pos,block}], cam: {x,y,z}, K: pool cap, prevIds: ids that held lights last pool (may be stale/removed).
// Returns { ids (<= K, sorted by distance then id), added, removed }.
// Rules, in priority order:
//   R0 never more than K (and K<=0 -> none).
//   R1 only clusters within `range` of the camera are candidates.
//   R2 the NEAREST in-range cluster (ties: lowest id) ALWAYS holds a light — hysteresis may not hold it out.
//   R3 incumbents (prevIds still present and in range) keep their light unless a challenger is nearer than
//      the farthest incumbent by MORE than `hyst` blocks. This is what stops two near-equidistant clusters swapping lights
//      (and flicker phases) as the camera dithers at their boundary.
//   R4 empty slots fill nearest-first (ties: lowest id).
export function selectPool(clusters, cam, K, prevIds = [], opts = {}) {
  const hyst = opts.hyst ?? HYSTERESIS_BLOCKS;
  const range = opts.range ?? RANGE_BLOCKS;
  const prev = new Set(prevIds);
  if (!(K > 0)) return { ids: [], added: [], removed: [...prev].sort(cmpId) };
  const cand = [];
  for (const c of clusters) {
    const dist = Math.sqrt(d2(c.pos, cam));
    if (dist <= range) cand.push({ id: c.id, d: dist, inc: prev.has(c.id) });
  }
  cand.sort((a, b) => a.d - b.d || cmpId(a.id, b.id));
  const members = [];
  // R3 seed: incumbents, nearest first, trimmed to K.
  for (const c of cand) if (c.inc && members.length < K) members.push(c);
  // R2: the nearest candidate is forced in.
  if (cand.length && !members.includes(cand[0])) {
    if (members.length >= K) members.pop(); // drop the farthest incumbent
    members.push(cand[0]);
    members.sort((a, b) => a.d - b.d || cmpId(a.id, b.id));
  }
  // R4: fill empty slots nearest-first.
  for (const c of cand) {
    if (members.length >= K) break;
    if (!members.includes(c)) { members.push(c); }
  }
  members.sort((a, b) => a.d - b.d || cmpId(a.id, b.id));
  // R3: displace the farthest only when a challenger is nearer by more than hyst.
  for (const c of cand) {
    if (members.includes(c)) continue;
    const far = members[members.length - 1];
    if (members.length >= K && far.d - c.d > hyst) {
      members.pop();
      members.push(c);
      members.sort((a, b) => a.d - b.d || cmpId(a.id, b.id));
    } else if (c.d >= far.d) break; // cand is sorted: nothing later can beat the farthest member
  }
  const ids = members.map((m) => m.id);
  const now = new Set(ids);
  return {
    ids,
    added: ids.filter((i) => !prev.has(i)).sort(cmpId),
    removed: [...prev].filter((i) => !now.has(i)).sort(cmpId),
  };
}

// Total-light accounting (falsifier (d)'s runtime half): the pool may use only what the other standing
// point/spot lights leave under the cap. standingOther = count of non-pool PointLight+SpotLight in the main scene
// (lamp spot [counted even at intensity 0], telling-door lamp, bore lamp, one per husk, one per muffin halo).
export function derateK(K, standingOther, cap = DYNAMIC_LIGHT_CAP) {
  return Math.max(0, Math.min(K, cap - Math.max(0, standingOther)));
}

// ---------------------------------------------------------------- intensity (the flicker ride)
// Phase per cluster so a field of embers does not pulse in unison: a stable hash of the id, in ticks [0, cycle).
export function phaseTicks(id, cycle = flickerCycleTicks(false)) {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) { h ^= id.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0) % (cycle * 1000) / 1000; // sub-tick resolution
}

// EMBER rides flickerCycleTicks: one cycle = BURST ticks of pulse then STOP ticks of calm hold (the shipped beat),
// mapped to a gentle swell: intensity = base * (CALM + SWELL * pulse), pulse = half-sine over the burst, 0 over the stop.
export const EMBER_CALM = 0.80, EMBER_SWELL = 0.40;
export function emberIntensity(tick, phase, base = 1) {
  const cyc = flickerCycleTicks(false);
  const x = (((tick + phase) % cyc) + cyc) % cyc; // [0, cyc)
  const pulse = x < FLICKER_BURST_TICKS ? Math.sin(Math.PI * (x / FLICKER_BURST_TICKS)) : 0;
  return base * (EMBER_CALM + EMBER_SWELL * pulse);
}
// CRYSTAL / DEEPSTONE burn steady: tick and phase are accepted and ignored.
export function glowIntensity(block, tick, phase, base = 1) {
  return block === BLOCKS.EMBER ? emberIntensity(tick, phase, base) : base;
}

// ================================================================ pin runner
let passed = 0, total = 0;
const failures = [];
function pin(name, cond, detail = "") {
  total++;
  if (cond) passed++; else failures.push(`${name}${detail ? " — " + detail : ""}`);
}

function rng(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
function synth(n, seed, extent = 400) {
  const r = rng(seed);
  const kinds = [BLOCKS.EMBER, BLOCKS.CRYSTAL, BLOCKS.DEEPSTONE];
  return Array.from({ length: n }, (_, i) => ({ id: `${kinds[i % 3]}:${i}`, block: kinds[i % 3], n: 3, pos: { x: r() * extent, y: r() * 30, z: r() * extent } }));
}
const camAt = (r, extent = 400) => ({ x: r() * extent, y: 10 + r() * 20, z: r() * extent });

export function runPins() {
  passed = 0; total = 0; failures.length = 0;

  // (a) pool size never exceeds K under a synthetic 200-cluster field — many cameras, many K, stateful sequences.
  {
    const field = synth(200, 7);
    const r = rng(11);
    for (const K of [0, 1, 2, 4, 6]) {
      let prev = [], worst = 0, dup = false;
      for (let i = 0; i < 300; i++) {
        const cam = camAt(r);
        const res = selectPool(field, cam, K, prev, { range: 1e9 });
        worst = Math.max(worst, res.ids.length);
        if (new Set(res.ids).size !== res.ids.length) dup = true;
        prev = res.ids;
      }
      pin(`(a) 200 clusters, K=${K}: pool <= K over 300 pools`, worst <= K, `worst=${worst}`);
      pin(`(a) 200 clusters, K=${K}: no duplicate holders`, !dup);
    }
    const full = selectPool(field, { x: 200, y: 15, z: 200 }, 4, [], { range: 1e9 });
    pin("(a) 200 clusters in range: pool is FULL at K=4 (cap respected and used)", full.ids.length === 4);
    const empty = selectPool([], { x: 0, y: 0, z: 0 }, 4, ["gone:1"]);
    pin("(a) empty field -> empty pool; stale incumbent is removed", empty.ids.length === 0 && empty.removed.join() === "gone:1");
  }

  // (b) the nearest cluster to a synthetic camera ALWAYS holds a light — stateful, with hysteresis active.
  {
    const field = synth(200, 3);
    const r = rng(5);
    let prev = [], miss = 0, checked = 0;
    for (let i = 0; i < 1000; i++) {
      // a walking camera: small steps, so incumbents are sticky and hysteresis is genuinely exercised
      const cam = i === 0 ? camAt(r) : { x: prev.cam.x + (r() - 0.5) * 3, y: 15, z: prev.cam.z + (r() - 0.5) * 3 };
      const res = selectPool(field, cam, 4, prev.ids || [], { range: 1e9 });
      let best = null, bd = Infinity;
      for (const c of field) { const dd = d2(c.pos, cam); if (dd < bd || (dd === bd && c.id < best.id)) { bd = dd; best = c; } }
      checked++;
      if (!res.ids.includes(best.id)) miss++;
      prev = { ids: res.ids, cam };
    }
    pin(`(b) nearest cluster holds a light on all ${checked} walking-camera pools`, miss === 0, `misses=${miss}`);
    // exact-tie: two clusters equidistant — lowest id must be admitted when K=1
    const tie = selectPool([{ id: "b", pos: { x: 1, y: 0, z: 0 }, block: "EMBER" }, { id: "a", pos: { x: -1, y: 0, z: 0 }, block: "EMBER" }], { x: 0, y: 0, z: 0 }, 1, []);
    pin("(b) exact distance tie -> lowest id wins (deterministic)", tie.ids.join() === "a");
    // nearest outside range is not pooled (range is part of the contract)
    const far = selectPool([{ id: "far", pos: { x: 100, y: 0, z: 0 }, block: "EMBER" }], { x: 0, y: 0, z: 0 }, 4, [], { range: 40 });
    pin("(b) a cluster beyond RANGE is not pooled (nearest-holds applies to in-range clusters)", far.ids.length === 0);
    // forced admission: nearest displaces a full pool even when hysteresis would hold it out
    const cl = [0, 1, 2, 3, 4].map((i) => ({ id: `c${i}`, pos: { x: 10 + i * 0.1, y: 0, z: 0 }, block: "CRYSTAL" }));
    const cam = { x: 0, y: 0, z: 0 };
    const held = selectPool(cl.slice(1), cam, 4, [], {}).ids;      // c1..c4 hold
    const nxt = selectPool(cl, cam, 4, held, { hyst: 5 });          // c0 is nearest by only 0.1 (< hyst)
    pin("(b) nearest is force-admitted even when nearer by less than the hysteresis margin", nxt.ids.includes("c0") && nxt.ids.length === 4);
  }

  // hysteresis: a camera dithering across the equidistance of two clusters must not swap the light (K=1, forced rule aside)
  {
    // 3 clusters, K=2: A and B hold; C hovers at ~equal distance to B. Dithering must not cause swaps.
    const A = { id: "A", pos: { x: 0, y: 0, z: 0 }, block: "EMBER" };
    const B = { id: "B", pos: { x: 10, y: 0, z: 0 }, block: "EMBER" };
    const C = { id: "C", pos: { x: 10, y: 0, z: 0.4 }, block: "EMBER" };
    let prev = selectPool([A, B, C], { x: -2, y: 0, z: 0 }, 2, []).ids, swaps = 0;
    for (let i = 0; i < 200; i++) {
      const cam = { x: 5 + Math.sin(i) * 0.3, y: 0, z: 0.2 * Math.cos(i * 1.7) };
      const res = selectPool([A, B, C], cam, 2, prev);
      swaps += res.added.length;
      prev = res.ids;
    }
    pin("(hyst) 200 dithering pools at a near-tie boundary -> 0 light swaps", swaps === 0, `swaps=${swaps}`);
    // and a challenger clearly nearer (> hyst) DOES displace
    const R = { id: "R", pos: { x: 100, y: 0, z: 0 }, block: "EMBER" };
    const S = { id: "S", pos: { x: 101, y: 0, z: 0 }, block: "EMBER" };
    const T = { id: "T", pos: { x: 1, y: 0, z: 0 }, block: "EMBER" };
    const p1 = selectPool([R, S], { x: 99, y: 0, z: 0 }, 2, [], { range: 1e9 }).ids;
    const p2 = selectPool([R, S, T], { x: 0, y: 0, z: 0 }, 2, p1, { range: 1e9 }).ids;
    pin("(hyst) a clearly-nearer challenger displaces the farthest incumbent", p2.includes("T") && p2.length === 2);
  }

  // (c) selection-half of the flicker: ember intensity non-constant over one cycle, crystal constant.
  {
    const cyc = flickerCycleTicks(false);
    const samples = (fn) => Array.from({ length: cyc * 20 }, (_, i) => fn(i / 20));
    const e = samples((t) => glowIntensity("EMBER", t, 2.3, 1));
    const c = samples((t) => glowIntensity("CRYSTAL", t, 2.3, 1));
    const dpt = samples((t) => glowIntensity("DEEPSTONE", t, 5.1, 1));
    pin("(c) ember intensity is NON-constant over one flicker cycle", Math.max(...e) - Math.min(...e) > 0.3, `span=${(Math.max(...e) - Math.min(...e)).toFixed(3)}`);
    pin("(c) crystal intensity is CONSTANT over one flicker cycle", Math.max(...c) === Math.min(...c));
    pin("(c) deepstone intensity is CONSTANT over one flicker cycle", Math.max(...dpt) === Math.min(...dpt));
    pin("(c) ember never goes dark (min >= CALM*base) and never exceeds CALM+SWELL", Math.min(...e) >= EMBER_CALM - 1e-9 && Math.max(...e) <= EMBER_CALM + EMBER_SWELL + 1e-9);
    pin("(c) ember is periodic at flickerCycleTicks (value repeats after one cycle)", Math.abs(emberIntensity(0.7, 1.1) - emberIntensity(0.7 + cyc, 1.1)) < 1e-12);
    pin("(c) ember beat shape: swell during the BURST ticks, calm hold through the STOP ticks",
      emberIntensity(1.5, 0) > emberIntensity(4, 0) && emberIntensity(4, 0) === EMBER_CALM && emberIntensity(8.9, 0) === EMBER_CALM);
    // per-cluster phase: a field of embers is not in unison
    const ph = new Set(Array.from({ length: 50 }, (_, i) => phaseTicks(`EMBER:${i},0,0`).toFixed(2)));
    pin("(c) per-cluster phases differ across a field (not in unison)", ph.size > 25, `distinct=${ph.size}/50`);
    pin("(c) phase is stable for an id and lies in [0, cycle)", phaseTicks("EMBER:1,2,3") === phaseTicks("EMBER:1,2,3") && phaseTicks("EMBER:1,2,3") >= 0 && phaseTicks("EMBER:1,2,3") < cyc);
  }

  // cluster definition
  {
    const line = (n, block = "EMBER", x0 = 0) => Array.from({ length: n }, (_, i) => ({ x: x0 + i, y: 5, z: 5, block }));
    pin("(cluster) a lone block is not a cluster", findClusters(line(1)).length === 0);
    pin("(cluster) a face-adjacent PAIR is not a cluster (no member has 2 glow neighbours)", findClusters(line(2)).length === 0);
    pin("(cluster) three in a row is a cluster (the middle has 2 glow neighbours)", findClusters(line(3)).length === 1);
    pin("(cluster) diagonal neighbours do not join (face adjacency only)", findClusters([{ x: 0, y: 0, z: 0, block: "EMBER" }, { x: 1, y: 1, z: 0, block: "EMBER" }, { x: 2, y: 2, z: 0, block: "EMBER" }]).length === 0);
    pin("(cluster) mixed types do not join: 2 ember + 2 crystal adjacent -> none", findClusters([...line(2, "EMBER"), ...line(2, "CRYSTAL", 2)]).length === 0);
    const k = findClusters(line(4));
    pin("(cluster) centroid is the mean of block CENTRES", Math.abs(k[0].pos.x - 2) < 1e-12 && k[0].pos.y === 5.5 && k[0].pos.z === 5.5, JSON.stringify(k[0] && k[0].pos));
    // connectivity needs every direction: U-shapes whose far arm is only reachable by walking in a NEGATIVE axis direction
    const U = (map) => [[0,0],[1,0],[2,0],[2,1],[2,2],[1,2],[0,2]].map(([a, b]) => map(a, b));
    for (const [nm, map] of [["-x", (a, b) => ({ x: a, y: b, z: 0, block: "EMBER" })], ["-y", (a, b) => ({ x: 0, y: a, z: b, block: "EMBER" })], ["-z", (a, b) => ({ x: b, y: 0, z: a, block: "EMBER" })]]) {
      const cu = findClusters(U(map));
      pin(`(cluster) a U-shape needing ${nm} traversal is ONE cluster of 7`, cu.length === 1 && cu[0].n === 7, `clusters=${cu.length}`);
    }
    // chunk-boundary: a cluster straddling x=15|16 is ONE cluster from a world-coordinate registry
    const straddle = line(4, "CRYSTAL", 14); // x = 14,15,16,17 across a CHUNK=16 boundary
    const c2 = findClusters(straddle);
    pin("(cluster) a cluster straddling a chunk edge is one cluster (world-coordinate registry)", c2.length === 1 && c2[0].n === 4);
    pin("(cluster) per-chunk halves alone would NOT be clusters (why the registry is cross-chunk)", findClusters(straddle.filter((b) => b.x < 16)).length === 0 && findClusters(straddle.filter((b) => b.x >= 16)).length === 0);
    // id stability under remesh (input order must not matter) and under an unrelated far block
    const shuffled = [...straddle].reverse();
    pin("(cluster) id is independent of input order", findClusters(shuffled)[0].id === c2[0].id);
    pin("(cluster) id survives adding a block at the NON-minimal end", findClusters([...straddle, { x: 18, y: 5, z: 5, block: "CRYSTAL" }])[0].id === c2[0].id);
    // split of a huge field
    const slab = []; for (let x = 0; x < 8; x++) for (let y = 0; y < 8; y++) for (let z = 0; z < 2; z++) slab.push({ x, y, z, block: "EMBER" });
    const sp = findClusters(slab);
    pin("(cluster) a 128-block slab splits into 4x4x4-cell clusters (each centroid sits inside the glow)", sp.length === 4 && sp.every((c) => c.n === 32), `n=${sp.length}`);
    pin("(cluster) output is sorted and deterministic", JSON.stringify(findClusters(slab)) === JSON.stringify(findClusters([...slab].reverse())));
  }

  // total-light accounting
  {
    pin("(acct) derateK: nothing else standing -> K unchanged", derateK(4, 0) === 4);
    pin("(acct) derateK: pool + standing never exceeds 9 for any standing count", [...Array(15).keys()].every((s) => derateK(4, s) + s <= 9 || derateK(4, s) === 0));
    pin("(acct) derateK: 6 others -> pool 3; 9+ others -> pool 0 (never negative)", derateK(4, 6) === 3 && derateK(4, 9) === 0 && derateK(4, 20) === 0);
  }

  // mirror check against the real world.js (informational: counted only if world.js loads)
  return { passed, total, failures: [...failures] };
}

// run when executed directly
import { fileURLToPath } from "node:url";
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const res = runPins();
  let mirror = "SKIP (world.js did not load; not counted)";
  try {
    const home = process.env.HOME;
    const w = await import(`${home}/src/nova-fox/builds/demo300/world.js`);
    total++;
    const ok = w.flickerCycleTicks(false) === flickerCycleTicks(false) && w.FLICKER_BURST_TICKS === FLICKER_BURST_TICKS && w.FLICKER_STOP_TICKS === FLICKER_STOP_TICKS;
    if (ok) { passed++; mirror = "PASS (counted)"; } else { failures.push("mirror: world.js flicker constants differ"); mirror = "FAIL (counted)"; }
    res.passed = passed; res.total = total; res.failures = [...failures];
  } catch (e) { mirror = `SKIP (${String(e.message).slice(0, 80)}; not counted)`; }
  for (const f of res.failures) console.log("FAIL", f);
  console.log(`world.js mirror pin: ${mirror}`);
  console.log(`pins ${res.passed}/${res.total}`);
  process.exit(res.passed === res.total ? 0 : 1);
}
