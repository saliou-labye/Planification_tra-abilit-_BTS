<script setup>
/** Suivi vertical : steps = [{ titre, sous, etat: 'done' | 'now' | 'todo' }] */
defineProps({ steps: { type: Array, required: true } })
</script>

<template>
  <div class="steps">
    <div v-for="(s, i) in steps" :key="i" class="st" :class="s.etat">
      <span class="dot"><UiIcon v-if="s.etat === 'done'" name="check" :size="11" /></span>
      <div><b>{{ s.titre }}</b><small v-if="s.sous">{{ s.sous }}</small></div>
    </div>
  </div>
</template>
