<script setup>
import CloseButton from './CloseButton.vue';
import { computed } from 'vue';
const props = defineProps({ channel: { type: String, required: true }, qrUrl: { type: String, default: null } });
const emit = defineEmits(['close', 'switch']);
const isTelegram = computed(() => props.channel === 'telegram');
const steps = computed(() => [
  ['Отсканируйте', 'QR-код'],
  ['Откройте', isTelegram.value ? 'Telegram-бот' : 'бота MAX'],
  ['Нажмите', '«Старт»'],
  ...(isTelegram.value ? [['Нажмите', '«Поделиться контактом».']] : []),
]);
</script>

<template>
  <div class="saved-backdrop" @click.self="emit('close')">
    <section class="share-qr-dialog glass" role="dialog" aria-modal="true" :aria-label="isTelegram ? 'Отправка через Telegram' : 'Отправка через МАКС'">
      <CloseButton class="share-qr-close" @click="emit('close')" />
      <h2>Отправка<br>через {{ isTelegram ? 'Telegram' : 'МАКС' }}</h2>
      <ol class="share-qr-steps">
        <li v-for="(step, index) in steps" :key="index">
          <b>{{ index + 1 }}</b><span>{{ step[0] }}<br>{{ step[1] }}</span>
          <span v-if="index < steps.length - 1" class="share-qr-arrow" aria-hidden="true"><img src="assets/share/arrow-right.svg" alt=""></span>
        </li>
      </ol>
      <img v-if="qrUrl" class="share-qr-image" :src="qrUrl" :alt="`QR-код ${isTelegram ? 'Telegram' : 'MAX'}`"><p v-else role="status">QR-код для выбранного ЖК пока недоступен.</p>
      <div class="share-qr-alternatives">
        <p>Есть проблемы с отправкой через QR-код?<br>Воспользуйтесь отправкой через E-mail или {{ isTelegram ? 'МАКС' : 'Telegram' }}</p>
        <div><button @click="emit('switch', 'email')">Отправить по E-mail</button><button @click="emit('switch', isTelegram ? 'max' : 'telegram')">Отправить через {{ isTelegram ? 'МАКС' : 'Telegram' }}</button></div>
      </div>
      <p class="share-qr-status" role="status">Передача сохранённых материалов через бота пока не подключена.</p>
    </section>
  </div>
</template>
