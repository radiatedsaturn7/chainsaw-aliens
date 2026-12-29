import test from 'node:test';import assert from 'node:assert/strict';
import CreatureEntity,{CreatureAnchor} from '../../src/creatures/CreatureEntity.js';
import {createCreatureLabLevel,CREATURE_LAB_NAME} from '../../src/creatures/CreatureLabLevel.js';
import {loadProjectFile,listProjectFiles} from '../../src/ui/projectFiles.js';
const old=globalThis.window;globalThis.window={};const {default:Game}=await import('../../src/game/GameCore.js');if(old===undefined)delete globalThis.window;else globalThis.window=old;
test('prototypes spawn only inside the explicitly labeled lab and never modify couch',()=>{
 const g=Object.create(Game.prototype);g.enemies=[];g.world={data:{}};assert.equal(g.spawnEnemyByType('creature-prototype:demolisher',0,0),null);
 g.world.data=createCreatureLabLevel();const d=g.spawnEnemyByType('creature-prototype:demolisher',100,100);assert(d instanceof CreatureEntity);assert.equal(d.creatureId,'demolisher');
 assert(!g.world.data.enemies.some(e=>e.type.includes('couch')));assert.equal(g.world.data.enemies.length,15);
 assert(loadProjectFile('levels',CREATURE_LAB_NAME,{allowSyncFetch:false}).data.creatureLab.enabled);assert(listProjectFiles('levels').some(f=>f.name===CREATURE_LAB_NAME));
});
test('player contact selects an actual component; a closed Demolisher leg resists',()=>{
 const d=new CreatureEntity('demolisher',100,100);const leg=d.componentRects().find(r=>r.component==='left-actuator');const p={x:leg.x+leg.w/2,y:leg.y+leg.h/2};d.canReceiveContact(leg,p);d.damage(1);assert.equal(d.creatureState.components['left-actuator'].health,5);
 d.creatureState.phase='recovery';d.canReceiveContact(leg,p);d.damage(1);assert(d.creatureState.components['left-actuator'].health<5);assert.equal(d.creatureState.components.core.health,6);
});
test('Residual and anchor reject direct killing and only neutralize through revealed linked anchor',()=>{
 const r=new CreatureEntity('residual',100,100),a=new CreatureAnchor(r);r.damage(999);assert(!r.creatureState.neutralized);a.damage(999);assert(!a.dead);r.damage(1,'fire');a.damage(3);assert(a.dead);assert(r.creatureState.neutralized);
 r.update(.016,{x:100,y:100});assert(r.dead);
});
test('Watcher overheating transitions the live actor to falling without enabling humanoid finishers',()=>{
 const w=new CreatureEntity('watcher',100,100),optic=w.componentRects().find(r=>r.component==='optics');w.lastPlayer={x:optic.x+optic.w/2,y:optic.y+optic.h/2};
 w.damage(1,'fire');w.damage(1,'fire');w.update(.016,w.lastPlayer,{canSeePlayer:()=>true});assert.equal(w.creatureState.posture,'grounded');assert(w.gravity);assert(!w.creatureDefinition.lift);
});
test('flames must intersect the visible component, not the broad enemy radius',()=>{
 const w=new CreatureEntity('watcher',100,100),p={x:0,y:100};
 assert.equal(w.canReceiveFlame([{x:0,y:300},{x:200,y:300}],4,p),false);
 const optic=w.componentRects().find(r=>r.component==='optics');
 assert(w.canReceiveFlame([{x:optic.x,y:optic.y+optic.h/2},{x:optic.x+optic.w,y:optic.y+optic.h/2}],1,p));
 w.damage(1,'fire');assert(w.creatureState.components.optics.health<3);assert.equal(w.creatureState.components.legs.health,4);
});
test('missing contact cannot damage a component through empty space',()=>{
 const d=new CreatureEntity('demolisher',100,100);d.creatureState.phase='recovery';
 assert.equal(d.canReceiveContact({x:900,y:900,w:10,h:10},{x:900,y:900}),false);d.damage(3);
 assert.equal(d.creatureState.components['left-actuator'].health,5);assert.equal(d.creatureState.components.core.health,6);
});
test('component damage survives a lab encounter unload and spawn; moved actors do not duplicate',()=>{
 const g=Object.create(Game.prototype);g.world={data:createCreatureLabLevel()};g.enemies=[];
 const d=g.spawnEnemyByType('creature-prototype:demolisher',100,100);d.creatureState.phase='recovery';
 const leg=d.componentRects().find(r=>r.component==='left-actuator'),p={x:leg.x+leg.w/2,y:leg.y+leg.h/2};
 d.canReceiveContact(leg,p);d.damage(100);assert(d.creatureState.components['left-actuator'].failed);
 d.x+=160;assert.equal(g.spawnEnemyByType('creature-prototype:demolisher',100,100),d);assert.equal(g.enemies.length,1);
 g.enemies=[];const restored=g.spawnEnemyByType('creature-prototype:demolisher',100,100);assert(restored.creatureState.components['left-actuator'].failed);assert.equal(restored.creatureState.components['right-actuator'].health,5);
});
test('neutralized anchors stay neutralized when the encounter reloads',()=>{
 const g=Object.create(Game.prototype);g.world={data:createCreatureLabLevel()};g.enemies=[];
 let r=g.spawnEnemyByType('creature-prototype:residual',100,100);const a=g.enemies.find(e=>e.owner===r);a.damage(1,'fire');a.damage(3);g.enemies=[];
 r=g.spawnEnemyByType('creature-prototype:residual',100,100);assert(r.dead);assert(g.enemies.find(e=>e.owner===r).dead);assert(g.enemyUsesCustomDeathState(r));
});
test('creature defeat audio drains once even when no living update follows damage',()=>{
 const d=new CreatureEntity('demolisher',0,0);d.creatureState.events.push({type:'defeated'});d.dead=true;const calls=[];
 d.updateDeath(.1,null,{creatureCue:(...args)=>calls.push(args)});d.updateDeath(.1,null,{creatureCue:(...args)=>calls.push(args)});
 assert.equal(calls.length,1);assert.equal(calls[0][1],'defeated');
});
test('resisted contact wakes a dormant machine and attacks face the approaching player',()=>{
 const d=new CreatureEntity('demolisher',100,100),leg=d.componentRects().find(r=>r.component==='left-actuator');
 d.canReceiveContact(leg,{x:leg.x,y:leg.y});d.damage(1);assert.equal(d.creatureState.components['left-actuator'].health,5);
 const p={x:0,y:100};d.update(.016,p,{canSeePlayer:()=>true});assert.equal(d.creatureState.phase,'activation');assert.equal(d.facing,-1);
 for(let i=0;i<50;i++)d.update(.016,p,{canSeePlayer:()=>true});assert.equal(d.creatureState.phase,'anticipation');assert.equal(d.facing,-1);
});
test('movement events play locomotion instead of sliding in an idle pose',()=>{
 const d=new CreatureEntity('demolisher',100,100);d.creatureState.phase='idle';d.update(.016,{x:500,y:100},{canSeePlayer:()=>true});assert(d.x>100);assert.equal(d.getModelSceneVisual().model.clip,'locomotion');
});
test('Demolisher damage follows its visible ball, misses empty space, and hits once per swing',()=>{
 const make=()=>{const d=new CreatureEntity('demolisher',0,0);d.y=-d.height/2;d.creatureState.phase='active';d.creatureState.attack='ball-sweep';d.creatureState.phaseTime=.24;d.attackClock=1.35;d.window={attack:'ball-sweep',range:100,damage:2,remaining:.25,hit:false};return d;};
 let hits=0;const p={x:85,y:-17,rect:{x:74,y:-34,w:22,h:34},takeDamage:()=>hits++};const d=make();d.update(.001,p);d.update(.001,p);assert.equal(hits,1);
 const miss=make();hits=0;miss.update(.001,{...p,x:20,rect:{x:9,y:-34,w:22,h:34}});assert.equal(hits,0);
});
test('Residual fades in and out, including neutralization, without popping to full opacity',()=>{
 const r=new CreatureEntity('residual',100,100),player={x:300,y:100};assert.equal(r.getModelSceneVisual(),null);
 r.update(.1,player);const first=r.getModelSceneVisual().alpha;assert(first>0&&first<1);
 for(let i=0;i<6;i++)r.update(.1,player);assert.equal(r.getModelSceneVisual().alpha,1);
 r.update(.1,{x:110,y:100});const fading=r.getModelSceneVisual().alpha;assert(fading>0&&fading<1);
 r.dead=true;r.creatureState.neutralized=true;r.updateDeath(.2);assert(r.getModelSceneVisual().alpha<fading);r.updateDeath(2);assert.equal(r.getModelSceneVisual(),null);
});
test('activation playback starts at zero even after a long dormant wait',()=>{
 const d=new CreatureEntity('demolisher',0,0);d.update(20,{x:500,y:0});d.disturbance=1;d.update(.016,{x:100,y:0});assert.equal(d.creatureState.phase,'activation');assert.equal(d.getModelSceneVisual().time,0);
});

test('only resisted physical chainsaw contacts produce the saw recoil',()=>{
 const hit=(kind,phase,power=1)=>{const d=new CreatureEntity('demolisher',100,100);d.creatureState.phase=phase;const leg=d.componentRects().find(r=>r.component==='left-actuator'),p={x:leg.x+leg.w/2,y:leg.y+leg.h/2};d.canReceiveContact({x:leg.x+leg.w*.4,y:leg.y+leg.h*.85,w:leg.w*.2,h:leg.h*.1},p);d.damage(power,kind);return p;};
 assert.equal(hit('chainsaw','idle').creatureReaction?.id,'saw-recoil');
 assert(!hit('fire','idle').creatureReaction);assert(!hit('chainsaw','recovery').creatureReaction);assert(!hit('chainsaw','idle',0).creatureReaction);
 const r=new CreatureEntity('residual',100,100),p={x:100,y:100};r.canReceiveContact(r.rect,p);r.damage(1);assert(!p.creatureReaction);
});

test('intangible contact cannot apply chainsaw slowing or solid anchor-hit feedback',()=>{
 const g=Object.create(Game.prototype),ghost=new CreatureEntity('residual',100,100);ghost.vx=20;ghost.vy=30;ghost.manifestAlpha=1;
 g.player={x:90,y:100};g.canPlayerDamageEnemyByZones=(enemy,rect)=>enemy.canReceiveContact(rect,g.player);
 g.audio={hit(){assert.fail('intangible solid hit sound');}};g.spawnEffect=()=>assert.fail('intangible solid hit effect');
 g.applyAnchorImpactDamage(ghost,false);assert.equal(ghost.vx,20);assert.equal(ghost.vy,30);assert.equal(ghost.slowTimer,0);assert.equal(g.player.creatureReaction.id,'intangible-miss');
 const physical={vx:20,vy:30,slowTimer:0};g.applyChainsawSlow(physical);assert.equal(physical.vx,10);assert.equal(physical.vy,15);assert.equal(physical.slowTimer,.4);
});

test('ordinary physical anchor impact retains sound, particles and slowing',()=>{
 const g=Object.create(Game.prototype),effects=[],target={x:10,y:10,width:20,height:20,vx:20,vy:0,health:3,damage(n){this.health-=n;},creatureState:{physical:true}};let sounds=0;
 Object.assign(g,{player:{equippedUpgrades:[]},canPlayerDamageEnemyByZones:()=>true,audio:{hit(){sounds++;}},spawnEffect:type=>effects.push(type),recordFeedback(){},playability:{recordEnemyHit(){}},sawAnchor:{},clock:0});
 g.applyAnchorImpactDamage(target,false);assert.equal(target.health,2);assert.equal(target.vx,10);assert.equal(sounds,1);assert.deepEqual(effects,['green-blood']);assert.equal(g.sawAnchor.damageTimer,.12);
});

test('blocked saw contact returns zero damage and emits one clunk per admitted recoil',()=>{
 const e=new CreatureEntity('demolisher',100,100),p={x:100,y:100};e.creatureState.phase='idle';
 const contact=e.componentRects().find(r=>r.component==='left-actuator');
 const hit=()=>{e.lastPlayer=p;e.contactComponents=[contact];return e.damage(1);};
 assert.equal(hit().damage,0);assert.equal(p.creatureReaction.id,'saw-recoil');
 hit();hit();const sounds=[];e.flushCues({creatureCue:(id,cue)=>sounds.push(cue)});
 assert.deepEqual(sounds,['saw-recoil-impact']);
 p.creatureReaction=null;p.sawResistanceCooldown=0;hit();e.flushCues({creatureCue:(id,cue)=>sounds.push(cue)});
 assert.equal(sounds.filter(c=>c==='saw-recoil-impact').length,2);
 const remote={x:100,y:100,sawDeployed:true};e.lastPlayer=remote;e.contactComponents=[contact];e.damage(1);assert(!remote.creatureReaction);
});

test('blocked physical impact produces no damage X, oil, hit sound or slowing',()=>{
 const g=Object.create(Game.prototype),e=new CreatureEntity('demolisher',100,100);e.creatureState.phase='idle';
 const contact=e.componentRects().find(r=>r.component==='left-actuator');
 Object.assign(g,{player:{x:100,y:100},sawAnchor:{},audio:{hit(){assert.fail('blocked damage sound');}},spawnEffect(){assert.fail('blocked damage marker');},applyChainsawSlow(){assert.fail('blocked slow');}});
 g.canPlayerDamageEnemyByZones=()=>{e.lastPlayer=g.player;e.contactComponents=[contact];return true;};
 g.applyAnchorImpactDamage(e,false);assert.equal(g.sawAnchor.damageTimer,.12);assert.equal(e.creatureState.components['left-actuator'].health,5);
});

test('spent solid components bounce the handheld saw without inventing damage',()=>{
 const e=new CreatureEntity('demolisher',100,100),p={x:100,y:100};
 e.creatureState.components['left-actuator'].failed=true;e.creatureState.components['left-actuator'].health=0;
 e.lastPlayer=p;e.contactComponents=[e.componentRects().find(r=>r.component==='left-actuator')];
 const result=e.damage(1);assert.equal(result.damage,0);assert.equal(result.reason,'component-disabled');assert.equal(p.creatureReaction.id,'saw-recoil');
});
