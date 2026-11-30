<script setup>
defineProps({ label: { type: String, default: 'Закрыть' }, size: { type: String, default: 'default' }, text: { type: String, default: '' } });
const emit = defineEmits(['click']);
</script>

<template>
  <button type="button" class="idel-close-button" :class="[`idel-close-button--${size}`, { 'idel-close-button--text': text }]" :aria-label="label" :title="label" @click="emit('click', $event)">
    <span class="idel-close-icon" aria-hidden="true"><img src="assets/saved-close.svg" alt=""></span><span v-if="text">{{ text }}</span>
  </button>
</template>

<style scoped>
.idel-close-button{display:inline-flex;align-items:center;justify-content:center;flex:none;width:48px;height:48px;padding:0;border:1px solid rgba(5,6,6,.24);border-radius:6px;background:#fff;color:#050606;cursor:pointer}
.idel-close-button--compact{width:32px;height:32px}
.idel-close-button--small{width:24px;height:24px}
.idel-close-button--text{width:auto;min-width:48px;padding:0 20px;gap:12px;font:600 14px/1.2 Nunito,Arial,sans-serif}
.idel-close-icon{display:block;width:16px;height:16px;flex:none;overflow:visible}
.idel-close-icon img{display:block;width:32px;height:32px;max-width:none;margin:0;transform:scale(.5);transform-origin:top left}
.idel-close-button--small .idel-close-icon{transform:scale(.75)}
</style>
