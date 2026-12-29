// Skeletal capsules deliberately exclude clothing: slight fabric overlap is OK.
const clamp=x=>Math.max(0,Math.min(1,x));
export function segmentDistance(a,b,c,d){
 const u=b.clone().sub(a),v=d.clone().sub(c),w=a.clone().sub(c);
 const aa=u.dot(u),bb=u.dot(v),cc=v.dot(v),dd=u.dot(w),ee=v.dot(w);
 let s=0,t=0;
 if(aa<1e-12)t=cc>1e-12?clamp(ee/cc):0;
 else if(cc<1e-12)s=clamp(-dd/aa);
 else{const den=aa*cc-bb*bb;s=den>1e-12?clamp((bb*ee-cc*dd)/den):0;t=(bb*s+ee)/cc;if(t<0){t=0;s=clamp(-dd/aa);}else if(t>1){t=1;s=clamp((bb-dd)/aa);}}
 return w.addScaledVector(u,s).addScaledVector(v,-t).length();
}
export function legClearance(left,right,radii){
 let gap=Infinity;
 for(let i=0;i<2;i++)for(let j=0;j<2;j++)gap=Math.min(gap,segmentDistance(left[i],left[i+1],right[j],right[j+1])-radii[i]-radii[j]);
 return gap;
}
export function legRadii(left,right){
 const width=left[0].distanceTo(right[0]);
 return [Math.min(width*.32,left[0].distanceTo(left[1])*.17),Math.min(width*.24,left[1].distanceTo(left[2])*.13)];
}
// Deterministic when scrubbing: retreat toward the bind stance, never a previous frame.
// Callers retain translation and torso animation and blend only leg rotations.
export function separateLegs(applyBlend,clearance){
 if(clearance()>=0)return false;
 applyBlend(0);
 if(clearance()<0){applyBlend(1);return false;}
 let low=0,high=1;
 for(let i=1;i<=16;i++){const t=i/16;applyBlend(t);if(clearance()<0){high=t;break;}low=t;}
 for(let i=0;i<12;i++){const t=(low+high)/2;applyBlend(t);if(clearance()<0)high=t;else low=t;}
 applyBlend(low);return true;
}
