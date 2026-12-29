import test from 'node:test';
import assert from 'node:assert/strict';
import {stepGroundBrake,BRAKE_BEAT_SECONDS,BRAKE_SETTLED_SECONDS} from '../../src/characters/GameplayGroundBrake.js';
function driver(){
 let s={lastLocomotion:null,lastSpeed:0,lastTime:null};
 return (motion,speed,time)=>{
  Object.assign(s,stepGroundBrake(s,motion,speed,time,s.lastTime),{lastLocomotion:motion,lastSpeed:speed,lastTime:time});
  return {...s};
 };
}
for(const fps of [30,60,120]){
 for(const motion of ['walk','run','dragRun']){
  test(`sprint to steady ${motion} returns to gait at ${fps} fps`,()=>{
   const step=driver(),dt=1/fps;step('run',200,0);
   const entry=step(motion,80,dt);assert.equal(entry.braking,true);
   for(let i=2;i<=fps;i++){
    const time=i*dt,frame=step(motion,80,time);
    if(time<dt+BRAKE_BEAT_SECONDS-.0001)assert.equal(frame.braking,true);
    if(time>dt+BRAKE_BEAT_SECONDS+dt+.0001)assert.equal(frame.braking,false);
   }
  });
 }
 test(`continuous deceleration maintains planted brake until idle at ${fps} fps`,()=>{
  const step=driver(),dt=1/fps;step('run',200,0);step('run',180,dt);
  for(let i=2;i<=fps;i++)assert.equal(step('run',180-(i-1)*145/fps,i*dt).braking,true);
  assert.equal(step('idle',0,1+dt).braking,false);
 });
}
test('a long deceleration gets a settled-speed release rather than restarting the brake',()=>{
 const step=driver();step('run',200,0);
 for(let i=1;i<=40;i++)assert.equal(step('run',200-i*3,.02*i).braking,true);
 assert.equal(step('walk',80,.82).braking,true);
 assert.equal(step('walk',80,.82+BRAKE_SETTLED_SECONDS+.001).braking,false);
});
test('an interrupted ground move or renewed acceleration releases immediately',()=>{
 for(const [motion,speed] of [['jump',20],['dash',250],['run',200]]){
  const step=driver();step('run',200,0);step('walk',75,.02);
  assert.equal(step(motion,speed,.04).braking,false);
 }
});
test('same-time rerender does not restart the beat',()=>{
 const step=driver();step('run',200,0);const a=step('walk',75,.02);
 assert.equal(step('walk',75,.02).brakeUntil,a.brakeUntil);
 assert.equal(step('walk',75,.50).braking,false);
});
