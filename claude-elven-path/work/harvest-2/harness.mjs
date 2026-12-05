// harness.mjs — boot + 200ms state poller writing poll-<tag>.jsonl (evidence for every run)
import { Nf, sleep } from "./nfc.mjs";
import { appendFileSync, writeFileSync } from "node:fs";
export async function start(item, n, opts = {}) {
  const c = new Nf(item, n);
  await c.rpc("initialize", { protocolVersion: "2024-11-05", capabilities: {}, clientInfo: { name: "nf-eval", version: "0" } });
  await c.tool("nf_close"); await sleep(500);
  const b = await c.tool("nf_boot", { target: "/home/wbic16/feedback-harvest-2/build", form: "full" });
  console.log("BOOT stamp", b.data?.stamp, "scheme", b.data?.scheme);
  if (b.isError) throw new Error("boot failed: " + JSON.stringify(b.data).slice(0, 200));
  const f = `/home/wbic16/feedback-harvest-2/work/poll-${item}-${n}.jsonl`; writeFileSync(f, "");
  const T0 = Date.now(); let run = true, prevHp = null, nHit = 0; const rows = [];
  const loop = (async () => { while (run) {
    const t = +((Date.now() - T0) / 1000).toFixed(2);
    const r = await c.tool("nf_state"); const s = r.data;
    if (s && typeof s === "object" && s.pos) {
      const row = { t, realm: s.realm, x: +s.pos.x.toFixed(2), y: +s.pos.y.toFixed(2), z: +s.pos.z.toFixed(2), yaw: +(+s.yaw).toFixed(3), hp: s.hp, dead: s.dead, toast: s.toast, sc: s.scoreline, eco: s.eco, sand: s.sand&&[s.sand.held,s.sand.flux], scheme: s.scheme,
        mon: (s.monsters || []).filter((m) => m.dist < (opts.monRange || 14)).map((m) => [m.id, m.kind, m.hp, m.gx, m.gy, +(+m.dist).toFixed(1), m.fightTicks, m.fightStage, m.recoilTicks, m.hurtSeq]) };
      rows.push(row); appendFileSync(f, JSON.stringify(row) + "\n");
      if (opts.shotOnHit && prevHp !== null && s.hp < prevHp) { nHit++; await c.tool("nf_screenshot", { name: `${item}-${n}-hit${nHit}-hp${s.hp}` }); }
      prevHp = s.hp;
    } else if (r.isError) { appendFileSync(f, JSON.stringify({ t, err: String(s).slice(0, 120) }) + "\n"); }
    await sleep(opts.pollMs || 200);
  } })();
  return { c, rows, file: f, T0, stop: async () => { run = false; await loop; } };
}
export const now = (h) => +((Date.now() - h.T0) / 1000).toFixed(1);
