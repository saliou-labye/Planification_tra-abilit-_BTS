<script setup>
const props = defineProps({ immat: String })
const p = computed(() => plaque(props.immat))
</script>

<template>
  <span class="plaque"><i>{{ p.pays }}</i><span>{{ p.numero }}</span></span>
</template>
