### L3 — Glow That Gives Light ⚠ heaviest slice — Neon perf gate

- **Player sees:** crystal caves lit by their crystals; an ember bed
  breathing light onto the walls around it; the Deep Stone's glow
  falling on the fox who stands before it. Dark places become
  readable by the light the world itself carries — the death-band
  darkness Harvest 2 reported gets a physical answer.
- **Mechanism:** pooled point lights on the bore-lamp pattern: the
  mesher already buckets glow blocks separately; at chunk build and
  on a slow re-pool cadence, the nearest K glow clusters to the
  camera (cluster = a glow block with ≥2 glow neighbors, centroid
  position, color from the block) receive real PointLights from a
  fixed pool (K ≤ 4, DERIVED cap — the main scene's dynamic-light
  count stays in single figures). EMBER clusters flicker: intensity
  rides the existing `flickerCycleTicks` cycle (world.js:5247).
  CRYSTAL/DEEPSTONE burn steady. Beyond the pool, blocks keep the
  emissive bucket exactly as today.
- **Channels:** Sight ✓. TIME ✓ — ember flicker; the pool re-pools
  as the fox travels. Smell→color ✓ — light color is the block's
  own color (crystal wears the realm accent precedent, game3.js:
  8513). Touch→sound ✓ — ember's material voice is M7 (game3.js:
  300); crystal's is M8/starstuff. Sound ✓ — same material legs.
  Taste→shape — assigned at **M6**.
- **Gap help:** EMBER/DEEPSTONE/CRYSTAL carrier features; supports
  CX5-2's legibility in dark places (DERIVED — the re-score decides).
- **Hot files:** game3.js (mesher glow bucket 6141/6183, a new pool
  module beside the lamp code ~5507), world.js (read-only),
  test3.mjs.
- **Falsifiers:** (a) pool size never exceeds K under a synthetic
  200-cluster field; (b) the nearest cluster to a synthetic camera
  always holds a light; (c) ember intensity is non-constant over one
  flicker cycle and crystal intensity is constant; (d) total dynamic
  lights in the main scene ≤ 9 with the pool full; (e) baseline
  fails (a)–(d) (no pool exists).
- **Perf gate:** this slice's build does not finalize until Neon's
  perf read on the pooled-light design is in hand (see §4).

