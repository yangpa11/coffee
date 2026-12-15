"""python validation/web_batch.py /path/to/new-test-bundle /path/to/previous/site"""
from pathlib import Path
import os,sys,hashlib,threading,functools,json
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
 def end_headers(self):
  if '?v=' in self.path:self.send_header('Cache-Control','public, max-age=86400, immutable')
  super().end_headers()
def contents(f):
 s=f.read_text(encoding='utf8')
 a,b=s.split('<script>const data=',1)[1].split(';\n',1)[0].split(',media=',1)
 d=json.loads(a)
 for field in ['version','engine']:d.pop(field)
 return d,json.loads(b)
def inventory(path):return {f.relative_to(path).as_posix():f.stat().st_size for f in path.rglob('*') if f.is_file()}
base=Path(sys.argv[1])
prior=Path(sys.argv[2])
stage=base/'site'
data=json.loads((base/'manifest.json').read_text(encoding='utf8'))
old=inventory(prior)
new=inventory(stage)
assert new==data['files']
print('P3 / P4',len(old),sum(old.values()),len(new),sum(new.values()))
for name in data['lessons']:
 rel='lab/'+name+'.html'
 a,m=contents(prior/rel)
 b,n=contents(stage/rel)
 assert a==b and set(m)==set(n)
 for key,x in m.items():
  y=n[key]
  u,v=[(root/'lab'/meta.pop('url').split('?')[0]).read_bytes() for root,meta in [(prior,x),(stage,y)]]
  assert u==v and x==y
 print('PASS source and metadata',name,len(m),len(a['pages']))
server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=str(stage)))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/lab/'
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('BROWSER_PATH'))
 ctx=b.new_context(viewport=dict(width=1920,height=1080),reduced_motion='reduce')
 p=ctx.new_page();errors=[]
 p.on('pageerror',lambda ex:errors.append(str(ex)))
 for offline in [False,True]:
  ctx.set_offline(offline)
  for name in data['lessons']:
   p.goto(url+name+'.html')
   p.wait_for_selector('#ready.ok')
   assert p.evaluate("data.id===%s&&data.sandbox&&navigator.serviceWorker.controller.scriptURL.endsWith('/lab/edu-worker.js')"%json.dumps(name))
   count=p.evaluate("""async()=>{
    const images=Object.values(media)
    for(const m of images){
     const pic=new Image();pic.src=m.url;await pic.decode()
     if(!pic.naturalWidth||!pic.naturalHeight)throw Error(m.path)
    }
    const files=await (await caches.open('edu:'+new URL('./',location.href).href+'|'+data.id+':'+data.version)).keys()
    if(files.length!==new Set(images.map(x=>x.url)).size+2)throw Error('cache count')
    return images.length
   }""")
   p.keyboard.press('End')
   p.wait_for_function("i===pages.length-1&&all('img').every(x=>x.complete&&x.naturalWidth)")
   p.keyboard.press('Home')
   p.wait_for_function("i===0&&all('img').every(x=>x.complete&&x.naturalWidth)")
   assert count==data['lessons'][name]['images']
   print('PASS','offline' if offline else 'online',name,count)
 assert not errors,errors
 b.close()
server.shutdown()
