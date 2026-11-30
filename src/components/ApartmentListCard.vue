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
        <h2>{{ item.residentialComplex?.name || 'ЖК не указан' }}</h2>
        <p>{{ item.section?.name || 'Секция —' }} <span>·</span> Этаж {{ item.floor ?? '—' }} <span>·</span> Кв. №{{ item.number ?? '—' }}</p>
      </div>
      <button class="apt-list-favorite" :disabled="state.favoriteBusy" :aria-label="state.favorites.includes(item.id) ? 'Убрать квартиру из избранного' : 'Добавить квартиру в избранное'" :aria-pressed="state.favorites.includes(item.id)" title="Избранное" @click.stop="emit('favorite', { id: item.id })"><span class="apt-favorite-icon" aria-hidden="true"><svg width="24" height="24" viewBox="0 0 24 24"><path d="M22.5 8.8125C22.5 15.375 12.7697 20.6869 12.3553 20.9062C12.2461 20.965 12.124 20.9958 12 20.9958C11.876 20.9958 11.7539 20.965 11.6447 20.9062C11.2303 20.6869 1.5 15.375 1.5 8.8125C1.50174 7.27146 2.11468 5.79404 3.20436 4.70436C4.29404 3.61468 5.77146 3.00174 7.3125 3C9.24844 3 10.9434 3.8325 12 5.23969C13.0566 3.8325 14.7516 3 16.6875 3C18.2285 3.00174 19.706 3.61468 20.7956 4.70436C21.8853 5.79404 22.4983 7.27146 22.5 8.8125Z" /></svg></span></button>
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
