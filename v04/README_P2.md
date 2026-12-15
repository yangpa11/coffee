# 커피교육 공통 엔진 v0.4 · 2차 개발본

2026-12-15　｜　진행과 모션　｜　5단계 중 2단계

## 먼저 열어 보기

따로 제공한 Coffee_Engine_P2.html을 내려받아 PC 브라우저로 연다. 인터넷 연결이나 설치는 필요 없다. 전체 차시와 자료 출처 링크를 열 때만 인터넷 연결이 필요하다. 9화면짜리 기능 시연이며 수업 결과를 저장하지 않는다. 공개 사이트와 기존 차시를 수정하지 않는다.

| 화면 | 해 볼 조작 | 확인할 점 |
|---|---|---|
| 1 | 다음 | 세계지도 전체에서 정지 |
| 2 | 베트남을 먼저 누른 뒤 다음을 두 번 | 첫 입력은 전체 지도, 둘째 입력은 브라질. 베트남 방문 표시 유지 |
| 3 | 다음으로 씨까지 이동하고 이전 | 분리했던 층이 하나씩 제자리로 돌아옴 |
| 4 | 원두를 선택한 뒤 전체 | 원두 카드의 키보드 초점 복구 |
| 5 | 다음 | 생두는 왼쪽 자리에 유지되고 원두는 오른쪽에 나타남 |
| 6 | 다음으로 두 경로를 비교한 뒤 이전 | 내추럴과 워시드가 나뉘고 결과에서 다시 만남 |
| 7 | 껍질과 씨를 번갈아 선택 | 사진 위 원의 위치와 설명이 함께 바뀜 |
| 8 | 다음과 이전 | 앞에서 본 사진이 축소되어 오른쪽에 순서대로 놓임 |
| 9 | 사진이 움직일 때 전환 효과 끄기 | 사진 수와 숫자 및 막대가 같은 단계에서 멈춤 |

방향키 ← → 또는 PageUp·PageDown으로 이동한다. N키로 해당 단계의 강의자 노트를 열고 N이나 Esc로 닫는다. 목차에서 원하는 장면으로 갈 수 있다. 순차 진행과 자유 탐색을 바꿔도 현재 장면을 유지한다. 자유 탐색에서 지도와 단면의 세부 항목을 직접 누를 수 있다. 경로를 벗어나면 원위치로 돌아갈 수 있다. 전체 시연의 방문 이력까지 지우려면 새로고침한다.

## 구성과 변경점

기준은 제작 지침 v3.38, 지도계획 v2.0과 1차 명세다. 저장소 기준은 yangpa11/coffee의 b732e6f450ea909ce5aa2a7cec1ac37b5afe59b8이다. 이 묶음은 독립된 작업용 복사본이다. 기존 RC7 폴더에 덮어쓰지 않는다.

- engine/runtime.js는 순차 진행과 이전 이력, 경로 이탈 전 위치, 방문 기록을 나눠 관리한다. 다음 한 번에 목표를 하나만 정한다. 반복 키를 무시하고 전환 중 목차나 이전 입력은 수용한다.
- engine/shell.js와 ui.js가 1920×1080 화면, 진행바, 강의자 노트, 목차, 전체화면을 관리한다. 문제은행은 관련 문항이 있는 자료에서만 보인다.
- engine/lab.js, studio.js, activity.js와 templates는 기존 형식의 표시 및 조작을 담당한다. 지도에서 바로 가기를 사용해도 순차 진행이 생략되지 않도록 바꿨다. 이미 정답을 공개한 문항은 뒤로 가도 이후 응답을 연습으로 기록한다.
- engine/animation.js는 임시 요소와 재생 중인 효과를 정리한다. engine/stage.js가 먼저 최종 배치를 그린다. effects 폴더의 전환은 그 위에서만 작동하며 전환 완료 시 다음 화면을 호출하지 않는다.
- engine/inline.js는 검토본 전용이다. 웹본은 cache.js와 edu-worker.js로 사진의 버전과 디코딩을 검사한다. 미완료 캐시는 오프라인 재방문에 사용하지 않는다. 사용자가 선택한 장면의 사진을 대기 목록에서 우선한다. 새 버전의 준비가 끝날 때까지 이전의 정상 캐시를 보존한다.
- contracts/modules.json은 전체 5단계 등록표다. tools/registry.py가 입력에 필요한 2차 모듈과 그 의존 항목만 고른다. 공통 코드를 공유하므로 17개 역할과 실제 파일 수는 다르다. 편집기와 테스트 앱을 수업 모듈로 지정할 수 없다.
- examples/lessons/preview.json은 실제 화면 원본이다. 기존 형식에는 frames와 notes를 사용한다. 추가된 scene 배열에는 멈추는 단계마다 고유 id, note, nodes, effects를 둔다. box는 1680×660 영역 안의 왼쪽·위쪽·폭·높이다. 사진을 옮길 때 같은 개체의 id와 asset을 유지한다. meter에는 수치·최댓값·단위·근거를 함께 둔다.
- preview.plan.json은 1차 형식의 보조 설계표다. tools/plan.py는 해당 파일이 있을 때 화면 순서, 세부 단계, 직전 위치, 노트, 카메라, 사진 목록과 지문 등을 대조한다. 현재 이 대조는 표지·설명·시각 장면에 적용된다. 기존 활동과 문항은 원래 JSON 검증을 사용한다. 이 파일의 previous는 순차 경로 비교용이며 실제 이전 버튼은 사용 이력을 따른다.
- examples/assets/coffee/image_catalog.json에 기존 WebP 6개에 대한 출처와 이용 조건을 담았다. 개별 저작물의 기존 라이선스가 그대로 적용된다. templates/atlas.svg는 기존 수업의 Natural Earth 기반 지도다.

## 다시 만들기

압축을 풀고 이 문서가 있는 폴더에서 실행한다. 조립은 Python 3.10 이상 표준 라이브러리를 사용한다. 검증을 위해 최적화 옵션 -O는 사용하지 않는다.

```sh
python tools/build.py --inline
python tools/build.py
python -m http.server 8080 --bind 127.0.0.1 --directory out/site
```

첫 명령은 out/review/preview.html을 만든다. 두 번째는 웹용 묶음을 별도 생성한다. 마지막 명령으로 서버를 연 다음 [로컬 시연](http://127.0.0.1:8080/lab/preview.html)에 접속한다. 오프라인 시험은 초록색 확인 표시가 뜬 뒤 진행한다. 웹 캐시는 브라우저에서 사이트 데이터를 지우면 사라진다.

기존 차시를 별도 복사본으로 조립할 때는 `python tools/build.py lesson06 --source 원본폴더 --inline --out 시험폴더`처럼 실행한다. 원본폴더에는 lessons/lesson06.json, 선택적 lesson06.css 및 assets/coffee/image_catalog.json과 실제 이미지가 필요하다. 영상과 원본 차시 전체는 이 ZIP에 중복 수록하지 않았다. 명령행은 시험 전용이다.

## 검사 재실행

검사용으로만 Playwright, Pillow, jsonschema가 필요하다. BROWSER_PATH에 기존 Chromium 실행 파일을 지정하거나 Playwright의 Chromium을 설치한다.

```sh
python -m pip install playwright Pillow jsonschema
python -m playwright install chromium
python validation/preflight.py
python validation/browser.py observed.json out/review/preview.html
python validation/layout.py
python validation/motion.py
python validation/fixture.py
python validation/controls.py
python validation/cache_test.py
```

기존 차시를 따로 조립했다면 controls.py의 첫 인자로 lesson06.html이 있는 폴더를 지정한다. answers.py의 첫 인자는 lesson01.html부터 lesson06.html까지 담은 폴더다. browser.py는 결과 파일명 뒤에 시험할 HTML을 하나씩 추가한다. 결과와 한계는 VALIDATION.md 및 validation/results에 있다.

## 다음 단계

3차는 단계 레버·보충 패널 등 상호작용, 과목 테마, 별도 테스트 앱의 배속과 A/B 비교다. 4차는 분리된 개인 편집기, 5차는 통합 검수와 성능·복구 확인이다. 이번 시연의 사진 이동 수는 시범 수치만 나타낸다. 학생이 직접 옮긴 횟수나 성적으로 저장하지 않는다. 2차와 3차 모두 권장 추론 수준은 높음이다.
