import math,struct,zlib,base64,json
from pathlib import Path
size=1024
rows=[]
for y in range(size):
 row=bytearray([0])
 for x in range(size):
  nx=.24*math.sin(x*math.pi/2);ny=.24*math.sin(y*math.pi/2);nz=math.sqrt(1-nx*nx-ny*ny)
  row.extend([round(127.5*(nx+1)),round(127.5*(ny+1)),round(127.5*(nz+1))])
 rows.append(row)
def chunk(t,d):return struct.pack('>I',len(d))+t+d+struct.pack('>I',zlib.crc32(t+d)&0xffffffff)
png=b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',size,size,8,2,0,0,0))+chunk(b'IDAT',zlib.compress(b''.join(rows)))+chunk(b'IEND',b'')
for name in ['presets/cait.json','benchmark/candidate.json']:
 p=Path('src/ui/characterStudio')/name;d=json.loads(p.read_text());d.setdefault('surfaceMaterials',{})['winterJacket']={'maps':{'normalMap':'data:image/png;base64,'+base64.b64encode(png).decode()},'normalStrength':.22};p.write_text(json.dumps(d,indent=2)+'\n')
