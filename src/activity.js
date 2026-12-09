import { send } from './bridge.js';

// Every Web Browser reports only real input; Unreal owns the shared timer.
export function installActivityReporter(target = window) {
  let lastSent = -Infinity;
  const heldPointers = new Set();
  let holdTimer = null;
  function report() {
    const now = performance.now();
    if (now - lastSent < 500) return;
    lastSent = now;
    send('ui.activity');
  }
  function down(event) {
    if (!event.isTrusted) return;
    heldPointers.add(event.pointerId);
    report();
    if (holdTimer === null) holdTimer = target.setInterval(report, 1000);
  }
  function release(event) {
    heldPointers.delete(event.pointerId);
    if (!heldPointers.size && holdTimer !== null) {
      target.clearInterval(holdTimer);
      holdTimer = null;
    }
  }
  function clearHeld() {
    heldPointers.clear();
    if (holdTimer !== null) target.clearInterval(holdTimer);
    holdTimer = null;
  }
  function input(event) { if (event.isTrusted) report(); }
  target.addEventListener('pointerdown', down, true);
  target.addEventListener('pointerup', release, true);
  target.addEventListener('pointercancel', release, true);
  target.addEventListener('blur', clearHeld);
  target.addEventListener('keydown', input, true);
  target.addEventListener('wheel', input, { capture: true, passive: true });
  return () => {
    clearHeld();
    target.removeEventListener('pointerdown', down, true);
    target.removeEventListener('pointerup', release, true);
    target.removeEventListener('pointercancel', release, true);
    target.removeEventListener('blur', clearHeld);
    target.removeEventListener('keydown', input, true);
    target.removeEventListener('wheel', input, true);
  };
}
