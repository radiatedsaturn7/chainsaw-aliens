import {buildMapTable} from './MapTable.js';
import {buildProvidenceGarage} from './ProvidenceGarage.js';
import * as T from '../ui/characterStudio/vendor/three.module.js';
// Metres, Y-up. All scenery is real geometry, including window openings and props.
export function buildScenery(setting){
 if(setting==='map-table')return buildMapTable();
 if(setting==='providence-garage')return buildProvidenceGarage();
 const root=new T.Group(),materials=new Map();
 const pixels=new Uint8Array(256*256*4);let grainSeed=7331;
 for(let i=0;i<pixels.length;i+=4){grainSeed=(Math.imul(grainSeed,1664525)+1013904223)>>>0;const x=(i/4)%256,y=Math.floor(i/1024),scratch=((y*7+x)%113)<2?20:0,n=185+(grainSeed%50)+Math.sin(x*.15+y*.06)*8-scratch;pixels[i]=pixels[i+1]=pixels[i+2]=n;pixels[i+3]=255;}
 const grain=new T.DataTexture(pixels,256,256);grain.colorSpace=T.SRGBColorSpace;grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.repeat.set(3,3);grain.generateMipmaps=true;grain.minFilter=T.LinearMipmapLinearFilter;grain.magFilter=T.LinearFilter;grain.needsUpdate=true;

 const mat=(color,metal=0)=>{const key=color+':'+metal;if(!materials.has(key))materials.set(key,new T.MeshStandardMaterial({color,map:grain,bumpMap:grain,bumpScale:.008,roughness:metal?.48:.9,metalness:metal}));return materials.get(key);};
 const add=(geometry,color,p,rotation=[0,0,0],metal=0)=>{const mesh=new T.Mesh(geometry,mat(color,metal));mesh.position.set(...p);mesh.rotation.set(rotation[0]||0,rotation[1]||0,rotation[2]||0);mesh.castShadow=true;mesh.receiveShadow=true;root.add(mesh);return mesh;};
 const box=(size,p,color,rotation=[0,0,0],metal=0)=>add(new T.BoxGeometry(...size),color,p,rotation,metal);
 const cylinder=(top,bottom,height,p,color,rotation=[0,0,0],segments=12)=>add(new T.CylinderGeometry(top,bottom,height,segments),color,p,rotation);
 const sphere=(r,p,color,scale=[1,1,1])=>{const m=add(new T.IcosahedronGeometry(r,1),color,p);m.scale.set(...scale);return m;};
 const beam=(a,b,r,color)=>{const direction=new T.Vector3(...b).sub(new T.Vector3(...a)),m=cylinder(r,r,direction.length(),a,color);m.position.addScaledVector(direction,.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),direction.normalize());return m;};
 let seed=Array.from(setting).reduce((a,c)=>a+c.charCodeAt(0),42);const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const indoor=['garage','lab','house','music-shop','radio','tunnel'].includes(setting);
 box([80,.12,80],[0,-.08,0],indoor?'#484a48':setting==='snow'?'#c0cacc':'#343d38');
 function table(x,z,width=1.6){box([width,.09,.75],[x,.79,z],'#645244');for(const dx of [-width*.43,width*.43])for(const dz of [-.3,.3])box([.07,.76,.07],[x+dx,.38,z+dz],'#34383a');}
 function paper(x,y,z){box([.42,.004,.32],[x,y,z],'#c7b68e');for(let i=0;i<5;i++)box([.25,.006,.004],[x,y+.004,z-.12+i*.05],'#6b7873',[0,(i-2)*.18,0]);}
 function mug(x,y,z){cylinder(.045,.04,.09,[x,y+.045,z],'#b7aaa0');const handle=add(new T.TorusGeometry(.028,.006,6,12),'#b7aaa0',[x+.05,y+.052,z]);handle.rotation.y=Math.PI/2;}
 function guitar(x,y,z,scale=1,angle=0){
  const group=new T.Group();group.position.set(x,y,z);group.scale.setScalar(scale);group.rotation.z=angle;root.add(group);
  const shape=new T.Shape();shape.moveTo(0,.27);shape.bezierCurveTo(.12,.29,.24,.21,.17,.09);shape.bezierCurveTo(.12,.02,.25,-.04,.25,-.17);shape.bezierCurveTo(.25,-.34,-.25,-.34,-.25,-.17);shape.bezierCurveTo(-.25,-.04,-.12,.02,-.17,.09);shape.bezierCurveTo(-.24,.21,-.12,.29,0,.27);
  const hole=new T.Path();hole.absarc(0,.055,.06,0,Math.PI*2,true);shape.holes.push(hole);
  const back=new T.Mesh(new T.ShapeGeometry(new T.Shape(shape.getPoints(32))),mat('#2d251c'));back.position.z=-.002;group.add(back);
  const body=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.09,bevelEnabled:true,bevelThickness:.008,bevelSize:.008,bevelSegments:2,steps:1,curveSegments:16}),mat('#a57b45'));group.add(body);
  const part=(size,p,color)=>{const m=new T.Mesh(new T.BoxGeometry(...size),mat(color));m.position.set(...p);group.add(m);return m;};
  part([.065,.62,.035],[0,.52,.07],'#493627');part([.095,.16,.045],[0,.89,.07],'#7c5631');part([.15,.022,.018],[0,-.15,.11],'#453127');
  for(let i=0;i<12;i++)part([.07,.003,.004],[0,.25+i*.043,.092],'#c1bbaa');
  for(let i=0;i<6;i++)part([.0012,1.04,.002],[(i-2.5)*.009,.37,.115],'#d1c5a4');
  for(const side of [-1,1])for(let i=0;i<3;i++)part([.025,.012,.015],[side*.058,.84+i*.035,.07],'#b3afa1');
  group.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});return group;
 }
 function radio(x,y,z){box([.35,.19,.17],[x,y+.1,z],'#242c30');box([.14,.065,.005],[x-.055,y+.12,z+.087],'#597e69');for(let i=0;i<5;i++)box([.08,.005,.006],[x+.09,y+.055+i*.022,z+.09],'#111618');beam([x+.1,y+.19,z],[x+.16,y+.57,z],.004,'#8c9697');}
 function tree(x,z,size=1){const h=(2.5+random()*3)*size;cylinder(.035,.14*size,h,[x,h/2,z],'#4b4540');for(let j=0;j<5;j++){const y=h*(.3+j*.13),a=random()*6.28;beam([x,y,z],[x+Math.cos(a)*size,y+size*.35,z+Math.sin(a)*size],.035*size,'#514c45');}if(setting!=='city')for(let j=0;j<3;j++)cylinder(0,size*(1.2-j*.22),h*.45,[x,h*(.6+j*.12),z],'#263e38',[],7);}
 function skyline(){for(let i=0;i<22;i++){const x=(i-11)*2.3,z=-16-random()*12,h=2+random()*7;box([1.6,h,1.7],[x,h/2,z],'#414c50');for(let y=.6;y<h-.3;y+=.8)for(const dx of [-.42,.35])if(random()>.45)box([.25,.32,.012],[x+dx,y,z+.86],random()>.8?'#b99a65':'#26363b');}}
 function shelf(x,z){for(let y=.4;y<2;y+=.5){box([1.3,.055,.45],[x,y,z],'#64635a');for(let i=0;i<4;i++)box([.14+random()*.12,.18+random()*.2,.25],[x-.45+i*.28,y+.15,z],['#63594b','#525c59','#6e493b'][i%3]);}for(const dx of [-.65,.65])box([.04,2.1,.05],[x+dx,1.05,z],'#373e40');}
 if(indoor){
  box([9,3.6,.18],[0,1.8,-3.4],setting==='house'?'#686052':'#555c59');
  box([.18,3.6,7],[-4.5,1.8,0],'#414947');box([.18,3.6,7],[4.5,1.8,0],'#414947');
  for(let x=-4;x<=4;x+=1)box([.055,3.6,.12],[x,1.8,-3.27],'#343b39');
  box([9,.1,7],[0,3.6,0],'#303838');
  for(const x of [-2.7,2.7]){const window=box([1.7,1.2,.2],[x,2,-3.22],setting==='house'&&x>0?'#b2a075':'#718a92');if(setting==='house'&&x>0){window.material.emissive.set('#dcb66e');window.material.emissiveIntensity=.45;}for(const dx of [-.85,0,.85])box([.045,1.25,.24],[x+dx,2,-3.08],'#292f31');box([1.75,.045,.24],[x,2,-3.08],'#292f31');}
  for(let i=0;i<30;i++)box([random()*.5+.08,.005,.006],[(random()-.5)*8,.001,(random()-.5)*6],'#282e2c',[0,random()*6.28,0]);
 }
 if(indoor){
  for(let i=0;i<12;i++)box([.6+random()*.5,.15+random()*.35,.025],[(random()-.5)*8,.2+random()*2.8,-3.28],i%2?'#77786c':'#393e3b',[0,0,(random()-.5)*.1]);
  for(let x=-4;x<=4;x+=2)box([.015,.005,7],[x,.003,0],'#252c2b');for(let z=-3;z<=3;z+=2)box([9,.005,.015],[0,.003,z],'#252c2b');
  for(const x of [-3,3]){beam([x,3.3,-3],[x,3.3,2],.035,'#75796f');box([1,.04,.12],[x,3,-.5],'#d5c9a2');}
 }
 if(setting==='garage'){
  table(-2,-1.7,2.4);shelf(2.8,-2.8);radio(-2.7,.84,-1.7);paper(-1.8,.84,-1.6);
  for(let i=0;i<5;i++){const tire=add(new T.TorusGeometry(.30,.10,8,24),'#202629',[2.7,.15+i*.19,-1]);tire.rotation.x=Math.PI/2;}
  box([1.1,.78,.55],[-3,.39,.2],'#804239');for(let i=0;i<4;i++)box([.9,.025,.025],[-3,.18+i*.17,.49],'#b6ae97');
  for(const x of [-1.4,1.4])box([.08,3.1,.08],[x,1.55,-2.8],'#9e813d');
 }else if(setting==='lab'||setting==='radio'){
  table(-1.6,-1.6,2.2);table(1.5,-2.5,2.4);shelf(3,-2.8);radio(-1.4,.84,-1.5);
  for(let i=0;i<3;i++){box([.58,.42,.15],[-2.2+i*.6,1.15,-1.85],'#232d30');box([.50,.34,.012],[-2.2+i*.6,1.15,-1.767],'#335752');box([.1,.18,.1],[-2.2+i*.6,.91,-1.85],'#353c3e');}
  for(let i=0;i<18;i++){const x=(random()-.5)*7,z=-1-random()*2;sphere(.05+random()*.08,[x,.05,z],'#777773',[1,.4,1.2]);}
 }else if(setting==='music-shop'){
  for(const x of [-2.6,-1.4,1.4,2.6])guitar(x,1.35,-3.10,.8);
  guitar(-.65,.84,.42,.85,-.95);
  box([2.6,.42,.65],[0,.21,-.08],'#574d45');table(2,-1.4,1);radio(2,.84,-1.4);
 }else if(setting==='tunnel'){
  for(let z=-3;z<=2;z+=1){beam([-2,0,z],[-2,2.6,z],.08,'#6d756e');beam([2,0,z],[2,2.6,z],.08,'#6d756e');beam([-2,2.6,z],[2,2.6,z],.08,'#6d756e');}
  for(const x of [-1.7,1.7])beam([x,2.2,-3],[x,2.2,3],.13,'#6f6552');
 }else if(setting==='house'){
  box([1.1,1.3,.3],[-2.3,.7,-2.9],'#5e4837');box([.9,.09,.4],[-2.3,1.39,-2.8],'#75624d');table(2,-1.5,1.3);mug(2,.84,-1.5);
  box([1.6,.45,.6],[0,.23,-2],'#534c49');box([1.6,.65,.14],[0,.65,-2.25],'#655c53');
 }else{
  if(['city','summit','road','speedway'].includes(setting))skyline();
  if(['forest','camp','road','summit','snow'].includes(setting))for(let i=0;i<50;i++){const a=random()*6.28,r=5+random()*18;tree(Math.cos(a)*r,Math.sin(a)*r,.65+random()*.6);}
  for(let i=0;i<35;i++){const a=random()*6.28,r=3+random()*9;sphere(.15+random()*.4,[Math.cos(a)*r,.05,Math.sin(a)*r],'#5d625c',[1,.5,1.3]);}
  if(['road','city','speedway'].includes(setting)){if(setting==='road')paper(0,.94,-2.1);box([7,.025,70],[0,-.006,-3],'#30383b');for(let i=-15;i<15;i++)box([.08,.005,1.3],[0,.01,i*2.5],'#c2bca6');for(const x of [-4,4]){beam([x,.7,-16],[x,.7,16],.07,'#7b8585');for(let z=-15;z<=15;z+=3)box([.07,.8,.07],[x,.4,z],'#636b68');}}
  if(setting==='substation'){
   for(const x of [-2.5,0,2.5]){box([1.4,1.5,1.2],[x,.75,-2],'#697673');for(let i=0;i<7;i++)box([.08,1.25,1.3],[x-.6+i*.2,.75,-2],'#424f4b');for(const dx of [-.45,.45]){cylinder(.08,.08,.55,[x+dx,1.8,-2],'#b3aea0');beam([x+dx,2.05,-2],[x+dx,3.4,-2],.015,'#353d3c');}}
   for(const x of [-4,4]){beam([x,0,-3],[x,4,-3],.10,'#737e7d');beam([x,4,-3],[-x,4,-3],.07,'#737e7d');}
  }
  if(setting==='oilfield'){
   for(const x of [-3,0,3]){box([2,.16,2],[x,.08,-3],'#888c82');beam([x-.6,.16,-3],[x,2.5,-3],.10,'#514c43');beam([x+.6,.16,-3],[x,2.5,-3],.10,'#514c43');beam([x-1.1,2.4,-3],[x+1.1,2.7,-3],.16,'#796c50');beam([x+1,2.6,-3],[x+1,.1,-3],.025,'#a0a499');}
  }
  if(setting==='speedway')for(let row=0;row<2;row++)for(let i=0;i<14;i++)box([.5,.005,.5],[-3.25+i*.5,.014,1+row*.5],(i+row)%2?'#272d2e':'#c4c1ae');
  if(setting==='speedway')for(let row=0;row<5;row++)box([12,.15,.65],[0,.3+row*.4,-6-row*.7],'#797d79');
  if(setting==='camp'){
   for(let i=0;i<14;i++){const a=i/14*Math.PI*2;sphere(.11,[Math.sin(a)*.45,.07,-1+Math.cos(a)*.45],'#62635a',[1,.7,1]);}
   for(let i=0;i<4;i++)beam([-.3,.08,-1+i*.08],[.3,.13,-1.2+i*.08],.06,'#52402f');
   const flame=add(new T.ConeGeometry(.17,.5,7),'#e6a34e',[0,.32,-1]);flame.material=new T.MeshBasicMaterial({color:'#e5a252'});flame.userData.flame=true;
   const fire=new T.PointLight('#ffb060',5,7,2);fire.position.set(0,.6,-1);root.add(fire);
   box([2.7,.38,.52],[0,.19,.05],'#594b3e');table(2,-.8,.8);mug(1.85,.84,-.8);mug(2.13,.84,-.8);paper(2,.84,-.65);
  }
 }
 root.userData={setting,indoor,materials,grain};return root;
}
export function disposeScenery(root){root.userData.grain?.dispose();for(const t of root.userData.textures||[])t.dispose();root.traverse(o=>{o.geometry?.dispose();});for(const m of root.userData.materials?.values()||[])m.dispose();root.traverse(o=>{if(o.userData.flame)o.material.dispose();});}
