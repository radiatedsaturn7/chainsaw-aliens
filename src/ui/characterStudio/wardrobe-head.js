// Clothing variants inherit the finished canonical head, including named sculpt
// and surface corrections that target Classic_body in the authoring pipeline.
const variants=/^(Winter|Soccer|Julia|Gaby|Reporter|Shearling|Cowgirl|Nevan|Cheer|Reporter2|Hitomi|Summer|Kasumi|Yoga|Nightgown|Night2|Night3)_body$/;
const uvKey=(uv,i)=>Math.round(uv[i*2]*1e7)+','+Math.round(uv[i*2+1]*1e7);
export function inheritWardrobeHeads(data){
 const canonical=data.meshes.find(m=>m.name==='Classic_body');if(!canonical)return;
 const head=new Map();for(let i=0;i<canonical.position.length/3;i++)if(canonical.position[i*3+1]>=1.40)head.set(uvKey(canonical.uv,i),i);
 for(const mesh of data.meshes){if(!variants.test(mesh.name))continue;
  for(let i=0;i<mesh.position.length/3;i++){
   const y=mesh.position[i*3+1];if(y<1.40)continue;const source=head.get(uvKey(mesh.uv,i));if(source===undefined)continue;
   const blend=1;
   for(let k=0;k<3;k++)mesh.position[i*3+k]+=(canonical.position[source*3+k]-mesh.position[i*3+k])*blend;
   if(mesh.normal&&canonical.normal)for(let k=0;k<3;k++)mesh.normal[i*3+k]=canonical.normal[source*3+k];
  }
  // Recompute shading from the restored surface when no canonical normals exist.
  if(!canonical.normal)delete mesh.normal;
 }
}
