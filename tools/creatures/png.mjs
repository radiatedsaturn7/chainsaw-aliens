import {deflateSync,inflateSync} from 'node:zlib';
const table=Array.from({length:256},(_,n)=>{for(let i=0;i<8;i++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0;});
function chunk(type,data){const name=Buffer.from(type),bytes=Buffer.concat([name,data]);let crc=0xffffffff;for(const n of bytes)crc=table[(crc^n)&255]^(crc>>>8);const a=Buffer.alloc(4),b=Buffer.alloc(4);a.writeUInt32BE(data.length);b.writeUInt32BE((crc^0xffffffff)>>>0);return Buffer.concat([a,bytes,b]);}
export function encodePNG(data,width,height=width,channels=3){
 const header=Buffer.alloc(13);header.writeUInt32BE(width);header.writeUInt32BE(height,4);header[8]=8;header[9]=channels===1?0:channels===3?2:6;
 const stride=width*channels,raw=Buffer.alloc(height*(stride+1));for(let y=0;y<height;y++)Buffer.from(data.buffer,data.byteOffset+y*stride,stride).copy(raw,y*(stride+1)+1);
 return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',header),chunk('IDAT',deflateSync(raw)),chunk('IEND',Buffer.alloc(0))]);
}
export function decodePNG(bytes){
 if(bytes.subarray(0,8).toString('hex')!=='89504e470d0a1a0a')throw Error('Not PNG');
 const width=bytes.readUInt32BE(16),height=bytes.readUInt32BE(20),channels=({0:1,2:3,6:4})[bytes[25]];
 if(bytes[24]!==8||!channels||bytes[28]!==0)throw Error('Only noninterlaced 8-bit gray/RGB/RGBA supported');
 const compressed=[];for(let p=8;p<bytes.length;){const n=bytes.readUInt32BE(p);if(bytes.subarray(p+4,p+8).toString()==='IDAT')compressed.push(bytes.subarray(p+8,p+8+n));p+=n+12;}
 const raw=inflateSync(Buffer.concat(compressed)),stride=width*channels,data=new Uint8Array(width*height*channels);
 const paeth=(a,b,c)=>{const p=a+b-c,x=Math.abs(p-a),y=Math.abs(p-b),z=Math.abs(p-c);return x<=y&&x<=z?a:y<=z?b:c;};
 for(let y=0;y<height;y++){const filter=raw[y*(stride+1)];if(filter>4)throw Error('Invalid PNG filter');for(let x=0;x<stride;x++){const i=y*stride+x,a=x>=channels?data[i-channels]:0,b=y?data[i-stride]:0,c=x>=channels&&y?data[i-stride-channels]:0;data[i]=(raw[y*(stride+1)+1+x]+(filter===1?a:filter===2?b:filter===3?Math.floor((a+b)/2):filter===4?paeth(a,b,c):0))&255;}}
 return {width,height,channels,data};
}
