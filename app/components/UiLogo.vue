<script setup>
defineProps({ sous: String, clair: Boolean })
</script>

<template>
  <div class="logo" style="padding: 0">
    <span class="sq" :style="clair ? 'background: var(--tendre); color: var(--sapin)' : ''"><UiIcon name="recycle" :size="21" /></span>
    <span><b :style="clair ? 'color:#fff' : ''">EcoTri</b><small v-if="sous" :style="clair ? 'color:#c9dccd' : ''">{{ sous }}</small></span>
  </div>
</template>
