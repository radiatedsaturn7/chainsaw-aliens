// Use existing per-encounter save records; no hidden enemy spawning or shared
// global counter that could leak between campaigns or unsaved laboratory runs.
export function unfinishedPriorObservations(game,encounterKey){
 const scope=typeof game.world?.data?.creatureProgressScope==='string'?game.world.data.creatureProgressScope.trim().slice(0,128):'';
 if(!scope)return 0;
 let total=0;
 const count=(entries,current)=>{for(const [key,state]of entries||[]){if(current&&key===encounterKey)continue;if(state?.id!=='unfinished')continue;const n=Number(state.encounter?.observations);if(Number.isFinite(n))total+=Math.max(0,Math.min(999,Math.floor(n)));}};
 for(const [savedScope,entries]of game.creatureProgress||[])if(savedScope!==scope)count(entries,false);
 count(game.creatureEncounterStates,true);
 return Math.min(999,total);
}
export function unfinishedObservationProfile(state,prior=0){
 const seen=Math.max(0,Number.isFinite(prior)?prior:0)+Math.max(0,Number(state.encounter?.observations)||0);
 const stage=seen>=7?2:seen>=4?1:0;
 return {stage,approachDistance:[90,70,50][stage],watchSeconds:[6,8,10][stage]};
}
