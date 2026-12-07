# 운영과 자동 배포 인수인계

확인 기준: **2026년 12월 7일 15:31 KST, Asia/Seoul**.

이 문서는 `hslcrb/animal-years-korean-northeastasia`의 배포 구조와 확인 방법을 설명한다. 아래의 커밋·빌드·버전 ID는 확인 당시의 증거다. 이 문서가 배포된 이후에도 같은 SHA가 계속 최신이라는 뜻은 아니다. 현재 상태를 판단할 때는 원격 `main`, Cloudflare의 빌드·활성 배포, 세 주소의 `/version.json`을 함께 비교한다.

## 운영 구조

**GitHub `main` 변경을 Cloudflare Workers Builds가 감지해 테스트·빌드·배포한다. GitHub Actions는 사용하지 않는다.** 정적 자산을 제공하는 Worker 이름은 `sexagenary-cycle-art`이며, 세 Custom Domain이 같은 운영 버전으로 연결된다.

| 항목 | 현재 구성 |
|---|---|
| 소스 저장소 | [hslcrb/animal-years-korean-northeastasia](https://github.com/hslcrb/animal-years-korean-northeastasia) |
| 운영 브랜치 | `main` |
| 자동 배포 | Cloudflare Workers Builds의 GitHub 연결 |
| 브랜치·경로 조건 | `main` 포함, 모든 경로 `*` 포함, 제외 경로 없음 |
| Worker | `sexagenary-cycle-art` |
| CLI 설정 | [cloudflare.config.ts](../cloudflare.config.ts) |
| 빌드 원본 | 루트 HTML·CSS, `src/`, `legacy/`, `public/` |
| 빌드 결과 | `dist/`, Git에서 관리하지 않는 재생성 가능 파일 |
| 현재 앱 | `/`, 격자와 연결선을 사용하는 학습 화면 |
| 초기 앱 | `/legacy/`, 원형 다이얼과 기존 학습 기능 보관본 |
| 배포 버전 확인 | `/version.json`의 `commit`, `builtAt`, `project` |

실제 접속 주소와 한글 도메인의 ASCII 표현은 [도메인 안내](DOMAINS.md)에 정리한다. 한글 주소는 IDNA 퓨니코드를 사용하며 Base64를 사용하지 않는다.

### 확인된 고정 명령

Workers Builds는 저장소 루트에서 다음 명령을 실행한다.

```sh
npm ci && npm test && npm run build
```

빌드가 통과하면 다음 명령으로 `dist/`를 배포한다.

```sh
npx --yes cf@1.0.0-rc.6 deploy ./dist
```

현재 배포 명령에는 `--force`가 없다. CLI 버전은 `1.0.0-rc.6`으로 고정했다. 다른 버전으로 올릴 때는 별도 변경으로 검토하고 실제 배포 결과를 기록한다. 프로젝트는 `cf`와 `cloudflare.config.ts`를 사용하므로 Wrangler 설정을 함께 만들어 관리하지 않는다. `cf deploy ./dist`는 이미 만든 디렉터리를 assets-only Worker로 배포하는 명령이다. [Cloudflare CLI 공식 설명](https://developers.cloudflare.com/cf/projects/)에서 동작을 확인할 수 있다.

Node.js 지원 기준은 [package.json](../package.json)의 22 이상이다. 앱의 npm 런타임 패키지 의존성은 없다. `npm ci`는 잠금 파일에 맞는 설치 상태를 확인하며, Cloudflare CLI는 배포 단계의 도구다.

## main 변경부터 운영 확인까지

1. **원격 상태 확인:** 현재 `main`의 전체 SHA와 작업 트리를 읽고 다른 작업자의 변경을 보존한다. 강제 push로 기존 기록을 덮어쓰지 않는다.
2. **변경 검증:** 계산·앱 변경에는 `npm run check`를 실행한다. UI나 공용 자산을 바꾸면 영향을 받은 현재 앱과 초기 앱의 실제 조작을 확인한다. 문서만 바뀌었다면 문서의 링크·사실·공개 범위를 검토하며 불필요한 UI 테스트를 반복하지 않는다.
3. **main 반영:** 검증한 변경을 commit하고 main에 반영한다. 이 단계부터 자동 운영 배포가 시작될 수 있다.
4. **자동 감지 확인:** Workers Builds에서 새 build의 `build_trigger_source`가 `push_event`이고 `commit_hash`가 반영한 전체 SHA인지 확인한다. 이미 시작된 빌드를 중복으로 수동 시작하지 않는다.
5. **테스트·빌드·배포 확인:** 지정된 빌드 명령과 cf 명령이 성공했는지 확인한다. 최종 build 상태가 `stopped`, `build_outcome`이 `success`인지 읽는다.
6. **운영 버전 확인:** 활성 Deployment가 의도한 Worker Version으로 트래픽 100%를 보내는지 확인한다. 로그에 업로드 성공만 나타난 상태와 활성 배포 완료를 구분한다.
7. **세 주소 확인:** 정상 TLS 검증으로 세 `/version.json`의 전체 SHA를 비교하고 루트와 `/legacy/`를 열어 본다. JS·CSS를 바꿨다면 각 모듈과 자산 응답도 확인한다.
8. **증거 기록:** [개발기](DEVELOPMENT.md)에 KST 시각, commit, build·version·deployment ID, 실제 확인 결과와 남은 문제를 기록한다.

Cloudflare의 [Workers Builds 문서](https://developers.cloudflare.com/workers/ci-cd/builds/)는 Git push에 따른 빌드와 배포를 설명한다. 이 저장소에서는 실제 후속 main push가 수동 시작 없이 운영 버전을 바꾸는 것까지 검증했다.

### 문서만 바꿔도 자동 배포된다

현재 경로 조건은 `*`이며 문서 제외 규칙이 없다. README나 개발기만 수정해도 main 변경으로 감지된다. 앱 HTML·CSS·JS 바이트가 그대로여도 새 빌드의 `version.json`은 새 commit과 빌드 시각을 기록한다. 이 차이는 정상 동작이며 앱 코드가 바뀌었다는 의미가 아니다.

루트 README와 `docs/`는 현재 [빌드 스크립트](../scripts/build.mjs)의 복사 대상에 포함되지 않는다. 운영 문서는 GitHub에서 읽는다. `legacy/`와 `public/`은 복사 대상이므로 그 안의 문서·라이선스도 공개 자산으로 제공될 수 있다.

## 성공과 진행 중을 구분하기

| 확인한 상태 | 정확한 해석 | 다음 확인 |
|---|---|---|
| 원격 main만 갱신됨 | 소스 반영 완료 | 해당 SHA의 push_event build |
| `queued`, `initializing`, `running` | 자동 배포 진행 중 | 종료 상태와 로그 |
| 테스트·정적 빌드만 통과 | 앱 검증·생성물 준비 완료 | cf 배포 결과 |
| deploy 로그 완료, build는 아직 running | 후처리 등이 진행 중일 수 있음 | 최종 build 결과와 활성 버전 |
| `stopped` + `success` | 해당 build 성공 | 활성 Deployment, 실제 서비스 SHA |
| 세 주소 `/version.json`이 목표 SHA와 일치 | 그 버전이 각 주소에서 제공됨 | 바뀐 화면·조작·자산 |
| `fail` 또는 배포 오류 | 해당 시도 실패 | 실제 활성 버전과 live SHA를 별도로 확인 |

실패한 빌드가 있다고 해서 항상 서비스가 내려간 것은 아니며, 실패 전에 활성 버전이 바뀌었을 가능성도 확인해야 한다. 기존 화면이 열린다는 사실만으로 새 배포가 성공했다고 기록하지 않는다. README의 고정 상태 문구나 뱃지도 실시간 운영 상태를 대신하지 않는다.

## HTTPS와 SHA 확인 방법

저장소 안에서 원격 main을 읽는다. 로컬 `HEAD`나 오래된 `origin/main`만을 최신 원격 상태로 간주하지 않는다.

```sh
git ls-remote origin refs/heads/main
```

다음은 Python 표준 라이브러리와 Git으로 세 호스트를 확인하는 예다. 인증서 검증을 끄지 않는다. 호스트에 한글 대신 해당 ASCII 퓨니코드를 사용한다.

```sh
python - <<'PY'
import json
import ssl
import subprocess
import urllib.request

expected = subprocess.check_output(
    ['git', 'ls-remote', 'origin', 'refs/heads/main'], text=True
).split()[0]
hosts = [
    'interactive.art.sexagenary-cycle.rhee.life',
    'xn--539am74bh4c0m.rhee.life',
    'xn--s39al84bmgdixc.rhee.life',
]
context = ssl.create_default_context()
for host in hosts:
    for path in ['/version.json', '/', '/legacy/']:
        request = urllib.request.Request(
            'https://' + host + path,
            headers={'User-Agent': 'SexagenaryCycleDeploymentVerification/1.0'},
        )
        with urllib.request.urlopen(request, timeout=15, context=context) as response:
            body = response.read().decode('utf-8')
            assert response.status == 200, (host, path, response.status)
            if path == '/version.json':
                version = json.loads(body)
                assert version['commit'] == expected, (host, version, expected)
                assert version['project'] == 'sexagenary-cycle-art'
                assert 'no-store' in response.headers.get('Cache-Control', '')
                print(host, 'commit', version['commit'], 'builtAt', version['builtAt'])
            elif path == '/':
                assert 'id="matrix"' in body and '/src/app.mjs' in body
            else:
                assert 'id="time-wheel"' in body and '/legacy/src/app.mjs' in body
            print(host, path, response.status)
PY
```

확인하는 동안 다른 작업자가 main을 갱신했을 수 있으므로, 끝난 뒤 원격 SHA를 한 번 더 읽는다. 두 시점의 값이 다르면 새로운 배포를 확인할 필요가 있는지 구분한다.

위 검증 대상은 현재 v2와 보관한 v1의 구조에 맞춘 것이다. 나중에 UI의 ID를 의도적으로 바꾸면 확인할 항목도 갱신하고 실제 화면을 검토한다. HTTP 성공만으로 드래그, 키보드, 자료 창의 동작까지 검증한 것은 아니다.

개발 브라우저가 실행 환경의 프록시 CA를 신뢰하지 못한 문제와 사이트 인증서 문제는 구분한다. 인증서 오류를 무시한 브라우저 결과만으로 TLS 성공을 선언하지 않는다. 실제 TLS 검증과 각 Custom Domain의 인증서 상태를 따로 확인한다.

## 확인한 시점별 운영 기록

다음은 이미 끝난 배포의 고정 기록이다. Build와 Version, Deployment는 서로 다른 식별자다.

| 구분 | v2 앱 배포 | v2 검증 문서 배포 |
|---|---|---|
| main commit | `5045f3f873539c94110991b3777c416da42ee207` | `00c2f0295a451a25f0bc3a39da43b1f3e3ca1c07` |
| Build ID | `4a6f7b2b-ad76-49a5-9808-8b7117a2e203` | `4d7863d2-1d84-4f4f-b272-35b2272751e0` |
| 시작 방식 | `push_event` | `push_event` |
| 생성 시각, KST | 2026-12-07 15:11:58.506 | 2026-12-07 15:14:50.724 |
| 성공 시각, KST | 2026-12-07 15:12:42.647 | 2026-12-07 15:15:22.553 |
| Worker Version | `5ccdba27-0b7f-41b0-a19a-bcdb111a49b9` | `1a05a802-ac98-484e-b841-500ac8680810` |
| Deployment | `be23eaf0-f486-40c7-a5e3-5520c2e835fb` | `34ece7e5-ec99-4bab-8668-4e9c89ef0bb3` |
| 확인 시점의 트래픽 | 해당 Version 100% | 해당 Version 100% |
| `--force` | 없음 | 없음 |

2026-12-07 15:21 KST 재확인에서는 원격 main과 세 live SHA가 모두 `00c2f0295a451a25f0bc3a39da43b1f3e3ca1c07`이었다. 활성 Version은 위 오른쪽 버전으로 100%, 세 전용 인증서는 active였다. 세 호스트의 `/`, `/legacy/`, `/version.json` 총 9개 HTTPS 응답이 기본 인증서 검증에서 모두 200이었다.

당시 `version.json`의 `builtAt`은 `2026-12-07T06:15:09.762Z`였다. 이 필드의 ISO 시각은 UTC이므로 KST에서는 15:15:09.762로 읽는다. v2 루트의 제목은 `육십갑자 · 직접 잇기`, 초기 앱은 `간지의 시간 · 초기 버전 보관본`이었다.

### 15:31, 수업의 계기·도메인 문서·README 배지 반영 확인

| 항목 | 문서 보강 배포의 확인값 |
|---|---|
| main commit | `e7409e7c046b3490859b02b357220ca07ff003b4` |
| Build | `7976e3c4-266f-4d7f-97b8-fda0debdffe7` |
| 실행 원인·상태 | `push_event`, `stopped` / `success` |
| Build 생성·성공, KST | 2026-12-07 15:30:01.517 → 15:30:50.971 |
| 활성 Version | `69ae1eba-137d-486b-9be3-b178e457852e` |
| 활성 Deployment | `bbab1150-af20-48e0-ab76-b8f01483f91f`, 위 Version 100% |
| version.json builtAt | `2026-12-07T06:30:42.408Z` |
| 실제 응답 확인 | 2026-12-07 15:31:21.492 KST, 세 호스트 × 3경로 모두 HTTPS 200 |

기본 SSL 검증을 유지했고 세 live SHA가 위 main과 일치했다. 새 화면과 초기 화면 HTML의 해시도 이전 기능 배포와 같았다. 확인 후 원격 main을 다시 읽어 같은 SHA임을 확인했다. 기존 고정 명령과 `--force` 없는 자동 배포가 유지되었으며 이번에 수동 build나 인프라 변경을 실행하지 않았다. 전체 tree·응답 크기·해시는 [개발기의 이번 배포 기록](DEVELOPMENT.md#github-반영과-자동-배포-확인)에 있다.

### 초기 배포에서 한 번 사용한 옵션

첫 구축 때 Worker tag를 확보하려고 이번 프로젝트에 만든 503 준비 화면이 Script API로 업로드되어 있었다. 2026-12-07 14:31의 첫 자동 build는 테스트·정적 빌드를 통과했지만 cf의 덮어쓰기 보호에서 멈췄다. 해당 준비 화면을 검증된 같은 commit으로 교체할 때만 `--force`를 한 번 사용했다.

14:33:31 KST에 trigger에서 이 옵션을 제거했고, 이후 main push의 자동 배포가 옵션 없이 성공하는 것을 확인했다. **현재 운영 절차에 이 옵션을 추가하지 않는다.** 비슷한 보호 메시지가 다시 나오면 누가 어떤 방식으로 Worker를 변경했는지 먼저 확인하고, 사용자의 변경을 무조건 덮어쓰지 않는다. 상세 원인과 최초 build ID는 [개발기](DEVELOPMENT.md)에 남아 있다.

## 파일·자산·보안 헤더 관리

| 관리 대상 | 기준 파일과 원칙 |
|---|---|
| 정적 생성물 | [scripts/build.mjs](../scripts/build.mjs)가 `dist/`를 다시 만들고 현재 앱·`legacy/`·`public/`을 복사한다. 생성물을 직접 편집하지 않는다. |
| 버전 정보 | 같은 스크립트가 실제 Git commit과 빌드 시각으로 `version.json`을 만든다. 소스 SHA를 손으로 바꿔 성공처럼 보이게 하지 않는다. |
| 경로 처리 | cf의 `htmlHandling: auto-trailing-slash`, `notFoundHandling: 404-page`를 사용한다. 없는 JS 경로가 정상 HTML 200으로 숨겨지지 않는지 확인한다. |
| 초기 앱 | `legacy/`의 HTML·CSS·모듈은 현재 앱과 분리한다. 보존 기준과 예외 수정은 [AGENTS.md](../AGENTS.md), [초기 사용 안내](../legacy/README.md)를 따른다. |
| 공용 글꼴 | 두 앱이 `/fonts/`의 Pretendard GOV Variable을 공유한다. 새 한글·한자·기호가 공식 CSS `unicode-range`에 포함되는지 두 앱을 함께 확인한다. |
| 글꼴 권리와 출처 | [public/fonts/README.md](../public/fonts/README.md)의 출처·해시·32개 공식 서브셋과 OFL 고지를 보존한다. 필요한 문자는 공식 블록과 원본 파일을 추가해 지원한다. |
| 컴포넌트 라이선스 | [COMPONENTS.md](COMPONENTS.md)와 `public/licenses/`의 고지를 유지한다. 외부 코드의 재사용 범위와 독립 구현을 구분한다. |
| 응답 헤더 | [public/_headers](../public/_headers)가 두 앱과 정적 자산에 적용되는 정책의 원본이다. `_headers`는 일반 다운로드 파일이 아니라 Cloudflare의 응답 메타데이터로 처리된다. |

현재 CSP는 스크립트·글꼴·연결 요청을 자체 출처로 제한하고, 객체 삽입을 막으며 다른 페이지가 이 앱을 프레임에 넣지 못하게 한다. 스타일에는 현재 구현을 위한 `'unsafe-inline'`이 포함되어 있으므로 모든 종류의 인라인 처리를 금지한다고 설명하지 않는다. 카메라·마이크·위치 기능은 Permissions-Policy로 사용하지 않도록 설정했다. 정책을 바꿀 때는 실제 파일을 먼저 읽고 현재 앱과 `/legacy/`의 자산 요청을 함께 검증한다. [Cloudflare 정적 자산 헤더 문서](https://developers.cloudflare.com/workers/static-assets/headers/)도 참고한다.

`/version.json`은 `no-store`, 루트 `/src/*`는 `public, max-age=0, must-revalidate` 규칙을 명시한다. `/legacy/src/*`에 별도 동일 규칙이 있다고 추측하지 말고 실제 헤더를 확인한다. 공용 글꼴이나 헤더의 변경은 두 버전에 영향을 줄 수 있다. 코드만 동결했다고 공유 자산까지 별도 복제되어 있는 것은 아니다.

## 도메인과 인증서

세 호스트는 [cloudflare.config.ts](../cloudflare.config.ts)의 `domains`에 선언된 Worker Custom Domains다. Cloudflare가 DNS 연결과 개별 인증서를 함께 관리한다. 영문 주소는 다단계 서브도메인이므로 루트 도메인용 일반 와일드카드 인증서만으로 범위가 충족된다고 가정하지 않는다. [Worker Custom Domains 공식 문서](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/)는 다단계 호스트에도 필요한 인증서를 발급하는 방식을 설명한다.

새 인증서가 `pending_validation` 또는 `pending_deployment`라면 오류인지 진행 중인지 세부 상태를 먼저 읽는다. 처음 구축했을 때는 자동 검증과 전파를 거쳐 세 인증서가 active가 됐다. 기존 연결을 지우고 다시 만드는 방식이나 계정 전체 SSL 설정 변경을 일반적인 해결법으로 사용하지 않는다. 대상 호스트, 연결된 Worker, 인증서 범위와 실제 HTTPS를 함께 확인한다.

## 복구는 main 기록을 보존하며 진행한다

문제가 생기면 먼저 어떤 commit이 세 주소에서 서비스되는지 확인하고 실패 로그와 영향 범위를 기록한다. 정상 동작하던 코드로 돌아가야 할 때의 기본 방법은 **최신 main 위에서 문제 변경을 되돌리는 새 commit을 만드는 것**이다.

1. 원격 최신 main과 함께 들어온 다른 변경을 확인한다.
2. 필요한 범위만 되돌린다. 일반 commit은 `git revert`를 사용할 수 있으며, 여러 변경이 섞였다면 사용자의 별도 변경까지 함께 되돌리지 않도록 diff를 검토한다.
3. 되돌린 현재 앱과 초기 앱을 필요한 범위에서 검증하고 이유를 개발기에 남긴다.
4. 새 commit을 main에 반영해 기존 자동 배포로 진행한다.
5. build 성공, 활성 Version과 세 live SHA를 다시 확인한다.

이 과정에서 branch를 과거로 강제 이동하거나 기록을 삭제하지 않는다. Cloudflare에서 옛 Version만 잠시 활성화하면 GitHub main과 실제 서비스가 달라질 수 있으므로 정상 운영의 기본 경로로 삼지 않는다. 불가피하게 플랫폼에서 긴급 복구를 했다면 실제 활성 Version, 근거, source와 main의 차이를 명시하고 이후 검증한 main을 기준으로 다시 맞춘다. 새 자동 배포가 긴급 상태를 다시 덮을 수 있다는 점도 함께 확인한다.

## 공개 기록에 남길 것과 남기지 않을 것

공개 저장소의 commit SHA, 사이트 주소, Worker 이름, 이미 완료한 build·version·deployment ID는 작업의 증거로 사용할 수 있다. 이 문서에는 운영 점검에 필요한 공개 식별자만 남긴다.

API token 값·token UUID, 쿠키, 인증 헤더, signed upload URL, 인증 화면, 계정 이메일·비공개 계정 정보는 운영 문서나 캡처에 넣지 않는다. API가 반환한 객체 전체를 그대로 붙여 넣지 않고 확인에 필요한 상태와 식별자만 골라 기록한다. 계정 비밀을 GitHub에 넣어 자동 배포를 구성하지 않는다.

이 문서의 최신화도 main 자동 배포를 일으킨다. 배포를 기다리는 동안에는 진행 중이라고 쓰고, 실제 성공을 확인한 뒤 검증 시점과 결과를 남긴다. 정적 README 뱃지·문서의 ‘완료’ 표시는 해당 확인 시점의 안내이며 실시간 장애 감시 도구가 아니다.
