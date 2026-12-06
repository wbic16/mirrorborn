
// ===== EE 2869 — M4: the touch -> sound assignment pass (PIN-M4-*) =====
{
  const g4 = readFileSync(new URL("./game3.js", import.meta.url), "utf8");
  const q0 = g4.indexOf("// Q2-IMPACT-BEGIN"), q1 = g4.indexOf("// Q2-IMPACT-END");
  const blk4 = q0 >= 0 && q1 > q0 ? g4.slice(q0, q1) : "";
  let V = null;
  try {
    V = new Function("WHISTLE_SEMITONES", "whistleNoteHz",
      blk4 + "; return { IMPACT_MATERIALS, IMPACT_ACTIONS, impactRecipe, M4_ROWS, m4Resolve, materialForKind, materialForBlockName };")(WHISTLE_SEMITONES, whistleNoteHz);
  } catch (e) { V = null; }
  const between = (a, b) => { const i = g4.indexOf(a); if (i < 0) return ""; const j = g4.indexOf(b, i + a.length); return j < 0 ? "" : g4.slice(i, j); };
  // Mock sfx for the seam-counter pins: records every impactSound call.
  const mk = () => { const calls = []; return { calls, sfx: { ctx: {}, muted: false, stats: {}, impactSound(m, a, f, o) { calls.push({ m, a, f }); return V.impactRecipe(m, a, f, o || {}); } } }; };
  const fn = (name, from, to, params, extra) => { try { return new Function(...params, between(from, to) + "; return " + name + ";"); } catch (e) { return null; } };
  const touchSrc = between("function m4Touch(", "let m4AutoSwing");
  const mkTouch = (sfx) => new Function("sfx", "m4Resolve", touchSrc + "; return m4Touch;")(sfx, V && V.m4Resolve);
  const strikeSrc = between("function m4StrikeContact(", "function applyStrikeHit(");
  const hurtSrc = between("function m4HurtContact(", "function q2HurtSound(");
  const DESIGN_ROWS = [55,57,58,45,56,59,92,125,24,77,79,96, 5,66,101,102,103,104,161,74,113,119,23,10, 51,89,117,49,18,118, 1,47,61,63,46,83,120,7, 90,99,100,114,115,116,106,109,85,107,110,126, 95,27,28,54,29,31,26,9,2,11,13,35,37,53,67,70,72,68,82,97,98,121,122,123,"D-2"].map(String);
  const wired = V ? Object.keys(V.M4_ROWS).filter((k) => V.M4_ROWS[k].seam) : [];
  const unseamed = V ? Object.keys(V.M4_ROWS).filter((k) => !V.M4_ROWS[k].seam) : [];

  check("PIN-M4-recipe-a8: A8 step resolves with the designed envelope (attack 0.005, decay 0.05, body 0.15), force-scaled, and is not tail/sustained",
    !!V && (() => { const r = V.impactRecipe("M2", "A8", 0.5); return !!r && r.attack === 0.005 && r.decay === 0.05 && V.IMPACT_ACTIONS.A8.body === 0.15 && !r.tail && !r.sustained && V.impactRecipe("M2", "A8", 0.9).gain > r.gain; })());
  check("PIN-M4-recipe-a9: A9 break resolves (attack 0.004, decay 0.30, body 0.40) and carries tail:true — A1..A8 stay tail:false",
    !!V && (() => { const r = V.impactRecipe("M3", "A9", 0.6); return !!r && r.attack === 0.004 && r.decay === 0.30 && V.IMPACT_ACTIONS.A9.body === 0.40 && r.tail === true && ["A1","A2","A3","A4","A5","A6","A7","A8"].every((a) => V.impactRecipe("M3", a, 0.6).tail === false); })());
  check("PIN-M4-recipe-a10: A10 hold resolves (attack 0.050, decay 0.40, body 0.50) and carries sustained:true — A1..A9 stay sustained:false",
    !!V && (() => { const r = V.impactRecipe("M1", "A10", 0.6); return !!r && r.attack === 0.05 && r.decay === 0.40 && V.IMPACT_ACTIONS.A10.body === 0.50 && r.sustained === true && ["A1","A2","A3","A4","A5","A6","A7","A8","A9"].every((a) => V.impactRecipe("M1", a, 0.6).sustained === false); })());
  check("PIN-M4-recipe-m9: M9 water is the designed bandpass (900 Hz, body 300, noise 1.0, sine, lowBody 0.4, brightness 0.25+0.45f), UNPITCHED even for a pitchIndex",
    !!V && (() => { const m = V.IMPACT_MATERIALS.M9; const r = V.impactRecipe("M9", "A5", 0.5, { pitchIndex: 3 }); return !!m && m.name === "water" && m.filterType === "bandpass" && m.baseFreq === 900 && m.bodyHz === 300 && m.noiseShare === 1.0 && m.toneType === "sine" && m.lowBody === 0.4 && m.brightnessBase === 0.25 && m.brightnessSpan === 0.45 && m.pitched === false && !!r && r.pitchHz === null; })());
  check("PIN-M4-recipe-unknown: an unknown material or action still resolves null (the vocabulary grew by exactly A8-A10 and M9)",
    !!V && V.impactRecipe("M10", "A1", 0.5) === null && V.impactRecipe("M1", "A11", 0.5) === null && Object.keys(V.IMPACT_ACTIONS).length === 10 && Object.keys(V.IMPACT_MATERIALS).length === 9);
  check("PIN-M4-rows: every design-enumerated row has exactly one record (75 ids enumerated by the design's family lists; its header says 77 — reported in the MR), none extra",
    !!V && DESIGN_ROWS.length === 75 && DESIGN_ROWS.every((r) => Object.prototype.hasOwnProperty.call(V.M4_ROWS, r)) && Object.keys(V.M4_ROWS).length === DESIGN_ROWS.length, V ? String(Object.keys(V.M4_ROWS).length) : "no block");
  check("PIN-M4-unseamed: a row with no honest seam resolves null, carries its reason, and never sounds — and every wired row names its seam",
    !!V && unseamed.length > 0 && unseamed.every((k) => V.m4Resolve(k, { kind: "guardian", force: 0.9, surface: "M3" }) === null && typeof V.M4_ROWS[k].why === "string" && V.M4_ROWS[k].why.length > 10) && wired.every((k) => V.M4_ROWS[k].seam.length > 10));
  check("PIN-M4-source: every wired row's named seam call m4Touch(<row>…) exists in the game source",
    !!V && wired.every((k) => (isNaN(Number(k)) ? g4.includes(`m4Touch("${k}"`) : new RegExp(`m4Touch\\(${k}[,)]`).test(g4))), V ? wired.filter((k) => !(isNaN(Number(k)) ? g4.includes(`m4Touch("${k}"`) : new RegExp(`m4Touch\\(${k}[,)]`).test(g4))).join(",") : "");
  check("PIN-M4-resolvers: no m4Touch call names a material literal; only M9 water (new) and the license key's metal M4 are fixed — everything else resolves through materialForKind / materialForBlockName / the surface resolvers",
    !!V && !/m4Touch\([^)]*"M\d/.test(g4) && wired.every((k) => !/^fixed:/.test(V.M4_ROWS[k].mat) || ["fixed:M9", "fixed:M4"].includes(V.M4_ROWS[k].mat)) &&
    V.m4Resolve(47, {}).material === "M8" && V.m4Resolve(55, { kind: "bouncer", force: 1 }).material === "M4" && V.m4Resolve(55, { kind: "stratum", force: 1 }).material === "M3" && V.m4Resolve(1, { block: "WOOD" }).material === "M2" && V.m4Resolve(66, {}).material === "M9");
  check("PIN-M4-f1: the strike contact fires rows 55/45 (A1) and 57/58 (A3) once per landed blow through the harness mock — and row 92 ONLY on the proximity tick's own swing",
    !!V && (() => { const { calls, sfx } = mk(); const t = mkTouch(sfx);
      const sc = new Function("m4Touch", strikeSrc + "; return m4StrikeContact;")(t);
      const m = { kind: "stratum", _q2HitStreak: 2 }; sc(m, 1, false); const manual = calls.splice(0); sc(m, 1, true); const auto = calls.splice(0);
      return manual.length === 4 && manual.filter((c) => c.a === "A1").length === 2 && manual.filter((c) => c.a === "A3").length === 2 && manual.every((c) => c.m === "M3") && auto.length === 5 && sfx.stats.m4Rows["92"] === 1 && sfx.stats.m4Rows["55"] === 2; })() &&
    between("function applyStrikeHit(", "function smallOneSwingOutcome").length >= 0 && g4.slice(g4.indexOf("function applyStrikeHit"), g4.indexOf("function applyStrikeHit") + 4200).includes("m4StrikeContact(m, swingLanded, false)") &&
    g4.slice(g4.indexOf("function tryStrike"), g4.indexOf("function tryStrike") + 9000).includes("m4StrikeContact(best, swingLanded, m4AutoSwing)") && between("function stepProximityAuto", "function tryStrike").includes("m4AutoSwing = true"));
  check("PIN-M4-f1-hurt: an authored hit fires 56 every time, 59/125 only on the first hit per monster id, D-2 only off-screen/occluded; an authorless hit fires none",
    !!V && (() => { const { calls, sfx } = mk(); const t = mkTouch(sfx);
      const hc = new Function("m4Touch", "m4FirstContactIds", hurtSrc + "; return m4HurtContact;")(t, new Set());
      hc(2, { id: 7, kind: "flicker" }, false); const first = Object.assign({}, sfx.stats.m4Rows);
      hc(2, { id: 7, kind: "flicker" }, true); const second = sfx.stats.m4Rows;
      hc(2, null, true); hc(2, { kind: "x" }, true);
      return first["56"] === 1 && first["59"] === 1 && first["125"] === 1 && !first["D-2"] && second["56"] === 2 && second["59"] === 1 && second["125"] === 1 && second["D-2"] === 1 && Object.values(second).reduce((a, b) => a + b, 0) === 5; })() &&
    between("function q2HurtSound(", "function selectedMaterial").includes("m4HurtContact("));
  check("PIN-M4-47: each of Seren/Joy's four giverVoice sites is followed by m4Touch(47) — both counters move together; the touch is A7 in M8 glimmer",
    !!V && (g4.match(/sfx\.giverVoice\(giver\.id, "(offer|complete)"\);[^\n]*\n\s*m4Touch\(47, \{\}\);/g) || []).length === 4 && (() => { const r = V.m4Resolve(47, {}); return !!r && r.action === "A7" && r.material === "M8"; })() &&
    (() => { const { calls, sfx } = mk(); sfx.giverVoice = () => calls.push({ voice: 1 }); const t = mkTouch(sfx); sfx.giverVoice(); t(47, {}); return calls.length === 2 && sfx.stats.m4Rows["47"] === 1; })());
  check("PIN-M4-family-counts: each family M4-F1..F6 has wired rows whose seam call moves impactSounds through the harness mock (one counter pin per family)",
    !!V && ["M4-F1", "M4-F2", "M4-F3", "M4-F4", "M4-F5", "M4-F6"].every((f) => { const rows = wired.filter((k) => V.M4_ROWS[k].fam === f); if (!rows.length) return false; const { calls, sfx } = mk(); const t = mkTouch(sfx); let moved = 0; for (const k of rows) { const before = calls.length; t(k, { kind: "bouncer", force: 0.7, surface: "M3", block: "WOOD", duration: 1.2 }); if (calls.length === before + 1) moved++; } return moved === rows.length && sfx.stats.m4Touches === rows.length; }));
  check("PIN-M4-force0: force 0 at any force-carrying seam stays silent (the whiff rule survives the pass); a muted/ctx-less sfx plays through without counting",
    !!V && V.m4Resolve(55, { kind: "stratum", force: 0 }) === null && V.m4Resolve(56, { kind: "stratum", force: 0 }) === null && (() => { const { calls, sfx } = mk(); const t = mkTouch(sfx); t(55, { kind: "stratum", force: 0 }); t(56, { kind: "bouncer", force: 0 }); const z = calls.length; const q = mk(); q.sfx.muted = true; const t2 = mkTouch(q.sfx); t2(47, {}); return z === 0 && q.calls.length === 1 && !q.sfx.stats.m4Touches; })() &&
    (() => { try { return mkTouch(undefined)(55, {}) === null; } catch (e) { return false; } })());
  check("PIN-M4-additive: the Q2 vocabulary is unchanged for A1..A7 and M1..M8 (M4 only adds rows) and the player renders A9's grains / A10's hum",
    !!V && V.IMPACT_ACTIONS.A1.decay === 0.12 && V.IMPACT_ACTIONS.A5.body === 0.85 && V.IMPACT_MATERIALS.M4.baseFreq === 2100 && V.IMPACT_MATERIALS.M8.pitched === true &&
    g4.includes("if (r.tail) for (let g = 1; g <= 3; g++) this.noise(") && g4.includes("if (r.sustained && r.lowBody > 0) this.tone("));
}
