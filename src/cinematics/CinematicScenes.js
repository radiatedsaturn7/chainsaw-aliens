import {MenuFrameBudget,menuRenderSize} from './MenuFrameBudget.js';
import {MenuAnimationClock} from './MenuAnimationClock.js';
import {cutsceneDirection,menuDirection,STORY_SCENES,performanceForLine} from './SceneDirection.js';
let renderer=null,pending=null,error=null;
const menuBudgets=new Map();let activeMenuBudget=null;
export function recordCinematicMenuFrame(milliseconds,frameStarted){activeMenuBudget?.record(milliseconds,frameStarted);}
const menuLines=new WeakMap(),menuClock=new MenuAnimationClock();
export async function prepareCinematicScenes(){
 if(typeof document==='undefined'||typeof WebGLRenderingContext==='undefined')return null;
 if(!pending)pending=import('./SceneRenderer.js').then(async({CinematicSceneRenderer})=>{renderer=new CinematicSceneRenderer();await renderer.prepare();error=null;return renderer;}).catch(e=>{renderer?.dispose();renderer=null;pending=null;error=e;throw e;});
 return pending;
}
export async function prepareCinematicCutscene(doc){if((doc.cinematic?.setting||STORY_SCENES[doc.name])&&doc.cinematic?.enabled!==false)return prepareCinematicScenes();}
export async function prepareCinematicMenu(doc,screen){if(menuDirection(doc,screen))return prepareCinematicScenes();}
export function cinematicCutsceneFrame(doc,timeMs,w,h,shot=null){const direction=cutsceneDirection(doc,timeMs,shot);if(!direction)return null;if(!pending&&!error)prepareCinematicScenes().catch(()=>{});return renderer?.render(direction,w,h)||null;}
export function cinematicMenuFrame(doc,screen,time,w,h,dialogue=null,{adaptive=false,density=1}={}){
 time=menuClock.sample(screen,time,globalThis.performance?.now?.()??Date.now(),globalThis.document?.hidden??false);
 const direction=menuDirection(doc,screen,time);if(!direction){activeMenuBudget=null;return null;}
 if(!menuBudgets.has(direction.setting))menuBudgets.set(direction.setting,new MenuFrameBudget());
 const budget=menuBudgets.get(direction.setting);
 if(adaptive&&activeMenuBudget!==budget)budget.resetTiming();
 if(adaptive)activeMenuBudget=budget;
 if(dialogue?.text){let state=menuLines.get(screen);if(!state||state.text!==dialogue.text||time<state.started){state={text:dialogue.text,started:time};menuLines.set(screen,state);}const duration=Math.max(1.5,dialogue.text.length/16),elapsed=time-state.started;if(elapsed<duration){Object.assign(direction,{speaker:dialogue.speaker||'cait',performance:performanceForLine(dialogue.text),lineTime:elapsed,lineDuration:duration,text:dialogue.text});}}
 const scale=adaptive?budget.scale:1,{width,height}=menuRenderSize(w,h,density,scale);
 if(!pending&&!error)prepareCinematicScenes().catch(()=>{});return renderer?.render({...direction,renderScale:scale},width,height)||null;
}
export function cinematicStatus(){return {ready:!!renderer?.ready,loading:!!pending&&!renderer?.ready,error:error?.message||null,menuFps:activeMenuBudget?.frameMilliseconds?1000/activeMenuBudget.frameMilliseconds:null,menuRenderScale:activeMenuBudget?.scale??1};}
export function disposeCinematicScenes(){renderer?.dispose();renderer=null;pending=null;error=null;}

// Read-only access for explicitly enabled menu diagnostics; never starts a scene.
export function getCinematicRenderer(){return renderer;}
