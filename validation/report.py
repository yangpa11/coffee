def classify(stop,raw):
 result=[]
 for msg in raw:
  if isinstance(msg,dict):
   result.append(dict(msg,stop=stop));continue
  rule,level=407,'오류'
  for keyword,num in [('강조 누락',386),('여백',399),('작은 글자',377),('대비 확인',388),('두 줄',295),('배경 경계',391),('이동',398),('버튼 정렬',398),('진행바',56)]:
   if keyword in msg:
    rule=num
    if num in (386,399,377,388):level='경고'
    break
  result.append(dict(stop=stop,rule=rule,level=level,text=msg))
 return result
