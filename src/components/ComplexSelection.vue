<script setup>
import ComplexCard from './ComplexCard.vue';
import CloseButton from './CloseButton.vue';
defineProps({ complexes: { type: Array, required: true }, selectedId: { type: String, default: '' } });
defineEmits(['select', 'close']);
</script>
<template>
  <section class="complex-selection" aria-labelledby="complex-selection-title">
    <CloseButton v-if="selectedId" class="complex-selection-close" label="Закрыть выбор ЖК" text="Закрыть" @click="$emit('close')" />
    <div class="complex-selection-inner">
      <h1 id="complex-selection-title">Выберите ЖК, чтобы начать презентацию</h1>
      <div class="complex-selection-cards"><ComplexCard v-for="complex in complexes" :key="complex.id" :complex="complex" :selected="selectedId === complex.id" @select="$emit('select', $event)" /></div>
    </div>
  </section>
</template>
<style scoped>
.complex-selection{position:fixed;inset:0;z-index:200;box-sizing:border-box;display:flex;justify-content:center;align-items:center;overflow:auto;padding:40px;background:rgba(5,6,6,.8);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}
.complex-selection-inner{display:flex;flex-direction:column;align-items:center;gap:32px;max-width:100%;margin:auto}
.complex-selection-close{position:absolute;top:40px;left:40px}
.complex-selection h1{margin:0;color:white;text-align:center;font:400 24px/1.2 Unbounded,Arial,sans-serif}
.complex-selection-cards{display:flex;gap:12px;max-width:100%;overflow:auto;padding-bottom:2px}
@media(max-width:600px){.complex-selection{align-items:flex-start;padding:88px 16px 24px}.complex-selection-close{top:16px;left:16px}.complex-selection-inner{width:100%;gap:24px}.complex-selection h1{font-size:20px}.complex-selection-cards{width:100%;flex-direction:column;align-items:center;overflow:visible}}
</style>
