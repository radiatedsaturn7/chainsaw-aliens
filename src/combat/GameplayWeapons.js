// The survival-horror gameplay inventory has exactly two modes of Flame Saw.
export const GAMEPLAY_WEAPONS=Object.freeze([
 Object.freeze({id:'chainsaw',label:'Chainsaw',key:'1',ability:null,itemRef:'Flame Saw'}),
 Object.freeze({id:'flamethrower',label:'Flamethrower',key:'2',ability:null,itemRef:'Flame Saw'})
]);
export function restoreGameplayWeapon(snapshot={}){
 if(snapshot.activeWeaponId)return snapshot.activeWeaponId==='flamethrower'?1:0;
 // Legacy inventory was Ignitir / chainsaw / flamethrower / empty.
 return Number(snapshot.activeWeaponIndex)===2?1:0;
}
