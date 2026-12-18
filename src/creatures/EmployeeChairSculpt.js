// Five-spoke powered office-chair base with paired caster tires. Keep the
// existing wheel radius so accepted-travel rotation remains physically scaled.
export function sculptEmployeeChair({joint,sweep,section:S,rod:R,housing:H,hose,detail}){
 const b='body';
 R([0,.22,0],[0,.79,0],.065,'steel',b,'wheels');
 R([0,.27,0],[0,.53,0],.095,'rubber',b,'wheels');
 for(let i=0;i<5;i++){
  const a=i/5*Math.PI*2,x=Math.sin(a)*.43,z=Math.cos(a)*.43,n='wheelCaster'+i;
  // Curved load-bearing spoke descends from the central hub to caster fork.
  sweep('steel',[[[0,.33,0],[.08,.055]],[[x*.35,.32,z*.35],[.075,.05]],[[x*.78,.27,z*.78],[.060,.04]],[[x,.23,z],[.045,.035]]].map(([p,r])=>S(p,r,.4)),b,'wheels',detail);
  const fork='casterFork'+i;
  joint(fork,[x,.12,z],b);joint(n,[x,.12,z],fork);
  for(const side of [-1,1]){
   R([x+side*.035,.12,z],[x+side*.085,.12,z],.12,'rubber',n,'wheels');
   if(detail>6)R([x+side*.085,.12,z],[x+side*.093,.12,z],.057,'steel',n,'wheels');
   R([x+side*.10,.12,z],[x+side*.10,.225,z],.018,'steel',fork,'wheels');
  }
  R([x-.10,.225,z],[x+.10,.225,z],.025,'steel',fork,'wheels');
  R([x,.23,z],[x,.29,z],.035,'steel',b,'wheels');
 }
 H([0,.705,0],.60,.08,.54,b,'power','steel');
 sweep('rubber',[S([0,.78,-.32],[.25,.045],.55),S([0,.79,-.23],[.35,.075],.55),S([0,.78,.20],[.36,.065],.55),S([0,.755,.33],[.30,.035],.55)],b,'power',detail+6);
 // Continuous padded back curves around the slumped torso; rear frame is
 // distinct from the upholstery and carries the exposed electrical pack.
 sweep('rubber',[[.84,.26,-.29,.055],[.95,.31,-.32,.07],[1.15,.33,-.34,.075],[1.37,.30,-.35,.065],[1.48,.22,-.33,.035]].map(([y,w,z,d])=>S([0,y,z],[w,d],.6)),b,'power',detail+6);
 for(const side of [-1,1]){
  R([side*.23,.72,-.25],[side*.25,1.35,-.42],.025,'steel',b,'power');
  R([side*.33,.78,.03],[side*.34,1.04,.13],.022,'steel',b,'power');
  H([side*.34,1.05,.12],.10,.055,.36,b,'power','rubber');
  hose([[side*.10,1.2,-.45],[side*.27,1.1,-.44],[side*.24,.82,-.38],[side*.10,.71,-.24]],b,'power',.018);
 }
 H([0,1.10,-.46],.32,.38,.16,b,'power');
 for(const y of [1.01,1.065,1.12])H([0,y,-.55],.23,.018,.015,b,'power','rubber');
 H([.09,1.22,-.55],.045,.045,.02,b,'power','optic');
}
