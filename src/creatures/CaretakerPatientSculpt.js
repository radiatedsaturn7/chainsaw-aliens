// Patient anatomy is part of the Caretaker core, with a separate head pivot.
// Continuous facial relief and restrained hands replace the blank head study.
export function sculptCaretakerPatient({sweep,section:S,detail,hose}){
 const add=(material,points,bone='patient',segments=detail+4)=>sweep(material,points.map(([p,r,extra])=>({...S(p,r),...extra})),bone,'core',segments);
 const g=(x,c,w)=>Math.exp(-(((x-c)/w)**2));
 const relief=([x,y,z])=>{const front=Math.max(0,Math.min(1,(z-.015)/.06));
  const nose=.037*g(x,0,.023)*g(y,1.795,.041),eyes=-.014*(g(x,-.043,.025)+g(x,.043,.025))*g(y,1.827,.014);
  const brow=.012*(g(x,-.046,.03)+g(x,.046,.03))*g(y,1.85,.012),cheek=.009*(g(x,-.065,.028)+g(x,.065,.028))*g(y,1.785,.026);
  return [x,y,z+front*(nose+eyes+brow+cheek-.009*g(x,0,.04)*g(y,1.74,.012))];};
 const rings=[[1.60,.049,.0,.048],[1.66,.052,.01,.05],[1.70,.057,.025,.055],[1.73,.069,.026,.066],[1.76,.082,.02,.076],[1.79,.091,.012,.083],[1.815,.097,.005,.09],[1.835,.100,0,.094],[1.86,.101,-.006,.096],[1.90,.094,-.012,.092],[1.94,.076,-.017,.075],[1.967,.047,-.018,.047],[1.98,.002,-.018,.002]];
 add('skin',rings.map(([y,x,z,d])=>[[0,y,z],[x,d],{deform:relief}]),'patient',detail*2);
 // Closed eyelids, recessed mouth and asymmetrical nasogastric tubing.
 for(const side of [-1,1]){
  add('skin',[[[side*.022,1.828,.084],[.004,.004]],[[side*.044,1.825,.084],[.006,.005]],[[side*.066,1.829,.076],[.002,.003]]],'patient',8);
  hose([[side*.022,1.825,.086],[side*.044,1.821,.086],[side*.063,1.826,.080]],'patient','core',.0018);
  add('skin',[[[side*.098,1.78,-.003],[.008,.011]],[[side*.113,1.81,-.005],[.014,.019]],[[side*.109,1.848,-.01],[.010,.015]],[[side*.098,1.856,-.01],[.003,.003]]],'patient',8);
  // Human arms lie against the chair; the treatment arms remain separate.
  add('fabric',[[[side*.18,1.54,.035],[.068,.068]],[[side*.235,1.42,.04],[.06,.06]],[[side*.25,1.29,.06],[.043,.045]]],'body');
  add('skin',[[[side*.25,1.29,.06],[.036,.037]],[[side*.26,1.20,.08],[.035,.033]],[[side*.27,1.08,.10],[.024,.025]],[[side*.27,1.045,.12],[.024,.023]]],'body');
  add('skin',[[[side*.27,1.06,.12],[.024,.023]],[[side*.27,1.025,.14],[.037,.025]],[[side*.27,.995,.15],[.034,.019]]],'body');
  for(let n=0;n<4;n++){const x=side*.27+(n-1.5)*.016;add('skin',[[[x,1.005,.15],[.009,.010]],[[x,.975,.17],[.008,.009]],[[x,.956+Math.abs(n-1.5)*.008,.18],[.004,.005]]],'body',6);}
  hose([[side*.30,1.10,.10],[side*.27,1.095,.13],[side*.24,1.10,.10]],'body','core',.018);
 }
 add('rubber',[[[0,1.733,.090],[.002,.002]],[[0,1.743,.092],[.026,.009]],[[0,1.752,.091],[.002,.002]]],'patient',10);
 hose([[.013,1.78,.115],[.048,1.765,.105],[.079,1.73,.072],[.085,1.65,.05],[.13,1.57,.07]],'patient','core',.007);
 hose([[.13,1.57,.07],[.20,1.43,.12],[.18,1.15,.18],[.26,.85,.12]],'body','core',.008);
}
