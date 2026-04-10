Phase 1: 환경 구축 및 정적 렌더링
[x] 프로젝트 폴더 생성 및 기본 파일(index.html, style.css, script.js) 연결 <- requirement: 기술스택

[x] HTML 내 <canvas> 태그 생성 및 CSS를 이용한 중앙 정렬 레이아웃 설정 <- requirement: 디자인요구

[x] JS에서 Canvas Context(2d) 설정 및 배경색 채우기 <- requirement: 기술스택

[x] 10x10 격자 데이터를 담을 2차원 배열 초기화 (0으로 채우기) <- requirement: 필수기능(격자 시스템)

[x] 보드 배열을 순회하며 빈 칸(격자 선) 그리기 함수 구현 <- requirement: 필수기능(격자 시스템)

[x] 블록 모양 데이터를 담을 상수 객체 정의 (1x1, 1x5, L자 등) <- requirement: 필수기능(다양한 블록 알고리즘)

Phase 2: 블록 생성 및 UI
[x] 하단 대기열(Slot) 3개를 그릴 영역 Canvas 좌표 설정 <- requirement: 디자인요구(UI 구성)

[x] 무작위 블록 3개를 선택하여 대기열 배열에 할당하는 함수 작성 <- requirement: 필수기능(블록 생성)

[x] 대기열에 있는 블록들을 하단 영역에 렌더링하기 <- requirement: 필수기능(블록 생성)

[x] 현재 점수와 최고 점수를 화면 상단에 텍스트로 표시 <- requirement: 디자인요구(UI 요소)

Phase 3: 드래그 앤 드롭 기초 (Interaction)
[x] mousedown 이벤트로 클릭한 위치가 대기열 블록 위인지 판정 <- requirement: 필수기능(드래그 앤 드롭)

[x] mousemove 이벤트로 선택된 블록이 마우스 커서를 따라오게 하기 <- requirement: 필수기능(드래그 앤 드롭)

[x] 블록 이동 시 Canvas 전체를 지우고 다시 그리는 게임 루프(RequestAnimationFrame) 연결 <- requirement: 기술스택

[x] mouseup 시 블록을 원래 위치로 되돌리는 스냅 백(Snap-back) 로직 <- requirement: 필수기능(드래그 앤 드롭)

Phase 4: 배치 로직 및 게임 규칙
[x] 블록을 보드 위에 올렸을 때 격자 좌표(Row, Col)로 변환하는 함수 <- requirement: 필수기능(드래그 앤 드롭)

[x] 해당 위치에 블록을 놓을 수 있는지 중첩 확인(Collision Check) 함수 <- requirement: 필수기능(드래그 앤 드롭)

[x] 보드에 블록 배치 시 2차원 배열 값을 블록 색상 값으로 변경 <- requirement: 필수기능(라인 제거)

[x] 배치가 완료된 대기열 슬롯을 비우고, 3개 모두 비면 새로 생성 <- requirement: 필수기능(블록 생성)

Phase 5: 라인 제거 및 점수 시스템
[x] 가로 줄이 꽉 찼는지 검사하여 해당 줄 제거하는 함수 <- requirement: 필수기능(라인 제거)

[x] 세로 줄이 꽉 찼는지 검사하여 해당 줄 제거하는 함수 <- requirement: 필수기능(라인 제거)

[x] 제거된 줄 수에 따라 기본 점수 가산 로직 <- requirement: 필수기능(점수 및 콤보)

[x] 연속 제거(Combo) 횟수 카운트 및 가중치 점수 계산 <- requirement: 필수기능(점수 및 콤보)

[x] localStorage에서 최고 점수 불러오기 및 갱신 로직 <- requirement: 필수기능(데이터 유지)

Phase 6: 게임 마무리 (Polish)
[x] 매 배치 후 남은 블록을 보드 어디에도 놓을 수 없는지 체크 <- requirement: 필수기능(게임 오버)

[x] 게임 오버 시 'Game Over' 메시지와 최종 점수 팝업 출력 <- requirement: 필수기능(게임 오버)

[x] 배치 가능 위치에 미리보기(Ghost/Highlight) 표시 추가 <- requirement: 디자인요구(시각적 효과)