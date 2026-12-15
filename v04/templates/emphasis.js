
function accent(node,word){
 if(!node||!word)return
 const str=node.textContent, at=str.indexOf(word)
 if(at<0)return
 node.replaceChildren(str.slice(0,at))
 el('em',word,'',node)
 node.append(str.slice(at+word.length))
}
function designPage(p){
 pg.dataset.layout=p.layout||p.lab||p.studio||(p.point?'atlas':p.group?'group':p.type)
 const label=one('.words .label')
 if(label&&p.layout)label.insertAdjacentHTML('afterbegin',`<svg viewBox="0 0 70 70" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M8 61Q35 37 54 10M30 39Q8 40 8 12Q34 10 30 39ZM36 31Q31 5 62 6Q60 27 36 31Z" fill="#a5b490"/><path d="M15 20L30 39L43 44M25 46L27 52M36 31L53 14"/><g fill="#b74c25" stroke="#f5ebd8"><circle cx="50" cy="42" r="12"/><circle cx="32" cy="52" r="12"/></g></svg>`)
 accent(one('h1'),p.focusWord)
 accent(one('.words p,.local p'),p.focusBody)
 breakAfter(one('h1'),p.titleBreak)
 breakAfter(one('.words p'),p.bodyBreak)
}
function breakAfter(node,phrase){
 if(!node||!phrase||!node.textContent.includes(phrase))return
 let remaining=node.textContent.indexOf(phrase)+phrase.length
 const walker=document.createTreeWalker(node,NodeFilter.SHOW_TEXT)
 for(let t=walker.nextNode();t;t=walker.nextNode()){
  if(remaining<=t.length){
   const br=document.createElement('br')
   if(remaining===t.length)(t.parentNode===node?t:t.parentNode).after(br)
   else t.splitText(remaining).before(br)
   return
  }
  remaining-=t.length
 }
}
