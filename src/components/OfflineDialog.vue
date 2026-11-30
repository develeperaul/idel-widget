<script setup>
import CloseButton from './CloseButton.vue';
defineProps({ serverUnavailable: { type: Boolean, default: false } });
const emit = defineEmits(['close']);
</script>

<template>
  <div class="offline-backdrop">
    <section class="offline-dialog" role="dialog" aria-modal="true" aria-labelledby="offline-title" aria-describedby="offline-description">
      <CloseButton class="offline-close" label="Закрыть" @click="emit('close')" />
      <div class="offline-icon" aria-hidden="true"><span><img src="assets/offline-globe.svg" alt=""></span></div>
      <h1 id="offline-title">{{ serverUnavailable ? 'Нет подключения к серверу' : 'Нет подключения к интернету, вход в гостевом режиме' }}</h1>
      <p id="offline-description">До восстановления подключения могут быть недоступны<br class="offline-break"> <strong>презентация комплекса</strong>, <strong>галерея</strong> и <strong>выбор квартир</strong>.</p>
      <button type="button" class="offline-continue" @click="emit('close')">Продолжить</button>
    </section>
  </div>
</template>

<style scoped>
.offline-backdrop{position:fixed;inset:0;z-index:2147483640;display:grid;place-items:center;padding:20px;background:rgba(0,0,0,.72)}
.offline-dialog{position:relative;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;width:min(596px,100%);padding:40px;gap:20px;border-radius:8px;background:rgba(255,255,255,.9);backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);text-align:center}
.offline-close{position:absolute;top:16px;right:16px}
.offline-icon{box-sizing:border-box;display:grid;place-items:center;flex:none;width:50px;height:50px;border:1px solid rgba(5,6,6,.24);border-radius:4px}
.offline-icon span{display:block;width:18px;height:18px}
.offline-icon img{display:block;max-width:none;transform:scale(.5);transform-origin:top left}
.offline-dialog h1{max-width:100%;margin:0;font:400 24px/1.2 Unbounded,Arial,sans-serif;color:#050606}
.offline-dialog p{margin:0;font:500 12px/1.5 Nunito,Arial,sans-serif;color:rgba(5,6,6,.56)}
.offline-dialog p strong{font-weight:700}
.offline-dialog .offline-continue{align-self:stretch;min-height:54px;margin-top:4px;padding:12px 20px;border:1px solid rgba(5,6,6,.24);border-radius:4px;background:#fff;font:600 14px/1.1 Nunito,Arial,sans-serif}
@media(max-width:600px){.offline-dialog{padding:60px 24px 24px;gap:18px}.offline-dialog h1{font-size:20px}.offline-break{display:none}}
</style>
