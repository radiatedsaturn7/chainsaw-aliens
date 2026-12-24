// Render every authored attack's windup, strike and recovery for visual review.
// This records model poses; it does not replace runtime AI/contact tests.
import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9239';const cdp=process.env.CDP_URL,base=process.env.LAB_URL||'http://127.0.0.1:8000',out='artifacts/creature-lab/attack-review';fs.mkdirSync(out,{recursive:true});
const target=await(await fetch(cdp+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id),rows=[];
try{
 await page.call('Page.enable');await page.call('Network.enable');await page.call('Network.setCacheDisabled',{cacheDisabled:true});await page.call('Network.setBypassServiceWorker',{bypass:true});await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;'});
 await page.call('Page.navigate',{url:base+'/tools/creature-lab/index.html'});
 let ready=false;for(let i=0;i<180;i++){ready=await page.evaluate(()=>document.querySelector('#creature')?.options.length===15);if(ready)break;await new Promise(r=>setTimeout(r,200));}assert(ready);
 const ids=await page.evaluate(async()=>Object.values((await import('/src/creatures/CreatureCatalog.js')).CREATURE_CATALOG).filter(c=>c.attacks.length).map(c=>c.id));
 const requested=process.argv.slice(2);assert(requested.every(id=>ids.includes(id)),'Unknown creature');
 for(const id of requested.length?requested:ids){
  const result=await page.evaluate(async id=>{
   const {updateCreatureViewer,drawCreatureViewer}=await import('/tools/creature-lab/viewer.js'),{creatureDefinition}=await import('/src/creatures/CreatureCatalog.js'),{creatureInspectionModel}=await import('/src/creatures/CreatureModels.js');
   document.getElementById('surface').value='runtime';document.getElementById('lod').value='0';
   const T=await import('/src/vendorBridge/three.js'),manager=T.DefaultLoadingManager,previous={start:manager.onStart,load:manager.onLoad,error:manager.onError};let started=false,resolve,reject;
   const loaded=new Promise((yes,no)=>{resolve=yes;reject=no;});manager.onStart=()=>{started=true;};manager.onLoad=()=>resolve();manager.onError=url=>reject(Error('Texture load failed '+url));
   try{await updateCreatureViewer(id);if(started)await loaded;}finally{manager.onStart=previous.start;manager.onLoad=previous.load;manager.onError=previous.error;}
   drawCreatureViewer(0,false,true);
   const definition=creatureDefinition(id),model=creatureInspectionModel(id),canvas=document.getElementById('mesh'),sheet=document.createElement('canvas');sheet.width=1200;sheet.height=definition.attacks.length*330+36;
   const ctx=sheet.getContext('2d');ctx.fillStyle='#101820';ctx.fillRect(0,0,sheet.width,sheet.height);ctx.fillStyle='#fff';ctx.font='20px sans-serif';ctx.fillText(definition.name+' — authored attack poses',12,26);
   const attacks=[];document.getElementById('yaw').value='.7';
   for(const [index,attack]of definition.attacks.entries()){
    const clip=model.animations.find(c=>c.id==='attack-'+attack.id);if(!clip)throw Error('Missing clip '+id+attack.id);
    const phases=[['windup',attack.anticipation*.8],['strike',attack.anticipation+attack.active*.5],['recovery',attack.anticipation+attack.active+attack.recovery*.5]];
    for(const [column,[phase,time]]of phases.entries()){
     const select=document.getElementById('clip');select.value=clip.id;select.dispatchEvent(new Event('change'));
     const slider=document.getElementById('poseTime');slider.value=time;slider.dispatchEvent(new Event('input'));drawCreatureViewer(0,false,true);
     const status=document.getElementById('meshStatus').textContent;if(status.includes('error'))throw Error(status);
     ctx.drawImage(canvas,column*400,index*330+64,400,290);ctx.fillStyle='#fff';ctx.font='14px sans-serif';ctx.fillText(attack.id+' / '+phase+' / '+time.toFixed(2)+'s',column*400+8,index*330+54);
    }
    attacks.push({id:attack.id,phases:phases.map(([phase,time])=>({phase,time})),events:clip.events});
   }
   return {id,attacks,image:sheet.toDataURL('image/png')};
  },id);
  fs.writeFileSync(out+'/'+id+'.png',Buffer.from(result.image.split(',')[1],'base64'));delete result.image;rows.push(result);fs.writeFileSync(out+'/manifest.json',JSON.stringify({scope:'Authored model pose review; not runtime contact or AI approval',rows},null,2));console.log(id+': '+result.attacks.length+' attacks captured');
 }
}finally{page.close();await fetch(cdp+'/json/close/'+target.id);}
