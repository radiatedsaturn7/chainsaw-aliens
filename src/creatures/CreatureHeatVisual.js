// Heat feedback follows the same articulated components used by weapon contact.
// It does not apply additional damage or change the existing fire rules.
export function creatureHeatVisuals(e){
 if(e.dead||!e.creatureState?.physical||e.creatureId==='extinguisher')return [];
 const hot=Object.entries(e.creatureState.components).filter(([id,c])=>!c.failed&&c.heat>.12&&!(e.flameSuppressedComponents?.[id]>0)).sort((a,b)=>b[1].heat-a[1].heat).slice(0,4);
 if(!hot.length)return [];
 const boxes=e.componentRects(),sources=[];
 for(const [id,c]of hot){
  const joint=e.heatContactJoints?.[id],candidates=boxes.filter(b=>b.component===id),matching=joint?candidates.filter(b=>b.joint===joint):[];
  const selected=(matching.length?matching:candidates).reduce((a,b)=>!a||b.w*b.h>a.w*a.h?b:a,null);if(!selected)continue;
  const kind=e.creatureId==='employee'&&id==='cables'?'sparks':(e.creatureId==='scroller'&&id==='body'||e.creatureId==='display'&&id==='exterior')?'flame':'smoke';
  const x=selected.x+selected.w/2,y=selected.y+selected.h*.35,intensity=Math.min(1,(c.heat-.12)/.7),height=8+intensity*16;
  const end=e.context?.clipCreatureBeam?.({x,y},{x,y:y-height})||{x,y:y-height};
  sources.push({component:id,joint:selected.joint,kind,x,y,intensity,height:Math.max(0,Math.min(height,y-end.y))});
 }
 return sources;
}
export function recordCreatureHeatContact(e,result,weapon,contact){
 if(weapon!=='flamethrower'||!(result.damage>0)||result.failed||!contact?.joint)return;
 e.heatContactJoints||={};e.heatContactJoints[contact.component]=contact.joint;
}
export function drawCreatureHeat(ctx,e){
 const sources=creatureHeatVisuals(e);if(!sources.length)return;
 const clock=e.animationClock||0;ctx.save();
 for(let index=0;index<sources.length;index++){
  const s=sources[index];if(s.height<1)continue;
  ctx.save();ctx.beginPath();ctx.rect(s.x-20,s.y-s.height,40,s.height+8);ctx.clip();
  const strength=.3+.7*s.intensity;
  if(s.kind==='sparks'){
   ctx.strokeStyle='#f3bd66';ctx.lineWidth=1;
   for(let i=0;i<4;i++){const t=(clock*2.7+i*.23+index*.31)%1,dx=Math.sin(i*2.3+index)*s.height*.3*t,dy=-s.height*t;
    ctx.globalAlpha=(1-t)*strength;ctx.beginPath();ctx.moveTo(s.x+dx,s.y+dy);ctx.lineTo(s.x+dx*1.16,s.y+dy-2);ctx.stroke();}
  }else if(s.kind==='flame'){
   for(let i=0;i<3;i++){const x=s.x+(i-1)*3,h=s.height*(.65+.25*Math.sin(clock*11+i*1.7)),lean=Math.sin(clock*7+i)*2;
    ctx.globalAlpha=strength*.65;ctx.fillStyle=i===1?'#ffd57b':'#df762c';ctx.beginPath();ctx.moveTo(x-3,s.y);ctx.quadraticCurveTo(x-5+lean,s.y-h*.5,x+lean,s.y-h);ctx.quadraticCurveTo(x+4+lean,s.y-h*.35,x+3,s.y);ctx.closePath();ctx.fill();}
  }
  // Smoke follows cooling after direct contact ends, with bounded local drift.
  for(let i=0;i<3;i++){const t=(clock*.7+i/3+index*.17)%1;ctx.globalAlpha=(1-t)*strength*(s.kind==='sparks'?.13:.24);ctx.fillStyle='#a59e91';ctx.beginPath();ctx.arc(s.x+Math.sin(clock*1.5+i)*2*t,s.y-s.height*t,1.5+t*2.5,0,Math.PI*2);ctx.fill();}
  ctx.restore();
 }
 ctx.restore();
}
