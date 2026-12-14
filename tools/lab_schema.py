"""Validate optional visual exploration pages before assembly."""
import re
def validate_lab(p):
    mode=p['lab']
    assert mode in ('focus','layers','locate','sort','compare','branch'),p['id']
    if mode=='compare':
        assert len(p['columns'])==2 and len(set(p['columns']))==2 and all(p['columns'])
        assert 2<=len(p['rows'])<=4
        for r in p['rows']:
            assert r['name'] and r['hint'] and len(r['values'])==2 and all(r['values'])
            assert len(set(r['values']))==2 and r['blank'] in (0,1) and r['first'] in (0,1)
        return
    if mode=='branch':
        assert 3<=len(p['frames'])<=5
        for f in p['frames']:
            assert f['name'] and f['text'] and f['asset'] in p['images']
        return
    assets=p['images']
    if mode=='focus' and p.get('overview'):
        frames=p['frames']
        assert 3<=len(frames)<=9 and len(frames)%2==1
        for j,f in enumerate(frames):
            assert f['asset']==frames[0]['asset']
            assert (f.get('lens',[50,50,1])[2]>1)==bool(j%2)
            if 'spot' in f:assert j%2==0 and j+1<len(frames) and len(f['spot'])==2 and all(0<=a<=100 for a in f['spot'])
    if mode=='locate' and p.get('labels'):
        assert p['photo'] and p['prompt'] and len(assets) in (1,2)
        w,h=p['box'];rects=[]
        for part in p['parts']:
            x,y,a,b=part['rect']
            assert 0<=x<x+a<=w and 0<=y<y+b<=h
            assert all(x+a<=u or u+c<=x or y+b<=v or v+d<=y for u,v,c,d in rects)
            rects.append(part['rect'])
            part.update(path=f'M{x} {y}h{a}v{b}h-{a}Z',color='#ffffff')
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
