// Metres in rest pose. Periodic theta coordinates let folds cross the back seam.
export function curves(name,isTop,add){
 if(isTop){
  for(let j=0;j<3;j++)add([-.58,1.23+j*.031],[.02,1.237+j*.031],[.62,1.246+j*.031],.008,.006);
  for(const s of [-1,1])for(let j=0;j<3;j++)add([s*1.60,1.01+j*.047],[s*1.03,1.035+j*.043],[s*.58,1.01+j*.041],.0065,.0045);
  add([-1.28,1.025],[-.15,1.04],[.90,1.066],.008,.0045);
  for(let j=0;j<3;j++)add([2.28,1.085+j*.1],[3.15,1.096+j*.1],[4.02,1.108+j*.1],.0075,.0055);
 }else if(/sock|stocking/i.test(name)){
  for(const y of [.115,.147,.181])add([-Math.PI,y],[0,y+.012],[Math.PI,y+.005],.009,.0032);
  for(const y of [.445,.470,.495])add([-Math.PI,y],[0,y+.008],[Math.PI,y+.003],.005,.0017);
 }else{
  const skirt=/skirt/i.test(name);
  if(skirt){for(let j=0;j<3;j++)add([-.90,.78+j*.027],[0,.791+j*.027],[.90,.798+j*.027],.007,.0025);}
  else{
   for(const s of [-1,1])for(let j=0;j<4;j++)add([s*1.85,.867+j*.019],[s*1.04,.855+j*.018],[s*(.06+j*.04),.799+j*.016],.0048,.0041);
   add([2.17,.846],[3.16,.865],[4.12,.885],.006,.0014);
   add([2.30,.894],[3.18,.908],[4.00,.925],.006,.0012);
   for(const s of [-1,1])for(let j=0;j<4;j++){const y=.60+j*.043,tilt=[.023,-.017,.031,-.025][j];add([s*2.05,y],[s*2.62,y+tilt*.6],[s*3.08,y+tilt],.009,.0028);}
   if(/jeans/i.test(name))for(const s of [-1,1])for(let j=0;j<3;j++)add([s*.35,.34+j*.039],[s*1.15,.355+j*.039],[s*2.05,.349+j*.039],.012,.0038);
  }
  for(const s of [-1,1])for(let j=0;j<2;j++)add([s*.65,.927+j*.022],[s*1.4,.916+j*.025],[s*2.15,.933+j*.022],.005,.0012);
 }
}
// Traced from the authored denim atlas, in its original UV coordinates.
// Follow pocket outlines only; do not derive height from arbitrary color/freckles.
const pocketLines=[[[212,516],[217,467],[226,445],[268,434],[302,469],[305,524]],[[93,522],[97,488],[113,467],[157,464]],[[489,527],[486,472],[500,454],[532,439],[590,455],[593,524]],[[620,480],[652,478],[668,488],[678,542]]].map(line=>line.map(([x,y])=>[x/1024,y/1024]));
export function pocketHeight(u,v){let d=Infinity;for(const line of pocketLines)for(let i=1;i<line.length;i++){const a=line[i-1],b=line[i],dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((u-a[0])*dx+(v-a[1])*dy)/(dx*dx+dy*dy)));d=Math.min(d,(u-a[0]-t*dx)**2+(v-a[1]-t*dy)**2);}return .00075*Math.exp(-d/(.0018**2));}
