import fs from 'node:fs';
import {crispWinterPanels} from './details.mjs';
const path='src/ui/characterStudio/assets/character.json',data=JSON.parse(fs.readFileSync(path));
data.meshes=data.meshes.map(m=>m.name==='Winter_jacket'?crispWinterPanels(m):m);
const collar=data.meshes.find(m=>m.name==='Shearling_fur_collar');
if(collar)data.meshes=data.meshes.map(m=>m.name==='Winter_fur_collar'?{...structuredClone(collar),name:m.name,material:'winterFur'}:m);
fs.writeFileSync(path,JSON.stringify(data));
for(const path of ['src/ui/characterStudio/presets/cait.json','src/ui/characterStudio/benchmark/candidate.json']){const d=JSON.parse(fs.readFileSync(path));d.materialOverrides.winterFur.color='#dedbd4';fs.writeFileSync(path,JSON.stringify(d,null,2)+'\n');}
