<script setup>
import CloseButton from './CloseButton.vue';
import { ref, watch } from 'vue';
import ApartmentCard from './ApartmentCard.vue';
import ApartmentIcon from './ApartmentIcon.vue';
import { apartmentTitle, priceText, mediaUrl } from '../api/catalog.js';
const props = defineProps({ state: Object, hasSession: Boolean });
const emit = defineEmits(['details', 'favorite', 'tour', 'windowView', 'close', 'retry']);
const notices = ref([]);
let serial = 0;
function add(kind, item) { notices.value.push({ key: ++serial, kind, item }); }
function dismiss(key) { notices.value = notices.value.filter(n => n.key !== key); }
// Observe committed materials, including snapshots relayed from another Browser.
// Closing a notice only dismisses its presentation, never the saved material.
watch(() => props.state.favoriteItems.map(item => `${item.type}:${item.id}`), (keys, previous = []) => {
  for (const key of keys) if (!previous.includes(key)) add('favorite', props.state.favoriteItems.find(item => `${item.type}:${item.id}` === key));
  notices.value = notices.value.filter(n => n.kind !== 'favorite' || keys.includes(`${n.item.type}:${n.item.id}`));
}, { flush: 'sync' });
watch(() => props.state.screenshots.map(item => item.id), (ids, previous = []) => {
  // screenshots are stored newest first; append arrivals in action order.
  for (const id of [...ids].reverse()) if (!previous.includes(id)) add('screenshot', props.state.screenshots.find(item => item.id === id));
  notices.value = notices.value.filter(n => n.kind !== 'screenshot' || ids.includes(n.item.id));
}, { flush: 'sync' });
</script>
<template>
  <div class="apartment-right-stack">
    <ApartmentCard :state="state" :has-session="hasSession" :show-capture="false" @details="emit('details')" @favorite="emit('favorite')" @tour="emit('tour')" @window-view="emit('windowView')" @close="emit('close')" @retry="emit('retry')" />
    <article v-for="notice in notices" :key="notice.key" class="apartment-stack-notice glass" :data-notice="notice.kind" aria-live="polite">
      <p class="apt-muted">{{ notice.kind === 'screenshot' ? 'Скриншот сохранён' : 'Добавлено в избранное' }}</p>
      <img v-if="notice.kind === 'screenshot'" :src="notice.item.url" alt="Сохранённый снимок сцены">
      <div v-else class="apartment-notice-property">
        <img v-if="mediaUrl(notice.item.apartment?.planImage)" :src="mediaUrl(notice.item.apartment.planImage)" alt="Планировка">
        <p>{{ apartmentTitle(notice.item) }}<br><strong>{{ priceText(notice.item.price) }}</strong></p>
      </div>
      <CloseButton text="Закрыть" @click="dismiss(notice.key)" />
    </article>
    <section v-if="state.capturePending || state.captureError" class="apartment-stack-notice glass" role="status">{{ state.capturePending ? 'Создание снимка…' : state.captureError }}</section>
  </div>
</template>
