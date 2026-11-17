<script setup>
import { computed, ref, watch } from 'vue';

const props = defineProps({
  title: { type: String, required: true },
  items: { type: Array, default: () => [] },
  selected: { type: [String, Number], default: null },
  optionsClass: { type: String, default: '' },
});
const emit = defineEmits(['select', 'close']);
const options = ref(null);
const selectedIndex = computed(() => props.items.findIndex(item => item.value === props.selected));

function adjacentOption(direction) {
  for (let index = selectedIndex.value + direction; index >= 0 && index < props.items.length; index += direction) {
    const item = props.items[index];
    if (!item.disabled) return item;
  }
}

const previous = computed(() => adjacentOption(-1));
const next = computed(() => adjacentOption(1));

watch([options, selectedIndex], ([list, index]) => {
  const active = list?.children[index];
  if (!active || list.scrollHeight <= list.clientHeight) return;

  const padding = parseFloat(getComputedStyle(list).paddingTop);
  const top = active.offsetTop - padding;
  const bottom = active.offsetTop + active.offsetHeight + padding;
  list.scrollTop = Math.min(top, Math.max(list.scrollTop, bottom - list.clientHeight));
}, { flush: 'post' });
</script>

<template>
  <nav class="vertical-selector" :aria-label="`Выбор: ${title}`">
    <div class="vertical-selector-main glass">
      <div class="vertical-selector-heading">{{ title }}</div>
      <button type="button" class="vertical-selector-arrow" :aria-label="`${title}: выше`" :disabled="!previous" @click="emit('select', previous.value)"><img src="assets/apartments/floor-up.svg" alt=""></button>
      <div ref="options" class="vertical-selector-options" :class="optionsClass">
        <button v-for="item in items" :key="item.value" type="button" class="vertical-selector-option" :aria-label="`${title} ${item.label}${item.count == null ? '' : `, количество ${item.count}`}`" :aria-pressed="selected === item.value" :disabled="item.disabled" @click="emit('select', item.value)">
          <span>{{ item.label }}</span><small v-if="item.count != null">{{ item.count }}</small>
        </button>
      </div>
      <button type="button" class="vertical-selector-arrow" :aria-label="`${title}: ниже`" :disabled="!next" @click="emit('select', next.value)"><img src="assets/apartments/floor-down.svg" alt=""></button>
    </div>
    <div class="vertical-selector-collapse glass">
      <button type="button" :aria-label="`Закрыть: ${title}`" @click="emit('close')"><img src="assets/apartments/caret-left.svg" alt=""></button>
    </div>
  </nav>
</template>
