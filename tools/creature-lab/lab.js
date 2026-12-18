import {updateCreatureViewer,drawCreatureViewer} from './viewer.js';
import {CREATURE_CATALOG} from '../../src/creatures/CreatureCatalog.js';
import {createCreatureState,applyCreatureHit,hitCreatureAnchor,componentExposed,drainCreatureEvents,saveCreatureState,restoreCreatureState} from '../../src/creatures/CreatureCombat.js';
import {tickCreatureBehavior} from '../../src/creatures/CreatureBehavior.js';
import {inspectCreatureFinisherEligibility,creatureEligibilitySummary} from './eligibility.js';
import {installCreatureAudioPreview} from './audio-preview.js';
const audioPreview=installCreatureAudioPreview();
const $=id=>document.getElementById(id);let state,playing=false,saved=null,log=[],elapsed=0,samples=[];
for(const definition of Object.values(CREATURE_CATALOG))$('creature').add(new Option(`${definition.code} — ${definition.name}`,definition.id));
function reset(){const id=$('creature').value;audioPreview.selectCreature(id);$('harmless').disabled=id!=='residual';state=createCreatureState(id,{harmless:$('harmless').checked,anchorId:'lab-anchor'});saved=null;log=[];elapsed=0;samples=[];playing=false;$('play').textContent='Play simulation';$('component').replaceChildren();for(const c of CREATURE_CATALOG[id].components)$('component').add(new Option(c.id,c.id));$('result').textContent='';updateCreatureViewer(id);render();}
function render(){
 const d=CREATURE_CATALOG[state.id];$('name').textContent=d.name;$('identity').textContent=d.identity;$('tactic').textContent=d.tactic;$('environment').textContent=d.environment;
 $('phase').textContent=`${state.harmless?'harmless · ':''}${state.phase} · ${state.attack||'no attack'} · ${state.phaseTime.toFixed(2)} s · ${state.posture}${state.heatAgitated?' · HEAT: '+d.heatResponse.label:''}${state.neutralized?' · NEUTRALIZED':''}`;
 const a=d.attacks.find(a=>a.id===state.attack),duration=a?.[state.phase==='anticipation'?'anticipation':state.phase==='active'?'active':'recovery']||1;
 $('progress').style.width=`${Math.min(100,state.phaseTime/duration*100)}%`;
 $('components').replaceChildren();for(const [id,c]of Object.entries(state.components)){const tr=document.createElement('tr');for(const text of [id,c.health.toFixed(2),componentExposed(state,id)?'yes':'no',c.failed?'yes':'no']){const td=document.createElement('td');td.textContent=text;tr.append(td);}$('components').append(tr);}
 $('anchorState').textContent=state.anchor?`Anchor: ${state.anchor.health} health; visible ${state.anchor.revealedFor.toFixed(1)} s`:'No anchor';$('anchor').disabled=!state.anchor;
 $('eligibility').textContent=creatureEligibilitySummary(inspectCreatureFinisherEligibility(state));
 log.push(...drainCreatureEvents(state).map(e=>({time:Number(elapsed.toFixed(3)),...e})));log=log.slice(-100);$('events').textContent=log.slice(-14).map(e=>JSON.stringify(e)).join('\n');
 const sorted=[...samples].sort((a,b)=>a-b);$('performance').textContent=samples.length?`Headless rules CPU p95: ${sorted[Math.floor(sorted.length*.95)].toFixed(3)} ms (${samples.length} samples). Excludes rendering, audio and physics.`:'Performance samples appear when the simulation runs.';
}
function step(dt){const start=performance.now();tickCreatureBehavior(state,dt,{distance:Number($('distance').value),visible:$('visible').checked,disturbed:$('disturbed').checked,encounterAuthorized:true,machineTargetId:'lab-lamp',destructibleTargetId:'lab-designated-support'});samples.push(performance.now()-start);if(samples.length>600)samples.shift();elapsed+=dt;render();}
$('harmless').onchange=reset;$('creature').onchange=reset;$('reset').onclick=reset;$('play').onclick=()=>{playing=!playing;$('play').textContent=playing?'Pause simulation':'Play simulation';};$('step').onclick=()=>step(1/60);
for(const [button,weapon]of [['cut','chainsaw'],['flame','flamethrower']])$(button).onclick=()=>{$('result').textContent=JSON.stringify(applyCreatureHit(state,{weapon,componentId:$('component').value,power:1}));render();};
$('anchor').onclick=()=>{$('result').textContent=hitCreatureAnchor(state,{anchorId:'lab-anchor',weapon:'chainsaw'})?'Anchor damaged':'Anchor must be revealed first';render();};
$('save').onclick=()=>{saved=saveCreatureState(state);$('result').textContent='State saved in this session';};$('restore').onclick=()=>{if(saved){state=restoreCreatureState(saved);render();}};
$('export').onclick=()=>{const blob=new Blob([JSON.stringify({kind:'creature-rules-diagnostic',productionReady:false,creature:state.id,state:saveCreatureState(state),events:log,finisherEligibility:inspectCreatureFinisherEligibility(state),rulesCpuSamples:samples,limitations:['Production readiness remains unverified','No visual collision validation','No game audio or mobile performance validation']},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download=`${state.id}-rules-diagnostic.json`;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
let previous=performance.now();function frame(now){const dt=Math.min(.1,(now-previous)/1000);previous=now;if(playing)step(dt*Number($('speed').value));drawCreatureViewer(dt*Number($('speed').value),playing,false,state);requestAnimationFrame(frame);}reset();requestAnimationFrame(frame);
