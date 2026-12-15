"""Render the P4 review report entirely from offline test records."""
from pathlib import Path
import json,sys
root=Path(__file__).resolve().parents[1]
read=lambda n:json.loads((root/'validation/results'/(n+'.json')).read_text(encoding='utf8'))
metrics=read('medians')
web=read('web_manifest')
data=read('routes')
checks=read('compatibility')
original=35072631
size=web['total']
def mb(b):return f'{b/1e6:.2f}'
def timings(rate):
 rows=''
 for label,kind,key in [('실험실 첫 화면','lab','visible'),('웹 첫 방문 · 표지','cold','visible'),('웹 첫 방문 · 준비 완료','cold','ready'),('웹 재방문 · 표지','warm','visible'),('웹 재방문 · 준비 완료','warm','ready'),('오프라인 · 표지','offline','visible'),('오프라인 · 준비 완료','offline','ready')]:
  a,b=[metrics[f'{rate}-{kind}-{v}'][key] for v in ('P3','P4')]
  delta=100*(b[0]/a[0]-1)
  fmt=lambda x:f'<td>{x[0]:,.0f}<small>최대 {x[2]:,.0f}</small></td>'
  rows+=f'<tr><th>{label}</th>{fmt(a)}{fmt(b)}<td class="{"more" if delta>0 else "less"}">{delta:+.1f}%</td></tr>'
 a,b=[metrics[f'{rate}-lab-{v}'] for v in ['P3','P4']]
 return f"""<section id="cpu{rate}" class="bench" {'hidden' if rate==4 else ''}><h3>{'일반 조건' if rate==1 else 'CPU 4배 감속 모의'}　·　5회 중앙값과 최댓값 (ms)</h3>
 <table><thead><tr><th>측정 항목</th><th>3차</th><th>4차</th><th>시간 변화</th></tr></thead><tbody>{rows}</tbody></table>
 <div class="foot"><p><b>실험실 JS 힙</b>　{a['heap'][0]:.2f} → {b['heap'][0]:.2f} MB</p><p><b>대기 중 조작부 변경</b>　{a['idle'][0]} → {b['idle'][0]}건/초</p>
 <p><b>지도 전환 중 화면 갱신</b>　{a['raf'][0]:.1f} → {b['raf'][0]:.1f}회/초</p><p><b>다음 버튼 활성화</b>　{a['release'][0]:.0f} → {b['release'][0]:.0f} ms</p></div></section>"""
labels={**{f'lesson0{j}':str(j)+'차시' for j in range(1,7)},'check':'기존 형식','preview':'효과 시연','workshop':'실험실 플레이어'}
lessonRows=''
for key,name in labels.items():
 g,f=[next(x for x in data if x['lesson']==key and x['guided']==mode and not x['effects']) for mode in (True,False)]
 w=web['lessons'].get(key)
 lessonRows+=f"""<tr><th>{name}</th><td>{g['pages']}</td><td>{len(g['route'])}</td><td>{len(f['route'])}</td><td>{mb(w['size']) if w else '—'}</td></tr>"""
html="""<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>커피교육 공통 엔진 · 4차 검수 결과</title><style>
*{box-sizing:border-box}body{margin:0;background:#f4f3ec;color:#213d34;font:16px/1.6 'Pretendard','Malgun Gothic','Noto Sans CJK KR',sans-serif;letter-spacing:-.025em;word-break:keep-all;font-variant-numeric:tabular-nums}
main{max-width:1030px;margin:auto;padding:36px 38px 52px}header{background:#193d33;color:#fffdf5;padding:33px 40px;border-radius:19px}
.top,.row,.bar{display:flex;align-items:center;justify-content:space-between;gap:12px}.top{font-size:14px;color:#f2d9b9;font-weight:600}
h1,h2,h3,p{margin:0}h1{font-size:clamp(28px,4vw,43px);line-height:1.35;margin:25px 0 11px;letter-spacing:-.055em}h2{font-size:23px;letter-spacing:-.04em}h3{font-size:16px;font-weight:600;margin:17px 0 10px}header p{color:#e0ebdf}section.panel,.indicators{margin-top:18px}
.panel{background:#fffefa;border:1px solid #e4e3d8;border-radius:16px;padding:26px 31px}.indicators{display:grid;grid-template-columns:1fr 1fr 1fr;gap:14px}
.indicators div{background:#e3e9dd;padding:18px 24px;border-radius:15px}.indicators div:nth-child(2){background:#eee0cc}
.indicators b{display:block;line-height:1.35;font-size:30px;letter-spacing:-.04em;margin-top:2px}.indicators span{font-size:15px}
i{font-style:normal;color:#a65129;font-size:15px;letter-spacing:.02em;margin-right:12px}
.switch{display:flex;gap:3px;padding:4px;background:#f2f2eb;border-radius:10px}
button{border:0;background:transparent;color:inherit;font:inherit;font-size:14px;border-radius:7px;cursor:pointer;padding:8px 14px;font-weight:600}
button[aria-pressed=true]{background:#245440;color:white}button:focus-visible,summary:focus-visible{outline:3px solid #c2692e}
table{border-collapse:collapse;width:100%;font-size:16px}th,td{text-align:right;font-weight:550;padding:9px 12px;border-bottom:1px solid #e2e6dc}
th:first-child{text-align:left}thead th{background:#f0f0e7;font-size:14px;color:#4f6157}tbody th{font-weight:500}
small{font-size:12.5px;font-weight:400;color:#616c63;margin-left:10px}.less{color:#11604b}.more{color:#a04b21}
.foot{display:grid;grid-template-columns:1fr 1fr;gap:6px 15px;background:#edf1ea;border-radius:10px;padding:15px 18px;margin:18px 0;font-size:15px}
.note,details p,footer{font-size:14px;color:#536359}.note{margin-top:11px}details{margin-top:14px;border-top:1px solid #e2e6dc;padding-top:14px}
summary{font-weight:650;cursor:pointer}details p{margin:7px 0}summary+table{margin-top:14px}.bar{margin-top:14px}.bar strong{width:102px;text-align:right}
.track{flex:1;background:#eeeae1;border-radius:5px;overflow:hidden}.track div{height:18px;background:#bf8a60}.bar+.bar .track div{background:#2e644f}
footer{padding:17px 8px 0}.callout{margin-top:15px;padding:13px 17px;background:#f5edde;color:#603c24;border-radius:10px;font-size:15px}
@media(max-width:750px){main{padding:14px}header,.panel{padding:21px 17px}.row{align-items:flex-start;flex-direction:column}.indicators{gap:6px}.indicators div{padding:11px 9px}.indicators b{font-size:21px}.indicators span,.top{font-size:12px}.foot{grid-template-columns:1fr;font-size:14px}table,thead th{font-size:13px}th,td{padding:9px 4px}small{display:block;margin:0;font-size:11px}.top{flex-wrap:wrap}h2{font-size:20px}h3{font-size:14px}}
@media print{body,main{background:white;margin:0;padding:0}header{color:#173e32;background:white;padding:0}.top,header p{color:inherit}h1{font-size:27px;margin-top:10px}.switch{display:none}.bench[hidden]{display:block}.panel{border:0;padding:0}table{font-size:12px}th,td{padding:3px 7px}.foot{font-size:12px;padding:8px;margin:10px 0}.bench,.bar,details,.panel:last-of-type{break-inside:avoid}#cpu4{break-before:page}}
</style><main>"""
html+=f"""<header><div class="top"><span>커피교육 공통 엔진　 v0.4</span><span>2026. 12. 15.　 /　 4차 검수</span></div>
<h1>수업 진행 순서를 유지하고<br>중복 사진 9개를 줄였어요</h1><p>1~6차시 웹 시험본의 합계가 {mb(original)} MB에서 {mb(size)} MB로 줄었습니다. 기존 수업 파일과 공개 사이트는 그대로입니다.</p></header>
<div class="indicators"><div><span>검사한 기본 화면</span><b>224개</b></div><div><span>진행 경로 일치</span><b>36 / 36</b></div><div><span>웹 묶음 절감</span><b>{mb(original-size)} MB</b></div></div>
<section class="panel"><div class="row"><h2><i>01</i>화면은 얼마나 빨리 열릴까?</h2><div class="switch" role="group" aria-label="측정 조건"><button data-n="1" aria-pressed="true">일반</button><button data-n="4" aria-pressed="false">CPU 4배 감속</button></div></div>
{timings(1)}{timings(4)}
<p class="callout">첫 방문에서 표지는 일반 조건에서 약 10ms, 감속 조건에서 약 47ms 늦게 보였습니다. 반면 모든 자료의 준비 완료 시점은 각각 약 176ms와 187ms 빨라졌습니다. 감속 조건에서 지도 전환 중 가장 긴 갱신 간격은 83ms였습니다.</p><p class="note">표지 시간은 사진을 표시할 수 있는 시점까지, 준비 완료 시간은 모든 필수 자료를 확인하고 오프라인 사용 표시가 뜰 때까지 측정했습니다. 두 값 모두 페이지를 연 시점부터 잽니다.</p>
<details><summary>측정 환경과 해석</summary>
<p>PC용 Chromium 143, 1920×1080, 로컬 서버에서 3차와 4차의 순서를 바꿔 가며 조건별로 5회씩 측정했습니다. CPU 감속은 브라우저에서 모의했습니다. 교실 PC의 실제 속도와 다를 수 있습니다.</p>
<p>실험실은 사진을 내장한 단독 HTML입니다. 웹 시험은 동일한 25개 장면을 담은 플레이어를 사용했습니다. 최초 응답 본문은 {mb(metrics['1-cold-P3']['bytes'][0])} → {mb(metrics['1-cold-P4']['bytes'][0])} MB입니다. 헤더는 제외했습니다.</p>
<p>JS 힙은 첫 화면에서 메모리를 정리한 뒤 측정한 자바스크립트 사용량입니다. 브라우저 전체 메모리나 사진을 펼치는 데 쓰는 메모리는 포함하지 않습니다. 화면 갱신은 지도 확대 0.9초 동안 관찰한 브라우저의 그리기 요청 빈도입니다.</p>
</details></section>
<section class="panel"><h2><i>02</i>1~6차시 웹 시험본 용량</h2>
<div class="bar"><b>3차</b><div class="track"><div style="width:100%"></div></div><strong>{mb(original)} MB</strong></div>
<div class="bar"><b>4차</b><div class="track"><div style="width:{100*size/original:.3f}%"></div></div><strong>{mb(size)} MB</strong></div>
<p class="note">같은 사진을 여러 차시가 함께 쓰도록 바꿔 사진 파일이 91개에서 82개로 줄었습니다. 사진 115건의 연결, 원본과의 일치 여부, 대체 설명과 출처를 대조했습니다. 웹용 묶음은 각 차시에 사진을 내장한 검토본과 용량이 다릅니다. 단독 실험실은 두 버전 모두 약 5.51 MB이며 4차가 2,529바이트 큽니다.</p>
<details open><summary>차시별 화면 수와 정지 횟수</summary>
<table><thead><tr><th>시험 자료</th><th>기본 화면</th><th>순차</th><th>자유</th><th>웹 MB</th></tr></thead><tbody>{lessonRows}</tbody></table>
<p>응답 없이 다음을 눌렀을 때의 정지 횟수입니다. 효과를 켜고 끈 두 조건의 진행 순서가 같았습니다. 차시별 용량에는 공통 사진이 각각 들어갑니다. 합계는 중복을 한 번만 계산했습니다. 1 MB는 100만 바이트입니다.</p></details></section>
<section class="panel"><h2><i>03</i>기능과 화면 검수</h2>
<h3>수업 진행</h3><p>기존 수업 180화면과 시연·시험 자료 44화면에서 반복 포함 1,672개 지점을 확인했습니다. 순차 진행에서 N키 노트 533건과 일반 퀴즈 35문항을 대조했습니다. 6차시에서 베트남을 먼저 선택한 뒤 전체 지도와 브라질로 돌아오는 경로도 확인했습니다.</p>
<h3>오프라인 복구</h3><p>갱신 실패 후 재시도하면 이전 버전이 남던 문제를 고쳤습니다. 새 버전 확인이 끝난 뒤 같은 차시의 이전 캐시만 정리했습니다. 손상된 사진, 서버 오류, 재시도와 준비 후 오프라인 새로고침을 시험했습니다.</p>
<h3>사진과 배치</h3><p>3차시 4·6·16번과 4차시 6번에서 세로 사진의 양옆에 여백이 생겼습니다. 컵의 모양과 거품, 밀 이삭을 모두 보여 주기 위해 원본 비율을 유지했습니다. 확대 배경이 화면 밖으로 커지는 7개 장면에서는 설명과 조작부가 보였습니다.</p>
<p class="callout">실제 교실 PC와 프레젠터, 공개 서버, 외부 영상 재생은 확인하지 않았습니다. 4차는 편집기를 제외한 시험본입니다.</p></section>
<footer>제작 지침 v3.38　·　지도계획 v2　·　기준 엔진 RC7　·　검수본 0.4.0-p4</footer></main>"""
html+='''<script>
const btns=document.querySelectorAll('button[data-n]')
for(const b of btns)b.onclick=()=>{
 for(const c of btns)c.setAttribute('aria-pressed',c===b)
 for(const el of document.querySelectorAll('.bench'))el.hidden=el.id!=='cpu'+b.dataset.n
}
</script></html>'''
out=Path(sys.argv[1]) if len(sys.argv)>1 else root/'out/review/Coffee_Engine_P4_Report.html'
out.parent.mkdir(parents=True,exist_ok=True)
out.write_bytes(html.encode('utf8'))
