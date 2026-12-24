import * as T from '../ui/characterStudio/vendor/three.module.js';
export function buildMapTable(){
 const root=new T.Group(),materials=new Map(),textures=[];
 const wood=new T.MeshStandardMaterial({color:'#4c382a',roughness:.86}),paper=new T.MeshStandardMaterial({color:'#d6c39d',roughness:1});materials.set('wood',wood);materials.set('map',paper);
 if(typeof document!=='undefined'){
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=640;const ctx=canvas.getContext('2d');ctx.fillStyle='#cbbb98';ctx.fillRect(0,0,1024,640);
  let seed=75;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  for(let i=0;i<22000;i++){ctx.fillStyle=`rgba(66,51,29,${rnd()*.09})`;ctx.fillRect(rnd()*1024,rnd()*640,2,2);}
  ctx.strokeStyle='#929376';ctx.lineWidth=1;
  for(let j=0;j<30;j++){ctx.beginPath();for(let x=0;x<=1024;x+=8){const y=j*25+Math.sin(x*.009+j*.5)*24+Math.sin(x*.024+j)*7;x?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.stroke();}
  ctx.fillStyle='#849e9c';ctx.beginPath();ctx.moveTo(710,640);ctx.bezierCurveTo(670,500,780,490,735,380);ctx.bezierCurveTo(690,330,745,300,700,240);ctx.lineTo(740,230);ctx.bezierCurveTo(780,340,760,360,790,410);ctx.lineTo(900,640);ctx.fill();
  const roads=[[[160,530],[300,350],[510,310],[710,245],[800,80]],[[100,280],[310,240],[520,320],[720,250],[950,280]],[[260,70],[430,210],[510,310],[560,580]]];
  for(const points of roads){ctx.strokeStyle='#a78055';ctx.lineWidth=7;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();ctx.strokeStyle='#eee0bc';ctx.lineWidth=3;ctx.stroke();}
  ctx.strokeStyle='#98574b';ctx.lineWidth=3;ctx.setLineDash([10,7]);ctx.beginPath();ctx.moveTo(310,240);ctx.lineTo(510,310);ctx.lineTo(710,245);ctx.lineTo(800,80);ctx.stroke();ctx.setLineDash([]);
  // Southern approaches meet the main route under the two pointing hands.
  for(const [color,points,label] of [
   ['#98574b',[[400,450],[440,390],[510,310]],'WEST APPROACH'],
   ['#456b79',[[650,500],[610,410],[510,310]],'RIVER DETOUR']
  ]){
   ctx.strokeStyle=color;ctx.lineWidth=3;ctx.setLineDash([9,6]);ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();ctx.setLineDash([]);
   const [x,y]=points[1];ctx.beginPath();ctx.moveTo(x-10,y+5);ctx.lineTo(x,y-8);ctx.lineTo(x+8,y+7);ctx.stroke();
   ctx.font='13px monospace';ctx.fillStyle=color;ctx.fillText(label,points[0][0]-48,points[0][1]+30);
  }
  ctx.font='bold 23px serif';ctx.fillStyle='#454435';ctx.fillText('PROVIDENCE',690,215);ctx.fillText('BOSTON',795,58);ctx.fillText('PACHaug'.toUpperCase(),180,220);ctx.font='16px monospace';ctx.fillText('ROUTE SURVEY / SECTOR 01',32,42);ctx.fillText('116',442,202);ctx.fillText('44',430,290);
  for(const [x,y] of [[310,240],[510,310],[710,245],[800,80]]){ctx.beginPath();ctx.arc(x,y,11,0,Math.PI*2);ctx.strokeStyle='#974f42';ctx.lineWidth=3;ctx.stroke();}
  ctx.strokeStyle='rgba(90,71,45,.24)';ctx.lineWidth=2;for(const x of [256,512,768]){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,640);ctx.stroke();}ctx.beginPath();ctx.moveTo(0,320);ctx.lineTo(1024,320);ctx.stroke();
  const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;textures.push(texture);paper.map=texture;
 }
 const table=new T.Mesh(new T.BoxGeometry(2.5,.10,1.4),wood);table.position.y=.75;table.receiveShadow=true;root.add(table);
 const map=new T.Mesh(new T.PlaneGeometry(1.65,1.03),paper);map.rotation.x=-Math.PI/2;map.position.y=.806;map.receiveShadow=true;root.add(map);
 const pencilMat=new T.MeshStandardMaterial({color:'#bd8e35',roughness:.7});materials.set('pencil',pencilMat);const pencil=new T.Mesh(new T.CylinderGeometry(.008,.008,.25,6),pencilMat);pencil.rotation.z=Math.PI/2;pencil.rotation.y=.25;pencil.position.set(.3,.82,.40);root.add(pencil);
 root.userData={setting:'map-table',indoor:true,materials,textures};return root;
}
