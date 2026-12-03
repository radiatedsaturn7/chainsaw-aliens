// Pigment is baked onto the skin UVs at measured lid margins, so it follows
// the same skinning as the eyelids rather than floating on an accessory plane.
export const makeupDefaults = Object.freeze({
  upperThickness: .0014, lowerThickness: .0008, outerExtension: .0025,
  innerCoverage: .65, color: '#211e20', opacity: .94, edgeSoftness: .22,
  shadowIntensity: .32, shadowFalloff: .0045
});
export function validateMakeup(cfg) {
  for (const [key, max] of Object.entries({upperThickness:.005,lowerThickness:.005,outerExtension:.01,innerCoverage:1,opacity:1,edgeSoftness:1,shadowIntensity:1,shadowFalloff:.02})) {
    if (cfg[key] !== undefined && (!Number.isFinite(cfg[key]) || cfg[key] < 0 || cfg[key] > max)) throw Error('Invalid makeup '+key);
  }
  if (cfg.color !== undefined && !/^#[\da-f]{6}$/i.test(cfg.color)) throw Error('Invalid makeup pigment');
  return cfg;
}
const clamp = x => Math.max(0,Math.min(1,x));
const smooth = x => { x=clamp(x); return x*x*(3-2*x); };
export function eyelidPigment(x,y,rows,settings={}) {
  if (!rows?.length) return {liner:0,shadow:0};
  const cfg={...makeupDefaults,...settings},ax=Math.abs(x),first=rows[0],last=rows.at(-1);
  if(ax<first.x || ax>last.x+cfg.outerExtension)return {liner:0,shadow:0};
  let lo=0,hi=rows.length-1;
  while(hi-lo>1){const mid=(lo+hi)>>1;if(rows[mid].x<ax)lo=mid;else hi=mid;}
  const a=rows[lo],b=rows[hi],t=clamp((ax-a.x)/(b.x-a.x||1));
  const extension=Math.max(0,ax-last.x),wing=cfg.outerExtension?1-extension/cfg.outerExtension:1;
  const upper=a.upper[0]*(1-t)+b.upper[0]*t+extension*.22;
  const lower=a.lower[0]*(1-t)+b.lower[0]*t+extension*.22;
  const along=clamp((ax-first.x)/(last.x-first.x));
  const coverage=(cfg.innerCoverage+(1-cfg.innerCoverage)*smooth(along/.18))*smooth(wing);
  const band=(distance,width)=>width>0?smooth((width*wing-distance)/(Math.max(.00008,width*cfg.edgeSoftness))):0;
  const liner=Math.max(band(Math.abs(y-upper),cfg.upperThickness),band(Math.abs(y-lower),cfg.lowerThickness))*coverage*cfg.opacity;
  const distance=Math.min(Math.abs(y-upper),Math.abs(y-lower));
  const shadow=cfg.shadowFalloff>0?Math.exp(-((distance/cfg.shadowFalloff)**2))*coverage*cfg.shadowIntensity:0;
  return {liner,shadow};
}
