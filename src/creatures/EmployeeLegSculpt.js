// Seated, clothed lower body is retained by the workstation foot support.
// Bend rings keep thigh/knee/calf continuous instead of intersecting cylinders.
export function sculptEmployeeLegs({joint,sweep,section:S,housing:H,rod:R,detail}){
 for(const side of [-1,1]){
  const x=side*.17,upper='seatedThigh'+side,lower='seatedCalf'+side;
  joint(upper,[x,.85,.04],'body');joint(lower,[x,.72,.42],upper);
  const rings=[
   [[x,.85,.04],[.115,.105],0],[[x,.84,.16],[.12,.105],0],
   [[x,.81,.29],[.105,.10],.12],[[x,.77,.39],[.10,.095],.35],
   [[x,.71,.44],[.096,.09],.6],[[x,.63,.46],[.083,.079],.85],
   [[x,.53,.47],[.073,.072],1],[[x,.43,.48],[.067,.061],1],
   [[x,.39,.48],[.071,.063],1]
  ];
  const relief=([px,y,z])=>[px,y,z+.004*Math.sin(y*91+side)*Math.max(0,1-Math.abs(y-.48)/.12)];
  sweep('fabric',rings.map(([p,r,w])=>({...S(p,r,.8),deform:relief,weights:[[upper,1-w],[lower,w]].filter(([,v])=>v>0)})),upper,'power',detail+6);
  // A shaped heel, instep and toe sit above a continuous dark sole.
  sweep('rubber',[[.38,.065,.035,.34],[.43,.081,.055,.35],[.50,.085,.07,.35],[.60,.083,.05,.33],[.69,.07,.035,.325],[.73,.025,.02,.325]].map(([z,w,h,y])=>S([x,y,z],[w,h],.7)),lower,'power',detail+6);
  H([x,.291,.55],.18,.025,.37,lower,'power','rubber');
  if(detail>6)for(let i=0;i<3;i++)R([x-.045,.407-i*.01,.49+i*.025],[x+.045,.407-i*.01,.49+i*.025],.004,'fabric',lower,'power');
  // Mechanical retention strap makes permanent chair assimilation readable.
  sweep('steel',[S([x,.425,.48],[.074,.068]),S([x,.447,.48],[.074,.068])],lower,'power',detail+4);
  R([side*.10,.50,.06],[side*.10,.275,.52],.021,'steel','body','power');
 }
 H([0,.265,.55],.60,.035,.43,'body','power','steel');
 if(detail>6)for(let i=0;i<5;i++)H([0,.289,.39+i*.075],.55,.009,.016,'body','power','rubber');
}
