<script setup>
definePageMeta({ layout: 'dashboard', title: 'Collectes à réceptionner' })
const api = useApi()
const { busy, run } = useAction()
const { data, loading, error, reload } = useLoad(() => api('/collectes'))
const aRecevoir = computed(() => (data.value || []).filter((c) => c.statut_collec === 'Effectuée'))
const nb = (s) => (data.value || []).filter((c) => c.statut_collec === s).length

const recevoir = async (c) => {
  const ok = await run(() => api(`/collectes/${c.id_collect}/receptionner`, { method: 'PATCH' }), 'Collecte réceptionnée.')
  if (ok) reload()
}
</script>

<template>
  <UiState :loading="loading" :error="error" @retry="reload">
    <div class="grid g4">
      <UiStat label="À réceptionner" :value="aRecevoir.length" />
      <UiStat label="En cours" :value="nb('En cours')" />
      <UiStat label="Planifiées" :value="nb('Planifiée')" />
      <UiStat label="Réceptionnées" :value="nb('Réceptionnée')" />
    </div>
    <UiCard title="Collectes effectuées, en attente de réception">
      <UiTable :columns="[{ key: 'id_collect', label: 'N°' }, { key: 'date_effect', label: 'Effectuée le' }, { key: 'quartier', label: 'Quartier' }, { key: 'collecteur', label: 'Collecteur' }, { key: 'act', label: '' }]" :rows="aRecevoir" empty="Aucune collecte à réceptionner.">
        <template #cell-date_effect="{ value }">{{ fmtDate(value) }}</template>
        <template #cell-quartier="{ value }">{{ value?.nom_quart }}</template>
        <template #cell-collecteur="{ value }">{{ nomComplet(value?.utilisateur) }}</template>
        <template #cell-act="{ row }"><button class="btn sm p" :disabled="busy" @click="recevoir(row)">Réceptionner</button></template>
      </UiTable>
    </UiCard>
  </UiState>
</template>