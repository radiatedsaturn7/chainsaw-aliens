import test from 'node:test';
import assert from 'node:assert/strict';
import {ShooterSimulation,weakSpot} from '../../src/shooter/ShooterSimulation.js';
import {normalizeLevel,normalizeShip,normalizeShooterActor,sampleLevel,resolveShooterAssets} from '../../src/shooter/shooterData.js';
import {POWER_SLOTS,UPGRADE_CHOICES,normalizeUpgrades} from '../../src/shooter/PowerupCatalog.js';
import {collectCapsule,equipPower,canEquip,firePlayer,updatePower,drawPowerMeter} from '../../src/shooter/ShooterPowerups.js';
const sim=(events=[])=>new ShooterSimulation(normalizeLevel({events}));
const tick=(s,n,input={})=>{for(let i=0;i<n;i++)s.update(1/60,input);};
const equip=(s,index)=>{s.power.meter=index;assert.equal(equipPower(s),true);assert.equal(s.power.meter,0);};
test('capsules cycle seven slots, R equips once, zero does nothing and capped slots keep charge',()=>{
 const s=sim();s.update(.01,{powerup:true});assert.equal(s.power.speed,0);s.update(.01);
 for(let i=1;i<=7;i++){collectCapsule(s);assert.equal(s.power.meter,i);}collectCapsule(s);assert.equal(s.power.meter,1);
 s.update(.1,{powerup:true});assert.equal(s.power.speed,1);assert.equal(s.power.meter,0);
 collectCapsule(s);s.update(.1,{powerup:true});assert.equal(s.power.speed,1);assert.equal(s.power.meter,1);
 s.update(.01);s.update(.01,{powerup:true});assert.equal(s.power.speed,2);equip(s,1);s.power.meter=1;assert.equal(canEquip(s),false);assert.equal(equipPower(s),false);assert.equal(s.power.meter,1);
});
test('only red kills drop one reachable capsule and legacy bomb events migrate',()=>{
 const s=sim([{time:0,red:true},{time:0,red:false}]);s.update(.01);const [red,normal]=s.entities;red.x=12;red.z=100;s.hit(red,999);s.hit(normal,999);s.hit(red,999);
 const drops=s.entities.filter(e=>e.type==='powerup');assert.equal(drops.length,1);assert.equal(drops[0].x,4.8);assert.equal(drops[0].z,70);drops[0].x=0;drops[0].z=2;s.update(.01);assert.equal(s.power.meter,1);
 assert.equal(normalizeLevel({events:[{type:'bomb'}]}).events[0].type,'powerup');assert.equal(normalizeShooterActor({red:true}).red,true);
 const level=sampleLevel();assert.ok(level.events.filter(e=>e.red).length>=10);assert.equal(level.events.filter(e=>e.actorRef==='Obsidian Warden').length,1);
});
test('capsules are harmless when missed, lightly attract nearby players and never grant upgrades automatically',()=>{
 const s=sim();s.entities.push({type:'powerup',x:2,y:0,z:4,age:0});s.update(.1);assert.ok(s.entities[0].x<2);tick(s,30);assert.equal(s.power.meter,1);assert.equal(s.power.speed,0);
 s.entities.push({type:'powerup',x:6,y:4,z:1,age:0});tick(s,40);assert.equal(s.entities.length,0);assert.equal(s.player.health,100);assert.equal(s.power.meter,1);
});
test('loadout choices, actor carrier flags and encounter overrides survive JSON and snapshots',()=>{
 const upgrades=Object.fromEntries(Object.entries(UPGRADE_CHOICES).map(([k,vs])=>[k,vs.at(-1)[0]]));const ship=normalizeShip({upgrades});assert.deepEqual(normalizeShip(JSON.parse(JSON.stringify(ship))).upgrades,upgrades);assert.notDeepEqual(normalizeUpgrades({laser:'invalid'}),{laser:'invalid'});
 const level=normalizeLevel({events:[{red:true},{red:false},{type:'powerup'}]}),assets=resolveShooterAssets(level);assets.ships.Peregrine=ship;const s=new ShooterSimulation(level,assets);assets.ships.Peregrine.upgrades.laser='thin';assert.equal(s.ship.upgrades.laser,'cyclone');assert.deepEqual(s.level.events.map(e=>e.red),[true,false,null]);
});
test('Double and Laser are exclusive; every variant fires its own pattern',()=>{
 for(const [slot,index]of [['double',3],['laser',4]])for(const [variant]of UPGRADE_CHOICES[slot]){
 const s=sim();s.ship.upgrades[slot]=variant;equip(s,index);firePlayer(s);assert.ok(s.shots.length>0);assert.ok(s.shots.every(p=>p.kind===slot||slot==='laser'||p.kind==='pulse'));
 if(slot==='double')assert.ok(s.shots.some(p=>p.spreadX||p.spreadY||p.offsetX));
 if(variant==='thin')assert.ok(s.shots.every(p=>p.pierce));if(variant==='ripple')assert.ok(s.shots.every(p=>p.radius>0));if(variant==='energy')assert.ok(s.shots[0].damage>36);if(variant==='cyclone')assert.equal(s.shots.length,2);
 equip(s,slot==='double'?4:3);assert.equal(s.power.mode,slot==='double'?'laser':'double');
 }
});
test('piercing laser hits several targets in depth order but cannot pierce a closed shield',()=>{
 const s=sim([{time:0},{time:0},{time:0,actorRef:'Vespid Sentinel'}]);s.update(.01);s.entities.forEach((e,i)=>{e.x=e.y=0;e.z=8+i*3;e.aimRemaining=10;});
 const [a,b,shield]=s.entities;equip(s,4);firePlayer(s);s.shots[0].vz=600;tick(s,3);assert.ok(a.health<30&&b.health<30);assert.equal(shield.health,24);assert.equal(s.shots.length,0);
});
test('missile variants home in the forward lane; paired and blast variants have distinct payloads',()=>{
 for(const [variant]of UPGRADE_CHOICES.missile){const s=sim([{time:0,x:3,y:1}]);s.update(.01);const target=s.entities[0];target.z=20;target.aimRemaining=10;s.ship.upgrades.missile=variant;equip(s,2);firePlayer(s);const missiles=s.shots.filter(p=>p.homing);assert.equal(missiles.length,variant==='twoWay'?2:1);assert.equal(missiles[0].blast,variant==='spread'?3:0);tick(s,1);assert.ok(missiles[0].vx>0);tick(s,30);assert.ok(target.health<30||target.dead);}
});
test('all Option formations stay bounded, multiply firing, cap at four and reset on retry',()=>{
 for(const [variant]of UPGRADE_CHOICES.option){const s=sim();s.ship.upgrades.option=variant;for(let i=0;i<4;i++)equip(s,5);s.player.x=6;s.player.y=4;tick(s,10);assert.equal(s.power.drones.length,4);assert.ok(s.power.drones.every(d=>Math.abs(d.x)<=6&&Math.abs(d.y)<=4));firePlayer(s);assert.equal(s.shots.length,10);assert.equal(canEquip(s,5),false);const retry=new ShooterSimulation(s.level,s.assets);assert.equal(retry.power.options,0);assert.equal(retry.power.meter,0);}
});
test('front shield, force field, rotating shield and Reduce protect differently',()=>{
 for(const [variant]of UPGRADE_CHOICES.shield){const s=sim();s.ship.upgrades.shield=variant;equip(s,6);s.update(.01);
 if(variant==='reduce'){assert.equal(s.player.visualScale,.4);s.shots.push({enemy:true,x:.5,y:0,z:.1,vz:-24,damage:12});tick(s,1);assert.equal(s.player.health,100);continue;}
 s.damagePlayer(20,'bullet');assert.equal(s.player.health,100);assert.equal(s.power.shield,80);s.invulnerable=0;s.damagePlayer(10,'collision');assert.equal(s.player.health,variant==='shield'?90:100);
 }
 const s=sim();s.ship.upgrades.shield='rotate';equip(s,6);s.shots.push({enemy:true,x:1,y:0,z:4.1,vz:-24,damage:12});tick(s,1);assert.equal(s.shots.length,0);assert.equal(s.power.shield,88);
});
test('special slot resets speed, grants temporary Options/barrier, or performs shield-respecting Mega Crush',()=>{
 const s=sim([{time:0,actorRef:'Obsidian Warden'}]);s.update(.01);const boss=s.entities[0];const health=boss.health;
 equip(s,7);assert.equal(boss.health,health);boss.age=4;equip(s,7);assert.ok(boss.health<health&&weakSpot(boss).phase<=1);
 s.ship.upgrades.special='speedDown';s.power.speed=3;equip(s,7);assert.equal(s.power.speed,0);
 s.ship.upgrades.special='optionBurst';equip(s,7);updatePower(s,.01);assert.equal(s.power.drones.length,4);updatePower(s,13);assert.equal(s.power.drones.length,0);
 s.ship.upgrades.special='fullBarrier';equip(s,7);s.damagePlayer(1000);assert.equal(s.player.health,100);updatePower(s,9);s.invulnerable=0;s.damagePlayer(1000);assert.equal(s.status,'lost');
});
test('compact power meter fits the handheld viewport without covering the playfield center',()=>{
 const s=sim(),rects=[],texts=[],ctx={fillRect(...args){rects.push(args);},fillText(...args){texts.push(args);}};collectCapsule(s);drawPowerMeter(ctx,{x:30,y:118,w:330,h:186},s);assert.equal(rects.length,7);assert.ok(rects.every(([x,y,w,h])=>x>=30&&x+w<=360&&y>=278&&y+h<=304));assert.ok(texts.some(([text])=>text.includes('R/B: Speed')));
});

test('ship loadout and encounter edits undo/redo without item-only effects data',async()=>{
 const {default:ShooterEditor}=await import('../../src/ui/ShooterEditor.js');
 for(const ship of [true,false]){const e=new ShooterEditor({input:{reset(){}}},{ship}),before=structuredClone(e.doodad);await e.change(()=>{if(ship)e.doodad.upgrades.laser='ripple';else e.doodad.events[0].red=true;});const after=structuredClone(e.doodad);e.undo();assert.deepEqual(e.doodad,before);e.redo();assert.deepEqual(e.doodad,after);assert.equal(e.status,'Unsaved changes');}
});
