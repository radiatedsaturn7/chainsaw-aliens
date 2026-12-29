import {catalogAudio} from './catalog_audio.mjs';
import fs from 'node:fs';
import {gzipSync,gunzipSync} from 'node:zlib';
import {normalizeCarGauges} from '../../src/racing/CarGauges.js';
import {normalizeCarFx} from '../../src/racing/CarFx.js';
const root='data/server-storage/files',read=p=>{const d=JSON.parse(fs.readFileSync(p));return d.__chainsawStorage?JSON.parse(gunzipSync(Buffer.from(d.data,'base64'))):d;};
const write=(p,d)=>{const raw=fs.readFileSync(p,'utf8'),old=JSON.parse(raw),compact=!raw.trim().includes('\n');fs.writeFileSync(p,JSON.stringify(old.__chainsawStorage?{...old,data:gzipSync(JSON.stringify(d),{level:9,mtime:0}).toString('base64')}:d,null,compact?0:2)+'\n');};
const manifest=read(root+'/manifest.json'),reference=read(root+'/'+manifest.folders.cars['RTG-001']).car;
const overrides=read('tools/cars/lamp-placement-overrides.json').cars;
const names=Object.entries(manifest.folders.cars).filter(([,p])=>{const c=read(root+'/'+p).car;return fs.existsSync('assets/car-catalog/'+c.id+'/import.json')&&read('assets/car-catalog/'+c.id+'/import.json').cockpitCalibration?.size&&(!c.art.fx?.length||c.art.fx.some(f=>f.id.startsWith('catalog-')));}).map(([n])=>n);
export function retrofitCluster(car,cal,reference){
 cal={...cal,size:cal.size||cal.sourceImageSize,cluster:cal.cluster||cal.clusterPixels,wheel:cal.wheel||cal.wheelPivotAndWidthPixels};
 const old=car.art.gauges.interior.widgets,color=cal.gaugeColor||old.find(g=>g.source==='speed')?.color||'#ffffff';
 const [w,h]=cal.size,[x,y,cw,ch]=cal.cluster;
 const electric=car.tuning?.powertrainType==='electric'||old.some(g=>g.source==='tractionBattery.powerKw'),battery=old.some(g=>g.source==='tractionBattery.percent');
 const bySource=source=>structuredClone(reference.art.gauges.interior.widgets.find(g=>g.source===source));
 const widgets=[];
 const place=(g,rx,ry,rw,rh)=>{Object.assign(g,{id:'catalog-cluster-'+g.source,x:(x+cw*rx)/w,y:(y+ch*ry)/h,width:cw*rw/w,height:ch*rh/h});widgets.push(g);return g;};
 const rpm=bySource('rpm');if(electric){Object.assign(rpm,structuredClone(old.find(g=>g.source==='tractionBattery.powerKw')),{source:'tractionBattery.powerKw',format:'number',units:'kW'});}
 else Object.assign(rpm.tachometer,{autoScale:true,autoRedline:true,showFace:true,safeColor:color,majorColor:color,minorColor:color});
 // Authored arc images override palette colors; use the same dial geometry with colored arcs.
 rpm.safeArcArtRef='';rpm.dangerArcArtRef='';
 place(rpm,.02,.02,.30,.70);
 place(bySource('speed'),.34,.03,.38,.38);
 place(bySource('gear'),.43,.43,.17,.30);
 const reserve=bySource('fuel');if(battery){Object.assign(reserve,structuredClone(old.find(g=>g.source==='tractionBattery.percent')),{format:'bar',min:0,max:100});}
 place(reserve,.76,.20,.21,.48);
 for(const g of widgets){Object.assign(g,{color,textColor:color,outline:0,fontSize:Math.max(4,Math.min(30,g.height*300*(g.format==='dial'?.23:.6)))});if(g.tachometer?.font)g.tachometer.font.textColor=color;}
 const lamps=reference.art.gauges.interior.widgets.filter(g=>g.source.endsWith('light')&&!['leftsignallight','rightsignallight'].includes(g.source)&&!(electric&&['enginelight','oillight','lowfuellight'].includes(g.source)));
 const size=Math.min(ch*.19,cw/(lamps.length+1));
 lamps.forEach((g,i)=>{const v=structuredClone(g);place(v,.02+i*(.96/lamps.length),.79,size/cw,size/ch);});
 place(bySource('leftsignallight'),.33,.48,.07,.19);place(bySource('rightsignallight'),.65,.48,.07,.19);
 car.art.gauges.interior=normalizeCarGauges({interior:{enabled:true,coordinateSpace:'dashboard',widgets}}).interior;
 return {color,driveSide:cal.wheel[0]/w>.5?'right':'left',electric,battery,cluster:cal.cluster};
}
// Search the saved sprite's lamp zone, not the car's world-space bounding box.
// Each point is independently fitted; low-confidence points retain a conservative
// silhouette-relative position and are reported for review.
export function fitLamp(doc,index,target,kind){
 const b=doc.frameBounds[index],frame=doc.frames[index],w=doc.width,h=doc.height;
 const tx=b.x+b.width*target[0],ty=b.y+b.height*target[1];let best=null;
 const radius=Math.max(2,Math.round(b.width*.012));
 for(let y=Math.max(b.y,Math.round(ty-b.height*.13));y<Math.min(b.y+b.height,ty+b.height*.13);y+=2)for(let x=Math.max(b.x,Math.round(tx-b.width*.11));x<Math.min(b.x+b.width,tx+b.width*.11);x+=2){
  let score=0,n=0;
  for(let dy=-radius;dy<=radius;dy+=2)for(let dx=-radius;dx<=radius;dx+=2){const px=x+dx,py=y+dy;if(px<0||px>=w||py<0||py>=h)continue;const hex=frame[py*w+px];if(!hex)continue;const r=parseInt(hex.slice(1,3),16),g=parseInt(hex.slice(3,5),16),blue=parseInt(hex.slice(5,7),16);n++;
   score+=kind==='red'?Math.max(0,r-Math.max(g,blue)*1.35):Math.max(0,Math.min(r,g,blue)-100);
  }
  score=(n?score/n:0)-30*Math.hypot((x-tx)/(b.width*.11),(y-ty)/(b.height*.13));
  if(!best||score>best.score)best={x,y,score};
 }
 const certain=best&&best.score>8;
 return {x:(certain?best.x:tx)/w-.5,y:(certain?best.y:ty)/h-.5,confidence:certain?'pixel-fit':'silhouette-estimate'};
}
const zones={front:{front:[[.22,.59],[.78,.59]]},frontLeft:{front:[[.62,.61],[.89,.61]],rear:[[.06,.51]]},frontRight:{front:[[.11,.61],[.38,.61]],rear:[[.94,.51]]},rear:{rear:[[.15,.58],[.85,.58]]},rearLeft:{rear:[[.08,.57],[.40,.57]],front:[[.96,.58]]},rearRight:{rear:[[.60,.57],[.92,.57]],front:[[.04,.58]]},left:{front:[[.96,.53]],rear:[[.03,.51]]},right:{front:[[.04,.53]],rear:[[.97,.51]]}};
export function retrofitLights(car,doc){
 const effects=[['tail','Tail lights','headlights','taillight','rear',.38,.075],['brake','Brake lights','braking','taillight','rear',.85,.085],['low','Headlights','low-beams','headlight','front',.55,.08],['high','High beams','high-beams','headlight','front',.8,.11],['aux','Auxiliary lights','aux-lights','headlight','front',.65,.12],['reverse','Reverse lights','reverse','headlight','rear',.60,.045],['left','Left turn signal','turn-left','turnsignal-amber','both',.8,.045],['right','Right turn signal','turn-right','turnsignal-amber','both',.8,.045]].map(([id,name,trigger,artRef,zone,opacity,size])=>({id:'catalog-'+id,name,triggers:[trigger],artRef,zone,opacity,size,anchor:'body',enabled:true,views:{}}));
 const points=[];
 for(const [slot,z] of Object.entries(zones)){
  const frame=car.art.angleLayers[slot].body.frameIndex,b=doc.frameBounds[frame];
  for(const [end,targets] of Object.entries(z)){
   const manual=overrides[car.id]?.[slot],scale=Math.min(236/doc.width,96/doc.height);
   const fitted=manual?manual.map(([x,y])=>({x:(x-(240-doc.width*scale)/2)/scale/doc.width-.5,y:(y-(100-doc.height*scale)/2)/scale/doc.height-.5,confidence:'reviewed'})):targets.map(t=>fitLamp(doc,frame,t,end==='rear'?'red':'white'));
   points.push(...fitted.map(p=>({slot,end,...p})));
   for(const e of effects){if(e.zone!==end&&e.zone!=='both')continue;
    let placements=fitted.map(({x,y})=>({x,y}));
    if(e.zone==='both'){
     // Image-left is vehicle-right at the nose, vehicle-left at the rear.
     const side=e.id==='catalog-left'?'left':'right';
     if(targets.length===1){if(slot.toLowerCase().includes(side)===false)continue;}
     else{const diagonal=slot!=='front'&&slot!=='rear';const leftIndex=end==='front'?(diagonal?0:1):(diagonal?1:0);placements=placements.filter((_,i)=>i===(side==='left'?leftIndex:1-leftIndex));}
    }
    if(e.id==='catalog-reverse')placements=placements.map(p=>({...p,y:p.y+.035*b.height/doc.height}));
    const v=e.views[slot]||{artRef:e.artRef,placements:[],width:e.size*b.width/doc.width,height:e.size*b.width/doc.height,opacity:e.opacity};v.placements.push(...placements);e.views[slot]=v;
   }
  }
 }
 car.art.fx=normalizeCarFx(effects);return points;
}
function outsideScope(car){const c=structuredClone(car);delete c.art.gauges.interior;delete c.art.fx;delete c.audio;delete c.tuning.engineProfile;for(const t of Object.values(c.transmissions||{}))delete t.engineProfile;return JSON.stringify(c);}
if(process.argv[1]?.endsWith('complete_catalog_equipment.mjs')){
 const report=[];
 for(const name of names){
  const p=root+'/'+manifest.folders.cars[name],d=read(p),c=d.car,before=outsideScope(c),config=read('assets/car-catalog/'+c.id+'/import.json');
  const cluster=retrofitCluster(c,config.cockpitCalibration,reference);
  const body=read(root+'/'+manifest.folders.art[c.art.angleLayers.front.body.artRef]);
  const lights=retrofitLights(c,body);
  const sound=catalogAudio(c);c.audio={...c.audio,engineProfile:sound.profile,turboEnabled:sound.turboEnabled,backfireEnabled:sound.backfireEnabled};
  if(sound.profile){c.tuning.engineProfile=sound.profile;for(const t of Object.values(c.transmissions||{}))t.engineProfile=sound.profile;}
  if(outsideScope(c)!==before)throw Error('Unrelated car data changed: '+name);
  d.savedAt=Date.now();write(p,d);const meta=p.replace('document.json','metadata.json');write(meta,{...read(meta),savedAt:d.savedAt});
  // Persist the equipment in the importer source too, so a later re-import keeps it.
  config.car.art.gauges={...config.car.art.gauges,interior:c.art.gauges.interior};config.car.art.fx=c.art.fx;config.car.audio=c.audio;config.car.tuning.engineProfile=c.tuning.engineProfile;for(const [key,t] of Object.entries(config.car.transmissions||{}))t.engineProfile=c.transmissions[key]?.engineProfile;config.equipmentCalibration={version:1,method:'Authored dashboard region and color; lamp-zone pixel fitting with silhouette fallback',cluster,lights};write('assets/car-catalog/'+c.id+'/import.json',config);
  report.push({name,...cluster,sound,lights});
 }
 fs.writeFileSync('artifacts/catalog-equipment-report.json',JSON.stringify(report,null,2)+'\n');console.log(`Updated ${report.length} clusters and light sets.`);
}
