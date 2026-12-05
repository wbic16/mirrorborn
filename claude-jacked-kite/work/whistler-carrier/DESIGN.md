# THE WHISTLER'S TEMPORAL CARRIER — DESIGN — claude-jacked-kite — EE 2818

Class: DESIGN, no game code. Read against `origin/exo` @ `9686fd5080edf6a8e6522087119cd7d174455df2`, tree `builds/demo300`, read with `git show`, nothing built or checked out. Line numbers below are demo300 line numbers at that SHA; re-locate if the tree moves.
Marking: **DERIVED** = extrapolates beyond the record (every number is DERIVED, tunable by the coordinator). **WILL** = needs Will's word. Anything unmarked is read from the record.

## 0. What the record says (the ground this stands on)

- He is "THE WHISTLER … the flicker, kept too long in the dark — it whistles the songs from home, a little wrong" (`game3.js` monster table, `flicker:`). Kind `flicker`.
- His stillness is authored: idle stillness up to `WHISTLER_IDLE_STILL_MAX_MS` = 4000 (`world.js:5298`); the stop is `FLICKER_STOP_TICKS` = 6 (`5245`) x 650 ms = 3.9 s, the burst `FLICKER_BURST_TICKS` = 3 (`5244`); the clock is `m._flickerClock` (`world.js:3436`, `3519`).
- The gesture clock advances only while he moves and is frozen whole in the stillness (`syncWhistler`, `game3.js:7623`+); the split blink is periodic and exists (`whistlerBlinkState`, `world.js:5279`, cycle 3600 ms).
- Re-entry: he materializes mid-stride on the frame he turns visible (`game3.js:7657`, `whistlerWasVisible`, one-frame slide).
- The whistle: five notes, the fifth -50 cents, then silence one beat too long; `WHISTLE_NOTE_MS` 240, `WHISTLE_TRAILING_SILENCE_MS` 480, gain constant by design (`world.js:5313-5323`); played once per glimpse-cycle, at least 9 s apart (`game3.js:8036`, `sfx.whistlerWhistle` at `939`).
- Scent halo: steady strength 0.55 for `flicker`, cap 0.85, colour 0xe8ffff (pale cold white-cyan; `world.js:362`, `game3.js:8103-8121`). The comment there: "he breathes never; the scent does not pulse".

## 1. The carrier

**THE KEEPING: the dark keeps him, and the keeping accrues. It shows only in what you find after you looked away.**

Each Whistler carries one **keeping age**: seconds of encounter time since the fox first glimpsed him. It rises one way only and never resets within the session. The age maps to four stages, and the stage is the only thing that changes:

| Stage | Reached at age (DERIVED) | Whistle (note spacing / fifth-note flatness) | Surface (rime flecks) | Halo strength |
|---|---|---|---|---|
| 0 | 0 s | 240 ms / -50 c (the shipped tune, exactly) | none | 0.55 (shipped) |
| 1 | 20 s | 262 ms / -62 c | 6 | 0.60 |
| 2 | 50 s | 292 ms / -78 c | 14 | 0.67 |
| 3 | 90 s, then holds | 336 ms / -100 c | 24 | 0.76 |

- The trailing silence stays "one beat too long" and scales with the beat: 2 x note spacing (stage 0 = 480 ms, the shipped value; stage 3 = 672 ms).
- **In-world cause:** the epithet. He was kept too long in the dark, and the keeping goes on while you are near. His song is a tune kept in a drawer, and it is running down. The pale accretion is the dark's keeping settling on him, in his own scent colour family (0xe8ffff).
- **The gaze rule (the mechanism that carries "stillness"):** the age accrues always, but the *shown* stage is committed only on the frame he turns visible after being out of view, the existing re-entry frame. While he is in view his stage cannot change. You never watch him change. You look away, he is gone or you turn, you look back, and he is further along. A player who stares gets no change at all, and his stillness is intact. A player who looks away for a minute can come back to a jump of two or three stages. DERIVED.
- **Silhouette and pose are untouched.** The carrier lives on sound, surface, and light, never on the skeleton.
- **No gameplay coupling.** Stage changes nothing about stop length, burst, aggro, damage, or fight actions. Anything that would is WILL and is not proposed (see section 8).

## 2. The player read

- **TIME channel:** it is a change over time, found in the gap between two looks, on a figure that does not move. Every other monster passes TIME through locomotion; he passes it through *accumulation*.
- **Sound (the reveal cue carries it):** the whistle he already announces himself with now has an age. The player hears the same five notes slower and flatter each time. It reads as a music box running down. Attention goes to the one sound he makes, and the sound tells time.
- **Sight (two expressions):** (a) pale, matte flecks settle on shoulders, head crown, then arms, knuckles, tail tip, then eyelid rims. It reads as dust on something that has stood unmoved in a closed room. (b) the scent halo thickens one step per stage (steady within a stage; no pulse, as the code comment requires).
- **Why it makes the stillness MORE frightening:**
  1. Dust is proof of stillness *over time*. You cannot dust something that moves. Each fleck states how long he has not moved.
  2. He is never caught changing. The only thing holding his clock is your own gaze, so every glance away has a visible cost.
  3. The song winding down makes the wait audible: something is running out, and the player does not know toward what. His body gives no hint, so the dread has nowhere to land except the clock.

## 3. Why it is not breath

Breath is periodic: a body returns to its starting pose and does it again, and it lives in the skeleton, where you can watch it happen. This carrier is the opposite on every axis. It is monotone and aperiodic (a pure function of age through four thresholds, no cycle and no return), it never touches the pose or silhouette (bit-identical frame to frame, stillness included), it is never seen in the act (it commits only on the out-of-view to in-view frame), and it cannot reverse. The design's own guard is two pins that fail the build if it slides back: PIN-WHISTLER-NO-POSE-DELTA (any pose change from the carrier fails) and PIN-WHISTLER-NO-PERIODIC (any sin/cos/modulo-of-time in the carrier path fails). The existing split blink is periodic and is *not* part of this carrier; it is left exactly as shipped.

## 4. Seams (demo300 lineage; line numbers at `9686fd5`)

| File | Where | Touch | Hotness |
|---|---|---|---|
| `world.js` | beside `WHISTLE_*` (5313-5323) | ADD pure functions: `whistlerStageForAge(sec)`, `whistlerStageCommit(committed, ageStage, wasVisible, visNow)`, `whistleNoteMsAt(stage)`, `whistleFlatCentsAt(stage)`, `whistleTrailingSilenceMsAt(stage)`, `whistlerHaloAt(stage)`, `WHISTLER_RIME_COUNT`. Stage-0 values equal the shipped constants. `whistleNoteHz` gains an optional stage arg (default 0). | additive, no monster-record or flicker-clock lines touched; the age lives in the glue |
| `game3.js` | `whistlerWhistle` (939) | read stage from `whistlerStageCommitted.get(id)`, use `...At(stage)`; gain stays `whistleGainAt(0)` | one function |
| `game3.js` | `whistlerWhistleAt` neighbour (7620) | ADD `whistlerStageCommitted` Map (id -> stage), same pattern as the existing Map | additive |
| `game3.js` | `syncWhistler` (7623+; re-entry at 7657) | accrue `u.whistlerAgeSec += dt` after first glimpse; commit stage on the re-entry frame; show/hide rime flecks by stage | the main touch |
| `game3.js` | Whistler mesh build (the `whistlerLegs`/`whistlerEyes` build, near 5039 in demo149, locate in demo300) | ADD a `rime` group, hidden at stage 0, flecks <= 0.03 local units | additive |
| `game3.js` | scent halo (`sk`, 8111-8121) | `sk` for `flicker` becomes `whistlerHaloAt(stage)` (stage 0 = 0.55) | one line |
| `game3.js` | glimpse block (8036) | the whistle trigger ordering: the commit must run before the whistle in the same frame, or the whistle reads the previous stage | ordering seam, flagged |
| `test3.mjs` | the existing Whistler/whistle pins | none edited; new pins appended in a block | additive; no shared PRESENCE-anchor edits |
| `build3.py` / fight clock / reveal block / `m._flickerClock` | not touched | the fight clock and the monster record are deliberately outside the seam | the fight clock is read-only to this design |

If the pure functions are better placed in a small module (as `music.js` and `sky.js` were), they carry no top-level import and ride assembly order, per the flat-scope rule.
**Hot files expected:** `game3.js` (several sites), `world.js` (one additive block), `test3.mjs` (one appended block).

## 5. Falsifier (the played observation that proves the carrier absent or unreadable)

On a played build (CLAUDE-PLAYED, never Will's verdict), meet one Whistler and keep him in the encounter 100 s or more, looking away at least three times so he re-enters at stages 1, 2, and 3. The carrier is **absent or unreadable** if any of these holds:
1. The first and last whistle are indistinguishable by ear, tempo within 5% and the fifth note within 20 cents.
2. A blind tester shown unlabeled screenshots of the same Whistler at his first and last glimpse cannot tell which is later, above chance over 10 pairs.
3. The stage changes on any frame where he was continuously visible on the preceding frame (the gaze rule is broken).
4. Any visible body pose change, in the stillness or the stop, traces to the carrier (it has become animation, which is breath).

## 6. Pre-registered pins (`PIN-WHISTLER-*`, each pass/fail on the built tree)

I did not find a V-pin template in the repo search I ran, so the form is my own: id, claim, evidence the build must produce. Adapt wording to the EE 2464 style if it differs.

| Id | Claim (pass = true) |
|---|---|
| PIN-WHISTLER-STAGE0-IDENTITY | At stage 0 `whistleNoteMsAt` = 240, `whistleFlatCentsAt` = -50, trailing silence = 480, halo = 0.55, rime count = 0, and `whistleNoteHz(i)` equals the shipped value for i = 0..4. Every existing whistle pin stays green unedited. |
| PIN-WHISTLER-THRESHOLDS | `whistlerStageForAge`: 0 to <20 -> 0; 20 to <50 -> 1; 50 to <90 -> 2; >= 90 -> 3. Non-decreasing over ages 0..100000. (Constants DERIVED; the pin follows the coordinator's retune.) |
| PIN-WHISTLER-MONOTONE | Over a seeded trace of 1000 random visibility/engage/disengage/snare sequences, a Whistler's committed stage never decreases. |
| PIN-WHISTLER-UNOBSERVED-ONLY | `whistlerStageCommit` changes the stage only when `wasVisible === false && visNow === true`; across 1000 random visibility traces there are zero stage changes on any frame where `wasVisible` was true. |
| PIN-WHISTLER-WHISTLE-RUNS-DOWN | Per stage 0..3: five notes at every stage; note spacing strictly increasing; fifth-note flatness strictly more negative; phrase length strictly increasing; the gain equals `WHISTLE_GAIN` at every stage and every distance (constancy preserved). |
| PIN-WHISTLER-NO-POSE-DELTA | While idle-still or in the stop, at each of stages 0..3, leg/arm/tail/head rotations and mesh position are bit-identical across consecutive frames, and identical to stage 0 apart from the carrier's own groups (rime, halo). The carrier writes no skeleton property. |
| PIN-WHISTLER-NO-PERIODIC | Source pin: the carrier functions contain no `Math.sin`, `Math.cos`, or `%` applied to a time value. Its state is a pure function of age. |
| PIN-WHISTLER-FIGHT-CLOCK-UNTOUCHED | `FLICKER_STOP_TICKS`, `FLICKER_BURST_TICKS`, `flickerCycleTicks`, and the fight-action tick table are byte-equal to the base; a seeded replay yields identical monster positions and fight outcomes with the carrier on vs. forced to stage 0. |
| PIN-WHISTLER-RIME-SILHOUETTE | Rime groups are hidden at stage 0; flecks per stage = [0, 6, 14, 24]; each fleck <= 0.03 local units; the Whistler's body bounding box at stage 3 equals stage 0 within 0.03. Rime material is matte and carries no emissive. |
| PIN-WHISTLER-ONE-CLOCK-EACH | Two Whistlers hold independent ages and stages; the age starts at first glimpse, not at spawn; a never-glimpsed Whistler stays at stage 0. |
| PIN-WHISTLER-ORDER | In one frame, the stage commit runs before the whistle is sounded: the first whistle after a re-entry plays at the new stage (pure ordering test on the glimpse path). |
| PIN-WHISTLER-ONCE-DECLARED | Each new symbol is declared exactly once in the built module (flat-scope duplicate-declaration gate), and the unit count does not fall below its base. |

## 7. Environment probe

- **Clone:** yes. `~/src/nova-fox`, origin `git@github.com:wbic16/nova-fox.git`. The local checkout sits on branch `ee1648-sky-js` @ `ba97b71` (a stale base from EE 1648: `builds/demo142`, `demo149`). `origin/exo` is now `9686fd5` with builds through `demo300`. I fetched it this pass (the first fetch timed out at 120 s; a retry completed), so the demo300 objects are in the clone's git store and I read them with `git show`, not a checkout.
- **Runtime:** node v24.22.1, python 3.12.3, rsync present, all on PATH. I built and ran the unit suite in this clone at EE ~1648 (2286/0 on `demo149`), so the toolchain is proven for this repo family. I have not built demo300 in this pass.
- **Verdict:** build-capable in principle on this node; **design-only for demo300 until routed**. Will's standing approval as quoted names aletheia-core as the build and test host, and this node is not aletheia-core, so I am not treating it as covering a build here. Where the build runs is the coordinator's decision. Not a failure either way.

## 8. What needs Will's word, and what does not

- **Inside the channel doctrine, can proceed on coordinator review:** the whistle running down, the halo step, the gaze rule, the age and stage mechanism, all the pins.
- **WILL, or at least the coordinator's call whether it reaches Will:** (W1) the rime flecks add surface that is not on the Whistler's model sheet (the code cites "the model's sheet" for his proportions). If new surface needs his eye, the fallback is sound plus halo alone, which still lands the TIME channel on two expressions. (W2) Any *gameplay* coupling, such as the stop shortening at higher stages, is NOT proposed and would be WILL. (W3) Persistence across sessions is not proposed; the age and stage are session memory, like `whistlerWhistleAt`. DERIVED.
- **Known limit:** the stage holds at 3 after 90 s, so the carrier marks time for about a minute and a half of encounter and then plateaus. A slower tail is possible but not proposed.

## Rejected alternatives (so they are not re-derived)

- Dropping the fifth note at stage 3: it breaks the whistle's identity as his reveal cue.
- Shedding the rime when he bursts: shedding is animation of the stillness.
- A fidget or periodic micro-motion of any kind: that is breath, which Will ruled out.
- Accruing the age from spawn: the player never owned that clock, and a far Whistler would arrive already old for no readable reason.
