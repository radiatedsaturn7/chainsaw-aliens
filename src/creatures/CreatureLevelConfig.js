// Authored encounters share mechanics with the development lab, without
// enabling lab UI or granting test equipment. Keep old laboratory files valid.
export function creatureLevelConfig(data){
 const authored=data?.creatureEncounters;
 if(authored&&typeof authored==='object'&&!Array.isArray(authored))return authored;
 const legacy=data?.creatureLab;
 return legacy&&typeof legacy==='object'&&!Array.isArray(legacy)?legacy:{};
}
export function creatureMachineryEnabled(data){
 return !!(data?.creatureEncounters&&typeof data.creatureEncounters==='object'&&!Array.isArray(data.creatureEncounters)||data?.creatureLab?.enabled);
}
export function ensureCreatureProgressScope(data,type){
 if(!data||!String(type).startsWith('creature:'))return;
 if(typeof data.creatureProgressScope==='string'&&data.creatureProgressScope.trim())return;
 data.creatureProgressScope='creatures-'+(globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2));
}
