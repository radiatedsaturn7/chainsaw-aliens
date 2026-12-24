import * as T from '../ui/characterStudio/vendor/three.module.js';
// Local -Z is the RTG's rear. Emitters move with the car, not the camera.
export function createGarageExhaust(){
 const root=new T.Group();root.name='RTG-001 idling exhaust';const pixels=new Uint8Array(64*64*4);
 for(let y=0;y<64;y++)for(let x=0;x<64;x++){const i=(y*64+x)*4,r=Math.hypot((x-31.5)/31.5,(y-31.5)/31.5);pixels.set([205,210,220,Math.round(Math.pow(Math.max(0,1-r*r),3)*135)],i);}
 const texture=new T.DataTexture(pixels,64,64);texture.needsUpdate=true;texture.magFilter=texture.minFilter=T.LinearFilter;
 const metal=new T.MeshStandardMaterial({color:'#51565a',metalness:.85,roughness:.32}),inside=new T.MeshBasicMaterial({color:'#111315'}),puffs=[];
 for(const side of [-1,1]){
  const pipe=new T.Mesh(new T.CylinderGeometry(.055,.055,.22,16,1,true),metal);pipe.rotation.x=Math.PI/2;pipe.position.set(side*.62,.26,-2.36);root.add(pipe);
  const dark=new T.Mesh(new T.CircleGeometry(.05,16),inside);dark.rotation.y=Math.PI;dark.position.set(side*.62,.26,-2.475);root.add(dark);
  for(let i=0;i<22;i++){const material=new T.SpriteMaterial({map:texture,transparent:true,depthWrite:false,opacity:0,color:'#c5c9d2'}),puff=new T.Sprite(material);root.add(puff);puffs.push({puff,side,index:i});}
 }
 root.userData.animate=time=>{for(const {puff,side,index} of puffs){const age=((time+index*.145+(side+1)*.13)%3.2+3.2)%3.2,life=age/3.2;puff.position.set(side*.62+Math.sin(index*7+age)*age*.055,.26+age*.17,-2.49-age*.48);puff.scale.setScalar(.08+age*.22);puff.material.opacity=Math.sin(Math.PI*life)*.42;}};
 root.userData.dispose=()=>{texture.dispose();metal.dispose();inside.dispose();root.traverse(o=>o.geometry?.dispose());for(const {puff} of puffs)puff.material.dispose();};return root;
}
