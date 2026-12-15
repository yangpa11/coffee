"""Regression smoke test of RC7 quiz widgets in each supplied teaching copy."""
import os,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('BROWSER_PATH'))
 for path in sorted(Path(sys.argv[1]).glob('lesson*.html')):
  p=b.new_page(viewport={'width':1920,'height':1080},offline=True,reduced_motion='reduce')
  errors=[];p.on('pageerror',lambda error:errors.append(str(error)))
  p.goto(path.resolve().as_uri())
  p.wait_for_selector('#ready.ok')
  ids=p.evaluate("""()=>{
   const ok=(b,msg)=>{if(!b)throw Error(key()+' '+msg)}
   const tested=[]
   ok(data.sandbox,'test build only')
   localStorage.setItem(store,'unchanged')
   for(const [j,q] of pages.entries()){
    if(q.type!=='quiz')continue
    goToPage(j)
    const select=n=>all('.options button')[n].click()
    ok(!one('.yes,.no'),'preselect')
    select((q.answer+1)%q.options.length)
    ok(one('.options .no')&&one('.feedback').innerText.trim()&&i===j&&k===0,'incorrect')
    select(q.answer)
    ok(one('.options .yes')&&!one('.options .no')&&i===j&&k===0,'retry')
    const r=log[q.id]
    ok(r.first===false&&r.tries===2&&r.miss===1,'record')
    one('.feedback button').click()
    ok(!one('.options .yes,.options .no'),'clear')
    select(q.answer)
    ok(r.first===false&&r.tries===3&&r.miss===1,'first lost')
    tested.push(q.id)
   }
   ok(localStorage.getItem(store)==='unchanged','writes to live record')
   localStorage.removeItem(store)
   return tested
  }""")
  assert ids and not errors,(ids,errors)
  print('PASS',path.stem,len(ids),*ids,flush=True)
  p.close()
 b.close()
