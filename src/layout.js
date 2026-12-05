// Logical sizes shared by the full presentation and the compact UMG browsers.
export const apartmentPanels = ['apartmentFilters', 'apartmentSections', 'apartmentStatus',  'apartmentCard', 'apartmentList', 'apartmentDetails', 'apartmentFloors', 'apartmentLeft', 'apartmentRight'];
export const panelNames = ['environment', 'toolbar', 'compass', 'session', 'saved', 'gallery', 'exit', 'navigation', 'description', 'fourLeft', 'fourNavigation', 'fourFullscreen', 'fourCenter', 'fourRight', ...apartmentPanels];
export const panelSizes = Object.freeze({
  environment: [297, 312], toolbar: [294, 106], compass: [56, 64],
  exit: [96, 100], navigation: [910, 180], description: [297, 280],
  apartmentFilters: [297, 546], apartmentSections: [910, 122],
  apartmentStatus: [190, 100],
  apartmentCard: [227, 764], apartmentFloors: [297, 546],
  apartmentList: [1223, 1000],
});

export function createLayoutRuntime(panel, query) {
  const root = document.documentElement;
  const compact = panelSizes[panel];
  const dynamic = ['apartmentLeft', 'apartmentRight', 'fourLeft', 'fourNavigation', 'fourCenter', 'fourRight'].includes(panel);
  let panelScale = Math.max(.1, Math.min(4, Number(query.get('panelScale')) || 1));
  let state;
  function update() {
    const width = Math.max(1, window.innerWidth);
    const height = Math.max(1, window.innerHeight);
    // Preserve the existing phone layout. Compact browser width is never a
    // signal that the entire application is running on a phone.
    const uniform = dynamic || panel === 'fourFullscreen' || query.get('layout') !== 'legacy' && (compact || query.get('layout') === 'uniform' || width >= 1000);
    const portraitFull = panel === 'fourFullscreen' && width < 900 && height > width;
    const scale = portraitFull ? 1 : dynamic ? panelScale : uniform ? Math.min(width / (compact?.[0] || 1920), height / (compact?.[1] || 1080)) : 1;
    const logicalWidth = dynamic ? width / scale : uniform ? (compact?.[0] || width / scale) : width;
    const logicalHeight = dynamic ? height / scale : uniform ? (compact?.[1] || height / scale) : height;
    state = { version: 1, panel, mode: uniform ? 'uniform' : 'legacy', scale, width, height, logicalWidth, logicalHeight };
    root.dataset.idelLayout = state.mode;
    root.style.setProperty('--idel-scale', scale);
    root.style.setProperty('--idel-width', `${logicalWidth}px`);
    root.style.setProperty('--idel-height', `${logicalHeight}px`);
    root.style.setProperty('--idel-vw', `${logicalWidth / 100}px`);
    root.style.setProperty('--idel-vh', `${logicalHeight / 100}px`);
  }
  function constraints(event) {
    if (dynamic && Number.isFinite(event.detail?.scale) && event.detail.scale > 0) { panelScale = Math.max(.1, Math.min(4, event.detail.scale)); update(); }
  }
  window.addEventListener('idel-panel-constraints', constraints);
  update();
  window.addEventListener('resize', update);
  return {
    getState: () => ({ ...state }),
    dispose() {
      window.removeEventListener('resize', update);
      window.removeEventListener('idel-panel-constraints', constraints);
      delete root.dataset.idelLayout;
      for (const name of ['scale', 'width', 'height', 'vw', 'vh']) root.style.removeProperty(`--idel-${name}`);
    },
  };
}

// DOM rectangles and pointer coordinates are physical CSS pixels; layout and
// scroll offsets are in the logical coordinates of the transformed body.
export function getLayoutScale() {
  return Number(document.documentElement.style.getPropertyValue('--idel-scale')) || 1;
}
