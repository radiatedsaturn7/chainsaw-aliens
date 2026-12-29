import {chromium} from '/data/data/com.termux/files/home/ticklemonster/node_modules/playwright-core/index.mjs';
import {mkdir,writeFile} from 'node:fs/promises';
const browser=await chromium.connectOverCDP(process.env.CAIT_EXPORT_CDP||'http://127.0.0.1:9231'),context=await browser.newContext(),page=await context.newPage();
try{
 await page.route('**/game-outfit-export.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><title>Outfit export</title>'}));
 await page.goto('http://localhost:8000/src/ui/characterStudio/game-outfit-export.html');
 await page.evaluate(async()=>{
  const {createCharacterRuntime}=await import('./model.js');
  const definition=await (await fetch('./presets/cait.json',{cache:'no-store'})).json();
  window.bodyRuntime=createCharacterRuntime({...definition,batchMaterials:false,garmentAssets:[]});await bodyRuntime.loadAssets();
  // Authored assets can add parts whose old generated replacement targets were removed.
  // Keep every authored mesh, but only ask the installer to remove existing targets.
  const base=bodyRuntime.makeCait('classic'),names=new Set(base.root.children.map(p=>p.name));
  const garmentAssets=(definition.garmentAssets||[]).map(a=>a.outfit==='classic'?{...a,replace:a.replace.filter(n=>names.has(n))}:a);
  window.outfitRuntime=bodyRuntime;
  if(garmentAssets.some(a=>a.outfit!=='classic')){window.outfitRuntime=createCharacterRuntime({...definition,garmentAssets,batchMaterials:false});await outfitRuntime.loadAssets();}
 });
 const dir=new URL('../../artifacts/cait-fit-update/editor-outfits/',import.meta.url);await mkdir(dir,{recursive:true});
 for(const outfit of (process.argv.slice(2).length?process.argv.slice(2):['classic','shared','casual','casual2','casual3','casual4','soccer','julia','winter','gaby','reporter','winter2','cowgirl'])){
  const result=await page.evaluate(async outfit=>{
   const {GLTFExporter}=await import('./vendor/GLTFExporter.js');const {prepareMaterialForExport}=await import('./material-export.js');
   const c=(outfit==='shared'?bodyRuntime:outfitRuntime).makeCait(outfit==='shared'?'classic':outfit);c.root.remove(c.mesh);
   const authored=new Set((c.authoredMeshes||[]).map(p=>p.name));
   const selected=c.parts.filter((p,i,a)=>!authored.has(p.name)||a.findLastIndex(q=>q.name===p.name)===i);
   const parts=selected.filter(p=>outfit==='classic'?true:outfit==='shared'?p.name==='Classic_body':p.name.startsWith(({winter:'Winter_',soccer:'Soccer_',julia:'Julia_',gaby:'Gaby_',reporter:'Reporter_',winter2:'Shearling_',cowgirl:'Cowgirl_',nevan:'Nevan_',cheer:'Cheer_',reporter2:'Reporter2_',hitomi:'Hitomi_',summer:'Summer_',kasumi:'Kasumi_',yoga:'Yoga_',nightgown:'Nightgown_',night2:'Night2_',night3:'Night3_',floral:'Floral_'})[outfit]||'Casual_')&&!p.name.endsWith('_body_face'));
   for(const part of parts){if(outfit==='shared')part.name='Classic_body';part.material=prepareMaterialForExport(part.material);part.material.name=part.name;part.material.userData={wardrobe:outfit};if(!part.material.vertexColors)part.geometry.deleteAttribute('color');c.root.add(part);}
   c.root.updateMatrixWorld(true);
   const buffer=await new GLTFExporter().parseAsync(c.root,{binary:true,onlyVisible:true});
   const bytes=new Uint8Array(buffer);let binary='';for(let i=0;i<bytes.length;i+=32768)binary+=String.fromCharCode(...bytes.subarray(i,i+32768));
   return {base64:btoa(binary),parts:parts.map(p=>({name:p.name,vertices:p.geometry.attributes.position.count,color:p.material.color.getHexString()}))};
  },outfit);
  await writeFile(new URL(outfit+'.glb',dir),Buffer.from(result.base64,'base64'));await writeFile(new URL(outfit+'.json',dir),JSON.stringify(result.parts,null,2));console.log(outfit,result.parts);
 }
}finally{await context.close();await browser.close();}
