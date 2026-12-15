"""Resolve only modules required by the input. Data cannot choose a script path."""
import json, re, math
def need(ok,reason):
    if not ok:raise ValueError(reason)
def resolve(d,root):
    spec={x['id']:x for x in json.loads((root/'contracts/modules.json').read_text(encoding='utf8'))}
    need('modules' not in d,'module list must be derived from the lesson')
    result=[]
    def add(id,parents=()):
        if id in result:return
        need(id in spec and id not in parents,'unknown or cyclic module: '+id)
        item=spec[id]
        need(item['scope']=='lesson' and item['phase'] in (2,3),'not a lesson module: '+id)
        for dep in item['depends']:add(dep,parents+(id,))
        result.append(id)
    for name in ('legacy','motion'):add(name)
    stops=set()
    for p in d['pages']:
        need(re.fullmatch(r'[a-zA-Z][a-zA-Z0-9_.-]*',p['id']), 'invalid page ID')
        need(not p.get('modules'), 'modules are derived from scene features')
        if 'widget' in p:
            from widgets import verify
            add('theme');add(verify(p))
        if p.get('overview'):add('markers')
        if p.get('lab')=='layers':add('parts')
        if p.get('lab')=='focus' or p.get('point') or p['type'] in ('map','zoom'):add('space')
        if p.get('studio')=='tree' or p.get('lab')=='branch':add('path')
        if p['type']=='process':add('morph')
        if 'scene' not in p:continue
        need(isinstance(p['scene'],list),'scene list')
        if p['scene'] and p['scene'][0].get('overview'):
            need(len(p['scene'])%2==1 and all(bool(frame.get('overview'))==(index%2==0) for index,frame in enumerate(p['scene'])),'missing overview')
        need(p['type']=='info' and not any(p.get(k) for k in ('lab','studio','point')) and p['scene'],'scene conflict')
        for f in p['scene']:
            need(f['note'] and f['id'] not in stops and re.fullmatch(r'[A-Za-z][A-Za-z0-9_.-]*',f['id']),'duplicate or invalid stop')
            stops.add(f['id'])
            need(f['nodes'],'empty scene')
            nodes=set()
            for n in f['nodes']:
                id=n['id']
                need(id not in nodes and re.fullmatch('[A-Za-z][A-Za-z0-9_-]*',id),'node ID')
                nodes.add(id)
                x,y,w,h=n['box']
                need(0<=x<x+w<=1680 and 0<=y<y+h<=660,'stage boundary')
                need(n['kind'] in ('photo','label','route','ring','meter','tile','choice'),'unknown kind')
                if 'asset' in n:need(n['asset'] in p['images'],'image missing')
                if n['kind'] in ('photo','tile'):need(n.get('asset'),'image required')
                if 'to' in n:need(type(n['to']) is int and 0<=n['to']<len(p['scene']),'target')
                if 'to' in n:need(n.get('action') or n.get('text') or n.get('asset'),'unnamed control')
                if n['kind']=='meter':
                    need(all(type(n[key]) in (float,int) and math.isfinite(n[key]) for key in ('value','max')),'meter range')
                    need(type(n.get('decimals',0)) is int and 0<=n.get('decimals',0)<=6,'meter decimals')
                    add('count');need(0<=n['value']<=n['max'] and n['max']>0 and n.get('source') and n.get('unit'),'meter')
                if n['kind']=='route':add('path');need(re.fullmatch('[MLHVQ0-9 .,-]+',n['d']),'path')
                if n['kind']=='ring':add('spotlight')
                need(n.get('tone','paper') in ('paper','sage','ink','plain','rust'),'tone')
            if f.get('focus'):need(f['focus'] in nodes,'focus')
            for fx in f.get('effects',[]):
                need(fx in ('expand','morph','split','transfer','layers','journey','path','spotlight','count'),'unknown effect')
                add(fx)
    return result
