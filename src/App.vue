<script setup>
import { ref, computed, nextTick, onMounted, onUnmounted } from 'vue';
import WelcomeScreen from './components/WelcomeScreen.vue';
import GalleryViewer from './components/GalleryViewer.vue';
import SessionForm from './components/SessionForm.vue';
import PresentationPanel from './components/PresentationPanel.vue';
import ApartmentIsolatedPanel from './components/ApartmentIsolatedPanel.vue';
import { send } from './bridge.js';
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
const cacheReadyCount = computed(() => cacheStatus.value?.tasks.filter(task=>task.state==='ready').length || 0);
const cacheHasErrors = computed(() => cacheStatus.value?.tasks.some(task=>task.state==='error') || false);
function onCacheStatus(event) { cacheStatus.value = event.detail; }
const previewView = panel === 'full' && query.get('mode') !== 'unreal' && query.has('view') ? query.get('view') : null;
const screen = ref(isolated || previewView ? 'presentation' : 'welcome');
const galleryViewer = ref(null);
const session = ref(null);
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
  if (group?.role === 'fullscreen') {
    if (['welcome', 'session', 'presentation', 'complete'].includes(value?.screen)) screen.value = value.screen;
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
async function start() { screen.value = 'session'; await nextTick(); form.value.focus(); }
async function reset({ save = true } = {}) {
  const materials = presentation.value.apartmentApi.getMaterials();
  let archiveId = null;
  if (save) {
    try { archiveId = await saveSessionArchive(session.value, materials); }
    catch (error) { console.warn('IDEL: local archive failed', error); return false; }
  }
  if (session.value) send('session.ended', { savedLocally: !!archiveId, archiveId });
  session.value = null;
  clientPhone.value = null;
  screen.value = isolated ? 'presentation' : 'welcome';
  form.value.reset();
  presentation.value.setState({ hidden: false, view: 'home', categories: [], chapterTargets: {} });
  presentation.value.apartmentApi.resetMaterials();
  await nextTick();
  if (!isolated) welcome.value.focus();
  return true;
}
async function finish(value) {
  clientPhone.value = value.phone || null;
  session.value = { mode: value.mode, mock: value.mock, manager: value.manager, client: value.client?.id ? { id: value.client.id } : null };
  if (value.token) presentation.value.apartmentApi.setSessionToken(value.token);
  screen.value = sessionOwner ? 'complete' : 'presentation';
  presentation.value.setState({ hidden: false });
  const snapshot = JSON.parse(JSON.stringify(session.value));
  window.dispatchEvent(new CustomEvent('idel-session', { detail: snapshot }));
  send('session.started', snapshot);
  await nextTick();
  if (screen.value === 'presentation') presentation.value.focus();
}
onMounted(() => {
  if(sessionOwner)window.addEventListener('idel-cache-status',onCacheStatus);
  if (previewView) presentation.value.setState({ view: previewView });
  document.body.classList.toggle('preview', !isolated && query.get('mode') !== 'unreal');
  document.body.dataset.panel = panel;
  if (group) document.body.dataset.fourRole = group.role;
  window.IdelWidget = { getState: () => ({ ...presentation.value.getState(), ...(group ? { panel, screen: screen.value } : {}) }), setState: setWidgetState, applyApartmentState: value => group ? applyFourApartmentState(value) : presentation.value.applyApartmentState?.(value), publishApartmentState: () => presentation.value.publishApartmentState?.(), selectObject: value => presentation.value.selectPresentationObject(value), openNavigation: () => presentation.value.openNavigation?.() ?? false, ...(group || sessionOwner ? { handleMessage: handleFourMessage } : {}) };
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
  return presentation.value.applyApartmentState(packet);
}
async function handleFourMessage(raw) {
  let message;
  try { message = typeof raw === 'string' ? JSON.parse(raw.replace(/^IDEL:/, '')) : raw; } catch { return false; }
  if (!message || typeof message.method !== 'string') return false;
  const value = message.params || {};
  if (message.method === 'ui.gallery.viewer.open' && sessionOwner) {
    if (!Array.isArray(value.items) || !value.items.length || !Number.isInteger(value.index) || value.index < 0 || value.index >= value.items.length) return false;
    galleryViewer.value = { items: value.items, index: value.index };
    return true;
  }
  if (message.method === 'ui.gallery' && group?.role === 'center') return setWidgetState({ view: 'gallery', hidden: false });
  if (message.method === 'ui.apartments.search.open' && sessionOwner) {
    return setWidgetState({ apartmentSearchOpen: true });
  }
  if (message.method === 'data.request') return sessionOwner ? dataRuntime.api.handleRequest?.(value) : false;
  if (message.method === 'data.response') return dataRuntime.api.receive?.(value) ?? false;
  if (!group) return false;
  if (message.method === 'ui.apartments.state') return applyFourApartmentState(value);
  if (message.method === 'ui.presentation.state' && ['left', 'navigation'].includes(group.role)) return setWidgetState(value);
  if (message.method === 'ui.presentation.description' && group.role === 'left') return setWidgetState(value);
  if (message.method === 'ui.favorites' && group.role === 'center') return setWidgetState({ view: 'saved', hidden: false });
  if (['ui.apartment.details', 'ui.saved.openApartment'].includes(message.method) && group.role === 'fullscreen') return setWidgetState({ view: 'apartments', hidden: false, apartments: { selectedId: value.id, detailsOpen: true } });
  if (message.method === 'ui.apartments' && ['left', 'navigation', 'center'].includes(group.role)) return setWidgetState({ view: 'apartments', hidden: false, apartments: { mode: value.mode || 'facade', filters: value.filters } });
  if (message.method === 'session.ended' && !sessionOwner) { presentation.value.apartmentApi.resetMaterials(); const result=setWidgetState({ view: 'home', hidden: false, categories: [], chapterTargets: {} }); if(group.role==='navigation') presentation.value.openNavigation(); return result; }
  return false;
}
onUnmounted(() => { disposed = true; panelRuntime?.dispose(); if (group) delete window.IdelPanel; layout.dispose(); delete window.IdelLayout; window.removeEventListener('idel-cache-status',onCacheStatus); dataRuntime.dispose(); delete window.IdelData; if (window.IdelSelectScenePoint === selectScenePoint) delete window.IdelSelectScenePoint; if (window.IdelPublishPointLabels === publishPointLabels) delete window.IdelPublishPointLabels; savedGeneration++; cancelAnimationFrame(savedFrame); window.removeEventListener('resize', onSavedResize); delete document.documentElement.dataset.savedPreparing; delete window.IdelWidget; delete window.IdelSession; delete window.IdelApartments; delete document.body.dataset.panel; delete document.body.dataset.fourRole; });
</script>

<template>
  <GalleryViewer v-if="galleryViewer" :items="galleryViewer.items" :initial-index="galleryViewer.index" @close="galleryViewer = null; send('ui.gallery.viewer.close', {})" />
  <WelcomeScreen ref="welcome" :hidden="screen !== 'welcome'" @start="start" />
  <SessionForm ref="form" :hidden="screen !== 'session'" @close="reset" @enter="finish" />
  <ApartmentIsolatedPanel v-if="apartmentPanel" ref="presentation" :panel="panel" />
  <PresentationPanel v-else ref="presentation" :panel="group?.panel || panel" :group="group?.role || ''" :browser-panel="panel" :initial-view="previewView || ''" :preview="!group && query.get('mode') !== 'unreal'" :end-session="reset" :hidden="screen !== 'presentation'" />
  <aside v-if="sessionOwner && cacheStatus?.started && (group ? ['welcome','session'].includes(screen) : screen!=='complete')" class="data-cache-status glass" role="status" aria-live="polite">
    <span>{{ cacheReadyCount === cacheStatus.tasks.length && !cacheStatus.running ? 'Данные презентации загружены' : `Подготовка данных: ${cacheReadyCount} из ${cacheStatus.tasks.length}` }}</span>
    <template v-if="cacheHasErrors"><span>Часть данных недоступна.</span><button type="button" @click="dataRuntime.api.retry()">Повторить загрузку</button></template>
  </aside>
</template>
