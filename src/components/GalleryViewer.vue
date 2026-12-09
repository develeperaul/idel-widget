<script setup>
import CloseButton from './CloseButton.vue';
import GalleryImage from './GalleryImage.vue';
import { ref, onMounted, onUnmounted } from 'vue';
import { Swiper, SwiperSlide } from 'swiper/vue';
import { Thumbs } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/thumbs';
const props = defineProps({ items: { type: Array, required: true }, initialIndex: { type: Number, default: 0 } });
const emit = defineEmits(['close']);
const active = ref(props.initialIndex), main = ref(null), thumbs = ref(null);
function key(event) {
  if (event.key === 'Escape') emit('close');
  if (event.key === 'ArrowLeft') main.value?.slidePrev();
  if (event.key === 'ArrowRight') main.value?.slideNext();
}
onMounted(() => document.addEventListener('keydown', key));
onUnmounted(() => document.removeEventListener('keydown', key));
</script>
<template>
  <div class="gallery-viewer" role="dialog" aria-modal="true" aria-label="Просмотр галереи">
    <CloseButton class="gallery-viewer-close" text="Закрыть" @click="emit('close')" />
    <div class="gallery-viewer-stage">
      <button class="gallery-arrow" aria-label="Предыдущее изображение" @click="main?.slidePrev()"><img src="assets/gallery-arrow-left.svg" alt=""></button>
      <div class="gallery-viewer-content">
        <div class="gallery-counter">{{ active + 1 }} из {{ items.length }}</div>
        <Swiper class="gallery-main-swiper" :modules="[Thumbs]" :thumbs="{ swiper: thumbs && !thumbs.destroyed ? thumbs : null }" :initial-slide="initialIndex" @swiper="main = $event" @slide-change="active = $event.activeIndex">
          <SwiperSlide v-for="item in items" :key="item.id"><GalleryImage :src="item.detailImage || item.image" :alt="item.title" /></SwiperSlide>
        </Swiper>
        <Swiper class="gallery-viewer-thumbs" :modules="[Thumbs]" :slides-per-view="'auto'" :space-between="4" watch-slides-progress @swiper="thumbs = $event">
          <SwiperSlide v-for="(item, index) in items" :key="item.id"><button :aria-pressed="active === index" :aria-label="`Изображение ${index + 1}`" @click="main?.slideTo(index)"><GalleryImage :src="item.image" /></button></SwiperSlide>
        </Swiper>
      </div>
      <button class="gallery-arrow" aria-label="Следующее изображение" @click="main?.slideNext()"><img src="assets/gallery-arrow-right.svg" alt=""></button>
    </div>
  </div>
</template>
