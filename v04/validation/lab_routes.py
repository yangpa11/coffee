"""Exercise both visible frames with the lab controls, using independent expected routes."""
import os,json
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
expected=json.loads((root/'validation/workshop_routes.json').read_text())
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('BROWSER_PATH'))
 p=b.new_page(viewport={'width':1920,'height':1080},offline=True,reduced_motion='no-preference')
 errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 p.set_default_timeout(14000)
 p.goto((root/'out/review/Coffee_Engine_P4.html').as_uri())
 p.wait_for_function('loaded')
 p.click('#dual')
 p.wait_for_function('loaded&&players[1]!=null')
 p.select_option('#speed','2')
 for mode in ['guided','free']:
  p.evaluate('choose(0)')
  if mode=='free':p.evaluate("drive('method')")
  # The mini course stops at the question bank. The final five layout fixtures follow separately.
  for j,stop in enumerate(expected[mode]):
   if stop=='card2S-0':p.evaluate('choose(20)')
   elif j:p.click('#next')
   p.wait_for_function("players.every(x=>!x.state().busy)")
   state=p.evaluate('players.map(a=>a.state().id)')
   assert state==[stop,stop] and p.evaluate('linked'),(stop,state,errors)
   if stop=='bank-0':assert p.is_disabled('#next')
   if stop=='start-0':
    p.keyboard.press('n')
    for id in ['#a','#b']:
     frame=p.locator(id).element_handle().content_frame()
     assert '4차 시연' in frame.locator('#inside').inner_text()
    p.keyboard.press('Escape')
   if stop=='card5S-0':assert p.is_disabled('#next')
  print('PASS',mode,len(expected[mode]),'A and B',flush=True)
 assert not errors,errors
 b.close()
