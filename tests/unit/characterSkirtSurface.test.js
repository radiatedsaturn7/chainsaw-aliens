import test from 'node:test';
import assert from 'node:assert/strict';
import {smoothSkirtRows} from '../../src/ui/characterStudio/skirt-surface.js';
test('smoothing removes alternating sampling ridges without flattening circumferential pleats',()=>{
 const cols=32,rows=32,m={position:[],index:[]};
 for(let r=0;r<=rows;r++)for(let c=0;c<=cols;c++){
  const a=c/cols*Math.PI*2,radius=.2+.008*Math.cos(c*Math.PI/2)+.003*(r%2?1:-1);
  m.position.push(Math.sin(a)*radius,1-r/rows*.3,Math.cos(a)*radius);
  if(r&&c){const i=r*(cols+1)+c;m.index.push(i-cols-2,i,i-cols-1,i-cols-2,i-1,i);}
 }
 const energy=()=>{let e=0;for(let r=2;r<rows-1;r++)for(let c=0;c<=cols;c++)for(const k of [0,2]){const i=(r*(cols+1)+c)*3+k;e+=(m.position[i-99]-2*m.position[i]+m.position[i+99])**2;}return e;};
 const before=energy();smoothSkirtRows(m,cols,rows);assert.ok(energy()<before*.02);
 const radii=Array.from({length:cols},(_,c)=>Math.hypot(m.position[(16*33+c)*3],m.position[(16*33+c)*3+2]));
 assert.ok(Math.max(...radii)-Math.min(...radii)>.015);
});
