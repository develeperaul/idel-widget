// Each profile occupies the viewport. Only its own areas render; Unreal must
// use the reported input regions before these transparent layers go into Play.
export const fiveBrowserProfiles = Object.freeze({
  hudLeft: { role: 'left', panel: 'full', areas: ['environment', 'description', 'filters', 'floors'] },
  hudToolbar: { role: 'toolbar', panel: 'toolbar', areas: ['toolbar'] },
  hudNavigation: { role: 'navigation', panel: 'navigation', areas: ['navigation', 'sections'] },
  hudRight: { role: 'right', panel: 'full', areas: ['card', 'notices', 'exit'] },
  hudOverlay: { role: 'overlay', panel: 'full', areas: ['saved', 'gallery', 'list', 'details', 'window', 'confirmation'] },
});

export function getFiveBrowserProfile(panel) {
  return Object.prototype.hasOwnProperty.call(fiveBrowserProfiles, panel) ? fiveBrowserProfiles[panel] : null;
}

const regionSelectors = [
  '#welcome', '#session-screen', '.data-cache-status', '.top > .glass',
  '.description-with-view', '.group-left-apartments', '.bottom',
  '.location-controls', '.apt-section-switcher', '.apt-status-legend',
  '.group-right-content', '.session-exit-button',
];
const modalSelector = '.saved-panel, .gallery-panel, .apt-list, .apartment-details, .saved-backdrop, .gallery-viewer, .apt-window-view';

// Normalized browser coordinates avoid mixing CSS scaling with UMG's DPI.
// Reporting regions does not itself change native Web Browser hit testing.
export function createFiveBrowserRegions(panel) {
  let frame = 0, observer, resizeObserver, last = '', revision = 0, stopped = false;
  function visible(element) {
    if (element.closest('[hidden], [inert]')) return false;
    for (let node = element; node instanceof Element; node = node.parentElement) {
      const style = getComputedStyle(node);
      if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0) return false;
    }
    const rect = element.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  }
  function getRegions() {
    const width = Math.max(1, innerWidth), height = Math.max(1, innerHeight);
    const modal = panel === 'hudOverlay' && [...document.querySelectorAll('#welcome, #session-screen, .transfer-dialog, ' + modalSelector)].some(visible);
    const rects = modal ? [{ x: 0, y: 0, width: 1, height: 1 }] : [...document.querySelectorAll(regionSelectors.join(','))].filter(visible).map(element => {
      const r = element.getBoundingClientRect();
      const x = Math.max(0, r.left / width), y = Math.max(0, r.top / height);
      return { x, y, width: Math.max(0, Math.min(1, r.right / width) - x), height: Math.max(0, Math.min(1, r.bottom / height) - y) };
    }).filter(r => r.width > 0 && r.height > 0);
    return { panel, coordinateSpace: 'browser-normalized', modal, rects: rects.map(r => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, Math.round(v * 100000) / 100000]))) };
  }
  function publish() {
    frame = 0;
    if (stopped) return;
    const value = getRegions(), key = JSON.stringify(value);
    if (last === key) return;
    last = key;
    onChange({ ...value, revision: ++revision });
  }
  let onChange = () => {};
  function schedule() { if (!stopped && !frame) frame = requestAnimationFrame(publish); }
  return {
    getRegions,
    start(callback) {
      onChange = callback;
      observer = new MutationObserver(schedule);
      observer.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'style', 'hidden', 'inert'] });
      resizeObserver = new ResizeObserver(schedule);
      resizeObserver.observe(document.body);
      window.addEventListener('resize', schedule);
      document.addEventListener('scroll', schedule, true);
      document.addEventListener('load', schedule, true);
      document.fonts?.ready.then(schedule);
      schedule();
    },
    dispose() {
      stopped = true; cancelAnimationFrame(frame); observer?.disconnect(); resizeObserver?.disconnect();
      window.removeEventListener('resize', schedule); document.removeEventListener('scroll', schedule, true); document.removeEventListener('load', schedule, true);
    },
  };
}
