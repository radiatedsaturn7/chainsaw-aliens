// Recheck an authored outfit revision against the already loaded character runtime.
import fs from 'node:fs';
import {dialoguePage} from '../dialogue-cdp.mjs';
const page=await dialoguePage(),dir='artifacts/cait-winter2/complete';fs.mkdirSync(dir,{recursive:true});
const clips=['idle','walk','wave','tpose',...JSON.parse(fs.readFileSync('src/ui/characterStudio/animations/dialogue-library.json')).clips.map(c=>c.name)];
const report=await page.evaluate(async clips=>{
 const d=designer;d.renderer.setAnimationLoop(null);
 const saved=await(await fetch('/src/ui/characterStudio/assets/character.json',{cache:'no-store'})).json(),data=d.runtime.characterData();
 // All other surfaces retain the designer's existing sculpt and material setup.
 for(const m of saved.meshes.filter(m=>/^Shearling_/.test(m.name))){const i=data.meshes.findIndex(old=>old.name===m.name);if(i<0)throw Error('Missing outfit part '+m.name);data.meshes[i]=m;}
 const c=window.winter2Fit=d.runtime.makeCharacter('winter2');d.scene.remove(d.character.root);d.scene.add(c.root);
 for(const clip of clips)for(const time of [0,.35,.8]){d.runtime.pose(c,clip,time);c.skeleton.update();if(!Array.from(c.skeleton.boneMatrices).every(Number.isFinite))throw Error('Invalid pose: '+clip);}
 const names=c.root.children.filter(m=>m.isSkinnedMesh).flatMap(m=>m.userData.materialParts?.map(p=>p.name)||[m.name]);
 if(names.some(n=>/^(Classic|Casual|Winter|Soccer|Julia|Gaby|Reporter|Cowgirl)_/.test(n))||!names.includes('Shearling_boots')||!names.includes('Shearling_coat'))throw Error('Outfit isolation failed');
 return {outfit:c.outfit,bones:c.bones.length,clips:clips.length,checkedPoses:clips.length*3,geometrySource:'Saved character.json'};
},clips);
for(const pose of ['idle','walk'])for(const [name,pos]of [['front',[0,1.15,3.1]],['side',[3.1,1.15,0]],['rear',[0,1.15,-3.1]],['threequarter',[2.2,1.15,2.2]]]){
 const png=await page.evaluate(({pose,pos})=>{const d=designer;d.runtime.pose(winter2Fit,pose,pose==='walk'?.35:0);d.renderer.setPixelRatio(1);d.renderer.setSize(700,900,false);d.camera.aspect=7/9;d.camera.position.fromArray(pos);d.camera.lookAt(0,.88,0);d.camera.updateProjectionMatrix();d.renderer.render(d.scene,d.camera);return d.renderer.domElement.toDataURL().split(',')[1];},{pose,pos});
 fs.writeFileSync(`${dir}/${pose}-${name}.png`,Buffer.from(png,'base64'));
}
fs.writeFileSync(`${dir}/validation.json`,JSON.stringify(report,null,2)+'\n');console.log(report);
await page.evaluate(()=>{designer.scene.remove(winter2Fit.root);designer.scene.add(designer.character.root);for(const m of Object.values(winter2Fit.mats))m.dispose();for(const g of new Set([winter2Fit.mesh.geometry,...winter2Fit.parts.map(p=>p.geometry)]))g.dispose();delete window.winter2Fit;designer.runtime.pose(designer.character,'idle',0);designer.view('body');dispatchEvent(new Event('resize'));designer.resumeRendering();});
page.close();
