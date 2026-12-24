// An optional maintenance annex off the pump mezzanine. The stock room edges
// and return route remain intact; the pressure hatch is a normal D cluster.
export const SACRIFICE_ROOM = Object.freeze({
 id:'pressure-annex', rect:[70,53,19,11], witness:[81,63],
 gate:{x:69,y:60,w:1,h:4},
 // x is the station's world-grid coordinate, y is its floor coordinate.
 station:{x:68.46,floorY:64}, use:{x:67.15,y:63}, release:{x:85,y:63}
});
export function addFrozenCoreSacrificeRoom(level){
 const room=SACRIFICE_ROOM,{tileSize:n}=level,tiles=level.tiles.map(row=>row.split(''));
 const fill=(x,y,w,h,c)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)tiles[j][i]=c;};
 fill(...room.rect,'.');fill(room.gate.x,room.gate.y,room.gate.w,room.gate.h,'D');
 const art=(id,ref,x,w,h,floor,depth)=>{
  level.decals.push({id:'cait-sacrifice-'+id,name:ref,model:{ref},x:x*n,y:(floor-h)*n,w:w*n,h:h*n,baseW:w*n,baseH:h*n,depth,rotation:0,anchor:'bottom',labTheme:true});
 };
 art('annex-wall','Frozen Core — Ribbed switchgear bay',70,19,11,64,-158);
 art('annex-gantry','Frozen Core — Service gantry',72,10,10,64,-119);
 art('manual-hydraulic','Frozen Core — Copper relay stack',66.15,2.25,6.75,64,-61);
 art('pressure-return','Blue Lab — Foreground pipe',70,18,1.1,56,-60);
 art('pressure-aux','Frozen Core — Copper relay stack',78.9,3.5,6.4,64,-70);
 art('release-console','Dark Props — Emergency call box',84.55,1.35,2.05,64,-42);
 art('annex-lamp','Dark Props — Caged wall lamp',74.1,1,1.4,57,-44);
 art('release-lamp','Dark Props — Caged wall lamp',84.6,1,1.4,59,-38);
 level.regions.push({id:'frozen-deepworks-'+room.id,name:'Pressure Relief Annex',rect:[...room.rect],color:'#465a68'});
 level.frozenCoreCampaign.sacrificeGate={gate:{...room.gate},station:{...room.station},use:{...room.use},release:{...room.release},rect:[...room.rect]};
 return {...level,tiles:tiles.map(row=>row.join(''))};
}
