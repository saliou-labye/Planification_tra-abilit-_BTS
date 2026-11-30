<script setup>
defineProps({ loading: Boolean, error: String })
defineEmits(['retry'])
</script>

<template>
  <div v-if="loading" class="card"><p class="muted">Chargement…</p></div>
  <div v-else-if="error" class="alert rouge"><span class="grow">{{ error }}</span><button class="btn sm" @click="$emit('retry')">Réessayer</button></div>
  <slot v-else />
</template>
