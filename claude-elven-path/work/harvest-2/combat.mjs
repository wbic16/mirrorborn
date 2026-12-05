export const wp=(m)=>({x:m.gx*2+1.5,z:m.gy*2+1.5});
export const f1=(v)=>+(+v).toFixed(1);
export async function nearest(c,kinds,from=null){ const s=(await c.tool("nf_state")).data; const p=s.pos;
  const ms=(s.monsters||[]).filter(m=>(!kinds||kinds.includes(m.kind))&&m.hp>0).map(m=>({m,d:Math.hypot(wp(m).x-p.x,wp(m).z-p.z)})).sort((a,b)=>a.d-b.d); return {s,ms}; }
// stand dead ahead: fixed forward=(-0.707,+0.707) so stand at monster + (0.707,-0.707)*d
export async function engage(c,m,d=2.2,log=[]){ const w=wp(m); const tx=w.x+0.707*d,tz=w.z-0.707*d;
  await c.tool("nf_move_to",{x:tx,z:tz,timeoutMs:6000,radius:0.7}); }
