// Civilian silhouette study: shaped clothing shells and sculpted facial relief.
// Retains the established manifestation joints; no gameplay character is edited.
export function sculptResidual({joint,sweep,section:S,detail,model}){
 const add=(material,points,bone,segments=detail+4)=>sweep(material,points.map(([p,r,extra])=>({...S(p,r),...extra})),bone,'memory',segments);
 joint('memory',[0,1.0,0]);joint('thorax',[0,1.4,0],'memory');joint('face',[0,1.85,0],'thorax');
 const arc=[-Math.PI/2+.31,3*Math.PI/2-.31];
 // Undershirt and open overshirt have different contours; the opening, collar
 // and hem are geometry rather than painted dark stripes.
 add('fabric',[[[0,.87,0],[.15,.115]],[[0,1.02,0],[.155,.115]],[[0,1.18,-.01],[.145,.11]],[[0,1.38,-.01],[.19,.13]],[[0,1.53,0],[.225,.125]],[[0,1.63,0],[.19,.10]],[[0,1.72,.005],[.06,.055]]],'thorax',detail+8);
 add('fabric',[[[0,.88,-.015],[.19,.14],{arc}],[[0,.98,-.015],[.195,.15],{arc}],[[0,1.14,-.02],[.175,.145],{arc}],[[0,1.36,-.02],[.215,.16],{arc}],[[0,1.52,-.015],[.247,.15],{arc}],[[0,1.62,0],[.205,.12],{arc}],[[0,1.69,.005],[.09,.075],{arc}]],'thorax',detail+8);
 // Relief is built into the continuous face surface before normal generation.
 const gaussian=(value,center,width)=>Math.exp(-(((value-center)/width)**2));
 const face=p=>{const [x,y,z]=p,front=Math.max(0,Math.min(1,(z-.01)/.065));
  const nose=.035*gaussian(x,0,.022)*gaussian(y,1.918,.044),brow=.012*(gaussian(x,-.046,.03)+gaussian(x,.046,.03))*gaussian(y,1.965,.014);
  const eyes=-.012*(gaussian(x,-.043,.023)+gaussian(x,.043,.023))*gaussian(y,1.946,.014),mouth=-.009*gaussian(x,0,.05)*gaussian(y,1.877,.008);
  return [x,y,z+(nose+brow+eyes+mouth)*front];};
 const head=[];for(const [y,x,z,depth]of [[1.72,.052,0,.05],[1.78,.055,.008,.055],[1.83,.063,.022,.06],[1.87,.079,.025,.073],[1.90,.087,.02,.079],[1.92,.094,.012,.087],[1.945,.098,.006,.09],[1.965,.099,0,.094],[1.99,.101,-.005,.096],[2.025,.095,-.012,.09],[2.06,.077,-.014,.075],[2.085,.048,-.015,.048],[2.10,.002,-.015,.002]])head.push([[0,y,z],[x,depth],{deform:face}]);add('skin',head,'face',detail*2);
 // Hair hugs the upper/back cranium with a few asymmetrical loose locks.
 add('fabric',[[[0,1.96,-.012],[.103,.096],{arc}],[[0,2.015,-.017],[.102,.098],{arc}],[[0,2.06,-.018],[.081,.08]],[[0,2.09,-.018],[.046,.046]],[[0,2.108,-.018],[.002,.002]]],'face',detail+8);
 for(let i=0;i<5;i++){const x=(i-2)*.035;add('fabric',[[[x,2.075,.025],[.015,.02]],[[x-.012,2.04,.07],[.019,.018]],[[x-.017,1.98+(i%2)*.02,.09],[.004,.006]]],'face',6);}
 for(const side of [-1,1]){
  const suffix=side<0?'L':'R';joint('sleeve'+suffix,[side*.21,1.60,0],'thorax');joint('cuff'+suffix,[side*.28,1.20,.02],'sleeve'+suffix);joint('trouser'+suffix,[side*.1,.95,0],'memory');joint('hem'+suffix,[side*.1,.49,.02],'trouser'+suffix);
  add('fabric',[[[side*.20,1.62,-.005],[.074,.08]],[[side*.245,1.55,0],[.084,.085]],[[side*.26,1.42,.005],[.071,.069]],[[side*.274,1.29,.015],[.055,.06]],[[side*.28,1.20,.02],[.054,.055]]],'sleeve'+suffix);
  add('fabric',[[[side*.28,1.20,.02],[.054,.055]],[[side*.285,1.15,.027],[.06,.058]],[[side*.294,1.08,.035],[.052,.05]],[[side*.305,.97,.052],[.04,.039]],[[side*.31,.90,.065],[.032,.032]],[[side*.31,.88,.068],[.036,.033]]],'cuff'+suffix);
  add('skin',[[[side*.31,.895,.068],[.025,.025]],[[side*.312,.85,.075],[.035,.025]],[[side*.313,.815,.085],[.038,.022]],[[side*.313,.79,.09],[.028,.018]]],'cuff'+suffix,detail);
  for(let n=0;n<4;n++){const x=side*.313+(n-1.5)*.018,length=.064-Math.abs(n-1.2)*.009;add('skin',[[[x,.81,.09],[.010,.012]],[[x,.78,.101],[.009,.010]],[[x,.81-length,.11],[.007,.009]],[[x,.805-length,.11],[.001,.002]]],'cuff'+suffix,6);}
  add('skin',[[[side*.29,.85,.083],[.014,.014]],[[side*.275,.817,.11],[.012,.012]],[[side*.28,.788,.12],[.003,.004]]],'cuff'+suffix,6);
  add('fabric',[[[side*.10,.99,-.005],[.10,.115]],[[side*.105,.88,0],[.104,.117]],[[side*.11,.76,.004],[.091,.098]],[[side*.11,.63,.014],[.078,.079]],[[side*.11,.53,.023],[.069,.071]],[[side*.11,.49,.02],[.065,.066]]],'trouser'+suffix);
  add('fabric',[[[side*.11,.49,.02],[.066,.067]],[[side*.11,.44,.015],[.074,.067]],[[side*.115,.34,.008],[.066,.058]],[[side*.115,.22,0],[.058,.053]],[[side*.115,.12,0],[.063,.056]],[[side*.115,.09,0],[.058,.051]]],'hem'+suffix);
  add('fabric',[[[side*.115,.12,-.015],[.049,.055]],[[side*.115,.075,.015],[.061,.065]],[[side*.115,.05,.10],[.063,.042]],[[side*.115,.047,.18],[.046,.032]],[[side*.115,.045,.205],[.002,.003]]],'hem'+suffix);
  // Raised collar follows the open shirt rather than a floating neck ring.
  add('fabric',[[[side*.055,1.715,.037],[.017,.014]],[[side*.095,1.66,.085],[.035,.017]],[[side*.07,1.59,.128],[.018,.012]]],'thorax',8);
 }
 // Restrained gaps concentrate in isolated lower-torso/sleeve bands. Keep the
 // facial silhouette readable instead of randomly removing every nth triangle.
 const vertices=new Map(model.vertices.map(v=>[v.id,v.position]));
 model.faces=model.faces.filter(f=>{const p=f.vertices.map(id=>vertices.get(id)),x=p.reduce((n,p)=>n+p[0],0)/3,y=p.reduce((n,p)=>n+p[1],0)/3;return !(y>.95&&y<1.02&&x<-.08||y>1.32&&y<1.36&&x>.17||y>.27&&y<.30&&x<0);});
 for(const vertex of model.vertices){const y=vertex.position[1];vertex.position[0]+=Math.sin(Math.floor(y*24)*7.13)*.006;}
}
