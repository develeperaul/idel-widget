import { ref, watch, onMounted, onUnmounted, nextTick } from 'vue';
import { send } from '../bridge.js';
import { getLayoutScale } from '../layout.js';

// Intrinsic logical content size is independent of the Browser's current height.
// Unreal consumes ui.panel.resize; it must preserve the top anchor when resizing.
export function usePanelSize(panel, content, hidden, enabled) {
  const maxHeight = ref(800);
  let observer, frame = 0, last = null;
  function measure() {
    frame = 0;
    if (!content.value) return;
    const visible = !hidden.value && content.value.getBoundingClientRect().height > 0;
    const width = Math.ceil(content.value.getBoundingClientRect().width / getLayoutScale() - .01);
    const contentHeight = visible ? Math.ceil(content.value.getBoundingClientRect().height / getLayoutScale() - .01) : 0;
    const height = Math.min(contentHeight, maxHeight.value);
    const size = { panel, width, height, contentHeight, scale: getLayoutScale(), visible: visible && height > 0 };
    size.pixelWidth = Math.ceil(width * size.scale);
    size.pixelHeight = Math.ceil(height * size.scale);
    if (JSON.stringify(size) !== JSON.stringify(last)) { last = size; send('ui.panel.resize', size); }
  }
  function schedule() { if (!frame) frame = requestAnimationFrame(measure); }
  function setConstraints(value = {}) {
    if (Number.isFinite(value.maxHeight) && value.maxHeight > 0) maxHeight.value = Math.max(1, value.maxHeight);
    window.dispatchEvent(new CustomEvent('idel-panel-constraints', { detail: value }));
    nextTick(schedule);
  }
  watch(hidden, () => nextTick(schedule));
  onMounted(() => {
    if (!enabled) return;
    observer = new ResizeObserver(schedule);
    observer.observe(content.value);
    window.addEventListener('resize', schedule);
    window.IdelPanel = { getSize: () => last ? { ...last } : null, setConstraints };
    document.fonts?.ready.then(schedule);
    schedule();
  });
  onUnmounted(() => {
    observer?.disconnect(); cancelAnimationFrame(frame);
    if (enabled) { window.removeEventListener('resize', schedule); delete window.IdelPanel; }
  });
  return { maxHeight };
}
