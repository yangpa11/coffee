widgets.exam=(p,s,a,msg,btn,demo)=>{
 const grid=grid3(a,2,'Q')
 p.options.forEach((name,j)=>{
  const b=button('',()=>{
   const ok=j===p.answer
   mark(p,ok)
   refresh(p,{pick:j,correct:ok,feedback:(entry(p).shown?'공개 후 연습　':(s.help||entry(p).hinted)?'힌트 후　':'')+(ok?'✓ 정답　'+p.reason:'↻ 재도전　'+p.hint)})
  },grid,'w-card')
  el('small',String(j+1),'',b);el('strong',name,'',b);b.disabled=demo
  if((demo?p.answer:s.pick)===j)flag(b,j===p.answer?'✓ 정답':'↻ 재도전',j===p.answer)
 })
 if(demo)msg.textContent=k===2?p.reason:''
 else btn('힌트',()=>{entry(p).hinted=true;persist(p);refresh(p,{help:true,feedback:p.hint})}).disabled=!!s.correct
}
let submission=null
function startPractice(list=questions){
 const picked={}
 function open(){
  show('필기 연습　·　제출 후 채점',()=>{
   for(const q of list){
    el('h3',q.retry,'',inside)
    const row=el('div','','toclist',inside)
    for(let j=0;j<q.options.length;j++){
     const v=(j+1)%q.options.length
     const b=button((j+1)+'　'+q.options[v],()=>{picked[q.id]=v;open()},row,picked[q.id]===v?'on':'')
     b.setAttribute('aria-pressed',picked[q.id]===v)
    }
   }
   button('제출 후 채점',()=>{
    const results=list.map(q=>{
     const r=entry(q),right=picked[q.id]===q.answer
     r.mock=(r.mock||0)+1;r.lastMock=right
     if(!right)r.mockMiss=true
     r.shown=true;persist(q)
     return {q,right}
    })
    submission=results.filter(x=>x.right).length+' / '+list.length
    if(current().widget==='bank')paint()
    show('연습 결과　'+submission,()=>{
     for(const {q,right} of results){
      el('h3',(right?'✓ 정답　':'다시 보기　')+q.term,'',inside)
      el('p','내 선택　'+q.options[picked[q.id]]+'　·　'+q.reason,'',inside)
     }
     button('기록 보기',()=>{dialog.close();if(current().widget!=='bank')goToPage(pages.findIndex(q=>q.widget==='bank'));else paint()},inside,'review')
    })
   },inside,'review').disabled=list.some(q=>picked[q.id]==null)
  })
 }
 open()
}
widgets.bank=(p,s,a,msg,btn)=>{
 const table=el('div','','w-table',a)
 const header=el('div','','w-tr',table)
 for(const title of ['영역 · 핵심어','독립 첫 응답','재시도','힌트 후','공개 후','오답노트'])el('strong',title,'',header)
 for(const q of questions){
  const r=entry(q),tr=el('div','','w-tr',table)
  button(q.area+' · '+q.term,()=>{interactions.delete(q.id);goToPage(pages.indexOf(q))},tr,'w-link')
  for(const value of [r.first==null?'—':r.first?'정답':'오답',Math.max(0,r.attempts-1),r.assisted,r.practice])el('span',String(value),'',tr)
  if(r.miss||r.mockMiss)button(r.lastMock===true?'다시 맞힘':'다시 풀기',()=>startPractice([q]),tr,'w-button')
  else el('span','—','',tr)
 }
 el('p',submission?'최근 제출 결과　'+submission:'제출 후에만 연습 결과가 표시돼요.','',table)
 msg.textContent=data.sandbox?'시연 기록은 이 창에서만 유지돼요.':''
 btn('미니 모의 연습　↗',()=>startPractice(),'w-button primary')
}
const oldToc=$('toc').onclick
$('toc').onclick=()=>{
 oldToc()
 const n=pages.findIndex(p=>p.widget==='bank')
 if(n>=0)button('문제은행 · 오답 기록',()=>goToPage(n),inside,'review')
}
