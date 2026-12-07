import { STEMS, BRANCHES, mod, cycleAt, forYear, indexForPair, yearInCycle, getCycle } from './cycle.mjs';
import { SOURCES, QUIZ, CULTURES } from './content.mjs';
import { zodiacArt } from './zodiac-art.mjs';

const $ = (selector, context = document) => context.querySelector(selector);
const $$ = (selector, context = document) => [...context.querySelectorAll(selector)];
const MIN_YEAR = 1900;
const MAX_YEAR = 2100;
const currentYear = Math.max(MIN_YEAR, Math.min(MAX_YEAR, Number(new Intl.DateTimeFormat('en', { year: 'numeric', timeZone: 'Asia/Seoul' }).format(new Date()))));
const queryYear = Number(new URL(location.href).searchParams.get('year'));
const initialYear = Number.isInteger(queryYear) && queryYear >= MIN_YEAR && queryYear <= MAX_YEAR ? queryYear : currentYear;
const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
const state = {
  year: initialYear,
  playing: false,
  timer: null,
  reducedMotion: motionQuery.matches,
  motionOverride: false,
  culture: 'korea',
  selectedAnimal: forYear(initialYear).branchIndex,
  filter: 'all',
  labStep: 0,
  quizIndex: 0,
  answers: Array(QUIZ.length).fill(null),
};
const elementNames = { 목: '나무', 화: '불', 토: '흙', 금: '쇠', 수: '물' };
const colorNames = { 푸른: '푸른색', 붉은: '붉은색', 노란: '노란색', 흰: '흰색', 검은: '검은색' };
const wheel = $('#time-wheel');
let toastTimer;

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]));
}

function tell(message) {
  clearTimeout(toastTimer);
  const toast = $('#toast');
  toast.textContent = message;
  toast.hidden = false;
  toastTimer = setTimeout(() => { toast.hidden = true; }, 4200);
}

function position(radius, index, length) {
  const angle = (index / length) * Math.PI * 2 - Math.PI / 2;
  return [340 + Math.cos(angle) * radius, 340 + Math.sin(angle) * radius];
}

function prepareWheel() {
  $('#wheel-ticks').innerHTML = Array.from({ length: 60 }, (_, index) => {
    const [x1, y1] = position(index % 5 === 0 ? 298 : 305, index, 60);
    const [x2, y2] = position(313, index, 60);
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#8FA28B" stroke-width="${index % 5 === 0 ? 1.3 : .7}" data-tick="${index}"/>`;
  }).join('');
  for (const [kind, entries, radius, circleRadius] of [['stem', STEMS, 183, 28], ['branch', BRANCHES, 258, 30]]) {
    $(`#${kind}-orbit`).innerHTML = entries.map((entry, index) => {
      const [x, y] = position(radius, index, entries.length);
      return `<g class="orbit-node" data-${kind}="${index}"><g class="upright" style="transform-origin:${x}px ${y}px"><circle cx="${x}" cy="${y}" r="${circleRadius}"/><text class="glyph" x="${x}" y="${y - 6}">${entry.hanja}</text><text class="small-label" x="${x}" y="${y + 17}">${entry.ko}${kind === 'branch' ? ` · ${entry.animal}` : ''}</text></g></g>`;
    }).join('');
  }
}

function renderWheel(entry) {
  for (const [kind, length, activeIndex] of [['stem', 10, entry.stemIndex], ['branch', 12, entry.branchIndex]]) {
    // A continuous angle keeps wraparound 59 -> 0 moving forward without a reverse spin.
    const rotation = -(state.year - 1984) * (360 / length);
    const orbit = $(`#${kind}-orbit`);
    orbit.style.transform = `rotate(${rotation}deg)`;
    $$('.upright', orbit).forEach((label) => { label.style.transform = `rotate(${-rotation}deg)`; });
    $$(`[data-${kind}]`, orbit).forEach((node) => node.classList.toggle('active', Number(node.dataset[kind]) === activeIndex));
  }
  $$('[data-tick]').forEach((tick) => {
    const active = Number(tick.dataset.tick) === entry.index;
    tick.setAttribute('stroke', active ? '#B44B40' : '#8FA28B');
    tick.setAttribute('stroke-width', active ? '3.5' : Number(tick.dataset.tick) % 5 === 0 ? '1.3' : '.7');
  });
  $('#center-year').textContent = state.year;
  $('#center-art').innerHTML = zodiacArt(entry.branchIndex);
  $('#center-ko').textContent = entry.ko;
  $('#center-hanja').textContent = entry.hanja;
  $('#center-caption').textContent = `${entry.colorName} ${entry.animal}의 해`;
  wheel.setAttribute('aria-valuenow', String(state.year));
  wheel.setAttribute('aria-valuetext', `${state.year}년 ${entry.ko}, ${entry.animal}띠, ${entry.ordinal}번째 간지`);
}

function renderReading(entry) {
  $('#reading-year').textContent = `${state.year}년`;
  $('#reading-name').textContent = `${entry.ko}년`;
  $('#reading-stem').textContent = `${entry.stem.ko} ${entry.stem.hanja}`;
  $('#reading-element').textContent = `${elementNames[entry.element]}의 상징 · ${colorNames[entry.colorName]}`;
  $('#reading-branch').textContent = `${entry.branch.ko} ${entry.branch.hanja}`;
  $('#reading-animal').textContent = entry.animal;
  $('#reading-result').textContent = `${entry.colorName} ${entry.animal}의 해`;
  $('#reading-ordinal').textContent = `60개 중 ${entry.ordinal}번째`;
}

function renderYear() {
  const entry = forYear(state.year);
  $('#year-input').value = state.year;
  $('#year-range').value = state.year;
  $('#year-input').removeAttribute('aria-invalid');
  $('#year-feedback').textContent = '';
  $$('[data-step]').forEach((button) => {
    const target = state.year + Number(button.dataset.step);
    button.disabled = target < MIN_YEAR || target > MAX_YEAR;
  });
  renderWheel(entry);
  renderReading(entry);
  renderTable();
  renderGallery();
}

function setYear(value, { pause = true, updateUrl = true, syncAnimal = true } = {}) {
  if (!Number.isInteger(value) || value < MIN_YEAR || value > MAX_YEAR) return false;
  if (pause) stopPlayback();
  state.year = value;
  if (syncAnimal) state.selectedAnimal = forYear(value).branchIndex;
  renderYear();
  if (updateUrl) {
    const url = new URL(location.href);
    url.searchParams.set('year', String(value));
    history.replaceState({}, '', url);
  }
  return true;
}

function boundedYear(value) { return Math.max(MIN_YEAR, Math.min(MAX_YEAR, value)); }

function handleYearInput() {
  const input = $('#year-input');
  if (input.value.trim() === '' || !setYear(Number(input.value))) {
    stopPlayback();
    input.setAttribute('aria-invalid', 'true');
    $('#year-feedback').textContent = '1900부터 2100까지의 연도를 정수로 입력해 주세요.';
  }
}

function renderPlayButton() {
  $('#play-toggle').setAttribute('aria-pressed', String(state.playing));
  $('#play-symbol').textContent = state.playing ? 'Ⅱ' : '▶';
  $('#play-label').textContent = state.playing ? '잠시 멈추기' : '시간 흘려보기';
  // Continuous playback should not repeatedly interrupt screen readers.
  $('.reading-strip').setAttribute('aria-live', state.playing ? 'off' : 'polite');
  $('#animal-detail').setAttribute('aria-live', state.playing ? 'off' : 'polite');
}

function stopPlayback() {
  clearInterval(state.timer);
  state.timer = null;
  state.playing = false;
  renderPlayButton();
}

function startPlayback() {
  if (state.year >= MAX_YEAR) { tell('2100년까지 왔어요. 이전 연도로 이동하면 다시 흘려볼 수 있어요.'); return; }
  clearInterval(state.timer);
  state.playing = true;
  renderPlayButton();
  state.timer = setInterval(() => {
    if (state.year >= MAX_YEAR) { stopPlayback(); return; }
    setYear(state.year + 1, { pause: false });
    if (state.year === MAX_YEAR) stopPlayback();
  }, Number($('#play-speed').value));
}

function renderMotion() {
  document.body.classList.toggle('reduced-motion', state.reducedMotion);
  $('#motion-toggle').setAttribute('aria-pressed', String(state.reducedMotion));
  $('#motion-toggle').title = state.reducedMotion ? '회전 애니메이션이 줄어든 상태' : '회전 애니메이션 줄이기';
}

function prepareTracks() {
  for (const [kind, entries] of [['stem', STEMS], ['branch', BRANCHES]]) {
    $(`#${kind}-track`).innerHTML = entries.map((entry, index) => `<div class="track-token" data-${kind}-token="${index}"><b>${entry.hanja}</b><span>${entry.ko}</span></div>`).join('');
  }
}

function renderLab() {
  const entry = cycleAt(state.labStep);
  $$('[data-stem-token]').forEach((node) => node.classList.toggle('active', Number(node.dataset.stemToken) === entry.stemIndex));
  $$('[data-branch-token]').forEach((node) => node.classList.toggle('active', Number(node.dataset.branchToken) === entry.branchIndex));
  $('#stem-laps').textContent = Math.floor(state.labStep / 10);
  $('#branch-laps').textContent = Math.floor(state.labStep / 12);
  $('#lab-count').textContent = state.labStep ? `${state.labStep}칸 뒤` : '출발';
  $('#lab-pair').innerHTML = `${entry.ko} <small>${entry.hanja}</small>`;
  let comment = '두 순서가 함께 한 칸씩 움직이고 있어요.';
  if (state.labStep === 0) comment = '두 고리가 처음 만난 자리예요.';
  else if (state.labStep === 60) comment = '다시 갑자! 천간 6바퀴, 지지 5바퀴를 돌았어요.';
  else if (state.labStep % 12 === 0) comment = '쥐는 돌아왔지만, 앞 글자는 아직 달라요.';
  else if (state.labStep % 10 === 0) comment = '갑은 돌아왔지만, 뒷 글자는 아직 달라요.';
  $('#lab-comment').textContent = comment;
  $('#lab-range').value = state.labStep;
  $('#lab-step-label').textContent = `${state.labStep} / 60`;
  $('#lab-next').disabled = state.labStep === 60;
  $('#lab-reset').disabled = state.labStep === 0;
}

function preparePair() {
  for (const [kind, entries] of [['stem', STEMS], ['branch', BRANCHES]]) {
    $(`#pair-${kind}`).innerHTML = entries.map((entry, index) => `<option value="${index}">${entry.ko} ${entry.hanja} · ${entry.yinYang}</option>`).join('');
  }
  $('#pair-branch').value = '1';
  renderPair();
}

function renderPair() {
  const stemIndex = Number($('#pair-stem').value);
  const branchIndex = Number($('#pair-branch').value);
  const index = indexForPair(stemIndex, branchIndex);
  const output = $('#pair-result');
  const name = STEMS[stemIndex].ko + BRANCHES[branchIndex].ko;
  output.classList.toggle('invalid', index === null);
  output.textContent = index === null
    ? `${name}: 함께 도는 순서에서는 만나지 않아요. 음양이 다른 조합이에요.`
    : `${name}: ${index + 1}번째로 만나는 짝! 둘 다 ${STEMS[stemIndex].yinYang}이에요.`;
}

function cultureState() { return CULTURES.find((culture) => culture.id === state.culture); }

function renderGallery() {
  const culture = cultureState();
  $('#zodiac-gallery').innerHTML = BRANCHES.map((entry, index) => {
    const animal = culture.overrides[index] || entry.animal;
    return `<button type="button" class="zodiac-card" data-animal="${index}" aria-pressed="${index === state.selectedAnimal}" aria-label="${index + 1}번째 ${entry.ko} ${entry.hanja}, ${animal}"><span class="animal-index">${String(index + 1).padStart(2, '0')}</span>${culture.overrides[index] ? '<span class="culture-variation">다른 모습</span>' : ''}${zodiacArt(index, culture.overrides[index])}<span class="zodiac-card-label"><b>${animal}</b><span>${entry.ko} ${entry.hanja}</span></span></button>`;
  }).join('');
  const selected = BRANCHES[state.selectedAnimal];
  const animal = culture.overrides[state.selectedAnimal] || selected.animal;
  const difference = culture.overrides[state.selectedAnimal] ? `한국의 ${selected.animal} 자리를 ${culture.label}에서는 ${animal}로 표현해요.` : `열두 지지 중 ${state.selectedAnimal + 1}번째예요. 같은 지지는 12년마다 돌아옵니다.`;
  $('#animal-detail').innerHTML = `<span class="detail-glyph" aria-hidden="true">${selected.hanja}</span><div><h3>${selected.ko} · ${animal}</h3><p>${difference}</p></div><button class="text-link" type="button" id="find-animal-year">다이얼에서 이 지지 찾기 <span aria-hidden="true">↗</span></button>`;
  $('#culture-note').textContent = `${culture.note} 위의 연도 다이얼과 60갑자표는 한국의 동물 표현을 유지합니다.`;
  $$('[data-culture]').forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.culture === state.culture)));
}

function nearestYearFor(kind, target) {
  const length = kind === 'stem' ? 10 : 12;
  const currentIndex = kind === 'stem' ? forYear(state.year).stemIndex : forYear(state.year).branchIndex;
  const forward = mod(target - currentIndex, length);
  const candidates = [state.year + forward, state.year + forward - length].filter((year) => year >= MIN_YEAR && year <= MAX_YEAR);
  candidates.sort((a, b) => Math.abs(a - state.year) - Math.abs(b - state.year));
  return candidates[0] ?? state.year;
}

function renderTable() {
  const start = yearInCycle(0, state.year);
  $('#cycle-period').textContent = `${start}–${start + 59}`;
  $('#sixty-grid').innerHTML = getCycle().map((entry) => {
    const year = start + entry.index;
    const outOfRange = year < MIN_YEAR || year > MAX_YEAR;
    const hidden = state.filter !== 'all' && Number(state.filter) !== entry.branchIndex;
    return `<button type="button" class="cycle-cell" data-year="${year}" style="--element-color:${entry.stem.color}" aria-pressed="${year === state.year}" aria-label="${entry.ordinal}번째 ${entry.ko} ${entry.hanja}, ${year}년, ${entry.animal}띠${outOfRange ? ', 탐색 범위 밖' : ''}" ${outOfRange ? 'disabled' : ''} ${hidden ? 'hidden' : ''}><span class="cycle-number">${String(entry.ordinal).padStart(2, '0')}</span><b>${entry.ko}</b><span class="cycle-hanja">${entry.hanja}</span><span class="cycle-year">${year}년 · ${entry.animal}</span></button>`;
  }).join('');
}

function downloadTable() {
  const start = yearInCycle(0, state.year);
  const rows = [['순번', '연도', '간지', '한자', '천간', '지지', '띠', '전통 오행', '전통 색']];
  getCycle().forEach((entry) => rows.push([entry.ordinal, start + entry.index, entry.ko, entry.hanja, entry.stem.ko, entry.branch.ko, entry.animal, entry.element, entry.colorName]));
  const csv = '\uFEFF' + rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(',')).join('\r\n') + '\r\n';
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `sexagenary-cycle-${start}-${start + 59}.csv`;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  tell(`${start}년부터 ${start + 59}년까지의 60갑자표를 저장했어요.`);
}

function renderQuiz({ focus = false } = {}) {
  const question = QUIZ[state.quizIndex];
  $('#quiz-progress').innerHTML = QUIZ.map((_, index) => `<span class="quiz-dot ${index === state.quizIndex ? 'current' : state.answers[index] !== null ? 'done' : ''}" aria-label="${index + 1}번 ${state.answers[index] !== null ? '답변 완료' : index === state.quizIndex ? '풀고 있는 문제' : '남은 문제'}"></span>`).join('');
  if (!question) {
    const score = state.answers.filter((answer, index) => answer === QUIZ[index].answer).length;
    $('#quiz-stage').innerHTML = `<p class="quiz-counter">다섯 가지 발견, 완료</p><h3 tabindex="-1" id="quiz-question">시간의 규칙을 한 바퀴 만났어요.</h3><p class="quiz-score">${score}<small> / ${QUIZ.length}</small></p><p class="quiz-finish-note">동물은 12년, 천간은 10년, 같은 간지는 60년.<br>외우는 것보다, 직접 움직여 본 감각을 기억해요.</p><button type="button" class="button primary" id="quiz-restart">다시 풀어보기</button>`;
  } else {
    const selected = state.answers[state.quizIndex];
    const answered = selected !== null;
    $('#quiz-stage').innerHTML = `<p class="quiz-counter">${state.quizIndex + 1} / ${QUIZ.length}</p><h3 tabindex="-1" id="quiz-question">${question.question}</h3><div class="quiz-options" role="group" aria-labelledby="quiz-question">${question.options.map((option, index) => `<button type="button" class="quiz-option ${answered && index === question.answer ? 'correct' : answered && selected === index ? 'wrong' : ''}" data-answer="${index}" ${answered ? 'disabled' : ''} aria-pressed="${selected === index}"><span aria-hidden="true">${answered && index === question.answer ? '✓' : String.fromCharCode(65 + index)}</span><span>${option}${answered && index === question.answer ? ' · 정답' : answered && selected === index ? ' · 내가 고른 답' : ''}</span></button>`).join('')}</div>${answered ? `<div class="quiz-feedback" role="status"><strong>${selected === question.answer ? '맞아요! 규칙이 보이기 시작했죠?' : '괜찮아요. 이 차이를 발견하면 돼요.'}</strong><p>${question.explanation}</p></div><button type="button" class="button primary" id="quiz-next">${state.quizIndex === QUIZ.length - 1 ? '결과 보기' : '다음 질문'}</button>` : ''}`;
  }
  if (focus) $('#quiz-question').focus({ preventScroll: true });
}

function renderSources() {
  $('#sources-list').innerHTML = SOURCES.map((source) => `<a class="source-row" id="source-${source.id}" href="${escapeHtml(source.url)}" target="_blank" rel="noopener noreferrer"><div><span class="source-organization">${source.organization}</span><b>${source.title}</b><p>${source.note}</p></div><span aria-hidden="true">↗</span><span class="sr-only">새 탭에서 열기</span></a>`).join('');
}

function goToWheel() {
  $('#explore').scrollIntoView({ behavior: state.reducedMotion ? 'instant' : 'smooth', block: 'start' });
  $('#year-input').focus({ preventScroll: true });
}

function setupWheelInteraction() {
  let gesture = null;
  const angleFor = (event) => {
    const box = wheel.getBoundingClientRect();
    return Math.atan2(event.clientY - box.top - box.height / 2, event.clientX - box.left - box.width / 2);
  };
  wheel.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    stopPlayback();
    const box = wheel.getBoundingClientRect();
    const radius = Math.hypot(event.clientX - box.left - box.width / 2, event.clientY - box.top - box.height / 2);
    if (radius < box.width * .23 || radius > box.width * .49) return;
    const node = event.target.closest('[data-stem],[data-branch]');
    gesture = { pointerId: event.pointerId, angle: angleFor(event), total: 0, startYear: state.year, moved: false, x: event.clientX, y: event.clientY, node };
    wheel.setPointerCapture(event.pointerId);
    $('#wheel-shell').classList.add('dragging');
  });
  wheel.addEventListener('pointermove', (event) => {
    if (!gesture || gesture.pointerId !== event.pointerId) return;
    const angle = angleFor(event);
    let delta = angle - gesture.angle;
    if (delta > Math.PI) delta -= Math.PI * 2;
    if (delta < -Math.PI) delta += Math.PI * 2;
    gesture.total += delta;
    gesture.angle = angle;
    if (Math.hypot(event.clientX - gesture.x, event.clientY - gesture.y) > 5) gesture.moved = true;
    if (gesture.moved) {
      // Match the hand's clockwise movement while the selected pair stays at the top.
      const step = Math.round(-gesture.total / (Math.PI / 30));
      const year = boundedYear(gesture.startYear + step);
      if (year !== state.year) setYear(year);
    }
  });
  const endGesture = (event) => {
    if (!gesture || gesture.pointerId !== event.pointerId) return;
    if (event.type === 'pointerup' && !gesture.moved && gesture.node) {
      const kind = gesture.node.hasAttribute('data-stem') ? 'stem' : 'branch';
      setYear(nearestYearFor(kind, Number(gesture.node.dataset[kind])));
    }
    if (wheel.hasPointerCapture(event.pointerId)) wheel.releasePointerCapture(event.pointerId);
    gesture = null;
    $('#wheel-shell').classList.remove('dragging');
  };
  wheel.addEventListener('pointerup', endGesture);
  wheel.addEventListener('pointercancel', endGesture);
  wheel.addEventListener('lostpointercapture', endGesture);
  wheel.addEventListener('keydown', (event) => {
    const delta = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 12, PageDown: -12 }[event.key];
    if (delta !== undefined) { event.preventDefault(); setYear(boundedYear(state.year + delta)); }
    else if (event.key === 'Home' || event.key === 'End') { event.preventDefault(); setYear(event.key === 'Home' ? MIN_YEAR : MAX_YEAR); }
  });
}

$('#year-input').addEventListener('change', handleYearInput);
$('#year-input').addEventListener('keydown', (event) => {
  if (event.key === 'Enter') { event.preventDefault(); handleYearInput(); }
  else if (event.key === 'Escape') { $('#year-input').value = state.year; $('#year-input').removeAttribute('aria-invalid'); $('#year-feedback').textContent = ''; }
});
$('#year-range').addEventListener('input', (event) => setYear(Number(event.target.value)));
$$('[data-step]').forEach((button) => button.addEventListener('click', () => setYear(state.year + Number(button.dataset.step))));
$('#this-year').addEventListener('click', () => setYear(currentYear));
$('#play-toggle').addEventListener('click', () => state.playing ? stopPlayback() : startPlayback());
$('#play-speed').addEventListener('change', () => { if (state.playing) startPlayback(); });
// Preserve partially typed years and keyboard focus when the learner starts
// another action. Only the playback button and speed chooser can keep playing.
for (const eventName of ['pointerdown', 'focusin']) {
  document.addEventListener(eventName, (event) => {
    if (state.playing && !event.target.closest('#play-toggle, #play-speed')) stopPlayback();
  });
}
document.addEventListener('visibilitychange', () => { if (document.hidden) stopPlayback(); });
addEventListener('pagehide', stopPlayback);
$('#motion-toggle').addEventListener('click', () => { state.motionOverride = true; state.reducedMotion = !state.reducedMotion; renderMotion(); });
motionQuery.addEventListener('change', (event) => { if (!state.motionOverride) { state.reducedMotion = event.matches; renderMotion(); } });
$('#share-year').addEventListener('click', async () => {
  const url = new URL(location.href);
  url.searchParams.set('year', String(state.year));
  url.hash = 'explore';
  try { await navigator.clipboard.writeText(url.toString()); tell(`${state.year}년으로 바로 오는 링크를 복사했어요.`); }
  catch { tell('이 브라우저에서는 자동 복사가 막혀 있어요. 주소창의 연도 링크를 복사해 주세요.'); }
});
$('#lab-next').addEventListener('click', () => { state.labStep = Math.min(60, state.labStep + 1); renderLab(); });
$('#lab-reset').addEventListener('click', () => { state.labStep = 0; renderLab(); });
$('#lab-range').addEventListener('input', (event) => { state.labStep = Number(event.target.value); renderLab(); });
$$('[data-lab-step]').forEach((button) => button.addEventListener('click', () => { state.labStep = Number(button.dataset.labStep); renderLab(); }));
$('#pair-stem').addEventListener('change', renderPair);
$('#pair-branch').addEventListener('change', renderPair);
$$('[data-culture]').forEach((button) => button.addEventListener('click', () => {
  state.culture = button.dataset.culture;
  if (state.culture === 'vietnam') state.selectedAnimal = 3;
  if (state.culture === 'japan') state.selectedAnimal = 11;
  renderGallery();
}));
$('#zodiac-gallery').addEventListener('click', (event) => {
  const button = event.target.closest('[data-animal]');
  if (!button) return;
  state.selectedAnimal = Number(button.dataset.animal);
  renderGallery();
  $(`[data-animal="${state.selectedAnimal}"]`).focus({ preventScroll: true });
});
$('#animal-detail').addEventListener('click', (event) => {
  if (!event.target.closest('#find-animal-year')) return;
  setYear(nearestYearFor('branch', state.selectedAnimal));
  goToWheel();
});
$('#animal-filter').insertAdjacentHTML('beforeend', BRANCHES.map((branch, index) => `<option value="${index}">${branch.animal} · ${branch.ko}${branch.hanja}</option>`).join(''));
$('#animal-filter').addEventListener('change', (event) => { state.filter = event.target.value; renderTable(); });
$('#sixty-grid').addEventListener('click', (event) => {
  const button = event.target.closest('[data-year]');
  if (!button || button.disabled) return;
  if (setYear(Number(button.dataset.year))) goToWheel();
});
$('#download-table').addEventListener('click', downloadTable);
$('#quiz-stage').addEventListener('click', (event) => {
  const answer = event.target.closest('[data-answer]');
  if (answer && state.answers[state.quizIndex] === null) {
    state.answers[state.quizIndex] = Number(answer.dataset.answer);
    renderQuiz();
    $('#quiz-next').focus({ preventScroll: true });
  } else if (event.target.closest('#quiz-next')) {
    state.quizIndex += 1;
    renderQuiz({ focus: true });
  } else if (event.target.closest('#quiz-restart')) {
    state.quizIndex = 0;
    state.answers.fill(null);
    renderQuiz({ focus: true });
  }
});
addEventListener('popstate', () => {
  const year = Number(new URL(location.href).searchParams.get('year'));
  setYear(Number.isInteger(year) && year >= MIN_YEAR && year <= MAX_YEAR ? year : currentYear, { updateUrl: false });
});

prepareWheel();
prepareTracks();
preparePair();
renderMotion();
renderLab();
renderQuiz();
renderSources();
renderYear();
setupWheelInteraction();
