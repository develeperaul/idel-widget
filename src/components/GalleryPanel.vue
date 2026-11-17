<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import GalleryViewer from './GalleryViewer.vue';
import { catalogRequest, mediaUrl } from '../api/catalog.js';
const props = defineProps({ remoteViewer: Boolean });
const emit = defineEmits(['close', 'open-viewer']);
const useApi = window.IdelConfig?.galleryApi === true;
const items = ref(useApi ? [] : Array.from({ length: 25 }, (_, index) => ({ id: index + 1, title: `Изображение галереи ${index + 1}`, image: `assets/gallery/${String(index + 1).padStart(2, '0')}.jpg`, detailImage: `assets/gallery/${String(index + 1).padStart(2, '0')}.jpg` })));
const selected = ref(-1), loading = ref(false), error = ref('');
async function loadGallery() {
  const complexId = Number(window.IdelConfig?.galleryComplexId);
  if (!Number.isSafeInteger(complexId) || complexId < 1) { error.value = 'Укажите IdelConfig.galleryComplexId для загрузки галереи.'; return; }
  loading.value = true; error.value = '';
  try {
    const data = await catalogRequest(`presentation/gallery?residentialComplex=${complexId}`);
    if (!Array.isArray(data.items)) throw new Error('Некорректный ответ галереи.');
    const next = data.items.map(item => ({ id: item.id, title: item.title || '', image: mediaUrl(item.image), detailImage: mediaUrl(item.detailImage || item.image), sort: item.sort }));
    if (next.some(item => !item.image || !item.detailImage || !Number.isSafeInteger(item.id))) throw new Error('Некорректные изображения галереи.');
    items.value = next.sort((a, b) => (Number(a.sort) || 0) - (Number(b.sort) || 0) || a.id - b.id);
  } catch (cause) { error.value = cause.message || 'Не удалось загрузить галерею.'; }
  finally { loading.value = false; }
}
function open(index) {
  if (props.remoteViewer) emit('open-viewer', { items: items.value, index });
  else selected.value = index;
}
function onKey(event) { if (event.key === 'Escape' && selected.value < 0) emit('close'); }
onMounted(() => { document.addEventListener('keydown', onKey); if (useApi) loadGallery(); });
onUnmounted(() => document.removeEventListener('keydown', onKey));
</script>
<template>
  <section class="gallery-panel glass" aria-label="Галерея">
    <header class="gallery-header"><div><h1>Галерея</h1><p>{{ useApi ? 'Изображения проекта' : '«Описательный текст»' }}</p></div><button aria-label="Закрыть галерею" @click="emit('close')"><img src="assets/gallery-list-close.svg" alt=""></button></header>
    <p v-if="loading" role="status">Загрузка галереи…</p>
    <p v-else-if="error" class="apt-error" role="alert">{{ error }} <button @click="loadGallery">Повторить</button></p>
    <p v-else-if="!items.length" role="status">Изображений пока нет.</p>
    <div class="gallery-grid"><button v-for="(item, index) in items" :key="item.id" :aria-label="`Открыть изображение ${index + 1}`" @click="open(index)"><img :src="item.image" :alt="item.title" loading="lazy"></button></div>
  </section>
  <Teleport to="body"><GalleryViewer v-if="selected >= 0" :items="items" :initial-index="selected" @close="selected = -1" /></Teleport>
</template>
