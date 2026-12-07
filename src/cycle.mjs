/**
 * 육십갑자 순환 모델.
 *
 * 연도 대표 간지를 계산한다. 음력 설이나 입춘의 날짜를 판정하지 않으므로
 * 특정 생일의 띠 또는 사주를 계산하는 용도로 사용하지 않는다.
 * 배열은 갑자(甲子)를 0번으로 하는 순서를 따른다.
 */

const immutableEntries = (entries) => Object.freeze(entries.map(Object.freeze));

export const STEMS = immutableEntries([
  { ko: '갑', hanja: '甲', element: '목', elementHanja: '木', color: '#2F6758', colorName: '푸른', yinYang: '양' },
  { ko: '을', hanja: '乙', element: '목', elementHanja: '木', color: '#2F6758', colorName: '푸른', yinYang: '음' },
  { ko: '병', hanja: '丙', element: '화', elementHanja: '火', color: '#B44B40', colorName: '붉은', yinYang: '양' },
  { ko: '정', hanja: '丁', element: '화', elementHanja: '火', color: '#B44B40', colorName: '붉은', yinYang: '음' },
  { ko: '무', hanja: '戊', element: '토', elementHanja: '土', color: '#A47521', colorName: '노란', yinYang: '양' },
  { ko: '기', hanja: '己', element: '토', elementHanja: '土', color: '#A47521', colorName: '노란', yinYang: '음' },
  { ko: '경', hanja: '庚', element: '금', elementHanja: '金', color: '#657C8B', colorName: '흰', yinYang: '양' },
  { ko: '신', hanja: '辛', element: '금', elementHanja: '金', color: '#657C8B', colorName: '흰', yinYang: '음' },
  { ko: '임', hanja: '壬', element: '수', elementHanja: '水', color: '#384C70', colorName: '검은', yinYang: '양' },
  { ko: '계', hanja: '癸', element: '수', elementHanja: '水', color: '#384C70', colorName: '검은', yinYang: '음' },
]);

export const BRANCHES = immutableEntries([
  { ko: '자', hanja: '子', animal: '쥐', english: 'Rat', yinYang: '양' },
  { ko: '축', hanja: '丑', animal: '소', english: 'Ox', yinYang: '음' },
  { ko: '인', hanja: '寅', animal: '호랑이', english: 'Tiger', yinYang: '양' },
  { ko: '묘', hanja: '卯', animal: '토끼', english: 'Rabbit', yinYang: '음' },
  { ko: '진', hanja: '辰', animal: '용', english: 'Dragon', yinYang: '양' },
  { ko: '사', hanja: '巳', animal: '뱀', english: 'Snake', yinYang: '음' },
  { ko: '오', hanja: '午', animal: '말', english: 'Horse', yinYang: '양' },
  { ko: '미', hanja: '未', animal: '양', english: 'Sheep', yinYang: '음' },
  { ko: '신', hanja: '申', animal: '원숭이', english: 'Monkey', yinYang: '양' },
  { ko: '유', hanja: '酉', animal: '닭', english: 'Rooster', yinYang: '음' },
  { ko: '술', hanja: '戌', animal: '개', english: 'Dog', yinYang: '양' },
  { ko: '해', hanja: '亥', animal: '돼지', english: 'Pig', yinYang: '음' },
]);

function requireInteger(value, label) {
  if (!Number.isSafeInteger(value)) {
    throw new TypeError(`${label} must be a finite safe integer.`);
  }
}

function requireYear(year) {
  requireInteger(year, 'year');
  if (year < 1 || year > 9999) {
    throw new RangeError('year must be between 1 and 9999.');
  }
}

/** Positive modulo, including indices before the reference year. */
export function mod(value, divisor) {
  requireInteger(value, 'value');
  requireInteger(divisor, 'divisor');
  if (divisor <= 0) throw new RangeError('divisor must be positive.');
  const remainder = value % divisor;
  return remainder === 0 ? 0 : remainder < 0 ? remainder + divisor : remainder;
}

/** Return a normalized entry. Both sequences advance one position together. */
export function cycleAt(index) {
  const normalizedIndex = mod(index, 60);
  const stemIndex = normalizedIndex % STEMS.length;
  const branchIndex = normalizedIndex % BRANCHES.length;
  const stem = STEMS[stemIndex];
  const branch = BRANCHES[branchIndex];
  return Object.freeze({
    index: normalizedIndex,
    ordinal: normalizedIndex + 1,
    stemIndex,
    branchIndex,
    stem,
    branch,
    ko: stem.ko + branch.ko,
    hanja: stem.hanja + branch.hanja,
    animal: branch.animal,
    element: stem.element,
    colorName: stem.colorName,
    yinYang: stem.yinYang,
  });
}

/** 1984 is a 甲子 year. This is an annual label, not a birth-date conversion. */
export function forYear(year) {
  requireYear(year);
  return Object.freeze({ ...cycleAt(year - 1984), year });
}

function isIndex(value, length) {
  return Number.isInteger(value) && value >= 0 && value < length;
}

/** The simultaneous sequence reaches only equal-parity stem/branch pairs. */
export function isValidPair(stemIndex, branchIndex) {
  return isIndex(stemIndex, STEMS.length)
    && isIndex(branchIndex, BRANCHES.length)
    && stemIndex % 2 === branchIndex % 2;
}

/** Return the unique position of a reachable pair, or null for an invalid pair. */
export function indexForPair(stemIndex, branchIndex) {
  if (!isValidPair(stemIndex, branchIndex)) return null;
  for (let index = stemIndex; index < 60; index += STEMS.length) {
    if (index % BRANCHES.length === branchIndex) return index;
  }
  return null;
}

/**
 * Select an entry in the same 60-year block as anchorYear.
 * Blocks begin at a 甲子 year: 1984..2043, 2044..2103, and so on.
 * At the supported-year edges the block can extend outside 1..9999.
 * The caller decides whether to display or disable those out-of-range years.
 */
export function yearInCycle(index, anchorYear) {
  requireYear(anchorYear);
  const normalizedIndex = mod(index, 60);
  const blockStart = 1984 + Math.floor((anchorYear - 1984) / 60) * 60;
  return blockStart + normalizedIndex;
}

/** Return a fresh array of all sixty entries in order. */
export function getCycle() {
  return Array.from({ length: 60 }, (_, index) => cycleAt(index));
}
