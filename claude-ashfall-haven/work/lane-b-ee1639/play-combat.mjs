// claude-ashfall-haven lane (b) combat play. Real input path: CDP keyboard events (F strike, hold-F charge, W walk).
// Aim is set via state.yaw writes (same as the shipped harness); monster placement via sub.spawnMonster (same).
import { spawn } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
const CHROME = process.env.NF_CHROME, PORT = Number(process.env.NF_PORT || 9633);
const URL = process.env.NF_URL, OUT = process.env.OUT, PHASES = (process.env.PHASES || "e1,e2,e3,e4").split(",");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const profile = mkdtempSync(join(tmpdir(), "nf-play-"));
const chrome = spawn(CHROME, ["--headless=new", "--no-sandbox", "--disable-dev-shm-usage", "--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--autoplay-policy=no-user-gesture-required", `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, "about:blank"], { stdio: "ignore" });
let ws, id = 0; const pend = new Map(); const errs = [];
const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; const t = setTimeout(() => { pend.delete(i); rej(new Error("CDP timeout " + method)); }, 30000); pend.set(i, { res: (v) => { clearTimeout(t); res(v); }, rej: (e) => { clearTimeout(t); rej(e); } }); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (e) => { const r = await send("Runtime.evaluate", { expression: e, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error("page: " + (r.exceptionDetails.exception?.description || r.exceptionDetails.text)); return r.result.value; };
const kd = (k, c) => send("Input.dispatchKeyEvent", { type: "keyDown", key: k, code: c || "", text: k.length === 1 ? k : "" });
const ku = (k, c) => send("Input.dispatchKeyEvent", { type: "keyUp", key: k, code: c || "" });
const key = async (k, c) => { await kd(k, c); await sleep(80); await ku(k, c); };
const waitFor = async (e, ms) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await ev(e)) return true; await sleep(200); } return false; };
const R = { build: "NF_SHIP_EE:1630", head: process.env.HEAD, route: URL, phases: {} };
const log = (...a) => console.log(...a);

async function connect() {
  for (let i = 0; i < 50; i++) { try { const l = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json(); const p = l.find((t) => t.type === "page"); if (p) { ws = new WebSocket(p.webSocketDebuggerUrl); await new Promise((a, b) => { ws.onopen = a; ws.onerror = b; }); break; } } catch (e) { await sleep(200); } }
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { const p = pend.get(m.id); pend.delete(m.id); m.error ? p.rej(new Error(m.error.message)) : p.res(m.result); } else if (m.method === "Runtime.exceptionThrown") errs.push("exception: " + (m.params.exceptionDetails.exception?.description || "")); else if (m.method === "Runtime.consoleAPICalled" && m.params.type === "error") errs.push(JSON.stringify(m.params.args).slice(0, 200)); };
  await send("Runtime.enable"); await send("Page.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
}
async function boot() {
  await send("Page.navigate", { url: URL });
  await waitFor("!!window.NOVA_FOX3", 20000); await sleep(800);
  await ev("localStorage.setItem('nf.scheme','wasd')");
  await send("Page.reload"); await waitFor("!!window.NOVA_FOX3", 20000); await sleep(800);
  await ev("document.getElementById('splash-btn').click()"); await sleep(300);
  await kd("w", "KeyW"); await sleep(1500); await key(" ", "Space"); await sleep(1500); await ku("w", "KeyW");
  const out = await waitFor("NOVA_FOX3.state.jumped >= 1 && NOVA_FOX3.state.firstJumpDone", 10000);
  R.bootJumped = out;
}
// in-page sampler: 100 ms rows of fox + every live monster in this realm
const SAMPLER = `(() => { const S = NOVA_FOX3; window.__rows = []; window.__hp = S.state.hp; window.__events = [];
 const ang = (a) => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
 const snap = () => { const f = S.state, fc = { x: (f.pos.x - 1) / 2, y: (f.pos.z - 1) / 2 };
  const ms = S.sub.monsters.filter((m) => m.alive && m.realmId === f.realm).map((m) => { const wx = m.px * 2 + 1, wz = m.py * 2 + 1;
   const bearing = Math.atan2(fc.y - m.py, fc.x - m.px); const ferr = (m.heading === null || m.heading === undefined) ? null : Math.abs(ang(bearing - m.heading));
   const fb = Math.atan2(-(wx - f.pos.x), -(wz - f.pos.z)); const foxFacing = Math.abs(ang(f.yaw - fb));
   return { id: m.id, kind: m.kind, px: m.px, py: m.py, gx: m.gx, gy: m.gy, vx: m.vx, vy: m.vy, heading: m.heading, ferr, engaged: !!m.engaged, aggro: !!m.aggro, reeng: m.reengageTicks || 0, hits: m.hitsTaken || 0, hp: m.hp, recoil: m.recoilTicks || 0, fightTicks: m.fightTicks || 0, boss: m.boss ? m.boss.state : null, dist: Math.hypot(wx - f.pos.x, wz - f.pos.z), foxFacing, dy: f.pos.y - (m.kind === 'guardian' ? 5.01 : f.pos.y) } });
  return { t: Date.now(), tick: S.sub.tickCount, hp: f.hp, fx: f.pos.x, fy: f.pos.y, fz: f.pos.z, yaw: f.yaw, dead: !!f.dead, ms }; };
 window.__snap = snap;
 window.__iv = setInterval(() => { const s = snap(); window.__rows.push(s); if (s.hp < window.__hp) window.__events.push({ t: s.t, tick: s.tick, from: window.__hp, to: s.hp, dmgnum: (document.getElementById('dmgnum') || {}).textContent, comms: (document.getElementById('comms') || {}).textContent, commsOp: (document.getElementById('comms') || {style:{}}).style.opacity, fy: s.fy,  aggro: S.aggroDiag().text, near: s.ms.filter((m) => m.engaged || m.aggro).map((m) => ({ id: m.id, kind: m.kind, dist: +m.dist.toFixed(2), foxFacing: +m.foxFacing.toFixed(2), boss: m.boss })), allNear: s.ms.map((m) => ({ id: m.id, kind: m.kind, dist: +m.dist.toFixed(2), eng: m.engaged, ag: m.aggro })).filter((m) => m.dist < 12) }); window.__hp = s.hp; if (window.__rows.length > 6000) window.__rows.shift(); }, 100); return true; })()`;
const clearAll = () => ev("(() => { for (const m of NOVA_FOX3.sub.monsters) { if (m.kind !== 'guardian') m.alive = false; } NOVA_FOX3.state.hp = 20; return true; })()");
const place = (bx, bz) => ev(`(() => { const S = NOVA_FOX3; S.teleportTo(${bx}, ${bz}); S.state.vel.set(0,0,0); return [S.state.pos.x, S.state.pos.y, S.state.pos.z, S.state.realm]; })()`);
const spawn1 = (dxCells, kind) => ev(`(() => { const S = NOVA_FOX3, f = S.state; const gx = Math.floor(f.pos.x / 2) + ${dxCells}, gy = Math.floor(f.pos.z / 2); const m = S.sub.spawnMonster(f.realm, gx, gy, '${kind}'); return m.id; })()`);
const aim = (mid) => ev(`(() => { const S = NOVA_FOX3, m = S.sub.monsters.find((x) => x.id === ${mid}); if (!m) return null; const dx = (m.px * 2 + 1) - S.state.pos.x, dz = (m.py * 2 + 1) - S.state.pos.z; S.state.yaw = Math.atan2(-dx, -dz); S.state.pitch = 0; return Math.hypot(dx, dz); })()`);
const mon = (mid) => ev(`(() => { const m = NOVA_FOX3.sub.monsters.find((x) => x.id === ${mid}); return m ? { alive: m.alive, hp: m.hp, hits: m.hitsTaken || 0, px: m.px, py: m.py, vx: m.vx, vy: m.vy, engaged: m.engaged, aggro: m.aggro } : null; })()`);
const pct = (a, p) => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };

async function e1e2() {
  const out = { e1: [], e2: [] };
  for (const kind of ["surface", "surface", "surface", "husk", "flicker"]) {
    await clearAll(); const where = await place(70 + Math.floor(Math.random() * 20), 70 + Math.floor(Math.random() * 20)); await sleep(800);
    await ev("window.__rows.length = 0; window.__events.length = 0;");
    const hp0 = await ev("NOVA_FOX3.state.hp");
    const mid = await spawn1(8, kind); const t0 = Date.now();
    // approach phase: fox holds still facing the monster, NO strikes (E2: closest approach + F-GAME-53 facing while it hunts)
    let closestHold = 0, reached = false;
    while (Date.now() - t0 < 25000) { const d = await aim(mid); if (d === null) break; if (d <= 3.4) { reached = true; break; } await sleep(250); }
    const approachRows = await ev("window.__rows.slice()"); const tApproachEnd = Date.now();
    // E2: hold at closest approach 10 world ticks (6.5 s) without striking; sample every 100 ms
    const holdStart = Date.now(); const hpHoldStart = await ev("NOVA_FOX3.state.hp");
    if (reached) while (Date.now() - holdStart < 6600) { await aim(mid); await sleep(120); }
    const holdRows = (await ev("window.__rows.slice()")).filter((r) => r.t >= holdStart);
    const holdFox = holdRows.filter((r) => r.ms.find((m) => m.id === mid)).map((r) => { const m = r.ms.find((x) => x.id === mid); return { cellSame: Math.floor(r.fx / 2) === Math.round(m.px) && Math.floor(r.fz / 2) === Math.round(m.py) || (Math.hypot(m.px * 2 + 1 - r.fx, m.py * 2 + 1 - r.fz) < 0.5), dist: m.dist, foxFacing: m.foxFacing, ferr: m.ferr, engaged: m.engaged }; });
    // E2 strike test at closest approach (real F)
    const before = await mon(mid); let strikeLanded = null;
    if (before && before.alive) { await aim(mid); await key("f", "KeyF"); await sleep(500); const after = await mon(mid); strikeLanded = { hitsBefore: before.hits, hitsAfter: after ? after.hits : "dead", hpBefore: before.hp, hpAfter: after ? after.hp : 0 }; }
    out.e2.push({ kind, reached, holdN: holdFox.length, minDist: holdFox.length ? Math.min(...holdFox.map((h) => h.dist)).toFixed(2) : null, sameCellSamples: holdFox.filter((h) => h.cellSame).length, notFacedSamples: holdFox.filter((h) => h.foxFacing > 0.5).length, strikeLanded, hpLossDuringHold: hpHoldStart - await ev("NOVA_FOX3.state.hp") });
    // E1: fight loop, real F strikes at 700 ms cadence
    const recoils = []; let strikes = 0; const fightT0 = Date.now();
    while (Date.now() - fightT0 < 30000) { const m = await mon(mid); if (!m || !m.alive) break; if ((await ev("NOVA_FOX3.state.hp")) <= 5) break;
      const d = await aim(mid); if (d > 3.0) { await kd("w", "KeyW"); await sleep(250); await ku("w", "KeyW"); continue; }
      const p0 = { px: m.px, py: m.py, hits: m.hits }; await key("f", "KeyF"); strikes++; await sleep(150); const m1 = await mon(mid); await sleep(300); const m2 = await mon(mid);
      if (m1 && m2 && m1.hits > p0.hits) recoils.push({ hits: m1.hits, kickCells: +Math.hypot(m1.px - p0.px, m1.py - p0.py).toFixed(2), after450: +Math.hypot(m2.px - p0.px, m2.py - p0.py).toFixed(2), vAfter: +Math.hypot(m1.vx, m1.vy).toFixed(2) }); await sleep(250); }
    const fin = await mon(mid); const rows = await ev("window.__rows.slice()");
    const eng = rows.flatMap((r) => r.ms.filter((m) => m.id === mid && (m.engaged || m.aggro) && !m.reeng && m.ferr !== null).map((m) => m.ferr));
    const engApproach = approachRows.flatMap((r) => r.ms.filter((m) => m.id === mid && (m.engaged || m.aggro) && !m.reeng && m.ferr !== null).map((m) => m.ferr));
    const stanceSamples = rows.flatMap((r) => r.ms.filter((m) => m.id === mid && (m.engaged || m.aggro) && !m.reeng)).length;
    out.e1.push({ kind, where, hp0, hpEnd: await ev("NOVA_FOX3.state.hp"), killed: !fin || !fin.alive, strikes, fightSecs: ((Date.now() - fightT0) / 1000).toFixed(1), recoils, facingErrDeg: { n: eng.length, p50: eng.length ? +(pct(eng, .5) * 57.3).toFixed(0) : null, p90: eng.length ? +(pct(eng, .9) * 57.3).toFixed(0) : null, fracOver90: eng.length ? +(eng.filter((e) => e > Math.PI / 2).length / eng.length).toFixed(2) : null, fracOver45: eng.length ? +(eng.filter((e) => e > Math.PI / 4).length / eng.length).toFixed(2) : null }, approachFacingN: engApproach.length, approachFracOver90: engApproach.length ? +(engApproach.filter((e) => e > Math.PI / 2).length / engApproach.length).toFixed(2) : null, stanceActiveSamples: stanceSamples, hpEvents: await ev("window.__events.length") });
    log(kind, JSON.stringify(out.e1[out.e1.length - 1]).slice(0, 400));
  }
  return out;
}
// E2b: monster directly BEHIND at closest approach deals no contact damage until the fox turns (F-GAME-44 phantom geometry)
async function behind() {
  await clearAll(); await place(95, 95); await sleep(800); await ev("window.__rows.length = 0; window.__events.length = 0;");
  const mid = await spawn1(7, "surface"); const t0 = Date.now(); const hp0 = await ev("NOVA_FOX3.state.hp"); let reached = false;
  // face AWAY from the monster
  while (Date.now() - t0 < 28000) { const m = await mon(mid); if (!m) break;
    await ev(`(() => { const S = NOVA_FOX3, m = S.sub.monsters.find(x => x.id === ${mid}); const dx = (m.px*2+1) - S.state.pos.x, dz = (m.py*2+1) - S.state.pos.z; S.state.yaw = Math.atan2(dx, dz); S.state.pitch = 0; })()`);
    const d = await ev(`(() => { const S = NOVA_FOX3, m = S.sub.monsters.find(x => x.id === ${mid}); return Math.hypot((m.px*2+1) - S.state.pos.x, (m.py*2+1) - S.state.pos.z); })()`);
    if (d < 2.6) reached = true; if (reached && Date.now() - t0 > 6000) { await sleep(5000); break; } await sleep(250); }
  const hpBehind = hp0 - await ev("NOVA_FOX3.state.hp"); const ev1 = await ev("window.__events.slice()");
  // now turn to face it and wait
  const tFace = Date.now(); await ev("window.__events.length = 0");
  for (let i = 0; i < 30; i++) { await aim(mid); await sleep(250); }
  const hpFaced = (hp0 - hpBehind) - await ev("NOVA_FOX3.state.hp");
  return { reached, hpLostWhileBehind: hpBehind, behindEvents: ev1.map((e) => ({ tick: e.tick, from: e.from, to: e.to, dmgnum: e.dmgnum, aggro: e.aggro, near: e.near })), hpLostAfterTurning: hpFaced };
}

async function strikeAtApproach(n) {
  const res = [];
  for (let i = 0; i < n; i++) {
    await clearAll(); await place(60 + i * 3, 100 + i * 2); await sleep(700);
    await ev("window.__rows.length = 0;");
    const mid = await spawn1(7, "surface"); const t0 = Date.now(); let reached = false;
    while (Date.now() - t0 < 25000) { const d = await aim(mid); if (d === null) break; if (d <= 2.0) { reached = true; break; } await sleep(100); }
    if (!reached) { res.push({ i, reached }); continue; }
    await aim(mid);
    const pre = await ev("(() => { const S = NOVA_FOX3; const r = S.sub.monsters.filter(m => m.alive && m.kind==='surface').map(m => ({ id: m.id, d: +Math.hypot(m.px*2+1 - S.state.pos.x, m.py*2+1 - S.state.pos.z).toFixed(2), hits: m.hitsTaken||0, hp: m.hp, eng: m.engaged, guard: m.guardTicks||0, recoil: m.recoilTicks||0, stage: m.fightStage||0, vis: S.sub.monsterVisible(m), fam: S.familiarSeen(m.id), ff: (() => { const dx=(m.px*2+1)-S.state.pos.x, dz=(m.py*2+1)-S.state.pos.z; let a=Math.atan2(-dx,-dz)-S.state.yaw; while(a>Math.PI)a-=2*Math.PI; while(a<-Math.PI)a+=2*Math.PI; return +Math.abs(a).toFixed(2); })(), tick: S.sub.tickCount })); return r; })()");
    await key("f", "KeyF"); await sleep(450);
    const post = await mon(mid);
    res.push({ i, reached, pre: pre.find(x => x.id === mid), hitsAfter: post ? post.hits : "dead", hpAfter: post ? post.hp : 0, landed: !post || post.hits > (pre.find(x => x.id === mid) || {}).hits });
  }
  return res;
}
async function phantomHunt(secs) {
  await clearAll(); await place(100, 40); await sleep(800); await ev("window.__rows.length = 0; window.__events.length = 0;");
  // seed a mixed pack so the hunt has monsters to be hurt by; then walk the real input path, turning, for secs
  for (const [dx, k] of [[10, "surface"], [-10, "surface"], [14, "husk"], [-14, "flicker"]]) await spawn1(dx, k);
  const t0 = Date.now(); let n = 0; let hpLost = 0; let lastHp = 20; let deaths = 0;
  while (Date.now() - t0 < secs * 1000) {
    n++; await kd("w", "KeyW"); await sleep(900); await ku("w", "KeyW");
    await ev(`NOVA_FOX3.state.yaw += ${(Math.random() - 0.5) * 2.4}`);
    if (n % 6 === 0) { const nm = await ev("NOVA_FOX3.sub.monsters.filter(m => m.alive && m.realmId === NOVA_FOX3.state.realm).length"); if (nm < 3) await spawn1(12 * (Math.random() < .5 ? -1 : 1), Math.random() < .6 ? "surface" : "husk"); }
    // fight back with real strikes when something is close
    const near = await ev("(() => { const S = NOVA_FOX3; let b = null, bd = 1e9; for (const m of S.sub.monsters) { if (!m.alive || m.realmId !== S.state.realm) continue; const d = Math.hypot(m.px*2+1 - S.state.pos.x, m.py*2+1 - S.state.pos.z); if (d < bd) { bd = d; b = m.id; } } return b ? { id: b, d: bd } : null; })()");
    if (near && near.d < 3) { await aim(near.id); await key("f", "KeyF"); }
    const hp = await ev("NOVA_FOX3.state.hp"); if (hp <= 4) { await ev("NOVA_FOX3.state.hp = 20"); deaths++; }
    if (await ev("!!NOVA_FOX3.state.dead")) { await sleep(1500); }
  }
  const events = await ev("window.__events.slice()");
  const unattributed = events.filter((e) => !e.near.some((m) => m.dist < 6));
  return { secs, steps: n, events: events.length, unattributed: unattributed.length, lowHpResets: deaths, sample: events.slice(0, 12), unattributedDetail: unattributed.slice(0, 12) };
}
async function guardian(trial) {
  await ev("window.__rows.length = 0; window.__events.length = 0;");
  await ev("(() => { const S = NOVA_FOX3; S.state.ownsLance = true; S.state.weapon = 'lance'; S.state.hp = 20; return true; })()");
  const g0 = await ev("(() => { const g = NOVA_FOX3.sub.monsters.find(m => m.kind === 'guardian'); if (!g) return null; if (!g.alive) { g.alive = true; g.hp = 30; g.hitsTaken = 0; g.engaged = false; } NOVA_FOX3.state.pos.set(g.gx*2+1.5, 5.01, g.gy*2+1.5); NOVA_FOX3.state.vel.set(0,0,0); return { id: g.id, hp: g.hp, ft: g.fightTicks || 0 }; })()");
  if (!g0) return { error: "no guardian" };
  const t0 = Date.now(); let charged = 0, taps = 0, killed = false, died = false; const hp0 = await ev("NOVA_FOX3.state.hp");
  while (Date.now() - t0 < 150000) {
    const s = await ev("(() => { const S = NOVA_FOX3, g = S.sub.monsters.find(m => m.kind === 'guardian'); if (!g || !g.alive) return { dead: true }; const gx = g.px*2+1, gz = g.py*2+1; const dx = S.state.pos.x - gx, dz = S.state.pos.z - gz; const d = Math.hypot(dx, dz) || 1; if (d > 3.2) { S.state.pos.set(gx + dx/d*2.2, 5.01, gz + dz/d*2.2); S.state.vel.set(0,0,0); } S.state.yaw = Math.atan2(-(gx - S.state.pos.x), -(gz - S.state.pos.z)); S.state.pitch = 0; return { st: g.boss ? g.boss.state : null, hp: g.hp, ft: g.fightTicks || 0, foxHp: S.state.hp, dead: !!S.state.dead, d }; })()");
    if (s.dead && s.hp === undefined) { killed = true; break; }
    if (s.foxHp <= 0 || s.dead) { died = true; break; }
    if (s.st === "exposed") { await kd("f", "KeyF"); await sleep(680); await ku("f", "KeyF"); charged++; await sleep(150); } else await sleep(120);
  }
  const fin = await ev("(() => { const g = NOVA_FOX3.sub.monsters.find(m => m.kind === 'guardian'); return { alive: g ? g.alive : null, hp: g ? g.hp : null, ft: g ? g.fightTicks : null, foxHp: NOVA_FOX3.state.hp, tick: NOVA_FOX3.sub.tickCount }; })()");
  const rows = await ev("window.__rows.slice()"); const gr = rows.map((r) => r.ms.find((m) => m.kind === "guardian")).filter(Boolean);
  const states = {}; for (const g of gr) states[g.boss] = (states[g.boss] || 0) + 1;
  return { trial, killed, died, secs: ((Date.now() - t0) / 1000).toFixed(1), chargedReleases: charged, foxHpStart: hp0, foxHpEnd: fin.foxHp, foxDamage: hp0 - fin.foxHp, guardianHpEnd: fin.hp, fightTicksEnd: fin.ft, ticksElapsed: fin.tick - (rows[0] ? rows[0].tick : 0), bossStateSamples: states, hpEvents: (await ev("window.__events.length")) };
}
try {
  await connect(); await boot(); R.stamp = await ev("(() => { const t = document.documentElement.innerHTML.match(/NF_SHIP_EE:\\d+/); return t && t[0]; })()");
  R.pre = await ev("({ realm: NOVA_FOX3.state.realm, warded: NOVA_FOX3.isWarded(), hp: NOVA_FOX3.state.hp, jumped: NOVA_FOX3.state.jumped, firstJumpDone: NOVA_FOX3.state.firstJumpDone })");
  await ev(SAMPLER); await ev("NOVA_FOX3.toggleAggroDiag(true)");
  if (PHASES.includes("e1")) { R.phases.e1e2 = await e1e2(); }
  if (PHASES.includes("e2")) { R.phases.behind = []; for (let i = 0; i < Number(process.env.BTRIALS || 3); i++) { R.phases.behind.push(await behind()); log("behind", JSON.stringify(R.phases.behind[i]).slice(0, 700)); } }
  if (PHASES.includes("e2s")) { R.phases.strikeAtApproach = await strikeAtApproach(14); log("e2s", JSON.stringify(R.phases.strikeAtApproach).slice(0, 600)); }
  if (PHASES.includes("e3")) { R.phases.phantom = await phantomHunt(Number(process.env.HUNT || 240)); log("phantom", JSON.stringify(R.phases.phantom).slice(0, 300)); }
  if (PHASES.includes("e4")) { R.phases.guardian = []; for (let i = 1; i <= Number(process.env.GTRIALS || 2); i++) { R.phases.guardian.push(await guardian(i)); log("guardian", JSON.stringify(R.phases.guardian[i - 1])); } }
} catch (e) { R.error = String(e.stack || e); log("ERROR", R.error); }
R.consoleErrors = errs.slice(0, 10);
writeFileSync(OUT, JSON.stringify(R, null, 1));
chrome.kill(); process.exit(0);
