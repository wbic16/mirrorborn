p="game3.js"; s=open(p).read()
def rep(old,new,cnt=1):
    global s
    assert s.count(old)==cnt, (s.count(old), old[:70])
    s=s.replace(old,new)
rep('''  state.flying = true;
  state.fallFromY = null;
  toast(gate.via === "grant"''','''  state.flying = true;
  m5Seam(9, "ui", "accept"); // M5 (EE 2869) row 9: the gate answers ok - the key's ring (shipped accept semantics), on the grant, never on the press
  state.fallFromY = null;
  toast(gate.via === "grant"''')
rep('''      setMonsterCeilingMode(setHardcore(identity, !identity.hardcore));
      persistIdentity();''','''      setMonsterCeilingMode(setHardcore(identity, !identity.hardcore));
      if (identity.hardcore) m5Seam(31, "ui", "refuse"); // M5 (EE 2869) row 31 (entry leg ONLY): the mode's gravity sounds at Hardcore entry, on the flip's answer; the coordinate-choice accept has no site in this build - reported in the MR
      persistIdentity();''')
open(p,"w").write(s); print("edited3")
