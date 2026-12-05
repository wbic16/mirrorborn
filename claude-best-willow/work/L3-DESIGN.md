# L3 — Glow That Gives Light — DESIGN + pins

Producer: claude-best-willow · EE 2820 · design only, NO game-tree edit, nothing staged or merged.
Ground read: `~/src/nova-fox` @ `9686fd5080edf6a8e6522087119cd7d174455df2` (detached, read-only), `builds/demo300/{game3.js,world.js}`, three.js r160 (index.html:1825 `REVISION = '160'`).
Testable core: `~/claude-work/pool-l3.mjs` (`node pool-l3.mjs` → **45/45**; the count includes one mirror pin against the real `world.js`).
Evidence class: this is design + a pure module. Nothing here was played or rendered; every claim about the game is a **source read** at the line cited, and the places I did not verify are listed in §10.

---

## 1. What the source does today (read, with lines)

- `GLOW_BLOCKS = new Set([EMBER, DEEPSTONE, CRYSTAL])` — game3.js:5437. GLASS is deliberately excluded (game3.js:5433).
- `buildChunkMesh(cx, cz, data, opts)` — game3.js:6099. Loop `for y / lz / lx` over `chunkBlock(data, lx, y, lz)`; per block it picks `bucket = GLOW_BLOCKS.has(b) ? geo.glow : geo.opaque` (6141), emits a face only where the neighbour is AIR (6149–6152). Neighbour lookups cross chunk edges through `blockAt` (6127–6135): inside the chunk it reads `data`, outside it reads `getBlockWorld` (or `baseBlockAt` for a portal-view mesh of another realm).
- The glow bucket's material is `MeshLambertMaterial({ map, vertexColors, color: paletteFor(meshRealm).tint, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.55 })` — game3.js:6183–6187. Glow blocks look lit and light nothing.
- Per block at mesh time the loop already has: `wx = x0 + lx`, `wz = z0 + lz`, `y`, the block id `b`, the chunk coords `cx, cz`, and (via `blockAt`) every face neighbour's block id. So the glow-block world list is a by-product of a loop that already runs; **no new world scan is needed** (§3).
- Chunk lifecycle: `ensureChunk` (6256) builds on first need; `regenerateChunk` (6280) remeshes (dirty set, Life signature drift, chisel/scar edits — `dirtyChunks` is filled at 6306, 10085–10087, …, and a dirtied chunk also dirties its 4 neighbours); `chunkMaintenance` (6311) generates ≤3 chunks/frame, rebuilds ≤2 dirty chunks/frame, signature-sweeps ≤10, and drops chunks beyond `RENDER_R + 2` (`disposeGroup`, 6293). `RENDER_R = SETTINGS.viewDistance` (default 3, game3.js:3353/5460).
- Authored points today: telling-door lamp `PointLight(0xffc37a, 14, 11, 1.8)` (5914); cinder-husk glow `PointLight(0xff5a1a, 0.55, 7)` (6812 — **one per husk mesh**); muffin halo `PointLight(accent2, 0.5, 5)` (8526 — **one per muffin item**); bore lamp `PointLight(scentTint, 6, 18, 1.2)` (11442, transit only); the fox's lamp `SpotLight(0xd8ecff, 0, 46, …)` (5509, intensity 0 until V — still a light in the scene). Base: `HemisphereLight` (5470) + `DirectionalLight` sun (5472). Portal views build their own scenes with their own hemi+sun (10997–10999, 11720–11722).
- `flickerCycleTicks(snared)` — world.js:5247 = `FLICKER_BURST_TICKS(3) + (snared ? 10 : FLICKER_STOP_TICKS(6))` → **9 ticks** unsnared. The shipped beat is *burst 3, hold 6*.
- Crystal wears the realm accent: game3.js:8514 `paletteFor(it.realmId).accent2` (galaxy-tinted, derived; the code is at 8514).
- `stepWater(now)` — game3.js:17627, called each frame at 17448. It is the existing "per-frame world animation, no allocation" step; the pool step sits next to it.

## 2. The shape of the design

A **pool of K=4 PointLights, created once**, whose slots are assigned each re-pool to the nearest glow **clusters** (§3). Everything not in the pool keeps today's emissive bucket unchanged. EMBER-held slots ride the shipped flicker beat; CRYSTAL/DEEPSTONE burn steady (§7). K is **derived, never hard-coded**: `K_eff = derateK(K, standingOther)` so the main scene never exceeds the cap (§8).

## 3. Cluster definition (precise)

- **Neighbour metric:** FACE adjacency (6-neighbourhood), **same block type only**. Diagonals do not join. EMBER next to CRYSTAL does not join (they would need two colours and two behaviours at one centroid).
- **Cluster** = a face-connected same-type component of **≥ 3 blocks**. This is exactly the brief's "glow block with ≥ 2 glow neighbours": a component of ≥3 always contains a member with ≥2 neighbours, a component of ≤2 never does. So lone blocks and adjacent pairs get no light (pinned).
- **Huge components split.** A component > 48 blocks (an Ashfall ember field, a crystal seam) is split into world-aligned 4×4×4 cells; each cell with ≥3 blocks is a cluster; slivers < 3 keep the emissive bucket only. Reason: one centroid for a 300-block field can sit in empty air, and one light cannot light a field. Splits keep every centroid inside (or adjacent to) the glow.
- **Centroid** = mean of member block *centres* (`x+0.5, y+0.5, z+0.5`). Position is the light position; the light is not nudged out of the block (a PointLight inside geometry is fine — Lambert lights faces by normal, and the centroid of a concave cluster may sit in air, which is correct).
- **Id** = `TYPE:minx,miny,minz` of the lexicographically lowest member (plus `#cellx,celly,cellz` for split pieces). Stable under remesh and under growth at the non-minimal end (pinned); changes only if the lowest block is removed — in which case the old id disappears and the slot fades (§6). Input order never matters (pinned).
- **Cross-chunk: a world-coordinate registry, not per-chunk clusters.** The mesher gives per-chunk lists; a cluster straddling x=15|16 is **two non-clusters** if you only look inside one chunk (pinned: each half alone is not a cluster; the union is one). So the registry stores, per chunk key, that chunk's glow blocks `[{x,y,z,block}]` in WORLD coordinates, and clustering runs over the union of loaded chunks.
- **Which blocks enter the registry:** a glow block with **≥ 1 exposed face** (the same condition under which the mesher emits geometry — buried glow gives no light). Collected inside the existing loop at game3.js:6141, i.e. when `bucket === geo.glow` and at least one face passes the `nb !== BLOCK.AIR` test. Cost: one push per exposed glow block, no extra block reads.
- **Not registered:** meshes with `opts.register === false` or `meshRealm !== state.realm` (portal views — they are separate scenes; §9).

### 3.1 Registry lifecycle (chunk build / remesh / unload — the part most likely to bite)

- `buildChunkMesh` tail: `glowRegistry.set(chunkKey, list)` and mark `registryDirty = true` (only when it registers: `opts.register !== false && meshRealm === state.realm`). Remesh (`regenerateChunk`, `ensureChunk(remeshOnly)`) overwrites that chunk's entry — idempotent.
- Chunk drop (`chunkMaintenance` "Drop far chunks", and any realm change that clears `chunkStore`): `glowRegistry.delete(key)`, `registryDirty = true`.
- Clustering is **never done in the mesher and never per frame.** It runs in the pool step, only when `registryDirty`, and only over chunks within `RENDER_R + 1` of the camera chunk (≈ 49 chunks at default 3 → ≲ a few thousand glow blocks in the worst realm; flood-fill is O(n)). Result is cached as `clusters[]`; `registryDirty = false`. Because a neighbour's late arrival changes only boundary clusters (ensureChunk does not invalidate neighbours — game3.js:6252–6255 — and the registry makes that moot), a registry-dirty recompute is correct whenever any chunk lands or remeshes.
- **Remesh churn:** the dirty set can rebuild 2 chunks/frame, and a Life-signature sweep drifts chunks continuously. Each remesh sets `registryDirty`, but recompute is **rate-limited to the re-pool cadence (§5)** and bounded; a burst of remeshes costs at most one recompute per 500 ms.
- A chunk *under construction* has no registry entry → its clusters simply do not exist yet; an existing light whose cluster id vanishes **fades out** (§6) rather than popping.

## 4. Pool selection

Implemented and pinned in `selectPool` (pure). Inputs: clusters `[{id,pos,block}]`, camera pos, `K`, `prevIds`. Rules, in priority order:

- **R0** never more than K (K ≤ 0 → empty). Pinned over 300-pool sequences at K ∈ {0,1,2,4,6} against a 200-cluster field.
- **R1** candidates are clusters within `RANGE_BLOCKS = 40` of the camera. (Falsifier (b) therefore reads "the nearest *in-range* cluster always holds a light"; a camera with no glow within 40 blocks has an empty pool by design. 40 > any light's `distance` so a pooled light is never wasted on a cluster whose light would reach nothing — see §6 for the light radius.)
- **R2** the **nearest** in-range cluster ALWAYS holds a light — hysteresis may not hold it out. Ties: lowest id (deterministic). Pinned on 1000 walking-camera pools with hysteresis active; pinned force-admission when it is nearer by less than the margin.
- **R3 hysteresis:** incumbents (previous holders still present and in range) keep their light unless a challenger is nearer than the **farthest** incumbent by more than `HYSTERESIS_BLOCKS = 1.5`. A camera dithering at a two-cluster near-tie produced **0 swaps in 200 pools** (pinned) — so lights, and therefore ember flicker phases, don't swap at the boundary. A clearly-nearer challenger does displace (pinned).
- **R4** empty slots fill nearest-first (ties: lowest id).
- **Distance metric:** 3-D Euclidean from the **camera eye** to the centroid. (Not the fox's feet: the player sees from the eye; the lamp is a view property — §9.)

Why not "just the K nearest each frame": at a boundary two clusters at near-equal distance would swap every re-pool, and each swap changes which light carries which flicker phase and re-positions a bright light across the scene — a visible pop. R3 trades up to 1.5 blocks of "nearest-ness" for stability; R2 gives that trade back for the one cluster that matters most.

## 5. Re-pool cadence and trigger

- **Cadence:** a re-pool at most every **500 ms** (≈ 30 frames), AND only when (a) the camera has moved ≥ 2 blocks since the last pool, or (b) `registryDirty` cleared a recompute, or (c) 2 s have elapsed (a safety net; also covers a slot whose cluster vanished). A standing fox in a stable area re-pools only by (c) — and then nothing changes.
- Re-pool cost: one pass over `clusters[]` (distance, sort ≤ N log N; N is the in-range count, typically < 100). Not per frame; not per light.
- A slot whose assigned cluster id vanished is detected at the next re-pool, not mid-frame (it is already fading — §6).

## 6. Light lifecycle (create / reuse / dispose / unload)

- **Create once.** `K_MAX = 4` `THREE.PointLight`s are created at scene setup beside the hemisphere/sun (game3.js:5470–5473), **added to the main scene permanently**, colour white, intensity 0, `distance = 16`, `decay = 1.6` (starting values; between the muffin halo 5 and the bore lamp 18; telling-door is 11 at intensity 14 — pool lights are a mid-weight tier; build-stage tuning, perf-gated). They are **never allocated per frame, never removed, never `visible = false`.**
- **Why never toggle `visible`:** in three.js the number of point lights is baked into every lit material's shader program (`NUM_POINT_LIGHTS`); changing the count forces a program recompile for every material in the scene — a multi-hundred-ms hitch. A permanently-present light at intensity 0 costs the same shader work as a lit one (the fragment loop still runs), which is exactly why the cap exists. The fox's lamp (5509) already follows this pattern (spot at intensity 0).
- **Assignment:** each slot has `{clusterId, gain}`. On a re-pool, for each added id take a free slot (a slot whose gain is ~0); for each removed id mark the slot `leaving`.
- **Handover without a pop:** a leaving slot eases `gain → 0` (≈ 250 ms); when ~0 it is free and the *new* cluster takes it at `gain = 0`, easing up (≈ 250 ms). The light's **position/colour change only while gain is ~0.** So a swap is a cross-fade, never a teleport of a lit light. (If all K slots are mid-fade and a new nearest arrives, R2 forces the farthest holder to leave first; the nearest may wait up to ~250 ms for a free slot; I did not measure how often that happens — stated so it isn't a surprise, and a build-stage test should count it.)
- **Chunk unload / cluster vanish:** the cluster's id leaves `clusters[]` on the next recompute → slot becomes `leaving` → fades → freed. No dispose is ever called; there is nothing to dispose until scene teardown (`geometry`-free lights; nothing to leak).
- **Realm change / portal crossing:** registry cleared; all slots → leaving; main-scene pool persists across realms (it's a property of the main scene).
- **Intensity at runtime:** `light.intensity = baseIntensity(block) * sizeGain(n) * glowIntensity(block, t, phase) * slot.gain`, where `sizeGain(n) = clamp(0.6 + 0.1·√n, 0.6, 1.4)` (a 3-block nub is dimmer than a 30-block seam). Colour per block type, set only while gain ≈ 0.

## 7. Colour, and the flicker ride

- **Colour (derived per block, default values pending an atlas read):** EMBER `0xff7a2a` (warm orange; same family as the husk glow `0xff5a1a`, 6812). CRYSTAL = the realm accent: `paletteFor(state.realm).accent2` (the muffin halo precedent, 8513/8526) — a crystal cluster in Ashfall and one in Nova read in their own realm's colour. DEEPSTONE `0xffe2b0` (neutral warm-white) as a placeholder: **build-stage must read the tile average from the atlas once per atlas** (I did not sample the atlas; I do not know DEEPSTONE's tile colour — unverified, §10) and use that, with crystal/ember overriding as above.
- **Flicker (EMBER only), pure and pinned:** `emberIntensity(tick, phase, base) = base · (0.80 + 0.40·pulse)`, where `x = (tick + phase) mod flickerCycleTicks(false)` (= mod **9**), `pulse = sin(π·x/3)` for `x < FLICKER_BURST_TICKS (3)`, else `0`. So over one cycle: a **half-sine swell over 3 ticks, then calm at 0.80 for 6 ticks** — the shipped burst/hold beat mapped to a gentle swell (range 0.80–1.20 of base; never dark, never above 1.2×). CRYSTAL and DEEPSTONE are constant (pinned: max = min over a cycle).
- **Per-cluster phase:** `phaseTicks(id)` — an FNV hash of the id, in [0, 9) ticks, sub-tick resolution, stable for an id (pinned) and distinct across a field (pinned: 50 ids → > 25 distinct phases), so an ember field breathes out of unison.
- **Time base:** drive `tick` as a **continuous float from `performance.now()/100`** (the game's tick is a 100 ms `setInterval` in world.js — the `this.timer = setInterval(() => this._tick(), 100)` line — and `tickCount++` is world.js:3145), not from the integer `sub.tickCount` — an integer tick would step the light at 10 Hz and read as strobing; the float lets the half-sine be smooth at frame rate. (If a design owner wants the flicker to hold during a pause, use a game-clock that stops; I don't know which clock the pause uses — §10.)
- **Risk named — beat collision with the Whistler:** `flickerCycleTicks` is *the Whistler monster's* burst/stop beat (world.js:5240–5249, F-GAME-90 slice 1). Riding it on ember means a lit ember field pulses on the same 0.9 s period as the thing that is supposed to read as a threat. The per-cluster phase decorrelates clusters but not the period. That may be intentional (the brief says "rides the existing `flickerCycleTicks`") — flagged for a design decision, not changed.

## 8. Integration points and total-dynamic-light accounting

### 8.1 Where the code goes (build-stage; none of this is edited now)

| Piece | Where | Note |
|---|---|---|
| `glowRegistry` Map, `registryDirty` | module scope near `dirtyChunks` (game3.js:5459) | per-chunk list of exposed glow blocks, world coords |
| collect | `buildChunkMesh` inner loop at 6141 / after the face loop (6149–6170) | push `{x:wx,y,z:wz,block:b}` if ≥1 face emitted; write registry in the function tail only when `opts.register !== false && meshRealm === state.realm` |
| delete | `chunkMaintenance` "Drop far chunks" (6352) and wherever `chunkStore` is cleared on a realm change | |
| create pool | scene setup next to hemi/sun (5470–5473) | `POOL_K = 4` PointLights, intensity 0, permanent |
| step | `stepGlowPool(now)` called beside `stepWater(now)` (17448); the function sits near `stepWater` (17627) | does: fade easing every frame (cheap, K lights), re-pool when due (§5) |
| core logic | `findClusters`, `selectPool`, `derateK`, `glowIntensity`, `phaseTicks` | pure; lifted from `pool-l3.mjs`; build imports `flickerCycleTicks` from world.js instead of the mirror (a pin checks the mirror equals world.js today) |

### 8.2 Standing-light accounting (falsifier (d): total dynamic lights in the main scene ≤ 9 with the pool full)

Define **dynamic light** = any `PointLight` or `SpotLight` in the main scene, counting a light at intensity 0 (it still costs shader work). Hemisphere and Directional lights are the scene's base lighting and are counted separately (they are not per-fragment loops over positions; see §10 on what the brief's "9" counts). Standing, from the source:

1. Fox lamp `SpotLight` (5509) — **always 1** (at intensity 0 until V).
2. Telling-door lamp `PointLight` (5914) — 1, **only in Nova**.
3. Bore lamp `PointLight` (11442) — 1, **only during a portal transit**.
4. Cinder-husk glow `PointLight` (6812) — **1 per husk mesh alive in the realm** (every alive monster of the realm has a mesh — `syncMonsterMeshes`, 7996–8003).
5. Muffin halo `PointLight` (8526) — **1 per muffin item present**.

Worst fixed set: 1 + 1 + 1 = **3**. With the pool at 4: **7**, leaving **2** for husks + muffin halos together. **Both (4) and (5) are unbounded in the source I read** — I found no cap on husk count or muffin count — so with ≥ 3 husks/muffins loaded the *current* game already exceeds 9 once the pool is added. Therefore (d) **cannot be guaranteed by K alone**: the design makes `K_eff = derateK(4, standingOther)` where `standingOther` is the live count of non-pool Point/Spot lights in the main scene, recounted at each re-pool (a `scene.traverse` at 2 Hz is acceptable; or, cheaper, maintain a counter at the 4 creation sites). `derateK` is pinned: never exceeds the cap, never negative, 6 others → pool 3, ≥ 9 others → pool 0. **Consequence the owner should see:** in a husk-heavy realm the pool shrinks or vanishes — by design — and that is the honest cost of the 9-light cap. If the owner prefers a guaranteed K=4, the alternative is to cap/pool the *husk and muffin* lights, which is an edit outside L3's scope and not designed here.

Falsifier status — **be explicit:**
- **(a), (b), and the selection half of (c): pinned here, pass (45/45).**
- **(d) is BUILD-STAGE:** it needs the live scene graph and the real husk/muffin populations. Nothing in the pure core measures it. `derateK` pins the arithmetic only.
- **(e) is BUILD-STAGE (structural):** "the pristine baseline has no pool" is a property of the built tree (no `glowRegistry`, no pool lights on the pristine build). Not pinned, not faked.

## 9. Risks

1. **Chunk-boundary clusters** — handled by the world-coordinate registry; the risk is a recompute omitted when a neighbour chunk lands late (`ensureChunk` does not invalidate neighbours — 6252). Mitigation: every registry write sets `registryDirty`. Test at build stage: a cluster straddling a chunk edge gets one light whichever chunk generates first.
2. **Remesh churn** — rate-limited to the re-pool cadence; a Life-signature drift can remesh a chunk and move cluster ids; ids are keyed on the minimum block so small edits don't churn them.
3. **Per-light fragment tax** — every lit fragment loops over every point light; K=4 plus ~3–5 standing is the budget. **Neon's perf read is pending (asked EE 2820) and may move K**; K is a constant at one site and `derateK` already treats K as a parameter. I took no perf measurement; I make no perf claim.
4. **Shader recompile** — light count must stay constant at runtime (never add/remove/toggle visible). Handled by the permanent-pool design.
5. **Whistler beat collision** — §7.
6. **Multiplayer — whose camera does the pool serve?** **The local player's camera only.** The pool is a view property of the main scene, exactly like the lamp spot; each client lights what *its* fox sees. Remote foxes are meshes in my scene and get no pool of their own; I read no code that renders another player's view, and the pool must not be networked or its state shared — doing so would put one player's light budget on another's GPU. Cluster positions are world truth and identical across clients; the *selection* differs per client and that is correct.
7. **Portal views** (10997, 11720) are separate scenes with their own base lights and meshes registered with `register: false`; the pool is not mirrored there. The destination realm viewed through a portal stays emissive-only — a deliberate cost cap, and a visible seam to look at when playtesting (a glowing realm seen through a portal will not light its surroundings).
8. **Workshop realm** uses `workshopPalette` via `viewLight` (see `lightFor`'s comment, world.js:~435); I did not read whether the Workshop contains glow blocks. If it has none the pool is empty there — fine either way.
9. **Lambert vs lit look:** the emissive bucket stays; the point light adds diffuse on nearby faces. Over-bright adjacent faces next to a pooled cluster are possible; intensity is a tuning value, not a structural one.

## 10. What I did NOT verify (so nothing here is stronger than it is)

- I did not run or render the game; every game claim is a source read at the cited line, from `builds/demo300` at the pinned commit. I did not open the built `builds/demo300/index.html`'s runtime — only its three.js revision string (r160).
- I did not sample the texture atlas, so DEEPSTONE's colour and the actual look of a lit cluster are not known to me.
- I did not count husks/muffins per realm; "unbounded" means *I found no cap in the code I read*, not that a realm has many.
- The brief says "total dynamic lights in the main scene ≤ 9"; I read that as Point+Spot (hemisphere and directional lights excluded). If it means every `THREE.Light` in the scene, add 2 (hemi + sun) to every accounting line above: fixed set = 5, pool = 4, leaving **0** margin for husks/halos — in that reading `derateK` is called with `cap = 9` and `standingOther` including hemi+sun, and the same function handles it (no code change).
- Which clock the game uses for pause (for the flicker time base) — not read.
- Whether three r160 Lambert is per-fragment: I believe so from the r152-era shader change, but did not open the library to confirm; it only affects the *size* of the per-light tax, not the design.
- No perf numbers of any kind.

## 11. Pins (all in `pool-l3.mjs`; **45/45**)

(a) 200-cluster field, pool ≤ K at K ∈ {0,1,2,4,6} over 300 pools each, no duplicate holders, full at K=4, empty-field stale incumbent removed (12) · (b) nearest holds on 1000 walking-camera pools (hysteresis active), exact-tie → lowest id, out-of-range not pooled, forced admission under hysteresis (4) · hysteresis: 0 swaps in 200 dithering pools at a near-tie, clearly-nearer challenger displaces (2) · (c) ember non-constant, crystal and deepstone constant over one cycle, ember bounded [0.80, 1.20], periodic at 9 ticks, burst-swell/stop-hold shape, per-cluster phases differ, phase stable and in range (8) · cluster definition: lone / pair / triple, diagonal, mixed types, centroid, U-shapes needing −x/−y/−z, chunk-edge straddle, per-chunk halves alone fail, order-independent id, id survives growth, slab splits to 4×4×4 cells, deterministic output (15) · accounting: `derateK` arithmetic (3) · mirror: `world.js` flicker constants equal the module's (1).
Mutation check (done): removing the forced-admission rule, letting the pool exceed K, making ember constant, making crystal flicker, zeroing hysteresis, and dropping any of the −x/−y/−z traversal directions each makes at least one pin FAIL — so the pins can fail.
