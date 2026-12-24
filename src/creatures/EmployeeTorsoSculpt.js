// Seated shirt silhouette with a forward neck, compressed waist folds and
// physical chair-interface ports. Keep the established shoulder/head pivots.
export function sculptEmployeeTorso({sweep,section:S,rod:R,housing:H,hose,model,detail}){
 const b='body',tag='power';
 model.materials.push({id:'employee-cloth-trim',name:'Worn shirt buttons and trim',color:'#77716a',automotive:{preset:'gltf-pbr',roughness:.94,metalness:0}});
 const folds=([x,y,z])=>{
  const front=Math.max(0,Math.min(1,(z-.04)/.09)),waist=Math.max(0,1-Math.abs(y-.94)/.13);
  return [x,y,z+front*waist*(.008*Math.sin(y*110+x*9)+.004*Math.sin(y*53-x*17))];
 };
 const rings=[[.81,.17,.0,.11],[.85,.20,-.02,.13],[.93,.19,-.035,.145],[1.02,.17,-.025,.15],[1.12,.18,-.015,.16],[1.23,.21,.0,.155],[1.31,.235,.015,.14],[1.36,.215,.02,.115],[1.40,.15,.03,.085],[1.435,.062,.035,.060]];
 sweep('fabric',rings.map(([y,w,z,d])=>({...S([0,y,z],[w,d],.8),deform:folds})),b,tag,detail*2);
 for(const side of [-1,1]){
  sweep('fabric',[[[side*.055,1.425,.075],[.015,.012]],[[side*.11,1.395,.105],[.030,.015]],[[side*.09,1.34,.15],[.025,.012]],[[side*.058,1.30,.168],[.002,.002]]].map(([p,r])=>S(p,r,.45)),b,tag,detail);
  // Rear fixation pads join tissue/clothing to the chair's service harness.
  H([side*.12,1.20,-.18],.08,.09,.035,b,tag,'steel');
  hose([[side*.12,1.20,-.20],[side*.18,1.11,-.25],[side*.20,.98,-.30],[side*.13,.90,-.43]],b,tag,.018);
 }
 sweep('employee-cloth-trim',[[[0,.85,.13],[.012,.005]],[[0,1.0,.13],[.012,.005]],[[0,1.15,.151],[.012,.005]],[[0,1.30,.158],[.012,.005]]].map(([p,r])=>S(p,r,.4)),b,tag,8);
 if(detail>6)for(const [y,z]of [[.9,.134],[1.0,.137],[1.1,.153],[1.2,.159],[1.29,.165]])R([0,y,z],[0,y,z+.006],.006,'employee-cloth-trim',b,tag);
 // Stitched breast pocket lies against the curved shirt front.
 sweep('fabric',[[[-.125,1.15,.13],[.034,.008]],[[-.125,1.23,.125],[.040,.008]]].map(([p,r])=>S(p,r,.4)),b,tag,8);
 R([-.164,1.235,.13],[-.087,1.235,.13],.003,'employee-cloth-trim',b,tag);
}
