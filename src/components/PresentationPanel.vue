<script setup>
import CloseButton from './CloseButton.vue';
import MaterialNotice from './MaterialNotice.vue';
import { reactive, computed, ref, watch, onUnmounted, nextTick } from 'vue';
import { send, sendEnvironmentCommand, useTourConnector } from '../bridge.js';
import { getLayoutScale } from '../layout.js';
import LocationPanel from './LocationPanel.vue';
import ProjectPanel from './ProjectPanel.vue';
import ProjectDescription from './ProjectDescription.vue';
import { useApartments } from '../composables/useApartments.js';
import { usePresentationContent } from '../composables/usePresentationContent.js';
import ApartmentFilters from './ApartmentFilters.vue';
import ApartmentNumberSearch from './ApartmentNumberSearch.vue';
import ApartmentCard from './ApartmentCard.vue';
import ApartmentDetails from './ApartmentDetails.vue';
import ApartmentSceneControls from './ApartmentSceneControls.vue';
import ApartmentWindowView from './ApartmentWindowView.vue';
import ApartmentFloors from './ApartmentFloors.vue';
import ApartmentRightStack from './ApartmentRightStack.vue';
import VerticalSelector from './VerticalSelector.vue';
import { getFourBrowserProfile } from '../fourBrowsers.js';
import SavedPanel from './SavedPanel.vue';
import SessionExitButton from './SessionExitButton.vue';
import GalleryPanel from './GalleryPanel.vue';
import { apartmentTitle, mediaUrl, priceText } from '../api/catalog.js';
const props = defineProps({ contentComplex: { type: Object, default: null }, selectedComplexId: { type: String, default: '' }, complex: { type: Object, default: null }, panel: { type: String, default: 'full' }, group: { type: String, default: '' }, browserPanel: String, initialView: { type: String, default: '' }, preview: Boolean, endSession: Function });
const profile = getFourBrowserProfile(props.browserPanel);
const owns = area => !profile || profile.areas.includes(area);
let applyingGroupState = false;
let groupStateQueue = Promise.resolve();
const root = ref(null);
const apartments = useApartments({ facadeOwner: window.IdelConfig?.facadeYesConnector !== false && (props.browserPanel === 'fourLeft' || (!profile && ['full', 'environment'].includes(props.panel))) });
const apartmentState = apartments.state, hasApartmentSession = apartments.hasSession;
const sceneParts = computed(() => {
  if (profile) return props.group === 'navigation' ? ['sections'] : ['list'];
  const parts = ['list', 'sections', 'status', 'exit'];
  if (!apartmentState.filters.section) parts.push('floors');
  return parts;
});
const state = reactive({ minutes: 988, season: 'summer', weather: 'clear', hidden: false, view: ['saved','gallery'].includes(props.panel) ? props.panel : props.initialView || 'home', categories: [], categoryChapter: null, chapterTargets: {} });
watch(() => state.view, () => {
  for (const chapter of Object.keys(state.chapterTargets)) state.chapterTargets[chapter] = null;
}, { flush: 'sync' });
const previousView = ref('home');
const suppliedDescription = reactive({ title: '', description: [], room: null, target: null, view: null, interior: false });
let externalSelection = 0;
let cameraSelection = 0;
const windowViewIndex = ref(null);
watch(() => apartmentState.selectedId, (id, previous) => { if (id !== previous) windowViewIndex.value = null; });
const exitOpen = ref(false);
const numberSearchOpen = ref(false);
const canHostNumberSearch = !profile && ['full', 'session'].includes(props.panel) || props.group === 'fullscreen';
const exitError = ref('');
const notices = ref([]);
// The first complete snapshot is a baseline, not a series of new saves.
const rightMaterialsReady = ref(false);
const floorSelectorHidden = ref(props.group === 'left');
watch(() => apartmentState.mode, mode => {
  floorSelectorHidden.value = mode !== 'floors';
});
const noticeTimers = new Map();
let noticeSequence = 0;
let screenshotFlight = null;
let screenshotFlightToken = 0;
const { content: presentationContent, load: loadPresentationContent, chapterIndex, loadChapters } = usePresentationContent(() => state.view, { complexId: () => props.selectedComplexId, loadChapterIndex: owns('navigation') && props.panel !== 'description', enabled: profile ? props.group === 'navigation' : props.panel !== 'description' });
const detailChapter = computed(() => {
  const chapter = chapterIndex.items.find(item => item.chapter === state.view);
  if (!chapter) return null;
  const data = presentationContent[state.view];
  return { ...chapter, targets: (data?.items || []).map(item => ({ id: item.target, backendId: item.id, category: item.category || null, sceneObjectKey: item.sceneObjectKey, cameraCoordinates: item.cameraCoordinates, label: item.name, room: item.roomLabel || null, description: item.description })), categories: data?.categories || [] };
});
const selectedTargetId = computed(() => state.chapterTargets[state.view] || null);
const selectedProjectTarget = computed(() => detailChapter.value?.targets.find(item => item.id === selectedTargetId.value) || { label: detailChapter.value?.name || '', description: detailChapter.value?.description || [] });
const isInteriorChapter = computed(() => props.group === 'left'
  ? suppliedDescription.view === state.view && suppliedDescription.interior
  : state.view === 'entrance' || /моп|холл|места общего пользования/i.test(`${detailChapter.value?.name || ''} ${Array.isArray(detailChapter.value?.description) ? detailChapter.value.description.join(' ') : detailChapter.value?.description || ''}`));
const interiorTarget = computed(() => props.group === 'left' ? suppliedDescription.target : selectedTargetId.value);
const interiorViewIndex = ref(2);
const interiorSelectorHidden = ref(false);
const interiorViewOptions = [3, 2, 1].map(value => ({ value, label: value }));
watch(() => [state.view, selectedTargetId.value, suppliedDescription.view, suppliedDescription.target], () => { interiorViewIndex.value = 2; });
watch(() => chapterIndex.items.map(item => item.chapter).join('|'), async () => {
  if (chapterIndex.items.some(item => item.chapter === state.view)) return;
  // Loading data.response must not be treated as a user selection. In particular,
  // do not select the first chapter here: selectChapter() emits the camera command.
  if (state.view !== 'home' && !['apartments','saved','gallery'].includes(state.view)) state.view = 'home';
});
const descriptionTarget = computed(() => ({label:suppliedDescription.title,description:suppliedDescription.description,room:suppliedDescription.room}));
const clock = computed(() => String(Math.floor(state.minutes / 60)).padStart(2, '0') + ':' + String(state.minutes % 60).padStart(2, '0'));
const visibilityLabel = computed(() => state.hidden ? 'Показать интерфейс' : 'Скрыть интерфейс');
watch(() => state.hidden, value => document.body.classList.toggle('ui-hidden', value));
onUnmounted(() => document.body.classList.remove('ui-hidden'));
onUnmounted(() => { for (const timer of noticeTimers.values()) clearTimeout(timer); cancelScreenshotFlight(); });
function removeNotice(id) { notices.value = notices.value.filter(item => item.id !== id); clearTimeout(noticeTimers.get(id)); noticeTimers.delete(id); }
function cancelScreenshotFlight() {
  screenshotFlightToken++;
  screenshotFlight?.remove();
  screenshotFlight = null;
}
function animateScreenshotToSaved(shot) {
  if (!['full', 'toolbar'].includes(props.panel) || state.hidden) return;
  const camera = root.value?.querySelector('[data-action="scene.screenshot"]');
  const heart = root.value?.querySelector('[data-action="ui.favorites"]');
  if (!camera || !heart) return;
  cancelScreenshotFlight();
  const token = screenshotFlightToken;
  const preview = new Image();
  preview.alt = '';
  preview.onload = () => {
    if (token !== screenshotFlightToken || !root.value) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const compact = props.panel === 'toolbar';
    const width = compact ? 118 : 180;
    const height = width * 9 / 16;
    const scale = getLayoutScale();
    const logicalRect = element => {
      const rect = element.getBoundingClientRect();
      return { left: rect.left / scale, top: rect.top / scale, width: rect.width / scale, height: rect.height / scale };
    };
    const cameraRect = logicalRect(camera);
    const heartRect = logicalRect(heart);
    const left = Math.max(4, Math.min(window.innerWidth / scale - width - 4, cameraRect.left + cameraRect.width / 2 - width / 2));
    const top = compact ? 2 : Math.max(8, cameraRect.top - height - 18);
    const dx = heartRect.left + heartRect.width / 2 - left - width / 2;
    const dy = heartRect.top + heartRect.height / 2 - top - height / 2;
    const frame = document.createElement('div');
    frame.className = 'screenshot-flight';
    frame.style.cssText = `left:${left}px;top:${top}px;width:${width}px;height:${height}px`;
    frame.append(preview);
    document.body.append(frame);
    screenshotFlight = frame;
    const flight = frame.animate([
      { transform: 'scale(.82)', opacity: 0 },
      { transform: 'scale(1)', opacity: 1, offset: .18 },
      { transform: 'scale(1)', opacity: 1, offset: .42 },
      { transform: `translate(${dx}px, ${dy}px) scale(.14)`, opacity: .25 },
    ], { duration: 1050, easing: 'cubic-bezier(.25,.7,.16,1)' });
    flight.finished.then(() => {
      if (token !== screenshotFlightToken) return;
      frame.remove();
      screenshotFlight = null;
      heart.animate([
        { transform: 'scale(1)' }, { transform: 'scale(1.13)' }, { transform: 'scale(1)' },
      ], { duration: 300 });
    }).catch(() => {});
  };
  preview.src = shot.url;
}
function resetMaterials() { rightMaterialsReady.value = false; cancelScreenshotFlight(); apartments.resetMaterials(); windowViewIndex.value = null; notices.value = []; for (const timer of noticeTimers.values()) clearTimeout(timer); noticeTimers.clear(); exitOpen.value = false; }
function addNotice(kind, item) {
  const id = ++noticeSequence;
  notices.value = [...notices.value, { id, kind, item }].slice(-3);
  noticeTimers.set(id, setTimeout(() => removeNotice(id), 6000));
}
watch(() => apartmentState.screenshot?.id, id => {
  if (id && apartmentState.screenshot) {
    animateScreenshotToSaved(apartmentState.screenshot);
    if (props.panel === 'full') addNotice('screenshot', { ...apartmentState.screenshot });
  }
});
function setSeason(season) {
  state.season = season;
  const resetWeather = (season === 'winter' && state.weather === 'rain') || (season !== 'winter' && state.weather === 'snow');
  sendEnvironmentCommand({ cmd: 'season', value: season });
  if (resetWeather) setWeather('clear');
}
function setWeather(weather) {
  state.weather = weather;
  sendEnvironmentCommand({ cmd: 'weather', value: weather });
}
function sendTime() { send('scene.setTime', { minutes: state.minutes, hours: state.minutes / 60 }); }
function action(method) {
  if (props.panel === 'toolbar' && ['ui.gallery','ui.favorites','ui.apartments'].includes(method)) {
    if (method === 'ui.apartments') { state.view = 'apartments'; send(method, { mode: 'facade', filters: apartments.snapshot().filters }); }
    else send(method);
    return;
  }
  if (method === 'ui.apartments') { state.view = 'apartments'; apartments.open(); return; }
  if (method === 'ui.favorites' || method === 'ui.gallery') {
    if (state.view !== 'saved' && state.view !== 'gallery') previousView.value = state.view;
    state.view = method === 'ui.favorites' ? 'saved' : 'gallery'; return;
  }
  if (method === 'scene.screenshot') {
    const captureId = apartments.capture();
    // Only the local browser preview supplies a stand-in for the Unreal response.
    if (props.preview && ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)) {
      setTimeout(() => apartments.setScreenshot({ captureId, url: new URL('assets/background.png', location.href).href }), 350);
    }
    return;
  }
  if (['ui.info','scene.home'].includes(method)) { apartments.close(); windowViewIndex.value = null; }
  if (method === 'ui.info') state.view = state.view === 'home' ? (chapterIndex.items[0]?.chapter || 'home') : 'home';
  if (method === 'scene.home') state.view = 'home';
  if (['ui.info','scene.home'].includes(method)) sendNavigationState();
  if (method === 'ui.toggleVisibility') { state.hidden = !state.hidden; send(method, {visible: !state.hidden}); }
  else send(method);
}
function closeApartments() { apartments.close(); windowViewIndex.value = null; state.view = 'home'; }
function closeApartmentList() {
  if (props.group !== 'center') return apartments.closeList();
  // Abort list requests before the host hides this shared browser.
  apartments.close(false);
  // Only the left browser owns the facade. Reuse the central panel close event.
  closeSaved();
}
function returnToFacade() {
  if (props.group !== 'left' || state.view !== 'apartments' || !apartmentState.active) return false;
  apartments.closeList();
  return true;
}
function closeSaved() {
  centerRevision++;
  if (props.group === 'center' || ['saved','gallery'].includes(props.panel)) send('ui.panel.close', { panel: props.browserPanel || props.panel, view: state.view });
  state.view = props.group === 'center' ? 'home' : previousView.value;
}
function openApartmentsFromSaved() {
  if (props.panel === 'saved' || props.group === 'center') {
    closeSaved();
    send('ui.apartments', { mode: 'facade', filters: apartments.snapshot().filters });
    return;
  }
  if (apartmentState.active) {
    state.view = 'apartments';
    send('ui.apartments', { mode: apartmentState.mode, filters: apartments.snapshot().filters });
  } else action('ui.apartments');
}
function requestGroupExit() { send('ui.overlay.open', { view: 'exit' }); }
const numberSearchType = ref('apartment');
function openNumberSearch(type = apartmentState.propertyType) {
  if (canHostNumberSearch) { numberSearchType.value = ['apartment', 'parking', 'storage'].includes(type) ? type : 'apartment'; numberSearchOpen.value = true; }
}
function closeNumberSearch() {
  if (!numberSearchOpen.value) return;
  numberSearchOpen.value = false;
  send('ui.apartments.search.close');
}
async function selectNumberResult(item, action) {
  numberSearchOpen.value = false;
  state.view = 'apartments';
  await apartments.open(false);
  if (state.view === 'apartments') await listApartmentAction(item, action);
}
async function finishSession(save) {
  exitError.value = '';
  if (await props.endSession?.({ save })) exitOpen.value = false;
  else exitError.value = 'Не удалось сохранить материалы на этом устройстве. Сессия осталась открытой.';
}
async function openSavedApartment(id, action = 'details') {
  if (action === 'tour' && useTourConnector()) {
    const item = apartmentState.favoriteItems.find(entry => entry.type === 'apartment' && entry.id === id);
    if (typeof item?.sceneObjectKey === "string" && item.sceneObjectKey.trim()) return apartments.requestView('tour', {}, item);
  }
  if (props.panel === 'saved' || props.group === 'center') { send('ui.saved.openApartment', action === 'details' ? { id } : { id, action }); return; }
  state.view = 'apartments';
  await apartments.open();
  await listApartmentAction({ id }, action);
}
async function toggleFavorite(propertyOrId = apartmentState.selected?.id) {
  const id = typeof propertyOrId === 'object' && propertyOrId ? propertyOrId.id : propertyOrId;
  const type = typeof propertyOrId === 'object' && propertyOrId ? propertyOrId.type : 'apartment';
  const before = apartmentState.favoriteItems.find(item => item.type === type && item.id === id);
  if (apartmentState.materialsStatus && !hasApartmentSession.value && ['saved', 'fourCenter', 'fourLeft', 'fourNavigation', 'fourRight'].includes(props.browserPanel)) {
    if (apartmentState.materialsStatus === 'ready' && !apartmentState.favoriteBusy && Number.isSafeInteger(id) && id > 0) {
      send('ui.apartments.state', { panel: props.browserPanel, favoriteChange: { type, id, present: !before } });
    }
    return;
  }
  await apartments.toggleFavorite(propertyOrId);
  const after = apartmentState.favoriteItems.find(item => item.type === type && item.id === id);
  if (props.panel === 'saved' && !!before !== !!after) send('ui.saved.toggleFavorite', { type, id });
  if (!!before !== !!after) addNotice(after ? 'favorite' : 'removed', after || before);
}
function requestShareLogin(channel) {
  if (hasApartmentSession.value) window.dispatchEvent(new CustomEvent('idel-share-login', { detail: channel }));
  else send('ui.apartments.state', { panel: props.browserPanel, shareLogin: channel });
}
function retrySavedMaterials() {
  if (props.panel === 'saved' || props.group === 'center') {
    send('ui.apartments.state', { panel: props.browserPanel, materialsRetry: true });
    return;
  }
  apartments.reloadMaterials();
}
function removeSavedScreenshot(id) {
  const serverId = apartmentState.screenshots.find(shot => shot.id === id)?.serverId;
  if (serverId) {
    if (hasApartmentSession.value) apartments.requestScreenshotRemoval({ id, serverId });
    else if (!apartmentState.screenshotDeleteBusyId) send('ui.saved.removeScreenshot', { id, serverId });
    return;
  }
  apartments.removeScreenshot(id);
  if (props.panel === 'saved' || props.group === 'center') send('ui.saved.removeScreenshot', { id });
}
async function listApartmentAction({ id }, action) {
  const selected = await apartments.select({ id }, true);
  if (!selected) return;
  if (action === 'details') await apartments.details();
  else if (action === 'window') openWindowView();
  else apartments.requestView(action);
}
function openWindowView() {
  if (!apartmentState.selected) return;
  windowViewIndex.value = 2;
  apartments.requestView('window', { viewIndex: 2 });
}
function changeWindowView(index) {
  if (!apartmentState.selected || !Number.isInteger(index) || index < 1 || index > 3 || index === windowViewIndex.value) return;
  windowViewIndex.value = index;
  apartments.requestView('window', { viewIndex: index });
}
function closeWindowView() {
  if (windowViewIndex.value === null) return;
  windowViewIndex.value = null;
  send('scene.apartment.window.close', { id: apartmentState.selectedId });
}
function panWindowView(direction) {
  if (!['up','right','down','left'].includes(direction) || !apartmentState.selected || windowViewIndex.value === null) return;
  send('scene.apartment.window.pan', { id: apartmentState.selectedId, viewIndex: windowViewIndex.value, direction });
}
function retryApartments() { apartments.loadMetadata().catch(() => {}); apartments.refresh(); }
async function setLeftFilters(value) {
  if (apartmentState.mode === 'floors' && value && Object.prototype.hasOwnProperty.call(value, 'section')) floorSelectorHidden.value = false;
  await apartments.setFilters(value);
}
function setLeftFloor(floor) {
  if (props.group === 'left') apartments.setMode('floors');
  apartments.setFloor(floor);
}
// A deliberate click is distinct from a filter refresh or a late snapshot.
function requestCenterList() {
  if (props.browserPanel !== 'fourLeft') return;
  if (apartmentState.mode === 'list') {
    send('ui.center.list', { panel: 'fourLeft', apartments: { ...apartments.snapshot(), detailsOpen: false } });
  } else send('ui.center.leaveList', { panel: 'fourLeft' });
}
function setLeftType(type) {
  const change = apartments.setPropertyType(type);
  requestCenterList();
  return change;
}
function setLeftMode(mode) {
  if (mode === 'floors') floorSelectorHidden.value = false;
  else floorSelectorHidden.value = true;
  apartments.setMode(mode);
  requestCenterList();
}
function closeFloorSelector() {
  apartments.clearFloor();
  setLeftMode('facade');
}
function sendNavigationState() {
  if (!['navigation','toolbar'].includes(props.panel)) return;
  send('ui.presentation.state', { view: state.view, categories: [...state.categories], chapterTargets: { ...state.chapterTargets } });
}
function infrastructureItems() {
  if (state.view !== 'LOC' || !state.categories.length) return [];
  return detailChapter.value?.targets
    .filter(item => state.categories.includes(item.category) && typeof item.cameraCoordinates === 'string' && item.cameraCoordinates.trim())
    .map(item => ({ id: item.backendId, target: item.id, category: item.category, cameraCoordinates: item.cameraCoordinates, sceneObjectKey: item.sceneObjectKey || null })) || [];
}
function requestPresentationCamera(scope, item) {
  if (props.panel !== 'navigation' || typeof item?.cameraCoordinates !== 'string' || !item.cameraCoordinates.trim()) return;
  send('scene.requestPresentationCamera', { chapter: state.view, scope, id: scope === 'chapter' ? item.id : item.backendId, target: scope === 'object' ? item.id : null, cameraCoordinates: item.cameraCoordinates, sceneObjectKey: item.sceneObjectKey || null });
}
function descriptionPayload(item) {
  const description=Array.isArray(item?.description)?item.description.filter(x=>typeof x==='string'&&x.trim()):[];
  return {title:item?.label||'',description,room:item?.room||null,visible:description.length>0,view:state.view,target:selectedTargetId.value||null,interior:isInteriorChapter.value};
}
function sendSelectedDescription(item) {
  if (props.panel === 'navigation') send('ui.presentation.description', descriptionPayload(item));
}
async function selectPresentationObject({chapter,target,id}={}) {
  if(!['navigation','full'].includes(props.panel)||!owns('navigation')||(typeof target!=='string'&&!Number.isSafeInteger(id)))return false;
  const selection=++externalSelection;
  await loadChapters();
  if(selection!==externalSelection||!chapterIndex.items.some(item=>item.chapter===chapter))return false;
  await loadPresentationContent(chapter);
  if(selection!==externalSelection)return false;
  const item=presentationContent[chapter]?.items?.find(item=>typeof target==='string'?item.target===target:item.id===id);
  if(!item)return false;
  target=item.target;
  const keepLocationCategories = state.view === 'LOC' && chapter === 'LOC';
  state.view=chapter;
  state.chapterTargets[chapter]=target;
  interiorSelectorHidden.value = false;
  state.categoryChapter=chapter;
  if (!keepLocationCategories) state.categories=[];
  cameraSelection++;
  sendNavigationState();sendSelectedDescription(selectedProjectTarget.value);
  await nextTick();
  if (selection === externalSelection) {
    const button = [...(root.value?.querySelectorAll('[data-chapter-target]') || [])]
      .find(element => element.dataset.chapterTarget === target);
    button?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
  return true;
}
function toggleCategory(id) {
  if (!detailChapter.value?.categories.some(category => category.id === id)) return;
  state.categories = state.categories.includes(id) ? state.categories.filter(value => value !== id) : [...state.categories, id];
  sendInfrastructureSelection();
  sendNavigationState();
}
function sendInfrastructureSelection() {
  const items = infrastructureItems();
  send('scene.setInfrastructure', {
    categories: [...state.categories],
    cameraCoordinates: items.map(item => item.cameraCoordinates).join('|'),
  });
}
async function selectChapter(chapter, force = false) {
  const chapterData = chapterIndex.items.find(item => item.chapter === chapter);
  if (!chapterData) return;
  send('ui.selectChapter', { chapter });
  const enteringChapter = force || state.view !== chapter;
  externalSelection++;
  const selection = ++cameraSelection;
  state.chapterTargets[chapter] = null;
  if (enteringChapter) {
    apartments.close();
    state.view = chapter;
    state.categoryChapter = chapter;
    state.categories = [];
    if (chapter === 'LOC' && props.panel === 'navigation') sendInfrastructureSelection();
    await loadPresentationContent(chapter);
    if (state.view !== chapter || selection !== cameraSelection) return;
  }
  sendNavigationState();
  sendSelectedDescription(null);
  requestPresentationCamera('chapter', chapterData);
  await nextTick();
  if (state.view === chapter && selection === cameraSelection) root.value?.querySelector(`[data-chapter="${chapter}"]`)?.focus();
}
function openNavigation() {
  if (!owns('navigation')) return false;
  return loadChapters().then(() => {
    const chapter = chapterIndex.items[0]?.chapter;
    return chapter ? selectChapter(chapter, true) : false;
  });
}
function selectProjectTarget(target) {
  externalSelection++;
  if (!detailChapter.value?.targets.some(item => item.id === target)) return;
  interiorSelectorHidden.value = false;
  if(props.panel!=='navigation' && state.chapterTargets[state.view]===target)return;
  state.chapterTargets[state.view] = target;
  cameraSelection++;
  send('scene.selectChapterTarget', { chapter: state.view, target });
  requestPresentationCamera('object', detailChapter.value?.targets.find(item => item.id === target));
  sendNavigationState();
  sendSelectedDescription(selectedProjectTarget.value);
}
function selectInteriorView(viewIndex) {
  if (!isInteriorChapter.value || !interiorTarget.value || ![1, 2, 3].includes(viewIndex)) return;
  interiorViewIndex.value = viewIndex;
  send('scene.requestInteriorView', { target: interiorTarget.value, viewIndex });
}
function applyState(next) {
  if (!next || typeof next !== 'object') return;
  if (next.apartmentSearchOpen === true && canHostNumberSearch) openNumberSearch(next.apartmentSearchType);
  if (next.apartmentSearchOpen === false || next.view && next.view !== 'apartments') numberSearchOpen.value = false;
  if (props.panel === 'description' || props.group === 'left') {
    if(typeof next.title==='string')suppliedDescription.title=next.title;
    if(typeof next.description==='string'||Array.isArray(next.description))suppliedDescription.description=(Array.isArray(next.description)?next.description:next.description.split(/\n+/)).filter(x=>typeof x==='string'&&x.trim());
    if('room' in next)suppliedDescription.room=typeof next.room==='string'?next.room:null;
    if ('target' in next) {
      suppliedDescription.target = typeof next.target === 'string' ? next.target : null;
      if (next.interior === true && suppliedDescription.target) interiorSelectorHidden.value = false;
    }
    if('view' in next)suppliedDescription.view=typeof next.view==='string'?next.view:null;
    if('interior' in next)suppliedDescription.interior=next.interior===true;
    if(next.visible===false)suppliedDescription.description=[];
  }
  if (props.group === 'overlay' && next.overlay === 'exit') exitOpen.value = true;
  if (props.group === 'overlay' && next.overlay === null) exitOpen.value = false;
  if (typeof next.minutes === 'number' && Number.isFinite(next.minutes)) state.minutes = Math.max(0, Math.min(1439, Math.round(next.minutes)));
  if (['summer', 'autumn', 'winter'].includes(next.season)) state.season = next.season;
  if (['clear', 'cloudy', 'partlyCloudy', 'overcast', 'rain', 'snow'].includes(next.weather)) state.weather = ['partlyCloudy', 'overcast'].includes(next.weather) ? 'cloudy' : next.weather;
  if (typeof next.hidden === 'boolean') state.hidden = next.hidden;
  if (['home','apartments','saved','gallery'].includes(next.view) || chapterIndex.items.some(item => item.chapter === next.view)
      || (typeof next.view === 'string' && /^[A-Za-z0-9][A-Za-z0-9_-]{0,63}$/.test(next.view))) {
    state.view = next.view;
    if (next.view !== 'apartments') { apartments.close(false); windowViewIndex.value = null; }
  }
  if (Array.isArray(next.categories)) state.categories = detailChapter.value?.categories.map(item => item.id).filter(id => next.categories.includes(id)) || [];
  if (next.chapterTargets && typeof next.chapterTargets === 'object' && !Array.isArray(next.chapterTargets)) {
    for (const [chapter, target] of Object.entries(next.chapterTargets)) {
      if (chapterIndex.items.some(item => item.chapter === chapter) && (target === null || typeof target === 'string')) state.chapterTargets[chapter] = target;
    }
  }
  if (next.materials && typeof next.materials === 'object') {
    const accepted = apartments.setMaterials(next.materials);
    if (props.group === 'right' && accepted && !rightMaterialsReady.value &&
        (!next.materials.status || next.materials.status === 'ready') &&
        Array.isArray(next.materials.favorites) && Array.isArray(next.materials.screenshots)) rightMaterialsReady.value = true;
  }
  if (state.view !== 'apartments' || !(props.panel === 'full' || profile)) return;
  const opening = apartments.open(false);
  // Render the list shell while metadata is loading.
  if (props.group === 'center' && next.apartments?.mode === 'list') apartments.setMode('list', false);
  return opening.then(async () => {
    if (state.view !== 'apartments' || !apartmentState.active) return;
    await apartments.restore(next.apartments);
    if (props.group === 'left' && next.apartments?.mode) floorSelectorHidden.value = next.apartments.mode !== 'floors';
    if (next.apartments && 'windowViewIndex' in next.apartments) windowViewIndex.value = apartmentState.selected && Number.isInteger(next.apartments.windowViewIndex) && next.apartments.windowViewIndex >= 1 && next.apartments.windowViewIndex <= 3 ? next.apartments.windowViewIndex : null;
  });
}
let centerRevision = 0;
const centerScreens = {
  apartments: ['ApartmentList', '.apt-list'],
  gallery: ['Gallery', '.gallery-panel'],
  saved: ['Saved', '.saved-panel'],
};
async function signalCenterReady(view, revision) {
  await nextTick();
  if (revision !== centerRevision || state.hidden || state.view !== view) return;
  const [mode, selector] = centerScreens[view];
  const element = document.querySelector(selector);
  if (!element || !element.getClientRects().length) return;
  send('ui.center.ready.' + mode, { panel: 'fourCenter', view });
}
function setState(next, fromPacket = false) {
  if (!profile) return applyState(next);
  const central = !fromPacket && props.group === 'center' && !!next?.view;
  const revision = central ? ++centerRevision : 0;
  // Explicit central navigation supersedes a pending list load. Abort before
  // entering the queue so that metadata cannot hold the next screen hostage.
  if (!fromPacket && props.group === 'center' && ['saved','gallery','home'].includes(next?.view)
      && state.view === 'apartments') apartments.close(false);
  groupStateQueue = groupStateQueue.catch(() => {}).then(async () => {
    if (central && revision !== centerRevision) return;
    // A queued reply may arrive after an explicit panel switch or a close.
    if (fromPacket && props.group === 'center' && state.view !== 'apartments') {
      next = { materials: next.materials };
    }
    applyingGroupState = true;
    try {
      const pending = applyState(next);
      // The list shell mounts before the catalog request finishes.
      if (central && Object.prototype.hasOwnProperty.call(centerScreens, next.view) &&
          (next.view !== 'apartments' || next.apartments?.mode === 'list')) {
        await signalCenterReady(next.view, revision);
      }
      await pending;
      await nextTick();
    }
    finally { applyingGroupState = false; }
  });
  return groupStateQueue;
}
function publishApartmentState() {
  // Closing a list changes its revision. Do not echo the stale mode to the facade.
  if (props.group === 'center' && state.view === 'home' && !apartmentState.active) return;
  if ((profile || props.browserPanel === 'session' && apartmentState.materialsStatus) && !applyingGroupState) send('ui.apartments.state', { panel: props.browserPanel, view: state.view, apartments: { ...apartments.snapshot(), windowViewIndex: windowViewIndex.value }, materials: apartments.getMaterials() });
}
function applyApartmentState(packet) {
  if (!profile || !getFourBrowserProfile(packet?.panel) || packet.panel === props.browserPanel || !packet.apartments) return Promise.resolve(false);
  // A materials refresh from the session must not navigate the center browser.
  if (props.group === 'center' && packet.panel === 'fourFullscreen' && packet.materials &&
      (state.view !== 'apartments' || (apartmentState.mode === 'list' && packet.apartments.mode !== 'list'))) {
    return setState({ materials: packet.materials });
  }
  // Modal browsers must not replace the background view that will reappear
  // after closing a card. Saved also remains the return view when opening it.
  if (props.group === 'center' && state.view === 'saved' || ['left','navigation'].includes(props.group) && ['center','fullscreen'].includes(getFourBrowserProfile(packet.panel).role) && state.view !== 'apartments') return setState({ materials: packet.materials });
  return setState({ ...(packet.view === 'apartments' ? { view: 'apartments' } : {}), apartments: packet.apartments, materials: packet.materials }, true);
}
if (profile || props.browserPanel === 'session') watch(() => JSON.stringify([apartments.snapshot(), apartments.getMaterials(), windowViewIndex.value]), publishApartmentState, { flush: 'post' });
defineExpose({setState, applyApartmentState, publishApartmentState, selectPresentationObject, openNavigation, apartmentApi: { ...(props.group === 'left' ? { returnToFacade } : {}), requestSelectedTour: id => apartmentState.selected?.id === id && apartments.requestView('tour'), select: apartments.select, details: apartments.details, toggleFavorite: apartments.toggleFavorite, changeProfileFavorite: apartments.changeProfileFavorite, removeScreenshot: apartments.removeScreenshot, requestScreenshotRemoval: apartments.requestScreenshotRemoval, setFloor: apartments.setFloor, sceneReady: apartments.sceneReady, beginCapture: apartments.beginCapture, setScreenshot: apartments.setScreenshot, applyScreenshotUpload: apartments.applyScreenshotUpload, loadScreenshot: apartments.loadScreenshot, setSessionToken: apartments.setSessionToken, reloadMaterials: apartments.reloadMaterials, setMaterials: apartments.setMaterials, resetMaterials, getMaterials: apartments.getMaterials }, getState: () => ({...state, categories: [...state.categories], chapterTargets: {...state.chapterTargets}, apartments: {...apartments.snapshot(), windowViewIndex: windowViewIndex.value}}), focus: () => root.value.querySelector('button')?.focus()});
</script>
<template>
  <main ref="root" id="presentation" :class="{ 'window-active': windowViewIndex !== null }" :data-view="state.view" :inert="group !== 'center' && (apartmentState.detailsOpen || windowViewIndex !== null)" :aria-hidden="group !== 'center' && (apartmentState.detailsOpen || windowViewIndex !== null) || undefined" aria-label="Управление презентацией">
    <SessionExitButton v-if="panel === 'exit'" @exit="group === 'right' ? requestGroupExit() : send('ui.session.end')" />
    <ApartmentSceneControls v-if="(panel === 'full' || group === 'navigation') && state.view === 'apartments' && (!profile || ['navigation','center'].includes(group))" :parts="sceneParts" :pinned-sections="group === 'navigation'" :state="apartmentState" :preview="preview" :has-session="hasApartmentSession" @filter="apartments.setFilters" @property-type="apartments.setPropertyType($event, true, {keepList: true})" @floor="apartments.setFloor" @floor-close="closeFloorSelector" @select="apartments.select($event,true)" @details="listApartmentAction($event, 'details')" @favorite="toggleFavorite($event)" @tour="listApartmentAction($event, 'tour')" @window-view="listApartmentAction($event, 'window')" @close-list="closeApartmentList" @close="closeApartments" />
    <SavedPanel @login-for-share="requestShareLogin" :content-complex="contentComplex" v-if="owns('saved') && (panel === 'full' || panel === 'saved') && state.view === 'saved'" :state="apartmentState" @close="closeSaved" @favorite="toggleFavorite" @remove-screenshot="removeSavedScreenshot" @retry-materials="retrySavedMaterials" @open-apartment="openSavedApartment" @open-apartments="openApartmentsFromSaved" />
    <GalleryPanel v-if="owns('gallery') && (panel === 'full' || panel === 'gallery') && state.view === 'gallery'" :remote-viewer="group === 'center'" :selected-complex-id="selectedComplexId" @open-viewer="send('ui.gallery.viewer.open', $event)" @close="closeSaved" />
    <LocationPanel v-if="owns('navigation') && ['full','navigation'].includes(panel) && detailChapter && detailChapter.categories.length" :categories="detailChapter.categories" :selected-categories="state.categories" :chapters="chapterIndex.items" :chapter="state.view" :preview="panel === 'full' && preview"
      @toggle-category="toggleCategory" @select-chapter="selectChapter" />
    <ProjectPanel v-if="owns('navigation') && ['full','navigation'].includes(panel) && detailChapter && !detailChapter.categories.length" :chapter-data="detailChapter" :chapters="chapterIndex.items" :chapter="state.view" :target="selectedTargetId" :preview="panel === 'full' && preview"
      :loading="!presentationContent[state.view] || presentationContent[state.view].loading" :error="presentationContent[state.view]?.error || ''"
      @retry="loadPresentationContent(state.view)" @select-target="selectProjectTarget" @select-chapter="selectChapter" />
    <section v-if="panel === 'description' && suppliedDescription.description.length" class="isolated-description" aria-label="Описание объекта презентации">
      <ProjectDescription :target="descriptionTarget" />
    </section>
    <section v-if="owns('environment') && (panel === 'full' || panel === 'environment')" class="top" :class="{ 'has-description': panel === 'full' && detailChapter }" aria-label="Окружение">
      <div class="glass project"><span>{{ complex ? complex.name : '«Идель. Квартал на Сенной»' }}</span><img v-if="complex?.logo" :src="complex.logo" :alt="`Логотип ${complex.name}`" class="complex-logo"><img v-else-if="!complex" src="assets/brand.svg" alt="" width="24" height="24"></div>
      <div class="glass logo"><img v-if="complex?.developerLogo" :src="complex.developerLogo" alt="Логотип застройщика" class="developer-logo"><img v-else-if="!complex" src="assets/logo.svg" alt="Идель" width="114" height="20"></div>
      <div class="glass environment" :class="{ 'environment-winter': state.season === 'winter' }">
        <div class="time-heading"><img src="assets/moon.svg" alt="" width="20" height="20"><output id="clock">{{ clock }}</output><img src="assets/horizon.svg" alt="" width="20" height="20"></div>
        <input id="time" type="range" min="0" max="1439" v-model.number="state.minutes" :style="{'--progress': (state.minutes / 1439 * 100) + '%'}" @input="sendTime" aria-label="Время суток">
        <div class="seasons" role="group" aria-label="Время года">
          <button data-season="summer" :aria-pressed="state.season === 'summer'" @click="setSeason('summer')">Лето</button><button data-season="autumn" :aria-pressed="state.season === 'autumn'" @click="setSeason('autumn')">Осень</button><button data-season="winter" :aria-pressed="state.season === 'winter'" @click="setSeason('winter')">Зима</button>
        </div>
        <div class="weather" role="group" aria-label="Погода">
          <button data-weather="clear" :aria-pressed="state.weather === 'clear'" @click="setWeather('clear')" aria-label="Ясно" title="Ясно"><img src="assets/weather-figma-sun.svg" alt=""></button>
          <button data-weather="cloudy" :aria-pressed="state.weather === 'cloudy'" @click="setWeather('cloudy')" aria-label="Облачно" title="Облачно"><img src="assets/weather-figma-cloud-sun.svg" alt=""></button>
          <button v-if="state.season === 'winter'" data-weather="snow" :aria-pressed="state.weather === 'snow'" @click="setWeather('snow')" aria-label="Снег" title="Снег"><img src="assets/weather-figma-snow.svg" alt=""></button>
          <button v-else data-weather="rain" :aria-pressed="state.weather === 'rain'" @click="setWeather('rain')" aria-label="Дождь" title="Дождь"><img src="assets/weather-figma-rain.svg" alt=""></button>
        </div>
      </div>
      <div v-if="!profile && panel === 'full' && state.view === 'apartments'" class="full-apartment-filters">
        <ApartmentFilters :state="apartmentState" @filter="apartments.setFilters" @property-type="apartments.setPropertyType" @mode="apartments.setMode" @retry="retryApartments" @search="openNumberSearch" />
        <ApartmentFloors v-if="apartmentState.mode === 'floors' && apartmentState.filters.section" :state="apartmentState" @filter="apartments.setFilters" @floor="apartments.setFloor" @collapse="closeFloorSelector" />
      </div>
      <div v-if="group === 'left' && state.view === 'apartments'" class="group-left-apartments apartmentLeft">
        <ApartmentFilters :state="apartmentState" @filter="setLeftFilters" @property-type="setLeftType" @mode="setLeftMode" @retry="retryApartments" @search="openNumberSearch" />
        <ApartmentFloors v-if="apartmentState.mode === 'floors' && apartmentState.filters.section && !floorSelectorHidden" :state="apartmentState" @filter="setLeftFilters" @floor="setLeftFloor" @collapse="closeFloorSelector" />
      </div>
      <div v-if="owns('description') && panel === 'full' && state.view !== 'apartments' && (!profile ? selectedProjectTarget.description?.length : suppliedDescription.description.length)" class="description-with-view">
        <ProjectDescription :target="group === 'left' ? descriptionTarget : selectedProjectTarget" :loading="presentationContent[state.view]?.loading" :error="presentationContent[state.view]?.error" @retry="loadPresentationContent(state.view)" />
        <!-- Временно скрыт выбор вида холлов; для восстановления раскомментировать селектор.
        <VerticalSelector v-if="isInteriorChapter && interiorTarget && !interiorSelectorHidden" class="interior-view-selector" title="Вид" :items="interiorViewOptions" :selected="interiorViewIndex" @select="selectInteriorView" @close="interiorSelectorHidden = true" />
        -->
      </div>
    </section>
    <div v-if="!profile && panel === 'full'" class="full-right-stack">
    <ApartmentCard v-if="state.view === 'apartments' && apartmentState.mode !== 'list'" :show-capture="false" :state="apartmentState" :has-session="hasApartmentSession" @details="apartments.details" @favorite="toggleFavorite" @tour="apartments.requestView('tour')" @window-view="openWindowView" @close="apartments.select({id:null},true)" @close-capture="apartments.clearCapture" @retry="apartments.select({id:apartmentState.selectedId})" />
    <div v-if="notices.length" class="saved-notices" aria-live="polite"><MaterialNotice v-for="notice in notices" :key="notice.id" :kind="notice.kind" :item="notice.item" @close="removeNotice(notice.id)" /></div>
    </div>
    <div v-if="group === 'right'" class="group-right-content apartmentRight">
      <ApartmentRightStack :state="apartmentState" :has-session="hasApartmentSession" :notifications-ready="rightMaterialsReady" auto-dismiss @details="apartments.details" @favorite="toggleFavorite()" @tour="apartments.requestView('tour')" @window-view="openWindowView" @close="apartments.select({id:null},true)" @retry="apartments.select({id:apartmentState.selectedId})" />
    </div>
    <button v-if="!profile && (panel === 'full' || panel === 'compass')" class="compass" data-action="scene.resetNorth" @click="action('scene.resetNorth')" title="На север" aria-label="На север"><img src="assets/compass.svg" alt=""></button>
    <button v-if="!profile && panel === 'full' && state.view !== 'apartments'" class="session-exit glass" aria-label="Выйти из сессии" title="Выйти из сессии" @click="exitOpen = true">↪</button>
    <nav v-if="owns('toolbar') && (panel === 'full' || panel === 'toolbar')" class="bottom" aria-label="Действия">
      <div class="toolbar">
        <button data-action="scene.home" @click="action('scene.home')" :class="{primary: state.view === 'home'}" title="Домой" aria-label="Домой"><img src="assets/house.svg" alt=""></button>
        <button data-action="ui.info" @click="action('ui.info')" :class="{primary: !['home','apartments','saved','gallery'].includes(state.view)}" :aria-pressed="!['home','apartments','saved','gallery'].includes(state.view)" title="О проекте" aria-label="О проекте"><img src="assets/info.svg" alt=""></button>
        <button data-action="scene.screenshot" @click="action('scene.screenshot')" title="Снимок экрана" aria-label="Снимок экрана"><img src="assets/camera.svg" alt=""></button>
        <button id="visibility" data-action="ui.toggleVisibility" @click="action('ui.toggleVisibility')" :title="visibilityLabel" :aria-label="visibilityLabel" :aria-pressed="state.hidden"><img src="assets/hide.svg" alt=""></button>
        <button data-action="ui.gallery" :class="{primary: state.view === 'gallery'}" @click="action('ui.gallery')" title="Галерея" aria-label="Галерея"><img src="assets/gallery.svg" alt=""></button>
      </div>
      <div class="selection"><button class="apartments" :aria-pressed="state.view === 'apartments'" data-action="ui.apartments" @click="action('ui.apartments')"><img src="assets/buildings.svg" alt="">Выбор квартир</button><button data-action="ui.favorites" :aria-pressed="state.view === 'saved'" @click="action('ui.favorites')" title="Избранное" aria-label="Избранное"><img src="assets/heart.svg" alt=""></button></div>
    </nav>
    <Teleport to="body">
      <ApartmentNumberSearch v-if="numberSearchOpen" :state="apartmentState" :property-type="numberSearchType" @close="closeNumberSearch"
        @details="selectNumberResult($event, 'details')" @favorite="toggleFavorite"
        @tour="selectNumberResult($event, 'tour')" @window-view="selectNumberResult($event, 'window')" />
    </Teleport>
    <Teleport to="body"><ApartmentWindowView v-if="owns('window') && canHostNumberSearch && state.view === 'apartments' && windowViewIndex !== null && apartmentState.selected" :state="apartmentState" :view-index="windowViewIndex" :preview="preview" :has-session="hasApartmentSession" @back="closeWindowView" @change="changeWindowView" @details="apartments.details" @favorite="toggleFavorite" @tour="apartments.requestView('tour')" @pan="panWindowView" @reset-north="send('scene.resetNorth')" /></Teleport>
    <Teleport to="body"><ApartmentDetails v-if="owns('details') && canHostNumberSearch && apartmentState.detailsOpen && state.view === 'apartments'" :state="apartmentState" :has-session="hasApartmentSession" @close="apartments.closeDetails" @favorite="toggleFavorite" @tour="apartments.requestView('tour')" @window-view="openWindowView" /></Teleport>
    <Teleport to="body"><div v-if="owns('confirmation') && exitOpen" class="saved-backdrop" @click.self="exitOpen = false"><section class="session-exit-dialog glass" role="dialog" aria-modal="true" aria-label="Выйти из сессии"><CloseButton class="session-exit-close" @click="exitOpen = false" /><div class="session-exit-icon">!</div><h2>Выйти из сессии?</h2><p>Избранные объекты можно сохранить на этом устройстве. Снимки доступны только до конца сессии.</p><p v-if="exitError" role="alert" class="apt-error">{{ exitError }}</p><div><button @click="exitOpen = false; action('ui.favorites')">Перейти в избранное</button><button @click="finishSession(true)">Сохранить избранное и выйти</button><button @click="finishSession(false)">Выйти без сохранения</button></div></section></div></Teleport>
  </main>
</template>
