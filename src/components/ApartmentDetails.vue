<script setup>
import { computed, ref, onMounted, onUnmounted, watch, nextTick } from 'vue';
import ApartmentIcon from './ApartmentIcon.vue';
import { apartmentTitle, priceText, numberText, mediaUrl } from '../api/catalog.js';
const props = defineProps({ state: Object, hasSession: Boolean });
const emit = defineEmits(['close','favorite','tour','windowView']);
const root = ref(null), mediaIndex = ref(0), imageFailed = ref(false);
const item = computed(() => props.state.selected);
const media = computed(() => {
  const apartment = item.value?.apartment;
  const result = [{ key: 'plan', label: 'Планировка', url: mediaUrl(apartment?.planImage) }];
  if (mediaUrl(apartment?.planImageUnfurnished)) result.push({ key: 'unfurnished', label: 'Без мебели', url: mediaUrl(apartment.planImageUnfurnished) });
  const floors = Array.isArray(apartment?.floorPlanImages) ? apartment.floorPlanImages : [];
  floors.forEach((url, index) => { if (mediaUrl(url)) result.push({ key: `floor-${index}`, label: floors.length > 1 ? `План этажа ${index + 1}` : 'План этажа', url: mediaUrl(url) }); });
  if (mediaUrl(item.value?.image)) result.push({ key: 'house', label: 'Дом', url: mediaUrl(item.value.image) });
  const gallery = Array.isArray(item.value?.gallery) ? item.value.gallery : [];
  gallery.forEach((url, index) => { if (mediaUrl(url) && !result.some(entry => entry.url === mediaUrl(url))) result.push({ key: `gallery-${index}`, label: `Фото ${index + 1}`, url: mediaUrl(url) }); });
  return result;
});
const currentMedia = computed(() => media.value[mediaIndex.value] || media.value[0]);
function selectMedia(index) { mediaIndex.value = index; }
const rows = computed(() => item.value ? [
  ['Секция', item.value.section?.name], ['Этаж', `${item.value.floor ?? '—'}/${item.value.apartment?.totalFloors ?? '—'}`],
  ['Срок сдачи',item.value.completion?.label], ['Срок передачи',item.value.apartment?.handover?.label], ['Квартира',item.value.number ? `№ ${item.value.number}` : null],
  ['Жилая площадь',item.value.apartment?.livingArea != null ? `${numberText(item.value.apartment.livingArea)} м²` : null], ['Общая площадь', `${numberText(item.value.area)} м²`],
  ['Отделка',item.value.apartment?.finish], ['Жилой квартал',item.value.residentialComplex?.name || 'Идель. Квартал на Сенной'], ['Акция',item.value.apartment?.promotion],
] : []);
let previousFocus;
function keydown(event) {
  if (event.key === 'Escape') { event.preventDefault(); emit('close'); }
  if ((event.key === 'ArrowLeft' || event.key === 'ArrowRight') && media.value.length > 1) {
    event.preventDefault();
    mediaIndex.value = (mediaIndex.value + (event.key === 'ArrowRight' ? 1 : -1) + media.value.length) % media.value.length;
  }
  if (event.key === 'Tab') {
    const elements = [...root.value.querySelectorAll('button:not(:disabled), [tabindex="0"]')];
    const first = elements[0], last = elements[elements.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }
}
watch(() => props.state.selectedId, () => { mediaIndex.value = 0; });
watch(() => currentMedia.value?.url, () => { imageFailed.value = false; });
onMounted(async () => { previousFocus = document.activeElement; await nextTick(); root.value.querySelector('button').focus(); });
onUnmounted(() => { if (previousFocus?.isConnected) previousFocus.focus(); });
</script>
<template>
  <div ref="root" class="apartment-details" role="dialog" aria-modal="true" aria-label="Подробная карточка квартиры" @keydown="keydown">
    <button class="apt-details-close" @click="emit('close')"><ApartmentIcon name="close" />Закрыть</button>
    <div class="apt-details-body glass">
      <section class="apt-details-info">
        <p v-if="state.selectionLoading" role="status">Обновление данных…</p><p v-if="state.selectionError" class="apt-error" role="alert">{{ state.selectionError }}</p>
        <template v-if="item"><div class="apt-detail-tags"><span v-for="feature in item.features" :key="feature.id">{{ feature.name }}</span></div>
          <h1>{{ apartmentTitle(item) }}</h1><p class="apt-details-price">{{ priceText(item.price) }}</p>
          <p v-if="item.apartment?.mortgageFrom != null" class="apt-muted">В ипотеку — от {{ numberText(item.apartment.mortgageFrom) }} ₽/мес.</p>
          <dl><div v-for="[label,value] in rows" :key="label"><dt>{{ label }}</dt><dd>{{ value ?? 'Уточняется' }}</dd></div></dl>
          <div class="apt-details-actions"><div><button @click="emit('tour')"><ApartmentIcon name="tour" />3D-тур</button><button @click="emit('windowView')"><ApartmentIcon name="window" />Вид из окна</button></div><button :disabled="state.favoriteBusy" :aria-pressed="state.favorites.includes(item.id)" @click="emit('favorite')"><ApartmentIcon name="favorite" />{{ state.favorites.includes(item.id) ? 'Удалить из избранного' : 'Добавить в избранное' }}</button><p v-if="state.favoriteError" role="alert">{{ state.favoriteError }}</p></div>
        </template>
      </section>
      <section class="apt-details-plan apt-details-media" aria-label="Изображения квартиры">
        <img v-if="currentMedia?.url && !imageFailed" :key="currentMedia.url" class="apt-details-plan-image" :src="currentMedia.url" :alt="currentMedia.label" @error="imageFailed = true">
        <p v-else role="status">{{ imageFailed ? 'Не удалось загрузить изображение' : 'Планировка пока недоступна' }}</p>
        <div class="apt-media-tabs" role="group" aria-label="Выбор изображения">
          <button v-for="(entry, index) in media" :key="entry.key" :aria-pressed="mediaIndex === index" @click="selectMedia(index)">{{ entry.label }}</button>
        </div>
      </section>
    </div>
  </div>
</template>
