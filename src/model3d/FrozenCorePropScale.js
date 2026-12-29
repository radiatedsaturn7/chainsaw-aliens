// Stock Frozen Core display dimensions. Rob's native standing visual is about
// 85 px (34 px physical bounds x 2.5 visual scale), at approximately 1.9 m.
// Do not derive furniture dimensions from room dimensions or collider height.
export const FROZEN_PROP_PX_PER_M=44;
const dimensions={
 'Office chair':[.65,1.04], 'Desk and terminal':[1.49,1.35],
 'Waiting bench':[1.76,1.0], 'Locker bank':[1.24,1.92],
 'Filing cabinet':[.54,1.21], 'Cargo crate':[1.04,.95],
 'Wooden pallet':[1.16,.21], 'Industrial barrel':[.62,.91],
 'Hospital bed':[1.02,1.02], 'IV stand':[.52,1.86],
 'Medical trolley':[.68,.91], 'Caged wall lamp':[.26,.48],
 'Emergency call box':[.30,.49]
};
const backdrop={
 'Dark Scenery — Office':'Frozen Core — Human-scale office backdrop',
 'Dark Scenery — Loading dock':'Frozen Core — Human-scale loading dock',
 'Dark Scenery — Hospital ward':'Frozen Core — Human-scale hospital backdrop'
};

// Authoring pass only: stable bottom/center, original depth and rotation,
// no changes to story markers, physics, player sprites or existing saved levels.
export function normalizeFrozenCorePropScales(decals){
 for(const d of decals){
  const ref=d.model?.ref;
  if(backdrop[ref]){
   d.name=backdrop[ref];d.model={...d.model,ref:backdrop[ref]};
   continue;
  }
  const dims=ref?.startsWith('Dark Props — ')?dimensions[ref.slice('Dark Props — '.length)]:null;
  if(!dims||d.anchor!=='bottom')continue;
  const center=d.x+d.w/2,bottom=d.y+d.h;
  d.w=d.baseW=Math.round(dims[0]*FROZEN_PROP_PX_PER_M);
  d.h=d.baseH=Math.round(dims[1]*FROZEN_PROP_PX_PER_M);
  d.x=center-d.w/2;d.y=bottom-d.h;
 }
 return decals;
}
