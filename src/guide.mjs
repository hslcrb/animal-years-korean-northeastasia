/**
 * A short, action-driven tour. Independently implemented after studying
 * laziekiki's Product Tour on 21st.dev. See docs/COMPONENTS.md.
 * The highlighted controls stay interactive; Enter belongs to the control.
 */
import { quadraticPath } from './connections.mjs';

export function createGuide({ steps, onStep, onClose, onComplete }) {
  const overlay = document.querySelector('#guide-overlay');
  const spot = document.querySelector('#guide-spot');
  const card = document.querySelector('#guide-card');
  const arrow = document.querySelector('#guide-arrow path');
  let index = -1;
  let opener;
  let target;
  let priorDescription = '';
  let frame = 0;
  const clamp = (n, low, high) => Math.max(low, Math.min(high, n));

  function restoreTarget() {
    if (!target) return;
    if (priorDescription) target.setAttribute('aria-describedby', priorDescription);
    else target.removeAttribute('aria-describedby');
    target = null;
  }

  function position() {
    if (index < 0 || !target) return;
    const r = target.getBoundingClientRect();
    const viewport = window.visualViewport;
    const width = viewport?.width || window.innerWidth;
    const height = viewport?.height || window.innerHeight;
    const pad = 5;
    Object.assign(spot.style, { left: `${r.left - pad}px`, top: `${r.top - pad}px`, width: `${r.width + pad * 2}px`, height: `${r.height + pad * 2}px` });
    const cr = card.getBoundingClientRect();
    const gap = 24;
    let top = r.bottom + gap;
    let left = r.left + r.width / 2 - cr.width / 2;
    if (top + cr.height > height - 12) top = r.top - cr.height - gap;
    if (top < 12 && r.right + cr.width + gap < width - 12) {
      left = r.right + gap;
      top = r.top + r.height / 2 - cr.height / 2;
    }
    top = clamp(top, 12, height - cr.height - 12);
    left = clamp(left, 12, width - cr.width - 12);
    Object.assign(card.style, { left: `${left}px`, top: `${top}px` });
    const above = top + cr.height <= r.top;
    const start = { x: clamp(r.left + r.width / 2, left + 20, left + cr.width - 20), y: above ? top + cr.height : top };
    const end = { x: r.left + r.width / 2, y: above ? r.top - 7 : r.bottom + 7 };
    arrow.setAttribute('d', quadraticPath(start, end, 9));
  }
  function schedule() {
    if (frame) cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => { frame = 0; position(); });
  }
  function show() {
    restoreTarget();
    onStep?.(index);
    const step = steps[index];
    target = document.querySelector(step.target);
    if (!target) { close(); return; }
    document.querySelector('#guide-count').textContent = `${index + 1} / ${steps.length}`;
    document.querySelector('#guide-copy').textContent = step.copy;
    document.querySelector('#guide-detail').textContent = step.detail;
    overlay.hidden = false;
    priorDescription = target.getAttribute('aria-describedby') || '';
    target.setAttribute('aria-describedby', `${priorDescription} guide-copy guide-detail`.trim());
    target.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
    target.focus({ preventScroll: true });
    position();
    schedule();
  }
  function start() {
    if (index >= 0) return;
    opener = document.activeElement;
    index = 0;
    show();
  }
  function close({ complete = false, restoreFocus = true } = {}) {
    if (index < 0) return;
    index = -1;
    overlay.hidden = true;
    restoreTarget();
    if (frame) { cancelAnimationFrame(frame); frame = 0; }
    onClose?.();
    if (complete) onComplete?.();
    if (restoreFocus && opener?.isConnected) opener.focus({ preventScroll: true });
  }
  function signal(name) {
    if (index < 0 || steps[index].accept !== name) return;
    if (index === steps.length - 1) close({ complete: true });
    else { index += 1; show(); }
  }
  document.querySelector('#guide-close').addEventListener('click', () => close());
  document.querySelector('#guide-skip').addEventListener('click', () => close());
  document.addEventListener('keydown', (event) => {
    if (index >= 0 && event.key === 'Escape') { event.preventDefault(); close(); }
  });
  window.addEventListener('resize', schedule);
  window.addEventListener('scroll', schedule, { capture: true, passive: true });
  window.visualViewport?.addEventListener('resize', schedule);
  return { start, close, signal, position: schedule, get isOpen() { return index >= 0; }, get index() { return index; } };
}
