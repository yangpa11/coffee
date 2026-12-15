const store='edu:v1:'+data.subject+':'+data.id
let log={}
if(!data.sandbox)try{log=JSON.parse(localStorage.getItem(store))||{}}catch{}
function shelf(){
 if(data.assessment)return studioShelf()
 show('문제은행 · 오답 기록',()=>{
  const qs=pages.filter(p=>p.type==='quiz')
  el('p','첫 응답 정답 '+qs.filter(p=>log[p.id]?.first===true).length+' / '+qs.length,'',inside)
  if(examItems.length)button('필기 '+examItems.length+'문항 재도전 · 제출 후 채점',practice,inside,'review')
  for(const q of qs){
   const r=log[q.id]
   button((r?.miss?'오답 복습':r?.first?'정답':r?.practice?'공개 후 연습':'미응답')+'　'+q.title,()=>{
    dialog.close();const j=pages.indexOf(q);delete answers[j];jump(j)
   },inside,'review')
  }
 })
}
function quiz(p){
 const result=el('div','','options'),v=answers[i]
 if(p.images){
  pg.classList.toggle('pair',p.options.length===2)
  if(k)pg.querySelector('.label').append(k===1?'　·　정답 보기':'　·　해설')
 }
 p.options.forEach((o,j)=>{
  const b=button('',()=>{
   answers[i]=j
   const r=log[p.id]??={miss:0,tries:0,practice:0}
   if(exposed.has(i)||r.shown)r.practice++
   else{r.first??=j===p.answer;r.tries++;if(j!==p.answer)r.miss++}
   save();paint()
  },result)
  if(!p.images&&!data.optionBadges)b.textContent=(j+1)+'　'+o
  else if(!p.images){
   if(!o.includes(' · '))el('b',String(j+1),'numQ',b)
   el('span',o,'optionText',b)
  }
  if(p.images){
   b.replaceChildren()
   image(p.images[j],b)
   const cap=el('span','','caption',b)
   el('b',String(j+1),'',cap);cap.append(o)
  }
  b.disabled=!!k
  if((k||v===p.answer)&&j===p.answer){b.classList.add('yes');p.images?el('strong','✓ 정답','',b.lastChild):data.optionBadges?el('strong','✓ 정답','markQ',b):b.append('　✓ 정답')}
  if(!k&&j===v&&v!==p.answer){b.classList.add('no');p.images?el('strong','↻ 재도전','',b.lastChild):data.optionBadges?el('strong','재도전','markQ',b):b.append('　↻ 재도전')}
 })
 const row=el('div','','feedback')
 row.setAttribute('aria-live','polite')
 el('span',p.images&&k?(k===1?(p.revealHint?p.hint:''):p.reason):k===1?'정답 보기　·　'+p.options[p.answer]:k===2?'해설　'+p.reason:v===p.answer?'정답이에요. '+p.reason:v!=null?p.hint:'','',row)
 if(k||v!=null)button('다시 풀기',()=>{delete answers[i];jump(i)},row)
 return row
}
function save(){if(data.sandbox)return;try{localStorage.setItem(store,JSON.stringify(log))}catch{}}
function steps(p){
 const pos=Math.max(k,done[i]||0),row=el('div','','sequence')
 p.options.forEach((o,j)=>{
  const b=button((j<pos?'✓ ':'')+o,()=>{done[i]=j+1;paint()},row,j<pos?'yes':'action')
  b.disabled=j!==pos||k>0
 })
 const track=el('div','','trackway'),token=el('span','●','token',track)
 token.style.left=pos/p.options.length*96+'%'
 const status=el('div','','feedback')
 el('span',(k?'시범　':'직접 완료　')+pos+' / '+p.options.length,'',status)
 button('다시 하기',()=>{done[i]=0;jump(i)},status)
}
const examItems=pages.filter(q=>q.type==="quiz"&&q.retry)
function practice(){
 const responses=[]
 function view(submitted=false){
  show(submitted?'필기 연습 결과':'필기 재도전',()=>{
   let score=0
   examItems.forEach((q,j)=>{
    el('h3',(j+1)+'. '+q.retry,'',inside)
    if(submitted){
     const correct=responses[j]===q.answer
     score+=Number(correct)
     el('p',(correct?'정답':'다시 보기')+'　·　내 선택 '+q.options[responses[j]]+'　/　'+q.reason.replace(/^[①②③④] /,''),'',inside)
    }else{
     const row=el('div','','toclist',inside)
     ;q.options.map((_,j)=>(j+Math.ceil(q.options.length/2))%q.options.length).forEach((v,m)=>{
      const b=button((m+1)+'　'+q.options[v],()=>{responses[j]=v;view()},row,responses[j]===v?'on':'')
      b.setAttribute('aria-pressed',responses[j]===v)
     })
    }
   })
   if(submitted)el('p','맞힌 문항　'+score+' / '+examItems.length,'',inside)
   if(submitted)button('문제은행으로',shelf,inside,'review')
   else button('제출 후 채점',()=>view(true),inside,'review').disabled=responses.filter(v=>v!=null).length<examItems.length
  })
 }
 view()
}
