<script setup>
defineProps({ eyebrow: String, title: String })
</script>

<template>
  <div class="phead">
    <div><span class="eyebrow">{{ eyebrow }}</span><h1>{{ title }}</h1></div>
    <div class="acts"><slot /></div>
  </div>
</template>
