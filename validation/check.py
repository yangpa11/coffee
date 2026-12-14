from report import classify
import os
from pathlib import Path
import sys,shutil,json,threading,functools,io
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
from PIL import Image
root=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root/'tools'))
from build import build
name=sys.argv[1] if len(sys.argv)>1 else 'check'
out=build(name)
review=build(name,True)
d=json.loads((root/'lessons'/f'{name}.json').read_text(encoding='utf8'))
class Silent(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Silent,directory=str(out)))
threading.Thread(target=server.serve_forever,daemon=True).start()
prefix='engine-preview/' if name=='check' else ''
url=f'http://127.0.0.1:{server.server_port}/{prefix}{name}.html'
shots=[];errors=[];design=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('BROWSER_PATH'),args=['--no-sandbox'])
 for case,(guided,effect) in enumerate([(True,False),(False,False),(True,True),(False,True)]):
  if os.getenv('CASE') and int(os.environ['CASE'])!=case:continue
  ctx=b.new_context(viewport={'width':1920,'height':1080},reduced_motion='no-preference')
  p=ctx.new_page();p.set_default_timeout(18000);p.on('pageerror',lambda e: errors.append(str(e)))
  p.goto(url)
  assert not errors,errors
  p.wait_for_selector('#ready.ok')
  click=p.click;ev=p.evaluate;key=p.keyboard.press
  ctx.set_offline(True);p.reload();p.wait_for_selector('#ready.ok')
  if not effect:click('#motion')
  if not guided:click('#method')
  def wait():p.wait_for_function('performance.now()>=lock')
  expected=[]
  for page in d['pages']:
   n=1 if page.get('point') else 2 if page['type']=='quiz' and guided else len(page['options']) if page['type']=='steps' else len(page['images'])-1 if page['type']=='process' else 0
   if page.get('lab'):
    stage=page['lab']
    if stage=='compare':
     count=len(page['rows'])
     steps=range(3*count+1) if guided else [0]
     expected.extend(page['id']+'-'+str(j) for j in steps)
     continue
    if stage=='locate':
     expected.extend(page['id']+'-'+str(j) for j in range(0,2*len(page['tasks']),1 if guided else 2))
     continue
    n=(len(page['images']) if stage=='sort' else len(page['frames'])-1 if guided else 0)
   if page.get('studio'):
    st=page['studio']
    if st=='tickets':
     expected.extend(page['id']+'-'+str(j) for j in range(0,2*len(page['tasks']),1 if guided else 2))
     continue
    n=(len(page['path'])-1 if st in ('stack','tree') else int(st=='reveal')) if guided else 0
   if page.get('cases'):
    expected.extend(page['id']+'-'+str(j) for j in range(0,len(page['cases'])*2,1 if guided else 2))
    continue
   expected.extend(page['id']+'-'+str(j) for j in range(n+1))
  plan=root/'validation'/f'{name}_routes.json'
  if plan.is_file():
   planned=json.loads(plan.read_text(encoding='utf8'))['guided' if guided else 'free']
   assert planned==expected,(planned,expected)
  else:print('설계표와 독립 대조 미실시',name)
  for j,stop in enumerate(expected):
   wait()
   assert ev('pg.dataset.stop')==stop,(stop,ev('pg.dataset.stop'),errors)
   # A completed transition can precede offline cache delivery. Still fail missing or corrupt images.
   p.wait_for_function('Array.from(pg.querySelectorAll("img")).every(a=>a.complete)',timeout=4000)
   assert ev('Array.from(pg.querySelectorAll("img")).every(a=>a.complete&&a.naturalWidth>0)'),stop
   assert ev('parseInt($("num").innerText)===i+1&&Math.abs(parseFloat($("bar").style.width)-100*(i+1)/pages.length)<0.01')
   if name=='check' and effect and guided and stop=='table-0':
    p.screenshot(path=str(root/'zoom.png'))
   if guided and not effect:
    key('n');assert ev('dialog.open && inside.innerText.split(/\\s+/).join("").includes((current().notes?.[k]||current().note).split(/\\s+/).join(""))'),stop;key('n')
    issues=ev((root/"validation/design.js").read_text(encoding="utf8"))
    if d.get("template"):issues+=ev((root/"validation/palette.js").read_text(encoding="utf8"))
    issues+=ev((root/"validation/activity.js").read_text(encoding="utf8"))
    issues+=ev((root/'validation/cards.js').read_text(encoding='utf8'))
    if ev('!!current().lab'):issues+=ev((root/'validation/lab.js').read_text())
    issues+=ev((root/'validation/clarity.js').read_text())
    design.extend(classify(stop,issues))
    shots.append(Image.open(io.BytesIO(p.screenshot())).resize((400,225)))
   if name=='check' and effect and guided and stop=='sequence-1':assert ev('pg.querySelectorAll(".sample").length===2')
   if j<len(expected)-1:
    click('#next')
    if guided and effect and stop in ['L01-12-0','L01-17-0']:
     p.wait_for_timeout(260);p.screenshot(path=str(root/(stop+'.png')))
    if name=='check' and guided and effect and stop=='sequence-0':
     p.wait_for_timeout(250);p.screenshot(path=str(root/'morph.png'))
    if name=='check' and guided and effect and stop=='cafe-0':
     p.wait_for_timeout(330)
     p.screenshot(path=str(root/'middle.png'))
  print('순차' if guided else '자유',effect,len(expected),'오프라인 경로 통과',flush=True)
  if guided and not effect:
   sheet=Image.new('RGB',(1200,225*((len(shots)+2)//3)))
   for idx,im in enumerate(shots):sheet.paste(im,(idx%3*400,idx//3*225))
   sheet.save(root/(name+'-inspection.jpg'),quality=90)
   for item in design:print("{level} · 지침 {rule}번 · {stop} · {text}".format(**item))
   (root/(name+'-design.json')).write_text(json.dumps(design,ensure_ascii=False,indent=2),encoding='utf8')
   print("오류",sum(x['level']=='오류' for x in design),"경고",sum(x['level']=='경고' for x in design))
  if name=='check':
   key('Home');wait();key('PageDown');wait()
   assert ev("key()")=='cafe-0'
   click('.pin:not(.target)');wait();assert ev('key()')=='aroma-0'
   click('#method');assert ev('key()')=='aroma-0'
   click('#resume');wait();assert ev('key()')=='cafe-0'
   click('#method');key('ArrowRight');key('ArrowRight');assert ev('key()')=='table-0'
   if effect:click('#motion')
   key('PageUp');assert ev('key()')=='cafe-0'
   click('#toc');click('.toclist button:nth-child(6)');click('.card');assert ev('chosen[5]')==0
   wait();click('#next');wait();click('.sequence button:first-child');click('#method');click('#method')
   key('ArrowRight');wait();assert ev('k===2&&done[6]===1')
   click('.feedback button');assert ev('k===0&&done[6]===0')
   click('#toc');click('.toclist button:nth-child(9)');wait()
   if ev('guided'):click('#method')
   click('.film button:nth-child(3)');wait();click('#method')
   assert ev('key()')=='sequence-2'
   click('#next');wait();assert ev('key()')=='sequence-0'
   click('#next');wait();assert ev('key()')=='sequence-1'
   click('#full');p.wait_for_function('!!document.fullscreenElement');click('#full')
  ctx.close()
 if name=='check':
  p=b.new_page();p.set_default_timeout(4000);p.goto((review/'check.html').as_uri())
  p.click('#motion');p.click('#toc');p.click('.toclist button:nth-child(8)')
  p.click('.options button:first-child');p.click('#method');p.click('#method')
  assert p.evaluate('log.taste.miss===1&&answers[i]===0')
  p.wait_for_timeout(140);p.click('#next');p.wait_for_timeout(140);p.click('#next')
  assert p.evaluate('k===2&&log.taste.tries===1&&answers[i]===0')
  p.click('#prev');p.click('.feedback button');p.click('.options button:nth-child(2)')
  assert p.evaluate('log.taste.practice===1&&!log.taste.first&&log.taste.miss===1')
  p.click('#toc');p.click('.review');p.click('.review');assert p.evaluate('i===7')
  print('독립 실행 · 오답 보존 · 시범 후 재시도 통과')
 assert not errors,errors
 b.close()
server.shutdown()

if any(x['level']=='오류' for x in design):raise SystemExit('디자인 오류 수정 후 재검사 필요')
