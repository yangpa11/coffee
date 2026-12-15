from pathlib import Path
import hashlib,base64,json,html,sys,re,mimetypes,shutil
root=Path(__file__).resolve().parents[1]
def sha(b):return hashlib.sha256(b).hexdigest()
def read(path):return (root/path).read_text(encoding='utf8')
def dump(obj):return json.dumps(obj,ensure_ascii=False).replace('</','<\\/')
def build(name='check',inline=False,source=None,outdir=None,sandbox=True,pool=None):
 if not __debug__:raise RuntimeError('Validation requires Python without -O')
 source=Path(source or root)
 def source_data(file):return (source/file).read_text(encoding='utf8')

 assert re.fullmatch(r'[a-zA-Z0-9_-]+',name)
 d=json.loads(source_data(f'lessons/{name}.json'))
 subject=d['subject']
 modern=d.get('template')=='coffee-v3'
 assert d['id']==name and re.fullmatch('[a-z0-9_-]+',subject)
 catalog=json.loads(source_data(f'assets/{subject}/image_catalog.json'))
 prefix='engine-preview/' if name=='check' and not inline else ''
 if sandbox and not inline and name!='check':prefix='lab/'
 d['sandbox']=sandbox
 if not sandbox and (name in ('check','preview') or not re.fullmatch('lesson[0-9]+',name)):raise ValueError('test only')
 from registry import resolve
 mods=resolve(d,root)
 plan_file=source/'lessons'/(name+'.plan.json')
 if plan_file.exists():
  from plan import check
  check(json.loads(plan_file.read_text(encoding='utf8')),d,catalog,source,root,sandbox)
 d['modules']=mods
 lab=any(p.get('lab') for p in d['pages'])
 if lab:
  import importlib.util as util
  spec=util.spec_from_file_location('lab_schema',root/'tools/lab_schema.py')
  schema=util.module_from_spec(spec)
  spec.loader.exec_module(schema)
 extra=any(p.get('studio') for p in d['pages']) or bool(d.get('assessment'))
 ids=set();media={};files={};series={}
 assert d['pages']
 for p in d['pages']:
  assert p['id'] not in ids and p['note'] and p['title'],p
  ids.add(p['id'])
  t=p['type']
  tiles=modern and t!='quiz' and (p.get('group') or t=='cards')
  if tiles:
   assert len(p['images'])==len(p['options'])>0,p['id']
   if p.get('group'):assert len(p['captions'])==len(p['images']),p['id']
  four=tiles and len(p['images'])==4
  if 'cardPalette' in p and (not four or p['cardPalette'] not in ('A','B')):
   raise ValueError(f"오류 · 402~404 · {p['id']} · A/B는 일반 카드 4개에만 지정")
  if four:
   p.setdefault('cardPalette','A' if p.get('cardPurpose') in ('history','culture','story','review') else 'B')
  if p.get('series'):
   signature=(p.get('cardPalette','single'),len(p.get('options',[])))
   if series.setdefault(p['series'],signature)!=signature:
    raise ValueError(f"오류 · 405 · {p['id']} · 연속 화면의 배색 또는 카드 수 변경")
  assert t in 'cover info quiz cards map zoom summary steps process'.split()
  if t=='quiz':assert 0<=p['answer']<len(p['options']) and p['hint'] and p['reason']
  if t in ('cards','process'):assert len(p['options'])==len(p['images'])>0
  if t=='steps':assert p['options']
  if t=='zoom':assert len(p['focus'])==3 and all(0<=x<=100 for x in p['focus'][:2]) and p['focus'][2]>=1 and any(q['type']=='map' and q['image']==p['image'] for q in d['pages'][:d['pages'].index(p)])
  if t in ('map','zoom'):assert p['image']
  if p.get('order') and not p.get('widget'):assert sorted(p['order'])==list(range(len(p['options'])))
  if t=='quiz' and p.get('images'):assert modern and len(p['images'])==len(p['options']) and len(p['options']) in (2,4)
  if p.get('point'):assert modern and len(p['point'])==5
  if p.get('lab'):
   assert modern and t=='info' and not p.get('studio')
   schema.validate_lab(p)
   if p.get('labels') and p['lab']=='locate':
    width,height=catalog[p['images'][0]]['size']
    x,y=p['box']
    assert abs(width*y/(height*x)-1)<.005,'라벨 사진과 선택 영역의 종횡비 불일치'
  st=p.get('studio')
  if st:
   assert modern and t=='info' and st in ('stack','tree','poll','tickets','reveal','pair'),p['id']
   if st in ('stack','tree','pair'):
    assert len(p['items'])==len(p['images']) and p['path'] and set(p['path'])==set(range(len(p['items'])))
    for item in p['items']:
     assert item['layers'] and sum(v[0] for v in item['layers'])<=100 and all(v[0]>0 and re.fullmatch(r'#[a-fA-F0-9]{6}',v[1]) for v in item['layers'])
    if st=='pair':assert len(p['items'])==2
    if st=='tree':assert len(p['items'])==4 and p['path']==list(range(4))
   elif st=='tickets':
    assert p['tasks']
    for q in p['tasks']:
     assert q['answer'] and len(set(q['answer']))==len(q['answer']) and all(0<=x<len(q['choices']) for x in q['answer'])
     if q.get('photos'):assert len(q['photos'])==len(q['choices']) and set(q['photos'])<=set(p['images'])
     if q.get('compare'):assert len(q['compare'])==len(p['images'])==2
     if q.get('result'):assert q['result'] in p['images']
   elif st=='poll':assert p['options'] and p['image']
   else:assert p['image'] and p['detail']
  if 'url' in p:assert re.match(r'https://(www\.)?(youtube\.com/|youtu\.be/)',p['url'])
  for a in ([p['image']] if p.get('image') else [])+p.get('images',[]):
   if a in media:continue
   m=catalog[a].copy();path=m['path'];src=(source/path).resolve()
   assert not Path(path).is_absolute() and '..' not in Path(path).parts and path.startswith('assets/'+subject+'/') and '\\' not in path
   assert src.is_relative_to((source/'assets').resolve()) and m['alt'] and m['source'] and m['license']
   b=src.read_bytes()
   if inline:m['url']='data:'+mimetypes.guess_type(path)[0]+';base64,'+base64.b64encode(b).decode()
   else:
    digest=sha(b)
    if pool is not None:
     path=pool.resolve(subject,path,digest)
    m['url']=('../' if prefix else '')+path+'?v='+digest[:16];files[path]=b
   media[a]=m
 assert d.get('template') in (None,'coffee-v3')
 css=read('templates/'+subject+'/theme.css')
 if modern:
  css+=read('templates/'+subject+'/accent.css')
  override=source/'lessons'/(name+'.css')
  if override.exists():css+=override.read_text(encoding='utf8')
 elif subject=='coffee':css=read('templates/coffee/base.css')
 js='\n'.join(read(f'{a}.js') for a in ['engine/ui','engine/runtime','engine/shell','engine/animation','engine/activity','templates/layout','templates/emphasis'])
 if extra:
  css+=read('templates/studio.css')
  js=read('engine/studio.js')+'\n'+js
  for q in d.get('assessment',[]):assert 0<=q['answer']<len(q['options']) and q['reason']
 if lab:
  css+=read('templates/lab.css')
  js=read('engine/lab.js')+'\n'+js
 if 'markers' in mods:js+='\n'+read('engine/markers.js')
 if any(p.get('scene') for p in d['pages']):
  css+=read('templates/stage.css')
  js+='\n'+read('engine/stage.js')
  for module in mods:
   effect='engine/effects/'+module+'.js'
   if (root/effect).is_file():js+='\n'+read(effect)
 if 'theme' in mods:
  from widgets import extension
  style,script=extension(d,read)
  css+=style;js+='\n'+script
 js+='\n'+(read('engine/inline.js') if inline else read('engine/cache.js'))
 shell=read('templates/shell.html')
 if any(q.get('point') for q in d['pages']):d['atlas']='data:image/svg+xml;base64,'+base64.b64encode(read('templates/atlas.svg').encode()).decode()
 d['inline']=inline
 d['engine']='0.4.0-p4'
 d['assetRoot']=('../' if prefix else './')+'assets/'
 d['version']=sha((js+css+shell+dump(d)+dump(media)).encode())[:20]
 text='<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+html.escape(d['title'])+'</title><style>'+css+'</style>'+shell+'<script>const data='+dump(d)+',media='+dump(media)+';\n'+js+'</script></body></html>'
 files[prefix+name+'.html']=text.encode()
 if not inline:files[prefix+'edu-worker.js']=read('engine/edu-worker.js').encode()
 out=Path(outdir or root/'out')/('review' if inline else 'site')
 for path,b in files.items():
  dst=out/path
  if not dst.exists() or dst.read_bytes()!=b:
   dst.parent.mkdir(parents=True,exist_ok=True);dst.write_bytes(b);print('변경',path,len(b))
 size=sum(map(len,files.values()))
 print('총 바이트',size,'용량 검토 필요' if size>20000000 else '')
 return out
if __name__=='__main__':
 import argparse
 cli=argparse.ArgumentParser()
 cli.add_argument('id',nargs='?',default='preview')
 cli.add_argument('--source',type=Path,default=root/'examples')
 cli.add_argument('--inline',action='store_true')
 cli.add_argument('--out',type=Path)
 args=cli.parse_args()
 build(args.id,args.inline,args.source,args.out)
