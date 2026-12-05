// Pigment is baked onto the skin UVs at measured lid margins, so it follows
// the same skinning as the eyelids rather than floating on an accessory plane.
export const makeupDefaults = Object.freeze({
  upperThickness: .0014, lowerThickness: .0008, outerExtension: .0025,
  innerCoverage: .65, color: '#211e20', opacity: .94, edgeSoftness: .22,
  shadowIntensity: .32, shadowFalloff: .0045, angularShadow:0, shadowInnerWidth:.002, shadowOuterWidth:.008, shadowHeight:.008, shadowAngle:.25, lowerShadow:.2, shadowColor:"#2b272a"
});
export function validateMakeup(cfg) {
  for (const [key, max] of Object.entries({upperThickness:.005,lowerThickness:.005,outerExtension:.01,innerCoverage:1,opacity:1,edgeSoftness:1,shadowIntensity:1,shadowFalloff:.02,angularShadow:1,shadowInnerWidth:.01,shadowOuterWidth:.025,shadowHeight:.025,shadowAngle:1,lowerShadow:1})) {
    if (cfg[key] !== undefined && (!Number.isFinite(cfg[key]) || cfg[key] < 0 || cfg[key] > max)) throw Error('Invalid makeup '+key);
  }
  for(const k of ['color','shadowColor'])if (cfg[k] !== undefined && !/^#[\da-f]{6}$/i.test(cfg[k])) throw Error('Invalid makeup pigment');
  return cfg;
}
const clamp = x => Math.max(0,Math.min(1,x));
const smooth = x => { x=clamp(x); return x*x*(3-2*x); };
export function eyelidPigment(x,y,rows,settings={}) {
  if (!rows?.length) return {liner:0,shadow:0};
  const cfg={...makeupDefaults,...settings},ax=Math.abs(x),first=rows[0],last=rows.at(-1);
  if(ax<first.x-cfg.angularShadow*cfg.shadowInnerWidth || ax>last.x+Math.max(cfg.outerExtension,cfg.angularShadow*cfg.shadowOuterWidth))return {liner:0,shadow:0};
  let lo=0,hi=rows.length-1;
  while(hi-lo>1){const mid=(lo+hi)>>1;if(rows[mid].x<ax)lo=mid;else hi=mid;}
  const a=rows[lo],b=rows[hi],t=clamp((ax-a.x)/(b.x-a.x||1));
  const extension=Math.max(0,ax-last.x),wing=cfg.outerExtension?clamp(1-extension/cfg.outerExtension):extension?0:1;
  const upper=a.upper[0]*(1-t)+b.upper[0]*t+extension*.22;
  const lower=a.lower[0]*(1-t)+b.lower[0]*t+extension*.22;
  const along=clamp((ax-first.x)/(last.x-first.x));
  const coverage=(cfg.innerCoverage+(1-cfg.innerCoverage)*smooth(along/.18))*smooth(wing);
  const band=(distance,width)=>width>0?smooth((width*wing-distance)/(Math.max(.00008,width*cfg.edgeSoftness))):0;
  const liner=Math.max(band(Math.abs(y-upper),cfg.upperThickness),band(Math.abs(y-lower),cfg.lowerThickness))*coverage*cfg.opacity;
  const distance=Math.min(Math.abs(y-upper),Math.abs(y-lower));
  let shadow=cfg.shadowFalloff>0?Math.exp(-((distance/cfg.shadowFalloff)**2))*coverage*cfg.shadowIntensity:0;
  if(cfg.angularShadow){
    // Upper-lid trapezoid: narrow medial height, broad outer shoulder and an angled wing.
    // All vertical distances use the measured lid margins, not an orbital ellipse.
    const softness=Math.max(.0003,cfg.shadowFalloff*.55),outer=last.x+cfg.shadowOuterWidth;
    const lateral=smooth((ax-first.x+cfg.shadowInnerWidth)/Math.max(.0003,cfg.shadowInnerWidth+softness))*smooth((outer-ax)/softness);
    const roof=upper+cfg.shadowHeight*(.48+.52*along)+extension*cfg.shadowAngle;
    const upperMask=smooth((roof-y)/softness)*smooth((y-upper+softness)/softness)*lateral;
    const lowerMask=Math.exp(-(((y-lower)/Math.max(.0003,softness*.7))**2))*lateral*cfg.lowerShadow;
    shadow=shadow*(1-cfg.angularShadow)+Math.max(upperMask,lowerMask)*cfg.shadowIntensity*cfg.angularShadow;
  }
  return {liner,shadow};
}
