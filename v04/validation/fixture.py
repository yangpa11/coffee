"""P2-01. This temporary 7-screen fixture is not an authored seventh lesson."""
import os,sys,json,tempfile,shutil,copy
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root/'tools'))
from build import build
with tempfile.TemporaryDirectory() as tmp, sync_playwright() as pw:
 tmp=Path(tmp)
 d=json.loads((root/'examples/lessons/preview.json').read_text(encoding='utf8'))
 shutil.copytree(root/'examples/assets',tmp/'assets')
 (tmp/'lessons').mkdir()
 cover=d['pages'][0];room=d['pages'][1]
 d['id']='fixture07';d['title']='진행 시험'
 d['pages']=[dict(copy.deepcopy(cover),id='fixture'+str(n)) for n in range(1,7)]
 room.update(id='farm',title='농장 위치를 찾아요',frames=room['frames'][:3],notes=room['notes'][:3])
 room['frames'][1].update(name='농장',text='브라질 안의 농장을 가정한 시험 지점입니다.')
 d['pages'].append(room)
 (tmp/'lessons/fixture07.json').write_text(json.dumps(d,ensure_ascii=False),encoding='utf8')
 page=build('fixture07',True,tmp,tmp/'out')/'fixture07.html'
 raw=page.read_text(encoding='utf8')
 assert not any(x in raw for x in ('editorApp','labApp','function renderStage','function moveObjects','registerEffect('))
 b=pw.chromium.launch(executable_path=os.getenv('BROWSER_PATH'))
 for motion in ('reduce','no-preference'):
  p=b.new_page(viewport={'width':1920,'height':1080},offline=True,reduced_motion=motion)
  p.goto(page.as_uri());p.click('#toc');p.click('.toclist button:nth-child(6)')
  for action,expected in zip([None,'PageDown','PageDown','PageUp','PageUp'],['fixture6-0','farm-0','farm-1','farm-0','fixture6-0']):
   if action:p.keyboard.press(action)
   p.wait_for_function('performance.now()>=lock')
   if expected=='farm-0':p.wait_for_timeout(1050)
   assert p.evaluate("key()")==expected
   if expected=='farm-1':assert p.inner_text('.lab-name')=='농장'
  print('PASS',motion,'6 → 전체 → 농장 → 전체 → 6')
  p.close()
 b.close()
