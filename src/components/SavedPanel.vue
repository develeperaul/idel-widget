<script setup>
import CloseButton from './CloseButton.vue';
import TextField from './TextField.vue';
import { computed, watch, ref, nextTick, onMounted, onUnmounted } from 'vue';
import ApartmentIcon from './ApartmentIcon.vue';
import ApartmentListCard from './ApartmentListCard.vue';
import SavedPropertyCard from './SavedPropertyCard.vue';
import ShareQrDialog from './ShareQrDialog.vue';
import VirtualKeyboard from './VirtualKeyboard.vue';
import { sessionConsentUrl } from '../api/session.js';

const props = defineProps({ state: { type: Object, required: true }, contentComplex: { type: Object, default: null } });
const emit = defineEmits(['loginForShare', 'close', 'favorite', 'removeScreenshot', 'openApartment', 'retryMaterials', 'openApartments']);
const channel = ref('');
const email = ref('');
const emailInput = ref(null);
const emailFocused = ref(false);
let emailHoldTimer = null;
let emailHeld = false;
const consent = ref(false);
const consentUrl = sessionConsentUrl();
const selectedScreenshot = ref(null);
const types = [
  { id: 'apartment', title: 'Квартиры' },
  { id: 'storage', title: 'Кладовые' },
  { id: 'parking', title: 'Машино-места' },
];
const groups = computed(() => types.map(type => ({ ...type, items: props.state.favoriteItems.filter(item => item.type === type.id) })).filter(group => group.items.length));
const shotCount = computed(() => props.state.screenshots.length);
const savedCount = computed(() => props.state.favoriteItems.length);
const emailValid = computed(() => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()));
function screenshotName(shot) {
  const apartment = props.state.favoriteItems.find(item => item.type === 'apartment' && item.id === shot.propertyId);
  return apartment ? `Квартира №${apartment.number ?? apartment.id}` : 'Снимок сцены';
}
const waitingForUpload = computed(() => props.state.guestMaterials && (props.state.capturePending || props.state.screenshots.some(shot => !shot.serverId)));
const shareBusy = computed(() => waitingForUpload.value || props.state.favoriteBusy || !!props.state.screenshotDeleteBusyId);
const pendingChannel = ref('');
watch(() => [props.state.guestMaterials, props.state.materialsStatus], ([guest, status]) => {
  if (!guest && status === 'ready' && pendingChannel.value) {
    const next = pendingChannel.value;
    pendingChannel.value = '';
    openChannel(next);
  }
});
function openChannel(next) {
  if (props.state.guestMaterials) {
    pendingChannel.value = next;
    emit('loginForShare', next);
    return;
  }
  stopEmailHold(); channel.value = next; email.value = ''; consent.value = false; }
function closeDialog() { stopEmailHold(); channel.value = ''; selectedScreenshot.value = null; }
function stopEmailHold() { clearTimeout(emailHoldTimer); emailHoldTimer = null; }
function startEmailHold() { stopEmailHold(); emailHeld = false; emailHoldTimer = setTimeout(() => { emailHeld = true; email.value = ''; nextTick(() => emailInput.value?.focus()); }, 650); }
function deleteEmailCharacter() { stopEmailHold(); if (emailHeld) { emailHeld = false; return; } email.value = Array.from(email.value).slice(0, -1).join(''); nextTick(() => emailInput.value?.focus()); }
function editEmail(key) {
  const field = emailInput.value;
  let start = field?.selectionStart ?? email.value.length;
  let end = field?.selectionEnd ?? start;
  if (key === 'backspace' && start === end) start = Math.max(0, start - 1);
  const inserted = key === 'backspace' ? '' : key;
  email.value = email.value.slice(0, start) + inserted + email.value.slice(end);
  nextTick(() => { field?.focus(); field?.setSelectionRange(start + inserted.length, start + inserted.length); });
}
function onKey(event) { if (event.key === 'Escape' && (channel.value || selectedScreenshot.value)) closeDialog(); }
onMounted(() => document.addEventListener('keydown', onKey));
onUnmounted(() => { stopEmailHold(); document.removeEventListener('keydown', onKey); });
</script>

<template>
  <section class="saved-panel glass" aria-label="Сохранённое">
    <header class="saved-header">
      <div><h1>Сохранённое</h1><p>Все сохранённые данные</p></div>
      <CloseButton class="saved-close" label="Закрыть сохранённое" @click="emit('close')" />
    </header>
    <div v-if="state.materialsStatus === 'loading'" class="saved-scroll" role="status">Загружаем сохранённое…</div>
    <div v-else-if="state.materialsStatus === 'error'" class="saved-scroll" role="alert">
      <p>Не удалось загрузить сохранённое.</p><button type="button" @click="emit('retryMaterials')">Повторить</button>
    </div>
    <div v-else-if="!savedCount && !shotCount && !state.favoriteError && !state.screenshotDeleteError" class="saved-zero">
      <span class="saved-zero-icon"><span class="saved-design-icon"><img src="assets/saved-empty-heart.svg" alt=""></span></span>
      <div><h2>Здесь будут ваши сохранения</h2><p>Добавляйте квартиры в избранное или сохраняйте скриншоты,<br> чтобы быстро вернуться к ним позже</p></div>
      <button class="saved-zero-action" @click="emit('openApartments')"><span class="saved-design-icon saved-design-icon-buildings"><img src="assets/saved-empty-buildings.svg" alt=""></span>Выбор квартир</button>
    </div>
    <div v-else class="saved-scroll">
      <p v-if="state.favoriteError" role="alert">{{ state.favoriteError }}</p>
        <section v-for="group in groups" :key="group.id" class="saved-group" :aria-label="group.title">
          <h2>{{ group.title }}</h2>
          <div v-if="group.items.length" class="saved-grid" :class="{ 'saved-apartments-grid': group.id === 'apartment' }">
            <template v-for="item in group.items" :key="`${group.id}-${item.id}`">
              <ApartmentListCard v-if="group.id === 'apartment'" class="saved-apartment-card" :item="item" :state="state" @favorite="emit('favorite', item)" @details="emit('openApartment', item.id, 'details')" @tour="emit('openApartment', item.id, 'tour')" @window-view="emit('openApartment', item.id, 'window')" @select="emit('openApartment', item.id, 'details')" />
              <SavedPropertyCard v-else :item="item" :busy="state.favoriteBusy" @favorite="emit('favorite', item)" />
            </template>
          </div>
        </section>
      <section v-if="shotCount || state.screenshotDeleteError" class="saved-group" aria-label="Скриншоты">
        <h2>Скриншоты</h2>
        <p v-if="state.screenshotDeleteError" role="alert">{{ state.screenshotDeleteError }}</p>
        <div v-if="shotCount" class="saved-grid">
          <article v-for="shot in state.screenshots" :key="shot.id" class="saved-shot">
            <button class="saved-shot-preview" :aria-label="`Открыть: ${screenshotName(shot)}`" @click="selectedScreenshot = shot"><img :src="shot.url" :alt="screenshotName(shot)"></button>
            <div class="saved-shot-footer"><div><strong>{{ screenshotName(shot) }}</strong><small v-if="shot.createdAt">{{ new Date(shot.createdAt).toLocaleString('ru-RU') }}</small></div><button :disabled="!!shot.serverId && !!state.screenshotDeleteBusyId" :aria-label="`Удалить снимок: ${screenshotName(shot)}`" @click="emit('removeScreenshot', shot.id)"><ApartmentIcon name="close" /></button></div>
          </article>
        </div>
      </section>
    </div>
    <footer v-if="!['loading', 'error'].includes(state.materialsStatus) && (savedCount || shotCount)" class="saved-footer">
      <p v-if="waitingForUpload" role="status">Ждём загрузки снимков. Если загрузка не удалась, удалите неподтверждённый снимок и сделайте новый.</p>
      <div><button :disabled="shareBusy" @click="openChannel('email')">Отправить по E-mail</button><button :disabled="shareBusy" @click="openChannel('telegram')">Отправить в Telegram</button><button :disabled="shareBusy" @click="openChannel('max')">Отправить в МАКС</button></div></footer>
  </section>
  <Teleport to="body">
    <ShareQrDialog v-if="channel === 'telegram' || channel === 'max'" :qr-url="channel === 'telegram' ? contentComplex?.telegramQr : contentComplex?.maxQr" :channel="channel" @close="closeDialog" @switch="openChannel" />
    <div v-if="selectedScreenshot" class="saved-backdrop" @click.self="closeDialog"><section class="saved-image-dialog glass" role="dialog" aria-modal="true" aria-label="Снимок сцены"><CloseButton label="Закрыть снимок" @click="closeDialog" /><img :src="selectedScreenshot.url" :alt="screenshotName(selectedScreenshot)"></section></div>
    <div v-if="channel === 'email'" class="saved-backdrop" @click.self="closeDialog">
      <section class="saved-share-dialog glass" role="dialog" aria-modal="true" aria-label="Отправить на почту">
        <CloseButton class="saved-share-close" @click="closeDialog" />
        <header class="saved-email-heading"><h2>Отправить по e-mail</h2><p>Укажите адрес электронной почты,<br> чтобы получить выбранные квартиры и сохранённые скриншоты.</p></header>
        <TextField class="saved-email-field" input-id="share-email" label="E-mail" :active="!!(emailFocused || email)">
          <input id="share-email" ref="emailInput" v-model="email" type="text" inputmode="email" autocomplete="email" aria-label="Электронная почта" @focus="emailFocused = true" @blur="emailFocused = false">
          <template #action><button v-if="email.length" type="button" class="email-clear" aria-label="Удалить последний символ E-mail" title="Удалить последний символ; удерживайте для очистки" @pointerdown="startEmailHold" @pointerup="stopEmailHold" @pointercancel="stopEmailHold" @pointerleave="stopEmailHold" @click="deleteEmailCharacter"><span class="session-icon"><span class="session-icon-art"><img src="assets/session/0-imgX.svg" alt=""></span></span></button></template>
        </TextField>
        <VirtualKeyboard keyboard-id="share-keyboard" asset-set="0" @key="editEmail" />
        <div class="saved-email-actions">
          <button class="saved-share-submit" disabled :title="!emailValid || !consent ? 'Введите адрес и подтвердите согласие' : 'Ожидается подключение сервиса'">Отправить</button>
          <div class="saved-share-channels"><button :disabled="shareBusy" @click="openChannel('telegram')">Отправить через Telegram</button><button :disabled="shareBusy" @click="openChannel('max')">Отправить через МАКС</button></div>
          <label class="saved-consent"><input v-model="consent" type="checkbox"><span>Я соглашаюсь на обработку моих персональных данных в соответствии с <a v-if="consentUrl" :href="consentUrl" target="_blank" rel="noopener noreferrer" @click.stop>Согласием на обработку персональных данных</a><span v-else class="saved-consent-document">Согласием на обработку персональных данных</span></span></label>
        </div>
      </section>
    </div>
  </Teleport>
</template>
