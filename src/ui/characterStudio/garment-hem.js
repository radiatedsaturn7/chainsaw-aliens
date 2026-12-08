// Clip a covered hem at a design plane, interpolating UVs and bone influences.
// Original vertices above the plane are never moved.
export function clipGarmentHem(m,height,keepAbove=true){
 const original=m.index.slice(),edges=new Map(),out=[];
 const intersection=(a,b)=>{if(m.position[a*3+1]===height)return a;if(m.position[b*3+1]===height)return b;const key=[Math.min(a,b),Math.max(a,b)].join(':');if(edges.has(key))return edges.get(key);const t=(height-m.position[a*3+1])/(m.position[b*3+1]-m.position[a*3+1]),i=m.position.length/3;
 for(const [name,n]of [['position',3],['uv',2],['color',m.color?m.color.length/(m.position.length/3):3]])if(m[name]){const values=Array.from({length:n},(_,k)=>m[name][a*n+k]*(1-t)+m[name][b*n+k]*t);m[name].push(...values);}
 m.position[i*3+1]=height;
 if(m.skinWeight){const weights=new Map();for(const [v,f]of [[a,1-t],[b,t]])for(let k=0;k<4;k++){const bone=m.skinIndex[v*4+k];weights.set(bone,(weights.get(bone)||0)+m.skinWeight[v*4+k]*f);}const top=[...weights].filter(([,w])=>w>0).sort((a,b)=>b[1]-a[1]).slice(0,4);while(top.length<4)top.push([0,0]);const total=top.reduce((v,[,w])=>v+w,0)||1;m.skinIndex.push(...top.map(([b])=>b));m.skinWeight.push(...top.map(([,w])=>w/total));}edges.set(key,i);return i;};
 for(let i=0;i<original.length;i+=3){const triangle=original.slice(i,i+3),polygon=[];for(let j=0;j<3;j++){const a=triangle[j],b=triangle[(j+1)%3],inside=keepAbove?m.position[a*3+1]>=height:m.position[a*3+1]<=height,next=keepAbove?m.position[b*3+1]>=height:m.position[b*3+1]<=height;if(inside)polygon.push(a);if(inside!==next)polygon.push(intersection(a,b));}const unique=[...new Set(polygon)];for(let j=1;j+1<unique.length;j++)out.push(unique[0],unique[j],unique[j+1]);}m.index=out;return m;
}
