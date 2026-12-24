"""Development-only: repack an original 3×3 swatch atlas into the JS module.
Run: python tools/scenery/pack-material-atlas.py INPUT.png
Requires Pillow and NumPy. This is not needed at game runtime.
"""
import sys,json,base64
from pathlib import Path
import numpy as np
from PIL import Image
profiles=['paintSteel','rustIron','concrete','enamel','plaster','rubber','rock','ice','asphalt']
def pack(path):
    img=Image.open(path).convert('RGB')
    cells={}
    for i,key in enumerate(profiles):
        c,r=i%3,i//3
        x0=round(c*img.width/3)+2;x1=round((c+1)*img.width/3)-2
        y0=round(r*img.height/3)+2;y1=round((r+1)*img.height/3)-2
        im=img.crop((x0,y0,x1,y1)).resize((128,128),Image.Resampling.LANCZOS)
        a=np.asarray(im).astype(np.float32);lum=(a*np.array([.2126,.7152,.0722])).sum(axis=2)
        p10,p50,p90=np.percentile(lum,[10,50,90]);gain=min(1.24,85/max(24,p90-p10))
        v=np.clip(213+(lum-p50)*gain,112,255)
        adjusted=np.clip(v[...,None]+(a-lum[...,None])*.82,0,255)
        for k in range(6):
            t=(1-k/6)*.5
            left=adjusted[:,k].copy();right=adjusted[:,-1-k].copy()
            adjusted[:,k]=left*(1-t)+right*t;adjusted[:,-1-k]=right*(1-t)+left*t
        for k in range(6):
            t=(1-k/6)*.5
            top=adjusted[k].copy();bottom=adjusted[-1-k].copy()
            adjusted[k]=top*(1-t)+bottom*t;adjusted[-1-k]=bottom*(1-t)+top*t
        im=Image.fromarray(adjusted.astype('uint8')).quantize(colors=128,dither=Image.Dither.NONE)
        pal=im.getpalette()[:384]
        palette=['#%02x%02x%02x'%tuple(pal[j:j+3]) for j in range(0,len(pal),3)]
        cells[key]={'palette':palette,'indices':base64.b64encode(im.tobytes()).decode()}
    return json.dumps(cells,separators=(',',':'))
if __name__=='__main__':
    if len(sys.argv)!=2:raise SystemExit(__doc__)
    p=Path(__file__).resolve().parents[2]/'src/model3d/AuthoredSceneryAtlas.js'
    text=p.read_text();a=text.index('const atlas=')+len('const atlas=');b=text.index(';\nconst cache=',a)
    p.write_text(text[:a]+pack(sys.argv[1])+text[b:])
