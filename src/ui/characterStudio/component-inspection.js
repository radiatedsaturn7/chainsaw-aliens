// Inspection is a view of the same skinned parts; export always uses the fitted merged mesh.
export function inspectComponents(character,settings={}){
 const mode=settings.mode||'merged',separate=mode!=='merged'||Object.values(settings.visible||{}).some(v=>!v);
 character.mesh.visible=!separate;
 const materials=new Map(character.mesh.material.map(m=>[m.name,m]));
 for(const part of character.parts){const name=part.name,kind=name==='Hair_scalp'?'foundation':name==='Hair_primary_mass'?'support':name==='Hair_guided_cards'?'primary':name==='Hair_crown_locks'?'crown':name==='Hair_fringe_locks'?'fringe':name==='Hair_secondary_cards'?'secondary':name==='Hair_detail_cards'?'detail':part.material.name==='skin'?'body':'clothing';
 if(!separate){part.removeFromParent();part.position.set(0,0,0);continue;}
 character.root.add(part);part.visible=(kind==='support'?(settings.visible?.support??settings.visible?.primary):settings.visible?.[kind])!==false;part.material=materials.get(part.material.name)||part.material;part.position.set(0,0,0);
 if(mode==='exploded'){const d=settings.distance??.10;if(['foundation','crown','primary','support','secondary','fringe','detail'].includes(kind))part.position.y=d*({foundation:1,crown:2,primary:3,support:3.5,secondary:4,fringe:5,detail:6}[kind]);else if(kind==='clothing')part.position.z=d;}
 }
 return {mode,separate,parts:character.parts.length};
}
