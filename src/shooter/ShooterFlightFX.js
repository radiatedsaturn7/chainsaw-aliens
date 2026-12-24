import * as THREE from '../vendorBridge/three.js';
import {shipModel} from './ShipGeometry.js';
const anchors=new WeakMap();
// Engine-material islands keep exhaust attached to edited engine geometry too.
export function flightAnchors(ship){
 const model=shipModel(ship);if(anchors.has(model))return anchors.get(model);
 const groups=[];
 for(const face of model.faces){if(!/engine|exhaust|thruster/i.test(model.materials.find(m=>m.id===face.material)?.name||face.material))continue;
  const touched=groups.filter(g=>face.vertices.some(v=>g.has(v))),group=new Set(face.vertices);
  for(const g of touched){for(const v of g)group.add(v);groups.splice(groups.indexOf(g),1);}groups.push(group);
 }
 const engines=groups.map(g=>{const vs=model.vertices.filter(v=>g.has(v.id)).map(v=>v.position);return [(Math.min(...vs.map(v=>v[0]))+Math.max(...vs.map(v=>v[0])))/2,(Math.min(...vs.map(v=>v[1]))+Math.max(...vs.map(v=>v[1])))/2,Math.min(...vs.map(v=>v[2]))];});
 if(!engines.length)for(let i=0;i<ship.engines;i++)engines.push([(i-(ship.engines-1)/2)*.34,0,-ship.hull-.3]);
 const tips=[model.vertices.reduce((a,v)=>v.position[0]<a[0]?v.position:a,[Infinity,0,0]),model.vertices.reduce((a,v)=>v.position[0]>a[0]?v.position:a,[-Infinity,0,0])];
 const result={engines,tips};anchors.set(model,result);return result;
}
export function playerAttachment(player,point){
 const v=new THREE.Vector3(...point).multiplyScalar(player.visualScale||.65).applyEuler(new THREE.Euler(player.pitch||0,player.yaw||0,player.bank||0,'YXZ'));
 return {x:player.x-v.x,y:player.y-v.y,z:v.z};
}
export function updateFlightFX(sim,dt){
 sim.flightFxIn=(sim.flightFxIn||0)-dt;if(sim.flightFxIn>0)return;sim.flightFxIn=.035;
 const {engines,tips}=flightAnchors(sim.ship),add=(type,p,life,size)=>sim.effects.push({...p,type,age:0,life,size,seed:sim.effectSerial++});
 for(const tip of tips)add('contrail',playerAttachment(sim.player,tip),.65,.06);
 const damage=1-sim.player.health/sim.ship.health;
 if(damage>0&&sim.time>=(sim.burnSoundAt||0)){sim.sound('burn');sim.burnSoundAt=sim.time+.45;}
 if(damage>0)for(const engine of engines)add('player-flame',playerAttachment(sim.player,engine),.35+damage*.3,.12+damage*.25);
 if(sim.effects.length>240)sim.effects.splice(0,sim.effects.length-240);
}
export function cameraFlightOffset(sim){
 const p=sim.player,shake=Math.max(0,sim.invulnerable||0)*.1;
 return {x:-(p.vx||0)*.018+Math.sin(sim.time*61)*shake,y:-(p.vy||0)*.012+Math.sin(sim.time*1.7)*.025+Math.cos(sim.time*53)*shake};
}
export function drawFlightExhaust(ctx,sim,project){
 if(!sim.ship||!sim.player)return;
 for(const engine of flightAnchors(sim.ship).engines){
  const length=.65+Math.hypot(sim.player.vx||0,sim.player.vy||0)*.035+Math.sin(sim.time*48)*.08;
  const a=project(playerAttachment(sim.player,engine)),b=project(playerAttachment(sim.player,[engine[0],engine[1],engine[2]-length]));if(!a.visible||!b.visible)continue;
  ctx.lineCap='round';ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.strokeStyle='#39bfff66';ctx.lineWidth=5;ctx.stroke();ctx.strokeStyle='#b9ffff';ctx.lineWidth=1.5;ctx.stroke();
 }
}
