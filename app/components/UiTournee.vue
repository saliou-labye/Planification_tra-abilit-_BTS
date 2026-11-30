<script setup>
/** Carte de la tournée du collecteur : trajet effectué (plein) et trajet restant (pointillé). */
defineProps({ quartier: String, minHeight: { type: Number, default: 200 } })
</script>

<template>
  <UiMap :tag="`Tournée de ${quartier || ''}`" :min-height="minHeight">
    <svg viewBox="0 0 400 200" preserveAspectRatio="none" style="position: absolute; inset: 0; width: 100%; height: 100%; z-index: 1">
      <path d="M20 180 L80 150 L120 110 L160 80" fill="none" stroke="#147A46" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" />
      <path d="M160 80 L230 70 L300 50 L385 38" fill="none" stroke="#3B6FD8" stroke-width="4" stroke-dasharray="3 9" stroke-linecap="round" />
    </svg>
    <span class="pin vert" style="left: 40%; top: 46%"><span class="b" style="background: var(--vert); color: #fff; border-color: #fff"><UiIcon name="truck" :size="15" /></span></span>
  </UiMap>
</template>
