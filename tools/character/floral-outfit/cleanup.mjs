import {radialSurface} from '../../../src/ui/characterStudio/garment-attachment.js';
import {nearestSurface} from '../../../src/ui/characterStudio/surface-fitting.js';
import {bindBootDetails} from '../boot-details.mjs';
export function cleanFloral(meshes,data){
 const clamp=x=>Math.max(0,Math.min(1,x)),body=radialSurface(data.anatomy),top=radialSurface(meshes.find(m=>m.name==='Floral_top')),hips=radialSurface(data.meshes.find(m=>m.name==='Casual_jeans'));
 for(const m of meshes.filter(m=>/^Floral_(blazer|lapel_)/.test(m.name))){for(let i=0;i<m.position.length;i+=3){const [x,y,z]=m.position.slice(i,i+3);if(Math.abs(x)>.235||y>1.40)continue;const a=Math.atan2(x,z),r=Math.hypot(x,z),h=(y>.99?top:hips)(a,y)||body(a,y);if(!h||r<.01)continue;const fade=clamp((1.40-y)/.10)*clamp((.235-Math.abs(x))/.035),target=Math.max(h.distance+.018,r-.035),nr=r+Math.min(0,target-r)*fade*.85;m.position[i]*=nr/r;m.position[i+2]*=nr/r;}delete m.normal;}
 const boots=meshes.find(m=>m.name==='Floral_boots');
 // Ease the toe corners without changing the heel seat or sole height.
 for(let i=0;i<boots.position.length;i+=3){const [x,y,z]=boots.position.slice(i,i+3);if(y>.12)continue;const cx=Math.sign(x)*.178,t=clamp((z-.12)/.085);boots.position[i]=cx+(x-cx)*(1-.16*t*t);}
 delete boots.normal;
 const maxY=Math.max(...boots.position.filter((_,i)=>i%3===1)),surface=nearestSurface(boots),details=meshes.filter(m=>m.name.startsWith('Floral_lace_'));
 for(const m of details){const row=Number(m.name.split('_').at(-1)),target=.125+row*(maxY-.14)/6,old=.14+row*.019;for(let i=0;i<m.position.length;i+=3){const p=m.position.slice(i,i+3);p[1]+=target-old;const h=surface(p,.08);if(!h)throw Error('Boot lace misses boot');for(let k=0;k<3;k++)m.position[i+k]=h.point[k]+h.normal[k]*.002;}delete m.normal;}
 bindBootDetails(boots,details);
}
