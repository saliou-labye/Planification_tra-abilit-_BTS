<script setup>
/** Graphique « sucette » : items = [{ label, value, color, type }]. La plus grande valeur est mise en avant. */
const props = defineProps({ items: { type: Array, required: true }, format: { type: Function, default: (v) => String(v) }, height: { type: Number, default: 230 } })
const max = computed(() => Math.max(1, ...props.items.map((i) => Number(i.value) || 0)))
const top = computed(() => props.items.reduce((b, i, k) => (Number(i.value) > Number(props.items[b]?.value || 0) ? k : b), 0))
</script>

<template>
  <div class="lolli" :style="{ height: height + 'px' }">
    <div v-for="(it, k) in items" :key="it.label" class="it" :class="{ top: k === top }">
      <span class="val" :class="{ light: k !== top }">{{ format(it.value) }}</span>
      <div class="stick" :style="{ height: `calc(${(Number(it.value) || 0) / max} * (100% - 70px))`, minHeight: '6px' }"><span class="head" :style="{ background: it.color }" /></div>
      <UiWaste v-if="it.type" :type="it.type" :label="false" :size="30" />
    </div>
  </div>
</template>
