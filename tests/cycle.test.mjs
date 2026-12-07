import test from 'node:test';
import assert from 'node:assert/strict';
import {
  STEMS, BRANCHES, mod, cycleAt, forYear,
  isValidPair, indexForPair, yearInCycle, getCycle,
} from '../src/cycle.mjs';

test('the traditional stem, branch, and zodiac orders are complete', () => {
  assert.equal(STEMS.map(({ ko }) => ko).join(''), '갑을병정무기경신임계');
  assert.equal(STEMS.map(({ hanja }) => hanja).join(''), '甲乙丙丁戊己庚辛壬癸');
  assert.equal(BRANCHES.map(({ ko }) => ko).join(''), '자축인묘진사오미신유술해');
  assert.equal(BRANCHES.map(({ hanja }) => hanja).join(''), '子丑寅卯辰巳午未申酉戌亥');
  assert.deepEqual(BRANCHES.map(({ animal }) => animal), [
    '쥐', '소', '호랑이', '토끼', '용', '뱀', '말', '양', '원숭이', '닭', '개', '돼지',
  ]);
});

test('all sixty annual names are distinct, from 갑자 through 계해', () => {
  const cycle = getCycle();
  assert.equal(cycle.length, 60);
  assert.equal(new Set(cycle.map(({ ko }) => ko)).size, 60);
  assert.equal(new Set(cycle.map(({ hanja }) => hanja)).size, 60);
  assert.equal(cycle[0].ko, '갑자');
  assert.equal(cycle[59].ko, '계해');
  assert.deepEqual(cycle.map(({ ordinal }) => ordinal), Array.from({ length: 60 }, (_, i) => i + 1));
});

test('the first simultaneous return is after sixty steps, not ten or twelve', () => {
  const initial = cycleAt(0);
  assert.equal(cycleAt(10).stem.ko, initial.stem.ko);
  assert.notEqual(cycleAt(10).branch.ko, initial.branch.ko);
  assert.equal(cycleAt(12).branch.ko, initial.branch.ko);
  assert.notEqual(cycleAt(12).stem.ko, initial.stem.ko);
  for (let step = 1; step < 60; step += 1) {
    assert.notEqual(cycleAt(step).ko, initial.ko);
  }
  assert.deepEqual(cycleAt(60), initial);
  assert.deepEqual(cycleAt(120), initial);
});

test('each stem occurs six times and each animal occurs five times per cycle', () => {
  const cycle = getCycle();
  for (let i = 0; i < STEMS.length; i += 1) {
    assert.equal(cycle.filter(({ stemIndex }) => stemIndex === i).length, 6);
  }
  for (let i = 0; i < BRANCHES.length; i += 1) {
    assert.equal(cycle.filter(({ branchIndex }) => branchIndex === i).length, 5);
  }
});

test('exactly sixty of the 120 combinations are reachable and match yin/yang', () => {
  const reachable = [];
  for (let stem = 0; stem < 10; stem += 1) {
    for (let branch = 0; branch < 12; branch += 1) {
      if (isValidPair(stem, branch)) {
        const index = indexForPair(stem, branch);
        assert.notEqual(index, null);
        const pair = cycleAt(index);
        assert.equal(pair.stemIndex, stem);
        assert.equal(pair.branchIndex, branch);
        assert.equal(pair.stem.yinYang, pair.branch.yinYang);
        reachable.push(index);
      } else {
        assert.equal(indexForPair(stem, branch), null);
      }
    }
  }
  assert.equal(reachable.length, 60);
  assert.equal(new Set(reachable).size, 60);
  assert.equal(indexForPair(0, 1), null, '갑축 does not belong to the cycle');
  assert.equal(indexForPair(1, 0), null, '을자 does not belong to the cycle');
});

test('known modern annual labels and their animal associations are correct', () => {
  for (const [year, ko, hanja, animal] of [
    [1984, '갑자', '甲子', '쥐'],
    [2008, '무자', '戊子', '쥐'],
    [2024, '갑진', '甲辰', '용'],
    [2025, '을사', '乙巳', '뱀'],
    [2026, '병오', '丙午', '말'],
    [2027, '정미', '丁未', '양'],
    [2044, '갑자', '甲子', '쥐'],
  ]) {
    assert.equal(forYear(year).ko, ko, String(year));
    assert.equal(forYear(year).hanja, hanja, String(year));
    assert.equal(forYear(year).animal, animal, String(year));
    assert.equal(forYear(year).year, year);
  }
  assert.equal(forYear(2026).ordinal, 43);
  assert.equal(forYear(2026).colorName, '붉은');
  assert.equal(forYear(2026).element, '화');
});

test('the supported proleptic years agree with independent last-digit / branch rules', () => {
  for (let year = 1; year <= 9999; year += 1) {
    const value = forYear(year);
    assert.equal(value.stemIndex, ((year - 4) % 10 + 10) % 10);
    assert.equal(value.branchIndex, ((year - 4) % 12 + 12) % 12);
  }
  assert.equal(forYear(1).ko, '신유');
  assert.equal(forYear(9999).ko, '기해');
});

test('negative indices wrap correctly and the return boundary has no negative zero', () => {
  assert.equal(mod(-1, 60), 59);
  assert.equal(mod(-61, 60), 59);
  assert.equal(mod(-60, 60), 0);
  assert.equal(Object.is(mod(-60, 60), -0), false);
  assert.equal(cycleAt(-1).ko, '계해');
  assert.deepEqual(cycleAt(-60), cycleAt(0));
  assert.equal(forYear(1983).ko, '계해');
});

test('cycle block selection respects the 1984 and 2044 block boundaries', () => {
  assert.equal(yearInCycle(0, 2026), 1984);
  assert.equal(yearInCycle(42, 2026), 2026);
  assert.equal(yearInCycle(59, 2026), 2043);
  assert.equal(yearInCycle(0, 2043), 1984);
  assert.equal(yearInCycle(0, 2044), 2044);
  assert.equal(yearInCycle(59, 1983), 1983);
  assert.equal(yearInCycle(60, 2026), 1984);
  assert.equal(yearInCycle(-1, 2026), 2043);
});

test('edge blocks remain mathematically intact, even outside supported display years', () => {
  assert.equal(yearInCycle(0, 1), -56);
  assert.equal(yearInCycle(59, 1), 3);
  assert.equal(yearInCycle(0, 9999), 9964);
  assert.equal(yearInCycle(59, 9999), 10023);
});

test('numeric-string, fractional, non-finite and unsupported year inputs are rejected', () => {
  for (const value of ['2026', '', null, undefined, NaN, Infinity, -Infinity, 2026.5, {}, []]) {
    assert.throws(() => forYear(value), TypeError);
  }
  for (const value of [0, -1, 10000]) {
    assert.throws(() => forYear(value), RangeError);
  }
  assert.throws(() => forYear(Number.MAX_SAFE_INTEGER + 1), TypeError);
  assert.throws(() => yearInCycle(0, 0), RangeError);
});

test('invalid indices and divisors cannot silently corrupt the cycle', () => {
  for (const value of ['0', null, undefined, NaN, Infinity, 1.5, Number.MAX_SAFE_INTEGER + 1]) {
    assert.throws(() => cycleAt(value), TypeError);
  }
  for (const divisor of [0, -60]) assert.throws(() => mod(1, divisor), RangeError);
  for (const divisor of [NaN, Infinity, 1.5, '60']) assert.throws(() => mod(1, divisor), TypeError);
  for (const pair of [[-1, 0], [10, 0], [0, -1], [0, 12], ['0', 0], [0.5, 0], [NaN, 0]]) {
    assert.equal(isValidPair(...pair), false);
    assert.equal(indexForPair(...pair), null);
  }
});

test('five element pairs retain their traditional colors and alternating yin/yang', () => {
  assert.deepEqual(STEMS.filter((_, i) => i % 2 === 0).map(({ element }) => element), ['목', '화', '토', '금', '수']);
  assert.deepEqual(STEMS.filter((_, i) => i % 2 === 0).map(({ colorName }) => colorName), ['푸른', '붉은', '노란', '흰', '검은']);
  for (let i = 0; i < 10; i += 2) {
    assert.equal(STEMS[i].element, STEMS[i + 1].element);
    assert.equal(STEMS[i].color, STEMS[i + 1].color);
    assert.equal(STEMS[i].yinYang, '양');
    assert.equal(STEMS[i + 1].yinYang, '음');
  }
});

test('consumer code cannot alter the shared source tables', () => {
  assert.ok(Object.isFrozen(STEMS));
  assert.ok(Object.isFrozen(BRANCHES));
  assert.throws(() => { STEMS[0].ko = '변경'; }, TypeError);
  assert.throws(() => { BRANCHES[0].animal = '변경'; }, TypeError);
  const entries = getCycle();
  entries.pop();
  assert.equal(getCycle().length, 60);
});
