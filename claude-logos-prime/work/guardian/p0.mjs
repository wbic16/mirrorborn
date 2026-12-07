import { Session, sleep } from "/home/wbic16/feedback-harvest-2/work/nfclient.mjs";
const TREE = "/home/wbic16/nova-fox/builds/demo324";
const c = await Session.start("GD", 1, 18792);
const G=(s)=>(s.monsters||[]).filter(m=>m.kind==="guardian").map(m=>({x:m.gx,y:m.gy,d:m.dist,hp:m.hp,ft:m.fightTicks,st:m.boss,eng:m.engaged}))[0];
const P=(s)=>s.pos&&{x:+s.pos.x.toFixed(1),z:+s.pos.z.toFixed(1)};
const rows=[]; const T0=Date.now();
const sample=async(tag)=>{const s=await c.call("nf_state"); const r={tag,t:Math.round((Date.now()-T0)/1000),realm:s.realm,fox:P(s),hp:s.hp,g:G(s)}; rows.push(r); console.log(JSON.stringify(r)); return s;};
try {
  const b=await c.call("nf_boot",{target:TREE}); c.note("boot",{stamp:b.stamp,keys:Object.keys(b)});
  await c.call("nf_begin"); await sleep(1500);
  for (let i=0;i<10;i++){ await sample("arrival"); await sleep(1400); }
  await c.call("nf_screenshot",{name:"GD-baseline"});
} catch(e){ c.note("EXC",String(e.message||e)); }
await c.end();
import("node:fs").then(fs=>fs.writeFileSync("/home/wbic16/claude-work/guardian/p0-baseline-rows.json",JSON.stringify(rows,null,1)));
