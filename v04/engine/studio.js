// Optional lesson activities. Teacher demonstrations never modify a learner's picks.
const studioAnswers=new Map()
function studioState(){
 const id=key()
 if(!studioAnswers.has(id))studioAnswers.set(id,{picks:[],checked:false})
 return studioAnswers.get(id)
}
function studioRight(q,s){return s.checked&&q.answer.length===s.picks.length&&q.answer.every(x=>s.picks.includes(x))}
function studioTarget(p){
 if(p.studio==='tickets'){
  const n=Math.floor(k/2)
  if(guided&&k%2===0&&!studioRight(p.tasks[n],studioState()))return k+1
  return n+1<p.tasks.length?2*n+2:null
 }
 if(guided&&p.studio==='reveal'&&!k)return 1
 if(guided&&['stack','tree'].includes(p.studio)&&k+1<p.path.length)return k+1
 return null
}
function studioNext(p){
 if(resume&&resume[0]===i){restore();return true}
 const next=studioTarget(p)
 if(next==null)return false
 jump(i,next);return true
}
function studioGo(step){
 if(performance.now()<lock||step===k)return
 if(guided&&step!==k+1)return detour(i,step)
 jump(i,step)
}
function studioView(p){
 pg.className='studio st-'+p.studio
 el('div',p.section,'label')
 el('h1',p.title)
 const row=el('div','','st-main')
 if(p.studio==='tickets')return studioTickets(p,row)
 if(p.studio==='poll'||p.studio==='reveal'){
  const panel=el('div','','st-panel',row),s=studioState()
  el('strong',p.text,'',panel)
  if(p.studio==='poll'){
   const list=el('div','','st-list',panel)
   p.options.forEach((name,j)=>{
    const active=s.picks.includes(j)
    const b=button((active?'✓　':'')+name,()=>{
     s.picks=active?s.picks.filter(x=>x!==j):s.picks.concat(j);paint()
    },list,'st-opt')
    b.setAttribute('aria-pressed',active)
   })
   const line=el('div','','st-controls',panel)
   el('span',s.picks.length?'선택한 이름　'+s.picks.length+'개':p.detail,'',line)
   button('다시 고르기',()=>{s.picks=[];paint()},line)
  }else{
   if(k)el('p',p.detail,'',panel)
   button(k?'뜻 닫기':'이름의 뜻 보기',()=>jump(i,1-k),panel)
  }
  image(p.image,row)
  return
 }
 if(p.studio==='tree'){
  const grid=el('div','','st-branches',row)
  grid.dataset.branch=p.branch
  const links=document.createElement('div');links.className='st-links'
  links.setAttribute('aria-hidden','true')
  p.items.forEach((a,j)=>{
   const b=button('',()=>studioGo(j),grid,'st-node')
   b.setAttribute('aria-current',j===k)
   if(j<=k){image(p.images[j],b);el('strong',a.title,'',b)}
   el('span',j<=k?a.detail:a.action,'',b)
  })
  grid.append(links)
  animate(grid.children[k],[{opacity:.5,transform:'translateY(14px)'},{opacity:1,transform:'none'}],300)
  const bar=el('div','','st-controls')
  el('span',p.text,'',bar);button('문제은행 · 오답 복습',shelf,bar)
  return
 }
 const pair=p.studio==='pair',idx=p.path[k]
 function vessel(j){
  const a=p.items[j],card=el('div','','st-vessel',row)
  const scene=el('div','','st-scene',card)
  if(p.photo)image(p.images[j],scene)
  else{
   const cup=el('div','','st-glass',scene)
   cup.setAttribute('role','img');cup.setAttribute('aria-label',a.detail)
   const prev=p.items[p.path[k-1]]
   a.layers.forEach(([h,color],n)=>{
    const fill=el('div','','st-fill',cup)
    Object.assign(fill.style,{height:h+'%',backgroundColor:color})
    const from=prev?.layers[n]
    if(!pair)animate(fill,[{height:(from?.[0]||0)+'%',backgroundColor:from?.[1]||color},{height:h+'%',backgroundColor:color}],320)
   })
  }
  const words=el('div','','',card)
  el('strong',a.title,'',words);el('p',a.detail,'',words)
 }
 if(pair){vessel(0);vessel(1)}
 else{
  vessel(idx)
  const panel=el('div','','st-tools',row)
  p.items.forEach((a,j)=>{
   const b=button('',()=>studioGo(p.path.indexOf(j)),panel,'st-opt')
   b.setAttribute('aria-pressed',idx===j)
   el('b',String(j+1),'',b);el('span',a.action,'',b)
   if(j===idx)el('small','✓ 선택','',b)
  })
 }
 el('div',p.text,'st-hint')
}
function studioTickets(p,row){
 const n=Math.floor(k/2),demo=k%2===1,q=p.tasks[n],s=studioState()
 const picks=demo?q.answer:s.picks,ok=demo||studioRight(q,s),multi=q.answer.length>1
 const slip=el('div','','st-slip',row)
 el('b',(demo?'시범　':'')+p.badge+'　'+(n+1)+' / '+p.tasks.length,'',slip)
 el('strong',q.text,'',slip)
 if(q.compare&&ok){
  const compare=el('div','','st-compare',slip)
  p.images.forEach((id,j)=>{
   const figure=el('figure','','',compare)
   image(id,figure);el('figcaption',q.compare[j],'',figure)
  })
 }else if(q.result&&ok)image(q.result,slip)
 else if(p.image)image(p.image,slip)
 const list=el('div','','st-list',row)
 if(q.photos)list.classList.add('st-pics')
 q.choices.forEach((o,j)=>{
  const selected=picks.includes(j)
  const b=button('',()=>{
   if(multi&&!selected&&s.picks.length>=q.answer.length)return
   s.picks=multi?(selected?picks.filter(x=>x!==j):picks.concat(j)):[j]
   s.checked=!multi;paint()
  },list,'st-opt')
  b.disabled=demo;b.setAttribute('aria-pressed',selected)
  if(q.photos)image(q.photos[j],b)
  el('span',(j+1)+'　'+o,'',b)
  if(selected)el('small',ok?'✓ 정답':s.checked?'재도전':'✓ 선택','',b)
  if(selected&&s.checked&&!ok)b.classList.add('st-wrong')
 })
 const bar=el('div','','st-controls')
 bar.setAttribute('aria-live','polite')
 el('span',ok?q.reason:s.checked?q.hint:multi?picks.length+' / '+q.answer.length+'개 선택':'','',bar)
 if(demo)button('직접 풀기',()=>jump(i,k-1),bar)
 else{
  button('다시 풀기',()=>{studioAnswers.delete(key());paint()},bar)
  if(multi&&!ok)button('선택 확인',()=>{s.checked=true;paint()},bar).disabled=picks.length!==q.answer.length
  else if(ok&&n>0&&n===p.tasks.length-1)button(p.restart||'처음부터',()=>{
   p.tasks.forEach((_,v)=>studioAnswers.delete(p.id+'-'+2*v));jump(i)
  },bar)
  else if(n+1<p.tasks.length)button(q.advance||p.advance||'다음 주문',()=>jump(i,k+2),bar).disabled=!ok
 }
}
function studioShelf(){
 const main=pages.filter(q=>q.retry),exam=data.assessment
 const id=q=>'test:'+q.id
 function run(items,j=0,score=0){
  if(j===items.length)return show('연습 결과',()=>{
   el('h3',items.length+'문항 중 '+score+'문항 정답','',inside)
   button('문제은행으로',studioShelf,inside,'review')
  })
  const q=items[j]
  show('필기 연습　'+(j+1)+' / '+items.length,()=>{
   el('h3',q.title,'',inside)
   const list=el('div','','toclist',inside)
   q.options.forEach((_,m)=>{
    const v=(m+2)%q.options.length
    button((m+1)+'　'+q.options[v],()=>{
     const ok=v===q.answer
     const r=log[id(q)]??={tries:0,miss:0}
     r.tries++;if(!ok)r.miss++;r.last=ok;save()
     for(const b of list.children)b.disabled=true
     list.children[m].className='on'
     el('p',(ok?'정답이에요. ':'정답은 '+q.options[q.answer]+'예요. ')+q.reason,'',inside)
     button(j+1===items.length?'결과 보기':'다음 문제',()=>run(items,j+1,score+Number(ok)),inside,'review')
    },list,'')
   })
  })
 }
 show('문제은행 · 오답 기록',()=>{
  el('p','첫 응답 정답 '+main.filter(q=>log[q.id]?.first).length+' / '+main.length,'',inside)
  button('미니 모의고사 '+exam.length+'문항',()=>run(exam),inside,'review')
  button('필기 재도전 · 제출 후 채점',practice,inside,'review')
  el('h3','오답노트','',inside)
  const bad=exam.filter(q=>log[id(q)]?.miss||log[q.origin]?.miss)
  if(!bad.length)el('p','틀린 문제가 생기면 여기에 모여요.','',inside)
  for(const q of bad)button((log[id(q)]?.last?'다시 맞힘　':'다시 풀기　')+q.title,()=>run([q]),inside,'review')
  el('h3','필기 문항','',inside)
  main.forEach(q=>button(q.title,()=>{const j=pages.indexOf(q);delete answers[j];jump(j)},inside,'review'))
 })
}
