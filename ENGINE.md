# 커피교육 공통엔진 v0.4 · 5차 기준본

2026-12-15. 신규 작업의 기준은 [v04/](v04/)의 실행판 0.4.0-p4다. [사용법](v04/ENGINE.md)과 [검수 기록](v04/VALIDATION.md)을 함께 확인한다. 기존 루트의 RC7 조립기와 정규 1~9차시 출력은 보존했다. 아래 RC7 문서는 이전 판본의 사용법이다.

- [효과 실험실](https://yangpa11.github.io/coffee/lab/)은 별도 시연 페이지다. 메인 화면에서 L키로 연다. 시연 기록은 정규 수업에 저장되지 않는다. [시연 자료 출처](lab/CREDITS.md)
- 저장소 사본에서 `cd v04` 후 `python restore_examples.py`를 실행하면 실험실에 내장된 시연용 사진 10개를 원래 위치로 복원한다. Python 3.10 이상을 사용한다. `python tools/lab.py`로 단독 시연본을 조립한다.
- 실제 차시의 검토용 사본은 v04에서 `python tools/build.py lesson01 --source .. --inline --out out-test` 형식으로 조립한다. 원본 JSON과 사진을 먼저 확인한다. 명령행 기본값은 시험 모드다. 정규 차시 재조립·게시는 별도 승인 범위다.
- v04 내부의 4차 문서와 측정값은 작성 당시의 기록이다. 개인 편집기는 제외했다. 실험실은 정규 차시 수에 포함하지 않는다.

---

# 교육 공통엔진 0.3.0-rc7

기준은 RC6.1 커밋 b47b64ccc22a281132d1711da629791e5f1c97e9이다. 저장소 루트에 같은 경로로 덮어쓴다. 이 업데이트는 제작 도구와 검증 코드만 포함한다. 게시된 수업은 별도 조립과 게시 전까지 바뀌지 않는다.

## 선택 활동 설정

coffee-v3의 info 페이지에 lab을 지정한다. 한 페이지에서 studio와 함께 쓸 수 없다. 단계별 강의자 노트는 notes, 공통 노트는 note에 넣는다. 실제 데이터 예시는 validation/explore_test.py의 pages를 참조한다.

- focus에 overview를 true로 주면 동일 사진 위에서 전체, 확대, 전체 순서를 지킨다. frames는 3·5·7·9장으로 구성한다. 전체에서는 어느 지점이든 고를 수 있고 확대 중에는 전체로 복귀한 뒤 다른 곳을 고른다. 복귀 후 다음 확대는 별도 입력이 있어야 시작한다. 사진은 영역을 채우므로 지도 가장자리 잘림과 표식 위치는 실제 화면에서 확인한다.
- compare의 columns는 두 열 이름, rows는 2~4개 행이다. 행마다 name과 두 values, 비교 설명 hint를 둔다. blank는 빈칸으로 쓸 열, first는 먼저 제시할 보기의 열이다. 둘 다 0이나 1이다. n개 행이면 0~n단계에서 표를 채우고 이후 각 행마다 학생 응답과 시범이 이어진다. 정답을 맞히면 시범은 건너뛴다. 자유 탐색에서는 표 아래 버튼으로 활동을 시작한다. 시범은 개인별 필기 정답으로 기록하지 않는다.
- branch는 frames 첫 항목을 중심으로 자식 2~4개를 차례로 연결한다. 항목마다 이름 name, 설명 text, 등록된 사진 asset을 넣는다. 첫 안내는 페이지 text를 사용한다. 여러 단계의 분류가 필요하면 중심 항목별로 페이지를 분리한다.
- locate에서 labels와 photo를 true로 지정하고 images 첫 항목에 라벨 원본을 넣는다. prompt는 탐색 안내다. box는 원본 폭과 높이, parts 각 항목은 이름 name과 rect를 갖는다. rect는 왼쪽 위 기준 x, y, 폭, 높이 순이다. 영역의 중첩·경계·종횡비를 검사한다. tasks 각 항목에 question, target, hint, reason을 넣는다. target은 0부터 센다. 직접 눌러야 하는 영역의 글자와 좌표 일치는 별도 확인한다. 문자를 자동 인식하지 않는다.

## 검사

BROWSER_PATH를 Chromium 실행 파일로 설정한 뒤 python validation/explore_test.py를 실행한다. 기존 임시 자료와 분리된 환경에서 네 기능을 시험한다. validation/check.py의 차시별 검사에는 validation/clarity.js를 연결했다. 퀴즈, 선택형 주문, 위치 찾기, 순서 맞추기와 비교표에서 응답 영역과 그 상위 요소의 불투명도 및 필터를 검사한다. 전환 중의 모든 프레임이나 사진 원본의 색감까지 판정하지는 않는다. 기존 차시는 발행할 차시만 별도로 조립한다.

## 이전 버전 기록

# 교육 공통엔진 0.3.0-rc6.1 · 제작 원본

RC6.1 — 사진 순서 맞추기에서 단계 전환 시 본문 투명도 변화와 비활성 사진 흐림을 제거했다. 체크와 테두리, 시범 중 입력 잠금은 유지한다.

이 패키지는 RC5(92d5660ebe69de97826c810732eb563c4ed7d2ac) 저장소 루트에 같은 경로로 덮어쓰는 업데이트다. 공통 코드와 검사 도구만 포함한다. 기존 수업 HTML, 이미지, 차시 원본과 목록에는 영향을 주지 않는다. 수업 자료를 변경할 때는 해당 차시를 별도로 조립하고 검수한다.

## 사진 탐색과 구조 학습

coffee-v3의 info 페이지에 lab을 지정한다. studio와 같은 페이지에 중복 지정할 수 없다. 차시 안에 lab이 있을 때만 engine/lab.js와 templates/lab.css가 들어간다. images에 사용할 사진을 등록한다. 노트는 note와 단계별 notes 배열에 넣는다. interactive가 참이면 학생 활동으로 표시한다.

- focus는 frames의 각 항목에서 asset, name, text 및 선택 사항인 tag, detail을 표시한다. lens는 가로·세로 퍼센트 좌표와 1~3배 확대율이며 기본은 전체 화면이다. spot을 지정하면 다음 단계로 이동할 지점을 표시한다. 같은 사진일 때만 시점을 이동한다. 다른 사진을 연결할 때는 부드럽게 교체한다.
- layers는 같은 좌표계의 단면을 최대 여섯 부분으로 나누어 보여 준다. box에 그림 너비와 높이, parts에 바깥부터 name, gloss, color, path를 기록한다. path는 SVG 경로 데이터이고 짝홀 채우기 규칙으로 내부를 비운다. frames 순서는 원본 사진, 단면, 각 부분, 결과 사진이다. 직전 단계로 가면 해당 부분이 돌아온다. 효과를 중단해도 임시 그림은 남지 않는다.
- locate는 좌표를 눌러 답하는 활동이다. parts의 path를 선택 영역으로 쓴다. photo가 참이면 box는 원본 사진 크기, images는 원본과 정답 확인 사진 순서로 지정한다. tasks에는 question, target, hint, reason을 넣는다. target은 0부터 시작하는 영역 번호다. 짝수 단계는 학생 답, 홀수는 시범이며 두 기록은 분리된다.
- sort는 네 사진을 순서대로 짚는 활동이다. images, options와 hints는 정답 순서로 두고 order로 보기 순서를 지정한다. 시범으로 남은 순서를 보여 줄 때 학생이 완료한 수는 바뀌지 않는다.
- 기존 tickets는 선택한 뒤 두 장의 사진을 비교할 수 있다. 해당 과제에 compare로 두 설명을 넣고 페이지 images에 대응하는 사진 두 장을 지정한다.

## 검증

python validation/lab_test.py 로 임시 예제의 입력 검사와 시범, 응답 보존, 효과 전환, 탐색과 복귀를 확인한다. python validation/check.py 뒤에 해당 차시 ID를 넣어 검사한다. 확대 사진은 의도적인 영역 밖 확대를 허용하되 경계 밖 노출이나 빈틈을 검사한다. 사진 속 실제 정답 위치, 설명과 그림의 일치, 확대 선명도는 별도 PC 화면 검토 대상이다.

## 교육 공통엔진 0.3.0-rc5 · 제작 원본

RC4의 카드 배색과 분류 활동을 유지한다. 이번 변경은 조립 도구, 공통 동작, 화면 양식, 검증 코드에만 적용한다. 이미 게시한 HTML과 차시 데이터는 재조립하지 않는다.

## 선택 활동 모듈

coffee-v3의 info 페이지에 studio를 지정하면 조립 단계에서만 engine/studio.js와 templates/studio.css를 포함한다. interactive 값이 true이면 참여 진행바를 표시한다. notes 배열은 각 단계별 강의자 노트이며 note를 기본으로 쓴다. restartLesson은 첫 화면으로 이동할 버튼을 추가한다.

- stack은 items, images와 path를 사용한다. 각 항목은 title, detail, action, layers로 구성한다. layers에는 아래부터 높이 백분율과 6자리 16진 색상을 쌍으로 나열한다. path는 항목 번호를 0부터 기록하며 같은 항목에 다시 들를 수 있다. photo가 true이면 그림 대신 연결한 사진을 표시한다.
- pair는 두 단면을 비교한다. tree는 네 항목을 두 갈래로 연결한다. 첫 항목에서 둘째 항목과 branch로 갈라지고, branch에서 셋째와 넷째 항목으로 이어진다. 공개 순서는 path에 0부터 3까지를 넣는다.
- poll은 채점하지 않는 복수 선택, reveal은 의미를 펼쳐 보는 활동이다. image, text, detail과 선택지 options를 사용한다.
- tickets의 tasks에는 text, choices, answer, hint, reason을 넣는다. answer는 정답 번호 배열이다. photos는 보기별 이미지, result는 정답일 때 보여 줄 이미지다. 이들 이미지는 페이지의 images에도 등록한다. 학생 시도는 짝수 단계, 교사 시범은 홀수 단계이며 시범은 학생 선택과 기록을 덮어쓰지 않는다.
- 선택 사항인 최상위 assessment는 개별 채점형 추가 문제를 제공한다. 각 문제에 고유 id, origin, title, options, answer와 reason을 넣는다. origin은 연계할 기본 문항 ID다. 모의 문항과 기본 문제의 첫 응답은 따로 기록한다.
- python validation/studio_test.py 는 임시 예제로 활동과 잘못된 데이터 거절, 시범, 재시도, 이전 이동, 효과 켬·끔을 확인한다. validation/check.py는 정지 단계별 노트와 이미지 완료 여부를 점검한다. 이미지가 완료된 뒤 실제 너비가 없는 경우 실패한다.
- RC4에서 추가한 일반 카드 네 장의 cardPalette 값은 A 또는 B이며 cardPurpose가 history, culture, story, review이면 A, 나머지는 B가 기본이다. 같은 series의 카드 수와 색 조합은 일치해야 한다.

## 새 차시 제작

- 새 커피 수업은 lessons/lesson01.json의 구조를 참고하여 최상위 template 값을 coffee-v3로 지정한다. id와 파일명을 맞춘다. template이 없는 v0.2 형식은 기존 배치와 base.css를 사용한다.
- 공통 배치와 색상은 templates/coffee/theme.css와 accent.css에 있다. 특정 차시만 필요한 예외는 lessons/차시ID.css에 둔다. engine에는 차시별 문구와 문항을 넣지 않는다.
- 설명 화면의 layout은 A(사진과 짧은 설명), B(비정형 사진과 문화), C(개념 패널)를 지원한다. focusWord와 focusBody는 각각 제목과 본문에 있는 강조어다. titleBreak는 첫 줄 문구, bodyBreak는 본문 첫 줄의 마지막 구절이다. 표지는 coverLabel과 trail, 영상은 videoGuide를 지정할 수 있다.
- 사진 퀴즈의 images와 options를 같은 순서로 2개 또는 4개 제공한다. 사진은 원본 비율을 유지한다. revealButton은 교사 공개 버튼을 표시하고 revealHint는 공개 단계에 hint를 보여 준다. retry가 있는 퀴즈는 재도전에 포함된다. 같은 보기와 정답을 사용할 수 있는 질문으로 지정한다.
- 순서 활동의 order는 0부터 시작하는 보기 순열이고 hints는 단계별 단서다. 개별 선택은 화면별로 유지된다. group은 사진과 captions를 사용하는 비교 묶음이다.
- 지리 지도는 info에 point 배열 [표시명, 경도, 위도, 가로 이동량, 세로 이동량]을 설정한다. atlasTitle, atlasAlt, atlasLabel과 references는 차시 데이터에서 설정한다. 첫 지도 지점으로 이동하는 버튼과 지도에서 상세 화면으로 진입하는 단계를 구분한다. 사진 기반 map과 zoom도 지원한다.

## 검수

기본 설치에 numpy를 추가한다. 아래 명령은 저장소 루트에서 실행한다.

```sh
python -m pip install pillow playwright numpy
python -m playwright install chromium
python validation/check.py check
python validation/cache_test.py
python validation/check.py lesson01
python validation/lesson01_test.py
python validation/visual_quiz.py
python validation/area.py lesson01
```

check.py는 조립과 경로 검사 및 캡처를 실행한다. 검수 중 출력되는 디자인 경고와 캡처를 모두 검토한다. 사진 내부 여백이나 배경 분할은 자동 검사만으로 전부 판별할 수 없다. area.py는 상단과 사진을 제외하고 기본 화면별 색상 및 면적 합계를 추정한다. 지도는 상세 상태를 측정한다. lesson01_test와 visual_quiz는 1차시 전용이다. 새로운 수업은 별도 경로표와 활동 검사를 추가한다.

RC3 확인 범위는 기존 시험 10화면(순차 17, 자유 15)과 1차시 30화면(순차 53, 자유 43)이다. 두 모드에서 효과 켬과 끔, 이미지 오류 후 재시도와 오프라인 복구를 검사했다. 2~9차시를 재조립하지 않았다.

## 이전 버전 기록

## 교육 공통엔진 0.2.0 · PC 검증판

기존 1~9차시는 그대로 유지한다. check는 9차시에서 가져온 예시와 기술 검증용 활동이다. 새 강의나 1차시 리마스터가 아니다. 테스트 화면을 강의 목록에 등록하지 않는다.

## 구성

- engine/ui.js와 animation.js는 9차시의 16:9 축척, 두 줄 정렬과 효과 제어를 재사용한다. core.js와 activity.js는 진행 경로, 복귀, 실제 응답과 시범을 구분한다.
- templates/shell.html은 수업 조작바, layout.js는 데이터에 따른 화면 배치, coffee/theme.css는 과목 색과 크기를 맡는다.
- lessons/check.json은 원본 데이터 예시다. 차시 이름은 lesson10 등의 lesson과 숫자 조합으로 정하고 파일명과 id를 일치시킨다. subject는 과목 폴더와 일치시킨다. home은 차시 목록 주소다.
- assets/coffee/image_catalog.json에는 기존 9차시에서 추출한 WebP 24개와 원본에 남아 있던 출처 정보가 있다. map은 9차시용 생성 원본과 대조했다. 각설탕 사진의 저작자를 수정했다. 이미지별 표기는 assets/coffee/CREDITS.md에서 확인한다. 외부 게시 전에 사진별 조건과 표기를 확인한다. 사용 이력 09는 원본 수록을 뜻한다.
- 배포물에 CSS와 JS를 조립하므로 공통 코드 수정 후 영향받는 차시는 다시 조립하고 검수한다. 외부 이미지에는 내용 해시를 붙인다. 이미지 경로가 같고 해시가 같으면 준비된 캐시를 가져온다.
- check.html은 메인 목록으로 이동하는 외부 링크가 있다. 외부 영상과 목록은 인터넷 연결이 필요하다. 오프라인은 같은 브라우저와 동일 주소에서 준비 완료 표시 후에 사용한다. 캐시를 지우거나 브라우저에서 저장 공간을 회수하면 다시 준비해야 한다.

## 제작 담당자용 실행법

Python 3.10 이상에서 프로젝트 루트 기준으로 실행한다. 검수에는 Pillow, Playwright, Chromium이 필요하다. Chromium이 별도로 설치된 경우 BROWSER_PATH로 실행 파일을 지정한다.

```sh
python -m pip install pillow playwright
python -m playwright install chromium
python tools/build.py check
python tools/build.py check --inline
python validation/check.py check
python validation/cache_test.py
python tools/changes.py
```

site는 혼합형 출력, review는 인터넷 없이 직접 열 수 있는 단일 HTML 출력이다. site는 HTTPS 또는 localhost에서 제공한다. 로컬 테스트는 python -m http.server 8000 --bind 127.0.0.1 --directory site 실행 후 http://127.0.0.1:8000/engine-preview/check.html 로 확인한다. 서비스 워커는 해당 폴더 이하에 적용되므로 기존 서비스 워커가 있는 환경은 통합 전 충돌을 점검한다. 배포 전에는 별도의 빈 출력 폴더를 사용하고 시험용 파일을 제외한다.

## 데이터 작성

각 pages 항목은 고유 id, type, title, note를 가진다. notes 배열은 세부 정지 단계별 노트를 덮어쓴다. 배열 순서가 기본 경로다.

| type | 추가 필드 |
|---|---|
| cover, info, summary | text, image, 선택적인 유튜브 url |
| map | image, 다음 확대까지 전체 화면에서 정지 |
| zoom | 같은 image, focus 배열에 가로와 세로 백분율 및 배율, text |
| cards | images와 options를 같은 개수로 지정하는 의견 활동 |
| steps | options 순서대로 누적 시범 및 직접 참여 |
| process | images, options, details 순서가 같은 과정 사진과 설명. 2~3개 권장 |
| quiz | options, 0부터 시작하는 answer, hint, reason |

필기 문제는 직접 정답을 맞히면 다음에서 시범을 반복하지 않는다. 오답 재시도, 공개 후 연습, 첫 응답은 구분한다. 점수는 브라우저별로 보관한다. 별도 학생 계정이나 통합 성적 관리 기능은 없다. 목차 아래에서 해당 차시 문제은행을 연다.

## 이미지와 변경 파일

python tools/register.py incoming.json 은 명세 배열을 받아 WebP 변환, 내용 기반 이름 부여, 카탈로그 등록을 한다. 주제와 출처는 사람이든 제작 도우미든 원본을 보고 입력해야 한다. 경로는 명세 파일 기준이다. 사용 예시는 아래와 같다.

```json
[{"subject":"coffee","category":"beans","file":"sample.jpg","author":"촬영자명","source":"원본 주소","license":"확인한 이용 조건","alt":"생두","used":["10"],"max_side":2400,"quality":88}]
```

tools/changes.py는 site 파일 해시를 candidate.json에 기록한다. 게시가 끝난 목록만 별도로 보관한 뒤 다음 회차에 python tools/changes.py published.json 으로 비교한다. 누락은 검토용으로만 표시하며 삭제하거나 업로드하지 않는다.

## 검수 범위

validation/check.py는 오프라인 새로고침 후 두 모드와 효과 켬 및 끔을 조합하여 정지 순서, 이미지, 진행률, 노트, 기본 글자 크기, 넘침, 진행바 색상, 두 줄 길이, 주요 버튼 겹침을 점검한다. inspection.jpg는 전체 축소 보기다. check에만 지도 이탈, 원위치, 효과 중단, 전체화면, 시범과 기록 보존 등 추가 시나리오가 있다. 새 차시에는 해당 수업 설계표에 맞춘 경로 대조와 개별 활동 검사를 추가한다. 배치 균형, 이미지의 의미, 두 줄 구성, 색상과 전환 품질은 시각 검수한다. 공통 코드 변경 시 전체 재검수한다.

동일 사진을 과정표 내부에서 이동·축소하는 모핑을 지원한다. 임의의 두 사진 사이 모핑, 과목별 신규 활동, 별도 모의시험, GitHub 원격 자동 게시 기능은 포함하지 않는다. 변환·조립·검사는 제작용이며 학생 PC에는 설치할 필요가 없다.


## 0.2.0 변경과 검증

- [엔진 시험 페이지](engine-preview/check.html)는 정규 차시 목록과 분리했다. 이 경로의 서비스 워커만 등록한다. 기존 차시와 메인에 스크립트를 추가하지 않는다.
- validation/check_routes.json을 미리 정의한 경로로 사용한다. 새 차시에는 validation/lessonNN_routes.json을 작성한다. 지정 경로가 없으면 자동 추론 경로만 검사하므로 설계표와의 대조는 별도로 한다.
- 시험 데이터는 10개 화면으로 구성했다. PC Chromium에서 순차 진행 17단계와 자유 탐색 기본 경로 15단계를 전환 효과 켬·끔으로 검사했다. 상단의 녹색 체크는 저장 완료, 황색 점은 준비 중, 붉은 회전 화살표는 다시 시도다.
- 새 버전은 준비 완료 후에만 오프라인 경로로 사용한다. cache_test.py는 복사한 임시 사이트에서 이미지 응답 실패를 재현한다.
- 변경 목록에 포함된 파일만 게시한다. 시험 페이지의 배포 위치는 site/engine-preview/를 저장소의 engine-preview/로 복사한 결과다. 같은 저장소의 assets/를 참조한다. 검토본은 배포용 디렉터리에 추가하지 않는다.
- 원본 코드의 버전은 커밋과 조립된 data.engine으로 구분한다. 이미지 등록 시 실제 저작자, 이용 조건과 출처를 사용한다. 새 과목은 해당 과목의 테마와 카탈로그를 따로 둔다.

