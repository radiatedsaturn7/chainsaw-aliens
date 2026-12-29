import test from 'node:test';
import assert from 'node:assert/strict';
import World from '../../src/world/World.js';
import Player from '../../src/entities/Player.js';
import FriendlyCompanion from '../../src/entities/FriendlyCompanion.js';
import {createFrozenCoreCampaign} from '../../src/model3d/FrozenCoreCampaign.js';
import {resetFrozenCore,frozenCoreAction} from '../../src/game/FrozenCoreRuntime.js';
import {tickCaitSacrifice} from '../../src/game/FrozenCoreCaitSacrifice.js';
test('Cait physically climbs the authored theatre service lane and braces the original locked ward hatch',()=>{
 const w=new World();w.applyData(createFrozenCoreCampaign());const n=w.tileSize;
 const p=new Player(760.625*n,38*n-17),c=new FriendlyCompanion(759.5*n,55*n-17);
 const g={world:w,player:p,abilities:{},weaponSlots:[],removeFriendlyCompanion(){this.friendlyCompanion=null;},spawnEffect(){},audio:{interact(){}}};
 resetFrozenCore(g);Object.assign(g.frozenCore,{recruited:true,flame:true});g.friendlyCompanion=c;p.onGround=c.onGround=true;
 assert.ok(w.isDoorLocked(758,37));let minFoot=55;
 for(let i=0;i<1100;i++){tickCaitSacrifice(g,1/60);c.update(1/60,w,g.abilities,{player:p});minFoot=Math.min(minFoot,(c.y+c.height/2)/n);}
 assert.ok(minFoot<=38.2,'Cait climbed using ordinary physics');assert.ok(c.onGround);assert.ok(Math.abs(c.x/n-760.4)<.25);assert.ok(Math.abs((c.y+c.height/2)/n-38)<.12);assert.ok(w.isDoorLocked(758,37));
 assert.equal(frozenCoreAction(g),true);for(let i=0;i<110;i++)tickCaitSacrifice(g,1/60);
 assert.equal(g.frozenCore.sacrifice.config.id,'last-connection-pressure');assert.ok(g.frozenCore.sacrifice.holding);assert.ok(c.stationed);assert.ok(!w.isDoorLocked(758,37));assert.ok(w.isDoorLocked(785,54));assert.equal(g.frozenCore.reinforcedArms,false);
});
test('Cait can physically descend from the ward balcony to the reinforced machine intake',()=>{
 const w=new World();w.applyData(createFrozenCoreCampaign());const n=w.tileSize;
 const p=new Player(783.5*n,55*n-17),c=new FriendlyCompanion(771.45*n,38*n-17);
 const g={world:w,player:p,abilities:{},weaponSlots:[],removeFriendlyCompanion(){this.friendlyCompanion=null;},spawnEffect(){},audio:{interact(){},hit(){}}};
 resetFrozenCore(g);Object.assign(g.frozenCore,{recruited:true,flame:true,reinforcedArms:true});g.friendlyCompanion=c;p.onGround=c.onGround=true;
 for(let i=0;i<1100;i++){tickCaitSacrifice(g,1/60);c.update(1/60,w,g.abilities,{player:p});}
 assert.ok(c.onGround);assert.ok(Math.abs(c.x/n-783.5)<.25,`Cait x=${c.x/n}`);assert.ok(Math.abs((c.y+c.height/2)/n-55)<.12,`Cait foot=${(c.y+c.height/2)/n}`);assert.ok(w.isDoorLocked(785,54));
 assert.equal(frozenCoreAction(g),true);assert.ok(!w.isDoorLocked(785,54));
});
