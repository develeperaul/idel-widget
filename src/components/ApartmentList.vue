<script setup>
import { computed, ref, watch } from 'vue';
import ApartmentIcon from './ApartmentIcon.vue';
import ApartmentListCard from './ApartmentListCard.vue';

const props = defineProps({ state: Object, hasSession: Boolean });
const emit = defineEmits(['close', 'select', 'details', 'favorite', 'tour', 'windowView']);
const page = ref(1);
const pageSize = 10;
const pageCount = computed(() => Math.max(1, Math.ceil(props.state.items.length / pageSize)));
const cards = computed(() => props.state.items.slice((page.value - 1) * pageSize, page.value * pageSize));
const pageNumbers = computed(() => {
  const start = Math.max(1, Math.min(page.value - 3, pageCount.value - 6));
  return Array.from({ length: Math.min(7, pageCount.value) }, (_, index) => start + index);
});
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
          <span aria-current="page">Квартиры</span><span class="apt-list-tab-disabled" title="Каталог машиномест пока не подключён">Машино-места</span><span class="apt-list-tab-disabled" title="Каталог кладовых пока не подключён">Кладовые</span>
        </nav>
        <p class="apt-list-count" role="status">{{ state.loading ? 'Загрузка квартир…' : `Найдено ${state.items.length} квартир` }}</p>
      </div>
      <button class="apt-list-close" aria-label="Закрыть список квартир" @click="emit('close')"><ApartmentIcon name="close" /></button>
    </header>

    <p v-if="state.error" class="apt-error" role="alert">{{ state.error }}</p>
    <div v-if="!state.loading && !cards.length" class="apt-list-empty">По выбранным параметрам квартир нет.</div>
    <div v-else class="apt-list-grid">
      <ApartmentListCard v-for="item in cards" :key="item.id" :item="item" :state="state"
        @select="emit('select', $event)" @details="emit('details', $event)" @favorite="emit('favorite', $event)"
        @tour="emit('tour', $event)" @window-view="emit('windowView', $event)" />
    </div>

    <nav v-if="!state.loading && state.items.length" class="apt-list-pages" aria-label="Страницы квартир">
      <button aria-label="Первая страница" :disabled="page === 1" @click="goToPage(1)">⇤</button>
      <button aria-label="Предыдущая страница" :disabled="page === 1" @click="goToPage(page - 1)"><ApartmentIcon name="left" /></button>
      <button v-for="number in pageNumbers" :key="number" :aria-label="`Страница ${number}`" :aria-current="page === number ? 'page' : undefined" @click="goToPage(number)">{{ number }}</button>
      <button aria-label="Следующая страница" :disabled="page === pageCount" @click="goToPage(page + 1)"><ApartmentIcon name="right" /></button>
      <button aria-label="Последняя страница" :disabled="page === pageCount" @click="goToPage(pageCount)">⇥</button>
    </nav>
  </section>
</template>
