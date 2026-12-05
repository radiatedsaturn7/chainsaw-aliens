// Inspection is a view of the same skinned parts; export always uses the fitted merged mesh.
export function inspectComponents(character,settings={}){
 const mode=settings.mode||'merged',separate=!!settings.isolate||mode!=='merged'||Object.values(settings.visible||{}).some(v=>!v);
 character.mesh.visible=!separate;
 const materials=new Map(character.mesh.material.map(m=>[m.name,m]));
 for(const part of character.parts){const name=part.name,kind=name==='Hair_scalp'?'foundation':name==='Hair_primary_mass'?'support':name==='Hair_guided_cards'?'primary':['Hair_crown_locks','Hair_scalp_ribbons'].includes(name)?'crown':name==='Hair_fringe_locks'?'fringe':name==='Hair_secondary_cards'?'secondary':name==='Hair_detail_cards'?'detail':['skin','face'].includes(part.material.name)?'body':'clothing';
 if(part._inspectionColor!==undefined){if(part._inspectionColor)part.geometry.setAttribute('color',part._inspectionColor);else part.geometry.deleteAttribute('color');delete part._inspectionColor;}
 if(!separate){part.removeFromParent();part.position.set(0,0,0);continue;}
 const color=character.mesh.geometry.attributes.color,base=character._diagnostics?.color;if(base&&color!==base){const info=character.mesh.userData.materialParts.find(p=>p.name===name);if(info){part._inspectionColor=part.geometry.attributes.color||null;part.geometry.setAttribute('color',new color.constructor(color.array.slice(info.vertexOffset*color.itemSize,(info.vertexOffset+info.vertexCount)*color.itemSize),color.itemSize));}}
 character.root.add(part);part.visible=(kind==='support'?(settings.visible?.support??settings.visible?.primary):settings.visible?.[kind])!==false;if(settings.isolate)part.visible=part.visible&&name.startsWith(settings.isolate);part.material=materials.get(part.material.name)||part.material;part.position.set(0,0,0);
 if(mode==='exploded'){const d=settings.distance??.10;if(['foundation','crown','primary','support','secondary','fringe','detail'].includes(kind))part.position.y=d*({foundation:1,crown:2,primary:3,support:3.5,secondary:4,fringe:5,detail:6}[kind]);else if(kind==='clothing')part.position.z=d;}
 }
 return {mode,separate,parts:character.parts.length};
}
