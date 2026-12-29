// Four asymmetric western chambers complete the Ice Caves footprint.
// Both passages return to the same pre-flame descent, never to the desert.
export const ICE_LENS_SPACES=Object.freeze([
 ['overhang','Ice Lenses — Blue Ice Overhang',[199,85,22,9],[209,93]],
 ['chimney','Ice Lenses — Glacial Chimney',[187,85,11,37],[192,121]],
 ['window','Ice Lenses — Fossil Ice Window',[177,102,9,13],[181,114]],
 ['basin','Ice Lenses — Pressure Ridge Basin',[199,97,22,25],[210,121]]
]);
export function addFrozenCoreIceLenses(level){
 const n=level.tileSize,tiles=level.tiles.map(r=>[...r]);
 const fill=(a,b,c,d,t='.')=>{for(let y=c;y<d;y++)for(let x=a;x<b;x++)tiles[y][x]=t;};
 for(const [,,[x,y,w,h]] of ICE_LENS_SPACES)fill(x,x+w,y,y+h);
 for(const [x,f] of [[221,94],[198,94],[186,115],[198,122],[221,122]])fill(x,x+1,f-4,f,'D');
 for(const y of [88,91,94,97,100,103,106,109,112,115,118])fill(y===94||y===115?187:189,y===94||y===115?198:196,y,y+1,'=');
 // Broad irregular stalactite shoulders and a deep blue pool beneath a
 // bridge. No edit to the old desert's bottom or earlier sea floors.
 for(const [a,b,c,d] of [[199,203,85,88],[203,207,85,86],[216,221,85,89],[177,180,102,105],[184,186,102,105],[199,204,97,102],[204,207,97,99],[215,221,97,103]])fill(a,b,c,d,'#');
 fill(202,209,106,107,'=');fill(208,216,110,111,'=');fill(203,211,114,115,'=');
 fill(205,216,122,124,'~');fill(204,217,120,121,'=');
 tiles[114][181]='S';tiles[121][219]='S';
 const art=(id,ref,x,w,h,f,depth=-135)=>level.decals.push({id:'ice-lens-'+id,name:ref,model:{ref},x:x*n,y:(f-h)*n,w:w*n,h:h*n,baseW:w*n,baseH:h*n,depth,rotation:0,anchor:'bottom',labTheme:true});
 for(const [id,name,rect] of ICE_LENS_SPACES){const [x,y,w,h]=rect;level.regions.push({id:'frozen-ice-lens-'+id,name,rect:[...rect],color:'#476f95'});level.frozenCoreCampaign.rooms.push({id:'ice-cave',section:'ice-lens-'+id,name,biome:'ice-cave',minX:x*n,maxX:(x+w)*n,minY:y*n,maxY:(y+h)*n,floorY:(y+h)*n});}
 art('overhang','Expedition — Subglacial rib arch',199,22,9,94);
 for(const f of [97,110,122])art('chimney-'+f,'Expedition — Layered ice fissure',187,11,13,f,-132);
 art('window','Expedition — Fossil ice lens',177,9,13,115,-125);
 art('basin','Expedition — Tall glacial vault',199,22,25,122,-140);
 art('pressure-ridge','Expedition — Subglacial rib arch',200,18,18,122,-100);
 art('cascade','Expedition — Frozen cascade',205,11,20,122,-105);
 art('window-save','Dark Props — Emergency call box',181,1,1.6,115,-40);
 art('basin-save','Dark Props — Emergency call box',219,1,1.6,122,-40);
 level.enemies.push({type:'husk',x:216,y:121,respawnOnRoomEntry:false});
 return {...level,tiles:tiles.map(r=>r.join(''))};
}
