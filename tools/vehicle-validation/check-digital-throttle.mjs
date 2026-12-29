import {writeFileSync} from 'node:fs';
import {loadCalibrationVehicle} from './calibrate-digital-steering.mjs';
import {installVehicleValidationInitialState} from './VehicleValidationHarness.mjs';
import {VehicleDynamicsRunner,createVehicleDynamicsConfigFromTuning} from '../../src/racing/simulation/VehicleDynamicsRunner.js';
import {advanceDigitalThrottle} from '../../src/racing/DigitalThrottle.js';
import {digitalPedalFeedback} from '../../src/racing/DigitalPedalFeedback.js';
const {config,tuning:stock}=loadCalibrationVehicle();
const results=[];
for(const maneuver of ['low-speed','handbrake-recovery'])for(const aided of [false,true])for(const mode of ['on']){
 const tuning={...stock,torqueLbFt:643,powerHp:627};
 const runner=new VehicleDynamicsRunner({config:createVehicleDynamicsConfigFromTuning(tuning,{chassisHz:120,tireHz:120,telemetryRetention:"transient"}),initialState:{heightM:config.cgHeightM},
 environmentProvider:()=>({groundHeightM:0,sampleTerrainAtWorldPoint:()=>({heightM:0,normal:{x:0,y:1,z:0}}),surfaceHeightByWheel:{fl:0,fr:0,rl:0,rr:0},gripByWheel:{fl:.45,fr:.45,rl:.45,rr:.45}})});
 installVehicleValidationInitialState({runner,tuning,speedMps:maneuver==='low-speed'?1.3:10});
 let pedal={},samples=[];
 for(let i=0;i<960;i++){
  const t=i/120;
  const handbrake=maneuver==='handbrake-recovery' && t>=.5 && t<1;
  const steering=maneuver==='low-speed'?0:t<1?.5:t<2?-.35:0;
  const feedback=digitalPedalFeedback(runner.state,tuning);
  pedal=advanceDigitalThrottle(pedal,{mode,raw:handbrake?0:1,handbrake,dt:1/120,speedMps:runner.state.bodyLongitudinalSpeedMps,tuning,gear:runner.state.powertrainState?.gear||1,...feedback});
  runner.addInputSample(runner.simulationTimeSeconds,{requestedGear:1,steering,handbrake:handbrake?1:0,throttle:pedal.output,brake:0,assists:{tractionControlEnabled:aided,absEnabled:aided,stabilityControlEnabled:aided}});
  runner.advance(1/120);
  if(i%12===0)samples.push({t:i/120,pedal:pedal.output,pedalPosition:pedal.pedalPosition,settleSeconds:pedal.settleSeconds,pressRate:pedal.pressRate,spin:feedback.spin,speed:runner.state.groundSpeedMps});
 }
 const tail=samples.filter(s=>s.t>3);
 const result={maneuver,aided,mode,finalSpeedMps:runner.state.groundSpeedMps,nearZeroPedalSamples:tail.filter(s=>s.pedal<.01).length,minPedal:Math.min(...tail.map(s=>s.pedal)),maxPedal:Math.max(...tail.map(s=>s.pedal)),samples};
 results.push(result);console.log(JSON.stringify({...result,samples:undefined}));
}
writeFileSync('artifacts/vehicle-validation/digital-throttle-context-rate.json',JSON.stringify(results,null,2));
// The scripted recovery is not a path-following driver: report its exit speed,
// but only the straight launch has a minimum acceleration acceptance target.
for(const r of results)if(r.maneuver==='handbrake-recovery' && r.finalSpeedMps<3)console.warn('Slow recovery remains:',r.mode,'aids',r.aided,r.finalSpeedMps);
if(results.some(r=>!Number.isFinite(r.finalSpeedMps)||(r.maneuver==='low-speed' && r.finalSpeedMps<3)||r.nearZeroPedalSamples))process.exitCode=1;
