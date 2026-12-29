import {shotAppearance} from './ShotAppearance.js';
import {drawFlightExhaust} from './ShooterFlightFX.js';
import {aimPoint} from './ShooterFlight.js';

export function drawShooterEffects(ctx,sim,project){
  ctx.save();
  drawFlightExhaust(ctx,sim,project);
  // Screen-width floors keep fast beams and sparks readable on the handheld screen.
  for(const shot of sim.shots){
    const head=project(shot);if(!head.visible)continue;
    const style=shotAppearance(shot);const travel=Math.min(style.length/Math.abs(shot.vz),Math.max(0,(shot.z-1)/Math.abs(shot.vz))),tail=project({x:shot.x-(shot.vx||0)*travel,y:shot.y-(shot.vy||0)*travel,z:shot.z-shot.vz*travel});
    const x=tail.x,y=tail.y;
    if(style.shape==='ring'){
      ctx.lineWidth=style.pixels+2;ctx.strokeStyle=style.glow;ctx.beginPath();
      for(let i=0;i<=32;i++){const a=i*Math.PI/16,q=project({...shot,x:shot.x+Math.cos(a)*style.width,y:shot.y+Math.sin(a)*style.width});if(i)ctx.lineTo(q.x,q.y);else ctx.moveTo(q.x,q.y);}ctx.stroke();ctx.strokeStyle=style.core;ctx.lineWidth=style.pixels;ctx.stroke();continue;
    }
    if(style.shape==='orb'){
      const r=Math.max(3,Math.min(22,head.scale*style.width));ctx.fillStyle=style.glow;ctx.beginPath();ctx.arc(head.x,head.y,r*1.5,0,Math.PI*2);ctx.fill();ctx.fillStyle=style.core;ctx.beginPath();ctx.arc(head.x,head.y,r*.65,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#70bdff';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(head.x,head.y,r*1.3,r*.5,sim.time*7,0,Math.PI*2);ctx.stroke();continue;
    }
    if(style.shape==='helix'){
      ctx.beginPath();for(let i=0;i<=12;i++){const z=shot.z-i/12*style.length,a=z*.22+(shot.phase||0),aim=aimPoint(sim.player,z),q=project({x:aim.x+(shot.offsetX||0)+Math.sin(a)*.6,y:aim.y+(shot.offsetY||0)+Math.cos(a)*.6,z});if(i)ctx.lineTo(q.x,q.y);else ctx.moveTo(q.x,q.y);}ctx.strokeStyle=style.glow;ctx.lineWidth=5;ctx.stroke();ctx.strokeStyle=style.core;ctx.lineWidth=2;ctx.stroke();continue;
    }

    ctx.lineCap='round';ctx.strokeStyle=style.glow;ctx.lineWidth=style.pixels+3;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(head.x,head.y);ctx.stroke();ctx.strokeStyle=style.core;ctx.lineWidth=style.pixels;ctx.stroke();
    if(style.shape==='bead'||style.shape==='diamond'){const r=Math.max(2,Math.min(7,head.scale*style.width));ctx.fillStyle=style.core;ctx.beginPath();ctx.moveTo(head.x,head.y-r);ctx.lineTo(head.x+r,head.y);ctx.lineTo(head.x,head.y+r);ctx.lineTo(head.x-r,head.y);ctx.closePath();ctx.fill();}
  }
  if(sim.muzzleFlash>0){const p=project(aimPoint(sim.player,1.5));if(p.visible){const r=2+sim.muzzleFlash*25;ctx.globalAlpha=Math.min(1,sim.muzzleFlash/.05);ctx.fillStyle=sim.power.mode==='laser'&&['energy','cyclone'].includes(sim.ship.upgrades.laser)?'#9b88ff44':'#ff9c3844';ctx.beginPath();ctx.arc(p.x,p.y,r*1.3,0,Math.PI*2);ctx.fill();ctx.fillStyle='#e5ffff';ctx.beginPath();ctx.moveTo(p.x-r,p.y);ctx.lineTo(p.x-2,p.y-2);ctx.lineTo(p.x,p.y-r);ctx.lineTo(p.x+2,p.y-2);ctx.lineTo(p.x+r,p.y);ctx.lineTo(p.x+2,p.y+2);ctx.lineTo(p.x,p.y+r);ctx.lineTo(p.x-2,p.y+2);ctx.closePath();ctx.fill();ctx.globalAlpha=1;}}
  for(const fx of sim.effects){
    const p=project(fx);if(!p.visible)continue;const t=fx.age/fx.life,scale=Math.min(36,Math.max(3,p.scale*fx.size));ctx.globalAlpha=1-t;
    if(fx.type==='contrail'||fx.type==='player-flame'){
      const flame=fx.type==='player-flame',tail=project({...fx,z:fx.z-(flame?.9:1.1)});if(!tail.visible)continue;
      ctx.globalAlpha=(1-t)*(1-t)*(flame?.7:.22);ctx.strokeStyle=flame?(t<.3?'#fff3ad':t<.65?'#ff8438':'#635763'):'#b9e7ff';ctx.lineCap='round';ctx.lineWidth=flame?Math.min(8,Math.max(1,p.scale*fx.size)):Math.min(1.5,Math.max(.5,p.scale*fx.size*.35));ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(tail.x,tail.y);ctx.stroke();continue;
    }
    if(fx.type==='smoke'){
      ctx.fillStyle=t<.25?'#ff9a32':'#3b3545';ctx.beginPath();ctx.arc(p.x+Math.sin(fx.seed*2)*t*9,p.y-t*18,scale*(.35+t),0,Math.PI*2);ctx.fill();continue;
    }
    const explosion=fx.type==='explosion',shield=fx.type==='shield',radius=explosion?scale*(.4+t*3):scale*(.3+t);
    ctx.strokeStyle=shield?'#63aaff':explosion?'#ffc26b':'#fff1a6';ctx.lineWidth=shield?2:1.5;
    if(explosion||shield){ctx.beginPath();ctx.arc(p.x,p.y,Math.max(4,radius),0,Math.PI*2);ctx.stroke();}
    if(explosion){ctx.fillStyle=t<.25?'#fff4c4':'#ff763b';ctx.beginPath();ctx.arc(p.x,p.y,Math.max(2,radius*(1-t)*.6),0,Math.PI*2);ctx.fill();}
    for(let i=0;i<(explosion?14:7);i++){const a=i*2.399+fx.seed,spread=radius*(.7+(i%3)*.4),x=p.x+Math.cos(a)*spread,y=p.y+Math.sin(a)*spread+t*t*12;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(a)*(explosion?6:3),y+Math.sin(a)*(explosion?6:3));ctx.stroke();}

  }
  ctx.globalAlpha=1;
  for(const e of sim.entities){if(!e.actor||e.actor.boss||!(e.damageVisible>0))continue;const p=project(e);if(!p.visible)continue;const w=Math.min(32,Math.max(16,p.scale*2)),health=Math.max(0,Math.min(1,e.health/e.actor.health));ctx.fillStyle='#142031';ctx.fillRect(p.x-w/2,p.y-12,w,2);ctx.fillStyle=health<.5?'#ff8c63':'#ffe78b';ctx.fillRect(p.x-w/2,p.y-12,w*health,2);}
  ctx.restore();
}
