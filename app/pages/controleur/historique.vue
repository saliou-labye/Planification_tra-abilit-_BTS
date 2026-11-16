<script setup>
definePageMeta({ layout: 'dashboard', title: 'Historique' })
const api = useApi()
const { data, loading, error, reload } = useLoad(() => api('/signalements'))
const clos = computed(() => (data.value || []).filter((s) => ['Rejeté', 'Résolu'].includes(s.statut_signal)))
</script>

<template>
  <UiState :loading="loading" :error="error" @retry="reload">
    <UiCard title="Signalements traités" :sub="`${clos.length} dossier(s) clos`">
      <UiTable :columns="[{ key: 'type_anomalie', label: 'Anomalie' }, { key: 'client', label: 'Client' }, { key: 'statut_signal', label: 'Statut' }]" :rows="clos" empty="Aucun dossier clos.">
        <template #cell-client="{ value }">{{ nomComplet(value?.utilisateur) }}</template>
        <template #cell-statut_signal="{ value }"><UiBadge :status="value" /></template>
      </UiTable>
    </UiCard>
  </UiState>
</template>