const by=id=>document.getElementById(id)
// Keep the large binary payload out of the JS parser. Both frames share each object URL.
window.pictures=payload.media
const urls=new Set()
for(const item of Object.values(pictures)){
 const source=by(item.slot)
 let url
 Object.defineProperty(item,'url',{get(){
  if(!url){
   const raw=source.textContent
   const bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(raw):Uint8Array.from(atob(raw),c=>c.charCodeAt(0))
   url=URL.createObjectURL(new Blob([bytes],{type:item.mime}))
   urls.add(url);source.textContent='';source.remove()
  }
  return url
 }})
}
window.addEventListener('pagehide',e=>{
 if(!e.persisted)for(const url of urls)URL.revokeObjectURL(url)
})
window.lessonData=JSON.stringify(payload.data)
const pages=payload.data.pages
const list=[
 ['상호작용',[9,10,11,12,13,14,15,16]],
 ['공간 탐색',[1,2]],
 ['전환',[3,4,7]],
 ['시각 설명',[5,6,8]],
 ['수업 진행',[17,18,19]],
 ['테마 검사',[20,21,22,23,24]],
 ['종합 미니 수업',[0]]]
const titles=['열매에서 커피까지','세계지도 확대','열매 분해와 복원','카드 확대와 복귀','전후 비교','가공 경로','사진 강조','사진 모핑','이동과 카운트','단계 레버','주문 수 연동','보충 설명 패널','사진 영역 찾기','지도 이름표','순서 맞추기','재료 조합','경험 나누기','필기 문항 1','필기 문항 2','문제은행과 오답','카드 2장','카드 3장','카드 4장 · 배색 A','카드 4장 · 배색 B','카드 5장']
const tips=[
 '다음을 눌러 지도부터 시작해 보세요. 미니 수업은 문제은행에서 마무리됩니다.',
 '베트남을 먼저 선택한 뒤 다음을 두 번 누르면 전체 지도와 브라질로 이어져요.',
 '이전 버튼을 누르면 분리했던 층이 제자리로 돌아와요.',
 '원두 사진을 누른 뒤 전체를 눌러 보세요. 방금 누른 카드로 초점이 돌아와요.',
 '다음을 눌러 생두와 볶은 원두의 색을 비교하세요.',
 '다음으로 두 경로를 연결하고, 이전으로 하나씩 되돌려 보세요.',
 '껍질과 씨를 번갈아 선택하며 원의 위치를 확인하세요.',
 '다음으로 사진이 작아져 오른쪽에 차례로 놓이는 모습을 살펴보세요.',
 '사진이 이동하는 중에 효과를 끄고 숫자와 막대가 맞는지 확인하세요.',
 '레버를 움직이거나 단계 이름을 눌러 사진과 설명을 바꿔 보세요.',
 '메뉴를 바꾸면 주문 사진과 잔 수, 막대가 함께 바뀌어요.',
 '메뉴 카드를 누르세요. 닫기나 Esc, 다음으로 원래 화면에 돌아와요.',
 '사진의 원이나 오른쪽 번호를 눌러 보세요. 정답을 먼저 공개하면 이후 응답은 연습으로 남아요.',
 '이름표를 끌어 놓거나 나라 이름과 지도 번호를 차례로 누르세요.',
 '체리만 직접 고른 뒤 다음을 누르면 나머지 단계부터 시범이 시작돼요.',
 '우유를 고르면 거품 양을 한 번 더 물어봐요.',
 '여러 장을 골랐다가 취소해 보세요. 경험에는 점수를 매기지 않아요.',
 '직접 풀거나 힌트를 확인해 보세요. 다음으로 정답과 해설을 따로 공개할 수 있어요.',
 '첫 응답과 재시도는 문제은행에서 구분해 볼 수 있어요.',
 '왼쪽에서 필기 문항을 먼저 풀거나 미니 모의 연습을 시작해 보세요.']
const frames=[by('a'),by('b')],players=[null,null],fx=[!matchMedia('(prefers-reduced-motion: reduce)').matches,false],big=[false,true]
let active=9,dual=false,linked=true,pick=0,ref=false,mini=false,speed=1,filter='전체 보기',loaded=false
const cat=by('category')
for(const label of ['전체 보기',...list.map(x=>x[0])])cat.add(new Option(label,label))
cat.onchange=()=>{filter=cat.value;menu();if(filter!=='전체 보기')choose(list.find(x=>x[0]===filter)[1][0]);else highlight(active)}
function menu(){
 const nav=by('menu');nav.replaceChildren()
 let n=0
 for(const [group,arr] of list){
  if(filter!=='전체 보기'&&filter!==group)continue
  const h=document.createElement('h3');h.textContent=group;nav.append(h)
  for(const idx of arr){
   const b=document.createElement('button');b.dataset.page=idx
   const num=document.createElement('span');num.textContent=String(idx+1).padStart(2,'0')
   b.append(num,titles[idx]);b.onclick=()=>choose(idx);nav.append(b);n++
  }
 }
 by('total').textContent=n
}
function highlight(n){
 active=n
 by('kind').textContent=list.find(x=>x[1].includes(n))[0]+'　 /　'+pages[n].related+'차시'
 by('headline').textContent=titles[n]
 for(const b of document.querySelectorAll('#menu button'))b.setAttribute('aria-current',Number(b.dataset.page)===n)
}
function choose(n){
 document.body.classList.remove('menu-open')
 mini=n===0
 if(ref&&n!==1){ref=false;dual=false;linked=true;highlight(n);mount();return}
 highlight(n);pick=0
 for(const p of currentPlayers())p.go(n)
 update()
}
function screenMode(){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen().catch(()=>by('tip').textContent='브라우저에서 전체화면을 허용해 주세요.')}
by('fullscreen').onclick=screenMode
document.onfullscreenchange=()=>by('fullscreen').textContent=document.fullscreenElement?'⛶　전체화면 종료':'⛶　전체화면'
by('help').onclick=()=>by('guide').showModal()
by('hide').onclick=()=>document.body.classList.toggle(innerWidth<=1100?'menu-open':'fold')
function currentPlayers(){return players.slice(0,dual?2:1).filter(Boolean)}
function attached(s,api){
 if(frames[s].contentWindow.live!==api)return
 players[s]=api
 api.speed(speed);api.theme(big[s]?payload.reading:payload.data.themeTokens);api.motion(fx[s]);api.go(active)
 loaded=!!players[0]&&(!dual||!!players[1]);update()
}
function mount(){
 loaded=false;pick=0;players.fill(null);signature=''
 by('right').hidden=!dual;by('sync').hidden=!dual
 document.body.classList.toggle('compare',dual)
 by('single').setAttribute('aria-pressed',!dual)
 by('dual').setAttribute('aria-pressed',dual)
 by('bversion').textContent=ref?'RC7':'4차'
 frames[0].srcdoc=payload.player
 if(dual)frames[1].srcdoc=ref?payload.reference:payload.player
 else frames[1].removeAttribute('srcdoc')
 update()
}
function compare(on,reference=false){
 if(on===dual&&ref===reference)return
 dual=on;linked=true;ref=reference
 if(ref){active=1;mini=false;fx[1]=fx[0]}
 else fx[1]=false
 mount()
}
by('single').onclick=()=>compare(false)
by('dual').onclick=()=>compare(true)
by('ref').onclick=()=>compare(true,true)
by('sync').onclick=()=>{
 if(!loaded)return
 if(linked)linked=false
 else{
  const [a,b]=currentPlayers().map(x=>x.state())
  if(a.idx!==b.idx||a.stage!==b.stage||a.mode!==b.mode||a.dialog||b.dialog){by('tip').textContent='두 화면의 단계가 달라요. 초기화하거나 같은 위치로 이동한 뒤 연동하세요.';return}
  linked=true
 }
 pick=0;update()
}
by('focus').onclick=()=>{pick=1-pick;update()}
by('reset').onclick=()=>{linked=true;mount()}
by('speed').onchange=e=>{speed=Number(e.target.value);for(const p of currentPlayers())p.speed(speed)}
for(let j=0;j<2;j++){
 by('theme'+j).onclick=()=>{if(!loaded)return;big[j]=!big[j];players[j].theme(big[j]?payload.reading:payload.data.themeTokens);update()}
 by('fx'+j).onclick=()=>{if(!loaded)return;players[j].motion(!players[j].state().fx);update()}
}
function drive(cmd,arg){
 if(!loaded)return
 const group=linked?currentPlayers():[players[pick]]
 if(cmd==='control'&&group.some(x=>x.state().busy&&!x.state().dialog)&&group.some(x=>[2,3,4,5,6,7,8].includes(x.state().idx)))return
 if(['next','prev','replay','map','resume'].includes(cmd)&&group.some(p=>p.state().busy))return
 if(cmd==='next'&&group.some(p=>!p.state().canNext||mini&&p.state().idx===19&&!p.state().dialog))return
 if(cmd==='prev'&&group.some(p=>!p.state().canPrev))return
 for(const p of group)p.cmd(cmd,arg)
 update()
}
function intercept(side,cmd,arg){
 if(!loaded)return true
 if(!linked)pick=side
 if(['toc','control'].includes(cmd)&&ref)return false
 if(cmd==='close'&&!players[side].state().dialog)return false
 drive(cmd,arg);return true
}
function mirrorDrop(side,j,val){if(dual&&linked&&!ref)players[1-side].cmd('drop',[j,val])}
function mirrorSlider(side,v){if(dual&&linked&&!ref)players[1-side].cmd('range',v)}
let queued=0,signature=''
function scheduleUpdate(){
 if(!queued)queued=requestAnimationFrame(()=>{queued=0;update()})
}
function update(){
 if(!loaded)return
 const states=currentPlayers().map(p=>p.state())
 const bothMaps=ref&&states.every(x=>x.idx===1&&x.stage%2===0)
 if(dual&&linked&&(!bothMaps&&(states[0].idx!==states[1].idx||states[0].stage!==states[1].stage)||states[0].mode!==states[1].mode||states[0].dialog!==states[1].dialog))linked=false
 // Recheck while animations or input locks are active. No idle timer.
 if(states.some(x=>x.busy))scheduleUpdate()
 const nextSignature=JSON.stringify([states,linked,pick,dual,ref,big,mini])
 if(signature===nextSignature)return
 signature=nextSignature
 const a=states[0],chosen=states[pick]||a
 if(active!==a.idx)highlight(a.idx)
 const group=linked?states:[chosen]
 by('next').disabled=group.some(s=>s.busy||!s.canNext||mini&&s.idx===19&&!s.dialog)
 by('prev').disabled=group.some(s=>s.busy||!s.canPrev)
 by('replay').disabled=group.some(s=>s.busy||s.dialog)
 by('speed').disabled=states.some(s=>s.busy)
 by('sync').textContent=linked?'연동 중':'개별 조작'
 by('focus').hidden=!dual||linked
 by('focus').textContent=(pick?'B':'A')+' 조작 ⇄'
 by('ref').hidden=active!==1||ref
 document.body.classList.toggle('independent',!linked)
 states.forEach((s,j)=>{
  fx[j]=s.fx
  const page=pages[s.idx]
  by('status'+j).textContent=ref&&j===1?(s.id==='finish-0'?'지도 탐색 종료':'지도　·　'+(s.stage+1)+'단계'):(s.idx+1)+'번　·　'+(s.stage+1)+'단계'
  by('theme'+j).hidden=!page.widget||j===1&&ref
  by('theme'+j).textContent=big[j]?'큰 글자':'기본 글자'
  by('theme'+j).setAttribute('aria-pressed',big[j])
  by('fx'+j).textContent='효과 '+(s.fx?'켬':'끔')
  by('fx'+j).setAttribute('aria-pressed',s.fx)
  by(j?'right':'left').classList.toggle('chosen',j===pick)
 })
 const tip=ref&&linked?'베트남을 먼저 누르고 다음을 두 번 누르세요. A는 브라질, B는 지도 종료 화면으로 가요.':ref&&!linked?'진행 경로가 달라져 개별 조작으로 전환했어요. 초기화하면 다시 비교할 수 있어요.':tips[active]||'일반 카드의 배색과 정렬을 비교하세요. 네 장일 때만 두 장씩 다른 배색을 사용해요.'
 if(by('tip').textContent!==tip)by('tip').textContent=tip
}
for(const c of ['prev','next','replay'])by(c).onclick=()=>drive(c)
document.addEventListener('keydown',e=>{
 if(e.repeat||e.target.matches('select,input')||by('guide').open||e.ctrlKey||e.altKey||e.metaKey)return
 const cmd=({ArrowRight:'next',ArrowLeft:'prev',PageUp:'prev',PageDown:'next',Escape:'close'})[e.key]||(e.code==='KeyN'?'notes':'')
 if(cmd){e.preventDefault();drive(cmd)}
})
menu();highlight(active);mount()

