import fs from 'node:fs';
import {connect,wait,shot} from '../../../artifacts/caits-castle-lod-fix/cdp.mjs';
const c=await connect(),outfits=(process.env.OUTFITS||'soccer,reporter2,classic,casual,casual2,casual3,casual4,julia,winter,reporter,cowgirl,cheer,summer,kasumi,yoga,night2,night3,gaby,winter2,floral,hitomi,ivory,nevan').split(',');
try{await c.cmd('Page.enable');await c.cmd('Emulation.setDeviceMetricsOverride',{width:640,height:800,deviceScaleFactor:1,mobile:false});await c.cmd('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;'});
for(const [label,port] of (process.env.PORT?[[process.env.LABEL||'trial',Number(process.env.PORT)]]:[['source',8130],['reduced',8131]])){
await c.cmd('Page.navigate',{url:`http://127.0.0.1:${port}/`});await wait(c,'!!window.surfaceProbe?.mixer');
await c.ev(`for(const e of document.body.children)if(e.id!=='game'&&e.tagName!=='SCRIPT')e.style.display='none';const p=surfaceProbe;p.scene.add(p.cait);p.mixer.stopAllAction();p.renderer.setViewport(0,0,640,800);p.renderer.setScissorTest(false);p.camera.aspect=.8;p.camera.updateProjectionMatrix();`);
for(const outfit of outfits)for(const time of [0,.975])for(const [angle,y,distance,name] of [[0,.90,3.4,'front'],[Math.PI,.90,3.4,'back'],[1.57,.90,3.4,'side'],[0,1.57,.95,'hair']]){
await c.ev(`(()=>{const p=surfaceProbe;p.selectOutfit(${JSON.stringify(outfit)});p.mixer.stopAllAction();const clip=p.mixer._actions.find(a=>a.getClip().name==='walk');clip.reset().play();clip.time=${time};p.mixer.update(0);p.cait.rotation.set(0,${angle},0);p.camera.position.set(0,${y},${distance});p.camera.lookAt(0,${y},0);p.scene.updateMatrixWorld(true);p.renderer.render(p.scene,p.camera);})()`);
await shot(c,`artifacts/purple-outfit/${label}-${outfit}-${name}-${time}.png`);
}console.log(label,'done');}
const faces=await c.ev(`(()=>{const results=[];for(const outfit of ['classic','nevan','purple','ivory','classic']){surfaceProbe.selectOutfit(outfit);surfaceProbe.cait.traverse(o=>{if(o.isMesh)for(const m of [].concat(o.material||[]))if(['Classic_body_face','Nevan_face'].includes(m.name))results.push({outfit,material:m.name,map:m.map.uuid,geometry:o.geometry.uuid});});}return results;})()`);fs.writeFileSync('artifacts/purple-outfit/face-switch-check.json',JSON.stringify(faces,null,2));if(faces.length!==5||faces.some(f=>f.geometry!==faces[0].geometry)||faces.filter(f=>f.outfit!=='nevan').some(f=>f.map!==faces[0].map)||faces[1].map===faces[0].map)throw Error('Face isolation failed');
}finally{await c.close()}
