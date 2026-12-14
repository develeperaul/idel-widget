<script setup>
import { computed, onMounted, ref } from 'vue';
import CloseButton from './CloseButton.vue';
import { defaultConsentDocument } from '../data/consentDocument.js';

const props = defineProps({ document: { type: Object, default: () => defaultConsentDocument }, policy: { type: Object, default: undefined } });
// Admin HTML is untrusted: copy only formatting tags and text, never attributes or active content.
const safePolicy = computed(() => {
  if (!props.policy || typeof props.policy.text !== 'string') return '';
  if (props.policy.type !== 'html') return '';
  const parsed = new DOMParser().parseFromString(props.policy.text, 'text/html');
  const allowed = new Set(['P','BR','H1','H2','H3','H4','UL','OL','LI','STRONG','B','EM','I','U','BLOCKQUOTE']);
  function copy(node, parent) {
    if (node.nodeType === Node.TEXT_NODE) { parent.appendChild(document.createTextNode(node.textContent)); return; }
    if (node.nodeType !== Node.ELEMENT_NODE || ['SCRIPT','STYLE','IFRAME','OBJECT','SVG','MATH'].includes(node.tagName)) return;
    const target = allowed.has(node.tagName) ? document.createElement(node.tagName.toLowerCase()) : parent;
    if (target !== parent) parent.appendChild(target);
    for (const child of node.childNodes) copy(child, target);
  }
  const container = document.createElement('div');
  for (const node of parsed.body.childNodes) copy(node, container);
  return container.innerHTML;
});
const emit = defineEmits(['close']);
const dialog = ref(null);
onMounted(() => dialog.value?.focus());
function onKeydown(event) {
  if (event.key === 'Tab') { event.preventDefault(); dialog.value?.querySelector('button')?.focus(); }
}
</script>

<template>
  <div class="consent-backdrop" @keydown="onKeydown">
    <section ref="dialog" class="consent-dialog" role="dialog" aria-modal="true" aria-labelledby="consent-title" tabindex="-1">
      <CloseButton class="consent-close" label="Закрыть согласие" @click="emit('close')" />
      <div v-if="policy === undefined" class="consent-content">
        <h1 id="consent-title">{{ document.title }}</h1>
        <p>{{ document.introduction }}</p>
        <section v-for="section in document.sections" :key="section.title" class="consent-section">
          <h2>{{ section.title }}</h2>
          <div><p v-if="section.introduction">{{ section.introduction }}</p><ul><li v-for="item in section.items" :key="item">{{ item }}</li></ul></div>
        </section>
      </div>
      <div v-else-if="policy && policy.type === 'html'" class="consent-content consent-server" v-html="safePolicy"></div>
      <div v-else-if="policy && policy.type === 'text'" class="consent-content consent-server consent-plain">{{ policy.text }}</div>
      <p v-else role="status">Документ для выбранного ЖК пока недоступен.</p>
    </section>
  </div>
</template>

<style scoped>
.consent-backdrop{position:fixed;inset:0;z-index:1000;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(5,6,6,.8)}
.consent-dialog{position:relative;box-sizing:border-box;width:min(803px,100%);max-height:calc(100% - 20px);overflow:auto;padding:40px;border-radius:8px;background:rgba(255,255,255,.9);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);outline:none}
.consent-close{position:absolute;top:16px;right:16px;z-index:1}
.consent-content{display:flex;flex-direction:column;gap:32px}
.consent-content h1{max-width:550px;align-self:center;margin:0 36px 0;font:400 24px/1.2 Unbounded,Arial,sans-serif;text-align:center;color:#050606}
.consent-content p,.consent-content ul{margin:0;font:500 12px/1.5 Nunito,Arial,sans-serif;color:rgba(5,6,6,.56)}
.consent-content ul{padding:0;list-style:none}.consent-content li::before{content:'– '}
.consent-section{display:flex;flex-direction:column;gap:20px}.consent-section h2{margin:0;font:400 16px/1.2 Unbounded,Arial,sans-serif;color:#050606}
.consent-plain{white-space:pre-wrap}.consent-server :deep(h2),.consent-server :deep(h3){margin:0;font:400 16px/1.3 Unbounded,Arial,sans-serif}.consent-server :deep(p),.consent-server :deep(ul),.consent-server :deep(ol){margin:0;font:500 12px/1.5 Nunito,Arial,sans-serif;color:rgba(5,6,6,.7)}
@media(max-width:600px){.consent-dialog{padding:60px 24px 24px}.consent-content{gap:24px}.consent-content h1{font-size:20px}.consent-section{gap:14px}}
</style>
