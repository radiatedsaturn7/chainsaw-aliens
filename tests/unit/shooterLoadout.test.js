import test from 'node:test';
import assert from 'node:assert/strict';
import ShooterEditor from '../../src/ui/ShooterEditor.js';
import {ShooterSimulation} from '../../src/shooter/ShooterSimulation.js';
import {normalizeLevel} from '../../src/shooter/shooterData.js';
import {equipPower,firePlayer} from '../../src/shooter/ShooterPowerups.js';
import {shotAppearance} from '../../src/shooter/ShotAppearance.js';
import {PLAYTEST_TYPES} from '../../src/shooter/PowerupCatalog.js';
const sim=()=>new ShooterSimulation(normalizeLevel({events:[{time:0}]}));
test('Double fires two separated forward streams that both damage an aligned target',()=>{
 const s=sim();s.update(.01);const enemy=s.entities[0];enemy.x=enemy.baseX=enemy.y=enemy.baseY=0;enemy.z=25;enemy.aimRemaining=10;enemy.health=100;
 s.power.meter=3;equipPower(s);firePlayer(s);assert.equal(s.shots.length,2);assert.deepEqual(s.shots.map(p=>p.offsetX),[-.5,.5]);assert.ok(s.shots.every(p=>p.kind==='double'&&p.spreadY===0));
 for(let i=0;i<10;i++)s.update(1/60);assert.ok(enemy.health<80);assert.equal(s.power.mode,'double');
});
test('Laser has a visibly longer golden lance, stronger hits and faster cadence than the basic pulse',()=>{
 const s=sim();firePlayer(s);const base=s.shots[0],baseCooldown=s.cooldown;s.shots=[];s.power.meter=4;equipPower(s);firePlayer(s);const beam=s.shots[0];
 assert.equal(beam.kind,'beam');assert.equal(beam.pierce,true);assert.ok(beam.damage>base.damage*1.8);assert.ok(s.cooldown<baseCooldown);assert.ok(shotAppearance(beam).length>shotAppearance(base).length*10);assert.notEqual(shotAppearance(base).core,shotAppearance(beam).core);assert.notEqual(shotAppearance({kind:'double'}).core,shotAppearance(base).core);
});
test('all start types apply to the test snapshot only; retry retains the chosen type',()=>{
 for(let index=0;index<PLAYTEST_TYPES.length;index++){
 const e=new ShooterEditor({input:{reset(){}}});e.sim=sim();e.savedPlaytestUpgrades={...e.sim.ship.upgrades,laser:'energy'};e.preflight=true;const doc=JSON.stringify(e.doodad);e.launchPlaytest(index);
 assert.equal(e.preflight,false);assert.equal(e.sim.ship.upgrades.laser,index?PLAYTEST_TYPES[index].upgrades.laser:'energy');assert.equal(e.sim.power.mode,'pulse');assert.equal(e.sim.power.meter,0);assert.equal(JSON.stringify(e.doodad),doc);
 const chosen=structuredClone(e.sim.ship.upgrades);e.getPauseRows().find(r=>r.id==='retry').onClick();assert.deepEqual(e.sim.ship.upgrades,chosen);
 }
});
test('gamepad preflight freezes the mission, navigates and launches without firing from held confirm',()=>{
 let pad={};const input={getGamepadActions:()=>pad,getGamepadAxes:()=>({}),reset(){}};const e=new ShooterEditor({input,viewport:{width:960,height:540}});e.sim=sim();e.savedPlaytestUpgrades=structuredClone(e.sim.ship.upgrades);e.preflight=true;
 e.update(input,.2);assert.equal(e.sim.time,0);assert.equal(e.sim.nextEvent,0);
 pad={dpadDown:true};e.update(input,.01);assert.equal(e.pauseSelection,1);pad={};e.update(input,.01);pad={gamepadA:true};e.update(input,.01);assert.equal(e.preflight,false);assert.equal(e.sim.ship.upgrades.missile,'missile');
 e.update(input,.1);assert.equal(e.sim.shots.length,0);pad={};e.update(input,.01);pad={gamepadA:true};e.update(input,.01);assert.ok(e.sim.shots.length>0);
});
test('R backs out of type selection without starting a mission',()=>{
 const input={getGamepadActions:()=>({gamepadB:true}),getGamepadAxes:()=>({}),reset(){}};const e=new ShooterEditor({input,viewport:{width:960,height:540}});e.sim=sim();e.preflight=true;e.update(input,.01);assert.equal(e.sim,null);assert.equal(e.preflight,false);
});
test('compact shared type menu keeps all six rows legible and within handheld bounds',async()=>{
 const {drawInGameTextMenu}=await import('../../src/ui/shared/inGameTextMenu.js');const texts=[],ctx={save(){},restore(){},fillRect(){},strokeRect(){},fillText(text,x,y,max){texts.push({text,x,y,max,font:this.font});}};
 const bounds={x:30,y:118,w:330,h:186},menu=drawInGameTextMenu(ctx,{bounds,compact:true,title:'Choose type & launch',rows:[...PLAYTEST_TYPES,{label:'Return to Editor'}],footer:'Double / Thin Laser · Unlock with capsules'});
 assert.equal(menu.scale,1);assert.equal(menu.rowBounds.length,6);assert.ok(texts.every(t=>parseFloat(t.font)>=11));
 for(const [i,row]of menu.rowBounds.entries()){assert.ok(row.x>=bounds.x&&row.x+row.w<=bounds.x+bounds.w);assert.ok(row.y>=bounds.y&&row.y+row.h<bounds.y+bounds.h-14);if(i)assert.ok(row.y>=menu.rowBounds[i-1].y+menu.rowBounds[i-1].h);}
});
