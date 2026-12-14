// Apply UI defaults before App.vue and its dependencies read IdelConfig.
const omega = import.meta.env.VITE_WIDGET_PROFILE === 'omega';
document.title = omega ? 'Альфа Омега' : 'Идель';
window.IdelConfig = {
  ...(omega
    ? { complexSelectionEnabled: true, scopeRequestsByComplex: false, facadeYesConnector: false }
    : { galleryApi: true, galleryComplexId: 1947, tourYesConnector: true }),
  ...window.IdelConfig,
};
