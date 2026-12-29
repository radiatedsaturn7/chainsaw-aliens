import {getArtDocumentFrames,normalizeArtFramePixels,parseArtPixelRgba} from '../ui/shared/artDocumentPixels.js';
export async function pixelArtTexture(data){
 const {frames,source}=getArtDocumentFrames(data),frame=frames[0];if(!frame)throw Error('Artwork has no frames');
 const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.min(2048,source.width||source.editor?.width||source.size||16));canvas.height=Math.max(1,Math.min(2048,source.height||source.editor?.height||source.size||canvas.width));
 const ctx=canvas.getContext('2d');
 if(frame.imageDataUrl){const image=new Image();image.src=frame.imageDataUrl;await image.decode();ctx.drawImage(image,0,0,canvas.width,canvas.height);}
 else{const pixels=normalizeArtFramePixels(frame,source);if(!pixels)throw Error('Artwork has no usable pixels');const image=ctx.createImageData(canvas.width,canvas.height);pixels.slice(0,canvas.width*canvas.height).forEach((p,i)=>{const c=parseArtPixelRgba(p);if(c)image.data.set([c.r,c.g,c.b,c.a],i*4);});ctx.putImageData(image,0,0);}
 const bytes=ctx.getImageData(0,0,canvas.width,canvas.height).data,pixels=[];for(let i=0;i<bytes.length;i+=4)pixels.push('#'+Array.from(bytes.subarray(i,i+4),b=>b.toString(16).padStart(2,'0')).join(''));
 return {url:canvas.toDataURL('image/png'),texture:{width:canvas.width,height:canvas.height,pixels}};
}
