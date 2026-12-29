import {readFile,writeFile} from 'node:fs/promises';
const path='artifacts/dialogue-animations/dialogue-playback-10fps.webm',file=await readFile(path);
const id=h=>Buffer.from(h,'hex');
function vint(n){for(let len=1;len<=8;len++)if(BigInt(n)<(1n<<BigInt(7*len))-1n){let v=BigInt(n)|(1n<<BigInt(7*len));const b=Buffer.alloc(len);for(let i=len-1;i>=0;i--){b[i]=Number(v&255n);v>>=8n;}return b;}throw Error('EBML size');}
const el=(tag,data)=>Buffer.concat([id(tag),vint(data.length),data]);
const uint=(tag,n)=>{let len=1;while(n>=2**(8*len))len++;const b=Buffer.alloc(len);b.writeUIntBE(n,0,len);return el(tag,b);};
function elements(data){const result=[];let at=0;while(at<data.length){const start=at;let width=1;while(!(data[at]&(0x80>>(width-1))))width++;const tag=data.subarray(at,at+width).toString('hex');at+=width;let len=1;while(!(data[at]&(0x80>>(len-1))))len++;let size=data[at]&((1<<(8-len))-1);for(let i=1;i<len;i++)size=size*256+data[at+i];at+=len;result.push({tag,body:data.subarray(at,at+size),bytes:data.subarray(start,at+size)});at+=size;}return result;}
const top=elements(file),header=top.find(e=>e.tag==='1a45dfa3').bytes,children=elements(top.find(e=>e.tag==='18538067').body);
const info=children.find(e=>e.tag==='1549a966').bytes,tracks=children.find(e=>e.tag==='1654ae6b').bytes,clusters=children.filter(e=>e.tag==='1f43b675');
const clusterSize=clusters.reduce((n,c)=>n+c.bytes.length,0);
function seek(tag,position){return el('4dbb',Buffer.concat([el('53ab',id(tag)),uint('53ac',position)]));}
let seekHead=Buffer.alloc(0);
for(let i=0;i<5;i++){const n=seekHead.length;seekHead=el('114d9b74',Buffer.concat([seek('1549a966',n),seek('1654ae6b',n+info.length),seek('1c53bb6b',n+info.length+tracks.length+clusterSize)]));if(seekHead.length===n)break;}
let position=seekHead.length+info.length+tracks.length;const cues=[];
for(const cluster of clusters){const entries=elements(cluster.body),time=entries.find(e=>e.tag==='e7').body,block=entries.find(e=>e.tag==='a3').body;if(block[3]&0x80)cues.push(el('bb',Buffer.concat([el('b3',time),el('b7',Buffer.concat([uint('f7',1),uint('f1',position)]))])));position+=cluster.bytes.length;}
const bytes=Buffer.concat([header,el('18538067',Buffer.concat([seekHead,info,tracks,...clusters.map(c=>c.bytes),el('1c53bb6b',Buffer.concat(cues))]))]);await writeFile(path,bytes);console.log(JSON.stringify({bytes:bytes.length,cuePoints:cues.length}));
