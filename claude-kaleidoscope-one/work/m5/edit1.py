p="game3.js"; s=open(p).read()
def rep(old,new,cnt=1):
    global s
    assert s.count(old)==cnt, (s.count(old), old[:70])
    s=s.replace(old,new)

rep('''  preview: { filterType: "bandpass", filterFreq: 700,  duration: 0.50, gain: 0.07, noiseShare: 1.00, bodyHz: 0,   toneType: "sine",     lowBody: 0, contour: "held" },
};''','''  preview: { filterType: "bandpass", filterFreq: 700,  duration: 0.50, gain: 0.07, noiseShare: 1.00, bodyHz: 0,   toneType: "sine",     lowBody: 0, contour: "held" },
  // M5 (EE 2869) - four entries, all DERIVED (design-ee2869-m5 section 3), Q3's own
  // style and boundary: unpitched, gain <= 0.12. Filter/duration/noiseShare/bodyHz/contour
  // are the design's; gain, toneType and lowBody are this build's, stated here.
  door:    { filterType: "bandpass", filterFreq: 480,  duration: 0.40, gain: 0.10, noiseShare: 0.80, bodyHz: 96,  toneType: "triangle", lowBody: 0.4, contour: "creak-open" }, // DERIVED: row 1, the idea door opening
  morph:   { filterType: "bandpass", filterFreq: 700,  duration: 0.35, gain: 0.10, noiseShare: 0.60, bodyHz: 130, toneType: "sine",     lowBody: 0.4, contour: "reshape" },    // DERIVED: row 2, a form change
  save:    { filterType: "lowpass",  filterFreq: 540,  duration: 0.45, gain: 0.09, noiseShare: 0.50, bodyHz: 110, toneType: "sine",     lowBody: 0.6, contour: "seat" },       // DERIVED: row 82, a snapshot write
  dodge:   { filterType: "bandpass", filterFreq: 1400, duration: 0.18, gain: 0.10, noiseShare: 1.00, bodyHz: 0,   toneType: "sine",     lowBody: 0,   contour: "brush-past" }, // DERIVED: row 96, the Scatter's dodge
};''')

rep('''// Q3-END
''','''// Q3-END

// M5-BEGIN
// ---------- M5 (EE 2869): the sound-assignment pass ----------------------
// An assignment pass, not a vocabulary build (design-ee2869-m5 sec. 3):
// every row rides a shipped Q3/Q2 entry at the feature's own event site,
// except the four DERIVED Q3_UI entries above. m5Seam names the site: it
// records that row's own event (M5_SEAMS[row]) and plays through the
// shipped player. family "own" records ONLY - the V1 rows (no new sound):
// the shipped strike/swing sound that fires beside it is the row's So leg,
// and playing a second one would double it. Every UI seam fires on the
// act or the answer, never on the click (the Q3 timing rule). typeof-
// guarded: the unit harness runs these sections without an sfx.
const M5_SEAMS = {};
function m5Seam(row, family, arg, opts) {
  M5_SEAMS[row] = (M5_SEAMS[row] || 0) + 1;
  if (family === "own" || typeof sfx === "undefined" || !sfx) return null;
  if (family === "ui") return sfx.uiSound(arg, opts || {});
  if (family === "travel") return sfx.travelSound(arg, opts || {});
  if (family === "giver") return sfx.giverVoice(arg[0], arg[1]);
  if (family === "impact") return sfx.impactSound(arg[0], arg[1], arg[2], opts || {});
  return null;
}
// Row 118 (F-GAME-142): stored flux speeds the melt, so the melt hiss's
// LENGTH carries the speed. The scaling law is DERIVED: linear in stored
// flux (+0.012 s per flux, so the +2 depth bonus at 100 flux lands at the
// 2.4 s ceiling), clamped to [0.4, 2.4] s; zero stored flux is the baseline
// and keeps the shipped 1.2 s.
const M5_MELT_BASE_S = 1.2, M5_MELT_PER_FLUX_S = 0.012, M5_MELT_MIN_S = 0.4, M5_MELT_MAX_S = 2.4;
function m5MeltDuration(storedFlux) {
  const f = Math.max(0, Number(storedFlux) || 0);
  return Math.max(M5_MELT_MIN_S, Math.min(M5_MELT_MAX_S, M5_MELT_BASE_S + M5_MELT_PER_FLUX_S * f));
}
// V1 (no new sound): the landed strike is rows 55 (it visibly lands), 57
// (monsters wear their hits) and 58 (the struck monster recoils); on a
// Bouncer it is also row 84 (F-GAME-122, a completion row). The shipped A1
// strike and A3 recoil, called beside this, are those rows' So leg.
function m5LandedStrikeRows(m) {
  m5Seam(55, "own"); m5Seam(57, "own"); m5Seam(58, "own");
  if (m && m.kind === "bouncer") m5Seam(84, "own");
}
// M5-END
''')

rep('''    m._q2HitStreak = (m._q2HitStreak || 0) + 1;
    sfx.impactSound(materialForKind(m.kind), "A1", swingLanded);
    sfx.impactSound(materialForKind(m.kind), "A3", Math.min(1, 0.3 + 0.2 * m._q2HitStreak), { hits: m._q2HitStreak });
  }''','''    m._q2HitStreak = (m._q2HitStreak || 0) + 1;
    sfx.impactSound(materialForKind(m.kind), "A1", swingLanded);
    sfx.impactSound(materialForKind(m.kind), "A3", Math.min(1, 0.3 + 0.2 * m._q2HitStreak), { hits: m._q2HitStreak });
    m5LandedStrikeRows(m); // M5 (EE 2869): the V1 rows' own event - the A1/A3 above are their So leg
  }''')
rep('''    best._q2HitStreak = (best._q2HitStreak || 0) + 1;
    sfx.impactSound(materialForKind(best.kind), "A1", swingLanded);
    sfx.impactSound(materialForKind(best.kind), "A3", Math.min(1, 0.3 + 0.2 * best._q2HitStreak), { hits: best._q2HitStreak });
  }''','''    best._q2HitStreak = (best._q2HitStreak || 0) + 1;
    sfx.impactSound(materialForKind(best.kind), "A1", swingLanded);
    sfx.impactSound(materialForKind(best.kind), "A3", Math.min(1, 0.3 + 0.2 * best._q2HitStreak), { hits: best._q2HitStreak });
    m5LandedStrikeRows(best); // M5 (EE 2869): the V1 rows' own event - the A1/A3 above are their So leg
  }''')
rep('''function showSwing() {
  state.swingT = 0; // the frame loop sweeps the arc (see animate)''','''function showSwing() {
  state.swingT = 0; // the frame loop sweeps the arc (see animate)
  m5Seam(45, "own"); // M5 (EE 2869) row 45 (F-GAME-83, the half-size swing): its own cadence site - the strike sound is the shipped one''')
rep('''  if (swing.outcome === "dodge") {
    damagePopup(SMALLONE_DODGE_POPUP, "#d8f4ff");
    syncReadout();
    syncHud();
    return;
  }''','''  if (swing.outcome === "dodge") {
    m5Seam(96, "ui", "dodge"); // M5 (EE 2869) row 96: the dodge is heard as the Small One's act, not as silence where a hit was expected
    damagePopup(SMALLONE_DODGE_POPUP, "#d8f4ff");
    syncReadout();
    syncHud();
    return;
  }''')
rep('''  if (swing.outcome === "dodge") {
    damagePopup(SMALLONE_DODGE_POPUP, "#d8f4ff");
    syncReadout();
    syncHud();
    return true; // the strike WAS this click's verb — the blow found air''','''  if (swing.outcome === "dodge") {
    m5Seam(96, "ui", "dodge"); // M5 (EE 2869) row 96: on the dodge event (the answer), never on the click
    damagePopup(SMALLONE_DODGE_POPUP, "#d8f4ff");
    syncReadout();
    syncHud();
    return true; // the strike WAS this click's verb — the blow found air''')
rep('''      persistForm();
      formPublish(text, formState.appliedAt);
      formAnimT = 0; formFrameIdx = 0;''','''      persistForm();
      m5Seam(2, "ui", "morph"); // M5 (EE 2869) row 2: the form change sounds on the apply's answer (r.ok), never on the click
      formPublish(text, formState.appliedAt);
      formAnimT = 0; formFrameIdx = 0;''', 2)
rep('''  if (minted.tokensSpewed) coinFloater(`+${minted.tokensSpewed} flux spewed for the world`);''','''  if (minted.tokensSpewed) { coinFloater(`+${minted.tokensSpewed} flux spewed for the world`); m5Seam(89, "impact", ["M4", "A7", 0.5]); } // M5 (EE 2869) row 89: the spew arrives in the coin family (the EE 2254 stock)''')
rep('''  sfx.creditFanfare(); showCreditGet(res.converted); // EE 2249 (item 9): a made credit is collected, fanfare and all''','''  sfx.creditFanfare(); showCreditGet(res.converted); // EE 2249 (item 9): a made credit is collected, fanfare and all
  m5Seam(89, "impact", ["M4", "A7", 0.5]); // M5 (EE 2869) row 89: the conversion's coin tick, on the conversion's answer''')
rep('''    if (prize.won && prize.credits > 0) { sfx.creditFanfare(); showCreditGet(prize.credits); } // EE 2249 (item 9): the prize credits land as an event''','''    if (prize.won && prize.credits > 0) { sfx.creditFanfare(); showCreditGet(prize.credits); } // EE 2249 (item 9): the prize credits land as an event
    if (prize.won) m5Seam(89, "ui", "accept"); // M5 (EE 2869) row 89: the draw's award is a seating - the key's ring, at the award''')
rep('''if (q4pill && q4pill.pulse) $("ee-line").textContent += " ◆";''','''if (q4pill && q4pill.pulse) $("ee-line").textContent += " ◆";
m5Seam(117, "ui", "preview", { value: q4pill && q4pill.pulse ? 0.8 : 0.4 }); // M5 (EE 2869) row 117 (display leg ONLY): the pill is shown with its held tone; no dismissal act exists in the build, so the press leg has no site - reported in the MR''')
rep('''  snapshotIndex = pushSnapshot(snapshotIndex, entry);
  persistSnapshots();
  queueEcoLine(BACKEND.snapCoord, snapLine(entry));''','''  snapshotIndex = pushSnapshot(snapshotIndex, entry);
  persistSnapshots();
  m5Seam(82, "ui", "save"); // M5 (EE 2869) row 82: the snapshot act sounds at each snapshot write
  queueEcoLine(BACKEND.snapCoord, snapLine(entry));''')
rep('''  const cap = meltDeltaCap(eco.tokens);
  // EE 1609: meltability BEFORE spend''','''  const cap = meltDeltaCap(eco.tokens);
  const m5MeltS = m5MeltDuration(eco.tokens); // M5 (EE 2869) row 118: the stored flux, read BEFORE the press's price is spent, sets the hiss's length
  // EE 1609: meltability BEFORE spend''')
rep('''    sfx.impactSound("M7", "A6", 0.6, { duration: 1.2 }); // Q2 (EE 2469): the melt hiss — melt-stuff's sustained bed, on the melt event itself''','''    m5Seam(118, "impact", ["M7", "A6", 0.6], { duration: m5MeltS }); // Q2 (EE 2469) melt hiss, M5 (EE 2869) row 118: its LENGTH is the melt's speed (m5MeltDuration; 1.2 s at zero stored flux, as shipped)''')
open(p,"w").write(s)
print("edited")
