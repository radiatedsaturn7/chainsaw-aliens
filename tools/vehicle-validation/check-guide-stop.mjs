// Conservative synthetic stop-marker check against measured straight stops.
// This is not a full corner-following or future-surface forecast validation.
import fs from 'node:fs';
import {loadPedalVehicle} from './calibrate-digital-pedals.mjs';
import {raceGuideCapabilities,raceGuidePlannedSpeed} from '../../src/racing/RaceGuideSpeed.js';
const root='artifacts/guide-pedal-validation/';
const rows=JSON.parse(fs.readFileSync(root+'abs-candidate.json')).rows,output=[];
for(const r of rows.filter(r=>r.stopped)){
 const {tuning}=loadPedalVehicle(r.car),mu=r.samples[0].mu;
 const chassis={contactPatches:Object.fromEntries(['fl','fr','rl','rr'].map(id=>[id,{normalLoadN:tuning.weightKg*9.81/4,gripCoefficient:mu,validTreadContact:true}]))};
 const cap=raceGuideCapabilities(chassis,tuning);
 const count=1001,p={count,length:4000,step:4,circuit:false,curvature:new Float64Array(count),grade:new Float64Array(count).fill(r.grade),risk:new Float64Array(count)};
 p.curvature[count-1]=1e6;
 const target=raceGuidePlannedSpeed(p,4000-r.brakeDistanceM,26.8224,cap.lateral,cap.braking,{responseSeconds:.35});
 output.push({car:r.car,surface:r.surface,grade:r.grade,actualStopM:r.brakeDistanceM,guideTargetAtStoppingPoint:target,late:target>27.8224});
}
fs.writeFileSync(root+'guide-stop-check.json',JSON.stringify(output,null,2));
console.log(JSON.stringify({cases:output.length,late:output.filter(r=>r.late)},null,2));
if(output.some(r=>r.late))process.exitCode=1;
