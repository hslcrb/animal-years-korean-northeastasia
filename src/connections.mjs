/*
MIT License

Copyright (c) 2026 Klyv contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/

/**
 * Adapted from Klyv Animated Beam by klyv-ui, retrieved through 21st.dev.
 * https://21st.dev/@klyv-ui/components/klyv-animated-beam
 * Demo 38286, component 21479. See docs/COMPONENTS.md for adaptation details.
 * React lifecycle and JSX were replaced with native ESM and DOM callbacks.
 */

/** Centre of `node` in `container` coordinates. */
export function centreIn(container, node) {
  return {
    x: node.left - container.left + node.width / 2,
    y: node.top - container.top + node.height / 2,
  };
}

/** The original perpendicular-control-point formula as an SVG path string. */
export function quadraticPath(start, end, curvature = 60) {
  const midX = (start.x + end.x) / 2;
  const midY = (start.y + end.y) / 2;
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const span = Math.hypot(dx, dy) || 1;
  const controlX = midX + (-dy / span) * curvature;
  const controlY = midY + (dx / span) * curvature;

  return `M ${start.x},${start.y} Q ${controlX},${controlY} ${end.x},${end.y}`;
}

/**
 * Measure once, then remeasure when the container or endpoints change size.
 * The returned cleanup also prevents a pending fonts.ready from calling back.
 * Call again with a new element list when endpoint nodes are replaced.
 */
export function observeConnections(container, elements, measure) {
  const view = container.ownerDocument?.defaultView ?? globalThis;
  const fonts = container.ownerDocument?.fonts;
  let active = true;

  const remeasure = () => {
    if (active) measure();
  };

  remeasure();

  const Observer = view.ResizeObserver;
  const observer = typeof Observer === 'function' ? new Observer(remeasure) : null;
  for (const element of new Set([container, ...Array.from(elements ?? [])])) {
    if (element) observer?.observe(element);
  }
  view.addEventListener?.('resize', remeasure);
  fonts?.addEventListener?.('loadingdone', remeasure);
  fonts?.ready?.then(remeasure).catch(() => {});

  return () => {
    active = false;
    observer?.disconnect();
    view.removeEventListener?.('resize', remeasure);
    fonts?.removeEventListener?.('loadingdone', remeasure);
  };
}
