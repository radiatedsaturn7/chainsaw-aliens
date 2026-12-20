import * as T from '../vendorBridge/three.js';
import {buildModelObject,disposeModelObject} from '../model3d/ModelRender.js';
import {environmentPose} from './ShooterEnvironment.js';
export class ShooterEnvironmentRenderer {
  constructor(scene,environment){this.environment=environment;this.group=new T.Group();scene.add(this.group);this.box=new T.BoxGeometry(1,1,1);this.material=new T.MeshStandardMaterial({color:environment.type==='race'?'#444c50':'#537a89'});this.pool=[];this.models=[];
    for(const p of environment.placements){const document=environment.models[p.model.ref];if(document?.kind!=='rtg-model')continue;const root=buildModelObject(document);root.rotation.fromArray([...(p.model.rotation||[0,0,0]),'XYZ']);this.group.add(root);this.models.push({root,p});}
  }
  mesh(index){if(!this.pool[index]){const mesh=new T.Mesh(this.box,this.material);this.group.add(mesh);this.pool[index]=mesh;}const mesh=this.pool[index];mesh.visible=true;return mesh;}
  update(distance){const e=this.environment,s=e.scale,pose=environmentPose(e,distance),cos=Math.cos(pose.yaw),sin=Math.sin(pose.yaw);let count=0;
    const local=(x,z,height=0)=>({x:((x-pose.x)*cos-(z-pose.z)*sin)*s,y:(height-(pose.elevation||0)*12)*s-8,z:((x-pose.x)*sin+(z-pose.z)*cos)*s});
    if(e.type==='race'){
      for(let i=1;i<e.samples.length;i++){const a=e.samples[i-1],b=e.samples[i];if(b.distance<distance/s-35||a.distance>distance/s+210)continue;const pa=local(a.x,a.z,(a.elevation||0)*12),pb=local(b.x,b.z,(b.elevation||0)*12),m=this.mesh(count++);m.position.set((pa.x+pb.x)/2,(pa.y+pb.y)/2,(pa.z+pb.z)/2);m.scale.set((b.segment?.roadWidthM||e.width)*s,.15,Math.hypot(pb.x-pa.x,pb.z-pa.z)+.3);m.rotation.set(-Math.atan2(pb.y-pa.y,Math.hypot(pb.x-pa.x,pb.z-pa.z)),Math.atan2(pb.x-pa.x,pb.z-pa.z),0);}
    }else{
      const unit=2*s,originX=Number(e.spawn.x)||0,originY=Number(e.spawn.y)||0,from=Math.max(0,Math.floor(distance/unit+originX)-12),to=Math.ceil(distance/unit+originX)+100;
      for(let y=Math.max(0,originY-12);y<Math.min(e.tiles.length,originY+14);y++)for(let x=from;x<Math.min(e.tiles[y].length,to);x++)if(e.tiles[y][x]==='#'){
        const m=this.mesh(count++);m.position.set(0,(originY-y)*unit,(x-originX)*unit-distance);m.scale.set(20,unit,unit);m.rotation.set(0,0,0);
      }
    }
    for(let i=count;i<this.pool.length;i++)this.pool[i].visible=false;
    for(const {root,p} of this.models){let point,scale;
      if(e.type==='race'){point=local(p.x,p.z,p.y);scale=s;}
      else{const unit=2*s;point={x:p.z/e.tileSize*unit,y:((e.spawn.y||0)-(p.y+p.h/2)/e.tileSize)*unit,z:((p.x+p.w/2)/e.tileSize-(e.spawn.x||0))*unit-distance};scale=p.h/e.tileSize*unit;}
      root.position.set(point.x,point.y,point.z);root.scale.fromArray((p.model.scale||[1,1,1]).map(n=>n*scale));root.visible=point.z>-35&&point.z<220;
    }
  }
  dispose(){for(const {root} of this.models)disposeModelObject(root);this.box.dispose();this.material.dispose();this.group.removeFromParent();}
}
