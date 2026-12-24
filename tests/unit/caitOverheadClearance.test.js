import test from 'node:test';import assert from 'node:assert/strict';
import {finisherById} from '../../src/combat/CombatChoreography.js';
import {finisherPathClear} from '../../src/combat/FinisherClearance.js';
import {finisherEligibility} from '../../src/creatures/FinisherEligibility.js';
test('overhead lift rejects a low ceiling and enemies that cannot be lifted',()=>{const clip=finisherById('cait-overhead-split'),enemy={x:60,y:100};const game={player:{x:0,y:100,facing:1},isPlayerPositionClear:()=>true,isEnemyPositionClear:(_,x,y)=>y>=60};assert(!finisherPathClear(game,enemy,clip));game.isEnemyPositionClear=()=>true;assert(finisherPathClear(game,enemy,clip));enemy.combatProfile={anatomy:'humanoid',mass:'human',size:[.65,1.8],physical:true,vulnerable:true,posture:'standing',lift:false,sockets:['chest','pelvis']};assert.equal(finisherEligibility(enemy,clip.id).reason,'cannot-lift');});
