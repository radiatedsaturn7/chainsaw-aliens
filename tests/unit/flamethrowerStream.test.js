import test from 'node:test';
import assert from 'node:assert/strict';
import Effect,{updatePlayerFlameStream} from '../../src/entities/Effect.js';

test('the attached flame ribbon follows each aim change without leaving duplicate ribbons',()=>{
 const particle=new Effect(20,30,'flamethrower-flame'),effects=[particle];
 const ribbon=updatePlayerFlameStream(effects,10,20,[{x:0,y:0},{x:100,y:0}],1/60);
 for(let frame=0;frame<60;frame++){
  effects.forEach(e=>e.update(1/60));
  const path=[{x:0,y:0},{x:0,y:frame%2?-50:50}];
  assert.equal(updatePlayerFlameStream(effects,10+frame,20,path,1/60),ribbon);
  assert.equal(ribbon.x,10+frame);assert.deepEqual(ribbon.path,path);assert(ribbon.alive);
 }
 assert.equal(effects.filter(e=>e.playerFlameStream).length,1);
 assert.equal(particle.path,undefined,'Free particles are not tethered to the weapon');
 ribbon.update(.11);assert(!ribbon.alive,'Released ribbon expires');
 const restarted=updatePlayerFlameStream(effects,100,200,[{x:0,y:0},{x:-40,y:0}]);
 assert.notEqual(restarted,ribbon);assert(restarted.alive);
});
