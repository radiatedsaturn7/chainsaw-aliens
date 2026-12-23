import assert from 'node:assert/strict';
import test from 'node:test';
import {resetFrozenCore,respawnFrozenCore,tickFrozenCore,frozenCoreAction,frozenCoreWeaponAvailable,frozenCoreCaitPlacements} from '../../src/game/FrozenCoreRuntime.js';

const P=(x,y=25)=>({x,y});
function harness(config=true){
 const points={chainsaw:P(82),battery:P(44,13),table:P(119),cait:P(125),gas:P(298),hide:P(304),flamethrower:P(12),
 sightings:[P(161),P(222)]};
 const gates=Object.fromEntries([['exit',136],['steel',26],['arenaWest',284],['arenaEast',313]].map(([key,x])=>[key,{x,y:22,w:1,h:5}]));
 const scenario={version:1,points,gates,waves:[[P(292),P(304)],[{...P(299),type:'husk-fast',hp:3}]]};
 const calls=[],closed=new Set(),player={x:0,y:0,maxHealth:6,health:4},registered=[];
 const game={player,abilities:{flame:true,flamethrower:true,ignitir:true,anchor:true},enemies:[],world:{data:config?{frozenCoreCampaign:scenario}:{},tileSize:32,
  setSolidZone(rect,on){const key=rect.join(',');if(on)closed.add(key);else closed.delete(key);}},
  weaponSlots:[{id:'chainsaw'},{id:'flamethrower'}],
  selectWeapon(i){this.selected=i;},
  spawnEnemyByType(type,x,y){const e={type,x,y,dead:false};this.enemies.push(e);return e;},
  registerRuntimeActorDefinition(a){registered.push(a.id);},
  spawnFriendlyCompanion(x,y,opts){calls.push('companion');return this.friendlyCompanion={x,y,...opts};},
  removeFriendlyCompanion(){this.friendlyCompanion=null;},
  spawnEffect(...args){calls.push(args[0]);},
  audio:{hit(){calls.push('hit');}}};
 function visit(p,dt=.017){player.x=(p.x+.5)*32;player.y=(p.y+.5)*32;tickFrozenCore(game,dt);}
 function step(dt){tickFrozenCore(game,dt);}
 function solid(k){const g=gates[k];return closed.has([g.x,g.y,g.w,g.h].join(','));}
 return {game,points,gates,registered,calls,visit,step,solid,scenario};
}

test('Frozen Core completes the native gated sequence and never grants the flamethrower early',()=>{
 const {game,points:p,visit,step,solid,registered}=harness();
 resetFrozenCore(game);
 assert.equal(solid('exit'),true);assert.equal(solid('steel'),true);
 assert.equal(frozenCoreWeaponAvailable(game,'chainsaw'),false);assert.equal(game.abilities.flamethrower,false);
 visit(p.battery);assert.equal(game.frozenCore.battery,false);
 visit(p.chainsaw);assert.equal(frozenCoreWeaponAvailable(game,'chainsaw'),true);
 visit(P(p.battery.x,15));assert.equal(game.frozenCore.battery,false);
 visit(p.battery);assert.equal(game.frozenCore.battery,true);
 visit(p.flamethrower);assert.equal(game.frozenCore.flame,false);
 visit(p.table);assert.equal(frozenCoreAction(game),true);assert.equal(solid('exit'),true);
 step(1.5);assert.equal(game.frozenCore.subtitle.text,'i understand how you feel');
 step(9.5);assert.equal(solid('exit'),true);
 step(1.2);assert.equal(solid('exit'),false);assert.equal(game.friendlyCompanion,null);
 visit(P(159));assert.equal(game.frozenCore.sighting.site.x,p.sightings[0].x);
 visit(p.gas);assert.equal(solid('arenaWest'),true);assert.equal(solid('arenaEast'),true);
 assert.deepEqual(registered,['husk','husk-fast']);
 assert.equal(game.frozenCore.foes.length,2);
 game.frozenCore.foes.forEach(e=>e.dead=true);step(1);
 assert.equal(game.frozenCore.foes[0].type,'custom:husk-fast');
 assert.equal(game.frozenCore.foes[0].health,3);
 assert.equal(game.friendlyCompanion,null);
 game.frozenCore.foes[0].dead=true;step(1);
 assert.equal(game.frozenCore.recruited,true);
 assert.equal(game.friendlyCompanion.modelRef,'Cait Winter');
 assert.equal(solid('arenaWest'),false);assert.equal(solid('arenaEast'),false);
 assert.equal(solid('steel'),true);assert.equal(game.abilities.flamethrower,false);
 visit(P(29));step(.72);
 assert.equal(solid('steel'),false);assert.equal(game.abilities.flamethrower,false);
 visit(p.flamethrower);
 assert.equal(game.frozenCore.finished,true);assert.equal(game.abilities.flamethrower,true);
 assert.equal(game.selected,1);
});

test('Gas station defeat restores the checkpoint, reinitializes the horde and retains progress',()=>{
 const {game,points:p,visit,step,solid}=harness();
 resetFrozenCore(game);visit(p.chainsaw);visit(p.battery);visit(p.table);
 frozenCoreAction(game);step(12.1);visit(p.gas);
 game.frozenCore.foes[0].dead=true;
 game.player.dead=true;game.player.health=0;step(1);
 assert.equal(game.frozenCore.wave,0);assert.equal(game.player.health,0);
 game.player.dead=false;respawnFrozenCore(game);
 assert.equal(game.enemies.filter(e=>e.frozenCoreHorde).length,2);
 assert.ok(game.frozenCore.foes.every(e=>!e.dead));
 assert.equal(solid('arenaWest'),true);assert.equal(solid('exit'),false);
 assert.equal(game.frozenCore.saw,true);assert.equal(game.abilities.flamethrower,false);
});

test('ordinary levels are not affected and malformed campaign metadata is ignored',()=>{
 const {game}=harness(false);
 resetFrozenCore(game);
 assert.equal(game.frozenCore,null);
 assert.equal(game.abilities.flamethrower,true);
 assert.equal(frozenCoreWeaponAvailable(game,'chainsaw'),true);
 game.world.data.frozenCoreCampaign={version:1,points:{},gates:{}};
 resetFrozenCore(game);
 assert.equal(game.frozenCore,null);
 assert.equal(game.abilities.flamethrower,true);
});

test('scripted Cait uses one native character key from the core through the station',()=>{
 const {game,points:p,visit,step}=harness();
 resetFrozenCore(game);
 const [corpse]=frozenCoreCaitPlacements(game);
 assert.equal(corpse.model.ref,'Cait Winter');
 assert.ok(corpse.nativeRoll>1.4);
 assert.equal(corpse.weaponMode,'unarmed');
 visit(p.chainsaw);visit(p.battery);visit(p.table);frozenCoreAction(game);
 step(9.5);
 const [runner]=frozenCoreCaitPlacements(game);
 assert.equal(runner.key,corpse.key);
 assert.equal(runner.locomotion,'run');
 assert.equal(runner.nativeRoll,0);
 step(3);
 assert.deepEqual(frozenCoreCaitPlacements(game),[]);
 visit(p.sightings[0]);
 assert.equal(frozenCoreCaitPlacements(game)[0].locomotion,'run');
 visit(p.gas);
 const [hidden]=frozenCoreCaitPlacements(game);
 assert.equal(hidden.locomotion,'crouch');
 assert.ok(hidden.depth<-20);
});

test('opening scene waits for a pending Cait model but does not deadlock on an unavailable asset',()=>{
 const {game,points:p,visit,step,solid}=harness();
 resetFrozenCore(game);visit(p.chainsaw);visit(p.battery);visit(p.table);
 game.frozenCore.actorAssetsPending=true;
 assert.equal(frozenCoreAction(game),true);step(2);
 assert.equal(game.frozenCore.scene,0);assert.equal(solid('exit'),true);
 assert.equal(game.frozenCore.subtitle.text,'Preparing scene…');
 game.frozenCore.actorAssetsPending=false;step(1.5);
 assert.equal(game.frozenCore.subtitle.text,'i understand how you feel');
 step(11);assert.equal(solid('exit'),false);
 resetFrozenCore(game);visit(p.chainsaw);visit(p.battery);visit(p.table);
 game.frozenCore.actorAssetsPending=true;frozenCoreAction(game);step(8);step(1.5);
 assert.equal(game.frozenCore.subtitle.text,'i understand how you feel');
 step(11);assert.equal(solid('exit'),false);
});
