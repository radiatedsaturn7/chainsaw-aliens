import {chromium} from '/data/data/com.termux/files/home/ticklemonster/node_modules/playwright-core/index.mjs';
import fs from 'node:fs';
const out='artifacts/garage-arm-clearance';
const browser=await chromium.connectOverCDP('http://127.0.0.1:9232'),context=await browser.newContext({viewport:{width:960,height:640}}),page=await context.newPage(),errors=[];
page.on('pageerror',e=>errors.push(e.message));await page.addInitScript(()=>{window.requestAnimationFrame=()=>0;});
try{
 await page.goto('http://127.0.0.1:8000/tools/cinematics/preview.html');await page.waitForFunction(()=>!!window.review,null,{timeout:180000,polling:500});
 const full=await page.evaluate(()=>review.renderer.render(review.direction('providence-garage',1),960,540).toDataURL().split(',')[1]);fs.writeFileSync(out+'/opening.png',Buffer.from(full,'base64'));
 const frames=await page.evaluate(async()=>{const {garageActionSample}=await import('../../src/cinematics/CharacterPerformance.js');const frames=[];for(const name of ['rob','cait']){const seen=new Set();for(let t=0;t<125;t+=.25){const a=garageActionSample(t,name);if(a.weight>.95&&!seen.has(a.id)){seen.add(a.id);for(const offset of [-.75,0,2.75])frames.push({name,time:t+offset,id:a.id+'-'+offset});frames.push({name,time:t,id:a.id+'-side',side:true});}}}return frames;});
 for(const f of frames.filter(f=>(!process.env.REVIEW_ACTOR||f.name===process.env.REVIEW_ACTOR)&&new RegExp(process.env.REVIEW_ACTION||'sleeve|headwear|neck|warm-hands|pockets').test(f.id)&&!f.id.endsWith('2.75'))){
  const result=await page.evaluate(f=>{const r=review.renderer;r.render(review.direction('providence-garage',f.time),640,800);const actor=r.actors.get(f.name==='rob'?'robLab':'cait');for(const a of r.actors.values())a.root.visible=a===actor;r.scenery.visible=false;for(const c of r.cars.values())c.visible=false;const fog=r.scene.fog;r.scene.fog=null;
   r.camera.position.set(actor.root.position.x+(f.side?3.2:.6),1.1,f.side?-2.5:-5.7);r.camera.lookAt(actor.root.position.x,1.0,-2.5);r.camera.fov=37;r.camera.aspect=.8;r.camera.updateProjectionMatrix();r.renderer.render(r.scene,r.camera);const image=r.canvas.toDataURL().split(',')[1];r.scenery.visible=true;r.scene.fog=fog;return image;},f);
  fs.writeFileSync(`${out}/${f.name}-${f.id}.png`,Buffer.from(result,'base64'));console.log(f.name,f.id);
 }
 fs.writeFileSync(out+'/validation.json',JSON.stringify({errors,frames},null,2));if(errors.length)throw Error(errors.join('\n'));
}finally{await context.close();await browser.close();}
