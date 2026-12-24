export function sculptWatcherOptics({sweep,section:S,detail,model}){
 model.materials.push({id:'camera-glass',name:'Recessed coated camera glass',color:'#12343a',automotive:{preset:'gltf-pbr',roughness:.13,metalness:.2,emissive:'#12343a',emissiveIntensity:.08}});
 const surface=(material,rings,segments=detail*2)=>sweep(material,rings.map(s=>({...s,tangent:[0,0,1]})),'optics','optics',segments);
 // One tapered cast camera bank with a recessed front, mounted on the existing
 // optics pivot. Three unequal barrels read as cameras, not glowing blocks.
 surface('paint',[S([0,.55,.205],[.001,.001],.3),S([0,.55,.22],[.24,.065],.3),S([0,.55,.27],[.325,.115],.3),S([0,.55,.365],[.325,.115],.3),S([0,.55,.39],[.30,.095],.3),S([0,.55,.395],[.001,.001],.3)]);
 surface('rubber',[S([0,.55,.394],[.001,.001],.3),S([0,.55,.399],[.29,.083],.3),S([0,.55,.405],[.29,.083],.3),S([0,.55,.406],[.001,.001],.3)]);
 for(const [x,r,depth]of [[-.215,.062,.47],[0,.094,.51],[.215,.071,.48]]){
  // Closed annular profile leaves real depth between the rim and glass.
  surface('steel',[[.405,.69],[.405,1],[depth-.025,1.08],[depth,1],[depth,.72],[.425,.69],[.405,.69]].map(([z,f])=>S([x,.55,z],[r*f,r*f])));
  surface('rubber',[[.419,.001],[.422,.70],[.427,.70],[.429,.001]].map(([z,f])=>S([x,.55,z],[r*f,r*f])));
  surface('camera-glass',[[.428,.001],[.430,.61],[.438,.51],[.442,.30],[.443,.001]].map(([z,f])=>S([x,.55,z],[r*f,r*f])));
  if(detail>6)for(const offset of [.014,.030])surface('rubber',[[depth-offset-.004,.99],[depth-offset-.003,1.09],[depth-offset,1.09],[depth-offset+.001,.99]].map(([z,f])=>S([x,.55,z],[r*f,r*f])),detail*2);
 }
 // Small status emitters remain separate from the dark optical glass.
 for(const x of [-.115,.115])surface('optic',[S([x,.60,.407],[.001,.001]),S([x,.60,.410],[.012,.012]),S([x,.60,.418],[.009,.009]),S([x,.60,.420],[.001,.001])],8);
}
