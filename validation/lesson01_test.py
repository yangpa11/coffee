from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=__import__('os').getenv('BROWSER_PATH'))
 p=b.new_page(viewport={'width':1440,'height':900});errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto((Path(__file__).resolve().parents[1]/'review/lesson01.html').as_uri());p.set_default_timeout(3000)
 c=p.click;e=p.evaluate;key=p.keyboard.press
 c('#motion')
 def goto(n):
  c('#toc');c('.toclist button:nth-child(%d)'%n);p.wait_for_timeout(130);assert e('i')==n-1
 goto(3);c('.tile');c('.tile:nth-child(3)');assert e('selections.get(i).size')==2
 for n in (4,24,25,27,28):
  goto(n)
  def rects():return e('Array.from(document.querySelectorAll(".options button"),a=>[a.offsetLeft,a.offsetTop,a.offsetWidth,a.offsetHeight])')
  r=rects();c('.options button');assert e('log[current().id].miss')==1
  assert r==rects()
  c('#method');c('#method')
  c('#next');p.wait_for_timeout(130);c('#next');assert e('k===2&&answers[i]===0')
  c('.feedback button');c('.options button:nth-child(%s)'%(e('current().answer')+1))
  assert e('log[current().id].practice===1&&!log[current().id].first')
  assert r==rects()
 goto(26);c('.sequence button:first-child');assert e('!done[i]');c('.sequence button:nth-child(2)');c('#next');assert e('k===2&&done[i]===1')
 c('.feedback button')
 for j in [2,4,1,3]:c('.sequence button:nth-child(%s)'%j)
 assert e('done[i]===4')
 goto(12);c('#method');c('.pin:not(.target)');c('#method');assert e('resume[0]===11');c('#resume');assert e('i===11&&!k')
 goto(19);assert 'j9ALAaOmLIs' in p.locator('#page a').get_attribute('href')
 goto(30);c('#page button');assert e('dialog.open&&inside.querySelectorAll("button").length===6');c(".review");c(".toclist button");c(".toclist:nth-of-type(2) button:nth-child(4)");c(".review");assert e("inside.innerText.includes('2 / 2')");c(".review");c(".review:nth-of-type(2)");assert e("i===3")
 c('#full');p.wait_for_function('!!document.fullscreenElement');c('#full')
 assert not errors,errors;print('OK',errors)
