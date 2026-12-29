import {prepareCinematicMenu} from '../cinematics/CinematicScenes.js';
import {modelAssets} from '../model3d/ModelAssets.js';
import {resolveMenuBackground} from './MenuDocument.js';
import {menuElementVisible} from './MenuLayout.js';
import {drawMenuScreen} from './MenuRenderer.js';

const yieldFrame=()=>new Promise(resolve=>setTimeout(resolve,0));
// Returns null without a drawing surface (headless callers); otherwise resolves
// only after first-frame dependencies and exterior car views have been decoded.
export function prepareMenuScreen(resources,document,screen,parameters,{bounds={x:0,y:0,w:960,h:540},isCurrent=()=>true}={}){
  const canvas=globalThis.document?.createElement?.('canvas'),ctx=canvas?.getContext?.('2d');
  if(!ctx?.fillRect||!ctx?.measureText)return null;
  canvas.width=Math.max(1,Math.ceil(bounds.w));canvas.height=Math.max(1,Math.ceil(bounds.h));
  return (async()=>{
    await prepareCinematicMenu(document,screen);
    // Optional save thumbnails load after reveal, without blocking the scene on
    // vehicle files, exterior sheets, or thumbnail rendering.
    const preparationScreen={...screen,elements:screen.elements.filter(e=>!(e.type==='car-preview'&&e.catalogThumbnail))};
    const resolved=resolveMenuBackground(document,screen,parameters);
    const elements=preparationScreen.elements.filter(e=>menuElementVisible(e,screen.elements));
    const refs=new Set([resolved.backgroundArt]);
    for(const e of elements){
      refs.add(e.artRef);refs.add(e.cursorArtRef);
      for(const node of e.nodes||[])for(const key of ['artRef','selectedArtRef','disabledArtRef'])refs.add(node[key]);
      resources.font(e.useDefaultFont?document.defaultFont||e:e);resources.cursor(e);
    }
    const art=ref=>resources.request(`art:${ref}`,()=>resources.prepareArt(ref));
    const visualLoads=[...refs].filter(Boolean).map(art);
    for(const e of elements)if(e.type==='model'&&e.model?.ref)visualLoads.push(modelAssets.prepare(e.model.ref));
    const carRefs=new Set(),liveCarRefs=new Set(),fullArtRefs=new Set();
    const screenCar=ref=>liveCarRefs.has(ref)
      ?resources.car(ref,{prepareExterior:fullArtRefs.has(ref)})
      :resources.stockCar(ref,{prepareExterior:fullArtRefs.has(ref)});
    resources.retainShowroomPage?.([]);
    for(const e of elements){
      if(e.type==='car-showroom'||(e.type==='car-preview'&&e.catalogThumbnail))continue;
      if(!e.type.startsWith('car-')&&!(['property-display','asset-preview'].includes(e.type)&&e.dataSource==='cars'))continue;
      const ref=e.assetRef||parameters[e.binding];
      if(typeof ref==='string'&&ref){
        carRefs.add(ref);
        if(e.property!=='stock'&&e.type!=='car-description')liveCarRefs.add(ref);
        if(e.type==='car-preview'||e.type==='asset-preview')fullArtRefs.add(ref);
      }
    }
    await Promise.all(visualLoads);
    const missing=[...refs].filter(ref=>ref&&resources.errors.has(`art:${ref}`));
    if(missing.length)throw Error(`Artwork unavailable: ${missing.join(', ')}`);
    // Fetch the page together rather than serializing four cars' requests.
    for(const ref of carRefs)screenCar(ref);
    await Promise.all([...resources.pending.values()]);
    for(const ref of carRefs)screenCar(ref);
    await Promise.all([...resources.pending.values()]);
    const preparedRefs=new Set();
    for(const ref of fullArtRefs){
      if(!isCurrent())return;
      const readyCar=screenCar(ref);if(!readyCar)continue;
      for(const artRef of resources.exteriorArtRefs(readyCar)){
        if(!isCurrent())return;
        if(preparedRefs.has(artRef))continue;preparedRefs.add(artRef);
        await (resources.requestExteriorArt ? resources.requestExteriorArt(ref,artRef) : resources.request(`car-art:${artRef}`,()=>resources.prepareCarArt(artRef)));
      }
    }
    // Drawing may discover dependent assets (garage-installed tires, map race
    // descriptions, embedded fonts). Resolve them before revealing the screen.
    const priorErrors=new Set(resources.errors.keys());
    for(let pass=0;isCurrent();pass++){
      ctx.clearRect(0,0,canvas.width,canvas.height);
      drawMenuScreen(ctx,{x:0,y:0,w:bounds.w,h:bounds.h},document,preparationScreen,parameters,{resources,time:0});
      const appearance=[...resources.appearance.fonts.values(),...resources.appearance.images.values()];
      const appearanceError=appearance.find(f=>f.error);if(appearanceError)throw appearanceError.error;
      const pending=[...resources.pending.values(),...appearance.filter(f=>!f.ready).map(f=>f.pending).filter(Boolean)];
      const failed=[...resources.errors].filter(([key])=>!priorErrors.has(key)||refs.has(key.replace(/^art:/,'')));
      if(failed.length)throw Error(failed.map(([,error])=>error).join(', '));
      if(!pending.length)return;
      if(pass>=32)throw Error('Menu resources did not finish preparing');
      await Promise.all(pending);await yieldFrame();
    }
  })().finally(()=>{canvas.width=1;canvas.height=1;});
}
