# 접속 주소와 공유 안내

**세 주소에서 같은 육십갑자 학습 앱을 이용할 수 있습니다.** 주소 뒤에 `/legacy/`를 붙이면 원형 다이얼을 사용한 초기 버전이 열립니다. 수업에서 바로 보여 주거나 특정 연도를 공유할 때 이 문서의 링크를 사용하세요.

이 문서는 **2026년 12월 7일 15:31 KST(Asia/Seoul)**의 확인 기록을 기준으로 작성했습니다. 당시 저장소의 main 기준 커밋은 [`e7409e7c046b3490859b02b357220ca07ff003b4`](https://github.com/hslcrb/animal-years-korean-northeastasia/commit/e7409e7c046b3490859b02b357220ca07ff003b4)입니다. 이후 배포가 계속되므로 이 고정 값이 앞으로도 최신이라는 뜻은 아닙니다. 실제 확인 과정은 [개발기](DEVELOPMENT.md), 현재 배포를 확인하는 방법은 아래의 [버전 확인](#현재-배포-버전-확인)에 있습니다.

## 바로 접속하기

| 이름 | 새 연결 학습 화면 | 초기 원형 다이얼 화면 |
|---|---|---|
| 영문 대표 주소 | [https://interactive.art.sexagenary-cycle.rhee.life/](https://interactive.art.sexagenary-cycle.rhee.life/) | [https://interactive.art.sexagenary-cycle.rhee.life/legacy/](https://interactive.art.sexagenary-cycle.rhee.life/legacy/) |
| 육십갑자 | [https://육십갑자.rhee.life/](https://xn--539am74bh4c0m.rhee.life/) | [https://육십갑자.rhee.life/legacy/](https://xn--539am74bh4c0m.rhee.life/legacy/) |
| 십이간지 | [https://십이간지.rhee.life/](https://xn--s39al84bmgdixc.rhee.life/) | [https://십이간지.rhee.life/legacy/](https://xn--s39al84bmgdixc.rhee.life/legacy/) |

새 화면에서는 **살펴보기**, **직접 잇기**, **사용법**, **공식 자료 · 기준**을 이용합니다. 초기 화면에는 원형 다이얼, 10·12·60칸 실험, 문화권별 동물 표현, 60갑자표·CSV, 퀴즈가 보존되어 있습니다. 새 화면의 **구버전 보기**, 초기 화면의 **새 버전 보기**로 서로 이동할 수 있습니다. [현재 사용 안내](../README.md) · [초기 버전 사용 안내](../legacy/README.md)

세 호스트는 같은 앱을 **각 주소에서 직접 제공합니다**. 한글 주소로 들어온 사람을 영문 대표 호스트로 강제 이동시키는 구성은 아닙니다. HTML의 대표 주소인 `canonical`은 검색엔진에 대표 URL을 알려 주는 정보이며, 브라우저를 다른 호스트로 이동시키는 명령이 아닙니다. 이 구분은 [배포 설정](../cloudflare.config.ts)과 [현재 HTML](../index.html)에서 확인할 수 있습니다.

## 한글 주소와 퓨니코드의 대응

한글을 포함한 국제화 도메인은 **IDNA** 규칙에 따라 DNS에서 사용할 ASCII 표현으로 바꿉니다. 이때 사용하는 인코딩이 **퓨니코드(Punycode)**입니다. Base64나 암호화가 아닙니다. 사용자는 한글 주소를 입력해도 되고, 아래의 ASCII 주소를 그대로 사용해도 됩니다. [기술 기준: IETF RFC 5890](https://www.rfc-editor.org/rfc/rfc5890.html)

| 사람이 읽는 호스트 | DNS·배포 설정에서 사용하는 호스트 |
|---|---|
| `interactive.art.sexagenary-cycle.rhee.life` | `interactive.art.sexagenary-cycle.rhee.life` |
| `육십갑자.rhee.life` | `xn--539am74bh4c0m.rhee.life` |
| `십이간지.rhee.life` | `xn--s39al84bmgdixc.rhee.life` |

브라우저나 링크를 붙여 넣는 서비스에 따라 한글 대신 `xn--`로 시작하는 이름이 보일 수 있습니다. **위 대응표와 정확히 일치하면 같은 도메인의 다른 표현**입니다. `rhee.life`와 `/legacy/`, `?year=2026`까지 Base64로 바꿀 필요는 없습니다.

영문 이름 **sexagenary cycle**은 육십갑자의 영어 표현입니다. 호스트 안의 `sexagenary-cycle`에는 하이픈 하나가 있으며, `interactive`, `art`, `sexagenary-cycle` 사이는 점으로 구분합니다.

## 원하는 연도를 열어 주는 링크

주소 끝에 `?year=연도`를 붙이면 해당 연도로 시작합니다. 새 화면과 초기 화면 모두 **1900~2100년 사이의 정수**를 사용합니다. 이 기능은 연도의 대표 간지를 보여 주며 생일의 설·입춘 경계를 판정하지 않습니다. [교육 내용과 기준](SOURCES.md)

| 열고 싶은 화면 | 완전한 공유 URL | 시작하는 대표 간지 |
|---|---|---|
| 새 화면, 2026년 | [https://interactive.art.sexagenary-cycle.rhee.life/?year=2026](https://interactive.art.sexagenary-cycle.rhee.life/?year=2026) | 병오丙午 |
| 새 화면, 1984년 | [https://interactive.art.sexagenary-cycle.rhee.life/?year=1984](https://interactive.art.sexagenary-cycle.rhee.life/?year=1984) | 갑자甲子 |
| 초기 화면, 2026년 | [https://interactive.art.sexagenary-cycle.rhee.life/legacy/?year=2026](https://interactive.art.sexagenary-cycle.rhee.life/legacy/?year=2026) | 병오丙午 |
| 초기 화면, 1984년 | [https://interactive.art.sexagenary-cycle.rhee.life/legacy/?year=1984](https://interactive.art.sexagenary-cycle.rhee.life/legacy/?year=1984) | 갑자甲子 |

한글 주소에도 같은 형식을 사용할 수 있습니다.

- [https://육십갑자.rhee.life/?year=2026](https://xn--539am74bh4c0m.rhee.life/?year=2026)
- [https://십이간지.rhee.life/?year=1984](https://xn--s39al84bmgdixc.rhee.life/?year=1984)

새 화면에서 연도를 바꾸면 주소의 `year` 값도 갱신되므로 주소창을 복사해 공유하면 됩니다. 초기 화면에는 **이 연도 링크 복사** 버튼도 있습니다. 공유 링크가 복원하는 것은 연도입니다. 실습 진행 상황이나 열려 있는 안내 단계까지 저장하는 링크는 아닙니다. 동작의 원본은 [현재 앱](../src/app.mjs)과 [초기 앱](../legacy/src/app.mjs)에 있습니다.

## 수업에서 짧게 시연하기

1. **새 화면의 2026년**을 엽니다. 가로의 병丙과 세로의 오午가 만나 병오가 되는 위치를 보여 줍니다.
2. 상단 **사용법**을 누릅니다. 갑 선택, 자에 연결, 다음 해, 60년 뒤를 실제로 조작하며 네 단계를 진행합니다. 안내는 갑자에서 원리를 확인하도록 시작 상태를 바꿉니다.
3. **직접 잇기**로 돌아가 천간과 지지를 직접 연결합니다. 드래그 대신 두 곳을 차례로 누르거나 키보드로 선택해도 됩니다.
4. **구버전 보기**를 눌러 원형 고리와 10·12·60칸 실험을 비교합니다. 원문 근거가 필요하면 새 화면의 **공식 자료 · 기준** 또는 초기 화면의 **공식 자료**를 엽니다.

수업 전에 사용할 기기에서 링크 한 번과 연결 조작 한 번을 확인하면 시연 흐름을 미리 익힐 수 있습니다.

## HTTPS와 실제 연결 구성

HTTPS는 브라우저와 사이트 사이의 통신을 보호하고, 인증서는 연결한 호스트 이름을 확인하는 데 사용됩니다. 이 프로젝트는 Cloudflare Worker **`sexagenary-cycle-art`**에 세 호스트를 **Custom Domains**로 연결합니다. Cloudflare의 공식 설명에 따르면 이 방식은 호스트의 DNS 연결과 필요한 인증서 발급을 관리하며, 해당 호스트의 경로들을 Worker로 연결합니다. [Cloudflare Custom Domains 공식 문서](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/)

영문 주소는 여러 단계의 서브도메인으로 구성되어 있습니다. 임의의 다른 이름까지 인증서가 모두 보호한다고 가정하지 않고, 요청한 **세 호스트 각각의 인증서와 실제 HTTPS 응답**을 확인했습니다. 초기 개통과 새 화면 배포 때 세 전용 인증서의 `active` 상태와 기본 TLS 검증을 유지한 응답 확인을 [개발기](DEVELOPMENT.md)에 기록했습니다.

| 확인할 설정·기록 | 역할 |
|---|---|
| [cloudflare.config.ts](../cloudflare.config.ts) | Worker 이름, 세 Custom Domains, HTML 경로 처리 설정 |
| [scripts/build.mjs](../scripts/build.mjs) | 새 화면과 `legacy/`를 같은 정적 배포에 포함, 버전 파일 생성 |
| [public/_headers](../public/_headers) | 응답 헤더와 `version.json`의 캐시 정책 |
| [개발기](DEVELOPMENT.md) | 배포 커밋, 자동 빌드, 인증서·응답·실제 조작의 확인 시각 |

기본 브랜치 `main`의 변경은 **Cloudflare Workers Builds**가 감지해 테스트·빌드·배포합니다. GitHub Actions는 사용하지 않습니다. 새 화면과 초기 화면은 같은 배포 묶음에 들어가므로, 두 경로를 함께 확인하는 것이 유지 보수의 기준입니다. 이 안내 문서 자체가 실시간 상태를 조회하거나 자동으로 최신 커밋을 바꾸지는 않습니다.

## 현재 배포 버전 확인

각 호스트의 `/version.json`은 **공개 배포 상태를 확인하는 작은 파일**입니다. 학습 화면은 아니며, 인증 토큰이나 비밀번호를 담지 않습니다. [생성 코드](../scripts/build.mjs)에서 공개 Git 커밋과 빌드 시각, 프로젝트 이름만 기록합니다.

| 호스트 | 상태 파일 |
|---|---|
| 영문 대표 | [https://interactive.art.sexagenary-cycle.rhee.life/version.json](https://interactive.art.sexagenary-cycle.rhee.life/version.json) |
| 육십갑자 | [https://육십갑자.rhee.life/version.json](https://xn--539am74bh4c0m.rhee.life/version.json) |
| 십이간지 | [https://십이간지.rhee.life/version.json](https://xn--s39al84bmgdixc.rhee.life/version.json) |

| 필드 | 의미 |
|---|---|
| `commit` | 배포를 만들 때 기준으로 삼은 전체 Git 커밋 SHA |
| `builtAt` | 빌드 시각. 끝이 `Z`인 ISO 표기는 UTC이며 한국 시각은 9시간을 더합니다. |
| `project` | 이 앱의 배포 식별명 `sexagenary-cycle-art` |

새 버전이 반영됐는지 확인하려면 **그때의 GitHub main 전체 SHA**와 세 상태 파일의 `commit`을 비교합니다. 빌드 중에는 main보다 배포가 늦을 수 있으므로 값이 한 번 다르다는 이유만으로 원인을 확정하지 않습니다. 배포 완료 기록과 함께 비교하세요. `version.json`에는 `Cache-Control: no-store`를 설정했습니다. [헤더 원본](../public/_headers)

이 문서 상단의 `e7409e7c…`는 2026년 12월 7일 15:31 KST에 확인한 main 기준입니다. 새 연결 화면의 기능 배포는 앞선 커밋 [`5045f3f873539c94110991b3777c416da42ee207`](https://github.com/hslcrb/animal-years-korean-northeastasia/commit/5045f3f873539c94110991b3777c416da42ee207)에서 검증했고, `e7409e7c…`는 수업의 제작 계기·도메인 안내·README 배지 등을 보강한 문서 커밋입니다. 이 문서 배포 뒤에도 세 호스트의 새 화면과 구버전 HTML은 기능 배포 때와 바이트 단위로 같았습니다. [시점별 검증 기록](DEVELOPMENT.md)

## 접속이 잘 안 될 때

| 보이는 상황 | 먼저 확인할 것 |
|---|---|
| 주소를 입력했는데 검색 결과가 열림 | 위 표의 `https://`를 포함한 완전한 링크를 누르거나 주소창에 그대로 붙여 넣습니다. |
| 한글 주소가 `xn--`로 보임 | 위 퓨니코드 대응표와 정확히 같은지 확인합니다. 표기가 바뀐 것만으로 접속 오류는 아닙니다. |
| 한 주소만 열리지 않음 | 같은 경로를 다른 두 주소에서도 열어 비교하고, 입력한 호스트를 확인합니다. 호스트별 DNS·인증서·접속 환경 등은 따로 확인해야 하므로 이유를 바로 단정하지 않습니다. |
| 인증서 또는 안전한 연결 오류가 나옴 | 오류 문구와 접속 시각을 기록하고 다른 브라우저·네트워크에서도 같은지 확인합니다. 인증서 검증을 끄는 방법으로 정상 접속을 판정하지 않습니다. |
| 404 또는 찾을 수 없는 페이지 | 새 화면은 `/`, 초기 화면은 `/legacy/`인지 확인합니다. 글자나 문장부호가 주소 끝에 함께 복사되지 않았는지도 살펴봅니다. |
| 예전 원형 다이얼이 보임 | 주소에 `/legacy/`가 있으면 보존된 초기 화면이 맞습니다. **새 버전 보기**를 누르거나 루트 주소를 엽니다. |
| 루트 화면이 아직 이전 상태처럼 보임 | 새로고침한 뒤 `/version.json`과 배포 완료 기록을 비교합니다. 캐시 때문인지, 빌드가 진행 중인지, 다른 경로를 열었는지 구분합니다. |
| 설명은 보이지만 선을 연결할 수 없음 | JavaScript가 허용된 브라우저에서 다시 열고, 드래그 대신 천간과 지지를 차례로 눌러 봅니다. 기기·브라우저와 실패한 동작을 함께 기록합니다. |
| 공유한 연도가 다르게 보임 | `?year=2026`처럼 `year` 값이 정확하고 1900~2100의 정수인지 확인합니다. 안내를 시작하면 학습을 위해 연도가 바뀔 수 있습니다. |

문제를 전달할 때는 **접속한 전체 URL, 한국 시각 기준 발생 시각, 오류 문구, 기기·브라우저, 다른 두 주소의 결과**를 함께 적으면 확인하기 쉽습니다. 이 문서의 과거 성공 기록만으로 현재 접속 문제의 원인을 특정하지 않습니다.

## 함께 읽기

- [프로젝트와 사용 안내](../README.md)
- [전체 개발기와 배포 증거](DEVELOPMENT.md)
- [육십갑자 공식 자료와 해석 기준](SOURCES.md)
- [현재 화면 설계](DESIGN.md)
- [초기 버전 안내](../legacy/README.md)
- [21st.dev 컴포넌트 출처와 개조 범위](COMPONENTS.md)
