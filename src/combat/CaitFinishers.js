// Cait receives Rob's handoff, then performs an unarmed finish. Metres/seconds.
const frame=(t,hand,extra={})=>({t,hand,enemy:[-1.3,0,0],left:[.22,1.15,.3],...extra});
const handoff=duration=>[
 {t:0,hand:[-.18,1,.25],enemy:[.68,0,0]},
 {t:.35,hand:[-.38,.68,-.2],left:[.12,1.25,.68],enemy:[.55,0,-8],pitch:.8},
 {t:.7,hand:[-.38,.68,-.2],left:[.12,1.25,.4],enemy:[.3,0,-12],pitch:.8,twist:.4},
 {t:1.1,hand:[-.38,.68,-.2],left:[.25,1.2,-.4],enemy:[-.35,0,-12],pitch:.8,twist:1.1},
 {t:1.5,hand:[-.35,.8,-.12],left:[.25,1.1,-.3],enemy:[-.84,0,0],pitch:.6},
 {t:duration,hand:[-.28,.8,.1],left:[.25,.9,.1],enemy:[-.84,0,0],pitch:.5}
];
const intro=[frame(0,[-.2,1,.15]),frame(1.4,[-.2,1.3,.35])];
const rest=t=>frame(t,[-.2,1,.15],{left:[.2,1,.15]});
const define=(id,name,impact,duration,action,extra={})=>({id:'cait-'+id,name:'Cait — '+name,impact,duration,releaseAt:duration-.15,death:'collapse',zombieOnly:true,companion:true,caitStylized:true,events:[{time:impact,kind:'punch'}],frames:handoff(duration),companionFrames:[...intro,...action,rest(duration-.15),rest(duration)],...extra});
export const CAIT_FINISHERS=[
 define('chest-punch','upward chest punch, withdraw and drop',2.02,4.15,[frame(1.75,[-.24,1.05,-.22],{twist:.28}),frame(2.02,[-.06,1.52,.88],{lean:.14,twist:-.18}),frame(2.24,[-.06,1.52,.88],{lean:.14}),frame(2.65,[-.2,1.3,.2],{lean:-.08}),frame(3.1,[-.2,1.3,.2]),frame(3.25,[-.22,1.14,.24]),frame(3.45,[-.22,.95,.2])],{withdrawAt:2.24,withdrawEnd:2.65,dropAt:3.25}),
 define('heart-pull','chest grab, pulsing hold and drop',2.5,4.15,[frame(1.75,[-.24,1.28,-.16],{twist:.2}),frame(2,[-.06,1.28,.69],{lean:.12}),frame(2.3,[-.06,1.28,.69],{lean:.12}),frame(2.5,[-.2,1.32,.15],{lean:-.12,twist:.15}),frame(2.95,[-.2,1.32,.15]),frame(3.25,[-.22,1.14,.24]),frame(3.45,[-.22,.95,.2])],{contactAt:2,withdrawAt:2.3,withdrawEnd:2.5,dropAt:3.25,events:[{time:2,kind:'punch'},{time:2.5,kind:'pull'}]}),
 define('head-toss','head pull and casual toss',2.2,3.25,[frame(1.8,[-.08,1.65,.66],{left:[.18,1.2,.4]}),frame(2.2,[-.08,1.91,.6]),frame(2.48,[-.2,1.85,.05]),frame(2.62,[-.25,1.7,-.45]),frame(2.85,[-.25,1.2,-.18])],{detachAt:2.2,tossAt:2.62,events:[{time:2.2,kind:'pull'},{time:2.62,kind:'throw'}]}),
 define('arm-pull','two braced boot pushes and arm pull',3.05,3.85,[frame(1.8,[-.26,1.28,.65],{left:[.26,1.28,.65]}),frame(2,[-.28,1.28,.65],{left:[.28,1.28,.65],knee:.8,lean:-.12}),frame(2.2,[-.32,1.25,.52],{left:[.32,1.25,.52],kick:.55,lean:-.25}),frame(2.4,[-.36,1.25,.42],{left:[.36,1.25,.42],kick:.75,lean:-.35}),frame(2.62,[-.28,1.28,.58],{left:[.28,1.28,.58],kick:.4,knee:.15,lean:-.18}),frame(2.88,[-.4,1.25,.35],{left:[.4,1.25,.35],kick:.72,lean:-.38}),frame(3.05,[-.55,1.25,.1],{left:[.55,1.25,.1],kick:.85,lean:-.4}),frame(3.3,[-.55,1.05,.05],{left:[.55,1.05,.05],knee:.5,lean:-.12})],{detachAt:3.05,braceAt:2.1,pushTimes:[2.4,3.05],events:[{time:2.4,kind:'push'},{time:3.05,kind:'pull'}]}),
 define('head-crush','two-arm head crush',2.3,2.95,[frame(1.85,[-.38,1.65,.65],{left:[.38,1.65,.65]}),frame(2.15,[-.3,1.65,.65],{left:[.3,1.65,.65]}),frame(2.3,[-.06,1.65,.65],{left:[.06,1.65,.65],lean:.1}),frame(2.55,[-.2,1.35,.3],{left:[.2,1.35,.3]})]),
 define('chest-split','two-handed chest split',2.6,3.55,[frame(1.7,[-.18,1.25,.1],{left:[.18,1.25,.1]}),frame(1.95,[-.09,1.28,.68],{left:[.09,1.28,.68],lean:.16}),frame(2.25,[-.09,1.28,.68],{left:[.09,1.28,.68],lean:.16}),frame(2.6,[-.35,1.32,.46],{left:[.35,1.32,.46],lean:-.12}),frame(2.9,[-.5,1.25,.15],{left:[.5,1.25,.15],lean:-.16}),frame(3.15,[-.3,1,.12],{left:[.3,1,.12]})],{contactAt:1.95,tossAt:2.95,events:[{time:1.95,kind:'punch'},{time:2.6,kind:'pull'}]}),
 define('overhead-split','overhead lift, split and discard',2.8,3.8,[frame(1.7,[-.22,1.15,.65],{left:[.22,1.15,.65],hip:-.18}),frame(2.15,[-.24,1.85,.3],{left:[.24,1.85,.3]}),frame(2.55,[-.28,2,.12],{left:[.28,2,.12]}),frame(2.8,[-.48,1.95,-.15],{left:[.48,1.95,.45]}),frame(3.1,[-.55,1.5,-.45],{left:[.55,1.5,.65]}),frame(3.4,[-.25,1.05,.1],{left:[.25,1.05,.1]})],{lift:true,tossAt:3.1,events:[{time:2.8,kind:'pull'},{time:3.1,kind:'throw'}]}),
 define('knee-stomp','knee kick and grounded head stomp',3.05,3.65,[frame(1.72,[-.2,1.2,.1],{knee:.45}),frame(1.88,[-.2,1.2,.1],{kick:.45}),frame(2.15,[-.2,1.2,.1]),frame(2.65,[-.25,1.2,.1],{knee:.75}),frame(2.85,[-.25,1.2,.1],{knee:.75}),frame(3.05,[-.2,1.1,.2],{lean:.2}),frame(3.28,[-.2,1.1,.2])],{kneeAt:1.88,events:[{time:1.88,kind:'kick'},{time:3.05,kind:'stomp'}]}),
 define('high-head-kick','high side kick and head launch',2.12,2.95,[frame(1.75,[-.25,1.3,.12],{left:[.25,1.3,.12],knee:.95,twist:.2}),frame(2.12,[-.28,1.35,-.1],{left:[.25,1.35,.1],kick:1.5,lean:-.3,twist:.28}),frame(2.35,[-.22,1.2,.1],{knee:.8,twist:.15}),frame(2.6,[-.2,1,.1])],{detachAt:2.12,tossAt:2.12,events:[{time:2.12,kind:'kick'}]}),
 define('flying-mount','flying kick, mount and punches',3.85,4.5,[frame(1.65,[-.25,1.2,.15],{enemy:[-1.45,0,0],hip:-.16,knee:.4}),frame(1.9,[-.25,1.3,.1],{enemy:[-1.4,.3,0],knee:.8}),frame(2.12,[-.25,1.3,-.12],{enemy:[-1.3,.18,0],kick:1.05,lean:-.22}),frame(2.4,[-.25,.85,.4],{enemy:[-.84,.12,0],knee:.7,lean:.4}),frame(2.6,[-.2,.6,.5],{enemy:[-.84,0,0],hip:-.55,lean:.55}),...[2.85,3.1,3.35,3.6,3.85].flatMap((t,i)=>[frame(t-.12,i%2?[-.2,.45,.65]:[-.2,1.05,.1],{enemy:[-.84,0,0],left:i%2?[.2,1.05,.1]:[.2,.45,.65],hip:-.55,lean:.5}),frame(t,[-.2,.38,.7],{enemy:[-.84,0,0],left:[.2,.38,.7],hip:-.55,lean:.7})]),frame(4.1,[-.2,.75,.3],{enemy:[-.84,0,0],hip:-.3,lean:.3})],{kickAt:2.12,punchTimes:[2.85,3.1,3.35,3.6,3.85],events:[{time:2.12,kind:'kick'},...[2.85,3.1,3.35,3.6,3.85].map(time=>({time,kind:'punch'}))]}),
 define('wall-kick','turning side kick',2.15,2.85,[frame(1.8,[-.25,1.28,.1],{left:[.25,1.35,.15],twist:.9,knee:.85}),frame(2.15,[-.25,1.25,-.1],{left:[.25,1.3,.1],twist:1.1,kick:1.1,lean:-.22}),frame(2.42,[-.2,1.2,.1],{twist:.5,knee:.7}),frame(2.6,[-.2,1,.15])],{events:[{time:2.15,kind:'kick'}],wallLaunch:true})
];
export const caitFinisher=id=>CAIT_FINISHERS.find(f=>f.id===id);

// Duck under the departing zombie rather than let the kick carry it through Rob.
const wallKick=CAIT_FINISHERS.find(f=>f.wallLaunch);
wallKick.frames.splice(5,0,{t:1.9,hand:[-.38,.55,-.2],left:[.25,.6,.1],enemy:[-.84,0,0],hip:-.5,lean:.65,pitch:1});
wallKick.frames.at(-1).hip=-.5;wallKick.frames.at(-1).lean=.65;
// Close to striking distance before the hands extend; retreat with the pull.
for(const clip of CAIT_FINISHERS){
 const distance={'cait-high-head-kick':.25,'cait-chest-split':.18,'cait-chest-punch':.30,'cait-heart-pull':.24,'cait-head-toss':.15,'cait-arm-pull':.10,'cait-head-crush':.22}[clip.id];
 if(!distance)continue;
 for(const pose of clip.companionFrames){
  const approach=Math.max(0,Math.min(1,(pose.t-1.4)/.35));
  const retreat=Math.max(0,Math.min(1,(pose.t-clip.impact-.15)/.35));
  pose.enemy=[-1.3+distance*approach*(1-retreat),0,0];
 }
}

// Give the lifted victim genuine overhead clearance in gameplay, not only in rendering.
const overhead=CAIT_FINISHERS.find(f=>f.id==='cait-overhead-split');
overhead.frames.splice(5,0,{...overhead.frames[4],t:1.75,enemy:[-1.1,.12,0]},{...overhead.frames[4],t:2.3,enemy:[-1.3,.65,0]});
overhead.frames.at(-1).enemy=[-1.3,.65,0];

// Finish rising where the mount landed; do not slide back to the handoff origin.
const mount=CAIT_FINISHERS.find(f=>f.id==='cait-flying-mount');
for(const pose of mount.companionFrames)if(pose.t>=4.1)pose.enemy=[-.84,0,0];

// The chest prop drops from a stable standing position; only the arm relaxes afterward.
for(const id of ['cait-chest-punch','cait-heart-pull']){
 const f=CAIT_FINISHERS.find(f=>f.id===id),drop=f.companionFrames.find(p=>p.t===f.dropAt);
 for(const pose of f.companionFrames)if(pose.t>=f.dropAt)pose.enemy=[...drop.enemy];
}
const armPull=CAIT_FINISHERS.find(f=>f.id==='cait-arm-pull');
// Let the torso give under each slow push while both hands retain their grips.
armPull.frames.splice(5,0,...[[2.1,-.84],[2.4,-.80],[2.62,-.84],[3.05,-.78]].map(([t,x])=>({...armPull.frames[4],t,enemy:[x,0,0]})));
armPull.frames.at(-1).enemy=[-.78,0,0];
