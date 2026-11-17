<script setup>
import ApartmentIcon from './ApartmentIcon.vue';
import { apartmentTitle, mediaUrl, numberText, priceText } from '../api/catalog.js';

defineProps({ item: { type: Object, required: true }, state: { type: Object, required: true } });
const emit = defineEmits(['select', 'details', 'favorite', 'tour', 'windowView']);
</script>

<template>
  <article class="apt-list-card" :class="{ 'apt-list-card-selected': state.selectedId === item.id }" :data-apartment-id="item.id" @click="emit('select', { id: item.id })">
    <div class="apt-list-card-header">
      <div class="apt-list-card-heading">
        <h2>{{ item.residentialComplex?.name || '«Идель. Квартал на Сенной»' }}</h2>
        <p>{{ item.section?.name || 'Секция —' }} <span>·</span> Этаж {{ item.floor ?? '—' }} <span>·</span> Кв. №{{ item.number ?? '—' }}</p>
      </div>
      <button class="apt-list-favorite" :disabled="state.favoriteBusy" :aria-label="state.favorites.includes(item.id) ? 'Убрать квартиру из избранного' : 'Добавить квартиру в избранное'" :aria-pressed="state.favorites.includes(item.id)" title="Избранное" @click.stop="emit('favorite', { id: item.id })"><ApartmentIcon name="favorite" /></button>
    </div>
    <div class="apt-list-plan">
      <img v-if="mediaUrl(item.apartment?.planImage)" :src="mediaUrl(item.apartment.planImage)" :alt="`Планировка квартиры №${item.number ?? item.id}`" loading="lazy">
      <span v-else>Планировка пока недоступна</span>
    </div>
    <div class="apt-list-card-body">
      <h3><span :class="`apt-room-dot room-${Math.min(item.apartment?.rooms || 0, 4)}`"></span>{{ apartmentTitle(item) }}</h3>
      <p class="apt-list-price">{{ priceText(item.price) }}</p>
      <p class="apt-list-meta">В ипотеку — <strong>{{ item.apartment?.mortgageFrom != null ? `от ${numberText(item.apartment.mortgageFrom)} ₽/мес.` : 'уточняется' }}</strong></p>
      <p class="apt-list-meta">Срок сдачи — <strong>{{ item.completion?.label || 'уточняется' }}</strong></p>
    </div>
    <div class="apt-list-card-actions">
      <button data-action="ui.apartment.details" @click.stop="emit('details', { id: item.id })">Подробнее</button>
      <button :aria-label="`3D-тур квартиры №${item.number ?? item.id}`" title="3D-тур" @click.stop="emit('tour', { id: item.id })"><ApartmentIcon name="tour" /></button>
      <button :aria-label="`Вид из окна квартиры №${item.number ?? item.id}`" title="Вид из окна" @click.stop="emit('windowView', { id: item.id })"><ApartmentIcon name="window" /></button>
    </div>
  </article>
</template>
