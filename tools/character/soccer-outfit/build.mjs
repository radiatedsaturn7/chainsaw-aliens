// Fit the reference soccer kit to Cait's existing surfaces and skin weights.
import fs from 'node:fs';
import {clipGarment as clip} from '../../../src/ui/characterStudio/casual-two.js';
const root=new URL('../../../src/ui/characterStudio/',import.meta.url);
const file=new URL('assets/character.json',root),data=JSON.parse(fs.readFileSync(file));
data.meshes=data.meshes.filter(m=>!m.name.startsWith('Soccer_'));
const source=name=>structuredClone(data.meshes.find(m=>m.name===name));
const meshes=[];
function add(m,name,material){m.name='Soccer_'+name;m.material=material;meshes.push(m);return m;}
function offset(m,d){for(let i=0;i<m.position.length;i++)m.position[i]+=m.normal[i]*d;return m;}
function trim(m,field,name){return add(offset((Array.isArray(field)?field:[field]).reduce((mesh,f)=>clip(mesh,f),m),.0007),name,'soccerWhite');}
// Continuous interpolated cuts preserve UVs and bone influences at every hem.
const neckline=([x,y,z])=>(z>0?Math.min(1.47,1.345+Math.abs(x)*1.05):1.47)-y;
const shirt=add(clip(source('Casual_shirt'),neckline),'jersey','soccerGreen');
trim(shirt,p=>.012-neckline(p),'vneck');
trim(shirt,[([x])=>Math.abs(x)-.185,([x,y])=>.75*(Math.abs(x)-.245)-.66*(y-1.31)],'sleeve_cuffs');
for(let j=0;j<3;j++)trim(shirt,[([x])=>Math.abs(x)-.076,([x])=>.259-Math.abs(x),([x,y])=>y-(1.37-.50*Math.abs(x)),p=>p[2]-(.0226+j*.012),p=>(.0274+j*.012)-p[2]],'shoulder_stripe_'+j);
const jeans=source('Casual_jeans');
// Light training shorts: release the lower thighs and raise the outside slit.
for(let i=0;i<jeans.position.length;i+=3){const x=jeans.position[i],y=jeans.position[i+1],z=jeans.position[i+2],cx=Math.sign(x)*.12,t=Math.max(0,Math.min(1,(.92-y)/.15));jeans.position[i]=cx+(x-cx)*(1+.10*t);jeans.position[i+2]=.02+(z-.02)*(1+.08*t);}
const hem=([x,y])=>y-(.765+.025*Math.max(0,(Math.abs(x)-.16)/.065));
const shorts=add(clip(jeans,hem),'shorts','soccerBlack');
trim(shorts,p=>.007-hem(p),'shorts_binding');
for(let j=0;j<3;j++)trim(shorts,[p=>Math.abs(p[0])-.17,p=>p[2]-(-.007+j*.013),p=>(-.003+j*.013)-p[2]],'shorts_stripe_'+j);
// The original complete surface supplies uncovered legs, arms and neckline.
add(source('Casual_body'),'body','skin');
add(clip(data.anatomy,p=>Math.min(.805-p[1],p[1]-.475)),'exposed_legs','skin');
const socks=add(offset(clip(data.anatomy,p=>Math.min(.485-p[1],p[1]-.085)),.0025),'socks','soccerGreen');
for(let j=0;j<3;j++)trim(socks,[p=>p[1]-(.462-j*.015),p=>(.470-j*.015)-p[1]],'sock_band_'+j);
const shoes=source('Casual_shoes');
// Lower the existing high sneaker collar to a football-boot opening.
for(let i=0;i<shoes.position.length;i+=3){const y=shoes.position[i+1];if(y>.09)shoes.position[i+1]=.09+(y-.09)*.25;}
const cleats=add(clip(shoes,()=>1),'cleats','soccerLeather');
trim(cleats,p=>.018-p[1],'sole');
for(let j=0;j<3;j++)trim(cleats,[p=>p[1]-.025,p=>.075-p[1],p=>p[2]-(.071+j*.023)-p[1]*.3,p=>(.079+j*.023)+p[1]*.3-p[2]],'boot_stripe_'+j);
// Studs are individually bound to the nearest shoe vertex, including toe bend.
for(const side of [-1,1])for(const z of [.015,.07,.135,.175])for(const edge of [-1,1]){
 const x=side*(.17+edge*.023);let nearest=0,dist=Infinity;
 for(let i=0;i<cleats.position.length;i+=3){const d=(cleats.position[i]-x)**2+(cleats.position[i+2]-z)**2+cleats.position[i+1]**2;if(d<dist){dist=d;nearest=i/3;}}
 const m={position:[],uv:[],index:[],skinIndex:[],skinWeight:[]};
 for(let r=0;r<2;r++)for(let j=0;j<=8;j++){const a=j/8*Math.PI*2;m.position.push(x+Math.cos(a)*.005,.002-r*.009,z+Math.sin(a)*.005);m.uv.push(j/8,r);m.skinIndex.push(...cleats.skinIndex.slice(nearest*4,nearest*4+4));m.skinWeight.push(...cleats.skinWeight.slice(nearest*4,nearest*4+4));if(r&&j){const k=r*9+j;m.index.push(k-10,k,k-9,k-10,k-1,k);}}
 add(m,`stud_${side}_${z}_${edge}`,'soccerStud');
}
for(const m of meshes){for(const key of ['position','normal','uv','skinWeight'])if(m[key])m[key]=m[key].map(v=>Math.round(v*1e7)/1e7);if(!m.index.length)throw Error('Empty garment: '+m.name);}
data.meshes.push(...meshes);fs.writeFileSync(file,JSON.stringify(data));
for(const path of ['presets/cait.json','benchmark/candidate.json']){
 const file=new URL(path,root),d=JSON.parse(fs.readFileSync(file));if(!d.wardrobe.includes('soccer'))d.wardrobe.push('soccer');d.outfitLabels.soccer='Soccer · green & white kit';
 for(const [name,color,roughness]of [['soccerGreen','#075936',.78],['soccerBlack','#15171d',.86],['soccerWhite','#edece5',.85],['soccerLeather','#17191b',.48],['soccerStud','#9a9181',.65]]){d.materialTemplates[name]='metal';d.materialOverrides[name]={color,roughness,metalness:0,doubleSided:true};}
 fs.writeFileSync(file,JSON.stringify(d,null,2)+'\n');
}
console.log('Built soccer kit:',meshes.length,'meshes');
