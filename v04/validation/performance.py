"""Compare two offline labs and standalone web players from out/{review,site}. Local test only."""
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
import os,sys,json,statistics as stats,functools,threading,math
p4=Path(__file__).resolve().parents[1]
p3=Path(sys.argv[1]).resolve()
output=Path(sys.argv[2])
repeats=int(sys.argv[3]) if len(sys.argv)>3 else 3
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
 def end_headers(self):
  self.send_header('Cache-Control','public, max-age=86400, immutable' if '?v=' in self.path else 'no-cache')
  super().end_headers()
 def copyfile(self,source,out):
  blob=source.read()
  self.server.records.append((self.path,len(blob)))
  out.write(blob)
def serve(root):
 http=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=str(root/'out/site')))
 http.records=[]
 threading.Thread(target=http.serve_forever,daemon=True).start()
 return http
def results(label,data):
 rows.append(dict(build=label,trial=trial+1,rate=rate,**data))
 print(rows[-1],flush=True)
 output.write_text(json.dumps(rows,indent=1),encoding='utf8')
def context():
 ctx=browser.new_context(viewport=dict(width=1920,height=1080),reduced_motion='no-preference')
 p=ctx.new_page()
 p.on('pageerror',lambda e:err.append(str(e)))
 cdp=ctx.new_cdp_session(p)
 cdp.send('Emulation.setCPUThrottlingRate',dict(rate=rate))
 p.add_init_script("""(()=>{
  window.seen={};
  const tick=()=>{
    const host=document.getElementById('a')
    if(host&&typeof loaded!=='undefined'&&loaded || !host&&document.getElementById('ready')){
     const f=host?host.contentDocument:document
     const pics=[...f.querySelectorAll('main img')]
     if(!seen.start&&pics.length&&pics.every(x=>x.complete&&x.naturalWidth)){
      seen.start=true
      Promise.all(pics.map(x=>x.decode())).then(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>seen.visible=performance.now())))
     }
     if(!seen.done&&document.querySelector('#ready.ok'))seen.done=performance.now()
     if(seen.visible&&(host||seen.done))return
    }
    requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
 })()""")
 return ctx,p,cdp
def heap(cdp):
 cdp.send('HeapProfiler.collectGarbage')
 a=cdp.send('Runtime.getHeapUsage')
 return {k:a[k] for k in ['usedSize','embedderHeapUsedSize','backingStorageSize'] if k in a}
def lab(build,root):
 ctx,p,cdp=context()
 ctx.set_offline(True)
 p.goto((root/f'out/review/Coffee_Engine_{build}.html').as_uri())
 p.wait_for_function('seen.visible&&loaded&&!players[0].state().busy')
 first=p.evaluate('seen.visible')
 p.wait_for_timeout(220)
 h=heap(cdp)
 idle=p.evaluate("""async()=>{
  let count=0
  const mo=new MutationObserver(ms=>count+=ms.length)
  mo.observe(document.body,{subtree:true,attributes:true,characterData:true,childList:true})
  await new Promise(r=>setTimeout(r,1000))
  mo.disconnect()
  return count
 }""")
 p.evaluate("choose(1)")
 p.wait_for_function("document.getElementById('a').contentDocument.querySelector('.lab-zoom')?.naturalWidth>0")
 frames=p.evaluate("""async()=>{
  const raf=()=>new Promise(r=>requestAnimationFrame(r))
  await raf();const t=await raf(),times=[t]
  drive('next')
  let unlock=0
  do{
   const now=await raf()
   if(!unlock&&!by('next').disabled)unlock=now-t
   if(now-t<=900)times.push(now)
  }while(performance.now()-t<930||!unlock&&performance.now()-t<3000)
  return {times,unlock}
 }""")
 f=frames['times']
 assert len(f)>2 and frames['unlock'] and p.evaluate('players[0].state().stage===1'),frames
 delta=sorted(v-u for u,v in zip(f,f[1:]))
 results(build,dict(kind='lab',visible=first,idle=idle,heap=h,raf=round(1000*(len(f)-1)/(f[-1]-f[0]),2),p95=delta[math.ceil(len(delta)*.95)-1],maxGap=max(delta),release=frames['unlock']))
 ctx.close()
def web(build,server):
 ctx,p,cdp=context()
 for mode in ['cold','warm','offline']:
  server.records.clear()
  if mode=='offline':ctx.set_offline(True)
  if mode=='cold':p.goto(f'http://127.0.0.1:{server.server_port}/lab/workshop.html')
  else:p.reload()
  p.wait_for_function('seen.visible&&seen.done')
  marks=p.evaluate('seen')
  h=heap(cdp)
  results(build,dict(kind=mode,visible=marks['visible'],ready=marks['done'],bytes=sum(n for u,n in server.records),payloads=len(server.records),heap=h))
 ctx.close()
if __name__=='__main__':
 err=[];rows=[]
 servers={'P3':serve(p3),'P4':serve(p4)}
 with sync_playwright() as w:
  browser=w.chromium.launch(executable_path=os.getenv('BROWSER_PATH'))
  print(browser.version,flush=True)
  for rate in (1,4):
   for trial in range(repeats):
    sequence=[('P3',p3),('P4',p4)]
    if trial%2:sequence.reverse()
    for build,root in sequence:
     lab(build,root)
     web(build,servers[build])
     assert not err,err
  browser.close()
 for h in servers.values():h.shutdown()
