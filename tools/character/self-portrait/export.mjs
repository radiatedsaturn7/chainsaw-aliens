import {dialoguePage} from '../dialogue-cdp.mjs';
import fs from 'node:fs';
const page=await dialoguePage();
if(await page.evaluate(()=>designer.snapshot().id)!=='self-portrait')throw Error('Open Rob before exporting his wardrobe');
for(const [outfit,filename]of [['casual','self-portrait.glb'],['classic','lab-coat.glb']]){
 if(process.argv[2]&&process.argv[2]!==outfit)continue;
 const size=await page.evaluate(async outfit=>{
  designer.renderer.setAnimationLoop(null);
  const select=document.querySelector('#outfit');select.value=outfit;select.dispatchEvent(new Event('change'));
  if(designer.character.outfit!==outfit)throw Error('Could not select '+outfit);
  window.portraitExport=new Uint8Array(await designer.exportGLB());
  return portraitExport.length;
 },outfit);
 const out='src/ui/characterStudio/characters/self-portrait/'+filename,temp=out+'.tmp';
 for(let offset=0;offset<size;offset+=524288){
  const chunk=await page.evaluate(offset=>{
   let text='';for(let i=offset;i<Math.min(offset+524288,portraitExport.length);i+=8192)text+=String.fromCharCode(...portraitExport.subarray(i,Math.min(i+8192,offset+524288,portraitExport.length)));
   return btoa(text);
  },offset);
  fs.writeFileSync(temp,Buffer.from(chunk,'base64'),{flag:offset?'a':'w'});
 }
 fs.renameSync(temp,out);await page.evaluate(()=>{delete window.portraitExport;});
 console.log('Exported',filename,size,'bytes');
}
page.close();
