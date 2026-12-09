<script setup>
import { ref } from 'vue';
defineProps({ logo: { type: String, default: '' }, allowFallback: { type: Boolean, default: true } });
defineEmits(['start']);
const button = ref(null);
defineExpose({ focus: () => button.value.focus() });
</script>
<template>
  <section id="welcome" aria-label="Начало демонстрации" @click="$emit('start')">
    <img v-if="!logo && allowFallback" class="welcome-logo" src="assets/welcome.svg" alt="Идель">
    <div v-else class="welcome-logo welcome-logo-card"><img v-if="logo" :src="logo" alt="Логотип застройщика"></div>
    <button id="start" ref="button" class="primary"><img src="assets/play.svg" alt="">Начать демонстрацию</button>
    <p class="touch-hint"><img src="assets/tap.svg" alt="">Коснитесь экрана для начала</p>
  </section>
</template>
