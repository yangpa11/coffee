"""Assemble a private offline A/B lab, using one asset payload for all frames."""
from build import build,root,read,dump
import json,copy,re
def frame(html):
    # Playback rate is scoped to lab frames. The lesson player retains standard timings.
    html=html.replace('duration:ms,delay,','duration:ms/window.rate,delay:delay/window.rate,').replace('(enabled?duration:90)','(enabled?duration/window.rate:90)').replace('(enabled?ms:100)','(enabled?ms/window.rate:100)').replace('(t-t0)/600','(t-t0)*window.rate/600')
    return html.replace('<script>const data=', '<script>window.rate=1;const data=').replace('</script></body>', '\n'+read('lab/bridge.js')+'\n</script></body>')
def make():
    r=build('workshop',True,root/'examples')
    html=(r/'workshop.html').read_text(encoding='utf8')
    head,source=html.split('<script>const data=',1)
    raw,code=source.split(';\n',1)
    data,media=map(json.loads,raw.split(',media=',1))
    # The host chooses the initial stage before the first paint.
    needle=read('engine/inline.js')
    assert code.count(needle)==1 and needle.startswith('paint()')
    code=code.replace(needle,needle[len('paint()'):])
    blocks=[]
    for j,item in enumerate(media.values()):
        header,raw=item.pop('url').split(',',1)
        assert re.fullmatch('data:image/[a-z0-9.+-]+;base64',header)
        item.update(slot='asset-'+str(j),mime=header[5:-7])
        blocks.append(f'<script type="application/octet-stream" id="asset-{j}">{raw}</script>')
    player=frame(head+'<script>const data=JSON.parse(parent.lessonData),media=parent.pictures;\n'+code)
    def rc(name):return read('lab/reference/'+name)
    css='\n'.join(rc('templates/'+x+'.css') for x in ['coffee/theme','coffee/accent','lab'])
    script='\n'.join(rc(x+'.js') for x in ['engine/ui','engine/lab','engine/core','engine/animation','templates/layout','templates/emphasis'])
    old=copy.deepcopy(data['pages'][1]);old.pop('mapPins',None)
    end=copy.deepcopy(data['pages'][0])
    end.update(title='다음 화면',text='지도 탐색 종료',focusWord='다음',trail='',id='finish')
    d=dict(id='reference',title='지도 비교 · RC7',engine='0.3.0-rc7',subject='coffee',template='coffee-v3',pages=[old,end],sandbox=True)
    reference=frame('<!doctype html><html lang="ko"><meta charset="utf-8"><style>'+css+'</style>'+rc('templates/shell.html')+'<script>const data='+dump(d)+',media=parent.pictures;\n'+script+"\nfunction shelf(){};paint();$('toc').hidden=true;$('ready').hidden=true;\n</script></body></html>")
    payload=dict(data=data,media=media,player=player,reference=reference,reading=json.loads(read('themes/reading.json')))
    result=read('lab/index.html').replace('__STYLE__',read('lab/layout.css')).replace('__ASSETS__',''.join(blocks)).replace('__DATA__',dump(payload)).replace('__HOST__',read('lab/host.js'))
    for dest in [r/'Coffee_Engine_P4.html',root/'out/site/lab/index.html']:
        dest.parent.mkdir(exist_ok=True,parents=True);dest.write_bytes(result.encode('utf8'))
    print('Lab bytes',len(result.encode('utf8')))
if __name__=='__main__':make()
