// Open-backed shell construction leaves an actual recessed assembly bay.
export function sculptAssemblerChamber({joint,sweep,section:S,housing:H,rod:R,hose,detail}){
 const b='body',tag='core';
 H([0,.92,-.36],1.12,1.16,.34,b,tag);
 for(const side of [-1,1]){
  H([side*.47,.94,.13],.22,1.12,.78,b,tag);
  H([side*.38,1.43,.28],.12,.22,.65,b,tag,'steel');
  R([side*.31,.62,.27],[side*.31,1.33,.27],.035,'steel',b,tag);
  hose([[side*.29,1.33,.15],[side*.22,1.2,.08],[side*.23,.84,.11],[side*.12,.69,.21]],b,tag,.025);
 }
 H([0,.50,.05],1.08,.25,1.00,b,tag);H([0,1.45,.05],.91,.16,.95,b,tag);
 H([0,.95,-.16],.72,.73,.06,b,tag,'rubber');
 H([0,.65,.24],.70,.07,.62,b,tag,'steel');
 // Machining fixture and central power/assembly spindle behind the shutters.
 sweep('steel',[[.68,.13],[.73,.18],[.78,.15],[1.17,.12],[1.23,.16],[1.28,.12]].map(([y,r])=>S([0,y,.20],[r,r])),b,tag,detail+4);
 for(const y of [.82,.90,.98,1.06])sweep('rubber',[S([0,y,.20],[.126,.126]),S([0,y+.025,.20],[.126,.126])],b,tag,detail+4);
 for(const side of [-1,1])H([side*.18,.74,.36],.10,.12,.18,b,tag,'steel');
 for(const side of [-1,1]){
  const name='chamberDoor'+(side<0?'L':'R');joint(name,[side*.175,.99,.55],b);
  H([side*.175,.99,.55],.345,.65,.065,name,tag);
  H([side*.175,1.24,.591],.22,.035,.015,name,tag,'steel');
  R([side*.055,.90,.595],[side*.055,1.08,.595],.013,'steel',name,tag);
 }
 H([0,1.43,.56],.42,.11,.09,b,tag,'rubber');
 for(const x of [-.12,-.06,0,.06,.12])H([x,1.43,.615],.035,.042,.018,b,tag,'optic');
}
export function keyAssemblerChamber(key,clip,time,open=0){
 key(clip,'chamberDoorL',time,[0,0,0],[-.30*open,0,0]);key(clip,'chamberDoorR',time,[0,0,0],[.30*open,0,0]);
}
