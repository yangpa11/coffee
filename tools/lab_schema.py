"""Validate optional visual exploration pages before assembly."""
import re
def validate_lab(p):
    mode=p['lab']
    assert mode in ('focus','layers','locate','sort'),p['id']
    assets=p['images']
    assert assets and all(isinstance(a,str) for a in assets)
    if mode=='sort':
        assert len(assets)==len(p['options'])==len(p['hints'])==4
        assert sorted(p['order'])==list(range(4))
        return
    if mode in ('layers','locate'):
        assert len(p['box'])==2 and min(p['box'])>0
        assert 1<=len(p['parts'])<=6
        for part in p['parts']:
            assert part['name'] and part['path'] and re.fullmatch('[MLZzACQHVmlacqhv0-9 ,.-]+',part['path'])
            assert re.fullmatch('#[0-9A-Fa-f]{6}',part['color'])
    if mode=='locate':
        assert p['tasks']
        for q in p['tasks']:
            assert 0<=q['target']<len(p['parts']) and q['question'] and q['hint'] and q['reason']
        return
    frames=p['frames']
    assert 2<=len(frames)<=9
    if mode=='layers':assert len(frames)==len(p['parts'])+3 and len(assets)==2
    for frame in frames:
        assert frame['name'] and frame['text']
        if mode=='focus':
            assert frame['asset'] in assets
            x,y,z=frame.get('lens',[50,50,1])
            assert 0<=x<=100 and 0<=y<=100 and 1<=z<=3
