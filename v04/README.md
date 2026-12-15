# 커피교육 공통 엔진 v0.4 · 4차

2026년 12월 15일　｜　4 / 5　｜　통합 검수 및 성능 최적화

## 바로 실행

PC에서 Coffee_Engine_P4.html을 열면 25개 장면이 들어 있는 효과 실험실이 시작된다. 설치와 인터넷 연결 없이 작동한다. 처음 나오는 10번 레버를 움직이면 사진·설명·진행 막대가 함께 바뀐다. 2번에서 베트남을 먼저 고른 뒤 다음을 두 번 누르면 전체 지도와 브라질로 이어진다. RC7 비교에서 이전 엔진의 진행 방식도 확인할 수 있다.

- **A/B 비교**에서 각 화면의 효과와 글자 크기를 따로 바꾼다. 연동을 끄면 화면별로 조작할 수 있다. 배속은 실험실에서만 적용한다.
- 방향키와 PageUp·PageDown으로 이동한다. N키로 강의자 노트를 열고 닫는다. 왼쪽 1번은 문제은행에서 끝나는 미니 수업이며 정규 1차시와 구분한다.
- 초기화, 새로고침, 단일 화면과 비교 화면 간 전환은 시연용 기록을 지운다. 목차에서 다른 장면을 고르면 기존 기록을 유지한다. 정규 수업 기록에는 쓰지 않는다.
- Coffee_Engine_P4_Report.html에서 일반 조건과 CPU 4배 감속 조건을 바꿔 본다. 실측값과 경고 판정은 VALIDATION.md와 validation/results에 있다.

## 적용 범위

사용자 결정에 따라 이전 계획의 개인 편집기 항목을 제외했다. 4차에서 공통 엔진의 호환성, 화면, 성능 및 복구를 검사했다. 5차의 최종 기준 확정과 지침 반영은 남아 있다. 제작 지침 v3.38과 지도계획 v2, 공개 자료는 유지했다. 과거 진행표가 들어간 README_P2, README_P3, VALIDATION_P2, VALIDATION_P3 문서는 해당 시점의 기록이다.

| 위치 | 용도 |
|---|---|
| engine | 수업 진행·노트·입력·전환·캐시와 선택 효과 |
| lab | 독립 실험실과 RC7 지도 비교. 일반 수업에 비교 조작부가 들어가지 않는다. |
| templates, themes | 공통 레이아웃, 커피과목 배색, 두 가지 글자 설정 |
| contracts | 모듈과 수업 설계 명세. 편집기 항목은 제외했다. |
| examples | 기능 검사용 9화면과 실험실용 25화면의 원본, 사진 10개와 출처 목록 |
| tools | 단독 HTML, 웹 시험본, 묶음 조립 및 보고서 생성 |
| validation | 기능·디자인·성능 검사 코드, 경로 기준, 측정 원자료 |
| CHANGES.json, SHA256SUMS.txt | 3차 대비 소스 변경 및 현재 파일 확인값 |

## 같은 파일 다시 만들기

압축을 새 폴더에 풀고 루트에서 Python 3.10 이상을 사용한다. 아래 파일 생성 명령에는 별도 패키지가 필요 없다.

```sh
python tools/lab.py
python tools/build.py workshop
python tools/build.py preview --inline
python tools/build.py preview
python tools/report.py
```

실험실과 보고서는 out/review에 생성된다. out/site/lab/index.html은 단독 실험실의 사본이다. 웹 플레이어만 시험하려면 아래 명령으로 로컬 서버를 시작하고 http://127.0.0.1:8080/lab/workshop.html 을 연다. 준비 표시가 뜬 뒤 같은 브라우저·주소에서 오프라인 열기를 시험한다. 사이트 저장소를 지우거나 다른 기기에서 열면 새로 준비해야 한다. 외부 출처와 유튜브 링크는 인터넷이 필요하다.

```sh
python -m http.server 8080 --bind 127.0.0.1 --directory out/site
```

## 검사 재현

```sh
python -m pip install playwright Pillow jsonschema
python -m playwright install chromium
python validation/preflight.py
python validation/pool_test.py
python validation/browser.py observed.json out/review/workshop.html out/review/preview.html
python validation/controls.py
python validation/fixture.py
python validation/layout.py
python validation/motion.py
python validation/theme_test.py
python validation/interaction.py
python validation/lab_routes.py
python validation/lab_geometry.py
python validation/cache_test.py
python validation/report_test.py
python validation/routes_compare.py
```

별도 Chromium을 사용할 때는 BROWSER_PATH 환경 변수에 실행 파일을 지정한다. routes_compare는 저장해 둔 4차 전체 관측값을 이전 기록과 비교한다. performance는 3차 개발본에서 lab과 workshop 웹 플레이어를 먼저 생성한 다음 실행한다. 아래 명령은 새 측정 파일을 만들며 4차 원자료를 덮어쓰지 않는다.

```sh
python validation/performance.py ../p3 new-measurements.json 5
```

### 정규 차시를 이용한 호환성 검사

실제 수업 원본과 1~6차시 임시 조립본은 이 개발 묶음에 포함하지 않았다. 별도 시험 원본에서 각 폴더에 lessons/lessonNN.json, 필요한 CSS, assets/coffee/image_catalog.json과 사진이 있으면 다음 형식으로 만든다. 출력은 새 폴더에서만 허용한다.

```sh
python tools/batch.py new-test lesson01=inputs/1 lesson02=inputs/2
python validation/web_batch.py new-test prior-test/site
```

같은 과목·확장자에서 SHA-256 전체가 일치한 사진만 공유한다. HTML은 기존 식별자와 출처를 유지하고 표시 주소만 공유 파일을 가리킨다. 같은 경로에 서로 다른 원본이 있으면 중단한다. 새 폴더의 manifest.json에서 실제 경로, 사용처와 용량을 확인한다. 웹 시험본은 lab 폴더에 한정하며 수업 메뉴와 연결하거나 공개하지 않았다. 1~6차시의 기존 파일을 덮어쓰거나 지우지 않는다.

실제 수업 사본을 이용한 추가 검사는 validation/answers.py와 controls.py에 시험용 단독 HTML 폴더를 전달한다. compatibility.py는 별도 보관한 RC7 소스, 차시별 사본을 담은 입력 폴더, 시험용 단독 HTML 폴더를 순서대로 받는다. 실습용 사진의 원출처와 이용 조건은 examples/assets/coffee/image_catalog.json에 있다. 이 검수는 기존 사진의 이용 허락 범위를 확대하지 않는다.

### 복구

실험실을 이전 버전으로 되돌릴 때는 보관한 Coffee_Engine_P3.html을 연다. 소스는 별도 폴더에 보관한 3차 개발본 전체로 복원한다. 웹 시험본은 이전 빌드의 HTML·사진·워커를 같은 버전으로 맞춰 새 폴더에서 확인한다. 공개용 서버에 적용한 변경은 없다.
