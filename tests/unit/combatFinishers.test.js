import test from 'node:test';import assert from 'node:assert/strict';
import {FINISHERS,sampleFinisher} from '../../src/combat/CombatChoreography.js';
import {beginModelDeath,tickModelDeath,tryFinisher,tickFinisher,cancelFinisher,combatEnemyVisual} from '../../src/combat/CombatRuntime.js';
import {createCombatTestLevel,tickCombatTestArena,COMBAT_ARENA_NAME} from '../../src/combat/CombatTestArena.js';
import {builtinEnemyModel} from '../../src/characters/EnemyModels.js';
import {validateModelDocument} from '../../src/model3d/ModelDocument.js';
import {sampleAnimation,skinVertices} from '../../src/model3d/ModelRig.js';
import {listProjectFiles,loadProjectFile,hydrateProjectFilePayload} from '../../src/ui/projectFiles.js';
function fixture(kind='husk',includeCarryTarget=false){
 const enemy={x:60,y:100,width:64,height:64,health:1,currentState:{animation:{model:{ref:'rtg-enemy-'+kind}}}};
 const enemies=[enemy];if(includeCarryTarget)enemies.push({x:120,y:100,width:64,height:64,health:1,currentState:{animation:{model:{ref:'rtg-enemy-husk'}}}});
 const game={friendlyCompanion:{x:-70,y:100,health:3,onGround:true},player:{x:0,y:100,onGround:true,facing:1},world:{data:{combatTest:{cycleFinishers:true}}},enemies,getActiveWeapon:()=>({id:'chainsaw'}),isEnemyPositionClear:()=>true,isPlayerPositionClear:()=>true,canEnemySeePlayer:()=>true,awards:0,awardLoot(){this.awards++;}};return {game,enemy};
}
test('impale and carry is available only with exactly two living zombies',()=>{
 const one=fixture();assert.equal(tryFinisher(one.game,one.enemy,'carry'),true);assert.notEqual(one.game.combatFinisher.id,'carry');
 const two=fixture('husk',true);assert.equal(tryFinisher(two.game,two.enemy,'carry'),true);assert.equal(two.game.combatFinisher.id,'carry');assert.equal(two.game.combatFinisher.secondary,two.game.enemies[1]);
 const three=fixture('husk',true);three.game.enemies.push({x:180,y:100,width:64,height:64,health:1,currentState:{animation:{model:{ref:'rtg-enemy-husk-fast'}}}});assert.equal(tryFinisher(three.game,three.enemy,'carry'),true);assert.notEqual(three.game.combatFinisher.id,'carry');assert.equal(three.game.combatFinisher.secondary,null);
});
for(const clip of FINISHERS)test(`${clip.id}: synchronized impact, exactly one reward, release at 30/60/144 FPS`,()=>{
 for(const fps of [30,60,144]){const {game,enemy}=fixture('husk',clip.id==='carry');assert(tryFinisher(game,enemy,clip.id));assert.equal(game.combatFinisher.id,clip.id);assert(!tryFinisher(game,enemy));let time=0;
 while(time<clip.duration+.2){tickFinisher(game,1/fps);time+=1/fps;if(time<clip.impact-1e-6){assert.equal(game.awards,0);assert(!enemy.dead);}else assert.equal(game.awards,1);}
 assert.equal(game.combatFinisher,null);assert.equal(enemy.finisherLocked,false);assert.equal(game.player.combatAnimation,null);assert.equal(enemy.combatDeath.mode,clip.death);
 }
});
test('lethal boot and all finishers reject healthy, airborne, invulnerable, wrong weapon, blocked and behind targets',()=>{
 for(const change of [g=>g.enemies[0].health=2,g=>g.player.onGround=false,g=>g.enemies[0].invulnerable=true,g=>g.getActiveWeapon=()=>({id:'ignitir'}),g=>g.isEnemyPositionClear=()=>false,g=>g.enemies[0].x=-60]){const {game}=fixture();change(game);assert.equal(tryFinisher(game,game.enemies[0],'boot'),false);}
});
test('cancellation releases both actors without killing or rewarding',()=>{const {game,enemy}=fixture();tryFinisher(game,enemy,'carry');tickFinisher(game,.5);cancelFinisher(game);assert(!enemy.dead);assert.equal(enemy.finisherLocked,false);assert.equal(game.awards,0);});
test('couch uses compatible choreography and all samples stay finite',()=>{const {game,enemy}=fixture('couchrobot');tryFinisher(game,enemy,'ddt');assert.notEqual(game.combatFinisher.id,'ddt');for(const f of FINISHERS)for(let t=0;t<f.duration;t+=.03){const p=sampleFinisher(f.id,t);assert(Object.values(p).flat().filter(v=>v!==null).every(Number.isFinite));}});
for(const kind of ['husk','husk-fast','couchrobot'])test(`${kind}: textured cuts have two halves, sealed faces, finite animation and immutable source`,()=>{
 const source=builtinEnemyModel('rtg-enemy-'+kind),original=JSON.stringify(source);
 for(const mode of ['waist','vertical','diagonal','neck','burn','collapse']){
  const m=builtinEnemyModel(`rtg-enemy-${kind}-death-${mode}`);validateModelDocument(m);assert(m.animations.some(c=>c.id==='combat-death'));
  if(!['burn','collapse'].includes(mode)){assert.equal(m.joints.length,2);assert(m.faces.some(f=>f.material==='combat-cut'));assert(m.faces.some(f=>f.material===source.faces[0].material));assert(m.faces.every(f=>f.uv.length===3));}
  for(const t of [0,.5,1,3])assert(skinVertices(m,sampleAnimation(m,'combat-death',t)).every(v=>v.position.every(Number.isFinite)));
 }
 assert.equal(JSON.stringify(source),original);
});
test('burn runs then collapses; uppercut launches and returns; corpse expiry is bounded',()=>{
 for(const mode of ['burn','launch']){const {game,enemy}=fixture();enemy.facing=1;beginModelDeath(enemy,mode);tickModelDeath(enemy,.5,game);if(mode==='burn')assert(enemy.x>60);else assert(enemy.y<100);for(let i=0;i<60;i++)tickModelDeath(enemy,.1,game);assert.equal(enemy.deathTimer,0);assert.equal(enemy.solid,false);assert(combatEnemyVisual(enemy,{model:{}}).model.ref.startsWith('rtg-enemy-husk-death-'));}
});
test('ordinary modeled deaths use a one-shot ragdoll that loses energy and settles',()=>{
 const {game,enemy}=fixture();assert(beginModelDeath(enemy));assert.equal(enemy.combatDeath.mode,'ragdoll');
 const view={model:{ref:'rtg-enemy-husk',clip:'idle'}};assert.equal(combatEnemyVisual(enemy,view).model.clip,'combat-ragdoll');
 const model=builtinEnemyModel(view.model.ref),clip=model.animations.find(c=>c.id==='combat-ragdoll');assert(clip);assert.equal(clip.loop,false);assert.equal(clip.duration,3.5);
 const body=model.joints.find(j=>j.name==='body').id,early=sampleAnimation(model,clip.id,.2),impact=sampleAnimation(model,clip.id,.8),settled=sampleAnimation(model,clip.id,3.5);
 assert.notDeepEqual(early[body].rotation,impact[body].rotation);assert.notDeepEqual(early[body].position,impact[body].position);assert.notDeepEqual(impact[body].rotation,settled[body].rotation);
 tickModelDeath(enemy,.7,game);assert.equal(combatEnemyVisual(enemy,view).time,.7);
});
test('horizontal lift-and-split rolls the zombie chest-first instead of rotating him onto his back',()=>{
 const {game,enemy}=fixture();assert(tryFinisher(game,enemy,'lift-split'));tickFinisher(game,1);
 const view=combatEnemyVisual(enemy,{model:{ref:'rtg-enemy-husk'}});assert.equal(view.model.clip,'combat-lift-split');assert.equal(view.rotation,45);
 const model=builtinEnemyModel('rtg-enemy-husk'),clip=model.animations.find(c=>c.id==='combat-lift-split');assert(clip);
 const pose=sampleAnimation(model,clip.id,1),joint=name=>model.joints.find(j=>j.name===name).id;
 assert(pose[joint('body')].rotation[0]>0);assert(pose[joint('chest')].rotation[0]>0);assert(pose[joint('head')].rotation[0]<0);
});
test('stuck-saw victim stays attached and struggles until the final boot releases him',()=>{
 const {game,enemy}=fixture();assert(tryFinisher(game,enemy,'stuck-boot'));
 for(const [time,kick] of [[1.52,.92],[1.88,.82],[2.26,.9]]){
  tickFinisher(game,time-(game.combatFinisher?.time||0));assert.equal(enemy.finisherLocked,true);
  assert.equal(combatEnemyVisual(enemy,{model:{ref:'rtg-enemy-husk'}}).model.clip,'combat-stuck-saw');
  assert.equal(enemy.x,game.player.x+game.player.facing*sampleFinisher('stuck-boot',time).enemy[0]*85);
  assert(sampleFinisher('stuck-boot',time).kick>=kick-.01);
 }
 tickFinisher(game,2.9-(game.combatFinisher?.time||0));assert.equal(enemy.finisherLocked,false);assert(enemy.combatDeath);
});
test('lethal boot hits on the first contact at .23 seconds and launches the zombie immediately',()=>{
 const clip=FINISHERS.find(f=>f.id==='boot');assert.equal(clip.impact,.23);assert.equal(sampleFinisher('boot',.23).kick,1.15);assert.equal(sampleFinisher('boot',.59).kick,0);
 const {game,enemy}=fixture();assert(tryFinisher(game,enemy,'boot'));tickFinisher(game,.23);
 assert.equal(game.combatFinisher.hit,true);assert.equal(enemy.dead,true);assert(enemy.combatDeath.motion.vx>0);assert(enemy.combatDeath.motion.vy<0);
});
test('chin kick stops advancing at 1.65 seconds and holds the grounded saw through impact',()=>{
 const at=sampleFinisher('chin-stomp',1.65),later=sampleFinisher('chin-stomp',2.2);
 assert.equal(at.travel,.48);assert.equal(later.travel,.48);assert.deepEqual(later.hand,at.hand);
 assert.ok(Math.abs((at.travel+at.enemy[0])-(later.travel+later.enemy[0]))<1e-9,'keep the zombie anchored in world space while Rob saws');
});
test('casual shoulder toss ragdolls at .43 seconds without returning to a standing clip',()=>{
 const clip=FINISHERS.find(f=>f.id==='shoulder-throw');assert.equal(clip.impact,.43);assert.equal(clip.death,'ragdoll');
 const {game,enemy}=fixture();assert(tryFinisher(game,enemy,'shoulder-throw'));tickFinisher(game,.43);
 assert(enemy.dead);assert.equal(enemy.combatDeath.mode,'ragdoll');assert(enemy.combatDeath.motion);assert.equal(enemy.combatDeath.rotation,-90);assert.equal(enemy.combatDeath.time,.32);
});
test('eye poke has a visible wind-up, chase, and diagonal shoulder-to-waist cut',()=>{
 const clip=FINISHERS.find(f=>f.id==='eye-poke'),windup=sampleFinisher('eye-poke',.18),poke=sampleFinisher('eye-poke',.42),chase=sampleFinisher('eye-poke',1.6),cut=sampleFinisher('eye-poke',2.85);
 assert.equal(clip.death,'diagonal');assert(windup.left[0]>.3&&windup.left[2]<0);assert(poke.left[1]>1.5&&poke.left[2]>.6);
 assert(chase.travel>windup.travel);assert(cut.travel>1);assert(cut.hand[1]<windup.hand[1]);assert(cut.roll>.6);
});
test('sucker-punch wind-up holds the chainsaw low and angled down at Rob’s side',()=>{
 const windup=sampleFinisher('punch-decap',.3),punch=sampleFinisher('punch-decap',.68);assert(windup.pitch>1);assert(windup.hand[1]<.7&&windup.hand[0]<-.3&&windup.hand[2]<0);assert(punch.pitch>0);
});
test('arena is loadable in the standard level browser and continuously replenishes a bounded population',async()=>{
 assert(listProjectFiles('levels',{allowSyncFetch:false}).some(e=>e.name===COMBAT_ARENA_NAME));assert(loadProjectFile('levels',COMBAT_ARENA_NAME,{allowSyncFetch:false}).data.combatTest.enabled);assert((await hydrateProjectFilePayload('levels',COMBAT_ARENA_NAME)).data.combatTest.enabled);
 const {game}=fixture();game.world={data:createCombatTestLevel(),tileSize:32};game.enemies=[];game.spawnEnemyByType=(type,x,y)=>{const e={type,x,y};game.enemies.push(e);return e;};
 for(let i=0;i<100;i++)tickCombatTestArena(game,.1);assert.equal(game.enemies.length,3);game.enemies.forEach(e=>{e.dead=true;e.deathTimer=0;});for(let i=0;i<100;i++)tickCombatTestArena(game,.1);assert.equal(game.enemies.length,3);assert(game.enemies.every(e=>!e.dead));
});
test('arena metadata survives the actual editor migration and save/playtest round trip',async()=>{
 const previous=globalThis.window;globalThis.window={location:{search:''}};let GameCore;try{GameCore=(await import('../../src/game/GameCore.js')).default;}finally{globalThis.window=previous;}
 const {default:World}=await import('../../src/world/World.js');const game=Object.create(GameCore.prototype);game.world=new World();game.player={x:0,y:0};game.spawnPoint={x:0,y:0};
 for(const name of ['syncSpawnPoint','refreshWorldCaches','resetTriggerState'])game[name]=()=>{};
 game.applyWorldData(createCombatTestLevel());assert(game.world.data.combatTest.enabled);const saved=game.buildWorldData();assert.equal(saved.combatTest.cycleFinishers,false);game.applyWorldData(saved);assert.equal(game.world.data.combatTest.spawnTiles.length,3);
});
test('authored death states remain authoritative',()=>{const {game,enemy}=fixture();game.enemyUsesCustomDeathState=()=>true;assert.equal(tryFinisher(game,enemy,'boot'),false);});
test('fire death attribution follows the final hit, not an earlier burn',async()=>{const {default:ScriptedActor}=await import('../../src/entities/ScriptedActor.js');const actors=(await import('../../src/content/combat-test-actors.json',{with:{type:'json'}})).default;const e=new ScriptedActor(100,100,actors[0]);e.health=3;e.damage(1,'fire');assert.equal(e.lastDamageKind,'fire');e.damage(1);assert.equal(e.lastDamageKind,'impact');});

test('stuck saw repeats level tugs with a closer attached victim until release',()=>{
 const period=1.32-.5;
 for(let time=.5;time<2.9;time+=.01){
  const pose=sampleFinisher('stuck-boot',time);
  assert.ok(Math.abs(pose.hand[1]-1)<1e-9,'saw stays at stomach height');
  assert.equal(pose.pitch,0,'no downward saw tilt before release');
  assert.ok(pose.enemy[0]<=.62+1e-9,'keep the victim closer');
  assert.ok(Math.abs(pose.enemy[0]-pose.hand[2]-.07)<1e-9,'victim follows the tug');
  if(time+period<2.9){const next=sampleFinisher('stuck-boot',time+period);pose.hand.forEach((v,i)=>assert.ok(Math.abs(v-next.hand[i])<1e-9));}
 }
 for(const time of [.5,1.32,2.14,2.9]){
  const before=sampleFinisher('stuck-boot',time-1e-5),after=sampleFinisher('stuck-boot',time+1e-5);
  before.hand.forEach((v,i)=>assert.ok(Math.abs(v-after.hand[i])<.0001,'no hand snap at loop or release'));
  assert.ok(Math.abs(before.pitch-after.pitch)<.0001);
 }
 assert.ok(sampleFinisher('stuck-boot',3.35).hand[2]<.3,'recover after the kick releases the victim');
});

test('sucker punch slumps after contact and stays folded through the cut wind-up',async()=>{
 const {jointMatrices}=await import('../../src/model3d/ModelRig.js');
 const {game,enemy}=fixture();assert(tryFinisher(game,enemy,'punch-decap'));
 const model=builtinEnemyModel('rtg-enemy-husk'),head=model.joints.find(j=>j.name==='head');
 const headPosition=time=>jointMatrices(model,sampleAnimation(model,'combat-punch-slump',time)).get(head.id).elements.slice(12,15);
 const contact=headPosition(.68),slumped=headPosition(.94);
 assert.ok(slumped[1]<contact[1]-.15,'head drops visibly after the punch');
 assert.ok(slumped[2]>contact[2]+.2,'torso folds forward');
 for(const time of [.68,.94,1.12,1.3,1.49]){
  tickFinisher(game,time-(game.combatFinisher?.time||0));
  assert.equal(combatEnemyVisual(enemy,{model:{ref:'rtg-enemy-husk'}}).model.clip,'combat-punch-slump');
  if(time>=.94)assert.ok(Math.abs(headPosition(time)[1]-slumped[1])<.01,'no return to standing before the cut');
 }
});

test('DDT forwards its partner to the shoulder attachment and releases after impact',()=>{
 const {game,enemy}=fixture();assert(tryFinisher(game,enemy,'ddt'));tickFinisher(game,.44);
 let visual=combatEnemyVisual(enemy,{model:{ref:'rtg-enemy-husk'}});
 assert.equal(visual.pairedHead.partner,game.player);assert.equal(visual.pairedHead.time,.44);assert.equal(visual.pairedHead.release,1);
 tickFinisher(game,.94);visual=combatEnemyVisual(enemy,{model:{ref:'rtg-enemy-husk'}});
 assert.equal(visual.pairedHead.partner,game.player);assert.equal(visual.pairedHead.release,1);
 enemy.combatDeath.time=.2;assert.equal(combatEnemyVisual(enemy,{model:{ref:'rtg-enemy-husk'}}).pairedHead.release,0);
});

test('lift-and-split turns the chest surface downward, not face-up',async()=>{
 const T=await import('../../src/vendorBridge/three.js');
 const {jointMatrices}=await import('../../src/model3d/ModelRig.js');
 const model=builtinEnemyModel('rtg-enemy-husk'),chest=model.joints.find(j=>j.name==='chest');
 for(const time of [.78,1,2.5]){
  const matrix=jointMatrices(model,sampleAnimation(model,'combat-lift-split',time)).get(chest.id);
  const forward=new T.Vector3(0,0,1).transformDirection(matrix);
  assert.ok(forward.y<-.8,`chest faces down at ${time}, y=${forward.y}`);
 }
});

test('chin kick takes the extra step without moving the grounded victim',()=>{
 const approach=sampleFinisher('chin-stomp',1.02),planted=sampleFinisher('chin-stomp',1.49);
 assert.ok(planted.travel-approach.travel>.45);
 for(let t=1.02;t<=2.35;t+=.01){const pose=sampleFinisher('chin-stomp',t);assert.ok(Math.abs(pose.travel+pose.enemy[0]-1.2)<1e-8);if(t>=1.49)assert.equal(pose.travel,.48);}
});

test('throw-kick finisher retains its fallen victim after retrieval and excludes couch robots',()=>{
 const {game,enemy}=fixture();assert(tryFinisher(game,enemy,'throw-kick-retrieve'));
 tickFinisher(game,1.55);let view=combatEnemyVisual(enemy,{model:{ref:'rtg-enemy-husk'}});
 assert.equal(view.model.clip,'combat-throw-kick');assert.equal(view.thrownSaw.partner,game.player);assert.equal(enemy.finisherLocked,true);
 tickFinisher(game,1.1);view=combatEnemyVisual(enemy,{model:{ref:'rtg-enemy-husk'}});
 assert.equal(enemy.dead,true);assert.equal(view.model.ref,'rtg-enemy-husk');assert.equal(view.model.clip,'combat-throw-kick');assert.ok(view.time>=2.65);
 const couch=fixture('couchrobot');tryFinisher(couch.game,couch.enemy,'throw-kick-retrieve');assert.notEqual(couch.game.combatFinisher.id,'throw-kick-retrieve');
});

test('roundhouse connects and launches the victim at the .46-second extension',()=>{
 const clip=FINISHERS.find(f=>f.id==='roundhouse');assert.equal(clip.impact,.46);
 const {game,enemy}=fixture();assert(tryFinisher(game,enemy,'roundhouse'));
 tickFinisher(game,.45);assert.equal(enemy.dead,undefined);
 tickFinisher(game,.01);assert.equal(enemy.dead,true);assert.ok(enemy.combatDeath.motion.vx>0);
 assert.equal(sampleFinisher('roundhouse',.46).kick,1.4);
});

test('DDT carries forward throughout the horizontal drop and keeps its impact pose',()=>{
 let previous=sampleFinisher('ddt',.44).travel;
 for(let t=.45;t<=2.05;t+=.01){const pose=sampleFinisher('ddt',t);assert.ok(pose.travel>=previous-1e-8,'no backward slide');previous=pose.travel;if(t>=1.08)assert.ok(Math.abs(pose.bodyRoll+Math.PI/2)<1e-8);}
 const {game,enemy}=fixture();tryFinisher(game,enemy,'ddt');tickFinisher(game,1.38);
 assert.equal(combatEnemyVisual(enemy,{model:{ref:'rtg-enemy-husk'}}).time,1.38,'death continues the pose instead of restarting');
});

test('shoulder toss starts 90 degrees counterclockwise and continues that rotation',()=>{
 const {game,enemy}=fixture();tryFinisher(game,enemy,'shoulder-throw');tickFinisher(game,.43);
 const visual=()=>combatEnemyVisual(enemy,{model:{ref:'rtg-enemy-husk'}});
 assert.equal(visual().rotation,-90);tickModelDeath(enemy,.05,game);assert.ok(visual().rotation<-90);
});

test('punched zombie clutches its abdomen while looking ahead',async()=>{
 const T=await import('../../src/vendorBridge/three.js'),{jointMatrices}=await import('../../src/model3d/ModelRig.js');
 const model=builtinEnemyModel('rtg-enemy-husk'),joint=name=>model.joints.find(j=>j.name===name).id;
 for(const time of [.94,1.12,1.49]){
  const matrices=jointMatrices(model,sampleAnimation(model,'combat-punch-slump',time));
  const gaze=new T.Vector3(0,0,1).transformDirection(matrices.get(joint('head')));
  assert.ok(gaze.z>.98&&Math.abs(gaze.y)<.12,'looks forward instead of down');
  for(const [side,x]of [['left',-.07],['right',.07]]){
   const abdomen=new T.Vector3(x,.16,.16).applyMatrix4(matrices.get(joint('body')));
   const hand=new T.Vector3().setFromMatrixPosition(matrices.get(joint(side+'Hand')));
   assert.ok(hand.distanceTo(abdomen)<.025,'hands hold the stomach');
  }
 }
});

test('lift-split sways the saw while the throw finisher has a grounded running approach',()=>{
 const a=sampleFinisher('lift-split',1),b=sampleFinisher('lift-split',1.4);
 assert.ok(Math.abs(a.hand[0]-b.hand[0])>.04);assert.ok(Math.abs(a.yaw-b.yaw)>.1);
 const start=sampleFinisher('throw-kick-retrieve',.38),run=sampleFinisher('throw-kick-retrieve',.78),jump=sampleFinisher('throw-kick-retrieve',.9);
 assert.ok(run.travel>start.travel+.35);assert.equal(run.hip,0);assert.ok(jump.hip>.3);
 for(let t=.38;t<2.65;t+=.01){const p=sampleFinisher('throw-kick-retrieve',t);assert.ok(Math.abs(p.travel+p.enemy[0]-1.05)<1e-8,'zombie stays in place while Rob runs in');}
});

test('every finisher protects its required follow-through then releases held movement and attacks',()=>{
 for(const clip of FINISHERS.filter(f=>!f.companion||f.id==='cait-vault'))for(const action of ['left','right','jump','dash','attack','rev','throw']){
  const {game,enemy}=fixture('husk',clip.id==='carry');game.input={isDown:key=>key===action};
  assert(tryFinisher(game,enemy,clip.id));tickFinisher(game,clip.impact-.01);
  assert(game.combatFinisher,`${clip.id}: must finish contact first`);assert(!enemy.dead);
  tickFinisher(game,.01);assert(enemy.dead);assert.equal(game.awards,1);
  assert(game.combatFinisher,`${clip.id}: lethal hit must not skip follow-through`);
  tickFinisher(game,clip.releaseAt-clip.impact-.001);assert(game.combatFinisher,clip.id);
  tickFinisher(game,.001);
  assert.equal(game.combatFinisher,null,`${clip.id}: ${action} releases at safe boundary`);
  assert.equal(game.player.combatAnimation,null);assert.equal(game.player.attackTimer,0);
  const x=game.player.x;game.player.x+=20;tickFinisher(game,.1);assert.equal(game.player.x,x+20);
 }
});
test('idle recovery keeps the animation, then new input cancels without rewinding player or victim',()=>{
 const {game,enemy}=fixture();tryFinisher(game,enemy,'slow-split');tickFinisher(game,3.78);
 assert(game.combatFinisher?.hit);const victimX=enemy.x;game.player.x+=10;const playerX=game.player.x;
 game.input={wasPressed:key=>key==='jump'};tickFinisher(game,.016);
 assert.equal(game.combatFinisher,null);assert.equal(game.player.x,playerX);assert.equal(enemy.x,victimX);assert.equal(game.awards,1);assert(enemy.combatDeath);
});
test('roundhouse has a short accelerating descent after contact and lands by .82 seconds',()=>{
 const clip=FINISHERS.find(f=>f.id==='roundhouse');assert.equal(clip.impact,.46);assert.equal(clip.duration,.82);
 assert.equal(sampleFinisher('roundhouse',.46).kick,1.4);
 assert(sampleFinisher('roundhouse',.62).hip<sampleFinisher('roundhouse',.46).hip);
 assert.equal(sampleFinisher('roundhouse',.82).hip,0);assert.equal(sampleFinisher('roundhouse',.82).kick,0);
});
test('safe release boundaries are honored at 30, 60 and 144 FPS without delaying the kill',()=>{
 for(const clip of FINISHERS.filter(f=>!f.companion||f.id==='cait-vault'))for(const fps of [30,60,144]){
  assert(clip.releaseAt>clip.impact&&clip.releaseAt<=clip.duration,clip.id);
  const {game,enemy}=fixture('husk',clip.id==='carry');game.input={isDown:key=>key==='right'};tryFinisher(game,enemy,clip.id);
  let time=0;
  while(game.combatFinisher&&time<clip.duration+.1){tickFinisher(game,1/fps);time+=1/fps;
   if(time+1e-8>=clip.impact)assert(enemy.dead,clip.id);
   if(time+1e-8<clip.releaseAt)assert(game.combatFinisher,clip.id);
  }
  assert(time+1e-8>=clip.releaseAt&&time<=clip.releaseAt+1/fps+1e-8,clip.id);
  assert.equal(game.awards,1);
 }
});
test('kick releases have planted legs and slicing releases include an actual blade exit',()=>{
 for(const id of ['boot','roundhouse','stuck-boot']){const clip=FINISHERS.find(f=>f.id===id),p=sampleFinisher(id,clip.releaseAt);assert.equal(p.kick,0,id);assert.equal(p.knee,0,id);assert.equal(p.hip,0,id);}
 for(const id of ['carry','slow-split','chin-stomp','diagonal-split','vertical-split','lift-split','overhead-slash']){
  const clip=FINISHERS.find(f=>f.id===id),a=sampleFinisher(id,clip.impact),b=sampleFinisher(id,clip.releaseAt);
  assert(Math.hypot(...a.hand.map((v,i)=>v-b.hand[i]))>.1,id);
 }
});

test('runtime chooses an alternative when requested chase crosses an obstacle between keys',()=>{
 const {game,enemy}=fixture();game.isPlayerPositionClear=x=>Math.abs(x-60)>2;
 assert(tryFinisher(game,enemy,'eye-poke'));assert.notEqual(game.combatFinisher.id,'eye-poke');
});

test('a new obstacle cancels active choreography before committing blocked motion or rewards',()=>{
 for(const actor of ['player','enemy']){
  const {game,enemy}=fixture();assert(tryFinisher(game,enemy,'eye-poke'));tickFinisher(game,.7);
  const positions=[game.player.x,game.player.y,enemy.x,enemy.y];
  if(actor==='player')game.isPlayerPositionClear=x=>x<=game.player.x+2;
  else game.isEnemyPositionClear=()=>false;
  assert.equal(tickFinisher(game,.3),false);assert.equal(game.combatFinisher,null);assert.equal(enemy.finisherLocked,false);
  assert.deepEqual([game.player.x,game.player.y,enemy.x,enemy.y],positions);assert.equal(game.awards,0);assert(!enemy.dead);
 }
});
test('blocked post-impact recovery cannot duplicate the reward or resurrect its target',()=>{
 const {game,enemy}=fixture();assert(tryFinisher(game,enemy,'boot'));tickFinisher(game,.23);assert(enemy.dead);assert.equal(game.awards,1);
 game.isPlayerPositionClear=()=>false;assert.equal(tickFinisher(game,.01),false);assert(enemy.dead);assert.equal(game.awards,1);assert.equal(game.combatFinisher,null);
});

test('legacy cycling lab saves can choose Cait on the first kill without advancing a list',t=>{
 t.mock.method(Math,'random',()=>.99999);
 const {game,enemy}=fixture();game.finisherSerial=0;
 assert(tryFinisher(game,enemy));assert(FINISHERS.find(f=>f.id===game.combatFinisher.id).companion);
});
test('random Cait preference never bypasses companion availability',t=>{
 t.mock.method(Math,'random',()=>.99999);
 for(const change of [g=>g.friendlyCompanion=null,g=>g.friendlyCompanion.x=70,g=>g.friendlyCompanion.finisherLocked=true,g=>g.friendlyCompanion.onGround=false]){
  const {game,enemy}=fixture();change(game);
  assert(tryFinisher(game,enemy));assert(!FINISHERS.find(f=>f.id===game.combatFinisher.id).companion);
 }
});
