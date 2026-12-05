import { start } from "./harness.mjs"; import { sleep } from "./nfc.mjs"; import { writeFileSync } from "node:fs"; import { nearest, wp, f1 } from "./combat.mjs";
const h=await start("A",1,{monRange:30,shotOnHit:true}); const c=h.c;
const ev=[]; const E=(k,v)=>{ev.push({t:+((Date.now()-h.T0)/1000).toFixed(1),k,v});console.log(k,JSON.stringify(v).slice(0,300));};
const S=async()=>(await c.tool("nf_state")).data; const sh=(n)=>c.tool("nf_screenshot",{name:"A-"+n});
let s0=await S(); E("boot",{stamp:s0.stamp,scheme:s0.scheme,hp:s0.hp});
await c.tool("nf_begin"); await sleep(500); await c.tool("nf_click",{x:508,y:509}); await sleep(500); await sh("00-arrival");
async function still(label,ms){ const t0=Date.now(); let lo=1e9,hits=[]; let prev=(await S()).hp; const p0=(await S()).pos;
  while(Date.now()-t0<ms){ await sleep(1000); const q=await S(); if(q.hp<prev){const m=(q.monsters||[])[0]; hits.push({t:+((Date.now()-h.T0)/1000).toFixed(1),hp:[prev,q.hp],pos:[f1(q.pos.x),f1(q.pos.z)],near:m&&[m.kind,m.dist,m.fightTicks,m.fightStage,m.recoilTicks,m.hurtSeq],toast:q.toast}); await sh(`${label}-hp${q.hp}`);} prev=q.hp; }
  const q=await S(); E("still-"+label,{ms,start:[f1(p0.x),f1(p0.z)],end:[f1(q.pos.x),f1(q.pos.z)],hp:q.hp,hits,nearest:(q.monsters||[]).slice(0,3).map(m=>[m.kind,m.dist,m.fightTicks])}); }
// phantom probe 1: step away from wisp first? no - stand where we are, log near
await still("P1",30000);
const stats={};
let kills=0; const T0=Date.now(); const seen=new Set();
while(Date.now()-T0<210000){
  let {s,ms}=await nearest(c,["wisp","surface","bouncer","husk","flicker","guardian"].filter(k=>k!=="guardian")); const t=ms.find(x=>!seen.has(x.m.id)&&x.d<40)||ms[0]; if(!t){E("nomonsters",{});break;}
  E("target",{id:t.m.id,kind:t.m.kind,hp:t.m.hp,dist:f1(t.d),fox:[f1(s.pos.x),f1(s.pos.z)]}); seen.add(t.m.id);
  for(let st=0;st<5;st++){ const cur=await S(); const m=(cur.monsters||[]).find(x=>x.id===t.m.id); if(!m||m.hp<=0)break; const w=wp(m);
    await c.tool("nf_move_to",{x:w.x+0.707*2.2,z:w.z-0.707*2.2,timeoutMs:3500,radius:0.8}); const q=await S();
    if(q.dead)break; if(q.toast&&/telling door/i.test(q.toast)) await c.tool("nf_click",{x:557,y:345});
    if(Math.hypot(q.pos.x-(w.x+1.55),q.pos.z-(w.z-1.55))<1.5)break; }
  for(let k=0;k<6;k++){
    const b=await S(); const mb=(b.monsters||[]).find(m=>m.id===t.m.id);
    const r=await c.tool("nf_strike",{times:1,chargeMs:0}); await sleep(200);
    const a=await S(); const ma=(a.monsters||[]).find(m=>m.id===t.m.id);
    E("strike",{kind:t.m.kind,k,fox:[f1(a.pos.x),f1(a.pos.y),f1(a.pos.z)],hp:[b.hp,a.hp],mon:mb&&[mb.hp,mb.fightStage,mb.recoilTicks,mb.hurtSeq],mon2:ma?[ma.hp,ma.fightStage,ma.recoilTicks,ma.hurtSeq]:"gone",sc:a.scoreline,eco:a.eco,toast:(a.toast||"").slice(0,70),combat:r.data?.combat&&{ch:r.data.combat.charging,dash:r.data.combat.dashCdLeft}});
    if(a.dead){await sh("dead");break;}
    if(!ma||ma.hp<=0){kills++;await sh(`kill${kills}`);break;}
    await sleep(250);
  }
  const q=await S(); if(q.dead){E("DEAD",{pos:q.pos,toast:q.toast});break;} if(kills>=4)break;
}
const q=await S(); if(!q.dead) await still("P2",30000);
const z=await S(); E("end",{hp:z.hp,sc:z.scoreline,eco:z.eco,pos:z.pos,weapon:z.weapon,sand:z.sand,scheme:z.scheme});
await sh("end"); writeFileSync("A-events.json",JSON.stringify(ev,null,1)); await h.stop(); await c.tool("nf_close");
