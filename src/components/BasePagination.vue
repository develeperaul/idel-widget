<script setup>
import { computed } from 'vue';
const props = defineProps({ page: { type: Number, required: true }, pageCount: { type: Number, required: true } });
const emit = defineEmits(['change']);
const pages = computed(() => {
  const start = Math.max(1, Math.min(props.page - 3, props.pageCount - 6));
  return Array.from({ length: Math.min(7, props.pageCount) }, (_, index) => start + index);
});
</script>

<template>
  <nav class="base-pagination" aria-label="Страницы результатов">
    <div class="base-pagination-group">
      <button type="button" aria-label="Первая страница" :disabled="page <= 1" @click="emit('change', 1)"><span class="base-pagination-icon"><img src="assets/apartments/pagination-first.svg" alt=""></span></button>
      <button type="button" aria-label="Предыдущая страница" :disabled="page <= 1" @click="emit('change', page - 1)"><span class="base-pagination-icon"><img src="assets/apartments/pagination-prev.svg" alt=""></span></button>
    </div>
    <div class="base-pagination-group base-pagination-numbers">
      <button v-for="number in pages" :key="number" type="button" :aria-label="`Страница ${number}`" :aria-current="page === number ? 'page' : undefined" @click="emit('change', number)"><span class="base-pagination-number">{{ number }}</span></button>
    </div>
    <div class="base-pagination-group">
      <button type="button" aria-label="Следующая страница" :disabled="page >= pageCount" @click="emit('change', page + 1)"><span class="base-pagination-icon"><img src="assets/apartments/pagination-next.svg" alt=""></span></button>
      <button type="button" aria-label="Последняя страница" :disabled="page >= pageCount" @click="emit('change', pageCount)"><span class="base-pagination-icon"><img src="assets/apartments/pagination-last.svg" alt=""></span></button>
    </div>
  </nav>
</template>

<style scoped>
.base-pagination{display:flex;align-items:center;justify-content:center;gap:24px;flex:none;min-width:0}
.base-pagination-group{display:flex;align-items:center;gap:5px}
.base-pagination button{display:grid;place-items:center;box-sizing:border-box;width:36px;height:36px;flex:none;padding:0;border:1px solid var(--border);border-radius:4px;background:#fff;font:600 10px/1 Nunito,Arial,sans-serif}
.base-pagination-numbers button{border-radius:6px}
.base-pagination button[aria-current=page]{background:var(--primary)}
.base-pagination button:disabled{opacity:.5;cursor:default}
.base-pagination-icon{display:block;width:12px;height:12px;flex:none}
.base-pagination-number{display:block;line-height:1;text-align:center}
.base-pagination-icon img{display:block;width:24px;height:24px;max-width:none;transform:scale(.5);transform-origin:top left}
@media(max-width:600px){.base-pagination{gap:5px}.base-pagination-group{gap:2px}.base-pagination button{width:26px;height:30px}}
</style>
