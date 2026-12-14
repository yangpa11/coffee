"""Rendered non-photo color estimates. Header and photo pixels excluded."""
from playwright.sync_api import sync_playwright
from PIL import Image
from pathlib import Path
import os,io,numpy as np,sys,json
root=Path(__file__).resolve().parents[1]
file=root/'review'/(sys.argv[1]+'.html')
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.environ.get('BROWSER_PATH'))
 p=b.new_page(viewport={'width':800,'height':450});p.goto(file.as_uri());p.click('#motion')
 def pixels():return np.asarray(Image.open(io.BytesIO(p.screenshot())))[40::3,::3,:3].astype(float)
 total=np.zeros(4);layouts=[];runs=[]
 for j in range(p.evaluate('pages.length')):
  p.evaluate('j=>jump(j,pages[j].point?1:0)',j)
  p.evaluate('()=>Promise.all([...pg.querySelectorAll("img")].map(x=>x.decode()))')
  layout=p.evaluate('pg.dataset.layout')
  layouts.append(layout)
  if len(layouts)>=3 and layouts[-3:]==[layout]*3:runs.append((j+1,layout))
  a=pixels()
  style=p.add_style_tag(content='#page img:not(.scene){filter:brightness(0)!important}')
  x=pixels();style.evaluate("s=>s.textContent='#page img:not(.scene){filter:brightness(0) invert(1)!important}'")
  y=pixels();style.evaluate('s=>s.remove()')
  rgb=a[np.max(abs(x-y),axis=2)<12]
  r,g,bl=rgb.T
  green=(g>=r-4)&(g>bl+7)
  accent=((r-g>55)&(r>155))|((r>216)&(g-bl>50))
  counts=np.bincount(np.select([green,accent,r>199],[2,3,0],default=1),minlength=4)
  print(j+1,layout,np.round(100*counts/counts.sum(),1))
  total+=counts
 print('크림 브라운 세이지 강조색',np.round(100*total/total.sum(),1),'연속 3장 이상',runs,'기본 좌우형',layouts.count('info'))
