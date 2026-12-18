import test from 'node:test';import assert from 'node:assert/strict';
import Creature from '../../src/creatures/CreatureEntity.js';
import {creatureWheelPose,recordCreatureWheelTravel} from '../../src/creatures/CreatureWheels.js';
import {trackPoint,TRACK_LENGTH,TRACK_LINKS} from '../../src/creatures/CreatureTracks.js';
import {skinVertices} from '../../src/model3d/ModelRig.js';
test('tracked undercarriage wraps continuously, moves ground shoes backward and stays above the floor',()=>{
 const e=new Creature('extinguisher',0,0),m=e.inspectionModel;
 assert.equal(m.joints.filter(j=>j.name.startsWith('tread')).length,TRACK_LINKS*2);
 const bottom=trackPoint(.8+Math.PI*.22+.2),next=trackPoint(.8+Math.PI*.22+.21);assert(next.z<bottom.z);assert.equal(next.y,bottom.y);
 let minimum=Infinity;
 for(let i=0;i<=100;i++){e.trackTravel=TRACK_LENGTH*i/100;const pose=creatureWheelPose(e,'idle',0);minimum=Math.min(minimum,...skinVertices(m,pose).map(v=>v.position[1]));}
 assert(minimum>=-.001,`track penetrates floor ${minimum}`);
 const first=trackPoint(0),last=trackPoint(TRACK_LENGTH);assert.deepEqual(first,last);
});
test('track movement persists across attack changes and reverses with accepted backward travel',()=>{
 const e=new Creature('extinguisher',0,0);e.facing=1;
 recordCreatureWheelTravel(e,10);const travel=e.trackTravel;assert(travel>0);
 const a=creatureWheelPose(e,'idle',0),b=creatureWheelPose(e,'attack-suppress',.9);
 for(const joint of e.inspectionModel.joints.filter(j=>j.name.startsWith('tread'))){assert.deepEqual(a[joint.id].position,b[joint.id].position);assert.deepEqual(a[joint.id].rotation,b[joint.id].rotation);}
 recordCreatureWheelTravel(e,0);assert.equal(e.trackTravel,travel);recordCreatureWheelTravel(e,-10);assert(Math.abs(e.trackTravel)<1e-8);
});

test('drive damage loosens the upper span, preserves floor contacts and progressively reduces mobility',async()=>{
 const {creatureMobility}=await import('../../src/creatures/CreatureCombat.js');
 const {damagedTrackPoint}=await import('../../src/creatures/CreatureTracks.js');
 assert(damagedTrackPoint(.4,1).y<trackPoint(.4).y-.04);
 for(const d of [0,.8,1,1.7,2.2,2.8])assert.deepEqual(damagedTrackPoint(d,1),trackPoint(d));
 const e=new Creature('extinguisher',0,0),drive=e.creatureState.components.joints;
 const healthy=creatureMobility(e.creatureState);drive.health=2;const damaged=creatureMobility(e.creatureState);assert(damaged>0&&damaged<healthy);
 assert.equal(e.getModelSceneVisual().model.clip,'idle');e.moving=true;assert.equal(e.getModelSceneVisual().model.clip,'damaged-locomotion');
 const m=e.inspectionModel;let minimum=Infinity;
 for(let i=0;i<60;i++){e.trackTravel=i/60*TRACK_LENGTH;minimum=Math.min(minimum,...skinVertices(m,creatureWheelPose(e,'damaged-locomotion',0)).map(v=>v.position[1]));}assert(minimum>=-.001);
 drive.health=0;drive.failed=true;assert.equal(creatureMobility(e.creatureState),0);
 const restored=new Creature('extinguisher',0,0,{saved:e.snapshot()});assert.equal(creatureMobility(restored.creatureState),0);
});
