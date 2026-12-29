// Segmented magnetic contact shoes. The existing pad joints keep them level
// through tripod gait; the inset sole leaves two exposed contact rails.
export function sculptWatcherFoot({sweep,section:S,detail,foot,label}){
 const [x,,z]=foot,bone='pad'+label;
 const surface=(material,sections,segments=detail)=>sweep(material,sections.map(s=>({...s,tangent:[0,1,0]})),bone,'legs',segments);
 // Keep the sole rails and widest shoe contour at distance, with fewer profile rings.
 surface('rubber',detail<=6?[S([x,.014,z],[.001,.001],.4),S([x,.027,z],[.079,.079],.4),S([x,.066,z],[.058,.058],.4),S([x,.090,z],[.025,.025],.5),S([x,.090,z],[.001,.001],.5)]:[
  S([x,.014,z],[.001,.001],.4),S([x,.016,z],[.066,.074],.4),
  S([x,.027,z],[.079,.079],.4),S([x,.049,z],[.075,.075],.4),
  S([x,.066,z],[.058,.058],.4),S([x,.083,z],[.037,.035],.5),
  S([x,.090,z],[.025,.025],.5),S([x,.090,z],[.001,.001],.5)
 ],detail+4);
 for(const side of [-1,1]){
  const railX=x+side*.046;
  surface('steel',[S([railX,.010,z],[.001,.001],.3),S([railX,.010,z],[.018,.058],.3),S([railX,.020,z],[.019,.061],.3),S([railX,.030,z],[.015,.050],.3),S([railX,.030,z],[.001,.001],.3)],8);
 }
 // The retaining collar stays above the contact plane.
 if(detail>6)surface('paint',[S([x,.054,z],[.001,.001],.45),S([x,.057,z],[.060,.060],.45),S([x,.067,z],[.055,.055],.45),S([x,.070,z],[.001,.001],.45)],detail);
}
