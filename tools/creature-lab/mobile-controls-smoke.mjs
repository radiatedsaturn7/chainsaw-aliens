import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000',out='artifacts/creature-lab';
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Emulation.setUserAgentOverride',{userAgent:'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36',userAgentMetadata:{brands:[{brand:'Chromium',version:'131'}],fullVersion:'131.0.0.0',platform:'Android',platformVersion:'13.0.0',architecture:'arm',model:'Pixel 7',mobile:true}});await page.call('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});await page.call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;window.__creatureErrors=[];window.addEventListener("error",e=>__creatureErrors.push(e.message));'});await page.call('Page.navigate',{url:base+'/?hideFullscreenForTesting=1'});
 let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>!!window.__gameReady&&!window.__game?.loading);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready);



 await page.evaluate(async()=>{
  const g=__game,{createCreatureLabLevel}=await import('/src/creatures/CreatureLabLevel.js');g.enterEditor();g.applyWorldData(createCreatureLabLevel());g.editor.startWithEverything=true;g.exitEditor({playtest:true});g.spawnPauseTimer=0;
  for(const node of document.querySelectorAll('#studio-boot,.fullscreen-prompt'))node.style.display='none';
  for(let i=0;i<60;i++)g.update(1/60);g.draw();
 });
 const reports=[];
 for(const [width,height]of [[390,844],[844,390]]){
  await page.call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true});await new Promise(r=>setTimeout(r,150));
  const points=await page.evaluate(()=>{
   const g=__game;g.update(1/60);g.draw();const c=g.mobileControls,r=g.canvas.getBoundingClientRect(),point=(x,y,id)=>({x:r.left+x*r.width/g.canvas.width,y:r.top+y*r.height/g.canvas.height,id,radiusX:2,radiusY:2,force:1});
   const button=id=>{const b=c.getVisibleButtons('playing').find(b=>b.id===id);return point(b.pill?b.x+b.w/2:b.x,b.pill?b.y+b.h/2:b.y,id==='attack'?2:id==='select'?3:id==='jump'?4:5);};
   return {left:point(c.joystick.center.x-c.joystick.radius*.75,c.joystick.center.y,1),up:point(c.joystick.center.x,c.joystick.center.y-c.joystick.radius*.75,1),down:point(c.joystick.center.x,c.joystick.center.y+c.joystick.radius*.75,1),mobile:g.isMobile,move:point(c.joystick.center.x+c.joystick.radius*.75,c.joystick.center.y,1),attack:button('attack'),select:button('select'),jump:button('jump'),start:button('start'),buttons:c.getVisibleButtons('playing').map(b=>b.id),weapons:g.weaponSlots.map(w=>w.id)};
  });
  assert(points.mobile);assert.deepEqual(points.buttons,['attack','jump','select','start']);assert.deepEqual(points.weapons,['chainsaw','flamethrower']);
  const touch=async(type,points)=>page.call('Input.dispatchTouchEvent',{type,touchPoints:points});
  const step=async(n=1)=>page.evaluate(n=>{for(let i=0;i<n;i++)__game.update(1/60);return {state:__game.state,x:__game.player.x,vy:__game.player.vy,weapon:__game.getActiveWeapon().id,left:__game.input.isDown('left'),up:__game.input.isDown('up'),down:__game.input.isDown('down'),right:__game.input.isDown('right'),attack:__game.input.isDown('attack')};},n);
  const before=await step();await touch('touchStart',[points.move]);await touch('touchStart',[points.move,points.attack]);const held=await step(5);assert(held.right&&held.attack);assert(held.x>before.x);
  await touch('touchStart',[points.move,points.attack,points.select]);const switched=await step();assert.notEqual(switched.weapon,before.weapon);assert(switched.right&&switched.attack);
  const sustained=await step(5);assert.equal(sustained.weapon,switched.weapon);
  await touch('touchEnd',[points.select]);const stillHeld=await step();assert(stillHeld.right&&stillHeld.attack);await touch('touchStart',[points.move,points.attack,points.select]);const returned=await step();assert.equal(returned.weapon,before.weapon);
  await touch('touchEnd',[]);const released=await step(2);assert(!released.right&&!released.attack);
  const directions={};for(const direction of ['left','up','down']){await touch('touchStart',[points[direction]]);directions[direction]=await step(2);assert(directions[direction][direction]);await touch('touchEnd',[]);await step();}
  const grounded=await step(90);assert.equal(grounded.vy,0);
  await touch('touchStart',[points.jump]);const jump=await step();assert(jump.vy<0);await touch('touchEnd',[]);await step();
  await touch('touchStart',[points.start]);const paused=await step();assert.equal(paused.state,'pause');await touch('touchEnd',[]);await step();
  await touch('touchStart',[points.start]);const resumed=await step();assert.equal(resumed.state,'playing');await touch('touchEnd',[]);await step();
  await page.evaluate(()=>__game.draw());const shot=await page.call('Page.captureScreenshot',{format:'png'});fs.writeFileSync(out+'/mobile-controls-'+(height>width?'portrait':'landscape')+'.png',Buffer.from(shot.data,'base64'));
  reports.push({width,height,points,directions,before,held,switched,sustained,stillHeld,returned,released,jump,paused,resumed});
 }
 fs.writeFileSync(out+'/mobile-controls-game.json',JSON.stringify(reports,null,2));console.log(JSON.stringify(reports.map(r=>({width:r.width,height:r.height,switch:r.switched.weapon,jump:r.jump.vy,pause:r.paused.state,resume:r.resumed.state}))));
}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
