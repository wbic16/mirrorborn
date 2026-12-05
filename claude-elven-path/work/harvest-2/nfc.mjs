// nfc.mjs — tiny JSON-RPC client for nova-fox-mcp --http; logs every call to a trace file.
import { writeFileSync } from "node:fs";
const PORT = process.env.NF_PORT || 18773;
export class Nf {
  constructor(item, n) { this.file = `/home/wbic16/feedback-harvest-2/work/trace-${item}-${n}.json`; this.calls = []; this.id = 0; this.t0 = Date.now(); this.item = item; }
  async rpc(method, params) {
    const id = ++this.id, t = Date.now() - this.t0;
    let result = null, error = null;
    try {
      const r = await fetch(`http://127.0.0.1:${PORT}/rpc`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ jsonrpc: "2.0", id, method, params }), signal: AbortSignal.timeout(330000) });
      const m = await r.json(); result = m.result ?? null; error = m.error ?? null;
    } catch (e) { error = { message: String(e) }; }
    this.calls.push({ t, ms: Date.now() - this.t0 - t, method, params, result, error });
    this.save();
    return { result, error };
  }
  async tool(name, args = {}) {
    const { result, error } = await this.rpc("tools/call", { name, arguments: args });
    let data = null;
    const txt = result?.content?.find((c) => c.type === "text")?.text;
    if (txt) { try { data = JSON.parse(txt); } catch { data = txt; } }
    return { data, isError: !!result?.isError || !!error, error, raw: result };
  }
  save() { writeFileSync(this.file, JSON.stringify({ item: this.item, build: "demo300 NF_SHIP_EE:2523", calls: this.calls }, null, 1)); }
}
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
