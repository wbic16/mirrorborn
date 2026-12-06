import re
P="/home/wbic16/nova-fox/builds/demo310/game3.js"
s=open(P).read()
def rep(old,new,cnt=1):
    global s
    assert s.count(old)==cnt,(s.count(old),old[:80])
    s=s.replace(old,new,1)

block = r'''// Q2-IMPACT-END
// ===== M4B-ASSIGN-BEGIN =====
// M4b (EE 2876): the M4 remainder — touch->sound assignments for the rows M4 (demo307)
// left unseamed or never carried. ONLY the shipped vocabulary (A1-A7, M1-M8) and the
// shipped resolvers (materialForKind / materialForBlockName) — A8/A9/A10/M9 are M4's
// and are not redefined here (composition: the consumer composes M4 then M4b). Every
// row is a named record: a landed one carries its seam text; a confirmed-unseamed one
// carries the searched evidence (never forced). mat: "kind:<k>" through materialForKind,
// "ctxkind" the caller's monster kind through materialForKind, "ground" the shipped
// ground default through materialForBlockName, "fixed:<M>" ONLY where no resolver has the
// subject (the coin and the license in hand are metal, as the shipped coin seam says).
const M4B_ASSIGN = {
  2:  { fam: "M4B-F6", feature: "Customizable player forms", action: "A4", mat: "kind:fox", force: 0.5, seam: "btn-form-apply success + btn-form-clear (the form taken on / taken off)" },
  9:  { fam: "M4B-F6", feature: "Flight gate", action: "A7", mat: "fixed:M4", force: 0.5, seam: "the purchase board read-back: the flight gate turns true after a read that found it false (the license arrives in hand); the first read only records the standing state" },
  27: { fam: "M4B-F6", feature: "F-GAME-60 Hall boss exits", action: "A2", mat: "kind:guardian", force: 0.4, seam: "slidersPullCross: the Hall lets go (the exit beat of the guardian encounter)" },
  28: { fam: "M4B-F6", feature: "F-GAME-61 Hall boss challenge", action: "A2", mat: "kind:guardian", force: 0.7, seam: "the guardian's own landed-hit branch in the contact step (first landed hit of an encounter)" },
  30: { fam: "M4B-F1", feature: "F-GAME-44 no dead zone in the bubble", action: "A7", mat: "ctxkind", force: 0.4, seam: "syncMonsterMeshes: a monster's engaged/aggro edge (the bubble's admission event)" },
  54: { fam: "M4B-F6", feature: "F-GAME-92 post-boss sequence", action: "A2", mat: "kind:guardian", force: 0.5, seam: "beginSlidersPull: the grip takes hold at the guardian's defeat" },
  67: { fam: "M4B-F6", feature: "Historic variants (67/70/72)", action: "A4", mat: "ground", force: 0.4, rows: [67, 70, 72], seam: "the #variant-go press, riding the same listener as Q3's uiSound as its own impactSound call (one site, one sound, three rows)" },
  70: { alias: 67 }, 72: { alias: 67 },
  89: { fam: "M4B-F3", feature: "Token economy core (touch leg)", action: "A7", mat: "fixed:M4", force: 0.5, seam: "ecoTick's spew arrival (minted.tokensSpewed) and the daily prize draw's win" },
  106: { fam: "M4B-F5", feature: "F-GAME-131 phone screen busyness", action: "A4", mat: "ground", force: 0.45, seam: "the always-on touch row's own touch handlers: tBtn (jump/strike/more), the run stone's touchstart, the recall stone's click" },
  109: { fam: "M4B-F5", feature: "F-key map + action buttons + quick recall", action: "A4", mat: "recallmetal", force: 0.5, seam: "fireBarEntry (the single action-button firing site) and #btn-recall's click; metal for the recall key" },
  121: { fam: "M4B-F6", feature: "Graphics #6 portal frames", action: "A4", mat: "ground", force: 0.4, seam: "useViewport: the hand on a viewport frame (the one frame contact in the tree)" },
  // ---- confirmed unseamed (searched, not forced) ----
  7:   { fam: "M4B-F4", feature: "Music wiring MW-1..MW-4", seam: null, why: "no contact event of its own: the music controller (game3.js music block) is driven by other features' state (musicResolveStateEx) and never touches impactSound; every event it answers is another row's seam" },
  11:  { fam: "M4B-F6", feature: "G-12 portraits", seam: null, why: "portraits are canvases drawn by drawPortraitFor; no click/selection listener exists on #portrait, #intro-portrait, #banter-portrait or #joy-portrait" },
  13:  { fam: "M4B-F6", feature: "X-factor game surfaces", seam: null, why: "the surface is a network answer rendered as a toast (xFactorLogin); no hand contact point exists, and the grant's arrival is row 9's seam" },
  46:  { fam: "M4B-F4", feature: "F-GAME-87 Joy hum cue", seam: null, why: "the hum and its dance cue are Joy's own sounding (humTone, BEAT-dance toast); nothing the fox touches" },
  68:  { fam: "M4B-F6", feature: "Telemetry client emitter", seam: null, why: "srSend exists, but the stream emits twice a second while connected and is a witness never a gate; a contact sound per packet would be a nuisance, not the feature's touch" },
  75:  { fam: "M4B-F6", feature: "F-GAME-119 landscape + viewport grid", seam: null, why: "F-GAME-119 is page3.html CSS layout (landscape media queries and the panel grid); game3.js has no grid-cell focus/select handler, and a landing on 'gridded terrain' is every landing (Q2's shipped seam), not this row's" },
  120: { fam: "M4B-F4", feature: "F-GAME-144 music flows with events", seam: null, why: "the flow is state arithmetic (exploreWalkS, bossOn, battleOn) feeding the music controller; no downbeat-contact event distinct from the events' own seams" },
  122: { fam: "M4B-F6", feature: "Graphics #7 the visual bar", seam: null, why: "the visual bar is a menu surface with an honest-empty record (q6VisualBarRecord returns null); it renders on the menu's open, which Q3's uiSound already sounds; no control of its own" },
};
// Pure resolution: (row, ctx) -> { row, rows, material, action, force, opts, recipe } or null.
function m4bResolve(row, ctx = {}) {
  let rec = M4B_ASSIGN[row];
  if (!rec) return null;
  if (rec.alias) rec = M4B_ASSIGN[rec.alias];
  if (!rec || !rec.seam || !rec.action) return null;
  let material;
  if (rec.mat === "ctxkind") material = materialForKind(ctx.kind);
  else if (rec.mat === "ground") material = materialForBlockName("");
  else if (rec.mat === "recallmetal") material = ctx.recall ? "M4" : materialForBlockName("");
  else if (typeof rec.mat === "string" && rec.mat.indexOf("kind:") === 0) material = materialForKind(rec.mat.slice(5));
  else if (typeof rec.mat === "string" && rec.mat.indexOf("fixed:") === 0) material = rec.mat.slice(6);
  else return null;
  const force = Object.prototype.hasOwnProperty.call(ctx, "force") ? Number(ctx.force) : rec.force;
  const recipe = impactRecipe(material, rec.action, force, {});
  if (!recipe) return null; // force 0 / unknown axis: the whiff rule survives
  return { row: String(row), rows: rec.rows || [row], family: rec.fam, material, action: rec.action, force: Math.max(0, Math.min(1, Number(force) || 0)), recipe };
}
// The one seam call every M4b site makes; typeof-guarded (the unit harness has no sfx).
function m4bTouch(row, ctx = {}) {
  if (typeof sfx === "undefined" || !sfx || typeof sfx.impactSound !== "function") return null;
  const a = m4bResolve(row, ctx);
  if (!a) return null;
  const r = sfx.impactSound(a.material, a.action, a.force, {});
  if (r && sfx.stats && sfx.ctx && !sfx.muted) {
    sfx.stats.m4bTouches = (sfx.stats.m4bTouches || 0) + 1;
    sfx.stats.m4bRows = sfx.stats.m4bRows || {};
    for (const n of a.rows) sfx.stats.m4bRows[n] = (sfx.stats.m4bRows[n] || 0) + 1;
  }
  return r;
}
const M4B_TOUCH_ROW = new Set(["t-jump", "t-strike", "t-more"]); // row 106: the always-on dock's tBtn buttons (run and recall have their own handlers)
const m4bAdmitted = new Set(); // row 30: monster ids currently inside the bubble (engaged/aggro)
let m4bGuardianHitHeld = false; // row 28: the first landed hit of the current guardian encounter has sounded
let m4bFlightHeld = null; // row 9: null until the first board read records the standing state
// ===== M4B-ASSIGN-END =====
'''
rep("// Q2-IMPACT-END\n", block)

# row 30
rep("    seen.add(m.id);\n    if (syncHpBarSprite(m)) barSeen.add(m.id);",
    "    seen.add(m.id);\n    { // M4b (EE 2876): row 30 — the bubble's edge is touched at admission (the engaged/aggro edge)\n      const adm = !!(m.engaged || m.aggro);\n      if (adm && !m4bAdmitted.has(m.id)) { m4bAdmitted.add(m.id); m4bTouch(30, { kind: m.kind }); }\n      else if (!adm && m4bAdmitted.has(m.id)) m4bAdmitted.delete(m.id);\n    }\n    if (syncHpBarSprite(m)) barSeen.add(m.id);")
# row 2
rep("      persistForm();\n      formPublish(text, formState.appliedAt);\n      formAnimT = 0; formFrameIdx = 0;\n      refreshFormSurfaces();\n      formNote(r.standing.leeway",
    "      persistForm();\n      m4bTouch(2, {}); // M4b (EE 2876): row 2 — the form taken on\n      formPublish(text, formState.appliedAt);\n      formAnimT = 0; formFrameIdx = 0;\n      refreshFormSurfaces();\n      formNote(r.standing.leeway")
rep("      clearForm(formState);\n      persistForm();\n      queueEcoLine(BACKEND.formCoord, formOffLine(playerName, Date.now()));",
    "      clearForm(formState);\n      persistForm();\n      m4bTouch(2, {}); // M4b (EE 2876): row 2 — the form taken off\n      queueEcoLine(BACKEND.formCoord, formOffLine(playerName, Date.now()));")
# row 9
rep("        BACKEND.purchaseRows = parsePurchaseBoard(text);\n",
    "        BACKEND.purchaseRows = parsePurchaseBoard(text);\n        { // M4b (EE 2876): row 9 — the license arrives in hand: the gate turns true after a read that found it false\n          const g9 = flightUnlocked(eco, BACKEND.sessionPaid, BACKEND.purchaseRows, playerName).ok;\n          if (m4bFlightHeld === null) m4bFlightHeld = g9;\n          else if (g9 && !m4bFlightHeld) { m4bFlightHeld = true; m4bTouch(9, {}); }\n          else if (!g9) m4bFlightHeld = false;\n        }\n")
# rows 54, 27
rep("  sfx.travelSound(\"sliders\"); // Q3 (EE 2482): the pull rises for the whole PULL_DELAY_MS — being taken sounds taken (V3)\n",
    "  sfx.travelSound(\"sliders\"); // Q3 (EE 2482): the pull rises for the whole PULL_DELAY_MS — being taken sounds taken (V3)\n  m4bTouch(54, {}); // M4b (EE 2876): row 54 — the grip takes hold at the guardian's defeat\n")
rep("  doCross({ type: \"realm\", realmId: \"willow\" }, {});\n}\nfunction slidersPullStep",
    "  doCross({ type: \"realm\", realmId: \"willow\" }, {});\n  m4bTouch(27, {}); // M4b (EE 2876): row 27 — the Hall lets go (the exit beat)\n}\nfunction slidersPullStep")
# row 28
rep("        if (m.kind === \"guardian\") {\n          playBeat(\"BEAT-guardian-contact\");\n",
    "        if (m.kind === \"guardian\") {\n          playBeat(\"BEAT-guardian-contact\");\n          if (!m4bGuardianHitHeld) { m4bGuardianHitHeld = true; m4bTouch(28, {}); } // M4b (EE 2876): row 28 — the challenge's first landed hit, at the boss's own site\n")
rep("function setGuardianEncounter(on) {\n  if (state.guardianEncounter === on) return;\n  state.guardianEncounter = on;\n",
    "function setGuardianEncounter(on) {\n  if (state.guardianEncounter === on) return;\n  state.guardianEncounter = on;\n  if (!on) m4bGuardianHitHeld = false; // M4b (EE 2876): row 28 — the next encounter's first hit sounds again\n")
# row 67/70/72
rep("    sfx.uiSound(\"press\", isFinite(era) && era > 0 ? { era } : {});\n",
    "    sfx.uiSound(\"press\", isFinite(era) && era > 0 ? { era } : {});\n    m4bTouch(67, {}); // M4b (EE 2876): rows 67/70/72 — the contact leg rides this same listener as its own impactSound call\n")
# row 89
rep("  if (minted.tokensSpewed) coinFloater(`+${minted.tokensSpewed} flux spewed for the world`);\n",
    "  if (minted.tokensSpewed) { coinFloater(`+${minted.tokensSpewed} flux spewed for the world`); m4bTouch(89, {}); } // M4b (EE 2876): row 89 — a spew arrival is a coin met\n")
rep("    if (prize.won && prize.credits > 0) { sfx.creditFanfare(); showCreditGet(prize.credits); }",
    "    if (prize.won && prize.credits > 0) { sfx.creditFanfare(); showCreditGet(prize.credits); m4bTouch(89, {}); } // M4b (EE 2876): row 89 — the draw's prize claimed;")
# row 106
rep("    if (state.splash) { dismissSplash(); return; }\n    fn();\n  }, { passive: false });",
    "    if (state.splash) { dismissSplash(); return; }\n    if (M4B_TOUCH_ROW.has(id)) m4bTouch(106, {}); // M4b (EE 2876): row 106 — the hand on the touch row\n    fn();\n  }, { passive: false });")
a="$(\"t-run\").addEventListener(\"touchstart\", (e) => {\n"
assert s.count(a)==1
s=s.replace(a, a+"  m4bTouch(106, {}); // M4b (EE 2876): row 106 — the hand on the run stone\n",1)
rep("  if (tRecall) tRecall.addEventListener(\"click\", () => recallHome());",
    "  if (tRecall) tRecall.addEventListener(\"click\", () => { m4bTouch(106, {}); recallHome(); }); // M4b (EE 2876): row 106 — the hand on the recall stone")
# row 109
rep("function fireBarEntry(entry) {\n  if (!entry) return;\n",
    "function fireBarEntry(entry) {\n  if (!entry) return;\n  m4bTouch(109, { recall: entry.t === \"recall\" }); // M4b (EE 2876): row 109 — the hand on an action button (metal for the recall key)\n")
rep("$(\"btn-recall\").addEventListener(\"click\", () => recallHome());",
    "$(\"btn-recall\").addEventListener(\"click\", () => { m4bTouch(109, { recall: true }); recallHome(); }); // M4b (EE 2876): row 109 — the quick-recall key, metal")
# row 121
rep("function useViewport(vm) {\n  if (!vm) return;\n",
    "function useViewport(vm) {\n  if (!vm) return;\n  m4bTouch(121, {}); // M4b (EE 2876): row 121 — the hand on a viewport frame\n")
open(P,"w").write(s)
print("ok")
