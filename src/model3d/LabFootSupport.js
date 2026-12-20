import {isRamp,rampSurface} from '../world/RampCollision.js';

const smooth = t => {
 t=Math.max(0,Math.min(1,t));
 return t*t*(3-2*t);
};

// Use the same tile surface as ramp collision. Nearby flat caps/landings
// matter: the character's leading collision sample may already be uphill
// while the back boot is still standing on the previous surface.
export function labFootSupport(world,x,feet,facing=0){
 const size=world?.tileSize;
 if(!Number.isFinite(size)||size<=0||![x,feet].every(Number.isFinite))return null;
 const col=Math.floor(x/size),row=Math.floor(feet/size);
 const inclines=[];
 // Look ahead along the direction of travel, not just at the tile under
 // the collision capsule. Anticipate a climb on the preceding flat and
 // return to the ordinary stride after the crest, rather than retiming
 // either foot at the foot of the ramp.
 const span=facing===1||facing===-1?4:2;
 let uphillLead=0;
 for(let tx=col-span;tx<=col+span;tx++)for(let ty=row-2;ty<=row;ty++){
  const tile=world.getTile(tx,ty);
  if(!isRamp(tile))continue;
  if(Math.abs(tx-col)<=2)inclines.push([tx*size,(tx+1)*size]);
  if(facing!==(tile==='^'?1:-1)||feet<ty*size-.12*size||feet>(ty+1.55)*size)continue;
  const start=(tx+(facing<0?1:0))*size,d=(x-start)*facing/size;
  uphillLead=Math.max(uphillLead,smooth((d+3.2)/2.95)*(1-smooth((d-.64)/1.50)));
 }
 if(!inclines.length&&!uphillLead)return null;
 const byIncline=px=>Math.min(...inclines.map(([left,right])=>Math.max(0,left-px,px-right)));
 const centerBlend=1-smooth((byIncline(x)-size*.55)/(size*.72));
 if(centerBlend===0&&!uphillLead)return null;
 const support=px=>{
  if(centerBlend===0||!Number.isFinite(px))return 0;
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
 support.uphillLead=uphillLead;
 return support;
}
