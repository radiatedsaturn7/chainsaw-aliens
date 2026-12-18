// Intent is independent of a particular clip/rig. These are action categories;
// adapters must bind validated contact animations before enabling a creature.
export function resolveAttackIntent({weapon='chainsaw',directionY=0,heldSeconds=0,retreating=false,target=null,componentHeight=.9}={}){
 if(!['chainsaw','flamethrower'].includes(weapon))return null;
 if(weapon==='flamethrower')return {weapon,action:directionY<-.4?'flame-up':directionY>.4?'flame-down':retreating?'flame-retreat':'flame-forward',continuous:true};
 if(target?.physical===false)return {weapon,action:'intangible-miss',continuous:false};
 if(target?.restrainingPlayer)return {weapon,action:'restraint-cut',continuous:true};
 if(target?.sawEmbedded)return {weapon,action:retreating?'emergency-withdrawal':'embedded-struggle',continuous:!retreating};
 const action=directionY<-.4?'overhead-cut':directionY>.4?'downward-cut':target?.posture==='grounded'?'grounded-cut':componentHeight<.6?'low-cut':heldSeconds>=.3?'sustained-cut':'forward-thrust';
 return {weapon,action,continuous:['low-cut','sustained-cut','grounded-cut'].includes(action)};
}
