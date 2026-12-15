"""Restore the exact 10 WebP assets from the published standalone lab, offline."""
import base64, hashlib, json, re
from pathlib import Path

root = Path(__file__).resolve().parent
lab = (root.parent/'lab/index.html').read_bytes()
digest = lambda b: hashlib.sha256(b).hexdigest()
expected = json.loads((root/'CHANGES.json').read_text('utf8'))['deliverables']['Coffee_Engine_P4.html']['sha256']
if digest(lab) != expected:
    raise SystemExit('실험실 판본이 다릅니다.')
refs = {h:name for h,name in (s.split('  ',1) for s in (root/'SHA256SUMS.txt').read_text().splitlines()) if name.endswith('.webp')}
items = {}
for raw in re.findall(rb'<script type="application/octet-stream" id="asset-\d+">([^<]+)</script>',lab):
    data = base64.b64decode(raw,validate=True)
    target = root/refs[digest(data)]
    if not target.resolve().is_relative_to(root/'examples/assets') or (target.exists() and target.read_bytes()!=data):
        raise SystemExit('경로 또는 파일 충돌 '+str(target))
    items[target] = data
if len(items)!=len(refs) or len(items)!=10:
    raise SystemExit('사진 개수 불일치')
for target,data in items.items():
    if not target.exists():
        target.parent.mkdir(parents=True,exist_ok=True)
        with target.open('xb') as f:
            f.write(data)
print('사진 10개 일치')
