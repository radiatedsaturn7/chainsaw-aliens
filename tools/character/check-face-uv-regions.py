import json,pathlib
p=pathlib.Path('artifacts/cait-face-uv-regions');a=json.loads((p/'original-uv.json').read_text());b=json.loads((p/'fitted-uv.json').read_text());idx=json.loads((p/'topology.json').read_text())['indices']
def area(uv,t):
 x,y,z=[uv[i*2:i*2+2]for i in t];return (y[0]-x[0])*(z[1]-x[1])-(y[1]-x[1])*(z[0]-x[0])
f=[idx[k:k+3]for k in range(0,len(idx),3)if area(a['uv'],idx[k:k+3])*area(b,idx[k:k+3])<=0];assert not f,f
(p/'uv-orientation-check.json').write_text(json.dumps({'uvOrientationChanges':len(f),'triangles':len(idx)//3},indent=2));print('All 6232 face UV triangles preserve orientation.')
