<script setup>
/** Petit camion (ou tricycle) coloré selon le statut de la collecte. */
const props = defineProps({ statut: String, color: String, tricycle: Boolean, width: { type: Number, default: 40 } })
const c = computed(() => props.color || TRUCK_COLOR[props.statut] || '#FFD449')
</script>

<template>
  <svg class="truck" :width="width" :height="width * .62" viewBox="0 0 50 31" aria-hidden="true">
    <template v-if="!tricycle">
      <rect x="1" y="3" width="30" height="19" rx="4" :fill="c" /><path d="M33 8h9l6 7v7H33z" :fill="c" opacity=".78" />
      <rect x="37" y="11" width="6" height="5" rx="1" fill="#fff" opacity=".85" />
      <circle cx="12" cy="25" r="4.2" fill="#14191C" /><circle cx="39" cy="25" r="4.2" fill="#14191C" /><circle cx="12" cy="25" r="1.6" fill="#fff" /><circle cx="39" cy="25" r="1.6" fill="#fff" />
    </template>
    <template v-else>
      <rect x="4" y="6" width="26" height="14" rx="3" :fill="c" /><path d="M32 10h8l5 6v4H32z" :fill="c" opacity=".78" />
      <circle cx="12" cy="24" r="4" fill="#14191C" /><circle cx="40" cy="24" r="4" fill="#14191C" /><circle cx="12" cy="24" r="1.5" fill="#fff" /><circle cx="40" cy="24" r="1.5" fill="#fff" />
    </template>
  </svg>
</template>
