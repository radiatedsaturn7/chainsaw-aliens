import {resolveEditorViewportModeFlags} from '../shared/editorMenuLayout.js';
import {getStandardEditorActionRailIds} from '../shared/editorMenuSpec.js';
import {getSharedPortraitActionRailLayout} from '../uiSuite.js';
const $=id=>document.getElementById(id), el=(tag,props={})=>Object.assign(document.createElement(tag),props);
const aside=document.querySelector('aside'),viewport=$('viewport');
const footer=el('footer',{id:'host-actions'}),pan=el('button',{id:'host-pan',textContent:'Pan',title:'Drag to pan',ariaLabel:'Pan character preview'}),rail=el('nav');
const buttons={};for(const id of getStandardEditorActionRailIds('play')){const b=el('button',{textContent:({menu:'Menu',undo:'Undo',redo:'Redo',play:'Play'})[id]||id,id:'host-'+id});buttons[id]=b;rail.append(b);}
footer.append(pan,rail);document.body.append(footer);
const zoom=el('input',{type:'range',min:0,max:100,value:50,ariaLabel:'Preview zoom'}),zoomRow=el('label',{id:'host-zoom',textContent:'Zoom'});zoomRow.append(zoom);document.body.append(zoomRow);
const hotbar=el('nav',{id:'host-hotbar',ariaLabel:'Character tools'});document.body.append(hotbar);
for(const title of ['Wardrobe & movement','Characters'].reverse()){const node=[...aside.children].find(e=>e.querySelector('legend')?.textContent===title);if(node)aside.prepend(node);}
const groups=[...aside.children].filter(e=>e.matches('fieldset,details'));
for(const [label,pattern] of [['Character',/character/i],['Body',/anatom|sculpt/i],['Face',/^Skin & makeup layers$/i],['Hair',/hair/i],['Clothes',/garment|wardrobe/i],['Materials',/material|leather/i],['Review',/^Review/i]]){
 const b=el('button',{textContent:label});b.onclick=()=>{const target=groups.find(g=>pattern.test(g.querySelector('legend,summary')?.textContent||''))||groups[0];aside.classList.add('host-open');if(target.tagName==='DETAILS')target.open=true;target.scrollIntoView({block:'start'});};hotbar.append(b);const top=el('button',{textContent:label});top.onclick=b.onclick;document.querySelector('header').insertBefore(top,document.querySelector('header strong'));
}
const close=el('button',{textContent:'Done',id:'host-inspector-close'});close.onclick=()=>aside.classList.remove('host-open');aside.prepend(close);
const sheet=el('nav',{id:'host-sheet',hidden:true,ariaLabel:'Character commands'});document.body.append(sheet);
let mode='desktop',busy=false,history=[],future=[],last='',restoring=false,zoomValue=50;
const status=text=>$('status').textContent=text;
function layout(){mode=resolveEditorViewportModeFlags({editorId:'character',viewportWidth:innerWidth,viewportHeight:innerHeight,gamepadConnected:[...navigator.getGamepads()].some(Boolean),isMobile:matchMedia('(pointer:coarse)').matches||innerWidth<691}).mode;document.documentElement.dataset.layout=mode;const plan=getSharedPortraitActionRailLayout({x:0,y:innerHeight-80,w:innerWidth,h:80});pan.style.width=Math.max(44,plan.thumbstickRadius*2)+'px';}
addEventListener('resize',layout);addEventListener('gamepadconnected',layout);addEventListener('gamepaddisconnected',layout);layout();
const api=()=>window.designer,host=()=>{if(!window.characterHost)throw Error('Open Character Designer from Chainsaw Aliens to use project files.');return window.characterHost;};
function record(){if(!api()?.ready||!api()?.character||restoring)return;const now=JSON.stringify(api().snapshot());if(last&&last!==now){history.push(last);if(history.length>32)history.shift();future=[];}last=now;buttons.undo.disabled=!history.length;buttons.redo.disabled=!future.length;}
async function run(fn){if(busy)return;busy=true;try{await fn();record();}catch(e){status(e.message);console.error(e);}finally{busy=false;}}
async function restore(serialized){restoring=true;try{await api().applyDefinition(JSON.parse(serialized));last=serialized;}finally{restoring=false;}buttons.undo.disabled=!history.length;buttons.redo.disabled=!future.length;}
buttons.undo.onclick=()=>run(async()=>{record();if(history.length){future.push(last);await restore(history.pop());}});
buttons.redo.onclick=()=>run(async()=>{if(future.length){history.push(last);await restore(future.pop());}});
buttons.play.onclick=()=>api()?.togglePlayback();
let gesture;pan.onpointerdown=e=>{gesture=[e.clientX,e.clientY];pan.setPointerCapture(e.pointerId);};pan.onpointermove=e=>{if(!gesture)return;api()?.pan((gesture[0]-e.clientX)*.002,(e.clientY-gesture[1])*.002);gesture=[e.clientX,e.clientY];};pan.onpointerup=pan.onpointercancel=()=>gesture=null;
zoom.oninput=()=>{api()?.zoomBy(Math.exp((zoomValue-+zoom.value)/65));zoomValue=+zoom.value;};
function menu(kind='file'){sheet.replaceChildren();sheet.hidden=false;sheet.dataset.kind=kind;const actions=kind==='edit'?[['Undo',()=>buttons.undo.click()],['Redo',()=>buttons.redo.click()]]:kind==='view'?[['Full body',()=>api().view('body')],['Face',()=>api().view('face')],['Profile',()=>api().view('profile')],['Rear',()=>api().view('rear')]]:[
 ['New',()=>{aside.classList.add('host-open');$('characters').scrollIntoView({block:'nearest'});$('characters').focus();}],
 ['Save to project',publish],['Save As',()=>publish(false,true)],['Open',async()=>{const d=await host().open();if(d)await api().applyDefinition(d);}],
 ['Export GLB',()=>$('engine-glb').click()],['Import preset',()=>$('import').click()],
 ['Edit in 3D Model Editor',()=>publish(true)],['Apply Pixel Editor texture',applyTexture],
 ['Export character preset',()=>$('download-definition').click()],['Exit to Graphics',()=>host().exit()]];
 for(const [text,fn]of actions){const b=el('button',{textContent:text});if(!api()?.character&&['Save to project','Save As','Export GLB','Edit in 3D Model Editor','Apply Pixel Editor texture','Export character preset'].includes(text))b.disabled=true;b.onclick=()=>{sheet.hidden=true;void run(fn);};sheet.append(b);}sheet.querySelector('button')?.focus();}
async function publish(edit=false,saveAs=false){status('Saving character and animations…');const d=api().snapshot(),buffer=await api().exportEngineGLB(),name=await host().publish(d,buffer,edit===true,saveAs);if(name)status('Saved '+name+' — linked actors now use this version.');}
async function applyTexture(){const names=Object.keys(api().character.mats);sheet.replaceChildren();sheet.hidden=false;for(const name of names){const b=el('button',{textContent:'Apply artwork to '+name});b.onclick=()=>{sheet.hidden=true;void run(async()=>{const image=await host().texture();if(!image)return;const d=api().snapshot();d.textureOverrides={...d.textureOverrides,[name]:image};await api().applyDefinition(d);status('Pixel artwork applied to '+name+'. Save to retain it.');});};sheet.append(b);}}
buttons.menu.onclick=()=>{if(!sheet.hidden)sheet.hidden=true;else menu();};$('host-file').onclick=()=>menu();$('host-edit').onclick=()=>menu('edit');$('host-view').onclick=()=>menu('view');
addEventListener('keydown',e=>{if(e.key==='Escape'){sheet.hidden=true;aside.classList.remove('host-open');}if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'&&!/INPUT|TEXTAREA/.test(e.target.tagName)){e.preventDefault();(e.shiftKey?buttons.redo:buttons.undo).click();}});
viewport.addEventListener('pointerup',()=>setTimeout(record,100));
let timer;for(const event of ['change','pointerup','click'])aside.addEventListener(event,()=>{clearTimeout(timer);timer=setTimeout(record,500);});
// Native focus navigation remains available to keyboards and controllers without modifying orbit gestures.
let held=[];function poll(){const pad=[...navigator.getGamepads()].find(Boolean);if(pad){const down=pad.buttons.map(b=>b.pressed),pressed=i=>down[i]&&!held[i];if(pressed(9))buttons.menu.click();if(pressed(1)){sheet.hidden=true;aside.classList.remove('host-open');}if(pressed(0))document.activeElement?.click();if(pressed(4)||pressed(5)){const tabs=[...hotbar.children],i=tabs.indexOf(document.activeElement),n=(i+(pressed(4)?-1:1)+tabs.length)%tabs.length;tabs[n]?.focus();tabs[n]?.click();}if(pressed(14)||pressed(15)){const e=document.activeElement,delta=pressed(14)?-1:1;if(e?.matches('input[type=range],input[type=number]')){delta<0?e.stepDown():e.stepUp();e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));}else if(e?.matches('select')){e.selectedIndex=Math.max(0,Math.min(e.options.length-1,e.selectedIndex+delta));e.dispatchEvent(new Event('change',{bubbles:true}));}}if(pressed(12)||pressed(13)){const scope=!sheet.hidden?sheet:aside.classList.contains('host-open')?aside:hotbar,items=[...scope.querySelectorAll('button,input,select,summary')].filter(e=>!e.disabled&&e.getClientRects().length);const i=items.indexOf(document.activeElement),delta=pressed(12)?-1:1;items[(i+delta+items.length)%items.length]?.focus();}if(Math.abs(pad.axes[2]||0)>.15||Math.abs(pad.axes[3]||0)>.15)api()?.pan((pad.axes[2]||0)*.008,-(pad.axes[3]||0)*.008);if(down[6]||down[7])api()?.zoomBy(down[6]?1.02:.98);held=down;}requestAnimationFrame(poll);}requestAnimationFrame(poll);
function syncCharacterActions(){buttons.play.textContent=$('paused').checked||$('neutral').checked?'Play':'Pause';buttons.play.disabled=!api()?.character;buttons.undo.disabled=!history.length;buttons.redo.disabled=!future.length;}addEventListener('character-statechange',syncCharacterActions);addEventListener('character-playbackchange',syncCharacterActions);syncCharacterActions();
const ready=setInterval(async()=>{if(!api()?.ready||(parent!==window&&!window.characterHost))return;clearInterval(ready);syncCharacterActions();if(window.characterHost?.draft)await api().applyDefinition(window.characterHost.draft);record();},100);

// The in-workspace Save button uses the same project asset as Menu > Save.
$('save').addEventListener('click',e=>{if(!window.characterHost)return;e.preventDefault();e.stopImmediatePropagation();void run(()=>publish());},true);
