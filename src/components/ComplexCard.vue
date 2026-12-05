<script setup>
import { ref, computed } from 'vue';
const props = defineProps({ complex: { type: Object, required: true }, selected: { type: Boolean, default: false } });
defineEmits(['select']);
const active = ref(0);
const images = computed(() => Array.isArray(props.complex.images) ? props.complex.images.filter(Boolean) : []);
</script>
<template>
  <article class="complex-card">
    <header class="complex-card-header">
      <img v-if="complex.logo" class="complex-card-logo" :src="complex.logo" :alt="`Логотип ${complex.name}`">
      <div v-else class="complex-logo-placeholder"><span class="complex-logo-square"><img src="assets/complexes/logo-placeholder.svg" alt=""></span><span>Логотип</span></div>
      <h2>{{ complex.name }}</h2>
    </header>
    <div class="complex-card-content">
      <div class="complex-card-image">
        <img v-if="images.length" :src="images[active]" :alt="complex.name">
        <div v-if="images.length" class="complex-card-dots" aria-label="Изображения ЖК">
          <button v-for="(_, index) in images" :key="index" type="button" :aria-label="`Изображение ${index + 1}`" :aria-pressed="active === index" @click="active = index"></button>
        </div>
      </div>
      <button class="complex-card-select" type="button" :aria-pressed="selected" :disabled="selected" @click="$emit('select', complex)"><span v-if="selected" class="complex-card-check"><img src="assets/complexes/check.svg" alt=""></span>{{ selected ? 'Выбран' : 'Выбрать ЖК' }}</button>
    </div>
  </article>
</template>
<style scoped>
.complex-card{box-sizing:border-box;width:451px;height:410.5px;flex:none;display:flex;flex-direction:column;gap:32px;padding:32px;border-radius:8px;background:rgba(255,255,255,.9);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}
.complex-card-header{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;flex:none}
.complex-card-logo{display:block;width:auto;max-width:100%;height:20px;object-fit:contain}
.complex-logo-placeholder{height:20px;display:flex;align-items:center;justify-content:center;gap:5px;color:rgba(5,6,6,.56);font:400 15px/1.2 Nunito,Arial,sans-serif}
.complex-logo-square{display:block;width:20px;height:20px;overflow:hidden}.complex-logo-square img{display:block;max-width:none;transform:scale(.5);transform-origin:top left}
.complex-card h2{margin:2px 0 0;font:500 18px/1.2 Unbounded,Arial,sans-serif;text-align:center;color:#050606}
.complex-card-content{display:flex;flex-direction:column;gap:16px;flex:1;min-height:0}
.complex-card-image{position:relative;flex:1;min-height:0;border-radius:4px;background:#ddd;overflow:hidden}
.complex-card-image>img{display:block;width:100%;height:100%;object-fit:cover}
.complex-card-dots{position:absolute;bottom:12px;left:0;right:0;display:flex;justify-content:center;gap:8px}
.complex-card-dots button{box-sizing:border-box;display:block;min-width:8px;width:8px;height:8px;padding:0;border:0;border-radius:50%;background:#fff;cursor:pointer}
.complex-card-dots button[aria-pressed=true]{background:#d9ff1a}
.complex-card-select{box-sizing:border-box;display:flex;align-items:center;justify-content:center;gap:8px;width:100%;height:53px;flex:none;padding:0 15px;border:1px solid rgba(5,6,6,.24);border-radius:4px;background:#d9ff1a;color:#050606;font:600 14px/1.1 Nunito,Arial,sans-serif;cursor:pointer}
.complex-card-select:disabled{background:transparent;color:#050606;opacity:1;cursor:default}
.complex-card-check{display:block;width:18px;height:18px;overflow:hidden}.complex-card-check img{display:block;width:auto;height:auto;max-width:none;transform:scale(.5);transform-origin:top left}
@media(max-width:600px){.complex-card{width:min(451px,100%);height:380px;padding:24px;gap:24px}.complex-card h2{font-size:16px}}
</style>
