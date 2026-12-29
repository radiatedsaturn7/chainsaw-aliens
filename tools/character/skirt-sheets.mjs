import {chromium} from '/data/data/com.termux/files/home/ticklemonster/node_modules/playwright-core/index.mjs';
import fs from 'node:fs';
const dir=process.argv[2]||'artifacts/cait-skirts/before',b=await chromium.connectOverCDP('http://127.0.0.1:9232'),p=await b.newPage();
for(const o of ['casual3','casual4','nevan','cheer','reporter2']){
 const files=['idle','walk'].flatMap(pose=>[0,45,90,135,180,225,270,315].map(a=>`${o}-${pose}-${a}.png`));
 const data=files.map(f=>({name:f,src:'data:image/png;base64,'+fs.readFileSync(`${dir}/${f}`).toString('base64')}));
 const result=await p.evaluate(async data=>{const c=document.createElement('canvas');c.width=1280;c.height=1600;const x=c.getContext('2d');for(let i=0;i<data.length;i++){const im=new Image();im.src=data[i].src;await im.decode();x.drawImage(im,(i%4)*320,Math.floor(i/4)*400,320,400);x.fillStyle='white';x.font='16px sans-serif';x.fillText(data[i].name,i%4*320,Math.floor(i/4)*400+16);}return c.toDataURL('image/jpeg',.9).split(',')[1]},data);
 fs.writeFileSync(`${dir}/${o}-sheet.jpg`,Buffer.from(result,'base64'));
}await p.close();await b.close();
