// A finite visual/audio sequence. It never queries hurtboxes or applies damage.
export function createRobotBreakdown(owner,onBurst){
 return {owner,onBurst,time:0,next:0,bursts:[],schedule:[0,.24,.57,.92]};
}
export function tickRobotBreakdown(fx,dt){
 fx.time+=Math.max(0,Number.isFinite(dt)?dt:0);
 while(fx.next<fx.schedule.length&&fx.time>=fx.schedule[fx.next]){
  const i=fx.next++,e=fx.owner,width=Math.max(20,e.width||50),height=Math.max(20,e.height||60);
  const offset=[[-.22,-.1],[.21,.16],[-.04,.25],[.14,.32]][i];
  const burst={time:fx.schedule[i],x:e.x+width*offset[0],y:e.y+height*offset[1],radius:Math.max(12,Math.min(34,width*.22))*[.75,1,1.3,.7][i],seed:i};
  fx.bursts.push(burst);fx.onBurst?.(burst,i);
 }
}
// Stable per-burst variation prevents flickering/randomized particles between frames.
const noise=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v);};
function puff(ctx,x,y,r,colors){
 const g=ctx.createRadialGradient(x-r*.22,y-r*.3,r*.05,x,y,r);
 colors.forEach(([at,color])=>g.addColorStop(at,color));ctx.fillStyle=g;
 ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
}
export function drawRobotBreakdown(ctx,fx){
 ctx.save();
 for(const b of fx.bursts){
  const age=fx.time-b.time;if(age<0||age>.85)continue;
  const u=age/.85,seed=b.seed*89+3,r=b.radius;
  // Soot rolls upward and outward after the pressure pulse, with uneven lobes.
  ctx.globalCompositeOperation='source-over';
  for(let j=0;j<8;j++){
   const n=seed+j*7,a=noise(n)*Math.PI*2,d=r*(.1+u*(.6+noise(n+1)));
   const x=b.x+Math.cos(a)*d,y=b.y+Math.sin(a)*d*.55-age*(20+noise(n+2)*25);
   ctx.globalAlpha=Math.min(1,age*15)*(1-u)*.75;
   puff(ctx,x,y,r*(.25+u*.65)*( .7+noise(n+3)*.6),[[0,'#555457'],[.5,'#333439'],[1,'rgba(20,23,28,0)']]);
  }
  // Fast white-hot ignition, followed by distinct curling flame pockets.
  ctx.globalCompositeOperation='lighter';
  if(age<.13){ctx.globalAlpha=(1-age/.13)*.9;puff(ctx,b.x,b.y,r*(1+age*5),[[0,'#fffce3'],[.15,'#ffe39b'],[.45,'rgba(255,128,25,.5)'],[1,'rgba(255,64,8,0)']]);}
  for(let j=0;j<10;j++){
   const n=seed+j*13,t=age-noise(n)*.065,life=.24+noise(n+1)*.2;
   if(t<0||t>life)continue;
   const v=t/life,a=noise(n+2)*Math.PI*2,d=r*(.15+v*(.55+noise(n+3)*.7));
   const x=b.x+Math.cos(a)*d,y=b.y+Math.sin(a)*d*.7-t*24;
   ctx.globalAlpha=(1-v)*.85;
   puff(ctx,x,y,r*(.16+Math.sin(v*Math.PI)*.32),[[0,'#fff2b2'],[.22,'#ffc14b'],[.55,'#ef6420'],[1,'rgba(128,24,5,0)']]);
  }
  // Streak lengths follow velocity; sparks fall and fade independently.
  for(let j=0;j<23;j++){
   const n=seed+j*17,life=.25+noise(n)*.55;if(age>life)continue;
   const a=noise(n+1)*Math.PI*2,speed=65+noise(n+2)*170,vx=Math.cos(a)*speed,vy=Math.sin(a)*speed-25;
   const x=b.x+vx*age,y=b.y+vy*age+100*age*age,tail=.018+noise(n+3)*.025;
   ctx.globalAlpha=(1-age/life)**.7;ctx.strokeStyle=j%3?'#ffc36b':'#fff3cf';ctx.lineWidth=j%4===0?1.7:.8;
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-vx*tail,y-(vy+200*age)*tail);ctx.stroke();
  }
  ctx.globalCompositeOperation='source-over';
  for(let j=0;j<6;j++){
   const n=seed+j*23,a=noise(n)*Math.PI*2,speed=35+noise(n+1)*95;
   const x=b.x+Math.cos(a)*speed*age,y=b.y+Math.sin(a)*speed*age-30*age+130*age*age;
   ctx.save();ctx.translate(x,y);ctx.rotate(noise(n+2)*6+age*(noise(n+3)-.5)*20);ctx.globalAlpha=1-u;
   const size=1.5+noise(n+4)*3;ctx.fillStyle='#42474b';ctx.strokeStyle='#b49a72';ctx.lineWidth=.7;
   ctx.beginPath();ctx.moveTo(-size,-size*.4);ctx.lineTo(size*.5,-size*.7);ctx.lineTo(size,size*.4);ctx.lineTo(-size*.6,size*.6);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
  }
 }
 ctx.restore();
}
