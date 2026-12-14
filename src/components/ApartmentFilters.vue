<script setup>
import { computed, ref, watch } from 'vue';
import ApartmentIcon from './ApartmentIcon.vue';
import { emptyPropertyFilters, numberText } from '../api/catalog.js';
import { send } from '../bridge.js';
const props = defineProps({ state: Object });
const emit = defineEmits(['filter', 'mode', 'retry', 'search', 'propertyType']);
const propertyType = computed(() => props.state.propertyType || 'apartment');
const rangeFields = computed(() => propertyType.value === 'apartment' ? [['floor','Этаж'],['area','Площадь, м²'],['price','Стоимость, млн ₽']] : [['area','Площадь, м²'],['price','Стоимость, млн ₽']]);
const parkingSizes = computed(() => ['S', 'M', 'L', 'XL', 'E'].map(value => ({ ...(options.value.size?.find(option => option.value === value) || { value, label: value }), supported: ['S', 'M', 'L'].includes(value) })));
function requestNumberSearch() {
  send('ui.apartments.search.open', propertyType.value === 'apartment' ? {} : { type: propertyType.value });
  emit('search', propertyType.value);
}
const options = computed(() => props.state.metadata?.options || {});
const bounds = computed(() => props.state.metadata?.bounds || {});
function toggle(key, value) { const list = props.state.filters[key]; emit('filter', { [key]: list.includes(value) ? list.filter(item => item !== value) : [...list, value] }); }
const rangeDraft = ref({});
watch(() => props.state.filters, () => { rangeDraft.value = {}; });
const rangeCurrent = (key, side) => rangeDraft.value[key + side] ?? props.state.filters[key + side];
const isRangeDisabled = key => key === 'floor' && props.state.mode === 'floors';
function slideRange(key, side, value, commit = false) {
  const opposite = side === 'From' ? 'To' : 'From';
  const other = rangeCurrent(key, opposite) ?? bounds.value[key][side === 'From' ? 'max' : 'min'];
  const next = side === 'From' ? Math.min(Number(value), other) : Math.max(Number(value), other);
  rangeDraft.value = { ...rangeDraft.value, [key + side]: next };
  if (commit) emit('filter', { ...rangeDraft.value });
}
function rangeChange(key, side, value) {
  const parsed = value === '' ? null : Number(value);
  const rounded = parsed === null ? null : Number(parsed.toFixed(2));
  const next = rounded === null ? null : rounded * (key === 'price' ? 1000000 : 1);
  const patch = { [key + side]: next };
  const opposite = side === 'From' ? 'To' : 'From', other = props.state.filters[key + opposite];
  if (next !== null && other !== null && (side === 'From' ? next > other : next < other)) patch[key + opposite] = next;
  emit('filter', patch);
}
const rangeValue = (key, side) => rangeCurrent(key, side) == null ? '' : rangeCurrent(key, side) / (key === 'price' ? 1000000 : 1);
const rangeBound = (key, side) => bounds.value[key]?.[side] === undefined ? '' : numberText(bounds.value[key][side] / (key === 'price' ? 1000000 : 1));
const roomLabel = value => value === 0 ? 'С' : `${value}К`;
</script>
<template>
  <section class="apartment-filters glass" aria-label="Фильтры квартир">
    <div class="apt-filter-scroll">
      <div class="apt-property-types" role="group" aria-label="Тип недвижимости">
        <button type="button" :aria-pressed="propertyType === 'apartment'" @click="emit('propertyType', 'apartment')"><ApartmentIcon name="filter-buildings" />Квартиры</button>
        <button type="button" :aria-pressed="propertyType !== 'apartment'" @click="emit('propertyType', 'parking')"><ApartmentIcon name="filter-parking" />Паркинг и кладовые</button>
      </div>
      <p v-if="state.error" class="apt-error" role="alert">{{ state.error }} <button @click="emit('retry')">Повторить</button></p>
      <p v-if="!state.metadata && state.loading" role="status">Загрузка фильтров…</p>
      <fieldset v-if="propertyType === 'apartment'"><legend>Секция</legend><div class="apt-options apt-sections">
        <button v-for="option in options.section || []" :key="option.value" :aria-pressed="state.filters.section === option.value" :title="option.label" @click="emit('filter', {section: state.filters.section === option.value ? null : option.value})">{{ option.label.replace(/^Секция\s*/i, '') }}</button>
      </div></fieldset>
      <fieldset v-if="propertyType === 'apartment'"><legend>Комнатность</legend><div class="apt-options apt-rooms">
        <button v-for="option in options.rooms || []" :key="option.value" :data-rooms="option.value" :aria-label="option.value === 0 ? 'Студия' : `${option.value} комнат`" :aria-pressed="state.filters.rooms.includes(option.value)" @click="toggle('rooms', option.value)"><span :class="`apt-room-dot room-${Math.min(option.value, 4)}`"></span>{{ roomLabel(option.value) }}</button>
      </div></fieldset>
      <fieldset v-if="propertyType === 'parking'"><legend>Размер</legend><div class="apt-options apt-parking-sizes"><button v-for="(option, index) in parkingSizes" :key="option.value" type="button" :disabled="!option.supported" :title="!option.supported ? 'Размер пока не поддерживается API' : undefined" :aria-pressed="state.filters.size === option.value" @click="emit('filter', {size: state.filters.size === option.value ? null : option.value})"><span :class="`apt-room-dot room-${index}`"></span>{{ option.label }}</button></div><p v-if="state.metadata && !options.size?.length" class="apt-muted">Размеры мест пока не указаны в каталоге</p></fieldset>
      <fieldset v-for="[key,label] in rangeFields" :key="key" class="apt-range" :class="{'apt-range-disabled': isRangeDisabled(key)}" :disabled="isRangeDisabled(key)" :aria-label="label">
        <div class="apt-range-header"><span class="apt-range-label">{{ label }}</span><div class="apt-range-values"><input type="number" :aria-label="`${label}: от`" :step="key === 'floor' ? 1 : .01" :value="rangeValue(key, 'From')" :placeholder="rangeBound(key, 'min')" :style="{'--value-width': String(rangeValue(key, 'From') === '' ? rangeBound(key, 'min') : rangeValue(key, 'From')).length + 'ch'}" @change="rangeChange(key,'From',$event.target.value)"><span>—</span><input type="number" :aria-label="`${label}: до`" :step="key === 'floor' ? 1 : .01" :value="rangeValue(key, 'To')" :placeholder="rangeBound(key, 'max')" :style="{'--value-width': String(rangeValue(key, 'To') === '' ? rangeBound(key, 'max') : rangeValue(key, 'To')).length + 'ch'}" @change="rangeChange(key,'To',$event.target.value)"></div></div>
        <div v-if="bounds[key]?.min !== null && bounds[key]?.max > bounds[key]?.min" class="apt-range-sliders" :class="{'apt-range-at-end': rangeCurrent(key,'From') === bounds[key].max}">
          <input type="range" :aria-label="`${label}: нижняя граница`" :min="bounds[key].min" :max="bounds[key].max" :step="key === 'floor' ? 1 : key === 'price' ? 10000 : .01" :value="rangeCurrent(key,'From') ?? bounds[key].min" @input="slideRange(key,'From',$event.target.value)" @change="slideRange(key,'From',$event.target.value,true)">
          <input type="range" :aria-label="`${label}: верхняя граница`" :min="bounds[key].min" :max="bounds[key].max" :step="key === 'floor' ? 1 : key === 'price' ? 10000 : .01" :value="rangeCurrent(key,'To') ?? bounds[key].max" @input="slideRange(key,'To',$event.target.value)" @change="slideRange(key,'To',$event.target.value,true)">
        </div>
      </fieldset>
      <fieldset v-if="propertyType !== 'storage' && options.features?.length"><legend>Особенности</legend><div class="apt-features"><button v-for="option in options.features" :key="option.value" :aria-pressed="state.filters.features.includes(option.value)" @click="toggle('features', option.value)">{{ option.label }}</button></div></fieldset>
    </div>
    <div class="apt-filter-footer">
      <div class="apt-modes" role="group" aria-label="Способ выбора объекта"><button v-for="[mode,label,icon] in [['facade','Фасад','facade'],['floors','Этажи','floors'],['list','Списком','list']]" :key="mode" :data-apartment-mode="mode" :aria-pressed="state.mode === mode" @click="emit('mode',mode)"><ApartmentIcon :name="icon" />{{ label }}</button></div>
      <div class="apt-filter-actions">
        <button type="button" @click="emit('filter', emptyPropertyFilters(propertyType))"><ApartmentIcon name="reset" />Сбросить</button>
        <button type="button" aria-haspopup="dialog" @click="requestNumberSearch"><ApartmentIcon name="search" />По номеру</button>
      </div>
      <p class="apt-muted" role="status">{{ state.loading ? 'Загрузка объектов…' : `Найдено: ${state.items.length}` }}</p>
    </div>
  </section>
</template>
