// Authored facial relief and an asymmetric, close-fitting hair surface.
export function sculptEmployeeHead({sweep,section:S,model,detail}){
 const bone='head',tag='power',g=(v,c,w)=>Math.exp(-(((v-c)/w)**2));
 model.materials.push({id:'employee-hair',name:'Matted worker hair',color:'#342b25',automotive:{preset:'gltf-pbr',roughness:.92,metalness:0}});
 const relief=([x,y,z])=>{
  const front=Math.max(0,Math.min(1,(z-.16)/.055));
  const nose=.035*g(x,0,.022)*g(y,1.575,.035),eyes=-.015*(g(x,-.043,.024)+g(x,.043,.024))*g(y,1.615,.014);
  const brow=.011*(g(x,-.043,.03)+g(x,.043,.03))*g(y,1.637,.013),mouth=-.009*g(x,0,.038)*g(y,1.522,.012);
  return [x,y,z+front*(nose+eyes+brow+mouth)];
 };
 const rings=[[1.45,.046,.15,.044],[1.48,.056,.17,.050],[1.51,.071,.175,.066],[1.54,.083,.16,.079],[1.575,.092,.15,.087],[1.60,.098,.145,.094],[1.625,.10,.14,.096],[1.65,.10,.135,.095],[1.69,.088,.13,.087],[1.725,.06,.13,.065],[1.744,.002,.13,.002]];
 sweep('skin',rings.map(([y,w,z,d])=>({...S([0,y,z],[w,d]),deform:relief})),bone,tag,detail*2);
 for(const side of [-1,1]){
  sweep('skin',[[[side*.095,1.555,.135],[.008,.011]],[[side*.113,1.585,.13],[.013,.022]],[[side*.108,1.62,.13],[.012,.018]],[[side*.096,1.632,.13],[.003,.004]]].map(([p,r])=>S(p,r)),bone,tag,10);
  sweep('rubber',[[[side*.022,1.615,.228],[.0018,.0018]],[[side*.043,1.611,.229],[.0022,.002]],[[side*.063,1.615,.220],[.001,.001]]].map(([p,r])=>S(p,r)),bone,tag,8);
 }
 sweep('skin',[[[-.033,1.522,.234],[.002,.002]],[[0,1.521,.239],[.004,.004]],[[.034,1.523,.234],[.002,.002]]].map(([p,r])=>S(p,r)),bone,tag,10);
 const hairRelief=([x,y,z],angle)=>{
  const front=Math.max(0,-Math.sin(angle)),edge=Math.max(0,1-(y-1.62)/.075);
  return [x+.0015*Math.sin(angle*17),y+edge*(front*.055+.006*Math.sin(angle*5)),z+.002*Math.cos(angle*19)];
 };
 sweep('employee-hair',[[1.62,.103,.103],[1.665,.106,.105],[1.70,.091,.092],[1.735,.059,.063],[1.752,.002,.002]].map(([y,w,d])=>({...S([0,y,.132],[w,d]),deform:hairRelief})),bone,tag,detail*2);
}
