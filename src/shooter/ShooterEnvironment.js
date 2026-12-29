import {hydrateProjectFilePayload} from '../ui/projectFiles.js';
import {modelAssets} from '../model3d/ModelAssets.js';
import {normalizeShooterEnvironment} from './TravelDestination.js';
export async function loadShooterEnvironment(level,game){
  const setting=normalizeShooterEnvironment(level.environment);if(setting.type==='preset')return null;
  const payload=await hydrateProjectFilePayload(setting.type==='race'?'races':'levels',setting.ref);if(!payload?.data)throw Error(`Missing environment: ${setting.ref}`);
  const doc=payload.data.race||payload.data.level||payload.data,models={},placements=[];
  const source=setting.type==='level'?doc.decals||[]:doc.scenery||[];
  for(const placement of source){const binding=placement.model||placement.previewDoodad?.model;if(!binding?.ref)continue;
    const model=await modelAssets.prepare(binding.ref);if(!model)throw Error(`Missing environment model: ${binding.ref}`);models[binding.ref]=model;
    placements.push({model:binding,x:Number(placement.x)||0,y:Number(placement.y)||0,z:Number(placement.z??placement.depth)||0,w:Number(placement.w)||32,h:Number(placement.h)||32});
    if(placements.length>=500)break;
  }
  if(setting.type==='race'){
    const samples=game.sampleShooterRaceEnvironment(doc);if(samples.length<2)throw Error('Race environment needs a drivable route');
    return {type:'race',scale:setting.scale,samples,models,placements,width:Number(doc.road?.width)||11};
  }
  return {type:'level',scale:setting.scale,models,placements,tileSize:Number(doc.tileSize)||32,tiles:(doc.tiles||[]).map(row=>String(row)),spawn:doc.spawn||{x:0,y:0}};
}
// Distance through the authored route, with no mutations to the race or its bake.
export function environmentPose(environment,distance){
  const points=environment.samples;if(!points?.length)return {x:0,z:distance,yaw:0,elevation:0};
  const target=Math.min(distance/environment.scale,points.at(-1).distance),index=points.findIndex(p=>p.distance>=target),b=points[Math.max(1,index)],a=points[Math.max(0,index-1)];
  const t=Math.max(0,Math.min(1,(target-a.distance)/Math.max(.001,b.distance-a.distance)));
  return {x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t,elevation:(a.elevation||0)+((b.elevation||0)-(a.elevation||0))*t,yaw:Math.atan2(b.x-a.x,b.z-a.z)};
}
