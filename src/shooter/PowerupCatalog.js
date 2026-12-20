// Original 3D implementations of the weapon families in the reference loadout.
export const POWER_SLOTS=['speed','missile','double','laser','option','shield','special'];
export const POWER_LABELS=['SPEED','MISSILE','DOUBLE','LASER','OPTION','SHIELD','SPECIAL'];
export const UPGRADE_CHOICES={
 missile:[['missile','Homing Missile'],['hawk','Hawk Wind — fast interceptor'],['twoWay','Two-Way — paired homing'],['spread','Small Spread — blast missile']],
 double:[['double','Double — twin forward streams'],['vertical','Vertical — upper/lower coverage'],['tail','Tailgun — wide forward fan'],['back','Back Double — left/right coverage']],
 laser:[['thin','Thin Laser — piercing beam'],['ripple','Ripple — expanding rings'],['energy','Energy Laser — heavy pulse'],['cyclone','Cyclone Laser — spiral pair']],
 option:[['follow','Option — trailing drones'],['satellite','S. Option — orbiting drones'],['formation','F. Option — wing formation'],['rotate','R. Option — rotating formation']],
 shield:[['shield','Shield — frontal protection'],['force','Force Field — all-around protection'],['rotate','Rotating Shield — bullet interceptors'],['reduce','Reduce — smaller ship and hit area']],
 special:[['speedDown','Speed Down — reset handling boosts'],['optionBurst','Option Burst — temporary four-drone escort'],['fullBarrier','Full Barrier — temporary invulnerability'],['megaCrush','Mega Crush — clear bullets and blast enemies']]
};
export const DEFAULT_UPGRADES={missile:'twoWay',double:'double',laser:'thin',option:'follow',shield:'force',special:'megaCrush'};
export function normalizeUpgrades(value={}){return Object.fromEntries(Object.entries(UPGRADE_CHOICES).map(([key,choices])=>[key,choices.some(([id])=>id===value?.[key])?value[key]:DEFAULT_UPGRADES[key]]));}
export function upgradeName(loadout,slot){return slot==='speed'?'Speed Up':UPGRADE_CHOICES[slot]?.find(([id])=>id===loadout[slot])?.[1].split(' — ')[0]||slot;}

export const PLAYTEST_TYPES=[
 {id:'ship',label:'Ship loadout'},
 {id:'a',label:'Type A · Piercing',upgrades:{missile:'missile',double:'double',laser:'thin',option:'follow',shield:'force',special:'megaCrush'}},
 {id:'b',label:'Type B · Ripple',upgrades:{missile:'twoWay',double:'vertical',laser:'ripple',option:'satellite',shield:'shield',special:'fullBarrier'}},
 {id:'c',label:'Type C · Energy',upgrades:{missile:'spread',double:'tail',laser:'energy',option:'formation',shield:'reduce',special:'optionBurst'}},
 {id:'d',label:'Type D · Cyclone',upgrades:{missile:'hawk',double:'back',laser:'cyclone',option:'rotate',shield:'rotate',special:'speedDown'}}
];
export function playtestUpgrades(ship,typeIndex){return normalizeUpgrades(PLAYTEST_TYPES[typeIndex]?.upgrades||ship.upgrades);}
