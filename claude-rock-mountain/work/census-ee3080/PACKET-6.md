# CENSUS EE 3080 — PACKET-6 — claude-rock-mountain

Tree: `builds/demo333` at origin/exo `88e0a9a` (fetched this session). `grep -o 'NF_SHIP_EE:[0-9]*' builds/demo333/index.html` → **NF_SHIP_EE:3076** ✓.
Read-only detached worktree. Nothing edited, staged or stamped; no browser, no e2e. Line numbers are `builds/demo333/game3.js` (G) / `world.js` (W) unless named.
Note: exo head now also carries demo334 (NF_SHIP_EE:3078, SLIDE-ON-PICKUP). As the brief directs, this packet scores **demo333 only**.

Rule applied throughout: the per-row registries (`M4_ROWS`, `M4B_ASSIGN`, `CANDLEGS1_ROWS`, `M5_SEAMS`) are data. A leg counts only where a live call on a player path produces the sight, sound or colour. `m5Seam(row,"own")` and `candLegsSm(row,…)` are counters only (G:808, G:869), so they never count by themselves.

ROW 107 | F-GAME-132 drag re-captures | Si ✓ · So ✗ · To ✓ · Sm ✗ · Ta ✗ · Ti ✓ | NOT | missing: So, Sm, Ta | evidence: Si — pointer lock taken by dragCaptureTry (G:~18350) → the view follows the mouse; To — m4CaptureContact cause "drag" → m4Touch(107) WOOD A4 (G:18330) at pointerlockchange (G:18434), plus drag-land m4Touch(107,{force:0.3}) (G:18334); Ti — drag capture retries on the AUTO_CAPTURE_RETRY_MS 500 ms cadence while the drag is held (thin)
ROW 108 | Coin/credit audio + collection identity | Si ✓ · So ✓ · To ✓ · Sm ✓ · Ta ✓ · Ti ✓ | FP | missing: — | evidence: Si — coinFloater (G:15648) + showCreditGet card; So — sfx.coinDrop / creditFanfare at mint (G:20518/20521), defeat (G:12346), handed-down / verified / prize credits; To — Q2 coin contact sfx.impactSound("M4","A7") at defeat-flux arrival (G:12347; thin, see Notes); Sm — coinFloater S-METAL underline via scentUiAccent (G:15658, callers G:20518/20521/16131) + purse glyph S-METAL text-shadow (G:10248); Ta — shapeRecipe("credit") hex-shield + twelfths fill in the purse (G:10242–10250) and the credit emblem's rotateY turn (G:14728); Ti — ecoTick accrual mints over time (G:20505), the credit emblem turn animation, floaters live 2.1 s
ROW 109 | F-key map + action buttons + quick recall | Si ✓ · So ✓ · To ✓ · Sm ✓ · Ta ✗ · Ti ✗ | NOT | missing: Ta, Ti | evidence: Si — action bar slots / touch mirror / #btn-recall render barEntryLabel (G:19134–19175); So — recallHome sfx.travelSound("recall") (G:~19120); To — m4bTouch(109) in fireBarEntry (G:19212) + #btn-recall click (G:19465), metal for recall; Sm — candLegsRecallGlow S-METAL text-shadow on the bar's recall slot, the touch mirror (G:19157/19173) and #btn-recall (G:19466)
ROW 110 | F-GAME-133 context-sensitive mouse capture | Si ✓ · So ✗ · To ✓ · Sm ✗ · Ta ✗ · Ti ✓ | NOT | missing: So, Sm, Ta | evidence: Si — intentCaptureTry → lockPointer → the view follows the mouse; To — cause "intent" → m4Touch(110) (G:18329); Ti — INTENT_HOLDOFF_MS 2000, INTENT_PITCH_SAT_MS 500, INTENT_SPIN_WINDOW_MS 1500 time-windowed capture/release (G:18282–18296)
ROW 111 | F-GAME-134 click to place blocks | Si ✓ · So ✓ · To ✓ · Sm ✓ · Ta ✓ · Ti ✓ | FP | missing: — | evidence: tryPlace (G:13199) success path: Si — block written + chunk rebuilt + popup; So/To — sfx.impactSound(blockMaterialOf(block),"A4",0.5), the material-resolved placement thock (G:13251; one call carries both, see Notes); Sm — scentBlockGlow class shell (G:13247 → G:13179) with stepScentGlows per frame (G:20049); Ta — m6VoxelBurst("place") FILL verb (G:13249 → G:11014); Ti — the FILL frames over M6_VOXEL_VERB_MS (stepM6VoxelVerbs G:11036, called G:20056) + the 900 ms glow fade (G:13188)
ROW 112 | F-GAME-135 falling damage | Si ✓ · So ✓ · To ✓ · Sm ✗ · Ta ✗ · Ti ✓ | NOT | missing: Sm, Ta | evidence: Si — hurtPlayer → flashDamage full-screen red (G:11568) + hearts + line "The landing bites…" (G:11400); So — sfx.land on hard landings (G:11387) + the hurt sound; To — q2HurtSound no-author branch: impactSound(landingSurfaceMaterial(),"A5",amount,{fallHeight}) (G:13147), and zero-damage landings impactSound A5 by descent (G:11401); Ti — the fall accumulates descent from fallFromY over the airborne time, and damage scales with it (fallDamageFor W:1556; thin)
ROW 113 | F-GAME-136+137 Sliders first crossing + infinite world | Si ✓ · So ✓ · To ✓ · Sm ✗ · Ta ✗ · Ti ✓ | NOT | missing: Sm, Ta | evidence: (demo333: the pull arms on Guardian defeat, onMonsterDefeated G:12342 → beginSlidersPull G:12322) Si — doCross realm crossing to Best Willow + toast (G:12334–12335); So — travelSound("sliders") rise, then the land thump (G:12324/12332); To — m4Touch(113) landing contact (G:12333); Ti — PULL_DELAY_MS 4000 maturing pull with the rising sound for its whole length (G:12321, checked G:12339)
ROW 114 | F-GAME-138 text 40% larger | Si ✓ · So ✗ · To ✗ · Sm ✗ · Ta ✗ · Ti ✗ | NOT | missing: So, To, Sm, Ta, Ti | evidence: Si — textscale.js + the --nf-text CSS multiplier (page3.html, e.g. #ee-line font-size calc) applied to HUD text
ROW 115 | F-GAME-139 board panel not busy | Si ✓ · So ✓ · To ✓ · Sm ✗ · Ta ✗ · Ti ✗ | NOT | missing: Sm, Ta, Ti | evidence: Si — boardfold.js BOARD_GROUPS folds + labelled status lines (G:15940ff); So — toggleBoard sfx.uiSound open/close (G:16395); To — m4Touch(115) WOOD A4 (G:16396)
ROW 116 | F-GAME-140 menu row not busy | Si ✓ · So ✓ · To ✓ · Sm ✗ · Ta ✗ · Ti ✗ | NOT | missing: Sm, Ta, Ti | evidence: Si — menufold.js MENU_PRIMARY / MENU_MORE fold (page3.html F-GAME-140 block); So — toggleMenu sfx.uiSound open/close (G:17346); To — m4Touch(116) (G:17347)
ROW 117 | F-GAME-141 EE pill never covered | Si ✓ · So ✗ · To ✗ · Sm ✗ · Ta ✓ · Ti ✗ | NOT | missing: So, To, Sm, Ti | evidence: Si — #ee-line always shown on the title row (G:19616, page3.html:311/1331); Ta — shapeRecipe("ee-pill") → " ◆" glyph appended when the live epoch is past the ship EE (G:19620–19621; thin, and the data-shape attribute is data-only)
ROW 118 | F-GAME-142 stored flux speeds the melt | Si ✓ · So ✓ · To ✗ · Sm ✗ · Ta ✗ · Ti ✓ | NOT | missing: To, Sm, Ta | evidence: Si — applyMelt cells + chunk rebuild, continued by stepMeltFlow (G:3770); So — sfx.meltVoice({…, cap}) where cap = meltDeltaCap(eco.tokens): stored flux lowers the start pitch and lengthens the glide 1.0→1.5 s (G:12422 → meltRecipe G:627–629); Ti — M2 meltFlowOpen/meltFlowTick on the 120 ms thermalTick at the flux-set rate (G:12376, G:3763–3780)
ROW 119 | F-GAME-143 travel is legible | Si ✓ · So ✓ · To ✓ · Sm ✗ · Ta ✗ · Ti ✓ | NOT | missing: Sm, Ta | evidence: Si — travelLineStep #travelline names the act + scope per frame (G:7574, called G:20199); So — Q3 sfx.travelSound per travel verb (recall/sliders/rift/hop); To — m4Touch(119) at the slide landing (G:12333), endTransit crossing (G:14022) and the dial/hop landing (G:14478); Ti — the line follows travel state each frame (rift open → crossing → gone)
ROW 120 | F-GAME-144 music flows with events | Si ✓ · So ✓ · To ✗ · Sm ✗ · Ta ✗ · Ti ✓ | NOT | missing: To, Sm, Ta | evidence: Si — #musictint frame per music state via q5ApplyMusicTint (G:10260, applied on the transition seam G:2702); So — music controller states BASE/EXPLORE/TRANSIT/FIGHT/BOSS (music.js + G:2388ff); Ti — MUSIC_EXPLORE_AFTER_S 10 s walk accumulator, MUSIC_XFADE_S crossfades, tint pulse/sweep keyframes 2.4 s / 3.6 s
ROW 121 | Graphics #6 — portal frames (call: Workshop viewport-pane identity) | Si ✓ · So ✗ · To ✓ · Sm ✓ · Ta ✗ · Ti ✗ | NOT | missing: So, Ta, Ti | evidence: Si — per-pane live views at play frame rate (G:14150ff); To — m4bTouch(121) in useViewport (G:14387), reached from the click (G:18564) and F (G:18933); Sm — viewportFrameColor → scentSurfaceTint(…, S-GLIMMER) on the pane frame bars (G:14148)
ROW 122 | Graphics #7 — the visual bar (visualbar.js) | Si ✓ · So ✗ · To ✗ · Sm ✗ · Ta ✗ · Ti ✗ | NOT | missing: So, To, Sm, Ta, Ti | evidence: Si — q6RenderVisualBar renders surfaceRecipe("visualbar") lines in the Esc menu on toggleMenu (G:10335, G:17348); the record is honest-empty (q6VisualBarRecord returns null, G:10323), so the surface always reads "not yet judged / not yet walked"
ROW 123 | Graphics #8 — video tuning surface | Si ✓ · So ✓ · To ✗ · Sm ✗ · Ta ✗ · Ti ✗ | NOT | missing: To, Sm, Ta, Ti | evidence: Si — VIDEO_TUNING sliders (fov, fog, brightness, stars, sky, galaxy, bob) applied live (G:4471ff, handlers G:17981–18027); So — sfx.uiSound("preview",{value}) on each slider input (G:17982 etc.)
ROW 124 | Gameplay #1 — CX5-1 The Blow Lands | Si ✓ · So ✓ · To ✓ · Sm ✓ · Ta ✗ · Ti ✓ | NOT | missing: Ta | evidence: (CX5-1 = commit 5fde857: the F-GAME-94/95/96 conjunction, popup cut) Si — HP bar wear + strike flinch + recoil on the landed strike (applyStrikeHit G:12644 / tryStrike); So — sfx.monsterHurt on hurtSeq advance; To — m4StrikeContact landed-strike impact (G:12638) + the Q2 strike impact; Sm — the struck monster lerps toward S-DANGER #ff2418 with the 2 Hz scentDangerPulse breath for 700 ms after the hit (G:9972–9986; thin); Ti — STRIKE_FLINCH_TICKS / RECOIL_TICKS countdowns + the 700 ms heat decay
ROW 125 | Gameplay #2 — CX5-2 The Threat Presents | Si ✓ · So ✓ · To ✓ · Sm ✗ · Ta ✗ · Ti ✓ | NOT | missing: Sm, Ta | evidence: Si — monsterThreatStance lean/crouch/shift applied per frame (W:1310, G:10117–10129); So — sfx.signatureVoice at the stance's first edge (G:10119–10121); To — m4Touch(125) on the first authored hit per monster id (m4HurtContact G:13134 via q2HurtSound G:13138); Ti — the stance follows engaged/aggro and reengageTicks over the fight; CX5-2's startle window smallOneStartleWindowAt (W:6782)
ROW 126 | Gameplay #3 — mouse auto-capture cut leg | Si ✓ · So ✗ · To ✓ · Sm ✗ · Ta ✗ · Ti ✓ | NOT | missing: So, Sm, Ta | evidence: Si — autoCaptureStep locks on movement intent, so the view follows the mouse (G:~18395); To — cause "auto" → m4Touch(126) (G:18328); Ti — AUTO_CAPTURE_RELEASE_MS 750 ms stillness auto-release, cooldown 1300 ms, retry 500 ms (G:18264–18266)
ROW 127 | Gameplay #4 — CX5-3 The Hit You Take Is Readable | Si ✓ · So ✓ · To ✓ · Sm ✗ · Ta ✗ · Ti ✓ | NOT | missing: Sm, Ta | evidence: Si — hitLitForMonster: the last landed hit's author stands lit, emissive ×2.4, shown regardless of phase (G:9954–9967); So — the hurt sound (q2HurtSound); To — impactSound("M1","A2",amount,{sourceMaterial: materialForKind(author.kind)}): the hit taken, edged by the author's material (G:13146); Ti — the lit window lasts from the hit until the author's next action can land (W:1321ff)
ROW B-1 | Gameplay #5 — dopamine D2+D3 | Si ✓ · So ✓ · To ✓ · Sm ✓ · Ta ✗ · Ti ✓ | NOT | missing: Ta | evidence: Si — D2 defeat-flux coinFloater on every defeat (G:12353), D3 brought-home counter floater on first meets (G:5296); So — coinDrop at the kill (G:12346), sfx.chime at the first meet (G:5294); To — Q2 coin contact impactSound("M4","A7") (G:12347) + collectible glimmer tick impactSound("M8","A7") (G:5295); Sm — defeat floater wears the defeated kind's scent class (G:12353), meeting floater S-GLIMMER (G:5297); Ti — D2's flux credited through the accrual path; floaters rise and expire over 2.1 s (thin)
ROW D-2 | CX5-3 amendment — off-screen orange flash | Si ✓ · So ✓ · To ✓ · Sm ✗ · Ta ✗ · Ti ✓ | NOT | missing: Sm, Ta | evidence: Si — flashOffscreenHit orange #offhit wash on an off-screen/occluded authored hit (G:11580, chosen at G:11707); So — m5Seam("D-2","ui","refuse") plays the thud on the flash event (G:11581); To — m4Touch("D-2") for off/occluded hits (G:13135); Ti — 0.9 → 0 opacity over 0.7 s per hit (thin)
ROW 161 | Worldgen — large-scale caves and mountains | Si ✓ · So ✗ · To ✗ · Sm ✗ · Ta ✗ · Ti ✗ | NOT | missing: So, To, Sm, Ta, Ti | evidence: Si — mountainLiftAt (MOUNTAIN_CELL 112, PEAK_LIFT 17, W:2242–2271) + the cave carve in generation, rendered as terrain

**Tally:** FP 2 of 24 (rows 108, 111); NOT 22.

## Notes

**Per row:**
- **107 / 110 / 126 — So (indirect).** The one sound at the capture edge is `m5Seam(85,"ui","press")`, which is row 85's (F-GAME-123) seam and fires on every capture (G:18435). These three rows record only `m5Seam(n,"own")` counters there. No sound of their own exists, so So is ✗ as indirect spillover from row 85. The same edge does play each row's own M4 touch (To ✓).
- **107 Ti (thin):** this rests on the 500 ms retry cadence while a canvas-origin drag is held, a timing loop rather than a visible change.
- **107/110/126 Si:** the only seen effect is that the view follows the mouse once captured. There is no capture indicator of their own.
- **108 To (thin), leg by leg:**
  - The only coin contact sound is the Q2 "coin contact — metal's tiny tick" at defeat-flux arrival (G:12347).
  - Minted coins and credits (ecoTick) arrive with no contact or touch act at all.
  - That tick sits at the defeat site, which B-1 also uses (counted once per row, but it is the same call).
- **108 wrinkle (c):** both M3 (coinFloater underline / purse glow) and CAND-LEGS-1 (`candLegsSm(108,…)` at G:20522–20523, a counter) credit row 108's Sm. The live Sm is the floater underline (G:15658) and the purse glyph glow (G:10248). The CAND-LEGS-1 call adds no colour of its own. **Sm counted once ✓, and it is wired to the collection surface (the mint-arrival floaters).**
- **109 — the ship 21 / M6 "complete" claim does not hold.**
  - Ta: the bar and recall key are text labels only. fkeys.js has no shape and no shapeRecipe reaches the bar.
  - Ti: the bar has no mechanism that changes over time. Recall's travel is travel's own mechanism (indirect).
- **111 So/To:** both legs rest on the one placement thock (`impactSound(material,"A4")`). It is the shipped placement sound (So) and is resolved by the placed block's material (To). Thin, because one call carries two legs.
- **111 Ti is NOT envelope-only.** The audit's concern doesn't apply in demo333: Ti rests on the M6 FILL voxel verb animating over M6_VOXEL_VERB_MS (stepped per frame, G:20056) and the 900 ms class-glow fade (G:20049). Both are the placed block's own visible change over time.
- **112 Ti (thin):** damage grows with the descent accumulated over the fall. The red flash fade is shared hurt UI, not counted. Sm ✗: flashDamage's red is generic damage UI, not a scent-class mechanism.
- **113:** scored exactly as demo333 stands. The pull arms on Guardian defeat (G:12342). The SLIDE-ON-PICKUP change is in demo334, not here. B-b travel wiring is not built. The "infinite world" half (F-GAME-137, world.js) contributes Si only.
- **114:** textscale.js has no clock, sound, colour or shape. Only Si is present.
- **115 / 116:** the folds have no CSS transition or animation (page3.html F-GAME-139/140 blocks), so Ti ✗. To is on the panel's open/close (toggleBoard/toggleMenu), not on the fold toggle itself. Thin but on the row's own surface.
- **117 — wrinkle (b): the missing leg is So.**
  - M5's So call `m5Seam(117,"ui","preview",…)` (G:19622) runs once at module top level during page load. At that point `sfx.ctx` is null: the AudioContext is created only by `sfx.unlock()`, which is registered as a gesture listener in this same module (G:3444). `sfx.uiSound` then returns the recipe without sounding (G:2223), so the leg is **data-only**.
  - I could not prove from code alone that no loader path unlocks audio before this line. The listener's registration in the same module makes it effectively certain.
  - Ta (thin): only the " ◆" glyph shows. The `data-shape` attribute has no CSS rule in page3.html (data-only), and the w 1.12 proportion is not rendered.
  - Ti ✗: the epoch comparison runs once at load and never updates in session.
  - To: no seam (`M4_ROWS[117].seam` is null). Sm: no scent accent on #ee-line.
- **118 — wrinkle (d), every leg checked:**
  - **To ✗:** W-2 (EE 2919) retired the row's `m4Touch(118)` and `m5Seam` calls at the melt site (comment at G:12416–12421). No other `m4Touch(118)` or `m4bTouch(118)` exists. `M4_ROWS[118]` is a live record with no call, so data-only.
  - **So ✓:** carried by row 105's melt voice, but its pitch and length are sized by this row's own variable, the flux cap. `m5MeltDuration` (G:823) is defined and **never called** (data-only), so it isn't counted.
  - **Sm ✗:** the thermal tint is a warmth multiplier, not a scent class.
  - **Ta ✗:** no melt verb in M6_VOXEL_VERBS (dig/place/break only).
- **119 — row 21's surface (W-4):** **not found in demo333.**
  - No code or comment assigns a "row 21" surface to row 119 or the travel line. The only "W-4" in the tree is the colourblind gear-tier markers (economy.js:687, page3.html:436), a different item.
  - The travel line (#travelline) is F-GAME-143's own surface.
  - Sm ✗: the rift ring's S-GLIMMER tint belongs to the rift/portal surface, not the travel line (counting it here would be indirect).
- **120 Sm ✗:** the #musictint hues (cool/violet/ember/crimson, G:10267) are Q5's own table, not scent classes. To has no seam by design (M4 and M4b both null).
- **121 — identity call: Workshop viewport pane.** Commit fc823fd names the item "Graphics #6 — portal frames at play frame rates (graphics half of F-GAME-125): frame-locked pane rotation (120 ms gate and viewportPaneLast deleted…)". That is the Workshop viewport-pane identity, not the breathing rift ring.
  - Ti ✗ under that identity: the pane refresh is a render cadence. What changes is the remote scene, which is indirect.
  - Under the rift-ring identity, Ti would be ✓ (the breathing ring), but I judge that ring a different row's surface.
  - So ✗: useViewport plays no sound but the M4b touch (To).
- **122:** the visual bar is honest-empty by construction. visualbar.js "renders nothing, judges nothing". The menu surface always shows "not yet judged". The Q6 surface (EE 2523) is verified present and rendered.
  - Its only sound is the menu's open/close (row 116 / Q3), which is indirect.
- **123 — To ✗ (dead code):** every `m4Touch(123,{})` (G:17982, 17989, 17996, 18003, 18010, 18017, 18027) sits **after `//` on the same line**, inside the Q3 comment, so none ever runs. Without that, the row has only Si and So.
  - Ti ✗: the settings apply live, but the surface doesn't change over time. The bob amplitude only scales walking's own bob, which is indirect. The baseline credited Ti; the tree doesn't support it.
- **124:**
  - Sm (thin): the scent atlas's S-DANGER state with its 2 Hz pulse fires on this row's own event (the landed blow, 700 ms heat). The same heat path also serves aggro.
  - Ta ✗: the recoil squash and flinch are Si. No shape-language (Q4/M6) descriptor fires on a landed blow.
- **125 — wrinkle (a), M6's completion claim does not hold:**
  - **Sm ✗:** the danger lerp follows `m.aggro` (heat 0.38) and recent hits only. A thing that is merely engaged shows the threat stance with no colour change. The leg is partial and comes from a neighbouring path.
  - **Ta ✗:** M6_SILHOUETTE_KEYS are strings, data-only. The stance crouch/lean is Si.
- **127 Sm ✗:** the hitLit leg raises emissive intensity only ("rides intensity only — the heat loop owns colour", G:9967). No scent colour marks the author.
- **B-1:**
  - Ta ✗: the Q4 archetype silhouettes (shapeRecipe("collect"), G:5349) belong to the collectible figure's mesh (row 12's surface), not to D2/D3's floaters or chime. That would be indirect.
  - To: both ticks are Q2 contact sounds at D2/D3's own sites.
- **D-2:** Sm ✗, because the orange is the flash's information hue, not a scent class. Ti (thin): a 0.7 s CSS opacity fade.
- **161:**
  - Ta ✗ overturns the baseline's credit: landform geometry is Si, and no shape-language class exists for terrain.
  - So / To / Sm ✗: no cave or mountain sound, contact or scent anywhere in game3.js.
  - Ti ✗: generation is static.

**General:**
- **Could not verify from code alone:**
  - Whether each sound is audible over the mix.
  - Whether each tint, glyph or animation is visibly readable in play. No browser or e2e was used.
  - Row 117's load-order claim (above).
- **Thin legs, collected:**
  - 107 Ti
  - 108 To
  - 111 So/To (one call)
  - 112 Ti
  - 117 Ta
  - 124 Sm
  - B-1 Ti
  - D-2 Ti
- **Data-only legs, collected:**
  - 117 So (load-time seam, no AudioContext)
  - 117 Ta's data-shape attribute
  - 118 To (`M4_ROWS[118]` with no call) and 118 `m5MeltDuration` (unused)
  - 123 To (calls commented out)
  - 122's record (always null)
  - 125 Ta silhouette keys
