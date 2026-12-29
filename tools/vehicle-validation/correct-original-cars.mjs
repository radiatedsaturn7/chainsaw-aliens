// Correct only the three named original documents; preserve their art/audio/lore.
// Published facts and estimated chassis values are distinguished in original-cars-notes.txt.
import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {normalizeVehicleBodyProfile} from '../../src/racing/simulation/VehicleBodyProfile.js';
import {tireRadiusM} from '../../src/racing/TireSizes.js';
const tire=(widthMm,aspectRatio,wheelDiameterIn)=>({widthMm,aspectRatio,wheelDiameterIn});
export const ORIGINAL_CAR_SPECS={
 'CT-86':{reference:'1995 Toyota MR2 GT SW20 5MT (Japan, 1993-1996 specification)',drive:'rwd',hp:245*.98632007,torque:304*.737562149,mass:1260,front:.43,liters:1.998,aspiration:'Turbocharged',
  dimensions:[4.17,1.695,1.235,2.4,1.47,1.45],clearance:.13,cg:.45,cd:.31,area:1.8,
  tires:[tire(195,55,15),tire(225,50,15)],ratios:[3.230,1.913,1.258,.918,.731],final:4.285,reverse:3.545,
  redline:7000,limit:7250,shift:450,launch:3000,upshift:6800,downshift:2400,top:150,zero60:5.8,bias:.61,
  steering:16,springs:[25000,33000],bars:[13000,15000],unsprung:[34,37],travel:[.14,.15],rearLock:.25,
  fuelLiters:54,fuelMpg:10.6*2.35214583,
  curve:[[850,65],[2500,140],[4000,304*.737562149],[5500,220],[6000,(245*.98632007)*5252/6000],[7250,135]]},
 'BUSE-019':{reference:'2010 Renault Clio III R.S. 200 Sport 6MT (2011 UK brochure reference)',drive:'fwd',hp:147.5/.745699872,torque:215*.737562149,mass:1240,front:786/1240,liters:1.998,aspiration:'Naturally Aspirated',
  dimensions:[4.017,1.768,1.484,2.585,1.52,1.52],clearance:.108,cg:.52,cd:.35,area:.725/.35,
  tires:[tire(215,45,17),tire(215,45,17)],
  // Equivalent ratios from the manufacturer road speeds; final-drive split is an estimate.
  speeds:[4.91,7.84,10.87,13.7,17,20.36].map(mph=>mph*1.609344),final:4.5,reverse:3.2,
  redline:7500,limit:7700,shift:320,launch:3000,upshift:7300,downshift:2600,top:141,zero60:6.7,bias:.70,
  steering:15.3,springs:[32000,21000],bars:[17000,13000],unsprung:[40,34],travel:[.14,.14],rearLock:0,
  fuelLiters:55,fuelMpg:34.4/1.2009499255,
  curve:[[850,65],[2500,120],[5400,215*.737562149],[6500,155],[7100,(147.5/.745699872)*5252/7100],[7700,120]]},
 'PZ-24':{reference:'2008 BMW M3 E92 coupe 6MT (US)',drive:'rwd',hp:414,torque:295,mass:1680,front:.488,liters:3.999,aspiration:'Naturally Aspirated',
  dimensions:[4.618,1.804,1.418,2.761,1.540,1.539],clearance:.12,cg:.50,cd:.31,area:.67/.31,
  tires:[tire(245,40,18),tire(265,40,18)],ratios:[4.055,2.396,1.582,1.192,1,.872],final:3.85,reverse:3.677,
  redline:8400,limit:8400,shift:350,launch:3500,upshift:8200,downshift:2800,top:155,zero60:4.7,bias:.65,
  steering:12.5,springs:[38000,36000],bars:[24000,21000],unsprung:[44,46],travel:[.13,.14],rearLock:.4,
  fuelLiters:63,fuelMpg:16,
  curve:[[850,100],[2000,240],[3900,295],[6500,285],[8300,414*5252/8300],[8400,250]]}
};
export function correctOriginalCarDocument(document,name){
 const s=ORIGINAL_CAR_SPECS[name];if(!s)throw Error('Unknown original car '+name);
 const out=structuredClone(document),c=out.car,t=c.tuning;
 c.id=name.toLowerCase();out.selectedCarId=c.id;
 c.referenceVehicle=s.reference;
 c.mechanics={...c.mechanics,fuelTankGallons:s.fuelLiters/3.785411784,fuelMpg:s.fuelMpg};
 const [lengthM,widthM,heightM,wheelbaseM,trackFrontM,trackRearM]=s.dimensions;
 c.dimensions={lengthM,widthM,heightM,wheelbaseM,trackFrontM,trackRearM};
 c.setup.tireSize={...s.tires[0]};c.setup.tireSizeByAxle={front:{...s.tires[0]},rear:{...s.tires[1]}};
 if(c.setup.tireDefinition?.tire)c.setup.tireDefinition.tire.size={...s.tires[0]};
 const radius=tireRadiusM(s.tires[s.drive==='fwd'?0:1]);
 const ratios=s.ratios||s.speeds.map(speed=>2*Math.PI*radius*60/(speed*s.final));
 const physical=structuredClone(t.physicalVehicleProfile);
 Object.assign(physical,{id:c.id+'-stock-physical-v1',massKg:s.mass,frontWeightDistribution:s.front,
  cgLocationBodyM:{x:0,y:s.cg,z:0},
  // Solid-envelope approximation; actual manufacturer inertia tensors are unavailable.
  inertiaTensorBodyKgM2:{xx:s.mass*(lengthM**2+heightM**2)/12,yy:s.mass*(lengthM**2+widthM**2)/12,zz:s.mass*(widthM**2+heightM**2)/12,xy:0,xz:0,yz:0},
  steeringWheelRatio:s.steering,maxSteerAngleRad:.56,
  suspensionSpringRateFrontNpm:s.springs[0],suspensionSpringRateRearNpm:s.springs[1],
  suspensionTravelFrontM:s.travel[0],suspensionTravelRearM:s.travel[1],
  antiRollStiffnessFrontNpm:s.bars[0],antiRollStiffnessRearNpm:s.bars[1],
  unsprungMassByWheelKg:{fl:s.unsprung[0],fr:s.unsprung[0],rl:s.unsprung[1],rr:s.unsprung[1]},
  dragCoefficient:s.cd,frontalAreaM2:s.area,frontDownforceCoefficient:0,rearDownforceCoefficient:0,
  frontRideHeightM:s.clearance,rearRideHeightM:s.clearance,groundEffectGain:0});
 for(const [axle,i,weight] of [['Front',0,s.front],['Rear',1,1-s.front]]){
  const critical=2*Math.sqrt(s.springs[i]*Math.max(100,s.mass*weight/2-s.unsprung[i]));
  physical['suspensionBumpDamper'+axle+'NsM']=critical*.3;
  physical['suspensionReboundDamper'+axle+'NsM']=critical*.45;
 }
 Object.assign(t,{physicalVehicleProfile:physical,drivetrain:s.drive,powerHp:s.hp,torqueLbFt:s.torque,weightKg:s.mass,frontWeightDistribution:s.front,
  engineDisplacementL:s.liters,aspiration:s.aspiration,cgHeightM:s.cg,groundClearanceM:s.clearance,
  wheelRadiusM:radius,dragCoefficient:s.cd,topSpeedMph:s.top,zeroToSixtySec:s.zero60,accelerationCalibration:1,drivetrainEfficiency:.9,
  idleRpm:850,redlineRpm:s.redline,revLimitRpm:s.limit,tachometerMaxRpm:Math.ceil(s.limit/1000)*1000,
  torquePeakStartRpm:s.curve[1][0],torquePeakEndRpm:s.curve[2][0],torqueFalloffRpm:s.limit,
  brakeBalance:s.bias,frontBrakeBias:s.bias,brakePressure:1,
  differentialAccel:s.rearLock,differentialDecel:s.rearLock*.4,
  frontDifferentialAccel:0,frontDifferentialDecel:0,rearDifferentialAccel:s.rearLock,rearDifferentialDecel:s.rearLock*.4,
  centerDifferentialLock:0,centerDifferentialBalance:.5,aeroFront:0,aeroRear:0,
  gearRatios:ratios,gearFinalDrive:s.final,reverseRatio:s.reverse,shiftTimeMs:s.shift,clutchDelayMs:0,
  launchRpm:s.launch,autoUpshiftRpm:s.upshift,autoDownshiftRpm:s.downshift,torqueConverterSlip:0,
  garageEngineCurve:true,engineCurve:{rpmMin:850,rpmMax:s.limit,torquePoints:s.curve.map(([rpm,torqueLbFt])=>({rpm,torqueLbFt}))}});
 t.physics={bodyShapePreset:'car',bodyProfile:normalizeVehicleBodyProfile({
  overallLengthM:lengthM,overallWidthM:widthM,overallHeightM:heightM,groundClearanceM:s.clearance,
  frontOverhangM:(lengthM-wheelbaseM)*.47,rearOverhangM:(lengthM-wheelbaseM)*.53,
  cgPositionM:{x:0,y:s.cg,z:0},wheelRadiusM:radius,trackWidthM:(trackFrontM+trackRearM)/2,
  frontAxleDistanceFromCgM:wheelbaseM*(1-s.front),rearAxleDistanceFromCgM:wheelbaseM*s.front,
  hood:{lengthM:lengthM*.23,widthM:widthM*.9,heightM:heightM*.27},
  cabin:{centerZM:0,lengthM:lengthM*.46,widthM:widthM*.9,heightM:heightM*.52}
 })};
 // Automatic is the player's auto-shift aid on the SAME hardware, not a different engine/car.
 const audioProfile=c.audio?.engineProfile||c.transmissions?.manual?.engineProfile;
 c.transmissions=Object.fromEntries(['manual','automatic'].map(type=>[type,{
  type,shiftMode:type,label:`${ratios.length}${type==='manual'?'MT':' auto-shift'}`,
  gearRatios:ratios,gearFinalDrive:s.final,reverseRatio:s.reverse,shiftTimeMs:s.shift,clutchDelayMs:0,
  launchRpm:s.launch,autoUpshiftRpm:s.upshift,autoDownshiftRpm:s.downshift,
  torqueConverterSlip:0,drivetrainEfficiency:.9,...(audioProfile?{engineProfile:audioProfile}:{})
 }]));
 c.defaultTransmissionType='automatic';
 return out;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 for(const name of Object.keys(ORIGINAL_CAR_SPECS)){
  const path=`data/server-storage/files/cars/${name}/document.json`;
  const corrected=correctOriginalCarDocument(JSON.parse(readFileSync(path)),name);
  corrected.savedAt=Date.now();
  writeFileSync(path,JSON.stringify(corrected,null,2)+'\n');
  const metadataPath=path.replace('document.json','metadata.json');
  const metadata=JSON.parse(readFileSync(metadataPath));metadata.savedAt=corrected.savedAt;
  writeFileSync(metadataPath,JSON.stringify(metadata,null,2)+'\n');
  console.log(name,corrected.car.referenceVehicle);
 }
}
