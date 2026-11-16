<script setup>
definePageMeta({ layout: 'dashboard', title: 'Mes collectes' })
const api = useApi()
const { busy, run } = useAction()
const { data, loading, error, reload } = useLoad(() => api('/collectes'))
const filtre = ref('')
const lignes = computed(() => (data.value || []).filter((c) => !filtre.value || c.statut_collec === filtre.value))

const agir = async (c, action, msg) => {
  const ok = await run(() => api(`/collectes/${c.id_collect}/${action}`, { method: 'PATCH' }), msg)
  if (ok) reload()
}
</script>

<template>
  <UiState :loading="loading" :error="error" @retry="reload">
    <UiCard title="Toutes mes collectes">
      <template #action>
        <select v-model="filtre" class="btn sm" aria-label="Filtrer par statut">
          <option value="">Tous les statuts</option>
          <option v-for="s in ['Planifiée', 'En cours', 'Effectuée', 'Réceptionnée', 'Annulée']" :key="s">{{ s }}</option>
        </select>
      </template>
      <UiTable :columns="[{ key: 'id_collect', label: 'N°' }, { key: 'date_prevue', label: 'Date' }, { key: 'quartier', label: 'Quartier' }, { key: 'vehicule', label: 'Véhicule' }, { key: 'statut_collec', label: 'Statut' }, { key: 'act', label: '' }]" :rows="lignes" empty="Aucune collecte.">
        <template #cell-date_prevue="{ value }">{{ fmtDateLong(value) }}</template>
        <template #cell-quartier="{ value }">{{ value?.nom_quart }}</template>
        <template #cell-vehicule="{ value }">{{ value?.immatriculation }}</template>
        <template #cell-statut_collec="{ value }"><UiBadge :status="value" /></template>
        <template #cell-act="{ row }">
          <button v-if="row.statut_collec === 'Planifiée'" class="btn sm p" :disabled="busy" @click="agir(row, 'demarrer', 'Collecte démarrée.')">Démarrer</button>
          <button v-else-if="row.statut_collec === 'En cours'" class="btn sm y" :disabled="busy" @click="agir(row, 'confirmer', 'Collecte confirmée.')">Confirmer</button>
        </template>
      </UiTable>
    </UiCard>
  </UiState>
</template>