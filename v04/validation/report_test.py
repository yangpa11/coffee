from pathlib import Path
import os
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('BROWSER_PATH'))
 p=b.new_page(offline=True)
 errors=[]
 p.on('pageerror',lambda x:errors.append(str(x)))
 p.goto((root/'out/review/Coffee_Engine_P4_Report.html').as_uri())
 for w,h in [(1280,950),(390,844),(360,740)]:
  p.set_viewport_size(dict(width=w,height=h))
  for cpu in [1,4]:
   p.click('button[data-n="%s"]'%cpu)
   p.wait_for_selector('#cpu'+str(cpu)+':visible')
   assert p.locator('.bench:visible table tbody tr').count()==7
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),w
   if w==1280 and cpu==1:
    p.evaluate('window.scrollTo(0,0)')
    p.screenshot(path='report4.png',full_page=True)
   p.locator('details').first.locator('summary').click()
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),w
  print('PASS report width',w)
 assert not errors,errors
 b.close()
