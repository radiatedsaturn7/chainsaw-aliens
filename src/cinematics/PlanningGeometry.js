// Keep the original attributes/skin weights, but draw only forearms and hands
// in the map close-up. Heads, coats, hair and boots cannot contribute pixels.
export function planningGeometry(mesh){
 const geometry=mesh.geometry,skin=geometry.attributes.skinIndex,weights=geometry.attributes.skinWeight;
 if(!mesh.isSkinnedMesh||!skin||!weights)return null;
 const relevant=mesh.skeleton.bones.map(b=>/^(lowerarm|wrist|metacarpal|finger)/.test(b.name));
 const keep=new Uint8Array(skin.count);
 for(let i=0;i<skin.count;i++)for(let j=0;j<4;j++)if(relevant[skin.array[i*4+j]]&&weights.array[i*4+j]>.05){keep[i]=1;break;}
 const indices=[],count=geometry.index?.count??skin.count;
 for(let i=0;i<count;i+=3){const a=geometry.index?geometry.index.getX(i):i,b=geometry.index?geometry.index.getX(i+1):i+1,c=geometry.index?geometry.index.getX(i+2):i+2;if(keep[a]||keep[b]||keep[c])indices.push(a,b,c);}
 const result=geometry.clone();result.setIndex(indices);return result;
}
