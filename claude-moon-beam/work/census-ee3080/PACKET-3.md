# CENSUS PACKET-3 — rows 43–63 — claude-moon-beam (Opus 5.5)

Tree: `builds/demo333` read at origin/exo **88e0a9a** (detached read-only worktree). `grep -o 'NF_SHIP_EE:[0-9]*' builds/demo333/index.html` → **NF_SHIP_EE:3076** (once). Read-only: nothing edited, staged, stamped or run in a browser. demo333 is the DARK-BASE ship, **before** SLIDE-ON-PICKUP (demo334). In this tree the Sliders pull still arms on the guardian's defeat.

Method: each leg traced from its mechanism in game3.js / world.js to a player path (call site reachable in play). The per-row assignment tables in the tree were used only as pointers to sites: M4_ROWS / M4B_ASSIGN (To), M5 m5Seam (So), CANDLEGS1_ROWS, the M3 scent classes (Sm), Q4 shapeRecipe / M6 (Ta), the M2 records (Ti) and the BA-1/BA-2 surface recipes. A table entry or a data attribute without a rendered or heard surface is scored ✗ (data-only). A leg that rides another row's mechanism is scored ✗ (INDIRECT).

**Tally: 3 FP (48, 50, 52) · 18 NOT.**

ROW 43 | F-GAME-85 water cue | Si ✓ · So ✓ · To ✓ · Sm ✗ · Ta ✗ · Ti ✓ | NOT | missing: Sm, Ta | evidence: Si game3.js:11442 toast BEAT-wash at the river-entry latch (riverEntryStep, world.js:2500); So :11441 playBeat("BEAT-wash") (narration); To :11440 m4Touch(66)/m4Touch(102) fired by row 43's own latch; Ti world.js:1516–1540 washCueWade on WADE_PULSE_MS=960 re-fires the ripple (game3.js:11449) while wading
ROW 44 | F-GAME-86 sand-shaping cue | Si ✓ · So ✓ · To ✓ · Sm ✗ · Ta ✗ · Ti ✗ | NOT | missing: Sm, Ta, Ti | evidence: Si game3.js:3745 toast BEAT-sandmelt; So :3744 playBeat("BEAT-sandmelt"); To the shaping strike's own impact at the cue's trigger sites (:12477 struck sandstone, :13090 shapedSand)
ROW 45 | F-GAME-83 attack animation half size | Si ✓ · So ✓ · To ✓ · Sm ✗ · Ta ✗ · Ti ✓ | NOT | missing: Sm, Ta | evidence: Si game3.js:6890 held sword at 0.55×ATTACK_ANIM_SCALE, :20083 swoosh arc at half size; So :12448/:12874 sfx.noise "the swing itself" beside showSwing (m5Seam(45,"own") :12118); To :12640 m4Touch(45) in m4StrikeContact (landed swing); Ti :20070–20083 the swingT sweep (lift/rotation/opacity over the 0.26 s clock)
ROW 46 | F-GAME-87 Joy hum cue | Si ✓ · So ✓ · To ✗ · Sm ✗ · Ta ✗ · Ti ✓ | NOT | missing: To, Sm, Ta | evidence: Si game3.js:3637/:3644 toasts (BEAT-dance; "Joy is humming along…"); So :3641 sfx.humTone(humNoteHz(...)); Ti world.js:8433ff humPhraseStep — phrase timing coupled to the fox's inter-action deltas, episodes start and end
ROW 47 | Quest Givers S1 (Seren) | Si ✓ · So ✓ · To ✓ · Sm ✗ · Ta ✓ · Ti ✓ | NOT | missing: Sm | evidence: Si game3.js:5450 buildGiverMesh (collect-figure idiom) + toasts; So :5641/:5666/:5678 sfx.giverVoice offer/complete; To :5628/:5642/:5667/:5679 m4Touch(47); Ta :5349 shapeRecipe("collect","giver-<id>") → Q4 archetype silhouette (tall/broad/slight + appendage) at the giver's mesh; Ti (thin) offer→accept→complete state advance + face-the-fox turn
ROW 48 | THE MESA (monster) | Si ✓ · So ✓ · To ✓ · Sm ✓ · Ta ✓ · Ti ✓ | FP | missing: — | evidence: Si game3.js:8948 mesa body branch; So DIRECT :2043 signatureVoice→princeBranchSnap at its scent reveal (:10040–10052) and at the threat stance (:10120), :1696 the mesa's own death crack, monsterHurt; To :13146 authored-hit impactSound sourceMaterial materialForKind(mesa) + the strike contacts in kind material; Sm world.js:362 SCENT_COLORS.mesa 0xd9a441 halo (:9998–10012) / S-STONE class pad; Ta M6_SILHOUETTE_KEYS.mesa "low, wide, flat-topped cap" on the shipped branch; Ti :10136 syncPrince (12°/s head, blind-interval watch), fight stages, breath
ROW 49 | Dopamine D1 — score floater | Si ✓ · So ✓ · To ✓ · Sm ✗ · Ta ✗ · Ti ✓ | NOT | missing: Sm, Ta | evidence: Si game3.js:15813 coinFloater(scoreFloatD1); So :15814 uiSound("press") (M5b row 49); To :15815 m4Touch(49); Ti the floater's rise/fade (coinFloater animation)
ROW 50 | The Whistler (monster) | Si ✓ · So ✓ · To ✓ · Sm ✓ · Ta ✓ · Ti ✓ | FP | missing: — | evidence: freeze STRUCK — FLICKER_STOP_TICKS and WHISTLER_IDLE_STILL appear nowhere in game3.js/world.js; Ti game3.js:10058 breath applies to the flicker (rework comment), syncWhistler :gesture clock legs/arms, tail lag chain, split blink, grin hold, re-entry slide; Si flicker branch + syncWhistler; So :2055 whistlerWhistle via signatureVoice; To kind-material contacts (materialForKind flicker); Sm :9999 halo 0xe8ffff via whistlerHaloAt, S-COLD; Ta M6 key "round ears, jointed hands, tail chain" on the branch
ROW 51 | ExoSand XS-2 (grains / sand skill) | Si ✓ · So ✓ · To ✓ · Sm ✗ · Ta ✗ · Ti ✓ | NOT | missing: Sm, Ta | evidence: Si the set: sand→glass override + remesh (trySandSet :12515ff); So :12576 uiSound("fold") on the set's success path (M5b row 51); To :13250 m4Touch(51) on a placed SANDSTONE; Ti (thin, baseline-credited) melt warmth on the thermal field / flux-scaled melt length (m5MeltDuration)
ROW 52 | THE MOSS (monster) | Si ✓ · So ✓ · To ✓ · Sm ✓ · Ta ✓ · Ti ✓ | FP | missing: — | evidence: regression holds — Si game3.js:9031 moss branch; So :2046 mossCreak via signatureVoice, :1700 death mat-tear; To kind-material contacts; Sm SCENT_COLORS.moss 0x7fae5a halo / S-GROWTH; Ta M6 key "low mat of slabs"; Ti world.js:1434/1454 fight stages Creeping→Spreading→Smothering (+0.26 scale/stage, game3.js:10058), breath, BIOLUM at night
ROW 53 | Presence fix (other foxes present) | Si ✓ · So ✓ · To ✗ · Sm ✗ · Ta ✗ · Ti ✓ | NOT | missing: To, Sm, Ta | evidence: Si game3.js:17747 mpSyncMeshes buildRemoteFoxMesh; So :17596 uiSound("preview") on a roster join (M5b row 53); Ti :17749 mpSampleAt interpolated motion + glint fade
ROW 54 | F-GAME-92 post-boss sequence | Si ✓ · So ✓ · To ✓ · Sm ✗ · Ta ✗ · Ti ✗ | NOT | missing: Sm, Ta, Ti | evidence: (demo333 = pre-SLIDE: armed on guardian defeat) Si slidersPullCross toast "The hall lets go…" + the realm crossing; So game3.js:12325 m5Seam(54,"own") = travelSound("sliders") in beginSlidersPull (CANDLEGS1 :865); To :12326 m4bTouch(54) (M4B_ASSIGN :490). Ti judged ✗ — see Notes
ROW 55 | F-GAME-95 a landed strike visibly lands | Si ✓ · So ✓ · To ✓ · Sm ✗ · Ta ✗ · Ti ✓ | NOT | missing: Sm, Ta | evidence: Si game3.js:10079ff strikeFlinchPose offset/tilt/pulse (world.js:1510); So :12666 Q2 impactSound A1 on the landed strike (m5LandedStrikeRows "own"); To :12640 m4Touch(55); Ti strikeFlinchTicks decay to rest
ROW 56 | F-GAME-93 F1 aggro truth | Si ✓ · So ✓ · To ✓ · Sm ✗ · Ta ✗ · Ti ✓ | NOT | missing: Sm, Ta | evidence: Si game3.js:12043ff aggro diagnostic panel (F2), :20111 renderAggroDiag; So :9876 m5Seam(56,"ui","press") once per aggro flip; To :13133 m4Touch(56) at hurtPlayer's authored hit; Ti per-frame live distances
ROW 57 | F-GAME-94 monsters wear their hits | Si ✓ · So ✓ · To ✓ · Sm ✗ · Ta ✗ · Ti ✓ | NOT | missing: Sm, Ta | evidence: Si game3.js:8053/:9882 HP bar sprite per fighting monster, :15771 boss bar; So :12666 A1 landed-strike sound ("own"); To :12641 m4Touch(57); Ti the bar follows the fight and clears with it (:10153)
ROW 58 | F-GAME-96 struck monster recoils | Si ✓ · So ✓ · To ✓ · Sm ✗ · Ta ✗ · Ti ✓ | NOT | missing: Sm, Ta | evidence: Si game3.js:10066ff recoil offset + squash; So :12667 Q2 A3 recoil sound (hit-streak escalation); To :12641 m4Touch(58) streak force; Ti world.js:4597/4985 recoilTicks impulse + :5058–5060 per-hit cadence escalation
ROW 59 | F-GAME-97 threat presentation (first form) | Si ✓ · So ✓ · To ✓ · Sm ✗ · Ta ✗ · Ti ✓ | NOT | missing: Sm, Ta | evidence: Si game3.js:10120ff monsterThreatStance lean/crouch/shift; So :10118–10121 signatureVoice at the stance's rising edge (M5b 59+125); To :13134 m4Touch(59) first authored hit per monster id; Ti world.js:1371/4158 committed approach line + stalker's pause
ROW 60 | Modularization step 1 | Si ✓ · So ✓ · To ✓ · Sm ✗ · Ta ✗ · Ti ✓ | NOT | missing: Sm, Ta | evidence: Si game3.js:10386 BA2_MODULE_TABLE (23 pieces, liveness-checked at open), rendered by ba2RenderWorld in Esc menu → #menu-world (:18205); So :10503 uiSound("open") on opening; To :10503 impactSound M8/A8; Ti :18206 setInterval(ba2PollWorld,250): the ▸ marker and phase bar advance on music.barGrid() while open
ROW 61 | F-GAME-98 license-key dialog | Si ✓ · So ✓ · To ✓ · Sm ✗ · Ta ✗ · Ti ✓ | NOT | missing: Sm, Ta | evidence: Si #authprompt card (game3.js:20416, :18229 viewport-centred); So :4732 uiSound("accept") on the paid answer; To :4733 m4Touch(61); Ti (thin) presentLicenseKey on the 20 s poll (:20551)
ROW 62 | Door-harness fix | Si ✗ · So ✗ · To ✗ · Sm ✗ · Ta ✗ · Ti ✗ | NOT | missing: Si, So, To, Sm, Ta, Ti | evidence: surface FOUND but carries no harness fact — plaque at the telling door (game3.js:7521 ba1BuildDoorPlaque, :7553 re-read per approach) and the "The telling door" section of the proving report; ba1CheckRecord (:10581) returns null unconditionally, so the harness line is always "The way has not been checked yet this visit."
ROW 63 | F-GAME-105 dance emote | Si ✓ · So ✓ · To ✗ · Sm ✗ · Ta ✗ · Ti ✓ | NOT | missing: To, Sm, Ta | evidence: Si game3.js:17756 hop-bob + sway on the remote fox mesh (others see it), :17634 toast BEAT-dance; So :17633 playBeat("BEAT-dance") at the start, :840 m5DanceEdge giverVoice("joi","complete") at the close; Ti DANCE_MS=2400 window + hop phased on the shared wall clock

## Notes

**Row 43 (water cue).**
- Ti is credited to the wade pulse. washCueWade is row 43's own clock, and each pulse is heard as a ripple (m4Touch(66)). It is thin: the sound it plays is row 66's touch.
- The cue's **strength** (washCueTick cooling, game3.js:3899) is **data-only**. It is read only by the `washCue` debug accessor (:21402) and never rendered or heard. Ship 20's "cooling" claim does not count.
- To: the touch at the entry is assigned to rows 66/102 in M4 (row 43 has no M4 entry of its own). It is credited because row 43's own latch fires it. Name it as thin.
- Sm ✗. Ship 22 (WATER) added S-WATER (world.js:409) and a water halo (game3.js:20248 waterHaloK). That is the WATER feature's scent source (spillover), not the cue's leg. The cue itself wears no class.
- Ta: never assigned; nothing in the cue changes shape.

**Row 44 (sand-shaping cue). Ti is ✗ (my call).** The only timed element is the toast's 4000 ms expiry, which is the generic toast timer. The program's own M2 design refuses it ("generic toast duration not credited", DESIGN-M2-TIME §2.6 for row 43). The per-session cap of 2 is a count, not time. No M2 work for row 44 exists in the tree.
- To is thin. It is the shaping strike's own impact, heard at the cue's trigger. It keeps sounding after the cue's cap, so it belongs to the act; the baseline credited it and I kept it.
- Sm ✗: sand's S-EARTH appears only in the row-111 placement glow and the row-65 grain carrier.

**Row 45.** Sm and Ta ✗. The held sword is buildSwordInto. Q4's "sword" recipe is codified at the table level but shapeRecipe("sword") is never called at the swing (data-only). The swing changes size and nothing more.

**Row 46.** To is `seam: null` in both M4 (:421) and M4b (:501); the M6 none-landed list is confirmed. Si rests on toasts (text), which is thin. Sm and Ta: nothing.

**Row 47 (Seren).** M4's To leg did land (four m4Touch(47) sites). **Sm is still missing, so the row does NOT complete, whatever M4 claimed.**
- The M4 comment at :5628 says "the Sm leg is M3's". But M3 has no giver class (SCENT_SURFACE_CLASS: rift/frame/bore/collectible/coin/credit), and no scent call exists in the QUEST-GIVERS-S1 block.
- Ti is thin: quest-state advance and turning to face the fox, with no time mechanism of its own.

**Row 48 (Mesa).** The audio leg is **DIRECT** in this tree:
- signatureVoice's mesa branch → princeBranchSnap (game3.js:2043), fired once per monster at its scent reveal, and again at the threat-stance edge;
- the death crack at :1696;
- monsterHurt.
M1's claim holds. Identity note: in this code "the Prince" is the mesa kind (world.js:368 comment). The voice is the kind's own, not a neighbour's.

**Row 50 (Whistler).**
- The rework is verified: no freeze constants remain, and Ti rides his own motion (gesture clock, tail lag, blink, breath).
- The other five legs survived the rework.
- Caveat: the gesture clock still pauses while he stands, though not as a freeze, and breath and blink continue.
- The keeping's whistlerStageCommitted is still read by the halo strength (:9999) and the rime flecks (:9519). That is not a stillness term; it is named because THE KEEPING is superseded.

**Row 51 (WRINKLE a). The M6 Ta assignment does NOT exist for row 51.**
- No M6 call names the sand skill. trySandSet (the set: sand→glass) fires no m6VoxelBurst.
- The only shape verb near the row is tryPlace's generic `m6VoxelBurst("place")` (:13249). It fires for every placed block and belongs to row 111's placement site, so it is INDIRECT.
- Sm is likewise only row 111's scentBlockGlow at the same placement (S-EARTH for sandstone), so also INDIRECT.
- The candidate table's "all needed legs landed" (INKLING-RESULTS) covered only So.
- Ti is thin: a baseline credit for melt warmth over time.

**Row 52.** No regression; all six hold.

**Row 53.** To is `seam: null` (M4 :440, "no remote-fox landing event"). So is the generic "preview" UI tick, once per roster message; it is thin but row-named. Ta: the remote fox mesh carries no Q4/M6 recipe.

**Row 54 (WRINKLE a / identity). Ti is ✗ (my call).**
- In the source, the F-GAME-92 tag is Joy's **bounded hum** (world.js:8470; game3.js:3603 "F-GAME-92 (EE 1611): the hum's bounds and its hush"). The row-54 label "post-boss sequence" exists only in the assignment tables (M4 :436, M4B :490, CANDLEGS1 :865). Those tables site it at beginSlidersPull, which is F-GAME-136's code; F-GAME-136 is row 113, "Sliders crossing".
- The Ti credit the audit cited is the Sliders pull's delay and rise: PULL_DELAY_MS and slidersPullStep. That is row 113's mechanism, and no row-54 Ti assignment exists. The hum's time behaviour is Joy's (the row 46 family). Either way it is INDIRECT.
- So and To are credited because the tree's own row-54 assignments name those exact sites. **They carry the same identity conflict**: they are row-54-labelled legs on F-GAME-136 code. If the coordinator resolves F-GAME-92 as the hum, So and To fall too.
- **CAND-LEGS-1's "54 completed" does not hold strictly**: Sm and Ta are absent regardless. M6's "partial" is the accurate word.
- Note: demo334 (SLIDE-ON-PICKUP) moves this site to the Heart-piece pickup. "Post-boss" is literally true only in demo333 and earlier.

**Rows 55–59 (combat). Sm ✗ (my call).**
- The struck or aggroed monster's red hit-heat lerps toward STRUCK_AIR_SCENT with M3's 2 Hz danger pulse (game3.js:9969–9987). That is EE 1023 item 3 plus M3's danger state, shared by aggro and every hit.
- No row in 55–59 is assigned that leg, so it is INDIRECT for each.
- It is the most plausible candidate if the coordinator wants a single assignment, probably row 57 (monsters wear their hits) or row 56 (aggro).

**Rows 55–59, Ta ✗.** The flinch tilt and pulse (55), the recoil squash (58) and the stance lean and crouch (59) are silhouette changes. None routes through Q4/M6 (no shapeRecipe or M6 entry for these rows), and all predate the baseline that scored Ta missing.
- **Row 59 (WRINKLE a): M6's claimed completion is not supported.** So landed (M5b) and To landed, but no Sm or Ta assignment exists.
- Row 57: the HP bar's fill is a "measure", but it is not drawn through the M6 fill grammar.

**Row 60 (WRINKLE d / F-BA-3), read strictly.**
- Sm ✗: the only colour is a fixed S-GLIMMER border on the menu section's chrome (game3.js:10453, recipe :1330 `musicTint: null`). It is not the feature's scent. It routes around GROK-1B's music-tint bar, which the design itself flagged.
- Ta ✗, **data-only**: `shapeFamily: "FIGURE"` lands only as `sec.dataset.family`. No glyph is drawn for the module rows; the ■▫◩ marks are only for row 14's part rows.
- The surface itself is real: the module liveness checks run at open, and the bar-clock marker polls every 250 ms. Si, So, To and Ti stand.

**Row 62 (WRINKLE d). The surface was found; the record is absent.**
- The plaque exists at the telling door: buildTellingDoor → ba1BuildDoorPlaque (game3.js:7521), re-drawn on each approach (:7553).
- **ba1CheckRecord returns null unconditionally** (:10581; its comment says the harness runs in the outside browser suite and the page holds no record). So the door's harness line is always the constant "The way has not been checked yet this visit."
- The only live numbers on the plaque are the telling door's tellings read and waiting (the idea door's data, not the harness).
- Therefore:
  - So and To: the "door" UI tick and the A4 wood touch on opening the report ring for a section with no harness content; judged ✗.
  - Sm ✗: the S-GLIMMER accent; the telling door has no M3 class.
  - Ta ✗, data-only: dataset.family "POINTED", with "no family glyph exists in the tree" per its own comment at :10617.
  - Ti ✗: it re-reads a constant.
- The BA-1 ship's own caveat "Ta data-only" is confirmed.

**Row 63.** To is `seam: null` (M4 :424). Si is thin for the solo player: the hop and sway render on the remote mesh, so other foxes see it, while the dancer sees the toast.

**Legs I could not verify from code alone (no browser, per the brief):**
- whether any toast/beat text, plaque or menu section is legible on screen as rendered;
- audibility of the uiSound and impactSound legs (all are gated on `sfx.ctx && !sfx.muted`);
- the remote-fox legs of rows 53 and 63, which need a second connected client;
- row 61's dialog, which needs the license gateway's live answer (the paid branch is server-gated).
All "✓" above are code-path verified: the mechanism exists and is called from a player path. None was observed in play.
