import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../../src/vendorBridge/three.js';
import {updateShooterCamera,projectShooterPoint} from '../../src/shooter/ShooterCamera.js';
import {aimPoint,AIM_DEPTHS} from '../../src/shooter/ShooterFlight.js';

for(const [w,h] of [[1000,700],[390,220],[620,350],[390,844],[1600,600]]){
  test(`closer camera reaches all corners in ${w}x${h} without changing flight bounds`,()=>{
    const camera=new THREE.PerspectiveCamera(58,1,.1,230),b={x:17,y:23,w,h};
    for(const x of [-6,6])for(const y of [-4,4]){
      const sim={player:{x,y},time:0};updateShooterCamera(camera,sim,b);
      const p=projectShooterPoint(camera,{x,y,z:0},b);
      const u=(p.x-b.x)/w,v=(p.y-b.y)/h;
      assert.ok(x<0?u<.13:u>.87);assert.ok(y<0?v<.15:v>.84);
      assert.ok(p.visible&&u>0&&u<1&&v>0&&v<1);assert.ok(camera.position.z< -7&&camera.position.z> -12);
      // Standard ship wing extremes remain on screen at full horizontal travel.
      for(const dx of [-1.17,1.17]){
        const wing=projectShooterPoint(camera,{x:x+dx,y,z:0},b);
        assert.ok(wing.x>=b.x&&wing.x<=b.x+w);
      }
    }
  });
}
test('reticles and laser ray stay collinear after camera pan and viewport resize',()=>{
 const camera=new THREE.PerspectiveCamera(58,1,.1,230),sim={time:2,player:{x:5,y:-3,aimX:.05,aimY:-.03,vx:8,vy:-4}};
 for(const b of [{x:0,y:0,w:1000,h:700},{x:0,y:0,w:390,h:844}]){
  updateShooterCamera(camera,sim,b);
  const [a,c,d]=[...AIM_DEPTHS,48].map(z=>projectShooterPoint(camera,aimPoint(sim.player,z),b));
  assert.ok(Math.abs((c.x-a.x)*(d.y-a.y)-(c.y-a.y)*(d.x-a.x))<1e-6);
  const p=projectShooterPoint(camera,{x:0,y:0,z:0},b),q=projectShooterPoint(camera,{x:0,y:1,z:0},b);
  assert.ok(Math.abs(Math.abs(q.y-p.y)/p.scale-1)<.1);
  assert.equal(projectShooterPoint(camera,{x:0,y:0,z:-11},b).visible,false);
 }
});

test('ship proportions, elevated view and horizontal follow stay consistent across screen shapes',()=>{
 const camera=new THREE.PerspectiveCamera(58,1,.1,230);
 for(const aspect of [4/3,16/9,1000/700,390/844,8/3]){
  const b={x:0,y:0,w:aspect*600,h:600},sim={player:{x:0,y:0},time:0};
  updateShooterCamera(camera,sim,b);
  const left=projectShooterPoint(camera,{x:-1.17,y:0,z:0},b),right=projectShooterPoint(camera,{x:1.17,y:0,z:0},b);
  assert.ok(Math.abs((right.x-left.x)/b.w-.183)<.005);
  const center=projectShooterPoint(camera,{x:0,y:0,z:0},b);
  assert.ok(center.y/b.h>.61&&center.y/b.h<.63);
  assert.ok(camera.position.y>2&&camera.getWorldDirection(new THREE.Vector3()).y<-.17);
  sim.player.x=6;updateShooterCamera(camera,sim,b);
  assert.ok(camera.position.x<0&&camera.position.x> -6,'camera follows rightward world movement without leading or counter-panning');
 }
});
