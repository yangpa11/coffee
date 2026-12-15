"""Collect settled, half-duration and final views at PC reference size."""
import os,io
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('BROWSER_PATH'))
 p=b.new_page(viewport={'width':1920,'height':1080},offline=True,reduced_motion='no-preference')
 p.goto((root/'out/review/preview.html').as_uri());p.wait_for_selector('#ready.ok')
 cases=[(1,0,1),(2,1,2),(2,2,1),(3,0,1),(3,1,2),(4,0,1),(5,0,1),(5,2,3),(6,1,2),(7,1,2),(8,1,2)]
 sheet=Image.new('RGB',(3*352,len(cases)*198),'white')
 def shot(col):
  p.wait_for_function('[...pg.querySelectorAll("img")].every(x=>x.complete&&x.naturalWidth)')
  pic=Image.open(io.BytesIO(p.screenshot())).convert('RGB').resize((352,198))
  sheet.paste(pic,(col*352,row*198))
 for row,(page,src,end) in enumerate(cases):
  p.evaluate('([i,k])=>{enabled=false;jump(i,k,false,null);enabled=true;motionLabel();lock=0}',[page,src])
  shot(0)
  state=p.evaluate("""([j,t])=>{
     jump(j,t,false,null)
     for(const a of playing){a.pause();a.currentTime=(a.effect.getTiming().duration/2)+a.effect.getTiming().delay}
     return [key(),playing.length]
   }""",[page,end])
  assert state[1]>0,state
  shot(1)
  p.evaluate('()=>{for(const a of playing)a.finish()}')
  p.wait_for_function('cleanups.size===0&&!one(".lab-ghost")')
  shot(2)
  assert p.evaluate("key()")==state[0]
  print('PASS',state[0],state[1],flush=True)
 sheet.save('motion.jpg',quality=91)
 b.close()
