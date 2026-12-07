/**
 * Public-institution references and original educational copy.
 * Reviewed 2026-12-07 (Asia/Seoul). See docs/SOURCES.md for scope.
 */
export const SOURCES = [
  {
    id: 'museum-structure',
    organization: '국립중앙박물관',
    title: '돼지 형상의 십이지 그림',
    url: 'https://www.museum.go.kr/MUSEUM/contents/M0501000000.do?pageSize=10&relicRecommendId=439379&sc=COM.RELIC_NAME&schM=view',
    note: '천간 열 글자와 지지 열두 글자, 육십갑자의 구성과 시간·방위의 기록을 설명합니다.',
  },
  {
    id: 'aks-ganji',
    organization: '한국학중앙연구원',
    title: '한국민족문화대백과사전 · 간지',
    url: 'https://encykorea.aks.ac.kr/Article/E0000598',
    note: '갑자·을축으로 이어지는 순서, 60회 뒤 처음으로 돌아오는 주기, 색과 동물의 표현을 확인합니다.',
  },
  {
    id: 'aks-zodiac',
    organization: '한국학중앙연구원',
    title: '한국민족문화대백과사전 · 띠',
    url: 'https://encykorea.aks.ac.kr/Article/E0017225',
    note: '태어난 해의 지지를 동물로 나타내는 띠의 뜻과 한국의 열두 동물을 설명합니다.',
  },
  {
    id: 'aks-boundary',
    organization: '한국학중앙연구원',
    title: '한국민족문화대백과사전 · 사주',
    url: 'https://encykorea.aks.ac.kr/Article/E0025957',
    note: '천간·지지의 정확한 한자와 사주의 연주에서 입춘을 새해의 경계로 삼는 관례를 확인합니다.',
  },
  {
    id: 'kasa-2026',
    organization: '우주항공청',
    title: '2026년 월력요항 발표',
    url: 'https://www.kasa.go.kr/prog/bbsArticle/BBSMSTR_000000000010/view.do?bbsId=BBSMSTR_000000000010&nttId=B000000001860Pe2zT3',
    note: '공식 달력 기준 자료입니다. 2026년 설날인 음력 1월 1일은 양력 2월 17일입니다.',
  },
  {
    id: 'kasi-convert',
    organization: '한국천문연구원',
    title: '음양력변환계산',
    url: 'https://astro.kasi.re.kr/life/pageView/8',
    note: '실제 생일에 해당하는 음력 날짜와 평달·윤달을 확인할 수 있는 공식 기관의 변환 도구입니다.',
  },
  {
    id: 'hko-1984',
    organization: '홍콩천문대',
    title: '1984년 공력·농력 대조표',
    url: 'https://www.hko.gov.hk/tc/gts/time/calendar/pdf/files/1984.pdf',
    note: '1984년을 갑자·쥐의 해로 명시합니다. 여기서는 연도 순환의 기준점만 확인합니다.',
  },
  {
    id: 'policy-2026',
    organization: '대한민국 정책브리핑',
    title: '2026년 병오년, 붉은 말띠의 해',
    url: 'https://www.korea.kr/news/contributePolicyView.do?newsId=148957340',
    note: '병丙의 불·붉은색과 오午의 말, 천간에 대응하는 전통 오행과 색을 설명한 전문가 기고입니다.',
  },
  {
    id: 'heritage-regions',
    organization: '국가유산진흥원',
    title: '신이 된 열두 동물 십이지',
    url: 'https://www.kh.or.kr/brd/board/741/L/menu/740?bbIdx=111408&brdType=R&thisPage=1',
    note: '한국·중국의 대표적인 띠 동물과 베트남에서 토끼 자리에 고양이가 오는 사례를 소개합니다.',
  },
  {
    id: 'tnm-boar',
    organization: '도쿄국립박물관',
    title: 'The Year of the Boar',
    url: 'https://www.tnm.jp/modules/r_free_page/index.php?id=1941',
    note: '일본에서 열두 번째 해亥를 멧돼지로 표현하며, 한국·중국의 돼지 표현과 다름을 설명합니다.',
  },
];

export const QUIZ = [
  {
    question: '동물의 띠만 같아지는 주기는 몇 년일까요?',
    options: ['10년', '12년', '60년'],
    answer: 1,
    explanation: '지지는 열두 개예요. 열두 칸을 지나면 같은 동물이 돌아오지만, 앞에 붙는 천간은 달라질 수 있어요.',
  },
  {
    question: '갑자甲子 다음 간지는 무엇일까요?',
    options: ['갑축甲丑', '을축乙丑', '을자乙子'],
    answer: 1,
    explanation: '천간과 지지가 동시에 한 칸씩 움직여요. 갑 다음은 을, 자 다음은 축이므로 을축이 됩니다.',
  },
  {
    question: '육십갑자는 왜 120가지가 아니라 60가지일까요?',
    options: ['두 순서를 함께 한 칸씩 움직이기 때문', '열두 동물 중 여섯만 사용하기 때문', '한 해를 두 번씩 세기 때문'],
    answer: 0,
    explanation: '열 칸 고리와 열두 칸 고리가 처음의 짝으로 함께 돌아오는 데 60칸이 걸려요. 10과 12의 최소공배수가 60이에요.',
  },
  {
    question: '2026년 병오丙午에서 오午는 어떤 동물일까요?',
    options: ['뱀', '말', '양'],
    answer: 1,
    explanation: '오午는 말이에요. 병丙은 전통적으로 붉은색에 대응하므로 병오년을 붉은 말의 해라고 불러요.',
  },
  {
    question: '연초에 태어난 사람의 띠를 확인할 때 무엇이 필요할까요?',
    options: ['출생 연도만 확인하기', '양력 1월 1일만 기준으로 보기', '생일과 적용할 달력 기준을 함께 확인하기'],
    answer: 2,
    explanation: '음력 연도는 설날에 바뀌고, 사주의 연주는 입춘을 기준으로 삼아요. 이 작품의 연도 탐색은 대표 간지를 보여 줍니다.',
  },
];

export const CULTURES = [
  {
    id: 'korea',
    label: '한국',
    note: '한국에서 익숙한 열두 띠 동물을 기준으로 봅니다. 대표적인 동물 표현을 비교하며 모든 지역의 관습이나 새해 경계를 하나로 정하지는 않아요.',
    overrides: {},
  },
  {
    id: 'china',
    label: '중국',
    note: '이 비교에서 한국과 중국의 대표 동물 순서는 같습니다. 동물 이름을 한국어로 표시하며 지역별 세부 관습과 새해 경계까지 같다는 뜻은 아니에요.',
    overrides: {},
  },
  {
    id: 'japan',
    label: '일본',
    note: '도쿄국립박물관의 설명처럼 해亥 자리를 멧돼지로 표현합니다. 대표적 동물 표현의 비교이며 일본의 모든 관습이나 달력 경계를 판정하지 않아요.',
    overrides: { 11: '멧돼지' },
  },
  {
    id: 'vietnam',
    label: '베트남',
    note: '국가유산진흥원이 소개한 묘卯 자리의 고양이를 비교합니다. 동남아시아로 확장해 보는 한 사례이며 다른 동물의 세부 차이나 새해 경계까지 다루지는 않아요.',
    overrides: { 3: '고양이' },
  },
];
