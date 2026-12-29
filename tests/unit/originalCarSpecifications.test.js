import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import RaceEditor from '../../src/ui/RaceEditor.js';
import {buildGarageCar} from '../../src/garage/CarPart.js';
import {ORIGINAL_CAR_SPECS,correctOriginalCarDocument} from '../../tools/vehicle-validation/correct-original-cars.mjs';
import {loadPedalVehicle} from '../../tools/vehicle-validation/calibrate-digital-pedals.mjs';
import {tireRadiusM} from '../../src/racing/TireSizes.js';
const read=name=>JSON.parse(readFileSync(new URL(`../../data/server-storage/files/cars/${name}/document.json`,import.meta.url)));
for(const [name,spec] of Object.entries(ORIGINAL_CAR_SPECS)){
 test(`${name}: saved editor car loads its own engine, chassis, gearbox and axle tires`,()=>{
  const doc=read(name),editor=new RaceEditor({}),car=editor.normalizeLoadedCarDocument(doc);
  const auto=editor.getRaceCarTuning(car,{transmissionType:'automatic'}),manual=editor.getRaceCarTuning(car,{transmissionType:'manual'});
  assert.equal(car.defaultTransmissionType,'automatic');assert.equal(car.id,name.toLowerCase());
  for(const t of [auto,manual]){
   assert.equal(t.drivetrain,spec.drive);assert.equal(t.weightKg,spec.mass);assert.equal(t.physicalVehicleProfile.massKg,spec.mass);
   assert.ok(Math.abs(t.powerHp-spec.hp)<1);assert.ok(Math.abs(t.torqueLbFt-spec.torque)<1);
   assert.equal(t.frontWeightDistribution,spec.front);assert.equal(t.bodyProfile.overallLengthM,spec.dimensions[0]);
   assert.equal(t.revLimitRpm,spec.limit);assert.equal(t.finalDrive,spec.final);
   assert.equal(t.wheelRadiusByWheelM.fl,tireRadiusM(spec.tires[0]));assert.equal(t.wheelRadiusByWheelM.rr,tireRadiusM(spec.tires[1]));
   assert.ok(!t.physicalVehicleProfile.id.includes('wrx'));
   assert.ok(Math.abs(t.bodyProfile.frontAxleDistanceFromCgM+t.bodyProfile.rearAxleDistanceFromCgM-t.wheelbaseM)<1e-9);
  }
  assert.deepEqual(auto.gearRatios,manual.gearRatios);assert.equal(auto.shiftMode,'automatic');assert.equal(manual.shiftMode,'manual');
  const {config}=loadPedalVehicle(name);assert.equal(config.massKg,spec.mass);assert.equal(config.powertrainTuning.drivetrain,spec.drive);
 });
 test(`${name}: correction preserves visual/audio/lore assets and is repeatable`,()=>{
  const doc=read(name),result=correctOriginalCarDocument(doc,name);
  assert.deepEqual(result,correctOriginalCarDocument(result,name));
  for(const key of ['art','camera','audio','description','mechanics'])assert.deepEqual(result.car[key],doc.car[key]);
  assert.deepEqual(result.car.setup.tireDefinition.tire.graphics,doc.car.setup.tireDefinition.tire.graphics);
 });
}
test('original cars supply AWD, FWD and RWD without synthetic drivetrain overrides',()=>{
 assert.deepEqual(['RTG-001','CT-86','BUSE-019','PZ-24'].map(n=>loadPedalVehicle(n).tuning.drivetrain),['awd','rwd','fwd','rwd']);
});

test('stock garage rebuild retains the requested generations and never restores the WRX engine',()=>{
 const editor=new RaceEditor({});
 const expectations={'CT-86':{hp:242,liters:1.998,turbo:true},'BUSE-019':{hp:198,liters:1.998,turbo:false},'PZ-24':{hp:414,liters:3.999,turbo:false}};
 for(const [name,expected] of Object.entries(expectations)){
  const c=buildGarageCar(read(name).car),t=editor.getRaceCarTuning(c,{transmissionType:'automatic'});
  assert.equal(t.powerHp,expected.hp);assert.equal(t.engineDisplacementL,expected.liters);
  assert.equal(t.aspiration==='Turbocharged',expected.turbo);
  assert.equal(c.mechanics.fuelTankGallons,ORIGINAL_CAR_SPECS[name].fuelLiters/3.785411784);
 }
});
