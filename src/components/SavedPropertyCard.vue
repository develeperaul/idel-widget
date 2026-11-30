<script setup>
import { numberText, priceText } from '../api/catalog.js';
defineProps({ item: { type: Object, required: true }, busy: Boolean, saved: { type: Boolean, default: true } });
const emit = defineEmits(['favorite']);
</script>

<template>
  <article class="property-card saved-card">
    <div class="property-card-content">
      <div class="property-card-heading">
        <h3 class="saved-card-title">{{ item.type === 'storage' ? 'Кладовая' : 'Машино-место' }}<template v-if="item.area != null">, {{ numberText(item.area) }} м²</template></h3>
        <p class="property-card-price">{{ priceText(item.price) }}</p>
      </div>
      <dl class="property-card-details">
        <div><dt>ЖК</dt><dd>{{ item.residentialComplex?.name || '—' }}</dd></div>
        <div><dt>Секция</dt><dd>{{ item.section?.name || item.parking?.sourceSection || '—' }}</dd></div>
        <div><dt>Этаж</dt><dd>{{ item.floor ?? item.parking?.level ?? '—' }}</dd></div>
        <div><dt>Номер</dt><dd>{{ item.number != null ? `№${item.number}` : '—' }}</dd></div>
        <div v-if="item.type === 'parking'"><dt>Размер</dt><dd><span v-if="item.parking?.size" class="apt-room-dot" aria-hidden="true"></span>{{ item.parking?.size || '—' }}</dd></div>
        <div><dt>Срок сдачи</dt><dd>{{ item.completion?.label || '—' }}</dd></div>
      </dl>
    </div>
    <button type="button" class="property-card-favorite" :aria-pressed="saved" :disabled="busy" @click="emit('favorite')"><span class="property-card-heart" aria-hidden="true"><img src="assets/apartments/property-heart.svg" alt=""></span>{{ saved ? 'В избранном' : 'Добавить в избранное' }}</button>
  </article>
</template>

<style scoped>
.property-card{min-width:0;min-height:230px;height:100%;padding:16px;display:flex;flex-direction:column;gap:16px;background:#fff;border-radius:8px;box-shadow:0 1px 4px rgba(12,12,13,.12)}
.property-card-content{display:flex;flex-direction:column;gap:16px;flex:1;min-width:0}
.property-card-heading{display:flex;flex-direction:column;gap:8px;min-width:0}
.property-card-heading h3,.property-card-price{font:400 12px/1.1 Unbounded,Arial,sans-serif;margin:0;overflow-wrap:anywhere}
.property-card-details{display:flex;flex-direction:column;gap:12px;margin:0;font:500 8px/1.1 Nunito,Arial,sans-serif}
.property-card-details div{display:flex;justify-content:space-between;gap:8px}
.property-card-details dt{color:rgba(5,6,6,.56)}
.property-card-details dd{margin:0;text-align:right;display:flex;align-items:center;justify-content:flex-end;gap:4px;min-width:0;overflow-wrap:anywhere}
.property-card-favorite{width:100%;min-height:32px;flex:none;display:flex;align-items:center;justify-content:center;gap:6px;background:#fff;border:1px solid var(--border);border-radius:4px;font:600 10px/1.2 Nunito,Arial,sans-serif}
.property-card-favorite[aria-pressed=true]{background:var(--primary)}
.property-card-heart{width:12px;height:12px;flex:none}.property-card-heart img{display:block;max-width:none;transform:scale(.5);transform-origin:top left}
</style>
