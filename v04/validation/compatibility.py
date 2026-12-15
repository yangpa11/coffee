"""Optional offline test. Inputs are a private RC7 source directory, lesson asset roots and inline P4 copies."""
from pathlib import Path
import sys,os,asyncio,json,shutil,subprocess,tempfile
from legacy.report import classify
from playwright.async_api import async_playwright
root=Path(__file__).resolve().parent
expected=json.loads((root/'results/routes.json').read_text(encoding='utf8'))
repo,src,build=[Path(x).resolve() for x in sys.argv[1:4]]
async def case(b,path,g,design,sem):
 async with sem:
  ctx=await b.new_context(offline=True,reduced_motion='reduce',viewport={'width':1920,'height':1080})
  p=await ctx.new_page()
  errors=[];p.on('pageerror',lambda x:errors.append(str(x)))
  await p.goto(path.as_uri())
  await p.wait_for_selector('#ready.ok')
  assert not await p.evaluate('enabled')
  if not g:await p.click('#method')
  lesson=path.stem
  states=[];signals=[]
  checker='()=>['+','.join("...("+ (root/'legacy'/(n+'.js')).read_text(encoding='utf8') +")()" if n!='lab' else "...(current().lab?("+(root/'legacy/lab.js').read_text(encoding='utf8')+")():[])" for n in ['design','palette','activity','cards','lab','clarity'])+']'
  while len(states)<140:
   await p.wait_for_function('performance.now()>=lock&&[...pg.querySelectorAll("img")].every(x=>x.complete&&x.naturalWidth)')
   key,end=await p.evaluate("[pg.dataset.stop,$('next').disabled]")
   if design:signals.extend(classify(key,await p.evaluate(checker)))
   assert key not in states
   states.append(key)
   if end:break
   await p.evaluate("$('next').click()")
  version=await p.evaluate('data.engine')
  assert not errors,errors
  await ctx.close()
  same=all(x['route']==states for x in expected if x['lesson']==lesson and x['guided']==g)
  print(lesson,version,g,len(states),'route',same,'design flags',len(signals),flush=True)
  return dict(lesson=lesson,engine=version,guided=g,route=states,same=same,signals=signals)
async def main():
 with tempfile.TemporaryDirectory() as tmp:
  tmp=Path(tmp)
  tests=[]
  for i in range(1,7):
   name='lesson%02d'%i
   if i<=4:
    dest=tmp/name
    for folder in ['templates','engine','tools']:shutil.copytree(repo/folder,dest/folder)
    for folder in ['lessons','assets']:shutil.copytree(src/str(i)/folder,dest/folder)
    subprocess.run([sys.executable,str(dest/'tools/build.py'),name,'--inline'],check=True,stdout=subprocess.DEVNULL)
    for g in (True,False):tests.append((dest/'review'/(name+'.html'),g,False))
   tests.append((build/(name+'.html'),True,True))
  async with async_playwright() as pw:
   b=await pw.chromium.launch(executable_path=os.getenv('BROWSER_PATH'))
   sem=asyncio.Semaphore(5)
   results=await asyncio.gather(*(case(b,*t,sem) for t in tests))
   await b.close()
  (root/'results/compatibility.json').write_text(json.dumps(results,indent=1,ensure_ascii=False),encoding='utf8')
  assert all(x['same'] for x in results)
if __name__=='__main__':asyncio.run(main())
