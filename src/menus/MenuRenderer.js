import {menu3DLayer} from './Menu3DLayer.js';
import {cinematicMenuFrame,recordCinematicMenuFrame} from '../cinematics/CinematicScenes.js';
import {replacesMenuIllustration} from '../cinematics/SceneDirection.js';
import {modelSprites} from '../model3d/ModelSprites.js';
import {campaignCompletionMark,selectedCampaignPreview,drawCampaignRoutePreview} from './CampaignRoutePreview.js';
import {campaignRegionDialogue} from './CampaignRegionDialogue.js';
import {raceRewardQuote} from '../garage/CampaignEconomy.js';
import {loadingFact} from './MenuLoadingScreen.js';
import {campaignWorldOverview} from './CampaignWorldReveal.js';
import {drawWorldMap} from './MenuWorldMapRenderer.js';
import {menuTypedText} from './MenuTypewriter.js';
import {garageDialogueContext,garageDialogueText} from '../garage/GarageDialogue.js';
import {menuControlFilter} from './MenuControlStyle.js';
import {drawMenuWeather} from './MenuWeather.js';
import {menuTextFill,drawMenuText} from './MenuAppearance.js';
import {drawUpgradeGrid} from './MenuUpgradeRenderer.js';
import {drawGarageTuner} from './MenuTuningRenderer.js';
import {drawCodeEntry} from './MenuCodeEntry.js';
import {worldMapNodes,worldMapRaceNodes,worldMapSelection} from './MenuWorldMap.js';
import {showroomPage,garageBrowserRows,garageCardBounds} from './MenuGarageWidgets.js';
import {menuPaintOrder,menuElementVisible} from './MenuLayout.js';
import {menuElementPose,resolveMenuBackground} from './MenuDocument.js';
import {drawCarComponent} from './MenuCarStats.js';
import {MENU_MODEL_STILL_ANGLE,menuModelStillBounds,paintMenuModelStill} from './MenuModelStill.js';

export function menuElementBounds(element,bounds,pose=element,regionalScreen=false){
  const {x,y,w,h}=bounds;
  if(w<h&&(regionalScreen||element.property==='campaign-path')){
    // Portrait presents the illustration as a wide map above the preview.
    // Hit testing and rendering both use these same map bounds.
    const mapTop=h*.105,mapHeight=Math.min(h*.53,w*.81+36),end=mapTop+mapHeight;
    if(element.property==='campaign-path')return {x:x+w*.04,y:y+mapTop,w:w*.92,h:mapHeight};
    if(element.id==='route-name')return {x:x+w*.04,y:y+end+h*.012,w:w*.92,h:h*.075};
    if(element.id==='route-preview')return {x:x+w*.04,y:y+end+h*.09,w:w*.92,h:Math.max(0,h*.94-end-h*.09)};
  }
  return {x:x+pose.x*w,y:y+pose.y*h,w:element.w*w,h:element.h*h};
}
import {paintCarThumbnail,carThumbnailNeedsFallback,carThumbnailHasModelSource} from '../ui/shared/carPreviewThumbnails.js';

export const menuElementInteractive=e=>['garage-tuner','code-entry','world-map','car-showroom','garage-browser','button','choice','slider','toggle','keybind'].includes(e.type);
export const menuHit=(point,b)=>point.x>=b.x&&point.x<=b.x+b.w&&point.y>=b.y&&point.y<=b.y+b.h;
export function drawMenuImage(ctx,image,b,fit='contain'){
  const scale=fit==='cover'?Math.max(b.w/image.width,b.h/image.height):Math.min(b.w/image.width,b.h/image.height);
  const w=fit==='stretch'?b.w:image.width*scale,h=fit==='stretch'?b.h:image.height*scale;
  ctx.drawImage(image,b.x+(b.w-w)/2,b.y+(b.h-h)/2,w,h);
}
const caption=(text,parameters)=>String(text).replace(/\{\{([\w.-]+)\}\}/g,(_,key)=>String(parameters[key]??''));

// Rasterize unchanged buttons once: mobile Canvas filters and stroked custom
// fonts otherwise repeat their compositing work on every animation frame.
const buttonFrames=new WeakMap();
function drawCachedButton(ctx,bounds,document,screen,element,parameters,options){
  if(options.editing||element.type!=='button'||element.parentId||element.keyframes?.length
    ||(element.animation&&element.animation!=='none')||!globalThis.document?.createElement)return false;
  const resources=options.resources;if(!resources)return false;
  const fontSource=element.useDefaultFont?document.defaultFont||element:element;
  const font=resources.font?.(fontSource)||fontSource.fontFamily||'system-ui';
  const art=element.artRef?resources.art?.(element.artRef,Math.floor(options.time*8)):null;
  const cursor=resources.cursor?.(element);
  // Invalidate when async art/cursors/fonts become ready, or selection/labels change.
  const transform=ctx.getTransform?.();
  const density=Math.min(3,Math.max(1,Math.abs(transform?.a||1),Math.abs(transform?.d||1)));
  const b=menuElementBounds(element,bounds),pad=4;
  const key=[element.action?.parameter==='raceRef'?campaignCompletionMark(element.action.value,parameters,resources.garage?.progress):'',bounds.w,bounds.h,density,options.focus===element.id,options.selected===element.id,
    JSON.stringify(Object.fromEntries(Object.entries(element).filter(([k,v])=>!['fontData','cursorData'].includes(k)&&typeof v!=='object'))),
    caption(element.label,parameters),font].join('|');
  let cache=buttonFrames.get(element);
  if(!cache||cache.key!==key||cache.art!==art||cache.cursor!==cursor||cache.fontSource!==fontSource){
    const canvas=globalThis.document.createElement('canvas');
    canvas.width=Math.ceil((b.w+pad*2)*density);canvas.height=Math.ceil((b.h+pad*2)*density);
    if(canvas.width>4096||canvas.height>4096)return false;
    const target=canvas.getContext('2d');if(!target?.scale)return false;
    target.scale(density,density);
    drawMenuScreen(target,{x:pad-element.x*bounds.w,y:pad-element.y*bounds.h,w:bounds.w,h:bounds.h},
      document,{...screen,elements:[element]},parameters,{...options,buttonOnly:true});
    cache={key,art,cursor,fontSource,canvas};buttonFrames.set(element,cache);
  }
  ctx.drawImage(cache.canvas,b.x-pad,b.y-pad,cache.canvas.width/density,cache.canvas.height/density);
  return true;
}

export function drawMenuScreen(ctx,bounds,document,screen,parameters,{time=0,resources,focus=null,selected=null,editing=false,worldMapEditingId=null,videos=null,widgetStates=new Map(),buttonOnly=false,native3D=false}={}){
  if(!buttonOnly)screen=resolveMenuBackground(document,screen,parameters);
  // Authoring does not run MenuPlayer's selection initialization. Resolve the
  // same fallback for the showroom and every bound widget without editing the document.
  const showroomPages=new Map();
  for(const element of screen.elements){
    if(element.type!=='car-showroom'||!element.binding||!menuElementVisible(element,screen.elements))continue;
    const choices=resources?.choices('cars',document,parameters)||[];
    if(choices.length&&!choices.some(choice=>choice.value===parameters[element.binding]))parameters={...parameters,[element.binding]:choices[0].value};
    showroomPages.set(element,{choices,page:showroomPage(choices,parameters[element.binding],element.maxVisible)});
  }
  if(!buttonOnly){
    const nativeEntries=[];
    for(const [element,{page}] of showroomPages){
      const state=widgetStates.get(element.id)||{},elapsed=Math.max(0,time-(state.selectedAt??time));
      for(const entry of page.entries){
        const selected=entry.value===parameters[element.binding];
        const angle=element.angle+(selected&&!editing?elapsed/element.duration*360:0);
        if(editing||carThumbnailNeedsFallback(entry.value,angle,selected))nativeEntries.push(entry);
      }
    }
    for(const element of screen.elements)if(element.type==='car-preview'&&element.catalogThumbnail&&menuElementVisible(element,screen.elements)){
      const name=element.assetRef||parameters[element.binding];
      if(carThumbnailNeedsFallback(name,element.angle))nativeEntries.push({value:name});
    }
    for(const element of screen.elements)if(element.type==='world-map'&&element.mapStyle?.cursor==='car'&&menuElementVisible(element,screen.elements)){
      const name=parameters.carRef||resources?.game?.menuProgress?.selectedGameCar;
      const angle=widgetStates.get(`map-car:${element.id}`)?.angle??135;
      if(name&&carThumbnailNeedsFallback(name,angle,true))nativeEntries.push({value:name});
    }
    resources?.retainShowroomPage?.(nativeEntries);
  }
  const dialogueElement=screen.elements.find(e=>e.type==='garage-dialogue');
  const regionDialogue=screen.elements.find(e=>e.property==='region-dialogue');
  const cinematicDialogue=dialogueElement?{speaker:'cait',text:widgetStates.get(dialogueElement.id)?.text??garageDialogueText(garageDialogueContext(screen,resources,parameters,widgetStates,focus||selected))}:regionDialogue?{speaker:'rob',text:campaignRegionDialogue(regionDialogue.assetRef||parameters[regionDialogue.binding])}:null;
  const cinematicStarted=globalThis.performance?.now?.()??Date.now();
  const cinematicFrame=!buttonOnly?cinematicMenuFrame(document,screen,time,bounds.w,bounds.h,cinematicDialogue,{adaptive:native3D,density:native3D?Math.max(Math.abs(ctx.getTransform?.().a||1),Math.abs(ctx.getTransform?.().d||1)):1}):null;
  ctx.save();ctx.beginPath();ctx.rect(bounds.x,bounds.y,bounds.w,bounds.h);ctx.clip();
  const direct3D=!!(cinematicFrame&&native3D&&menu3DLayer.present(cinematicFrame,ctx,bounds,resources?.game?.displayMode));
  if(!buttonOnly){if(!direct3D){ctx.fillStyle=screen.background;ctx.fillRect(bounds.x,bounds.y,bounds.w,bounds.h);}
  const background=cinematicFrame||resources?.art(screen.backgroundArt,Math.floor(time*8));if(background&&!direct3D){ctx.save();if(cinematicFrame)ctx.imageSmoothingEnabled=true;ctx.drawImage(background,bounds.x,bounds.y,bounds.w,bounds.h);ctx.restore();}
  if(cinematicFrame&&native3D)recordCinematicMenuFrame((globalThis.performance?.now?.()??Date.now())-cinematicStarted,cinematicStarted);
  if(cinematicFrame){ctx.fillStyle='rgba(5,10,16,.12)';ctx.fillRect(bounds.x,bounds.y,bounds.w,bounds.h);}
  if(['snow','rain'].includes(screen.effect)&&!(cinematicFrame&&screen.id==='splash'&&document.name==='Game Menu'))drawMenuWeather(ctx,bounds,document,screen,time);
  else if(screen.effect==='stars'){
    ctx.save();ctx.fillStyle=screen.effect==='stars'?'#ffffff':'#91bedb';ctx.strokeStyle='#91bedb';ctx.globalAlpha=0.5;
    for(let i=0;i<65;i++){const x=bounds.x+((i*0.61803398875)%1)*bounds.w,y=bounds.y+((i*0.381966+time*(screen.effect==='rain'?0.5:0.04))%1)*bounds.h;
      if(screen.effect==='rain'){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-4,y+12);ctx.stroke()}else ctx.fillRect(x,y,screen.effect==='snow'?3:2,screen.effect==='snow'?3:2);
    }ctx.restore();
  }
  }
  const regionalScreen=screen.elements.some(e=>e.property==='campaign-path');
  for(const element of menuPaintOrder(screen.elements)){
    if(cinematicFrame&&replacesMenuIllustration(element))continue;
    if(!menuElementVisible(element,screen.elements))continue;const pose=editing?{x:element.x,y:element.y,opacity:1,scale:1,rotation:0}:menuElementPose(element,time),b=menuElementBounds(element,bounds,pose,regionalScreen);
    if(!buttonOnly&&drawCachedButton(ctx,bounds,document,screen,element,parameters,{time,resources,focus,selected,editing,worldMapEditingId,videos,widgetStates}))continue;
    const drawText=(text,...args)=>drawMenuText(ctx,element,['text','button','choice','toggle','keybind','property-display'].includes(element.type)?menuTypedText(element,text,time,editing):text,...args);
    ctx.save();ctx.translate(b.x+b.w/2,b.y+b.h/2);ctx.rotate(pose.rotation*Math.PI/180);ctx.scale(pose.scale,pose.scale);ctx.translate(-b.x-b.w/2,-b.y-b.h/2);ctx.globalAlpha=pose.opacity;
    const worldCar=element.type==='world-map'&&element.property!=='campaign-path'&&element.mapStyle?.cursor==='car';
    const clipBounds=worldCar?bounds:b;
    ctx.beginPath();ctx.rect(clipBounds.x,clipBounds.y,clipBounds.w,clipBounds.h);ctx.clip();
    const interactive=menuElementInteractive(element);
    if(interactive&&(element.disabled||['button','choice','slider','toggle','keybind'].includes(element.type)))ctx.filter=menuControlFilter(editing||element.id===focus,!element.disabled);
    if(interactive&&element.type!=='world-map'&&!element.transparentBackground){ctx.fillStyle=element.background;ctx.fillRect(b.x,b.y,b.w,b.h);}
    if(element.type==='button'&&element.artRef){const image=resources?.art(element.artRef,Math.floor(time*8));if(image)drawMenuImage(ctx,image,b,element.imageFit);}
    const fontSource=element.useDefaultFont?document.defaultFont||element:element;
    const fontFamily=resources?.font?.(fontSource)||fontSource.fontFamily||'system-ui';
    let cursorLabelWidth=null;
    ctx.fillStyle=element.color;ctx.font=`${Math.max(10,element.fontSize*Math.min(bounds.w/720,bounds.h/900))}px ${fontFamily}`;ctx.textAlign='center';ctx.textBaseline='middle';
    let label=caption(element.label,parameters),value=parameters[element.binding];
    const textSize=Math.max(10,element.fontSize*Math.min(bounds.w/720,bounds.h/900));
    ctx.fillStyle=menuTextFill(ctx,element,b,label,textSize);
    if(element.type==='progress-bar'){
      const progress=Math.max(0,Math.min(1,Number(value??(editing?.5:0))||0));
      const inset=Math.min(element.strokeWidth/2,b.w/2,b.h/2);
      ctx.fillStyle=element.background;ctx.fillRect(b.x,b.y,b.w,b.h);
      ctx.fillStyle=element.fill;ctx.fillRect(b.x+inset,b.y+inset,Math.max(0,b.w-2*inset)*progress,Math.max(0,b.h-2*inset));
      if(element.strokeWidth){ctx.strokeStyle=element.stroke;ctx.lineWidth=element.strokeWidth;ctx.strokeRect(b.x+inset,b.y+inset,b.w-2*inset,b.h-2*inset);}
    }
    else if(element.type==='random-fact')drawCarDescription(ctx,b,loadingFact(element,parameters.loadingFactSeed,editing),fontFamily,element,{time,editing});
    else if(element.type==='shape'){
      ctx.beginPath();const inset=element.strokeWidth/2,x=b.x+inset,y=b.y+inset,w=Math.max(0,b.w-2*inset),h=Math.max(0,b.h-2*inset);
      if(element.shape==='ellipse')ctx.ellipse(x+w/2,y+h/2,w/2,h/2,0,0,Math.PI*2);
      else if(element.shape==='triangle'){ctx.moveTo(x+w/2,y);ctx.lineTo(x+w,y+h);ctx.lineTo(x,y+h);ctx.closePath();}
      else ctx.rect(x,y,w,h);
      ctx.fillStyle=element.fill;ctx.fill();if(element.strokeWidth){ctx.strokeStyle=element.stroke;ctx.lineWidth=element.strokeWidth;ctx.stroke();}
    }
    else if(element.type==='container'){if(editing){ctx.strokeStyle='#7496a8';ctx.lineWidth=1;ctx.setLineDash?.([5,4]);ctx.strokeRect(b.x,b.y,b.w,b.h);ctx.setLineDash?.([]);drawText(element.label,b.x+b.w/2,b.y+12,b.w-12);}}
    else if(element.type==='model'){const image=modelSprites.image(element.model,time,{width:b.w,height:b.h});if(image)drawMenuImage(ctx,image,b,'contain');else drawText(element.model?.ref||'Choose a 3D model',b.x+b.w/2,b.y+b.h/2,b.w-12);}
    else if(element.type==='image'){const image=resources?.art(element.artRef,Math.floor(time*8));if(image)drawMenuImage(ctx,image,b,element.imageFit);else drawText(element.artRef||'Choose artwork',b.x+b.w/2,b.y+b.h/2,b.w-12);}
    else if(element.type==='video'){const video=videos?.get(element.id);if(video?.readyState>=2)ctx.drawImage(video,b.x,b.y,b.w,b.h);else drawText(editing?'Video: '+(element.videoUrl||'Choose source'):'Loading video…',b.x+b.w/2,b.y+b.h/2,b.w-12);}
    else if(element.type==='property-display'){const property=resources?.property(element,parameters);const shown=property==null?'—':typeof property==='number'?property.toFixed(element.decimals):typeof property==='object'?JSON.stringify(property):String(property);drawText(`${label}${label?': ':''}${shown}${element.suffix}`,b.x+b.w/2,b.y+b.h/2,Math.max(1,b.w-12));}
    else if(element.type==='asset-preview'){const image=resources?.assetArt(element,parameters,time);if(image)drawMenuImage(ctx,image,b,element.imageFit);else drawText('Choose an actor / item image',b.x+b.w/2,b.y+b.h/2,Math.max(1,b.w-12));}
    else if(element.type==='car-showroom'){
      const choices=showroomPages.get(element)?.choices??resources?.choices('cars',document,parameters)??[];
      const page=showroomPages.get(element)?.page??showroomPage(choices,value,element.maxVisible),state=widgetStates.get(element.id)||{};
      if(!choices.length)drawText('Save a car in the Car Editor to begin',b.x+b.w/2,b.y+b.h/2,b.w-16);
      for(const [i,entry] of page.entries.entries()){
        const selected=entry.value===(value||choices[0]?.value),card=garageCardBounds(b,page.entries.length,i);
        const elapsed=Math.max(0,time-(state.selectedAt??time));
        const blend=editing?1:1-Math.exp(-elapsed*3/(element.selectedZoomDuration??.18));
        const scale=selected?1+(element.selectedScale-1)*blend:1;
        ctx.save();ctx.globalAlpha*=selected?1:element.inactiveOpacity;
        ctx.fillStyle='#34434a';ctx.beginPath();ctx.ellipse(card.x+card.w/2,card.y+card.h*.8,card.w*.43,card.h*.09,0,0,Math.PI*2);ctx.fill();
        const preview={x:card.x+card.w*(1-scale)/2,y:card.y+card.h*(1-scale)/2,w:card.w*scale,h:card.h*.85*scale};
        const angle=element.angle+(selected&&!editing?elapsed/element.duration*360:0);
        const fallback=editing||carThumbnailNeedsFallback(entry.value,angle,selected);
        const modelHint=carThumbnailHasModelSource(entry.value)||resources?.hasActiveCarVersion?.(entry.value);
        // A missing stock poster does not imply a sprite car. Resolve the
        // actual body first, without waking the legacy exterior pipeline.
        const car=fallback||modelHint?resources?.car(entry.value,{prepareExterior:false}):null;
        if(car?.art?.bodyModel?.ref){
          // A native body uses one clear front-quarter image, no elapsed-time
          // angle or selected zoom. Do not shrink ordinary sprite cars.
          const still=menuModelStillBounds({...card,h:card.h*.85});
          if(!paintMenuModelStill(ctx,still,car,resources?.carPreview)&&modelHint)
            paintCarThumbnail(ctx,still,entry.value,MENU_MODEL_STILL_ANGLE);
        }else if(fallback&&car&&!resources?.activeCarVersionPending?.(entry.value)){
          const view={...element,type:'car-preview',showroomPreview:true,animation:'none',angleBinding:'',angle};
          // Procedural bodies do not draw a billboard, even if their garage
          // setup references a legacy tire sheet. Prepare art only for a real sprite.
          drawCarComponent(ctx,preview,view,car,resources,time,parameters,fontFamily,()=>{
            for(const art of resources.exteriorArtRefs(car))resources.requestExteriorArt(entry.value,art);
          });
        }else if(!modelHint||car)paintCarThumbnail(ctx,preview,entry.value,angle,undefined,undefined,selected);
        ctx.fillStyle=element.color;drawText(entry.label,card.x+card.w/2,card.y+card.h-4,card.w-8);ctx.restore();
      }

    }
    else if(element.type==='world-map'){const mapBackground=element.artRef?resources?.art(element.artRef,Math.floor(time*8)):null;if(mapBackground){const mapBounds=element.property==='campaign-path'?{...b,h:Math.max(1,b.h-36)}:b;ctx.imageSmoothingEnabled=element.property!=='campaign-path';drawMenuImage(ctx,mapBackground,mapBounds,element.imageFit);}drawWorldMap(ctx,b,element,resources,document,parameters,value,{drawText,fontFamily,time,widgetStates,editing,mapBackground,carViewport:bounds,campaignOverview:campaignWorldOverview(screen,document)===element,drawCar:(bounds,angle)=>{
 const name=parameters.carRef||resources?.game?.menuProgress?.selectedGameCar;if(!name)return;
 if(resources?.hasActiveCarVersion?.(name)&&paintMenuModelStill(ctx,bounds,resources.stockCar(name),resources.carPreview,{angle}))return;
 if(carThumbnailNeedsFallback(name,angle,true))drawCarComponent(ctx,bounds,{type:'car-preview',showroomPreview:true,animation:'none',angle},resources?.stockCar?.(name),resources,time,parameters,fontFamily);
 else paintCarThumbnail(ctx,bounds,name,angle,undefined,undefined,true);
 }});}
    else if(element.type==='garage-browser')drawUpgradeGrid(ctx,b,element,resources,parameters,widgetStates.get(element.id),fontFamily);
    else if(element.type==='garage-tuner')drawGarageTuner(ctx,b,widgetStates.get(element.id)?.tuner,fontFamily,element,resources);
    else if(element.type==='code-entry')drawCodeEntry(ctx,b,element,value,widgetStates.get(element.id),element.id===focus);
    else if(element.type==='garage-dialogue')drawGarageDialogueText(ctx,b,widgetStates.get(element.id)?.text??garageDialogueText(garageDialogueContext(screen,resources,parameters,widgetStates,focus||selected)),fontFamily,element,{time,editing});
    else if(element.type==='race-description'){
      if(element.property==='route-preview'){
        const ref=element.assetRef||(screen.elements.some(e=>e.property==='campaign-path')?parameters[element.binding||'raceRef']:selectedCampaignPreview(screen,focus,widgetStates));
        drawCampaignRoutePreview(ctx,b,document.parameters?.campaignRoutePreviews?.[ref],ref,resources,drawText,fontFamily);
        ctx.restore();continue;
      }
      const map=screen.elements.find(e=>e.type==='world-map'&&e.binding===element.binding);
      const ref=element.assetRef||value||(map?worldMapSelection(worldMapNodes(map,resources,document,parameters),parameters[map.binding])?.raceRef:'');
      if(element.property==='route-title'){
        const region=document.parameters?.campaignProgression?.regions?.find(r=>r.bossRef===ref||r.events?.includes(ref));
        const index=region?.mainPath?.indexOf(ref)??-1;
        const authoredLabel=screen.elements.find(e=>e.property==='campaign-path')?.nodes?.find(n=>n.raceRef===ref)?.label;
        const prefix=authoredLabel||(region?.bossRef===ref?'Boss':index>=0?String(index+1):'Detour');
        drawCarDescription(ctx,b,`${prefix} · ${ref}`,fontFamily,element,{time,editing});ctx.restore();continue;
      }
      if(element.property==='region-dialogue'){
        drawCarDescription(ctx,b,campaignRegionDialogue(ref),fontFamily,element,{time,editing});
        ctx.restore();continue;
      }
      const race=resources?.race?.(ref);
      const quote=resources?.raceReward?.(ref)||raceRewardQuote(ref,race,resources?.garage?.progress);
      const part=quote.part&&resources?.partCatalog?.find(e=>e.item.id===quote.part)?.item.name;
      const target=quote.targets;
      const formatTarget=ms=>`${Math.floor(Math.round(ms/1000)/60)}:${String(Math.round(ms/1000)%60).padStart(2,'0')}`;
      const targets=target?` Class ${target.class} estimated ${target.kind==='score'?'score':'time'} targets: Bronze ${target.kind==='score'?target.bronzeScore:formatTarget(target.bronzeMs)}, Silver ${target.kind==='score'?target.silverScore:formatTarget(target.silverMs)}, Gold ${target.kind==='score'?target.goldScore:formatTarget(target.goldMs)}. Best medal: ${quote.bestMedal||'None'}.${target.kind==='score'&&quote.classBestScore!=null?' Class best: '+Math.floor(quote.classBestScore)+' pts.':quote.classBestMs&&target.kind!=='score'?' Class best: '+formatTarget(quote.classBestMs)+'.':''} Medals award up to 300 scrap once per event.`:'';
      const rewards=race?`${quote.first?'First clear':'Repeat clear'}: ${quote.total} scrap${part?' · '+part:''}.`:'Loading rewards…';
      drawCarDescription(ctx,b,element.property==='rewards'?`${quote.distanceKm.toFixed(1)} km · ${quote.surfaces||'Road'} · ${quote.weather}. ${rewards}${quote.featured?' '+(quote.featuredEarned?'Featured reward earned.':quote.featured):''}${targets}${quote.objective?' '+quote.objective.brief+' Optional: '+quote.objective.label+(quote.objective.earned?' (earned).':` (+${quote.objective.bonus} scrap, once).`):''}`:`${rewards} ${race?.description||''}`,fontFamily,element,{time,editing});
    }
    else if(element.type==='car-description'){
      // Authored description is stock text, independent of installed parts and tire art.
      const car=resources?.stockCar(element.assetRef||value,{prepareExterior:false});
      drawCarDescription(ctx,b,car?.description?.trim()||'No description yet.',fontFamily,element);
    }
    else if(element.type==='car-preview'&&element.catalogThumbnail&&!editing){
      const name=element.assetRef||value;
      if(resources?.hasActiveCarVersion?.(name)||carThumbnailNeedsFallback(name,element.angle)){
        const car=resources?.stockCar(name,{prepareExterior:false});
        if(car?.art?.bodyModel?.ref){
          if(!paintMenuModelStill(ctx,b,car,resources.carPreview,{angle:element.angle}))paintCarThumbnail(ctx,b,name,element.angle);
        }else if(car){
          resources.paintCatalogStill(ctx,b,element,car,time,parameters,fontFamily);
        }else paintCarThumbnail(ctx,b,name,element.angle);
      }else paintCarThumbnail(ctx,b,name,element.angle);
    }
    else if(['car-preview','car-stats','power-curve'].includes(element.type)){
      const options={prepareExterior:element.type==='car-preview'};
      drawCarComponent(ctx,b,element,(element.property==='stock'?resources?.stockCar(element.assetRef||value,options):resources?.car(element.assetRef||value,options)),resources,time,parameters,fontFamily);
    }
    else{
      if(element.type==='choice'){const options=element.source?resources?.choices(element.source,document,parameters)||[]:element.options;label+=`: ${options.find(o=>JSON.stringify(o.value)===JSON.stringify(value))?.label||'Choose…'}`;}
      if(element.type==='toggle')label+=value?' ✓':' —';
      if(element.type==='keybind')label+=`: ${value||'Set key'}`;
      if(element.type==='slider'){
        const number=Number.isFinite(Number(value))?Number(value):element.min,ratio=Math.max(0,Math.min(1,(number-element.min)/(element.max-element.min||1)));
        ctx.fillStyle='#18242d';ctx.fillRect(b.x+10,b.y+b.h*0.7,b.w-20,5);ctx.fillStyle=element.color;ctx.fillRect(b.x+10,b.y+b.h*0.7,(b.w-20)*ratio,5);
        label+=`: ${Number(number.toFixed(2))}`;ctx.fillStyle=menuTextFill(ctx,element,b,label,textSize,b.y+b.h*.35);drawText(label,b.x+b.w/2,b.y+b.h*0.35,b.w-16);
      }else if(element.action?.parameter==='raceRef'&&screen.id.startsWith('campaign-hub-')){
        const mark=campaignCompletionMark(element.action.value,parameters,resources?.garage?.progress);
        const pad=Math.min(28,b.w*.12);
        if(mark){ctx.strokeStyle=mark==='gold'?'#ffcf40':'#54db83';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(b.x+pad,b.y+b.h*.5);ctx.lineTo(b.x+pad+4,b.y+b.h*.65);ctx.lineTo(b.x+pad+11,b.y+b.h*.32);ctx.stroke();}
        ctx.textAlign='left';ctx.fillStyle=element.color;drawText(label,b.x+pad+18,b.y+b.h/2,b.w-pad-22);
      }else {ctx.fillStyle=menuTextFill(ctx,element,b,label,textSize);cursorLabelWidth=label?Math.min(ctx.measureText(label)?.width||0,Math.max(1,b.w-16)):null;drawText(label,b.x+b.w/2,b.y+b.h/2,Math.max(1,b.w-16));}
    }
    ctx.restore();
    if(!(editing&&element.id===worldMapEditingId)&&((element.id===focus&&!element.disabled&&element.type!=='world-map')||element.id===selected)){
      const indicator=editing?'border':element.selectionIndicator||(element.selectionBorder===false?'disabled':'border');
      ctx.save();ctx.strokeStyle=ctx.fillStyle=element.id===selected?'#ffce51':'#ffffff';ctx.lineWidth=3;
      if(indicator==='border')ctx.strokeRect(b.x+1,b.y+1,b.w-2,b.h-2);
      else if(indicator==='cursor'){
        const size=Math.max(1,Math.min((element.cursorSize??24)*Math.min(bounds.w/720,bounds.h/900),b.h*.8,b.w*.15)),x=cursorLabelWidth===null?b.x+Math.min(6,b.w*.05):Math.max(b.x+2,b.x+(b.w-cursorLabelWidth)/2-size-8),y=b.y+(b.h-size)/2;
        const cursor=resources?.cursor?.(element);
        if(cursor)drawMenuImage(ctx,cursor,{x,y,w:size,h:size});
        else{ctx.font=`${Math.max(8,size)}px ${fontFamily}`;ctx.textAlign='left';ctx.textBaseline='middle';drawText(element.cursorText??'>',x,b.y+b.h/2,Math.max(1,b.w*.15));}
      }
      if(editing){ctx.fillStyle='#ffce51';ctx.fillRect(b.x+b.w-10,b.y+b.h-10,10,10)}ctx.restore();
    }
  }
  ctx.restore();
}

export function drawCarDescription(ctx,b,description,fontFamily='system-ui',element=null,{time=0,editing=false}={}){
  const text=String(description).split('\n').map(p=>p.trim().replace(/\s+/g,' ')).join('\n');
  const revealed=menuTypedText(element,text,time,editing).length;
  let fontSize=element?.type==='random-fact'?Math.max(10,element.fontSize*b.w/576):Math.max(10,Math.min(22,b.w/36));
  const width=Math.max(1,b.w-16),height=Math.max(1,b.h-8);
  ctx.textAlign='left';ctx.textBaseline='top';
  const wrap=()=>{
    ctx.font=`${fontSize}px ${fontFamily}`;
    const lines=[];
    for(const paragraph of text.split('\n')){
      let line='';
      for(const word of paragraph.split(/\s+/).filter(Boolean)){
        const next=line?line+' '+word:word;
        if(line&&ctx.measureText(next).width>width){lines.push(line);line='';}
        for(const char of (line?' '+word:word)){
          if(line&&ctx.measureText(line+char).width>width){lines.push(line);line='';}
          line+=char;
        }
      }
      lines.push(line);
    }
    return lines;
  };
  let lines=wrap();
  // Fit the complete race description before revealing letters. The map panel
  // stays fixed, and the font and line breaks stay stable while text types out.
  if(['race-description','random-fact'].includes(element?.type)){
    while(fontSize>1&&lines.length*fontSize*1.4>height){
      fontSize=Math.max(1,fontSize-.25);lines=wrap();
    }
  }
  const lineHeight=fontSize*1.4;
  const limit=Math.max(1,Math.floor((b.h-8)/lineHeight)),visible=lines.slice(0,limit);
  if(lines.length>limit){let last=visible.at(-1);while(last&&ctx.measureText(last+'…').width>width)last=last.slice(0,-1);visible[visible.length-1]=last+'…';}
  let cursor=0;
  visible.forEach((line,i)=>{
    const sourceLine=lines[i];
    const start=text.indexOf(sourceLine,cursor);
    cursor=Math.max(cursor,start)+sourceLine.length;
    const shown=line.slice(0,Math.max(0,revealed-Math.max(0,start)));
    const y=b.y+4+i*lineHeight;
    if(element){const w=Math.min(width,ctx.measureText(line).width);ctx.fillStyle=menuTextFill(ctx,element,{x:b.x+8-8,y,w:w+16,h:fontSize},line,fontSize,y);}
    drawMenuText(ctx,element,shown,b.x+8,y,width);
  });
}

export function drawGarageDialogueText(ctx,b,value,fontFamily,element,{time=0,editing=false}={}){
 if(!value)return;
 const width=Math.max(1,b.w-12),height=Math.max(1,b.h-8);
 // Use the authored font size; fit only when a long line needs extra room.
 let size=Math.max(8,(element.fontSize||34)*b.w/912),lines=[];
 for(;size>=5;size-=.5){
  ctx.font=`${size}px ${fontFamily}`;lines=[];let line='';
  for(const word of String(value).split(/\s+/)){const next=line?line+' '+word:word;if(line&&ctx.measureText(next).width>width){lines.push(line);line=word;}else line=next;}
  if(line)lines.push(line);if(lines.length*size*1.2<=height)break;
 }
 size=Math.max(5,size);ctx.font=`${size}px ${fontFamily}`;
 ctx.textAlign='left';ctx.textBaseline='top';ctx.fillStyle=element.color;
 let remaining=menuTypedText(element,value,time,editing).length;
 lines.forEach((line,i)=>{const shown=line.slice(0,Math.max(0,remaining));remaining-=line.length+1;drawMenuText(ctx,element,shown,b.x+6,b.y+4+i*size*1.2,width);});
}
