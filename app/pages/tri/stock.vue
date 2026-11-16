<script setup>
definePageMeta({ layout: 'dashboard', title: 'Stock des déchets triés' })
const api = useApi()
const { data, loading, error, reload } = useLoad(() => api('/stock'))
</script>

<template>
  <UiState :loading="loading" :error="error" @retry="reload">
    <div class="grid g4">
      <div v-for="s in data" :key="s.type_dechet" class="card">
        <UiWaste :type="s.type_dechet" />
        <div class="big" style="color: var(--sapin)">{{ fmtKg(s.quantite) }}</div>
        <p class="muted">disponibles à la vente</p>
      </div>
    </div>
    <div v-if="!data.length" class="card empty">Le stock est vide : acceptez des déchets pour l’alimenter.</div>
  </UiState>
</template>