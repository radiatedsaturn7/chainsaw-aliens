// Work in CSS-sized handheld coordinates, not the scaled 960x540 inner view.
// Return null rather than overlap the screen or control deck on short layouts.
export function animationLabPortraitTools(layout, weapons) {
  const {screen,screenOuter}=layout||{};
  if(!screen||!screenOuter||weapons?.length!==2)return null;
  const y=screen.y+screen.h+5, height=Math.min(48,screenOuter.y+screenOuter.h-y-3);
  if(height<44||screen.w<240)return null;
  const gap=6, stopWidth=58, leftWidth=Math.floor((screen.w-stopWidth-gap*2)*.46);
  const rightWidth=screen.w-stopWidth-gap*2-leftWidth;
  const x=screen.x;
  return [
    {id:'weapon',index:0,label:weapons[0].label,available:weapons[0].available,x,y,w:leftWidth,h:height},
    {id:'weapon',index:1,label:weapons[1].label,available:weapons[1].available,x:x+leftWidth+gap,y,w:rightWidth,h:height},
    {id:'stop',label:'Stop',available:true,x:x+screen.w-stopWidth,y,w:stopWidth,h:height}
  ];
}
export function animationLabPortraitToolAt(tools,x,y){
  return tools?.find(b=>b.available&&x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h)??null;
}
export function drawAnimationLabPortraitTools(ctx, tools, activeWeaponIndex, screen, fpsLabel) {
  ctx.save();
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='600 14px system-ui, sans-serif';
  for(const b of tools){
    const active=b.id==='weapon'&&b.index===activeWeaponIndex;
    ctx.fillStyle=active?'#304958':b.id==='stop'?'#4c3934':'#1b2529';
    ctx.strokeStyle=active?'#85c9e8':b.id==='stop'?'#c3927c':'#51646b';
    ctx.globalAlpha=b.available?1:.55;
    ctx.beginPath();
    if(ctx.roundRect)ctx.roundRect(b.x+.5,b.y+.5,b.w-1,b.h-1,7);
    else ctx.rect(b.x+.5,b.y+.5,b.w-1,b.h-1);
    ctx.fill();ctx.stroke();
    ctx.fillStyle='#eaf2f5';ctx.fillText(b.label,b.x+b.w/2,b.y+b.h/2,b.w-8);
  }
  ctx.globalAlpha=1;ctx.textAlign='right';ctx.font='600 11px system-ui, sans-serif';
  ctx.fillStyle='#b9c9be';ctx.fillText(fpsLabel,screen.x+screen.w,screen.y-11);
  ctx.restore();
}
