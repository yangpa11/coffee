function image(id,root,cls=''){
 const a=el('img','',cls,root);a.dataset.asset=id;a.alt=media[id].alt;a.src=media[id].url
 return a
}
function mapView(p){
 const a=el('img','','scene')
 a.alt=data.atlasAlt||p.title;a.src=data.atlas
 const coords=q=>[(q.point[1]+24)*10,(76-q.point[2])*10]
 const [x,y]=coords(p)
 const z=k?2.1:1
 a.style.transform='translate('+(k?470-x*z:0)+'px,'+(k?485-y*z:0)+'px) scale('+z+')'
 if(k){
  seen.add(i)
  el('div','현재 · '+p.point[0],'current')
  const panel=el('div','','local')
  image(p.image,panel)
  el('h1',p.title,'',panel);el('p',p.text,'',panel);el('div',p.detail,'extra',panel)
  animate(panel,[{opacity:0},{opacity:1}],290,370)
  return
 }
 el('strong',data.atlasTitle||p.section,'maphead')
 pages.forEach((q,j)=>{
  if(!q.point)return
  const [u,v]=coords(q),[name,,,dx,dy]=q.point
  let line=el('div','','stem');Object.assign(line.style,{left:u+'px',top:v+'px',width:Math.hypot(dx,dy)+'px',transform:'rotate('+Math.atan2(dy,dx)+'rad)'})
  let dot=el('i','','dot');dot.style.left=u+'px';dot.style.top=v+'px'
  let b=button((i===j?'다음 · ':seen.has(j)?'방문 · ':'')+name,()=>i===j?jump(j,1):detour(j,1),pg,'pin'+(j===i?' target':''))
  b.style.left=u+dx+'px';b.style.top=v+dy+'px'
 })
 el('div','다음 목적지　'+p.point[0],'place')
}
const selections=new Map()
function render(p){
 pg.className=p.point&&k?'zoom':p.type
 if(p.point)return mapView(p)
 if(p.type==='map'||p.type==='zoom'){
  const a=image(p.image,pg,'scene'),[x,y,z]=p.focus||[50,50,1]
  const offset=t=>Math.min(0,Math.max(100*(1-z),50-t*z))
  a.style.transform='translate('+offset(x)+'%,'+offset(y)+'%) scale('+z+')'
  if(p.focus)seen.add(p.id)
  const first=pages.findIndex((q,j)=>j>i&&q.type==='zoom'&&q.image===p.image)
  if(!p.focus)pages.forEach((q,j)=>{
   if(q.type!=='zoom'||q.image!==p.image)return
   const b=button((j===first?'다음 · ':seen.has(q.id)?'방문 · ':'')+q.title,()=>j===first?jump(j):detour(j),pg,'pin'+(j===first?' target':''))
   b.style.left=q.focus[0]+'%';b.style.top=q.focus[1]+'%'
  })
  el('div',p.focus?'현재 · '+p.title+'　'+p.text:p.title,'place')
  return
 }
 if(data.template!=='coffee-v3')return classic(p)
 if(p.image){
  const art=el('div','','picture');image(p.image,art)
  const block=el('div','','words')
  el('div',p.coverLabel||p.section,'label',block)
  el('h1',p.title,'',block)
  el('p',p.text,'',block)
  if(p.detail)el('div',p.detail,'extra',block)
  if(p.url){
   const a=el('a','유튜브에서 영상 보기 ↗','action',block);a.href=p.url;a.target='_blank';a.rel='noopener noreferrer'
   if(p.videoGuide)el('div',p.videoGuide,'small',block)
  }
  if(p.trail)el('div',p.trail,'trail',block)
  if(p.type==='summary')button('문제은행 · 오답 복습',shelf,block)
  return
 }
 el('div',p.section,'label')
 el('h1',p.title)
 if(p.cases)return classify(p)
 if(p.group||p.type==='cards'){
  if(p.type==='cards')el('p',(p.prompt?p.prompt+' ':'')+'여러 개를 골라도 좋아요.','small')
  if(!selections.has(i))selections.set(i,new Set())
  const picks=selections.get(i)
  const row=el('div','','tiles')
  row.dataset.palette=p.images.length===4?(p.cardPalette||'B'):'single'
  p.images.forEach((id,j)=>{
   const b=el(p.group?'div':'button','','tile',row)
   image(id,b);el('strong',(p.type==='cards'&&picks.has(j)?'✓ ':'')+p.options[j],'',b)
   if(p.group)el('p',p.captions[j],'',b)
   else {b.setAttribute('aria-pressed',picks.has(j));b.onclick=()=>{picks.has(j)?picks.delete(j):picks.add(j);paint()}}
  })
  if(p.type==='cards'&&p.prompt)el('div',picks.size?'선택한 보기 '+picks.size+'개':'','count')
  if(p.reveal)button(k?p.reveal+'　↶':'공통점 확인',()=>jump(i,k?0:1),pg,'reveal')
  return
 }
 if(p.type==='quiz'){
  if(p.images)pg.classList.add('visual')
  const controls=quiz(p)
  if(p.revealButton)button(k?'정답 닫기':'정답 확인',()=>{if(!k){exposed.add(i);(log[p.id]??={miss:0,tries:0,practice:0}).shown=true;save()}jump(i,k?0:1)},controls,'reveal')
 }
 if(p.type==='steps'){
  if(!p.order)return steps(p)
  const pos=Math.max(k,done[i]||0),row=el('div','','slots')
  p.options.forEach((s,j)=>el('div',j<pos?s:String(j+1),j<pos?'filled':'',row))
  const buttons=el('div','','sequence'),feedback=el('div','','feedback')
  const label=el('span',k?'시범　'+pos+' / '+p.options.length:pos===p.options.length?'순서를 모두 맞혔어요!':'','',feedback)
  for(const j of p.order){
   const b=button(p.options[j],()=>{
    if(j!==pos){label.textContent='다시 생각해 봐요. '+(p.hints?.[pos]||'');return}
    done[i]=pos+1;paint()
   },buttons,j<pos?'yes':'action')
   b.disabled=j<pos||!!k
  }
  button('다시 하기',()=>{done[i]=0;jump(i)},feedback)
 }
 if(p.type==='process')processView(p)
}
function processView(p){
 const row=el('div','','film')
 p.images.forEach((id,j)=>{
  const b=button('',()=>{if(j!==k&&performance.now()>=lock){if(j>k+1)detour(i,j);else jump(i,j)}},row,'frame')
  b.disabled=guided&&j>k
  b.setAttribute('aria-current',String(j===k))
  if(j<=k)image(id,b,'sample')
  el('span',(j+1)+'　'+p.options[j],'',b)
 })
 el('p',p.details?.[k]||'','detail')
}

function classic(p){
 if(['cover','summary','info'].includes(p.type)){
  if(p.image)image(p.image,pg,'hero')
  const block=el('div','','copy')
  el('div',data.title,'label',block);el('h1',p.title,'',block);el('p',p.text,'',block)
  if(p.type==='summary')button('오답 기록',shelf,block)
  if(p.url){const a=el('a','유튜브에서 영상 보기 ↗','action',block);a.href=p.url;a.target='_blank';a.rel='noopener noreferrer'}
  return
 }
 el('div',({process:'과정 살펴보기',quiz:'필기 연습',cards:'사진 비교',steps:'순서 익히기'})[p.type],'label')
 el('h1',p.title)
 if(p.type==='process')processView(p)
 if(p.type==='quiz')quiz(p)
 if(p.type==='steps')steps(p)
 if(p.type==='cards'){
  const row=el('div','','cardsRow')
  p.images.forEach((id,j)=>{
   const b=button('',()=>{chosen[i]=j;paint()},row,'card')
   image(id,b);el('span',(chosen[i]===j?'✓ ':'')+p.options[j],'',b)
   b.setAttribute('aria-pressed',chosen[i]===j)
  })
 }
}
 
const casePicks=[]
function classify(p){
 const n=Math.floor(k/2),demo=k%2===1,[text,correct,why]=p.cases[n]
 const picked=casePicks[n], ok=picked===correct
 pg.classList.add('cases')
 const question=el('div','','situation')
 el('b',(demo?'시범　':'')+(n+1)+' / '+p.cases.length,'',question)
 el('span',text,'',question)
 const opts=el('div','','categories')
 p.options.forEach((word,j)=>{
  const yes=(demo||ok)&&correct===j,no=!demo&&!ok&&j===picked
  const b=button(word,()=>{casePicks[n]=j;paint()},opts,yes?'yes':no?'no':'action')
  b.disabled=demo
  el('span',yes?'✓ 정답':no?'다시 생각해요':'','mark',b)
 })
 const row=el('div','','feedback')
 row.setAttribute('aria-live','polite')
 el('span',demo||ok?why+(!demo&&casePicks.filter((v,j)=>v===p.cases[j][1]).length===p.cases.length?' 네 사례를 모두 맞혔어요.':''):picked!=null?'문장 속 단서를 다시 찾아보세요.':'','',row)
 button('다시 하기',()=>{casePicks.length=0;jump(i)},row)
 if(demo)button('직접 풀기',()=>jump(i,n*2),row)
 else button('다음 사례',()=>jump(i,k+2),row).disabled=!ok||n===p.cases.length-1
}
