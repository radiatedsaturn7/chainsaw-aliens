import {chromium} from '/data/data/com.termux/files/home/ticklemonster/node_modules/playwright-core/index.mjs';
import fs from 'node:fs';
const dir=process.env.SKIRT_REVIEW_DIR||'artifacts/cait-skirts/before';fs.mkdirSync(dir,{recursive:true});
const browser=await chromium.connectOverCDP('http://127.0.0.1:9232'),context=await browser.newContext({viewport:{width:640,height:800}}),page=await context.newPage(),errors=[];
page.on('pageerror',e=>errors.push(e.message));
await page.addInitScript(()=>{window.requestAnimationFrame=()=>0;});

await page.route('**/game.js?*',async r=>{const response=await r.fetch();await r.fulfill({response,body:(await response.text()).replaceAll("'reporter2']","'reporter2','hitomi']")+'\nwindow.surfaceProbe={get cait(){return cait},renderer,scene:previewScene,camera:previewCamera,selectOutfit,bones,THREE,animate,get idle(){return idle},get walk(){return walk},get mixer(){return mixer}};'});});
try{
await page.goto(`http://127.0.0.1:${process.env.SKIRT_REVIEW_PORT||8080}`,{timeout:60000});await page.waitForFunction(()=>window.surfaceProbe?.cait,null,{timeout:120000,polling:500});
await page.evaluate(()=>{for(const e of document.body.children)if(e.id!=='game'&&e.tagName!=='SCRIPT')e.style.display='none';});
for(const outfit of (process.env.SKIRT_REVIEW_OUTFITS?.split(',')||['casual3','casual4','nevan','cheer','reporter2']))for(const pose of ['idle','walk'])for(const angle of [0,45,90,135,180,225,270,315]){
 await page.evaluate(({outfit,angle,pose})=>{const p=surfaceProbe;p.selectOutfit(outfit);p.mixer.stopAllAction();p[pose].reset().setEffectiveWeight(1).play();p.mixer.update(pose==='walk'?.35:.5);p.scene.add(p.cait);p.scene.updateMatrixWorld(true);p.renderer.setViewport(0,0,640,800);p.renderer.setScissorTest(false);p.camera.aspect=.8;const a=angle*Math.PI/180;p.camera.position.set(Math.sin(a)*2.6,.85,Math.cos(a)*2.6);p.camera.lookAt(0,.85,0);p.camera.updateProjectionMatrix();p.renderer.render(p.scene,p.camera);},{outfit,angle,pose});
 await page.screenshot({path:`${dir}/${outfit}-${pose}-${angle}.png`});console.log(outfit,pose,angle);
}
fs.writeFileSync(dir+'/render-validation.json',JSON.stringify({errors},null,2));if(errors.length)throw Error(errors.join('\n'));
}finally{await context.close();await browser.close();}
