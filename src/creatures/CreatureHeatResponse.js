import {creatureDefinition} from './CreatureCatalog.js';
// Hysteresis prevents repeated warning cues while heat hovers at the threshold.
// Failed components cannot keep a powered response alive.
export function updateCreatureHeatResponse(state,{silent=false}={}){
 const profile=creatureDefinition(state.id)?.heatResponse;
 if(!profile)return;
 const heat=Math.max(0,...Object.entries(state.components).filter(([id,c])=>!c.failed&&(!profile.components||profile.components.includes(id))).map(([,c])=>c).map(c=>c.heat));
 const active=!state.neutralized&&heat>=(state.heatAgitated?profile.releaseHeat:profile.triggerHeat);
 if(active&&!state.heatAgitated&&!silent){state.events.push({type:'sound',cue:profile.cue||'heat-escalation'});if(state.events.length>64)state.events.shift();}
 state.heatAgitated=active;
}
export function creatureHeatPursuitScale(state){
 return state.heatAgitated&&!state.neutralized?(creatureDefinition(state.id)?.heatResponse?.pursuitScale||1):1;
}

export function creatureVisionRange(state){
 if(state.id==='scroller'&&state.components.screen.failed)return 55;
 const profile=creatureDefinition(state.id)?.heatResponse;
 if(profile?.trackingRange&&(state.heatAgitated||profile.components?.some(id=>state.components[id]?.failed)))return profile.trackingRange;
 return 450;
}
