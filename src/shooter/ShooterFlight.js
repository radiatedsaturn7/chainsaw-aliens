import {clamp} from './shooterData.js';

export const AIM_DEPTHS=[24,72];
export function aimPoint(player,z){return {x:player.x+(player.aimX||0)*(z-1),y:player.y+(player.aimY||0)*(z-1),z};}

export function updatePlayerFlight(player,input,speed,dt){
  let x=clamp(Number(input.x)||0,-1,1),y=clamp(Number(input.y)||0,-1,1);
  const length=Math.hypot(x,y);if(length>1){x/=length;y/=length;}
  const maximum=speed*3;
  for(const [axis,intent,bound] of [['x',x,6],['y',y,4]]){
    const key=axis==='x'?'vx':'vy',velocity=player[key]||0,target=intent*maximum;
    const response=target*velocity<0 ? .09 : intent ? .12 : .18;
    const blend=1-Math.exp(-dt/response);
    player[key]=velocity+(target-velocity)*blend;
    if(!intent&&Math.abs(player[key])<.015)player[key]=0;
    const next=player[axis]+player[key]*dt;
    player[axis]=clamp(next,-bound,bound);
    if(next!==player[axis])player[key]=0;
  }
  const blend=1-Math.exp(-dt/.1);
  player.aimX=(player.aimX||0)+(player.vx/maximum*.075-(player.aimX||0))*blend;
  player.aimY=(player.aimY||0)+(player.vy/maximum*.06-(player.aimY||0))*blend;
  player.bank=(player.bank||0)+(player.vx/maximum*.9-(player.bank||0))*blend;
  player.yaw=-Math.atan(player.aimX);player.pitch=Math.atan(player.aimY*Math.cos(player.yaw));
}
