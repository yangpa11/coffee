"""Compare a site's files with a previously saved deployment manifest."""
from pathlib import Path
import sys,json,hashlib
root=Path(__file__).resolve().parents[1]
previous=json.loads(Path(sys.argv[1]).read_text()) if len(sys.argv)>1 else {}
site=root/'site'
latest={f.relative_to(site).as_posix():hashlib.sha256(f.read_bytes()).hexdigest() for f in sorted(site.rglob('*')) if f.is_file()}
new=[p for p,h in latest.items() if previous.get(p)!=h]
print(json.dumps({'changed':new,'bytes':sum((site/p).stat().st_size for p in new),'review_only_missing':sorted(previous.keys()-latest.keys())},ensure_ascii=False,indent=2))
(root/'candidate.json').write_text(json.dumps(latest,indent=2))
