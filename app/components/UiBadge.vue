<script setup>
defineProps({ status: String, dot: { type: Boolean, default: true } })
</script>

<template>
  <span class="badge" :class="STATUT_STYLE[status] || 'b-gris'"><i v-if="dot" />{{ status }}</span>
</template>
