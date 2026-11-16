<script setup>
defineProps({ label: String, value: [String, Number], hint: String })
</script>

<template>
  <div class="stat">
    <div class="l">{{ label }}</div>
    <div class="v">{{ value }}</div>
    <div v-if="hint" class="muted">{{ hint }}</div>
  </div>
</template>