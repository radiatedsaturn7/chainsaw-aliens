// Overlapping longitudinal ribbons sampled from the already scalp-fitted envelope.
// Coverage geometry is independent of wisps and guide clustering.
export function buildCoverageRibbons(volume,settings,head,tier) {
 if(!settings?.coverageRibbons)return null;
 const {rows,cols}=volume.grid||{};
 if(!rows||!cols)throw Error('Coverage ribbons require a parameterized hair envelope');
 const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255),linear=v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4;
 const root=rgb(settings.rootColor||'#492620'),tip=rgb(settings.tipColor||'#914d3b');
 const count=Math.min(64,Math.max(16,settings.density*2)),steps=Math.min(30,tier?.hairSteps||30),across=Math.min(4,tier?.hairColumns||4);
 const mesh={name:'Hair_scalp_ribbons',material:'hairstrands',hairLayer:'crown',position:[],uv:[],color:[],index:[],skinIndex:[],skinWeight:[]};
 const sample=(u,v)=>{u=((u%1)+1)%1;const x=u*cols,y=Math.min(rows,v*rows),i=Math.floor(x),j=Math.min(rows-1,Math.floor(y)),tx=x-i,ty=y-j;
  return [0,1,2].map(k=>{const at=(a,b)=>volume.position[((b*(cols+1)+a)*3)+k];return (at(i,j)*(1-tx)+at(i+1,j)*tx)*(1-ty)+(at(i,j+1)*(1-tx)+at(i+1,j+1)*tx)*ty;});};
 // Sub-millimeter separation prevents triangulated ribbons sinking into the denser envelope.
 for(let lock=0;lock<count;lock++){
  const start=mesh.position.length/3,center=(lock+.5)/count,clearance=.00065+(lock%2)*.00012;
  for(let row=0;row<=steps;row++)for(let col=0;col<=across;col++){
   const v=row/steps,scalp=Math.max(0,Math.min(1,(sample(center,v)[1]-(volume.grid.scalpBase??-Infinity))/.025)),taper=v>.88?1-(v-.88)/.12*(.55+.15*Math.sin(lock*2.31))*(1-scalp):1,offset=(col/across-.5)*1.65/count*taper,u=center+offset+.3/count*Math.sin(lock*2.4)*Math.max(0,(v-.7)/.3)**2*(1-scalp);
   const p=sample(u,v),a=sample(u-.001,v),b=sample(u+.001,v),c=sample(u,Math.max(0,v-.001)),d=sample(u,Math.min(1,v+.001));
   const x=b.map((q,k)=>q-a[k]),y=d.map((q,k)=>q-c[k]),n=[y[1]*x[2]-y[2]*x[1],y[2]*x[0]-y[0]*x[2],y[0]*x[1]-y[1]*x[0]],length=Math.hypot(...n);
   if(length>1e-10){
    // Compensate local chord sag without lifting the entire scalp layer.
    const normal=n.map(x=>x/length),du=1.65/count/across,dv=1/steps;
    const sag=(a,b)=>Math.max(0,p.reduce((sum,x,k)=>sum+(x-(a[k]+b[k])*.5)*normal[k],0));
    const bend=Math.min(.002,Math.max(sag(sample(u-du,v),sample(u+du,v)),sag(sample(u,Math.max(0,v-dv)),sample(u,Math.min(1,v+dv)))));
    for(let k=0;k<3;k++)p[k]+=normal[k]*(clearance+bend);
   }else p[1]+=clearance;
   p[1]+=.004*(1+Math.sin(lock*3.17))*Math.max(0,(v-.7)/.3)**2*(1-scalp);
   mesh.position.push(...p);mesh.uv.push((.10+.80*col/across)/4,1-(.10+(.86-.16*scalp)*v)/2);
   mesh.color.push(...root.map((q,k)=>linear(q*(1-v)+tip[k]*v)/Math.max(.001,linear(([48,30,31][k]*(1-v)+[91,56,47][k]*v)/255))),1);mesh.skinIndex.push(head,0,0,0);mesh.skinWeight.push(1,0,0,0);
   if(row&&col){const i=start+row*(across+1)+col;if(row>1)mesh.index.push(i-across-2,i,i-across-1);mesh.index.push(i-across-2,i-1,i);}
  }
 }
 return mesh;
}
