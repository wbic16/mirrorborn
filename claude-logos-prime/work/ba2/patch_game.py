import re,sys
p="/home/wbic16/nova-fox/builds/demo322/game3.js"
s=open(p,encoding="utf-8").read()
def once(old,new,cnt=1):
    global s
    assert s.count(old)==cnt,(old[:60],s.count(old))
    s=s.replace(old,new,1)

RESOLVER = r'''// BA-2 (EE 3007): "What the world is made of" (immersion rows 14 and 60)
// and the slope record (row 32). Three kinds in this same resolver —
// no new family. Facts are read at the moment of opening (no cached
// copy). Honest-empty when a fact is not kept where the page can read
// it. Channel legs ride as data (DERIVED readings of shipped
// vocabularies — correctable by Will): scent = an M3 class (UI-accent
// rule: a border at <= 0.35 alpha, never a fill; NEVER on a music
// frame — GROK-1B's music-tint bar, F-BA-3), glyph = the M6 voxel
// verb's shape-state (place FILL / dig SHRINK / break SPLIT),
// sound = a Q3/M5 entry, touch = a Q2/M4 impact (material, action, force).
const BA2_KINDS = ["parts", "modules", "sloperecord"];
const BA2_VERB_GLYPH = { place: "FILL", dig: "SHRINK", break: "SPLIT" }; // M6_VOXEL_VERBS' values, by verb
function ba2Ee(v) { const n = Math.floor(+v); return Number.isFinite(n) && n > 0 ? n : null; }
// Row 14 Sm (DERIVED): a part's block class by how long before this
// build it was made — the build itself is the newest, uncarved block.
function ba2PartClass(age) {
  if (age === null) return "S-EARTH";
  if (age === 0) return "S-COLD";
  if (age >= 1000) return "S-STONE";
  if (age >= 500) return "S-EARTH";
  return "S-GROWTH";
}
function ba2PartsRecipe(f) {
  const buildEE = f ? ba2Ee(f.buildEE) : null;
  const kept = f && Array.isArray(f.kept) ? f.kept : [];
  const lines = [], rows = [];
  if (buildEE === null) {
    lines.push("This build carries no epoch mark this page can read.");
    rows.push({ scent: "S-COLD", verb: "place", glyph: BA2_VERB_GLYPH.place, age: null });
  } else {
    lines.push(`This build — made in EE ${buildEE}, the world you stand in.`);
    rows.push({ scent: "S-COLD", verb: "place", glyph: BA2_VERB_GLYPH.place, age: 0 });
  }
  let readable = 0;
  for (const p of kept) {
    const ee = p && typeof p === "object" ? ba2Ee(p.ee) : null;
    const name = p && typeof p === "object" && typeof p.name === "string" ? p.name.trim() : "";
    if (ee === null || !name) {
      lines.push("A kept build whose name could not be read.");
      rows.push({ scent: "S-EARTH", verb: "break", glyph: BA2_VERB_GLYPH.break, age: null });
      continue;
    }
    readable++;
    const age = buildEE === null ? null : Math.max(0, buildEE - ee);
    const when = age === null ? "" : age === 0 ? ", the same epoch as this build" : `, ${age} ${age === 1 ? "epoch" : "epochs"} before this build`;
    lines.push(`${name} — made in EE ${ee}${when}`);
    rows.push({ scent: ba2PartClass(age), verb: "dig", glyph: BA2_VERB_GLYPH.dig, age });
  }
  if (!kept.length) lines.push("No earlier build is kept beside this one where this page can read it.");
  return { kind: "surface", family: "parts", surface: "menu", section: "parts", row: 14, title: "What the world is made of",
    lines, rows, accent: "S-GLIMMER", shapeFamily: "FIGURE", readable,
    sound: { family: "ui", arg: "open" }, touch: { material: "M6", action: "A4", force: 0.25 } };
}
function ba2ModulesRecipe(f) {
  const mods = f && Array.isArray(f.modules) ? f.modules.filter((m) => m && typeof m === "object" && typeof m.label === "string" && m.label) : [];
  const lines = mods.map((m) => `${m.label} — ${m.present ? "standing in this build" : "not found in this build"}`);
  let marker = null;
  const b = f && f.bar && typeof f.bar === "object" ? f.bar : null;
  if (b && mods.length && Number.isFinite(+b.barIndex) && +b.barIndex >= 0 && Number.isFinite(+b.barSeconds) && +b.barSeconds > 0 && Number.isFinite(+b.phaseS)) {
    const index = Math.floor(+b.barIndex) % mods.length;
    const frac = Math.max(0, Math.min(1, +b.phaseS / +b.barSeconds));
    marker = { index, frac };
    lines[index] = "▸ " + lines[index];
  }
  if (!mods.length) lines.push("No piece of this build is listed where this page can read it.");
  if (!marker) lines.push("The music has not begun — the marker waits for its first bar.");
  return { kind: "surface", family: "modules", surface: "menu", section: "modules", row: 60, title: "The pieces the world is made from",
    lines, marker, accent: "S-GLIMMER", musicTint: null, shapeFamily: "FIGURE",
    sound: { family: "ui", arg: "open" }, touch: { material: "M8", action: "A8", force: 0.2 } };
}
function ba2SlopeRecipe(f) {
  const slopes = f && Array.isArray(f.slopes) ? f.slopes.filter((s) => s && typeof s === "object") : [];
  const lines = [];
  for (let i = slopes.length - 1; i >= 0; i--) { // latest first
    const s = slopes[i];
    const rise = Number.isFinite(+s.rise) ? `${+(+s.rise).toFixed(2)}` : "a measured";
    const realm = typeof s.realm === "string" && s.realm ? s.realm : "a realm";
    lines.push(s.crossed
      ? `Crossed a rift up a ${rise}-block rise in ${realm} — proven walkable.`
      : `A rift opened on a ${rise}-block rise in ${realm} did not take the fox through — not proven.`);
  }
  if (!lines.length) lines.push("No rift slope has been walked this visit.");
  return { kind: "surface", family: "sloperecord", surface: "viewports", section: "sloperecord", row: 32, title: "Slopes the fox has walked",
    lines, accent: "S-GLIMMER", shapeFamily: "ANGULAR",
    sound: { family: "travel", arg: "rift", opts: { preview: true } }, touch: { material: "M8", action: "A8", force: 0.3 } };
}
function ba2Recipe(kind, f) {
  if (kind === "parts") return ba2PartsRecipe(f);
  if (kind === "modules") return ba2ModulesRecipe(f);
  return ba2SlopeRecipe(f);
}
'''
once("function surfaceRecipe(kind, facts) {\n", RESOLVER+"function surfaceRecipe(kind, facts) {\n")
once('  if (BA1_PROVING_KINDS.indexOf(kind) >= 0) return ba1ProvingRecipe(kind, facts && typeof facts === "object" ? facts : null);\n',
     '  if (BA1_PROVING_KINDS.indexOf(kind) >= 0) return ba1ProvingRecipe(kind, facts && typeof facts === "object" ? facts : null);\n  if (BA2_KINDS.indexOf(kind) >= 0) return ba2Recipe(kind, facts && typeof facts === "object" ? facts : null); // BA-2 (EE 3007)\n')

WIRING = r'''// ---------- BA-2 (EE 3007) wiring: what the world is made of + the slope record
// BA2-WIRE-BEGIN
// Row 14's facts source (F-BA-1, named in DIAGNOSIS-BA2-ee3007.md): the game
// carries NO in-game part table (PART_NAMES lives only in build3.py and the
// Lite package map). The surface reads the registry the producer already
// emits into the page — NF_VARIANT_HOST.pins (page3.html, the variants
// drop-down's own table) — plus this build's own stamp. Never a faked list.
function ba2PartsFacts() {
  let kept = [];
  try {
    const h = typeof window !== "undefined" ? window.NF_VARIANT_HOST : null;
    if (h && Array.isArray(h.pins)) kept = h.pins.map((p) => ({ ee: p && p.ee, name: p && p.name }));
  } catch (e) { /* the registry rests unread */ }
  return { buildEE: SHIP_EE, kept };
}
// Row 60: the standing module table. Each entry names a piece of the game
// and carries its own liveness check (a symbol the named source file
// exports); nothing is listed that is not tested at open.
const BA2_MODULE_TABLE = [
  { name: "music", label: "The music's core: its bus, its bars, its crossfades", has: () => typeof musicBarPhase === "function" },
  { name: "world", label: "The world: ground, sky, light and the shape of each realm", has: () => typeof isSolid === "function" },
  { name: "economy", label: "The economy: the purse, the ladder, the gifts", has: () => typeof fnv1a32 === "function" },
  { name: "identity", label: "Who the fox is: name, home, coordinates", has: () => typeof expandUsername === "function" },
  { name: "persistence", label: "What is kept: the trail of moments", has: () => typeof snapLine === "function" },
  { name: "solver", label: "The solver: the work that earns credits", has: () => typeof solverHash32 === "function" },
  { name: "forms", label: "The forms the fox can wear", has: () => typeof formByteLength === "function" },
  { name: "speedrun", label: "The speedrun: the run and its record", has: () => typeof formatRunTime === "function" },
  { name: "banter", label: "Joy's banter: her hundred lines", has: () => typeof createBanter === "function" },
  { name: "scheme", label: "The control schemes", has: () => typeof schemeFromPref === "function" },
  { name: "glass", label: "The glass: tints and glints", has: () => typeof glassLiftFromLight === "function" },
  { name: "ideas", label: "The telling door's chart lines", has: () => typeof validateIdea === "function" },
  { name: "collectibles", label: "The Homecoming collection", has: () => typeof collectRecordCoord === "function" },
  { name: "questgivers", label: "The quest-givers", has: () => typeof giverById === "function" },
  { name: "xfactor", label: "The welcome questions", has: () => typeof parseXFactorAnswer === "function" },
  { name: "gdial", label: "The gravity dial: Morse and coordinates", has: () => typeof encodeMorse === "function" },
  { name: "feedback", label: "The feedback door", has: () => typeof feedbackUrl === "function" },
  { name: "shiplog", label: "The ship log: recent builds", has: () => typeof shipLogRows === "function" },
  { name: "mp", label: "The company of other foxes", has: () => typeof mpEncodeHello === "function" },
  { name: "fkeys", label: "The function keys and the action bar", has: () => typeof fkeyAction === "function" },
  { name: "textscale", label: "The text scale", has: () => typeof textPx === "function" },
  { name: "boardfold", label: "The board's folds", has: () => typeof nextFold === "function" },
  { name: "menufold", label: "The menu's folds", has: () => typeof nextMenuFold === "function" },
  { name: "visualbar", label: "The visual bar's record", has: () => typeof visualBarComplete === "function" },
];
function ba2ModulesFacts() {
  const modules = BA2_MODULE_TABLE.map((m) => { let present = false; try { present = !!m.has(); } catch (e) { present = false; } return { name: m.name, label: m.label, present }; });
  let bar = null;
  try { // the music core's own bar clock (read-only): the marker rides the clock the extraction preserved
    const g = typeof music !== "undefined" && music && typeof music.barGrid === "function" ? music.barGrid() : null;
    if (g && Number.isFinite(g.barIndex)) bar = { barIndex: g.barIndex, phaseS: g.phaseS, barSeconds: g.barSeconds };
  } catch (e) { bar = null; }
  return { modules, bar };
}
// Row 32: the slope record. The slope walk is a console check that keeps no
// result of its own; this session record is fed by a wrapper placed AROUND
// the walk's leg (the leg's own source is untouched, and the wrapper hands
// back the leg's verdict unchanged). Session-only, in memory, never stored.
// var, no initializer: syncViewports reads it during init.
var ba2SlopeLog;
function ba2NoteSlope(realmId, rise, verdict) {
  if (verdict !== "pass" && verdict !== "fail") return null; // a refused or not-run leg proves nothing
  if (!Array.isArray(ba2SlopeLog)) ba2SlopeLog = [];
  const entry = { realm: realmName(realmId), rise: Number.isFinite(+rise) ? +rise : null, crossed: verdict === "pass" };
  ba2SlopeLog.push(entry);
  if (ba2SlopeLog.length > 12) ba2SlopeLog.shift();
  return entry;
}
const ba2SlopeLegOrig = nfLegSlope; // hoisted declaration: the probe leg exactly as shipped
nfLegSlope = async function nfLegSlope() {
  const realm0 = state.realm;
  let rise = null;
  try { rise = nfFindSlope().rise; } catch (e) { rise = null; } // a read-only measure, as the leg takes it
  const verdict = await ba2SlopeLegOrig();
  try { ba2NoteSlope(realm0, rise, verdict); } catch (e) { /* the record never costs the walk */ }
  return verdict;
};
// BA2-WIRE-END
function ba2AppendSection(host, desc) {
  const sec = document.createElement("div");
  sec.className = "provsec";
  sec.dataset.section = desc.section;
  sec.dataset.family = desc.shapeFamily;
  const accent = scentUiAccent(desc.accent); // Sm: chrome only (<= 0.35 alpha border) — never a fill, never a music frame
  if (accent) sec.style.borderLeft = `3px solid ${accent}`;
  const h = document.createElement("div");
  h.className = "provtitle";
  h.textContent = desc.title;
  sec.appendChild(h);
  const MARK = { FILL: "■", SHRINK: "▫", SPLIT: "◩" }; // Ta: the shape-state mark (data attribute carries the verb name)
  desc.lines.forEach((line, i) => {
    const d = document.createElement("div");
    d.className = "q6line";
    const row = desc.rows ? desc.rows[i] : null;
    if (row) {
      const a = scentUiAccent(row.scent); // Sm: the part's block class — a border at the accent cap
      if (a) d.style.borderLeft = `3px solid ${a}`;
      d.style.paddingLeft = "6px";
      d.dataset.scent = row.scent;
      d.dataset.glyph = row.glyph;
      d.textContent = `${MARK[row.glyph] || ""} ${line}`;
    } else d.textContent = line;
    if (desc.marker && desc.marker.index === i) { d.dataset.marker = "1"; d.dataset.frac = desc.marker.frac.toFixed(3); }
    sec.appendChild(d);
  });
  if (desc.marker) { // Ti: the bar's own phase, drawn as a thin neutral line (no class hex on a music frame)
    const bar = document.createElement("div");
    bar.className = "ba2phase";
    bar.style.width = `${Math.round(desc.marker.frac * 100)}%`;
    sec.appendChild(bar);
  }
  host.appendChild(sec);
}
function ba2RenderWorld() {
  const host = $("world-lines");
  if (!host) return;
  host.textContent = "";
  for (const kind of ["parts", "modules"]) {
    const desc = surfaceRecipe(kind, kind === "parts" ? ba2PartsFacts() : ba2ModulesFacts());
    if (desc) ba2AppendSection(host, desc);
  }
}
function ba2PollWorld() { // the marker advances on the bar clock while the section stands open
  const m = $("menu"), w = $("world-lines");
  if (m && m.style.display === "block" && w && w.style.display === "block") ba2RenderWorld();
}
const BA2_SEAM_GAP_MS = 140; // DERIVED: the stagger between ticks
const BA2_PART_TICK_CAP = 8;
function ba2WorldChannels() {
  if (typeof sfx === "undefined" || !sfx) return;
  const parts = surfaceRecipe("parts", ba2PartsFacts());
  const n = Math.min(parts.rows.length, BA2_PART_TICK_CAP);
  for (let i = 0; i < n; i++) setTimeout(() => sfx.impactSound(parts.touch.material, parts.touch.action, parts.touch.force), i * 90); // To: a soft block-place tick per part row as the list is walked
  const mods = surfaceRecipe("modules", null);
  setTimeout(() => { sfx.uiSound(mods.sound.arg); sfx.impactSound(mods.touch.material, mods.touch.action, mods.touch.force); }, n * 90 + BA2_SEAM_GAP_MS);
}
function ba2RenderSlopeRecord() {
  q6RenderLines("sloperecord-lines", surfaceRecipe("sloperecord", { slopes: Array.isArray(ba2SlopeLog) ? ba2SlopeLog.slice() : [] }));
}
function ba2SlopeLook() { // at the look seam: re-read, stand beside the held look, sound a crossing's tick
  ba2RenderSlopeRecord();
  const el = $("sloperecord");
  if (el) el.style.display = "block";
  if (typeof sfx === "undefined" || !sfx) return;
  const d = surfaceRecipe("sloperecord", null);
  setTimeout(() => { sfx.travelSound(d.sound.arg, d.sound.opts); sfx.impactSound(d.touch.material, d.touch.action, d.touch.force); }, BA2_SEAM_GAP_MS);
}
'''
once("// ---------- BA-1 (EE 2972) wiring: the proving report", WIRING+"// ---------- BA-1 (EE 2972) wiring: the proving report")
once("q6RenderReport(); ba1RenderProving(); }", "q6RenderReport(); ba1RenderProving(); ba2RenderWorld(); }")
once('"menu-report", "menu-proving", "menu-console"', '"menu-report", "menu-proving", "menu-world", "menu-console"')
i=s.index('$("menu-proving").addEventListener("click"'); j=s.index("\n",i)
s=s[:j+1]+'$("menu-world").addEventListener("click", () => { ba2RenderWorld(); const el = $("world-lines"); if (!el) return; const show = el.style.display !== "block"; el.style.display = show ? "block" : "none"; if (show) ba2WorldChannels(); }); // BA-2 (EE 3007): what the world is made of — So + To on the act of opening it\nsetInterval(ba2PollWorld, 250); // BA-2 (EE 3007): the modules marker rides the music core\'s bar clock while the section stands open\n'+s[j+1:]
once("  q6RenderDeathRecord(); // Q6 (EE 2518): the golden pane's record is re-read at every sync (design s.4.2)\n",
     "  q6RenderDeathRecord(); // Q6 (EE 2518): the golden pane's record is re-read at every sync (design s.4.2)\n  ba2RenderSlopeRecord(); // BA-2 (EE 3007): the slope record is re-read at every sync too\n")
once("  if (vm.vp.golden) { q6RenderDeathRecord();", "  ba2SlopeLook(); // BA-2 (EE 3007): row 32 — the slope record stands at the look seam\n  if (vm.vp.golden) { q6RenderDeathRecord();")
once("""  { const dr = $("deathrecord"); if (dr) dr.style.display = "none"; } // Q6 (EE 2518): the record rests when the look ends\n""",
     """  { const dr = $("deathrecord"); if (dr) dr.style.display = "none"; } // Q6 (EE 2518): the record rests when the look ends\n  { const sr = $("sloperecord"); if (sr) sr.style.display = "none"; } // BA-2 (EE 3007): the slope record rests with it\n""")
open(p,"w",encoding="utf-8").write(s)

# page3
p2="/home/wbic16/nova-fox/builds/demo322/page3.html"
h=open(p2,encoding="utf-8").read()
def once2(old,new):
    global h
    assert h.count(old)==1,old[:50]
    h=h.replace(old,new,1)
once2('    <button class="menuitem" id="menu-proving">How the way was checked</button>\n',
      '    <button class="menuitem" id="menu-proving">How the way was checked</button>\n    <button class="menuitem" id="menu-world">What the world is made of</button>\n')
once2('  <div id="proving-lines" class="q6lines"></div>\n','  <div id="proving-lines" class="q6lines"></div>\n  <div id="world-lines" class="q6lines"></div>\n')
once2('  #deathrecord .q6lines { display: block; }\n','''  #deathrecord .q6lines { display: block; }
  /* BA-2 (EE 3007): the slope record stands beside the held look, opposite the fall record; the marker's phase line is neutral (no class hex on a music frame). */
  #sloperecord { display: none; position: fixed; right: 12px; bottom: 12px; max-width: 340px; z-index: 6; pointer-events: none; }
  #sloperecord .q6lines { display: block; }
  .ba2phase { height: 2px; margin: 2px 0 2px 8px; background: rgba(207, 224, 255, 0.5); }
''')
once2('<div class="overlay hudpanel" id="menu">','''<div class="overlay hudpanel" id="sloperecord">
  <h2>Slopes the fox has walked</h2>
  <div id="sloperecord-lines" class="q6lines"></div>
</div>

<div class="overlay hudpanel" id="menu">''')
open(p2,"w",encoding="utf-8").write(h)
print("ok")
