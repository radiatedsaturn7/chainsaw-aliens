// Pressure vessels, retaining straps and a shared manifold. These remain core
// geometry; the articulated discharge hose belongs to the existing nozzle rig.
export function sculptExtinguisherTanks({sweep,section:S,rod:R,housing:H,hose,detail}){
 const bone='body',tag='core',z=-.46;
 for(const side of [-1,1]){
  const x=side*.30;
  const rings=[[.60,.035],[.62,.10],[.66,.155],[.72,.183],[.80,.19],[1.57,.19],[1.65,.18],[1.71,.145],[1.75,.08],[1.77,.045]];
  sweep('paint',rings.map(([y,r])=>({...S([x,y,z],[r,r]),tangent:[0,1,0]})),bone,tag,detail+8);
  // Rubber-lined straps clasp the complete vessel, with rear fastening tabs.
  for(const y of [.86,1.48]){
   sweep('rubber',[S([x,y-.035,z],[.195,.195]),S([x,y+.035,z],[.195,.195])],bone,tag,detail+8);
   sweep('steel',[S([x,y-.025,z],[.202,.202]),S([x,y+.025,z],[.202,.202])],bone,tag,detail+8);
   H([x,y,z-.207],.12,.085,.04,bone,tag,'steel');
   if(detail>6)for(const dx of [-.038,.038])R([x+dx,y,z-.22],[x+dx,y,z-.25],.012,'steel',bone,tag);
   H([x,y,-.25],.11,.09,.17,bone,tag,'steel');
  }
  // Narrow neck, shutoff valve and guarded connection to the manifold.
  R([x,1.74,z],[x,1.84,z],.045,'steel',bone,tag);
  R([x-.065,1.82,z],[x+.065,1.82,z],.026,'steel',bone,tag);
  R([x,1.82,z],[x,1.88,z],.016,'steel',bone,tag);
  R([x-.065,1.88,z],[x+.065,1.88,z],.014,'paint',bone,tag);
  sweep('steel',[[x,1.81,z],[x,1.89,z-.08],[side*.16,1.91,z-.11],[side*.07,1.91,z-.11]].map(p=>S(p,[.022,.022])),bone,tag,detail);
  // Lower pickup pipes join a serviceable rear pressure assembly.
  hose([[x,.65,z],[x,.56,z-.12],[side*.15,.54,z-.18],[side*.08,.59,z-.18]],bone,tag,.034);
  R([x,.64,z],[x,.57,z-.06],.045,'steel',bone,tag);
 }
 R([-.10,1.91,z-.11],[.10,1.91,z-.11],.04,'steel',bone,tag);
 H([0,.64,z-.17],.22,.17,.13,bone,tag,'steel');
 // Pressure-gauge face is recessed in a rim and oriented toward the rear.
 const gz=z-.25;
 sweep('steel',[[gz,.06],[gz-.02,.073],[gz-.035,.073],[gz-.035,.055],[gz-.02,.055]].map(([depth,r])=>({...S([0,.68,depth],[r,r]),tangent:[0,0,1]})),bone,tag,detail+8);
 R([0,.68,gz],[0,.68,gz-.022],.052,'rubber',bone,tag);
 R([0,.68,gz-.026],[-.028,.711,gz-.026],.004,'steel',bone,tag);
 for(let i=0;i<5;i++){const a=(-.8+i*.4)*Math.PI;R([Math.sin(a)*.041,.68+Math.cos(a)*.041,gz-.026],[Math.sin(a)*.047,.68+Math.cos(a)*.047,gz-.026],.0025,'steel',bone,tag);}
}
