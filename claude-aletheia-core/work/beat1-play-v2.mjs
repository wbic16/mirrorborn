// claude-aletheia-core — Beat 1 arc playtest driver (CLAUDE-PLAYED).
// Movement: real CDP key events (arrow keys) only. Handles used, read-only:
// NOVA_FOX3.foxPos / state.yaw / speedrun.phase/recordings / bossState.
// One handle WRITE: NOVA_FOX3.speedrun.arm() (local run clock; docs say the
// shared world is untouched). All requests to phext.tech, and every non-GET
// anywhere, are BLOCKED and logged — no shared-chart writes, no email.
import { spawn } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
const CHROME = process.env.NF_CHROME, URL = process.argv[2], OUT = process.argv[3];
const PORT = 9400 + Math.floor(Math.random() * 90);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const T0 = Date.now(); const trace = []; const log = (k, v) => { const e = { t: Date.now() - T0, k, v }; trace.push(e); console.log(e.t, k, typeof v === "string" ? v : JSON.stringify(v)); };
const chrome = spawn(CHROME, ["--headless=new", "--no-sandbox", "--disable-dev-shm-usage", "--enable-unsafe-swiftshader", "--use-angle=swiftshader",
  "--autoplay-policy=no-user-gesture-required", "--allow-file-access-from-files", `--remote-debugging-port=${PORT}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), "nfb1-"))}`, "--window-size=1280,800", "about:blank"], { stdio: ["ignore", "ignore", "ignore"] });
let ws, id = 0; const pend = new Map();
const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; const tm = setTimeout(() => { pend.delete(i); rej(new Error("timeout " + method)); }, 400000); pend.set(i, (m) => { clearTimeout(tm); m.error ? rej(new Error(m.error.message)) : res(m.result); }); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (expr) => { const r = await send("Runtime.evaluate", { expression: expr, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
const KEYS = { ArrowUp: 38, ArrowDown: 40, ArrowLeft: 37, ArrowRight: 39, Space: 32, Enter: 13, Escape: 27 };
const key = (type, code) => send("Input.dispatchKeyEvent", { type, code, key: code === "Space" ? " " : code, windowsVirtualKeyCode: KEYS[code] });
const held = new Set();
async function hold(want) { for (const k of [...held]) if (!want.has(k)) { await key("keyUp", k); held.delete(k); } for (const k of want) if (!held.has(k)) { await key("keyDown", k); held.add(k); } }
async function main() {
  let tabs; for (let i = 0; i < 50; i++) { try { tabs = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json(); break; } catch { await sleep(200); } }
  ws = new WebSocket(tabs.find((t) => t.type === "page").webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
  ws.onmessage = async (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); return; }
    if (d.method === "Fetch.requestPaused") { const p = d.params, u = p.request.url, block = /phext\.tech/.test(u) || p.request.method !== "GET";
      if (block) { log("BLOCKED", `${p.request.method} ${u.slice(0, 160)}`); send("Fetch.failRequest", { requestId: p.requestId, errorReason: "BlockedByClient" }).catch(() => {}); }
      else send("Fetch.continueRequest", { requestId: p.requestId }).catch(() => {}); }
    else if (d.method === "Page.frameNavigated" && !d.params.frame.parentId) log("FRAME-NAV", d.params.frame.url.slice(0, 200));
    else if (d.method === "Runtime.exceptionThrown") log("PAGE-EXCEPTION", d.params.exceptionDetails.exception?.description?.slice(0, 300) || d.params.exceptionDetails.text);
    else if (d.method === "Runtime.consoleAPICalled" && ["error", "warning"].includes(d.params.type)) log("CONSOLE-" + d.params.type, d.params.args.map((a) => a.value ?? a.description).join(" ").slice(0, 300)); };
  await send("Fetch.enable", { patterns: [{ urlPattern: "*" }] }); await send("Runtime.enable"); await send("Page.enable");
  log("NAV", URL); await send("Page.navigate", { url: URL });
  for (let i = 0; i < 240; i++) { await sleep(1000); try { if (await ev("!!(window.NOVA_FOX3 && NOVA_FOX3.foxPos)")) break; } catch {} }
  log("BOOTED", await ev(`({stamp:(document.documentElement.outerHTML.match(/NF_SHIP_EE:\\d+/)||[null])[0], title:document.title, splash:NOVA_FOX3.state.splash, pos:NOVA_FOX3.foxPos(), yaw:NOVA_FOX3.state.yaw, scheme:NOVA_FOX3.state.scheme, hp:NOVA_FOX3.state.hp})`));
  // Dismiss splash the way a player would: a click on the page, then Enter.
  const b = await ev(`(()=>{const r=document.getElementById('splash-btn').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2,text:document.getElementById('splash-btn').textContent}})()`); log("CLICK-BEGIN", b);
  await send("Input.dispatchMouseEvent", { type: "mousePressed", x: b.x, y: b.y, button: "left", clickCount: 1 }); await send("Input.dispatchMouseEvent", { type: "mouseReleased", x: b.x, y: b.y, button: "left", clickCount: 1 });
  await sleep(800); if (await ev("NOVA_FOX3.state.splash")) { await key("keyDown", "Enter"); await key("keyUp", "Enter"); await sleep(800); }
  log("AFTER-SPLASH", await ev(`({splash:NOVA_FOX3.state.splash, introOpen:NOVA_FOX3.state.introOpen, toast:(document.getElementById('comms')||{}).textContent||null})`));
  if (await ev("NOVA_FOX3.state.introOpen")) { await key("keyDown", "Escape"); await key("keyUp", "Escape"); await sleep(600); log("INTRO-ESC", await ev("NOVA_FOX3.state.introOpen")); }
  if (process.env.MODE === "recon") {
    log("HEIGHTMAP", await ev(`(()=>{const out=[];for(let z=${+(process.env.Z0||21)};z<=${+(process.env.Z1||27)};z++){let row="";for(let x=${+(process.env.X0||30)};x<=${+(process.env.X1||50)};x++){let top=-1;for(let y=24;y>=11;y--){const b=NOVA_FOX3.geoBlockAt("nova",x,y,z);if(b){top=y;break;}}row+=top<0?"  ":String(top).padStart(2," ")+"";row+=" ";}out.push(String(z).padStart(2)+": "+row);}return out.join(String.fromCharCode(10))})()`));
    log("WAYPOINT", await ev("(()=>{try{return NOVA_FOX3.waypoint()}catch(e){return String(e)}})()"));
    writeFileSync(OUT + ".json", JSON.stringify(trace, null, 1)); chrome.kill(); process.exit(0);
  }
  log("START-KIT", await ev("({dig:NOVA_FOX3.digState(), equip:NOVA_FOX3.equipState(), tick:NOVA_FOX3.sub.tickCount})"));
  log("ARM", await ev("(NOVA_FOX3.speedrun.arm(), NOVA_FOX3.speedrun.phase())"));
  const WP = JSON.parse(process.env.WAYPOINTS || "[]").map(([x, z], i) => ({ name: "wp" + i + "(" + x + "," + z + ")", x, z, until: (p) => Math.hypot(p.x - x, p.z - z) < 1.2 }));
  const legs = [ ...WP, { name: "surface->shaft", x: 45, z: 31, until: (p) => p.y < 9 }, { name: "hall->DeepStone", x: 60.5, z: 35.5, until: (p) => Math.abs(p.x - 60.5) < 1.6 && Math.abs(p.z - 35.5) < 1.6 } ];
  let last = null, stuckT = 0;
  for (const leg of legs) {
    log("LEG", leg.name); const t1 = Date.now(); let done = false;
    while (Date.now() - t1 < 240000) {
      const s = await ev(`({p:NOVA_FOX3.foxPos(), yaw:NOVA_FOX3.state.yaw, hp:NOVA_FOX3.state.hp, dead:!!NOVA_FOX3.state.dead, ph:NOVA_FOX3.speedrun.phase(), splash:NOVA_FOX3.state.splash})`);
      const p = s.p; if (leg.until(p)) { done = true; break; }
      if (globalThis.lastHp !== undefined && s.hp < globalThis.lastHp) log("HP-DROP", { from: globalThis.lastHp, to: s.hp, p, tick: await ev("NOVA_FOX3.sub.tickCount"), warded: await ev("(()=>{try{return NOVA_FOX3.isWarded()}catch(e){return String(e)}})()"), near: await ev(`(()=>{try{return NOVA_FOX3.monstersNear().filter(m=>m.kind!=="surface"||m.fightTicks>0)}catch(e){return String(e)}})()`), toast: await ev(`(document.getElementById('comms')||{}).textContent||null`) });
      if (process.env.MODE === "flee" && globalThis.lastHp !== undefined && s.hp < globalThis.lastHp && !globalThis.fleeing) { globalThis.fleeing = Date.now(); leg.x = 8.5; leg.z = 8.5; leg.until = (q) => Math.hypot(q.x - 8.5, q.z - 8.5) < 1.5; log("FLEE", { p, hp: s.hp, tick: await ev("NOVA_FOX3.sub.tickCount") }); }
      globalThis.lastHp = s.hp;
      if (s.dead) { log("DEAD", { ...s, tick: await ev("NOVA_FOX3.sub.tickCount") }); break; }
      const dx = leg.x - p.x, dz = leg.z - p.z, sn = Math.sin(s.yaw), cs = Math.cos(s.yaw);
      const fwd = -(dx * sn + dz * cs), str = dx * cs - dz * sn; const want = new Set();
      if (fwd > 0.3) want.add("ArrowUp"); else if (fwd < -0.3) want.add("ArrowDown");
      if (str > 0.3) want.add("ArrowRight"); else if (str < -0.3) want.add("ArrowLeft");
      if (last && Math.hypot(p.x - last.x, p.z - last.z) < 0.05 && want.size) { if (++stuckT % 5 === 0) { await key("keyDown", "Space"); await sleep(120); await key("keyUp", "Space"); } } else stuckT = 0;
      await hold(want); last = p;
      if (process.env.MODE === "fight" && s.hp < 20) { await send("Input.dispatchMouseEvent", { type: "mousePressed", x: 640, y: 400, button: "left", clickCount: 1 }); await send("Input.dispatchMouseEvent", { type: "mouseReleased", x: 640, y: 400, button: "left", clickCount: 1 }); }
      if (stuckT === 3) log("STUCK", { p, wall: await ev(`(()=>{const x=Math.floor(${p.x}),r={};for(const z of [23,24,25,26])r[z]=[...Array(12)].map((_,i)=>NOVA_FOX3.geoBlockAt("nova",x,12+i,z)).join("");return {x,yFrom:12,cols:r}})()`) });
      if (Math.random() < 0.08) log("POS", { ...p, hp: s.hp, ph: s.ph });
      await sleep(150);
    }
    await hold(new Set()); log(done ? "LEG-DONE" : "LEG-INCOMPLETE", { leg: leg.name, ...(await ev("({p:NOVA_FOX3.foxPos(),hp:NOVA_FOX3.state.hp,ph:NOVA_FOX3.speedrun.phase()})")) });
    if (globalThis.fleeing) { log("FLEE-RESULT", { reached: done, ms: Date.now() - globalThis.fleeing, ...(await ev("({p:NOVA_FOX3.foxPos(),hp:NOVA_FOX3.state.hp,dead:!!NOVA_FOX3.state.dead,warded:NOVA_FOX3.isWarded(),tick:NOVA_FOX3.sub.tickCount})")) }); await sleep(15000); log("AFTER-15s", await ev("({hp:NOVA_FOX3.state.hp,dead:!!NOVA_FOX3.state.dead,p:NOVA_FOX3.foxPos()})")); break; }
    if (!done) break;
  }
  await sleep(2500);
  log("END", await ev(`({p:NOVA_FOX3.foxPos(), hp:NOVA_FOX3.state.hp, ph:NOVA_FOX3.speedrun.phase(), elapsed:NOVA_FOX3.speedrun.elapsed(), quest:NOVA_FOX3.sub&&NOVA_FOX3.sub.questDone, rec:(()=>{const r=NOVA_FOX3.speedrun.recordings();const x=r[r.length-1];return x?{splits:x.splits,finalMs:x.finalMs,events:(x.events||[]).length}:null})(), verify:(()=>{try{return NOVA_FOX3.speedrun.verify()}catch(e){return String(e)}})(), boss:(()=>{try{return NOVA_FOX3.bossState()}catch(e){return null}})()})`));
  const shot = await send("Page.captureScreenshot", { format: "png" }); writeFileSync(OUT + ".png", Buffer.from(shot.data, "base64"));
  writeFileSync(OUT + ".json", JSON.stringify(trace, null, 1)); chrome.kill(); process.exit(0);
}
main().catch((e) => { log("DRIVER-ERROR", String(e)); writeFileSync(OUT + ".json", JSON.stringify(trace, null, 1)); chrome.kill(); process.exit(1); });
