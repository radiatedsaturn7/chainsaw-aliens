import test from 'node:test';import assert from 'node:assert/strict';
import {beginCreatureBootKnockback,tickCreatureBootKnockback,planGroundedCreatureBoot} from '../../src/creatures/CreatureBootRuntime.js';
const enemy=()=>({creatureId:'scroller',dead:true,creatureState:{neutralized:true},x:100,y:200});
test('boot knockback decelerates in either direction and persists its final position',()=>{
 for(const direction of [-1,1])for(const fps of [30,60,144]){
  const e=enemy();let saves=0;e.persist=()=>saves++;beginCreatureBootKnockback(e,direction);
  for(let i=0;i<fps*2;i++)tickCreatureBootKnockback(e,1/fps,{creaturePositionClear:(_,x,y)=>y<=200});
  assert(Math.abs((e.x-100)*direction-28)<.21);assert.equal(e.y,200);assert.equal(e.creatureBootKnockback,undefined);assert.equal(saves,1);
 }
});
test('boot knockback samples intervening obstacles and stops without crossing them',()=>{
 const e=enemy();beginCreatureBootKnockback(e,1);tickCreatureBootKnockback(e,.1,{creaturePositionClear:(_,x,y)=>x<105&&y<=200});assert(e.x<105);assert(e.x>104);assert.equal(e.creatureBootKnockback,undefined);
 const ledge=enemy();beginCreatureBootKnockback(ledge,1);tickCreatureBootKnockback(ledge,.1,{creaturePositionClear:(_,x,y)=>y<=200||x>=105});assert(ledge.x<105);assert.equal(ledge.creatureBootKnockback,undefined);
 const unknown=enemy();beginCreatureBootKnockback(unknown,1);tickCreatureBootKnockback(unknown,.1,{});assert.equal(unknown.x,100);assert.equal(unknown.creatureBootKnockback,undefined);
});
test('boot runtime cannot approve an unvalidated production rig',()=>{
 assert.equal(planGroundedCreatureBoot({}, {creatureId:'scroller',inspectionModel:{validatedFinishers:[]}}),null);
 const e=enemy();e.dead=false;beginCreatureBootKnockback(e,1);assert.equal(e.creatureBootKnockback,undefined);
});
