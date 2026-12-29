import {chromium} from '/data/data/com.termux/files/home/ticklemonster/node_modules/playwright-core/index.mjs';
import fs from 'node:fs';
const dir='artifacts/cait-night-sheer';fs.mkdirSync(dir,{recursive:true});
const browser=await chromium.connectOverCDP('http://127.0.0.1:9232'),context=await browser.newContext({viewport:{width:640,height:800}}),page=await context.newPage(),errors=[];
page.on('pageerror',e=>errors.push(e.message));
await page.addInitScript(()=>{window.requestAnimationFrame=()=>0;});

await page.route('**/game.js?*',async r=>{const response=await r.fetch();await r.fulfill({response,body:(await response.text()).replace('o.castShadow=true;for(const m of materials)',"o.castShadow=!materials.every(m=>m.name?.startsWith('Nightgown_robe')||m.name?.startsWith('Night3_robe'));for(const m of materials)").replaceAll("'yoga']","'yoga','nightgown']")+'\nwindow.surfaceProbe={get cait(){return cait},renderer,scene:previewScene,camera:previewCamera,selectOutfit,bones,THREE,animate,get idle(){return idle},get walk(){return walk},get mixer(){return mixer}};'});});
try{
await page.goto('http://127.0.0.1:8093',{timeout:60000});await page.waitForFunction(()=>window.surfaceProbe?.cait,null,{timeout:120000,polling:500});
await page.evaluate(()=>{for(const e of document.body.children)if(e.id!=='game'&&e.tagName!=='SCRIPT')e.style.display='none';});
for(const outfit of ['nightgown','night3','classic'])for(const side of ['front','side','back','threequarter'])for(const pose of (outfit==='classic'?['idle']:['idle','walk'])){
 await page.evaluate(({outfit,side,pose})=>{const p=surfaceProbe;p.selectOutfit(outfit);p.mixer.stopAllAction();p[pose].reset().setEffectiveWeight(1).play();p.mixer.update(pose==='walk'?.35:.5);p.scene.add(p.cait);p.scene.updateMatrixWorld(true);p.renderer.setViewport(0,0,640,800);p.renderer.setScissorTest(false);p.camera.aspect=.8;const hair=outfit==='classic';p.camera.position.set(side==='front'||side==='back'?0:hair?.65:side==='threequarter'?2.47:3.5,hair?1.58:.95,side==='front'?(hair?.65:3.5):side==='back'?-3.5:side==='threequarter'?2.47:0);p.camera.lookAt(0,hair?1.57:.88,0);p.camera.updateProjectionMatrix();p.renderer.render(p.scene,p.camera);},{outfit,side,pose});
 await page.screenshot({path:`${dir}/${outfit}-${side}${pose==='walk'?'-walk':''}.png`});console.log(outfit,side);
}

for(const outfit of ['nightgown','night3'])for(const low of [false,true])for(let angle=0;angle<360;angle+=low?90:15){
 await page.evaluate(({angle,low,outfit})=>{const p=surfaceProbe;p.selectOutfit(outfit);p.mixer.stopAllAction();p[low?'walk':'idle'].reset().play();p.mixer.update(low?.35:.5);p.scene.add(p.cait);p.scene.updateMatrixWorld(true);const a=angle*Math.PI/180,r=low?1.8:3.5;p.camera.position.set(Math.sin(a)*r,low?-.8:.95,Math.cos(a)*r);p.camera.lookAt(0,low?.55:.88,0);p.camera.updateProjectionMatrix();p.renderer.render(p.scene,p.camera);},{angle,low,outfit});
 await page.screenshot({path:`${dir}/${outfit}-${low?'low':'turn'}-${String(angle).padStart(3,'0')}.png`});
}
fs.writeFileSync(dir+'/render-validation.json',JSON.stringify({errors},null,2));if(errors.length)throw Error(errors.join('\n'));
}finally{await context.close();await browser.close();}
