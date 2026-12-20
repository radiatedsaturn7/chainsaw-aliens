// Run after reimport_thompson.py: the old scenery was generated before the
// corrected upper-oval route. Clear visual footprints too, not just colliders.
import fs from 'node:fs';
import zlib from 'node:zlib';
import {pathToFileURL} from 'node:url';
import RaceEditor from '../../src/ui/RaceEditor.js';
const root='data/server-storage/files/';
export const read=p=>{const d=JSON.parse(fs.readFileSync(p));return d.__chainsawStorage?JSON.parse(zlib.gunzipSync(Buffer.from(d.data,'base64'))):d;};
export function overlappingRoadsideProps(race){
 const editor=new RaceEditor({deviceIsMobile:true});editor.applyLoadedRaceDocument({...race,scenery:[],sceneryDefinitions:[]});
 return editor.withRaceGeometryReadCache(()=>{
  const overlaps=[];
  for(const s of race.scenery||[]){
   const def=s.previewDoodad||race.sceneryDefinitions?.find(d=>d.id===s.definitionId||d.ref===s.doodadRef)||s;
   // Fence panels have oriented footprints; don't treat their length as a
   // circular radius. This pass only clears ordinary roadside vegetation/props.
   if(s.fenceId||def.isFence)continue;
   const p=editor.getRaceRouteProjectionForWorldPoint({x:s.x,z:s.z??s.y});
   const radius=Math.max(s.widthM||0,def.widthM||0,def.hitboxWidthM||0)/2;
   const gap=Math.hypot(s.x-p.x,(s.z??s.y)-p.z)-editor.getRaceRoadHalfWidthWorld(p.segment)-radius;
   if(gap<1)overlaps.push({id:s.id,ref:s.doodadRef,gapM:gap,routeDistanceM:p.distance});
  }
  return overlaps;
 });
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const file=root+read(root+'manifest.json').folders.races['Thompson Speedway — 1.7-mile road course'];
 const doc=read(file),r=doc.race,overlaps=overlappingRoadsideProps(r),ids=new Set(overlaps.map(s=>s.id));
 if(ids.size){
  r.scenery=r.scenery.filter(s=>!ids.has(s.id));
  r.source.thompsonSceneryClearance={version:1,marginM:1,removed:overlaps,reason:'Generated roadside props overlapping corrected road, including non-colliding vegetation and sprite widths.'};
  doc.savedAt=Date.now();
  fs.writeFileSync(file,JSON.stringify({__chainsawStorage:'compact-v1',encoding:'json-gzip-base64',data:zlib.gzipSync(Buffer.from(JSON.stringify(doc)),{level:9}).toString('base64')},null,2)+'\n');
  const meta=file.replace(/document.json$/,'metadata.json');fs.writeFileSync(meta,JSON.stringify({...read(meta),savedAt:doc.savedAt},null,2)+'\n');
 }
 console.log(JSON.stringify({removed:overlaps,remaining:r.scenery.length},null,2));
}
