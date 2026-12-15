"""Compare full stop IDs, every effect/mode combination, and known transformed backdrops."""
import json
from pathlib import Path
root=Path(__file__).resolve().parent
def read(f):return json.loads((root/f).read_text(encoding='utf8'))
def index(rows):
 d={(r['lesson'],r['guided'],r['effects']):r for r in rows}
 assert len(d)==len(rows)
 return d
old=index(read('p2_routes.json')+read('p3/routes.json'))
new=index(read('results/routes.json'))
assert old.keys()==new.keys()
sums=[0,0,0];notes=0
for k,r in new.items():
 prev=old[k]
 for prop in ['pages','route']:assert prev[prop]==r[prop],(k,prop)
 assert [a[0] for a in prev['overflow']]==[a[0] for a in r['overflow']],k
 if r['guided'] and not r['effects']:
  notes+=len(r['route'])
  print(r['lesson'],r['pages'],len(r['route']),len(new[(r['lesson'],False,False)]['route']),[x[0] for x in r['overflow']])
 sums[0]+=r['pages']/4;sums[1]+=len(r['route'])
 if r['lesson'].startswith('lesson'):sums[2]+=len(r['route'])
print('PASS combinations, pages, stops, lesson stops, notes',len(new),*sums,notes)
