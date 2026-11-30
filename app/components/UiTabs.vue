<script setup>
/** Onglets de filtre : items = [{ key, label, count }] */
defineProps({ modelValue: [String, Number], items: { type: Array, required: true } })
const emit = defineEmits(['update:modelValue'])
</script>

<template>
  <div class="seg">
    <button v-for="i in items" :key="i.key" type="button" :class="{ on: modelValue === i.key }" @click="emit('update:modelValue', i.key)">
      {{ i.label }}<span v-if="i.count != null" class="n">{{ i.count }}</span>
    </button>
  </div>
</template>
