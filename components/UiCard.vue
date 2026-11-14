<script setup>
defineProps({ title: String, sub: String })
</script>

<template>
  <section class="card">
    <header v-if="title || $slots.action">
      <div>
        <h2>{{ title }}</h2>
        <p v-if="sub" class="muted">{{ sub }}</p>
      </div>
      <div class="right"><slot name="action" /></div>
    </header>
    <slot />
  </section>
</template>