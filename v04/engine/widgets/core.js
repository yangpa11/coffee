// Optional extension for interactive lessons only.
const widgets={},interactions=new Map(),journal={},questions=pages.filter(p=>p.widget==='exam')
const st=p=>{if(!interactions.has(p.id))interactions.set(p.id,{done:[],pick:null,selection:[],mode:0,feedback:''});return interactions.get(p.id)}
const entry=p=>journal[p.id]??={first:null,attempts:0,miss:0,assisted:0,practice:0,shown:false,correct:false}
const recordKey=p=>'edu:v2:'+data.subject+':'+data.id+':'+p.id+':'+(p.revision||1)
let memoryOnly=false
if(!data.sandbox)for(const p of pages.filter(x=>x.widget)){
 try{const v=JSON.parse(localStorage.getItem(recordKey(p)));if(v&&typeof v.attempts==='number')journal[p.id]=v}catch{memoryOnly=true}
}
function persist(p){
 if(!data.sandbox)try{localStorage.setItem(recordKey(p),JSON.stringify(entry(p)))}catch{memoryOnly=true}
}
function mark(p,right){
 const r=entry(p)
 if(r.shown)r.practice++
 else if(st(p).help||r.hinted)r.assisted++
 else {r.first??=right;r.attempts++;if(!right)r.miss++;if(right)r.correct=true}
 persist(p)
}
function resetTask(p){
 interactions.delete(p.id)
 if(k)jump(i,0,false,null);else paint()
}
function refresh(p,fields){Object.assign(st(p),fields);paint()}
const names3={slider:'단계 레버',scenario:'주문 비교',panel:'보충 설명',locate:'사진 관찰',mapMatch:'지도 연결',sequence:'순서 맞추기',mix:'재료 조합',poll:'경험 나누기',exam:'필기 연습',bank:'문제은행',cards:'용어 카드'}
const renderBasic=render,goalBasic=target
target=function(){
 const p=current(),w=p.widget
 if(!w||resume)return goalBasic()
 const s=st(p)
 if(!guided)return endPage()
 if(['slider','scenario'].includes(w))return k+1<p.items.length?[i,k+1]:endPage()
 if(['sequence','mapMatch'].includes(w))return k<p.labels.length-s.done.length?[i,k+1]:endPage()
 if(['exam','locate'].includes(w)&&!s.correct&&k<(w==='exam'?2:1))return [i,k+1]
 return endPage()
}
render=function(p){
 if(!p.widget)return renderBasic(p)
 const s=st(p),w=p.widget
 pg.className='w3 w-'+w
 const demo=!!k&&['exam','locate','mapMatch','sequence'].includes(w)
 if(demo&&!entry(p).shown){entry(p).shown=true;persist(p)}
 const top=el('div','','w-top')
 el('div',names3[w]+'　 /　'+p.related+'차시','label',top)
 if(demo)el('b',w==='exam'?(k===1?'정답 보기':'해설'):'시범','w-demo',top)
 else if(memoryOnly)el('span','이 창에서만 기록합니다.','',top)
 el('h1',p.title)
 const area=el('div','','w-area'), foot=el('div','','w-foot')
 const msg=el('div',demo?'':s.feedback,'w-msg',foot)
 msg.setAttribute('aria-live','polite')
 const actions=el('div','','w-actions',foot)
 const btn=(name,fn,cls='w-button')=>button(name,fn,actions,cls)
 if(['locate','mapMatch','sequence','exam','mix','poll'].includes(w)){
  if(demo)btn('직접 풀기',()=>jump(i,0,false,null))
  else btn(w==='poll'?'선택 지우기':'다시 풀기',()=>resetTask(p))
 }
 widgets[w](p,s,area,msg,btn,demo)
}
function flag(b,text,good){
 el('span',text,'w-flag',b);b.classList.add(good?'right':'wrong')
}
function grid3(a,n,palette='S'){
 const grid=el('div','','w-grid',a)
 grid.dataset.scheme=palette;grid.style.gridTemplateColumns='repeat('+n+',1fr)'
 return grid
}
function photoCard(g,p,j,fn){
 const b=button('',fn,g,'w-card')
 image(p.images[j],b);el('strong',p.labels[j],'',b)
 return b
}
function setTheme(t){
 for(const key of ['title','body','number','accent','ink','gap','radius','scale','position','surface'])document.documentElement.style.setProperty('--w-'+key,t[key])
}
setTheme(data.themeTokens)
if(!data.themeTokens.motion){enabled=false;motionLabel()}
widgets.cards=(p,s,a)=>{
 const grid=grid3(a,p.items.length,p.palette)
 p.items.forEach(([title,info],j)=>{
  const card=el('div','','w-card',grid)
  el('small',String(j+1).padStart(2,'0'),'',card);el('strong',title,'',card);el('span',info,'',card)
 })
}
