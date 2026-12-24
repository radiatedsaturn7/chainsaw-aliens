from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from pathlib import Path
from urllib.parse import urlsplit
import sys
root=Path('/data/data/com.termux/files/home/temp/cait-castle');candidate=Path(sys.argv[2] if len(sys.argv)>2 else 'artifacts/caits-castle-15k/cait-15k.glb').resolve()
class Review(SimpleHTTPRequestHandler):
 def __init__(self,*a,**kw):super().__init__(*a,directory=str(root),**kw)
 def do_GET(self):
  path=urlsplit(self.path).path
  if path=='/game.js':
   data=Path('artifacts/purple-outfit/game.js').read_text()+"\nwindow.surfaceProbe={get cait(){return cait},renderer,scene:previewScene,camera:previewCamera,selectOutfit,bones,THREE,animate,get mixer(){return mixer}};"
   data=data.encode();self.send_response(200);self.send_header('Content-Type','text/javascript');self.send_header('Content-Length',str(len(data)));self.end_headers();self.wfile.write(data)
  else:super().do_GET()
 def translate_path(self,path):
  if urlsplit(path).path=='/assets/cait-current.glb':return str(candidate)
  if urlsplit(path).path in ['/', '/index.html']:return str(Path('artifacts/purple-outfit/index.html').resolve())
  return super().translate_path(path)
ThreadingHTTPServer(('127.0.0.1',int(sys.argv[1]) if len(sys.argv)>1 else 8138),Review).serve_forever()
