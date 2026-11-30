<script setup>
defineProps({ user: Object, size: { type: Number, default: 30 }, dark: Boolean })
</script>

<template>
  <span class="avatar" :style="{ width: size + 'px', height: size + 'px', fontSize: Math.round(size * .36) + 'px', background: dark ? 'var(--sapin)' : teinte(user), color: dark ? '#fff' : 'var(--sapin)' }">{{ initiales(user) }}</span>
</template>
