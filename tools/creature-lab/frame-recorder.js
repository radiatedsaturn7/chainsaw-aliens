// Deterministic, silent review recordings: one encoded frame per simulated
// sample, independent of MediaRecorder's real-time capture scheduling.
// WebM layout: https://www.webmproject.org/docs/container/
const join=parts=>{const out=new Uint8Array(parts.reduce((n,p)=>n+p.length,0));let offset=0;for(const p of parts){out.set(p,offset);offset+=p.length;}return out;};
const id=hex=>Uint8Array.from(hex.match(/../g).map(b=>parseInt(b,16)));
function uint(value,width=0){let n=BigInt(value);if(!width){width=1;while(n>=(1n<<BigInt(width*8)))width++;}const out=new Uint8Array(width);for(let i=width-1;i>=0;i--){out[i]=Number(n&255n);n>>=8n;}if(n)throw Error('Integer overflow');return out;}
function size(value){let width=1;while(BigInt(value)>=(1n<<BigInt(width*7))-1n)width++;const out=uint(value,width);out[0]|=1<<(8-width);return out;}
const element=(tag,data)=>join([id(tag),size(data.length),data]),number=(tag,n,width=0)=>element(tag,uint(n,width)),text=(tag,s)=>element(tag,new TextEncoder().encode(s));
const group=(tag,...children)=>element(tag,join(children));
function float(tag,n){const b=new Uint8Array(8);new DataView(b.buffer).setFloat64(0,n);return element(tag,b);}
export function muxReviewWebM(chunks,{width,height,fps=20}){
 if(!chunks.length||chunks[0].type!=='key')throw Error('Recording needs an initial keyframe');
 const clusters=[];let blocks=[],base=0,last=-1;
 const flush=()=>{if(blocks.length)clusters.push({time:base,bytes:group('1F43B675',number('E7',base),...blocks)});blocks=[];};
 for(const chunk of chunks){
  const time=Math.round(chunk.timestamp/1000);if(time<=last)throw Error('Non-increasing video timestamp');last=time;
  if(chunk.type==='key'){flush();base=time;}
  if(time-base>32767)throw Error('Missing periodic video keyframe');
  blocks.push(element('A3',join([new Uint8Array([0x81,(time-base)>>8,(time-base)&255,chunk.type==='key'?0x80:0]),chunk.data])));
 }flush();
 const header=group('1A45DFA3',number('4286',1),number('42F7',1),number('42F2',4),number('42F3',8),text('4282','webm'),number('4287',2),number('4285',2));
 const info=group('1549A966',number('2AD7B1',1000000),float('4489',last+1000/fps),text('4D80','Creature review'),text('5741','Creature review'));
 const tracks=group('1654AE6B',group('AE',number('D7',1),number('73C5',1),number('83',1),text('86','V_VP8'),number('23E383',Math.round(1e9/fps)),group('E0',number('B0',width),number('BA',height))));
 const seek=(offsets)=>group('114D9B74',...['1549A966','1654AE6B','1C53BB6B'].map((tag,i)=>group('4DBB',element('53AB',id(tag)),number('53AC',offsets[i],8))));
 const cues=positions=>group('1C53BB6B',...clusters.map((c,i)=>group('BB',number('B3',c.time),group('B7',number('F7',1),number('F1',positions[i],8)))));
 const seekSize=seek([0,0,0]).length,cueSize=cues(clusters.map(()=>0)).length,positions=[];let offset=seekSize+info.length+tracks.length+cueSize;
 for(const c of clusters){positions.push(offset);offset+=c.bytes.length;}
 return join([header,group('18538067',seek([seekSize,seekSize+info.length,seekSize+info.length+tracks.length]),info,tracks,cues(positions),...clusters.map(c=>c.bytes))]);
}
export async function createReviewRecorder(canvas,{fps=20}={}){
 const config={codec:'vp8',width:canvas.width,height:canvas.height,bitrate:1800000,framerate:fps,latencyMode:'realtime'};
 if(typeof VideoEncoder!=='function'||!(await VideoEncoder.isConfigSupported(config)).supported)throw Error('VP8 WebCodecs recording is unavailable');
 const chunks=[];let frames=0,error=null,finished=false;
 const encoder=new VideoEncoder({output(chunk){const data=new Uint8Array(chunk.byteLength);chunk.copyTo(data);chunks.push({timestamp:chunk.timestamp,type:chunk.type,data});},error(e){error=e;}});encoder.configure(config);
 return {
  async capture(){
   if(finished||frames>=3600)throw Error('Review recording closed or exceeds three minutes');if(error)throw error;
   const frame=new VideoFrame(canvas,{timestamp:Math.round(frames*1e6/fps),duration:Math.round(1e6/fps)});
   try{encoder.encode(frame,{keyFrame:frames%(fps*2)===0});frames++;}finally{frame.close();}
   if(encoder.encodeQueueSize>4)await encoder.flush();if(error)throw error;
  },
  async finish(){
   if(finished)throw Error('Recording already finished');finished=true;
   try{await encoder.flush();if(error)throw error;if(chunks.length!==frames)throw Error('Encoder dropped sampled frames');
    const bytes=muxReviewWebM(chunks,{...config,fps});return {blob:new Blob([bytes],{type:'video/webm'}),frames,durationMs:frames*1000/fps,width:canvas.width,height:canvas.height,fps};
   }finally{encoder.close();}
  }
 };
}
