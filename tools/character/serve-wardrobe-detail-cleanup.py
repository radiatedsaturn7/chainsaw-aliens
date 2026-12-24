from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from pathlib import Path
class Review(SimpleHTTPRequestHandler):
 def translate_path(self,path):
  if path.split('?')[0]=='/assets/cait-current.glb':return str(Path('artifacts/cait-wardrobe-detail-cleanup/cait-reviewed.glb').resolve())
  return super().translate_path(path)
 def __init__(self,*args,**kwargs):super().__init__(*args,directory='/data/data/com.termux/files/home/temp/cait-castle',**kwargs)
ThreadingHTTPServer(('127.0.0.1',8105),Review).serve_forever()
