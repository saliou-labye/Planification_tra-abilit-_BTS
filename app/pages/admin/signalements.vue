<script setup>
definePageMeta({ layout: 'dashboard', title: 'Signalements de voie' })
const api = useApi()
const { data, loading, error, reload } = useLoad(() => api('/signalements'))
</script>

<template>
  <UiState :loading="loading" :error="error" @retry="reload">
    <UiCard title="Tous les signalements">
      <UiTable :columns="[{ key: 'date_signal', label: 'Date' }, { key: 'type_anomalie', label: 'Anomalie' }, { key: 'description', label: 'Description' }, { key: 'client', label: 'Signalé par' }, { key: 'controlleur', label: 'Contrôleur' }, { key: 'statut_signal', label: 'Statut' }]" :rows="data" empty="Aucun signalement.">
        <template #cell-date_signal="{ value }">{{ fmtDate(value) }}</template>
        <template #cell-client="{ value }">{{ nomComplet(value?.utilisateur) }}</template>
        <template #cell-controlleur="{ value }">{{ value ? nomComplet(value.utilisateur) : '—' }}</template>
        <template #cell-statut_signal="{ value }"><UiBadge :status="value" /></template>
      </UiTable>
    </UiCard>
  </UiState>
</template>