// Segmented mannequin hands over an articulated steel linkage. Exterior and
// inner parts share pivots so burning the shell does not detach the fingers.
export function sculptDisplayHands({joint,sweep,section:S,rod:R,housing:H}){
 for(const side of [-1,1]){
  const arm='arm'+(side<0?'L':'R'),hand=arm+'Hand',x=side*.17,y=1.09,z=.1;
  joint(hand,[x,y,z],arm+'Tip');
  sweep('plastic',[
   S([x,y,z-.012],[.024,.021],.6),S([x,y,z+.025],[.043,.024],.6),
   S([x,y,z+.065],[.047,.022],.6),S([x,y,z+.085],[.043,.017],.6)
  ],hand,'exterior',12);
  H([x,y,z+.035],.058,.025,.09,hand,'joints','steel');
  for(let i=0;i<4;i++){
   const fx=x+(i-1.5)*.025,fz=z+.08,len=[.068,.084,.078,.059][i],finger=arm+'Finger'+i;
   joint(finger,[fx,y,fz],hand);
   sweep('plastic',[
    S([fx,y,fz],[.010,.012],.6),S([fx,y,fz+.018],[.011,.013],.6),
    S([fx,y-.006,fz+len*.55],[.010,.011],.6),S([fx,y-.018,fz+len],[.007,.008],.8),
    S([fx,y-.02,fz+len+.004],[.001,.001],1)
   ],finger,'exterior',8);
   R([fx,y,fz],[fx,y-.018,fz+len],.005,'steel',finger,'joints');
  }
  const thumb=arm+'Thumb',tx=x-side*.039;
  joint(thumb,[tx,y-.006,z+.025],hand);
  const points=[[tx,y-.006,z+.025],[tx-side*.025,y-.012,z+.045],[tx-side*.03,y-.025,z+.077],[tx-side*.02,y-.032,z+.09]];
  sweep('plastic',points.map((p,i)=>S(p,i===3?[.002,.002]:[.014,.013],.65)),thumb,'exterior',8);
  R(points[0],points[2],.006,'steel',thumb,'joints');
 }
}
