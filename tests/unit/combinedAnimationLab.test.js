import test from 'node:test';import assert from 'node:assert/strict';
import {createCombatTestLevel,tickCombatTestArena} from '../../src/combat/CombatTestArena.js';
import {CREATURE_CATALOG} from '../../src/creatures/CreatureCatalog.js';
test('combined animation lab contains every requested creature and aligned authored terrain',()=>{
 const l=createCombatTestLevel({harmlessResidual:true});
 assert.deepEqual(l.enemies.filter(e=>e.type.startsWith('creature-prototype:')).map(e=>e.type.split(':')[1]).sort(),Object.keys(CREATURE_CATALOG).sort());
 assert(l.enemies.some(e=>e.type==='friendly-companion'&&e.modelRef==='Cait Winter'));
 assert(l.tiles.every(row=>row.length===l.width));assert.equal(l.tiles.length,l.height);
 for(const s of l.creatureLab.structures)for(const p of s.tiles)assert.equal(l.tiles[p.y][p.x],p.tile);
 for(const p of l.creatureLab.cargo)assert.equal(l.tiles[p.y][p.x],'K');
 for(const p of l.creatureLab.machines)assert(l.elevators.some(e=>e.x===p.x&&e.y===p.y));
 const path=l.creatureLab.ceilingPaths[0];for(const x of [path.minX,path.maxX])assert.equal(l.tiles[13][x/32],'#');
 const duct=l.creatureLab.ductPaths[0];assert.equal(duct.startX,(272.5+48)*32);assert.equal(duct.endX,(280.5+48)*32);
 assert.equal(l.creatureLab.encounters[0].x,l.enemies.find(e=>e.type.endsWith(':residual')).x);
 assert.equal(l.tiles[20][47],'.');assert.equal(l.tiles[20][48],'.');assert.equal(l.combatTest.floorY,21);
});
test('creature bays do not receive the repeating finisher arena health refill or spawns',()=>{
 const data=createCombatTestLevel(),game={world:{data,tileSize:32},player:{x:2000,health:2,maxHealth:5,oilLevel:.2},enemies:[],spawnEnemyByType(){throw Error('Unexpected spawn');}};
 tickCombatTestArena(game,.1);assert.equal(game.player.health,2);assert.equal(game.player.oilLevel,.2);
});
