<script setup>
const props = defineProps({ type: String, label: { type: Boolean, default: true }, size: { type: Number, default: 26 } })
const meta = computed(() => WASTE[props.type] || WASTE.Plastique)
</script>

<template>
  <span v-if="label" class="wchip"><span class="wi" :style="{ background: meta.color }"><UiIcon :name="meta.icon" :size="14" /></span>{{ type }}</span>
  <span v-else class="wi" :style="{ background: meta.color, width: size + 'px', height: size + 'px' }" :title="type"><UiIcon :name="meta.icon" :size="Math.round(size * .55)" /></span>
</template>
