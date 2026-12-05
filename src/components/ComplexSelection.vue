<script setup>
import ComplexCard from './ComplexCard.vue';
import CloseButton from './CloseButton.vue';
defineProps({ complexes: { type: Array, required: true }, selectedId: { type: String, default: '' }, loading: Boolean, error: { type: String, default: '' } });
defineEmits(['select', 'close', 'retry']);
</script>
<template>
  <section class="complex-selection" aria-labelledby="complex-selection-title">
    <CloseButton v-if="selectedId" class="complex-selection-close" label="Закрыть выбор ЖК" text="Закрыть" @click="$emit('close')" />
    <div class="complex-selection-inner">
      <h1 id="complex-selection-title">Выберите ЖК, чтобы начать презентацию</h1>
      <p v-if="loading" class="complex-selection-status" role="status">Загрузка жилых комплексов…</p>
      <div v-else-if="error" class="complex-selection-status" role="alert"><p>{{ error }}</p><button type="button" @click="$emit('retry')">Повторить</button></div>
      <p v-else-if="!complexes.length" class="complex-selection-status" role="status">Нет доступных жилых комплексов.</p>
      <div v-else class="complex-selection-cards"><ComplexCard v-for="complex in complexes" :key="complex.id" :complex="complex" :selected="selectedId === complex.id" @select="$emit('select', $event)" /></div>
    </div>
  </section>
</template>
<style scoped>
.complex-selection{position:fixed;inset:0;z-index:200;box-sizing:border-box;display:flex;justify-content:center;align-items:center;overflow:auto;padding:40px;background:rgba(5,6,6,.8);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}
.complex-selection-inner{display:flex;flex-direction:column;align-items:center;gap:32px;max-width:100%;margin:auto}
.complex-selection-close{position:absolute;top:40px;left:40px}
.complex-selection h1{margin:0;color:white;text-align:center;font:400 24px/1.2 Unbounded,Arial,sans-serif}
.complex-selection-status{color:#fff;text-align:center;font:400 18px/1.4 Nunito,Arial,sans-serif}.complex-selection-status button{padding:10px 24px;border:0;border-radius:4px;background:#d9ff1a;color:#050606;cursor:pointer}
.complex-selection-cards{display:flex;gap:12px;max-width:100%;overflow:auto;padding-bottom:2px}
@media(max-width:600px){.complex-selection{align-items:flex-start;padding:88px 16px 24px}.complex-selection-close{top:16px;left:16px}.complex-selection-inner{width:100%;gap:24px}.complex-selection h1{font-size:20px}.complex-selection-cards{width:100%;flex-direction:column;align-items:center;overflow:visible}}
</style>
