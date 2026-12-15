"""Observe the independent HTML builds in separate offline Chromium contexts."""
import asyncio,sys,os,json,io
from pathlib import Path
from playwright.async_api import async_playwright
from PIL import Image,ImageDraw
root=Path(__file__).resolve().parent
ref=json.loads((root/'rc7.json').read_text())['cases']
async def run(path,g,e,b,sem):
 async with sem:
  errors=[];route=[];bounds=[]
  c=await b.new_context(offline=True,viewport={'width':1920,'height':1080},reduced_motion='no-preference')
  try:
   p=await c.new_page();p.set_default_timeout(15000)
   p.on('pageerror',lambda x: errors.append(str(x)))
   await p.goto(path.resolve().as_uri())
   await p.wait_for_selector('#ready.ok')
   if not g:await p.click('#method')
   if not e:await p.click('#motion')
   lesson,total=await p.evaluate('[data.id,pages.length]')
   sheet=None
   for n in range(200):
    await p.wait_for_function('performance.now()>=lock && [...pg.querySelectorAll("img")].every(a=>a.complete)')
    state=await p.evaluate("""()=>[pg.dataset.stop,i+1,$('next').disabled,guided,enabled,
       [...pg.querySelectorAll('img')].every(x=>x.naturalWidth>0)&&parseInt($('num').innerText)===i+1&&Math.abs(parseFloat($('bar').style.width)-100*(i+1)/pages.length)<.01,
       pg.scrollHeight-pg.clientHeight,pg.scrollWidth-pg.clientWidth]""")
    stop,pos,end=state[:3]
    assert state[3:6]==[g,e,True],state
    if max(state[6:])>2:bounds.append(state)
    assert stop not in route,stop
    route.append(stop)
    if g and not e:
     await p.keyboard.press('n')
     assert await p.evaluate(r"""dialog.open&&inside.innerText.replace(/\s/g,'').includes((current().scene?.[k]?.note||current().notes?.[k]||current().note).replace(/\s/g,''))"""),stop
     await p.keyboard.press('n')
     thumb=Image.open(io.BytesIO(await p.screenshot())).convert('RGB').resize((288,162))
     if n%20==0:sheet=Image.new('RGB',(1152,810),'#fff')
     sheet.paste(thumb,(288*(n%4),162*(n%20//4)))
     if n%20==19 or end:sheet.save('scan-'+lesson+str(n//20)+'.jpg',quality=90)
    if end:break
    await p.click('#next')
   assert end and pos==total
   for r in ref:
    if (r['lesson'],r['guided'],r['effects'])==(lesson,g,e):assert route==r['route'], 'baseline mismatch'
   if lesson in ['check','preview','workshop']:
    assert route==json.loads((root/(lesson+'_routes.json')).read_text())['guided' if g else 'free'],route
   assert not errors,errors
   print(lesson,g,e,len(route),'OK','overflow signals',len(bounds),flush=True)
   return dict(lesson=lesson,guided=g,effects=e,route=route,overflow=bounds,pages=total)
  except Exception as ex:
   print(path,g,e,route[-1:],errors,str(ex)[:300],flush=True)
   return dict(failed=path.name,errors=errors,detail=str(ex)[:300])
  finally:await c.close()
async def main():
 async with async_playwright() as pw:
  b=await pw.chromium.launch(executable_path=os.getenv('BROWSER_PATH'),args=['--no-sandbox'])
  sem=asyncio.Semaphore(4)
  results=await asyncio.gather(*(run(Path(path),g,e,b,sem) for path in sys.argv[2:] for g in (True,False) for e in (False,True)))
  Path(sys.argv[1]).write_text(json.dumps(results,ensure_ascii=False,indent=1))
  assert results and all('failed' not in r for r in results)
  for r in results:assert all(r['route']==s['route'] for s in results if r['lesson']==s['lesson'] and r['guided']==s['guided'])
  await b.close()
if __name__=='__main__':asyncio.run(main())
