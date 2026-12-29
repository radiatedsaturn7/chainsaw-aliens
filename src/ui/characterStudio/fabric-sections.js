// Authored garment cross sections bridge muscle depressions before local folds.
// Each mirrored leg has its own moving axis; UV charts and weights are retained.
export function validateFabricSections(c){
 if(!c)return;
 if(!Array.isArray(c.rows)||c.rows.length<2||c.rows.length>32)throw Error('Fabric sections need 2–32 rows');
 for(let i=0;i<c.rows.length;i++){const r=c.rows[i];if(!['height','centerX','centerZ','radiusX','radiusZ','blend'].every(k=>Number.isFinite(r[k]))||r.radiusX<=0||r.radiusZ<=0||r.radiusX>.3||r.radiusZ>.3||r.blend<0||r.blend>1||(i&&r.height<=c.rows[i-1].height))throw Error('Invalid garment cross section');}
}
export function fitFabricSections(mesh,c){
 validateFabricSections(c);if(!c)return;const rows=c.rows;
 for(let i=0;i<mesh.position.length;i+=3){const y=mesh.position[i+1];if(y<rows[0].height||y>rows.at(-1).height)continue;let j=0;while(j<rows.length-2&&y>rows[j+1].height)j++;const a=rows[j],b=rows[j+1];let t=(y-a.height)/(b.height-a.height);t=t*t*(3-2*t);const at=k=>a[k]*(1-t)+b[k]*t,sign=Math.sign(mesh.position[i])||1,x=mesh.position[i]*sign-at('centerX'),z=mesh.position[i+2]-at('centerZ'),angle=Math.atan2(z/at('radiusZ'),x/at('radiusX')),blend=at('blend');mesh.position[i]+=(sign*(at('centerX')+Math.cos(angle)*at('radiusX'))-mesh.position[i])*blend;mesh.position[i+2]+=(at('centerZ')+Math.sin(angle)*at('radiusZ')-mesh.position[i+2])*blend;}
}
