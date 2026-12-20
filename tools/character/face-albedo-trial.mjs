import {connect,activeDesigner} from './browser.mjs';const b=await connect(),p=await activeDesigner(b);console.log(await p.evaluate(async url=>{
 const T=await import('/src/ui/characterStudio/vendor/three.module.js'),m=designer.character.mats.face;
 window.faceAlbedoBaseline??=m.map;
 if(!url){const previous=m.map;m.map=faceAlbedoBaseline;if(previous!==m.map)previous.dispose();return {restored:true};}
 const t=await new T.TextureLoader().loadAsync(url),canvas=document.createElement('canvas');canvas.width=canvas.height=faceAlbedoBaseline.image.width;canvas.getContext('2d').drawImage(t.image,0,0,canvas.width,canvas.height);t.dispose();const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.flipY=faceAlbedoBaseline.flipY;map.anisotropy=faceAlbedoBaseline.anisotropy;m.map=map;m.needsUpdate=true;return {width:canvas.width,height:canvas.height};
},process.env.FACE_ALBEDO||null));await b.close();
