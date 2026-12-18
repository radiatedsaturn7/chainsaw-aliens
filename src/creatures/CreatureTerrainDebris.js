import {reactToCreatureFloorLoss} from './CreatureTerrainReaction.js';
// Cosmetic fragments reuse the effects lifecycle. They cannot hurt Rob, block
// traversal, or create new destructible terrain. Bounds keep mobile work finite.
export function creatureTerrainDebris(world,tiles,direction=1){
 const size=world.tileSize,selected=tiles.slice(0,8),particles=[];
 for(const [index,tile]of selected.entries())for(let n=0;n<3;n++){
  const seed=(tile.x*73+tile.y*31+n*17+index*11)%101;
  particles.push({x:(tile.x+.2+n*.3)*size,y:(tile.y+.35+(seed%3)*.12)*size,vx:direction*(35+seed)+ (n-1)*55,vy:-70-seed*.8,r:2+seed%4,angle:seed,spin:(n-1)*3,bounces:0,resting:false});
 }
 const effect={type:'creature-terrain-debris',age:0,life:2.4,particles,get alive(){return this.age<this.life;},
  update(dt){
   const time=Math.max(0,Math.min(.25,Number.isFinite(dt)?dt:0));this.age+=time;
   const solid=(x,y,r)=>{for(let tx=Math.floor((x-r)/size);tx<=Math.floor((x+r)/size);tx++)for(let ty=Math.floor((y-r)/size);ty<=Math.floor((y+r)/size);ty++)if(world.isSolid(tx,ty,{}, {ignoreOneWay:true}))return true;return false;};
   for(const p of particles){
    if(p.resting){if(solid(p.x,p.y+2,p.r))continue;p.resting=false;}
    const steps=Math.max(1,Math.ceil((Math.hypot(p.vx,p.vy)+420*time)*time/2)),step=time/steps;
    for(let i=0;i<steps;i++){
     p.vy+=420*step;
     const nx=p.x+p.vx*step;if(solid(nx,p.y,p.r)){p.vx*=-.25;p.spin*=-.3;}else p.x=nx;
     const ny=p.y+p.vy*step;
     if(solid(p.x,ny,p.r)){
      if(p.vy>0){p.bounces++;p.vy=p.bounces<2?-p.vy*.22:0;p.vx*=.45;if(!p.vy){p.resting=true;break;}}
      else p.vy=0;
     }else p.y=ny;
     p.angle+=p.spin*step;
    }
   }
  },
  draw(ctx){
   ctx.save();ctx.globalAlpha*=Math.min(1,(this.life-this.age)/.6);
   for(const p of particles){ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.angle);ctx.fillStyle='#77736a';ctx.beginPath();ctx.moveTo(-p.r,-p.r*.6);ctx.lineTo(p.r*.65,-p.r);ctx.lineTo(p.r,p.r*.5);ctx.lineTo(-p.r*.4,p.r);ctx.closePath();ctx.fill();ctx.strokeStyle='#a09a89';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(-p.r,-p.r*.6);ctx.lineTo(p.r*.65,-p.r);ctx.stroke();ctx.restore();}
   ctx.restore();
  }
 };return effect;
}
export function spawnCreatureTerrainDebris(game,source,tiles){
 if(!tiles.length)return;
 reactToCreatureFloorLoss(game,tiles);
 const centerX=tiles.reduce((sum,t)=>sum+(t.x+.5)*game.world.tileSize,0)/tiles.length;
 const distance=centerX-(game.player?.x??source.x??centerX);
 game.audio?.creatureCue?.(source.creatureId,'terrain-collapse',{pan:Math.max(-1,Math.min(1,distance/450)),gain:.5*Math.max(0,1-Math.abs(distance)/700)});
 const active=game.effects.filter(e=>e.type==='creature-terrain-debris');
 if(active.length>=4){const oldest=active[0];game.effects.splice(game.effects.indexOf(oldest),1);}
 game.effects.push(creatureTerrainDebris(game.world,tiles,source.facing<0?-1:1));
}
