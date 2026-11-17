<script setup>
import { mediaUrl } from '../api/catalog.js';

const props = defineProps({ chapter: { type: String, required: true }, chapters: { type: Array, default: () => [] } });
const emit = defineEmits(['select-chapter']);
function iconSource(item) {
  const active = item.chapter === props.chapter;
  return mediaUrl(active && item.iconActiveUrl ? item.iconActiveUrl : item.iconUrl);
}
</script>

<template>
  <nav class="location-chapters glass" aria-label="Разделы презентации">
    <span class="location-route" aria-hidden="true"><img src="assets/location/route-line.svg" alt=""></span>
    <button v-for="item in chapters" :key="item.chapter" class="location-chapter" :data-chapter="item.chapter"
      :aria-current="item.chapter === chapter ? 'page' : undefined" :title="item.name"
      @click="emit('select-chapter', item.chapter)">
      <span class="location-chapter-icon"><span class="location-icon"><img v-if="iconSource(item)" :src="iconSource(item)" alt=""></span></span>
      <span>{{ item.name }}</span>
    </button>
  </nav>
</template>
