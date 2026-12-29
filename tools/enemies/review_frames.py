"""Extract every original enemy animation frame into review sheets (stdlib only)."""
import base64,json,struct,zlib,pathlib
ROOT=pathlib.Path(__file__).resolve().parents[2]
def png(path,w,h,pixels):
 def chunk(t,d): return struct.pack('>I',len(d))+t+d+struct.pack('>I',zlib.crc32(t+d))
 raw=b''.join(b'\0'+bytes(pixels[y*w*4:(y+1)*w*4]) for y in range(h))
 path.write_bytes(b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',w,h,8,6,0,0,0))+chunk(b'IDAT',zlib.compress(raw))+chunk(b'IEND',b''))
def decode(url):
 b=base64.b64decode(url.split(',')[1]);p=8;data=b''
 while p<len(b):
  n=struct.unpack('>I',b[p:p+4])[0];t=b[p+4:p+8];d=b[p+8:p+8+n];p+=n+12
  if t==b'IHDR': w,h,depth,kind,_,_,_=struct.unpack('>IIBBBBB',d)
  if t==b'IDAT': data+=d
 assert depth==8 and kind in (2,6),(depth,kind)
 c=4 if kind==6 else 3;raw=zlib.decompress(data);stride=w*c;prev=[0]*stride;out=[]
 for y in range(h):
  f=raw[y*(stride+1)];row=list(raw[y*(stride+1)+1:(y+1)*(stride+1)])
  for x in range(stride):
   a=row[x-c] if x>=c else 0;b=prev[x];cc=prev[x-c] if x>=c else 0;p=a+b-cc;ds=[abs(p-a),abs(p-b),abs(p-cc)];pr=[a,b,cc][ds.index(min(ds))]
   row[x]=(row[x]+[0,a,b,(a+b)//2,pr][f])%256
  out.extend(row if c==4 else [v for i in range(w) for v in row[i*3:i*3+3]+[255]]);prev=row
 return w,h,out
if __name__=='__main__':
 report=[]
 for name in ['Husk1.json','Husk2.json','New Actor.json','Head.json']:
  actor=json.loads((ROOT/'data/server-storage/files/actors'/name/'document.json').read_text());rows=[]
  for state in actor['states']:
   a=state['animation'];frames=[]
   if a.get('artRef'):
    art=json.loads((ROOT/'data/server-storage/files/art'/a['artRef']/'document.json').read_text());w,h=art['width'],art['height']
    for f in art['frames']:
     pixels=[]
     for col in f: pixels.extend(list(bytes.fromhex(col.lstrip('#')))+[255] if col else [0,0,0,0])
     frames.append((w,h,pixels))
   else: frames=[decode(f['imageDataUrl']) for f in a['frames']]
   report.append({'actor':actor['id'],'state':state['id'],'name':state['name'],'frames':len(frames),'fps':a['fps']})
   rows.append(frames)
  cell=150;W=cell*max(map(len,rows));H=cell*len(rows);out=[30,36,44,255]*(W*H)
  for r,frames in enumerate(rows):
   for col,(w,h,pix) in enumerate(frames):
    for y in range(cell-4):
     for x in range(cell-4):
      sx=min(w-1,int(x*w/(cell-4)));sy=min(h-1,int(y*h/(cell-4)));i=(sy*w+sx)*4;j=((r*cell+y)*W+col*cell+x)*4
      if pix[i+3]:out[j:j+4]=pix[i:i+4]
  png(ROOT/'artifacts/enemy-models'/f'{actor["id"]}-source.png',W,H,out)
 (ROOT/'artifacts/enemy-models/source-states.json').write_text(json.dumps(report,indent=2))
