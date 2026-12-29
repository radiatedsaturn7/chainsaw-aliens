import {normalPixels} from '/src/ui/characterStudio/surface-maps.js';
const S=1024,canvas=()=>{const c=document.createElement('canvas');c.width=c.height=S;return c;},maps={};
let seed=711;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
function recipe(name,base,kind){
 const c=canvas(),ctx=c.getContext('2d'),im=ctx.createImageData(S,S),h=new Float32Array(S*S),r=canvas(),rc=r.getContext('2d'),ri=rc.createImageData(S,S);
 for(let y=0;y<S;y++)for(let x=0;x<S;x++){const u=x/S,v=y/S,i=y*S+x,noise=rand()-.5;
 const weave=Math.sin(x*Math.PI)*Math.sin(y*Math.PI);let relief=.0012*noise,shade=1+(rand()-.5)*.035,rough=.82;
 if(kind==='cotton'||kind==='cargo'){relief+=.003*Math.sin(x*2.1)*Math.sin(y*2.3);const band=kind==='cotton'?Math.exp(-1*((v-.83)/.10)**2):Math.exp(-1*((v-.50)/.09)**2);relief+=.04*band*Math.sin(v*92+Math.sin(u*19)*.8);shade+=.022*Math.sin(u*5+v*3);rough=kind==='cotton'?.88:.83;}
 if(kind==='skin'){rough=.58;relief=.001*noise;shade=1+noise*.018;}
 if(kind==='hair'){relief=.025*Math.sin(x*.63+Math.sin(y*.014)*2)+.01*Math.sin(x*1.8);shade=.75+.3*Math.sin(x*.63+Math.sin(y*.014)*2);rough=.7;}
 if(name==='scalp')shade=.94+.06*Math.sin(x*.63+Math.sin(y*.014)*2);
 im.data.set([...base.map(a=>Math.max(0,Math.min(255,a*shade))),255],i*4);h[i]=relief;ri.data.set([rough*255,rough*255,rough*255,255],i*4);
 }
 ctx.putImageData(im,0,0);rc.putImageData(ri,0,0);
 if(name==='pocket'){
  ctx.strokeStyle='#505257';ctx.lineWidth=2;ctx.setLineDash([5,4]);ctx.strokeRect(20,20,984,984);ctx.beginPath();ctx.moveTo(20,245);ctx.lineTo(512,310);ctx.lineTo(1004,245);ctx.stroke();
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,d=Math.min(x-20,S-21-x,y-20,S-21-y);h[i]+=.045*Math.exp(-1*((d-4)/3)**2);const flap=245+65*(1-Math.abs(x-512)/492);h[i]+=.08*Math.exp(-1*((y-flap)/4)**2);}
 }
 const nc=canvas(),nx=nc.getContext('2d'),ni=nx.createImageData(S,S);ni.data.set(normalPixels(h,S,S,{strength:kind==='hair'?.35:.45,wrap:kind!=='skin'}));nx.putImageData(ni,0,0);
 const hc=canvas(),hx=hc.getContext('2d'),hi=hx.createImageData(S,S);for(let i=0;i<h.length;i++){const v=128+h[i]*700;hi.data.set([v,v,v,255],i*4);}hx.putImageData(hi,0,0);
 maps[name]={map:c.toDataURL(),normalMap:nc.toDataURL(),roughnessMap:r.toDataURL(),heightMap:hc.toDataURL()};
}
recipe('coat',[230,232,224],'cotton');recipe('shirt',[38,73,159],'cotton');recipe('cargo',[30,32,36],'cargo');recipe('pocket',[30,32,36],'cargo');recipe('skin',[194,146,124],'skin');recipe('hair',[75,77,83],'hair');recipe('scalp',[155,155,155],'hair');recipe('shoes',[28,29,31],'cargo');
// Dense groups of fine strands with tapered alpha; vertex tint selects black or blue.
{const c=canvas(),x=c.getContext('2d');for(let lane=0;lane<4;lane++)for(let j=0;j<180;j++){const u=lane*256+8+rand()*240,end=700+rand()*324,sway=(rand()-.5)*12;const g=x.createLinearGradient(0,0,0,S);g.addColorStop(0,'rgba(185,190,199,.95)');g.addColorStop(.62,'rgba(220,225,230,.95)');g.addColorStop(1,'rgba(220,225,230,0)');x.strokeStyle=g;x.lineWidth=.8+rand()*1.2;x.beginPath();x.moveTo(u,0);x.bezierCurveTo(u+sway,260,u-sway,600,u+sway/2,end);x.stroke();}maps.hair.map=c.toDataURL();}
// Face relief is deliberately independent of albedo: no beard color or eye whites converted to height.
recipe('face',[194,146,124],'skin');
{const h=new Float32Array(S*S),r=canvas(),rx=r.getContext('2d'),ri=rx.createImageData(S,S);for(let y=0;y<S;y++)for(let x=0;x<S;x++){const u=x/S,v=y/S,i=y*S+x,lip=Math.exp(-1*((v-.723)/.022)**2-1*((u-.5)/.12)**4),nose=Math.exp(-1*((v-.53)/.10)**2-1*((u-.5)/.07)**2),forehead=Math.exp(-1*((v-.23)/.13)**2);h[i]=.001*(rand()-.5)+lip*.003*Math.sin(x*.6);const rough=.60-lip*.22-nose*.13-forehead*.10;ri.data.set([rough*255,rough*255,rough*255,255],i*4);}rx.putImageData(ri,0,0);const n=canvas(),nx=n.getContext('2d'),ni=nx.createImageData(S,S);ni.data.set(normalPixels(h,S,S,{strength:.3,wrap:false}));nx.putImageData(ni,0,0);maps.face.normalMap=n.toDataURL();maps.face.roughnessMap=r.toDataURL();}
window.authoredMaps=maps;window.ready=true;
