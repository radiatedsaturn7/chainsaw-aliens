// Machined bearing covers on existing hinge axes. Each cover belongs entirely
// to its articulated link; it never bridges two independently rotating bones.
export function sculptDemolisherBearing({sweep,section:S,detail,side,y,z,bone,component,radius:r}){
 const x=side*.67,tangent=[side,0,0];
 const rings=[[-.19,.001],[-.185,.84],[-.14,1], [.14,1],[.16,1.18],[.205,1.18],[.22,1.04],[.22,.72],[.205,.62],[.205,.001]];
 sweep('steel',rings.map(([dx,k])=>({...S([x+side*dx,y,z],[r*k,r*k]),tangent})),bone,component,detail===12?16:10);
 // Recessed painted cap, with a separate steel perimeter remaining visible.
 sweep('paint',[[.206,.001],[.208,.57],[.216,.57],[.216,.001]].map(([dx,k])=>({...S([x+side*dx,y,z],[r*k,r*k],.65),tangent})),bone,component,detail===12?12:8);
 if(detail<12)return;
 for(let i=0;i<6;i++){
  const angle=i*Math.PI/3,cy=y+Math.cos(angle)*r*.89,cz=z+Math.sin(angle)*r*.89;
  sweep('steel',[[.221,.001],[.223,r*.075],[.233,r*.075],[.235,.001]].map(([dx,k])=>({...S([x+side*dx,cy,cz],[k,k],.8),tangent})),bone,component,6);
 }
}
