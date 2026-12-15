import { getLayoutScale } from './layout.js';
import { send } from './bridge.js';
import { nextTick } from 'vue';

export const fourBrowserProfiles = Object.freeze({
  fourLeft: { role: 'left', panel: 'full', areas: ['environment', 'description', 'filters', 'floors'] },
  fourNavigation: { role: 'navigation', panel: 'navigation', areas: ['navigation', 'sections'] },
  fourFullscreen: { role: 'fullscreen', panel: 'full', areas: ['details', 'window'] },
  fourRight: { role: 'right', panel: 'full', areas: ['card', 'notices'] },
  fourCenter: { role: 'center', panel: 'full', areas: ['saved', 'list', 'gallery'] },
});
export function getFourBrowserProfile(panel) {
  return Object.prototype.hasOwnProperty.call(fourBrowserProfiles, panel) ? fourBrowserProfiles[panel] : null;
}

// Sizes are logical CSS units. Only the native host can resize the UMG slot;
// changing this page's CSS does not resize a native Web Browser or its hit box.
export function createFourPanelRuntime(panel) {
  const role = getFourBrowserProfile(panel).role;
  const limits = { maxWidth: role === 'left' ? 426 : role === 'right' ? 227 : role === 'navigation' ? 910 : 1223, maxHeight: role === 'left' ? 900 : role === 'right' ? 800 : role === 'navigation' ? 180 : 1000 };
  const root = document.documentElement;
  let frame = 0, scheduled = false, observer, mutation, previous = '', pendingKey = '', resizeTimer = 0, size = null, stopped = false, dpiScale = 1;
  const settleResize = role === 'left' || role === 'right';
  const selectors = role === 'left' ? '.top' : role === 'navigation' ? '.location-controls, .apt-section-switcher' : role === 'right' ? '.group-right-content' : role === 'center' ? '.saved-panel, .apt-list, .gallery-panel' : '#welcome, #session-screen, .transfer-dialog, .complex-selection, .apartment-details, .apt-window-view, .apt-number-dialog[open]';
  function visible(el) {
    for (let n = el; n instanceof Element; n = n.parentElement) {
      if (n.hidden) return false;
      const s = getComputedStyle(n);
      if (s.display === 'none' || s.visibility === 'hidden') return false;
    }
    return el.getBoundingClientRect().width > 0 && el.getBoundingClientRect().height > 0;
  }
  function css(name, value) { if (root.style.getPropertyValue(name) !== value) root.style.setProperty(name, value); }
  function configure() {
    const sideSelector = role === 'left' && !!document.querySelector('.group-left-apartments .apt-floor-nav, .description-with-view .interior-view-selector');
    const floorWidth = Math.min(121, limits.maxWidth * .3);
    const mainWidth = Math.min(297, Math.max(1, limits.maxWidth - (sideSelector ? floorWidth + 8 : 0)));
    css('--four-main-width', `${mainWidth}px`);
    css('--four-floor-width', `${floorWidth}px`);
    css('--four-max-width', `${limits.maxWidth}px`);
    css('--four-max-height', `${limits.maxHeight}px`);
    const weather = document.querySelector('.top .environment');
    const weatherBottom = weather ? weather.getBoundingClientRect().bottom / getLayoutScale() : 312;
    css('--four-lower-height', `${Math.max(1, limits.maxHeight - weatherBottom - 8)}px`);
  }
  function measure() {
    frame = 0;
    if (stopped) return;
    configure();
    const elements = [...document.querySelectorAll(selectors)].filter(visible);
    elements.forEach(el => observer?.observe(el));
    const scale = getLayoutScale();
    const rects = elements.map(el => el.getBoundingClientRect());
    let width = rects.length ? Math.ceil(Math.max(...rects.map(r => r.right)) / scale - .01) : 0;
    let height = rects.length ? Math.ceil(Math.max(...rects.map(r => r.bottom)) / scale - .01) : 0;
    if (role === 'fullscreen') { width = Math.ceil(innerWidth / scale); height = Math.ceil(innerHeight / scale); }
    else { width = Math.min(width, limits.maxWidth); height = Math.min(height, limits.maxHeight); }
    size = { panel, width, height, scale, pixelWidth: Math.ceil(width * scale), pixelHeight: Math.ceil(height * scale), umgWidth: width * scale / dpiScale, umgHeight: height * scale / dpiScale, visible: !!rects.length, modal: ['fullscreen', 'center'].includes(role) && !!rects.length };
    const key = JSON.stringify(size);
    if (!settleResize) {
      if (key !== previous) { previous = key; send('ui.panel.resize', size); }
    } else if (key !== pendingKey) {
      clearTimeout(resizeTimer);
      pendingKey = key;
      if (key !== previous) {
        const nextSize = size;
        resizeTimer = setTimeout(() => {
          resizeTimer = 0;
          if (!stopped && pendingKey === key && key !== previous) {
            previous = key;
            send('ui.panel.resize', nextSize);
          }
        }, 120);
      }
    }
  }
  function schedule() {
    if (stopped || scheduled || frame) return;
    scheduled = true;
    nextTick(() => {
      scheduled = false;
      if (!stopped && !frame) frame = requestAnimationFrame(measure);
    });
  }
  function setConstraints(value = {}) {
    for (const key of ['maxWidth', 'maxHeight']) if (Number.isFinite(value[key]) && value[key] > 0) limits[key] = Math.max(1, Math.round(value[key]));
    configure();
    window.dispatchEvent(new CustomEvent('idel-panel-constraints', { detail: value }));
    schedule();
  }
  function setViewport(value = {}) {
    if (!Number.isFinite(value.width) || !Number.isFinite(value.height) || value.width <= 0 || value.height <= 0) return false;
    if (Number.isFinite(value.dpiScale) && value.dpiScale > 0) dpiScale = value.dpiScale;
    const portrait = value.width < 900 && value.height > value.width;
    const scale = portrait ? 1 : Math.min(value.width / 1920, value.height / 1080);
    const margin = portrait ? 16 : 40;
    const logicalWidth = value.width / scale, logicalHeight = value.height / scale;
    const reserved = role === 'left' || role === 'right' ? 180 + 8 : 0;
    setConstraints({ scale, maxWidth: Math.min(role === 'left' ? 426 : role === 'right' ? 227 : role === 'navigation' ? 910 : 1223, Math.max(1, logicalWidth - 2 * margin)), maxHeight: Math.min(role === 'navigation' ? 180 : role === 'center' ? 1000 : logicalHeight, Math.max(1, logicalHeight - 2 * margin - reserved)) });
    return true;
  }
  return {
    getSize: () => size && { ...size }, setConstraints, setViewport,
    start() {
      configure();
      observer = new ResizeObserver(schedule);
      // Observe the actual content roots, not the native browser viewport.
      document.querySelectorAll(selectors).forEach(el => observer.observe(el));
      mutation = new MutationObserver(schedule); mutation.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['style', 'hidden', 'class', 'inert'] });
      window.addEventListener('resize', schedule); document.addEventListener('load', schedule, true);
      document.fonts?.ready.then(schedule); schedule();
    },
    dispose() { stopped = true; clearTimeout(resizeTimer); cancelAnimationFrame(frame); observer?.disconnect(); mutation?.disconnect(); window.removeEventListener('resize', schedule); document.removeEventListener('load', schedule, true); },
  };
}
