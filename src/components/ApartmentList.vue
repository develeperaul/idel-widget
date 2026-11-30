<script setup>
import CloseButton from './CloseButton.vue';
import { computed, ref, watch } from 'vue';
import BasePagination from './BasePagination.vue';
import ApartmentListCard from './ApartmentListCard.vue';
import SavedPropertyCard from './SavedPropertyCard.vue';

const props = defineProps({ state: Object, hasSession: Boolean });
const emit = defineEmits(['close', 'select', 'details', 'favorite', 'tour', 'windowView', 'propertyType']);
const page = ref(1);
const lastResults = ref({ type: null, items: [] });
watch(() => [props.state.loading, props.state.items, props.state.propertyType], () => {
  if (!props.state.loading && !props.state.error) lastResults.value = { type: props.state.propertyType, items: props.state.items.slice() };
}, { immediate: true });
const displayedItems = computed(() => props.state.loading && lastResults.value.type === props.state.propertyType ? lastResults.value.items : props.state.items);
const countLabel = computed(() => {
  const count = props.state.items.length;
  const forms = props.state.propertyType === 'parking' ? ['машино-место', 'машино-места', 'машино-мест'] : ['кладовая', 'кладовые', 'кладовых'];
  const last = count % 10, lastTwo = count % 100;
  return `Найдено ${count} ${forms[lastTwo >= 11 && lastTwo <= 14 ? 2 : last === 1 ? 0 : last >= 2 && last <= 4 ? 1 : 2]}`;
});
const pageSize = computed(() => props.state.propertyType === 'apartment' ? 10 : 15);
const pageCount = computed(() => Math.max(1, Math.ceil(displayedItems.value.length / pageSize.value)));
const cards = computed(() => displayedItems.value.slice((page.value - 1) * pageSize.value, page.value * pageSize.value));
watch(() => [props.state.revision, props.state.mode], () => { page.value = 1; });
function goToPage(next) {
  page.value = Math.max(1, Math.min(pageCount.value, next));
}
</script>

<template>
  <section class="apt-list glass" aria-label="Список квартир">
    <header class="apt-list-header">
      <div>
        <nav class="apt-list-tabs" aria-label="Тип недвижимости">
          <button v-for="[type, label] in [['apartment', 'Квартиры'], ['parking', 'Машино-места'], ['storage', 'Кладовые']]" :key="type" type="button" :aria-current="state.propertyType === type ? 'page' : undefined" :aria-pressed="state.propertyType === type" @click="emit('propertyType', type)">{{ label }}</button>
        </nav>
        <p class="apt-list-count" role="status">{{ state.loading ? 'Загрузка объектов…' : state.propertyType === 'apartment' ? `Найдено: ${state.items.length}` : countLabel }}</p>
      </div>
      <CloseButton class="apt-list-close" label="Закрыть список квартир" @click="emit('close')" />
    </header>

    <p v-if="state.error" class="apt-error" role="alert">{{ state.error }}</p>
    <div class="apt-list-content" :aria-busy="state.loading">
      <div class="apt-list-results" :inert="state.loading || undefined">
        <div v-if="!state.loading && !state.error && !cards.length" class="apt-list-empty">По выбранным параметрам объектов нет.</div>
        <div v-else class="apt-list-grid" :class="{ 'apt-list-grid-properties': state.propertyType !== 'apartment' }">
          <template v-for="item in cards" :key="`${item.type}-${item.id}`">
            <ApartmentListCard v-if="item.type === 'apartment'" :item="item" :state="state" @select="emit('select', $event)" @details="emit('details', $event)" @favorite="emit('favorite', item)" @tour="emit('tour', $event)" @window-view="emit('windowView', $event)" />
            <SavedPropertyCard v-else :item="item" :busy="state.favoriteBusy" :saved="state.favoriteItems.some(saved => saved.type === item.type && saved.id === item.id)" @favorite="emit('favorite', item)" />
          </template>
        </div>
        <BasePagination v-if="displayedItems.length" :page="page" :page-count="pageCount" @change="goToPage" />
      </div>
      <div v-if="state.loading" class="apt-list-loading" role="status" aria-label="Загрузка объектов"><span class="apt-list-loading-icon"><img src="assets/apartments/loading.svg" alt=""></span></div>
    </div>
  </section>
</template>
