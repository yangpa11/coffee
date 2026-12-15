function fitLesson(){
 const ratio=Math.min(document.documentElement.clientWidth/1920,document.documentElement.clientHeight/1080);
 document.documentElement.style.setProperty('--fit',String(ratio||1));
}
fitLesson();
window.addEventListener('resize',fitLesson);
window.addEventListener('pageshow',fitLesson);
document.addEventListener('fullscreenchange',fitLesson);
if(window.visualViewport)window.visualViewport.addEventListener('resize',fitLesson);

const $=id=>document.getElementById(id),pg=$('page'),dialog=$('popup'),inside=$('inside');
const one=(q,r=pg)=>r.querySelector(q),all=(q,r=pg)=>Array.from(r.querySelectorAll(q));
function alignLines(root){
 const range=document.createRange();
 for(let el of root.querySelectorAll('h1:not(.herocopy h1),.prompt,.memo,.subline,.foot>div,.quiet,.caption,.opt span,.words p,.extra,.story p,.pad p,.band,#inside p,#inside h3')){
  if(el.querySelector('img,svg,button')||!el.textContent.includes(' '))continue;
  const breaks=el.querySelectorAll('br.auto');
  if(breaks.length){breaks.forEach(b=>b.replaceWith(' '));el.normalize()}
  if(el.querySelector('br'))continue;
  const rows=()=>{range.selectNodeContents(el);let groups=[];for(let rect of range.getClientRects()){if(rect.width<.5)continue;let g=groups.find(r=>Math.abs(r.y-rect.top)<3);if(!g){g={y:rect.top,l:rect.left,r:rect.right};groups.push(g)}g.l=Math.min(g.l,rect.left);g.r=Math.max(g.r,rect.right)}return groups.map(g=>g.r-g.l)};
  let rr=rows();if(rr.length!==2||rr[0]<rr[1])continue;
  let all=el.textContent,candidates=[],j=0,it=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
  for(let node=it.nextNode();node;node=it.nextNode()){for(let p=0;p<node.length;p++)if(node.data[p]===' ')candidates.push([node,p,Math.abs(j+p-all.length*.415)]);j+=node.length}
  for(let [node,p] of candidates.sort((x,y)=>x[2]-y[2])){
   let prev=node.data;if(prev[p]!==' ')continue;
   let br=document.createElement('br');br.className='auto';let right=node.splitText(p+1);node.data=node.data.slice(0,-1);right.before(br);let w=rows();
   if(w.length===2&&w[0]<w[1]&&w[0]>.26*w[1])break;
   br.remove();right.remove();node.data=prev
  }
 }
}
let timer;
window.addEventListener('resize',()=>{clearTimeout(timer);timer=setTimeout(()=>{alignLines(pg);if(dialog.open)alignLines(dialog)},130)});
