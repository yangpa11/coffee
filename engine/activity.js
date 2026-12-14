const store='edu:v1:'+data.subject+':'+data.id
let log={}
try{log=JSON.parse(localStorage.getItem(store))||{}}catch{}
function shelf(){
 show('문제은행 · 오답 기록',()=>{
  const qs=pages.filter(p=>p.type==='quiz')
  el('p','첫 응답 정답 '+qs.filter(p=>log[p.id]?.first===true).length+' / '+qs.length,'',inside)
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
 p.options.forEach((o,j)=>{
  const b=button((j+1)+'　'+o,()=>{
   answers[i]=j
   const r=log[p.id]??={miss:0,tries:0,practice:0}
   if(exposed.has(i)||r.shown)r.practice++
   else{r.first??=j===p.answer;r.tries++;if(j!==p.answer)r.miss++}
   save();paint()
  },result)
  b.disabled=!!k
  if((k||v===p.answer)&&j===p.answer){b.classList.add('yes');b.textContent+='　✓ 정답'}
  if(!k&&j===v&&v!==p.answer){b.classList.add('no');b.textContent+='　다시 생각해요'}
 })
 const row=el('div','','feedback')
 el('span',k===1?'정답 보기':k===2?'해설　'+p.reason:v===p.answer?'정답이에요. '+p.reason:v!=null?p.hint:'','',row)
 if(k||v!=null)button('다시 풀기',()=>{delete answers[i];jump(i)},row)
}
function save(){try{localStorage.setItem(store,JSON.stringify(log))}catch{}}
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
