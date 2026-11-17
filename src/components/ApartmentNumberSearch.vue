<script setup>
import { nextTick, onMounted, onUnmounted, ref, watch } from 'vue';
import ApartmentIcon from './ApartmentIcon.vue';
import ApartmentListCard from './ApartmentListCard.vue';
import { catalogRequestDirect, emptyApartmentFilters, loadProperties } from '../api/catalog.js';

defineProps({ state: { type: Object, required: true } });
const emit = defineEmits(['close', 'details', 'favorite', 'tour', 'window-view']);
const dialog = ref(null);
const input = ref(null);
const results = ref(null);
const number = ref('');
const items = ref([]);
const loading = ref(false);
const error = ref(false);
const scrollThumb = ref(null);
let request;

function measureScroll() {
  const list = results.value;
  if (!list || list.scrollHeight <= list.clientHeight) {
    scrollThumb.value = null;
    return;
  }
  const ratio = list.clientHeight / list.scrollHeight;
  scrollThumb.value = {
    height: `${ratio * 100}%`,
    top: `${list.scrollTop / list.scrollHeight * 100}%`,
  };
}

watch(results, (list, previous, onCleanup) => {
  measureScroll();
  if (!list) return;
  const observer = new ResizeObserver(measureScroll);
  observer.observe(list);
  onCleanup(() => observer.disconnect());
}, { flush: 'post' });

async function search(value) {
  request?.abort();
  const prefix = value.trim();
  items.value = [];
  error.value = false;
  loading.value = !!prefix;
  if (!prefix) return;

  const controller = new AbortController();
  request = controller;
  try {
    // The deployed catalogue's number filter is exact. Match prefixes against
    // the fresh server response so a partial number can show several matches.
    const available = await loadProperties(emptyApartmentFilters(), controller.signal,
      (path, options) => catalogRequestDirect(path, { ...options, cache: 'no-store' }));
    if (controller.signal.aborted) return;
    items.value = available.filter(item => item.status === 'available' && String(item.number ?? '').startsWith(prefix));
    await nextTick();
    if (!controller.signal.aborted && results.value) results.value.scrollTop = 0;
  } catch {
    if (!controller.signal.aborted) error.value = true;
  } finally {
    if (!controller.signal.aborted) loading.value = false;
  }
}

watch(number, search, { flush: 'sync' });
onMounted(() => {
  dialog.value.showModal();
  input.value.focus();
});
onUnmounted(() => request?.abort());

function keypad(key) {
  const field = input.value;
  let start = field.selectionStart ?? number.value.length;
  const end = field.selectionEnd ?? start;
  if (key === 'backspace' && start === end) start = Math.max(0, start - 1);
  const inserted = key === 'backspace' ? '' : key;
  const value = number.value.slice(0, start) + inserted + number.value.slice(end);
  if (value.length > 64) return;
  number.value = value;
  nextTick(() => {
    field.focus();
    field.setSelectionRange(start + inserted.length, start + inserted.length);
  });
}
</script>

<template>
  <dialog ref="dialog" class="apt-number-dialog" aria-labelledby="apt-number-title" @cancel.prevent="emit('close')" @click.self="emit('close')">
    <section class="apt-number-results glass" aria-label="Результаты поиска">
      <div v-if="items.length" ref="results" class="apt-number-scroll" tabindex="0" aria-label="Список найденных квартир" @scroll.passive="measureScroll">
        <ApartmentListCard v-for="item in items" :key="item.id" :item="item" :state="state"
          @select="emit('details', $event)" @details="emit('details', $event)" @favorite="emit('favorite', item)"
          @tour="emit('tour', $event)" @window-view="emit('window-view', $event)" />
      </div>
      <div v-if="scrollThumb" class="apt-number-scroll-indicator" aria-hidden="true"><span :style="scrollThumb"></span></div>
      <div v-if="!items.length" class="apt-number-status" role="status">
        <template v-if="loading">Загрузка квартир…</template>
        <template v-else-if="error">
          <h3>Не удалось загрузить квартиры</h3>
          <button type="button" @click="search(number)">Повторить</button>
        </template>
        <template v-else>
          <span class="apt-number-status-icon">
            <img v-if="number.trim()" class="apt-number-not-found-icon" src="assets/apartments/not-found.svg" alt="">
            <ApartmentIcon v-else name="search" />
          </span>
          <h3 v-if="!number.trim()">Начните вводить<br>номер квартиры</h3>
          <template v-else>
            <h3>Квартира не найдена</h3>
            <p>Проверьте номер и попробуйте снова</p>
          </template>
        </template>
      </div>
    </section>

    <section class="apt-number-entry glass">
      <button class="apt-number-close" type="button" aria-label="Закрыть поиск" @click="emit('close')"><ApartmentIcon name="close" /></button>
      <h2 id="apt-number-title">Поиск по номеру квартиры</h2>
      <label class="apt-number-field">
        <span aria-hidden="true">№</span>
        <input ref="input" :value="number" aria-label="Номер квартиры" placeholder="12" autocomplete="off"
          inputmode="none" maxlength="64" @input="number = $event.target.value">
      </label>
      <div class="apt-number-keypad" role="group" aria-label="Цифровая клавиатура">
        <button v-for="digit in '1234567890'" :key="digit" type="button" @mousedown.prevent @click="keypad(digit)">{{ digit }}</button>
        <button type="button" aria-label="Удалить символ" @mousedown.prevent @click="keypad('backspace')"><span><img src="assets/backspace.svg" alt=""></span></button>
      </div>
    </section>
  </dialog>
</template>
