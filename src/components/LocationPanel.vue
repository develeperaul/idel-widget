<script setup>
import PresentationNavigation from './PresentationNavigation.vue';
import { mediaUrl } from '../api/catalog.js';
import { useHorizontalScroll } from '../composables/useHorizontalScroll.js';

const props = defineProps({ categories: { type: Array, default: () => [] }, selectedCategories: { type: Array, default: () => [] }, chapters: { type: Array, default: () => [] }, chapter: { type: String, required: true }, preview: Boolean });
const emit = defineEmits(['toggle-category', 'select-chapter']);
const { scrollEvents, captureClick } = useHorizontalScroll();
function categoryIcon(category) {
  return mediaUrl(!props.selectedCategories.includes(category.id) && category.iconActiveUrl ? category.iconActiveUrl : category.iconUrl);
}
function categoryStyle(category) {
  if (!props.selectedCategories.includes(category.id) || !/^#[\da-f]{6}$/i.test(category.iconBg ?? '')) return undefined;
  return { backgroundColor: category.iconBg, color: 'white' };
}
</script>

<template>
  <section class="location-view" aria-label="Локация и инфраструктура">
    <div v-if="preview" class="location-preview">
      <img class="location-background" src="assets/location/location-background.png" alt="Панорама района квартала на Сенной">
    </div>
    <div class="location-controls">
      <div v-if="categories.length" class="location-categories" role="group" aria-label="Категории раздела"
        @wheel="scrollEvents.wheel" @pointerdown="scrollEvents.pointerdown" @pointermove="scrollEvents.pointermove"
        @pointerup="scrollEvents.pointerup" @pointercancel="scrollEvents.pointercancel"
        @lostpointercapture="scrollEvents.lostpointercapture" @click.capture="captureClick">
        <button v-for="category in categories" :key="category.id" class="location-category" :data-category="category.id"
          :style="categoryStyle(category)" :aria-pressed="selectedCategories.includes(category.id)"
          @click="emit('toggle-category', category.id)">
          <span class="location-icon location-icon--category"><img v-if="categoryIcon(category)" :src="categoryIcon(category)" alt="" draggable="false"></span>
          {{ category.name }}
        </button>
      </div>
      <PresentationNavigation :chapter="chapter" :chapters="chapters" @select-chapter="emit('select-chapter', $event)" />
    </div>
  </section>
</template>
