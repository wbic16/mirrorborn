p="game3.js"; s=open(p).read()
def rep(old,new,cnt=1):
    global s
    assert s.count(old)==cnt, (s.count(old), old[:70])
    s=s.replace(old,new)
# row 1 door
rep('''  const show = force !== undefined ? force : el.style.display !== "block";
  el.style.display = show ? "block" : "none";
  if (show) {
    renderIdeas();''','''  const show = force !== undefined ? force : el.style.display !== "block";
  const m5DoorWas = el.style.display === "block";
  el.style.display = show ? "block" : "none";
  if (show && !m5DoorWas) m5Seam(1, "ui", "door"); // M5 (EE 2869) row 1: the telling door sounds as it opens for an idea (the act), not on the click that asked
  if (show) {
    renderIdeas();''')
# row 18 crafting
rep('''  el.style.display = show ? "block" : "none";
  if (show) {
    recordSnapshot("bench");''','''  const m5CraftWas = el.style.display === "block";
  el.style.display = show ? "block" : "none";
  if (show !== m5CraftWas) m5Seam(18, "ui", show ? "open" : "close"); // M5 (EE 2869) row 18: the Workshop's crafting panel opens/closes in the Q3 panel voice, on the edge only
  if (show) {
    recordSnapshot("bench");''')
# row 90 wiki
rep('''    case "wiki": window.open(WIKI_URL, "_blank", "noopener"); break;''','''    case "wiki": m5Seam(90, "ui", "open"); window.open(WIKI_URL, "_blank", "noopener"); break; // M5 (EE 2869) row 90: the wiki surface opens in the Q3 panel voice, at the open act''')
# row 92 auto-attack toggle
rep('''  SETTINGS.autoAttack = !SETTINGS.autoAttack;
  saveSettings();
  if (!SETTINGS.autoAttack) stopMouseHold();''','''  SETTINGS.autoAttack = !SETTINGS.autoAttack;
  saveSettings();
  m5Seam(92, "ui", "press"); // M5 (EE 2869) row 92: the preference's toggle ticks, on its answer (the setting has flipped)
  if (!SETTINGS.autoAttack) stopMouseHold();''')
# row 26 identity
rep('''  if (id) { persistIdentity(); queueIdentityLine(); renderIdentity(); }''','''  if (id) { persistIdentity(); queueIdentityLine(); renderIdentity(); m5Seam(26, "ui", "accept"); } // M5 (EE 2869) row 26: the number is seated like the key - on the issue's answer''')
# capture rows
rep('''  pointerLocked = document.pointerLockElement === renderer.domElement;
  if (!pointerLocked) stopMouseHold();''','''  pointerLocked = document.pointerLockElement === renderer.domElement;
  if (pointerLocked && !wasLocked) { // M5 (EE 2869): the capture act - rows 85/107/110/126 (F-GAME-123/-132/-133, Gameplay #3) share this one edge, on the lock's answer, never on the click
    m5Seam(85, "ui", "press"); m5Seam(107, "own"); m5Seam(110, "own"); m5Seam(126, "own");
  }
  if (!pointerLocked) stopMouseHold();''')
# aggro edge
rep('''    if (!m.alive || m.realmId !== state.realm) continue;
    seen.add(m.id);
    if (syncHpBarSprite(m))''','''    if (!m.alive || m.realmId !== state.realm) continue;
    seen.add(m.id);
    if (m.aggro && !m._m5Aggro) { m._m5Aggro = true; m5Seam(56, "ui", "press"); } else if (!m.aggro) m._m5Aggro = false; // M5 (EE 2869) row 56 (F-GAME-93): the aggro flip has a voice - the press tick, once per flip
    if (syncHpBarSprite(m))''')
# frame seams: dance close
rep('''  stepAtmosphere(now); // F-GAME-112: motes ride the wind
''','''  stepAtmosphere(now); // F-GAME-112: motes ride the wind
  m5DanceEdge(now); // M5 (EE 2869) row 63
''')
rep('''// M5-END
''','''// Row 63 (F-GAME-105): the dance ends in Joy's register - her "complete"
// voice at the close (danceUntil lapsing, or a step off ending it).
let m5DanceWas = false;
function m5DanceEdge(now) {
  const dancing = now < danceUntil;
  if (m5DanceWas && !dancing) m5Seam(63, "giver", ["joi", "complete"]);
  m5DanceWas = dancing;
}
// M5-END
''')
open(p,"w").write(s); print("edited2")
