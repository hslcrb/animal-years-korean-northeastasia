import { STEMS, BRANCHES, cycleAt, forYear, getCycle, indexForPair, yearInCycle, mod } from './cycle.mjs';
import { SOURCES } from './content.mjs';
import { zodiacArt } from './zodiac-art.mjs';
import { centreIn, quadraticPath, observeConnections } from './connections.mjs';
import { createGuide } from './guide.mjs';

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const SVG = 'http://www.w3.org/2000/svg';
const COLORS = ['#a4d7c5', '#efb0bd', '#e8d09a', '#b4d3e9', '#c6b7e3'];
const PRACTICE = [0, 1, 42, 34, 59];
const MIN_YEAR = 1900;
const MAX_YEAR = 2100;
const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
let manualMotion = false;
try { manualMotion = localStorage.getItem('ganji-reduced-motion') === 'true'; } catch {}
const currentYear = Number(new Intl.DateTimeFormat('en-US', { year: 'numeric', timeZone: 'Asia/Seoul' }).format(new Date()));
function yearFromURL() {
  const raw = new URL(location.href).searchParams.get('year');
  const value = raw === null ? currentYear : Number(raw);
  return Number.isInteger(value) && value >= MIN_YEAR && value <= MAX_YEAR ? value : Math.max(MIN_YEAR, Math.min(MAX_YEAR, currentYear));
}
const state = { year: yearFromURL(), mode: 'explore', pending: null, drag: null, practice: 0, completed: [], solved: false, hints: true };
const matrix = $('#matrix');
const layer = $('#connection-layer');
const paths = $('#connection-paths');
const ghost = $('#guide-path');
const dragPath = $('#drag-path');
let ignoreClickUntil = 0;
let guide;
const tone = (stem) => Math.floor(stem / 2);
const target = () => cycleAt(PRACTICE[state.practice]);
const reduced = () => motionQuery.matches || manualMotion;

function announce(text = '', error = false) {
  $('#status-line').textContent = text;
  $('#status-line').classList.toggle('error', error);
}
function updateURL() {
  const url = new URL(location.href);
  url.searchParams.set('year', String(state.year));
  history.replaceState(null, '', url);
  $('.legacy-link').href = `/legacy/?year=${state.year}`;
}
function supportedYear(index) {
  let year = yearInCycle(index, state.year);
  if (year < MIN_YEAR) year += 60;
  if (year > MAX_YEAR) year -= 60;
  return year;
}

// The model supplies every name and every valid pair. No second calendar table.
$('#column-heads').insertAdjacentHTML('beforeend', STEMS.map((stem, i) => `<button type="button" id="stem-${i}" class="stem-node tone-${tone(i)}" data-stem="${i}" aria-label="천간 ${stem.ko} ${stem.hanja}, ${stem.element}, ${stem.yinYang}. 선택하거나 동물까지 끌어서 연결" aria-pressed="false"><span>${stem.ko}</span><small>${stem.hanja}</small></button>`).join(''));
$('#matrix-rows').innerHTML = BRANCHES.map((branch, b) => `<div class="matrix-row" data-row="${b}"><button type="button" id="branch-${b}" class="branch-node" data-branch="${b}" aria-label="지지 ${branch.ko} ${branch.hanja}, ${branch.animal}. 선택한 천간과 연결" aria-pressed="false">${zodiacArt(b)}<span><span class="branch-letter">${branch.ko}<small>${branch.hanja}</small></span><span class="branch-animal">${branch.animal}</span></span></button>${STEMS.map((_, s) => {
  const index = indexForPair(s, b);
  if (index === null) return '<span class="empty-cell" aria-hidden="true"></span>';
  const pair = cycleAt(index);
  return `<button type="button" id="pair-${index}" class="pair-cell tone-${tone(s)}" data-index="${index}" data-s="${s}" data-b="${b}" aria-label="${pair.ko} ${pair.hanja}, ${pair.ordinal}번째, ${pair.animal}띠" aria-pressed="false" tabindex="-1"><span class="cell-name">${pair.ko}</span></button>`;
}).join('')}</div>`).join('');
$('#source-links').innerHTML = SOURCES.map((source) => `<a class="source-link" href="${source.url.replaceAll('&', '&amp;')}" target="_blank" rel="noopener noreferrer"><span><strong>${source.organization}</strong><small>${source.title}</small></span><span aria-hidden="true">↗</span></a>`).join('');
const stemNodes = $$('.stem-node');
const branchNodes = $$('.branch-node');
const pairNodes = $$('.pair-cell');

function endpoints(s, b) {
  const box = matrix.getBoundingClientRect();
  const sr = stemNodes[s].getBoundingClientRect();
  const br = branchNodes[b].getBoundingClientRect();
  const start = centreIn(box, sr);
  const end = centreIn(box, br);
  start.y = sr.bottom - box.top - 2;
  end.x = br.right - box.left - (window.innerWidth <= 540 ? 1.5 : 7.5);
  return { start, end };
}
function elbowPath(s, b, lane = 0) {
  const { start, end } = endpoints(s, b);
  const y = end.y + lane;
  const r = Math.min(12, Math.max(2, (y - start.y) / 2), (start.x - end.x) / 3);
  return `M ${start.x} ${start.y} V ${y - r} Q ${start.x} ${y} ${start.x - r} ${y} H ${end.x + 12} Q ${end.x + 3} ${y} ${end.x} ${end.y}`;
}
function addPath(entry, { lane = 0, current = false, animate = false } = {}) {
  const path = document.createElementNS(SVG, 'path');
  path.setAttribute('d', elbowPath(entry.stemIndex, entry.branchIndex, lane));
  path.setAttribute('stroke', COLORS[tone(entry.stemIndex)]);
  path.setAttribute('class', `connection-line${current ? ' is-current' : ''}`);
  path.dataset.index = String(entry.index);
  paths.append(path);
  if (animate && current && !reduced()) {
    const pulse = path.cloneNode();
    pulse.setAttribute('class', 'connection-pulse');
    pulse.setAttribute('stroke', '#ffffff');
    const length = Math.ceil(path.getTotalLength());
    pulse.style.setProperty('--path-length', `${length}px`);
    pulse.style.setProperty('--beam-travel', String(-(length + 38)));
    pulse.addEventListener('animationend', () => pulse.remove(), { once: true });
    paths.append(pulse);
  }
}
function drawConnections(animate = false) {
  const box = matrix.getBoundingClientRect();
  layer.setAttribute('viewBox', `0 0 ${box.width} ${box.height}`);
  paths.replaceChildren();
  const selected = forYear(state.year);
  if (state.mode === 'explore') {
    const related = getCycle().filter((entry) => entry.branchIndex === selected.branchIndex).sort((a, b) => a.stemIndex - b.stemIndex);
    related.filter((entry) => entry.index !== selected.index).forEach((entry) => {
      const lane = (tone(entry.stemIndex) - tone(selected.stemIndex)) * (box.width < 500 ? 2.5 : 3.5);
      addPath(entry, { lane });
    });
    addPath(selected, { current: true, animate });
  } else {
    state.completed.forEach((index) => addPath(cycleAt(index), { current: index === target().index, animate }));
  }
  if (state.mode === 'practice' && state.hints && !state.solved) {
    const entry = target();
    ghost.setAttribute('d', elbowPath(entry.stemIndex, entry.branchIndex));
  } else ghost.removeAttribute('d');
  if (state.drag?.moved) drawDrag(state.drag.x, state.drag.y);
  else dragPath.removeAttribute('d');
}
function render(animate = false) {
  const entry = forYear(state.year);
  const practice = state.mode === 'practice';
  $('#app').classList.toggle('is-practice', practice);
  $('#learning-board').setAttribute('aria-labelledby', `${state.mode}-tab`);
  $$('[data-mode]').forEach((button) => { const selected = button.dataset.mode === state.mode; button.setAttribute('aria-selected', String(selected)); button.tabIndex = selected ? 0 : -1; });
  ['equation', 'cycle-count', 'explore-controls', 'mode-note'].forEach((id) => $(`#${id}`).hidden = practice);
  ['practice-target', 'practice-controls', 'practice-progress', 'hint-toggle'].forEach((id) => $(`#${id}`).hidden = !practice);
  $('#result-stem').innerHTML = `${entry.stem.ko} <small>${entry.stem.hanja}</small>`;
  $('#result-branch').innerHTML = `${entry.branch.ko} <small>${entry.branch.hanja}</small>`;
  $('#result-name').textContent = entry.ko;
  $('#result-animal').textContent = entry.animal;
  $('#cycle-count').innerHTML = `<b>${entry.ordinal}</b><span>/ 60</span>`;
  $('#cycle-count').setAttribute('aria-label', `60개 중 ${entry.ordinal}번째`);
  $('#year-input').value = state.year;
  $('#year-input').removeAttribute('aria-invalid');
  $('#year-range').value = state.year;
  $('#year-range').style.setProperty('--progress', `${(state.year - MIN_YEAR) / 2}%`);
  $('#year-range').setAttribute('aria-valuetext', `${state.year}년 ${entry.ko}, ${entry.animal}띠`);
  $$('[data-step]').forEach((button) => { const next = state.year + Number(button.dataset.step); button.disabled = next < MIN_YEAR || next > MAX_YEAR; });
  stemNodes.forEach((node, s) => {
    const selected = state.pending === s || (!practice && state.pending === null && entry.stemIndex === s);
    node.classList.toggle('is-selected', selected);
    node.classList.toggle('is-pending', state.pending === s);
    node.classList.remove('is-wrong');
    node.setAttribute('aria-pressed', String(selected));
  });
  branchNodes.forEach((node, b) => {
    const selected = !practice && b === entry.branchIndex;
    node.classList.toggle('is-selected', selected);
    node.classList.remove('is-wrong', 'is-target');
    node.setAttribute('aria-pressed', String(selected));
  });
  pairNodes.forEach((node) => {
    const index = Number(node.dataset.index);
    const completed = state.completed.includes(index);
    const active = practice ? state.solved && index === target().index : index === entry.index;
    node.classList.toggle('is-selected', active);
    node.classList.toggle('same-branch', !practice && Number(node.dataset.b) === entry.branchIndex);
    node.classList.toggle('is-complete', practice && completed);
    node.classList.toggle('is-guide-target', practice && state.hints && !state.solved && index === target().index);
    node.setAttribute('aria-pressed', String(active));
    node.tabIndex = !practice && active ? 0 : -1;
    node.setAttribute('aria-disabled', String(practice));
  });
  if (practice) {
    const t = target();
    const finished = state.solved && state.practice === PRACTICE.length - 1;
    $('#practice-prefix').textContent = finished ? '연결 완료' : state.solved ? '잘 이었어요' : '이어 볼 이름';
    $('#target-name').textContent = finished ? `${PRACTICE.length}개` : t.ko;
    $('#practice-count').textContent = `${state.practice + 1} / ${PRACTICE.length}`;
    $('#practice-progress').innerHTML = PRACTICE.map((index, i) => `<i class="${state.completed.includes(index) ? 'is-done' : i === state.practice ? 'is-current' : ''}" aria-hidden="true"></i>`).join('');
    $('#practice-progress').setAttribute('aria-label', `${PRACTICE.length}개 중 ${state.completed.length}개 연결 완료`);
    $('#hint-toggle').setAttribute('aria-pressed', String(state.hints));
    $('#hint-toggle').disabled = state.solved;
    $('#practice-next').hidden = !state.solved;
    $('#practice-next').innerHTML = finished ? '살펴보기 <span aria-hidden="true">→</span>' : '다음 연결 <span aria-hidden="true">→</span>';
    $('#practice-instruction').textContent = finished ? '이제 원하는 두 글자를 이어 보세요.' : state.solved ? `${t.stem.ko} + ${t.branch.ko} = ${t.ko} · ${t.animal}띠` : state.pending !== null ? `왼쪽 ${t.branch.ko}·${t.animal}에 연결해 보세요.` : `위의 ${t.stem.ko}에서 왼쪽 ${t.branch.ko}까지 끌어 보세요.`;
    $('#board-caption').textContent = state.solved ? `${t.ko} ${t.hanja}` : '끌어서 잇거나, 두 곳을 차례로 누르세요';
    $('#board-action-hint').textContent = state.hints && !state.solved ? '점선을 따라' : '';
  } else {
    $('#board-caption').textContent = `${entry.animal}띠의 다섯 가지 간지`;
    $('#board-action-hint').textContent = '글자나 동물을 눌러 보세요';
  }
  drawConnections(animate);
  guide?.position();
}
function setYear(year, { message = '', animate = true } = {}) {
  if (!Number.isInteger(year) || year < MIN_YEAR || year > MAX_YEAR) return false;
  state.year = year;
  state.pending = null;
  render(animate);
  updateURL();
  announce(message);
  return true;
}
function setMode(mode, { keepGuide = false } = {}) {
  if (!keepGuide) guide?.close({ restoreFocus: false });
  state.mode = mode;
  state.pending = null;
  state.drag = null;
  matrix.classList.remove('has-drag');
  render();
  announce();
}
function resetPractice() {
  state.practice = 0;
  state.completed = [];
  state.solved = false;
  state.hints = true;
  state.pending = null;
  render();
  announce();
}
function chooseStem(s) {
  if (state.mode === 'practice' && state.solved) { announce('다음 연결을 눌러 계속해요.'); return; }
  state.pending = s;
  render();
  if (state.mode === 'practice' && s !== target().stemIndex) {
    stemNodes[s].classList.add('is-wrong');
    announce(`${target().ko}의 앞 글자 ${target().stem.ko}부터 골라요.`, true);
  } else {
    announce(`${STEMS[s].ko} 선택 · 왼쪽 동물에 연결하세요.`);
    guide?.signal(`stem:${s}`);
  }
}
function connectTo(b) {
  if (state.pending === null) {
    if (state.mode === 'practice') { announce('위의 천간을 먼저 선택하세요.'); return; }
    const current = forYear(state.year);
    const s = current.stemIndex % 2 === b % 2 ? current.stemIndex : (current.stemIndex + 1) % 10;
    setYear(supportedYear(indexForPair(s, b)));
    return;
  }
  const s = state.pending;
  const index = indexForPair(s, b);
  if (index === null) {
    branchNodes[b].classList.add('is-wrong');
    stemNodes[s].classList.add('is-wrong');
    announce(`${STEMS[s].ko}${BRANCHES[b].ko}: 없는 짝이에요. 두 줄을 함께 한 칸씩 옮겨요.`, true);
    return;
  }
  if (state.mode === 'practice' && index !== target().index) {
    branchNodes[b].classList.add('is-wrong');
    announce(`${cycleAt(index).ko}도 있는 짝이에요. 이번에는 ${target().ko}를 이어요.`, true);
    return;
  }
  if (state.mode === 'practice') {
    state.solved = true;
    if (!state.completed.includes(index)) state.completed.push(index);
  }
  setYear(supportedYear(index), { message: `${STEMS[s].ko} + ${BRANCHES[b].ko} = ${cycleAt(index).ko}` });
  guide?.signal(`pair:${index}`);
  if (state.mode === 'practice' && !guide?.isOpen) $('#practice-next').focus({ preventScroll: true });
}
function hitBranch(x, y) {
  const node = document.elementFromPoint(x, y)?.closest('[data-branch]');
  return node ? Number(node.dataset.branch) : null;
}
function drawDrag(x, y) {
  if (!state.drag) return;
  const s = state.drag.stem;
  const box = matrix.getBoundingClientRect();
  const from = endpoints(s, 0).start;
  const b = hitBranch(x, y);
  branchNodes.forEach((node, i) => node.classList.toggle('is-target', i === b));
  const d = b === null ? quadraticPath(from, { x: x - box.left, y: y - box.top }, 16) : elbowPath(s, b);
  dragPath.setAttribute('d', d);
  dragPath.setAttribute('stroke', COLORS[tone(s)]);
  dragPath.style.stroke = COLORS[tone(s)];
}

stemNodes.forEach((node, s) => {
  node.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.button !== 0 || (state.mode === 'practice' && state.solved)) return;
    state.drag = { stem: s, id: event.pointerId, startX: event.clientX, startY: event.clientY, x: event.clientX, y: event.clientY, moved: false };
    node.setPointerCapture(event.pointerId);
    chooseStem(s);
  });
  node.addEventListener('click', (event) => { if ((event.detail === 0 || performance.now() >= ignoreClickUntil) && state.pending !== s) chooseStem(s); });
  node.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') { event.preventDefault(); stemNodes[mod(s + (event.key === 'ArrowRight' ? 1 : -1), 10)].focus(); }
    if (event.key === 'ArrowDown') { event.preventDefault(); branchNodes[0].focus(); }
  });
});
window.addEventListener('pointermove', (event) => {
  const drag = state.drag;
  if (!drag || event.pointerId !== drag.id) return;
  drag.x = event.clientX; drag.y = event.clientY;
  if (Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) > 7) drag.moved = true;
  if (drag.moved) { matrix.classList.add('has-drag'); drawDrag(event.clientX, event.clientY); }
});
window.addEventListener('pointerup', (event) => {
  const drag = state.drag;
  if (!drag || event.pointerId !== drag.id) return;
  state.drag = null;
  matrix.classList.remove('has-drag');
  dragPath.removeAttribute('d');
  branchNodes.forEach((node) => node.classList.remove('is-target'));
  if (drag.moved) {
    ignoreClickUntil = performance.now() + 350;
    const b = hitBranch(event.clientX, event.clientY);
    if (b !== null) connectTo(b);
    else announce('왼쪽 동물 위에서 놓거나, 동물을 눌러 연결하세요.');
  }
});
window.addEventListener('pointercancel', () => { state.drag = null; state.pending = null; matrix.classList.remove('has-drag'); render(); });
branchNodes.forEach((node, b) => {
  node.addEventListener('click', () => connectTo(b));
  node.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') { event.preventDefault(); branchNodes[mod(b + (event.key === 'ArrowDown' ? 1 : -1), 12)].focus(); }
    if (event.key === 'ArrowRight') { event.preventDefault(); stemNodes[state.pending ?? forYear(state.year).stemIndex].focus(); }
  });
});
pairNodes.forEach((node) => {
  node.addEventListener('click', () => {
    if (state.mode === 'practice') { announce('위 글자에서 왼쪽 동물까지 이어 보세요.'); return; }
    setYear(supportedYear(Number(node.dataset.index)));
  });
  node.addEventListener('keydown', (event) => {
    if (state.mode !== 'explore') return;
    const s = Number(node.dataset.s), b = Number(node.dataset.b);
    let next = null;
    if (event.key === 'ArrowRight') next = indexForPair(mod(s + 2, 10), b);
    if (event.key === 'ArrowLeft') next = indexForPair(mod(s - 2, 10), b);
    if (event.key === 'ArrowDown') next = indexForPair(s, mod(b + 2, 12));
    if (event.key === 'ArrowUp') next = indexForPair(s, mod(b - 2, 12));
    if (event.key === 'Home') next = indexForPair(b % 2, b);
    if (event.key === 'End') next = indexForPair(8 + b % 2, b);
    if (next !== null) { event.preventDefault(); setYear(supportedYear(next)); $(`#pair-${next}`).focus(); }
  });
});
$$('[data-mode]').forEach((button) => {
  button.addEventListener('click', () => setMode(button.dataset.mode));
  button.addEventListener('keydown', (event) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const mode = event.key === 'Home' ? 'explore' : event.key === 'End' ? 'practice' : state.mode === 'explore' ? 'practice' : 'explore';
    setMode(mode); $(`#${mode}-tab`).focus();
  });
});
$$('[data-step]').forEach((button) => button.addEventListener('click', () => {
  const step = Number(button.dataset.step);
  const old = forYear(state.year);
  const next = state.year + step;
  const message = step === 12 ? `${next}년 ${forYear(next).ko} · ${old.animal}띠는 같고 앞 글자는 달라요.` : step === 60 ? `${next}년 · ${old.ko}, 두 글자가 다시 같아요.` : '';
  if (setYear(next, { message })) guide?.signal(`year:${step}`);
}));
function commitYear() {
  const raw = $('#year-input').value.trim();
  const year = Number(raw);
  if (!raw || !Number.isInteger(year) || year < MIN_YEAR || year > MAX_YEAR) {
    $('#year-input').setAttribute('aria-invalid', 'true');
    announce('1900~2100 사이의 연도를 입력하세요.', true);
    return;
  }
  setYear(year);
}
$('#year-input').addEventListener('change', commitYear);
$('#year-input').addEventListener('keydown', (event) => { if (event.key === 'Enter') commitYear(); if (event.key === 'Escape') { $('#year-input').value = state.year; $('#year-input').removeAttribute('aria-invalid'); announce(); } });
$('#year-range').addEventListener('input', (event) => setYear(Number(event.target.value)));
$('#hint-toggle').addEventListener('click', () => { state.hints = !state.hints; render(); });
$('#practice-reset').addEventListener('click', () => { guide?.close({ restoreFocus: false }); resetPractice(); stemNodes[0].focus({ preventScroll: true }); });
$('#practice-next').addEventListener('click', () => {
  if (!state.solved) return;
  if (state.practice === PRACTICE.length - 1) { setMode('explore'); $('#explore-tab').focus(); return; }
  state.practice += 1; state.solved = false; state.pending = null;
  if (state.practice >= 2) state.hints = false;
  render(); announce(); stemNodes[0].focus({ preventScroll: true });
});
function updateMotion() {
  document.body.classList.toggle('reduce-motion', reduced());
  $('#motion-toggle').setAttribute('aria-pressed', String(reduced()));
}
$('#motion-toggle').addEventListener('click', () => {
  manualMotion = !reduced();
  try { localStorage.setItem('ganji-reduced-motion', String(manualMotion)); } catch {}
  updateMotion();
  if (motionQuery.matches) announce('기기의 움직임 줄이기 설정이 적용되어 있어요.');
});
motionQuery.addEventListener('change', updateMotion);
$('#sources-open').addEventListener('click', () => { guide?.close({ restoreFocus: false }); $('#sources').showModal(); });
$('#sources-close').addEventListener('click', () => $('#sources').close());
$('#sources').addEventListener('click', (event) => { const r = $('#sources').getBoundingClientRect(); if (event.target === $('#sources') && (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom)) $('#sources').close(); });
$('#sources').addEventListener('close', () => $('#sources-open').focus({ preventScroll: true }));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !guide?.isOpen && !$('#sources').open && state.pending !== null) { state.pending = null; state.drag = null; render(); announce('연결 선택을 해제했어요.'); }
});
window.addEventListener('popstate', () => { setMode('explore'); setYear(yearFromURL(), { animate: false }); });

guide = createGuide({
  steps: [
    { target: '#stem-0', accept: 'stem:0', copy: '위의 갑을 눌러요.', detail: '가로에는 천간 10개가 있어요.' },
    { target: '#branch-0', accept: 'pair:0', copy: '왼쪽 자·쥐까지 이어요.', detail: '끌어서 놓거나, 자를 누르면 갑자.' },
    { target: '#next-year', accept: 'year:1', copy: '다음 해를 눌러요.', detail: '앞뒤 글자가 함께 한 칸씩: 갑자 → 을축.' },
    { target: '#jump-60', accept: 'year:60', copy: '60년을 건너뛰어 봐요.', detail: '두 글자가 모두 같아지는 순간이에요.' },
  ],
  onStep(index) {
    if (index === 0) { setMode('practice', { keepGuide: true }); resetPractice(); }
    if (index === 2) { setMode('explore', { keepGuide: true }); setYear(1984, { animate: false }); }
  },
  onClose() { state.drag = null; matrix.classList.remove('has-drag'); dragPath.removeAttribute('d'); },
  onComplete() { announce(`60년 뒤에도 ${forYear(state.year).ko}. 같은 간지가 돌아왔어요.`); },
});
$('#guide-open').addEventListener('click', () => guide.start());
updateMotion();
render();
updateURL();
let cleanupConnections = observeConnections(matrix, [...stemNodes, ...branchNodes], () => drawConnections());
window.addEventListener('pagehide', () => { cleanupConnections(); guide.close({ restoreFocus: false }); });
window.addEventListener('pageshow', (event) => {
  if (event.persisted) cleanupConnections = observeConnections(matrix, [...stemNodes, ...branchNodes], () => drawConnections());
});
