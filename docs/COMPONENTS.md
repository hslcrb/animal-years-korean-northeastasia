# 21st.dev 컴포넌트 활용 기록

확인일: 2026년 12월 7일, 한국 시각 기준.

복잡했던 학습 화면을 천간 가로축과 지지 세로축의 한 시각화로 정리하면서, 연결선과 단계별 안내의 참조는 21st.dev에서 찾은 다음 두 컴포넌트로 한정했다. 검색 설명만 참고한 것이 아니라 해당 커넥터로 실제 컴포넌트 코드와 데모 코드를 읽었다. 원본 TSX 전체와 조회 메타데이터는 배포 저장소에 넣지 않는다. 교육 내용의 공식 자료는 [SOURCES.md](./SOURCES.md)에서 별도로 다룬다.

## 1. 실제 코드를 이식한 연결선

| 항목 | 값 |
|---|---|
| 이름 | Klyv Animated Beam |
| 저자 | klyv-ui |
| 원본 저작권자 | 2026 Klyv contributors |
| 공개 출처 | https://21st.dev/@klyv-ui/components/klyv-animated-beam |
| Demo ID / 이름 | 38286 / Default |
| Component ID | 21479 |
| 확인한 라이선스 | 원본 코드에 포함된 MIT License |
| 이식 파일 | [src/connections.mjs](../src/connections.mjs) |
| 보존한 허가문 | [klyv-animated-beam-MIT.txt](../public/licenses/klyv-animated-beam-MIT.txt) |

원본의 다음 코드를 native ESM 함수로 이식했다.

- `centreIn(containerRect, nodeRect)`: 요소의 경계 상자 중심을 컨테이너 좌표로 옮기는 계산을 유지했다. TypeScript의 타입 표기만 제거하고 named export로 제공한다.
- `quadraticPath(start, end, curvature = 60)`: 두 점의 중점에서 선분의 수직 방향으로 제어점을 이동시키는 원본 수식과 SVG `Q` 경로를 유지했다. React state 갱신 대신 경로 문자열을 반환한다. 곡률 0은 직선이며 양수와 음수는 휘어지는 방향을 바꾼다.
- `observeConnections(container, elements, measure)`: 원본의 `ResizeObserver`와 창 크기 변화 감시를 DOM 함수로 옮겼다. 여러 연결점의 관찰을 한 번에 등록하고 같은 요소의 중복 등록을 피한다. 글꼴 준비·추가 로딩 완료 때 다시 측정하며, 반환된 cleanup은 관찰과 이벤트를 해제한다. 정리 후 끝나는 글꼴 준비 작업도 콜백을 실행하지 않는다.

원본의 React hook, JSX, theme CSS, `cn` 도우미 및 데모 전용 아이콘·레이아웃 컴포넌트는 가져오지 않는다. 위 함수는 브라우저 기본 SVG·DOM으로 사용하며 추가 npm 의존성이 없다. 꺾인 L자 연결 경로, 천간·지지 데이터, 정답 판정, 다섯 색의 학습 표현은 이 프로젝트의 구현이다. 원본 컴포넌트가 육십갑자 학습 규칙을 제공한 것처럼 표시하지 않는다.

`src/connections.mjs`의 맨 위와 배포되는 라이선스 파일에 원본의 MIT 저작권·허가·면책문을 그대로 보존한다. 이후 이식 코드를 수정해도 해당 고지를 제거하지 않는다.

## 2. 안내 방식을 참고한 독립 구현

| 항목 | 값 |
|---|---|
| 이름 | Product Tour |
| 저자 | laziekiki |
| 공개 출처 | https://21st.dev/@laziekiki/components/product-tour |
| Demo ID / 이름 | 26918 / Default |
| Component ID | 13550 |
| 원본 형태 | React와 framer-motion을 사용하는 단계별 안내 |
| 라이선스 확인 범위 | 반환 코드·메타데이터에 명시적인 라이선스 없음 |

원본을 읽으며 실제 학습 대상을 따라가는 밝은 영역, 주변을 어둡게 하는 overlay, 남은 화면 공간에 따라 움직이는 설명 상자, 이전·다음·닫기와 단계 표시의 관계를 확인했다. 이 화면 구성 방식을 참고해 프로젝트의 안내를 독립적으로 작성한다. 원본 전체나 원본 TSX의 상당한 부분을 복사해 배포하지 않으며, 이 코드에 MIT 라이선스가 확인되었다고 표기하지 않는다.

학습자는 안내 중에도 밝게 강조된 천간·지지를 직접 눌러야 하므로, 원본의 전체 입력 차단을 그대로 따라 하지 않는다. 연습 단계에서는 요구한 연결이 이루어졌을 때 진행하도록 설계한다. 입력 요소에서 Enter를 누를 때 무조건 다음 설명으로 넘어가지 않도록 하고, 안내를 닫으면 시작한 위치로 포커스가 돌아가게 한다. 작은 화면에서 한글 설명이 여러 줄로 바뀌는 경우와 움직임 줄이기 설정도 별도로 확인한다.

이 안내를 위해 React, framer-motion 또는 다른 컴포넌트 라이브러리를 추가하지 않는다. 21st.dev 원본을 읽어 얻은 화면 구성과 사용 흐름의 참고, 실제 MIT 코드의 이식을 위와 같이 구분해 기록한다. 계정 등급·조회 한도·결제 정보는 제품 코드나 공개 문서에 포함하지 않는다.
