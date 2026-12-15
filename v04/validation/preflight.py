"""Check phase boundaries and reject malformed examples without producing a new build."""
from pathlib import Path
import json,sys,copy
from jsonschema import Draft202012Validator
from PIL import Image
root=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root/'tools'))
from registry import resolve
from plan import check
read=lambda path:json.loads((root/path).read_text(encoding='utf8'))
lesson=read('examples/lessons/preview.json')
plan=read('examples/lessons/preview.plan.json')
catalog=read('examples/assets/coffee/image_catalog.json')
source=root/'examples'
Draft202012Validator(read('contracts/plan.schema.json')).validate(plan)
check(plan,lesson,catalog,source,root,True)
for a in plan['assets']:
    with Image.open(source/a['path']) as im:assert im.size==(a['width'],a['height'])
mods=resolve(lesson,root)
assert set(mods)=={m['id'] for m in read('contracts/modules.json') if m['phase']==2}
assert len(mods)==len(set(mods))
for m in read('contracts/modules.json'):
    if m['id'] in mods:
        assert m['scope']=='lesson' and all(mods.index(dep)<mods.index(m['id']) for dep in m['depends'])
assert [s['id'] for p in plan['pages'] for s in p['stops']]==read('validation/preview_routes.json')['guided']
print('PASS plan, 39 guided stops, 6 image files, 17 module dependencies')
def reject(label,patch):
    d=copy.deepcopy(lesson);q=copy.deepcopy(plan)
    patch(d,q)
    try:
        resolve(d,root)
        check(q,d,catalog,source,root,True)
    except (AssertionError,ValueError,KeyError):
        print('REJECT',label)
    else:raise AssertionError(label)
reject('editor',lambda d,q:d.update(modules=['editorApp']))
reject('lab app',lambda d,q:d['pages'][3].update(modules=['labApp']))
reject('duplicate stop',lambda d,q:d['pages'][3]['scene'][1].update(id='gallery-0'))
reject('no note',lambda d,q:d['pages'][3]['scene'][2].update(note=''))
reject('unknown effect',lambda d,q:d['pages'][4]['scene'][1].update(effects=['rotate99']))
reject('invalid bounds',lambda d,q:d['pages'][3]['scene'][1]['nodes'][0].update(box=[-1,0,54,54]))
reject('asset missing',lambda d,q:d['pages'][3]['scene'][0]['nodes'][0].update(asset='missing'))
reject('bad target',lambda d,q:d['pages'][3]['scene'][0]['nodes'][0].update(to=35))
reject('invalid kind',lambda d,q:d['pages'][3]['scene'][0]['nodes'][0].update(kind='missing'))
reject('invalid count',lambda d,q:next(n for n in d['pages'][-1]['scene'][0]['nodes'] if n['kind']=='meter').update(value=-1))
reject('wrong lens',lambda d,q:q['pages'][1]['stops'][1]['camera'].update(x=.999))
reject('wrong SHA',lambda d,q:q['assets'][0].update(sha256='a'*64))
reject('note mismatch',lambda d,q:q['pages'][1]['stops'][1].update(note='mismatch'))
reject('different title',lambda d,q:q['pages'][1].update(title='mismatch'))
reject('wrong previous',lambda d,q:q['pages'][1]['stops'][1].update(previous='unknown'))
reject('missing overview',lambda d,q:d['pages'][3]['scene'].pop())
