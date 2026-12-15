<script setup>
import { ref, computed, nextTick, onMounted, onUnmounted } from 'vue';
import WelcomeScreen from './components/WelcomeScreen.vue';
import GalleryViewer from './components/GalleryViewer.vue';
import OfflineDialog from './components/OfflineDialog.vue';
import ConsentDialog from './components/ConsentDialog.vue';
import ComplexSelection from './components/ComplexSelection.vue';
import { demoComplexes } from './data/complexes.js';
import { loadComplexes } from './api/complexes.js';
import SessionForm from './components/SessionForm.vue';
import PresentationPanel from './components/PresentationPanel.vue';
import ApartmentIsolatedPanel from './components/ApartmentIsolatedPanel.vue';
import { send } from './bridge.js';
import { apiBase, catalogRequestDirect, setActiveComplexId } from './api/catalog.js';
import { saveSessionArchive, listSessionArchives, getSessionArchive, deleteSessionArchive } from './api/localArchive.js';
import { createBrowserDataRuntime } from './api/browserDataRuntime.js';
import { createScenePointSelector } from './api/scenePointSelection.js';
import { createPointLabelPublisher } from './api/pointLabels.js';
import { createLayoutRuntime, panelNames, apartmentPanels } from './layout.js';
import { getFourBrowserProfile, createFourPanelRuntime } from './fourBrowsers.js';

const query = new URLSearchParams(location.search);
const panel = panelNames.includes(query.get('panel')) ? query.get('panel') : 'full';
const group = getFourBrowserProfile(panel);
const panelRuntime = group ? createFourPanelRuntime(panel) : null;
const sessionOwner = panel === 'session' || panel === 'fourFullscreen';
const layout = createLayoutRuntime(panel, query);
const apartmentPanel = apartmentPanels.includes(panel);
const isolated = group ? group.role !== 'fullscreen' : apartmentPanel || ['environment', 'toolbar', 'compass', 'saved', 'gallery', 'exit', 'navigation', 'description'].includes(panel);
// Configure the gateway before child setup hooks can issue any API requests.
const dataRuntime = createBrowserDataRuntime(panel);
const cacheStatus = ref(null);
const cacheHasErrors = computed(() => cacheStatus.value?.tasks.some(task=>task.state==='error') || false);
function onCacheStatus(event) { cacheStatus.value = event.detail; }
const offlinePreview = ref(panel === 'full' && query.get('mode') !== 'unreal' && query.get('preview') === 'offline');
const consentPreview = ref(panel === 'full' && query.get('mode') !== 'unreal' && query.get('preview') === 'consent');
const complexesPreview = panel === 'full' && query.get('mode') !== 'unreal' && query.get('preview') === 'complexes';
const localComplexPreview = panel === 'full' && location.protocol !== 'file:' && query.get('mode') !== 'unreal' && !query.has('preview') && !query.has('view');
const realComplexSelection = !complexesPreview && (window.IdelConfig?.complexSelectionEnabled === true || localComplexPreview);
const complexes = ref(realComplexSelection ? [] : demoComplexes);
const complexLoading = ref(false);
const complexError = ref('');
let complexRequest = null;
let complexLoaded = false;
let startPending = false;
const selectedComplexId = ref(complexesPreview && demoComplexes.some(complex => complex.id === query.get('selectedComplexId')) ? query.get('selectedComplexId') : '');
const selectedComplex = computed(() => complexes.value.find(complex => complex.id === selectedComplexId.value) || ((selectedComplexId.value || realComplexSelection) ? { name: '', logo: null, developerLogo: null } : null));
let complexSyncTimer = null;
let complexSyncStopped = false;
async function syncSelectedComplex() {
  try {
    const state = await dataRuntime.api.readSelectedComplex();
    if (complexSyncStopped) return;
    const id = typeof state?.selectedComplexId === 'string' && /^[1-9]\d*$/.test(state.selectedComplexId) ? state.selectedComplexId : '';
    if (id !== selectedComplexId.value) { selectedComplexId.value = id; setActiveComplexId(id); if (id) await refreshComplexes(false, true); }
  } catch {}
  if (!complexSyncStopped) complexSyncTimer = setTimeout(syncSelectedComplex, 2000);
}
const contentComplex = computed(() => {
  const id = selectedComplexId.value || (!realComplexSelection && window.IdelConfig?.galleryComplexId ? String(window.IdelConfig.galleryComplexId) : '');
  return complexes.value.find(item => item.id === id) || null;
});
const welcomeLogo = computed(() => {
  if (!realComplexSelection || !complexes.value.length) return '';
  const logo = complexes.value[0].developerLogo;
  return logo && complexes.value.every(complex => complex.developerLogo === logo) ? logo : '';
});
const connectivityUnavailable = ref(false);
function setConnectivity(value) {
  if (!sessionOwner || typeof value?.available !== 'boolean') return false;
  connectivityUnavailable.value = !value.available;
  return true;
}
function dismissConnectivity() {
  const native = window.ue?.idelconnectivity;
  if (native && typeof native.dismiss === 'function') native.dismiss();
  else send('ui.connectivity.dismiss', {});
}
const previewView = panel === 'full' && query.get('mode') !== 'unreal' ? (query.get('view') || (offlinePreview.value || consentPreview.value ? 'home' : null)) : null;
const screen = ref(complexesPreview ? 'complexes' : isolated || previewView ? 'presentation' : 'welcome');
let previousComplexScreen = 'welcome';
const galleryViewer = ref(null);
const session = ref(null);
function prefetchSessionGallery() {
  if (!session.value) return;
  const id = selectedComplexId.value || (window.IdelConfig?.galleryApi === true ? String(window.IdelConfig?.galleryComplexId || '') : '');
  if (/^[1-9]\d*$/.test(id)) dataRuntime.api.prefetchGallery?.(id).catch(() => {});
}
const clientPhone = ref(null);
const presentation = ref(null);
const form = ref(null);
const welcome = ref(null);
let savedFrame = 0;
let savedGeneration = 0;
let selectScenePoint = null;
let publishPointLabels = null;
let disposed = false;
async function prepareSaved() {
  if (panel !== 'saved') return;
  const generation = ++savedGeneration;
  cancelAnimationFrame(savedFrame);
  document.documentElement.dataset.savedPreparing = 'true';
  await nextTick();
  if (document.fonts?.ready) await document.fonts.ready;
  if (generation !== savedGeneration) return;
  let previous = '';
  let stable = 0;
  const check = () => {
    if (generation !== savedGeneration) return;
    const rect = document.querySelector('.saved-panel')?.getBoundingClientRect();
    if (!rect) return;
    const size = rect ? [innerWidth, innerHeight, rect.x, rect.y, rect.width, rect.height].join(':') : '';
    const valid = innerWidth > 1 && innerHeight > 1 && rect?.width > 0 && rect?.height > 0;
    stable = valid && size === previous ? stable + 1 : 0;
    previous = size;
    if (stable >= 3) {
      delete document.documentElement.dataset.savedPreparing;
      return;
    }
    savedFrame = requestAnimationFrame(check);
  };
  savedFrame = requestAnimationFrame(check);
}
function setWidgetState(value) {
  if (typeof value?.selectedComplexId === 'string') {
    selectedComplexId.value = value.selectedComplexId;
    dataRuntime.api.setSelectedComplexId?.(value.selectedComplexId);
    prefetchSessionGallery();
    if (/^(?:[1-9]\d*)?$/.test(value.selectedComplexId)) setActiveComplexId(value.selectedComplexId);
    if (sessionOwner && value.selectedComplexId) publishPointLabels?.();
    if (value.selectedComplexId && !complexesPreview) refreshComplexes(false, true);
  }
  if (group?.role === 'fullscreen') {
    if (value?.screen === 'complexes') openComplexSelection();
    else if (['welcome', 'session', 'presentation', 'complete'].includes(value?.screen)) screen.value = value.screen;
    else if (value?.view === 'apartments' && value?.apartments?.detailsOpen) screen.value = 'presentation';
  }
  if (panel === 'saved' && value?.view === 'saved') {
    document.documentElement.dataset.savedPreparing = 'true';
  }
  const result = presentation.value.setState(value);
  if (panel === 'saved' && value?.view === 'saved') prepareSaved();
  return result;
}
function onSavedResize() {
  if (panel === 'saved' && presentation.value?.getState().view === 'saved') prepareSaved();
}
function refreshComplexes(force = false, forPanel = false) {
  if (!realComplexSelection && !forPanel) return Promise.resolve(null);
  if (complexRequest) return complexRequest;
  if (complexLoaded && !force) return Promise.resolve(complexes.value);
  complexLoading.value = true; complexError.value = '';
  complexRequest = (async () => {
    try { complexes.value = await loadComplexes(sessionOwner ? { request: catalogRequestDirect } : {}); complexLoaded = true; return complexes.value; }
    catch { complexes.value = []; complexLoaded = false; complexError.value = 'Не удалось загрузить жилые комплексы.'; return null; }
    finally { complexLoading.value = false; complexRequest = null; }
  })();
  return complexRequest;
}
async function start() {
  if (startPending) return;
  startPending = true;
  try {
    if (realComplexSelection) {
      const items = await refreshComplexes();
      if (items?.length === 1) await selectComplex(items[0]);
      else { previousComplexScreen = 'welcome'; screen.value = 'complexes'; }
    } else screen.value = 'session';
    await nextTick(); if (screen.value === 'session') form.value.focus();
  } finally { startPending = false; }
}
async function retryComplexes() {
  const items = await refreshComplexes(true);
  if (realComplexSelection && items?.length === 1) await selectComplex(items[0]);
}
function openComplexSelection() { if (!sessionOwner && panel !== 'full') return false; if (screen.value !== 'complexes') previousComplexScreen = screen.value; screen.value = 'complexes'; if (realComplexSelection && !complexes.value.length && !complexLoading.value) refreshComplexes(); return true; }
function closeComplexSelection() { screen.value = previousComplexScreen; send('ui.complex.close', {}); }
async function selectComplex(complex) {
  selectedComplexId.value = complex.id;
  dataRuntime.api.setSelectedComplexId?.(complex.id);
  prefetchSessionGallery();
  if (realComplexSelection) {
    setActiveComplexId(complex.id);
    if (sessionOwner) publishPointLabels?.();
    screen.value = 'session';
    await nextTick();
    window.IdelApartments = presentation.value.apartmentApi;
    form.value.focus();
  }
  send('ui.complex.select', { id: complex.id });
}
async function reset({ save = true } = {}) {
  const materials = presentation.value.apartmentApi.getMaterials();
  let archiveId = null;
  if (save) {
    try { archiveId = await saveSessionArchive(session.value, materials); }
    catch (error) { console.warn('IDEL: local archive failed', error); return false; }
  }
  if (session.value) send('session.ended', { savedLocally: !!archiveId, archiveId });
  guestToken = '';
  endTransfer();
  retryClient = null;
  session.value = null;
  clientPhone.value = null;
  selectedComplexId.value = '';
  dataRuntime.api.setSelectedComplexId?.('');
  setActiveComplexId('');
  screen.value = isolated ? 'presentation' : 'welcome';
  form.value.reset();
  presentation.value.setState({ hidden: false, view: 'home', categories: [], chapterTargets: {} });
  presentation.value.apartmentApi.resetMaterials();
  await nextTick();
  if (!isolated) welcome.value.focus();
  return true;
}
let guestToken = '';
let retryClient = null;
const transfer = ref('');
function endTransfer() {
  if (!transfer.value) return;
  transfer.value = '';
  if (sessionOwner) send('ui.share.login.close');
}
function shareLogin(channel) {
  if (!guestToken || transfer.value || !['email','max','telegram'].includes(channel)) return false;
  transfer.value = 'login';
  form.value.reset();
  if (sessionOwner) send('ui.share.login.open');
  nextTick(() => requestAnimationFrame(() => {
    if (transfer.value === 'login') form.value.focus();
  }));
  return true;
}
function onShareLogin(event) { shareLogin(event.detail); }
function closeLogin() {
  if (!transfer.value) return reset();
  if (transfer.value === 'login') endTransfer();
}
async function finish(value) {
  if (transfer.value) {
    if (!guestToken || !value?.client?.id || !value.token || transfer.value === 'saving') return;
    const original = guestToken;
    retryClient = value;
    transfer.value = 'saving';
    try {
      await catalogRequestDirect('session/claim', { token: value.token, method: 'POST', body: { guestToken: original }, expectedStatus: 204 });
    } catch {
      if (original === guestToken) transfer.value = 'failed';
      return;
    }
    if (original !== guestToken) return;
    retryClient = null;
    endTransfer();
  }
  guestToken = value.mode === 'guest' ? value.token || '' : '';
  clientPhone.value = value.phone || null;
  session.value = { mode: value.mode, mock: value.mock, manager: value.manager, client: value.client?.id ? { id: value.client.id } : null };
  prefetchSessionGallery();
  if (value.token) presentation.value.apartmentApi.setSessionToken(value.token, { profile: value.mode === 'manager' && !!value.client?.id });
  screen.value = sessionOwner ? 'complete' : 'presentation';
  presentation.value.setState({ hidden: false });
  const snapshot = JSON.parse(JSON.stringify(session.value));
  window.dispatchEvent(new CustomEvent('idel-session', { detail: snapshot }));
  const uploadSession = sessionOwner && !value.mock && (guestToken || value.mode === 'manager' && value.client?.id)
    && apiBase.protocol === 'https:' && /^[a-f0-9]{64}$/.test(value.token || '');
  send('session.started', snapshot, sessionOwner ? {
    sessionToken: uploadSession ? value.token : '',
    screenshotUploadUrl: uploadSession ? new URL(guestToken ? 'session/screenshots' : 'client/screenshots', apiBase).href : '',
  } : null);
  await nextTick();
  if (screen.value === 'presentation') presentation.value.focus();
}
onMounted(() => {
  window.addEventListener('idel-share-login', onShareLogin);
  if (sessionOwner) {
    window.addEventListener('idel-cache-status', onCacheStatus);
  }
  if (previewView) presentation.value.setState({ view: previewView });
  document.body.classList.toggle('preview', !isolated && query.get('mode') !== 'unreal');
  document.body.dataset.panel = panel;
  if (group) document.body.dataset.fourRole = group.role;
  window.IdelWidget = { getState: () => ({ ...presentation.value.getState(), ...(group ? { panel, screen: transfer.value === 'login' ? 'session' : screen.value } : {}), ...((sessionOwner || panel === 'full') && realComplexSelection ? { selectedComplexId: selectedComplexId.value } : {}) }), setState: setWidgetState, ...(sessionOwner || panel === 'full' ? { openComplexSelection } : {}), ...(sessionOwner ? { setConnectivity } : {}), applyApartmentState: value => group ? applyFourApartmentState(value) : presentation.value.applyApartmentState?.(value), publishApartmentState: () => presentation.value.publishApartmentState?.(), selectObject: value => presentation.value.selectPresentationObject(value), openNavigation: () => presentation.value.openNavigation?.() ?? false, ...(group || sessionOwner || panel === 'saved' ? { handleMessage: handleFourMessage } : {}) };
  window.IdelLayout = { getState: layout.getState };
  window.IdelApartments = presentation.value.apartmentApi;
  window.IdelData = dataRuntime.api;
  if (sessionOwner && typeof dataRuntime.api.read === 'function') {
    publishPointLabels = createPointLabelPublisher({ read: dataRuntime.api.read });
    window.IdelPublishPointLabels = publishPointLabels;
  }
  if (panel === 'full' || panel === 'navigation' || group?.role === 'navigation') {
    selectScenePoint = createScenePointSelector({ read: dataRuntime.api.read, selectObject: value => presentation.value.selectPresentationObject(value) });
    window.IdelSelectScenePoint = selectScenePoint;
  }
  window.IdelSession = { getState: () => session.value ? JSON.parse(JSON.stringify(session.value)) : null, reset, listArchives: listSessionArchives, getArchive: getSessionArchive, deleteArchive: deleteSessionArchive };
  if (panelRuntime) { window.IdelPanel = { getSize: panelRuntime.getSize, setConstraints: panelRuntime.setConstraints, setViewport: panelRuntime.setViewport }; panelRuntime.start(); }
  console.log('IDEL:DEBUG onMounted panel=' + panel + ' isolated=' + isolated);
  send('ui.ready', { version: 1, panel });
  const startup = dataRuntime.start();
  if (!complexesPreview) refreshComplexes(false, true);
  if (realComplexSelection && dataRuntime.api.role === 'consumer') syncSelectedComplex();
  if (publishPointLabels) {
    Promise.resolve(startup).then(() => {
      if (!disposed) return publishPointLabels();
    }).catch(() => console.log('IDEL_POINT_LABEL_ERROR:Не удалось подготовить данные точек'));
  }
  if (panel === 'saved') { window.addEventListener('resize', onSavedResize); prepareSaved(); }
});
async function applyFourApartmentState(packet) {
  if (!packet || !getFourBrowserProfile(packet.panel) || packet.panel === panel || !packet.apartments) return false;
  if (group.role === 'fullscreen' && packet.apartments.detailsOpen) screen.value = 'presentation';
  // Guest materials can be changed in the center browser. Remote state is
  // deliberately applied silently; publish a changed guest snapshot once so
  // the other browsers need not wait for another owner-side action.
  const guestCenterMaterials = sessionOwner && packet.panel === 'fourCenter' && packet.materials && !packet.materials.status;
  const before = guestCenterMaterials ? JSON.stringify(presentation.value.apartmentApi.getMaterials()) : null;
  const result = await presentation.value.applyApartmentState(packet);
  if (guestCenterMaterials && before !== JSON.stringify(presentation.value.apartmentApi.getMaterials())) presentation.value.publishApartmentState();
  return result;
}
async function handleFourMessage(raw) {
  let message;
  try { message = typeof raw === 'string' ? JSON.parse(raw.replace(/^IDEL:/, '')) : raw; } catch { return false; }
  if (!message || typeof message.method !== 'string') return false;
  const value = message.params || {};
  if (message.method === 'ui.center.list') {
    if (panel !== 'fourCenter' || value.panel !== 'fourLeft' || value.apartments?.mode !== 'list') return false;
    return setWidgetState({ view: 'apartments', hidden: false, apartments: { ...value.apartments, detailsOpen: false } });
  }
  if (message.method === 'ui.gallery.viewer.open' && sessionOwner) {
    if (!Array.isArray(value.items) || !value.items.length || !Number.isInteger(value.index) || value.index < 0 || value.index >= value.items.length) return false;
    galleryViewer.value = { items: value.items, index: value.index };
    return true;
  }
  if (message.method === 'ui.gallery' && group?.role === 'center') return setWidgetState({ view: 'gallery', hidden: false });
  if (message.method === 'ui.apartments.search.open' && sessionOwner) {
    return setWidgetState({ apartmentSearchOpen: true, apartmentSearchType: value.type });
  }
  if (message.method === 'data.request') return sessionOwner ? dataRuntime.api.handleRequest?.(value) : false;
  if (message.method === 'data.response') return dataRuntime.api.receive?.(value) ?? false;
  if (message.method === 'ui.saved.removeScreenshot') {
    return sessionOwner ? presentation.value.apartmentApi.requestScreenshotRemoval(value) : false;
  }
  if (message.method === 'ui.apartments.state' && value.shareLogin) {
    return sessionOwner && ['saved','fourCenter'].includes(value.panel) && shareLogin(value.shareLogin);
  }
  if (message.method === 'ui.apartments.state' && value.favoriteChange) {
    return sessionOwner && ['saved', 'fourCenter', 'fourLeft', 'fourNavigation', 'fourRight'].includes(value.panel)
      ? presentation.value.apartmentApi.changeProfileFavorite(value.favoriteChange) : false;
  }
  if (message.method === 'ui.apartments.state' && value.materialsRetry === true) {
    return sessionOwner && ['saved', 'fourCenter'].includes(value.panel)
      ? presentation.value.apartmentApi.reloadMaterials() : false;
  }
  if (panel === 'saved' && message.method === 'ui.apartments.state' && value.panel === 'session') {
    return setWidgetState({ materials: value.materials });
  }
  if (panel === 'saved' && message.method === 'session.ended') {
    presentation.value.apartmentApi.resetMaterials();
    return setWidgetState({ view: 'home', hidden: false });
  }
  if (!group) return false;
  if (message.method === 'ui.apartments.state') return applyFourApartmentState(value);
  if (message.method === 'ui.presentation.state' && ['left', 'navigation'].includes(group.role)) return setWidgetState(value);
  if (message.method === 'ui.presentation.description' && group.role === 'left') return setWidgetState(value);
  if (message.method === 'ui.favorites' && group.role === 'center') return setWidgetState({ view: 'saved', hidden: false });
  if (message.method === 'ui.saved.openApartment' && value.action === 'tour' &&
      group.role === 'fullscreen' && window.IdelConfig?.tourYesConnector) {
    if (!Number.isSafeInteger(value.id) || value.id <= 0) return false;
    await setWidgetState({ view: 'apartments', apartments: { selectedId: value.id, detailsOpen: false } });
    return presentation.value?.apartmentApi.requestSelectedTour(value.id) ?? false;
  }
  if (['ui.apartment.details', 'ui.saved.openApartment'].includes(message.method) && group.role === 'fullscreen') return setWidgetState({ view: 'apartments', hidden: false, apartments: { selectedId: value.id, detailsOpen: true } });
  if (message.method === 'ui.apartments' && ['left', 'navigation', 'center'].includes(group.role)) return setWidgetState({ view: 'apartments', hidden: false, apartments: { mode: value.mode || 'facade', filters: value.filters } });
  if (message.method === 'session.ended' && !sessionOwner) { presentation.value.apartmentApi.resetMaterials(); const result=setWidgetState({ view: 'home', hidden: false, categories: [], chapterTargets: {} }); if(group.role==='navigation') presentation.value.openNavigation(); return result; }
  return false;
}
onUnmounted(() => { window.removeEventListener('idel-share-login', onShareLogin); complexSyncStopped = true; clearTimeout(complexSyncTimer); disposed = true; panelRuntime?.dispose(); if (group) delete window.IdelPanel; layout.dispose(); delete window.IdelLayout; window.removeEventListener('idel-cache-status',onCacheStatus); dataRuntime.dispose(); delete window.IdelData; if (window.IdelSelectScenePoint === selectScenePoint) delete window.IdelSelectScenePoint; if (window.IdelPublishPointLabels === publishPointLabels) delete window.IdelPublishPointLabels; savedGeneration++; cancelAnimationFrame(savedFrame); window.removeEventListener('resize', onSavedResize); delete document.documentElement.dataset.savedPreparing; delete window.IdelWidget; delete window.IdelSession; delete window.IdelApartments; delete document.body.dataset.panel; delete document.body.dataset.fourRole; });
</script>

<template>
  <OfflineDialog v-if="offlinePreview" @close="offlinePreview = false" />
  <ConsentDialog v-if="consentPreview" @close="consentPreview = false" />
  <ComplexSelection v-if="screen === 'complexes'" :complexes="complexes" :selected-id="selectedComplexId" :loading="complexLoading" :error="complexError" @select="selectComplex" @close="closeComplexSelection" @retry="retryComplexes" />
  <OfflineDialog v-if="connectivityUnavailable" server-unavailable @close="dismissConnectivity" />
  <GalleryViewer v-if="galleryViewer" :items="galleryViewer.items" :initial-index="galleryViewer.index" @close="galleryViewer = null; send('ui.gallery.viewer.close', {})" />
  <WelcomeScreen ref="welcome" :logo="welcomeLogo" :allow-fallback="!realComplexSelection" :hidden="screen !== 'welcome'" @start="start" />
  <div v-if="transfer === 'saving' || transfer === 'failed'" class="saved-backdrop transfer-dialog" role="status">
    <section class="glass">
      <p v-if="transfer === 'saving'">Сохраняем материалы в профиле…</p>
      <template v-else><p>Не удалось подтвердить перенос материалов.</p>
        <button @click="finish(retryClient)">Повторить</button>
        <button @click="reset()">Завершить сессию</button>
      </template>
    </section>
  </div>
  <SessionForm ref="form" :upgrading="!!transfer" :class="{ 'share-login': transfer === 'login' }" :privacy-policy="contentComplex?.privacyPolicy || null" :hidden="screen !== 'session' && transfer !== 'login'" @close="closeLogin" @enter="finish" />
  <ApartmentIsolatedPanel v-if="apartmentPanel" ref="presentation" :panel="panel" />
  <PresentationPanel v-else :content-complex="contentComplex" :selected-complex-id="selectedComplexId" :key="localComplexPreview ? selectedComplexId : 'default'" ref="presentation" :complex="selectedComplex" :panel="group?.panel || panel" :group="group?.role || ''" :browser-panel="panel" :initial-view="previewView || ''" :preview="!group && query.get('mode') !== 'unreal'" :end-session="reset" :hidden="screen !== 'presentation'" />
  <aside v-if="sessionOwner && cacheStatus?.started && cacheHasErrors && (group ? ['welcome','session'].includes(screen) : screen!=='complete')" class="data-cache-status glass" role="status" aria-live="polite">
    <template v-if="cacheHasErrors"><span>Часть данных недоступна.</span><button type="button" @click="dataRuntime.api.retry()">Повторить загрузку</button></template>
  </aside>
</template>
