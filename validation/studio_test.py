"""Exercise optional activities offline without any lesson-specific source."""
from pathlib import Path
import tempfile, os, shutil, json, importlib.util
from playwright.sync_api import sync_playwright
base=Path(__file__).resolve().parents[1]
with tempfile.TemporaryDirectory() as tmp:
 root=Path(tmp)
 for name in ['tools','templates','engine','assets']:
  shutil.copytree(base/name,root/name)
 (root/'lessons').mkdir()
 spec=importlib.util.spec_from_file_location('build_studio',root/'tools/build.py')
 build=importlib.util.module_from_spec(spec)
 spec.loader.exec_module(build)
 pictures=['St1','lemon','petal','Almonds1']
 choices=['딸기','레몬','장미','아몬드']
 rows=[dict(title=name,action=name,detail=name,layers=[[20+10*i,'#784631']]) for i,name in enumerate(choices)]
 pages=[]
 def add(kind,**params):
  pages.append(dict(type='info',id=kind,studio=kind,section='시험',title='항목 확인',note='확인',text='기본',**params))
 add('stack',items=rows,images=pictures,path=[0,1,0,2,3])
 add('pair',items=rows[:2],images=pictures[:2],path=[0,1])
 add('poll',image=pictures[0],options=choices,detail='선택')
 add('reveal',image=pictures[1],detail='공개')
 add('tickets',tasks=[dict(text='두 항목',choices=choices,answer=[1,2],photos=pictures,hint='다시',reason='완료'),dict(text='한 항목',choices=choices,answer=[0],reason='완료',hint='다시')],badge='예제',images=pictures)
 add('tree',branch='묶음',images=pictures,items=rows,path=list(range(4)))
 d=dict(id='sample',title='기능 확인',template='coffee-v3',subject='coffee',pages=pages)
 def make():
  (root/'lessons/sample.json').write_text(json.dumps(d),encoding='utf8')
  return build.build('sample',True)
 for item,field,val in [(pages[0],'path',[0,9]),(pages[4]['tasks'][0],'answer',[3,3]),(rows[0],'layers',[[130,'#ffeedd']])]:
  saved=item[field]; item[field]=val
  try:make()
  except AssertionError:pass
  else:raise RuntimeError(field)
  item[field]=saved
 url=(make()/'sample.html').as_uri()
 with sync_playwright() as w:
  browser=w.chromium.launch(executable_path=os.getenv('BROWSER_PATH'))
  for effect in (False,True):
   p=browser.new_page(viewport=dict(width=1920,height=1080))
   errors=[];p.on('pageerror',lambda ex:errors.append(str(ex)))
   p.context.set_offline(True);p.goto(url)
   c=p.click;e=p.evaluate
   if not effect:c('#motion')
   def wait():p.wait_for_function('performance.now()>=lock')
   def next_step():wait();p.keyboard.press('PageDown');wait()
   c('.st-tools button:nth-child(4)');wait();assert e('k===4&&resume[1]===0')
   c('#method');c('#method');next_step();assert e('!k')
   for step in range(1,5):
    next_step();assert e('k')==step
   next_step();assert p.locator('.st-glass').count()==2
   next_step();c('.st-opt');c('#method');c('#method');assert e('studioState().picks.length===1')
   next_step();next_step();assert e('k===1')
   next_step();c('.st-opt');c('.st-opt:nth-child(2)');c('.st-controls button:last-child')
   assert p.locator('.st-wrong').count()==2
   next_step();assert e('k===1&&Object.keys(log).length===0')
   c('#prev');wait();assert p.locator('.st-wrong').count()==2
   c('.st-controls button');c('.st-opt:nth-child(2)');c('.st-opt:nth-child(3)');c('.st-controls button:last-child')
   next_step();assert e('k===2')
   c('.st-opt');c('.st-controls button:last-child');wait();assert e('!k&&!studioState().picks.length')
   c('#method');next_step();next_step();c('.st-node:nth-child(4)');wait()
   assert e('k===3&&$("next").disabled')
   assert not errors,errors
   p.close()
   print('PASS',effect)
