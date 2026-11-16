<script setup>
definePageMeta({ layout: 'dashboard', title: 'Déchets disponibles' })
const api = useApi()
const { data, loading, error, reload } = useLoad(() => api('/stock'))
</script>

<template>
  <UiState :loading="loading" :error="error" @retry="reload">
    <div class="card sapin">
      <h2>Achetez directement au centre de tri</h2>
      <p class="muted">Voici les quantités disponibles. Pour acheter, contactez le service de tri : il enregistrera la vente après votre paiement.</p>
    </div>
    <div class="grid g4">
      <div v-for="s in data" :key="s.type_dechet" class="card">
        <UiWaste :type="s.type_dechet" />
        <div class="big" style="color: var(--sapin)">{{ fmtKg(s.quantite) }}</div>
        <p class="muted">disponibles</p>
      </div>
    </div>
    <div v-if="!data.length" class="card empty">Aucun déchet disponible pour le moment.</div>
  </UiState>
</template>