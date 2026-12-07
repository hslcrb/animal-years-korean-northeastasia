# Pretendard GOV Variable · 공식 동적 서브셋

확인일: 2026년 12월 7일, 한국 시각 기준.

이 폴더는 [Pretendard 공식 저장소](https://github.com/orioncactus/pretendard)의 Pretendard GOV Variable을 자체 호스팅한다. 글꼴은 Kil Hyung-jin의 원저작물이며 SIL Open Font License 1.1에 따라 배포한다. 원본 라이선스 전문은 [OFL.txt](./OFL.txt)에 보존했다.

## 출처와 선택 기준

- 공식 배포 CSS: https://raw.githubusercontent.com/orioncactus/pretendard/main/packages/pretendard-gov/dist/web/variable/pretendardvariable-gov-dynamic-subset.css
- 공식 바이너리 경로: https://raw.githubusercontent.com/orioncactus/pretendard/main/packages/pretendard-gov/dist/web/variable/woff2-dynamic-subset/
- 본문에 적용하는 CSS: [pretendard-gov.css](./pretendard-gov.css)
- 선택 방식: 현재 앱의 HTML·CSS·소스에 포함된 문자와 공식 `unicode-range`가 겹치는 32개 `@font-face` 블록을 원문 그대로 골랐다. 각 블록에 연결된 공식 WOFF2 파일도 그대로 내려받았다.
- 직접 글리프를 추출하거나 폰트 파일을 다시 만드는 자체 서브셋 작업은 하지 않았다. 공식 파일의 이름과 바이트를 보존한다.
- 전체 WOFF2 원본은 작업용 보관본으로 이동하여 배포 대상에서 제외했다. 보관본과 공식 서브셋의 SHA-256을 아래에 기록했다.
- `main` 경로는 향후 변경될 수 있다. 아래 해시는 이번에 공급한 파일을 식별하며 공식 저장소의 고정 버전 태그를 뜻하지 않는다.

## 용량

| 대상 | 파일 수 | 바이트 | MiB |
|---|---:|---:|---:|
| 기존 전체 WOFF2 원본 | 1 | 5,405,612 | 5.155 |
| 선택한 공식 WOFF2 서브셋 합계 | 32 | 1,389,652 | 1.325 |

폰트 바이너리 합계는 기존보다 74.3% 줄었다. 이는 파일 합계 비교이며 브라우저의 실제 전송량은 화면에 필요한 문자, 캐시 및 `unicode-range`에 따라 달라진다. CSS·라이선스·이 문서의 용량은 위 WOFF2 합계에 포함하지 않았다.

## 새 문자를 추가할 때

현재 선택은 앱의 정적 소스에 포함된 문자를 기준으로 한다. 새 한국어·한자·기호, 동적으로 생성되는 문구, 사용자 입력 기능을 추가하면 실제 화면의 문자 집합이 선택된 `unicode-range`에 포함되는지 다시 확인해야 한다. 부족한 문자가 있으면 공식 CSS에서 필요한 블록과 원본 WOFF2 파일을 추가하고 출처·해시·용량을 갱신한다. 확인 없이 다른 서브셋을 삭제하거나 폰트 바이너리를 가공하지 않는다. 범위를 벗어난 문자는 시스템 대체 글꼴로 보일 수 있다.

## SHA-256

| 대상 | SHA-256 |
|---|---|
| 보관한 전체 PretendardGOVVariable.woff2 원본 | `a2f477842d55918053db560007dd615ab44eab848d3aa09dd61e96b4da76210e` |
| 공식 전체 동적 서브셋 CSS 원본 | `0b39882db4dd2a68f44265df31429efdd95b4ee293e4fdfc00529a8859fe4282` |
| 배포용 pretendard-gov.css | `f2d5b0d20e4785a0157a64f00ff49f81b15d5e11eed9437a18e495e1ae3b3904` |
| OFL.txt | `82e9c8a4b203261f10ddba1296422d64914ff3d4b7bd8a12896d03f0f088d70a` |

모든 아래 파일의 URL은 위 공식 바이너리 경로 뒤에 파일명을 붙인 주소다. 다운로드 완료 후 WOFF2 시그니처를 확인했으며, 파일 본문을 변경하지 않았다.

| 파일 | 바이트 | SHA-256 |
|---|---:|---|
| [PretendardGOVVariable.subset.68.woff2](./woff2-dynamic-subset/PretendardGOVVariable.subset.68.woff2) | 99,060 | `1fc7e7aae10451126fe0d1ecc2201168a2c8216bff3e255a41698bd6252f9c1d` |
| [PretendardGOVVariable.subset.69.woff2](./woff2-dynamic-subset/PretendardGOVVariable.subset.69.woff2) | 79,828 | `d5b55de0ab8d283716c5864ea5e6328f2b071b68039bda515a48df9348699ec8` |
| [PretendardGOVVariable.subset.77.woff2](./woff2-dynamic-subset/PretendardGOVVariable.subset.77.woff2) | 86,536 | `0f6cc9938077336aa5a7257757a15a059e8733b1e160109fe4a6ba62d9a4174e` |
| [PretendardGOVVariable.subset.83.woff2](./woff2-dynamic-subset/PretendardGOVVariable.subset.83.woff2) | 64,536 | `d75ac602b65d035ae2113c91616522c3abc42070d18058a18deab7ff8466646a` |
| [PretendardGOVVariable.subset.85.woff2](./woff2-dynamic-subset/PretendardGOVVariable.subset.85.woff2) | 88,668 | `a5a23836b0189f4ed82a5c80564ff59e01b049862dfcc26d5effcd71d23cc12c` |
| [PretendardGOVVariable.subset.87.woff2](./woff2-dynamic-subset/PretendardGOVVariable.subset.87.woff2) | 72,244 | `2d7832c93c8c4da686f23e88df314aaaf3b829c5a790c1bb558c80b3ff91d550` |
| [PretendardGOVVariable.subset.88.woff2](./woff2-dynamic-subset/PretendardGOVVariable.subset.88.woff2) | 74,616 | `ccdafcbdd6d8adb73f798052ab10b1951ef7c87d5155e40da506017ad13fe5e5` |
| [PretendardGOVVariable.subset.89.woff2](./woff2-dynamic-subset/PretendardGOVVariable.subset.89.woff2) | 72,052 | `c53171e603def12cd6b926ff47f127837005ea8e8ba3f4699bf99c3455b1e74b` |
| [PretendardGOVVariable.subset.91.woff2](./woff2-dynamic-subset/PretendardGOVVariable.subset.91.woff2) | 73,484 | `09d01074cbf988a21550452141ba5088c23e2cc453a096c6ed714a818a8ee874` |
| [PretendardGOVVariable.subset.93.woff2](./woff2-dynamic-subset/PretendardGOVVariable.subset.93.woff2) | 37,832 | `59e6d226b2a3f830fe334eb960d212cd5150c56f201e984eccc932468ffb6ecd` |
| [PretendardGOVVariable.subset.96.woff2](./woff2-dynamic-subset/PretendardGOVVariable.subset.96.woff2) | 33,624 | `333ea903502d0b8b713e2f6864c3cbb4e835df03bdbf83ea73f338110d960a17` |
| [PretendardGOVVariable.subset.98.woff2](./woff2-dynamic-subset/PretendardGOVVariable.subset.98.woff2) | 27,012 | `18e1a3c434f7fbab2c1a101723b2419a6c50d7599a59fbfbcac9499dec6f8524` |
| [PretendardGOVVariable.subset.99.woff2](./woff2-dynamic-subset/PretendardGOVVariable.subset.99.woff2) | 28,820 | `b64ef7936b897bbd8f28e22c510801af3280170e8c7786ad63260899a3b9ab89` |
| [PretendardGOVVariable.subset.101.woff2](./woff2-dynamic-subset/PretendardGOVVariable.subset.101.woff2) | 36,680 | `02d5648ebc364164f2c2c8b1550ebc198fe42e206780407c60be914a0198b247` |
| [PretendardGOVVariable.subset.102.woff2](./woff2-dynamic-subset/PretendardGOVVariable.subset.102.woff2) | 34,980 | `c3cbc0c9d720a0d9ce38aef5abb3bb7fd3cc78dcb3de8cbff1532ac3c44cf97d` |
| [PretendardGOVVariable.subset.103.woff2](./woff2-dynamic-subset/PretendardGOVVariable.subset.103.woff2) | 31,616 | `3a700619684eba288783b7036f19a664f32cba3d0cb66b218ec9e7e74cac524c` |
| [PretendardGOVVariable.subset.104.woff2](./woff2-dynamic-subset/PretendardGOVVariable.subset.104.woff2) | 32,096 | `c1b4151d28d9e9925e8ed7f30d626446acfde1444ca3ee9b20d3eba9186439df` |
| [PretendardGOVVariable.subset.105.woff2](./woff2-dynamic-subset/PretendardGOVVariable.subset.105.woff2) | 32,296 | `6dc94099d06b992fd580861e979d9eb5e8e743351974ef761cf8f6d6668d2b9a` |
| [PretendardGOVVariable.subset.106.woff2](./woff2-dynamic-subset/PretendardGOVVariable.subset.106.woff2) | 28,788 | `dbf28e6d4c4695358f156156d74dfc7a68fb752e0f63fdc144f92871e591a651` |
| [PretendardGOVVariable.subset.107.woff2](./woff2-dynamic-subset/PretendardGOVVariable.subset.107.woff2) | 27,040 | `95195fd993b88c47c0b6fa7fc872ea7951a0c9b5d3e29008bc1c6c4c18ef73f1` |
| [PretendardGOVVariable.subset.108.woff2](./woff2-dynamic-subset/PretendardGOVVariable.subset.108.woff2) | 31,848 | `ae8aed87d19d64d8345e9b7d7bb40425d55506bd6520f3a5a2ec5ad75fdd07b8` |
| [PretendardGOVVariable.subset.109.woff2](./woff2-dynamic-subset/PretendardGOVVariable.subset.109.woff2) | 27,068 | `02edf8e365d80d167a541b2f7b7f17cac4295e249d53a9662912486f5303f522` |
| [PretendardGOVVariable.subset.110.woff2](./woff2-dynamic-subset/PretendardGOVVariable.subset.110.woff2) | 27,188 | `d9b1a4306a32db67565528aa7cea1c65ec460c196aa8231e6c33d4ed4fd7d439` |
| [PretendardGOVVariable.subset.111.woff2](./woff2-dynamic-subset/PretendardGOVVariable.subset.111.woff2) | 27,560 | `8671332e32d9ea958c99968f37f40f6bef9123588dc19ad7d16fb6126723c181` |
| [PretendardGOVVariable.subset.112.woff2](./woff2-dynamic-subset/PretendardGOVVariable.subset.112.woff2) | 25,072 | `ef30b4524873ba2cc5247571e784cf64ca47c0897d51e931ad7d733ca456440f` |
| [PretendardGOVVariable.subset.113.woff2](./woff2-dynamic-subset/PretendardGOVVariable.subset.113.woff2) | 25,376 | `2fa89be166f0c9f640e8621bba1bc24b057a5f68c851535ed5fede0deccc1e0a` |
| [PretendardGOVVariable.subset.114.woff2](./woff2-dynamic-subset/PretendardGOVVariable.subset.114.woff2) | 26,904 | `41aee158bfece4541b0aee84e78a4324a65e99ba4a1d72ad4a65486020a84374` |
| [PretendardGOVVariable.subset.115.woff2](./woff2-dynamic-subset/PretendardGOVVariable.subset.115.woff2) | 24,924 | `e272921c46d4725ef7d4e1af4d48208f93575131fa7313599aaafe951169170d` |
| [PretendardGOVVariable.subset.116.woff2](./woff2-dynamic-subset/PretendardGOVVariable.subset.116.woff2) | 26,080 | `a1b298fdf70633513dabc04329f5d00812d4bb96273c7075962a0bd094e00838` |
| [PretendardGOVVariable.subset.117.woff2](./woff2-dynamic-subset/PretendardGOVVariable.subset.117.woff2) | 22,128 | `9b0287ac789ff7a5a008f8040eca612894141583262b0eef408f16728dffb5f9` |
| [PretendardGOVVariable.subset.118.woff2](./woff2-dynamic-subset/PretendardGOVVariable.subset.118.woff2) | 21,040 | `cdccbb0894226922deba188a90c3e8a3f02e4c92d6fafebcbcb5975d9a66cf90` |
| [PretendardGOVVariable.subset.119.woff2](./woff2-dynamic-subset/PretendardGOVVariable.subset.119.woff2) | 42,656 | `b64b106f98e5c3b30cbbe934595255b84e9a5032f7747b771d5e84a40001a200` |
