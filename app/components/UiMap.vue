<script setup>
/**
 * Carte stylisée de Lomé (sans service externe).
 * - pins : [{ id, lat, lng, on, vert }] marqueurs d'alerte (cliquables)
 * - points : [{ id, label, x, y, on }] quartiers placés en pourcentage
 * - pick : un clic sur la carte renvoie la position (latitude / longitude)
 */
const props = defineProps({
  pins: { type: Array, default: () => [] }, points: { type: Array, default: () => [] },
  tag: String, pick: Boolean, marker: Object, minHeight: { type: Number, default: 240 }, zoom: Boolean,
})
const emit = defineEmits(['pick', 'select'])
const BOX = { lat: [6.1, 6.17], lng: [1.18, 1.26] }
const toXY = (lat, lng) => ({ x: ((lng - BOX.lng[0]) / (BOX.lng[1] - BOX.lng[0])) * 100, y: ((BOX.lat[1] - lat) / (BOX.lat[1] - BOX.lat[0])) * 100 })
const style = (p) => { const { x, y } = toXY(Number(p.lat), Number(p.lng)); return { left: `${Math.min(97, Math.max(3, x))}%`, top: `${Math.min(95, Math.max(8, y))}%` } }
const clic = (e) => {
  if (!props.pick) return
  const r = e.currentTarget.getBoundingClientRect()
  const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height
  emit('pick', { lat: +(BOX.lat[1] - y * (BOX.lat[1] - BOX.lat[0])).toFixed(6), lng: +(BOX.lng[0] + x * (BOX.lng[1] - BOX.lng[0])).toFixed(6) })
}
</script>

<template>
  <div class="map" :style="{ minHeight: minHeight + 'px', cursor: pick ? 'crosshair' : 'default' }" @click="clic">
    <svg class="bg" viewBox="0 0 400 260" preserveAspectRatio="none" aria-hidden="true">
      <defs><pattern id="blocs" width="46" height="34" patternUnits="userSpaceOnUse"><rect x="4" y="4" width="36" height="24" rx="4" fill="#fff" /></pattern></defs>
      <rect width="400" height="260" fill="#E9ECE7" /><rect width="400" height="230" fill="url(#blocs)" />
      <rect x="55" y="40" width="40" height="30" rx="5" fill="#D9EBD6" /><rect x="250" y="95" width="48" height="34" rx="5" fill="#D9EBD6" /><rect x="120" y="150" width="40" height="28" rx="5" fill="#D9EBD6" />
      <path d="M0 105 L400 80" stroke="#F7F8F5" stroke-width="12" /><path d="M215 0 L195 230" stroke="#F7F8F5" stroke-width="12" />
      <path d="M0 232 Q100 222 200 236 T400 230 V260 H0Z" fill="#CFE3EC" />
    </svg>
    <span v-if="tag" class="tag"><UiIcon name="pin" :size="13" />{{ tag }}</span>
    <div v-if="zoom" class="zoom"><span class="iconbtn"><UiIcon name="plus" :size="14" /></span><span class="iconbtn"><UiIcon name="minus" :size="14" /></span></div>
    <button v-for="p in points" :key="p.id" type="button" class="pt" :class="{ on: p.on }" :style="{ left: p.x + '%', top: p.y + '%' }" @click.stop="emit('select', p.id)"><i />{{ p.label }}</button>
    <button v-for="p in pins" :key="p.id" type="button" class="pin" :class="{ on: p.on, vert: p.vert }" :style="style(p)" @click.stop="emit('select', p.id)"><span class="b"><UiIcon name="alert" :size="15" /></span></button>
    <slot />
    <span v-if="marker" class="pin vert" :style="style(marker)"><span class="b"><UiIcon name="pin" :size="15" /></span></span>
  </div>
</template>
