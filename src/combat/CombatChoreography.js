import {EXTENDED_FINISHERS} from './ExtendedFinishers.js';
// releaseAt marks the end of required blade exit, foot planting or landing.
// Only the cosmetic recovery after that point may be interrupted.
// Times are shared by gameplay and both rigs: impacts never depend on render FPS.
const frame=(t,hand,enemy=[.72,0,0],extra={})=>({t,hand,enemy,...extra});
const ready=frame(0,[-.18,1,.25]);
export const FINISHERS=Object.freeze([
 {id:'rising-uppercut',name:'Rising chainsaw uppercut',duration:1.48,impact:.56,releaseAt:0.76,death:'launch',frames:[ready,frame(.245,[-.18,.58,.28],[.7,0,0],{hip:-.18,lean:.3,pitch:.65}),frame(.37,[-.18,1.08,.45],[.7,.42,-8],{pitch:-.8,lean:.02}),frame(.56,[-.18,1.65,.65],[.7,.92,-24],{pitch:-1.2,lean:-.2}),frame(.76,[-.18,1.65,.65],[.74,1.35,-62],{pitch:-1.2,lean:-.2}),frame(.98,[-.18,1.5,.4],[.95,1.55,-150],{pitch:-.8}),frame(1.48,[-.18,1,.25],[1.1,.7,-240]) ]},
 {id:'boot',name:'Lethal boot',duration:1.2,impact:.23,releaseAt:0.42,death:'collapse',frames:[ready,frame(.12,[-.32,.9,-.2],[.58,0,0],{knee:.82,lean:-.32,pitch:.9}),frame(.2,[-.32,.9,-.2],[.58,0,0],{knee:.82,lean:-.42,pitch:1.05}),frame(.23,[-.32,.9,-.2],[1.02,.82,-18],{knee:.05,kick:1.15,lean:-.58,pitch:1.35}),frame(.32,[-.28,1,-.08],[1.42,.92,-28],{knee:.12,kick:.48,lean:-.36,pitch:.72}),frame(.42,[-.22,1,.05],[1.8,.72,-42],{knee:0,kick:0,lean:-.12,pitch:.24}),frame(.59,[-.18,1,.25],[2.25,.28,-58],{lean:0,pitch:0}),frame(.82,[-.18,1,.25],[2.5,.02,-65]),frame(1.2,[-.18,1,.25],[2.5,0,-65])]},
 {id:'carry',name:'Impale and carry',duration:3,impact:2.5,releaseAt:2.72,death:'waist',frames:[ready,frame(.4,[-.16,1.1,.68],[.7,.08,-10]),frame(1,[-.16,1.22,.5],[.6,.2,-15],{travel:.28}),frame(2,[-.16,1.22,.5],[.6,.2,-15],{travel:.65}),frame(2.5,[-.16,.95,.64],[.8,.08,-25],{travel:.65}),frame(2.72,[-.16,.90,.32],[.8,.08,-25],{travel:.65})]},
 {id:'slow-split',name:'Slow center cut',duration:4.15,impact:3.55,releaseAt:3.78,death:'vertical',frames:[ready,frame(.18,[-.12,1.82,.78],[.65,0,-3],{pitch:-1.15,lean:-.12}),frame(.42,[-.12,1.72,.62],[.65,0,-4],{pitch:-.5,lean:.12}),frame(.9,[-.12,1.18,.66],[.65,0,-5],{pitch:-.55,lean:.08}),frame(1.08,[-.12,1.02,.72],[.65,0,-7],{pitch:-.15,lean:.24}),frame(1.72,[-.12,1.01,.64],[.65,0,-8],{pitch:-.2,lean:.12}),frame(1.91,[-.12,.84,.73],[.65,0,-10],{pitch:.12,lean:.32}),frame(2.64,[-.12,.82,.65],[.65,0,-11],{pitch:.08,lean:.22}),frame(2.83,[-.12,.64,.74],[.65,0,-13],{pitch:.38,lean:.42}),frame(3.36,[-.12,.63,.66],[.65,0,-14],{pitch:.32,lean:.3}),frame(3.55,[-.12,.46,.76],[.65,0,-18],{pitch:.62,lean:.5}),frame(3.78,[-.12,.40,.92],[.65,0,-18],{pitch:.78,lean:.38})]},
 {id:'chin-stomp',name:'Quick chin kick and grounded saw',duration:3,impact:2.35,releaseAt:2.58,death:'waist',frames:[ready,frame(.14,[-.28,.92,-.12],[.72,0,4],{kick:.38,lean:-.18}),frame(.34,[-.32,.88,-.16],[1.02,.08,-28],{kick:1.25,lean:-.32}),frame(.52,[-.3,.92,-.12],[1.2,.06,-46],{kick:.48,lean:-.2}),frame(.78,[-.18,1,.2],[1.2,-.08,-68],{kick:.08}),frame(1.02,[-.18,1,.3],[1.2,-.38,-90]),frame(1.4,[-.16,.65,.6],[.8,-.38,-90],{lean:.55,travel:.4,pitch:.8}),frame(1.49,[-.16,.65,.6],[.72,-.38,-90],{lean:.5,travel:.48,pitch:.77}),frame(1.65,[-.16,.65,.6],[.72,-.38,-90],{lean:.48,travel:.48,pitch:.75}),frame(1.85,[-.16,.65,.6],[.72,-.38,-90],{lean:.42,travel:.48,pitch:.68}),frame(2.35,[-.16,.65,.6],[.72,-.38,-90],{lean:.32,travel:.48,pitch:.58}),frame(2.58,[-.16,.78,.35],[.72,-.38,-90],{lean:.2,travel:.48,pitch:.42})]},
 {id:'ddt',name:'Running DDT',duration:2.05,impact:1.38,releaseAt:1.62,death:'ddt',frames:[ready,frame(.14,[-.18,1,.34],[.28,0,-6],{left:[.12,1.08,.32],travel:.12,lean:.04}),frame(.32,[-.24,1.12,.3],[.12,.08,-18],{left:[.22,1.02,-.32],travel:.38,hip:.1,lean:.12}),frame(.42,[-.26,1.28,.35],[-.2,0,-40],{left:[.1,1.58,.42],travel:.56,hip:.38,sit:1,dropkick:.85,lean:-.16,pitch:-.2}),frame(.44,[-.26,1.28,.35],[-.2,0,-42],{left:[.1,1.58,.42],travel:.58,hip:.38,sit:1,dropkick:.85,lean:-.16,pitch:-.2}),frame(.56,[-.28,1.42,.36],[-.2,-.05,-15],{left:[.12,1.58,.58],travel:.78,hip:.32,dropkick:.85,bodyRoll:-.45,lean:-.08,pitch:-.3}),frame(.86,[-.3,1.4,.3],[-.22,-.12,0],{left:[.1,1.62,.56],travel:1.08,hip:.20,dropkick:.9,bodyRoll:-1.25,lean:0,pitch:-.25}),frame(1.08,[-.32,1.12,.34],[-.28,-.18,0],{left:[.1,1.38,.42],travel:1.30,hip:-.12,dropkick:.95,bodyRoll:-1.5707963267948966,lean:0,pitch:.3}),frame(1.38,[-.34,.62,.3],[-.3,-.25,0],{left:[.12,1.12,-.12],travel:1.55,hip:-.58,bodyRoll:-1.5707963267948966,lean:0,pitch:.2,dropkick:1}),frame(2.05,[-.18,1,.25],[-.32,-.25,0],{left:[.12,.84,-.2],travel:1.55,hip:-.58,bodyRoll:-1.5707963267948966,lean:0,dropkick:.75})]},
 {id:'shoulder-throw',name:'Casual impale and shoulder toss',duration:1.75,impact:.43,releaseAt:0.58,death:'ragdoll',frames:[ready,frame(.23,[-.15,1.06,.66],[.52,.42,35],{lean:-.08,pitch:-.48}),frame(.3,[-.15,1.12,.68],[.4,.62,55],{pitch:-.7}),frame(.43,[-.15,1.52,.52],[-.35,.62,90],{lean:-.08,pitch:-1.35}),frame(.58,[-.15,1.52,.36],[-.55,.72,105],{lean:-.08,pitch:-1.35}),frame(.76,[-.15,1.46,.28],[-.72,.62,112],{lean:-.06,pitch:-1.2}),frame(1.08,[-.15,1.2,-.08],[-.95,.18,130],{lean:-.04,pitch:-.9}),frame(1.75,[-.18,1,.25],[-1.1,-.08,145])]},
 {id:'punch-decap',name:'Sucker punch and decapitate',duration:2.05,impact:1.5,releaseAt:1.72,death:'neck',frames:[ready,frame(.16,[-.42,.64,-.3],[.7,0,0],{left:[.12,1.12,.34],pitch:1.05,yaw:-.3}),frame(.38,[-.44,.58,-.32],[.7,0,0],{left:[.24,1.02,-.42],pitch:1.15,yaw:-.35,twist:.35,lean:-.12}),frame(.68,[-.42,.55,-.28],[.48,0,-6],{left:[.08,.7,1.02],pitch:1,yaw:-.3,twist:-.2,lean:.18,stomach:1}),frame(.92,[-.4,.58,-.25],[.48,0,-8],{left:[.08,.72,.92],pitch:.9,yaw:-.25,twist:-.1,stomach:1}),frame(1.12,[-.35,.68,-.15],[.48,0,-9],{left:[-.02,.72,.68],pitch:.55,yaw:-.12,twist:0,stomach:1}),frame(1.3,[-.08,1.38,.68],[.48,0,-12],{left:[-.32,1.3,.64],pitch:-.45,yaw:.12,twist:-.05}),frame(1.5,[-.1,1.5,.72],[.48,0,-18],{left:[-.34,1.42,.66],pitch:-.55,yaw:.25,twist:-.12}),frame(2.05,[-.18,1,.25],[.48,0,-20],{left:[-.3,1.32,.62]})]},
 {id:'diagonal-split',name:'Shoulder to opposite waist',duration:1.9,impact:1.2,releaseAt:1.42,death:'diagonal',frames:[ready,frame(.45,[-.3,1.65,.2],[.7,0,0],{pitch:-.75,roll:-.7}),frame(1.2,[.25,.7,.7],[.7,0,-15],{pitch:.7,roll:.7,twist:-.5}),frame(1.42,[.40,.56,.82],[.7,0,-15],{pitch:.85,roll:.85,twist:-.6})]},
 {id:'vertical-split',name:'Vertical split',duration:1.9,impact:1.25,releaseAt:1.47,death:'vertical',frames:[ready,frame(.5,[-.1,1.85,.2],[.7,0,0],{pitch:-1.3}),frame(1.25,[-.1,.65,.65],[.7,0,-12],{lean:.5,pitch:.8}),frame(1.47,[-.1,.48,.82],[.7,0,-12],{lean:.38,pitch:.95})]},
 {id:'lift-split',name:'Horizontal lift and split',duration:3.5,impact:2.8,releaseAt:3.04,death:'waist',frames:[ready,frame(.35,[-.16,.8,.55],[.7,0,0]),frame(.78,[-.16,1.35,.6],[.6,.30,-45],{lean:-.2,pitch:-.6}),frame(.9,[-.16,1.4,.6],[.6,.30,-45],{lean:-.2,pitch:-.6}),frame(1,[-.16,1.4,.6],[.6,.30,-45],{lean:-.2,pitch:-.6}),frame(2.8,[-.16,1.4,.6],[.6,.30,-45],{lean:-.2,pitch:-.6}),frame(3.04,[-.16,1.12,.32],[.6,.30,-45],{lean:-.08,pitch:-.25})]},
 {id:'overhead-slash',name:'Over-shoulder slash',duration:1.65,impact:1.05,releaseAt:1.27,death:'diagonal',frames:[ready,frame(.45,[-.3,1.65,-.25],[.7,0,0],{pitch:-1.8,twist:.5}),frame(1.05,[-.1,.95,.75],[.7,0,-18],{pitch:.6,twist:-.6}),frame(1.27,[-.1,.75,.92],[.7,0,-18],{pitch:.8,twist:-.7})]},
 {id:'stuck-boot',name:'Stuck saw and boot release',duration:3.35,impact:2.9,releaseAt:3.35,death:'collapse',frames:[ready,frame(.45,[-.15,1,.65],[.7,0,-10]),frame(1.1,[-.15,1,.45],[.6,0,10],{lean:-.2}),frame(1.35,[-.15,1,.6],[.68,0,-8],{kick:.28,lean:-.12}),frame(1.52,[-.15,1,.58],[.72,.02,-12],{kick:.92,lean:-.24,pitch:.32}),frame(1.7,[-.15,1,.48],[.66,0,-8],{kick:.18,lean:-.08}),frame(1.88,[-.15,1,.62],[.72,.02,-15],{kick:.82,lean:-.26,pitch:.38}),frame(2.08,[-.15,1,.46],[.66,0,-8],{kick:.12,lean:-.08}),frame(2.26,[-.15,1,.64],[.76,.04,-18],{kick:.9,lean:-.3,pitch:.42}),frame(2.48,[-.15,1,.36],[.72,.02,-12],{kick:.08,lean:-.08}),frame(2.68,[-.15,.9,.2],[.82,.08,-24],{knee:.7,lean:-.4,pitch:.9}),frame(2.9,[-.15,1,.25],[1.12,.12,-35],{kick:1.45,lean:-.48,pitch:1.25}),frame(3.35,[-.15,1,.2],[1.5,-.15,-75])]},
 {id:'eye-poke',name:'Eye poke, chase and shoulder-to-waist cut',duration:3.5,impact:2.85,releaseAt:3.05,death:'diagonal',frames:[ready,frame(.18,[-.28,.68,-.1],[.52,0,0],{left:[.38,1.12,-.5],pitch:.45,yaw:-.15,lean:-.1}),frame(.42,[-.22,.7,-.05],[.4,0,5],{left:[.06,1.64,.7],pitch:.5,yaw:-.12,lean:.04}),frame(.65,[-.2,.82,.08],[1.1,0,0],{left:[.06,1.58,.64],blind:1,travel:.05}),frame(1,[-.22,.92,.24],[1.1,0,0],{left:[.12,1.28,.3],blind:1,travel:.18,lean:.12}),frame(1.6,[-.22,.96,.3],[.95,0,0],{left:[.2,.9,-.15],blind:1,travel:.55,lean:.15}),frame(2.2,[-.35,1.65,-.2],[.68,0,0],{left:[.08,1.28,.35],blind:1,travel:1,pitch:-.8,roll:-.55,lean:-.15}),frame(2.55,[.2,.8,.75],[.4,0,-18],{left:[.1,1.12,-.15],blind:1,travel:1.12,pitch:.8,roll:.62,lean:.28}),frame(2.85,[.25,.55,.78],[.35,0,-25],{left:[.08,1.08,-.2],blind:1,travel:1.15,pitch:.9,roll:.7,lean:.35}),frame(3.5,[-.18,.9,.25],[.35,0,-28],{left:[.1,1.1,-.15],travel:1.15,pitch:.7,roll:.55})]},
 {id:'throw-kick-retrieve',name:'Saw throw, flying kick and retrieve',duration:3.4,impact:2.65,releaseAt:2.8,death:'collapse',frames:[ready,
  frame(.22,[-.24,1.48,-.35],[1.05,0,0],{left:[.25,1.25,.12],lean:-.18,pitch:-.4}),
  frame(.38,[-.16,1.25,.65],[1.05,0,-4],{left:[.28,1.1,.15],lean:.18}),
  frame(.68,[-.24,1.1,.25],[.80,0,-8],{left:[.30,1.2,.25],travel:.25,lean:.22}),
  frame(.78,[-.28,1.2,.05],[.65,0,-9],{left:[.30,1.25,.3],travel:.4,lean:.25}),
  frame(.9,[-.30,1.3,.05],[.40,0,-10],{left:[.30,1.4,.18],travel:.65,hip:.38,knee:.7,lean:-.12}),
  frame(1.18,[-.32,1.3,-.1],[.20,0,-18],{left:[.32,1.4,.2],travel:.85,hip:.45,kick:1.15,lean:-.28}),
  frame(1.55,[-.28,1.02,.25],[0,0,0],{left:[.30,1.05,.4],travel:1.05,hip:-.18,knee:.4,lean:.35}),
  frame(1.85,[-.16,.65,.5],[0,0,0],{left:[.12,.73,.56],travel:1.05,hip:-.22,lean:.65,pitch:1.1}),
  frame(2.05,[-.16,.62,.48],[0,0,0],{left:[.12,.70,.54],travel:1.05,hip:-.22,lean:.65,pitch:1.1}),
  frame(2.35,[-.18,.86,.25],[0,0,0],{left:[.10,.94,.31],travel:1.05,hip:-.12,lean:.3,pitch:.65}),
  frame(2.65,[-.20,1.12,.02],[0,0,0],{left:[.08,1.20,.08],travel:1.05,lean:-.15,pitch:.25}),
  frame(3.4,[-.18,1,.25],[0,0,0],{travel:1.05})]},
 {id:'roundhouse',name:'Roundhouse kick',duration:.82,impact:.46,releaseAt:0.82,death:'collapse',frames:[ready,frame(.16,[-.22,1,.1],[.7,0,0],{twist:1.1,hip:.12}),frame(.30,[-.32,1.15,-.15],[.7,0,-15],{twist:5.5,hip:.3,kick:.05,pitch:.55}),frame(.38,[-.32,1.15,-.15],[.65,.02,-18],{twist:6.283,hip:.34,kick:.08,pitch:.72}),frame(.46,[-.32,.85,-.15],[.4,.1,-35],{twist:6.283,hip:.34,kick:1.4,pitch:1.1}),frame(.62,[-.18,.82,.25],[1.05,-.1,-65],{twist:6.283,hip:.20,kick:.35}),frame(.82,[-.18,1,.25],[1.35,-.1,-85],{twist:6.283})]}
 ,...EXTENDED_FINISHERS
]);
export const finisherById=id=>FINISHERS.find(f=>f.id===id);
export function sampleFinisher(id,time,role=null){
 const clip=finisherById(id);if(!clip)return null;
 const out=sampleFrames(role==='companion'&&clip.companionFrames?clip.companionFrames:clip.frames,time);
 if(id==='rock-paper-scissors')out.left=[.25,.85,.1];
 if(id==='lift-split'){
  const weight=Math.max(0,Math.min(1,(time-.35)/.43));
  const sway=Math.sin((time-.35)*7.5)*weight,rock=Math.sin((time-.35)*7.5+Math.PI/2)*weight;
  out.hand[0]+=sway*.045;out.hand[1]+=rock*.025;out.hand[2]+=sway*.04;
  out.yaw+=sway*.12;out.roll+=rock*.08;out.pitch+=sway*.06;
 }
 if(id==='stuck-boot'){
  // Repeat a closed, level tug while the boots pump independently.
  const start=.5,end=1.32,period=end-start;
  const phase=start+((Math.max(start,Math.min(time,clip.impact))-start)%period);
  const tug=sampleFrames([frame(start,[-.15,1,.55],[.62,0,-10]),frame(1.1,[-.15,1,.35],[.42,0,10]),frame(end,[-.15,1,.55],[.62,0,-10])],phase);
  const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
  const entry=smooth(time/start),release=smooth((time-clip.impact)/(clip.duration-clip.impact));
  const weight=entry*(1-release);
  for(const key of ['hand','pitch','yaw','roll'])out[key]=Array.isArray(out[key])?out[key].map((v,i)=>v+(tug[key][i]-v)*weight):out[key]+(tug[key]-out[key])*weight;
  if(time<=clip.impact){
   out.enemy[0]=.72+((out.hand[2]+.07)-.72)*entry;
   out.enemy[1]*=1-entry;
   out.enemy[2]+= (tug.enemy[2]-out.enemy[2])*entry;
  }
 }
 return out;
}
function sampleFrames(keys,time){
 let a=keys[0],b=a;
 for(let i=1;i<keys.length;i++){b=keys[i];if(time<=b.t)break;a=b;}
 let t=a===b?0:Math.max(0,Math.min(1,(time-a.t)/(b.t-a.t)));t=t*t*(3-2*t);
 const defaults={hand:[-.18,1,.25],left:null,enemy:[.72,0,0],kick:0,knee:0,dropkick:0,sit:0,stomach:0,bodyRoll:0,lean:0,twist:0,hip:0,pitch:0,yaw:0,roll:0,travel:0,blind:0,sweep:0,sawGround:0,armProp:0,gesture:0};const out={};
 for(const [k,v]of Object.entries(defaults)){const av=a[k]??v,bv=b[k]??v;if(k==='left'){out[k]=av&&bv?av.map((n,i)=>n+(bv[i]-n)*t):av||bv;continue;}out[k]=Array.isArray(v)?(av||v).map((n,i)=>n+((bv||v)[i]-n)*t):av+(bv-av)*t;}
 return out;
}
export function combatEnemyKind(enemy){const ref=enemy?.currentState?.animation?.model?.ref||'';return /^rtg-enemy-(husk|husk-fast|couchrobot)$/.exec(ref)?.[1]||null;}

export function throwKickSawState(time){
 const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
 return {detached:time>=.38&&time<2.65,flight:ease((time-.38)/.30),pull:ease((time-2.05)/.60),grip:ease((time-1.7)/.35)};
}
