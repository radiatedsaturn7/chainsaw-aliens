// Screen-only revelation feedback; the cabinet remains ordinary machinery.
export function applyResidualAnchorVisual(root,model,state){
 if(model.name!=='residual-anchor-terminal')return;
 const index=model.materials.findIndex(m=>m.id==='screen'),screen=root.userData.materials?.[index];if(!screen?.emissive)return;
 const base=model.materials[index].automotive?.emissiveIntensity??.3;
 const remaining=Math.max(0,Number(state?.revealedFor)||0),time=Number(state?.time)||0;
 const strength=Math.min(1,remaining/.8)*(.85+.15*Math.sin(time*5));
 screen.emissiveIntensity=state?.neutralized?0:base+1.5*strength;
}
