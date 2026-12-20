import * as THREE from '../vendorBridge/three.js';
import {cameraFlightOffset} from './ShooterFlightFX.js';

const DISTANCE=10, ELEVATION=.18;
// A fixed horizontal flight framing keeps the standard ship about 18% of the
// playfield width. Unlike vertical-FOV framing, wide screens cannot reverse
// horizontal camera follow. The elevated chase view exposes the upper hull.
export function updateShooterCamera(camera,sim,bounds){
  const aspect=Math.max(.1,bounds.w/Math.max(1,bounds.h));
  const halfWidth=6.4,halfHeight=halfWidth/aspect;
  const p=sim.player,sway=cameraFlightOffset(sim);
  const nx=p.x/6*.76,ny=-.24-p.y/4*(p.y<0?.96:.46);
  const sin=Math.sin(ELEVATION),cos=Math.cos(ELEVATION);
  camera.fov=2*Math.atan(halfHeight/DISTANCE)*180/Math.PI;
  camera.aspect=aspect;
  // Offset in camera right/up coordinates so pitch doesn't distort corner reach.
  camera.position.set(-p.x+nx*halfWidth+sway.x,
    -p.y+sin*DISTANCE-ny*halfHeight*cos+sway.y,
    -cos*DISTANCE-ny*halfHeight*sin);
  camera.lookAt(camera.position.x,camera.position.y-sin*45,camera.position.z+cos*45);
  camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
}

export function projectShooterPoint(camera,point,bounds){
  const world=new THREE.Vector3(-point.x,-point.y,point.z);
  const depth=-world.clone().applyMatrix4(camera.matrixWorldInverse).z;
  const p=world.project(camera);
  return {x:bounds.x+(p.x+1)*bounds.w/2,y:bounds.y+(1-p.y)*bounds.h/2,
    scale:bounds.h*camera.projectionMatrix.elements[5]/(2*Math.max(.1,depth)),
    visible:depth>camera.near&&p.z>=-1&&p.z<=1&&Math.abs(p.x)<1.3&&Math.abs(p.y)<1.3};
}
