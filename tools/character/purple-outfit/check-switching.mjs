import fs from 'node:fs';
import {connect,wait,shot} from '../../../artifacts/caits-castle-lod-fix/cdp.mjs';
const c=await connect();
try{
 await c.cmd('Page.enable');await c.cmd('Emulation.setDeviceMetricsOverride',{width:640,height:800,deviceScaleFactor:1,mobile:false});
 await c.cmd('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;'});
 await c.cmd('Page.navigate',{url:'http://127.0.0.1:8138/'});await wait(c,'!!window.surfaceProbe?.mixer');
 const results=await c.ev("(()=>{const p=surfaceProbe,result=[];for(const outfit of ['purple','classic','emerald','purple']){p.selectOutfit(outfit);let purple=0,other=0,hair=0,sheer=0;p.cait.traverse(o=>{if(o.isMesh)for(const m of [].concat(o.material||[])){if(m.userData?.wardrobe==='purple'&&m.visible)purple++;if(m.userData?.wardrobe&&m.userData.wardrobe!==outfit&&m.visible)other++;if(m.name.startsWith('Hair_')&&m.visible)hair++;if(m.name.startsWith('Purple_lace_drape')&&m.side===2&&!m.depthWrite&&m.transparent)sheer++;}});result.push({outfit,purple,other,hair,sheer,saved:localStorage.getItem('cait-outfit')});}return result;})()");
 for(const r of results){if(r.other!==0||r.saved!==r.outfit||r.outfit==='purple'&&(!r.purple||!r.hair||r.sheer!==2))throw Error(JSON.stringify(r));}
 await c.ev("(()=>{for(const e of document.body.children)if(e.id!=='game'&&e.tagName!=='SCRIPT')e.style.display='none';const p=surfaceProbe;p.scene.add(p.cait);p.mixer.stopAllAction();p.cait.rotation.set(0,.65,0);p.camera.aspect=.8;p.camera.updateProjectionMatrix();p.camera.position.set(0,.20,2.7);p.camera.lookAt(0,.9,0);p.scene.updateMatrixWorld(true);p.renderer.render(p.scene,p.camera);})()");
 await shot(c,'artifacts/purple-outfit/low-angle.png');
 await c.cmd('Page.reload');await wait(c,'!!window.surfaceProbe?.mixer');
 const saved=await c.ev("document.getElementById('outfitSelect').value");if(saved!=='purple')throw Error('Outfit persistence failed');
 fs.writeFileSync('artifacts/purple-outfit/switching-check.json',JSON.stringify({results,reloaded:saved},null,2));console.log('Outfit isolation, sheer interiors, hair restoration and persistence passed');
}finally{await c.close();}
