import test from 'node:test';
import assert from 'node:assert/strict';
import {sampleLevel,normalizeLevel,normalizeShip,resolveShooterAssets,shooterBuiltin} from '../../src/shooter/shooterData.js';
import {ShooterSimulation,weakSpot,sampleRoute} from '../../src/shooter/ShooterSimulation.js';
import {normalizeItemDocument,serializeItemDocument} from '../../src/items/ItemDocument.js';
import {ensureActorDefinition} from '../../src/content/actorEditorData.js';
import {validateSharedEditorMenuSpecs} from '../../src/ui/shared/editorMenuSpec.js';

test('sample references resolve, contains one boss, and editor menus conform',()=>{
 const level=sampleLevel(),assets=resolveShooterAssets(level);
 assert.equal(level.events.filter(e=>assets.actors[e.actorRef]?.boss).length,1);
 assert.equal(Object.keys(assets.ships).length,4);assert.deepEqual(validateSharedEditorMenuSpecs(),[]);
});
test('saved actors, ships and item weapons override bundled definitions and survive serialization',()=>{
 const actor=ensureActorDefinition({...shooterBuiltin('actors','Vespid Scout'),shooter:{shipRef:'Vespid',health:91,weaponRef:'Enemy Pulse'}});
 const item=normalizeItemDocument({...shooterBuiltin('items','Pulse Laser'),shooterWeapon:{damage:73}});
 const ship=normalizeShip({...shooterBuiltin('spaceships','Peregrine'),health:222});
 const lookup=(folder,name)=>name==='Vespid Scout'?{data:actor}:name==='Pulse Laser'?{data:serializeItemDocument(item)}:name==='Peregrine'?{data:ship}:null;
 const a=resolveShooterAssets(sampleLevel(),lookup);assert.equal(a.actors['Vespid Scout'].health,91);assert.equal(a.weapons['Pulse Laser'].damage,73);assert.equal(a.ships.Peregrine.health,222);
 assert.throws(()=>resolveShooterAssets(normalizeLevel({shipRef:'Missing'})),/Missing/);
});
test('playtest copies authoring data, moves within bounds, and held upgrade selection equips once',()=>{
 const level=sampleLevel(),before=JSON.stringify(level),s=new ShooterSimulation(level);s.power.meter=1;
 for(let i=0;i<180;i++)s.update(1/60,{x:1,y:-1,powerup:true});
 assert.equal(s.power.speed,1);assert.equal(s.player.x,6);assert.equal(s.player.y,-4);assert.equal(JSON.stringify(level),before);
 s.power.meter=1;s.update(1/60,{powerup:false});s.update(1/60,{powerup:true});assert.equal(s.power.speed,2);
});
test('lasers hit enemies, Mega Crush clears hostile shots, and health/capsule pickups apply',()=>{
 const level=normalizeLevel({events:[{time:0,type:'enemy',actorRef:'Vespid Scout',x:0,y:0}]});const s=new ShooterSimulation(level);s.assets.actors['Vespid Scout'].movement='straight';
 for(let i=0;i<240;i++)s.update(1/60,{shoot:true});assert.equal(s.score,100);
 s.power.meter=7;s.shots.push({x:0,y:0,z:10,vz:-24,enemy:true,damage:12});s.update(1/60,{powerup:true});assert.equal(s.shots.filter(s=>s.enemy).length,0);
 s.player.health=40;s.entities.push({type:'health',x:0,y:0,z:1,health:1,age:0});s.update(1/60);assert.equal(s.player.health,75);
 s.entities.push({type:'powerup',x:0,y:0,z:1,health:1,age:0});s.update(1/60);assert.equal(s.power.meter,1);
});
test('boss blocks completion until defeated, then mission completes; defeat stops simulation',()=>{
 const level=normalizeLevel({duration:10,events:[{time:0,type:'enemy',actorRef:'Obsidian Warden'}]});const s=new ShooterSimulation(level);
 for(let i=0;i<660;i++)s.update(1/60);assert.equal(s.status,'playing');const boss=s.entities.find(e=>e.actor?.boss);assert.ok(boss);assert.ok(boss.z>=36);
 assert.ok(s.timeline<1);boss.age=4;for(let i=0;i<3;i++)s.hit(boss,10000);s.timeline=10;s.update(1/60);assert.equal(s.status,'playing');for(let i=0;i<240&&s.status==='playing';i++)s.update(1/60);assert.equal(s.status,'won');assert.equal(s.score,5000);
 const lost=new ShooterSimulation(sampleLevel());lost.damagePlayer(10000);const t=lost.time;lost.update(1);assert.equal(lost.status,'lost');assert.equal(lost.time,t);
});
test('sample is beatable using movement and lasers without starting bombs',()=>{
 const s=new ShooterSimulation(sampleLevel());
 for(let i=0;i<120*60&&s.status==='playing';i++){
  const target=s.entities.filter(e=>e.actor).sort((a,b)=>a.z-b.z)[0];
  const spot=target&&weakSpot(target),future=target?.actor.boss?{...target,x:target.baseX+Math.sin((target.age+.45)*1.2)*1.2,y:target.baseY+Math.sin((target.age+.45)*.7)*1.2}:target;const aim=future&&weakSpot(future);const x=aim?.x??target?.x??0,y=aim?.y??target?.y??0;
  s.update(1/60,{x:Math.max(-1,Math.min(1,(x-s.player.x)*6)),y:Math.max(-1,Math.min(1,(y-s.player.y)*6)),shoot:true});
 }
 assert.equal(s.status,'won');assert.ok(s.bossDefeated);assert.ok(s.score>=5000);
});


test('timed weak spots reject armor hits and require each boss stage',()=>{
 const s=new ShooterSimulation(normalizeLevel({events:[{time:0,actorRef:'Obsidian Warden'}]}));s.update(.01);const e=s.entities[0],health=e.health;
 e.age=1;assert.equal(s.hit(e,99999),false);assert.equal(e.health,health);
 e.age=4;let w=weakSpot(e);assert.equal(s.hit(e,20,{x:e.x,y:e.y}),false);assert.equal(s.hit(e,99999,w),true);assert.equal(weakSpot(e).phase,1);assert.ok(!e.dead);
 w=weakSpot(e);s.hit(e,99999,w);assert.equal(weakSpot(e).phase,2);s.hit(e,99999,weakSpot(e));assert.equal(e.dead,true);
});
test('authored routes interpolate smoothly and rear overtakes survive crossing the player',()=>{
 const route=[{time:0,x:-3,y:0,z:-10},{time:2,x:2,y:-1,z:50},{time:5,x:0,y:2,z:20}];
 assert.equal(sampleRoute(route,1).z,20);
 const level=normalizeLevel({events:[{time:0,actorRef:'Vespid Scout',route}]});const s=new ShooterSimulation(level);s.update(.01);assert.ok(s.entities[0].z<0);
 for(let i=0;i<190;i++)s.update(1/60);assert.equal(s.entities.length,1);assert.ok(s.entities[0].z>49);assert.deepEqual(s.level.events[0].route,route);
 const t=new ShooterSimulation(normalizeLevel({events:[{time:0,actorRef:'Vespid Striker'}]}));t.update(.01);assert.ok(t.entities[0].z<0);for(let i=0;i<280;i++)t.update(1/60);assert.ok(t.entities[0].z>60);
});

test('ships generate native solid 3D meshes and retain edited geometry through save normalization',async()=>{
 const {shipModel}=await import('../../src/shooter/ShipGeometry.js');const {validateModelDocument}=await import('../../src/model3d/ModelDocument.js');
 for(const name of ['Peregrine','Vespid','Obsidian Crown']){const ship=shooterBuiltin('spaceships',name),model=shipModel(ship);assert.equal(validateModelDocument(model).kind,'rtg-model');assert.ok(model.faces.length>20);for(const axis of [0,1,2])assert.ok(new Set(model.vertices.map(v=>v.position[axis])).size>2);}
 const ship=normalizeShip({}),model=structuredClone(shipModel(ship));model.vertices[0].position[0]+=1;const saved=normalizeShip(JSON.parse(JSON.stringify({...ship,model})));assert.deepEqual(saved.model,model);assert.notEqual(saved.model,model);
});
test('attack patterns produce aimed bursts, spreads and rings',()=>{
 const s=new ShooterSimulation(normalizeLevel({events:[{time:0,actorRef:'Vespid Scout'}]}));s.update(.01);const e=s.entities[0];e.z=40;
 for(const [attack,count] of [['aimed',1],['spread',3],['ring',8],['burst',1]]){s.shots=[];e.actor.attack=attack;s.fireEnemy(e);assert.equal(s.shots.length,count);assert.ok(s.shots.every(p=>Number.isFinite(p.vx)&&Number.isFinite(p.vy)));}
 assert.equal(e.fire,.16);
});
