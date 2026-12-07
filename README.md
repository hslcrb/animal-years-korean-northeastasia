# 육십갑자 · 직접 잇기

[![버전 2.0.0](docs/badges/version.svg)](package.json)
[![Cloudflare Workers · main 자동 배포](docs/badges/deploy.svg)](docs/OPERATIONS.md)
[![검증 기록: 계산 14 · 현재 화면 14 · 초기 화면 14](docs/badges/checks.svg)](docs/DEVELOPMENT.md)
[![공식 자료 10건](docs/badges/sources.svg)](docs/SOURCES.md)
[![초기 버전 V1 보존](docs/badges/legacy.svg)](https://interactive.art.sexagenary-cycle.rhee.life/legacy/)
[![제작 계기: 2026년 12월 7일 5교시 수업](docs/badges/classroom.svg)](docs/PROJECT_STORY.md)

**[학습 화면](https://interactive.art.sexagenary-cycle.rhee.life/) · [구버전](https://interactive.art.sexagenary-cycle.rhee.life/legacy/) · [접속 안내](docs/DOMAINS.md) · [운영 안내](docs/OPERATIONS.md) · [문서 목록](docs/README.md) · [개발기](docs/DEVELOPMENT.md)**

배지는 프로젝트 구성과 2026년 12월 7일에 완료한 검증 기록을 표시합니다. 실제 운영 커밋은 [version.json](https://interactive.art.sexagenary-cycle.rhee.life/version.json)에서 확인할 수 있습니다.

## 시작은 5교시 수업

**2026년 12월 7일 5교시, 선생님의 육십갑자 가르침과 직접 해 보라는 권유에서 감명과 영감을 받아 시작한 프로젝트입니다.** 수업에서 배운 규칙을 손으로 연결하며 확인할 수 있는 학습 아트로 만들었습니다. 첫 원형 다이얼에서 지금의 연결판으로 바뀐 과정도 [제작 계기](docs/PROJECT_STORY.md)에 남깁니다.

## 프로젝트

저장소는 `hslcrb/animal-years-korean-northeastasia`이며, 초기 원형 다이얼의 이름은 **간지의 시간**입니다.

**가로의 천간 10개와 세로의 지지 12개를 직접 이어 보는 학습 아트**입니다. 선택한 동물과 짝을 이루는 다섯 간지를 파스텔 선으로 살펴보고, ‘직접 잇기’에서 천간과 지지를 골라 연결합니다. 설명은 필요한 순간에 짧게 보여 주고 공식 자료는 별도 창에서 확인합니다.

[![천간 가로축과 지지 세로축, 다섯 파스텔 연결선으로 보는 육십갑자](docs/preview-v2.png)](https://interactive.art.sexagenary-cycle.rhee.life/)

기존 원형 다이얼, 문화권 비교, CSV, 퀴즈는 [초기 버전 `/legacy/`](https://interactive.art.sexagenary-cycle.rhee.life/legacy/)에 그대로 보존합니다. 초기 앱의 JavaScript 네 파일은 커밋 `9e3aee0e3263b5e927fc40b4b88a89a2ac98df49`와 동일합니다. 현재 화면과 초기 화면은 각자의 HTML·CSS·JavaScript를 사용하고 자체 호스팅 글꼴을 공유합니다.

## 접속 주소와 현재 상태

**현재 연결판과 구버전을 세 주소에서 제공합니다.** GitHub `main` 변경을 Cloudflare Workers Builds가 감지해 자동 배포합니다. 확인 시각별 커밋·빌드·HTTPS 검증 결과는 [개발기](docs/DEVELOPMENT.md), 한글 주소와 연도 공유 예시는 [도메인·접속 안내](docs/DOMAINS.md), 유지보수 절차는 [운영 안내](docs/OPERATIONS.md)에 정리했습니다.

| 주소 | 현재 버전 | 초기 버전 |
|---|---|---|
| 영문 대표 | [interactive.art.sexagenary-cycle.rhee.life](https://interactive.art.sexagenary-cycle.rhee.life/) | [/legacy/](https://interactive.art.sexagenary-cycle.rhee.life/legacy/) |
| 육십갑자 | [육십갑자.rhee.life](https://xn--539am74bh4c0m.rhee.life/) | [/legacy/](https://xn--539am74bh4c0m.rhee.life/legacy/) |
| 십이간지 | [십이간지.rhee.life](https://xn--s39al84bmgdixc.rhee.life/) | [/legacy/](https://xn--s39al84bmgdixc.rhee.life/legacy/) |

육십갑자의 영어 표현은 **sexagenary cycle**입니다. 한글 도메인은 Base64가 아닌 IDNA 퓨니코드로 처리합니다.

| 한글 호스트 | DNS에서 사용하는 호스트 |
|---|---|
| `육십갑자.rhee.life` | `xn--539am74bh4c0m.rhee.life` |
| `십이간지.rhee.life` | `xn--s39al84bmgdixc.rhee.life` |

## 학습과 자료

| 모드 | 조작 | 읽는 방법 |
|---|---|---|
| 살펴보기 | 연도 입력·슬라이더·이전/다음 해·12년/60년 이동 | 선택한 천간의 열과 지지의 행이 만나는 곳에서 간지를 확인합니다. 같은 지지와 짝을 이루는 다섯 이름을 연결선으로 비교합니다. |
| 직접 잇기 | 제시된 짝에 맞춰 천간에서 지지로 드래그하거나 두 항목을 차례로 선택 | 맞는 짝이면 연결을 확인하고 다음 단계로 진행합니다. 만나지 않는 조합에는 짧은 이유를 보여 줍니다. |
| 공식 자료 | 자료 버튼으로 설명 창 열기 | 천간·지지의 뜻, 설·입춘 기준, 공식 기관의 원문을 확인합니다. |

드래그가 어려운 환경에서는 버튼 선택과 키보드를 사용합니다. 탐색 연도는 **1900~2100년**입니다. 오색 선은 전통 오행의 관계를 구분하는 화면 표현이며, 사람의 성격이나 운명을 판정하는 지표가 아닙니다.

## 왜 120칸에 60개의 이름이 있나요?

천간은 `갑·을·병·정·무·기·경·신·임·계`, 지지는 `자·축·인·묘·진·사·오·미·신·유·술·해`입니다. 천간 10개와 지지 12개를 교차시키면 후보는 120칸이지만, 육십갑자는 갑자에서 출발해 두 순서를 **동시에 한 칸씩** 움직여 만나는 60개의 짝입니다. 나머지 칸에 없는 간지를 만들어 넣지 않습니다.[¹](docs/SOURCES.md)

동물의 띠는 지지에 대응하므로 12년 뒤에 돌아옵니다. 천간과 지지 두 글자가 모두 같은 간지는 60년 뒤에 돌아옵니다. 같은 동물에 다섯 가지 간지가 대응하는 것도 이 순환에서 확인할 수 있습니다.[¹](docs/SOURCES.md)

예를 들어 2026년의 대표 간지는 **병오丙午**입니다. 가로의 병丙과 세로의 오午가 만납니다. 병은 전통적으로 불·붉은색, 오는 말에 대응합니다.[¹](docs/SOURCES.md)

¹ 자료 제목, 기관, 원문 URL과 해석 범위는 [공식 자료 검증 기록](docs/SOURCES.md)에 정리했습니다.

## 연초 생일과 문화권 비교

연도 탐색은 **그 연도의 대표 간지**를 보여 줍니다. 음력 연도는 설날에 바뀌고 사주의 연주는 입춘을 기준으로 삼으므로, 연초 생일의 띠는 실제 날짜와 적용할 기준을 함께 확인해야 합니다. 2026년 설날은 양력 2월 17일입니다.[¹](docs/SOURCES.md) 날짜 변환은 [한국천문연구원 음양력변환계산](https://astro.kasi.re.kr/life/pageView/8)으로 연결합니다.

현재 연결 화면은 한국의 대표 동물 표현을 사용합니다. 한국·중국·일본과 동남아시아의 비교 사례인 베트남을 살펴보려면 [초기 버전의 문화권 비교](https://interactive.art.sexagenary-cycle.rhee.life/legacy/#animals)를 이용하세요. 모든 지역의 동물 표현이나 달력 경계가 같다는 뜻은 아닙니다.

## 초기 버전을 보존한 범위

원형 다이얼, 재생·정지, 10·12·60칸 순환 실험, 조합 선택, 열두 동물과 문화권 비교, 60갑자표와 CSV, 5문항 퀴즈, 연도 공유, 출처와 생일 기준 설명을 `/legacy/`에서 이용할 수 있습니다. 새 화면 링크를 추가했고, 원래 기능과 학습 내용은 유지했습니다.

- [초기 버전 사용 안내](legacy/README.md)
- [초기 버전 설계 기록](legacy/DESIGN.md)
- [현재 화면 설계](docs/DESIGN.md)
- [전체 개발기](docs/DEVELOPMENT.md)
- [에이전트 작업 지침](AGENTS.md)

초기 버전의 사용 안내와 설계 문서는 이전 원문의 내용을 보존한 기록입니다. 그 안의 운영 확인 시각은 해당 당시의 증거이며, 현재 최신 배포를 뜻하지 않습니다.

## 21st.dev에서 가져와 개조한 구성

[Klyv Animated Beam](https://21st.dev/@klyv-ui/components/klyv-animated-beam)의 MIT 좌표·SVG 곡선·재측정 코드를 native ESM으로 이식했습니다. [Product Tour](https://21st.dev/@laziekiki/components/product-tour)의 밝은 안내 영역과 따라가는 설명 상자 구성을 참고해, 실제 연결 동작에 응답하는 안내를 독립 구현했습니다. 새 컴포넌트 참고 출처는 이 두 가지이며 별도 프레임워크를 추가하지 않았습니다. [정확한 활용 범위와 라이선스](docs/COMPONENTS.md)를 남깁니다.

## 공식 자료와 자산

국립중앙박물관, 한국학중앙연구원, 우주항공청, 한국천문연구원, 홍콩천문대, 국가유산진흥원, 도쿄국립박물관 등의 공개 자료를 참고한 독립 학습 작품입니다. 해당 기관의 인증·후원을 받았다는 의미는 아닙니다. 상세 범위는 [docs/SOURCES.md](docs/SOURCES.md)에서 확인할 수 있습니다.

한글과 영문의 기본 글꼴은 **Pretendard GOV Variable**입니다. 공식 서브셋과 SIL OFL을 함께 자체 호스팅하며, [글꼴 출처·파일 검증·문자 추가 안내](public/fonts/README.md)를 제공합니다. 앱의 기본 조작은 외부 CDN을 호출하지 않습니다.

## 문서 바로 찾기

| 궁금한 내용 | 문서 |
|---|---|
| 어디에서 시작됐나요? | [수업에서 시작한 제작 계기](docs/PROJECT_STORY.md) |
| 한글 주소·구버전·연도 링크는 어떻게 쓰나요? | [도메인과 접속 안내](docs/DOMAINS.md) |
| main 자동 배포와 운영 버전은 어떻게 확인하나요? | [배포와 운영 안내](docs/OPERATIONS.md) |
| 어떤 자료를 근거로 만들었나요? | [공식 자료와 해석 범위](docs/SOURCES.md) |
| 화면을 왜 이렇게 바꿨나요? | [현재 화면 설계](docs/DESIGN.md) |
| 21st.dev의 어떤 코드를 가져왔나요? | [컴포넌트 출처·개조·라이선스](docs/COMPONENTS.md) |
| 구현·수정·검증·배포의 전체 과정은? | [세부 개발기](docs/DEVELOPMENT.md) |

전체 경로와 문서 읽는 순서는 [문서 목록](docs/README.md)에서도 확인할 수 있습니다.

## 로컬 실행과 검증

Node.js **22 이상**을 사용합니다. npm 런타임 패키지 의존성은 없습니다.

```sh
git clone https://github.com/hslcrb/animal-years-korean-northeastasia.git
cd animal-years-korean-northeastasia
npm run dev
```

현재 화면은 [http://localhost:4173](http://localhost:4173), 초기 화면은 [http://localhost:4173/legacy/](http://localhost:4173/legacy/)에서 확인합니다.

| 명령 | 역할 |
|---|---|
| `npm test` | 천간·지지의 순환, 전체 60개 조합, 경계와 잘못된 입력 검증 |
| `npm run build` | 현재 화면과 `legacy/`를 함께 `dist/`로 복사, 배포 커밋을 담은 `version.json` 생성 |
| `npm run check` | 문법·계산 테스트·정적 빌드 확인 |
| `node scripts/verify-browser.mjs` | 현재 화면의 선택적 Chromium 조작 검증 |
| `node scripts/verify-legacy.mjs` | 초기 화면의 기존 14개 Chromium 회귀 검증 |

브라우저 검증은 Playwright와 Chromium이 있는 개발 환경에서 실행하는 선택적 도구이며 운영 의존성에 포함하지 않습니다. `PLAYWRIGHT_MODULE_PATH`, `CHROMIUM_PATH`로 기존 도구 경로를 지정할 수 있습니다. `SITE_URL`을 지정하면 해당 호스트를 확인하며, 초기 버전 검증은 자동으로 `/legacy/`를 대상으로 합니다. 두 검증은 기본 로컬 포트가 같으므로 순차 실행합니다. 초기 화면의 캡처와 CSV는 `test-results/legacy/`에 생성합니다.

계산 모델의 최초 14개 테스트는 그대로 유지합니다. 개편 과정에서 `/legacy/`의 기존 14개 실제 브라우저 검증이 통과했고, 런타임 예외와 리소스 요청 실패는 각각 0건이었습니다. 새 연결 화면도 실제 Chromium의 14개 조작 시나리오를 통과했으며 런타임 예외와 리소스 요청 실패는 0건이었습니다. 터치·키보드·단계별 안내와 320·390·768·1440px 화면을 확인했습니다. 자세한 검증 조건은 개발기에 기록합니다.

## 파일과 배포

| 경로 | 역할 |
|---|---|
| `index.html`, `styles.css`, `src/app.mjs` | 현재 격자 연결 학습 화면 |
| `src/connections.mjs`, `src/guide.mjs` | 연결선 좌표와 실제 조작에 반응하는 안내 |
| `src/cycle.mjs` | 현재 앱의 천간·지지·연도 계산 단일 원본 |
| `src/content.mjs` | 공식 자료와 교육 콘텐츠 |
| `legacy/` | 초기 HTML·CSS·전체 모듈과 이전 문서 보관본 |
| `public/fonts/` | 두 버전이 공유하는 자체 호스팅 글꼴과 라이선스 |
| `scripts/build.mjs` | 두 버전 정적 빌드 |
| `cloudflare.config.ts` | Cloudflare CLI 배포 설정 |
| `docs/` | 출처·설계·개발 기록 |

Cloudflare Worker **`sexagenary-cycle-art`**에서 같은 정적 번들을 세 도메인으로 제공합니다. GitHub `main` 변경은 **Cloudflare Workers Builds**가 감지하며 **GitHub Actions는 사용하지 않습니다**. 확인된 명령은 다음과 같습니다.

```sh
npm ci && npm test && npm run build
npx --yes cf@1.0.0-rc.6 deploy ./dist
```

운영 확인은 현재 GitHub main 전체 SHA와 세 주소의 `/version.json`, 루트 화면과 `/legacy/`의 응답을 함께 비교합니다. 로컬 검증과 운영 배포 완료는 구분해 [개발기](docs/DEVELOPMENT.md)에 남깁니다.
