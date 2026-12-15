widgets.mix=(p,s,a,msg,btn)=>{
 const left=el('div','','w-photo',a),right=el('div','','w-controller',a)
 const index=s.mode===2?0:s.mode===3?2:s.mode===4?3:s.mode
 image(p.images[index],left)
 const question=s.mode===2?'우유 거품은 얼마나 드릴까요?':'무엇을 더할까요?'
 el('strong',question,'',right)
 const group=el('div','','w-ticks',right)
 function choose(mode){refresh(p,{mode,feedback:mode===2?'두 메뉴 모두 우유가 들어가요. 거품 양을 물어보세요.':''})}
 if(s.mode===2){
  button('얇게',()=>choose(3),group,'w-tick')
  button('풍성하게',()=>choose(4),group,'w-tick')
 }else{
  button('물',()=>choose(1),group,'w-tick')
  button('우유',()=>choose(2),group,'w-tick')
 }
 const box=el('div','','w-output',right)
 el('small',s.mode===2?'주문 확인':'메뉴 예시','',box)
 el('strong',s.mode===2?'카페라테 또는 카푸치노':p.labels[index],'',box)
 el('p',['에스프레소','에스프레소 + 물','에스프레소 + 우유','에스프레소 + 우유 + 얇은 거품','에스프레소 + 우유 + 풍성한 거품'][s.mode],'',box)
 if(s.mode===2)btn('돌아가기',()=>choose(0))
}
