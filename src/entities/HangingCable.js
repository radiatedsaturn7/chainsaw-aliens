import EnemyBase from './EnemyBase.js';

// The level placement is the ceiling attachment; x/y track the vulnerable tip.
export default class HangingCable extends EnemyBase {
 constructor(x,y){
  super(x,y+72);this.type='hanging-cable';this.anchorX=x;this.anchorY=y;
  this.length=72;this.width=16;this.height=18;this.health=2;
  this.gravity=false;this.solid=false;this.bodyDamageEnabled=false;
  this.animTime=0;this.cooldown=1.8;this.period=1.8;this.warning=.4;
 }
 update(dt,player,context={}){
  if(this.dead)return;
  const step=Math.max(0,dt);this.animTime+=step;
  const angle=Math.sin(this.animTime*1.35)*.16;
  this.x=this.anchorX+Math.sin(angle)*this.length;
  this.y=this.anchorY+Math.cos(angle)*this.length;
  this.vx=this.vy=0;this.cooldown-=step;
  if(this.cooldown<=0){
   // Emit at most one drop after a long frame, rather than a burst of old shots.
   this.cooldown=this.period;
   context.spawnProjectile?.(this.x,this.y+12,0,190,1,{electric:true});
  }
  this.stagger=Math.max(0,this.stagger-step*.4);
 }
 draw(ctx){
  if(this.dead)return;
  const charge=Math.max(0,1-this.cooldown/this.warning);
  ctx.save();ctx.lineCap='round';
  ctx.fillStyle='#616b78';ctx.fillRect(this.anchorX-9,this.anchorY-3,18,7);
  ctx.beginPath();ctx.moveTo(this.anchorX,this.anchorY);
  ctx.quadraticCurveTo(this.anchorX+(this.x-this.anchorX)*.3,this.anchorY+this.length*.55,this.x,this.y);
  ctx.strokeStyle='#151c29';ctx.lineWidth=7;ctx.stroke();
  ctx.strokeStyle='#657183';ctx.lineWidth=2;ctx.stroke();
  ctx.strokeStyle='#d79755';ctx.lineWidth=2;
  for(const dx of [-4,0,4]){ctx.beginPath();ctx.moveTo(this.x+dx*.5,this.y-2);ctx.lineTo(this.x+dx,this.y+7);ctx.stroke();}
  ctx.fillStyle=this.hurtTimer>0?'#ffffff':'#97eaff';
  ctx.shadowColor='#65d8ff';ctx.shadowBlur=4+charge*16;
  ctx.beginPath();ctx.arc(this.x,this.y+4,2+charge*3,0,Math.PI*2);ctx.fill();
  if(charge>0){ctx.strokeStyle='#d6faff';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(this.x-7,this.y);ctx.lineTo(this.x+2,this.y+5);ctx.lineTo(this.x-3,this.y+9);ctx.lineTo(this.x+6,this.y+12);ctx.stroke();}
  ctx.restore();
 }
}
