// Lossless imported textures stay encoded in project JSON. Pixel painting expands only the selected map.
let revision=0;
export const textureLoadRevision=()=>revision;
export function encodeTexture(width,height,rgba){
 if(typeof document==='undefined'||width*height<4096)return null;
 const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
 const ctx=canvas.getContext('2d');if(!ctx?.createImageData||!canvas.toDataURL)return null;
 const image=ctx.createImageData(width,height);
 if(ArrayBuffer.isView(rgba))image.data.set(rgba);
 else for(let i=0;i<width*height;i++){const c=rgba(i),at=i*4;image.data[at]=c[0];image.data[at+1]=c[1];image.data[at+2]=c[2];image.data[at+3]=c[3]??255;}
 ctx.putImageData(image,0,0);return {width,height,png:canvas.toDataURL('image/png')};
}
export function isEncodedTexture(t){return typeof t?.png==='string'&&t.png.length<64*1024*1024&&/^data:image\/png;base64,[A-Za-z0-9+/]+=*$/.test(t.png);}
export function textureLoaded(){revision++;}
const canvases=new WeakMap();
export function decodedTextureCanvas(texture){
 if(!isEncodedTexture(texture)||typeof document==='undefined')return null;
 const existing=canvases.get(texture);if(existing)return existing.ready?existing.canvas:null;
 const canvas=document.createElement('canvas'),image=new Image(),entry={canvas,ready:false};canvases.set(texture,entry);
 image.onload=()=>{canvas.width=texture.width;canvas.height=texture.height;canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);entry.ready=true;textureLoaded();};image.src=texture.png;return null;
}
export function editableTexture(texture){
 if(!texture?.png)return texture;
 const canvas=decodedTextureCanvas(texture);if(!canvas)return null;
 const bytes=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data,pixels=[];
 for(let i=0;i<bytes.length;i+=4)pixels.push('#'+Array.from(bytes.subarray(i,i+4),b=>b.toString(16).padStart(2,'0')).join(''));
 return {width:canvas.width,height:canvas.height,pixels};
}
