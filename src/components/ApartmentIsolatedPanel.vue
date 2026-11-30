<script setup>
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from 'vue';
import { useApartments } from '../composables/useApartments.js';
import { send } from '../bridge.js';
import ApartmentFilters from './ApartmentFilters.vue';
import ApartmentSceneControls from './ApartmentSceneControls.vue';
import ApartmentCard from './ApartmentCard.vue';
import ApartmentDetails from './ApartmentDetails.vue';
import ApartmentFloors from './ApartmentFloors.vue';
import ApartmentRightStack from './ApartmentRightStack.vue';
import { usePanelSize } from '../composables/usePanelSize.js';
import { getLayoutScale } from '../layout.js';

const props = defineProps({ panel: String });
const apartments = useApartments();
const state = apartments.state;
const deferred = new URLSearchParams(location.search).get('defer') === '1';
const hidden = ref(deferred);
const overlay = ['apartmentList', 'apartmentDetails'].includes(props.panel);
const overlayVisible = computed(() => !hidden.value && state.active && (props.panel === 'apartmentList' ? state.mode === 'list' && !state.detailsOpen : state.detailsOpen));
let overlayFrame = 0;
function publishOverlaySize() {
  cancelAnimationFrame(overlayFrame);
  overlayFrame = requestAnimationFrame(() => {
    const scale = getLayoutScale();
    const [width, height] = props.panel === 'apartmentList' ? [1223, 1000] : [window.innerWidth / scale, window.innerHeight / scale];
    send('ui.panel.resize', { panel: props.panel, width, height, visible: overlayVisible.value });
  });
}
if (overlay) watch(overlayVisible, publishOverlaySize, { flush: 'post' });
const combined = ['apartmentLeft', 'apartmentRight'].includes(props.panel);
const content = ref(null);
const sizing = usePanelSize(props.panel, content, hidden, combined);
const initialMode = props.panel === 'apartmentList' ? 'list' : props.panel === 'apartmentFloors' ? 'floors' : 'facade';
const parts = { apartmentSections: ['sections'], apartmentStatus: ['status'], apartmentList: ['list'], apartmentFloors: ['floors'] };
let applying = false;
let queue = Promise.resolve();

// Unreal relays this snapshot to sibling browsers via setState. Applying a
// snapshot is silent: neither command nor state feedback may echo to the sender.
watch(() => JSON.stringify([apartments.snapshot(), apartments.getMaterials()]), () => {
  if (!applying && !hidden.value) send('ui.apartments.state', { panel: props.panel, apartments: apartments.snapshot(), materials: apartments.getMaterials() });
}, { flush: 'post' });

function setState(next = {}) {
  queue = queue.catch(() => {}).then(async () => {
    applying = true;
    try {
      if (typeof next.hidden === 'boolean') hidden.value = next.hidden;
      if (next.view && next.view !== 'apartments') {
        hidden.value = true;
        apartments.close(false);
        return;
      }
      if (next.view === 'apartments' && !('hidden' in next)) hidden.value = false;
      await apartments.open(false);
      if (next.materials) apartments.setMaterials(next.materials);
      if (next.apartments) await apartments.restore(next.apartments);
      await nextTick();
    } finally {
      // Keep queued remote updates silent through Vue's post-flush watchers.
      await nextTick();
      applying = false;
      if (overlay) publishOverlaySize();
    }
  });
  return queue;
}
function applyApartmentState(packet) {
  if (!packet || packet.panel === props.panel || !['apartmentLeft', 'apartmentRight', 'apartmentList', 'apartmentDetails'].includes(packet.panel) || !packet.apartments || typeof packet.apartments !== 'object') return Promise.resolve(false);
  return setState({ view: 'apartments', hidden: false, apartments: packet.apartments, materials: packet.materials });
}
function close() {
  apartments.close();
  hidden.value = true;
}
async function listAction(item, action) {
  if (!await apartments.select({ id: item.id }, true)) return;
  if (action === 'details') await apartments.details();
  else apartments.requestView(action, action === 'window' ? { viewIndex: 2 } : {});
}
async function retry() { await apartments.loadMetadata().catch(() => {}); await apartments.refresh(); }
onMounted(() => {
  if (overlay) { publishOverlaySize(); window.addEventListener('resize', publishOverlaySize); }
  if (deferred) return;
  const id = Number(new URLSearchParams(location.search).get('propertyId'));
  setState({ view: 'apartments', apartments: {
    mode: initialMode,
    ...(Number.isSafeInteger(id) && id > 0 ? { selectedId: id, detailsOpen: props.panel === 'apartmentDetails' } : {}),
  } });
});
onUnmounted(() => { cancelAnimationFrame(overlayFrame); if (overlay) window.removeEventListener('resize', publishOverlaySize); });
defineExpose({
  setState, applyApartmentState,
  publishApartmentState: () => { if (!applying && !hidden.value) send('ui.apartments.state', { panel: props.panel, apartments: apartments.snapshot(), materials: apartments.getMaterials() }); },
  getState: () => ({ view: 'apartments', hidden: hidden.value, apartments: apartments.snapshot(), materials: apartments.getMaterials() }),
  focus() {},
  selectPresentationObject: () => false,
  apartmentApi: {
    select: apartments.select, details: apartments.details, sceneReady: apartments.sceneReady,
    toggleFavorite: apartments.toggleFavorite, setFloor: apartments.setFloor,
    setSessionToken: apartments.setSessionToken, setMaterials: apartments.setMaterials,
    getMaterials: apartments.getMaterials, resetMaterials: apartments.resetMaterials,
    capture: apartments.capture,
    beginCapture: apartments.beginCapture, setScreenshot: apartments.setScreenshot,
    loadScreenshot: apartments.loadScreenshot, removeScreenshot: apartments.removeScreenshot,
  },
});
</script>

<template>
  <main id="presentation" :hidden="hidden" data-view="apartments" :data-apartment-panel="panel" aria-label="Панель выбора квартир">
    <div v-if="combined" class="apartment-dynamic-viewport" :style="{'--panel-max-height': sizing.maxHeight.value + 'px'}">
      <div ref="content" class="apartment-dynamic-content" :class="panel">
        <template v-if="panel === 'apartmentLeft'">
          <ApartmentFilters :state="state" @filter="apartments.setFilters" @property-type="apartments.setPropertyType" @mode="apartments.setMode" @retry="retry" />
          <ApartmentFloors v-if="state.mode === 'floors'" :state="state" @filter="apartments.setFilters" @floor="apartments.setFloor" @collapse="apartments.clearFloor(); apartments.setMode('facade')" />
        </template>
        <ApartmentRightStack v-else :state="state" :has-session="apartments.hasSession.value"
          @details="apartments.details" @favorite="apartments.toggleFavorite()" @tour="apartments.requestView('tour')"
          @window-view="apartments.requestView('window', {viewIndex:2})" @close="apartments.select({id:null}, true)"
          @retry="apartments.select({id:state.selectedId})" />
      </div>
    </div>
    <ApartmentFilters v-if="panel === 'apartmentFilters'" :state="state" @filter="apartments.setFilters" @property-type="apartments.setPropertyType" @mode="apartments.setMode" @retry="retry" />
    <ApartmentSceneControls v-if="parts[panel] && (panel !== 'apartmentList' || overlayVisible)" :parts="parts[panel]" :state="state" :preview="false" :has-session="apartments.hasSession.value"
      @filter="apartments.setFilters" @property-type="apartments.setPropertyType($event, true, {keepList: true})" @floor="apartments.setFloor" @select="apartments.select($event, true)"
      @details="listAction($event, 'details')" @favorite="apartments.toggleFavorite($event)"
      @tour="listAction($event, 'tour')" @window-view="listAction($event, 'window')"
      @close-list="apartments.closeList" @floor-close="apartments.clearFloor(); apartments.setMode('facade')" @close="close" />
    <ApartmentCard v-if="panel === 'apartmentCard'" :state="state" :has-session="apartments.hasSession.value"
      @details="apartments.details" @favorite="apartments.toggleFavorite()" @tour="apartments.requestView('tour')"
      @window-view="apartments.requestView('window', {viewIndex:2})" @close="apartments.select({id:null}, true)"
      @close-capture="apartments.clearCapture" @retry="apartments.select({id:state.selectedId})" />
  </main>
  <ApartmentDetails v-if="panel === 'apartmentDetails' && overlayVisible" :state="state" :has-session="apartments.hasSession.value"
    @close="apartments.closeDetails" @favorite="apartments.toggleFavorite()" @tour="apartments.requestView('tour')"
    @window-view="apartments.requestView('window', {viewIndex:2})" />
</template>
