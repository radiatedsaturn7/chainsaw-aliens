import test from 'node:test';
import assert from 'node:assert/strict';
import World from '../../src/world/World.js';
import Player from '../../src/entities/Player.js';
import {createFrozenCoreCampaign} from '../../src/model3d/FrozenCoreCampaign.js';
import {FrozenCoreSaves,FROZEN_CORE_SAVE_KEY} from '../../src/game/FrozenCoreSaves.js';
import {resetFrozenCore,tickFrozenCore} from '../../src/game/FrozenCoreRuntime.js';
const storage=()=>{let m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)}};
function fixture(){
 const data=createFrozenCoreCampaign(),world=new World();world.applyData(data);
 const p=new Player((data.spawn.x+.5)*32,(data.spawn.y+.5)*32);
 const g={world,player:p,abilities:{},weaponSlots:[],lastSave:{x:p.x,y:p.y},removeFriendlyCompanion(){this.friendlyCompanion=null;},spawnFriendlyCompanion(x,y){this.friendlyCompanion={x,y};},audio:{hit(){},interact(){}},spawnEffect(){}};
 resetFrozenCore(g);return {data,g};
}
test('standalone saved story, cleared gates and companion survive a fresh authored world; race preferences untouched',async()=>{
 const a=fixture(),local=storage(),remote=new Map([['campaign-save-slots',{sentinel:42}]]);
 const opts={storage:local,load:async k=>remote.get(k),save:async(k,v)=>{remote.set(k,structuredClone(v));return {ok:true,persisted:true}},now:()=>999};
 const saver=new FrozenCoreSaves(a.g,a.data,opts);saver.bind();
 Object.assign(a.g.frozenCore,{saw:true,battery:true,breached:true,recruited:true,flame:true,finished:true,reinforcedArms:true});
 a.g.frozenCore.closed.steel=false;
 a.g.frozenCore.sacrifices.find(q=>q.config.id==='last-connection-pressure').released=true;
 a.g.frozenCore.sacrifices.find(q=>q.config.id==='machine-intake').released=true;
 a.g.lastSave={x:795.5*32,y:54.5*32};
 const n=a.data.tiles.findIndex(row=>row.includes('N')),x=a.data.tiles[n].indexOf('N');a.g.world.setTile(x,n,'.',{persist:false});
 assert.equal((await saver.saveCheckpoint()).ok,true);
 assert.deepEqual(remote.get('campaign-save-slots'),{sentinel:42});
 const b=fixture(),fresh=new FrozenCoreSaves(b.g,b.data,{...opts,storage:storage()});
 const saved=await fresh.load();fresh.bind();assert.equal(fresh.restore(saved),true);
 assert.equal(b.g.frozenCore.reinforcedArms,true);assert.equal(b.g.frozenCore.closed.steel,false);
 assert.equal(b.g.world.isDoorLocked(785,54),false);assert.equal(b.g.world.isDoorLocked(785,37),true);assert.equal(b.g.world.getTile(x,n),'.');assert.equal(b.g.world.data.tiles[n][x],'N');
 assert.equal(b.g.player.x,a.g.lastSave.x);assert.ok(b.g.friendlyCompanion);assert.match(b.g.objective,/Reinforced arms/);
 assert.ok(remote.has(FROZEN_CORE_SAVE_KEY));
});
test('read-only server uses durable local checkpoint, editor playtest and transient hold cannot overwrite it',async()=>{
 const a=fixture(),local=storage();const opts={storage:local,load:async()=>null,save:async()=>({ok:true,sessionOnly:true})};
 const saver=new FrozenCoreSaves(a.g,a.data,opts);saver.bind();
 assert.equal((await saver.saveCheckpoint()).ok,true);
 const p=a.g.frozenCore.config.points.chainsaw;a.g.player.x=(p.x+.5)*32;a.g.player.y=(p.y+.5)*32;tickFrozenCore(a.g,1/60);await saver.queue;
 assert.equal(saver.latest.progress.saw,true);a.g.playtestActive=true;a.g.frozenCore.battery=true;
 assert.equal((await saver.saveCheckpoint()).ok,false);a.g.playtestActive=false;
 a.g.frozenCore.sacrifices[0].active=true;assert.equal((await saver.saveCheckpoint()).ok,false);
 const b=fixture(),fresh=new FrozenCoreSaves(b.g,b.data,opts);const saved=await fresh.load();fresh.bind();assert.equal(fresh.restore(saved),true);assert.equal(b.g.frozenCore.saw,true);assert.equal(b.g.frozenCore.battery,false);
 const bad=structuredClone(saved);bad.removed=[[0,0]];assert.equal(fresh.restore(bad),false);
 bad.removed=[];bad.map='old';assert.equal(fresh.restore(bad),false);
});
