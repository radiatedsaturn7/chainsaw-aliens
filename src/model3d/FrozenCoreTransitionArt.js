import {addShaftEnvelope} from './FrozenCoreShaftEnvelope.js';
// Native decal polygons only. These fit the existing terrain and do not
// redefine the stock collision, room partitions, gates or metadata.
export function polishFrozenCoreTransitions(level){
 const n=level.tileSize;
 const place=(id,ref,x,w,h,bottom,depth=-35,fit=false)=>{
  level.decals.push({id:'frozen-polish-'+id,name:ref,model:{ref,...(fit?{scale:[Math.max(1,w/h),Math.max(1,h/w),1]}:{})},x:x*n,y:(bottom-h)*n,w:w*n,h:h*n,baseW:w*n,baseH:h*n,depth,rotation:0,anchor:fit?'center':'bottom',labTheme:true});
 };
 // Natural frozen shaft backings. Deliberately overlap the wall depth at
 // the edges; never put collision into the original drop/grate route.
 place('west-glacial-shaft','Frozen Core — Glacial shaft lining',159,16,44,69,-240,true);
 place('east-glacial-shaft','Frozen Core — Glacial shaft lining',209,15,45,69,-240,true);
 // The public upload facility and thermal works are reached by this same
 // shaft: its actual native catwalks should no longer float in empty navy.
 addShaftEnvelope(level,'frozen-polish-boiler-hoist-envelope',667,23,37,58,-240);
 addShaftEnvelope(level,'frozen-polish-geothermal-lift-envelope',667,15,31,84,-240);
 addShaftEnvelope(level,'frozen-polish-exhaust-lift-envelope',678,13,71,125,-240);
 // Architectural floor and door cues, human-scale illuminated signs, ahead
 // of the destination rather than a caption overlay.
 place('west-desert-wayfinding','Frozen Core — Ice descent entrance',159,7,1.15,23.5,-28);
 place('east-desert-wayfinding','Frozen Core — Ice descent entrance',211,7,1.15,22.5,-28);
 // Keep the previous marketing billboard and wayfinding symbol readable,
 // but separate them vertically from the new destination plaque and grates.
 for(const d of level.decals){
  if(d.id==='graveyard-lead-in'){d.x=681*n;d.y=44.8*n;}
  if(d.id==='graveyard-upper-clinic-public-approach'){d.x=684.3*n;d.y=51.2*n;}
 }
 place('eternity-approach','Frozen Core — Eternity clinic entrance',679,8.6,1.3,48.8,-28);
 place('machine-approach','Frozen Core — Machine core entrance',787,8.4,1.2,50.5,-28);
 place('heat-works-approach','Frozen Core — Heat works entrance',660,7,1.2,76.3,-30);
 return level;
}
