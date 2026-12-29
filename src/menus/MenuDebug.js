// Runtime controls: opening this screen never starts a capture or saves a preference.
export function installMenuDebug(document){
  const settings=document.screens?.find(s=>s.id==='settings');
  if(!settings||settings.elements.some(e=>e.id==='menu-debug'))return;
  const cheats=settings.elements.find(e=>e.id==='cheats');
  if(!cheats)return;
  const width=cheats.w,gap=.04;
  cheats.w=(width-gap)/2;
  if(cheats.tabOrder>0)for(const e of settings.elements)if(e.tabOrder>cheats.tabOrder)e.tabOrder++;
  settings.elements.splice(settings.elements.indexOf(cheats)+1,0,{...structuredClone(cheats),id:'menu-debug',label:'Debug',x:cheats.x+cheats.w+gap,tabOrder:cheats.tabOrder>0?cheats.tabOrder+1:0,action:{type:'menu-debug',target:'open'}});
}
export function menuDebugRows(player){
  const c=player.performanceCapture,active=c?.active===true,starting=!!player.performanceCaptureStarting;
  const uploading=['queued','uploading'].includes(c?.uploadState);
  const detailed=active?c.detailed:player.menuPerformanceMode!=='Standard';
  const row=(id,label,disabled=false)=>({id:`menu-perf-${id}`,label,disabled,action:{type:'menu-debug',target:id}});
  return [
    row('mode',`Mode: ${detailed?'Detailed':'Standard'}`,active||starting),
    row('record',`Record (${detailed?'60':'120'} seconds)`,active||starting||uploading||c?.uploadState==='failed'),
    row('stop',starting?'Cancel start':'Stop and upload',!active&&!starting),
    row('upload',c?.uploadState==='failed'?'Retry upload':'Upload',!c?.frames.length||active||starting||uploading||c?.uploadState==='saved'),
    {id:'menu-perf-back',label:'Back',action:{type:'back'}}
  ];
}
export function refreshMenuDebug(player){
  const screen=player.flow?.screen;if(screen?.id!=='menu-debug')return;
  for(const row of menuDebugRows(player)){
    const element=screen.elements.find(e=>e.id===row.id);if(element)Object.assign(element,row);
  }
  const status=screen.elements.find(e=>e.id==='menu-perf-status'),c=player.performanceCapture;
  if(status)status.label=player.performanceCaptureStarting?'Starting…':c?.active?`Recording · ${c.frames.length} frames`:c?`Capture stopped · ${c.frames.length} frames · ${c.uploadState||'ready'}`:'Profiling off';
}
export async function runMenuDebug(player,action){
  if(action==='open'){
    player.showOptionsScreen('menu-debug','Debug · Menu performance',menuDebugRows(player),{details:[
      {id:'menu-perf-status',label:'Profiling off',y:.66,h:.07},
      {label:'Record, then return to the menus to test.',y:.75,h:.06},
      {label:'Stops automatically and uploads the report.',y:.82,h:.06}
    ]});
  }else if(action==='mode'){
    if(!player.performanceCapture?.active&&!player.performanceCaptureStarting)player.menuPerformanceMode=player.menuPerformanceMode==='Standard'?'Detailed':'Standard';
  }else if(action==='record')await player.startPerformanceCapture({detailed:player.menuPerformanceMode!=='Standard'});
  else if(action==='stop')player.stopPerformanceCapture();
  else if(action==='upload')await player.uploadPerformanceCapture();
  refreshMenuDebug(player);
}
