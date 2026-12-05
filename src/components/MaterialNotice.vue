<script setup>
import { computed } from 'vue';
import { apartmentTitle, mediaUrl, numberText, priceText } from '../api/catalog.js';
const props = defineProps({ kind: { type: String, required: true }, item: { type: Object, required: true } });
defineEmits(['close']);
const isShot = computed(() => props.kind === 'screenshot');
const title = computed(() => props.item.type === 'apartment' ? apartmentTitle(props.item) : `${props.item.type === 'parking' ? 'Машино-место' : 'Кладовая'}, ${numberText(props.item.area)} м²`);
const plan = computed(() => props.item.type === 'apartment' ? mediaUrl(props.item.apartment?.planImage) : null);
</script>
<template>
  <article class="material-notice glass" :data-notice="kind" aria-live="polite">
    <p class="material-notice-heading">{{ isShot ? 'Скриншот сохранён' : kind === 'removed' ? 'Удалено из избранного' : 'Добавлен в избранное' }}</p>
    <img v-if="isShot" class="material-notice-screenshot" :src="item.url" alt="Сохранённый снимок сцены">
    <div v-else class="material-notice-property">
      <div v-if="plan" class="material-notice-plan"><img :src="plan" alt="Планировка"></div>
      <div class="material-notice-details"><p>{{ title }}</p><strong>{{ priceText(item.price) }}</strong></div>
    </div>
    <button type="button" class="material-notice-close" @click="$emit('close')">Закрыть <span><img src="assets/notice-close.svg" alt=""></span></button>
  </article>
</template>
<style scoped>
.material-notice{box-sizing:border-box;width:100%;padding:20px;display:flex;flex-direction:column;gap:12px;flex:none;pointer-events:auto;background:rgba(255,255,255,.9);border-radius:8px;backdrop-filter:blur(8px)}
.material-notice-heading{margin:0;color:rgba(5,6,6,.56);font:500 10px/1.3 Nunito,Arial,sans-serif}
.material-notice-screenshot{display:block;width:100%;height:103px;object-fit:cover}
.material-notice-property{display:flex;align-items:center;gap:12px;min-width:0}
.material-notice-plan{width:42.5px;height:42.5px;background:#f0f0f0;border-radius:4px;padding:4px;flex:none}
.material-notice-plan img{width:100%;height:100%;object-fit:contain}
.material-notice-details{min-width:0;display:flex;flex-direction:column;gap:5px}
.material-notice-details p{margin:0;font:500 12px/1.3 Nunito,Arial,sans-serif;overflow-wrap:anywhere}
.material-notice-details strong{font:400 12px/1.2 Unbounded,Arial,sans-serif;overflow-wrap:anywhere}
.material-notice-close{width:100%;height:30px;flex:none;display:flex;align-items:center;justify-content:center;gap:6px;border:1px solid rgba(5,6,6,.24);border-radius:4px;background:transparent;font:600 10px/1.2 Nunito,Arial,sans-serif;cursor:pointer}
.material-notice-close span{display:block;width:12px;height:12px;flex:none}
.material-notice-close img{display:block;max-width:none;transform:scale(.5);transform-origin:top left}
</style>
