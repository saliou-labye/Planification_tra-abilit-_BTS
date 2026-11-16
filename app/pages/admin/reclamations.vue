<script setup>
definePageMeta({ layout: 'dashboard', title: 'Réclamations' })
const api = useApi()
const { busy, run } = useAction()
const { data, loading, error, reload } = useLoad(() => api('/reclamations'))

const changer = async (r, statut) => {
  if (statut === r.statut) return
  const ok = await run(() => api(`/reclamations/${r.id_reclam}`, { method: 'PATCH', body: { statut } }), 'Statut mis à jour.')
  if (ok) reload()
}
</script>

<template>
  <UiState :loading="loading" :error="error" @retry="reload">
    <UiCard title="Réclamations des clients">
      <UiTable :columns="[{ key: 'date_soumi', label: 'Date' }, { key: 'client', label: 'Client' }, { key: 'description', label: 'Description' }, { key: 'statut', label: 'Statut' }]" :rows="data" empty="Aucune réclamation.">
        <template #cell-date_soumi="{ value }">{{ fmtDate(value) }}</template>
        <template #cell-client="{ value }">{{ nomComplet(value?.utilisateur) }}</template>
        <template #cell-statut="{ row }">
          <div class="row"><UiBadge :status="row.statut" />
            <select :value="row.statut" :disabled="busy" class="btn sm" aria-label="Changer le statut" @change="changer(row, $event.target.value)">
              <option v-for="s in ['Ouverte', 'En traitement', 'Clôturée']" :key="s">{{ s }}</option>
            </select>
          </div>
        </template>
      </UiTable>
    </UiCard>
  </UiState>
</template>