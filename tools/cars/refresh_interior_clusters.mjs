// Apply the shared instrument design to the entire catalog, not just newly equipped cars.
import fs from 'node:fs';
import {gunzipSync,gzipSync} from 'node:zlib';
import {retrofitCluster} from './complete_catalog_equipment.mjs';
const root='data/server-storage/files/';
const read=p=>{const d=JSON.parse(fs.readFileSync(p));return d.__chainsawStorage?JSON.parse(gunzipSync(Buffer.from(d.data,'base64'))):d;};
const write=(p,d)=>{const raw=fs.readFileSync(p,'utf8'),old=JSON.parse(raw);fs.writeFileSync(p,JSON.stringify(old.__chainsawStorage?{...old,data:gzipSync(JSON.stringify(d)).toString('base64')}:d,null,raw.trim().includes('\n')?2:0)+'\n');};
const manifest=read(root+'manifest.json'),reference=read(root+manifest.folders.cars['RTG-001']).car;
let updated=0;
for(const [name,path] of Object.entries(manifest.folders.cars)){
 const p=root+path,d=read(p),car=d.car,source=`assets/car-catalog/${car.id}/import.json`;
 const config=fs.existsSync(source)?read(source):null;
 const before=JSON.stringify(car.art.gauges.interior);
 if(config?.cockpitCalibration){
  retrofitCluster(car,config.cockpitCalibration,reference);
  config.car.art.gauges={...config.car.art.gauges,interior:car.art.gauges.interior};
  write(source,config);
 }else if(!car.art.gauges.interior?.widgets?.length){
  car.art.gauges.interior=structuredClone(reference.art.gauges.interior);
 }
 if(JSON.stringify(car.art.gauges.interior)===before)continue;
 d.savedAt=Date.now();write(p,d);const meta=p.replace('document.json','metadata.json');
 if(fs.existsSync(meta))write(meta,{...read(meta),savedAt:d.savedAt});updated++;
}
console.log(`Updated ${updated} interior layouts; retained existing bespoke clusters.`);
