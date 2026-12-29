// Stream large editable documents into a lossless archive without constructing a giant JSON string.
export async function archiveModel(model){
 if(model?.kind!=='rtg-model')throw Error('Expected an editable model');
 const stream=new CompressionStream('gzip'),writer=stream.writable.getWriter(),result=new Response(stream.readable).arrayBuffer(),encoder=new TextEncoder();
 const write=s=>writer.write(encoder.encode(s));await write('{');let first=true;
 for(const [key,value] of Object.entries(model)){
  if(value===undefined)continue;
  await write((first?'':',')+JSON.stringify(key)+':');first=false;
  if(Array.isArray(value)){await write('[');for(let i=0;i<value.length;i+=256)await write((i?',':'')+JSON.stringify(value.slice(i,i+256)).slice(1,-1));await write(']');}
  else await write(JSON.stringify(value));
 }
 await write('}');await writer.close();const bytes=new Uint8Array(await result),parts=[];
 for(let i=0;i<bytes.length;i+=8192)parts.push(String.fromCharCode(...bytes.subarray(i,i+8192)));
 return {kind:'rtg-model-archive',schemaVersion:1,name:model.name,encoding:'json-gzip-base64',data:btoa(parts.join('')),
  ...(model.characterPreset?{characterPreset:structuredClone(model.characterPreset)}:{}),
  summary:{vertices:model.vertices.length,faces:model.faces.length,animations:model.animations.map(c=>({id:c.id,name:c.name,duration:c.duration}))}};
}
export async function decodeModelAsset(document){
 if(document?.kind!=='rtg-model-archive')return document;
 if(document.schemaVersion!==1||document.encoding!=='json-gzip-base64'||typeof document.data!=='string'||document.data.length>256*1024*1024)throw Error('Invalid model archive');
 const binary=atob(document.data),bytes=Uint8Array.from(binary,c=>c.charCodeAt(0));
 const text=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
 if(text.length>512*1024*1024)throw Error('Model archive is too large');
 const model=JSON.parse(text);if(model.kind!=='rtg-model')throw Error('Archive contains no editable model');return model;
}
