import BossBase from './BossBase.js';
import {creatureInspectionModel} from '../creatures/CreatureModels.js';
import {modelAssets} from '../model3d/ModelAssets.js';

const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const TYPES={
 'icebreaker':{model:'excavator',health:22,w:90,h:68,alert:'#ffd185',damageTint:'#8edbfa',clip:'attack-charge'},
 'archivist':{model:'broadcaster',health:26,w:76,h:82,alert:'#adf5f8',damageTint:'#a0c0eb',clip:'attack-sonic-pulse'},
};
export default class FrozenCoreArenaBoss extends BossBase {
 constructor(config,size){
  const t=TYPES[config.id];
  super((config.spawnX+.5)*size,config.floorY*size-t.h/2,{type:'frozen-core-'+config.id,sizeTiles:3,health:t.health,deathDuration:1.2});
  this.encounterId=config.id;this.design=t;this.modelRef='studio-session-creature-frozen-core-robot-'+config.id;this.width=t.w;this.height=t.h;
  this.originY=this.y;this.floor=config.floorY*size;
  this.minX=config.minX*size+this.width/2;this.maxX=config.maxX*size-this.width/2;
  this.x=clamp(this.x,this.minX,this.maxX);
  this.windup=0;this.strikeTime=0;this.recovery=0;this.attackTimer=1;
  this.activeAttack='';this.targetXs=[];this.noLootDrops=true;this.preventGenericExecution=true;
  this.bodyDamageEnabled=false;this.frozenCoreArenaGuard=true;
 }
 update(dt,player,context={}){
  if(this.dead)return;
  this.animTime+=dt;this.updateVulnerability(dt);
  this.y=this.originY;
  this.bodyDamageEnabled=false;
  if(this.windup>0){
   this.windup=Math.max(0,this.windup-dt);
   if(!this.windup) {
    if(this.encounterId==='icebreaker'){
     this.strikeTime=this.phase===2?.75:.62;
    }else{
     this.targetXs.forEach(x=>context.spawnProjectile?.(x,this.floor-112,0,this.phase===2?240:185,1,{electric:true}));
     this.recovery=1.35;
     this.triggerVulnerability(this.recovery);
    }
   }
   return;
  }
  if(this.strikeTime>0){
   this.strikeTime=Math.max(0,this.strikeTime-dt);
   const next=clamp(this.x+this.facing*(this.phase===2?380:290)*dt,this.minX,this.maxX);
   this.x=next;this.bodyDamageEnabled=true;
   if(next<=this.minX||next>=this.maxX||!this.strikeTime){
    this.strikeTime=0;this.bodyDamageEnabled=false;this.recovery=1.4;this.triggerVulnerability(this.recovery);
    if(this.phase>0)for(const d of [-1,1])context.spawnProjectile?.(clamp(this.x+d*20,this.minX,this.maxX),this.floor-14,d*180,0,1);
   }
   return;
  }
  if(this.recovery>0){this.recovery=Math.max(0,this.recovery-dt);if(!this.recovery){this.activeAttack='';this.targetXs=[];this.attackTimer=this.phase===2?.65:1;}return;}
  const dx=player.x-this.x;this.facing=Math.sign(dx)||this.facing;
  this.attackTimer-=dt;
  if(this.attackTimer<=0){
   if(this.encounterId==='icebreaker'){
    // A committed horizontal charge can be jumped. Keep the chosen facing
    // throughout wind-up/charge so dodging at the last moment matters.
    this.activeAttack='charge';this.windup=.85;
   }else{
    // Fix the columns when the tell starts; do not silently track the dodging player.
    this.activeAttack='archive pulse';this.windup=.95;
    const tx=clamp(player.x,this.minX+8,this.maxX-8);
    this.targetXs=this.phase===0?[tx]:this.phase===1?[tx,clamp(tx+this.facing*52,this.minX,this.maxX)]:
      [clamp(tx-58,this.minX,this.maxX),tx,clamp(tx+58,this.minX,this.maxX)];
   }
  }
 }
 getModelSceneVisual(){
  const t=this.design,ref=this.modelRef;
  if(!modelAssets.get(ref))modelAssets.adoptTemporary(ref,creatureInspectionModel(t.model,1));
  const clip=this.dead?'defeat':this.windup||this.strikeTime||this.recovery>.85?t.clip:'idle';
  const time=this.dead?this.deathTime:this.windup?(this.encounterId==='icebreaker'?.85:.95)-this.windup:
   this.strikeTime?.85+(.75-this.strikeTime):this.recovery>0?1.65-this.recovery:this.animTime;
  return {key:this,actor:true,model:{ref,clip,rotation:[0,-.25,0]},time,facing:this.facing,
   x:this.x-this.width/2,y:this.y-this.height/2,w:this.width,h:this.height,depth:0,
   alpha:this.dead?Math.max(0,1-this.deathProgress):1,flash:this.hurtTimer>0,
   tint:this.windup?{color:t.alert,amount:.25+.12*Math.sin(this.animTime*14)}:
    this.vulnerableTimer?{color:t.damageTint,amount:.18}:undefined};
 }
 draw(ctx){
  if(this.dead&&!ctx.levelSceneActors?.has?.(this)){super.draw(ctx);return;}
  if(!this.dead&&!ctx.levelSceneActors?.has?.(this))super.draw(ctx);
  if(this.dead)return;
  // The tell is separate from the geometry: it explains how to avoid the hit
  // even at low render quality or when the 3-D placement is briefly culled.
  ctx.save();
  if(this.windup>0){
   ctx.fillStyle=this.design.alert;ctx.globalAlpha=.5+.25*Math.sin(this.animTime*16);
   if(this.activeAttack==='charge'){
    const start=this.x+this.facing*this.width/2,end=this.facing>0?this.maxX:this.minX;
    ctx.fillRect(Math.min(start,end),this.floor-4,Math.abs(end-start),4);
    ctx.beginPath();ctx.moveTo(this.x,this.y-this.height/2-4);ctx.lineTo(this.x+this.facing*22,this.y-this.height/2-11);ctx.lineTo(this.x,this.y-this.height/2-18);ctx.closePath();ctx.fill();
   }else for(const x of this.targetXs){
    ctx.fillRect(x-2,this.floor-111,4,108);
    ctx.beginPath();ctx.moveTo(x,this.floor-15);ctx.lineTo(x-8,this.floor-29);ctx.lineTo(x+8,this.floor-29);ctx.closePath();ctx.fill();
   }
  }else if(this.recovery>0){ctx.fillStyle=this.design.damageTint;ctx.font='bold 9px monospace';ctx.textAlign='center';ctx.fillText('EXPOSED',this.x,this.y-this.height/2-7);}
  ctx.restore();
 }
}
