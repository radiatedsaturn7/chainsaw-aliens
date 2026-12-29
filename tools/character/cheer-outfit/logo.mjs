// Draw the uniform lettering as a clean, embedded texture.
import {chromium} from '/data/data/com.termux/files/home/ticklemonster/node_modules/playwright-core/index.mjs';
import fs from 'node:fs';
const b=await chromium.connectOverCDP('http://127.0.0.1:9232'),p=await b.newPage();
try{const png=await p.evaluate(()=>{const c=document.createElement('canvas');c.width=1024;c.height=640;const x=c.getContext('2d');x.fillStyle='#f5f4ec';x.fillRect(0,0,1024,640);x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';
for(const [text,y,size] of [["I'm a",180,190],['Fighter',405,230]]){x.font=`italic 900 ${size}px Arial,sans-serif`;x.lineWidth=19;x.strokeStyle='#333a40';x.strokeText(text,512,y,910);x.lineWidth=10;x.strokeStyle='#ffffff';x.strokeText(text,512,y,910);x.fillStyle='#b52b36';x.fillText(text,512,y,910);}
x.strokeStyle='#cda946';x.lineWidth=7;x.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?22:45;const px=870+Math.cos(a)*r,py=85+Math.sin(a)*r;i?x.lineTo(px,py):x.moveTo(px,py);}x.closePath();x.stroke();
x.strokeStyle='#23783d';x.lineWidth=18;x.beginPath();x.moveTo(120,555);x.bezierCurveTo(400,620,850,565,935,480);x.stroke();return c.toDataURL().split(',')[1];});fs.writeFileSync('artifacts/cait-cheer/chest-logo.png',Buffer.from(png,'base64'));}finally{await p.close();await b.close();}
