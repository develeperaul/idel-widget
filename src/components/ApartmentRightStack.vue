<script setup>
import MaterialNotice from './MaterialNotice.vue';
import { ref, watch, onUnmounted } from 'vue';
import ApartmentCard from './ApartmentCard.vue';
const props = defineProps({ state: Object, hasSession: Boolean, notificationsReady: { type: Boolean, default: true }, autoDismiss: { type: Boolean, default: false } });
const emit = defineEmits(['details', 'favorite', 'tour', 'windowView', 'close', 'retry']);
const notices = ref([]);
let serial = 0;
const timers = new Map();
function dismiss(key) { notices.value = notices.value.filter(n => n.key !== key); clearTimeout(timers.get(key)); timers.delete(key); }
function add(kind, item) {
  if (!props.notificationsReady || !item) return;
  const key = ++serial;
  notices.value.push({ key, kind, item });
  if (props.autoDismiss) timers.set(key, setTimeout(() => dismiss(key), 6000));
}
function retain(predicate) { for (const notice of [...notices.value]) if (!predicate(notice)) dismiss(notice.key); }
watch(() => props.notificationsReady, ready => { if (!ready) retain(() => false); }, { flush: 'sync' });
onUnmounted(() => { for (const timer of timers.values()) clearTimeout(timer); timers.clear(); });
// Observe committed materials, including snapshots relayed from another Browser.
// Closing a notice only dismisses its presentation, never the saved material.
watch(() => props.state.favoriteItems.map(item => `${item.type}:${item.id}`), (keys, previous = []) => {
  for (const key of keys) if (!previous.includes(key)) add('favorite', props.state.favoriteItems.find(item => `${item.type}:${item.id}` === key));
  retain(n => n.kind !== 'favorite' || keys.includes(`${n.item.type}:${n.item.id}`));
}, { flush: 'sync' });
watch(() => props.state.screenshots.map(item => item.id), (ids, previous = []) => {
  // screenshots are stored newest first; append arrivals in action order.
  for (const id of [...ids].reverse()) if (!previous.includes(id)) add('screenshot', props.state.screenshots.find(item => item.id === id));
  retain(n => n.kind !== 'screenshot' || ids.includes(n.item.id));
}, { flush: 'sync' });
</script>
<template>
  <div class="apartment-right-stack">
    <ApartmentCard :state="state" :has-session="hasSession" :show-capture="false" @details="emit('details')" @favorite="emit('favorite')" @tour="emit('tour')" @window-view="emit('windowView')" @close="emit('close')" @retry="emit('retry')" />
    <MaterialNotice v-for="notice in notices" :key="notice.key" :kind="notice.kind" :item="notice.item" @close="dismiss(notice.key)" />
    <section v-if="state.capturePending || state.captureError" class="apartment-stack-notice glass" role="status">{{ state.capturePending ? 'Создание снимка…' : state.captureError }}</section>
  </div>
</template>
