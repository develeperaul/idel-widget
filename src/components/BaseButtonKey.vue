<template>
  <button type="button" data-base-button-key><slot /></button>
</template>

<style scoped>
button{display:flex;align-items:center;justify-content:center;padding:0;border:1px solid var(--border);border-radius:8px;background:#fff;color:var(--ink);font-family:Nunito,Arial,sans-serif;font-weight:600;cursor:pointer;transition:background .12s}
button:hover{background:#edf1e4}button[aria-pressed=true]{background:var(--primary)}
</style>
