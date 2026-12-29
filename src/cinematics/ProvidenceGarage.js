import {mergeGeometries} from '../ui/characterStudio/vendor/BufferGeometryUtils.js';
import * as T from '../ui/characterStudio/vendor/three.module.js';
// Authored establishing shot: camera inside the bay, looking north over the city.
// Surfaces use metre-scaled UVs and matching colour, roughness and tangent normals.
export function buildProvidenceGarage(){
 const root=new T.Group(),materials=new Map(),textures=[];let seed=219;
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 function surface(name,color,kind){
  const n=256,height=new Float32Array(n*n),albedo=new Uint8Array(n*n*4),normal=new Uint8Array(n*n*4),rough=new Uint8Array(n*n*4),c=new T.Color(color);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const i=y*n+x,brick=kind==='brick',joint=brick&&(y%32<3||(x+(Math.floor(y/32)%2)*32)%64<3),crack=kind==='concrete'&&Math.abs(x-130-Math.sin(y*.08)*8)<1.2;
   height[i]=joint?.15:crack?.12:.65+random()*.16+(kind==='metal'?Math.sin(x*.25)*.06:0);
   const shade=joint?.48:crack?.4:.72+random()*.27;
   for(let k=0;k<3;k++)albedo[i*4+k]=Math.round([c.r,c.g,c.b][k]*255*shade);
   albedo[i*4+3]=255;rough.fill(kind==='metal'?165:225,i*4,i*4+3);rough[i*4+3]=255;
  }
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x,v=new T.Vector3((height[y*n+(x+n-1)%n]-height[y*n+(x+1)%n])*2,(height[((y+n-1)%n)*n+x]-height[((y+1)%n)*n+x])*2,1).normalize();normal.set([(v.x*.5+.5)*255,(v.y*.5+.5)*255,(v.z*.5+.5)*255,255],i*4);}
  const tex=data=>{const t=new T.DataTexture(data,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.needsUpdate=true;textures.push(t);return t;};
  const map=tex(albedo),normalMap=tex(normal),roughnessMap=tex(rough);const m=new T.MeshStandardMaterial({map,normalMap,normalScale:new T.Vector2(.65,.65),roughnessMap,roughness:1,metalness:kind==='metal'?.65:0});materials.set(name,m);return m;
 }
 const concrete=surface('concrete','#a4a29a','concrete'),brick=surface('brick','#8a7162','brick'),steel=surface('steel','#6c797d','metal'),asphalt=surface('asphalt','#505c61','concrete'),stone=surface('stone','#9cabae','brick');
 const dark=new T.MeshStandardMaterial({color:'#17232a',roughness:.6}),glass=new T.MeshStandardMaterial({color:'#627b82',metalness:.45,roughness:.35});materials.set('dark',dark);materials.set('glass',glass);
 function box(s,p,m=concrete,rot=0){const g=new T.BoxGeometry(...s),uv=g.attributes.uv;for(let face=0;face<6;face++){const a=face<2?s[2]:s[0],b=face===2||face===3?s[2]:s[1];for(let j=0;j<4;j++){const i=face*4+j;uv.setXY(i,uv.getX(i)*a/2,uv.getY(i)*b/2);}}const o=new T.Mesh(g,m);o.position.set(...p);o.rotation.y=rot;o.castShadow=o.receiveShadow=true;root.add(o);return o;}
 // Open bay: no back wall across the horizon. Door tracks and rolled panels frame it.
 box([13,.18,15],[0,-.1,2]);box([.45,5,15],[-6.5,2.5,2],brick);box([.45,5,15],[6.5,2.5,2],brick);
 box([13,.35,15],[0,5,2],concrete);box([13,.7,.55],[0,4.65,-5],steel);
 for(const x of [-5.8,5.8]){box([.22,4.6,.28],[x,2.3,-4.8],steel);box([.12,.15,10],[x,4.4,0],steel);}
 for(let z=-4.8;z<7;z+=2.1)box([12.5,.24,.16],[0,4.65,z],steel);
 for(let z=-4.5;z<-2;z+=.28)box([11.4,.09,.25],[0,4.4,z],steel);
 for(let x=-6;x<7;x+=3)box([.018,.006,15],[x,.002,2],dark);
 for(let z=-5;z<10;z+=3)box([13,.006,.018],[0,.002,z],dark);
 // Worn threshold, drainage grate, workshop equipment kept at the edge of frame.
 box([13,.1,1],[0,-.02,-5.2],concrete);for(let x=-5.7;x<6;x+=.17)box([.07,.014,.3],[x,.045,-4.9],dark);
 box([1.3,1,.65],[-5.4,.5,0],steel);for(let y=.15;y<1;y+=.2)box([1.15,.035,.03],[-5.4,y,.34],dark);
 for(let y=.4;y<2.6;y+=.6)box([.65,.06,2],[-6,y,-2],steel);
 // Tool chest, pegboard and work light form one wall-mounted workstation.
 const rackStart=root.children.length,rackX=-3.7,rackZ=-4.65;
 box([1.75,1.3,.10],[rackX,1.72,rackZ],steel);box([1.85,.78,.65],[rackX,.39,rackZ+.22],steel);
 for(let y=.14;y<.75;y+=.16){box([1.7,.018,.035],[rackX,y,rackZ+.56],dark);box([.5,.025,.05],[rackX,y+.065,rackZ+.6],steel);}
 for(let y=1.16;y<2.3;y+=.12)for(let x=-.77;x<.8;x+=.12)box([.018,.018,.012],[rackX+x,y,rackZ+.06],dark);
 for(let i=0;i<5;i++){
  const tx=rackX-.65+i*.25,ty=1.62+(i%2)*.22;
  box([.035,.34,.045],[tx,ty,rackZ+.12],steel);
  const head=new T.Mesh(new T.TorusGeometry(.065,.017,6,16,Math.PI*1.6),steel);head.position.set(tx,ty+.2,rackZ+.12);head.rotation.z=-.3;root.add(head);
  box([.08,.10,.055],[tx,ty-.19,rackZ+.12],dark);
 }
 box([.045,.5,.05],[rackX+.65,1.65,rackZ+.12],dark);box([.27,.10,.10],[rackX+.65,1.94,rackZ+.12],steel);
 // Workshop fittings catch warm practical light against the cold doorway.
 const lampMat=new T.MeshStandardMaterial({color:'#e3d6a5',emissive:'#ffcf82',emissiveIntensity:2});materials.set('worklamp',lampMat);
 box([1.5,.08,.16],[rackX,2.5,rackZ+.18],dark);box([1.35,.025,.12],[rackX,2.45,rackZ+.18],lampMat);
 const taskLight=new T.PointLight('#ffd29b',13,5,2);taskLight.position.set(rackX,2.25,rackZ+.55);root.add(taskLight);
 const cable=new T.Mesh(new T.TorusGeometry(.26,.025,8,32),dark);cable.position.set(rackX-.6,.18,rackZ+1);cable.rotation.x=Math.PI/2;root.add(cable);
 for(let i=0;i<4;i++){const can=new T.Mesh(new T.CylinderGeometry(.075,.075,.24,12),steel);can.position.set(rackX-.5+i*.23,.92,rackZ+.2);root.add(can);}
 box([.6,.09,.12],[rackX+.4,.86,rackZ+.38],dark);
 const workstation=new T.Group();workstation.name='Left wall workbench';
 for(const part of root.children.slice(rackStart)){part.position.x-=rackX;part.position.z-=rackZ;workstation.add(part);}
 workstation.rotation.y=Math.PI/2;workstation.position.set(-6.18,0,-3.9);root.add(workstation);
 for(const x of [-5.9,5.9]){box([.06,3.5,.08],[x,1.75,-4.7],steel);box([.3,.45,.12],[x,1.3,-4.55],steel);}
 // Suspended twin-tube ceiling fixture lights the occupied bay from above.
 const overheadMat=new T.MeshStandardMaterial({color:'#fff3da',emissive:'#fff0d0',emissiveIntensity:3,roughness:.4});materials.set('overhead-diffuser',overheadMat);
 box([2.8,.14,.55],[-.5,4.25,-2.1],steel);
 for(const x of [-1.65,.65])box([.035,.65,.035],[x,4.64,-2.1],steel);
 for(const z of [-2.26,-1.94])box([2.55,.045,.10],[-.5,4.16,z],overheadMat);
 const overheadLight=new T.PointLight('#fff0d5',45,9,2);overheadLight.name='Garage overhead light';overheadLight.position.set(-.5,3.95,-2.1);root.add(overheadLight);
 // Hilltop forecourt falls away to a dense, damaged Providence skyline.
 const forecourtStart=-5,forecourtEnd=-7.5;
 box([110,.3,112.5],[0,-6.65,-63.75],asphalt);box([14,.3,forecourtStart-forecourtEnd],[0,-.17,(forecourtStart+forecourtEnd)/2],concrete);box([16,6,.7],[0,-3.3,forecourtEnd],brick);
 for(const x of [-8,8])box([.4,1.1,forecourtStart-forecourtEnd],[x,.35,(forecourtStart+forecourtEnd)/2],brick);
 const cityStart=root.children.length;
 function building(x,z,w,h,d,index){
  box([w,h,d],[x,h/2-2,z],index%3?stone:brick);
  for(let y=0;y<h-1;y+=1.3)for(let dx=-w/2+.45;dx<w/2-.2;dx+=.95){if(random()<.22)continue;box([.48,.78,.03],[x+dx,y-1,z+d/2+.025],random()<.4?glass:dark);}
  for(let y=1;y<h;y+=3)box([w+.12,.12,d+.1],[x,y-2,z],concrete);
  // Broken roof parapets and exposed floor plates, varied silhouettes.
  for(let j=0;j<3;j++)box([w/4,.3+random()*1.3,.22],[x-w*.35+j*w*.28,h-1.8,z+d/2],concrete);
  if(index%3===0){box([w*.7,.25,d*.6],[x+.3,h-1,z],dark,.13);for(let j=0;j<4;j++)box([.06,1+random(),.06],[x-w*.3+j*.5,h-.8,z],steel);}
 }
 for(let i=0;i<38;i++){const x=(i%13-6)*5.3+(random()-.5)*2,z=-30-Math.floor(i/13)*18;building(x,z,3+random()*2,2+random()*5,3+random()*4,i);}
 // Industrial Trust / Superman Building: stepped Art Deco crown, dominant landmark.
 const x=-2,z=-63;building(x,z,7,23,6,2);for(let i=0;i<4;i++)box([6-i*1.2,2.5,5-i*.9],[x,22+i*2,z],stone);
 box([.45,4,.45],[x,31,z],steel);for(const dx of [-2.7,-1.4,0,1.4,2.7])box([.22,22,.18],[x+dx,10,z+3.12],concrete);
 // Collapsed masonry shells have irregular broken edges and exposed floor slabs.
 for(const [rx,rz] of [[-11,-26],[8,-29],[20,-38],[-23,-40]]){
  const shape=new T.Shape();shape.moveTo(-3,0);shape.lineTo(3,0);shape.lineTo(3,5.8);shape.lineTo(2.1,5.4);shape.lineTo(1.7,3.2);shape.lineTo(.5,3.6);shape.lineTo(-.4,2.4);shape.lineTo(-1.4,4.2);shape.lineTo(-2.2,4);shape.lineTo(-3,6);shape.closePath();
  const wall=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.35,bevelEnabled:false}),brick);wall.position.set(rx,-2,rz);wall.scale.y=2.2;wall.castShadow=wall.receiveShadow=true;root.add(wall);
  for(let j=0;j<3;j++){const slab=box([5,.16,3],[rx,j*1.4-1.5,rz-1.5],concrete);if(j===2)slab.rotation.z=.22;box([.13,5,.13],[rx-2.4,.5,rz-2.5],steel);}
 }
 // A second stepped tower, and the distant State House dome.
 building(15,-71,8,17,7,4);box([5,3,5],[15,16,-71],stone);box([2,2,2],[15,18.5,-71],concrete);
 box([12,3,6],[-20,1,-62],stone);box([4,3,4],[-20,4,-62],concrete);
 const dome=new T.Mesh(new T.SphereGeometry(2.5,24,12,0,Math.PI*2,0,Math.PI/2),stone);dome.position.set(-20,5.5,-62);root.add(dome);box([.3,2,.3],[-20,8,-62],steel);
 for(const o of root.children.slice(cityStart))o.position.y-=6;
 // Distant rolling terrain, individually shaped meshes with continuous UVs/normals.
 for(let ridge=0;ridge<3;ridge++){
  const geo=new T.PlaneGeometry(300,85,100,24);geo.rotateX(-Math.PI/2);const a=geo.attributes.position;
  for(let i=0;i<a.count;i++){const x=a.getX(i),z=a.getZ(i);a.setY(i,Math.sin(x*.035+ridge)*5+Math.sin(x*.071+z*.03)*2+Math.cos(z*.05)*2+ridge*2);}
  geo.computeVertexNormals();const terrain=new T.Mesh(geo,asphalt);terrain.position.set(0,1,-112-ridge*26);terrain.receiveShadow=true;root.add(terrain);
 }
 // Severed elevated highway: piers survive where the deck has fallen away.
 for(let i=0;i<9;i++){
  const hx=-30+i*8,hz=-38+Math.sin(i*.45)*6;
  box([.85,7,1.2],[hx,-3,hz],concrete);box([4,.6,2.1],[hx,.6,hz],concrete);
  if(i===3||i===6){const fallen=box([5,.35,4],[hx+2,-2,hz],concrete);fallen.rotation.z=.55;for(let j=0;j<6;j++)box([1.8,.035,.035],[hx-2,1,hz-1.5+j*.6],steel);continue;}
  box([7.5,.4,4],[hx,1,hz],asphalt);
  for(const dz of [-2,2]){box([7.5,.35,.18],[hx,1.4,hz+dz],concrete);}
  for(let j=0;j<3;j++)box([1,.008,.09],[hx-2+j*2,1.21,hz],stone);
 }
 // Tree silhouettes connect the industrial ruins to the surrounding wooded hills.
 for(let i=0;i<80;i++){
  const tx=(random()-.5)*140,tz=-32-random()*95,th=2+random()*4;
  if(Math.abs(tx)<6&&tz>-65)continue;
  const trunk=new T.Mesh(new T.CylinderGeometry(.06,.16,th,7),dark);trunk.position.set(tx,-5+th/2,tz);root.add(trunk);
  for(let j=0;j<3;j++){const crown=new T.Mesh(new T.ConeGeometry((1.3-j*.28)*(th/4),th*.55,9),dark);crown.position.set(tx,-5+th*(.55+j*.15),tz);root.add(crown);}
 }
 // Sky dome is a mesh: sunset gradient and layered storm clouds, independent of fog.
 const skyMat=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{},vertexShader:`varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec3 p;float hash(vec2 v){return fract(sin(dot(v,vec2(127.1,311.7)))*43758.5453);}float noise(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}void main(){vec3 d=normalize(p);float h=d.y;vec3 dusk=mix(vec3(.92,.31,.14),vec3(.42,.16,.40),smoothstep(-.04,.20,h));dusk=mix(dusk,vec3(.055,.07,.18),smoothstep(.12,.65,h));float cloud=noise(vec2(d.x*5.,h*38.))+noise(vec2(d.x*13.,h*95.))*.45;float bands=smoothstep(.5,1.1,cloud)*smoothstep(.02,.12,h)*(1.-smoothstep(.3,.55,h));dusk=mix(dusk,vec3(.12,.075,.19),bands*.8);float sun=pow(max(0.,dot(d,normalize(vec3(.32,.075,-1.)))),600.);dusk+=sun*vec3(1.,.5,.16);gl_FragColor=vec4(dusk,1.);}`});
 materials.set('sunset',skyMat);const sky=new T.Mesh(new T.SphereGeometry(170,48,24),skyMat);sky.position.set(0,0,0);sky.renderOrder=-10;root.add(sky);
 // Angular rubble meshes at the apron and broken masonry beyond it.
 for(let i=0;i<65;i++){const a=random()*Math.PI*2,r=11+random()*10;const g=new T.DodecahedronGeometry(.12+random()*.36,0),o=new T.Mesh(g,concrete);o.position.set(Math.cos(a)*r,-6.28,-13+Math.sin(a)*r*.3);o.rotation.set(random(),random(),random());o.scale.y=.5;o.castShadow=o.receiveShadow=true;root.add(o);}
 // Snow exists entirely beyond the garage threshold (z < -5.6).
 const snowPositions=new Float32Array(1000*3),snowSeeds=Array.from({length:1000},()=>[random()*54-27,random()*13,random()*45]);
 const snowGeometry=new T.BufferGeometry();snowGeometry.setAttribute('position',new T.BufferAttribute(snowPositions,3));
 const snowMaterial=new T.PointsMaterial({color:'#eee5ee',size:.045,transparent:true,opacity:.75,depthWrite:false});materials.set('snow',snowMaterial);const snow=new T.Points(snowGeometry,snowMaterial);snow.frustumCulled=false;root.add(snow);
 const animate=time=>{for(let i=0;i<snowSeeds.length;i++){const [x,y,z]=snowSeeds[i];snowPositions[i*3]=x+Math.sin(time*.5+i)*.4;snowPositions[i*3+1]=((y-time*.65)%13+13)%13-.4;snowPositions[i*3+2]=-5.7-z;}snowGeometry.attributes.position.needsUpdate=true;};animate(0);
 // Batch static scenery by surface; keep snow and the sky independently animated.
 root.updateMatrixWorld(true);const batches=new Map(),staticMeshes=[];
 root.traverse(o=>{if(o.isMesh&&!o.material.isShaderMaterial){const list=batches.get(o.material)||[];const geometry=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();geometry.applyMatrix4(o.matrixWorld);list.push(geometry);batches.set(o.material,list);staticMeshes.push(o);}});
 for(const o of staticMeshes){o.removeFromParent();o.geometry.dispose();}
 for(const [material,geometries] of batches){const mesh=new T.Mesh(mergeGeometries(geometries),material);mesh.castShadow=mesh.receiveShadow=true;root.add(mesh);for(const g of geometries)g.dispose();}
 root.userData={setting:'providence-garage',indoor:true,materials,textures,animate,forecourt:{start:forecourtStart,end:forecourtEnd}};return root;
}
