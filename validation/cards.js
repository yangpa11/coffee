()=>{
 const issues=[],cfg=current(),rect=e=>e.getBoundingClientRect(),style=e=>getComputedStyle(e)
 const issue=(rule,text,level='오류')=>issues.push({level,rule,text})
 const lists=[...pg.querySelectorAll('.tiles,.options,.cardsRow,.categories,.slots,.sequence')]
 const geometry=[]
 const scale=rect(document.querySelector('#book')).width/1920
 const pos=e=>{const r=rect(e);return [r.x,r.y,r.width,r.height].map(x=>Math.round(x/scale))}
 const colors={cream:'rgb(248, 240, 227)',A:'rgb(237, 223, 201)',B:'rgb(228, 233, 216)'}
 for(const list of lists){
  const cards=[...list.children],n=cards.length,kind=list.className
  if(n<2)continue
  const tile=list.matches('.tiles'),quiz=list.matches('.options,.categories')
  const code=tile&&n===4?cfg.cardPalette||'B':'single'
  const active=e=>e.matches('.yes,.no,.filled,[aria-pressed=true]')
  const normal=cards.filter(e=>!active(e))
  const common=values=>{
   const counts=new Map()
   for(const v of values)counts.set(v,(counts.get(v)||0)+1)
   return [...counts].sort((a,b)=>b[1]-a[1])[0]?.[0]
  }
  const background=common(normal.map(e=>style(e).backgroundColor))
  const name=({tiles:'카드',options:'객관식 보기',cardsRow:'선택 카드',categories:'분류',slots:'순서 칸',sequence:'단계'})[kind]||kind
  const refs=new Map()
  cards.forEach((e,j)=>{
   const label=name+' '+(j+1)+'번',css=style(e),r=rect(e)
   geometry.push(...pos(e))
   if(!active(e)){
    const target=tile?(j<2||code==='single'?colors.cream:colors[code]):background
    if(css.backgroundColor!==target||css.backgroundImage!=='none')issue(quiz?404:tile&&n===4?402:401,label+' 배경 '+css.backgroundColor+' → '+target)
   }
   if(e.scrollWidth>e.clientWidth+2||e.scrollHeight>e.clientHeight+2)issue(407,label+' 내용 잘림')
   for(const sel of ['self','img','strong:not(.markQ)','p','.caption','.caption b','.numQ','.optionText']){
    const a=sel==='self'?e:e.querySelector(sel)
    if(!a)continue
    const x=style(a),b=rect(a)
    const role=({self:'바탕',img:'사진','strong:not(.markQ)':'제목',p:'설명','.caption':'보기 문구','.caption b':'번호','.numQ':'번호','.optionText':'보기 문구'})[sel]
    const base=refs.get(sel)||{}
    if(!base.color)base.color=common(normal.map(el=>sel==='self'?el:el.querySelector(sel)).filter(Boolean).map(node=>style(node).color))
    if(!active(e)&&sel!=='img'){
     if(base.color&&base.color!==x.color)issue(405,label+' '+role+' 글자색 불일치')

    }
    const sig=[x.fontSize,x.fontWeight,x.textAlign,x.paddingTop,x.paddingRight,x.paddingBottom,x.paddingLeft].join('/')
    if(base.sig&&base.sig!==sig)issue(405,label+' '+role+' 글꼴 크기·정렬·여백 불일치')
    base.sig=sig
    if(sel==='self'||sel==='img'||tile&&(sel==='strong:not(.markQ)'||sel==='p')||sel==='.numQ'||sel==='.caption b'){
     const q=tile&&(sel.startsWith('strong')||sel==='p')?[b.x+b.width/2-r.x,b.y-r.y]:sel==='self'?[b.width,b.height]:[(b.x-r.x),(b.y-r.y),b.width,...(sel==='img'?[b.height]:[])]
     if(base.q&&q.some((v,h)=>Math.abs(v-base.q[h])>2*scale))issue(406,label+' '+role+' 위치·크기 불일치')
     base.q=q
    }
    refs.set(sel,base)
   }
   for(const p of cards.slice(0,j)){
    const b=rect(p)
    if(Math.min(r.bottom,b.bottom)>Math.max(r.top,b.top)+scale&&Math.min(r.right,b.right)>Math.max(r.left,b.left)+scale)issue(407,label+' 카드 겹침')
   }
  })
  const rows=[],cols=[]
  for(const a of cards.map(rect)){
   for(const [lines,key] of [[rows,'top'],[cols,'left']]){
    let line=lines.find(t=>Math.abs(t[0][key]-a[key])<=2*scale)
    if(!line)lines.push(line=[])
    line.push(a)
   }
  }
  for(const [lines,start,end] of [[rows,'left','right'],[cols,'top','bottom']]){
   const gaps=lines.flatMap(l=>l.slice(1).map((r,i)=>r[start]-l[i][end]))
   if(gaps.length&&Math.max(...gaps)-Math.min(...gaps)>2*scale)issue(406,kind+' 간격 불일치')
   if(lines.length>1&&lines.every(l=>l.length===1)&&n>1&&new Set(cards.map(a=>Math.round(rect(a)[start]/scale))).size>1)issue(406,kind+' 기준선 불일치')
  }
 }
 const group=cfg.series
 if(group){
  const data=[...pg.querySelectorAll('h1,.words p,.picture,.tile img')].flatMap(pos).concat(geometry)
  const saved=(window.layoutRuns??={})[group]??={data,color:cfg.cardPalette}
  if(saved.color!==cfg.cardPalette)issue(405,'연속 화면 배색 변경')
  if(saved.data.length!==data.length||saved.data.some((v,j)=>Math.abs(v-data[j])>2))issue(408,'연속 화면 위치·크기 확인','경고')
 }
 return issues
}
