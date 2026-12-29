import * as T from '../../src/vendorBridge/three.js';
import {jointMatrices,sampleAnimation} from '../../src/model3d/ModelRig.js';
import {componentExposed} from '../../src/creatures/CreatureCombat.js';
const edges=[[0,1],[0,2],[0,4],[1,3],[1,5],[2,3],[2,6],[3,7],[4,5],[4,6],[5,7],[6,7]];
const colors={exposed:'#7dffb2',protected:'#f2ce79',disabled:'#ff8896',intangible:'#b9a5ff',unknown:'#c4cdd4'};
export function componentOverlayGeometry(model,state,selected,{pose,clip,time=0}={}){
 const matrices=jointMatrices(model,pose||sampleAnimation(model,clip,time));
 return (model.collision?.shapes||[]).map(shape=>{
  const matrix=matrices.get(shape.joint);if(!matrix)return null;
  const component=state?.components?.[shape.component];
  const status=state?.physical===false?'intangible':!component?'unknown':component.failed?'disabled':componentExposed(state,shape.component)?'exposed':'protected';
  const corners=[];for(const x of [-1,1])for(const y of [-1,1])for(const z of [-1,1])corners.push(new T.Vector3(shape.center[0]+x*shape.size[0]/2,shape.center[1]+y*shape.size[1]/2,shape.center[2]+z*shape.size[2]/2).applyMatrix4(matrix).toArray());
  return {component:shape.component,joint:shape.joint,status,selected:shape.component===selected,corners};
 }).filter(Boolean);
}
export function drawComponentOverlay(ctx,renderer,boxes){
 ctx.save();let label=null;
 for(const box of boxes){
  const points=box.corners.map(p=>renderer.project(p));ctx.strokeStyle=colors[box.status];ctx.globalAlpha=box.selected?1:.3;ctx.lineWidth=box.selected?2.5:1;
  ctx.setLineDash(box.status==='protected'?[5,3]:box.status==='disabled'?[2,3]:[]);
  ctx.beginPath();for(const [a,b]of edges){ctx.moveTo(points[a].x,points[a].y);ctx.lineTo(points[b].x,points[b].y);}ctx.stroke();
  if(box.selected&&!label)label=box;
 }
 ctx.setLineDash([]);ctx.globalAlpha=1;
 if(label){const text=label.component+' · '+label.status;ctx.font='16px system-ui';ctx.fillStyle='#101820';ctx.fillRect(10,10,ctx.measureText(text).width+20,30);ctx.fillStyle=colors[label.status];ctx.fillText(text,20,31);}
 ctx.restore();
}
