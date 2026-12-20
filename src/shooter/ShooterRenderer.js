import {ShooterEnvironmentRenderer} from './ShooterEnvironmentRenderer.js';
import {isSurfaceEnemy,surfaceRoll} from './SurfaceEnemies.js';
import {drawGunSight} from './ShooterTargeting.js';
import {shotAppearance} from './ShotAppearance.js';
import {drawPowerMeter,drawPowerFlight} from './ShooterPowerups.js';
import {updateShooterCamera,projectShooterPoint} from './ShooterCamera.js';
import {enemyScale} from './EnemyHandling.js';
import {drawShooterEffects} from './ShooterEffectsRenderer.js';
import * as THREE from '../vendorBridge/three.js';
import {buildModelObject,disposeModelObject,updateModelPose,ModelCanvasRenderer} from '../model3d/ModelRender.js';
import {shipModel} from './ShipGeometry.js';
import {weakSpot} from './ShooterSimulation.js';

const preview=new ModelCanvasRenderer();
export function drawShipPreview(ctx,b,ship,{yaw=.7,pitch=.35,zoom=1,time=0}={}){
  const model=shipModel(ship);if(preview.model!==model)preview.frameModel(model);
  try{return preview.draw(ctx,b,model,{yaw,pitch,zoom,time,clip:model.animations[0]?.id,grid:true});}
  catch {ctx.fillStyle='#ffd0ba';ctx.fillText('3D preview requires WebGL',b.x+12,b.y+35);return false;}
}

class ShooterWorld {
  constructor(){this.objects=new Map();this.scenery=[];this.shots=[];this.mounts=[];this.shotMaterials=new Map();}
  ensure(){
    if(this.renderer)return;
    this.renderer=new THREE.WebGLRenderer({alpha:false,antialias:true,preserveDrawingBuffer:true});this.renderer.setPixelRatio(1);
    this.scene=new THREE.Scene();this.camera=new THREE.PerspectiveCamera(58,1,.1,230);
    this.scene.add(new THREE.HemisphereLight(0xbadfff,0x25354b,2.5));const sun=new THREE.DirectionalLight(0xffdab4,2.5);sun.position.set(-20,35,10);this.scene.add(sun);
    this.ring=new THREE.TorusGeometry(1,.06,6,28);this.diamond=new THREE.OctahedronGeometry(1,0);this.box=new THREE.BoxGeometry(1,1,1);this.rock=new THREE.IcosahedronGeometry(1,0);this.ball=new THREE.SphereGeometry(1,10,8);
    this.materials={building:new THREE.MeshStandardMaterial({color:0x557b93,roughness:.8}),rock:new THREE.MeshStandardMaterial({color:0x92614d,flatShading:true}),road:new THREE.MeshStandardMaterial({color:0x263b4b}),ground:new THREE.MeshStandardMaterial({color:0x355e59}),beam:new THREE.MeshBasicMaterial({color:0xa6dfff}),double:new THREE.MeshBasicMaterial({color:0xffda72}),laser:new THREE.MeshBasicMaterial({color:0x71ffe1}),enemy:new THREE.MeshBasicMaterial({color:0xff526f}),bomb:new THREE.MeshStandardMaterial({color:0xffc469,emissive:0x553300}),powerup:new THREE.MeshStandardMaterial({color:0xffac42,emissive:0x994510}),health:new THREE.MeshStandardMaterial({color:0x55ffc2,emissive:0x115533})};
    const ground=new THREE.Mesh(new THREE.PlaneGeometry(320,400),this.materials.ground);ground.rotation.x=-Math.PI/2;ground.position.set(0,-6,90);this.scene.add(ground);this.ground=ground;
    const road=new THREE.Mesh(this.box,this.materials.road);road.scale.set(17,.12,240);road.position.set(0,-5.94,90);this.scene.add(road);this.road=road;
    for(let i=0;i<100;i++){const mesh=new THREE.Mesh(this.box,this.materials.building);mesh.userData={index:i};this.scenery.push(mesh);this.scene.add(mesh);}
    this.cityDetails=[];
    const windows=new THREE.MeshBasicMaterial({color:0x9de8ed});
    for(let i=0;i<100;i++){
      const strip=new THREE.Mesh(this.box,windows);this.scene.add(strip);this.cityDetails.push(strip);
    }
    this.lanes=[];for(let i=0;i<30;i++){const mark=new THREE.Mesh(this.box,windows);mark.scale.set(.14,.03,2);this.scene.add(mark);this.lanes.push(mark);}
    this.player=null;
  }
  reset(sim){this.environment?.dispose();this.environment=sim.assets.environment?new ShooterEnvironmentRenderer(this.scene,sim.assets.environment):null;for(const o of this.objects.values())this.remove(o);this.objects.clear();if(this.player)this.remove(this.player);this.player=this.ship(sim.ship);this.scene.add(this.player);this.sim=sim;}
  remove(o){this.scene.remove(o);if(o.userData.modelDocument)disposeModelObject(o);if(o.userData.marker){this.scene.remove(o.userData.marker);o.userData.marker.material.dispose();}}
  ship(ship){const model=shipModel(ship),root=buildModelObject(model);root.userData.modelDocument=model;root.userData.damageMaterials=[];root.traverse(o=>{if(o.isMesh)for(const material of Array.isArray(o.material)?o.material:[o.material])if(material.emissive&&!root.userData.damageMaterials.some(m=>m.material===material))root.userData.damageMaterials.push({material,base:material.emissive.clone(),baseColor:material.color.clone(),intensity:material.emissiveIntensity});});return root;}
  draw(ctx,b,sim){
    this.ensure();if(this.sim!==sim)this.reset(sim);
    const space=sim.level.world==='space',canyon=sim.level.world==='canyon';
    this.scene.background=new THREE.Color(space?0x05091d:canyon?0x885e66:0x779eaf);this.scene.fog=new THREE.Fog(this.scene.background,65,190);this.ground.visible=!space;this.road.visible=!space&&!canyon;
    for(let i=0;i<this.scenery.length;i++){
      const m=this.scenery[i],side=i%2?1:-1,height=3+(Math.sin(i*73)+1)*8;
      m.geometry=space||canyon?this.rock:this.box;m.material=space||canyon?this.materials.rock:this.materials.building;
      m.position.set(side*(13+(i%5)*8),space?Math.sin(i*23)*22:-6+height/2,180-((i*13.71+sim.distance)%210));
      const strip=this.cityDetails[i];strip.visible=!space&&!canyon;strip.position.set(m.position.x-side*1.76,m.position.y+height*.2,m.position.z);strip.scale.set(.03,.18,3.4);strip.rotation.y=0;
      m.rotation.y=space||canyon?i*.71:0;
      m.scale.set(canyon?13:space?1.8:3.5,canyon?height*1.6:space?1.8:height,canyon?9:4);
    }
    for(let i=0;i<this.lanes.length;i++){const mark=this.lanes[i];mark.visible=!space&&!canyon;mark.position.set(i%2?7.7:-7.7,-5.85,170-((i*7+sim.distance)%200));}
    if(this.environment){this.environment.update(sim.distance);this.road.visible=false;for(const m of [...this.scenery,...this.cityDetails,...this.lanes])m.visible=false;this.ground.visible=sim.assets.environment.type==='race';}
    const visibleShips=[...sim.entities,...sim.wrecks],live=new Set(visibleShips);
    for(const [e,o] of this.objects)if(!live.has(e)){this.remove(o);this.objects.delete(e);}
    for(const e of visibleShips){
      let o=this.objects.get(e);if(!o){o=e.type==='scenery'?this.ship({model:sim.assets.scenery[e.sceneryRef]}):e.actor?this.ship(sim.assets.ships[e.actor.shipRef]):new THREE.Mesh(e.type==='asteroid'?this.rock:this.ball,this.materials[e.type==='asteroid'?'rock':e.type]);this.objects.set(e,o);this.scene.add(o);}
      const scale=e.type==='scenery'?e.scale:e.actor?enemyScale(e.actor):e.type==='asteroid'?1:.55;o.position.set(-e.x,-e.y,e.z);o.scale.setScalar(scale);o.rotation.set(0,e.type==='scenery'?0:e.actor?(e.forward?0:Math.PI):sim.time*.4,e.type==='scenery'?0:e.actor?(e.actor.boss?0:e.bank||0):sim.time*.6);
      if(isSurfaceEnemy(e))o.rotation.set(0,0,surfaceRoll(e));
      if(e.dying)o.rotation.set(e.deathAge*.8,e.deathYaw+e.deathAge*e.spin*.25,(e.bank||0)+e.deathAge*e.spin);
      if(e.actor){const model=o.userData.modelDocument;updateModelPose(o,model,{clip:model.animations[0]?.id,time:e.age});for(const m of o.userData.damageMaterials){m.material.color.copy(m.baseColor);if(e.red&&!e.dying)m.material.color.lerp(new THREE.Color(0xff1535),.85);m.material.emissive.copy(m.base);m.material.emissiveIntensity=m.intensity;if(e.hitFlash>0&&!e.dying){m.material.emissive.setHex(0xffe4b0);m.material.emissiveIntensity=2;}else if(e.dying){m.material.emissive.setHex(0x8c2306);m.material.emissiveIntensity=.7+.3*Math.sin(e.deathAge*35); }else if(isSurfaceEnemy(e)&&e.fire<.6&&e.z>8&&e.z<85){m.material.emissive.setHex(0xff7820);m.material.emissiveIntensity=(.6-e.fire)*1.8;}}}
      const spot=e.dying?null:weakSpot(e);if(o.userData.marker)o.userData.marker.visible=!!spot;if(spot){let marker=o.userData.marker;if(!marker){marker=new THREE.Mesh(this.ball,new THREE.MeshBasicMaterial());this.scene.add(marker);o.userData.marker=marker;}marker.position.set(-spot.x,-spot.y,spot.z);marker.scale.setScalar(spot.radius*(.9+.1*Math.sin(sim.time*14)));marker.material.color.setHex(spot.open?0xff63d5:0x428bff);}
    }
    while(this.mounts.length<(sim.mounts?.length||0)){const group=new THREE.Group();for(let i=0;i<5;i++)group.add(new THREE.Mesh(this.box,this.materials.road));this.mounts.push(group);this.scene.add(group);}
    for(let i=0;i<this.mounts.length;i++){
      const group=this.mounts[i],m=sim.mounts[i];group.visible=!!m;if(!m)continue;
      const mesh=group.children[0],roll=surfaceRoll(m),offset=-.7*m.size-.18;
      mesh.position.set(-m.x-Math.sin(roll)*offset,-m.y+Math.cos(roll)*offset,m.z);mesh.rotation.set(0,0,roll);mesh.scale.set(6,.36,12);
      if(m.surface==='ceiling'){mesh.position.x=0;mesh.scale.x=16;}
      if(m.surface.endsWith('wall')){mesh.position.y=0;mesh.scale.x=12;}
      for(let j=1;j<5;j++){const support=group.children[j];support.visible=m.surface==='ceiling';support.position.set(j%2?8:-8,0,m.z+(j<3?-5:5));support.scale.set(.5,12,.5);}
    }
    while(this.shots.length<sim.shots.length){const o=new THREE.Mesh(this.box,this.materials.laser);this.shots.push(o);this.scene.add(o);}
    for(let i=0;i<this.shots.length;i++){
      const o=this.shots[i],s=sim.shots[i];o.visible=!!s;if(!s)continue;
      const style=shotAppearance(s),length=Math.min(style.length,Math.max(.1,s.z-1)),tail=length/Math.abs(s.vz)/2;
      if(!this.shotMaterials.has(style.color))this.shotMaterials.set(style.color,new THREE.MeshBasicMaterial({color:style.color}));
      o.material=this.shotMaterials.get(style.color);o.geometry=style.shape==='ring'?this.ring:['diamond','bead','helix'].includes(style.shape)?this.diamond:style.shape==='orb'?this.ball:this.box;
      o.position.set(-s.x+(s.vx||0)*tail,-s.y+(s.vy||0)*tail,s.z-s.vz*tail);
      if(style.shape==='ring')o.scale.set(style.width,style.width,1);
      else if(style.shape==='orb')o.scale.setScalar(style.width);
      else o.scale.set(style.width,style.width,length);
      o.rotation.set(Math.atan2(s.vy||0,Math.abs(s.vz)),-Math.atan2(s.vx||0,Math.abs(s.vz)),style.shape==='diamond'?Math.PI/4:0,'YXZ');
    }
    this.player.position.set(-sim.player.x,-sim.player.y,0);this.player.scale.setScalar(sim.player.visualScale||.65);this.player.rotation.set(sim.player.pitch||0,sim.player.yaw||0,sim.player.bank||0,'YXZ');this.player.visible=sim.invulnerable<=0||Math.floor(sim.time*15)%2===1;
    const model=this.player.userData.modelDocument;updateModelPose(this.player,model,{clip:model.animations[0]?.id,time:sim.time});
    updateShooterCamera(this.camera,sim,b);
    const w=Math.max(1,Math.round(b.w)),h=Math.max(1,Math.round(b.h));if(this.renderer.domElement.width!==w||this.renderer.domElement.height!==h)this.renderer.setSize(w,h,false);
    this.renderer.render(this.scene,this.camera);ctx.drawImage(this.renderer.domElement,b.x,b.y,b.w,b.h);
    drawShooterEffects(ctx,sim,p=>this.project(p,b));
    drawPowerFlight(ctx,sim,p=>this.project(p,b));
    drawGunSight(ctx,sim,p=>this.project(p,b));
  }
  project(point,b){return projectShooterPoint(this.camera,point,b);}
}
const world=new ShooterWorld();
export function drawShooter(ctx,b,sim,{showStatus=true}={}){
  ctx.save();ctx.beginPath();ctx.rect(b.x,b.y,b.w,b.h);ctx.clip();
  try{world.draw(ctx,b,sim);}
  catch(error){ctx.fillStyle='#101b30';ctx.fillRect(b.x,b.y,b.w,b.h);ctx.fillStyle='#ffd0ba';ctx.font='14px sans-serif';ctx.fillText('3D playtest requires WebGL',b.x+12,b.y+b.h/2,b.w-24);sim.renderError=error.message;}
  const cx=b.x+b.w/2;
  ctx.textAlign='left';ctx.font='10px sans-serif';ctx.fillStyle='#d4e4e7';
  drawPowerMeter(ctx,b,sim);
  const boss=sim.entities.find(e=>e.actor?.boss),spot=boss&&weakSpot(boss);
  if(boss){const width=Math.min(180,b.w*.4);ctx.fillStyle='#263242';ctx.fillRect(cx-width/2,b.y+7,width,3);ctx.fillStyle='#dc8bc9';ctx.fillRect(cx-width/2,b.y+7,width*Math.max(0,boss.health/boss.actor.health),3);if(spot){ctx.textAlign='center';ctx.fillStyle=spot.open?'#ffd4ef':'#a0c7ff';ctx.fillText(spot.open?'Weak spot open':'Shielded',cx,b.y+22);}}
  if(sim.entities.some(e=>e.actor&&e.z<0)){ctx.textAlign='right';ctx.fillStyle='#e8c98e';ctx.fillText('BEHIND',b.x+b.w-8,b.y+b.h-40);}
  if(sim.flash){ctx.fillStyle=`rgba(148,217,255,${sim.flash})`;ctx.fillRect(b.x,b.y,b.w,b.h);}
  if(showStatus&&(sim.status!=='playing'||sim.paused)){ctx.fillStyle='#050b20bd';ctx.fillRect(b.x,b.y+b.h*.35,b.w,b.h*.25);ctx.textAlign='center';ctx.fillStyle='#edfbff';ctx.font='bold 24px sans-serif';ctx.fillText(sim.paused?'PAUSED':sim.status==='won'?'MISSION COMPLETE':'SHIP LOST',cx,b.y+b.h*.46);}
  ctx.restore();
}
