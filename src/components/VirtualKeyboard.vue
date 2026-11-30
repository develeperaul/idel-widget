<script setup>
import { computed, ref } from 'vue';
import BaseButtonKey from './BaseButtonKey.vue';
const emit = defineEmits(['key']);
const props = defineProps({
  keyboardId: { type: String, default: 'keyboard' },
  assetSet: { type: String, default: '' },
  disabled: { type: Boolean, default: false },
});
const language = ref('en');
const shift = ref(false);
const rows = computed(() => {
  const letters = language.value === 'en'
    ? ['1234567890-+', 'qwertyuiop_@', 'asdfghjkl\\', 'zxcvbnm.,']
    : ['1234567890-+', 'йцукенгшщзхъ', 'фывапролджэ', 'ячсмитьбюё'];
  return letters.map((text, index) => {
    const keys = text.split('');
    if (index === 0) keys.push('backspace');
    if (index === 2) keys.push('shift');
    if (index === 3) keys.unshift('language');
    return keys;
  });
});
function label(key) {
  if (key === 'backspace') return 'Удалить символ';
  if (key === 'shift') return 'Верхний регистр';
  if (key === 'language') return language.value === 'en' ? 'Русская клавиатура' : 'Английская клавиатура';
  return shift.value ? key.toUpperCase() : key;
}
function press(key) {
  if (props.disabled) return;
  if (key === 'language') language.value = language.value === 'en' ? 'ru' : 'en';
  else if (key === 'shift') shift.value = !shift.value;
  else emit('key', key === 'backspace' ? key : label(key));
}
defineExpose({ reset: () => { language.value = 'en'; shift.value = false; } });
</script>
<template>
  <div :id="keyboardId" class="virtual-keyboard" :class="{ 'virtual-keyboard--email': keyboardId === 'share-keyboard', 'virtual-keyboard--session': keyboardId === 'keyboard' }" aria-label="Экранная клавиатура">
    <div v-for="(row, index) in rows" :key="index" class="key-row">
      <BaseButtonKey v-for="key in row" :key="key" class="keyboard-key" :class="{ wide: key.length > 1 }" :aria-label="label(key)" :aria-pressed="key === 'shift' ? shift : undefined" :title="key.length > 1 ? label(key) : undefined" :disabled="disabled" @mousedown.prevent @click="press(key)">
        <template v-if="key === 'backspace' || key === 'shift'"><span v-if="assetSet" class="session-icon" :class="{'session-icon-backspace': key === 'backspace'}"><span class="session-icon-art"><img :src="`assets/session/${assetSet}-${key === 'backspace' ? 'imgBackspace' : 'imgArrowFatUp'}.svg`" alt=""></span></span><img v-else :src="`assets/${key}.svg`" alt=""><span v-if="key === 'shift'" class="shift-label">SHIFT</span></template>
        <template v-else>{{ key === 'language' ? (language === 'en' ? 'RU' : 'EN') : label(key) }}</template>
      </BaseButtonKey>
    </div>
    <div class="key-row"><BaseButtonKey class="keyboard-key space" :disabled="disabled" @mousedown.prevent @click="press(' ')">{{ language === 'en' ? 'SPACE' : 'ПРОБЕЛ' }}</BaseButtonKey></div>
  </div>
</template>

<style>
.virtual-keyboard{display:flex;flex-direction:column;gap:4px;width:100%;align-items:center}
.virtual-keyboard .key-row{display:flex;justify-content:center;gap:4px;width:100%}.virtual-keyboard .key-row img{width:20px;height:20px}
.virtual-keyboard .keyboard-key{width:48px;height:48px;font-size:14px;flex:0 1 48px;min-width:0}
.keyboard-key.wide{width:100px;flex-basis:100px;gap:6px}.keyboard-key.space{width:516px;flex-basis:516px}
.virtual-keyboard--session .keyboard-key{border-width:.5px}
.virtual-keyboard--email .keyboard-key{height:48px;flex:0 1 48px;font-size:14px}.virtual-keyboard--email .keyboard-key.wide{flex-basis:100px}.virtual-keyboard--email .keyboard-key.space{flex-basis:516px}
@media(max-width:850px){:where(html:not([data-idel-layout=uniform])) .virtual-keyboard .key-row{gap:3px}:where(html:not([data-idel-layout=uniform])) .virtual-keyboard .keyboard-key{height:44px;font-size:12px}:where(html:not([data-idel-layout=uniform])) .virtual-keyboard .keyboard-key.wide{gap:2px}:where(html:not([data-idel-layout=uniform])) .virtual-keyboard .key-row img{width:16px;height:16px}}
@media(max-width:450px){:where(html:not([data-idel-layout=uniform])) .virtual-keyboard .keyboard-key{font-size:11px}:where(html:not([data-idel-layout=uniform])) .virtual-keyboard .keyboard-key.wide{flex-basis:64px}:where(html:not([data-idel-layout=uniform])) .virtual-keyboard .keyboard-key.wide .shift-label{display:none}}
@media(max-width:600px){:where(html:not([data-idel-layout=uniform])) .virtual-keyboard--email .keyboard-key{height:32px;font-size:10px}:where(html:not([data-idel-layout=uniform])) .virtual-keyboard--email .keyboard-key.wide{flex-basis:60px}}
.virtual-keyboard .key-row .session-icon-art img{width:revert;height:revert}
</style>
