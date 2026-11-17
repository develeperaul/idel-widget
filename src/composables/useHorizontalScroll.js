import { getLayoutScale } from '../layout.js';

export function useHorizontalScroll() {
  let drag = null;
  let suppressClick = false;

  function scrollWheel(event) {
    if (event.ctrlKey) return;
    const row = event.currentTarget;
    if (row.scrollWidth <= row.clientWidth) return;
    const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? row.clientWidth : 1;
    const previous = row.scrollLeft;
    row.scrollLeft += delta * unit / (event.deltaMode === 0 ? getLayoutScale() : 1);
    if (row.scrollLeft !== previous) event.preventDefault();
  }

  function startDrag(event) {
    suppressClick = false;
    // Touch uses the browser's native horizontal swipe and momentum.
    if (event.pointerType === 'touch' || event.button !== 0) return;
    const row = event.currentTarget;
    if (row.scrollWidth <= row.clientWidth) return;
    drag = { id: event.pointerId, x: event.clientX, left: row.scrollLeft };
  }

  function moveDrag(event) {
    if (!drag || drag.id !== event.pointerId) return;
    if (!(event.buttons & 1)) { endDrag(event); return; }
    const distance = event.clientX - drag.x;
    if (!suppressClick && Math.abs(distance) < 8) return;
    suppressClick = true;
    const row = event.currentTarget;
    if (!row.hasPointerCapture(event.pointerId)) row.setPointerCapture(event.pointerId);
    row.scrollLeft = drag.left - distance / getLayoutScale();
    event.preventDefault();
  }

  function endDrag(event) {
    if (drag?.id !== event.pointerId) return;
    drag = null;
    const row = event.currentTarget;
    if (row.hasPointerCapture(event.pointerId)) row.releasePointerCapture(event.pointerId);
  }

  function captureClick(event) {
    if (!suppressClick || event.detail === 0) return;
    suppressClick = false;
    event.preventDefault();
    event.stopPropagation();
  }

  return {
    scrollEvents: {
      wheel: scrollWheel,
      pointerdown: startDrag,
      pointermove: moveDrag,
      pointerup: endDrag,
      pointercancel: endDrag,
      lostpointercapture: endDrag,
    },
    captureClick,
  };
}
