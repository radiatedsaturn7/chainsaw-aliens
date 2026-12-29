import {writeFileSync,mkdirSync} from 'node:fs';
import {CARS,loadPedalVehicle,runPedalCase} from './calibrate-digital-pedals.mjs';
import {RACE_SURFACES} from '../../src/racing/raceData.js';
const output=process.argv[2]||'artifacts/guide-pedal-validation/results.json';
mkdirSync('artifacts/guide-pedal-validation',{recursive:true});
const rows=[],full=process.argv.includes('--full'),slalom=process.argv.includes('--slalom');
for(const car of CARS){
 const vehicle=loadPedalVehicle(car);
 const surfaces=slalom?['asphalt','gravel']:full&&car==='RTG-001'?RACE_SURFACES.map(s=>s.id):['asphalt','gravel','snow'];
 for(const surface of surfaces)for(const grade of [-.12,0,.12])for(const absEnabled of process.argv.includes('--abs-on')?[true]:full||slalom?[false,true]:[true])for(const tractionControlEnabled of full?[false,true]:[absEnabled])for(const kind of slalom?['slalom']:full?['braking','straight']:['braking']){
  const row=runPedalCase({vehicle,surface,grade,absEnabled,tractionControlEnabled,kind,maxSeconds:kind==='slalom'?35:kind==='braking'?25:8});rows.push(row);
  writeFileSync(output,JSON.stringify({rows},null,2));
  console.log(JSON.stringify({...row,samples:undefined}));
 }
}
