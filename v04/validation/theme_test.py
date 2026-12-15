"""P3-04. Check computed styles in Chromium and prove the checker catches bad cards."""
import os,json
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('BROWSER_PATH'))
 p=b.new_page(viewport={'width':1920,'height':1080},offline=True,reduced_motion='reduce')
 p.goto((root/'out/review/workshop.html').as_uri())
 p.wait_for_selector('#ready.ok')
 p.evaluate("""()=>{
 window.layoutIssues=()=>{
  const problems=[],style=x=>getComputedStyle(x),box=x=>x.getBoundingClientRect()
  const cards=all('.w-card'),g=one('.w-grid')
  for(const x of all('h1,.w-area,.w-controller,.w-output,.w-ticks,.w-tick,.w-foot,.w-card,.w-choice,.w-tr,.w-grid,.w-button,.w-flag')){
   const r=box(x)
   if(r.left<0||r.right>1921||r.bottom>1081||r.top<0||x.scrollWidth>x.clientWidth+3||x.scrollHeight>x.clientHeight+3)problems.push(['407',x.className||x.tagName,'overflow',x.scrollWidth-x.clientWidth,x.scrollHeight-x.clientHeight])
  }
  if(!g)return problems
  const palette=current().palette||'S'
  const gap=parseFloat(style(g).columnGap)
  cards.forEach((c,n)=>{
   const color=style(c).backgroundColor
   const expect=n>=2&&palette==='A'?'rgb(237, 223, 201)':n>=2&&palette==='B'?'rgb(228, 233, 216)':'rgb(248, 240, 227)'
   if(color!==expect)problems.push(['402',n+1,color,expect])
   const title=c.querySelector('strong'),ref=cards[0].querySelector('strong')
   if(['color','fontSize','fontWeight','textAlign'].some(k=>style(title)[k]!==style(ref)[k]))problems.push(['405',n+1])
   const a=box(c),c0=box(cards[0])
   if(Math.abs(a.width-c0.width)>1||Math.abs(a.height-c0.height)>1||Math.abs((box(title).top-a.top)-(box(ref).top-c0.top))>1)problems.push(['406',n+1,'size or alignment'])
   if(n&&Math.abs(a.y-box(cards[n-1]).y)<1&&Math.abs(a.left-box(cards[n-1]).right-gap)>1)problems.push(['406',n+1,'gap'])
  })
  return problems
 }
 }""")
 for theme in ('coffee','reading'):
  p.evaluate('t=>setTheme(t)',json.loads((root/'themes'/(theme+'.json')).read_text()))
  errors=[]
  for j in range(9,25):
   p.evaluate('j=>goToPage(j)',j)
   for t in range(4):
    p.wait_for_function('[...pg.querySelectorAll("img")].every(a=>a.complete&&a.naturalWidth>0)')
    r=p.evaluate('[key(),layoutIssues()]')
    if r[1]:errors.append(r)
    if not p.evaluate('target()?.[0]===i'):break
    p.evaluate('lock=0;forward()')
  print(theme,errors,flush=True)
  assert not errors
 for pos,mutation,code in [(21,"c.style.background='#EDDFC9'",'402'),(22,"c.style.background='#E4E9D8'",'402'),(23,"c.style.background='#43291c'",'402'),(24,"c.querySelector('strong').style.color='red'",'405'),(23,"c.style.transform='translateX(19px)'",'406'),(17,"c.style.background='#EDDFC9'",'402')]:
  p.evaluate('j=>goToPage(j)',pos)
  r=p.evaluate("()=>{const c=all('.w-card')[2];"+mutation+";return layoutIssues()}")
  assert any(x[0]==code for x in r),r
  print('REJECT',pos+1,mutation,code)
 for n in [16,17]:
  p.evaluate('j=>goToPage(j)',n)
  assert p.evaluate("""()=>{
    const rects=()=>JSON.stringify(all('.w-card,.w-card strong,.w-actions button').map(c=>c.getBoundingClientRect()))
    const old=rects()
    for(let i=0;i<4;i++){all('.w-card')[i].click();if(old!==rects()||layoutIssues().length)return false}
    one('.w-actions button').click()
    return old===rects()&&!one('.w-flag')&&!layoutIssues().length
   }""")
 print('PASS choice geometry and reset')
 b.close()
