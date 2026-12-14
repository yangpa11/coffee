"""RC7 isolated examples. Run with BROWSER_PATH pointing to Chromium."""
import os,json,sys,tempfile,shutil,importlib.util
from pathlib import Path
from playwright.sync_api import sync_playwright
base=Path(__file__).resolve().parents[1]
pages=[]
def add(mode,title,**kw):
 pages.append(dict(id=mode,lab=mode,section='기능 확인',type='info',title=title,note=title,focusWord=dict(focus="두 곳",compare="두 종류",branch="갈래",locate="표시 영역")[mode],interactive=True,**kw))
def frame(name,z,x=50):
 return dict(name=name,text='사진 속 위치를 확인해요.',asset='lemon',lens=[x,50,z])
add('focus','전체 사진에서 두 곳을 찾아요',images=['lemon'],overview=True,frames=[frame('전체',1),frame('왼쪽',2,25),frame('전체',1),frame('오른쪽',2,75),frame('전체',1)])
add('compare','두 종류를 비교해요',columns=['아라비카','로부스타'],text='한 줄씩 비교해요.',rows=[
 dict(name='재배지',values=['비교적 높은 곳','비교적 낮은 곳'],blank=0,first=1,hint='많이 자라는 곳을 비교해요.'),
 dict(name='기온',values=['비교적 서늘함','비교적 따뜻함'],blank=1,first=1,hint='재배지의 기온을 비교해요.'),
 dict(name='카페인',values=['보통 더 적음','보통 더 많음'],blank=1,first=0,hint='같은 무게의 커피콩을 비교해요.')])
add('branch','사진을 갈래별로 살펴봐요',images=['lemon','petal','Almonds1'],text='두 가지 예를 확인해요.',frames=[dict(asset=a,name=b,text=c) for a,b,c in [('lemon','식물','사진 속 서로 다른 부분'),('petal','꽃','꽃잎을 찾아요.'),('Almonds1','씨','씨를 찾아요.')]])
add('locate','사진에서 표시 영역을 찾아요',images=['lemon'],photo=True,labels=True,box=[2200,1467],text='각 위치를 찾으세요.',prompt='사진에서 위치를 확인해요.',parts=[dict(name='왼쪽',rect=[100,200,700,750]),dict(name='오른쪽',rect=[1200,200,700,750])],tasks=[dict(question=v+' 영역은?',target=j,reason=v+' 영역이에요.',hint='방향을 확인해요.') for j,v in enumerate(['왼쪽','오른쪽'])])
with tempfile.TemporaryDirectory() as tmp:
 root=Path(tmp)
 for name in ['tools','engine','templates','assets']:shutil.copytree(base/name,root/name)
 (root/'lessons').mkdir()
 spec=importlib.util.spec_from_file_location('builder',root/'tools/build.py')
 builder=importlib.util.module_from_spec(spec);spec.loader.exec_module(builder)
 def make():
  (root/'lessons/lesson99.json').write_text(json.dumps(dict(id='lesson99',subject='coffee',template='coffee-v3',title='탐색',pages=pages)),encoding='utf8')
  return (builder.build('lesson99',True)/'lesson99.html').as_uri()
 for obj,key,value in [(pages[0]['frames'][2],'lens',[50,50,2]),(pages[1]['rows'][0],'blank',3),(pages[2]['frames'][1],'asset','missing'),(pages[3]['parts'][1],'rect',[100,200,100,200])]:
  old=obj[key];obj[key]=value
  try:make()
  except AssertionError:pass
  else:raise AssertionError(key)
  obj[key]=old
 url=make()
 if os.getenv('DEMO_OUT'):
  shutil.copy(root/'lessons/lesson99.json',os.environ['DEMO_OUT'])
 with sync_playwright() as w:
  b=w.chromium.launch(executable_path=os.getenv('BROWSER_PATH'))
  for fx,free in [(True,False),(False,True),(False,False),(True,True)]:
   p=b.new_page(viewport={'width':1920,'height':1080})
   p.set_default_timeout(7000);p.context.set_offline(True)
   errors=[];p.on('pageerror',lambda ex:errors.append(str(ex)))
   p.goto(url);c=p.click;e=p.evaluate
   if not fx:c('#motion')
   if free:c('#method')
   def wait():p.wait_for_function('performance.now()>=lock')
   def check():
    wait()
    for f in ['clarity','lab','design']:
     issues=e((base/'validation'/(f+'.js')).read_text())
     assert not issues,(e('key()'),issues)
   def click(s='#next'):
    wait();c(s);check()
   check()
   click('.lab-tab:nth-child(2)');assert e('k===1&&all(".lab-tab")[2].disabled')
   click('.lab-tab:first-child');assert e('k===2')
   click('.lab-tab:last-child');assert e('k===3')
   click('#prev');assert e('k===2')
   if not free:click();click()
   click();assert e('i===1&&!k')
   for j in range(4):click('.lab-feedback button')
   assert e('k===4')
   assert e("new Set(all('.compare-option').map(b=>b.offsetWidth+getComputedStyle(b).backgroundColor)).size===1")
   click('.lab-feedback button');assert '재도전' in e('pg.innerText')
   if not free:
    click();assert e('k===5&&!Object.keys(log).length')
    click('#prev');assert '재도전' in e('pg.innerText')
   click('.lab-feedback button:last-child');assert '정답' in e('pg.innerText')
   click();assert e('k===6')
   click('.lab-feedback button');click();assert e('k===8')
   click('.lab-feedback button:last-child');click('.lab-feedback button');assert e('k===4&&labState().pick==null')
   click('#toc');click('.toclist button:nth-child(3)')
   click('.lab-tab:nth-child(2)');click('.lab-tab:last-child')
   assert e('all(".fork-leaf").length===2')
   click();assert e('i===3')
   click('.lab-region:last-child');assert '재도전' in e('pg.innerText')
   click('.lab-region:first-child');assert '정답' in e('pg.innerText')
   e('pg.style.opacity=".46"');assert e((base/'validation/clarity.js').read_text())
   e('pg.style.opacity="";pg.querySelector("img").style.filter="brightness(.5)"');assert e((base/'validation/clarity.js').read_text())
   e('pg.querySelector("img").style.filter=""')
   click();assert e('k===2')
   p.locator('.lab-region').last.focus();p.keyboard.press('Enter');check()
   assert e('pg.innerText.includes("정답")&&!Object.keys(log).length')
   assert not errors,errors
   print('PASS',fx,free,flush=True);p.close()
