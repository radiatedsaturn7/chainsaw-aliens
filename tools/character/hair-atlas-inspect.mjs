import {connect,activeDesigner} from './browser.mjs';
import {writeFile} from 'node:fs/promises';
const b=await connect(),p=await activeDesigner(b),result=await p.evaluate(async()=>{
 const image=await createImageBitmap(await (await fetch('/artifacts/hair-flow/cluster-atlas-v2.png')).blob()),c=document.createElement('canvas');c.width=image.width;c.height=image.height;
 const x=c.getContext('2d');x.drawImage(image,0,0);const data=x.getImageData(0,0,c.width,c.height).data;let visible=0,redArtifacts=0,opaque=0;
 for(let i=0;i<data.length;i+=4){if(data[i+3]>82){visible++;if(data[i]>180&&data[i+1]<25)redArtifacts++;}if(data[i+3]>250)opaque++;}
 return {width:c.width,height:c.height,visible,redArtifacts,opaque};
});console.log(result);await writeFile('artifacts/hair-flow/atlas-inspection.json',JSON.stringify(result,null,2));await b.close();
