import {shotRadiusAtDepth} from './ShotAppearance.js';
import {POWER_SLOTS,POWER_LABELS,upgradeName} from './PowerupCatalog.js';
import {aimPoint} from './ShooterFlight.js';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function createPowerState(){return {meter:0,speed:0,missile:0,mode:'pulse',double:0,laser:0,options:0,shield:0,barrier:0,optionBurst:0,history:[],drones:[],missileCooldown:0,notice:'Collect red capsules · R/B equips',noticeTime:4};}
export function collectCapsule(sim){const u=sim.power;u.meter=u.meter%POWER_SLOTS.length+1;u.notice=`R/B: ${upgradeName(sim.ship.upgrades,POWER_SLOTS[u.meter-1])}`;u.noticeTime=2;sim.sound('capsule');}
export function canEquip(sim,index=sim.power.meter){const u=sim.power,slot=POWER_SLOTS[index-1];return slot==='speed'?u.speed<3:slot==='missile'?u.missile<2:slot==='double'?u.mode!=='double'||u.double<2:slot==='laser'?u.mode!=='laser'||u.laser<2:slot==='option'?u.options<4:slot==='shield'?u.shield<100:slot==='special';}
export function equipPower(sim){const u=sim.power,slot=POWER_SLOTS[u.meter-1];if(!slot)return false;if(!canEquip(sim)){u.notice='MAX — collect another capsule';u.noticeTime=1.5;return false;}
 if(slot==='speed')u.speed++;
 if(slot==='missile')u.missile++;
 if(slot==='double'){u.mode='double';u.double=Math.min(2,u.double+1);}
 if(slot==='laser'){u.mode='laser';u.laser=Math.min(2,u.laser+1);}
 if(slot==='option')u.options++;
 if(slot==='shield')u.shield=100;
 if(slot==='special')switch(sim.ship.upgrades.special){
  case 'speedDown':u.speed=0;break;
  case 'optionBurst':u.optionBurst=12;break;
  case 'fullBarrier':u.barrier=8;break;
  default:sim.flash=.3;sim.sound('bomb');for(const e of sim.entities)if(e.z>0&&(e.actor||e.type==='asteroid'))sim.hit(e,sim.bomb.damage);sim.shots=sim.shots.filter(s=>!s.enemy);
 }
 u.notice=`Equipped: ${upgradeName(sim.ship.upgrades,slot)}`;u.noticeTime=2;u.meter=0;sim.sound('upgrade');return true;
}
export function dropCapsule(sim,e){if(!(e.red??e.actor?.red))return;sim.entities.push({id:`capsule-${e.id}`,type:'powerup',x:clamp(e.x,-4.8,4.8),y:clamp(e.y,-2.8,2.8),z:clamp(e.z,16,70),age:0,health:1});}
export function absorbPowerDamage(sim,amount,source){const u=sim.power;if(u.barrier>0)return 0;if(u.shield<=0)return amount;const type=sim.ship.upgrades.shield;if(type==='reduce')return amount;
 if(type==='shield'&&source!=='bullet')return amount;
 const absorbed=Math.min(amount,u.shield);u.shield-=absorbed;sim.sound('shield');return amount-absorbed;
}
export function updatePower(sim,dt){const u=sim.power,p=sim.player;u.noticeTime=Math.max(0,u.noticeTime-dt);u.barrier=Math.max(0,u.barrier-dt);u.optionBurst=Math.max(0,u.optionBurst-dt);u.missileCooldown-=dt;
 p.visualScale=u.shield>0&&sim.ship.upgrades.shield==='reduce'?.4:.65;
 if(sim.ship.upgrades.shield==='reduce')u.shield=Math.max(0,u.shield-dt*3);
 u.history.unshift({x:p.x,y:p.y});if(u.history.length>80)u.history.length=80;
 const count=u.optionBurst>0?4:u.options,type=sim.ship.upgrades.option;u.drones=[];
 for(let i=0;i<count;i++){let x,y;const a=sim.time*2+i*Math.PI/2;
 if(type==='follow'){const old=u.history[Math.min(u.history.length-1,(i+1)*12)];x=old.x+(i%2?1:-1)*.6;y=old.y;}
 else if(type==='formation'){x=p.x+(i%2?1:-1)*(1+Math.floor(i/2)*.8);y=p.y;}
 else {x=p.x+Math.cos(a)*(type==='rotate'?2:1.3);y=p.y+Math.sin(a)*(type==='rotate'?.7:1.3);}
 u.drones.push({x:clamp(x,-6,6),y:clamp(y,-4,4),z:type==='follow'?-.7-i*.3:0});
 }
}
function shot(sim,origin,{sx=0,sy=0,damage=1,kind='pulse',radius=0,pierce=false,linked=true,speed=sim.laser.speed}={}){
 const p=sim.player;sim.shots.push({x:origin.x,y:origin.y,z:1,vx:((p.aimX||0)+sx)*speed,vy:((p.aimY||0)+sy)*speed,vz:speed,damage:sim.laser.damage*damage,enemy:false,aimLinked:linked,offsetX:origin.x-p.x,offsetY:origin.y-p.y,spreadX:sx,spreadY:sy,kind,radius,pierce,hitTargets:[]});
}
export function firePlayer(sim){const u=sim.power,p=sim.player,loadout=sim.ship.upgrades,origins=[p,...u.drones];let cooldown=sim.laser.cooldown;
 for(const [i,origin] of origins.entries()){const strength=i?.55:1;
 if(u.mode==='double'){
  const type=loadout.double,spread=.055;
  if(type==='double'){
   for(const side of [-1,1])shot(sim,{x:origin.x+side*.5,y:origin.y},{damage:strength*(.75+u.double*.15),kind:'double'});
   if(u.double>=2)for(const side of [-1,1])shot(sim,origin,{sx:side*.045,damage:strength*.5,kind:'double'});
  }else{
   shot(sim,origin,{damage:strength,kind:'double'});
   const dirs=type==='vertical'?[[0,-spread],[0,spread]]:type==='tail'?[[-spread,0],[spread,0],[0,-spread]]:[[-spread,0],[spread,0]];
   for(const [sx,sy]of dirs)shot(sim,origin,{sx,sy,damage:strength*(.7+u.double*.15),kind:'double'});
  }
 }else if(u.mode==='laser'){
  const type=loadout.laser,damage=strength*(1+u.laser*.3);
  if(type==='thin'){for(const offset of u.laser>=2?[-.22,.22]:[0])shot(sim,{x:origin.x+offset,y:origin.y},{kind:'beam',pierce:true,damage:strength*(u.laser>=2?1.3:1.95)});cooldown=Math.max(.06,sim.laser.cooldown*.75);}
  if(type==='ripple')shot(sim,origin,{kind:'ripple',radius:.3,damage});
  if(type==='energy'){shot(sim,origin,{kind:'energy',radius:.65,damage:damage*3});cooldown=Math.max(.32,sim.laser.cooldown*2);}
  if(type==='cyclone')for(const side of [-1,1]){shot(sim,origin,{kind:'cyclone',damage:damage*.7});sim.shots.at(-1).phase=side>0?0:Math.PI;}
 }else for(const side of [-1,1])shot(sim,{x:origin.x+side*.22,y:origin.y},{damage:strength*.6});
 }
 if(u.missile&&u.missileCooldown<=0){const type=loadout.missile,count=type==='twoWay'?2:1;
 for(let i=0;i<count;i++){shot(sim,{x:p.x+(count===2?(i?-.7:.7):0),y:p.y+.2},{kind:'missile',damage:type==='spread'?2:1.5,linked:false,speed:type==='hawk'?160:90});const s=sim.shots.at(-1);s.blast=type==='spread'?3:0;s.homing=true;}
 u.missileCooldown=Math.max(.25,.65-u.missile*.12);
 }
 sim.cooldown=cooldown;sim.muzzleFlash=.065;sim.sound(u.mode==='laser'?({thin:'laser',ripple:'ripple',energy:'plasma',cyclone:'cyclone'}[loadout.laser]||'laser'):u.mode==='double'?'double':'fire',p.x);
}
export function steerPowerShot(sim,s,dt,weakSpot){
 if(s.aimLinked){const a=aimPoint(sim.player,s.z);s.x=a.x+(s.offsetX||0)+(s.spreadX||0)*(s.z-1);s.y=a.y+(s.offsetY||0)+(s.spreadY||0)*(s.z-1);s.vx=(sim.player.aimX+(s.spreadX||0))*s.vz;s.vy=(sim.player.aimY+(s.spreadY||0))*s.vz;}
 if(s.kind==='cyclone'){const a=s.z*.22+(s.phase||0);s.x+=Math.sin(a)*.6;s.y+=Math.cos(a)*.6;s.vx+=Math.cos(a)*.132*s.vz;s.vy-=Math.sin(a)*.132*s.vz;}
 if(s.homing){if(!s.target||s.target.dead||s.target.z<s.z)s.target=sim.entities.filter(e=>e.actor&&!e.dead&&e.z>s.z+2&&(!e.rearEntry||e.entryComplete)).sort((a,b)=>Math.hypot(a.x-s.x,a.y-s.y)-Math.hypot(b.x-s.x,b.y-s.y))[0];
 if(s.target){const target=weakSpot(s.target)||s.target,t=Math.max(.06,(target.z-s.z)/s.vz),blend=1-Math.exp(-dt*10);s.vx+=(clamp((target.x-s.x)/t,-90,90)-s.vx)*blend;s.vy+=(clamp((target.y-s.y)/t,-90,90)-s.vy)*blend;}}
 if(s.kind==='ripple')s.radius=shotRadiusAtDepth(s);
}
export function drawPowerMeter(ctx,b,sim){const u=sim.power,width=Math.min(b.w-16,450),x=b.x+(b.w-width)/2,y=b.y+b.h-16,cell=width/7;ctx.font='9px sans-serif';ctx.textAlign='center';
 POWER_LABELS.forEach((label,i)=>{const selected=u.meter===i+1;ctx.fillStyle=selected?'#df9b36':'#081420a6';ctx.fillRect(x+i*cell,y,cell-2,12);ctx.fillStyle=selected?'#07131a':canEquip(sim,i+1)?'#bdd1d7':'#65767f';ctx.fillText(label,x+i*cell+(cell-2)/2,y+9,cell-4);if((i===2&&u.mode==='double')||(i===3&&u.mode==='laser')){ctx.fillStyle='#6be8ff';ctx.fillRect(x+i*cell,y-2,cell-2,2);}});
 ctx.fillStyle='#cadfe7';ctx.textAlign='left';ctx.fillText(`HP ${Math.ceil(sim.player.health)}${u.shield?' · SH '+Math.ceil(u.shield):''}`,b.x+8,y-5);
 ctx.textAlign='right';ctx.fillStyle='#ffcc76';const text=u.noticeTime>0?u.notice:u.meter?`R/B: ${upgradeName(sim.ship.upgrades,POWER_SLOTS[u.meter-1])}`:u.mode==='pulse'?'Pulse · G fire / R equip':`${upgradeName(sim.ship.upgrades,u.mode)} · Lv ${u[u.mode]}`;ctx.fillText(text,b.x+b.w-8,y-5,Math.max(70,b.w-105));
}
export function drawPowerFlight(ctx,sim,project){
 const u=sim.power;if(!u)return;
 ctx.save();
 for(const d of u.drones){const p=project(d);if(!p.visible)continue;const r=Math.max(2,Math.min(8,p.scale*.18));ctx.fillStyle='#ff982a55';ctx.beginPath();ctx.arc(p.x,p.y,r*1.7,0,Math.PI*2);ctx.fill();ctx.fillStyle='#ffce70';ctx.beginPath();ctx.arc(p.x,p.y,r,0,Math.PI*2);ctx.fill();ctx.fillStyle='#fff4ce';ctx.beginPath();ctx.arc(p.x-r*.2,p.y-r*.2,r*.4,0,Math.PI*2);ctx.fill();}
 if(u.shield>0||u.barrier>0){
  const type=u.barrier>0?'barrier':sim.ship.upgrades.shield;
  if(type==='rotate'){for(let i=0;i<3;i++){const a=sim.time*3+i*Math.PI*2/3,p=project({x:sim.player.x+Math.cos(a)*1.6,y:sim.player.y+Math.sin(a)*1.6,z:4});if(p.visible){ctx.fillStyle='#78bfffaa';ctx.beginPath();ctx.arc(p.x,p.y,Math.max(2,p.scale*.16),0,Math.PI*2);ctx.fill();}}}
  else {const p=project({...sim.player,z:type==='shield'?2:0});if(p.visible){ctx.strokeStyle=type==='barrier'?'#ffe495aa':'#6dcfff66';ctx.lineWidth=1;const r=Math.max(5,p.scale*(type==='reduce'?.55:1.4));ctx.beginPath();ctx.ellipse(p.x,p.y,r,r*.65,sim.player.bank||0,type==='shield'?Math.PI:0,Math.PI*2);ctx.stroke();}}
 }
 for(const s of sim.shots){if(!['ripple','energy','missile','cyclone'].includes(s.kind))continue;const p=project(s);if(!p.visible)continue;
 if(s.kind==='ripple'){ctx.strokeStyle='#8ae5ffb0';ctx.lineWidth=1.4;ctx.beginPath();ctx.arc(p.x,p.y,Math.max(2,p.scale*s.radius),0,Math.PI*2);ctx.stroke();}
 else {ctx.fillStyle=s.kind==='missile'?'#ffc56b':s.kind==='energy'?'#e1b2ff':'#88ffe8';ctx.beginPath();ctx.arc(p.x,p.y,s.kind==='energy'?Math.min(12,Math.max(3,p.scale*.6)):2,0,Math.PI*2);ctx.fill();}
 }
 for(const e of sim.entities){if(e.type!=='powerup')continue;const p=project(e);if(!p.visible)continue;ctx.strokeStyle='#ffd786';ctx.lineWidth=1;const r=Math.max(4,Math.min(12,p.scale*.65));ctx.beginPath();ctx.arc(p.x,p.y,r+Math.sin(sim.time*6),0,Math.PI*2);ctx.stroke();ctx.font='bold 9px sans-serif';ctx.textAlign='center';ctx.fillStyle='#fff0b8';ctx.fillText('P',p.x,p.y+3);}
 ctx.restore();
}
