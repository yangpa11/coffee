"""Aggregate 5 runs per browser condition. Each field contains median, min and max."""
import sys
import json,statistics as st
from pathlib import Path
r=Path(__file__).resolve().parent/'results'
data=json.loads((r/'performance.json').read_text())
stats={}
for cpu in [1,4]:
 for kind in ['lab','cold','warm','offline']:
  for v in ['P3','P4']:
   tests=[row for row in data if row['rate']==cpu and row['kind']==kind and row['build']==v]
   assert len(tests)==5
   props={}
   for k in ['visible','ready','bytes','payloads','raf','maxGap','p95','idle','release','heap']:
    if k not in tests[0]:continue
    seq=[t[k] if k!='heap' else t[k]['usedSize']/1e6 for t in tests]
    props[k]=[round(x,3) for x in (st.median(seq),min(seq),max(seq))]
   stats[f'{cpu}-{kind}-{v}']=props
   print(cpu,kind,v, ' '.join(k+'='+str(p[0])+('/'+str(p[2]) if k in ['visible','ready','maxGap'] else '') for k,p in props.items()))
(r/'medians.json').write_text(json.dumps(stats,indent=1))
