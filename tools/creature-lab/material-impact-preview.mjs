import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9239';
const url=process.env.CDP_URL,target=await(await fetch(url+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Emulation.setDeviceMetricsOverride',{width:900,height:540,deviceScaleFactor:1,mobile:false});
 await page.call('Page.navigate',{url:'http://127.0.0.1:8000/tools/creature-lab/play.html'});
 await new Promise(r=>setTimeout(r,800));
 const result=await page.evaluate(async()=>{
  const {default:Effect}=await import('/src/entities/Effect.js');
  document.body.replaceChildren();const canvas=document.createElement('canvas');canvas.width=900;canvas.height=540;document.body.append(canvas);const c=canvas.getContext('2d');c.fillStyle='#14202a';c.fillRect(0,0,900,540);c.font='18px sans-serif';c.fillStyle='white';c.fillText('Actual particle renderer — contact and defeat bursts at 0.10 seconds',25,35);
  const rows=[];for(const [index,type]of ['green-blood','metal-sparks'].entries())for(const [j,death]of [false,true].entries()){
   const x=220+index*440,y=150+j*240,e=new Effect(x,y,type,{death,direction:1});e.update(.1);e.draw(c);c.fillStyle='white';c.fillText(`${type} / ${death?'defeat':'hit'}`,x-100,y+95);rows.push({type,death,particles:e.fragments.length});
  }return rows;
 });assert.equal(result.length,4);const shot=await page.call('Page.captureScreenshot',{format:'png'});fs.writeFileSync('artifacts/creature-lab/material-impact-preview.png',Buffer.from(shot.data,'base64'));console.log(JSON.stringify(result));
}finally{page.close();await fetch(url+'/json/close/'+target.id);}
