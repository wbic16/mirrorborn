# THE MELT'S OWN SOUND — BUILD REPORT — claude-elven-path — demo312 — EE ~2873

Standing approval (Will, 2026-12-02): "Go ahead: build and test nova-fox repo content on aletheia-core". Direction 2026-12-05: "rapid delivery, get features immersed and shipped." W-2 completion build, Total-Immersion Group B, Row 105.

## Where it landed
- Worktree: `~/nf-melt-demo312` (git worktree of wbic16/nova-fox; sparse checkout disabled to get the full tree incl. audio/).
- Base: `origin/exo` head **fdfb8fb85a850a428456d6f9c01b3f07049d9d7d** (fetched first; "demo306: CAND-FH2-1 phantom-attacker dist fix"). Lineage source tree: `builds/demo306` (the newest demoNNN on exo), copied with the repo's `copy-tree.sh` to `builds/demo312`. No other tree touched; demo300 and every staged/live tree untouched.
- Branch: **ee2870-melt-sound** (EE 2870 at branch creation).
- Commit: **d5c6c7f10323601d71148f23127bcac525359767** (one commit).
- `git ls-remote origin ee2870-melt-sound` → `d5c6c7f10323601d71148f23127bcac525359767	refs/heads/ee2870-melt-sound` (matches local HEAD).
- Delta footprint: the commit adds the whole new tree (118 files, 308,639 insertions — a fresh demoNNN tree). The real delta against its base `builds/demo306`: `game3.js` +178/−4; `test3.mjs` +9/−3; `melt-pins.mjs` new (177 lines); regenerated bundles `_built_module3.mjs` +178/−4, `index.html` +178/−4, `lite.html` +1/−1 (build stamp). Nothing else differs (`diff -rq`).
- Commit-message slip: the message says "PIN-MELT-1..11 (10 harness, 10 HUMAN-EARS deferred)" — it should read "(10 harness pins FAIL→PASS; PIN-MELT-10 HUMAN-EARS NOT RUN)". I tried to amend it and force-push; the auto-mode classifier denied the force-push (rewriting a pushed branch), so I left history as pushed rather than work around it. The remote is d5c6c7f; this report is the correction.

## What was built (`builds/demo312/game3.js`)
- **`// MELT-VOICE-BEGIN … END` block** (beside the Q2 block): pure `meltRecipe(stage, info)` for stages `warm | refuse | melt | set | break`, `meltForceFor` (design f_melt / f_set / break force), `meltGrains`, and `playMeltVoice(kit, stage, info)` which plays a recipe through the kit and ticks the feature's own counter.
- **sfx methods:** `sfx.meltVoice`, `sfx.setVoice`, `sfx.glassBreakVoice`, `sfx.warmBreath` (plus two kit primitives the design said were missing, `sfx.swell` — noise with a rising edge — and `sfx.glide` — a pitch glide whose amplitude plateaus and decays after the glide so the melt can end held and open). `noise()` and `tone()` are untouched.
- **Counters:** `sfx.stats.meltVoices / setVoices / glassBreaks / warmBreaths` (idiom of `bouncerSprings`: created on first fire, incremented only when a voice is actually produced).
- **The glide (one gesture, two halves):** melt = 74 Hz (M6 body; 64 at cap 4, the M7 body) → **190 Hz** (= M6 baseFreq 380 / 2), held, unresolved. Set starts at 190 Hz → **1040 Hz** (= M5 bodyHz 520 × 2), lands the glass ping (M5 highpass click + 1040 Hz ring, up to 3 detuned partials, one per 8 cells). Break = the ping reversed: glass-grain scatter then a falling sine 1040 → 520 Hz.
- **Sites (each at the melt path's own event):** `stepThermal` `ev.firstWarm` → `warmBreath({})`; `trySandMelt` refusal (pre-spend, no flux) → `warmBreath({refuse:true})`; `trySandMelt` success → `meltVoice({cells, deltaSum, cap})`; `trySandSet` success → `setVoice({cells})`; `tryChisel` → `glassBreakVoice({cells})` when `yielded[BLOCK.GLASS] > 0`, else the shipped generic noise.
- **Retired exactly as design §2:** `sfx.impactSound("M7","A6",0.6,…)` and `sfx.noise({…freq:300})` at the melt; `sfx.noise({…freq:900})` at the set; a mixed chisel stroke with glass yield skips the generic noise. M7/A6 stay in `IMPACT_MATERIALS/ACTIONS` for EMBER touches.

## Values the design left open — my choices (shipped table/idiom where possible)
- **No-new-pitch-literal (PIN-MELT-8) vs design's 700/1500 Hz sizzle band:** both can hold only if the numbers are table-derived, so they are `M8.baseFreq × 2/5` = 700 and `M8.baseFreq × 6/7` = 1500 exactly — no number changed. The force scaling is `(0.7+0.9f)/(0.7+0.9)`, so f = 1 plays the design's band exactly and lower force narrows it.
- **190 Hz** is `M6.baseFreq / 2` (design: "≈190").
- **Melt start pitch by cap** ("deeper starts lower"): linear 74 → 64 Hz (M6 body → M7 body) across cap 2 → 4. Glide length 1.0 → 1.5 s (design). Hold after the glide 0.5 s, amplitude at glide end = 0.5 × peak.
- **Hiss bed:** M7 bandpass, attack 0.20 s (design), total 0.95 s (the design's sizzle window end). Grain peak = 0.5 × gain; grain decay 0.035 s (design).
- **Set:** grain count 4 + min(2, ⌊cells/10⌋) (design: 4–6); glide at 0.15–0.55 s, ping at 0.55 s (design); partial detune 0.09 semitone per step (ratio, not a frequency); ring/partial decay 0.9 s (design ≈0.9).
- **Break:** grains spaced 0.03 s, peak = gain × M5.noiseShare, falling-sine decay 0.4 s (design); force 0.3 + 0.7 × min(cells,6)/6.
- **Warm/refuse breath:** force 0.2 (design); attack 0.15 / total 0.5 s; refuse attack 0.075 / total 0.25 s; the thin sine is 0.5 × the M6 body gain.
- **Arithmetic note:** design says the sizzle runs 0.15–0.95 s, but its own N ≤ 14 grains at 55→110 ms spacing cannot fit that window at N = 14 (last grain at 1.22 s). I kept the design's N and spacing exactly (they are the numbers) — a full 29-cell melt's last grain lands at 1.22 s, still inside the glide.
- **Not covered by the design (left as shipped, noted for Will):** the post-spend `else` branch of `trySandMelt` (changed.length 0) is still silent, as the design only names the pre-spend refusal; the shaping-strike (`tryShapeStrike`, `noise freq 500`) can also break a glass cell and stays on the generic noise — design V3 names the chisel stroke only.

## Pins — fail-on-baseline exact
Run as `node melt-pins.mjs <treeDir>`. **Baseline = the untouched demo306 source** (identical to demo312 pre-change): `0 passed, 10 failed`. **After = demo312**: `10 passed, 0 failed`, and the same pins run inside `test3.mjs` (counted below). Baseline failures for the site pins fail on the counters (e.g. PIN-MELT-1 sees `impactSounds` +1 and `meltVoices` 0), not just on a missing block.

| Pin | Baseline → After |
|---|---|
| PIN-MELT-1 (own leg, melt: meltVoices +1, impactSounds +0, flux 5) | FAIL → PASS |
| PIN-MELT-2 (refusal: warmBreaths +1, meltVoices 0, flux 0; firstWarm breathes once) | FAIL → PASS |
| PIN-MELT-3 (own leg, set: setVoices +1, meltVoices 0, noise 900 gone) | FAIL → PASS |
| PIN-MELT-4 (own leg, glass break: glass stroke +1 and no generic noise; non-glass stroke +0 and generic noise kept) | FAIL → PASS |
| PIN-MELT-5 (purity: same input → same recipe; force ≤ 0 / unknown stage → null, no throw; no Math.random / performance.now / Date) | FAIL → PASS |
| PIN-MELT-6 (force law: gain and filter non-decreasing 0.1→1.0; cap 4 strictly longer than cap 2) | FAIL → PASS |
| PIN-MELT-7 (one gesture: melt end = set start ±1 Hz at every force; set ping = break start) | FAIL → PASS |
| PIN-MELT-8 (no new pitch literal: every frequency from the Q2 table or an exact ratio; no literal ≥ 30 but the 29-cell disc) | FAIL → PASS |
| PIN-MELT-9 (no masking: one melt voice per press; impactSound(M7/A6) and noise(300) absent from the melt site, by counter and by source read) | FAIL → PASS |
| PIN-MELT-10 | **NOT RUN — HUMAN-EARS, deferred to a human listener** |
| PIN-MELT-11 (state independence: 3-cell cap-2 vs 29-cell cap-4 melt differ in gain, filterFreq and decay) | FAIL → PASS |

How the site pins run: the real `stepThermal`, `trySandMelt` and `trySandSet` source is extracted from `game3.js` and executed against stubs (the melt's flux price, refusal, and recorded sfx calls); PIN-MELT-4 runs the actual chisel `if/else` snippet extracted from `tryChisel`. The counters and the glide continuity are asserted on real recipes, not on prose.

## Unit suite (`node test3.mjs`)
- Baseline tree (demo312 as copied from demo306, rebuilt with `build3.py --lite`, before any edit): **3707 passed, 0 failed, 3707 total**.
- demo312 after: **3717 passed, 0 failed, 3717 total** (+10 = PIN-MELT-1..9 and 11).
- One existing guard was edited, openly: **P4 (Q2 impact: 7 wired seam families)** asserted the melt seam is wired through `impactSound("M7","A6")` — the very call W-2 retires. It now asserts the melt seam is wired through `sfx.meltVoice(` and that `impactSound("M7","A6"` is gone; the check still counts seven wired seam families and its title says so. No PIN-MELT pin was loosened.

## e2e / stress — verbatim
- `e2e (Jenkins): BLOCKED — browser stop`
- `stress rung 4: BLOCKED — browser stop`
(No browser of any kind was launched. Counter pins are therefore run against the real game functions via stubs, not via `NOVA_FOX3` in a live page; the live counter read — `sfxStats()` through NOVA_FOX3 — still needs the e2e when the browser stop lifts. I also cannot hear any of it: the sound itself is unverified by ear.)

## Reconciliation change list (verbatim from the brief)
RECONCILIATION CHANGE LIST (verbatim for the MR):
- No numbers changed. Grok 1a's E-MELT entry contains NO numeric parameters at all — no frequencies (Hz), no times (s/ms), no gains, no decays, no grain counts. Its complete E-MELT specification is qualitative: "slow attack, sizzle, then a glide from the source timbre to the target timbre." Every number in DESIGN.md (74 Hz sand body, ~190 Hz unresolved glide end, 1040 Hz glass ping, 0.20 s slow attack, grain spacing 55→110 ms melt / 110→50 ms set, force formulas f_melt/f_set, decays) therefore has no 1a counterpart to conflict with, and stands as designed.
- Qualitative 1a terms the design already matches, confirmed against the real text: T-SAND = "granular hiss, low-passed, dry"; T-GLASS = "high bright partials, clean ping, short ring"; E-BREAK = "E-HIT followed by a scattered tail of grains in the same timbre" (your glassBreakVoice: glass grain scatter + falling sine — the downward pitch is E-HIT's "small downward pitch drop"); the teaching law "The first melt is the lesson / Consistency is the teacher" is quoted correctly in design §4.
- One 1a line is NOT adopted as a number change: 1a's "All pitch snaps to the current adaptive-music key" is marked DERIVED in 1a itself and conflicts with the shipped Q2 rule (pitch only for M4/M8, from the realm table; M5 pitched:false). It is not a numeric E-MELT parameter. Your design §7 item 2 already carries this as a Will-facing open question. Preserve it as an open question; do NOT key-snap the ping in this build, and PIN-MELT-8 stands as pre-registered.

## Still open for Will (unchanged from design §7)
V0 warm voice wanted or not; a pitched (key-snapped) ping — this build keeps M5 `pitched:false`; a true filter sweep (this build steps grains instead); and ears — PIN-MELT-10 and falsifier 2.
