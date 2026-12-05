import {eyelidPigment,makeupDefaults} from './eyelid-makeup.js';
import * as T from './vendor/three.module.js';
// Procedural anatomical layers, baked into UV0 for ordinary glTF materials.
const defaultRegionalSettings={regionalRoughness:0,foreheadRoughness:.44,noseRoughness:.37,cheekboneRoughness:.48,lowerCheekRoughness:.58,chinRoughness:.50,lipRoughness:.32,cheekPink:0,earPink:0,chinPink:0,neckPink:0,lipSeparation:0,upperLipColor:"#985640",lowerLipColor:"#B66D52",lipRecessColor:"#754236"};
export const faceSettings={...defaultRegionalSettings,orbitalShadowRecovery:0,regionalVariation:0,nasalShadowRecovery:0,oralPigment:.85,pigmentation:.10,noseRedness:.12,browPigmentation:.15,pores:.7,skinRoughness:.58,eyeshadow:.14,eyeliner:.85,underEye:.16,lipPigment:.65,blush:.10,freckles:.72,weathering:.04,freckleDensity:.90,curves:{shadow:[[0,0],[.4,.2],[1,1]],liner:[[0,0],[.4,.1],[1,1]],lips:[[0,0],[.3,.18],[1,1]],blush:[[0,0],[.5,.3],[1,1]]}};
const rgb=h=>[1,3,5].map(k=>parseInt(h.slice(k,k+2),16));
function curve(value,points){for(let i=1;i<points.length;i++){if(value<=points[i][0]){const [a,b]=[points[i-1],points[i]],t=(value-a[0])/(b[0]-a[0]||1);return a[1]+Math.max(0,t)*(b[1]-a[1]);}}return points.at(-1)[1];}
const clamp=x=>Math.max(0,Math.min(1,x)),gauss=(x,c,r)=>Math.exp(-(((x-c)/r)**2));
export function buildFaceMaps(data,skin,faceSettingsOverride=faceSettings,options={}){
 const faceSettings={...defaultRegionalSettings,...faceSettingsOverride};
 const makeup=faceSettings.makeup?{...makeupDefaults,...faceSettings.makeup}:null,makeupColor=makeup?[1,3,5].map(k=>parseInt(makeup.color.slice(k,k+2),16)):null;
 const marginAt=(x,edge)=>{const rows=data.eyelidMargins?.[x<0?'-1':'1'];if(!rows)return null;const ax=Math.abs(x);if(ax<rows[0].x||ax>rows.at(-1).x)return null;let lo=0,hi=rows.length-1;while(hi-lo>1){const m=(hi+lo)>>1;if(rows[m].x<ax)lo=m;else hi=m;}const t=(ax-rows[lo].x)/(rows[hi].x-rows[lo].x);return rows[lo][edge][0]*(1-t)+rows[hi][edge][0]*t;};
 const size=options.size||2048,c=document.createElement('canvas');c.width=c.height=size;
 const ctx=c.getContext('2d');ctx.drawImage(skin.image,0,0,size,size);
 const albedo=ctx.getImageData(0,0,size,size),rough=new Uint8ClampedArray(size*size*4),normal=new Uint8ClampedArray(size*size*4);
 for(let i=0;i<rough.length;i+=4){rough.set([255,148,0,255],i);normal.set([128,128,255,255],i);}
 // Oral UV islands have their own pigmentation; do not let saturated source mucosa show as red slivers.
 if(!options.dedicated)for(let y=Math.floor(size*.80);y<size;y++)for(let x=Math.floor(size*.70);x<size;x++){const i=(y*size+x)*4;if(albedo.data[i]>albedo.data[i+1]*1.45&&albedo.data[i]>albedo.data[i+2]*1.35){albedo.data[i]=86;albedo.data[i+1]=43;albedo.data[i+2]=40;}}
 const body=data.meshes.find(m=>m.name==='Classic_body');
 let seed=41291;const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const spots=[];for(let i=0;i<Math.round(520*faceSettings.freckleDensity/.65);i++){const x=(random()-.5)*.125,y=1.535+random()*.035;if(random()<gauss(y,1.553,.013))spots.push([x,y,.00025+random()*.00055,.35+random()*.6]);}
 const grid=new Map();for(const spot of spots){const key=Math.floor(spot[0]/.004)+','+Math.floor(spot[1]/.004);if(!grid.has(key))grid.set(key,[]);grid.get(key).push(spot);}
 const blend=(i,rgb,a)=>{a=clamp(a);for(let k=0;k<3;k++)albedo.data[i+k]=albedo.data[i+k]*(1-a)+rgb[k]*a;};
 for(let k=0;k<body.index.length;k+=3){
  const ids=body.index.slice(k,k+3),positions=ids.map(i=>body.position.slice(i*3,i*3+3));
  const facial=positions.every(p=>p[1]>=1.47&&p[1]<=1.65&&p[2]>=.075);if(!facial&&!faceSettings.regionalVariation&&!faceSettings.earPink&&!faceSettings.neckPink)continue;
  const uv=ids.map(i=>[body.uv[i*2]*size,(1-body.uv[i*2+1])*size]),[a,b,d]=uv;
  const den=(b[1]-d[1])*(a[0]-d[0])+(d[0]-b[0])*(a[1]-d[1]);if(Math.abs(den)<1e-8)continue;
  const x0=Math.max(0,Math.floor(Math.min(a[0],b[0],d[0]))),x1=Math.min(size-1,Math.ceil(Math.max(a[0],b[0],d[0]))),y0=Math.max(0,Math.floor(Math.min(a[1],b[1],d[1]))),y1=Math.min(size-1,Math.ceil(Math.max(a[1],b[1],d[1])));
  for(let py=y0;py<=y1;py++)
  for(let px=x0;px<=x1;px++){
   const u=((b[1]-d[1])*(px+.5-d[0])+(d[0]-b[0])*(py+.5-d[1]))/den,v=((d[1]-a[1])*(px+.5-d[0])+(a[0]-d[0])*(py+.5-d[1]))/den,w=1-u-v;
   if(Math.min(u,v,w)<0)continue;
   const p=[0,1,2].map(j=>positions[0][j]*u+positions[1][j]*v+positions[2][j]*w),[x,y,z]=p,i=(py*size+px)*4,front=clamp((z-.08)/.025);
   if(!facial){
    const amount=faceSettings.regionalVariation||0,variation=Math.sin(x*143+Math.sin(y*91))*Math.sin(z*121-y*67),vascular=gauss(y,1.43,.055)*gauss(x,0,.07)+gauss(Math.abs(x),.34,.07)*gauss(y,1.17,.09)+gauss(Math.abs(x),.45,.06)*gauss(y,1.04,.08)+gauss(Math.abs(x),.074,.018)*gauss(y,1.55,.04);
    blend(i,[174,125,113],amount*.22*clamp(vascular));
    for(let k=0;k<3;k++)albedo.data[i+k]+=amount*variation*5;
    rough[i+1]=Math.round(148+amount*(variation*12-clamp(vascular)*10));
    normal[i]=128+Math.sin(px*2.31+Math.sin(py))*amount*2;normal[i+1]=128+Math.cos(py*2.13+Math.sin(px))*amount*2;
    if(y>1.365){const ear=gauss(Math.abs(x),.078,.016)*gauss(y,1.55,.035),neck=gauss(x,0,.048)*gauss(y,1.425,.035);blend(i,[190,125,113],ear*faceSettings.earPink*.35+neck*faceSettings.neckPink*.25);}
    for(const region of options.regions||[]){const point=[region.symmetry==='x'?Math.abs(x):x,y,z],mask=Math.exp(-point.reduce((sum,v,j)=>sum+((v-region.center[j])/region.radius[j])**2,0));blend(i,rgb(region.color),mask*region.opacity);if(region.roughness!==undefined)rough[i+1]=rough[i+1]*(1-mask)+region.roughness*255*mask;}
    continue;
   }
   blend(i,[199,181,167],faceSettings.pigmentation*front);
   const nasalMask=gauss(x,0,.019)*gauss(y,1.53,.008)*front,shade=clamp((110-(albedo.data[i]*.3+albedo.data[i+1]*.59+albedo.data[i+2]*.11))/80);
   blend(i,[125,91,77],(faceSettings.nasalShadowRecovery||0)*nasalMask*shade);
   const eye=gauss(Math.abs(x),.032,.023),upper=eye*gauss(y,1.574,.009),under=eye*gauss(y,1.555,.006);
   // Suppress inherited broad socket pigmentation before applying contour-aligned makeup.
   const socketShade=clamp((155-(albedo.data[i]*.3+albedo.data[i+1]*.59+albedo.data[i+2]*.11))/100);
   blend(i,[175,139,120],(faceSettings.orbitalShadowRecovery||0)*upper*socketShade*front);
   const local=(Math.abs(x)-.032)/.020,upperMargin=marginAt(x,'upper'),lowerMargin=marginAt(x,'lower'),lid=upperMargin??(1.566+.004*Math.sqrt(Math.max(0,1-local*local))),liner=upperMargin!==null?gauss(y,lid,.00115):(data.eyelidMargins?0:Math.abs(local)<1?gauss(y,lid,.0011)*(1-local**8):0);
   const lr=options.lipRegion||{},lipY=lr.centerY??1.504,lipWidth=lr.width??.024,span=Math.sqrt(Math.max(0,1-(x/lipWidth)**2)),top=lipY+span*((lr.upperHeight??.009)-(lr.bowDepth??.0018)*gauss(x,0,.004)),bottom=lipY-span*(lr.lowerHeight??.010);
   const pigment=clamp((albedo.data[i]/Math.max(1,albedo.data[i+1])-1.23)/.30);
   const lip=clamp((top-y)/.002)*clamp((y-bottom)/.002)*clamp((lipWidth-Math.abs(x))/.004)*front*((lr.coverage??.25)+(1-(lr.coverage??.25))*pigment);
   const lowerLiner=lowerMargin!==null?gauss(y,lowerMargin-.00025,.00105):(data.eyelidMargins?0:Math.abs(local)<1?gauss(y,1.562-.003*Math.sqrt(Math.max(0,1-local*local)),.0009)*(1-local**8):0);
   blend(i,[115,104,94],faceSettings.eyeshadow*curve(upper,faceSettings.curves.shadow)*front);
   blend(i,[80,72,72],faceSettings.underEye*under*front);
   blend(i,[48,42,41],faceSettings.eyeliner*curve(Math.max(liner,lowerLiner*(data.eyelidMargins?.85:.65)),faceSettings.curves.liner)*front);
   if(faceSettings.makeup){
    const pigment=eyelidPigment(x,y,data.eyelidMargins?.[x<0?'-1':'1'],makeup);
    blend(i,rgb(makeup.shadowColor),pigment.shadow*front);
    blend(i,makeupColor,pigment.liner*front);
   }
   const oral=!options.dedicated&&py>size*.80&&Math.abs(x)<.04&&y>1.48&&y<1.53?1:0;
   blend(i,faceSettings.lipSeparation?rgb(faceSettings.lipRecessColor):[75,37,32],faceSettings.oralPigment*oral);
   blend(i,[132,83,70],faceSettings.lipPigment*curve(lip,faceSettings.curves.lips));
   if(faceSettings.lipSeparation){
    const lower=clamp((lipY-y)/.002+.5),color=rgb(faceSettings.upperLipColor).map((v,k)=>v*(1-lower)+rgb(faceSettings.lowerLipColor)[k]*lower);
    blend(i,color,lip*faceSettings.lipSeparation);
   }
   const malar=gauss(Math.abs(x),.040,.022)*gauss(y,1.549,.018)*front,chin=gauss(x,0,.025)*gauss(y,1.478,.014)*front;
   blend(i,[203,133,122],malar*faceSettings.cheekPink*.38);
   blend(i,[192,133,119],chin*faceSettings.chinPink*.3);
   blend(i,[182,142,131],faceSettings.blush*curve(gauss(Math.abs(x),.042,.025)*gauss(y,1.546,.013),faceSettings.curves.blush)*front);
   blend(i,[143,130,114],faceSettings.weathering*gauss(Math.abs(x),.055,.025)*gauss(y,1.54,.04)*front*(.5+.5*Math.sin(x*180)*Math.sin(y*140)));
   const gx=Math.floor(x/.004),gy=Math.floor(y/.004);
   for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++)for(const [sx,sy,r,opacity] of grid.get((gx+dx)+','+(gy+dy))||[]){
    const dist=((x-sx)/r)**2+((y-sy)/(r*.75))**2;if(dist<5)blend(i,[151,121,107],Math.exp(-dist)*opacity*faceSettings.freckles*front);
   }
   blend(i,[174,124,112],faceSettings.noseRedness*gauss(x,0,.016)*gauss(y,1.537,.012)*front);
   blend(i,[75,51,42],faceSettings.browPigmentation*gauss(Math.abs(x),.033,.023)*gauss(y,1.584,.003)*front);
   const nose=gauss(x,0,.014)*gauss(y,1.545,.018),forehead=gauss(x,0,.06)*gauss(y,1.611,.022);
   let r=faceSettings.skinRoughness-.20*nose*front-.09*forehead*front-.20*lip;
   if(faceSettings.regionalRoughness){
    let regional=faceSettings.skinRoughness;
    for(const [mask,value] of [[gauss(Math.abs(x),.045,.026)*gauss(y,1.52,.024)*front,faceSettings.lowerCheekRoughness],[malar,faceSettings.cheekboneRoughness],[forehead*front,faceSettings.foreheadRoughness],[nose*front,faceSettings.noseRoughness],[chin,faceSettings.chinRoughness],[lip,faceSettings.lipRoughness]])regional=regional*(1-clamp(mask))+value*clamp(mask);
    r=r*(1-faceSettings.regionalRoughness)+regional*faceSettings.regionalRoughness;
   }
   for(const region of options.regions||[]){const point=[region.symmetry==='x'?Math.abs(x):x,y,z],mask=Math.exp(-point.reduce((sum,v,j)=>sum+((v-region.center[j])/region.radius[j])**2,0));blend(i,rgb(region.color),mask*region.opacity);if(region.roughness!==undefined)r=r*(1-mask)+region.roughness*mask;}
   rough[i+1]=Math.round(r*255+faceSettings.regionalVariation*6*Math.sin(x*541+y*327));
   // Subtle UV micro-normal, separate from pigmentation; never freckle relief.
   const pore=Math.sin(px*2.31+Math.sin(py*1.7))*Math.cos(py*2.13);
   normal[i]=128+pore*7*faceSettings.pores;normal[i+1]=128+Math.sin(py*1.93+Math.sin(px))*7*faceSettings.pores;normal[i]+=lip*Math.sin(x*16000+Math.sin(y*3300))*4;normal[i+1]+=lip*Math.cos(x*16000)*1.5;
  }
 }
 ctx.putImageData(albedo,0,0);
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
 const tex=pixels=>{const canvas=document.createElement('canvas');canvas.width=canvas.height=size;canvas.getContext('2d').putImageData(new ImageData(pixels,size,size),0,0);return new T.CanvasTexture(canvas);};
 return {map,roughness:tex(rough),normal:tex(normal)};
}
