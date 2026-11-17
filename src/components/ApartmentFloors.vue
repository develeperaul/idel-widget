<script setup>
import { computed } from 'vue';
import VerticalSelector from './VerticalSelector.vue';

const props = defineProps({ state: Object });
const emit = defineEmits(['filter', 'floor', 'collapse']);
const sections = computed(() => props.state.metadata?.options?.section || []);
const floors = computed(() => [...new Set(props.state.items
  .filter(item => !props.state.filters.section || item.section?.id === props.state.filters.section)
  .map(item => item.floor).filter(Number.isInteger))].sort((a, b) => b - a));
const current = computed(() => floors.value.includes(props.state.floorView) ? props.state.floorView : floors.value[0]);
const floorItems = floor => props.state.items.filter(item => item.floor === floor && item.section?.id === props.state.filters.section);
const floorOptions = computed(() => floors.value.map(floor => ({ value: floor, label: floor, count: floorItems(floor).length })));
</script>

<template>
  <div v-if="!state.filters.section" class="apt-floor-sections glass" aria-label="Выбор секции для просмотра этажей">
    <p>Выберите секцию, чтобы посмотреть квартиры на этаже</p>
    <div><button v-for="section in sections" :key="section.value" @click="emit('filter', { section: section.value })">{{ section.label }}</button></div>
  </div>
    <VerticalSelector v-else class="apt-floor-nav" title="Этаж" options-class="apt-floor-options" :items="floorOptions" :selected="current" @select="emit('floor', $event)" @close="emit('collapse')" />
</template>
