import {readFile,writeFile,mkdir,copyFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {dialoguePage} from './dialogue-cdp.mjs';
const out='artifacts/cait-downloaded-textures';await mkdir(out,{recursive:true});
const files={face:'file_00000000e87c81f6b6b914500aefeb38.png',hairstrands:'file_000000004e4081f6a85623a486de13d5.png',leather:'file_000000005d1c81f6a90544ff394590c5.png',eyes:'file_000000006e6481f68d781dd2617191ce.png'};
const base=JSON.parse(await readFile('src/ui/characterStudio/presets/cait.json','utf8'));
await writeFile(out+'/baseline.json',JSON.stringify(base));const overrides={},manifest=[];
for(const [name,file] of Object.entries(files)){const bytes=await readFile('/data/data/com.termux/files/home/downloads/'+file);await copyFile('/data/data/com.termux/files/home/downloads/'+file,out+'/'+name+'.png');overrides[name]='data:image/png;base64,'+bytes.toString('base64');manifest.push({material:name,source:file,sha256:createHash('sha256').update(bytes).digest('hex'),width:bytes.readUInt32BE(16),height:bytes.readUInt32BE(20)});}
const candidate=structuredClone(base);candidate.name='Cait — downloaded texture trial';candidate.textureOverrides={...base.textureOverrides,...overrides};await writeFile(out+'/candidate.json',JSON.stringify(candidate));
const p=await dialoguePage();
await p.evaluate(()=>{const d=designer;d.renderer.setAnimationLoop(null);d.runtime.pose(d.character,'idle',0);window.textureTrialOriginal={};for(const name of ['face','hairstrands','leather','eyes']){const m=d.character.mats[name];window.textureTrialOriginal[name]={map:m.map,color:m.color.clone()};}d.renderer.setPixelRatio(1);d.renderer.setSize(640,760,false);d.camera.aspect=640/760;});
const views={face:[[0,1.56,.66],[0,1.56,.06]],threequarter:[[.28,1.59,.62],[0,1.56,.06]],crown:[[0,2.1,.18],[0,1.59,.04]],hairrear:[[0,1.57,-.65],[0,1.56,.03]],corset:[[0,1.21,.92],[0,1.21,.035]],full:[[.9,1.2,3.35],[0,.9,0]]};
for(const stage of ['before','after']){
 if(stage==='after'){console.log('Building saved texture candidate');await p.evaluate(async candidate=>{await designer.applyDefinition(candidate);designer.renderer.setAnimationLoop(null);designer.runtime.pose(designer.character,'idle',0);designer.renderer.setPixelRatio(1);designer.renderer.setSize(640,760,false);designer.camera.aspect=640/760;},candidate);}
 for(const [name,[position,target]] of Object.entries(views)){const png=await p.evaluate(({position,target})=>{const d=designer;d.camera.position.fromArray(position);d.camera.lookAt(...target);d.camera.updateProjectionMatrix();d.renderer.render(d.scene,d.camera);return d.renderer.domElement.toDataURL().split(',')[1];},{position,target});await writeFile(out+'/'+stage+'-'+name+'.png',Buffer.from(png,'base64'));console.log(stage,name);}
}
await writeFile(out+'/manifest.json',JSON.stringify(manifest,null,2));p.close();
