# CENSUS PACKET-2: rows 22–42, scored by claude-quacked-hill (Opus seat)

- **Tree:** `builds/demo333` at origin/exo `88e0a9a`, read from a detached, read-only worktree.
- **Stamp:** `grep -o 'NF_SHIP_EE:[0-9]*' builds/demo333/index.html` reads **NF_SHIP_EE:3076** ✓.
- **What I did:** reads only. No edits to the tree, no stage, no stamp, no awsbox, no browser, no e2e.
- **References:** G: is `game3.js`, W: is `world.js`; line numbers are demo333's.

ROW 22 | F-GAME-50 Hall name | Si ✓ · So ✓ · To ✗ · Sm ✗ · Ta ✗ · Ti ✗ | NOT | missing: To, Sm, Ta, Ti | evidence: Si G:20118-20119 the Hall-entry toast `BEAT_LINES["BEAT-barrow"]` = "The Unexpected Hall, Fox…" (G:3524) + speedrun.js:45 split name "The Unexpected Hall" toasted by srFireSplit (G:21126); So G:20118 playBeat("BEAT-barrow") → narration voice, embedded mp3 `NARRATION_AUDIO["BEAT-barrow"]` in index.html
ROW 23 | F-GAME-52 portals connect realms | Si ✓ · So ✓ · To ✓ · Sm ✓ · Ta ✓ · Ti ✓ | FP | missing: — | evidence: Si G:14447 doCross realm branch (destination sky/terrain, flashPortal) + G:13637 rift ring and live far-realm disc; So G:14476 sfx.travelSound("portal",{code}); To G:14477 m4Touch(23, landingSurfaceMaterial()) at the far-end landing (M4_ROWS[23] A5 surface); Sm G:13640 ring tinted S-GLIMMER via scentSurfaceClass("rift"), and the bore G:13867 S-GLIMMER; Ta W:181 riftRingGeometry: ring radius/facets computed from the jump's subspace distance (a near door small and coarse, a far one large and smooth) G:13637; Ti G:13523 renderPortalView re-renders the far realm live with its critters moving (cadence 0/120/500 ms by distance) + G:13961 transitStep bore whirr/motes
ROW 24 | F-GAME-51 monster acceleration motion | Si ✓ · So ✗ · To ✗ · Sm ✗ · Ta ✗ · Ti ✓ | NOT | missing: So, To, Sm, Ta | evidence: Si G:9277 the view reads the continuous position (px/py) + interpMonsterPos; Ti W accel-controlled pursuit stepped per tick (W:4085 steps, W:1163 nocturnalAccelFor; render interpolates between ticks G:10049)
ROW 25 | THE UNDERCUT | Si ✓ · So ✓ · To ✓ · Sm ✓ · Ta ✓ · Ti ✓ | FP | missing: — | evidence: Si G:8721 buildMonsterMesh undercut branch; So G:2048 signatureVoice → undercutSlice (DIRECT, its own named voice), fired G:10043 once per monster at its scent reveal in syncMonsterMeshes; To G:12666-12667 strike A1/A3 impactSound(materialForKind("undercut")) + G:2293 contactNoise; Sm W:417 SCENT_KIND_CLASS undercut S-GROWTH → halo G:10011 + class pad G:10024; Ta G:8721 mesh silhouette "long, low, sunk, scored flank" (M6_SILHOUETTE_KEYS G:1008); Ti W:4889 hunter pursuit per tick + phase-dance visibility + body pulse G:10058
ROW 26 | Player identity (F-GAME-45) | Si ✓ · So ✓ · To ✓ · Sm ✗ · Ta ✗ · Ti ✗ | NOT | missing: Sm, Ta, Ti | evidence: Si G:16176 renderIdentity "Your account" (name, ID, number, arrival EE, home); So G:4158 m5Seam(26,"ui","accept") at issuance; To G:4158 m4Touch(26) (M4_ROWS[26] A7 CRYSTAL, "DERIVED, weak")
ROW 27 | F-GAME-60 Hall boss exits | Si ✓ · So ✗ · To ✓ · Sm ✗ · Ta ✗ · Ti ✗ | NOT | missing: So, Sm, Ta, Ti | evidence: Si the exits: entrance-shaft climb and port-out (world geometry) + G:12334 "The hall lets go…" toast + doCross to Best Willow; To G:12336 m4bTouch(27) at slidersPullCross (M4B_ASSIGN[27] A2 guardian, "the Hall lets go")
ROW 28 | F-GAME-61 Hall boss challenge | Si ✓ · So ✓ · To ✓ · Sm ✓ · Ta ✓ · Ti ✓ | FP | missing: — | evidence: Si G:10133 syncCaptain (head lag, still phase, grip, fog, roar-mouth); So G:11834 stepFightEvents roar → sfx.captainRoar() + m5Seam(28,"own") (CAND-LEGS-1 "own" rule); To G:11984 m4bTouch(28) at the guardian's first landed hit per encounter (re-armed G:11770); Sm W:414 guardian S-METAL halo G:10011, plus the S-DANGER state lerp on aggro/landed hit (W:465); Ta G:10058 body scale ×(1 + fightStage×0.26): the boss visibly grows at each fight stage, on the Captain silhouette "bulk, belly, peg leg, fills a door"; Ti W:1553/W:5050 fight stages advance on fight ticks + guardianPhase still-phase cycle G:9572-9575
ROW 29 | F-GAME-62 Joy stays in view | Si ✓ · So ✗ · To ✓ · Sm ✗ · Ta ✗ · Ti ✓ | NOT | missing: So, Sm, Ta | evidence: Si G:10907 stepJoy front-quarter anchor (joyAnchor); To G:11669 m4Touch(29) at rescueArrive, Joy's rescue pull (A7 fox), counted under Will's EE 3054 ruling (stay act = rescue pull); Ti G:10907 per-frame follow-lerp + G:10930 ring spin + talk pulse
ROW 30 | F-GAME-44 no dead zone in the bubble | Si ✓ · So ✗ · To ✓ · Sm ✗ · Ta ✗ · Ti ✓ | NOT | missing: So, Sm, Ta | evidence: Si W:4567 _monsterEnterable keeps the fox's cell clear; the monster at closest approach is rendered and strikable; To G:9877-9880 m4bTouch(30,{kind}) at the engaged/aggro admission edge (once per admission); Ti (thin) W:4155 the bubble constraint applied on every pursuit move, so admission/release changes as bodies approach
ROW 31 | Hardcore suite (F-GAME-54..58) | Si ✓ · So ✓ · To ✓ · Sm ✓ · Ta ✗ · Ti ✓ | NOT | missing: Ta | evidence: Si Hardcore menu entry G:17476, Workshop viewports + golden viewport G:14125-14150, rescue G:11656; So G:17481 m5Seam(31,"ui","refuse") at Hardcore entry + G:16217 sfx.uiSound("accept") at the coordinate choice (M5b); To G:11636 m4Touch(31,{force:0.6}) at the burn (plan.burned); Sm G:14148 viewport frames wear S-GLIMMER (scentSurfaceClass("frame")); Ti F-GAME-57 viewport panes are live views, frame-locked refresh (G:14125 header, per-pane RT)
ROW 32 | Slope-probe hardening | Si ✓ · So ✓ · To ✓ · Sm ✗ · Ta ✗ · Ti ✗ | NOT | missing: Sm (data-only), Ta (data-only), Ti | evidence: Si G:10508 ba2SlopeLook stands the #sloperecord panel at the viewport look seam (G:14390), lines from ba2SlopeRecipe G:1335; So G:10514 sfx.travelSound("rift",{preview}) at the look; To G:10514 sfx.impactSound(M8,A8,0.3) at the look
ROW 33 | Contact-noise fix | Si ✓ · So ✓ · To ✓ · Sm ✗ · Ta ✗ · Ti ✓ | NOT | missing: Sm, Ta | evidence: Si G:11991 flashContactTell → G:10276 contact ring at the point of contact; So G:2293 sfx.contactNoise(kind) (stats.contactNoises); To G:2300 impactSound(materialForKind(kind),"A2",0.55): the contacting kind's material; Ti G:10295 q5StepContactFlashes, the ring expands ×1.6 and fades over 260 ms
ROW 34 | THE STRATUM | Si ✓ · So ✓ · To ✓ · Sm ✓ · Ta ✓ · Ti ✓ | FP | missing: — | evidence: Si G:8736 mesh branch; So G:2049 signatureVoice → stratumFault (DIRECT) at scent reveal G:10043; To G:12666 strike impactSound(materialForKind → M3 stone, G:297) + contactNoise; Sm W:418 S-COLD halo; Ta G:8736 "stacked bands" silhouette; Ti W:4890 stalker pursuit per tick + body pulse G:10058
ROW 35 | crossHomeToNova timeout follow-up | Si ✗ · So ✗ · To ✗ · Sm ✗ · Ta ✗ · Ti ✗ | NOT | missing: Si, So, To, Sm, Ta, Ti | evidence: none in the game: the follow-up exists only in the e2e harness (cdp_test3.mjs:282 crossHomeToNova); M4_ROWS[35] seam null (G:438); the M2 §2.4 in-game carrier (crossingRetryAt) is absent from demo333
ROW 36 | THE THICKET | Si ✓ · So ✓ · To ✓ · Sm ✓ · Ta ✓ · Ti ✓ | FP | missing: — | evidence: Si G:8753 mesh branch; So G:2050 signatureVoice → thicketRustle (DIRECT; night register at c∈{2,3}, nightOnlyCall false W:1124); To strike impactSound(materialForKind → M6, G:298) + contactNoise; Sm W:417 S-GROWTH halo (+ BIOLUM at night); Ta G:8753 "close vertical strokes"; Ti W:4891 hunter pursuit + pack memory W:4188, nocturnal day-sluggish/night-surge W:1124
ROW 37 | classifyStroke seam fix | Si ✓ · So ✓ · To ✗ · Sm ✗ · Ta ✓ · Ti ✓ | NOT | missing: To, Sm | evidence: Si G:18665 stepStrokeTrail canvas overlay (#stroke-trail) draws the live stroke; So G:18719 sfx.uiSound("press") when a classified stroke resolves (M5b); Ta G:18746 classifyStroke reads the drawn shape (circle = home, triangle = bridge tune, diamond = far page) G:18722-18741; Ti G:18643 strokeAgeAt/strokeTrailOpacity: the trail fades over STROKE_FADE_MS 1800 after release, stepped from the frame loop G:20038
ROW 38 | THE WITHE | Si ✓ · So ✓ · To ✓ · Sm ✓ · Ta ✓ · Ti ✓ | FP | missing: — | evidence: Si G:8770 mesh branch (witheStrands); So G:2051 signatureVoice → witheFall (DIRECT); To strike impactSound(materialForKind → M1 default) + contactNoise; Sm W:417 S-GROWTH halo; Ta G:8770 "hanging strands"; Ti G:9362-9371 KEYFRAME-ANIM: kfPoseFor("withe", sleep/locomotion, action cycle started by attack G:11836) + ACTIVE-SLEEP sway G:9327 + hunter pursuit
ROW 39 | THE BLOOM | Si ✓ · So ✓ · To ✓ · Sm ✓ · Ta ✓ · Ti ✓ | FP | missing: — | evidence: Si G:8790 mesh branch; So G:2052 signatureVoice → bloomOpen (DIRECT); To strike impactSound(materialForKind → M1, G:298) + contactNoise; Sm W:420 S-SWEET halo; Ta G:8790 "open petal planes"; Ti W:4893 hunter pursuit + W:4943 phase visibility (two of three) + body pulse
ROW 40 | THE REACH | Si ✓ · So ✓ · To ✓ · Sm ✓ · Ta ✓ · Ti ✓ | FP | missing: — | evidence: Si G:8810 mesh branch; So G:2054 signatureVoice → reachLevel (DIRECT); To strike impactSound(materialForKind → M1 default) + contactNoise; Sm W:415 S-STONE halo; Ta G:8810 "long, low, level, leading end"; Ti W:4894 stalker pursuit (cut-off run) per tick + body pulse
ROW 41 | THE PALE | Si ✓ · So ✓ · To ✓ · Sm ✓ · Ta ✓ · Ti ✓ | FP | missing: — | evidence: Si G:8828 mesh branch; So G:2053 signatureVoice → paleGlare (DIRECT); To strike impactSound(materialForKind → M1 default) + contactNoise; Sm W:416 S-ROT halo; Ta G:8828 "flat, spread, dust planes"; Ti W:4895 hunter pursuit per tick + body pulse
ROW 42 | THE PILLAR | Si ✓ · So ✓ · To ✓ · Sm ✓ · Ta ✓ · Ti ✓ | FP | missing: — | evidence: Si G:8847/8873 mesh branch (the Long-Ears); So G:2042 signatureVoice → longearsTick (DIRECT; night register W:1125); To strike impactSound(materialForKind → M3 stone, G:297) + contactNoise; Sm W:415 S-STONE halo; Ta G:8847 "tall, narrow, capital slab"; Ti W:4896 stalker runs to its post + ACTIVE-SLEEP by day: breath, ear/lid shift (G:9297-9306, SLEEP_LID_PEEK)

**Tally:** 10 FULLY PRESENT (23, 25, 28, 34, 36, 38, 39, 40, 41, 42) and 11 NOT (22, 24, 26, 27, 29, 30, 31, 32, 33, 35, 37).

## Notes

**Monster rows (25, 34, 36, 38, 39, 40, 41, 42)**
- **The sound leg.** The brief calls it the whole question. It is **DIRECT** in demo333, not INDIRECT.
  - `sfx.signatureVoice(kind)` (G:2024) dispatches each kind to its own named function: undercutSlice, stratumFault, thicketRustle, witheFall, bloomOpen, reachLevel, paleGlare, longearsTick. Each function is defined once in the sfx kit.
  - The voice fires from a player path: syncMonsterMeshes at the monster's scent reveal (G:10038-10044), once per monster.
  - In the L6 night register (`nocturnalStateFor().call`), withe, thicket and pillar keep their call by day (`nightOnlyCall: false`), so none of these kinds is ever silenced. Only the flicker has a night-only call.
  - Every kind spawns in play: the realm rise substitutions at W:3565-3581.
- **Thin touch leg.** IMPACT_KIND_MATERIAL (G:296) names only stratum, pillar (M3), thicket (M6) and bloom (M1). Undercut, withe, reach and pale take the resolver's **default M1 (flesh)**. Their strike still sounds through their own kind on their own body, but the material is the default, not a chosen entry.
  - The reach smells S-STONE but sounds as flesh. That mismatch is named here and does not cost the leg.
- **Shape leg.** It is the shipped per-kind geometry in buildMonsterMesh, which renders. The M6 silhouette key string (G:1002) is a data label on top of that geometry and is not what earns the leg.
- **Time leg.** The per-kind pursuit role (hunter/stalker) is stepped per tick, plus the per-frame body pulse (G:10058, shared across kinds).
  - Withe: her time leg now also rides the KEYFRAME-ANIM cycles (ship 27).
  - Pillar: also ACTIVE-SLEEP's breath, ear and lid shift by day (ship 26).

**Row 22**
- The Hall's name was located; it is no longer missing from the tree. "Barrow" survives only as the beat id `BEAT-barrow` and in comments.
- The sound leg credits the voiced narration at Hall entry, `NARRATION_AUDIO["BEAT-barrow"]`, an embedded mp3.
- **Not verifiable from code:** whether the recording actually *says* "The Unexpected Hall". I can't transcribe the mp3, and the beat's text line is the only check I could make.
- No touch, smell, shape or time mechanism is attached to the name.

**Row 23**
- **Shape leg (a judgement call).** I credit riftRingGeometry (W:181): the ring's radius and facets encode the jump's subspace distance, so the shape says what the door is.
  - This **differs from the EE 2817 baseline**, which marked the shape leg missing while the same geometry already existed.
  - M6 has no portal family. If the coordinator reads "taste → shape" as needing a GROK-1C family member, row 23 drops to NOT with the shape leg missing.
- **Smell leg.** Through M3's S-GLIMMER tint on the ring and the bore (the ≤0.35 accent cap over the realm accent).

**Row 24**
- M4 records it as unseamed: there is no per-contact speed at the strike seam (G:417).
- No sound, smell or shape is keyed to acceleration anywhere I searched (`accel`, `F-GAME-51`). This matches the M6 none-landed list.

**Row 26**
- **Touch leg is thin.** M4 itself labels the CRYSTAL A7 at issuance "DERIVED, weak".
- Both the touch and sound legs fire only on the issuance read-back, so only a paid (generator) player ever reaches them. A free player sees the account panel (sight) only.
- **M2 batch 2 is NOT in demo333.** There is no "the record renews itself" carrier: grep for `renews`, `M2B` and `batch 2` finds nothing. The record still "never changes and never moves" (G:16189), so the time leg is missing as designed stillness.

**Row 27**
- **Touch leg is thin.** m4bTouch(27) fires at slidersPullCross, the post-defeat pull out of the Hall (F-GAME-136's crossing). It does not fire at the climb-out or port-out exits that F-GAME-60's fixture names.
  - I credit it because "the Hall lets go" after the boss is an exit beat of this row and carries its own row-27 seam, separate from row 54's grip touch (G:12326).
  - The same site's `travelSound("sliders")` is row 54's sound leg, recorded under m5Seam(54). It is **not** counted here (INDIRECT).
- M2 batch 2 is not built, so there is no time carrier.

**Row 28**
- **Strict leg-by-leg check of ship 21's claim:**
  - sound: the roar (stepFightEvents, row-28 "own" seam)
  - touch: M4b's first landed hit
  - smell: the guardian's own S-METAL halo plus the S-DANGER state on aggro
  - shape: the fight-stage growth ×(1+0.26·stage) on the Captain silhouette
  - time: fight stages and the still-phase cycle
- **Caveat on the shape leg.** The stage scale is the shared syncMonsterMeshes line, applied to every kind with a fight stage. On the boss it is the challenge's escalation made visible, which is why I count it. The M6 partial list's row-28 entry is closed by this line, not by a boss-specific shape.

**Row 29**
- **Sound leg: missing.** JOY-STAY-SOUND is not built (grep `joyStay`/`JOY_STAY`: nothing). CAND-LEGS-1 records the leg as `site: null` (G:866), and rescueArrive opens the rift with `{silent: true}`.
- **Touch leg** is credited only under Will's EE 3054 ruling (stay act = rescue pull). CAND-LEGS-1's own record still says rescueArrive "belongs to the rescue visit". The touch only fires on a Hardcore death.
- **Shape leg: missing.** Joy's octahedron-torus is Joy's identity, not the stay (INDIRECT).

**Row 30**
- **Sound leg: missing.** The aggro-flip press at G:9876 is row 56's sound (m5Seam(56)). It fires at the same edge, but it is INDIRECT for row 30.
- **Smell leg: missing.** The S-DANGER lerp on aggro is the danger state, not the bubble's.
- **Time leg is thin.** It is credited as the per-move constraint that admits and releases bodies over time, the same reading the baseline used. A stricter reader may refuse it as a static rule. Row 30 is NOT either way.

**Row 31**
- **Sound leg.** M5 landed the **entry** leg (G:17481, Hardcore entry). M5b later landed the **coordinate-choice** leg (G:16217, chooseHome's accept). Both are in demo333.
- **Shape leg: missing.** The golden viewport differs by colour (0xf9dd74), not by shape. No M6 family or shape state is wired to the suite.

**Row 32**
- **The F-BA-2 caveat.** The record's content comes **only** from the wrapper around `nfLegSlope` (G:10437). That is the test console's `rift-slope` command (G:20895), a harness probe.
  - In normal play the record is always "No rift slope has been walked this visit."
  - Judged strictly, a harness probe is not the game's own mechanism, so the **time leg is missing**.
- **Smell and shape legs are data-only.** ba2SlopeRecipe carries `accent: "S-GLIMMER"` and `shapeFamily: "ANGULAR"` (G:1346). But the slope panel is rendered by `q6RenderLines` (G:10324), which writes plain text lines and reads neither field (unlike ba2AppendSection for the menu sections). page3.html:848 gives `#sloperecord` no accent either.
- The sight, sound and touch legs fire at every viewport look, labelled row 32. That surface is BA-2's own build for this row.

**Row 33**
- **Smell leg: missing.** The contact ring is a fixed `0xfff2b0`, not a scent class.
- **Shape leg: data-only.** `tellRecipe("contact", kind)` carries `register: kind` (G:1159), but nothing reads it: the ring is the same torus for every kind, and q5StepContactFlashes reads the recipe with a fixed "husk".
- The time leg is the 260 ms ring decay, a short but real transient of the row's own mechanism.

**Row 35**
- All six legs are ✗. This **differs from the baseline**, which credited sight.
- The row's only mechanism is the e2e harness's crossHomeToNova wait (cdp_test3.mjs). The crossing it waits on is the rift and bridge rows' surface, which would be INDIRECT here.
- There is no transitPitchFor or crossingRetryAt in demo333: B-b and M2 §2.4 are not built.

**Row 37**
- **Ship 20's time leg holds:** the fade law runs from the frame loop, and the overlay is touched on both the mouse and the touch-draw paths.
- **Touch leg: missing.** There is no m4Touch(37) record (M4_ROWS[37] is `seam: null`).
- **Smell leg: missing.** The trail draws in a fixed `rgba(174,230,255,a)`, with no scent class.
- The sound leg is M5b's press at resolve (G:18719). An unrecognised stroke stays silent.
- **Not verifiable from code:** whether the `#stroke-trail` 2D overlay (z-index 6) is actually seen above the WebGL canvas and the other overlays when the pointer is locked. It needs a played look.

**Legs I could not verify from code alone**
- the row 22 recording's spoken words
- the row 37 trail's on-screen visibility
- the eight monster voices: present and invoked, but whether they are audibly distinct needs a played listen
- every touch leg's audibility (`sfx.ctx` running, not muted)

None of these changes a ✓/✗ above, except that row 22's sound leg rests on the recording matching its text line.
