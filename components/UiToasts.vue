<script setup>
const { items } = useToast()
</script>

<template>
  <div class="toasts" aria-live="polite">
    <div v-for="t in items" :key="t.id" class="toast" :class="t.type">{{ t.message }}</div>
  </div>
</template>