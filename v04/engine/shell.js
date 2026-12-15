$('course').textContent=data.title
$('home').href=data.home
$('home').hidden=!data.home
$('atlas').hidden=!pages.some(q=>q.point||q.type==='map')
function paint(){
 const p=current()
 pg.replaceChildren();pg.className='';pg.removeAttribute('style');pg.scrollTop=pg.scrollLeft=0;pg.dataset.stop=key()
 const ordinal=(i+1)+' / '+pages.length
 if($('num').textContent!==ordinal)$('num').textContent=ordinal
 $('bar').style.width=100*(i+1)/pages.length+'%'
 $('book').classList.toggle('active',['quiz','steps','cards'].includes(p.type)||!!p.interactive||!!p.cases||!!p.reveal)
 if($('method').getAttribute('aria-pressed')!==String(guided)||!$('method').textContent){
  $('method').textContent=guided?'순차 진행':'자유 탐색'
  $('method').setAttribute('aria-pressed',guided)
 }
 $('prev').disabled=!historyStack.length
 $('resume').hidden=!resume
 $('next').disabled=!target()
 visits.add(key())
 if(p.scene)renderStage(p)
 else if(p.lab)labView(p)
 else if(p.studio)studioView(p)
 else render(p)
 if(p.restartLesson)button('처음으로',()=>goToPage(0),pg,'reveal')
 designPage(p);alignLines(pg)
}
$('method').onclick=()=>{halt();lock=0;guided=!guided;paint()}
$('prev').onclick=back;$('next').onclick=forward;$('resume').onclick=restore
$('atlas').textContent=data.atlasLabel||'전체 지도'
$('atlas').onclick=()=>current().point?(k?jump(i):back()):current().type==='map'?back():detour(
 pages.some(q=>q.point)?pages.findIndex(q=>q.point):Math.max(pages.findLastIndex((q,j)=>q.type==='map'&&j<=i),pages.findIndex(q=>q.type==='map')))
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
$('close').onclick=()=>dialog.close()
$('toc').onclick=()=>show('목차',()=>{
 halt();lock=0
 const list=el('div','','toclist',inside)
 pages.forEach((p,j)=>button((j+1)+'　'+p.title,()=>goToPage(j),list,j===i?'on':''))
 if(data.assessment||pages.some(page=>page.type==='quiz'))button('문제은행 · 오답 기록',shelf,inside,'review')
})
document.addEventListener('keydown',e=>{
 if(e.repeat){if(['Enter',' ','ArrowRight','ArrowLeft','PageDown','PageUp'].includes(e.key))e.preventDefault();return}
 if(e.target.matches?.('input,textarea,select,[contenteditable=true]'))return
 if(e.ctrlKey||e.altKey||e.metaKey)return
 if(e.code==='KeyN'){
  if(dialog.open)return dialog.close()
  return show('강의자 노트',()=>{
   el('h3',current().title,'',inside);el('p',current().scene?.[k].note||current().notes?.[k]||current().note,'',inside)
   if(current().sources?.length||data.references&&(i===0||i===pages.length-1)){
    el('h3','자료 출처', '',inside)
    for(const [name,url] of current().sources?.length?current().sources:data.references){
     const a=el('a',name,'',el('p','','',inside));a.href=url;a.target='_blank';a.rel='noopener'
    }
   }
   if(current().point)el('p','지도 자료 · Natural Earth / world-atlas 110m','',inside)
   for(const a of pg.querySelectorAll('img')){
    const m=media[a.dataset.asset];if(!m)continue
    const item=el('p',[m.alt,m.author,m.changes].filter(Boolean).join(' · ')+'　','',inside)
    for(const [title,url] of [[m.license,m.licenseUrl],['원본',m.source]]){
     if(/^https:\/\//.test(url)){const link=el('a',title+'　','',item);link.href=url;link.target='_blank';link.rel='noopener noreferrer'}
     else el('span',(title==='원본'?url:title)+'　','',item)
    }
   }
  })
 }
 if(dialog.open)return
 const fn={ArrowRight:forward,PageDown:forward,ArrowLeft:back,PageUp:back,Home:()=>goToPage(0),End:()=>goToPage(pages.length-1)}[e.key]
 if(fn){e.preventDefault();fn()}
})
