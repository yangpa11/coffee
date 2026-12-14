import os
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv("BROWSER_PATH"))
 p=b.new_page(viewport=dict(width=1920,height=1080))
 p.goto((root/'review/lesson01.html').as_uri())
 p.click('#motion')
 for n in (4,24):
  p.evaluate('n=>jump(n-1)',n)
  def check(stage):
   p.evaluate('()=>Promise.all([...pg.querySelectorAll("img")].map(x=>x.decode()))')
   for test in ('design','activity'):
    issues=p.evaluate((root/f'validation/{test}.js').read_text())
    if issues:print(n,stage,issues)
   p.screenshot(path=str(root/f'{n}-{stage}.jpg'),quality=90)
  check('start')
  p.click('.options button');check('wrong')
  p.click('.options button:nth-child(2)');check('correct')
  p.click('.feedback button');check('reset')
  if n==4:
   p.click('.reveal');check('open')
   p.click('.reveal');check('close')
  assert p.evaluate('k===0&&answers[i]==null')
