"""Inspect lab shell, shared images, graph positions and quiz photo fill on existing local builds."""
import os,sys,io
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
base=Path(__file__).resolve().parents[1]
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv('BROWSER_PATH'))
 p=b.new_page(offline=True,viewport=dict(width=1600,height=1000))
 err=[];p.on('pageerror',lambda ex:err.append(str(ex)))
 p.goto((base/'out/review/Coffee_Engine_P4.html').as_uri())
 wait="loaded&&currentPlayers().every(x=>!x.state().busy)&&currentPlayers().every((x,n)=>[...frames[n].contentDocument.images].every(im=>im.complete&&im.naturalWidth))"
 p.wait_for_function(wait)
 def shot(name):
  p.wait_for_function(wait)
  im=Image.open(io.BytesIO(p.screenshot())).convert('RGB')
  im.thumbnail((1100,750));im.save(name+'.jpg',quality=92)
 shot('p4single')
 assert p.evaluate('urls.size')==1
 p.select_option('#category',label='공간 탐색')
 p.select_option('#category',label='전체 보기')
 assert p.evaluate("by('menu').querySelector('[aria-current=true]').dataset.page")== '1'
 p.click('#dual');p.wait_for_function(wait)
 assert p.evaluate("frames[0].contentDocument.querySelector('.lab-zoom').src===frames[1].contentDocument.querySelector('.lab-zoom').src")
 shot('p4dual')
 p.frame_locator('#a').locator('#motion').click()
 p.wait_for_function("!players[0].state().fx&&by('fx0').textContent.endsWith('끔')")
 p.click('#single');p.wait_for_function(wait)
 for x,y in [(1920,1080),(1366,768),(1280,720)]:
  p.set_viewport_size(dict(width=x,height=y))
  for j in range(25):
   p.evaluate("j=>choose(j)",j)
   p.wait_for_function(wait)
   metrics=p.evaluate("""()=>{const nodes=['toolbar','a','transport','speed','next','prev'].map(x=>by(x).getBoundingClientRect());return nodes.every(r=>r.x>=-1&&r.y>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1)}""")
   assert metrics,(x,j)
  print('PASS lab',x,y,25,flush=True)
 p.evaluate("choose(8)")
 p.wait_for_function(wait)
 f=p.locator('#a').element_handle().content_frame()
 for _ in range(4):
  s=f.evaluate("""()=>{const bar=one('.meter-track');return [Number(one('.meter output').textContent),Number(one('.meter').dataset.max),one('i',bar).getBoundingClientRect().width/bar.getBoundingClientRect().width]}""")
  assert abs(s[0]/s[1]-s[2])<.01,s
  print('PASS graph',s)
  if s[0]<s[1]:
   p.click('#next');p.wait_for_function(wait)
 if len(sys.argv)>1:
  folder=Path(sys.argv[1]).resolve()
  p.emulate_media(reduced_motion='reduce')
  sheet=Image.new('RGB',(1280,720),'white')
  for ix,(lesson,n) in enumerate([(3,4),(3,6),(3,16),(4,6)]):
   p.goto((folder/('lesson%02d.html'%lesson)).as_uri())
   p.evaluate("j=>goToPage(j-1)",n)
   p.wait_for_function("all('img').every(e=>e.complete&&e.naturalWidth)")
   print(lesson,n,p.evaluate("""()=>all('.options img').map(e=>{
    const r=e.getBoundingClientRect(),b=e.parentNode.getBoundingClientRect(),s=Math.min(r.width/e.naturalWidth,r.height/e.naturalHeight)
    return [e.alt,...[e.naturalWidth*s/b.width,e.naturalWidth*e.naturalHeight*s*s/(b.width*b.height)].map(x=>Math.round(x*1000)/10)]
   })"""))
   im=Image.open(io.BytesIO(p.screenshot())).convert('RGB')
   sheet.paste(im.resize((640,360)),(ix%2*640,ix//2*360))
  sheet.save('p4photos.jpg',quality=92)
 assert not err,err
 b.close()
