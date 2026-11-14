<script setup>
defineProps({ loading: Boolean, error: String })
defineEmits(['retry'])
</script>

<template>
  <div v-if="loading" class="empty">Chargement…</div>
  <div v-else-if="error" class="alert">
    {{ error }}
    <button class="btn sm" style="margin-left: 8px" @click="$emit('retry')">Réessayer</button>
  </div>
  <slot v-else />
</template>