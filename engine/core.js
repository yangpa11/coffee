let guided=true, enabled=!matchMedia('(prefers-reduced-motion: reduce)').matches,playing=[],lock=0
const pages=data.pages, historyStack=[],seen=new Set(), exposed=new Set(), answers={}, chosen={},done={}
let i=0,k=0,resume=null
const current=()=>pages[i], point=()=>[i,k], key=()=>current().id+'-'+k
const el=(tag,text='',cls='',parent=pg)=>{
 const a=document.createElement(tag)
 a.className=cls;a.textContent=text;parent.append(a);return a
}
function button(text,fn,parent,cls='action'){
 const b=el('button',text,cls,parent)
 b.onclick=fn;return b
}
function show(title,write){
 $('dtitle').textContent=title; inside.replaceChildren();write()
 dialog.showModal();dialog.scrollTop=0;alignLines(dialog)
}
function jump(j,t=0,reverse=false){
 if(!pages[j])return
 if(dialog.open)dialog.close()
 if(!reverse)historyStack.push([...point(),resume])
 const old=pg.querySelector('.scene'),start=old?.style.transform
 const before=processBox()
 const box=pg.querySelector('.token')?.getBoundingClientRect()
 halt();i=j;k=t
 paint()
 const scene=pg.querySelector('.scene'),token=pg.querySelector('.token')
 let ms=330
 if(scene&&scene.src===old?.src&&start!==scene.style.transform){
  ms=840;animate(scene,[{transform:start},{transform:scene.style.transform}],ms)
 }else if(before&&processBox()){ms=movePhoto(before)}else if(token&&box){
  ms=550
  const r=token.getBoundingClientRect(),scale=$('book').getBoundingClientRect().width/1920
  animate(token,[{transform:'translateX('+((box.left-r.left)/scale)+'px)'},{transform:'none'}],ms)
 }else animate(pg,[{opacity:.72},{opacity:1}],ms)
 lock=performance.now()+(enabled?ms:100)
 pg.focus({preventScroll:true})
}
function back(){
 if(historyStack.length){const [j,t,r]=historyStack.pop();resume=r;jump(j,t,true)}
}
function detour(j,t=0){
 if(j===i&&t===k)return
 const origin=resume||point()
 jump(j,t);resume=origin;$('resume').hidden=false
}
function restore(){
 const r=resume;if(!r)return
 jump(...r);resume=null;$('resume').hidden=true
}
function forward(){
 if(performance.now()<lock)return
 const p=current()
 if(guided&&p.type==='quiz'&&k<2&&answers[i]!==p.answer){
  exposed.add(i);(log[p.id]??={miss:0,tries:0,practice:0}).shown=true;save();return jump(i,k+1)
 }
 if(p.type==='process'&&k<p.images.length-1)return jump(i,k+1)
 if(p.type==='steps'&&Math.max(k,done[i]||0)<p.options.length)return jump(i,Math.max(k,done[i]||0)+1)
 if(resume)return restore()
 if(i+1<pages.length)jump(i+1)
}
function paint(){
 const p=current()
 pg.replaceChildren();pg.scrollTop=pg.scrollLeft=0;pg.dataset.stop=key()
 $('course').textContent=data.title
 $('home').href=data.home
 $('home').hidden=!data.home
 $('num').textContent=(i+1)+' / '+pages.length
 $('bar').style.width=100*(i+1)/pages.length+'%'
 $('book').classList.toggle('active',['quiz','steps','cards'].includes(p.type))
 $('method').textContent=guided?'순차 진행':'자유 탐색'
 $('method').setAttribute('aria-pressed',guided)
 $('prev').disabled=!historyStack.length
 $('resume').hidden=!resume
 $('atlas').hidden=!pages.some(x=>x.type==='map')
 $('next').disabled=!resume&&i===pages.length-1&&!(p.type==='process'&&k<p.images.length-1||p.type==='steps'&&Math.max(k,done[i]||0)<p.options.length||guided&&p.type==='quiz'&&k<2&&answers[i]!==p.answer)
 render(p);alignLines(pg)
}
$('method').onclick=()=>{halt();lock=0;guided=!guided;paint()}
$('prev').onclick=back;$('next').onclick=forward;$('resume').onclick=restore
$('atlas').onclick=()=>current().type==='map'?back():detour(Math.max(pages.findLastIndex((p,j)=>p.type==='map'&&j<=i),pages.findIndex(p=>p.type==='map')))
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
$('close').onclick=()=>dialog.close()
$('toc').onclick=()=>show('목차',()=>{
 const list=el('div','','toclist',inside)
 pages.forEach((p,j)=>button((j+1)+'　'+p.title,()=>{jump(j);resume=null;$('resume').hidden=true},list,j===i?'on':''))
 button('문제은행 · 오답 기록',shelf,inside,'review')
})
document.addEventListener('keydown',e=>{
 if(e.repeat){if(['Enter',' ','ArrowRight','ArrowLeft','PageDown','PageUp'].includes(e.key))e.preventDefault();return}
 if(e.ctrlKey||e.altKey||e.metaKey)return
 if(e.code==='KeyN'){
  if(dialog.open)return dialog.close()
  return show('강의자 노트',()=>{
   el('h3',current().title,'',inside);el('p',current().notes?.[k]||current().note,'',inside)
   for(const a of pg.querySelectorAll('img')){
    const m=media[a.dataset.asset]
    const item=el('p',[m.alt,m.author,m.changes].filter(Boolean).join(' · ')+'　','',inside)
    for(const [title,url] of [[m.license,m.licenseUrl],['원본',m.source]]){
     if(/^https:\/\//.test(url)){const link=el('a',title+'　','',item);link.href=url;link.target='_blank';link.rel='noopener noreferrer'}
     else el('span',(title==='원본'?url:title)+'　','',item)
    }
   }
  })
 }
 if(dialog.open)return
 const fn={ArrowRight:forward,PageDown:forward,ArrowLeft:back,PageUp:back,Home:()=>{jump(0);resume=null;$('resume').hidden=true},End:()=>{jump(pages.length-1);resume=null;$('resume').hidden=true}}[e.key]
 if(fn){e.preventDefault();fn()}
})
