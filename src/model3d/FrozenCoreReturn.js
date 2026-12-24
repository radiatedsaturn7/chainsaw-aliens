// Native Level Editor tiles and placed stock models. The return shutter is
// a local counterweight, not a new ability or an editor/runtime feature.
export const RETURN_SPACES=Object.freeze([
 ['dispatch','Dispatch Gallery',[646,1,21,23],[656,23],'office-interior',24],
 ['hoist','Boiler Hoist',[667,1,21,54],[679,27],'industrial-lab',24],
 ['condensers','Condenser Walk',[658,45,12,10],[663,54],'industrial-lab',55],
 ['return-control','Return Control',[634,45,24,10],[646,54],'industrial-lab',55],
 ['counterweight','Counterweight Vault',[613,45,21,10],[617,54],'industrial-lab',55],
 ['return-riser','Storm Return Riser',[603,41,10,14],[609,54],'industrial-lab',55]
]);
export function addFrozenCoreReturn(level){
 const {tileSize:n}=level,width=689,height=58;
 const tiles=Array.from({length:height},(_,y)=>[
  ...(level.tiles[y]??'#'.repeat(level.width)),
  ...Array(width-level.width).fill(y===0||y>=24?'#':'.')
 ]);
 const fill=(a,b,c,d,t='#')=>{
  for(let y=c;y<d;y++)for(let x=a;x<b;x++)tiles[y][x]=t;
 };
 const line=(a,b,y,t)=>fill(a,b,y,y+1,t);
 const door=(x,top,floor)=>{fill(x,x+1,top,floor-3);fill(x,x+1,floor-3,floor,'D');};
 fill(width-1,width,0,height);
 door(646,1,24);door(667,1,24);
 line(646,668,16); // low dispatch roof, contrasted with the open hoist volume
 // A short lip keeps the doorway's exit clear in either direction. The
 // staggered stock platforms let the player climb the same open shaft.
 fill(670,688,24,55,'.');
 const hoistGrates=[[680,687,26],[675,682,29],[672,679,32],[676,684,35],[680,687,38],
  [676,683,41],[672,679,44],[676,684,47],[680,687,50],[675,682,53]];
 for(const [a,b,y] of hoistGrates)line(a,b,y,'=');
 // The lower route turns west underneath the Viaduct.
 fill(604,670,45,55,'.');
 for(const x of [670,658,634])door(x,45,55);
 // Approach the new service hatch from the existing Storm Drain, but its
 // return shutter is operated from the far side. Grates preserve the old route.
 fill(604,613,41,45,'.');line(604,613,41,'=');
 for(const [a,b,y] of [[604,610,43],[607,613,45],[604,610,47],[607,613,49],
  [604,610,51],[607,613,53]])line(a,b,y,'=');
 fill(613,614,45,52);fill(613,614,52,55,'U');tiles[54][617]='T';
 tiles[54][641]='S';
 const models={
  brick:'Frozen Core — Soot-brick viaduct portal',vault:'Frozen Core — Ribbed switchgear bay',
  gantry:'Frozen Core — Service gantry',relay:'Frozen Core — Copper relay stack',
  dock:'Dark Scenery — Loading dock',lamp:'Dark Props — Caged wall lamp',
  box:'Dark Props — Emergency call box',pipe:'Blue Lab — Foreground pipe',
  rail:'Frozen Core — Iron signal gantry',cables:'Dark Props — Hanging cables',
  bench:'Dark Props — Waiting bench',wall:'Blue Lab — Wall bay'
 };
 for(const [id,key,x,w,h,f,z] of [
  ['dispatch-back','wall',648,17,8,24,-150],
  ['dispatch-retaining','brick',647,19,17,24,-92],
  ['dispatch-bench','bench',653,4,2.5,24,-38],
  ['hoist-rib','gantry',669,17,29,54,-100],
  ['hoist-overhead','rail',670,16,17,27,-75],
  ['hoist-drive','relay',681,5,13,51,-55],
  ['hoist-cable','cables',674,2.5,16,46,-62],
  ...[29,36,43,50,55].map(f=>['hoist-wall-'+f,'wall',670,17,8.5,f,-145]),
  ...[28,34,40,46,52].map((f,i)=>['hoist-lamp-'+f,'lamp',i%2?683:671,1.1,2.2,f,-58]),
  ...hoistGrates.map(([a,b,y])=>['hoist-support-'+y,'pipe',a,b-a,1.1,y+.65,-14]),
  ['condenser-shell','vault',659,10,9,55,-125],
  ['condenser-drive','relay',661,5.5,8,55,-44],
  ['control-dock','dock',635,22,9.5,55,-165],
  ['control-pipe','pipe',649,3,8.5,54,-50],
  ['control-lamp','lamp',641.5,1.5,2.4,52,-37],
  ['vault-rib','vault',614,19,9.5,55,-138],
  ['vault-switch','box',616.4,1.4,2.6,55,-30],
  ['riser-brick','brick',604,9,13,55,-88],
  ['riser-beacon','lamp',609,1.5,2.4,45,-39]
 ]){
  const ref=models[key];
  level.decals.push({id:'boiler-'+id,name:ref,model:{ref},x:x*n,y:(f-h)*n,w:w*n,h:h*n,
   baseW:w*n,baseH:h*n,depth:z,rotation:0,anchor:'bottom',labTheme:true});
 }
 for(const [id,name,rect] of RETURN_SPACES){
  level.regions.push({id:'frozen-boiler-'+id,name,rect,color:'#4b4943'});
 }
 for(const [id,name,rect,,terrain,floor] of RETURN_SPACES.slice(0,2)){
  level.frozenCoreCampaign.rooms.push({id:terrain,section:'boiler-'+id,name,biome:'urban-infrastructure',minX:rect[0]*n,maxX:(rect[0]+rect[2])*n,
   floorY:floor*n,style:terrain});
 }
 level.enemies.push({type:'husk',x:655,y:22,respawnOnRoomEntry:false},{type:'husk',x:649,y:53,respawnOnRoomEntry:false});
 return {...level,width,height,tiles:tiles.map(row=>row.join(''))};
}
