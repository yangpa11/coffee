"""Isolated PC test for an unavailable asset and recovery without a reload."""
from pathlib import Path
import os,threading,functools,tempfile,shutil,re
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
class Handler(SimpleHTTPRequestHandler):
 blocked=True
 def do_GET(self):
  if self.blocked and 'tree4_a7.webp' in self.path:return self.send_error(503)
  return super().do_GET()
 def log_message(self,*args):pass
tmp=tempfile.TemporaryDirectory()
stage=Path(tmp.name)/"site"
shutil.copytree(root/"out/site",stage)
server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=str(stage)))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/lab/preview.html'
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('BROWSER_PATH'))
 ctx=b.new_context(viewport={'width':1920,'height':1080})
 p=ctx.new_page();p.set_default_timeout(20000)
 p.goto(url);p.wait_for_selector('#ready.fail')
 assert p.evaluate('pg.dataset.stop')=='start-0'
 assert not p.evaluate("async()=>!!await caches.match('./__ready__')")
 Handler.blocked=False
 asset=stage/'assets/coffee/beans/tree4_a7.webp'
 valid=asset.read_bytes()
 asset.write_bytes(valid[:64])
 p.click('#ready');p.wait_for_selector('#ready.fail')
 assert not p.evaluate("async()=>!!await caches.match('./__ready__')")
 print('HTTP 200으로 전달된 손상 사진을 거절하고 준비 완료 표시를 보류함')
 asset.write_bytes(valid)
 p.click('#ready');p.wait_for_selector('#ready.ok')
 assert p.evaluate("async()=>!!await caches.match('./__ready__')")
 assert p.evaluate("navigator.serviceWorker.controller.scriptURL").endswith('/lab/edu-worker.js')
 ctx.set_offline(True);p.reload();p.wait_for_selector('#ready.ok')
 p.keyboard.press('End')
 p.wait_for_function("pg.querySelector('img')?.naturalWidth>0")
 print('503 오류 → 준비 실패 → 재시도 → 오프라인 새로고침 및 마지막 사진 정상')
 ctx.set_offline(False)
 p.evaluate('''async()=>{const other=await caches.open('edu:'+new URL('./',location.href).href+'|lesson88:keep')
 await other.put('./lesson88.html',new Response('other'))}''')
 original=p.evaluate("data.version")
 file=stage/'lab/preview.html'
 text=file.read_text(encoding='utf8').replace(original,'revision2').replace('tree4_a7.webp?v=','tree4_a7.webp?new=1&v=')
 file.write_text(text,encoding='utf8')
 Handler.blocked=True
 p.reload();p.wait_for_selector('#ready.fail')
 assert p.evaluate('data.version')=='revision2'
 ctx.set_offline(True);p.reload();p.wait_for_selector('#ready.ok')
 assert p.evaluate('data.version')==original
 Handler.blocked=False;ctx.set_offline(False);p.reload();p.wait_for_selector('#ready.ok')
 ctx.set_offline(True);p.reload();p.wait_for_selector('#ready.ok')
 assert p.evaluate('data.version')=='revision2'
 assert p.evaluate('''async()=>{const prefix='edu:'+new URL('./',location.href).href+'|'+data.id+':'
 const names=(await caches.keys()).filter(n=>n.startsWith(prefix))
 return names.length===1&&names[0]===prefix+data.version}''')
 print('재시도에 성공한 뒤 같은 차시의 예전 완료 캐시 정리')
 print('갱신 실패 시 이전 버전 유지 및 갱신 성공 시 새 버전 전환 통과')
 assert p.evaluate("async()=>(await caches.match('./lesson88.html')).text()")=='other'
 print('동일 경로의 별도 차시 시험 캐시 보존')
 # Corrupt a previously verified entry while offline. The marker may not hide invalid bytes.
 p.evaluate("""async()=>{
   const cache=await caches.open('edu:'+new URL('./',location.href).href+'|'+data.id+':'+data.version)
   const hit=Object.values(media).find(m=>m.url.includes('tree4_a7.webp'))
   await cache.put(hit.url,new Response('broken'))
 }""")
 p.reload();p.wait_for_selector('#ready.fail')
 assert not p.evaluate("async()=>!!await caches.match('./__ready__')")
 ctx.set_offline(False);p.click('#ready');p.wait_for_selector('#ready.ok')
 ctx.set_offline(True);p.reload();p.wait_for_selector('#ready.ok')
 p.evaluate("""async()=>{const pic=new Image();pic.src=Object.values(media).find(m=>m.url.includes('tree4_a7.webp')).url;await pic.decode()}""")
 print('완료 표식이 있던 캐시 손상 감지 · 온라인 재시도 후 오프라인 사진 복구')
 b.close()
server.shutdown()
