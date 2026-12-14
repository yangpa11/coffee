"""Isolated PC test for an unavailable asset and recovery without a reload."""
from pathlib import Path
import os,threading,functools,tempfile,shutil,re
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
class Handler(SimpleHTTPRequestHandler):
 blocked=True
 def do_GET(self):
  if self.blocked and 'lemon.webp' in self.path:return self.send_error(503)
  return super().do_GET()
 def log_message(self,*args):pass
tmp=tempfile.TemporaryDirectory()
stage=Path(tmp.name)/"site"
shutil.copytree(root/"site",stage)
server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=str(stage)))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/engine-preview/check.html'
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('BROWSER_PATH'))
 ctx=b.new_context(viewport={'width':1920,'height':1080})
 p=ctx.new_page();p.set_default_timeout(8000)
 p.goto(url);p.wait_for_selector('#ready.fail')
 assert p.evaluate('pg.dataset.stop')=='start-0'
 assert not p.evaluate("async()=>!!await caches.match('./__ready__')")
 Handler.blocked=False
 p.click('#ready');p.wait_for_selector('#ready.ok')
 assert p.evaluate("async()=>!!await caches.match('./__ready__')")
 assert p.evaluate("navigator.serviceWorker.controller.scriptURL").endswith('/engine-preview/edu-worker.js')
 ctx.set_offline(True);p.reload();p.wait_for_selector('#ready.ok')
 p.keyboard.press('End')
 p.wait_for_function("pg.querySelector('img')?.naturalWidth>0")
 print('503 오류 → 준비 실패 → 재시도 → 오프라인 새로고침 및 마지막 사진 정상')
 ctx.set_offline(False)
 original=p.evaluate("data.version")
 file=stage/'engine-preview/check.html'
 text=file.read_text(encoding='utf8').replace(original,'revision2').replace('lemon.webp?v=','lemon.webp?v=changed')
 file.write_text(text,encoding='utf8')
 Handler.blocked=True
 p.reload();p.wait_for_selector('#ready.fail')
 assert p.evaluate('data.version')=='revision2'
 ctx.set_offline(True);p.reload();p.wait_for_selector('#ready.ok')
 assert p.evaluate('data.version')==original
 Handler.blocked=False;ctx.set_offline(False);p.reload();p.wait_for_selector('#ready.ok')
 ctx.set_offline(True);p.reload();p.wait_for_selector('#ready.ok')
 assert p.evaluate('data.version')=='revision2'
 print('갱신 실패 시 이전 버전 유지 및 갱신 성공 시 새 버전 전환 통과')
 b.close()
server.shutdown()
