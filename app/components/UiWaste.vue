<script setup>
const props = defineProps({ type: String })
const classe = computed(() => {
  const t = (props.type || '').toLowerCase()
  if (t.includes('plastique')) return 'w-plastique'
  if (t.includes('verre')) return 'w-verre'
  if (t.includes('papier') || t.includes('carton')) return 'w-papier'
  if (t.includes('métal') || t.includes('metal')) return 'w-metal'
  if (t.includes('organique')) return 'w-organique'
  return 'w-metal'
})
</script>

<template>
  <span class="waste" :class="classe">{{ type }}</span>
</template>