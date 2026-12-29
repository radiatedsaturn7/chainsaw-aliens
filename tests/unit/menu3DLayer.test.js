import test from 'node:test';
import assert from 'node:assert/strict';
import {Menu3DLayer,menuLayerBounds} from '../../src/menus/Menu3DLayer.js';
function fixture(){
 const parent={children:[],getBoundingClientRect:()=>({left:10,top:20}),insertBefore(o){o.parentElement=this;this.children.push(o);},append(o){o.parentElement=this;this.children.push(o);}};
 const node=()=>({style:{},setAttribute(){},remove(){if(this.parentElement)this.parentElement.children=this.parentElement.children.filter(c=>c!==this);this.parentElement=null;}});
 const ui=Object.assign(node(),{width:1920,height:1080,isConnected:true,parentElement:parent,ownerDocument:{createElement:node},getBoundingClientRect:()=>({left:30,top:50,width:960,height:540})});
 ui.style={background:'navy',position:'',zIndex:''};const frame=node(),clears=[];
 const ctx={canvas:ui,getTransform:()=>({a:2,b:0,c:0,d:2,e:0,f:0}),clearRect:(...r)=>clears.push(r),drawImage(){throw Error('Native frames must not copy the WebGL canvas');}};
 return {ui,frame,ctx,parent,clears};
}
test('native menu presents WebGL below transparent controls without a pixel copy',()=>{
 const {ui,frame,ctx,parent,clears}=fixture(),layer=new Menu3DLayer();layer.beginFrame();
 assert(layer.present(frame,ctx,{x:20,y:10,w:900,h:500},'color'));layer.endFrame();
 assert.equal(frame.style.left,'40px');assert.equal(frame.style.top,'40px');assert.equal(frame.style.width,'900px');assert.equal(ui.style.background,'transparent');assert.equal(frame.style.pointerEvents,'none');assert.deepEqual(clears,[[20,10,900,500]]);assert.equal(parent.children.length,1);
 layer.beginFrame();layer.endFrame();assert.equal(ui.style.background,'navy');assert.equal(ui.style.zIndex,'');assert.equal(parent.children.length,0);
});
test('native viewport aligns with portrait letterboxing and canvas scaling',()=>{
 const r=menuLayerBounds({left:0,top:0,width:400,height:800},{left:0,top:0},{width:800,height:1600},{x:10,y:100,w:380,h:214},{a:2,b:0,c:0,d:2,e:0,f:0});
 assert.deepEqual(r,{x:10,y:100,w:380,h:214});
 assert.equal(menuLayerBounds({}, {}, {}, {}, {a:1,b:1,c:0,d:1}),null);
});
test('offscreen editor canvases keep the existing canvas presentation',()=>{
 const {ctx,frame,ui}=fixture();ui.isConnected=false;assert.equal(new Menu3DLayer().present(frame,ctx,{x:0,y:0,w:100,h:100}),false);
});
test('resizing updates the existing layers without duplicating them',()=>{
 const {ctx,frame,parent}=fixture(),layer=new Menu3DLayer();layer.present(frame,ctx,{x:0,y:0,w:100,h:100});layer.present(frame,ctx,{x:0,y:0,w:200,h:120});assert.equal(parent.children.length,1);assert.equal(frame.style.width,'200px');layer.detach();
});

 test('native color treatment uses surfaces without an overlay that can cover WebGL',()=>{
  const {ctx,frame,ui,parent}=fixture(),layer=new Menu3DLayer();ui.style.filter='contrast(1.1)';
  layer.present(frame,ctx,{x:0,y:0,w:100,h:100},'sepia');
  assert.equal(parent.children.length,1);assert.match(frame.style.filter,/sepia/);
  assert.equal(ui.style.filter,frame.style.filter);
  layer.present(frame,ctx,{x:0,y:0,w:100,h:100},'color');assert.equal(frame.style.filter,'none');
  layer.detach();assert.equal(ui.style.filter,'contrast(1.1)');
 });
