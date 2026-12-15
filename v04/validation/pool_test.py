"""Identical image data may share one path within a single subject. Inputs may never be overwritten."""
from pathlib import Path
import sys,tempfile
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'tools'))
from batch import AssetPool,batch
pool=AssetPool()
assert pool.resolve('coffee','a.webp','1')=='a.webp'
assert pool.resolve('coffee','b.webp','1')=='a.webp'
assert pool.resolve('finance','c.webp','1')=='c.webp'
assert pool.resolve('coffee','d.jpg','1')=='d.jpg'
try:pool.resolve('coffee','b.webp','2')
except ValueError:print('PASS same hash, separate file types and subjects, conflicting data rejected')
else:raise AssertionError
with tempfile.TemporaryDirectory() as tmp:
 root=Path(tmp)
 (root/'keep').write_bytes(b'no changes')
 try:batch(root,[])
 except FileExistsError:print('PASS existing folder preserved')
 else:raise AssertionError
 try:batch(root/'new',[('preview',root)])
 except ValueError:print('PASS rejected incomplete bundle not persisted')
 else:raise AssertionError
 assert not (root/'new').exists() and (root/'keep').read_bytes()==b'no changes'
