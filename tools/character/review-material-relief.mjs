import {chromium} from '/data/data/com.termux/files/home/ticklemonster/node_modules/playwright-core/index.mjs';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
const dir='artifacts/cait-material-relief';fs.mkdirSync(dir,{recursive:true});
const browser=await chromium.connectOverCDP('http://127.0.0.1:9232'),context=await browser.newContext({viewport:{width:640,height:800}}),page=await context.newPage(),errors=[];
page.on('pageerror',e=>errors.push(e.message));
await page.addInitScript(()=>{window.requestAnimationFrame=()=>0;});

await page.route('**/game.js?*',async r=>{const response=await r.fetch();await r.fulfill({response,body:(await response.text()).replaceAll("'night3']","'night3','floral']")+'\nwindow.surfaceProbe={get cait(){return cait},renderer,scene:previewScene,camera:previewCamera,selectOutfit,bones,THREE,animate,get mixer(){return mixer}};'});});
try{
await page.goto('http://127.0.0.1:8106',{timeout:60000});await page.waitForFunction(()=>window.surfaceProbe?.cait,null,{timeout:120000,polling:500});
await page.evaluate(()=>{for(const e of document.body.children)if(e.id!=='game'&&e.tagName!=='SCRIPT')e.style.display='none';});
for(const outfit of ['casual','casual2','casual3','casual4','soccer','julia','winter','reporter','cowgirl','cheer','reporter2','summer','kasumi','yoga','nightgown','night2','night3','gaby','winter2','floral','hitomi','nevan','classic'])for(const side of ['front','back'])for(const pose of ['idle']){
 await page.evaluate(({outfit,side,pose})=>{const p=surfaceProbe;p.selectOutfit(outfit);p.animate(pose);p.mixer.update(pose==='walk'?.35:.5);p.scene.add(p.cait);p.scene.updateMatrixWorld(true);p.renderer.setViewport(0,0,640,800);p.renderer.setScissorTest(false);p.camera.aspect=.8;const hair=outfit==='classic';p.camera.position.set(side==='side'?(hair?.65:3.5):0,hair?1.58:.95,side==='front'?(hair?.65:3.5):side==='back'?-3.5:0);p.camera.lookAt(0,hair?1.57:.88,0);p.camera.updateProjectionMatrix();p.renderer.render(p.scene,p.camera);},{outfit,side,pose});
 await page.screenshot({path:`${dir}/${outfit}-${side}${pose==='walk'?'-walk':''}.png`});console.log(outfit,side);
}
for(const outfit of ['winter2','gaby','floral','casual','reporter2'])for(const detail of ['waist','boots']){
 await page.evaluate(({outfit,detail})=>{const p=surfaceProbe;p.selectOutfit(outfit);p.animate('walk');p.mixer.update(.25);p.scene.add(p.cait);p.scene.updateMatrixWorld(true);const y=detail==='waist'?1.04:.25;p.camera.position.set(.30,y,1.1);p.camera.lookAt(0,y,0);p.camera.updateProjectionMatrix();p.renderer.render(p.scene,p.camera);},{outfit,detail});
 await page.screenshot({path:`${dir}/${outfit}-${detail}-detail.png`});
}
fs.writeFileSync(dir+'/render-validation.json',JSON.stringify({errors,candidate_sha256:createHash('sha256').update(fs.readFileSync(dir+'/cait-reviewed.glb')).digest('hex')},null,2));if(errors.length)throw Error(errors.join('\n'));
}finally{await context.close();await browser.close();}
