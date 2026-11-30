<script setup>
defineProps({ label: { type: String, required: true }, inputId: { type: String, required: true }, active: Boolean, locked: Boolean });
</script>

<template>
  <div class="idel-text-field" :class="{ 'session-field-active': active, 'session-phone-locked': locked }">
    <label :for="inputId"><span class="session-field-label">{{ label }}</span><span class="session-input-wrap"><slot /></span></label>
    <slot name="action" />
  </div>
</template>

<style scoped>
.idel-text-field{display:flex;align-items:center;gap:16px;background:white;border:1px solid rgba(5,6,6,.24);border-radius:8px;height:48px;padding:8px 8px 8px 20px;backdrop-filter:blur(4px)}
.idel-text-field:focus-within{border-color:#050606}.idel-text-field:has([aria-invalid=true]){border-color:#b52828}
.idel-text-field label{flex:1;min-width:0;display:flex;flex-direction:column;gap:4px;margin:0;font:500 8px/1.5 Nunito,Arial,sans-serif;color:rgba(5,6,6,.56)}
.idel-text-field:not(.session-field-active) label{gap:0}.idel-text-field:not(.session-field-active) .session-field-label{font-size:12px}.idel-text-field:not(.session-field-active) .session-input-wrap{height:0}
.session-input-wrap{position:relative;display:block;width:100%}
.idel-text-field :slotted(input){display:block;width:100%;font:500 12px/1.5 Nunito,Arial,sans-serif;border:0;outline:0;color:#050606;background:transparent;padding:0;letter-spacing:0}
</style>
