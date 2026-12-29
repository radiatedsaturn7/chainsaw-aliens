import {createModelDocument} from '../model3d/ModelDocument.js';
import {addJoint} from '../model3d/ModelRig.js';
import {enemySculpt} from '../characters/EnemySculpt.js';
import {CREATURE_MATERIALS} from '../../assets/creatures/materials.js';
let cached;
export function residualAnchorModel(){
 if(cached)return cached;
 const model=createModelDocument('residual-anchor-terminal');model.production={ready:false,stage:'mesh-development'};
 const root=addJoint(model,[0,0,0],null,'cabinet'),sculpt=enemySculpt(model,{root});
 model.materials=['paint','rubber','steel'].map(id=>({id,name:id+' terminal surface',color:'#ffffff',texture:CREATURE_MATERIALS[id].baseColor,surfaceMaps:{normalMap:CREATURE_MATERIALS[id].normalMap,roughnessMap:CREATURE_MATERIALS[id].roughnessMap,metalnessMap:CREATURE_MATERIALS[id].metalnessMap,aoMap:CREATURE_MATERIALS[id].aoMap},automotive:{preset:'gltf-pbr',roughness:1,metalness:1}}));
 model.materials.push({id:'screen',name:'Phosphor glass',color:'#152b2d',automotive:{preset:'gltf-pbr',roughness:.2,metalness:.1,emissive:'#4c9b91',emissiveIntensity:.3}});
 const panel=(material,rings,segments=16)=>{const start=model.faces.length;sculpt(material,rings.map(([x,y,z,w,h])=>({p:[x,y,z],r:[w,h],shape:.25,bone:'root'})),{bone:'root',segments});for(let i=start;i<model.faces.length;i++)model.faces[i].component='anchor';};
 // Tapered cast enclosure, recessed bezel and a convex CRT face.
 panel('paint',[[0,.6,-.24,.001,.001],[0,.6,-.23,.26,.47],[0,.6,-.15,.34,.54],[0,.6,.18,.34,.54],[0,.6,.23,.30,.50],[0,.6,.24,.001,.001]]);
 panel('rubber',[[0,.79,.235,.001,.001],[0,.79,.25,.265,.265],[0,.79,.29,.25,.25],[0,.79,.30,.001,.001]]);
 panel('screen',[[0,.79,.29,.001,.001],[0,.79,.30,.225,.215],[0,.79,.335,.20,.19],[0,.79,.35,.13,.12],[0,.79,.355,.001,.001]],24);
 panel('steel',[[0,.34,.23,.001,.001],[0,.34,.25,.26,.08],[0,.34,.33,.24,.065],[0,.34,.34,.001,.001]]);
 for(let row=0;row<2;row++)for(let col=0;col<7;col++){const x=-.19+col*.063,y=.31+row*.055;panel('rubber',[[x,y,.335,.001,.001],[x,y,.34,.023,.017],[x,y,.35,.021,.015],[x,y,.351,.001,.001]],8);}
 for(let n=0;n<5;n++)panel('rubber',[[0,.12+n*.025,.245,.001,.001],[0,.12+n*.025,.25,.20,.006],[0,.12+n*.025,.255,.001,.001]],8);
 panel('steel',[[0,.04,-.01,.001,.001],[0,.04,.01,.29,.035],[0,.04,.30,.29,.035],[0,.04,.31,.001,.001]]);
 cached=model;return model;
}
