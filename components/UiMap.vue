<script setup>
/** Carte OpenStreetMap intégrée (aucune bibliothèque à installer). */
const props = defineProps({ lat: [Number, String], lng: [Number, String] })
const src = computed(() => {
  const la = Number(props.lat), lo = Number(props.lng)
  if (isNaN(la) || isNaN(lo)) return ''
  const d = 0.006
  return `https://www.openstreetmap.org/export/embed.html?bbox=${lo - d},${la - d},${lo + d},${la + d}&layer=mapnik&marker=${la},${lo}`
})
</script>

<template>
  <iframe v-if="src" class="map" :src="src" title="Carte" loading="lazy" />
  <div v-else class="map empty">Position inconnue</div>
</template>