"""Check an optional P2 lesson sidecar against content. Never serialize it into the player."""
from hashlib import sha256
from registry import need,resolve

def check(plan,lesson,catalog,source,root,sandbox):
    need(plan['format']=='edu.plan/1' and plan['revision']>=1,'unknown plan')
    need(plan['scope'] in ('lesson','fixture') and (sandbox or plan['scope']=='lesson'),'test data in class')
    need((plan['id'],plan['subject'],plan['theme'])==(lesson['id'],lesson['subject'],lesson['template']),'different lesson or theme')
    need([p['id'] for p in plan['pages']]==[p['id'] for p in lesson['pages']],'page mismatch')
    seen=set();assets=set();last='시작점에서 유지'
    for p,q in zip(lesson['pages'],plan['pages']):
        need(q['title']==p['title'],'title mismatch')
        names=resolve({'pages':[p]},root)
        need(q['modules'] and set(q['modules'])<=set(names),'module mismatch')
        ids=set(p.get('images',[]))
        if p.get('image'):ids.add(p['image'])
        assets.update(ids)
        need(ids==set(q.get('assetIds',[])),'asset list')
        if p.get('scene'):frames=p['scene']
        elif p.get('lab') in ('layers','focus','branch'):frames=p['frames']
        elif p['type']=='cover' or (p['type']=='info' and not any(p.get(k) for k in ('lab','studio','cases','point'))):frames=[{}]
        else:raise ValueError('P2 plan support is limited to visual scenes. Legacy activities use lesson JSON.')
        need(len(frames)==len(q['stops']),'wrong number of stops')
        for j,(frame,stop) in enumerate(zip(frames,q['stops'])):
            key=frame.get('id',p['id']+'-'+str(j))
            need(key not in seen and key==stop['id'] and last==stop['previous'],'stop reference '+key)
            notes=p.get('notes') or []
            need(stop['note']==(frame.get('note') or (notes[j] if j<len(notes) else p['note'])),'note '+key)
            need(all(stop.get(k) for k in ('moving','action','settled','fixed','role')),'incomplete plan '+key)
            if p.get('overview'):
                x,y,z=frame.get('lens',[50,50,1])
                need(stop.get('camera')==dict(x=x/100,y=y/100,scale=z),'camera '+key)
            seen.add(key);last=key
    need(len(plan['assets'])==len(assets) and assets=={a['id'] for a in plan['assets']},'assets')
    for a in plan['assets']:
        m=catalog[a['id']]
        need(all(m[key]==a[key] for key in ('path','source','alt','author','license')),'photo metadata mismatch')
        path=(source/m['path']).resolve()
        need(path.is_relative_to((source/'assets').resolve()),'image path')
        need(sha256(path.read_bytes()).hexdigest()==a['sha256'],'photo changed '+a['id'])
