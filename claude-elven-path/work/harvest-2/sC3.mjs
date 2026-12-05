import { start } from "./harness.mjs"; import { sleep } from "./nfc.mjs"; import { writeFileSync } from "node:fs"; import { wp, f1 } from "./combat.mjs";
const h=await start("C",3,{monRange:30,shotOnHit:true}); const c=h.c;
const ev=[]; const tt=()=>+((Date.now()-h.T0)/1000).toFixed(1); const E=(k,v)=>{ev.push({t:tt(),k,v});console.log(tt(),k,JSON.stringify(v).slice(0,330));};
const S=async()=>(await c.tool("nf_state")).data; const sh=(n)=>c.tool("nf_screenshot",{name:"C3-"+n});
let s0=await S(); E("boot",{stamp:s0.stamp,scheme:s0.scheme});
await c.tool("nf_begin"); await sleep(500); await c.tool("nf_click",{x:565,y:508}); await sleep(500);
const near=(s)=>(s.monsters||[]).map(m=>({k:m.kind,id:m.id,hp:m.hp,ft:m.fightTicks,fs:m.fightStage,d:Math.hypot(wp(m).x-s.pos.x,wp(m).z-s.pos.z)})).filter(x=>x.d<12).sort((a,b)=>a.d-b.d);
const T0=Date.now(); let kills=0,lastHp=20;
while(Date.now()-T0<300000){
  const r=await c.tool("nf_move_to",{x:45,z:31,timeoutMs:2500,radius:1.2,untilYBelow:9}); const s=r.data?.state??await S(); if(!s?.pos)break;
  const n=near(s); E("tick",{pos:[f1(s.pos.x),f1(s.pos.y),f1(s.pos.z)],hp:s.hp,near:n.slice(0,3).map(q=>[q.k,q.hp,f1(q.d),q.ft,q.fs]),toast:(s.toast||"").slice(0,40)});
  if(s.hp<lastHp){E("HIT",{hp:[lastHp,s.hp],pos:s.pos,toast:s.toast,near:n.slice(0,3).map(q=>[q.k,q.id,f1(q.d),q.ft,q.fs])});} lastHp=s.hp;
  if(s.dead){E("DEAD",{pos:s.pos,toast:s.toast,near:n.slice(0,3)});await sh("dead");break;}
  if(n[0]&&n[0].d<4.5&&n[0].k!=="guardian"){ await c.tool("nf_strike",{times:2,chargeMs:0}); E("strike",{k:n[0].k,d:f1(n[0].d)}); }
  if(r.data?.arrived||s.pos.y<9||s.realm!=="nova"){E("descending",{pos:s.pos,realm:s.realm});await sh("shaft");break;}
}
for(let k=0;k<12;k++){ await sleep(600); const z=await S(); E("after",{k,realm:z.realm,pos:[f1(z.pos.x),f1(z.pos.y),f1(z.pos.z)],hp:z.hp,toast:(z.toast||"").slice(0,90),dead:z.dead,mon:z.monsters?.length}); if(z.dead)break; }
const q=await S(); E("end",{realm:q.realm,pos:q.pos,hp:q.hp,dead:q.dead,sc:q.scoreline});
await sh("end"); writeFileSync("C3-events.json",JSON.stringify(ev,null,1)); await h.stop(); await c.tool("nf_close");
