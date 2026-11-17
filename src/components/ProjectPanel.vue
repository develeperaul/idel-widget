<script setup>
import PresentationNavigation from './PresentationNavigation.vue';
import { useHorizontalScroll } from '../composables/useHorizontalScroll.js';

defineProps({ target: { type: String, default: null }, chapter: { type: String, default: '' }, chapterData: Object, chapters: { type: Array, default: () => [] }, preview: Boolean, loading: Boolean, error: String });
const emit = defineEmits(['select-target', 'select-chapter', 'retry']);

const { scrollEvents, captureClick } = useHorizontalScroll();
</script>

<template>
  <section class="location-view project-view" :aria-label="chapterData?.name || 'Раздел'">
    <div v-if="preview" class="location-preview">
        <img class="location-background" src="assets/background.png" :alt="chapterData?.name || ''">
    </div>
    <div class="location-controls project-controls">
      <div :key="chapter" class="project-targets" role="group" :aria-label="`Объекты: ${chapterData?.name || ''}`"
        v-on="scrollEvents" @click.capture="captureClick">
        <span v-if="loading" class="project-data-status" role="status">Загрузка объектов…</span>
        <span v-else-if="error" class="project-data-status" role="alert">Не удалось загрузить объекты. <button type="button" @click="emit('retry')">Повторить</button></span>
        <span v-else-if="!chapterData?.targets?.length" class="project-data-status" role="status">В этом разделе пока нет объектов.</span>
        <button v-for="item in (chapterData?.targets || [])" :key="item.id" class="project-target" :data-chapter-target="item.id"
          :aria-pressed="target === item.id" @click="emit('select-target', item.id)">{{ item.label }}</button>
      </div>
          <PresentationNavigation :chapter="chapter" :chapters="chapters" @select-chapter="emit('select-chapter', $event)" />
    </div>
  </section>
</template>
