import { start } from "./harness.mjs"; import { sleep } from "./nfc.mjs"; import { writeFileSync } from "node:fs"; import { f1 } from "./combat.mjs";
const h=await start("B",1,{monRange:30}); const c=h.c;
const ev=[]; const tt=()=>+((Date.now()-h.T0)/1000).toFixed(2); const E=(k,v)=>{ev.push({t:tt(),k,v});console.log(tt(),k,JSON.stringify(v).slice(0,360));};
const S=async()=>(await c.tool("nf_state")).data; const sh=(n)=>c.tool("nf_screenshot",{name:"B-"+n});
let s=await S(); E("boot",{stamp:s.stamp,scheme:s.scheme});
await c.tool("nf_begin"); await sleep(500); await c.tool("nf_click",{x:508,y:509}); await sleep(600);
async function toWorkshop(tag){
  s=await S(); const p0=[f1(s.pos.x),f1(s.pos.y),f1(s.pos.z)];
  const tA=tt(); const r=await c.tool("nf_tune",{code:"168"}); const t=r.data; const tB=tt();
  E(tag+"-tune",{from:p0,ms:Math.round((tB-tA)*1000),toast:t.toast,rift:t.rift,dest:t.portal?.destRealm,viewOk:t.portal?.viewOk});
  if(!t.rift){E(tag+"-norift",{});return false;}
  await sh(tag+"-nova-rift");
  const cr=await c.tool("nf_cross",{timeoutMs:15000}); const q0=await S();
  E(tag+"-cross1",{ms:cr.data?.ms,realm:q0.realm,pos:[f1(q0.pos.x),f1(q0.pos.y),f1(q0.pos.z)],feetY:t.rift.feetY,dy:f1(q0.pos.y-t.rift.feetY),toast:(q0.toast||"").slice(0,80),portal:q0.portal&&{crosses:q0.portal.crosses,dest:q0.portal.destRealm}});
  const tc=tt();
  for(let k=0;k<6&&q0.realm==="nova";k++){ await c.tool("nf_move_to",{x:-9,z:t.rift.z,timeoutMs:1500,radius:1}); const q=await S(); E(tag+"-bore",{k,realm:q.realm,pos:[f1(q.pos.x),f1(q.pos.y),f1(q.pos.z)],toast:(q.toast||"").slice(0,70)}); if(q.realm!=="nova"){q0.realm=q.realm;break;} }
  await sleep(800); s=await S(); E(tag+"-arrived",{realm:s.realm,pos:[f1(s.pos.x),f1(s.pos.y),f1(s.pos.z)],since_cross_s:+(tt()-tc).toFixed(1),rift:s.rift,toast:(s.toast||"").slice(0,80),mon:s.monsters?.length});
  return s.realm==="workshop";
}
async function back(tag){
  const rr=(await S()).rift; if(!rr){E(tag+"-nobackrift",{});return false;}
  await c.tool("nf_move_to",{x:rr.x,z:rr.z,timeoutMs:5000,radius:0.6}); let q=await S();
  E(tag+"-atreturn",{pos:[f1(q.pos.x),f1(q.pos.y),f1(q.pos.z)],feetY:rr.feetY,dy:f1(q.pos.y-rr.feetY)});
  const tb=tt();
  for(let k=0;k<6;k++){ await c.tool("nf_move_to",{x:rr.x+14,z:rr.z,timeoutMs:1500,radius:1}); q=await S(); E(tag+"-backbore",{k,realm:q.realm,pos:[f1(q.pos.x),f1(q.pos.y),f1(q.pos.z)]}); if(q.realm!=="workshop"){ E(tag+"-back",{realm:q.realm,s:+(tt()-tb).toFixed(1),toast:(q.toast||"").slice(0,70)}); await sh(tag+"-back-nova"); return true; } }
  return false;
}
// ---- trip 1: full Workshop look
let ok=await toWorkshop("T1");
if(ok){
  await sh("T1-arrival"); const rr=(await S()).rift;
  for(const d of [7,4.5,3]){ await c.tool("nf_move_to",{x:rr.x-0.1,z:rr.z+d,timeoutMs:3500,radius:0.8}); await sleep(300); await sh(`T1-ring-d${d}`); }
  // tables: stand dead ahead (facing -x,+z): table + (0.707,-0.707)*2.2
  for(const [nm,bx,bz] of [["t5",5.5,8.5],["t11",11.5,8.5]]){
    await c.tool("nf_move_to",{x:bx+0.707*2.2,z:bz-0.707*2.2,timeoutMs:6000,radius:0.5}); await sleep(300);
    let q=await S(); E(nm+"-stand",{pos:[f1(q.pos.x),f1(q.pos.y),f1(q.pos.z)],yaw:q.yaw}); await sh(nm+"-stand");
    const p1=[q.pos.x,q.pos.z];
    const r=await c.tool("nf_strike",{times:1,chargeMs:0}); await sleep(500); q=await S(); E(nm+"-F",{toast:(q.toast||"").slice(0,120),pos:[f1(q.pos.x),f1(q.pos.z)]}); await sh(nm+"-F-panel");
    // does the panel own input? try to walk
    await c.tool("nf_hold",{keys:["KeyW"],ms:600}); const q2=await S(); E(nm+"-walk-with-panel",{moved:f1(Math.hypot(q2.pos.x-q.pos.x,q2.pos.z-q.pos.z)),pos:[f1(q2.pos.x),f1(q2.pos.z)]});
    // verbs at the table
    for(const [vn,code] of [["place","KeyK"],["matCycle","Semicolon"],["chisel","KeyC"],["equip","KeyZ"],["pulse","Equal"],["dance","Numpad0"]]){ await c.tool("nf_key",{code}); await sleep(450); const z=await S(); E(nm+"-verb-"+vn,{toast:(z.toast||"").slice(0,100),boardOpen:z.boardOpen}); }
    await sh(nm+"-verbs");
    // click panel close if present
    await c.tool("nf_click",{selector:"#btn-crafting-close"}); await sleep(400); await sh(nm+"-closed");
  }
  await sh("T1-room");
  ok=await back("T1");
}
// ---- trips 2,3
for(const tag of ["T2","T3"]){
  s=await S(); if(s.realm!=="nova"){E(tag+"-skip",{realm:s.realm});break;}
  if(tag==="T3"){ await c.tool("nf_move_to",{x:s.pos.x+8,z:s.pos.z+6,timeoutMs:4000,radius:1}); }
  const w=await toWorkshop(tag); if(w){ await sleep(500); await sh(tag+"-arrival"); await back(tag); }
  if(tt()>400){E("time-cap",{});break;}
}
const z=await S(); E("end",{realm:z.realm,hp:z.hp,scheme:z.scheme});
writeFileSync("B-events.json",JSON.stringify(ev,null,1)); await h.stop(); await c.tool("nf_close");
