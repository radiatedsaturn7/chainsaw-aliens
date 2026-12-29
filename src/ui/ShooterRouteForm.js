import {sampleRoute} from '../shooter/ShooterSimulation.js';
import {openEditorForm} from './shared/editorForm.js';
import {normalizeRoute} from '../shooter/shooterData.js';
export const ROUTE_PRESETS={
  overtake:[{time:0,x:-3,y:1,z:-10},{time:2,x:-2,y:-1,z:35},{time:4,x:2,y:1,z:65},{time:6,x:0,y:0,z:35},{time:9,x:5,y:-2,z:-5}],
  dive:[{time:0,x:0,y:-6,z:110},{time:2,x:-3,y:-2,z:75},{time:4,x:0,y:2,z:50},{time:6,x:3,y:0,z:25},{time:8,x:5,y:-4,z:-5}]
};
export async function editShooterRoute(route=[]){
  const points=route.length>=2?route:ROUTE_PRESETS.overtake;
  const readPoints=v=>ROUTE_PRESETS[v.mode]||points.map((_,i)=>Object.fromEntries(['time','x','y','z'].map(k=>[k,Number(v[`${k}${i}`])])));
  const preview={type:'preview',label:'Flight route: top and side views',animated:true,height:200,render:(canvas,v)=>{
    const ctx=canvas.getContext('2d'),path=readPoints(v);ctx.fillStyle='#101b2b';ctx.fillRect(0,0,320,200);ctx.font='11px sans-serif';
    for(const [index,axis] of ['x','y'].entries()){
      const left=index*160,project=p=>({x:left+80+p[axis]*5,y:175-(p.z+12)*.95});ctx.fillStyle='#cce6f8';ctx.fillText(index?'SIDE · Y / Z':'TOP · X / Z',left+8,16);ctx.strokeStyle='#445b72';ctx.beginPath();ctx.moveTo(left+5,164);ctx.lineTo(left+155,164);ctx.stroke();ctx.fillText('player',left+5,188);
      if(v.mode==='pattern'){ctx.fillText('Actor pattern',left+30,90);continue;}
      ctx.strokeStyle='#7ce8ed';ctx.beginPath();path.forEach((p,i)=>{const q=project(p);i?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y);});ctx.stroke();path.forEach((p,i)=>{const q=project(p);ctx.fillText(String(i+1),q.x+3,q.y-3);});
      if(path.every(p=>Object.values(p).every(Number.isFinite))&&path.at(-1).time>0){const q=project(sampleRoute(path,(performance.now()/1000)%path.at(-1).time));ctx.fillStyle='#ff8ede';ctx.beginPath();ctx.arc(q.x,q.y,4,0,Math.PI*2);ctx.fill();}
    }
  }};
  const fields=[{id:'mode',label:'Route',value:route.length?'custom':'pattern',options:['pattern','overtake','dive','custom'].map(value=>({value,label:value==='pattern'?'Use Actor flight pattern':value}))},preview,...points.flatMap((p,i)=>['time','x','y','z'].map(k=>({id:`${k}${i}`,label:`${k==='time'?'Seconds':k.toUpperCase()} · waypoint ${i+1}`,type:'number',value:p[k],section:{label:`Waypoint ${i+1}`,open:false}})))];
  const r=await openEditorForm('Flight Route',fields,{description:'Waypoints use seconds after spawn. X/Y are offsets from the encounter. Z is distance ahead of the player; negative Z starts behind. Custom uses the waypoint fields. The ship exits after the final waypoint.',validate:v=>v.mode!=='custom'||points.every((_,i)=>!i||Number(v[`time${i}`])>Number(v[`time${i-1}`]))?'':'Waypoint times must increase.'});
  return r?r.mode==='pattern'?[]:normalizeRoute(ROUTE_PRESETS[r.mode]||points.map((_,i)=>Object.fromEntries(['time','x','y','z'].map(k=>[k,r[`${k}${i}`]])))):null;
}
