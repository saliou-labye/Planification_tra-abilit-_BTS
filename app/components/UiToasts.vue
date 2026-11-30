<script setup>
const { items } = useToast()
</script>

<template>
  <div class="toasts"><div v-for="t in items" :key="t.id" class="toast" :class="{ err: t.type === 'err' }">{{ t.message }}</div></div>
</template>
