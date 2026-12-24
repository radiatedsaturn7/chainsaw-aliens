import * as T from './vendor/three.module.js';
// One skinned ribbon mesh for the two cut hems. Fine fibers live in alpha,
// rather than becoming individual thread meshes.
export function shortsFray(shorts,hem){
 const out={name:'Casual_shorts_fray',material:'denimFray',position:[],normal:[],uv:[],skinIndex:[],skinWeight:[],index:[]};
 let run=0;
 for(let t=0;t<shorts.index.length;t+=3)for(let e=0;e<3;e++){
  const a=shorts.index[t+e],b=shorts.index[t+(e+1)%3];
  if(Math.abs(shorts.position[a*3+1]-hem)>1e-6||Math.abs(shorts.position[b*3+1]-hem)>1e-6)continue;
  const length=Math.hypot(...[0,1,2].map(k=>shorts.position[a*3+k]-shorts.position[b*3+k]));if(length<1e-7)continue;
  const start=out.position.length/3;
  for(const [id,dy,u,v]of [[a,.002,run,1],[b,.002,run+length/.025,1],[a,-.004,run,0],[b,-.004,run+length/.025,0]]){
   const p=shorts.position.slice(id*3,id*3+3),n=shorts.normal.slice(id*3,id*3+3);
   out.position.push(p[0]+n[0]*.0006,p[1]+dy,p[2]+n[2]*.0006);out.normal.push(...n);out.uv.push(u,v);
   out.skinIndex.push(...shorts.skinIndex.slice(id*4,id*4+4));out.skinWeight.push(...shorts.skinWeight.slice(id*4,id*4+4));
  }
  out.index.push(start,start+2,start+1,start+1,start+2,start+3);run+=length/.025;
 }
 return out;
}
export function denimFrayTexture(){
 const c=document.createElement('canvas');c.width=512;c.height=128;const x=c.getContext('2d');
 const base=x.createLinearGradient(0,0,0,58);base.addColorStop(0,'#66859b');base.addColorStop(1,'#c3c4b1');x.fillStyle=base;x.fillRect(0,0,512,35);
 let seed=417;const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 for(let i=0;i<240;i++){const px=random()*512,end=43+random()*80;x.strokeStyle=i%4?'#bebfae':'#8399a2';x.lineWidth=.6+random()*1.6;x.beginPath();x.moveTo(px,20+random()*10);x.quadraticCurveTo(px+random()*6-3,45,px+random()*10-5,end);x.stroke();}
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.wrapS=T.RepeatWrapping;map.anisotropy=8;return map;
}
