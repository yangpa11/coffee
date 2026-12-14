"""Independent RC6 checks using temporary sample geometry and existing test assets."""
from pathlib import Path
import json,os,tempfile,shutil,importlib.util
from playwright.sync_api import sync_playwright
base=Path(__file__).resolve().parents[1]
with tempfile.TemporaryDirectory() as tmp:
 root=Path(tmp)
 for name in ['tools','engine','templates','assets']:
  shutil.copytree(base/name,root/name)
 (root/'lessons').mkdir()
 spec=importlib.util.spec_from_file_location('builder',root/'tools/build.py')
 builder=importlib.util.module_from_spec(spec);spec.loader.exec_module(builder)
 pics=['St1','lemon','petal','Almonds1']
 parts=[dict(name='바깥쪽',gloss='테두리',color='#914623',path='M0 0H100V100H0Z M30 30H70V70H30Z'),dict(name='안쪽',gloss='중앙',color='#a2be88',path='M30 30H70V70H30Z')]
 frames=[dict(name=str(j+1),text='단계 확인',asset=pics[0],lens=[50,50,1+j*.25]) for j in range(5)]
 pages=[]
 def add(mode,**options):
  pages.append(dict(id=mode,title='사진 관찰',section='관찰',type='info',interactive=True,lab=mode,note='확인',text='질문',alt='연습용',**options))
 add('focus',frames=frames[:3],images=pics[:1])
 add('layers',frames=frames,box=[100,100],parts=parts,images=pics[:2],caption='단면')
 add('locate',tasks=[dict(question='안쪽 찾기',target=1,reason='중앙',hint='안쪽')],images=pics[:1],box=[100,100],parts=parts)
 add('sort',images=pics,options=['가','나','다','라'],order=[2,0,3,1],hints=['가','나','다','라'],reason='완료')
 def make():
  (root/'lessons/unit.json').write_text(json.dumps(dict(id='unit',subject='coffee',template='coffee-v3',title='확인',pages=pages)),encoding='utf8')
  return (builder.build('unit',True)/'unit.html').as_uri()
 for obj,key,value in [(frames[0],'lens',[500,50,1]),(pages[3],'order',[0,1,1,3]),(pages[2]['tasks'][0],'target',9),(parts[0],'path','<script>')]:
  old=obj[key];obj[key]=value
  try:make()
  except AssertionError:pass
  else:raise RuntimeError('Invalid data accepted: '+key)
  obj[key]=old
 url=make()
 with sync_playwright() as w:
  b=w.chromium.launch(executable_path=os.getenv('BROWSER_PATH'))
  for fx in [True,False]:
   p=b.new_page(viewport={'width':1920,'height':1080})
   p.set_default_timeout(6000);p.context.set_offline(True)
   errors=[];p.on('pageerror',lambda ex:errors.append(str(ex)))
   p.goto(url);c=p.click;e=p.evaluate
   if not fx:c('#motion')
   def wait():p.wait_for_function('performance.now()>=lock')
   def click(selector='#next'):wait();c(selector);wait()
   click('.lab-tab:last-child');assert e('k===2&&resume[1]===0')
   click('#resume');assert e('!k')
   click();click();click();assert e('i===1&&!k')
   click();click();assert e("all('.lab-part strong').length===1")
   click('#prev');assert e("!all('.lab-part strong').length")
   click();click();click();click();assert e('i===2&&!k')
   p.locator('.lab-art path').first.focus();p.keyboard.press('Enter')
   assert e('labState().pick===0')
   click();assert e('k===1&&!Object.keys(log).length')
   click('#prev');assert e('!k&&labState().pick===0')
   p.locator('.lab-art path').last.focus();p.keyboard.press('Enter')
   click();assert e('i===3&&!k')
   click('.lab-choice:nth-child(2)');click('#method');click('#method');click()
   assert e('k===2&&labState(current().id).progress===1')
   assert e("!pg.getAnimations().length && all('.lab-choice').every(b=>getComputedStyle(b).opacity==='1')")
   click();click();assert e('$("next").disabled')
   assert not errors,errors
   p.close();print('PASS',fx)
