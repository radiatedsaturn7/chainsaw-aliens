export function sculptEmployeeWorkstation({sweep,section:S,housing:H,rod:R,hose,detail}){
 const b='body',tag='power';
 // Skin bridges the collar to the head, blending through the nodding neck.
 const neck=[[[0,1.43,.035],[.060,.057],0],[[0,1.47,.075],[.058,.052],.3],[[0,1.50,.12],[.055,.05],.7],[[0,1.54,.15],[.055,.052],1]];
 sweep('skin',neck.map(([p,r,w])=>({...S(p,r),weights:[[b,1-w],['head',w]].filter(([,v])=>v>0)})),b,tag,detail+4);
 H([0,1.04,.48],1.05,.10,.55,b,tag);
 // The monitor belongs to the desk, not the patient's nodding head.
 H([0,1.10,.65],.25,.035,.20,b,tag,'steel');
 R([0,1.11,.65],[0,1.28,.65],.036,'steel',b,tag);
 H([0,1.47,.64],.62,.45,.27,b,tag);
 // Screen faces the seated worker, toward -Z.
 H([0,1.47,.495],.54,.36,.025,b,tag,'rubber');
 H([0,1.47,.475],.48,.30,.015,b,tag,'optic');
 if(detail>6)for(const x of [-.18,-.12,-.06,0,.06,.12,.18])H([x,1.47,.785],.017,.24,.012,b,tag,'rubber');
 hose([[.17,1.28,.67],[.27,1.20,.69],[.34,1.08,.67],[.36,.93,.45]],b,tag,.014);
 H([0,1.104,.34],.57,.035,.21,b,tag,'rubber');
 if(detail<=6)for(let row=0;row<3;row++)H([0,1.125,.31+row*.06],.48,.015,.04,b,tag,'paint');
 else for(let row=0;row<3;row++)for(let col=0;col<8;col++){
  const x=(col-3.5)*.062,z=.31+row*.06;
  sweep('paint',[S([x,1.115,z],[.027,.023],.3),S([x,1.131,z],[.025,.021],.3),S([x,1.131,z],[.001,.001],.3)],b,tag,8);
 }
 H([0,1.125,.47],.25,.015,.032,b,tag,'paint');
}
