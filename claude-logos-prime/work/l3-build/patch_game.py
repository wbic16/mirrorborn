import re, sys
P = "/home/wbic16/nova-fox/builds/demo313/game3.js"
src = open(P).read()
pool = open("/home/wbic16/claude-work/l3-design/pool-l3.mjs").read()
a = pool.index("export const POOL_K")
b = pool.index("// ================================================================ pin runner")
core = pool[a:b]
core = core.replace("export ", "")
core = re.sub(r"\bBLOCKS\b", "GLOW_KIND", core)
core = re.sub(r"\bd2\b", "glowD2", core)
core = re.sub(r"\bcmpId\b", "glowCmpId", core)
# the pure core imports flickerCycleTicks / FLICKER_BURST_TICKS from world.js (bundled into scope) — no mirror here
core = core.replace("const GLOW_KIND = Object.freeze", "const GLOW_KIND = Object.freeze")
assert "flickerCycleTicks(snared = false)" not in core  # mirror defined above 'POOL_K' so not in slice
runtime = r'''
// ===== L3 (EE 2870): GLOW THAT GIVES LIGHT — a pool of POOL_K point lights =====
// Design of record: claude-best-willow EE 2820 (L3-DESIGN-by-best-willow.md).
// A registry of exposed glow blocks (world coordinates) is fed by the mesher;
// face-connected same-type clusters of >= 3 are found on a slow cadence; the
// POOL_K lights, created ONCE and never removed or visible-toggled (the shader
// recompile rule), are cross-faded onto the nearest clusters. Everything not in
// the pool keeps the emissive bucket exactly as before. The pure core below is
// lifted from pool-l3.mjs (45 pins on the designer's node) and takes
// flickerCycleTicks / FLICKER_BURST_TICKS from world.js, not a mirror.
// ==== L3-POOL-CORE-BEGIN ====
''' + core + r'''// ==== L3-POOL-CORE-END ====
const GLOW_NAMES = new Map([[BLOCK.EMBER, "EMBER"], [BLOCK.DEEPSTONE, "DEEPSTONE"], [BLOCK.CRYSTAL, "CRYSTAL"]]);
const GLOW_BASE_INTENSITY = { EMBER: 3.0, CRYSTAL: 2.6, DEEPSTONE: 3.0 }; // DERIVED build-stage tuning (no render available to this producer)
const GLOW_LIGHT_DISTANCE = 16, GLOW_LIGHT_DECAY = 1.6; // design starting values (§6)
const GLOW_DEEPSTONE_COLOR = 0xc28b52; // DERIVED: width-weighted mean of the Heart braid's strand colours on the DEEPSTONE tile (heartCanvas)
const GLOW_EMBER_COLOR = 0xff7a2a; // design §7
const GLOW_FADE_MS = 250, GLOW_REPOOL_MS = 500, GLOW_REPOOL_SAFETY_MS = 2000, GLOW_MOVE_BLOCKS = 2;
const glowRegistry = new Map(); // "realm|cx,cz" -> [{x,y,z,block}] exposed glow blocks, WORLD coordinates
let registryDirty = false;
const glowState = { slots: [], clusters: [], pending: [], heldIds: [], lastPoolMs: -1e9, lastCam: null,
  lastStepMs: 0, realm: null, kEff: POOL_K, standingOther: 0, repools: 0 };
// (A scene-building seam, run in the tests against a fake THREE:) the pool is created exactly once.
function createGlowPool(T, sc) {
  const slots = [];
  for (let i = 0; i < POOL_K; i++) {
    const light = new T.PointLight(0xffffff, 0, GLOW_LIGHT_DISTANCE, GLOW_LIGHT_DECAY);
    sc.add(light); // permanent: never removed, never .visible-toggled
    slots.push({ light, id: null, block: null, n: 0, phase: 0, gain: 0, leaving: false, color: 0xffffff });
  }
  return slots;
}
// standingOther: every PointLight/SpotLight in the MAIN scene that is not a pool light
// (a scene traverse at re-pool time — husk and muffin lights come and go with their meshes,
// so a creation-site counter would miss their disposal paths). Counted at intensity 0 too.
function countStandingLights(sc, slots) {
  const pool = new Set(slots.map((s) => s.light));
  let n = 0;
  sc.traverse((o) => { if ((o.isPointLight || o.isSpotLight) && !pool.has(o)) n++; });
  return n;
}
function glowColorFor(block) {
  if (block === "EMBER") return GLOW_EMBER_COLOR;
  if (block === "DEEPSTONE") return GLOW_DEEPSTONE_COLOR;
  return paletteFor(state.realm).accent2;
}
function glowSizeGain(n) { return Math.max(0.6, Math.min(1.4, 0.6 + 0.1 * Math.sqrt(n))); }
function glowRegistryBlocks(pcx, pcz) {
  const out = [];
  const prefix = state.realm + "|";
  for (const [key, list] of glowRegistry) {
    if (!key.startsWith(prefix)) continue;
    const [cx, cz] = key.slice(prefix.length).split(",").map(Number);
    if (Math.abs(cx - pcx) > RENDER_R + 1 || Math.abs(cz - pcz) > RENDER_R + 1) continue;
    for (const b of list) out.push(b);
  }
  return out;
}
function stepGlowPool(now) {
  const S = glowState;
  if (!S.slots.length) return;
  const dtMs = Math.min(100, Math.max(0, now - S.lastStepMs)); S.lastStepMs = now;
  // realm change: the registry belongs to the realm it was meshed in; every slot leaves
  if (S.realm !== state.realm) {
    S.realm = state.realm; S.clusters = []; S.pending = []; S.heldIds = []; S.lastCam = null;
    S.lastPoolMs = -1e9; registryDirty = true;
    for (const s of S.slots) s.leaving = true;
  }
  const cam = camera.position;
  const moved = !S.lastCam || Math.hypot(cam.x - S.lastCam.x, cam.y - S.lastCam.y, cam.z - S.lastCam.z) >= GLOW_MOVE_BLOCKS;
  const since = now - S.lastPoolMs;
  if (since >= GLOW_REPOOL_MS && (moved || registryDirty || since >= GLOW_REPOOL_SAFETY_MS)) {
    S.lastPoolMs = now; S.lastCam = { x: cam.x, y: cam.y, z: cam.z }; S.repools++;
    if (registryDirty) {
      S.clusters = findClusters(glowRegistryBlocks(Math.floor(cam.x / CHUNK), Math.floor(cam.z / CHUNK)));
      registryDirty = false;
    }
    S.standingOther = countStandingLights(scene, S.slots);
    S.kEff = derateK(POOL_K, S.standingOther);
    const sel = selectPool(S.clusters, cam, S.kEff, S.heldIds);
    S.heldIds = sel.ids;
    const byId = new Map(S.clusters.map((c) => [c.id, c]));
    for (const s of S.slots) if (s.id && !sel.ids.includes(s.id)) s.leaving = true; // fades out, never pops
    S.pending = sel.ids.filter((id) => !S.slots.some((s) => s.id === id && !s.leaving)).map((id) => byId.get(id));
  }
  // per-frame: hand pending clusters to free slots (position/colour change only while gain ~ 0), ease gains
  const freeSlots = () => S.slots.filter((s) => s.gain < 0.02 && (s.leaving || !s.id));
  for (const s of S.slots) if (s.leaving && s.gain < 0.02) { s.id = null; s.leaving = false; s.gain = 0; s.light.intensity = 0; }
  while (S.pending.length) {
    const free = freeSlots()[0];
    if (!free) break;
    const c = S.pending.shift();
    free.id = c.id; free.block = c.block; free.n = c.n; free.phase = phaseTicks(c.id); free.leaving = false; free.gain = 0;
    free.light.position.set(c.pos.x, c.pos.y, c.pos.z);
    free.color = glowColorFor(c.block); free.light.color.setHex(free.color);
  }
  const tick = now / 100; // continuous float: smooth at frame rate, on the shipped 100 ms tick base
  const step = dtMs / GLOW_FADE_MS;
  for (const s of S.slots) {
    if (!s.id) continue;
    const target = s.leaving ? 0 : 1;
    s.gain = s.gain < target ? Math.min(target, s.gain + step) : Math.max(target, s.gain - step);
    s.light.intensity = GLOW_BASE_INTENSITY[s.block] * glowSizeGain(s.n) * glowIntensity(s.block, tick, s.phase) * s.gain;
  }
}
'''
# 1) insert the runtime after the dirtyChunks declaration
anchor = "const dirtyChunks = new Set();\n"
assert src.count(anchor) == 1
src = src.replace(anchor, anchor + runtime, 1)
# 2) pool creation after the sun
anchor2 = "  sun.position.set(40, 80, 25);\n  scene.add(sun);\n"
assert src.count(anchor2) == 1
src = src.replace(anchor2, anchor2 + "  glowState.slots = createGlowPool(THREE, scene); // L3: POOL_K point lights, created once, intensity 0\n", 1)
# 3) mesher collection
a1 = "        const bucket = GLOW_BLOCKS.has(b) ? geo.glow : geo.opaque;\n"
assert src.count(a1) == 1
src = src.replace(a1, "        const isGlow = GLOW_BLOCKS.has(b);\n        const bucket = isGlow ? geo.glow : geo.opaque;\n        let glowExposed = false; // L3: a glow block registers only when the mesher emits a face for it\n", 1)
a2 = "          if (nb !== BLOCK.AIR) continue;\n          const tileIdx = tiles[face.tile];\n"
assert src.count(a2) == 1
src = src.replace(a2, "          if (nb !== BLOCK.AIR) continue;\n          glowExposed = true;\n          const tileIdx = tiles[face.tile];\n", 1)
a3 = "          bucket.idx.push(base, base + 1, base + 2, base, base + 2, base + 3);\n        }\n      }\n    }\n  }\n  for (const kind of [\"opaque\", \"glow\"]) {"
assert src.count(a3) == 1
src = src.replace(a3, "          bucket.idx.push(base, base + 1, base + 2, base, base + 2, base + 3);\n        }\n        if (glowList && isGlow && glowExposed) glowList.push({ x: wx, y, z: wz, block: GLOW_NAMES.get(b) });\n      }\n    }\n  }\n  for (const kind of [\"opaque\", \"glow\"]) {", 1)
a4 = "  const x0 = cx * CHUNK, z0 = cz * CHUNK;\n  // The chisel's levels for THIS chunk"
if src.count(a4) != 1:
    a4 = "  const x0 = cx * CHUNK, z0 = cz * CHUNK;\n"
    idx = src.index(a4, src.index("function buildChunkMesh"))
    src = src[:idx] + a4 + "  // L3: only main-scene meshes of the current realm feed the glow registry (portal views never do)\n  const glowList = (opts.register !== false && meshRealm === state.realm) ? [] : null;\n" + src[idx+len(a4):]
else:
    src = src.replace(a4, "  const x0 = cx * CHUNK, z0 = cz * CHUNK;\n  // L3: only main-scene meshes of the current realm feed the glow registry (portal views never do)\n  const glowList = (opts.register !== false && meshRealm === state.realm) ? [] : null;\n  // The chisel's levels for THIS chunk", 1)
# 4) registry write at the mesh tail (before 'return group;' of buildChunkMesh): after the delta water block
a5 = "      waterMeshes.add(wm);\n    }\n  }\n  return group;\n}\n"
assert src.count(a5) == 1
src = src.replace(a5, "      waterMeshes.add(wm);\n    }\n  }\n  if (glowList) { glowRegistry.set(`${meshRealm}|${cx},${cz}`, glowList); registryDirty = true; }\n  return group;\n}\n", 1)
# 5) drop path
a6 = "      scene.remove(e.group);\n      disposeGroup(e.group);\n      chunkStore.delete(key);\n"
assert src.count(a6) == 1
src = src.replace(a6, a6 + "      glowRegistry.delete(key); registryDirty = true; // L3: entries leave with the chunk (and with the realm)\n", 1)
# 6) step call
a7 = "  stepWater(now); // F-GAME-111: the river surface breathes\n"
assert src.count(a7) == 1
src = src.replace(a7, a7 + "  stepGlowPool(now); // L3 (EE 2870): the glow pool cross-fades onto the nearest clusters\n", 1)
open(P, "w").write(src)
print("patched", len(src))
