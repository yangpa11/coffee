"""Build a new sandbox site atomically. Never rewrite any existing release tree."""
from pathlib import Path
import tempfile,sys,re,json
from build import build,sha
class AssetPool:
 def __init__(self):
  self.names={}
  self.seen={}
  self.entries=[]
 def resolve(self,subject,path,digest):
  if self.names.setdefault(path,digest)!=digest:
   raise ValueError('같은 경로의 서로 다른 원본 · '+path)
  return self.seen.setdefault((subject,digest,Path(path).suffix.lower()),path)
def batch(dest,sources):
 dest=Path(dest).absolute()
 if dest.exists():raise FileExistsError('새 출력 경로 필요 · '+str(dest))
 dest.parent.mkdir(parents=True,exist_ok=True)
 pool=AssetPool()
 with tempfile.TemporaryDirectory(dir=dest.parent) as tmp:
  path=Path(tmp)/'export'
  lessons={}
  for name,source in sorted(sources):
   if not re.fullmatch('lesson[0-9]+',name) or name in lessons:raise ValueError(name)
   site=build(name,False,source,path,sandbox=True,pool=pool)
   page=site/'lab'/(name+'.html')
   text=page.read_text(encoding='utf8')
   rows=json.loads(text.split('<script>const data=',1)[1].split(';\n',1)[0].split(',media=',1)[1])
   images={}
   for a,m in rows.items():
    rel,v=m['url'][3:].rsplit('?v=',1)
    img=site/rel
    assert sha(img.read_bytes())==pool.names[m['path']] and pool.names[rel][:16]==v
    images[rel]=img.stat().st_size
    pool.entries.append(dict(lesson=name,id=a,source=m['path'],file=rel,sha256=pool.names[rel],size=images[rel]))
   lessons[name]=dict(html=page.stat().st_size,images=len(images),size=page.stat().st_size+(site/'lab/edu-worker.js').stat().st_size+sum(images.values()))
  if not lessons:raise ValueError('차시를 지정하세요')
  files={x.relative_to(site).as_posix():x.stat().st_size for x in sorted(site.rglob('*')) if x.is_file()}
  report=dict(lessons=lessons,assets=pool.entries,files=files,total=sum(files.values()))
  (path/'manifest.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8')
  if dest.exists():raise FileExistsError(dest)
  path.rename(dest)
  return report
if __name__=='__main__':
 if len(sys.argv)<3:sys.exit('python tools/batch.py NEW_FOLDER lesson01=SOURCE1 lesson02=SOURCE2 ...')
 result=batch(sys.argv[1],[s.split('=',1) for s in sys.argv[2:]])
 print('공유 이미지 포함 총 바이트',result['total'])
