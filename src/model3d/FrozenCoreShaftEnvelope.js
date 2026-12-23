// Native model renderer ordinarily preserves proportions inside its bounds.
// The shaft envelope is architectural infill, so independently span both
// authored axes. Centre anchoring keeps its top AND bottom flush.
export function addShaftEnvelope(level,id,x,w,h,f,depth){
 const n=level.tileSize,ref='Frozen Core — Continuous service shaft';
 level.decals.push({id,name:ref,model:{ref,scale:[Math.max(1,w/h),Math.max(1,h/w),1]},x:x*n,y:(f-h)*n,w:w*n,h:h*n,baseW:w*n,baseH:h*n,depth,rotation:0,anchor:'center',labTheme:true});
}
