import {labSceneryPlacement} from './LabSceneryModels.js';
export const BLUE_LAB_SETTINGS={enabled:true,fullColor:true,showTiles:true,perspective:true,tileStyle:'lab-blue',tileDepth:160,light:.85,background:'#091723'};
export function dressAnimationLab(level){
 level.scene3d={...level.scene3d,...BLUE_LAB_SETTINGS};
 level.decals=(level.decals||[]).filter(p=>!p.labTheme);
 const add=(...args)=>level.decals.push({...labSceneryPlacement(...args),labTheme:true});
 for(let i=0;i<4;i++)add('wall',i*480-96,96,576,576,-200);
 add('core',240,144,496,496,-135);
 add('mound',850,500,400,172,-55);
 add('pipe',32,714,520,52,110);add('pipe',920,714,520,52,110);
 // Raised service platform beyond the flat paired-combat area. Ramp tile faces
 // and collision use the same 45-degree profile, with no hidden block staircase.
 const rows=level.tiles.map(row=>[...row]);
 rows[20][38]='^';rows[19][39]='^';rows[20][39]='#';
 for(let x=40;x<=42;x++){rows[19][x]='#';rows[20][x]='#';}
 rows[19][43]='v';rows[20][43]='#';rows[20][44]='v';
 level.tiles=rows.map(row=>row.join(''));return level;
}
