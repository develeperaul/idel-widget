<script setup>
import { ref, watch } from 'vue';
const props = defineProps({ src: { type: String, required: true }, alt: { type: String, default: '' }, lazy: Boolean });
const status = ref('loading');
watch(() => props.src, () => { status.value = 'loading'; });
</script>

<template>
  <span class="gallery-image" :aria-busy="status === 'loading'">
    <img :src="src" :alt="alt" :loading="lazy ? 'lazy' : undefined" @load="status = 'ready'" @error="status = 'error'">
    <span v-if="status === 'loading'" class="gallery-image-overlay" role="status" aria-label="Загрузка изображения"><span class="apt-list-loading-icon gallery-loading-spinner" aria-hidden="true"></span></span>
    <span v-else-if="status === 'error'" class="gallery-image-overlay gallery-image-error" role="status">Не удалось загрузить изображение</span>
  </span>
</template>
