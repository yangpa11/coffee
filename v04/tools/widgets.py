import re,json
from registry import need
modules={'slider':'slider','scenario':'scenario','panel':'panel','locate':'locate','mapMatch':'mapMatch','sequence':'response','mix':'mix','poll':'response','exam':'records','bank':'records','cards':'theme'}
def verify(p):
 w=p['widget']
 need(w in modules and p['type']=='info' and not any(key in p for key in ('studio','lab','scene','point')),'widget conflict')
 a=p.get('images',[]);n=len(a)
 if w in ('slider','scenario','panel'):
  need(n==len(p['items']) and 2<=n<=4 and all(len(x)==3 for x in p['items']),'linked data')
  if w=='scenario':need(all(type(x[1]) is int and 0<x[1]<=12 for x in p['items']),'count')
 if w in ('poll','sequence'):need(n==len(p['labels']) and 2<=n<=5,'card count')
 if w=='mix':need(n==len(p['labels'])==4,'menu')
 if w in ('mapMatch','sequence'):need(sorted(p['order'])==list(range(len(p['labels']))),'order')
 if w in ('mapMatch','locate'):
  need(n==1 and len(p['labels'])==len(p['zones']),'labels')
  for zone in p['zones']:
   need(len(zone)==(2 if w=='mapMatch' else 4) and all(0<=x<=1 for x in zone),'zone')
   if w=='locate':
    x,y,width,height=zone
    need(x<x+width<=1 and y<y+height<=1 and 0<=p['answer']<len(p['labels']),'photo bounds')
 if w in ('cards','poll'):
  cnt=len(p['items'] if w=='cards' else p['labels'])
  need(p['palette'] in (('A','B') if cnt==4 else ('S',)),'402~405 card palette')
 if w=='exam':
  need(len(set(p['options']))==4 and 0<=p['answer']<4 and all(p[x] for x in ('reason','hint','term','area','retry','revision')),'question')
 return modules[w]
def extension(d,read):
 profile=d.get('profile','coffee')
 need(re.fullmatch('[a-zA-Z0-9_-]+',profile),'profile')
 t=json.loads(read('themes/'+profile+'.json'))
 need(all(re.fullmatch('#[a-fA-F0-9]{6}',t[x]) for x in ('accent','surface','ink')),'color')
 need(.85<=t['scale']<=1.15 and type(t['motion'])==bool,'type')
 need(all(re.fullmatch('[a-zA-Z0-9가-힣 ,_-]+',t[x]) for x in ('title','body','number')),'font family')
 need(all(re.fullmatch('[0-9]{1,2}px',t[x]) for x in ('gap','radius')) and t['position'] in ('center','top','bottom'),'spacing')
 d['themeTokens']=t
 kinds={p.get('widget') for p in d['pages']}
 if 'bank' in kinds:need('exam' in kinds,'empty bank')
 files=['core']
 for file,group in [('response',{'sequence','poll'}),('locate',{'locate','mapMatch'}),('panel',{'panel'}),('records',{'exam','bank'}),('slider',{'slider','scenario'}),('mix',{'mix'})]:
  if kinds&group:files.append(file)
 return read('templates/workshop.css'),'\n'.join(read('engine/widgets/'+f+'.js') for f in files)
