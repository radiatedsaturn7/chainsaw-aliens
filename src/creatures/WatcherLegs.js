export function sculptWatcherLegLink({sweep,section:S,hose,detail,from,to,bone,width:w}){
 const tangent=to.map((v,i)=>v-from[i]),at=t=>from.map((v,i)=>v+t*tangent[i]);
 // A narrow exposed end at each bearing, broad load-bearing shoulder and
 // concave middle make the guard read as a fabricated component.
 // Distant LOD retains guard shoulders and bearing extent, omitting subpixel steps.
 const rings=detail<=6?[[0,.48],[.27,1.02],[.63,.70],[1,.40]]:[[0,.48],[.12,.85],[.27,1.02],[.63,.70],[.86,.58],[1,.40]];
 sweep('paint',rings.map(([t,r])=>({...S(at(t),[w*r,w*r*.72],.38),tangent})),bone,'legs',Math.min(detail,10));
 // Stepped rotary bearing with an inset hub; the axle follows the existing
 // hinge rather than bridging two independently rotating segments.
 const cap=detail<=6?[[-.042,.001],[-.029,1.22],[.040,1.04],[.031,.001]]:[[-.042,.001],[-.040,.88],[-.029,1.22],[.029,1.22],[.040,1.04],[.040,.66],[.031,.59],[.031,.001]];
 sweep('steel',cap.map(([dx,r],i)=>({...S([from[0]+dx,from[1],from[2]],[w*r,w*r]),tangent:[1,0,0],material:i===2?'rubber':'steel'})),bone,'legs',8);
 // Service hoses disappear at distance; the articulated load-bearing links remain.
 const mid=at(.5);if(detail>6)hose([at(.08),mid.map((v,i)=>v+(i===1?.045:0)),at(.92)],bone,'legs',.015);
}
