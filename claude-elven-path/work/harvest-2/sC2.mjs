import { start } from "./harness.mjs"; import { sleep } from "./nfc.mjs"; import { writeFileSync } from "node:fs"; import { wp, f1 } from "./combat.mjs";
const h=await start("C",2,{monRange:30,shotOnHit:true}); const c=h.c;
const ev=[]; const tt=()=>+((Date.now()-h.T0)/1000).toFixed(1); const E=(k,v)=>{ev.push({t:tt(),k,v});console.log(tt(),k,JSON.stringify(v).slice(0,330));};
const S=async()=>(await c.tool("nf_state")).data; const sh=(n)=>c.tool("nf_screenshot",{name:"C2-"+n});
let s0=await S(); E("boot",{stamp:s0.stamp,scheme:s0.scheme});
await c.tool("nf_begin"); await sleep(500); await c.tool("nf_click",{x:565,y:508}); await sleep(700); { const g=await S(); E("guide-after-click",{guide:g.guide&&g.guide.id}); } await c.tool("nf_key",{code:"Space"}); await sleep(600);
const kinds=new Set(); const near=(s)=>(s.monsters||[]).map(m=>({k:m.kind,id:m.id,hp:m.hp,ft:m.fightTicks,fs:m.fightStage,d:Math.hypot(wp(m).x-s.pos.x,wp(m).z-s.pos.z)})).filter(x=>x.d<9).sort((a,b)=>a.d-b.d);
async function fightNear(){ const s=await S(); const n=near(s)[0]; if(n&&n.d<4.5&&n.k!=="guardian"){ await c.tool("nf_strike",{times:2,chargeMs:0}); E("strike-near",{k:n.k,d:f1(n.d)}); } }
async function leg(label,x,z,r=0.5,ms=9000){ const t0=Date.now(); while(Date.now()-t0<ms){ const rr=await c.tool("nf_move_to",{x,z,timeoutMs:2500,radius:r}); const s=rr.data?.state??await S(); if(!s?.pos)return null; (s.monsters||[]).forEach(m=>kinds.add(m.kind)); const n=near(s);
    E(label,{pos:[f1(s.pos.x),f1(s.pos.y),f1(s.pos.z)],hp:s.hp,near:n.slice(0,3).map(q=>[q.k,q.hp,f1(q.d),q.ft,q.fs]),toast:(s.toast||"").slice(0,50)});
    if(s.dead)return s; await fightNear();
    if(Math.hypot(s.pos.x-x,s.pos.z-z)<r+0.4)return s; } return await S(); }
async function dwell(label,ms){ const t0=Date.now(); let prev=(await S()).hp; while(Date.now()-t0<ms){ await sleep(500); const q=await S(); if(q.hp<prev){E(label+"-HIT",{hp:[prev,q.hp],pos:[f1(q.pos.x),f1(q.pos.y),f1(q.pos.z)],toast:q.toast,near:near(q).slice(0,3).map(x=>[x.k,x.id,f1(x.d),x.ft,x.fs])}); await sh(label+"-hit"+q.hp);} prev=q.hp; if(q.dead)return q; const n=near(q)[0]; if(n&&n.d<4.5&&n.k!=="guardian"&&n.ft>0){ await c.tool("nf_strike",{times:1,chargeMs:0}); }} const q=await S(); E(label+"-dwell",{ms,pos:[f1(q.pos.x),f1(q.pos.y),f1(q.pos.z)],hp:q.hp,near:near(q).slice(0,3).map(x=>[x.k,f1(x.d),x.ft])}); return q; }
let s;
s=await leg("walk1",30,24.7,1.0,60000); if(s?.dead){E("DEAD",{pos:s.pos});}
if(!s?.dead){ s=await leg("band-A",35.7,24.7,0.3,25000); E("at-bandA",{pos:s.pos,y:s.pos.y}); await sh("bandA"); if(!s.dead) s=await dwell("bandA",8000); }
if(!s?.dead){ s=await leg("band-Bpre",38.3,21.5,0.5,12000); if(!s.dead) s=await leg("band-B",38.3,23.7,0.3,12000); E("at-bandB",{pos:s.pos}); await sh("bandB"); if(!s.dead) s=await dwell("bandB",8000); }
if(!s?.dead){ const r=await c.tool("nf_move_to",{x:41.7,z:23.7,timeoutMs:6000,radius:0.5,untilYBelow:9}); const q=r.data?.state??await S(); E("shaft",{pos:q.pos,realm:q.realm,hp:q.hp,arrived:r.data?.arrived}); await sh("shaft"); 
  for(let k=0;k<10;k++){ await sleep(700); const z=await S(); E("after-shaft",{k,realm:z.realm,pos:[f1(z.pos.x),f1(z.pos.y),f1(z.pos.z)],hp:z.hp,toast:(z.toast||"").slice(0,80),dead:z.dead}); if(z.dead)break; } }
const q=await S(); E("end",{realm:q.realm,pos:q.pos,hp:q.hp,dead:q.dead,sc:q.scoreline,kinds:[...kinds]});
await sh("end"); writeFileSync("C2-events.json",JSON.stringify(ev,null,1)); await h.stop(); await c.tool("nf_close");
