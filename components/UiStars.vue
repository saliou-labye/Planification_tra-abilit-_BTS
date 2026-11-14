<script setup>
/** Sans v-model : lecture seule. Avec v-model : l'utilisateur choisit la note. */
const props = defineProps({ modelValue: { type: Number, default: 0 }, editable: Boolean })
const emit = defineEmits(['update:modelValue'])
</script>

<template>
  <span v-if="!editable" class="etoiles" :aria-label="`${modelValue} sur 5`">
    <span v-for="n in 5" :key="n" :class="{ on: n <= modelValue }">★</span>
  </span>
  <span v-else class="etoiles">
    <button v-for="n in 5" :key="n" type="button" :class="{ on: n <= modelValue }" :aria-label="`${n} étoiles`" @click="emit('update:modelValue', n)">★</button>
  </span>
</template>