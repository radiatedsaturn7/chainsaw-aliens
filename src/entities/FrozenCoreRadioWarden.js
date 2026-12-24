import BossBase from './BossBase.js';
import {creatureInspectionModel} from '../creatures/CreatureModels.js';
import {modelAssets} from '../model3d/ModelAssets.js';
const MODEL='studio-session-creature-radio-warden-robot';

// Compact radio-yard security unit. Uses the existing boss health, damage,
// hit-pause, projectile and death handling, on a bounded authored deck.
export default class FrozenCoreRadioWarden extends BossBase {
 constructor(x,y,{minX,maxX}={}){
  super(x,y,{type:'frozen-core-radio-warden',sizeTiles:2,health:14,deathDuration:1.2});
  this.width=54;this.height=48;this.originY=y;this.minX=minX;this.maxX=maxX;
  this.windup=0;this.attackTimer=1;this.noLootDrops=true;this.preventGenericExecution=true;
  this.frozenCoreTowerGuard=true;this.modelRef=MODEL;this.moving=false;this.shotRecovery=0;
 }
 update(dt,player,context={}){
  this.animTime+=dt;this.updateVulnerability(dt);this.y=this.originY;this.moving=false;this.shotRecovery=Math.max(0,this.shotRecovery-dt);
  const dx=player.x-this.x,dy=player.y-this.y;
  const engaged=Math.abs(dx)<350&&Math.abs(dy)<90;
  if(!engaged){this.windup=0;this.attackTimer=1;return;}
  this.facing=Math.sign(dx)||this.facing;
  if(this.windup>0){
   this.windup=Math.max(0,this.windup-dt);
   if(this.windup===0){
    const sx=this.x+this.facing*24,sy=this.y-9,tx=player.x-sx,ty=player.y-sy;
    const length=Math.hypot(tx,ty)||1,speed=this.phase===0?145:180;
    context.spawnProjectile?.(sx,sy,tx/length*speed,ty/length*speed,1);
    this.attackTimer=this.phase===0?1.7:1.35;this.triggerVulnerability(.6);this.shotRecovery=.85;
   }
   return;
  }
  if(Math.abs(dx)>64&&!this.vulnerableTimer){
   const pace=this.phase===0?35:55;
   const next=Math.max(this.minX,Math.min(this.maxX,this.x+this.facing*pace*dt));this.moving=next!==this.x;this.x=next;
  }
  this.attackTimer-=dt;
  if(this.attackTimer<=0&&context.canShoot?.(this,350)!==false)this.windup=.65;
 }
 // Reuse the inspected stock tracked-machine art and authored jaw motion;
 // this is render-only, not the Compactor's component-combat entity.
 getModelSceneVisual(){
  if(!modelAssets.get(MODEL))modelAssets.adoptTemporary(MODEL,creatureInspectionModel('compactor',1));
  const clip=this.dead?'defeat':this.windup||this.shotRecovery?'attack-eject':this.moving?'locomotion':'idle';
  const time=this.dead?this.deathTime:this.windup?(.65-this.windup):this.shotRecovery?1.5-this.shotRecovery:this.animTime;
  return {key:this,actor:true,model:{ref:MODEL,clip,rotation:[0,-.25,0]},time,facing:this.facing,x:this.x-this.width/2,y:this.y-this.height/2,w:this.width,h:this.height,depth:0,alpha:this.dead?Math.max(0,1-this.deathProgress):1,flash:this.hurtTimer>0,tint:this.windup?{color:'#e5aa65',amount:.16+.16*(Math.sin(this.animTime*14)+1)/2}:undefined,componentDamage:{shell:{damage:1-this.healthRatio,failed:false},chamber:{damage:this.phase===2?.55:0,failed:this.dead}}};
 }
 draw(ctx){
  if(ctx.levelSceneActors?.has?.(this)){
   if(this.windup){ctx.save();ctx.translate(this.x,this.y-this.height/2-5);ctx.fillStyle='#ffcb76';ctx.globalAlpha=.6+.4*(Math.sin(this.animTime*14)+1)/2;ctx.beginPath();ctx.moveTo(0,-5);ctx.lineTo(4,2);ctx.lineTo(-4,2);ctx.closePath();ctx.fill();ctx.restore();}
   return;
  }
  const {x,y,flash}=this.getDamageOffset();
  ctx.save();ctx.translate(this.x+x,this.y+y);
  if(this.dead){ctx.globalAlpha=Math.max(0,1-this.deathProgress);ctx.rotate(this.deathProgress*.4);}
  const f=this.facing,pulse=(Math.sin(this.animTime*14)+1)/2;
  const metal=flash?'#e9b4ae':'#53616a',dark='#18252c',trim='#81939c';
  const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
  rect(-26,12,52,12,dark);rect(-24,14,48,8,trim);
  for(let i=-20;i<=20;i+=10){ctx.beginPath();ctx.arc(i,18,4,0,Math.PI*2);ctx.fillStyle=dark;ctx.fill();}
  rect(-22,-13,44,26,metal);rect(-27,-8,54,12,dark);
  rect(-19,-17,38,7,trim);rect(-12,-23,24,8,metal);
  rect(-19,-7,38,11,'#101c21');rect(-10,-5,20,7,this.vulnerableTimer?'#70ddd4':'#a56337');
  rect(f>0?17:-28,-15,11,8,trim);rect(f>0?24:-34,-12,10,3,dark);
  ctx.fillStyle=this.windup?(pulse>.5?'#fff3a4':'#d78a46'):'#ba5242';ctx.beginPath();ctx.arc(f*10,-19,3.5,0,Math.PI*2);ctx.fill();
  ctx.restore();
 }
}
