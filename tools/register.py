"""python tools/register.py incoming.json"""
from pathlib import Path
import sys,json,re,hashlib,io
from PIL import Image,ImageOps
root=Path(__file__).resolve().parents[1]
def register(config):
 meta=json.loads(config.read_text(encoding='utf8'))
 pending={}
 for item in meta:
  subject=item.pop('subject');category=item.pop('category')
  assert all(re.fullmatch('[a-z0-9_-]+',s) for s in [subject,category])
  assert all(item.get(k) for k in ['author','license','source','alt','used'])
  folder=root/'assets'/subject
  catalog=folder/'image_catalog.json'
  if catalog not in pending:pending[catalog]=json.loads(catalog.read_text(encoding='utf8')) if catalog.exists() else {}
  entries=pending[catalog]
  src=config.parent/item.pop('file')
  img=ImageOps.exif_transpose(Image.open(src))
  size=item.pop('max_side',2400);img.thumbnail((size,size),Image.Resampling.LANCZOS)
  buf=io.BytesIO();img.save(buf,'WEBP',quality=item.pop('quality',88),method=6)
  content=buf.getvalue();id='img_'+hashlib.sha256(content).hexdigest()[:16]
  target=folder/category/(id+'.webp')
  if id in entries:
   entries[id]['used']=sorted(set(entries[id]['used']+item['used']))
  else:
   target.parent.mkdir(parents=True,exist_ok=True);target.write_bytes(content)
   entries[id]=dict(item,path=target.relative_to(root).as_posix(),size=list(img.size))
  print(id,len(content),entries[id]['path'])
 for path,entries in pending.items():path.write_text(json.dumps(entries,ensure_ascii=False,indent=2),encoding='utf8')
if __name__=='__main__':register(Path(sys.argv[1]))
