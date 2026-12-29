import test from 'node:test';
import assert from 'node:assert/strict';
import {tickMechanicalCut} from '../../src/creatures/MechanicalCut.js';
function player(){return {x:0,y:0,onGround:true,facing:1,creatureSawContactPose:true};}
test('a held saw retains its contact pose between damage pulses',()=>{
 const p=player();for(let i=0;i<30;i++)tickMechanicalCut(p,[],{active:true,chainsawEquipped:true,dt:1/60});
 assert.equal(p.creatureSawContactPose,true);
});
for(const mode of ['release','switch','death','finisher','deployed'])test(`contact pose releases on ${mode}`,()=>{
 const p=player(),options={active:true,chainsawEquipped:true,dt:1/60};
 if(mode==='release')options.active=false;
 if(mode==='switch')options.chainsawEquipped=false;
 if(mode==='death')p.dead=true;
 if(mode==='finisher')p.combatAnimation={id:'lethal-boot',time:0};
 if(mode==='deployed')p.sawDeployed=true;
 tickMechanicalCut(p,[],options);assert.equal(p.creatureSawContactPose,false);
});
test('ordinary movement without a creature contact does not opt into the contact pose',()=>{
 const p=player();p.creatureSawContactPose=false;
 tickMechanicalCut(p,[],{active:true,chainsawEquipped:true,dt:1/60});assert.equal(p.creatureSawContactPose,false);
});
