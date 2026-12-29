export const outerLayerDefaults={enabled:true,tipFade:0,volume:.0007,length:.009,curvature:.001,density:12,width:.012,direction:0,rootColor:'#362127',tipColor:'#684237'};
// Deterministic crown-to-nape locks, layered over the existing fitted foundation.
export function validateOuterLayer(c){
 if(!c)return;if(c.tipFade!==undefined&&(!Number.isFinite(c.tipFade)||c.tipFade<0||c.tipFade>.6))throw Error('Invalid crown tip fade');if(c.crownSweeps!==undefined&&typeof c.crownSweeps!=='boolean')throw Error('Hair crown sweeps must be boolean');if(c.coverageRibbons!==undefined&&typeof c.coverageRibbons!=='boolean')throw Error('Hair ribbon coverage must be boolean');for(const [k,lo,hi] of [['volume',0,.015],['length',0,.05],['curvature',-.02,.02],['density',4,32],['width',.01,.045],['direction',-.5,.5]])if(!Number.isFinite(c[k])||c[k]<lo||c[k]>hi)throw Error('Invalid outer hair '+k);
 if(!Number.isInteger(c.density))throw Error('Outer hair density must be an integer');
 for(const k of ['rootColor','tipColor'])if(!/^#[a-f0-9]{6}$/i.test(c[k]||''))throw Error('Invalid outer hair '+k);
}
export function outerLayerGuides(hair){
 const c=hair.outerLayer;if(!c||c.enabled===false)return [];validateOuterLayer(c);
 const center=hair.volume.shell.center,r=hair.volume.shell.radii;
 return Array.from({length:c.density},(_,i)=>{
  const fraction=i/(c.density-1),a=1.25+fraction*(Math.PI*2-2.5)+c.direction,irregular=Math.sin(i*7.31),sx=Math.sin(a),sz=Math.cos(a),rear=Math.max(0,-sz);
  const root=[center[0]+.014,center[1]+r[1]*(.96+.015*irregular),center[2]+.03*sz];
  const point=(angle,y,scale=1)=>[center[0]+Math.sin(angle)*(r[0]+c.volume)*scale,y,center[2]+Math.cos(angle)*(r[2]+c.volume)*scale];
  const controlPoints=[root,point(a-.12,center[1]+r[1]*.83,.62),point(a,center[1]+r[1]*.28,.99),point(a+.035*irregular,center[1]-.065,1.015),point(a+.07*irregular,1.46-c.length*(.5+.5*rear)+irregular*.005,1.02),point(a+.10*irregular,1.448-c.length*(.5+.5*rear)+irregular*.006,1.02+c.curvature/r[0])];
  return {name:'Outer crown '+(i+1),layer:'secondary',root,rootOrientation:[sx,.6,sz],rootTangent:controlPoints[1].map((v,k)=>v-root[k]),controlPoints,length:.28,width:c.width*(1+.12*irregular),widthProfile:[.12,1,.74,.10],twist:irregular*.15,taper:.45,clump:i,strandDensity:.88,alphaCoverage:1,gravity:0,rootColor:c.rootColor,tipColor:c.tipColor,flyawayVariation:0,rootTaper:.18,surfaceFrame:.55,frameCenter:center,thickness:.00012,surfaceClearance:.0015,volumeOffset:c.volume};
 });
}
