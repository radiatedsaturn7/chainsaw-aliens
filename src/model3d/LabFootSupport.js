import {isRamp,rampSurface} from '../world/RampCollision.js';

const smooth = t => {
 t=Math.max(0,Math.min(1,t));
 return t*t*(3-2*t);
};

// Use the same tile surface as ramp collision. Nearby flat caps/landings
// matter: the character's leading collision sample may already be uphill
// while the back boot is still standing on the previous surface.
export function labFootSupport(world,x,feet){
 const size=world?.tileSize;
 if(!Number.isFinite(size)||size<=0||![x,feet].every(Number.isFinite))return null;
 const col=Math.floor(x/size),row=Math.floor(feet/size);
 const inclines=[];
 for(let tx=col-2;tx<=col+2;tx++)for(let ty=row-2;ty<=row;ty++){
  if(isRamp(world.getTile(tx,ty)))inclines.push([tx*size,(tx+1)*size]);
 }
 if(!inclines.length)return null;
 const byIncline=px=>Math.min(...inclines.map(([left,right])=>Math.max(0,left-px,px-right)));
 const centerBlend=1-smooth((byIncline(x)-size*.55)/(size*.72));
 if(centerBlend===0)return null;
 return px=>{
  if(!Number.isFinite(px))return 0;
  const tx=Math.floor(px/size),near=1-smooth((byIncline(px)-size*.55)/(size*.72));
  if(near===0)return 0;
  let match=null;
  for(let ty=row-2;ty<=row+1;ty++){
   const tile=world.getTile(tx,ty);
   const height=isRamp(tile)?rampSurface(tile,tx,ty,px,size):
    tile==='#'&&!['#','^','v'].includes(world.getTile(tx,ty-1))?ty*size:null;
   if(height===null||Math.abs(height-feet)>size+1)continue;
   if(match===null||Math.abs(height-feet)<Math.abs(match-feet))match=height;
  }
  return match===null?0:(feet-match)*near*centerBlend;
 };
}
