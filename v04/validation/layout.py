"""Check bounds, title wrapping, parallel tiles and navigation at every preview stop."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os
root=Path(__file__).resolve().parents[1]
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv('BROWSER_PATH'))
 p=b.new_page(viewport={'width':1920,'height':1080},reduced_motion='reduce',offline=True)
 p.goto((root/'out/review/preview.html').as_uri())
 p.wait_for_selector('#ready.ok')
 result=p.evaluate("""()=>{
 const issues=[],rect=x=>x.getBoundingClientRect(),book=rect($('book'))
 const report=(el,r)=>issues.push([key(),el.dataset.node||el.className||el.id||el.tagName,r])
 let count=0
 for(let j=0;j<pages.length;j++){
  const frames=pages[j].scene||pages[j].frames||[{}]
  for(let t=0;t<frames.length;t++){
   jump(j,t,false,null);count++
   const buttons=[...document.querySelectorAll('header button,header a,header output')].filter(x=>x.offsetWidth)
   const tiles=all('.tile')
   for(const el of [...buttons,...all('h1,.object,.lab-part,.p2-row,.p2-tab,.lab-tab,.lab-copy,.lab-strip')]){
    const r=rect(el)
    if(r.top<book.top-2||r.bottom>book.bottom+2||r.left<book.left-2||r.right>book.right+2)report(el,'bounds')
    if(el.scrollHeight-el.clientHeight>3||el.scrollWidth-el.clientWidth>3)report(el,'overflow')
   }
   for(const a of [buttons,tiles,all('.p2-tab'),all('.lab-tab')])
    a.forEach((el,i)=>a.slice(0,i).forEach(s=>{
     const r=rect(s),z=rect(el)
     if(Math.min(r.bottom,z.bottom)-Math.max(r.top,z.top)>1&&Math.min(r.right,z.right)-Math.max(r.left,z.left)>1)report(el,'overlap')
    }))
   if(tiles.length>1){
    const features=tiles.map(el=>{
     const s=getComputedStyle(el),h=getComputedStyle(el.querySelector('strong'))
     return [s.backgroundColor,s.padding,s.width,s.height,rect(el).y,h.color,h.fontSize,h.fontWeight,rect(el.querySelector('strong')).y].join('|')
    })
    if(new Set(features).size>1)report(tiles[0],'parallel style')
   }
   for(const el of all('h1,.p2-row p,.object span,.object strong,.lab-copy p')){
    const range=new Range();range.selectNodeContents(el)
    const lines=[]
    for(const r of range.getClientRects()){
     if(r.width<1)continue
     const line=lines.find(l=>Math.abs(l[0]-r.top)<4)
     if(line){line[1]=Math.min(line[1],r.left);line[2]=Math.max(line[2],r.right)}
     else lines.push([r.top,r.left,r.right])
    }
    if(lines.length===2&&lines[0][2]-lines[0][1]>=lines[1][2]-lines[1][1])report(el,'line order')
   }
  }
 }
 return [count,issues]
}""")
 print(result,flush=True)
 assert result==[39,[]]
 b.close()
