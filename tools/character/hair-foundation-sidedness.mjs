import {connect,activeDesigner} from './browser.mjs';
const b=await connect(),p=await activeDesigner(b);console.log(await p.evaluate(async()=>{const T=await import('/src/ui/characterStudio/vendor/three.module.js'),m=designer.character.mats.hairbase,was=m.side;m.side=T.FrontSide;m.needsUpdate=true;return {before:was,after:m.side};}));await b.close();
